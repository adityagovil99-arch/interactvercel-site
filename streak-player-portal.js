/* ==========================================================================
   INTERACTUP STREAK ARENA — V9 PLAYER PORTAL CONTROLLER
   Wired to /api/arena-public, /api/arena-auth, /api/arena-challenges,
   /api/arena-certificates + Firebase Auth + window.StreakArenaMap.
   ========================================================================== */
(function () {
  'use strict';

  const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
  const ALLOWED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);

  const state = {
    initialized: false,
    isViewActive: false,
    publicLoaded: false,
    meta: { maxBlocks: 10000, mintedCount: 0, availableSlots: 10000, capacityReached: false, totalEventsConducted: 0 },
    blocks: [],
    leaderboard: [],
    directory: [],
    recentCaptures: [],
    upcomingEvents: [],
    publicCertificates: [],
    playersByUid: {},
    lbExpanded: false,
    lbMode: 'competitive', // 'competitive' | 'directory'
    lbSort: 'official',
    lbSearch: '',
    selectedBlock: null,
    authUser: null,
    authTokenGetter: null,
    portal: null, // { role, player, officialRank, certificates, challenges, matches, notifications, unreadCount, recentActivity }
    activeCert: null,
    activePublicProfileUid: null,
    pendingDeepLinkPlayer: null,
    pendingAvatarDataUrl: null,
    inFlight: new Set()
  };

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeHttpsUrl(raw) {
    const val = String(raw || '').trim();
    if (!val) return '';
    try {
      const u = new URL(val, window.location.origin);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
    } catch (_) {}
    return '';
  }

  function safeImgSrc(raw, fallback) {
    const fb = fallback || 'assets/images/logo.png';
    const val = String(raw || '').trim();
    if (!val) return fb;
    if (/^data:image\/(png|jpeg|jpg|webp);base64,[a-zA-Z0-9+/=]+$/i.test(val)) return val;
    if (val.startsWith('assets/') || val.startsWith('/assets/')) return val;
    try {
      const u = new URL(val);
      if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
    } catch (_) {}
    return fb;
  }

  function makeIdempotencyKey() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return 'ik-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }

  function formatShortDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso).slice(0, 16);
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function getFirebaseAuth() {
    try {
      if (typeof firebase !== 'undefined' && typeof firebase.auth === 'function' && firebase.apps && firebase.apps.length) {
        return firebase.auth();
      }
    } catch (_) {}
    return null;
  }

  async function getIdToken(forceRefresh) {
    if (typeof state.authTokenGetter === 'function') {
      return state.authTokenGetter(forceRefresh);
    }
    const fa = getFirebaseAuth();
    const user = state.authUser || (fa && fa.currentUser);
    if (user && typeof user.getIdToken === 'function') {
      return user.getIdToken(Boolean(forceRefresh));
    }
    return null;
  }

  async function apiGet(url, requiresAuth) {
    const headers = { 'Accept': 'application/json' };
    if (requiresAuth) {
      const tok = await getIdToken(false);
      if (!tok) throw new Error('Please sign in first.');
      headers['Authorization'] = 'Bearer ' + tok;
    }
    const res = await fetch(url, { method: 'GET', headers, cache: 'no-store' });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(json.detail || json.message || json.error || ('Request failed (' + res.status + ')'));
      err.code = json.error || ('http_' + res.status);
      err.status = res.status;
      throw err;
    }
    return json;
  }

  async function apiPost(url, bodyObj, requiresAuth) {
    const headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
    if (requiresAuth) {
      const tok = await getIdToken(false);
      if (!tok) throw new Error('Please sign in first.');
      headers['Authorization'] = 'Bearer ' + tok;
    }
    const payload = Object.assign({ idempotencyKey: makeIdempotencyKey() }, bodyObj || {});
    const res = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(json.detail || json.message || json.error || ('Request failed (' + res.status + ')'));
      err.code = json.error || ('http_' + res.status);
      err.status = res.status;
      throw err;
    }
    return json;
  }

  function $(id) {
    return document.getElementById(id);
  }

  function setFeedback(el, msg, kind) {
    if (!el) return;
    if (!msg) {
      el.className = 'sa-feedback';
      el.textContent = '';
      return;
    }
    el.className = 'sa-feedback ' + (kind === 'ok' ? 'is-ok' : 'is-error');
    el.textContent = msg;
  }

  function compressPlayerAvatarFile(file) {
    return new Promise((resolve, reject) => {
      if (!file) return resolve('');
      if (!ALLOWED_IMAGE_MIME.has((file.type || '').toLowerCase())) {
        return reject(new Error('Only PNG, JPEG, or WEBP images are allowed.'));
      }
      if (file.size > MAX_IMAGE_BYTES) {
        return reject(new Error('Avatar image must be 2 MB or smaller.'));
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.onload = (evt) => {
        const raw = evt.target && evt.target.result ? String(evt.target.result) : '';
        if (!raw) return reject(new Error('Empty image file.'));
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image file.'));
        img.onload = () => {
          const maxDim = 256;
          const w = img.naturalWidth || img.width || maxDim;
          const h = img.naturalHeight || img.height || maxDim;
          const scale = Math.min(1, maxDim / Math.max(w, h));
          const tw = Math.max(1, Math.round(w * scale));
          const th = Math.max(1, Math.round(h * scale));
          const canvas = document.createElement('canvas');
          canvas.width = tw;
          canvas.height = th;
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('Canvas compression unavailable.'));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, tw, th);
          ctx.drawImage(img, 0, 0, tw, th);
          let out = canvas.toDataURL('image/jpeg', 0.82);
          for (const q of [0.7, 0.56, 0.42]) {
            if (out.length <= 45000) break;
            out = canvas.toDataURL('image/jpeg', q);
          }
          resolve(out);
        };
        img.src = raw;
      };
      reader.readAsDataURL(file);
    });
  }

  function buildPlayersLookup() {
    const map = {};
    for (const row of state.directory) {
      if (row && row.uid) map[row.uid] = row;
    }
    for (const row of state.leaderboard) {
      if (row && row.uid) map[row.uid] = Object.assign({}, map[row.uid] || {}, row);
    }
    if (state.portal && state.portal.player && state.portal.player.uid) {
      const p = state.portal.player;
      map[p.uid] = Object.assign({}, map[p.uid] || {}, p);
    }
    state.playersByUid = map;
  }

  function getPlayerLabel(uid) {
    if (!uid) return 'Unknown';
    const p = state.playersByUid[uid];
    return (p && p.name) ? p.name : uid;
  }

  function renderHeaderAndCapacity() {
    const m = state.meta || {};
    const minted = Number(m.mintedCount || 0);
    const maxB = Number(m.maxBlocks || 10000);
    const avail = Math.max(0, maxB - minted);

    if ($('sa-cap-minted')) $('sa-cap-minted').textContent = minted.toLocaleString();
    if ($('sa-cap-max')) $('sa-cap-max').textContent = maxB.toLocaleString();
    if ($('sa-cap-avail')) $('sa-cap-avail').textContent = avail.toLocaleString();

    const banner = $('sa-capacity-banner');
    if (banner) {
      banner.classList.toggle('is-visible', Boolean(m.capacityReached || minted >= maxB));
    }

    const userPill = $('sa-header-user-pill');
    const authBtns = $('sa-header-auth-btns');
    const notifBtn = $('sa-notif-btn');

    if (state.portal && state.portal.player) {
      const p = state.portal.player;
      if (userPill) userPill.style.display = 'inline-flex';
      if (authBtns) authBtns.style.display = 'none';
      if (notifBtn) notifBtn.style.display = 'inline-flex';
      if ($('sa-hdr-dot')) $('sa-hdr-dot').style.background = p.accentColor || '#5b21b6';
      if ($('sa-hdr-name')) $('sa-hdr-name').textContent = p.name || 'Player';
      const rankTxt = state.portal.officialRank ? ('#' + state.portal.officialRank) : '0 Blocks';
      if ($('sa-hdr-rank')) $('sa-hdr-rank').textContent = rankTxt;
      const unread = Number(state.portal.unreadCount || 0);
      const badge = $('sa-notif-badge');
      if (badge) {
        badge.textContent = String(unread);
        badge.style.display = unread > 0 ? 'grid' : 'none';
      }
      renderNotifications();
    } else {
      if (userPill) userPill.style.display = 'none';
      if (authBtns) authBtns.style.display = 'inline-flex';
      if (notifBtn) notifBtn.style.display = 'none';
    }
  }

  function renderNotifications() {
    const listEl = $('sa-notif-list');
    if (!listEl) return;
    const notifs = (state.portal && Array.isArray(state.portal.notifications)) ? state.portal.notifications : [];
    if (!notifs.length) {
      listEl.innerHTML = '<div class="sa-notif-item">No notifications yet.</div>';
      return;
    }
    listEl.innerHTML = notifs.slice(0, 20).map(n => `
      <div class="sa-notif-item ${n.read ? '' : 'is-unread'}">
        <div style="font-weight:800;color:var(--text-primary);margin-bottom:2px;">${escapeHtml(n.title || n.type || 'Update')}</div>
        <div>${escapeHtml(n.body || '')}</div>
        <div style="font-size:0.68rem;color:var(--text-muted);margin-top:3px;">${escapeHtml(formatShortDate(n.createdAt))}</div>
      </div>
    `).join('');
  }

  function renderLeaderboard() {
    const tbody = $('sa-lb-tbody');
    const wrap = $('sa-lb-wrap');
    const sortLockBadge = $('sa-sort-lock-badge');
    if (!tbody) return;

    const myUid = state.portal && state.portal.player ? state.portal.player.uid : null;
    const sourceRows = state.lbMode === 'directory' ? state.directory : state.leaderboard;
    const q = state.lbSearch.trim().toLowerCase();

    let rows = sourceRows.filter(r => {
      if (!q) return true;
      return (r.name || '').toLowerCase().includes(q) || (r.collegeOrg || '').toLowerCase().includes(q);
    });

    const sortMode = state.lbSort;
    if (sortLockBadge) {
      sortLockBadge.classList.toggle('is-visible', sortMode !== 'official');
    }

    rows = [...rows].sort((a, b) => {
      if (sortMode === 'blocks') {
        return (b.blocksOwned || 0) - (a.blocksOwned || 0) || (a.officialRank || 99999) - (b.officialRank || 99999);
      }
      if (sortMode === 'events') {
        return (b.centralEventsWon || 0) - (a.centralEventsWon || 0) || (a.officialRank || 99999) - (b.officialRank || 99999);
      }
      if (sortMode === 'opponents') {
        return (b.uniqueOpponentsDefeated || 0) - (a.uniqueOpponentsDefeated || 0) || (a.officialRank || 99999) - (b.officialRank || 99999);
      }
      if (sortMode === 'challenges') {
        return (b.challengeVictories || 0) - (a.challengeVictories || 0) || (a.officialRank || 99999) - (b.officialRank || 99999);
      }
      const ra = a.officialRank || 999999;
      const rb = b.officialRank || 999999;
      if (ra !== rb) return ra - rb;
      return (a.name || '').localeCompare(b.name || '');
    });

    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--text-muted);padding:18px;">No players match the current filter yet.</td></tr>';
      return;
    }

    tbody.innerHTML = rows.map(r => {
      const rankNum = r.officialRank;
      const rankClass = rankNum === 1 ? 'is-gold' : rankNum === 2 ? 'is-silver' : rankNum === 3 ? 'is-bronze' : '';
      const rankTxt = rankNum ? ('#' + rankNum) : '—';
      const isSelf = myUid && r.uid === myUid;
      const actionBtn = isSelf
        ? '<span class="sa-board-note" style="font-weight:700;">You</span>'
        : `<button type="button" class="sa-btn sa-btn-primary sa-btn-sm sa-lb-challenge-btn" data-uid="${escapeHtml(r.uid)}">Challenge</button>`;

      return `
        <tr data-uid="${escapeHtml(r.uid)}" class="${isSelf ? 'is-self' : ''}">
          <td class="sa-col-rank"><span class="sa-rank-pill ${rankClass} sa-tabular">${escapeHtml(rankTxt)}</span></td>
          <td class="sa-col-player">
            <div class="sa-player-cell">
              <span class="sa-swatch" style="background:${escapeHtml(r.accentColor || '#5b21b6')};"></span>
              <button type="button" class="sa-player-link" data-profile-uid="${escapeHtml(r.uid)}" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(r.name || 'Player')}</button>
            </div>
          </td>
          <td class="sa-col-org">${escapeHtml(r.collegeOrg || 'InteractUp')}</td>
          <td class="sa-col-blocks sa-tabular">${Number(r.blocksOwned || 0)} <span class="sa-lb-mobile-unit">blocks</span></td>
          <td class="sa-col-events sa-tabular">${Number(r.centralEventsWon || 0)}</td>
          <td class="sa-col-opp sa-tabular">${Number(r.uniqueOpponentsDefeated || 0)}</td>
          <td class="sa-col-ch sa-tabular">${Number(r.challengeVictories || 0)}</td>
          <td class="sa-col-act">${actionBtn}</td>
        </tr>
      `;
    }).join('');

    if (wrap) {
      wrap.classList.toggle('is-compact', !state.lbExpanded);
    }

    const locateSel = $('sa-map-locate');
    if (locateSel) {
      const prevVal = locateSel.value;
      const withBlocks = state.leaderboard.filter(r => Number(r.blocksOwned || 0) > 0);
      locateSel.innerHTML = '<option value="">Locate player on map…</option>' +
        withBlocks.map(r => `<option value="${escapeHtml(r.uid)}">${escapeHtml(r.name)} (${Number(r.blocksOwned)} blocks)</option>`).join('');
      if (prevVal && withBlocks.some(r => r.uid === prevVal)) locateSel.value = prevVal;
    }
  }

  function renderTerritoryBar(block) {
    const blk = block || state.selectedBlock;
    const dot = $('sa-tb-dot');
    const title = $('sa-tb-title');
    const area = $('sa-tb-area');
    const sub = $('sa-tb-sub');
    const pop = $('sa-tb-popover');
    const avatar = $('sa-tb-owner-avatar');
    const oName = $('sa-tb-owner-name');
    const oOrg = $('sa-tb-owner-org');
    const oShare = $('sa-tb-owner-share');
    const chBtn = $('sa-tb-challenge-btn');

    if (!blk) {
      if (dot) dot.style.background = '#60a5fa';
      if (title) title.textContent = state.blocks.length ? 'Hover or click any minted block' : 'Arena Frontier Ready';
      if (area) area.textContent = state.blocks.length + ' block' + (state.blocks.length === 1 ? '' : 's') + ' minted';
      if (sub) sub.textContent = state.blocks.length
        ? 'Click any block on the growing landmass to inspect ownership, view origin event, or challenge the holder.'
        : 'Central Event victories mint progressive blocks sequentially starting at Block 001.';
      if (pop) pop.classList.remove('is-open');
      return;
    }

    const owner = state.playersByUid[blk.ownerId] || state.playersByUid[blk.ownerUid] || {};
    const ownerUid = blk.ownerId || blk.ownerUid;
    const myUid = state.portal && state.portal.player ? state.portal.player.uid : null;

    if (dot) dot.style.background = owner.accentColor || '#5b21b6';
    if (title) title.textContent = blk.id || blk.blockId || ('Block ' + String(blk.seq).padStart(3, '0'));
    if (area) area.textContent = 'Transfers: ' + Number(blk.transferCount || 0);
    if (sub) sub.textContent = 'Origin Event: ' + (blk.originEventName || blk.eventName || 'Central Event');
    if (pop) pop.classList.add('is-open');
    if (avatar) avatar.src = safeImgSrc(owner.avatarUrl);
    if (oName) {
      const ownerLabel = owner.name || getPlayerLabel(ownerUid);
      oName.innerHTML = ownerUid
        ? `<button type="button" class="sa-player-link" data-profile-uid="${escapeHtml(ownerUid)}">${escapeHtml(ownerLabel)}</button>`
        : escapeHtml(ownerLabel);
    }
    if (oOrg) oOrg.textContent = owner.collegeOrg || 'InteractUp Player';
    if (oShare) oShare.textContent = Number(owner.blocksOwned || 1) + ' block(s) owned';
    if (chBtn) {
      chBtn.style.display = (myUid && myUid === ownerUid) ? 'none' : 'inline-flex';
      chBtn.dataset.uid = ownerUid;
      chBtn.dataset.seq = String(blk.seq);
    }
  }

  function renderSelectedBlockHistory() {
    const card = $('sa-selected-block-card');
    if (!card) return;
    if (!state.selectedBlock) {
      card.style.display = 'none';
      return;
    }
    const blk = state.selectedBlock;
    card.style.display = 'block';
    if ($('sa-sb-heading')) $('sa-sb-heading').textContent = (blk.id || blk.blockId) + ' Details';
    if ($('sa-sb-meta')) {
      $('sa-sb-meta').textContent =
        'Origin: ' + (blk.originEventName || blk.eventName || 'Central Event') +
        ' · Current Owner: ' + getPlayerLabel(blk.ownerId || blk.ownerUid) +
        ' · Minted: ' + formatShortDate(blk.mintedAt);
    }
  }

  function renderCapturesAndEvents() {
    const capList = $('sa-capture-feed-list');
    if (capList) {
      if (!state.recentCaptures.length) {
        capList.innerHTML = '<div class="sa-feed-row"><span>No block mints or captures recorded yet.</span></div>';
      } else {
        capList.innerHTML = state.recentCaptures.slice(0, 20).map(item => {
          const tag = item.type === 'reclaim' ? 'Reclaim' : item.type === 'challenge_transfer' ? 'Capture' : 'Mint';
          const toLink = `<button type="button" class="sa-player-link" data-profile-uid="${escapeHtml(item.toUid)}">${escapeHtml(item.toName || getPlayerLabel(item.toUid))}</button>`;
          const fromLink = item.fromUid
            ? `<button type="button" class="sa-player-link" data-profile-uid="${escapeHtml(item.fromUid)}">${escapeHtml(item.fromName || getPlayerLabel(item.fromUid))}</button>`
            : '';
          const desc = item.type === 'mint'
            ? `${toLink} minted ${escapeHtml(item.blockId)} (${escapeHtml(item.eventName || 'Central Event')})`
            : `${toLink} ${item.type === 'reclaim' ? 'reclaimed' : 'captured'} ${escapeHtml(item.blockId)} from ${fromLink}`;
          return `
            <div class="sa-feed-row">
              <div>
                <span class="sa-feed-tag">${escapeHtml(tag)}</span>
                <span style="margin-left:6px;">${desc}</span>
              </div>
              <span class="sa-board-note sa-tabular" style="white-space:nowrap;">${escapeHtml(formatShortDate(item.createdAt))}</span>
            </div>
          `;
        }).join('');
      }
    }

    const evList = $('sa-upcoming-events-list');
    if (evList) {
      if (!state.upcomingEvents.length) {
        evList.innerHTML = '<div class="sa-feed-row"><span>No upcoming Central Events announced yet.</span></div>';
      } else {
        evList.innerHTML = state.upcomingEvents.slice(0, 12).map(ev => `
          <div class="sa-feed-row">
            <div>
              <strong>${escapeHtml(ev.title)}</strong>
              <div class="sa-board-note">${escapeHtml(ev.category || 'Speaking')} · ${escapeHtml(ev.format || 'Open')} · ${escapeHtml(formatShortDate(ev.eventDate))}</div>
              ${ev.winnerName ? `<div style="font-size:0.74rem;color:var(--secondary);font-weight:700;">Winner: ${ev.winnerUid ? `<button type="button" class="sa-player-link" data-profile-uid="${escapeHtml(ev.winnerUid)}" style="color:var(--secondary);">${escapeHtml(ev.winnerName)}</button>` : escapeHtml(ev.winnerName)}</div>` : ''}
            </div>
            <span class="sa-status-badge sa-status-${escapeHtml(ev.status || 'open')}">${escapeHtml(ev.status || 'open')}</span>
          </div>
        `).join('');
      }
    }
  }

  function renderPlayerDashboard() {
    const loggedOutView = $('sa-profile-logged-out');
    const loggedInView = $('sa-profile-logged-in');
    const capPill = $('sa-cap-pill');
    const capturesSec = $('sa-sec-captures');
    const statsCard = $('sa-stats-card');
    const challengeCard = $('sa-challenge-hub-card');
    const p = state.portal && state.portal.player ? state.portal.player : null;
    const isAdmin = Boolean(state.portal && state.portal.role === 'admin');

    if (capPill) capPill.style.display = isAdmin ? 'inline-flex' : 'none';
    if (capturesSec) capturesSec.style.display = p ? '' : 'none';
    if (statsCard) statsCard.style.display = p ? '' : 'none';
    if (challengeCard) challengeCard.style.display = p ? '' : 'none';
    const forcePwModal = $('sa-force-pw-modal');
    if (forcePwModal) {
      forcePwModal.classList.toggle('is-open', Boolean(p && p.mustChangePassword));
    }

    if (!p) {
      if (loggedOutView) loggedOutView.style.display = 'flex';
      if (loggedInView) loggedInView.style.display = 'none';
      if ($('sa-ch-list')) $('sa-ch-list').innerHTML = '<div class="sa-board-note">Sign in to send or respond to 1v1 block challenges.</div>';
      if ($('sa-cert-list')) $('sa-cert-list').innerHTML = '<div class="sa-board-note">Sign in to view &amp; download your verified certificates, or verify any Certificate ID below.</div>';
      if ($('sa-my-stat-rank')) $('sa-my-stat-rank').textContent = '—';
      if ($('sa-my-stat-blocks')) $('sa-my-stat-blocks').textContent = '0';
      if ($('sa-my-stat-events')) $('sa-my-stat-events').textContent = '0';
      if ($('sa-my-stat-challenges')) $('sa-my-stat-challenges').textContent = '0';
      if ($('sa-my-stat-opponents')) $('sa-my-stat-opponents').textContent = '0';
      return;
    }

    if (loggedOutView) loggedOutView.style.display = 'none';
    if (loggedInView) loggedInView.style.display = 'block';

    if ($('sa-my-avatar')) $('sa-my-avatar').src = safeImgSrc(p.avatarUrl);
    if ($('sa-my-name')) $('sa-my-name').textContent = p.name || 'Player';
    if ($('sa-my-org')) $('sa-my-org').textContent = p.collegeOrg || 'InteractUp Community';
    if ($('sa-my-bio')) $('sa-my-bio').textContent = p.bio || 'No bio added yet. Click Edit Profile to share your speaking & leadership focus.';

    const rankText = state.portal.officialRank ? ('#' + state.portal.officialRank) : 'Unranked (0 Blocks)';
    if ($('sa-my-rank-pill')) $('sa-my-rank-pill').textContent = rankText;

    const liEl = $('sa-my-linkedin');
    if (liEl) {
      const safeUrl = safeHttpsUrl(p.linkedinUrl);
      if (safeUrl) {
        liEl.href = safeUrl;
        liEl.textContent = safeUrl;
        liEl.style.display = 'inline-block';
      } else {
        liEl.style.display = 'none';
      }
    }

    if ($('sa-my-stat-rank')) $('sa-my-stat-rank').textContent = state.portal.officialRank ? ('#' + state.portal.officialRank) : '0-Block';
    if ($('sa-my-stat-blocks')) $('sa-my-stat-blocks').textContent = String(Number(p.blocksOwned || 0));
    if ($('sa-my-stat-events')) $('sa-my-stat-events').textContent = String(Number(p.centralEventsWon || 0));
    if ($('sa-my-stat-challenges')) $('sa-my-stat-challenges').textContent = String(Number(p.challengeVictories || 0));
    if ($('sa-my-stat-opponents')) $('sa-my-stat-opponents').textContent = String(Number(p.uniqueOpponentsDefeated || 0));

    renderChallengeHub();
    renderCertificatePortal();
  }

  function renderChallengeHub() {
    const listEl = $('sa-ch-list');
    const countEl = $('sa-my-ch-count');
    if (!listEl) return;

    const p = state.portal && state.portal.player;
    const challenges = (state.portal && Array.isArray(state.portal.challenges)) ? state.portal.challenges : [];
    const matches = (state.portal && Array.isArray(state.portal.matches)) ? state.portal.matches : [];
    const pendingCount = challenges.filter(c => c.status === 'pending').length + matches.filter(m => m.status === 'scheduled').length;
    if (countEl) countEl.textContent = pendingCount + ' active';

    if (!challenges.length && !matches.length) {
      listEl.innerHTML = '<div class="sa-board-note">No challenges or matches yet. Zero-block players can challenge any active opponent anytime!</div>';
      return;
    }

    const myUid = p ? p.uid : '';
    const matchByChallenge = {};
    for (const m of matches) {
      if (m.challengeId) matchByChallenge[m.challengeId] = m;
    }

    listEl.innerHTML = challenges.map(c => {
      const isIncoming = c.opponentUid === myUid;
      const otherUid = isIncoming ? c.challengerUid : c.opponentUid;
      const otherName = getPlayerLabel(otherUid);
      const m = c.matchId ? (matches.find(x => x.matchId === c.matchId) || matchByChallenge[c.challengeId]) : matchByChallenge[c.challengeId];
      const targetStr = c.targetBlockSeq ? ('Block ' + String(c.targetBlockSeq).padStart(3, '0')) : 'Auto / 0-Block Duel';
      const safeVenue = m && m.venueOrLink ? safeHttpsUrl(m.venueOrLink) : '';

      let actionsHtml = '';
      if (c.status === 'pending' && isIncoming) {
        actionsHtml = `
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
            <button type="button" class="sa-btn sa-btn-emerald sa-btn-sm sa-ch-resp-btn" data-id="${escapeHtml(c.challengeId)}" data-decision="accept">Accept</button>
            <button type="button" class="sa-btn sa-btn-danger sa-btn-sm sa-ch-resp-btn" data-id="${escapeHtml(c.challengeId)}" data-decision="decline">Decline</button>
          </div>`;
      } else if ((c.status === 'pending' || c.status === 'accepted') && !isIncoming) {
        actionsHtml = `
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px;">
            <button type="button" class="sa-btn sa-btn-danger sa-btn-sm sa-ch-resp-btn" data-id="${escapeHtml(c.challengeId)}" data-decision="cancel">Cancel</button>
          </div>`;
      }

      let matchInfo = '';
      if (m) {
        const outcomeTxt = m.status === 'completed'
          ? ('Winner: ' + escapeHtml(getPlayerLabel(m.winnerUid)) + (m.transferredBlockId ? (' · ' + escapeHtml(m.transferredBlockId) + (m.isReclamation ? ' (Reclaimed)' : ' transferred')) : ' · 0-block transfer'))
          : (m.status === 'scheduled' ? ('Scheduled: ' + escapeHtml(formatShortDate(m.scheduledAt))) : ('Status: ' + escapeHtml(m.status)));
        matchInfo = `
          <div style="font-size:0.74rem;color:var(--text-secondary);padding-top:4px;border-top:1px dashed var(--border-light);">
            <strong>${escapeHtml(m.matchId)}</strong> · ${outcomeTxt}
            ${safeVenue ? ` · <a href="${escapeHtml(safeVenue)}" target="_blank" rel="noopener noreferrer" style="color:var(--primary);font-weight:700;">Match Link</a>` : (m.venueOrLink ? ` · ${escapeHtml(m.venueOrLink)}` : '')}
          </div>`;
      }

      return `
        <div class="sa-item-card">
          <div class="sa-item-top">
            <strong>${isIncoming ? 'From ' : 'To '}${escapeHtml(otherName)} · ${escapeHtml(c.format || 'Debate')}</strong>
            <span class="sa-status-badge sa-status-${escapeHtml(c.status)}">${escapeHtml(c.status)}</span>
          </div>
          <div class="sa-board-note">Target: ${escapeHtml(targetStr)}${c.message ? (' · "' + escapeHtml(c.message) + '"') : ''}</div>
          ${matchInfo}
          ${actionsHtml}
        </div>
      `;
    }).join('');
  }

  function renderCertificatePortal() {
    const listEl = $('sa-cert-list');
    const countEl = $('sa-my-cert-count');
    if (!listEl) return;

    const certs = (state.portal && Array.isArray(state.portal.certificates)) ? state.portal.certificates : [];
    if (countEl) countEl.textContent = certs.length + ' total';

    if (!certs.length) {
      listEl.innerHTML = '<div class="sa-board-note">No certificates issued yet. Win Central Events or official challenges to earn verified merit credentials.</div>';
      return;
    }

    listEl.innerHTML = certs.map(c => {
      const isRevoked = c.status === 'revoked';
      return `
        <div class="sa-item-card">
          <div class="sa-item-top">
            <strong>${escapeHtml(c.eventName || 'Achievement')}</strong>
            <span class="sa-status-badge sa-status-${isRevoked ? 'revoked' : 'active'}">${isRevoked ? 'REVOKED' : 'ACTIVE'}</span>
          </div>
          <div class="sa-board-note">
            ${escapeHtml(c.position || 'Winner')} · ID: <strong class="sa-tabular">${escapeHtml(c.verificationId)}</strong> · ${escapeHtml(formatShortDate(c.achievedDate || c.issuedAt))}
          </div>
          ${isRevoked && c.revokeReason ? `<div style="font-size:0.74rem;color:#9f1239;font-weight:700;">Revoked: ${escapeHtml(c.revokeReason)}</div>` : ''}
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px;">
            <button type="button" class="sa-btn sa-btn-sm sa-cert-view-btn" data-cert-id="${escapeHtml(c.certId)}">View / Print</button>
            <button type="button" class="sa-btn sa-btn-primary sa-btn-sm sa-cert-dl-btn" data-cert-id="${escapeHtml(c.certId)}">Download SVG</button>
          </div>
        </div>
      `;
    }).join('');
  }

  let _certPreviewBlobUrl = null;
  function setCertPreviewSvg(svgMarkup) {
    const imgEl = $('sa-cert-svg-img');
    const fbEl = $('sa-cert-sheet-fallback');
    if (_certPreviewBlobUrl) {
      try { URL.revokeObjectURL(_certPreviewBlobUrl); } catch (_) {}
      _certPreviewBlobUrl = null;
    }
    if (imgEl && svgMarkup) {
      _certPreviewBlobUrl = URL.createObjectURL(new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' }));
      imgEl.src = _certPreviewBlobUrl;
      imgEl.style.display = 'block';
      if (fbEl) fbEl.style.display = 'none';
    } else {
      if (imgEl) {
        imgEl.removeAttribute('src');
        imgEl.style.display = 'none';
      }
      if (fbEl) fbEl.style.display = 'block';
    }
  }

  function openCertificateModal(cert, svgMarkup) {
    state.activeCert = cert;
    const modal = $('sa-cert-modal');
    if (!modal || !cert) return;
    const isRevoked = cert.status === 'revoked';
    if ($('sa-cert-recipient')) $('sa-cert-recipient').textContent = cert.recipientName || 'Recipient';
    if ($('sa-cert-org')) $('sa-cert-org').textContent = cert.collegeOrg || 'InteractUp Community';
    if ($('sa-cert-event')) $('sa-cert-event').textContent = cert.eventName || 'Streak Arena';
    if ($('sa-cert-position')) $('sa-cert-position').textContent = cert.position || 'Winner';
    if ($('sa-cert-date')) $('sa-cert-date').textContent = formatShortDate(cert.achievedDate || cert.issuedAt);
    if ($('sa-cert-verif-id')) $('sa-cert-verif-id').textContent = cert.verificationId || cert.certId || '—';

    const statusBadge = $('sa-cert-status-badge');
    if (statusBadge) {
      statusBadge.className = 'sa-status-badge sa-status-' + (isRevoked ? 'revoked' : 'active');
      statusBadge.textContent = isRevoked ? ('REVOKED' + (cert.revokeReason ? ': ' + cert.revokeReason : '')) : 'VERIFIED ACTIVE';
    }

    setCertPreviewSvg(svgMarkup || '');
    modal.classList.add('is-open');

    // Fetch exact server-generated SVG so View, Download & Print are 100% identical
    if (!svgMarkup && cert.certId) {
      apiGet('/api/arena-certificates?certId=' + encodeURIComponent(cert.certId) + '&download=1', true)
        .then(data => {
          if (data && data.svgMarkup && state.activeCert && state.activeCert.certId === cert.certId) {
            setCertPreviewSvg(data.svgMarkup);
          }
        })
        .catch(() => {});
    }
  }

  async function handleDownloadCertificate(certId) {
    const localCert = (state.portal && Array.isArray(state.portal.certificates))
      ? state.portal.certificates.find(c => c.certId === certId)
      : state.activeCert;
    try {
      const data = await apiGet('/api/arena-certificates?certId=' + encodeURIComponent(certId) + '&download=1', true);
      const svgText = data && (data.svgMarkup || data.svg);
      if (svgText) {
        const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = data.filename || ((data.certificate && data.certificate.verificationId ? data.certificate.verificationId : certId) + '.svg');
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        return;
      }
      if (data && data.certificate) openCertificateModal(data.certificate);
    } catch (err) {
      if (localCert) openCertificateModal(localCert);
      else alert(err.message || 'Could not download certificate.');
    }
  }

  function buildShareUrl(paramName, paramValue) {
    try {
      const u = new URL(window.location.href);
      u.pathname = '/streak';
      u.search = '';
      u.searchParams.set(paramName, String(paramValue || ''));
      return u.toString();
    } catch (_) {
      return window.location.origin + '/streak?' + encodeURIComponent(paramName) + '=' + encodeURIComponent(String(paramValue || ''));
    }
  }

  async function copyShareUrl(url, statusEl) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      if (statusEl) {
        statusEl.textContent = 'Copied link!';
        setTimeout(() => { if (statusEl.textContent === 'Copied link!') statusEl.textContent = ''; }, 2400);
      }
    } catch (_) {
      if (statusEl) statusEl.textContent = url;
    }
  }

  function renderCertVerificationResult(outEl, cert, includeProfileBtn) {
    const isRevoked = cert.status === 'revoked';
    const verifyUrl = buildShareUrl('verify', cert.verificationId);
    // Match strictly by UNIQUE verificationId (never by recipient name to avoid duplicate-name collisions)
    const exactCert = (state.publicCertificates || []).find(
      c => c && String(c.verificationId || '').toUpperCase() === String(cert.verificationId || '').toUpperCase()
    );
    const matchedPlayer = exactCert && exactCert.recipientUid
      ? (state.playersByUid[exactCert.recipientUid] || state.leaderboard.find(p => p.uid === exactCert.recipientUid) || state.directory.find(p => p.uid === exactCert.recipientUid))
      : null;
    outEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:5px;">
        <strong class="sa-tabular">${escapeHtml(cert.verificationId)}</strong>
        <span class="sa-status-badge sa-status-${isRevoked ? 'revoked' : 'active'}">${isRevoked ? 'REVOKED' : 'VERIFIED ACTIVE'}</span>
      </div>
      <div><strong>${escapeHtml(cert.recipientName)}</strong> · ${escapeHtml(cert.collegeOrg || 'InteractUp')}</div>
      <div>${escapeHtml(cert.eventName)} — ${escapeHtml(cert.position)} (${escapeHtml(cert.category || 'Streak Arena')} · ${escapeHtml(formatShortDate(cert.achievedDate || cert.issuedAt))})</div>
      ${isRevoked && cert.revokeReason ? `<div style="color:#9f1239;font-weight:700;margin-top:4px;">Reason: ${escapeHtml(cert.revokeReason)}</div>` : ''}
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px;">
        <button type="button" class="sa-btn sa-btn-sm sa-copy-verify-url" data-copy-url="${escapeHtml(verifyUrl)}">Copy Verify Link</button>
        ${includeProfileBtn && matchedPlayer ? `<button type="button" class="sa-btn sa-btn-primary sa-btn-sm sa-open-profile-btn" data-profile-uid="${escapeHtml(matchedPlayer.uid)}">View Verified Profile</button>` : ''}
        <span class="sa-copy-feedback" style="font-size:0.74rem;font-weight:700;color:var(--secondary);"></span>
      </div>
    `;
  }

  async function handleHrVerify(overrideQuery) {
    const input = $('sa-hr-verify-input');
    const out = $('sa-hr-verify-result');
    const clearBtn = $('sa-hr-verify-clear');
    if (!input || !out) return;
    const raw = (overrideQuery !== undefined ? String(overrideQuery) : input.value).trim();
    if (overrideQuery !== undefined) input.value = raw;
    if (clearBtn) clearBtn.style.display = raw ? 'inline-flex' : 'none';
    if (!raw) {
      out.className = 'sa-verify-result';
      out.innerHTML = '';
      return;
    }

    out.className = 'sa-verify-result is-visible';
    const isCertId = /^[A-Z0-9][A-Z0-9._-]{5,63}$/i.test(raw);
    if (!isCertId) {
      out.innerHTML = `<span style="color:#9f1239;font-weight:700;">Please enter a valid Certificate ID (e.g. <code>IU-CERT-2026-0001</code>).</span>`;
      return;
    }

    out.textContent = 'Verifying credential…';
    try {
      const json = await apiGet('/api/arena-public?verify=' + encodeURIComponent(raw.toUpperCase()), false);
      const c = json && json.certificate;
      if (!c) throw new Error('Certificate not found.');
      renderCertVerificationResult(out, c, true);
    } catch (err) {
      out.innerHTML = `<span style="color:#9f1239;font-weight:700;">${escapeHtml(err.message || 'Certificate could not be verified.')}</span>`;
    }
  }

  function openPublicProfileModal(uid) {
    const modal = $('sa-public-profile-modal');
    const body = $('sa-pp-body');
    const nameEl = $('sa-pp-name');
    const copyStatus = $('sa-pp-copy-status');
    const liLink = $('sa-pp-linkedin');
    const chBtn = $('sa-pp-challenge');
    if (!modal || !body || !uid) return;

    const p = state.playersByUid[uid]
      || state.leaderboard.find(r => r.uid === uid)
      || state.directory.find(r => r.uid === uid);
    if (!p) return;

    state.activePublicProfileUid = uid;
    if (copyStatus) copyStatus.textContent = '';
    if (nameEl) nameEl.textContent = p.name || 'InteractUp Player';

    const rankTxt = p.officialRank ? ('Rank #' + p.officialRank) : 'Unranked (Directory)';
    const myUid = state.portal && state.portal.player ? state.portal.player.uid : null;
    const linkedin = safeHttpsUrl(p.linkedinUrl || '');
    if (liLink) {
      liLink.style.display = linkedin ? 'inline-flex' : 'none';
      if (linkedin) liLink.href = linkedin;
    }
    if (chBtn) {
      chBtn.style.display = (myUid && myUid === uid) ? 'none' : 'inline-flex';
      chBtn.dataset.uid = uid;
    }

    const activeCerts = (state.publicCertificates || []).filter(c => c.recipientUid === uid && c.status === 'active');
    const ownedBlocks = (state.blocks || []).filter(b => (b.ownerUid || b.ownerId) === uid).sort((a, b) => a.seq - b.seq);

    // Permanent Central Events Won (from completed events, augmented by blocks originally minted by this player)
    const wonEventsMap = new Map();
    for (const ev of (state.upcomingEvents || [])) {
      if (ev && ev.winnerUid === uid) {
        wonEventsMap.set(ev.eventId || ev.title, {
          eventId: ev.eventId || null,
          title: ev.title,
          category: ev.category || 'Central Event',
          format: ev.format || 'Open',
          eventDate: ev.eventDate || '',
          mintedBlockId: ev.mintedBlockId || null
        });
      }
    }
    for (const b of (state.blocks || [])) {
      if (b && b.mintedByUid === uid) {
        const k = b.eventId || b.eventName;
        if (!wonEventsMap.has(k)) {
          wonEventsMap.set(k, {
            eventId: b.eventId || null,
            title: b.eventName || 'Central Event',
            category: 'Central Event',
            format: 'Official Event',
            eventDate: b.mintedAt || '',
            mintedBlockId: b.blockId || b.id
          });
        }
      }
    }
    const wonEvents = Array.from(wonEventsMap.values());

    const eventsHtml = wonEvents.length
      ? wonEvents.map(ev => {
          const matchedCert = activeCerts.find(c => (ev.eventId && c.eventId === ev.eventId) || c.eventName === ev.title);
          const mintedBlock = ev.mintedBlockId
            ? state.blocks.find(b => (b.blockId || b.id) === ev.mintedBlockId)
            : null;
          const stillHeld = mintedBlock && (mintedBlock.ownerUid || mintedBlock.ownerId) === uid;
          const blockNote = ev.mintedBlockId
            ? `<span class="sa-status-badge ${stillHeld ? 'sa-status-active' : 'sa-status-completed'}">${escapeHtml(ev.mintedBlockId)} · ${stillHeld ? 'Currently Held' : 'Later Transferred'}</span>`
            : '';
          return `
            <div class="sa-pp-item">
              <div style="min-width:0;flex:1;">
                <strong>${escapeHtml(ev.title)}</strong>
                <div class="sa-board-note">${escapeHtml(ev.category)} · ${escapeHtml(ev.format)} · ${escapeHtml(formatShortDate(ev.eventDate))}</div>
                ${matchedCert ? `<div style="font-size:0.75rem;color:var(--primary);font-weight:700;margin-top:3px;">Cert ID: <span class="sa-tabular">${escapeHtml(matchedCert.verificationId)}</span> · ${escapeHtml(matchedCert.position)}</div>` : ''}
              </div>
              <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px;">
                ${blockNote}
                ${matchedCert ? `<button type="button" class="sa-btn sa-btn-sm sa-pp-verify-cert" data-verify-id="${escapeHtml(matchedCert.verificationId)}">Verify Cert</button>` : ''}
              </div>
            </div>
          `;
        }).join('')
      : '<div class="sa-board-note">No Central Event victories recorded yet.</div>';

    const certsHtml = activeCerts.length
      ? activeCerts.map(c => `
          <div class="sa-pp-item">
            <div style="min-width:0;flex:1;">
              <strong>${escapeHtml(c.eventName)}</strong>
              <div class="sa-board-note">${escapeHtml(c.position)} · ${escapeHtml(formatShortDate(c.achievedDate || c.issuedAt))}</div>
              <div style="font-size:0.75rem;color:var(--secondary);font-weight:700;margin-top:2px;" class="sa-tabular">${escapeHtml(c.verificationId)}</div>
            </div>
            <button type="button" class="sa-btn sa-btn-sm sa-pp-verify-cert" data-verify-id="${escapeHtml(c.verificationId)}">Verify</button>
          </div>
        `).join('')
      : '<div class="sa-board-note">No active public certificates listed yet.</div>';

    const blocksHtml = ownedBlocks.length
      ? ownedBlocks.map(b => `<button type="button" class="sa-btn sa-btn-sm sa-pp-focus-block" data-block-seq="${Number(b.seq)}">${escapeHtml(b.blockId || b.id)}</button>`).join('')
      : '<span class="sa-board-note">0 blocks currently held (all Central Event wins above remain permanent).</span>';

    body.innerHTML = `
      <div class="sa-pp-identity">
        <img class="sa-pp-avatar" src="${escapeHtml(safeImgSrc(p.avatarUrl))}" alt="${escapeHtml(p.name || 'Player')}">
        <div style="min-width:0;">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="sa-rank-badge sa-tabular">${escapeHtml(rankTxt)}</span>
            <span class="sa-status-badge sa-status-active">Verified Player</span>
          </div>
          <div style="font-size:0.86rem;font-weight:700;color:var(--text-secondary);margin-top:4px;">${escapeHtml(p.collegeOrg || 'InteractUp')}</div>
          ${p.bio ? `<p style="margin:4px 0 0;font-size:0.82rem;color:var(--text-muted);line-height:1.4;">${escapeHtml(p.bio)}</p>` : ''}
        </div>
      </div>

      <div class="sa-pp-stats">
        <div class="sa-pp-stat"><strong class="sa-tabular">${Number(p.centralEventsWon || wonEvents.length || 0)}</strong><span>Central Events</span></div>
        <div class="sa-pp-stat"><strong class="sa-tabular">${Number(p.blocksOwned || ownedBlocks.length || 0)}</strong><span>Blocks Held</span></div>
        <div class="sa-pp-stat"><strong class="sa-tabular">${Number(p.uniqueOpponentsDefeated || 0)}</strong><span>Opponents Defeated</span></div>
        <div class="sa-pp-stat"><strong class="sa-tabular">${Number(p.challengeVictories || 0)}</strong><span>Challenge Wins</span></div>
      </div>

      <div>
        <h4 class="sa-pp-section-title">Permanent Record — Central Events Won</h4>
        <div style="display:flex;flex-direction:column;gap:8px;">${eventsHtml}</div>
      </div>

      <div>
        <h4 class="sa-pp-section-title">Verified Certificates (${activeCerts.length})</h4>
        <div style="display:flex;flex-direction:column;gap:8px;">${certsHtml}</div>
      </div>

      <div>
        <h4 class="sa-pp-section-title">Currently Held Map Blocks (${ownedBlocks.length})</h4>
        <div class="sa-pp-chips">${blocksHtml}</div>
      </div>
    `;

    modal.classList.add('is-open');
  }

  async function handleVerifyCertificate() {
    const input = $('sa-cert-verify-input');
    const out = $('sa-cert-verify-result');
    if (!input || !out) return;
    const code = input.value.trim();
    if (!code) {
      out.className = 'sa-verify-result is-visible';
      out.textContent = 'Enter a Certificate Verification ID (e.g. IU-CERT-2026-0001).';
      return;
    }
    out.className = 'sa-verify-result is-visible';
    out.textContent = 'Verifying credential…';
    try {
      const json = await apiGet('/api/arena-public?verify=' + encodeURIComponent(code), false);
      const c = json && json.certificate;
      if (!c) throw new Error('Certificate not found.');
      renderCertVerificationResult(out, c, true);
    } catch (err) {
      out.innerHTML = `<span style="color:#9f1239;font-weight:700;">${escapeHtml(err.message || 'Certificate could not be verified.')}</span>`;
    }
  }

  function openChallengeModal(preselectedOpponentUid, preselectedBlockSeq) {
    if (!state.portal || !state.portal.player) {
      openAuthModal('login');
      return;
    }
    const modal = $('sa-challenge-modal');
    const oppSel = $('sa-ch-opponent');
    const blkSel = $('sa-ch-target-block');
    const msgEl = $('sa-ch-message');
    const fb = $('sa-ch-feedback');
    if (!modal || !oppSel || !blkSel) return;

    setFeedback(fb, '');
    const myUid = state.portal.player.uid;
    const candidates = state.directory.filter(p => p.uid !== myUid);

    if (!candidates.length) {
      oppSel.innerHTML = '<option value="">No active opponents available</option>';
    } else {
      oppSel.innerHTML = candidates.map(p =>
        `<option value="${escapeHtml(p.uid)}">${escapeHtml(p.name)} (${Number(p.blocksOwned || 0)} blocks · ${escapeHtml(p.collegeOrg || 'InteractUp')})</option>`
      ).join('');
      if (preselectedOpponentUid && candidates.some(c => c.uid === preselectedOpponentUid)) {
        oppSel.value = preselectedOpponentUid;
      }
    }

    const syncBlockDropdown = () => {
      const targetUid = oppSel.value;
      const oppBlocks = state.blocks.filter(b => b.ownerUid === targetUid);
      blkSel.innerHTML = '<option value="">Auto-select / 0-Block Duel</option>' +
        oppBlocks.map(b => `<option value="${Number(b.seq)}">${escapeHtml(b.blockId)} — ${escapeHtml(b.eventName || 'Central Event')}</option>`).join('');
      if (preselectedBlockSeq && oppBlocks.some(b => Number(b.seq) === Number(preselectedBlockSeq))) {
        blkSel.value = String(preselectedBlockSeq);
      }
    };
    oppSel.onchange = syncBlockDropdown;
    syncBlockDropdown();

    if (msgEl) msgEl.value = '';
    modal.classList.add('is-open');
  }

  function openAuthModal(tabName) {
    const modal = $('sa-auth-modal');
    if (!modal) return;
    switchAuthTab(tabName || 'login');
    modal.classList.add('is-open');
  }

  function switchAuthTab(tabName) {
    document.querySelectorAll('#sa-auth-modal .sa-auth-tab').forEach(b => {
      b.classList.toggle('is-active', b.getAttribute('data-auth-tab') === tabName);
    });
    ['login', 'activate', 'reset'].forEach(t => {
      const pane = $('sa-auth-pane-' + t);
      if (pane) pane.style.display = t === tabName ? 'flex' : 'none';
    });
    setFeedback($('sa-auth-feedback'), '');
  }

  function openEditProfileModal() {
    const p = state.portal && state.portal.player;
    if (!p) { openAuthModal('login'); return; }
    state.pendingAvatarDataUrl = null;
    if ($('sa-ep-name')) $('sa-ep-name').value = p.name || '';
    if ($('sa-ep-org')) $('sa-ep-org').value = p.collegeOrg || '';
    if ($('sa-ep-bio')) $('sa-ep-bio').value = p.bio || '';
    if ($('sa-ep-linkedin')) $('sa-ep-linkedin').value = p.linkedinUrl || '';
    if ($('sa-ep-avatar-preview')) $('sa-ep-avatar-preview').src = safeImgSrc(p.avatarUrl);
    if ($('sa-ep-avatar-file')) $('sa-ep-avatar-file').value = '';
    setFeedback($('sa-ep-feedback'), '');
    if ($('sa-edit-profile-modal')) $('sa-edit-profile-modal').classList.add('is-open');
  }

  async function refreshPublicState() {
    try {
      const json = await apiGet('/api/arena-public?view=state', false);
      if (!json || !json.ok) return;
      state.publicLoaded = true;
      state.meta = json.meta || state.meta;
      state.blocks = Array.isArray(json.blocks) ? json.blocks : [];
      state.leaderboard = Array.isArray(json.leaderboard) ? json.leaderboard : [];
      state.directory = Array.isArray(json.directory) ? json.directory : [];
      state.recentCaptures = Array.isArray(json.recentCaptures) ? json.recentCaptures : [];
      state.upcomingEvents = Array.isArray(json.upcomingEvents) ? json.upcomingEvents : [];
      state.publicCertificates = Array.isArray(json.publicCertificates) ? json.publicCertificates : [];

      buildPlayersLookup();
      renderHeaderAndCapacity();
      renderLeaderboard();
      renderCapturesAndEvents();
      if (window.StreakArenaMap) {
        window.StreakArenaMap.syncData(state.blocks, state.playersByUid);
      }
      renderTerritoryBar(state.selectedBlock);
      renderSelectedBlockHistory();
      if (state.pendingDeepLinkPlayer) {
        const targetUid = state.pendingDeepLinkPlayer;
        state.pendingDeepLinkPlayer = null;
        openPublicProfileModal(targetUid);
      }
    } catch (err) {
      console.warn('Streak Arena public feed unavailable:', err && err.message ? err.message : err);
    }
  }

  async function refreshPrivatePortal() {
    const tok = await getIdToken(false).catch(() => null);
    if (!tok) {
      state.portal = null;
      buildPlayersLookup();
      renderHeaderAndCapacity();
      renderLeaderboard();
      renderPlayerDashboard();
      return;
    }
    try {
      const json = await apiGet('/api/arena-auth', true);
      if (json && json.ok) {
        state.portal = json;
        buildPlayersLookup();
        renderHeaderAndCapacity();
        renderLeaderboard();
        renderPlayerDashboard();
      }
    } catch (err) {
      if (err && (err.code === 'player_not_registered' || err.status === 404)) {
        state.portal = null;
        renderHeaderAndCapacity();
        renderPlayerDashboard();
      } else {
        console.warn('Arena player portal fetch:', err && err.message ? err.message : err);
      }
    }
  }

  async function refreshAll() {
    await refreshPublicState();
    await refreshPrivatePortal();
  }

  function bindEvents() {
    const btnRefresh = $('sa-refresh-btn');
    if (btnRefresh) {
      btnRefresh.addEventListener('click', () => refreshAll());
    }

    const btnSignIn = $('sa-btn-open-login');
    if (btnSignIn) btnSignIn.addEventListener('click', () => openAuthModal('login'));
    const btnActivate = $('sa-btn-open-activate');
    if (btnActivate) btnActivate.addEventListener('click', () => openAuthModal('activate'));

    const btnLoggedOutLogin = $('sa-btn-card-login');
    if (btnLoggedOutLogin) btnLoggedOutLogin.addEventListener('click', () => openAuthModal('login'));
    const btnLoggedOutActivate = $('sa-btn-card-activate');
    if (btnLoggedOutActivate) btnLoggedOutActivate.addEventListener('click', () => openAuthModal('activate'));

    const btnSignOut = $('sa-btn-signout');
    if (btnSignOut) {
      btnSignOut.addEventListener('click', async () => {
        const fa = getFirebaseAuth();
        if (fa) await fa.signOut().catch(() => {});
        state.authUser = null;
        state.portal = null;
        renderHeaderAndCapacity();
        renderLeaderboard();
        renderPlayerDashboard();
      });
    }

    const notifBtn = $('sa-notif-btn');
    const notifPop = $('sa-notif-popover');
    if (notifBtn && notifPop) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifPop.classList.toggle('is-open');
      });
      document.addEventListener('click', (e) => {
        if (notifPop.classList.contains('is-open') && !notifPop.contains(e.target) && !notifBtn.contains(e.target)) {
          notifPop.classList.remove('is-open');
        }
      });
    }

    const btnMarkRead = $('sa-notif-mark-read');
    if (btnMarkRead) {
      btnMarkRead.addEventListener('click', async () => {
        if (state.inFlight.has('mark_read')) return;
        state.inFlight.add('mark_read');
        btnMarkRead.disabled = true;
        try {
          await apiPost('/api/arena-auth', { action: 'mark_notifications_read' }, true);
          await refreshPrivatePortal();
        } catch (_) {} finally {
          btnMarkRead.disabled = false;
          state.inFlight.delete('mark_read');
        }
      });
    }

    // Leaderboard controls
    const modeComp = $('sa-lb-mode-comp');
    const modeDir = $('sa-lb-mode-dir');
    if (modeComp && modeDir) {
      modeComp.addEventListener('click', () => {
        state.lbMode = 'competitive';
        modeComp.classList.add('sa-btn-active');
        modeDir.classList.remove('sa-btn-active');
        renderLeaderboard();
      });
      modeDir.addEventListener('click', () => {
        state.lbMode = 'directory';
        modeDir.classList.add('sa-btn-active');
        modeComp.classList.remove('sa-btn-active');
        renderLeaderboard();
      });
    }

    const sortSel = $('sa-lb-sort');
    if (sortSel) {
      sortSel.addEventListener('change', () => {
        state.lbSort = sortSel.value;
        renderLeaderboard();
      });
    }

    const searchInput = $('sa-lb-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.lbSearch = searchInput.value;
        renderLeaderboard();
      });
    }

    const expandBtn = $('sa-btn-lb-expand');
    if (expandBtn) {
      expandBtn.addEventListener('click', () => {
        state.lbExpanded = !state.lbExpanded;
        expandBtn.textContent = state.lbExpanded ? 'Compact View' : 'Expand View';
        renderLeaderboard();
      });
    }

    const lbTbody = $('sa-lb-tbody');
    if (lbTbody) {
      lbTbody.addEventListener('click', (e) => {
        const chBtn = e.target.closest('.sa-lb-challenge-btn');
        if (chBtn) {
          e.stopPropagation();
          openChallengeModal(chBtn.dataset.uid, null);
          return;
        }
        const profBtn = e.target.closest('[data-profile-uid]');
        if (profBtn) {
          e.stopPropagation();
          openPublicProfileModal(profBtn.dataset.profileUid);
          return;
        }
        const tr = e.target.closest('tr[data-uid]');
        if (tr && window.StreakArenaMap) {
          window.StreakArenaMap.focusOwner(tr.dataset.uid);
        }
      });
    }

    // Map controls
    const locateSel = $('sa-map-locate');
    if (locateSel) {
      locateSel.addEventListener('change', () => {
        if (window.StreakArenaMap) window.StreakArenaMap.focusOwner(locateSel.value || null);
      });
    }
    const pinsBtn = $('sa-btn-pins');
    if (pinsBtn) {
      pinsBtn.addEventListener('click', () => {
        if (!window.StreakArenaMap) return;
        const on = window.StreakArenaMap.togglePins();
        pinsBtn.textContent = 'Labels: ' + (on ? 'On' : 'Off');
        pinsBtn.classList.toggle('sa-btn-active', on);
      });
    }
    const resetCamBtn = $('sa-btn-reset-cam');
    if (resetCamBtn) {
      resetCamBtn.addEventListener('click', () => {
        if (locateSel) locateSel.value = '';
        state.selectedBlock = null;
        if (window.StreakArenaMap) window.StreakArenaMap.resetCamera();
        renderTerritoryBar(null);
        renderSelectedBlockHistory();
      });
    }

    const tbChBtn = $('sa-tb-challenge-btn');
    if (tbChBtn) {
      tbChBtn.addEventListener('click', () => {
        openChallengeModal(tbChBtn.dataset.uid || null, tbChBtn.dataset.seq || null);
      });
    }
    const tbClearBtn = $('sa-tb-clear-btn');
    if (tbClearBtn) {
      tbClearBtn.addEventListener('click', () => {
        state.selectedBlock = null;
        if (window.StreakArenaMap) window.StreakArenaMap.clearSelection();
        renderTerritoryBar(null);
        renderSelectedBlockHistory();
      });
    }
    const sbClearBtn = $('sa-btn-sb-clear');
    if (sbClearBtn) {
      sbClearBtn.addEventListener('click', () => {
        state.selectedBlock = null;
        if (window.StreakArenaMap) window.StreakArenaMap.clearSelection();
        renderTerritoryBar(null);
        renderSelectedBlockHistory();
      });
    }

    // Profile & Challenge Hub buttons
    const editProfBtn = $('sa-btn-edit-profile');
    if (editProfBtn) editProfBtn.addEventListener('click', openEditProfileModal);

    const newChBtn = $('sa-btn-new-challenge');
    if (newChBtn) newChBtn.addEventListener('click', () => openChallengeModal(null, null));

    const chList = $('sa-ch-list');
    if (chList) {
      chList.addEventListener('click', async (e) => {
        const btn = e.target.closest('.sa-ch-resp-btn');
        if (!btn) return;
        const challengeId = btn.dataset.id;
        const decision = btn.dataset.decision;
        const lockKey = 'resp_' + challengeId;
        if (state.inFlight.has(lockKey)) return;
        state.inFlight.add(lockKey);
        btn.disabled = true;
        try {
          await apiPost('/api/arena-challenges', { action: 'respond_challenge', challengeId, decision }, true);
          await refreshAll();
        } catch (err) {
          alert(err.message || 'Could not update challenge.');
        } finally {
          btn.disabled = false;
          state.inFlight.delete(lockKey);
        }
      });
    }

    // Certificates & Verifier
    const certList = $('sa-cert-list');
    if (certList) {
      certList.addEventListener('click', (e) => {
        const vBtn = e.target.closest('.sa-cert-view-btn');
        if (vBtn) {
          const c = (state.portal && state.portal.certificates || []).find(x => x.certId === vBtn.dataset.certId);
          if (c) openCertificateModal(c);
          return;
        }
        const dBtn = e.target.closest('.sa-cert-dl-btn');
        if (dBtn) {
          handleDownloadCertificate(dBtn.dataset.certId);
        }
      });
    }

    const verifyBtn = $('sa-cert-verify-btn');
    if (verifyBtn) verifyBtn.addEventListener('click', handleVerifyCertificate);
    const verifyInput = $('sa-cert-verify-input');
    if (verifyInput) {
      verifyInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') { e.preventDefault(); handleVerifyCertificate(); }
      });
    }

    // Auth Modal tabs & forms
    document.querySelectorAll('#sa-auth-modal .sa-auth-tab').forEach(btn => {
      btn.addEventListener('click', () => switchAuthTab(btn.getAttribute('data-auth-tab')));
    });

    const authClose = $('sa-auth-close');
    if (authClose) authClose.addEventListener('click', () => $('sa-auth-modal').classList.remove('is-open'));

    const loginForm = $('sa-auth-pane-login');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (state.inFlight.has('auth_login')) return;
        const email = ($('sa-login-email').value || '').trim();
        const pass = $('sa-login-password').value || '';
        const fb = $('sa-auth-feedback');
        const fa = getFirebaseAuth();
        if (!fa) return setFeedback(fb, 'Authentication service is unavailable.');
        if (!email || !pass) return setFeedback(fb, 'Enter both email and password.');
        state.inFlight.add('auth_login');
        const btn = $('sa-btn-login-submit');
        if (btn) btn.disabled = true;
        setFeedback(fb, '');
        try {
          const cred = await fa.signInWithEmailAndPassword(email, pass);
          state.authUser = cred.user;
          $('sa-auth-modal').classList.remove('is-open');
          await refreshAll();
        } catch (err) {
          setFeedback(fb, err.message || 'Sign in failed.');
        } finally {
          if (btn) btn.disabled = false;
          state.inFlight.delete('auth_login');
        }
      });
    }

    const activateForm = $('sa-auth-pane-activate');
    if (activateForm) {
      activateForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (state.inFlight.has('auth_activate')) return;
        const fb = $('sa-auth-feedback');
        const activationCode = ($('sa-act-code').value || '').trim();
        const email = ($('sa-act-email').value || '').trim();
        const tempPassword = $('sa-act-temp-password') ? ($('sa-act-temp-password').value || '') : '';
        const password = $('sa-act-password').value || '';
        const name = ($('sa-act-name').value || '').trim();
        const collegeOrg = ($('sa-act-org').value || '').trim();
        const linkedinUrl = ($('sa-act-linkedin').value || '').trim();
        if (!activationCode || !email || !name) {
          return setFeedback(fb, 'Certificate / Activation Code, valid email, and full name are required.');
        }
        if (!tempPassword) {
          return setFeedback(fb, 'Enter the private Temporary Password issued by InteractUp Admin.');
        }
        if (password && password.length < 8) {
          return setFeedback(fb, 'New password must be at least 8 characters.');
        }
        state.inFlight.add('auth_activate');
        const btn = $('sa-btn-activate-submit');
        if (btn) btn.disabled = true;
        setFeedback(fb, '');
        try {
          const actRes = await apiPost('/api/arena-auth', {
            action: 'activate',
            activationCode,
            email,
            tempPassword: tempPassword || undefined,
            password: password || undefined,
            name,
            collegeOrg: collegeOrg || '',
            linkedinUrl
          }, false);
          const fa = getFirebaseAuth();
          if (fa) {
            const cred = await fa.signInWithEmailAndPassword(email, password || tempPassword);
            state.authUser = cred.user;
          }
          $('sa-auth-modal').classList.remove('is-open');
          await refreshAll();
          if (actRes && actRes.mustChangePassword && $('sa-force-pw-modal')) {
            $('sa-force-pw-modal').classList.add('is-open');
          }
        } catch (err) {
          setFeedback(fb, err.message || 'Account activation failed.');
        } finally {
          if (btn) btn.disabled = false;
          state.inFlight.delete('auth_activate');
        }
      });
    }

    const forcePwForm = $('sa-force-pw-form');
    if (forcePwForm) {
      forcePwForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (state.inFlight.has('force_pw')) return;
        const fb = $('sa-force-pw-feedback');
        const p1 = $('sa-new-pw').value || '';
        const p2 = $('sa-new-pw-confirm').value || '';
        if (p1.length < 8) return setFeedback(fb, 'Password must be at least 8 characters.');
        if (p1 !== p2) return setFeedback(fb, 'Passwords do not match.');
        state.inFlight.add('force_pw');
        const btn = $('sa-btn-force-pw-save');
        if (btn) btn.disabled = true;
        setFeedback(fb, '');
        try {
          await apiPost('/api/arena-auth', { action: 'complete_password_change', newPassword: p1 }, true);
          forcePwForm.reset();
          $('sa-force-pw-modal').classList.remove('is-open');
          await refreshAll();
        } catch (err) {
          setFeedback(fb, err.message || 'Could not update password.');
        } finally {
          if (btn) btn.disabled = false;
          state.inFlight.delete('force_pw');
        }
      });
    }

    const resetForm = $('sa-auth-pane-reset');
    if (resetForm) {
      resetForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fb = $('sa-auth-feedback');
        const fa = getFirebaseAuth();
        if (!fa) return setFeedback(fb, 'Authentication service is unavailable.');
        const email = ($('sa-reset-email').value || '').trim();
        if (!email) return setFeedback(fb, 'Enter your account email address.');
        try {
          await fa.sendPasswordResetEmail(email);
          setFeedback(fb, 'Password reset email sent. Check your inbox and spam folder.', 'ok');
        } catch (err) {
          setFeedback(fb, err.message || 'Could not send password reset email.');
        }
      });
    }

    // Challenge Modal submit
    const chClose = $('sa-ch-modal-close');
    const chCancel = $('sa-ch-cancel');
    if (chClose) chClose.addEventListener('click', () => $('sa-challenge-modal').classList.remove('is-open'));
    if (chCancel) chCancel.addEventListener('click', () => $('sa-challenge-modal').classList.remove('is-open'));

    const chSubmit = $('sa-ch-submit');
    if (chSubmit) {
      chSubmit.addEventListener('click', async () => {
        if (state.inFlight.has('create_challenge')) return;
        const fb = $('sa-ch-feedback');
        const opponentUid = $('sa-ch-opponent').value;
        const format = $('sa-ch-format').value;
        const targetRaw = $('sa-ch-target-block').value;
        const message = ($('sa-ch-message').value || '').trim();
        if (!opponentUid) return setFeedback(fb, 'Select an opponent.');
        state.inFlight.add('create_challenge');
        chSubmit.disabled = true;
        setFeedback(fb, '');
        try {
          await apiPost('/api/arena-challenges', {
            action: 'create_challenge',
            opponentUid,
            format,
            targetBlockSeq: targetRaw ? Number(targetRaw) : null,
            message
          }, true);
          $('sa-challenge-modal').classList.remove('is-open');
          await refreshAll();
        } catch (err) {
          setFeedback(fb, err.message || 'Could not send challenge.');
        } finally {
          chSubmit.disabled = false;
          state.inFlight.delete('create_challenge');
        }
      });
    }

    // Edit Profile Modal
    const epClose = $('sa-ep-close');
    const epCancel = $('sa-ep-cancel');
    if (epClose) epClose.addEventListener('click', () => $('sa-edit-profile-modal').classList.remove('is-open'));
    if (epCancel) epCancel.addEventListener('click', () => $('sa-edit-profile-modal').classList.remove('is-open'));

    const epFile = $('sa-ep-avatar-file');
    if (epFile) {
      epFile.addEventListener('change', async () => {
        const fb = $('sa-ep-feedback');
        setFeedback(fb, '');
        const file = epFile.files && epFile.files[0];
        if (!file) return;
        try {
          const dataUrl = await compressPlayerAvatarFile(file);
          state.pendingAvatarDataUrl = dataUrl;
          if ($('sa-ep-avatar-preview')) $('sa-ep-avatar-preview').src = dataUrl;
        } catch (err) {
          epFile.value = '';
          setFeedback(fb, err.message || 'Invalid image.');
        }
      });
    }

    const epSave = $('sa-ep-save');
    if (epSave) {
      epSave.addEventListener('click', async () => {
        if (state.inFlight.has('update_profile')) return;
        const fb = $('sa-ep-feedback');
        const name = ($('sa-ep-name').value || '').trim();
        const collegeOrg = ($('sa-ep-org').value || '').trim();
        const bio = ($('sa-ep-bio').value || '').trim();
        const linkedinUrl = ($('sa-ep-linkedin').value || '').trim();
        if (!name) return setFeedback(fb, 'Display name is required.');
        if (linkedinUrl && !safeHttpsUrl(linkedinUrl)) {
          return setFeedback(fb, 'LinkedIn URL must start with https:// or http://.');
        }
        state.inFlight.add('update_profile');
        epSave.disabled = true;
        setFeedback(fb, '');
        try {
          const payload = { action: 'update_profile', name, collegeOrg, bio, linkedinUrl };
          if (state.pendingAvatarDataUrl) payload.avatarUrl = state.pendingAvatarDataUrl;
          await apiPost('/api/arena-auth', payload, true);
          $('sa-edit-profile-modal').classList.remove('is-open');
          await refreshAll();
        } catch (err) {
          setFeedback(fb, err.message || 'Profile update failed.');
        } finally {
          epSave.disabled = false;
          state.inFlight.delete('update_profile');
        }
      });
    }

    // Certificate Modal controls
    const certClose = $('sa-cert-close');
    if (certClose) certClose.addEventListener('click', () => $('sa-cert-modal').classList.remove('is-open'));
    const certPrint = $('sa-cert-print');
    if (certPrint) certPrint.addEventListener('click', () => window.print());
    const certDl = $('sa-cert-download');
    if (certDl) {
      certDl.addEventListener('click', () => {
        if (state.activeCert && state.activeCert.certId) handleDownloadCertificate(state.activeCert.certId);
      });
    }

    // HR Quick Verify Bar & Public Player Profile Modal controls
    const hrForm = $('sa-hr-verify-form');
    if (hrForm) {
      hrForm.addEventListener('submit', (e) => {
        e.preventDefault();
        handleHrVerify();
      });
    }
    const hrClear = $('sa-hr-verify-clear');
    if (hrClear) {
      hrClear.addEventListener('click', () => handleHrVerify(''));
    }

    const ppClose = $('sa-pp-close');
    if (ppClose) ppClose.addEventListener('click', () => $('sa-public-profile-modal').classList.remove('is-open'));
    const ppCopy = $('sa-pp-copy-link');
    if (ppCopy) {
      ppCopy.addEventListener('click', () => {
        if (state.activePublicProfileUid) {
          copyShareUrl(buildShareUrl('player', state.activePublicProfileUid), $('sa-pp-copy-status'));
        }
      });
    }
    const ppChallenge = $('sa-pp-challenge');
    if (ppChallenge) {
      ppChallenge.addEventListener('click', () => {
        const uid = ppChallenge.dataset.uid;
        $('sa-public-profile-modal').classList.remove('is-open');
        openChallengeModal(uid, null);
      });
    }

    // Delegated clicks for player links, copy-verify buttons & modal actions
    document.addEventListener('click', (e) => {
      const copyBtn = e.target.closest('.sa-copy-verify-url');
      if (copyBtn) {
        const wrap = copyBtn.parentElement;
        const fbEl = wrap ? wrap.querySelector('.sa-copy-feedback') : null;
        copyShareUrl(copyBtn.dataset.copyUrl || '', fbEl);
        return;
      }
      const openProfBtn = e.target.closest('.sa-open-profile-btn');
      if (openProfBtn && openProfBtn.dataset.profileUid) {
        openPublicProfileModal(openProfBtn.dataset.profileUid);
        return;
      }
      const verifyCertBtn = e.target.closest('.sa-pp-verify-cert');
      if (verifyCertBtn && verifyCertBtn.dataset.verifyId) {
        $('sa-public-profile-modal').classList.remove('is-open');
        handleHrVerify(verifyCertBtn.dataset.verifyId);
        const bar = $('sa-hr-verify-bar');
        if (bar && bar.scrollIntoView) bar.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }
      const focusBlkBtn = e.target.closest('.sa-pp-focus-block');
      if (focusBlkBtn && focusBlkBtn.dataset.blockSeq) {
        $('sa-public-profile-modal').classList.remove('is-open');
        const seq = Number(focusBlkBtn.dataset.blockSeq);
        const blk = state.blocks.find(b => b.seq === seq);
        if (blk && window.StreakArenaMap) {
          state.selectedBlock = blk;
          window.StreakArenaMap.focusOwner(blk.ownerUid || blk.ownerId);
          renderTerritoryBar(blk);
          renderSelectedBlockHistory();
        }
        return;
      }
      const genericProfLink = e.target.closest('[data-profile-uid]');
      if (genericProfLink && !genericProfLink.closest('#sa-lb-tbody') && !genericProfLink.classList.contains('sa-lb-challenge-btn')) {
        openPublicProfileModal(genericProfLink.dataset.profileUid);
      }
    });

    document.querySelectorAll('.sa-modal-backdrop').forEach(bd => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd && bd.id !== 'sa-force-pw-modal') bd.classList.remove('is-open');
      });
    });
  }

  function onViewActivated() {
    state.isViewActive = true;
    if (!state.initialized) {
      state.initialized = true;
      bindEvents();
    }
    if (window.StreakArenaMap) {
      window.StreakArenaMap.init({
        onSelectBlock: (blk) => {
          state.selectedBlock = blk;
          renderTerritoryBar(blk);
          renderSelectedBlockHistory();
        },
        onHoverBlock: (blk) => {
          if (!state.selectedBlock) renderTerritoryBar(blk);
        }
      });
      window.StreakArenaMap.setPaused(false);
      window.StreakArenaMap.resize();
    }
    refreshAll();
  }

  function onViewDeactivated() {
    state.isViewActive = false;
    if (window.StreakArenaMap) {
      window.StreakArenaMap.setPaused(true);
    }
  }

  function onAuthChanged(user) {
    state.authUser = user || null;
    if (!user) {
      state.portal = null;
      buildPlayersLookup();
      renderHeaderAndCapacity();
      renderLeaderboard();
      renderPlayerDashboard();
      return;
    }
    if (state.isViewActive) {
      refreshPrivatePortal();
    }
  }

  function initOnLoad() {
    if (!state.initialized) {
      state.initialized = true;
      bindEvents();
    }
    const params = new URLSearchParams(window.location.search || '');
    const verifyParam = params.get('verify');
    if (verifyParam) {
      if ($('sa-hr-verify-input')) {
        handleHrVerify(verifyParam);
      } else if ($('sa-cert-verify-input')) {
        $('sa-cert-verify-input').value = verifyParam;
        handleVerifyCertificate();
      }
    }
    const playerParam = params.get('player');
    if (playerParam) {
      state.pendingDeepLinkPlayer = playerParam;
    }
    const streakPanel = $('view-streak');
    if (streakPanel && streakPanel.classList.contains('active')) {
      onViewActivated();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initOnLoad);
  } else {
    initOnLoad();
  }

  window.StreakPlayerPortal = {
    onViewActivated,
    onViewDeactivated,
    onAuthChanged,
    refreshAll,
    getState: () => state
  };
})();
