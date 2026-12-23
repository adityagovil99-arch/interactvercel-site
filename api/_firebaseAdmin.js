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
  return copy;
}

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
        return pub;
      });
  }

  // Keep private conduct, offer letter, peer review, and member task claims off public responses
  clean.demerits = [];
  clean.warnings = [];
  clean.offerLetterRequests = [];
  clean.peerRatings = [];
  clean.appreciationTasks = [];

  return clean;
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
  belongsToMember,
  readTeamDataDoc
};
