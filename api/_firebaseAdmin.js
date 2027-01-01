const crypto = require('crypto');

let _adminSdk = null;
let _loadAttempted = false;
function getFirebaseAdminSdk() {
  if (!_loadAttempted) {
    _loadAttempted = true;
    try {
      _adminSdk = require('firebase-admin');
    } catch (err) {
      if (err && err.code !== 'MODULE_NOT_FOUND') throw err;
      _adminSdk = null;
    }
  }
  return _adminSdk;
}

const ADMIN_AUTH_UID = 'FX9s7HkfmRhqRRy3S37WyLEVNkj2';

function getEnvPrefix() {
  const raw = process.env.STREAK_ENV_PREFIX;
  if (!raw || typeof raw !== 'string') return '';
  return raw.replace(/[^a-zA-Z0-9_-]/g, '');
}

function col(name) {
  return getEnvPrefix() + String(name || '');
}

const COLLECTION_NAME = 'interactup_config';
const DOC_ID = 'team_data';

function getAdminUids() {
  const raw = process.env.ADMIN_AUTH_UIDS;
  if (raw && typeof raw === 'string' && raw.trim()) {
    const parsed = raw
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    if (parsed.length > 0) return parsed;
  }
  return [ADMIN_AUTH_UID];
}

function isAdminDecodedToken(decoded) {
  if (!decoded || typeof decoded !== 'object') return false;
  if (decoded.admin === true || decoded.role === 'admin') return true;
  if (decoded.uid && getAdminUids().includes(decoded.uid)) return true;
  return false;
}

let _testOverrides = null;
function setTestOverrides(overrides) {
  _testOverrides = overrides || null;
}
function clearTestOverrides() {
  _testOverrides = null;
}
function getTestOverrides() {
  return _testOverrides;
}

function getServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw || !raw.trim()) return null;
  try {
    const trimmed = raw.trim();
    const jsonStr = trimmed.startsWith('{')
      ? trimmed
      : Buffer.from(trimmed, 'base64').toString('utf8');
    return JSON.parse(jsonStr);
  } catch (err) {
    console.error('Invalid FIREBASE_SERVICE_ACCOUNT format:', err.message);
    return null;
  }
}

function getAdminApp() {
  const admin = getFirebaseAdminSdk();
  if (!admin) return null;
  if (admin.apps && admin.apps.length > 0) {
    return admin.apps[0];
  }
  const serviceAccount = getServiceAccount();
  if (!serviceAccount) return null;

  return admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

function getFirestore() {
  if (_testOverrides && _testOverrides.db) return _testOverrides.db;
  const admin = getFirebaseAdminSdk();
  const app = getAdminApp();
  if (!admin || !app) return null;
  return admin.firestore(app);
}

function getAuth() {
  if (_testOverrides && _testOverrides.auth) return _testOverrides.auth;
  const admin = getFirebaseAdminSdk();
  const app = getAdminApp();
  if (!admin || !app) return null;
  return admin.auth(app);
}

async function verifyBearerToken(req, options = {}) {
  const checkRevoked = options.checkRevoked !== false;
  const authHeader = (req && req.headers && (req.headers.authorization || req.headers.Authorization)) || '';
  if (!authHeader.startsWith('Bearer ')) {
    return { error: 'missing_token', status: 401 };
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken) {
    return { error: 'missing_token', status: 401 };
  }

  if (_testOverrides && typeof _testOverrides.verifyToken === 'function') {
    try {
      const decoded = await _testOverrides.verifyToken(idToken, { checkRevoked });
      if (!decoded || !decoded.uid) {
        return { error: 'invalid_token', status: 401 };
      }
      return { decoded };
    } catch (err) {
      return { error: err && err.code === 'auth/id-token-revoked' ? 'token_revoked' : 'invalid_token', status: 401 };
    }
  }

  const admin = getFirebaseAdminSdk();
  const app = getAdminApp();
  if (!admin || !app) {
    return { error: 'not_configured', status: 503 };
  }
  try {
    const decoded = await admin.auth(app).verifyIdToken(idToken, checkRevoked);
    return { decoded };
  } catch (err) {
    if (err && err.code === 'auth/id-token-revoked') {
      return { error: 'token_revoked', status: 401 };
    }
    return { error: 'invalid_token', status: 401 };
  }
}

// Lightweight per-instance sliding-window rate limiter
const _rateBuckets = new Map();
function checkRateLimit(key, maxHits = 30, windowMs = 60000) {
  const now = Date.now();
  const k = String(key || 'anon');
  let entry = _rateBuckets.get(k);
  if (!entry || now >= entry.resetAt) {
    entry = { count: 0, resetAt: now + windowMs };
    _rateBuckets.set(k, entry);
  }
  entry.count += 1;
  if (_rateBuckets.size > 2000) {
    for (const [bk, val] of _rateBuckets.entries()) {
      if (now >= val.resetAt) _rateBuckets.delete(bk);
    }
  }
  return {
    allowed: entry.count <= maxHits,
    remaining: Math.max(0, maxHits - entry.count),
    resetAt: entry.resetAt
  };
}

function getClientIp(req) {
  const headers = (req && req.headers) || {};
  const vercelFwd = headers['x-vercel-forwarded-for'];
  if (typeof vercelFwd === 'string' && vercelFwd.trim()) {
    const parts = vercelFwd.split(',').map(s => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }
  const realIp = headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  const xff = headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    const parts = xff.split(',').map(s => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }
  return (req && req.socket && req.socket.remoteAddress) || 'unknown';
}

async function checkStoreRateLimit(store, key, maxHits = 30, windowMs = 60000) {
  const mem = checkRateLimit(key, maxHits, windowMs);
  if (!mem.allowed) return mem;
  if (!store || typeof store.runTransaction !== 'function') return mem;

  const keyHash = sha256Hex(`rl:${key}`);
  const now = Date.now();
  try {
    return await store.runTransaction(async (tx) => {
      const existing = await tx.getDoc('arena_rate_limits', keyHash);
      if (!existing || now >= Number(existing.resetAt || 0)) {
        const next = { keyHash, count: 1, resetAt: now + windowMs };
        tx.setDoc('arena_rate_limits', keyHash, next);
        return { allowed: true, remaining: Math.max(0, maxHits - 1), resetAt: next.resetAt };
      }
      const nextCount = Number(existing.count || 0) + 1;
      tx.setDoc('arena_rate_limits', keyHash, {
        keyHash,
        count: nextCount,
        resetAt: existing.resetAt
      });
      return {
        allowed: nextCount <= maxHits,
        remaining: Math.max(0, maxHits - nextCount),
        resetAt: existing.resetAt
      };
    });
  } catch (_) {
    return mem;
  }
}

function sha256Hex(value) {
  return crypto.createHash('sha256').update(String(value || '')).digest('hex');
}

function stripPasscodes(data) {
  if (!data || typeof data !== 'object') return data;
  const copy = JSON.parse(JSON.stringify(data));
  delete copy.teamPasscode;
  delete copy.adminPasscode;
  if (Array.isArray(copy.committeeMembers)) {
    copy.committeeMembers = copy.committeeMembers.map(m => {
      if (m && typeof m === 'object') {
        const clean = { ...m };
        delete clean.passcode;
        delete clean.password;
        delete clean.passwordHash;
        return clean;
      }
      return m;
    });
  }
  if (Array.isArray(copy.externalMembers)) {
    copy.externalMembers = copy.externalMembers.map(m => {
      if (m && typeof m === 'object') {
        const clean = { ...m };
        delete clean.passcode;
        delete clean.password;
        delete clean.passwordHash;
        return clean;
      }
      return m;
    });
  }
  return copy;
}

const VAULT_CARD_KEYS = ['offer', 'completion', 'lor', 'alumni', 'board', 'more'];
const DEFAULT_VAULT_CARD_POLICIES = {
  offer:      { visibleCore: true, visibleExternal: true,  lockMode: 'unlocked',   minPoints: 100 },
  completion: { visibleCore: true, visibleExternal: true,  lockMode: 'locked_all', minPoints: 100 },
  lor:        { visibleCore: true, visibleExternal: false, lockMode: 'locked_all', minPoints: 100 },
  alumni:     { visibleCore: true, visibleExternal: false, lockMode: 'locked_all', minPoints: 100 },
  board:      { visibleCore: true, visibleExternal: false, lockMode: 'locked_all', minPoints: 100 },
  more:       { visibleCore: true, visibleExternal: false, lockMode: 'locked_all', minPoints: 100 }
};

function sanitizePublicData(data) {
  if (!data || typeof data !== 'object') return {};
  const clean = stripPasscodes(data);

  if (Array.isArray(clean.committeeMembers)) {
    clean.committeeMembers = clean.committeeMembers
      .filter(m => m && typeof m === 'object' && m.portalHidden !== true)
      .map(m => {
        const pub = { ...m };
        delete pub.email;
        delete pub.portalHidden;
        delete pub.portalLocked;
        delete pub.offerLetterUrl;
        delete pub.offerLockOverride;
        delete pub.offerMinPointsOverride;
        delete pub.offerLockMessageOverride;
        delete pub.vaultOverrides;
        delete pub.workTimerEnabled;
        delete pub.dailyCheckinEnabled;
        delete pub.dailyCheckinEnabledSince;
        delete pub.dailyCheckinPaused;
        delete pub.monthlyLeaveLimit;
        delete pub.responsibilitiesEnabled;
        delete pub.responsibilitiesSelfFill;
        delete pub.dailyTaskMandatory;
        delete pub.kraEnabled;
        delete pub.kraTitle;
        delete pub.kraSummary;
        delete pub.terminationDemeritLimit;
        return pub;
      });
  }

  // Keep private external directory, conduct, offer letter, peer review, work logs, daily check-ins, leaves, responsibilities, and task claims off public responses
  clean.externalMembers = [];
  clean.externalLeaderboard = [];
  clean.externalDemerits = [];
  clean.externalWarnings = [];
  clean.demerits = [];
  clean.warnings = [];
  clean.offerLetterRequests = [];
  clean.peerRatings = [];
  clean.appreciationTasks = [];
  clean.workLogs = [];
  clean.dailyUpdates = [];
  clean.memberLeaves = [];
  clean.memberResponsibilities = [];
  delete clean.dailyCheckinGlobalPaused;
  delete clean.dailyCheckinResumedAt;
  delete clean.lastSavedByUid;
  delete clean.lastSavedAt;
  if (clean.vaultContent && typeof clean.vaultContent === 'object') {
    clean.vaultContent = { ...clean.vaultContent };
    delete clean.vaultContent.customCards;
  }

  return clean;
}

function resolveMemberByEmailAnyGroup(data, email) {
  if (!data || typeof data !== 'object' || !email) return null;
  const core = resolveMemberByEmail(data.committeeMembers, email);
  if (core) return { member: core, group: 'core' };
  const ext = resolveMemberByEmail(data.externalMembers, email);
  if (ext) return { member: ext, group: 'external' };
  return null;
}

function getMemberPointsForGroup(data, member, group) {
  const lb = group === 'external'
    ? (Array.isArray(data.externalLeaderboard) ? data.externalLeaderboard : [])
    : (Array.isArray(data.leaderboard) ? data.leaderboard : []);
  if (!member || !member.name) return 0;
  const target = String(member.name).trim().toLowerCase();
  const item = lb.find(l => l && l.name && String(l.name).trim().toLowerCase() === target);
  return item && typeof item.points === 'number' ? item.points : 0;
}

function resolveVaultCardPolicies(data, member, group) {
  const vc = (data && data.vaultContent && typeof data.vaultContent === 'object') ? data.vaultContent : {};
  const rawPolicies = (vc.cardPolicies && typeof vc.cardPolicies === 'object') ? vc.cardPolicies : {};
  const memberOverrides = (member && member.vaultOverrides && typeof member.vaultOverrides === 'object')
    ? member.vaultOverrides
    : {};
  const pts = getMemberPointsForGroup(data, member, group);
  const resolved = {};

  for (const key of VAULT_CARD_KEYS) {
    const def = DEFAULT_VAULT_CARD_POLICIES[key];
    const cfg = (rawPolicies[key] && typeof rawPolicies[key] === 'object') ? rawPolicies[key] : {};

    let lockMode = cfg.lockMode;
    let minPoints = cfg.minPoints;
    // Backward compatibility with legacy offerLockMode / offerMinPoints fields
    if (key === 'offer' && !lockMode && vc.offerLockMode) {
      lockMode = vc.offerLockMode;
    }
    if (key === 'offer' && (minPoints === undefined || minPoints === null || minPoints === '') && vc.offerMinPoints !== undefined) {
      minPoints = vc.offerMinPoints;
    }
    if (!['unlocked', 'points_required', 'locked_all'].includes(lockMode)) {
      lockMode = def.lockMode;
    }
    const parsedMin = Number(minPoints);
    minPoints = Number.isFinite(parsedMin) && parsedMin >= 0 ? Math.floor(parsedMin) : def.minPoints;

    let visible = group === 'external'
      ? (cfg.visibleExternal !== undefined ? Boolean(cfg.visibleExternal) : def.visibleExternal)
      : (cfg.visibleCore !== undefined ? Boolean(cfg.visibleCore) : def.visibleCore);

    if (typeof memberOverrides[key] === 'boolean') {
      visible = memberOverrides[key];
    }

    let lockMessage = String(cfg.lockMessage || '').trim().slice(0, 300);

    // Per-member Offer Letter lock override
    if (key === 'offer' && member && member.offerLockOverride && member.offerLockOverride !== 'inherit') {
      if (['unlocked', 'points_required', 'locked_all'].includes(member.offerLockOverride)) {
        lockMode = member.offerLockOverride;
      }
      if (member.offerMinPointsOverride !== undefined && member.offerMinPointsOverride !== null && member.offerMinPointsOverride !== '') {
        const mp = Number(member.offerMinPointsOverride);
        if (Number.isFinite(mp) && mp >= 0) minPoints = Math.floor(mp);
      }
      if (member.offerLockMessageOverride !== undefined && member.offerLockMessageOverride !== null) {
        const ovMsg = String(member.offerLockMessageOverride).trim().slice(0, 300);
        if (ovMsg) lockMessage = ovMsg;
      }
    }

    const unlocked = lockMode === 'unlocked' || (lockMode === 'points_required' && pts >= minPoints);
    resolved[key] = { visible, lockMode, minPoints, unlocked, currentPoints: pts, lockMessage: unlocked ? '' : lockMessage };
  }
  return resolved;
}

function resolveMemberByEmail(members, email) {
  if (!Array.isArray(members) || !email) return null;
  const lower = String(email).trim().toLowerCase();
  if (!lower || !lower.includes('@')) return null;
  // Strict exact email match only (no name-prefix fallback)
  return (
    members.find(m => m && m.email && String(m.email).trim().toLowerCase() === lower) ||
    null
  );
}

function belongsToMember(record, member) {
  if (!record || !member) return false;
  if (record.memberId && member.id && record.memberId === member.id) return true;
  if (
    !record.memberId &&
    record.memberName &&
    member.name &&
    String(record.memberName).trim().toLowerCase() === String(member.name).trim().toLowerCase()
  ) {
    return true;
  }
  return false;
}

function offerRequestBelongsToMember(record, member, data) {
  if (!record || !member) return false;
  if (belongsToMember(record, member)) return true;
  const rEmail = String(record.email || '').trim().toLowerCase();
  const mEmail = String(member.email || '').trim().toLowerCase();
  if (rEmail && mEmail && rEmail === mEmail) return true;
  const rName = String(record.memberName || '').trim().toLowerCase();
  const mName = String(member.name || '').trim().toLowerCase();
  if (rName && mName && rName === mName) {
    const all = []
      .concat(Array.isArray(data && data.committeeMembers) ? data.committeeMembers : [])
      .concat(Array.isArray(data && data.externalMembers) ? data.externalMembers : []);
    const sameNameCount = all.filter(x => x && String(x.name || '').trim().toLowerCase() === mName).length;
    if (sameNameCount <= 1) return true;
  }
  return false;
}

function getIstDateString(dateObj) {
  const base = dateObj instanceof Date ? dateObj : new Date();
  const istMs = base.getTime() + (5.5 * 60 * 60 * 1000);
  return new Date(istMs).toISOString().slice(0, 10);
}

function getMemberMonthlyLeaveLimit(member) {
  if (!member || member.monthlyLeaveLimit === undefined || member.monthlyLeaveLimit === null || member.monthlyLeaveLimit === '') {
    return 7;
  }
  const n = Number(member.monthlyLeaveLimit);
  if (!Number.isFinite(n)) return 7;
  return Math.max(0, Math.min(31, Math.floor(n)));
}

function getMemberTerminationLimit(member) {
  if (!member || member.terminationDemeritLimit === undefined || member.terminationDemeritLimit === null || member.terminationDemeritLimit === '') {
    return 32;
  }
  const n = Number(member.terminationDemeritLimit);
  if (!Number.isFinite(n)) return 32;
  return Math.max(1, Math.min(999, Math.floor(n)));
}

function getYesterdayIstDateString(dateObj) {
  const base = dateObj instanceof Date ? dateObj : new Date();
  const istYesterdayMs = base.getTime() + (5.5 * 60 * 60 * 1000) - (24 * 60 * 60 * 1000);
  return new Date(istYesterdayMs).toISOString().slice(0, 10);
}

/**
 * Idempotent daily 24-hour check-in auditor (IST).
 * Issues at most one automatic -1 demerit per missed day for members who have
 * dailyCheckinEnabled === true (and were enrolled on or before yesterday),
 * have NOT submitted a daily update for yesterday, and are NOT on approved leave.
 * Returns true if data was mutated.
 */
function runDailyCheckinAudit(data, nowDate) {
  if (!data || typeof data !== 'object') return false;
  // Global master pause switch for daily -1 auto-demerits
  if (data.dailyCheckinGlobalPaused === true) return false;
  const yesterday = getYesterdayIstDateString(nowDate);
  // Grace period when globally resumed: activation/resume day itself never receives -1
  if (data.dailyCheckinResumedAt && String(data.dailyCheckinResumedAt).slice(0, 10) >= yesterday) {
    return false;
  }
  const updates = Array.isArray(data.dailyUpdates) ? data.dailyUpdates : [];
  const leaves = Array.isArray(data.memberLeaves) ? data.memberLeaves : [];
  if (!Array.isArray(data.demerits)) data.demerits = [];
  if (!Array.isArray(data.externalDemerits)) data.externalDemerits = [];

  let changed = false;
  const checkGroup = (members, demeritArr) => {
    if (!Array.isArray(members)) return;
    for (const m of members) {
      if (!m || !m.id || !m.name || m.dailyCheckinEnabled !== true) continue;
      if (m.portalLocked || m.dailyCheckinPaused === true) continue;
      // Activation/resume day itself is ALWAYS a grace day (e.g., activated Dec 31 -> starts counting Jan 1)
      if (m.dailyCheckinEnabledSince && String(m.dailyCheckinEnabledSince).slice(0, 10) >= yesterday) {
        continue;
      }
      const autoKey = `missed-checkin:${m.id}:${yesterday}`;
      if (demeritArr.some(d => d && d.autoKey === autoKey)) continue;
      const hasUpdate = updates.some(u => u && u.date === yesterday && belongsToMember(u, m));
      if (hasUpdate) continue;
      const hasLeave = leaves.some(l => l && l.date === yesterday && belongsToMember(l, m));
      if (hasLeave) continue;

      demeritArr.unshift({
        id: 'dem-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
        autoKey,
        memberId: m.id,
        memberName: m.name,
        points: -1,
        reason: `Auto-demerit: Missed daily 24-hour update on ${yesterday}.`,
        date: yesterday,
        isAuto: true
      });
      changed = true;
    }
  };

  checkGroup(data.committeeMembers, data.demerits);
  checkGroup(data.externalMembers, data.externalDemerits);
  return changed;
}

function isValidIsoDateStr(val) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(val || ''))) return false;
  const [y, m, d] = String(val).split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function runOverdueTaskAudit(data, nowDate) {
  if (!data || typeof data !== 'object') return false;
  const yesterday = getYesterdayIstDateString(nowDate);
  const tasks = Array.isArray(data.memberResponsibilities) ? data.memberResponsibilities : [];
  if (!tasks.length) return false;
  if (!Array.isArray(data.demerits)) data.demerits = [];
  if (!Array.isArray(data.externalDemerits)) data.externalDemerits = [];

  let changed = false;
  const checkGroup = (members, demeritArr) => {
    if (!Array.isArray(members)) return;
    for (const m of members) {
      if (!m || !m.id || !m.name || m.portalLocked) continue;
      if (m.responsibilitiesEnabled !== true) continue;
      for (const task of tasks) {
        if (!task || !task.id || !belongsToMember(task, m)) continue;
        if (task.status === 'done') continue;
        const tDate = String(task.targetDate || '').trim();
        const dueExpiredYesterday = isValidIsoDateStr(tDate) && tDate < yesterday;
        const manuallyOverdueYesterday =
          task.overdueFlag === true &&
          isValidIsoDateStr(String(task.overdueSince || '').slice(0, 10)) &&
          String(task.overdueSince).slice(0, 10) < yesterday;
        if (!dueExpiredYesterday && !manuallyOverdueYesterday) continue;

        const autoKey = `overdue-task:${m.id}:${task.id}:${yesterday}`;
        if (demeritArr.some(d => d && d.autoKey === autoKey)) continue;

        const title = String(task.title || 'Task').slice(0, 120);
        const dueInfo = isValidIsoDateStr(tDate) ? ` (target: ${tDate})` : '';
        demeritArr.unshift({
          id: 'dem-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
          autoKey,
          memberId: m.id,
          memberName: m.name,
          points: -1,
          reason: `Auto-demerit (Overdue task): "${title}" remained incomplete on ${yesterday}${dueInfo}.`,
          date: yesterday,
          isAuto: true,
          isOverduePenalty: true
        });
        changed = true;
      }
    }
  };

  checkGroup(data.committeeMembers, data.demerits);
  checkGroup(data.externalMembers, data.externalDemerits);
  return changed;
}

async function readTeamDataDoc() {
  const db = getFirestore();
  if (!db) return { error: 'not_configured', status: 503 };
  const snap = await db.collection(col(COLLECTION_NAME)).doc(DOC_ID).get();
  return { data: snap.exists ? snap.data() : null, db };
}

module.exports = {
  ADMIN_AUTH_UID,
  COLLECTION_NAME,
  DOC_ID,
  col,
  getEnvPrefix,
  getAdminUids,
  isAdminDecodedToken,
  setTestOverrides,
  clearTestOverrides,
  getTestOverrides,
  getFirestore,
  getAuth,
  verifyBearerToken,
  checkRateLimit,
  checkStoreRateLimit,
  getClientIp,
  sha256Hex,
  stripPasscodes,
  sanitizePublicData,
  resolveMemberByEmail,
  resolveMemberByEmailAnyGroup,
  getMemberPointsForGroup,
  resolveVaultCardPolicies,
  VAULT_CARD_KEYS,
  DEFAULT_VAULT_CARD_POLICIES,
  getIstDateString,
  getYesterdayIstDateString,
  getMemberMonthlyLeaveLimit,
  getMemberTerminationLimit,
  runDailyCheckinAudit,
  runOverdueTaskAudit,
  belongsToMember,
  offerRequestBelongsToMember,
  readTeamDataDoc
};
