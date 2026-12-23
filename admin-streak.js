/* ==========================================================================
   STREAK ARENA V8 — ADMIN PORTAL CONTROLLER (v8/admin-streak.js)
   Works exclusively in v8/admin.html via window.InteractUpAdminStreak bridge
   ========================================================================== */
(function (global) {
    'use strict';

    const ARENA_TABS = new Set([
        'tab-arena-overview',
        'tab-arena-events',
        'tab-arena-matches',
        'tab-arena-certificates',
        'tab-arena-players'
    ]);

    const ALLOWED_ATTACHMENT_MIME = new Set([
        'image/png',
        'image/jpeg',
        'image/webp',
        'application/pdf'
    ]);
    const MAX_ATTACHMENT_BYTES = 250 * 1024; // 250 KB raw / bounded data URL

    const state = {
        session: null,
        activeTabId: 'tab-points',
        loading: false,
        loadedOnce: false,
        lastSyncedAt: null,
        metrics: {
            maxBlocks: 10000,
            mintedCount: 0,
            availableSlots: 10000,
            capacityReached: false,
            totalEventsConducted: 0,
            totalChallengesPending: 0,
            totalMatchesScheduled: 0,
            totalCertificatesIssued: 0
        },
        events: [],
        challenges: [],
        matches: [],
        certificates: [],
        players: [],
        auditLogs: [],
        publicBlocks: [],
        pendingCertAttachmentDataUrl: '',
        inFlightKeys: new Set(),
        domBound: false
    };

    /* ------------------------------------------------------------------
       UTILITIES: Escaping, Safe URLs, Idempotency Keys, Feedback
    ------------------------------------------------------------------ */
    function esc(val) {
        if (val === null || val === undefined) return '';
        return String(val)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function isSafeHttpUrl(url) {
        if (!url || typeof url !== 'string') return false;
        const trimmed = url.trim();
        return /^https:\/\/[^\s<>"']+$/i.test(trimmed);
    }

    function isSafeAttachmentUrl(url) {
        if (!url || typeof url !== 'string') return false;
        const trimmed = url.trim();
        if (isSafeHttpUrl(trimmed)) return true;
        return /^data:(image\/(?:png|jpeg|webp)|application\/pdf);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) && trimmed.length <= 410000;
    }

    function newIdempotencyKey() {
        if (global.crypto && typeof global.crypto.randomUUID === 'function') {
            return global.crypto.randomUUID();
        }
        if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
            const bytes = new Uint8Array(16);
            global.crypto.getRandomValues(bytes);
            bytes[6] = (bytes[6] & 0x0f) | 0x40;
            bytes[8] = (bytes[8] & 0x3f) | 0x80;
            const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
            return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
        }
        return 'idem-' + Date.now() + '-' + Math.random().toString(36).slice(2, 12);
    }

    function formatDateShort(iso) {
        if (!iso) return '—';
        try {
            const d = new Date(iso);
            if (Number.isNaN(d.getTime())) return String(iso);
            return d.toLocaleString('en-IN', {
                year: 'numeric',
                month: 'short',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (_) {
            return String(iso);
        }
    }

    function setBanner(bannerId, message, type) {
        const el = document.getElementById(bannerId);
        if (!el) return;
        if (!message) {
            el.className = 'arena-feedback-banner';
            el.textContent = '';
            el.style.display = 'none';
            return;
        }
        el.style.display = 'block';
        el.className = 'arena-feedback-banner ' + (type === 'error' ? 'is-error' : type === 'pending' ? 'is-pending' : 'is-ok');
        el.textContent = message;
        if (type === 'ok') {
            clearTimeout(el._hideTimer);
            el._hideTimer = setTimeout(() => {
                if (el.classList.contains('is-ok')) {
                    el.style.display = 'none';
                }
            }, 5500);
        }
    }

    function setActiveTabFeedback(message, type) {
        const map = {
            'tab-arena-overview': 'arena-overview-feedback',
            'tab-arena-events': 'arena-events-feedback',
            'tab-arena-matches': 'arena-matches-feedback',
            'tab-arena-certificates': 'arena-certs-feedback',
            'tab-arena-players': 'arena-players-feedback'
        };
        const targetId = map[state.activeTabId] || 'arena-overview-feedback';
        setBanner(targetId, message, type);
    }

    function setRolePill(text, pillClass) {
        const pill = document.getElementById('arena-admin-role-pill');
        if (!pill) return;
        pill.className = 'arena-pill ' + (pillClass || 'neutral');
        pill.textContent = text;
    }

    function openModal(el) {
        if (!el) return;
        el.style.display = 'flex';
        el.classList.add('active');
    }

    function closeModal(el) {
        if (!el) return;
        el.classList.remove('active');
        el.style.display = 'none';
    }

    /* ------------------------------------------------------------------
       AUTH TOKEN & API TRANSPORT
    ------------------------------------------------------------------ */
    async function resolveIdToken() {
        if (state.session && typeof state.session.getIdToken === 'function') {
            return await state.session.getIdToken();
        }
        if (state.session && state.session.user && typeof state.session.user.getIdToken === 'function') {
            return await state.session.user.getIdToken();
        }
        if (global.firebase && typeof global.firebase.auth === 'function') {
            const fbAuth = global.firebase.auth();
            if (fbAuth && fbAuth.currentUser && typeof fbAuth.currentUser.getIdToken === 'function') {
                return await fbAuth.currentUser.getIdToken();
            }
        }
        return null;
    }

    async function apiRequest(url, options = {}) {
        const headers = Object.assign({ 'Accept': 'application/json' }, options.headers || {});
        if (options.auth !== false) {
            const token = await resolveIdToken();
            if (!token) {
                const err = new Error('Missing admin session token. Please sign in as Master Admin.');
                err.status = 401;
                throw err;
            }
            headers['Authorization'] = 'Bearer ' + token;
        }
        const res = await fetch(url, {
            method: options.method || 'GET',
            headers,
            body: options.body,
            cache: 'no-store'
        });
        let json = null;
        try {
            json = await res.json();
        } catch (_) {
            json = null;
        }
        if (!res.ok) {
            const msg = (json && (json.detail || json.message || json.error)) || `HTTP ${res.status}`;
            const err = new Error(msg);
            err.status = res.status;
            err.code = json && json.error ? json.error : 'request_failed';
            err.payload = json;
            throw err;
        }
        return json;
    }

    async function postArenaAdmin(payload, lockKey, triggerBtn, busyLabel) {
        if (lockKey && state.inFlightKeys.has(lockKey)) {
            return null;
        }
        if (lockKey) state.inFlightKeys.add(lockKey);

        const prevText = triggerBtn ? triggerBtn.textContent : '';
        if (triggerBtn) {
            triggerBtn.disabled = true;
            if (busyLabel) triggerBtn.textContent = busyLabel;
        }

        try {
            const bodyObj = Object.assign({}, payload, {
                idempotencyKey: payload.idempotencyKey || newIdempotencyKey()
            });
            const json = await apiRequest('/api/arena-admin', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bodyObj)
            });
            return json;
        } finally {
            if (lockKey) state.inFlightKeys.delete(lockKey);
            if (triggerBtn) {
                triggerBtn.disabled = false;
                triggerBtn.textContent = prevText;
            }
        }
    }

    /* ------------------------------------------------------------------
       STATE SYNC & DATA NORMALIZATION
    ------------------------------------------------------------------ */
    async function refreshArenaAdminState(options = {}) {
        if (state.loading && !options.force) return;
        state.loading = true;
        if (!options.silent) {
            setActiveTabFeedback('⏳ Syncing Streak Arena data from server...', 'pending');
        }
        try {
            const adminRes = await apiRequest('/api/arena-admin', { method: 'GET' });

            if (adminRes && adminRes.ok) {
                state.metrics = Object.assign({}, state.metrics, adminRes.metrics || {});
                state.events = Array.isArray(adminRes.events) ? adminRes.events : [];
                state.challenges = Array.isArray(adminRes.challenges) ? adminRes.challenges : [];
                state.matches = Array.isArray(adminRes.matches) ? adminRes.matches : [];
                state.certificates = Array.isArray(adminRes.certificates) ? adminRes.certificates : [];
                state.players = Array.isArray(adminRes.players) ? adminRes.players : [];
                state.auditLogs = Array.isArray(adminRes.auditLogs) ? adminRes.auditLogs : [];
                state.publicBlocks = Array.isArray(adminRes.blocks) ? adminRes.blocks : [];
                state.customCategories = Array.isArray(adminRes.customCategories) ? adminRes.customCategories : [];
                populateEventCategorySelect();
                refreshActWinEventDropdowns();
                state.loadedOnce = true;
                state.lastSyncedAt = new Date();
                setRolePill('👑 Admin Verified', 'active');
            }

            if (!adminRes || !Array.isArray(adminRes.blocks)) {
                const publicRes = await apiRequest('/api/arena-public?view=state', { method: 'GET', auth: false }).catch(() => null);
                if (publicRes && publicRes.ok && Array.isArray(publicRes.blocks)) {
                    state.publicBlocks = publicRes.blocks;
                }
            }

            renderAllArenaPanels();
            if (!options.silent) {
                setActiveTabFeedback('', '');
            }
        } catch (err) {
            if (err && (err.status === 401 || err.status === 403)) {
                setRolePill('⛔ Unauthorized', 'locked');
            } else {
                setRolePill('⚠️ Sync Error', 'pending');
            }
            setActiveTabFeedback(`❌ Could not load Streak Arena admin data: ${err.message}`, 'error');
        } finally {
            state.loading = false;
            const syncedLabel = document.getElementById('arena-last-synced-label');
            if (syncedLabel && state.lastSyncedAt) {
                syncedLabel.textContent = `Synced ${state.lastSyncedAt.toLocaleTimeString()}`;
            }
        }
    }

    function getPlayerMap() {
        const map = new Map();
        state.players.forEach(p => {
            if (p && p.uid) map.set(p.uid, p);
        });
        return map;
    }

    function playerDisplayName(uid, playerMap) {
        if (!uid) return '—';
        const p = (playerMap || getPlayerMap()).get(uid);
        return p ? p.name : uid;
    }

    function computeOfficialStandings(players) {
        const eligible = (players || []).filter(p =>
            p &&
            p.accountStatus !== 'locked' &&
            (p.enteredLeaderboard || (p.centralEventsWon || 0) >= 1 || (p.blocksOwned || 0) >= 1 || (p.challengeVictories || 0) >= 1 || (p.matchesPlayed || 0) >= 1)
        );
        eligible.sort((a, b) => {
            const diffBlocks = (b.blocksOwned || 0) - (a.blocksOwned || 0);
            if (diffBlocks !== 0) return diffBlocks;
            const diffOpp = (b.uniqueOpponentsDefeated || 0) - (a.uniqueOpponentsDefeated || 0);
            if (diffOpp !== 0) return diffOpp;
            const diffEvt = (b.centralEventsWon || 0) - (a.centralEventsWon || 0);
            if (diffEvt !== 0) return diffEvt;
            const diffCh = (b.challengeVictories || 0) - (a.challengeVictories || 0);
            if (diffCh !== 0) return diffCh;
            return String(a.name || '').localeCompare(String(b.name || ''));
        });

        let lastTuple = '';
        let currentRank = 0;
        return eligible.map((p, idx) => {
            const tuple = `${p.blocksOwned || 0}|${p.uniqueOpponentsDefeated || 0}|${p.centralEventsWon || 0}`;
            if (tuple !== lastTuple) {
                currentRank = idx + 1;
                lastTuple = tuple;
            }
            return Object.assign({}, p, { officialRank: currentRank });
        });
    }

    /* ------------------------------------------------------------------
       RENDERERS
    ------------------------------------------------------------------ */
    function renderAllArenaPanels() {
        renderOverviewTab();
        renderEventsTab();
        renderMatchesTab();
        renderCertificatesTab();
        renderPlayersAndAuditTab();
    }

    function renderOverviewTab() {
        const m = state.metrics || {};
        const maxBlocks = Number(m.maxBlocks || 10000);
        const mintedCount = Number(m.mintedCount || 0);
        const availableSlots = Math.max(0, maxBlocks - mintedCount);
        const capReached = Boolean(m.capacityReached || mintedCount >= maxBlocks);

        const elMinted = document.getElementById('arena-kpi-minted');
        const elSlots = document.getElementById('arena-kpi-slots');
        const elBar = document.getElementById('arena-capacity-bar-fill');
        if (elMinted) elMinted.textContent = `${mintedCount.toLocaleString()} / ${maxBlocks.toLocaleString()}`;
        if (elSlots) {
            elSlots.textContent = capReached
                ? 'CAP REACHED (10,000 / 10,000) — Minting Disabled'
                : `${availableSlots.toLocaleString()} slots available`;
        }
        if (elBar) {
            const pct = Math.min(100, (mintedCount / Math.max(1, maxBlocks)) * 100);
            elBar.style.width = `${pct.toFixed(2)}%`;
            elBar.classList.toggle('is-full', capReached);
        }

        const activePlayers = state.players.filter(p => p.accountStatus === 'active');
        const zeroBlockActive = activePlayers.filter(p => (p.blocksOwned || 0) === 0);
        const elPlayers = document.getElementById('arena-kpi-players');
        const elZero = document.getElementById('arena-kpi-zero-block');
        if (elPlayers) elPlayers.textContent = String(state.players.length);
        if (elZero) elZero.textContent = `${activePlayers.length} active • ${zeroBlockActive.length} zero-block`;

        const openEvents = state.events.filter(e => e.status === 'open').length;
        const completedEvents = state.events.filter(e => e.status === 'completed').length;
        const elEvents = document.getElementById('arena-kpi-events');
        const elEventsSub = document.getElementById('arena-kpi-events-sub');
        if (elEvents) elEvents.textContent = String(state.events.length);
        if (elEventsSub) elEventsSub.textContent = `${openEvents} open • ${completedEvents} completed`;

        const pendingCh = state.challenges.filter(c => c.status === 'pending' || c.status === 'accepted').length;
        const scheduledMatches = state.matches.filter(mt => mt.status === 'scheduled').length;
        const elMatches = document.getElementById('arena-kpi-matches');
        const elMatchesSub = document.getElementById('arena-kpi-matches-sub');
        if (elMatches) elMatches.textContent = String(state.matches.length);
        if (elMatchesSub) elMatchesSub.textContent = `${pendingCh} pending/accepted • ${scheduledMatches} scheduled`;

        const activeCerts = state.certificates.filter(c => c.status === 'active').length;
        const revokedCerts = state.certificates.filter(c => c.status === 'revoked').length;
        const elCerts = document.getElementById('arena-kpi-certs');
        const elCertsSub = document.getElementById('arena-kpi-certs-sub');
        if (elCerts) elCerts.textContent = String(state.certificates.length);
        if (elCertsSub) elCertsSub.textContent = `${activeCerts} active • ${revokedCerts} revoked`;

        // Leaderboard Snapshot
        const standings = computeOfficialStandings(state.players);
        const lbBadge = document.getElementById('arena-overview-lb-count');
        if (lbBadge) lbBadge.textContent = `${standings.length} Ranked`;

        const searchEl = document.getElementById('arena-overview-lb-search');
        const query = searchEl ? searchEl.value.trim().toLowerCase() : '';
        const filteredLb = standings.filter(p => {
            if (!query) return true;
            return `${p.officialRank} ${p.name || ''} ${p.collegeOrg || ''}`.toLowerCase().includes(query);
        });

        const lbTbody = document.getElementById('arena-overview-lb-tbody');
        if (lbTbody) {
            if (filteredLb.length === 0) {
                lbTbody.innerHTML = `<tr><td colspan="5" class="arena-empty-state">${standings.length === 0 ? 'No competitive standings recorded yet.' : 'No players match your search.'}</td></tr>`;
            } else {
                lbTbody.innerHTML = filteredLb.slice(0, 50).map(p => `
                    <tr>
                        <td><strong>#${p.officialRank}</strong></td>
                        <td>
                            <div style="font-weight: 800; color: var(--text-primary);">${esc(p.name)}</div>
                            <div style="font-size: 0.72rem; color: var(--text-muted);">${esc(p.collegeOrg || 'Independent')}</div>
                        </td>
                        <td><strong>${p.blocksOwned || 0}</strong></td>
                        <td>${p.uniqueOpponentsDefeated || 0}</td>
                        <td>${p.centralEventsWon || 0}</td>
                    </tr>
                `).join('');
            }
        }

        // Latest Audit Feed
        const auditBadge = document.getElementById('arena-overview-audit-count');
        if (auditBadge) auditBadge.textContent = `${state.auditLogs.length} Logs`;
        const auditFeed = document.getElementById('arena-overview-audit-feed');
        if (auditFeed) {
            if (state.auditLogs.length === 0) {
                auditFeed.innerHTML = `<div class="arena-empty-state">No admin audit logs recorded yet.</div>`;
            } else {
                auditFeed.innerHTML = state.auditLogs.slice(0, 15).map(log => `
                    <div class="arena-entity-card" style="padding: 10px 12px;">
                        <div class="arena-entity-top">
                            <span class="arena-pill neutral">${esc(log.action)}</span>
                            <span style="font-size: 0.7rem; color: var(--text-muted);">${esc(formatDateShort(log.createdAt))}</span>
                        </div>
                        <p class="arena-entity-desc">${esc(log.summary)}</p>
                        <div class="arena-entity-meta">
                            <span>Target: <strong>${esc(log.targetType)}</strong> (${esc(log.targetId)})</span>
                            <span>Actor: ${esc(log.actorUid)}</span>
                        </div>
                    </div>
                `).join('');
            }
        }
    }

    function renderEventParticipantsChecklist() {
        const container = document.getElementById('arena-ev-part-checklist');
        const countEl = document.getElementById('arena-ev-part-count');
        const searchEl = document.getElementById('arena-ev-part-search');
        if (!container) return;

        const prevChecked = new Set();
        container.querySelectorAll('.arena-ev-part-chk:checked').forEach(chk => prevChecked.add(chk.value));
        if (state._presetEventParticipants) {
            prevChecked.clear();
            state._presetEventParticipants.forEach(uid => prevChecked.add(uid));
            state._presetEventParticipants = null;
        }

        const eligiblePlayers = state.players
            .filter(p => p && p.accountStatus !== 'locked')
            .slice()
            .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));

        if (eligiblePlayers.length === 0) {
            container.innerHTML = `<div class="arena-empty-state">No unlocked Arena players found.</div>`;
            if (countEl) countEl.textContent = '0 selected';
            return;
        }

        const query = searchEl ? searchEl.value.trim().toLowerCase() : '';
        container.innerHTML = eligiblePlayers.map(p => {
            const checked = prevChecked.has(p.uid);
            const hay = `${p.name || ''} ${p.collegeOrg || ''} ${p.uid}`.toLowerCase();
            const hiddenStyle = query && !hay.includes(query) ? ' style="display:none;"' : '';
            return `
                <label class="arena-check-card${checked ? ' selected' : ''}" data-hay="${esc(hay)}"${hiddenStyle}>
                    <input type="checkbox" class="arena-ev-part-chk" value="${esc(p.uid)}"${checked ? ' checked' : ''}>
                    <div class="arena-check-info">
                        <strong>${esc(p.name)}</strong>
                        <span>${esc(p.collegeOrg || 'Player')} • ${p.blocksOwned || 0} blk</span>
                    </div>
                </label>
            `;
        }).join('');

        const updateCount = () => {
            const selected = container.querySelectorAll('.arena-ev-part-chk:checked').length;
            if (countEl) countEl.textContent = `${selected} selected`;
            container.querySelectorAll('.arena-check-card').forEach(card => {
                const chk = card.querySelector('.arena-ev-part-chk');
                card.classList.toggle('selected', Boolean(chk && chk.checked));
            });
        };

        container.querySelectorAll('.arena-ev-part-chk').forEach(chk => {
            chk.addEventListener('change', updateCount);
        });
        updateCount();
    }

    function renderEventsTab() {
        const minted = Number(state.metrics.mintedCount || 0);
        const max = Number(state.metrics.maxBlocks || 10000);
        const capReached = Boolean(state.metrics.capacityReached || minted >= max);
        const capPill = document.getElementById('arena-events-cap-pill');
        if (capPill) {
            capPill.className = 'arena-pill ' + (capReached ? 'revoked' : 'open');
            capPill.textContent = capReached
                ? `⛔ ${minted.toLocaleString()} / ${max.toLocaleString()} CAP REACHED`
                : `${minted.toLocaleString()} / ${max.toLocaleString()} Blocks Minted`;
        }

        renderEventParticipantsChecklist();

        const listEl = document.getElementById('arena-events-roster-list');
        if (!listEl) return;

        const query = (document.getElementById('arena-events-search')?.value || '').trim().toLowerCase();
        const statusFilter = document.getElementById('arena-events-status-filter')?.value || 'all';
        const pMap = getPlayerMap();

        const filtered = state.events.filter(ev => {
            if (!ev) return false;
            if (statusFilter !== 'all' && ev.status !== statusFilter) return false;
            if (query) {
                const hay = `${ev.eventId || ''} ${ev.title || ''} ${ev.category || ''} ${ev.format || ''}`.toLowerCase();
                if (!hay.includes(query)) return false;
            }
            return true;
        });

        if (filtered.length === 0) {
            listEl.innerHTML = `<div class="arena-empty-state">No Central Events match the current filter.</div>`;
            return;
        }

        listEl.innerHTML = filtered.map(ev => {
            const participantsCount = Array.isArray(ev.participantUids) ? ev.participantUids.length : 0;
            const winnerName = ev.winnerUid ? playerDisplayName(ev.winnerUid, pMap) : null;
            const canDeclare = ev.status === 'open' || ev.status === 'draft';
            const canEdit = true;
            return `
                <article class="arena-entity-card" data-event-id="${esc(ev.eventId)}">
                    <div class="arena-entity-top">
                        <div>
                            <h5 class="arena-entity-title">${esc(ev.title)}</h5>
                            <div class="arena-entity-meta">
                                <span><strong>${esc(ev.eventId)}</strong></span>
                                <span>&bull; ${esc(ev.category)}</span>
                                <span>&bull; ${esc(ev.format)}</span>
                                <span>&bull; 📅 ${esc(ev.eventDate)}</span>
                                <span>&bull; 👥 ${participantsCount} participants</span>
                            </div>
                        </div>
                        <span class="arena-pill ${esc(ev.status)}">${esc(ev.status)}</span>
                    </div>
                    <p class="arena-entity-desc">${esc(ev.description)}</p>
                    ${ev.status === 'completed' ? `
                        <div class="arena-entity-meta" style="color: var(--text-primary); font-weight: 700;">
                            <span>🏆 Winner: <strong>${esc(winnerName)}</strong></span>
                            ${ev.mintedBlockId ? `<span>&bull; 🧱 Minted: <strong>${esc(ev.mintedBlockId)}</strong></span>` : ''}
                            ${ev.certificateId ? `<span>&bull; 🎖️ Cert: <strong>${esc(ev.certificateId)}</strong></span>` : ''}
                        </div>
                    ` : ''}
                    <div class="arena-entity-actions">
                        ${canEdit ? `<button type="button" class="arena-btn-sm btn-arena-edit-event" data-event-id="${esc(ev.eventId)}">✏️ Edit</button>` : ''}
                        ${canDeclare ? `
                            <button type="button" class="arena-btn-sm is-emerald btn-arena-open-declare" data-event-id="${esc(ev.eventId)}"${capReached ? ' disabled title="10,000 block cap reached"' : ''}>
                                🏆 Declare Winner &amp; Mint Block
                            </button>
                        ` : ''}
                    </div>
                </article>
            `;
        }).join('');

        listEl.querySelectorAll('.btn-arena-edit-event').forEach(btn => {
            btn.addEventListener('click', () => loadEventIntoForm(btn.getAttribute('data-event-id')));
        });
        listEl.querySelectorAll('.btn-arena-open-declare').forEach(btn => {
            btn.addEventListener('click', () => openDeclareWinnerModal(btn.getAttribute('data-event-id')));
        });
    }

    const BASE_EVENT_CATEGORIES = [
        'Impromptu Debate',
        'Parliamentary Clash',
        'Stage Presence',
        'Case Challenge',
        'Fluency Championship',
        'General Arena'
    ];

    function populateEventCategorySelect(selectedValue) {
        const sel = document.getElementById('arena-event-category');
        if (!sel) return;
        const keep = selectedValue !== undefined ? selectedValue : sel.value;
        const merged = [];
        const seen = new Set();
        const add = (c) => {
            const clean = String(c || '').trim();
            if (!clean) return;
            const k = clean.toLowerCase();
            if (seen.has(k)) return;
            seen.add(k);
            merged.push(clean);
        };
        BASE_EVENT_CATEGORIES.forEach(add);
        (state.customCategories || []).forEach(add);
        (state.events || []).forEach(ev => add(ev && ev.category));
        sel.innerHTML = `<option value="">None / Unspecified</option>` +
            merged.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
        if (keep && merged.some(c => c.toLowerCase() === String(keep).toLowerCase())) {
            const exact = merged.find(c => c.toLowerCase() === String(keep).toLowerCase());
            sel.value = exact;
        } else {
            sel.value = '';
        }
    }

    function loadEventIntoForm(eventId) {
        const ev = state.events.find(e => e.eventId === eventId);
        if (!ev) return;
        populateEventCategorySelect(ev.category || '');
        document.getElementById('arena-event-edit-id').value = ev.eventId;
        document.getElementById('arena-event-title').value = ev.title || '';
        document.getElementById('arena-event-category').value = ev.category || '';
        document.getElementById('arena-event-format').value = ev.format || '';
        document.getElementById('arena-event-date').value = ev.eventDate || '';
        const statusSel = document.getElementById('arena-event-status');
        if (statusSel) {
            if (ev.status === 'completed') {
                statusSel.value = 'completed';
                statusSel.disabled = true;
            } else {
                statusSel.disabled = false;
                statusSel.value = ev.status || 'open';
            }
        }
        document.getElementById('arena-event-desc').value = ev.description || '';
        state._presetEventParticipants = Array.isArray(ev.participantUids) ? ev.participantUids.slice() : [];
        renderEventParticipantsChecklist();

        const heading = document.getElementById('arena-event-form-heading');
        const submitBtn = document.getElementById('btn-arena-save-event');
        const cancelBtn = document.getElementById('btn-arena-cancel-event-edit');
        if (heading) heading.textContent = `✏️ Edit Central Event (${ev.eventId})`;
        if (submitBtn) submitBtn.textContent = '💾 Update Central Event';
        if (cancelBtn) cancelBtn.style.display = 'inline-flex';
        document.getElementById('arena-event-title')?.focus();
    }

    function resetEventForm() {
        const form = document.getElementById('arena-event-form');
        const statusSel = document.getElementById('arena-event-status');
        if (statusSel) statusSel.disabled = false;
        if (form) form.reset();
        const editId = document.getElementById('arena-event-edit-id');
        if (editId) editId.value = '';
        state._presetEventParticipants = [];
        renderEventParticipantsChecklist();

        const heading = document.getElementById('arena-event-form-heading');
        const submitBtn = document.getElementById('btn-arena-save-event');
        const cancelBtn = document.getElementById('btn-arena-cancel-event-edit');
        if (heading) heading.textContent = '➕ Create Central Event';
        if (submitBtn) submitBtn.textContent = 'Publish Central Event';
        if (cancelBtn) cancelBtn.style.display = 'none';
    }

    function openDeclareWinnerModal(eventId) {
        const ev = state.events.find(e => e.eventId === eventId);
        if (!ev) return;
        const modal = document.getElementById('arena-declare-winner-modal');
        document.getElementById('arena-winner-event-id').value = ev.eventId;
        document.getElementById('arena-winner-event-summary').textContent =
            `${ev.eventId} — ${ev.title} (${ev.category}, ${ev.eventDate})`;
        document.getElementById('arena-winner-cert-position').value = '1st Place — Champion';
        document.getElementById('arena-winner-cert-url').value = '';
        setBanner('arena-winner-modal-error', '', '');

        const select = document.getElementById('arena-winner-player-select');
        const eligiblePlayers = state.players
            .filter(p => p && p.accountStatus !== 'locked')
            .slice()
            .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
        const participantSet = new Set(Array.isArray(ev.participantUids) ? ev.participantUids : []);
        eligiblePlayers.sort((a, b) => {
            const aIn = participantSet.has(a.uid) ? 0 : 1;
            const bIn = participantSet.has(b.uid) ? 0 : 1;
            if (aIn !== bIn) return aIn - bIn;
            return String(a.name || '').localeCompare(String(b.name || ''));
        });

        if (eligiblePlayers.length === 0) {
            select.innerHTML = `<option value="">No unlocked players available</option>`;
        } else {
            select.innerHTML = `<option value="">-- Select Official Winner --</option>` +
                eligiblePlayers.map(p => {
                    const tags = [];
                    if (participantSet.has(p.uid)) tags.push('Registered');
                    if (p.accountStatus === 'pending_activation') tags.push('Pending Activation');
                    const tagStr = tags.length ? ` [${tags.join(' • ')}]` : '';
                    return `<option value="${esc(p.uid)}">${esc(p.name)} (${esc(p.collegeOrg || 'Player')} • ${p.blocksOwned || 0} blk)${esc(tagStr)}</option>`;
                }).join('');
        }
        const winnerCodeEl = document.getElementById('arena-winner-cert-code');
        if (winnerCodeEl) winnerCodeEl.value = '';
        const winnerTempPwEl = document.getElementById('arena-winner-temp-pw');
        if (winnerTempPwEl) winnerTempPwEl.value = '';
        syncTempPwVisibility('arena-winner-player-select', 'arena-winner-temp-pw-wrap');
        openModal(modal);
    }

    function syncTempPwVisibility(selectId, wrapId) {
        const uid = document.getElementById(selectId)?.value || '';
        const wrap = document.getElementById(wrapId);
        if (!wrap) return;
        const p = state.players.find(x => x && x.uid === uid);
        wrap.style.display = (p && p.accountStatus === 'pending_activation') ? '' : 'none';
    }

    function renderMatchesTab() {
        const pMap = getPlayerMap();
        const pendingCount = state.challenges.filter(c => c.status === 'pending' || c.status === 'accepted').length;
        const schedCount = state.matches.filter(m => m.status === 'scheduled').length;
        const summaryPill = document.getElementById('arena-matches-summary-pill');
        if (summaryPill) {
            summaryPill.textContent = `${state.challenges.length} Challenges (${pendingCount} open) • ${state.matches.length} Matches (${schedCount} scheduled)`;
        }

        // Render Challenges
        const chList = document.getElementById('arena-challenges-list');
        if (chList) {
            const qCh = (document.getElementById('arena-challenges-search')?.value || '').trim().toLowerCase();
            const fCh = document.getElementById('arena-challenges-filter')?.value || 'all';
            const filteredCh = state.challenges.filter(ch => {
                if (!ch) return false;
                if (fCh !== 'all' && ch.status !== fCh) return false;
                if (qCh) {
                    const cName = playerDisplayName(ch.challengerUid, pMap);
                    const oName = playerDisplayName(ch.opponentUid, pMap);
                    const hay = `${ch.challengeId || ''} ${cName} ${oName} ${ch.format || ''} ${ch.message || ''}`.toLowerCase();
                    if (!hay.includes(qCh)) return false;
                }
                return true;
            });

            if (filteredCh.length === 0) {
                chList.innerHTML = `<div class="arena-empty-state">No challenges match the current filter.</div>`;
            } else {
                chList.innerHTML = filteredCh.map(ch => {
                    const challenger = pMap.get(ch.challengerUid);
                    const opponent = pMap.get(ch.opponentUid);
                    const cName = challenger ? `${challenger.name} (${challenger.blocksOwned || 0} blk)` : ch.challengerUid;
                    const oName = opponent ? `${opponent.name} (${opponent.blocksOwned || 0} blk)` : ch.opponentUid;
                    const canReview = ch.status === 'pending';
                    const canSchedule = ch.status === 'accepted' || ch.status === 'pending';
                    return `
                        <article class="arena-entity-card" data-challenge-id="${esc(ch.challengeId)}">
                            <div class="arena-entity-top">
                                <div>
                                    <h5 class="arena-entity-title">${esc(cName)} ⚔️ ${esc(oName)}</h5>
                                    <div class="arena-entity-meta">
                                        <span><strong>${esc(ch.challengeId)}</strong></span>
                                        <span>&bull; ${esc(ch.format || '1v1 Match')}</span>
                                        ${ch.targetBlockSeq ? `<span>&bull; 🎯 Target: Block ${String(ch.targetBlockSeq).padStart(3, '0')}</span>` : ''}
                                        <span>&bull; ${esc(formatDateShort(ch.createdAt))}</span>
                                    </div>
                                </div>
                                <span class="arena-pill ${esc(ch.status)}">${esc(ch.status)}</span>
                            </div>
                            ${ch.message ? `<p class="arena-entity-desc">"${esc(ch.message)}"</p>` : ''}
                            ${ch.rejectionReason ? `<p class="arena-entity-desc" style="color: #dc2626;">Rejection reason: ${esc(ch.rejectionReason)}</p>` : ''}
                            <div class="arena-entity-actions">
                                ${canReview ? `
                                    <button type="button" class="arena-btn-sm is-emerald btn-arena-ch-approve" data-challenge-id="${esc(ch.challengeId)}">✓ Accept</button>
                                    <button type="button" class="arena-btn-sm is-danger btn-arena-ch-reject" data-challenge-id="${esc(ch.challengeId)}">✕ Reject</button>
                                ` : ''}
                                ${canSchedule ? `
                                    <button type="button" class="arena-btn-sm is-primary btn-arena-ch-schedule" data-challenge-id="${esc(ch.challengeId)}">📅 Schedule Match</button>
                                ` : ''}
                                ${ch.matchId ? `<span class="arena-sync-meta">Match: <strong>${esc(ch.matchId)}</strong></span>` : ''}
                            </div>
                        </article>
                    `;
                }).join('');

                chList.querySelectorAll('.btn-arena-ch-approve').forEach(btn => {
                    btn.addEventListener('click', () => handleReviewChallenge(btn.getAttribute('data-challenge-id'), 'accept', btn));
                });
                chList.querySelectorAll('.btn-arena-ch-reject').forEach(btn => {
                    btn.addEventListener('click', () => handleReviewChallenge(btn.getAttribute('data-challenge-id'), 'reject', btn));
                });
                chList.querySelectorAll('.btn-arena-ch-schedule').forEach(btn => {
                    btn.addEventListener('click', () => openScheduleMatchModal(btn.getAttribute('data-challenge-id')));
                });
            }
        }

        // Render Official Matches
        const mList = document.getElementById('arena-matches-list');
        if (mList) {
            const qM = (document.getElementById('arena-matches-search')?.value || '').trim().toLowerCase();
            const fM = document.getElementById('arena-matches-filter')?.value || 'all';
            const filteredM = state.matches.filter(mt => {
                if (!mt) return false;
                if (fM !== 'all' && mt.status !== fM) return false;
                if (qM) {
                    const cName = playerDisplayName(mt.challengerUid, pMap);
                    const oName = playerDisplayName(mt.opponentUid, pMap);
                    const hay = `${mt.matchId || ''} ${mt.challengeId || ''} ${cName} ${oName} ${mt.format || ''}`.toLowerCase();
                    if (!hay.includes(qM)) return false;
                }
                return true;
            });

            if (filteredM.length === 0) {
                mList.innerHTML = `<div class="arena-empty-state">No official matches match the current filter.</div>`;
            } else {
                mList.innerHTML = filteredM.map(mt => {
                    const cName = playerDisplayName(mt.challengerUid, pMap);
                    const oName = playerDisplayName(mt.opponentUid, pMap);
                    const wName = mt.winnerUid ? playerDisplayName(mt.winnerUid, pMap) : null;
                    return `
                        <article class="arena-entity-card" data-match-id="${esc(mt.matchId)}">
                            <div class="arena-entity-top">
                                <div>
                                    <h5 class="arena-entity-title">${esc(cName)} vs ${esc(oName)}</h5>
                                    <div class="arena-entity-meta">
                                        <span><strong>${esc(mt.matchId)}</strong></span>
                                        <span>&bull; ${esc(mt.challengeId || '')}</span>
                                        <span>&bull; ${esc(mt.format || '1v1')}</span>
                                        <span>&bull; 🕒 ${esc(formatDateShort(mt.scheduledAt))}</span>
                                    </div>
                                </div>
                                <span class="arena-pill ${esc(mt.status)}">${esc(mt.status)}</span>
                            </div>
                            ${mt.venueOrLink ? `<div class="arena-entity-meta"><span>📍 Venue / Link: <strong>${esc(mt.venueOrLink)}</strong></span></div>` : ''}
                            ${mt.status === 'completed' ? `
                                <div class="arena-entity-meta" style="color: var(--text-primary); font-weight: 700;">
                                    <span>🏆 Winner: <strong>${esc(wName || '—')}</strong></span>
                                    <span>&bull; ${mt.transferredBlockId ? `🧱 Transferred: <strong>${esc(mt.transferredBlockId)}</strong>` : '0 blocks transferred'}</span>
                                    ${mt.isReclamation ? `<span class="arena-pill reclaim">🔄 Reclaimed</span>` : ''}
                                </div>
                            ` : ''}
                            ${mt.resolutionNote ? `<p class="arena-entity-desc">Note: ${esc(mt.resolutionNote)}</p>` : ''}
                            <div class="arena-entity-actions">
                                ${mt.status === 'scheduled' ? `
                                    <button type="button" class="arena-btn-sm is-emerald btn-arena-open-resolve" data-match-id="${esc(mt.matchId)}">⚖️ Confirm Result</button>
                                ` : ''}
                            </div>
                        </article>
                    `;
                }).join('');

                mList.querySelectorAll('.btn-arena-open-resolve').forEach(btn => {
                    btn.addEventListener('click', () => openResolveMatchModal(btn.getAttribute('data-match-id')));
                });
            }
        }
    }

    async function handleReviewChallenge(challengeId, decision, btnEl) {
        if (decision === 'reject') {
            openRejectChallengeModal(challengeId);
            return;
        }
        try {
            setBanner('arena-matches-feedback', `⏳ Updating challenge ${challengeId}...`, 'pending');
            await postArenaAdmin({
                action: 'review_challenge',
                challengeId,
                decision
            }, `review:${challengeId}:${decision}`, btnEl, '...');
            await refreshArenaAdminState({ silent: true, force: true });
            setBanner('arena-matches-feedback', `✓ Challenge ${challengeId} accepted.`, 'ok');
        } catch (err) {
            setBanner('arena-matches-feedback', `❌ Failed to update challenge: ${err.message}`, 'error');
        }
    }

    function openRejectChallengeModal(challengeId) {
        const ch = state.challenges.find(c => c.challengeId === challengeId);
        if (!ch) return;
        const pMap = getPlayerMap();
        document.getElementById('arena-reject-ch-id').value = ch.challengeId;
        document.getElementById('arena-reject-ch-summary').textContent =
            `${ch.challengeId}: ${playerDisplayName(ch.challengerUid, pMap)} vs ${playerDisplayName(ch.opponentUid, pMap)}`;
        document.getElementById('arena-reject-ch-reason').value = 'Invalid or duplicate challenge';
        setBanner('arena-reject-ch-error', '', '');
        openModal(document.getElementById('arena-reject-challenge-modal'));
    }

    function openScheduleMatchModal(challengeId) {
        const ch = state.challenges.find(c => c.challengeId === challengeId);
        if (!ch) return;
        const pMap = getPlayerMap();
        const modal = document.getElementById('arena-schedule-match-modal');
        document.getElementById('arena-sched-challenge-id').value = ch.challengeId;
        document.getElementById('arena-sched-challenge-summary').textContent =
            `${ch.challengeId}: ${playerDisplayName(ch.challengerUid, pMap)} vs ${playerDisplayName(ch.opponentUid, pMap)}`;

        // Default datetime: tomorrow at 18:00 local
        const dt = new Date(Date.now() + 24 * 60 * 60 * 1000);
        dt.setMinutes(0, 0, 0);
        const pad = n => String(n).padStart(2, '0');
        const localStr = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}T${pad(dt.getHours())}:${pad(dt.getMinutes())}`;
        document.getElementById('arena-sched-datetime').value = localStr;
        document.getElementById('arena-sched-format').value = ch.format || '1v1 Impromptu Debate';
        document.getElementById('arena-sched-venue').value = '';
        document.getElementById('arena-sched-target-block').value = ch.targetBlockSeq ? String(ch.targetBlockSeq) : '';
        setBanner('arena-sched-modal-error', '', '');
        openModal(modal);
    }

    function openResolveMatchModal(matchId) {
        const mt = state.matches.find(m => m.matchId === matchId);
        if (!mt) return;
        const pMap = getPlayerMap();
        const cName = playerDisplayName(mt.challengerUid, pMap);
        const oName = playerDisplayName(mt.opponentUid, pMap);
        const modal = document.getElementById('arena-resolve-match-modal');
        document.getElementById('arena-resolve-match-id').value = mt.matchId;
        document.getElementById('arena-resolve-match-summary').textContent =
            `${mt.matchId} (${mt.challengeId}): ${cName} vs ${oName}`;

        const outcomeSel = document.getElementById('arena-resolve-outcome');
        if (outcomeSel) {
            outcomeSel.options[0].textContent = `Challenger Wins (${cName})`;
            outcomeSel.options[1].textContent = `Opponent Wins (${oName})`;
            outcomeSel.value = 'challenger_win';
        }
        document.getElementById('arena-resolve-target-block').value = mt.targetBlockSeq ? String(mt.targetBlockSeq) : '';
        document.getElementById('arena-resolve-note').value = '';
        const targetWrap = document.getElementById('arena-resolve-target-wrap');
        if (targetWrap) targetWrap.style.display = 'block';
        setBanner('arena-resolve-modal-error', '', '');
        openModal(modal);
    }

    function renderCertificatesTab() {
        const activeCount = state.certificates.filter(c => c.status === 'active').length;
        const pill = document.getElementById('arena-certs-summary-pill');
        if (pill) pill.textContent = `${state.certificates.length} Total (${activeCount} Active)`;

        // Populate recipient, event, match dropdowns while preserving current selection
        const recSel = document.getElementById('arena-cert-recipient');
        if (recSel) {
            const prev = recSel.value;
            const sortedPlayers = state.players.slice().sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
            recSel.innerHTML = `<option value="">-- Select Player --</option>` +
                sortedPlayers.map(p => `<option value="${esc(p.uid)}">${esc(p.name)} (${esc(p.collegeOrg || 'Player')})</option>`).join('');
            if (prev) recSel.value = prev;
        }

        const evSel = document.getElementById('arena-cert-link-event');
        if (evSel) {
            const prev = evSel.value;
            evSel.innerHTML = `<option value="">None (Standalone)</option>` +
                state.events.map(e => `<option value="${esc(e.eventId)}">${esc(e.eventId)} — ${esc(e.title)}</option>`).join('');
            if (prev) evSel.value = prev;
        }

        const mtSel = document.getElementById('arena-cert-link-match');
        if (mtSel) {
            const prev = mtSel.value;
            const pMap = getPlayerMap();
            mtSel.innerHTML = `<option value="">None</option>` +
                state.matches.map(m => `<option value="${esc(m.matchId)}">${esc(m.matchId)} — ${esc(playerDisplayName(m.challengerUid, pMap))} vs ${esc(playerDisplayName(m.opponentUid, pMap))}</option>`).join('');
            if (prev) mtSel.value = prev;
        }

        // Render registry table
        const tbody = document.getElementById('arena-certs-tbody');
        if (!tbody) return;
        const query = (document.getElementById('arena-certs-search')?.value || '').trim().toLowerCase();
        const filter = document.getElementById('arena-certs-filter')?.value || 'all';
        const filtered = state.certificates.filter(c => {
            if (!c) return false;
            if (filter !== 'all' && c.status !== filter) return false;
            if (query) {
                const hay = `${c.verificationId || ''} ${c.certId || ''} ${c.recipientName || ''} ${c.eventName || ''} ${c.position || ''}`.toLowerCase();
                if (!hay.includes(query)) return false;
            }
            return true;
        });

        if (filtered.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="arena-empty-state">No certificates match your search.</td></tr>`;
            return;
        }

        tbody.innerHTML = filtered.map(c => `
            <tr>
                <td>
                    <strong style="font-family: ui-monospace, monospace; font-size: 0.78rem;">${esc(c.verificationId)}</strong>
                    <div style="font-size: 0.68rem; color: var(--text-muted);">${esc(c.certId)}</div>
                </td>
                <td>
                    <div style="font-weight: 800;">${esc(c.recipientName)}</div>
                    <div style="font-size: 0.71rem; color: var(--text-muted);">${esc(c.collegeOrg || '')}</div>
                </td>
                <td>
                    <div style="font-weight: 700;">${esc(c.eventName)}</div>
                    <div style="font-size: 0.72rem; color: var(--primary); font-weight: 700;">${esc(c.position)} &bull; ${esc(c.achievedDate)}</div>
                </td>
                <td>
                    <span class="arena-pill ${esc(c.status)}">${c.status === 'revoked' ? '⛔ Revoked' : '✅ Active'}</span>
                    ${c.revokeReason ? `<div style="font-size: 0.69rem; color: #dc2626; margin-top: 3px; max-width: 180px;">${esc(c.revokeReason)}</div>` : ''}
                </td>
                <td>
                    <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                        <button type="button" class="arena-btn-sm btn-arena-view-cert" data-cert-id="${esc(c.certId)}">👁️ View</button>
                        ${c.status === 'active' ? `<button type="button" class="arena-btn-sm is-danger btn-arena-revoke-cert" data-cert-id="${esc(c.certId)}">⛔ Revoke</button>` : ''}
                    </div>
                </td>
            </tr>
        `).join('');

        tbody.querySelectorAll('.btn-arena-view-cert').forEach(btn => {
            btn.addEventListener('click', () => openCertificatePreviewModal(btn.getAttribute('data-cert-id')));
        });
        tbody.querySelectorAll('.btn-arena-revoke-cert').forEach(btn => {
            btn.addEventListener('click', () => openRevokeCertModal(btn.getAttribute('data-cert-id')));
        });
    }

    function buildCertificateSvgString(cert) {
        const isRevoked = cert.status === 'revoked';
        const badgeColor = isRevoked ? '#dc2626' : '#5b21b6';
        return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="820" viewBox="0 0 1200 820">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fffdf5"/>
      <stop offset="55%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#f5f3ff"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="820" fill="url(#bgGrad)"/>
  <rect x="28" y="28" width="1144" height="764" rx="20" fill="none" stroke="#0f172a" stroke-width="6"/>
  <rect x="48" y="48" width="1104" height="724" rx="14" fill="none" stroke="${badgeColor}" stroke-width="2" stroke-dasharray="10 6"/>
  <text x="600" y="128" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="22" font-weight="800" fill="${badgeColor}" letter-spacing="4">INTERACTUP • STREAK ARENA OFFICIAL CREDENTIAL</text>
  <text x="600" y="190" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="44" font-weight="900" fill="#0f172a">CERTIFICATE OF ACHIEVEMENT</text>
  <text x="600" y="265" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="22" fill="#475569">This officially certifies that</text>
  <text x="600" y="345" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="52" font-weight="900" fill="#0f172a">${esc(cert.recipientName)}</text>
  <text x="600" y="395" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="22" font-weight="600" fill="#64748b">${esc(cert.collegeOrg || 'InteractUp Streak Arena')}</text>
  <text x="600" y="468" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="22" fill="#334155">has been awarded</text>
  <text x="600" y="520" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="34" font-weight="800" fill="#065f46">${esc(cert.position)}</text>
  <text x="600" y="575" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="26" font-weight="700" fill="#0f172a">${esc(cert.eventName)}</text>
  <text x="600" y="618" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="19" fill="#475569">${esc(cert.category || '')} • Achieved on ${esc(cert.achievedDate || '')}</text>
  <line x1="180" y1="680" x2="1020" y2="680" stroke="#cbd5e1" stroke-width="2"/>
  <text x="200" y="725" font-family="monospace" font-size="18" font-weight="700" fill="#0f172a">Verification ID: ${esc(cert.verificationId)}</text>
  <text x="1000" y="725" text-anchor="end" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" fill="${isRevoked ? '#dc2626' : '#059669'}">Status: ${isRevoked ? 'REVOKED' : 'VERIFIED ACTIVE'}</text>
  ${isRevoked ? `<g transform="translate(600, 410) rotate(-14)"><rect x="-180" y="-42" width="360" height="84" rx="10" fill="rgba(255,255,255,0.9)" stroke="#dc2626" stroke-width="5"/><text x="0" y="14" text-anchor="middle" font-family="Montserrat, Arial, sans-serif" font-size="42" font-weight="900" fill="#dc2626">REVOKED</text></g>` : ''}
</svg>`;
    }

    async function openCertificatePreviewModal(certId) {
        let cert = state.certificates.find(c => c.certId === certId);
        if (!cert) return;

        // Refresh authoritative download record via /api/arena-certificates
        let serverSvgMarkup = '';
        try {
            const res = await apiRequest(`/api/arena-certificates?certId=${encodeURIComponent(certId)}&download=1`);
            if (res && res.ok && res.certificate) {
                cert = Object.assign({}, cert, res.certificate);
            }
            if (res && typeof res.svgMarkup === 'string' && res.svgMarkup) {
                serverSvgMarkup = res.svgMarkup;
            }
        } catch (_) {
            // Keep cached admin cert record if offline/harness omits download route
        }

        const body = document.getElementById('arena-cert-preview-body');
        if (!body) return;
        const isRevoked = cert.status === 'revoked';
        if (serverSvgMarkup) {
            const previewBlob = new Blob([serverSvgMarkup], { type: 'image/svg+xml;charset=utf-8' });
            const previewUrl = URL.createObjectURL(previewBlob);
            body.innerHTML = `<img src="${previewUrl}" alt="Verified InteractUp Certificate" style="width:100%;height:auto;border-radius:6px;border:2px solid #48607e;background:#fcfdff;display:block;">`;
        } else {
            body.innerHTML = `
                <div class="arena-cert-sheet">
                    <div class="arena-cert-sheet-inner">
                        <div class="arena-cert-kicker">InteractUp • Streak Arena Official Credential</div>
                        <h3 style="margin: 8px 0 4px 0; font-size: 1.45rem; font-weight: 900; color: #0b4280;">CERTIFICATE OF ACHIEVEMENT</h3>
                        <p style="margin: 0; font-size: 0.85rem; color: #475569;">This certificate is proudly presented to :</p>
                        <div class="arena-cert-recipient">${esc(cert.recipientName)}</div>
                        <div style="font-size: 0.84rem; color: #64748b; font-weight: 600;">${esc(cert.collegeOrg || 'InteractUp Community')}</div>
                        <p style="margin: 16px 0 4px 0; font-size: 0.85rem; color: #334155;">In recognition of securing</p>
                        <div style="font-size: 1.15rem; font-weight: 900; color: #0b4280;">${esc(cert.position)}</div>
                        <div style="font-size: 1rem; font-weight: 800; color: #0f172a; margin-top: 6px;">${esc(cert.eventName)}</div>
                        <div style="font-size: 0.8rem; color: #475569; margin-top: 4px;">${esc(cert.category || '')} &bull; Achieved: ${esc(cert.achievedDate)}</div>
                        ${isRevoked ? `<div class="arena-cert-revoked-stamp">REVOKED${cert.revokeReason ? ` — ${esc(cert.revokeReason)}` : ''}</div>` : ''}
                        <div style="margin-top: 18px; padding-top: 12px; border-top: 1px solid #cbd5e1; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; font-size: 0.76rem; font-weight: 700; color: #0f172a;">
                            <span>ID: <code style="font-family: monospace;">${esc(cert.verificationId)}</code></span>
                            <span style="color: ${isRevoked ? '#dc2626' : '#059669'};">${isRevoked ? '⛔ REVOKED' : '✅ VERIFIED ACTIVE'}</span>
                        </div>
                    </div>
                </div>
            `;
        }

        const btnSvg = document.getElementById('btn-arena-cert-download-svg');
        if (btnSvg) {
            btnSvg.onclick = () => {
                const svgContent = serverSvgMarkup || buildCertificateSvgString(cert);
                const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${cert.verificationId || cert.certId}.svg`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 1000);
            };
        }

        const btnAttach = document.getElementById('btn-arena-cert-download-attachment');
        if (btnAttach) {
            if (cert.attachmentUrl && isSafeAttachmentUrl(cert.attachmentUrl)) {
                btnAttach.style.display = 'inline-flex';
                btnAttach.onclick = () => {
                    const a = document.createElement('a');
                    a.href = cert.attachmentUrl;
                    a.target = '_blank';
                    a.rel = 'noopener noreferrer';
                    if (cert.attachmentUrl.startsWith('data:')) {
                        a.download = `${cert.verificationId || cert.certId}-attachment`;
                    }
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                };
            } else {
                btnAttach.style.display = 'none';
                btnAttach.onclick = null;
            }
        }

        openModal(document.getElementById('arena-cert-preview-modal'));
    }

    function openRevokeCertModal(certId) {
        const cert = state.certificates.find(c => c.certId === certId);
        if (!cert) return;
        document.getElementById('arena-revoke-cert-id').value = cert.certId;
        document.getElementById('arena-revoke-cert-summary').textContent =
            `${cert.verificationId} — ${cert.recipientName} (${cert.eventName})`;
        document.getElementById('arena-revoke-cert-reason').value = '';
        setBanner('arena-revoke-cert-error', '', '');
        openModal(document.getElementById('arena-revoke-cert-modal'));
    }

    function renderPlayersAndAuditTab() {
        const pill = document.getElementById('arena-players-summary-pill');
        if (pill) {
            pill.textContent = `${state.players.length} Players • ${state.auditLogs.length} Audit Logs`;
        }

        // Render Players Table
        const tbody = document.getElementById('arena-players-tbody');
        if (tbody) {
            const query = (document.getElementById('arena-players-search')?.value || '').trim().toLowerCase();
            const statusFilter = document.getElementById('arena-players-status-filter')?.value || 'all';
            const blocksFilter = document.getElementById('arena-players-blocks-filter')?.value || 'all';

            const filtered = state.players.filter(p => {
                if (!p) return false;
                if (statusFilter !== 'all' && p.accountStatus !== statusFilter) return false;
                if (blocksFilter === 'zero' && (p.blocksOwned || 0) !== 0) return false;
                if (blocksFilter === 'holders' && (p.blocksOwned || 0) === 0) return false;
                if (query) {
                    const hay = `${p.name || ''} ${p.collegeOrg || ''} ${p.email || ''} ${p.uid || ''}`.toLowerCase();
                    if (!hay.includes(query)) return false;
                }
                return true;
            });

            if (filtered.length === 0) {
                tbody.innerHTML = `<tr><td colspan="4" class="arena-empty-state">No players match your filters.</td></tr>`;
            } else {
                const selfUid = (state.session && (state.session.uid || (state.session.user && state.session.user.uid))) || '';
                tbody.innerHTML = filtered.map(p => {
                    const isLocked = p.accountStatus === 'locked';
                    const isSelf = Boolean(selfUid && p.uid === selfUid);
                    const statusLabel = isLocked ? 'blocked' : (p.accountStatus || 'active');
                    return `
                    <tr>
                        <td>
                            <div style="font-weight: 800; color: var(--text-primary);">${esc(p.name)}</div>
                            <div style="font-size: 0.72rem; color: var(--text-muted);">${esc(p.collegeOrg || 'Independent')}</div>
                            ${p.email
                                ? `<div style="font-size: 0.7rem; color: var(--primary); font-weight: 600;">${esc(p.email)}</div>`
                                : `<div style="font-size: 0.68rem; color: var(--text-muted); font-style: italic;">Email not added yet</div>`}
                            <div style="font-size: 0.66rem; font-family: monospace; color: var(--text-muted);">${esc(p.uid)}</div>
                        </td>
                        <td>
                            <strong>${p.blocksOwned || 0} blocks</strong>
                            <div style="font-size: 0.71rem; color: var(--text-muted);">
                                Events: ${p.centralEventsWon || 0} &bull; Ch. Wins: ${p.challengeVictories || 0} &bull; Opp: ${p.uniqueOpponentsDefeated || 0}
                            </div>
                        </td>
                        <td>
                            <span class="arena-pill ${esc(p.accountStatus)}">${esc(statusLabel)}</span>
                            <div style="margin-top: 4px;"><span class="arena-pill neutral">${esc(p.role || 'player')}</span></div>
                            <div style="margin-top: 4px; font-size: 0.68rem; color: var(--text-muted); font-weight: 700;">
                                ${p.mustChangePassword
                                    ? '<span style="color:#d97706;">🔒 Temp PW — Change Pending</span>'
                                    : (p.passwordUpdatedAt ? `<span style="color:#059669;">✓ Password Set (${esc(String(p.passwordUpdatedAt).slice(0, 10))})</span>` : (p.hasTempPassword ? '<span>🔑 Temp PW Issued</span>' : ''))}
                            </div>
                        </td>
                        <td>
                            <div style="display: flex; gap: 6px; flex-wrap: wrap;">
                                <button type="button" class="arena-btn-sm btn-arena-inspect-player" data-uid="${esc(p.uid)}">🔍 Ledger</button>
                                <button type="button" class="arena-btn-sm is-primary btn-arena-manage-player" data-uid="${esc(p.uid)}">⚙️ Manage</button>
                                ${!isSelf ? (isLocked
                                    ? `<button type="button" class="arena-btn-sm is-emerald btn-arena-toggle-block" data-uid="${esc(p.uid)}" data-action="unblock">✓ Unblock</button>`
                                    : `<button type="button" class="arena-btn-sm is-danger btn-arena-toggle-block" data-uid="${esc(p.uid)}" data-action="block">🚫 Block</button>`) : ''}
                                ${p.accountStatus === 'pending_activation' ? `<button type="button" class="arena-btn-sm is-emerald btn-arena-reissue-code" data-uid="${esc(p.uid)}">🔑 Code</button>` : ''}
                            </div>
                        </td>
                    </tr>
                `;
                }).join('');

                tbody.querySelectorAll('.btn-arena-inspect-player').forEach(btn => {
                    btn.addEventListener('click', () => openPlayerDetailModal(btn.getAttribute('data-uid')));
                });
                tbody.querySelectorAll('.btn-arena-manage-player').forEach(btn => {
                    btn.addEventListener('click', () => openManagePlayerModal(btn.getAttribute('data-uid')));
                });
                tbody.querySelectorAll('.btn-arena-toggle-block').forEach(btn => {
                    btn.addEventListener('click', () => handleToggleBlockPlayer(btn.getAttribute('data-uid'), btn.getAttribute('data-action'), btn));
                });
                tbody.querySelectorAll('.btn-arena-reissue-code').forEach(btn => {
                    btn.addEventListener('click', () => handleReissueActivationCode(btn.getAttribute('data-uid'), btn));
                });
            }
        }

        // Render Immutable Audit Log
        const auditPill = document.getElementById('arena-audit-total-pill');
        if (auditPill) auditPill.textContent = `${state.auditLogs.length} Entries`;

        const auditTbody = document.getElementById('arena-audit-tbody');
        if (auditTbody) {
            const qAudit = (document.getElementById('arena-audit-search')?.value || '').trim().toLowerCase();
            const fAudit = document.getElementById('arena-audit-action-filter')?.value || 'all';
            const filteredLogs = state.auditLogs.filter(log => {
                if (!log) return false;
                if (fAudit !== 'all' && log.action !== fAudit) return false;
                if (qAudit) {
                    const hay = `${log.auditId || ''} ${log.action || ''} ${log.targetType || ''} ${log.targetId || ''} ${log.actorUid || ''} ${log.summary || ''}`.toLowerCase();
                    if (!hay.includes(qAudit)) return false;
                }
                return true;
            });

            if (filteredLogs.length === 0) {
                auditTbody.innerHTML = `<tr><td colspan="4" class="arena-empty-state">No audit logs match your filter.</td></tr>`;
            } else {
                auditTbody.innerHTML = filteredLogs.slice(0, 200).map(log => `
                    <tr>
                        <td>
                            <div style="font-weight: 700; font-size: 0.76rem;">${esc(formatDateShort(log.createdAt))}</div>
                            <div style="font-size: 0.68rem; font-family: monospace; color: var(--text-muted);">${esc(log.auditId)}</div>
                        </td>
                        <td>
                            <div style="font-weight: 700; font-size: 0.76rem;">${esc(log.actorRole || 'admin')}</div>
                            <div style="font-size: 0.68rem; font-family: monospace; color: var(--text-muted);">${esc(log.actorUid)}</div>
                        </td>
                        <td>
                            <span class="arena-pill neutral">${esc(log.action)}</span>
                            <div style="font-size: 0.72rem; margin-top: 3px;">${esc(log.targetType)}: <strong>${esc(log.targetId)}</strong></div>
                        </td>
                        <td>
                            <div style="font-size: 0.8rem; color: var(--text-primary);">${esc(log.summary)}</div>
                        </td>
                    </tr>
                `).join('');
            }
        }
    }

    async function handleToggleBlockPlayer(playerUid, action, btnEl) {
        const p = state.players.find(x => x.uid === playerUid);
        if (!p) return;
        const isBlocking = action === 'block';
        const defaultReason = isBlocking ? 'Blocked by administrator' : 'Unblocked by administrator';
        const promptLabel = isBlocking
            ? `Block player "${p.name}" (${p.uid})?\n\nThey will immediately be signed out and blocked from logging in, activating, challenging, or winning events.\n\nEnter audit reason:`
            : `Unblock player "${p.name}" (${p.uid})?\n\nEnter audit reason:`;
        const entered = global.prompt(promptLabel, defaultReason);
        if (entered === null) return;
        const reason = entered.trim() || defaultReason;
        const nextStatus = isBlocking ? 'locked' : (p.uid.startsWith('prov_') ? 'pending_activation' : 'active');
        try {
            setBanner('arena-players-feedback', isBlocking ? `⏳ Blocking ${p.name}...` : `⏳ Unblocking ${p.name}...`, 'pending');
            await postArenaAdmin({
                action: 'manage_player',
                playerUid: p.uid,
                accountStatus: nextStatus,
                reason
            }, `toggle-block:${p.uid}`, btnEl, '...');
            await refreshArenaAdminState({ silent: true, force: true });
            setBanner('arena-players-feedback', isBlocking
                ? `🚫 Blocked ${p.name} (${p.uid}). Sign-in and Arena actions disabled.`
                : `✓ Unblocked ${p.name} (${p.uid}) — status restored to ${nextStatus}.`, 'ok');
        } catch (err) {
            setBanner('arena-players-feedback', `❌ Could not ${isBlocking ? 'block' : 'unblock'} player: ${err.message}`, 'error');
        }
    }

    const NEW_EVENT_SENTINEL = '__NEW_EVENT__';

    function buildActWinEventOptionsHtml(selectedVal = '') {
        const sortedEvents = state.events
            .filter(Boolean)
            .slice()
            .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
        let html = `<option value="">-- Select Central Event --</option>`;
        for (const ev of sortedEvents) {
            const label = `${ev.title}${ev.eventDate ? ` (${ev.eventDate})` : ''} [${ev.status === 'completed' ? 'Past/Done' : ev.status}]`;
            html += `<option value="${esc(ev.eventId)}"${selectedVal === ev.eventId ? ' selected' : ''}>${esc(label)}</option>`;
        }
        html += `<option value="${NEW_EVENT_SENTINEL}"${selectedVal === NEW_EVENT_SENTINEL ? ' selected' : ''}>➕ Add New Central Event...</option>`;
        return html;
    }

    function updateActWinRowRemoveButtons() {
        const list = document.getElementById('arena-act-wins-list');
        if (!list) return;
        const rows = list.querySelectorAll('.arena-act-win-row');
        rows.forEach((row) => {
            const rmBtn = row.querySelector('.btn-arena-rm-win-row');
            if (rmBtn) rmBtn.style.display = rows.length > 1 ? 'inline-flex' : 'none';
        });
    }

    function addActWinRow(preset = {}) {
        const list = document.getElementById('arena-act-wins-list');
        if (!list) return;
        const row = document.createElement('div');
        row.className = 'arena-act-win-row';
        row.style.cssText = 'border:1px solid var(--border-light);border-radius:10px;padding:10px;background:var(--surface-alt, rgba(15,23,42,0.02));display:flex;flex-direction:column;gap:7px;';
        const evVal = preset.eventId || '';
        const newTitle = preset.newEventTitle || '';
        row.innerHTML = `
            <div style="display:flex;gap:8px;align-items:center;">
                <input type="text" class="arena-win-code" placeholder="Certificate / Activation Code * (e.g. IU-CERT-2026-0010)" maxlength="64" value="${esc(preset.certificateCode || '')}" style="flex:1;">
                <button type="button" class="arena-btn-sm is-danger btn-arena-rm-win-row" title="Remove row">×</button>
            </div>
            <select class="arena-win-event-select">${buildActWinEventOptionsHtml(evVal || (newTitle ? NEW_EVENT_SENTINEL : ''))}</select>
            <input type="text" class="arena-win-new-event-title" placeholder="New Central Event name *" maxlength="140" value="${esc(newTitle)}" style="display:${(evVal === NEW_EVENT_SENTINEL || newTitle) ? 'block' : 'none'};">
            <input type="text" class="arena-win-position" placeholder="Position (Optional, e.g. 1st Place, 2nd Place)" maxlength="80" value="${esc(preset.position || '')}">
        `;
        const sel = row.querySelector('.arena-win-event-select');
        const newInput = row.querySelector('.arena-win-new-event-title');
        sel?.addEventListener('change', () => {
            if (!newInput) return;
            const show = sel.value === NEW_EVENT_SENTINEL;
            newInput.style.display = show ? 'block' : 'none';
            if (show) newInput.focus();
            else newInput.value = '';
        });
        row.querySelector('.btn-arena-rm-win-row')?.addEventListener('click', () => {
            row.remove();
            updateActWinRowRemoveButtons();
        });
        list.appendChild(row);
        updateActWinRowRemoveButtons();
    }

    function resetActWinRows() {
        const list = document.getElementById('arena-act-wins-list');
        if (!list) return;
        list.innerHTML = '';
        addActWinRow();
    }

    function refreshActWinEventDropdowns() {
        const list = document.getElementById('arena-act-wins-list');
        if (!list) return;
        const rows = list.querySelectorAll('.arena-act-win-row');
        if (rows.length === 0) {
            addActWinRow();
            return;
        }
        rows.forEach((row) => {
            const sel = row.querySelector('.arena-win-event-select');
            if (!sel) return;
            const prevVal = sel.value;
            sel.innerHTML = buildActWinEventOptionsHtml(prevVal);
        });
    }

    function clearActTargetPlayer() {
        const uidEl = document.getElementById('arena-act-target-uid');
        const bannerEl = document.getElementById('arena-act-reissue-banner');
        const submitBtn = document.getElementById('btn-arena-create-code');
        if (uidEl) uidEl.value = '';
        if (bannerEl) bannerEl.style.display = 'none';
        if (submitBtn) submitBtn.textContent = '⚡ Save Winner & Certificate Code(s)';
        resetActWinRows();
    }

    async function handleReissueActivationCode(playerUid) {
        const p = state.players.find(x => x.uid === playerUid);
        if (!p) return;
        const uidEl = document.getElementById('arena-act-target-uid');
        const nameEl = document.getElementById('arena-act-name');
        const colEl = document.getElementById('arena-act-college');
        const emailEl = document.getElementById('arena-act-email');
        const pwEl = document.getElementById('arena-act-temp-password');
        const bannerEl = document.getElementById('arena-act-reissue-banner');
        const textEl = document.getElementById('arena-act-reissue-text');
        const submitBtn = document.getElementById('btn-arena-create-code');
        if (uidEl) uidEl.value = p.uid;
        if (nameEl) nameEl.value = p.name || '';
        if (colEl) colEl.value = p.collegeOrg || '';
        if (emailEl) emailEl.value = p.email || '';
        if (pwEl) pwEl.value = '';
        resetActWinRows();
        if (bannerEl && textEl) {
            textEl.textContent = `Adding certificate code(s) & updating Temp PW for ${p.name} (${p.uid})`;
            bannerEl.style.display = 'flex';
        }
        if (submitBtn) submitBtn.textContent = '🔑 Add Code(s) & Update Temp PW';
        document.getElementById('arena-activation-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const firstCode = document.querySelector('#arena-act-wins-list .arena-win-code');
        if (firstCode) firstCode.focus();
    }

    function openManagePlayerModal(uid) {
        const p = state.players.find(x => x.uid === uid);
        if (!p) return;
        document.getElementById('arena-manage-player-uid').value = p.uid;
        document.getElementById('arena-manage-player-summary').textContent =
            `UID: ${p.uid} • ${p.blocksOwned || 0} blocks owned • ${p.centralEventsWon || 0} central wins`;
        document.getElementById('arena-manage-player-name').value = p.name || '';
        document.getElementById('arena-manage-player-college').value = p.collegeOrg || '';
        document.getElementById('arena-manage-player-status').value = p.accountStatus || 'active';
        document.getElementById('arena-manage-player-role').value = p.role || 'player';
        document.getElementById('arena-manage-player-reason').value = '';
        setBanner('arena-manage-player-error', '', '');
        openModal(document.getElementById('arena-manage-player-modal'));
    }

    function openPlayerDetailModal(uid) {
        const p = state.players.find(x => x.uid === uid);
        if (!p) return;
        const ownedBlocks = state.publicBlocks.filter(b => b && b.ownerUid === uid);
        const certs = state.certificates.filter(c => c && c.recipientUid === uid);
        const body = document.getElementById('arena-player-detail-body');
        if (!body) return;
        body.innerHTML = `
            <div style="display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-bottom: 14px;">
                <div>
                    <h5 style="margin: 0; font-size: 1.05rem;">${esc(p.name)}</h5>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">${esc(p.collegeOrg || 'Independent')} &bull; <code>${esc(p.uid)}</code></div>
                </div>
                <span class="arena-pill ${esc(p.accountStatus)}">${esc(p.accountStatus)}</span>
            </div>
            <div class="arena-kpi-grid" style="margin-bottom: 14px;">
                <div class="arena-kpi-card" style="padding: 10px;"><span class="arena-kpi-label">Blocks Owned</span><span class="arena-kpi-value" style="font-size: 1.25rem;">${p.blocksOwned || 0}</span></div>
                <div class="arena-kpi-card" style="padding: 10px;"><span class="arena-kpi-label">Central Wins</span><span class="arena-kpi-value" style="font-size: 1.25rem;">${p.centralEventsWon || 0}</span></div>
                <div class="arena-kpi-card" style="padding: 10px;"><span class="arena-kpi-label">Challenge Wins</span><span class="arena-kpi-value" style="font-size: 1.25rem;">${p.challengeVictories || 0}</span></div>
                <div class="arena-kpi-card" style="padding: 10px;"><span class="arena-kpi-label">Opponents Defeated</span><span class="arena-kpi-value" style="font-size: 1.25rem;">${p.uniqueOpponentsDefeated || 0}</span></div>
            </div>
            <h5 style="margin: 0 0 8px 0; font-size: 0.86rem;">🧱 Currently Owned Blocks (${ownedBlocks.length})</h5>
            <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 14px;">
                ${ownedBlocks.length > 0
                    ? ownedBlocks.map(b => `<span class="arena-pill completed">${esc(b.blockId)} (${esc(b.eventName || b.eventId || '')})</span>`).join('')
                    : `<span class="arena-sync-meta">0 blocks currently owned (Zero-Block Eligible Player).</span>`}
            </div>
            <h5 style="margin: 0 0 8px 0; font-size: 0.86rem;">🎖️ Certificates (${certs.length})</h5>
            <div style="display: flex; flex-direction: column; gap: 6px;">
                ${certs.length > 0
                    ? certs.map(c => `<div style="font-size: 0.8rem; padding: 6px 10px; border: 1px solid var(--border-light); border-radius: 6px;"><strong>${esc(c.verificationId)}</strong> — ${esc(c.eventName)} (${esc(c.position)}) <span class="arena-pill ${esc(c.status)}">${esc(c.status)}</span></div>`).join('')
                    : `<span class="arena-sync-meta">No certificates issued yet.</span>`}
            </div>
        `;
        openModal(document.getElementById('arena-player-detail-modal'));
    }

    /* ------------------------------------------------------------------
       FILE ATTACHMENT VALIDATOR (Certificates)
    ------------------------------------------------------------------ */
    function readAndValidateAttachment(file) {
        return new Promise((resolve, reject) => {
            if (!file) return resolve('');
            if (!ALLOWED_ATTACHMENT_MIME.has(file.type)) {
                return reject(new Error('Unsupported file type. Only PNG, JPEG, WEBP, and PDF are allowed.'));
            }
            if (file.size > MAX_ATTACHMENT_BYTES) {
                return reject(new Error('File exceeds 250 KB limit. Please compress or use an https:// link.'));
            }
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Could not read file.'));
            reader.onload = () => {
                const res = String(reader.result || '');
                if (!isSafeAttachmentUrl(res)) {
                    return reject(new Error('Validated attachment format rejected.'));
                }
                resolve(res);
            };
            reader.readAsDataURL(file);
        });
    }

    /* ------------------------------------------------------------------
       FORM & BUTTON WIRING
    ------------------------------------------------------------------ */
    function bindDomHandlers() {
        if (state.domBound) return;
        state.domBound = true;

        // Clear cached Arena state when logging out
        document.getElementById('btn-admin-logout')?.addEventListener('click', () => {
            state.session = null;
            state.loadedOnce = false;
            state.events = [];
            state.challenges = [];
            state.matches = [];
            state.certificates = [];
            state.players = [];
            state.auditLogs = [];
            state.publicBlocks = [];
            state.pendingCertAttachmentDataUrl = '';
        });

        // Clear/refresh buttons
        ['btn-arena-refresh-all', 'btn-arena-events-refresh', 'btn-arena-matches-refresh', 'btn-arena-certs-refresh', 'btn-arena-players-refresh'].forEach(id => {
            const btn = document.getElementById(id);
            if (btn) btn.addEventListener('click', () => refreshArenaAdminState({ force: true }));
        });

        // Quick-jump buttons on Overview
        document.querySelectorAll('[data-arena-jump]').forEach(btn => {
            btn.addEventListener('click', () => {
                const targetTab = btn.getAttribute('data-arena-jump');
                const tabBtn = document.querySelector(`#admin-standalone-nav-tabs .admin-tab-btn[data-tab="${targetTab}"]`);
                if (tabBtn) tabBtn.click();
            });
        });

        // Fallback tab-switch listener in case bridge isn't invoked by older app.js
        const navTabs = document.getElementById('admin-standalone-nav-tabs');
        if (navTabs) {
            navTabs.addEventListener('click', (e) => {
                const btn = e.target && e.target.closest ? e.target.closest('.admin-tab-btn') : null;
                if (!btn) return;
                const tabId = btn.getAttribute('data-tab');
                if (tabId) {
                    onTabActivated(tabId);
                }
            });
        }

        // Live search & filters
        document.getElementById('arena-overview-lb-search')?.addEventListener('input', renderOverviewTab);
        document.getElementById('arena-events-search')?.addEventListener('input', renderEventsTab);
        document.getElementById('arena-events-status-filter')?.addEventListener('change', renderEventsTab);
        document.getElementById('arena-challenges-search')?.addEventListener('input', renderMatchesTab);
        document.getElementById('arena-challenges-filter')?.addEventListener('change', renderMatchesTab);
        document.getElementById('arena-matches-search')?.addEventListener('input', renderMatchesTab);
        document.getElementById('arena-matches-filter')?.addEventListener('change', renderMatchesTab);
        document.getElementById('arena-certs-search')?.addEventListener('input', renderCertificatesTab);
        document.getElementById('arena-certs-filter')?.addEventListener('change', renderCertificatesTab);
        document.getElementById('arena-players-search')?.addEventListener('input', renderPlayersAndAuditTab);
        document.getElementById('arena-players-status-filter')?.addEventListener('change', renderPlayersAndAuditTab);
        document.getElementById('arena-players-blocks-filter')?.addEventListener('change', renderPlayersAndAuditTab);
        document.getElementById('arena-audit-search')?.addEventListener('input', renderPlayersAndAuditTab);
        document.getElementById('arena-audit-action-filter')?.addEventListener('change', renderPlayersAndAuditTab);

        // Participant checklist search + select all / clear
        document.getElementById('arena-ev-part-search')?.addEventListener('input', function () {
            const q = this.value.trim().toLowerCase();
            document.querySelectorAll('#arena-ev-part-checklist .arena-check-card').forEach(card => {
                const hay = card.getAttribute('data-hay') || '';
                card.style.display = !q || hay.includes(q) ? 'flex' : 'none';
            });
        });
        document.getElementById('btn-arena-ev-part-all')?.addEventListener('click', () => {
            document.querySelectorAll('#arena-ev-part-checklist .arena-check-card').forEach(card => {
                if (card.style.display !== 'none') {
                    const chk = card.querySelector('.arena-ev-part-chk');
                    if (chk) {
                        chk.checked = true;
                        card.classList.add('selected');
                    }
                }
            });
            const cnt = document.querySelectorAll('#arena-ev-part-checklist .arena-ev-part-chk:checked').length;
            const cEl = document.getElementById('arena-ev-part-count');
            if (cEl) cEl.textContent = `${cnt} selected`;
        });
        document.getElementById('btn-arena-ev-part-clear')?.addEventListener('click', () => {
            document.querySelectorAll('#arena-ev-part-checklist .arena-ev-part-chk').forEach(chk => {
                chk.checked = false;
            });
            document.querySelectorAll('#arena-ev-part-checklist .arena-check-card').forEach(c => c.classList.remove('selected'));
            const cEl = document.getElementById('arena-ev-part-count');
            if (cEl) cEl.textContent = '0 selected';
        });

        // Add custom Central Event Category
        document.getElementById('btn-arena-add-category')?.addEventListener('click', async () => {
            const inp = document.getElementById('arena-new-category-input');
            const rawCat = inp ? inp.value.trim() : '';
            if (!rawCat || rawCat.length < 2) {
                setBanner('arena-events-feedback', '❌ Enter a category name (at least 2 characters).', 'error');
                return;
            }
            const btn = document.getElementById('btn-arena-add-category');
            try {
                const res = await postArenaAdmin({ action: 'add_event_category', category: rawCat }, 'add-event-category', btn, 'Adding...');
                if (res && Array.isArray(res.customCategories)) {
                    state.customCategories = res.customCategories;
                } else {
                    state.customCategories = [...(state.customCategories || []), rawCat];
                }
                populateEventCategorySelect(res?.category || rawCat);
                if (inp) inp.value = '';
                setBanner('arena-events-feedback', `✓ Added category "${res?.category || rawCat}".`, 'ok');
            } catch (err) {
                setBanner('arena-events-feedback', `❌ Could not add category: ${err.message}`, 'error');
            }
        });

        // Create / Update Central Event (only Event Title is required)
        document.getElementById('btn-arena-cancel-event-edit')?.addEventListener('click', resetEventForm);
        document.getElementById('arena-event-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const eventId = document.getElementById('arena-event-edit-id').value.trim();
            const title = document.getElementById('arena-event-title').value.trim();
            const category = document.getElementById('arena-event-category').value || '';
            const format = document.getElementById('arena-event-format').value.trim();
            const eventDate = document.getElementById('arena-event-date').value || '';
            const status = document.getElementById('arena-event-status').value || 'open';
            const description = document.getElementById('arena-event-desc').value.trim();
            const participantUids = Array.from(document.querySelectorAll('#arena-ev-part-checklist .arena-ev-part-chk:checked')).map(c => c.value);

            if (!title) {
                setBanner('arena-events-feedback', '❌ Event title is required.', 'error');
                return;
            }
            const btn = document.getElementById('btn-arena-save-event');
            try {
                setBanner('arena-events-feedback', '⏳ Saving Central Event...', 'pending');
                const action = eventId ? 'update_event' : 'create_event';
                const payload = { action, title, category, format, eventDate, status, description, participantUids };
                if (eventId) payload.eventId = eventId;
                const res = await postArenaAdmin(payload, `event-save:${eventId || 'new'}`, btn, 'Saving...');
                resetEventForm();
                await refreshArenaAdminState({ silent: true, force: true });
                setBanner('arena-events-feedback', `✓ Central Event ${res?.event?.eventId || eventId || ''} saved!`, 'ok');
            } catch (err) {
                setBanner('arena-events-feedback', `❌ Could not save Central Event: ${err.message}`, 'error');
            }
        });

        // Declare Event Winner Modal
        document.getElementById('btn-close-arena-winner-modal')?.addEventListener('click', () => closeModal(document.getElementById('arena-declare-winner-modal')));
        document.getElementById('btn-cancel-arena-winner-modal')?.addEventListener('click', () => closeModal(document.getElementById('arena-declare-winner-modal')));
        document.getElementById('arena-winner-player-select')?.addEventListener('change', () => {
            syncTempPwVisibility('arena-winner-player-select', 'arena-winner-temp-pw-wrap');
        });
        document.getElementById('arena-cert-recipient')?.addEventListener('change', () => {
            syncTempPwVisibility('arena-cert-recipient', 'arena-cert-temp-pw-wrap');
        });
        document.getElementById('btn-arena-act-clear-target')?.addEventListener('click', () => {
            document.getElementById('arena-activation-form')?.reset();
            clearActTargetPlayer();
        });

        document.getElementById('arena-declare-winner-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const eventId = document.getElementById('arena-winner-event-id').value;
            const winnerUid = document.getElementById('arena-winner-player-select').value;
            const certificateCode = (document.getElementById('arena-winner-cert-code')?.value || '').trim().toUpperCase().replace(/\s+/g, '');
            const tempPassword = document.getElementById('arena-winner-temp-pw')?.value || '';
            const certificatePosition = document.getElementById('arena-winner-cert-position').value.trim();
            const certUrl = document.getElementById('arena-winner-cert-url').value.trim();

            if (!eventId || !winnerUid) {
                setBanner('arena-winner-modal-error', '❌ Please select a valid official winner.', 'error');
                return;
            }
            if (!certificateCode || !/^[A-Z0-9][A-Z0-9._-]{5,63}$/.test(certificateCode)) {
                setBanner('arena-winner-modal-error', '❌ Enter a valid Certificate / Activation Code (6–64 chars: letters, numbers, -, _, .).', 'error');
                return;
            }
            if (tempPassword && tempPassword.length < 8) {
                setBanner('arena-winner-modal-error', '❌ Temporary password must be at least 8 characters.', 'error');
                return;
            }
            if (certUrl && !isSafeHttpUrl(certUrl)) {
                setBanner('arena-winner-modal-error', '❌ Certificate URL must begin with https://', 'error');
                return;
            }

            const btn = document.getElementById('btn-confirm-arena-winner');
            try {
                setBanner('arena-winner-modal-error', '', '');
                const res = await postArenaAdmin({
                    action: 'declare_event_winner',
                    eventId,
                    winnerUid,
                    certificateCode,
                    tempPassword: tempPassword || undefined,
                    certificatePosition,
                    certificateAttachmentUrl: certUrl || undefined
                }, `declare-winner:${eventId}`, btn, 'Minting Block...');
                closeModal(document.getElementById('arena-declare-winner-modal'));
                await refreshArenaAdminState({ silent: true, force: true });
                const blk = res?.block?.blockId || res?.mintedBlockId || 'New Block';
                const crt = res?.certificate?.verificationId || certificateCode;
                const actCode = res?.activationCode || '';
                let msg = `✓ Winner confirmed for ${eventId}! Minted ${blk} & issued ${crt}.`;
                if (actCode) {
                    msg += ` Share Certificate Code "${actCode}" + your Temporary Password with the winner to activate.`;
                    const callout = document.getElementById('arena-code-callout');
                    const codeEl = document.getElementById('arena-generated-code-text');
                    const metaEl = document.getElementById('arena-code-player-meta');
                    if (callout && codeEl) {
                        codeEl.textContent = actCode;
                        if (metaEl) metaEl.textContent = `Winner ${res?.certificate?.recipientName || winnerUid} (${crt}) — share privately with Temporary Password`;
                        callout.classList.add('is-visible');
                    }
                }
                setBanner('arena-events-feedback', msg, 'ok');
            } catch (err) {
                setBanner('arena-winner-modal-error', `❌ ${err.message}`, 'error');
            }
        });

        // Schedule Official Match Modal
        document.getElementById('btn-close-arena-sched-modal')?.addEventListener('click', () => closeModal(document.getElementById('arena-schedule-match-modal')));
        document.getElementById('btn-cancel-arena-sched-modal')?.addEventListener('click', () => closeModal(document.getElementById('arena-schedule-match-modal')));
        document.getElementById('arena-schedule-match-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const challengeId = document.getElementById('arena-sched-challenge-id').value;
            const dtVal = document.getElementById('arena-sched-datetime').value;
            const format = document.getElementById('arena-sched-format').value.trim();
            const venueOrLink = document.getElementById('arena-sched-venue').value.trim();
            const targetRaw = document.getElementById('arena-sched-target-block').value.trim();

            const parsedDt = new Date(dtVal);
            if (!challengeId || !dtVal || Number.isNaN(parsedDt.getTime()) || !format) {
                setBanner('arena-sched-modal-error', '❌ Valid date/time and format are required.', 'error');
                return;
            }
            const scheduledAt = parsedDt.toISOString();
            const targetBlockSeq = targetRaw ? parseInt(targetRaw, 10) : undefined;
            if (targetBlockSeq !== undefined && (Number.isNaN(targetBlockSeq) || targetBlockSeq < 1 || targetBlockSeq > 10000)) {
                setBanner('arena-sched-modal-error', '❌ Target Block Seq must be between 1 and 10000.', 'error');
                return;
            }

            const btn = document.getElementById('btn-confirm-arena-sched');
            try {
                setBanner('arena-sched-modal-error', '', '');
                const res = await postArenaAdmin({
                    action: 'schedule_match',
                    challengeId,
                    scheduledAt,
                    format,
                    venueOrLink: venueOrLink || undefined,
                    targetBlockSeq
                }, `sched:${challengeId}`, btn, 'Scheduling...');
                closeModal(document.getElementById('arena-schedule-match-modal'));
                await refreshArenaAdminState({ silent: true, force: true });
                setBanner('arena-matches-feedback', `✓ Match ${res?.match?.matchId || ''} scheduled!`, 'ok');
            } catch (err) {
                setBanner('arena-sched-modal-error', `❌ ${err.message}`, 'error');
            }
        });

        // Resolve Match Result Modal
        document.getElementById('arena-resolve-outcome')?.addEventListener('change', function () {
            const targetWrap = document.getElementById('arena-resolve-target-wrap');
            if (targetWrap) {
                targetWrap.style.display = (this.value === 'draw' || this.value === 'cancelled') ? 'none' : 'block';
            }
        });
        document.getElementById('btn-close-arena-resolve-modal')?.addEventListener('click', () => closeModal(document.getElementById('arena-resolve-match-modal')));
        document.getElementById('btn-cancel-arena-resolve-modal')?.addEventListener('click', () => closeModal(document.getElementById('arena-resolve-match-modal')));
        document.getElementById('arena-resolve-match-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const matchId = document.getElementById('arena-resolve-match-id').value;
            const outcome = document.getElementById('arena-resolve-outcome').value;
            const targetRaw = document.getElementById('arena-resolve-target-block').value.trim();
            const note = document.getElementById('arena-resolve-note').value.trim();
            const mt = state.matches.find(x => x.matchId === matchId);

            let winnerUid;
            if (mt && outcome === 'challenger_win') winnerUid = mt.challengerUid;
            if (mt && outcome === 'opponent_win') winnerUid = mt.opponentUid;

            const targetBlockSeq = targetRaw && outcome !== 'draw' && outcome !== 'cancelled'
                ? parseInt(targetRaw, 10)
                : undefined;
            if (targetBlockSeq !== undefined && (Number.isNaN(targetBlockSeq) || targetBlockSeq < 1 || targetBlockSeq > 10000)) {
                setBanner('arena-resolve-modal-error', '❌ Target Block Seq must be between 1 and 10000.', 'error');
                return;
            }

            const btn = document.getElementById('btn-confirm-arena-resolve');
            try {
                setBanner('arena-resolve-modal-error', '', '');
                const res = await postArenaAdmin({
                    action: 'record_match_result',
                    matchId,
                    outcome,
                    winnerUid,
                    targetBlockSeq,
                    note: note || undefined
                }, `resolve:${matchId}`, btn, 'Confirming...');
                closeModal(document.getElementById('arena-resolve-match-modal'));
                await refreshArenaAdminState({ silent: true, force: true });
                const rMatch = res?.match || {};
                let summaryMsg = `✓ Match ${matchId} resolved (${outcome}).`;
                if (rMatch.transferredBlockId) {
                    summaryMsg = `✓ Match ${matchId} resolved! ${rMatch.isReclamation ? 'Reclaimed' : 'Transferred'} ${rMatch.transferredBlockId}.`;
                } else if (outcome === 'challenger_win' || outcome === 'opponent_win') {
                    summaryMsg = `✓ Match ${matchId} resolved! Victory recorded (0 blocks transferred — loser held 0 blocks).`;
                }
                setBanner('arena-matches-feedback', summaryMsg, 'ok');
            } catch (err) {
                setBanner('arena-resolve-modal-error', `❌ ${err.message}`, 'error');
            }
        });

        // Issue Certificate File Input & Submit
        document.getElementById('arena-cert-attach-file')?.addEventListener('change', async function (e) {
            const file = e.target.files && e.target.files[0];
            const noteEl = document.getElementById('arena-cert-attach-note');
            if (!file) {
                state.pendingCertAttachmentDataUrl = '';
                if (noteEl) noteEl.textContent = 'No file selected. SVG/HTML uploads are blocked for security.';
                return;
            }
            try {
                const dataUrl = await readAndValidateAttachment(file);
                state.pendingCertAttachmentDataUrl = dataUrl;
                if (noteEl) noteEl.textContent = `✓ Attached ${file.name} (${Math.round(file.size / 1024)} KB)`;
            } catch (err) {
                state.pendingCertAttachmentDataUrl = '';
                this.value = '';
                if (noteEl) noteEl.textContent = `❌ ${err.message}`;
            }
        });

        document.getElementById('arena-issue-cert-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const recipientUid = document.getElementById('arena-cert-recipient').value;
            const certificateCode = (document.getElementById('arena-cert-code')?.value || '').trim().toUpperCase().replace(/\s+/g, '');
            const tempPassword = document.getElementById('arena-cert-temp-pw')?.value || '';
            const eventName = document.getElementById('arena-cert-event-name').value.trim();
            const position = document.getElementById('arena-cert-position').value.trim();
            const category = document.getElementById('arena-cert-category').value;
            const achievedDate = document.getElementById('arena-cert-date').value;
            const eventId = document.getElementById('arena-cert-link-event').value || undefined;
            const matchId = document.getElementById('arena-cert-link-match').value || undefined;
            const attachUrlInput = document.getElementById('arena-cert-attach-url').value.trim();

            if (!recipientUid || !eventName || !achievedDate) {
                setBanner('arena-certs-feedback', '❌ Recipient, event title, and achieved date are required.', 'error');
                return;
            }
            if (!certificateCode || !/^[A-Z0-9][A-Z0-9._-]{5,63}$/.test(certificateCode)) {
                setBanner('arena-certs-feedback', '❌ Enter a valid Certificate / Activation Code (6–64 chars: letters, numbers, -, _, .).', 'error');
                return;
            }
            if (tempPassword && tempPassword.length < 8) {
                setBanner('arena-certs-feedback', '❌ Temporary password must be at least 8 characters.', 'error');
                return;
            }
            if (attachUrlInput && !isSafeHttpUrl(attachUrlInput)) {
                setBanner('arena-certs-feedback', '❌ Attachment URL must start with https://', 'error');
                return;
            }
            const attachmentUrl = state.pendingCertAttachmentDataUrl || attachUrlInput || undefined;
            const btn = document.getElementById('btn-arena-issue-cert');
            try {
                setBanner('arena-certs-feedback', '⏳ Issuing verifiable certificate...', 'pending');
                const res = await postArenaAdmin({
                    action: 'issue_certificate',
                    recipientUid,
                    certificateCode,
                    tempPassword: tempPassword || undefined,
                    eventId,
                    matchId,
                    eventName,
                    position,
                    category,
                    achievedDate,
                    attachmentUrl
                }, 'issue-cert', btn, 'Issuing...');
                document.getElementById('arena-issue-cert-form').reset();
                syncTempPwVisibility('arena-cert-recipient', 'arena-cert-temp-pw-wrap');
                state.pendingCertAttachmentDataUrl = '';
                const noteEl = document.getElementById('arena-cert-attach-note');
                if (noteEl) noteEl.textContent = 'No file selected. SVG/HTML uploads are blocked for security.';
                await refreshArenaAdminState({ silent: true, force: true });
                const crt = res?.certificate?.verificationId || certificateCode;
                const actCode = res?.activationCode || '';
                let msg = `✓ Certificate issued: ${crt}`;
                if (actCode) {
                    msg += ` · Share Certificate Code "${actCode}" + Temporary Password privately with recipient to activate.`;
                    const callout = document.getElementById('arena-code-callout');
                    const codeEl = document.getElementById('arena-generated-code-text');
                    const metaEl = document.getElementById('arena-code-player-meta');
                    if (callout && codeEl) {
                        codeEl.textContent = actCode;
                        if (metaEl) metaEl.textContent = `Recipient ${res?.certificate?.recipientName || recipientUid} (${crt}) — share privately with Temporary Password`;
                        callout.classList.add('is-visible');
                    }
                }
                setBanner('arena-certs-feedback', msg, 'ok');
            } catch (err) {
                setBanner('arena-certs-feedback', `❌ Failed to issue certificate: ${err.message}`, 'error');
            }
        });

        // Certificate Preview & Revoke Modals
        document.getElementById('btn-close-arena-cert-preview')?.addEventListener('click', () => closeModal(document.getElementById('arena-cert-preview-modal')));
        document.getElementById('btn-arena-cert-print')?.addEventListener('click', () => global.print());
        document.getElementById('btn-close-arena-revoke-cert')?.addEventListener('click', () => closeModal(document.getElementById('arena-revoke-cert-modal')));
        document.getElementById('btn-cancel-arena-revoke-cert')?.addEventListener('click', () => closeModal(document.getElementById('arena-revoke-cert-modal')));
        document.getElementById('arena-revoke-cert-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const certId = document.getElementById('arena-revoke-cert-id').value;
            const reason = document.getElementById('arena-revoke-cert-reason').value.trim();
            if (!certId || !reason) {
                setBanner('arena-revoke-cert-error', '❌ Revocation reason is required.', 'error');
                return;
            }
            const btn = document.getElementById('btn-confirm-arena-revoke-cert');
            try {
                setBanner('arena-revoke-cert-error', '', '');
                await postArenaAdmin({
                    action: 'revoke_certificate',
                    certId,
                    reason
                }, `revoke-cert:${certId}`, btn, 'Revoking...');
                closeModal(document.getElementById('arena-revoke-cert-modal'));
                await refreshArenaAdminState({ silent: true, force: true });
                setBanner('arena-certs-feedback', `✓ Certificate ${certId} revoked.`, 'ok');
            } catch (err) {
                setBanner('arena-revoke-cert-error', `❌ ${err.message}`, 'error');
            }
        });

        // Add dynamic Central Event Win row button
        document.getElementById('btn-arena-add-win-row')?.addEventListener('click', () => addActWinRow());

        // Create Activation Code(s) & Provisional Winner (Multi-event manual Certificate Codes + Temp PW)
        document.getElementById('arena-activation-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const targetPlayerUid = (document.getElementById('arena-act-target-uid')?.value || '').trim();
            const name = document.getElementById('arena-act-name').value.trim();
            const collegeOrg = document.getElementById('arena-act-college').value.trim();
            const email = document.getElementById('arena-act-email').value.trim().toLowerCase();
            const tempPassword = document.getElementById('arena-act-temp-password')?.value || '';
            if (!name) {
                setBanner('arena-players-feedback', '❌ Player name is required.', 'error');
                return;
            }
            if (!tempPassword || tempPassword.length < 8) {
                setBanner('arena-players-feedback', '❌ Temporary password (min 8 chars) is required to protect the Certificate Codes.', 'error');
                return;
            }

            const rowEls = Array.from(document.querySelectorAll('#arena-act-wins-list .arena-act-win-row'));
            if (rowEls.length === 0) {
                setBanner('arena-players-feedback', '❌ Add at least one Central Event win & Certificate Code.', 'error');
                return;
            }
            const wins = [];
            const seen = new Set();
            for (let i = 0; i < rowEls.length; i++) {
                const row = rowEls[i];
                const certificateCode = (row.querySelector('.arena-win-code')?.value || '').trim().toUpperCase().replace(/\s+/g, '');
                const evVal = row.querySelector('.arena-win-event-select')?.value || '';
                const newEventTitle = (row.querySelector('.arena-win-new-event-title')?.value || '').trim();
                const position = (row.querySelector('.arena-win-position')?.value || '').trim();
                if (!certificateCode || !/^[A-Z0-9][A-Z0-9._-]{5,63}$/.test(certificateCode)) {
                    setBanner('arena-players-feedback', `❌ Row #${i + 1}: Enter a valid Certificate / Activation Code (6–64 chars: letters, numbers, -, _, .).`, 'error');
                    return;
                }
                if (seen.has(certificateCode)) {
                    setBanner('arena-players-feedback', `❌ Duplicate Certificate Code "${certificateCode}" in your form.`, 'error');
                    return;
                }
                seen.add(certificateCode);
                if (!evVal) {
                    setBanner('arena-players-feedback', `❌ Row #${i + 1}: Select a Central Event or choose "Add New Central Event...".`, 'error');
                    return;
                }
                if (evVal === NEW_EVENT_SENTINEL && !newEventTitle) {
                    setBanner('arena-players-feedback', `❌ Row #${i + 1}: Enter the new Central Event name.`, 'error');
                    return;
                }
                wins.push({
                    certificateCode,
                    eventId: evVal !== NEW_EVENT_SENTINEL ? evVal : undefined,
                    newEventTitle: evVal === NEW_EVENT_SENTINEL ? newEventTitle : undefined,
                    position: position || ''
                });
            }

            const btn = document.getElementById('btn-arena-create-code');
            try {
                setBanner('arena-players-feedback', `⏳ Saving ${name} with ${wins.length} Central Event certificate code(s)...`, 'pending');
                const res = await postArenaAdmin({
                    action: 'create_activation_code',
                    playerUid: targetPlayerUid || undefined,
                    name,
                    collegeOrg: collegeOrg || undefined,
                    email: email || undefined,
                    tempPassword,
                    wins
                }, 'create-activation-code', btn, 'Saving...');
                document.getElementById('arena-activation-form').reset();
                clearActTargetPlayer();
                const savedCodes = Array.isArray(res?.activationCodes) && res.activationCodes.length
                    ? res.activationCodes
                    : (res?.activationCode ? [res.activationCode] : wins.map(w => w.certificateCode));
                const callout = document.getElementById('arena-code-callout');
                const codeEl = document.getElementById('arena-generated-code-text');
                const metaEl = document.getElementById('arena-code-player-meta');
                if (callout && codeEl) {
                    codeEl.textContent = savedCodes.join('\n');
                    if (metaEl) metaEl.textContent = `For ${name} (${res?.player?.uid || ''}) · ${savedCodes.length} event code(s) · Temp PW set`;
                    callout.classList.add('is-visible');
                }
                await refreshArenaAdminState({ silent: true, force: true });
                setBanner('arena-players-feedback', `✓ Saved ${name} with ${savedCodes.length} Central Event certificate code(s) and Temporary Password.`, 'ok');
            } catch (err) {
                setBanner('arena-players-feedback', `❌ Failed to save winner: ${err.message}`, 'error');
            }
        });

        document.getElementById('btn-arena-copy-code')?.addEventListener('click', async () => {
            const code = document.getElementById('arena-generated-code-text')?.textContent || '';
            if (!code) return;
            try {
                await navigator.clipboard.writeText(code);
                const btn = document.getElementById('btn-arena-copy-code');
                if (btn) {
                    btn.textContent = '✓ Copied!';
                    setTimeout(() => { btn.textContent = '📋 Copy Code'; }, 2500);
                }
            } catch (_) {
                setBanner('arena-players-feedback', 'Select and copy the activation code manually.', 'pending');
            }
        });

        // Manage Player Modal & Detail Modal
        document.getElementById('btn-close-arena-manage-player')?.addEventListener('click', () => closeModal(document.getElementById('arena-manage-player-modal')));
        document.getElementById('btn-cancel-arena-manage-player')?.addEventListener('click', () => closeModal(document.getElementById('arena-manage-player-modal')));
        document.getElementById('arena-manage-player-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const playerUid = document.getElementById('arena-manage-player-uid').value;
            const name = document.getElementById('arena-manage-player-name').value.trim();
            const collegeOrg = document.getElementById('arena-manage-player-college').value.trim();
            const accountStatus = document.getElementById('arena-manage-player-status').value;
            const role = document.getElementById('arena-manage-player-role').value;
            const reason = document.getElementById('arena-manage-player-reason').value.trim();

            if (!playerUid || !name || !collegeOrg || !reason) {
                setBanner('arena-manage-player-error', '❌ Name, college/org, and audit reason are required.', 'error');
                return;
            }
            const btn = document.getElementById('btn-confirm-arena-manage-player');
            try {
                setBanner('arena-manage-player-error', '', '');
                await postArenaAdmin({
                    action: 'manage_player',
                    playerUid,
                    name,
                    collegeOrg,
                    accountStatus,
                    role,
                    reason
                }, `manage-player:${playerUid}`, btn, 'Saving...');
                closeModal(document.getElementById('arena-manage-player-modal'));
                await refreshArenaAdminState({ silent: true, force: true });
                setBanner('arena-players-feedback', `✓ Updated player ${name} (${accountStatus}, ${role}).`, 'ok');
            } catch (err) {
                setBanner('arena-manage-player-error', `❌ ${err.message}`, 'error');
            }
        });

        document.getElementById('btn-close-arena-player-detail')?.addEventListener('click', () => closeModal(document.getElementById('arena-player-detail-modal')));
        document.getElementById('btn-close-arena-player-detail-footer')?.addEventListener('click', () => closeModal(document.getElementById('arena-player-detail-modal')));

        // Reject Challenge Modal
        document.getElementById('btn-close-arena-reject-ch')?.addEventListener('click', () => closeModal(document.getElementById('arena-reject-challenge-modal')));
        document.getElementById('btn-cancel-arena-reject-ch')?.addEventListener('click', () => closeModal(document.getElementById('arena-reject-challenge-modal')));
        document.getElementById('arena-reject-challenge-form')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const challengeId = document.getElementById('arena-reject-ch-id').value;
            const reason = document.getElementById('arena-reject-ch-reason').value.trim();
            if (!challengeId || !reason) {
                setBanner('arena-reject-ch-error', '❌ Rejection reason is required.', 'error');
                return;
            }
            const btn = document.getElementById('btn-confirm-arena-reject-ch');
            try {
                setBanner('arena-reject-ch-error', '', '');
                await postArenaAdmin({
                    action: 'review_challenge',
                    challengeId,
                    decision: 'reject',
                    reason
                }, `review:${challengeId}:reject`, btn, 'Rejecting...');
                closeModal(document.getElementById('arena-reject-challenge-modal'));
                await refreshArenaAdminState({ silent: true, force: true });
                setBanner('arena-matches-feedback', `✓ Challenge ${challengeId} rejected.`, 'ok');
            } catch (err) {
                setBanner('arena-reject-ch-error', `❌ ${err.message}`, 'error');
            }
        });

        // Backdrop & Escape closing for Arena modals
        const arenaModalIds = [
            'arena-declare-winner-modal',
            'arena-schedule-match-modal',
            'arena-resolve-match-modal',
            'arena-cert-preview-modal',
            'arena-revoke-cert-modal',
            'arena-manage-player-modal',
            'arena-player-detail-modal',
            'arena-reject-challenge-modal'
        ];
        arenaModalIds.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('click', (e) => {
                    if (e.target === el) closeModal(el);
                });
            }
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                arenaModalIds.forEach(id => {
                    const el = document.getElementById(id);
                    if (el && el.style.display === 'flex') closeModal(el);
                });
            }
        });
    }

    /* ------------------------------------------------------------------
       PUBLIC BRIDGE CONTRACT: window.InteractUpAdminStreak
    ------------------------------------------------------------------ */
    function onSessionReady(ctx) {
        bindDomHandlers();
        state.session = ctx || null;
        if (ctx && ctx.role && ctx.role !== 'admin') {
            setRolePill('⛔ Forbidden', 'locked');
            return;
        }
        refreshArenaAdminState({ force: true });
    }

    function onTabActivated(tabId) {
        bindDomHandlers();
        state.activeTabId = tabId || 'tab-points';
        if (!ARENA_TABS.has(state.activeTabId)) return;

        if (!state.loadedOnce && !state.loading) {
            refreshArenaAdminState({ force: true });
        } else {
            renderAllArenaPanels();
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        bindDomHandlers();
        resetActWinRows();
        // Default date inputs to today
        const today = new Date().toISOString().slice(0, 10);
        const evDate = document.getElementById('arena-event-date');
        if (evDate && !evDate.value) evDate.value = today;
        const certDate = document.getElementById('arena-cert-date');
        if (certDate && !certDate.value) certDate.value = today;
    });

    global.InteractUpAdminStreak = {
        onSessionReady,
        onAdminReady: onSessionReady,
        onTabActivated,
        refresh: () => refreshArenaAdminState({ force: true })
    };
})(window);
