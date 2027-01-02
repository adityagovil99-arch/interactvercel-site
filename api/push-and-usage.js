const crypto = require('crypto');
const {
  verifyBearerToken,
  isAdminDecodedToken,
  readTeamDataDoc,
  resolveMemberByEmailAnyGroup,
  getIstDateString,
  belongsToMember,
  col
} = require('./_firebaseAdmin');

let _adminSdk = null;
function getLocalAdminSdk() {
  if (_adminSdk !== null) return _adminSdk;
  try { _adminSdk = require('firebase-admin'); } catch (_) { _adminSdk = false; }
  return _adminSdk;
}
function hasFirebaseApp() {
  const a = getLocalAdminSdk();
  return Boolean(a && a.apps && a.apps.length > 0);
}

let _webpush = null;
function getWebPush() {
  if (_webpush !== null) return _webpush;
  try {
    const wp = require('web-push');
    _webpush = wp;
  } catch (_) {
    _webpush = false;
  }
  return _webpush;
}

const SESSIONS_COL = 'interactup_app_sessions';
const TOKENS_COL = 'interactup_push_tokens';
const LOGS_COL = 'interactup_push_logs';
const SETTINGS_COL = 'interactup_config';
const SETTINGS_DOC = 'push_settings';

const DEFAULT_SETTINGS = {
  autoEnabled: true,
  reminderTimeIst: '21:00',
  reminderTitle: 'InteractUp — Daily 24h Update Reminder',
  reminderBody: 'Please submit your daily update before 12:00 AM IST to avoid -1 negative mark.'
};

function getVapidConfig() {
  const pub = String(process.env.VAPID_PUBLIC_KEY || '').trim();
  const priv = String(process.env.VAPID_PRIVATE_KEY || '').trim();
  const subject = String(process.env.VAPID_SUBJECT || 'mailto:team@interactup.in').trim();
  const configured = Boolean(pub && priv && getWebPush());
  return { pub, priv, subject, configured };
}

function getCronSecret() {
  return String(process.env.CRON_SECRET || '').trim();
}

function safeChannel(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (s === 'android_apk' || s === 'pwa_app' || s === 'web') return s;
  return 'web';
}

function safeId(raw, fallbackPrefix) {
  const cleaned = String(raw || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  if (cleaned && cleaned.length >= 6) return cleaned;
  return `${fallbackPrefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
}

function hashKey(str) {
  return crypto.createHash('sha256').update(String(str || '')).digest('hex').slice(0, 32);
}

function isValidPushEndpoint(endpoint) {
  try {
    const u = new URL(String(endpoint || ''));
    return u.protocol === 'https:';
  } catch (_) {
    return false;
  }
}

function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    try { return JSON.parse(req.body); } catch (_) { return {}; }
  }
  return {};
}

function getDb(docResult) {
  return docResult && docResult.db ? docResult.db : null;
}

function collectMissingTodayMembers(teamData, todayIst) {
  if (!teamData || typeof teamData !== 'object') return [];
  if (teamData.dailyCheckinGlobalPaused === true) return [];
  const core = Array.isArray(teamData.committeeMembers) ? teamData.committeeMembers.map(m => ({ ...m, _group: 'core' })) : [];
  const ext = Array.isArray(teamData.externalMembers) ? teamData.externalMembers.map(m => ({ ...m, _group: 'external' })) : [];
  const updates = Array.isArray(teamData.dailyUpdates) ? teamData.dailyUpdates : [];
  const leaves = Array.isArray(teamData.memberLeaves) ? teamData.memberLeaves : [];

  return core.concat(ext).filter(m => {
    if (!m || !m.id || m.portalLocked) return false;
    if (!m.dailyCheckinEnabled) return false;
    if (m.dailyCheckinPaused === true) return false;
    const since = String(m.dailyCheckinEnabledSince || '').slice(0, 10);
    // Respect activation grace day: don't nag on the day they were enabled
    if (since && since === todayIst) return false;
    const onLeave = leaves.some(l => l && String(l.date || '').slice(0, 10) === todayIst && belongsToMember(l, m));
    if (onLeave) return false;
    const submitted = updates.some(u => u && String(u.date || '').slice(0, 10) === todayIst && belongsToMember(u, m));
    return !submitted;
  });
}

async function loadSettings(db) {
  try {
    const snap = await db.collection(col(SETTINGS_COL)).doc(SETTINGS_DOC).get();
    const raw = snap && snap.exists ? (snap.data() || {}) : {};
    return {
      autoEnabled: raw.autoEnabled !== undefined ? Boolean(raw.autoEnabled) : DEFAULT_SETTINGS.autoEnabled,
      reminderTimeIst: String(raw.reminderTimeIst || DEFAULT_SETTINGS.reminderTimeIst).slice(0, 10),
      reminderTitle: String(raw.reminderTitle || DEFAULT_SETTINGS.reminderTitle).trim().slice(0, 100),
      reminderBody: String(raw.reminderBody || DEFAULT_SETTINGS.reminderBody).trim().slice(0, 260),
      appLatestVersion: Number.isFinite(Number(raw.appLatestVersion)) ? Math.max(0, Math.floor(Number(raw.appLatestVersion))) : 0,
      appLatestLabel: String(raw.appLatestLabel || '').trim().slice(0, 30),
      appDownloadUrl: isValidPushEndpoint(raw.appDownloadUrl) ? String(raw.appDownloadUrl).trim() : '',
      appUpdateNote: String(raw.appUpdateNote || '').trim().slice(0, 260),
      appUpdateRequired: Boolean(raw.appUpdateRequired)
    };
  } catch (_) {
    return { ...DEFAULT_SETTINGS };
  }
}

async function dispatchNotifications(db, { tokens, title, body, targetLabel, targetMemberIds, mode }) {
  const vapid = getVapidConfig();
  const webpush = getWebPush();
  const adminSdk = getLocalAdminSdk();
  const app = hasFirebaseApp() ? adminSdk.apps[0] : null;

  let sentCount = 0;
  let failedCount = 0;
  let skippedReason = '';

  const cleanTitle = String(title || '').trim().slice(0, 100);
  const pushTitle = cleanTitle || 'InteractUp Team Portal';
  const cleanBody = String(body || '').trim().slice(0, 260);
  const payload = JSON.stringify({
    title: pushTitle,
    body: cleanBody,
    url: '/committee?app=1',
    tag: `iu-reminder-${Date.now()}`
  });

  if (vapid.configured && webpush) {
    webpush.setVapidDetails(vapid.subject, vapid.pub, vapid.priv);
  }

  const tasks = [];
  for (const t of tokens) {
    if (!t) continue;
    if (t.type === 'webpush' && t.subscription && t.subscription.endpoint) {
      if (!vapid.configured || !webpush) {
        skippedReason = 'VAPID keys not configured yet';
        continue;
      }
      tasks.push(
        webpush.sendNotification(t.subscription, payload).then(() => {
          sentCount++;
        }).catch(async (err) => {
          failedCount++;
          const code = err && (err.statusCode || err.status);
          if (code === 404 || code === 410) {
            await db.collection(col(TOKENS_COL)).doc(t.id).delete().catch(() => {});
          }
        })
      );
    } else if (t.type === 'fcm' && t.fcmToken && app && adminSdk && typeof adminSdk.messaging === 'function') {
      tasks.push(
        adminSdk.messaging(app).send({
          token: t.fcmToken,
          notification: { title: pushTitle, body: cleanBody },
          android: {
            priority: 'high',
            notification: {
              channelId: 'interactup_reminders',
              sound: 'default',
              defaultVibrateTimings: true
            }
          },
          data: { url: '/committee?app=1' }
        }).then(() => {
          sentCount++;
        }).catch(async (err) => {
          failedCount++;
          const msg = String((err && err.code) || '');
          if (msg.includes('registration-token-not-registered') || msg.includes('invalid-argument')) {
            await db.collection(col(TOKENS_COL)).doc(t.id).delete().catch(() => {});
          }
        })
      );
    }
  }
  await Promise.all(tasks);

  if (tokens.length === 0 && !skippedReason) {
    skippedReason = '0 push devices registered yet (delivered to In-App Inbox)';
  }

  const uniqueRecipientIds = Array.from(new Set(
    (Array.isArray(targetMemberIds) ? targetMemberIds : [])
      .map(id => String(id || '').trim())
      .filter(Boolean)
  )).slice(0, 300);

  const logDoc = {
    id: `push-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    title: cleanTitle,
    body: cleanBody,
    target: String(targetLabel || 'all').slice(0, 120),
    targetMemberIds: uniqueRecipientIds,
    readByMemberIds: [],
    mode: mode === 'auto_daily' ? 'auto_daily' : 'manual',
    matchedDevices: tokens.length,
    sentCount,
    failedCount,
    skippedReason,
    sentAt: new Date().toISOString(),
    dateIst: getIstDateString()
  };

  try {
    await db.collection(col(LOGS_COL)).doc(logDoc.id).set(logDoc);
  } catch (_) {}

  return logDoc;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method === 'GET') {
    const action = String((req.query && req.query.action) || 'overview').trim();

    if (action === 'vapid_public_key') {
      const vapid = getVapidConfig();
      let appUpdate = null;
      try {
        const docRes = await readTeamDataDoc();
        const dbTmp = getDb(docRes);
        if (dbTmp) {
          const st = await loadSettings(dbTmp);
          if (st.appLatestVersion > 0 && st.appDownloadUrl) {
            appUpdate = {
              versionCode: st.appLatestVersion,
              versionLabel: st.appLatestLabel || `v${st.appLatestVersion}`,
              downloadUrl: st.appDownloadUrl,
              note: st.appUpdateNote || '',
              required: Boolean(st.appUpdateRequired)
            };
          }
        }
      } catch (_) {}
      return res.status(200).json({
        ok: true,
        configured: vapid.configured,
        publicKey: vapid.configured ? vapid.pub : '',
        appUpdate
      });
    }

    // Logged-in Member / Volunteer: fetch their own In-App Notification Inbox
    if (action === 'my_notifications') {
      const mAuth = await verifyBearerToken(req);
      if (mAuth.error) return res.status(mAuth.status).json({ error: mAuth.error });
      const mDoc = await readTeamDataDoc();
      if (mDoc.error) return res.status(mDoc.status).json({ error: mDoc.error });
      const mDb = getDb(mDoc);
      if (!mDb) return res.status(503).json({ error: 'firestore_unavailable' });
      const found = resolveMemberByEmailAnyGroup(mDoc.data || {}, mAuth.decoded.email);
      if (!found || !found.member || found.member.portalLocked) {
        return res.status(403).json({ error: 'no_committee_profile' });
      }
      const meId = found.member.id;
      const [snap, settings] = await Promise.all([
        mDb.collection(col(LOGS_COL)).orderBy('sentAt', 'desc').limit(40).get().catch(() => ({ docs: [] })),
        loadSettings(mDb)
      ]);
      const items = (snap.docs || [])
        .map(d => d.data())
        .filter(l => l && Array.isArray(l.targetMemberIds) && l.targetMemberIds.includes(meId))
        .map(l => ({
          id: l.id,
          title: l.title || '',
          body: l.body || '',
          sentAt: l.sentAt || '',
          mode: l.mode || 'manual',
          read: Array.isArray(l.readByMemberIds) && l.readByMemberIds.includes(meId)
        }));
      const appUpdate = (settings.appLatestVersion > 0 && settings.appDownloadUrl)
        ? {
            versionCode: settings.appLatestVersion,
            versionLabel: settings.appLatestLabel || `v${settings.appLatestVersion}`,
            downloadUrl: settings.appDownloadUrl,
            note: settings.appUpdateNote || '',
            required: Boolean(settings.appUpdateRequired)
          }
        : null;
      return res.status(200).json({ ok: true, notifications: items, appUpdate });
    }

    // Overview requires Master Admin auth
    const authResult = await verifyBearerToken(req);
    if (authResult.error) return res.status(authResult.status).json({ error: authResult.error });
    if (!isAdminDecodedToken(authResult.decoded)) {
      return res.status(403).json({ error: 'admin_only' });
    }

    const docResult = await readTeamDataDoc();
    if (docResult.error) return res.status(docResult.status).json({ error: docResult.error });
    const db = getDb(docResult);
    if (!db) return res.status(503).json({ error: 'firestore_unavailable' });

    const teamData = docResult.data || {};
    const todayIst = getIstDateString();
    const vapid = getVapidConfig();

    const [sessSnap, tokSnap, logSnap, settings] = await Promise.all([
      db.collection(col(SESSIONS_COL)).orderBy('lastSeenAt', 'desc').limit(200).get().catch(() => ({ docs: [] })),
      db.collection(col(TOKENS_COL)).limit(300).get().catch(() => ({ docs: [] })),
      db.collection(col(LOGS_COL)).orderBy('sentAt', 'desc').limit(50).get().catch(() => ({ docs: [] })),
      loadSettings(db)
    ]);

    const sessions = (sessSnap.docs || []).map(d => d.data()).filter(Boolean);
    const subscribers = (tokSnap.docs || []).map(d => {
      const x = d.data() || {};
      return {
        id: d.id,
        memberId: x.memberId || '',
        memberName: x.memberName || '',
        memberGroup: x.memberGroup || 'core',
        email: x.email || '',
        type: x.type || 'webpush',
        channel: x.channel || 'web',
        updatedAt: x.updatedAt || ''
      };
    });
    const logs = (logSnap.docs || []).map(d => d.data()).filter(Boolean);
    const missingToday = collectMissingTodayMembers(teamData, todayIst).map(m => ({
      id: m.id,
      name: m.name,
      group: m._group
    }));

    return res.status(200).json({
      ok: true,
      todayIst,
      sessions,
      subscribers,
      logs,
      settings,
      missingToday,
      status: {
        webPushConfigured: vapid.configured,
        cronSecretConfigured: Boolean(getCronSecret()),
        fcmReady: hasFirebaseApp()
      }
    });
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = readJsonBody(req);
  const action = String(body.action || '').trim();

  // Automated daily cron trigger (CRON_SECRET Bearer OR Master Admin token)
  if (action === 'run_daily_reminders') {
    const authHdr = String(req.headers.authorization || '');
    const secret = getCronSecret();
    let authorized = false;

    if (secret && authHdr === `Bearer ${secret}`) {
      authorized = true;
    } else {
      const authResult = await verifyBearerToken(req);
      if (!authResult.error && isAdminDecodedToken(authResult.decoded)) {
        authorized = true;
      }
    }
    if (!authorized) {
      return res.status(401).json({ error: 'unauthorized' });
    }

    const docResult = await readTeamDataDoc();
    if (docResult.error) return res.status(docResult.status).json({ error: docResult.error });
    const db = getDb(docResult);
    if (!db) return res.status(503).json({ error: 'firestore_unavailable' });

    const teamData = docResult.data || {};
    const settings = await loadSettings(db);
    if (!settings.autoEnabled && !body.force) {
      return res.status(200).json({ ok: true, skipped: true, reason: 'auto_disabled' });
    }

    const todayIst = getIstDateString();
    const missing = collectMissingTodayMembers(teamData, todayIst);
    if (missing.length === 0) {
      return res.status(200).json({ ok: true, skipped: true, reason: 'no_missing_members' });
    }
    const missingIds = new Set(missing.map(m => m.id));
    const tokSnap = await db.collection(col(TOKENS_COL)).limit(300).get().catch(() => ({ docs: [] }));
    const targetTokens = (tokSnap.docs || [])
      .map(d => ({ id: d.id, ...(d.data() || {}) }))
      .filter(t => missingIds.has(t.memberId));

    const result = await dispatchNotifications(db, {
      tokens: targetTokens,
      title: settings.reminderTitle,
      body: settings.reminderBody,
      targetLabel: `Missing Today (${missing.length} people)`,
      targetMemberIds: missing.map(m => m.id),
      mode: 'auto_daily'
    });
    return res.status(200).json({ ok: true, result, missingCount: missing.length });
  }

  // All remaining POST actions require Firebase Auth
  const authResult = await verifyBearerToken(req);
  if (authResult.error) return res.status(authResult.status).json({ error: authResult.error });
  const decoded = authResult.decoded;
  const isAdmin = isAdminDecodedToken(decoded);

  const docResult = await readTeamDataDoc();
  if (docResult.error) return res.status(docResult.status).json({ error: docResult.error });
  const db = getDb(docResult);
  if (!db) return res.status(503).json({ error: 'firestore_unavailable' });
  const teamData = docResult.data || {};

  // Member/Volunteer heartbeat for App Login & Time Spent Tracker
  if (action === 'usage_ping') {
    const found = resolveMemberByEmailAnyGroup(teamData, decoded.email);
    if (!found || !found.member || found.member.portalLocked) {
      return res.status(403).json({ error: 'no_committee_profile' });
    }
    const m = found.member;
    const sessionId = safeId(body.sessionId, 'sess');
    const channel = safeChannel(body.channel);
    const nowIso = new Date().toISOString();
    const todayIst = getIstDateString();
    const ref = db.collection(col(SESSIONS_COL)).doc(sessionId);

    const existingSnap = await ref.get().catch(() => null);
    const existing = existingSnap && existingSnap.exists ? (existingSnap.data() || {}) : null;

    if (existing && existing.memberId && existing.memberId !== m.id) {
      return res.status(403).json({ error: 'session_mismatch' });
    }

    const loginAt = (existing && existing.loginAt) ? existing.loginAt : nowIso;
    const elapsedSec = Math.max(0, Math.min(43200, Math.round((Date.now() - Date.parse(loginAt)) / 1000)));
    const prevDur = existing && Number.isFinite(Number(existing.durationSec)) ? Number(existing.durationSec) : 0;
    const durationSec = Math.max(prevDur, elapsedSec);

    await ref.set({
      sessionId,
      memberId: m.id,
      memberName: String(m.name || '').slice(0, 80),
      memberGroup: found.group,
      email: String(decoded.email || '').toLowerCase(),
      channel,
      dateIst: (existing && existing.dateIst) ? existing.dateIst : todayIst,
      loginAt,
      lastSeenAt: nowIso,
      durationSec
    }, { merge: true });

    return res.status(200).json({ ok: true, sessionId, durationSec });
  }

  // Member/Volunteer Push Subscription registration
  if (action === 'push_subscribe') {
    const found = resolveMemberByEmailAnyGroup(teamData, decoded.email);
    if (!found || !found.member || found.member.portalLocked) {
      return res.status(403).json({ error: 'no_committee_profile' });
    }
    const m = found.member;
    const channel = safeChannel(body.channel);
    const nowIso = new Date().toISOString();

    if (body.subscription && typeof body.subscription === 'object' && body.subscription.endpoint) {
      const sub = body.subscription;
      if (!isValidPushEndpoint(sub.endpoint) || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) {
        return res.status(400).json({ error: 'invalid_subscription' });
      }
      const docId = `wp-${hashKey(sub.endpoint)}`;
      await db.collection(col(TOKENS_COL)).doc(docId).set({
        memberId: m.id,
        memberName: String(m.name || '').slice(0, 80),
        memberGroup: found.group,
        email: String(decoded.email || '').toLowerCase(),
        type: 'webpush',
        channel,
        subscription: {
          endpoint: String(sub.endpoint),
          keys: {
            p256dh: String(sub.keys.p256dh),
            auth: String(sub.keys.auth)
          }
        },
        updatedAt: nowIso
      });
      return res.status(200).json({ ok: true, id: docId });
    }

    if (body.fcmToken && typeof body.fcmToken === 'string' && body.fcmToken.trim().length > 20) {
      const tok = body.fcmToken.trim();
      const docId = `fcm-${hashKey(tok)}`;
      await db.collection(col(TOKENS_COL)).doc(docId).set({
        memberId: m.id,
        memberName: String(m.name || '').slice(0, 80),
        memberGroup: found.group,
        email: String(decoded.email || '').toLowerCase(),
        type: 'fcm',
        channel,
        fcmToken: tok,
        updatedAt: nowIso
      });
      return res.status(200).json({ ok: true, id: docId });
    }

    return res.status(400).json({ error: 'missing_subscription' });
  }

  // Member/Volunteer marks In-App notification(s) as read (live read receipts for Admin!)
  if (action === 'mark_notif_read') {
    const found = resolveMemberByEmailAnyGroup(teamData, decoded.email);
    if (!found || !found.member || found.member.portalLocked) {
      return res.status(403).json({ error: 'no_committee_profile' });
    }
    const meId = found.member.id;
    const ids = Array.isArray(body.notificationIds)
      ? body.notificationIds.map(x => safeId(x, 'push')).slice(0, 40)
      : (body.notificationId ? [safeId(body.notificationId, 'push')] : []);
    if (!ids.length) return res.status(400).json({ error: 'missing_notification_id' });

    await Promise.all(ids.map(async (id) => {
      try {
        const ref = db.collection(col(LOGS_COL)).doc(id);
        const snap = await ref.get();
        if (!snap || !snap.exists) return;
        const d = snap.data() || {};
        if (!Array.isArray(d.targetMemberIds) || !d.targetMemberIds.includes(meId)) return;
        const reads = Array.isArray(d.readByMemberIds) ? [...d.readByMemberIds] : [];
        if (!reads.includes(meId)) {
          reads.push(meId);
          await ref.set({ readByMemberIds: reads }, { merge: true });
        }
      } catch (_) {}
    }));
    return res.status(200).json({ ok: true, marked: ids.length });
  }

  // Admin-only actions below
  if (!isAdmin) {
    return res.status(403).json({ error: 'admin_only' });
  }

  if (action === 'save_settings') {
    const existing = await loadSettings(db);
    const rawDl = body.appDownloadUrl !== undefined ? String(body.appDownloadUrl || '').trim() : existing.appDownloadUrl;
    if (rawDl && !isValidPushEndpoint(rawDl)) {
      return res.status(400).json({ error: 'download_url_must_be_https' });
    }
    const next = {
      autoEnabled: body.autoEnabled !== undefined ? Boolean(body.autoEnabled) : existing.autoEnabled,
      reminderTimeIst: String(body.reminderTimeIst || existing.reminderTimeIst || '21:00').slice(0, 10),
      reminderTitle: body.reminderTitle !== undefined ? String(body.reminderTitle || '').trim().slice(0, 100) : existing.reminderTitle,
      reminderBody: body.reminderBody !== undefined ? String(body.reminderBody || DEFAULT_SETTINGS.reminderBody).trim().slice(0, 260) : existing.reminderBody,
      appLatestVersion: body.appLatestVersion !== undefined ? Math.max(0, Math.floor(Number(body.appLatestVersion) || 0)) : existing.appLatestVersion,
      appLatestLabel: body.appLatestLabel !== undefined ? String(body.appLatestLabel || '').trim().slice(0, 30) : existing.appLatestLabel,
      appDownloadUrl: rawDl,
      appUpdateNote: body.appUpdateNote !== undefined ? String(body.appUpdateNote || '').trim().slice(0, 260) : existing.appUpdateNote,
      appUpdateRequired: body.appUpdateRequired !== undefined ? Boolean(body.appUpdateRequired) : existing.appUpdateRequired,
      updatedAt: new Date().toISOString()
    };
    await db.collection(col(SETTINGS_COL)).doc(SETTINGS_DOC).set(next);
    return res.status(200).json({ ok: true, settings: next });
  }

  if (action === 'send_push') {
    const title = String(body.title || '').trim().slice(0, 100);
    const message = String(body.body || '').trim().slice(0, 260);
    const target = String(body.target || 'all').trim();
    const memberId = String(body.memberId || '').trim();
    const memberIdsInput = Array.isArray(body.memberIds)
      ? body.memberIds.map(x => String(x || '').trim()).filter(Boolean)
      : [];
    if (!message) {
      return res.status(400).json({ error: 'message_required' });
    }

    const coreList = Array.isArray(teamData.committeeMembers) ? teamData.committeeMembers.filter(m => m && m.id && !m.portalLocked) : [];
    const extList = Array.isArray(teamData.externalMembers) ? teamData.externalMembers.filter(m => m && m.id && !m.portalLocked) : [];
    const allMembers = coreList.concat(extList);
    const byId = new Map(allMembers.map(m => [m.id, m]));

    const tokSnap = await db.collection(col(TOKENS_COL)).limit(300).get().catch(() => ({ docs: [] }));
    const allTokens = (tokSnap.docs || []).map(d => ({ id: d.id, ...(d.data() || {}) }));
    const todayIst = getIstDateString();

    let recipientMembers = allMembers;
    let targetLabel = `All Team (${allMembers.length} people)`;

    if (target === 'core') {
      recipientMembers = coreList;
      targetLabel = `Core Committee (${coreList.length} people)`;
    } else if (target === 'external') {
      recipientMembers = extList;
      targetLabel = `Volunteers & Roles (${extList.length} people)`;
    } else if (target === 'missing_today') {
      recipientMembers = collectMissingTodayMembers(teamData, todayIst);
      targetLabel = `Missing Today (${recipientMembers.length} people)`;
    } else if (target === 'selected') {
      const uniqueIds = Array.from(new Set(memberIdsInput));
      if (uniqueIds.length === 0) {
        return res.status(400).json({ error: 'select_at_least_one_person' });
      }
      recipientMembers = uniqueIds.map(id => byId.get(id)).filter(Boolean);
      const names = recipientMembers.map(m => m.name).filter(Boolean);
      targetLabel = names.length <= 3
        ? names.join(', ')
        : `${names.slice(0, 3).join(', ')} +${names.length - 3} more`;
    } else if (target === 'member' && memberId) {
      recipientMembers = byId.has(memberId) ? [byId.get(memberId)] : [];
      targetLabel = (recipientMembers[0] && recipientMembers[0].name) || memberId;
    }

    const recipientIds = recipientMembers.map(m => m.id);
    const recipientIdSet = new Set(recipientIds);
    const targetTokens = allTokens.filter(t => recipientIdSet.has(t.memberId));

    const result = await dispatchNotifications(db, {
      tokens: targetTokens,
      title,
      body: message,
      targetLabel,
      targetMemberIds: recipientIds,
      mode: 'manual'
    });
    return res.status(200).json({ ok: true, result });
  }

  return res.status(400).json({ error: 'unknown_action' });
};
