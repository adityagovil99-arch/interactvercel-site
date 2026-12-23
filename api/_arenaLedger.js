const crypto = require('crypto');
const { sha256Hex, isAdminDecodedToken, getAdminUids } = require('./_firebaseAdmin');

const MAX_BLOCKS = 10000;
const SHARD_SIZE = 500;

const EXTRA_JEWEL_ACCENTS = [
  '#5b21b6', '#065f46', '#1e40af', '#be123c', '#0e7490',
  '#ec4899', '#eab308', '#14b8a6', '#6366f1', '#84cc16',
  '#f43f5e', '#0284c7', '#d946ef', '#f59e0b', '#10b981', '#8b5cf6'
];

class HttpError extends Error {
  constructor(status, code, detail) {
    super(detail || code);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.detail = detail || code;
  }
}

function nowIso() {
  return new Date().toISOString();
}

function parseJsonBody(req, options = {}) {
  const enforceJsonCt = options.requireJsonContentType !== false;
  const headers = (req && req.headers) || {};
  const rawCt = headers['content-type'] || headers['Content-Type'] || '';
  const ctLower = String(rawCt).toLowerCase();
  if (enforceJsonCt) {
    if (ctLower && !ctLower.includes('application/json')) {
      throw new HttpError(415, 'unsupported_media_type', 'Content-Type must be application/json.');
    }
    if (typeof req.body === 'string' && !ctLower.includes('application/json')) {
      throw new HttpError(415, 'unsupported_media_type', 'Content-Type: application/json is required.');
    }
  }
  if (!req || req.body === undefined || req.body === null) return {};
  if (typeof req.body === 'string') {
    if (!req.body.trim()) return {};
    try {
      return JSON.parse(req.body);
    } catch (_) {
      throw new HttpError(400, 'invalid_json', 'Request body must be valid JSON.');
    }
  }
  if (typeof req.body === 'object' && !Array.isArray(req.body)) {
    return req.body;
  }
  throw new HttpError(400, 'invalid_payload', 'Request body must be a JSON object.');
}

function sanitizeText(val, maxLen = 200) {
  if (val === undefined || val === null) return '';
  const cleaned = String(val)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .trim();
  return cleaned.length > maxLen ? cleaned.slice(0, maxLen) : cleaned;
}

function validateEmail(email) {
  const norm = sanitizeText(email, 254).toLowerCase();
  if (!norm || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(norm)) {
    throw new HttpError(400, 'invalid_email', 'Please provide a valid email address.');
  }
  return norm;
}

function isValidHttpsUrl(raw) {
  if (!/^https:\/\/[^\s<>"'`]+$/i.test(raw)) return false;
  try {
    const u = new URL(raw);
    return u.protocol === 'https:' && Boolean(u.hostname);
  } catch (_) {
    return false;
  }
}

function validateSafeHttpsUrl(val, { allowEmpty = true, maxLen = 512, fieldName = 'url' } = {}) {
  const raw = sanitizeText(val, maxLen);
  if (!raw) {
    if (allowEmpty) return '';
    throw new HttpError(400, `invalid_${fieldName}`, `${fieldName} is required.`);
  }
  if (!isValidHttpsUrl(raw)) {
    throw new HttpError(400, `invalid_${fieldName}`, `${fieldName} must be a valid https:// URL.`);
  }
  return raw;
}

function validateAvatarUrl(val) {
  const raw = sanitizeText(val, 220000);
  if (!raw) return '';
  if (isValidHttpsUrl(raw) && raw.length <= 512) return raw;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(raw) && raw.length <= 210000) {
    return raw;
  }
  throw new HttpError(
    400,
    'invalid_avatar_url',
    'Avatar must be an https:// URL or a PNG/JPEG/WEBP image under 150 KB.'
  );
}

function validateAttachmentUrl(val) {
  if (val === undefined || val === null || val === '') return null;
  const raw = sanitizeText(val, 420000);
  if (!raw) return null;
  if (isValidHttpsUrl(raw) && raw.length <= 1024) return raw;
  if (/^data:(application\/pdf|image\/(png|jpeg|jpg|webp));base64,[A-Za-z0-9+/=]+$/i.test(raw) && raw.length <= 410000) {
    return raw;
  }
  throw new HttpError(
    400,
    'invalid_attachment_url',
    'Attachment must be an https:// URL or a bounded PDF/PNG/JPEG/WEBP data URL.'
  );
}

function parseBlockSeqInput(val) {
  if (val === undefined || val === null || val === '') return null;
  let parsed;
  if (typeof val === 'number') {
    parsed = val;
  } else if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return null;
    if (!/^\d+$/.test(trimmed)) {
      throw new HttpError(400, 'invalid_target_block', 'targetBlockSeq must be an integer between 1 and 10000.');
    }
    parsed = Number(trimmed);
  } else {
    throw new HttpError(400, 'invalid_target_block', 'targetBlockSeq must be an integer between 1 and 10000.');
  }
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > MAX_BLOCKS) {
    throw new HttpError(400, 'invalid_target_block', 'targetBlockSeq must be an integer between 1 and 10000.');
  }
  return parsed;
}

function parseSeqNum(idStr) {
  const m = String(idStr || '').match(/(\d+)$/);
  return m ? Number(m[1]) : 0;
}

function compareIsoDesc(aIso, bIso) {
  const ta = Date.parse(aIso || '') || 0;
  const tb = Date.parse(bIso || '') || 0;
  return tb - ta;
}

function stableStringify(val) {
  if (val === null || val === undefined) return 'null';
  if (typeof val !== 'object') return JSON.stringify(val);
  if (Array.isArray(val)) return `[${val.map(v => stableStringify(v)).join(',')}]`;
  const keys = Object.keys(val).sort();
  return `{${keys.map(k => `${JSON.stringify(k)}:${stableStringify(val[k])}`).join(',')}}`;
}

function validateIdempotencyKey(key) {
  if (typeof key !== 'string') {
    throw new HttpError(400, 'invalid_idempotency_key', 'idempotencyKey (8-128 chars) is required.');
  }
  const trimmed = key.trim();
  if (!/^[A-Za-z0-9._:-]{8,128}$/.test(trimmed)) {
    throw new HttpError(
      400,
      'invalid_idempotency_key',
      'idempotencyKey must be 8-128 characters (alphanumeric, ., _, :, -).'
    );
  }
  return trimmed;
}

function formatBlockId(seq) {
  return 'Block ' + (seq < 1000 ? String(seq).padStart(3, '0') : String(seq));
}

function formatBlockDocId(seq) {
  return String(seq).padStart(4, '0');
}

function getShardId(seq) {
  const idx = Math.floor((seq - 1) / SHARD_SIZE);
  return 'shard_' + String(idx).padStart(2, '0');
}

function formatSeqId(prefix, seq) {
  return `${prefix}-${String(seq).padStart(4, '0')}`;
}

function formatVerificationId(certSeq, dateStr) {
  const yearMatch = String(dateStr || '').match(/^(\d{4})/);
  const year = yearMatch ? yearMatch[1] : String(new Date().getUTCFullYear());
  return `IU-CERT-${year}-${String(certSeq).padStart(4, '0')}`;
}

function makeBadgeCode(name) {
  const clean = String(name || 'PL').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return (clean.slice(0, 2) || 'PL').padEnd(2, 'X');
}

function makePlayerVisuals(name, seedNum = 0, requestedColor = '') {
  const color = /^#[0-9a-fA-F]{6}$/.test(String(requestedColor || '').trim())
    ? String(requestedColor).trim().toLowerCase()
    : EXTRA_JEWEL_ACCENTS[Math.abs(Number(seedNum) || 0) % EXTRA_JEWEL_ACCENTS.length];
  return {
    badgeCode: makeBadgeCode(name),
    accentColor: color,
    patternId: Math.abs(Number(seedNum) || 0) % 6
  };
}

function defaultMeta() {
  return {
    maxBlocks: MAX_BLOCKS,
    mintedCount: 0,
    nextBlockSeq: 1,
    nextEventSeq: 1,
    nextChallengeSeq: 1,
    nextMatchSeq: 1,
    nextCertSeq: 1,
    nextNotifSeq: 1,
    nextAuditSeq: 1,
    nextHistorySeq: 1,
    nextPlayerSeq: 1,
    totalEventsConducted: 0,
    totalChallengesPending: 0,
    totalMatchesScheduled: 0,
    totalCertificatesIssued: 0,
    customCategories: [],
    version: 1,
    updatedAt: nowIso()
  };
}

function hashTempPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 32).toString('hex');
  return { salt, hash };
}

function verifyTempPassword(password, salt, expectedHashHex) {
  if (typeof password !== 'string' || !salt || !expectedHashHex) return false;
  try {
    const derived = crypto.scryptSync(password, String(salt), 32);
    const expected = Buffer.from(String(expectedHashHex), 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch (_) {
    return false;
  }
}

function normalizeManualCode(raw) {
  const cleaned = sanitizeText(raw, 64).toUpperCase().replace(/\s+/g, '');
  if (!cleaned || !/^[A-Z0-9][A-Z0-9._-]{5,63}$/.test(cleaned)) {
    throw new HttpError(
      400,
      'invalid_certificate_code',
      'Enter a valid Certificate / Activation Code (6–64 chars: letters, numbers, -, _, .).'
    );
  }
  return cleaned;
}

function parseOptionalTempPassword(rawTempPassword) {
  const pw = typeof rawTempPassword === 'string' ? rawTempPassword : '';
  if (!pw) return null;
  if (pw.length < 8 || pw.length > 256) {
    throw new HttpError(400, 'weak_temp_password', 'Temporary password must be at least 8 characters.');
  }
  return hashTempPassword(pw);
}

function ensureMeta(existing) {
  const base = defaultMeta();
  if (!existing || typeof existing !== 'object') return base;
  return { ...base, ...existing, maxBlocks: MAX_BLOCKS };
}

function makePlayerRecord({
  uid,
  email = '',
  name,
  collegeOrg = 'Independent Chapter',
  bio = '',
  linkedinUrl = '',
  avatarUrl = '',
  role = 'player',
  accountStatus = 'active',
  seedNum = 0,
  accentColor = ''
}) {
  const vis = makePlayerVisuals(name, seedNum, accentColor);
  const ts = nowIso();
  return {
    uid: String(uid),
    email: String(email || '').trim().toLowerCase(),
    name: sanitizeText(name, 80) || 'Player',
    collegeOrg: sanitizeText(collegeOrg, 100) || 'Independent Chapter',
    bio: sanitizeText(bio, 300),
    linkedinUrl: validateSafeHttpsUrl(linkedinUrl, { allowEmpty: true, fieldName: 'linkedinUrl' }),
    avatarUrl: avatarUrl ? validateAvatarUrl(avatarUrl) : '',
    badgeCode: vis.badgeCode,
    accentColor: vis.accentColor,
    patternId: vis.patternId,
    role: role === 'admin' ? 'admin' : 'player',
    accountStatus,
    blocksOwned: 0,
    centralEventsWon: 0,
    challengeVictories: 0,
    matchesPlayed: 0,
    uniqueOpponentsDefeated: 0,
    defeatedOpponentUids: [],
    blocksCaptured: 0,
    blocksLost: 0,
    enteredLeaderboard: false,
    createdAt: ts,
    updatedAt: ts
  };
}

function isPlayerEligibleForLeaderboard(p) {
  if (!p || p.accountStatus === 'locked') return false;
  return Boolean(
    p.enteredLeaderboard === true ||
    (p.centralEventsWon || 0) >= 1 ||
    (p.blocksOwned || 0) >= 1 ||
    (p.challengeVictories || 0) >= 1 ||
    (p.matchesPlayed || 0) >= 1
  );
}

function toPublicPlayerSummary(p, officialRank) {
  return {
    officialRank: officialRank ?? null,
    uid: p.uid,
    name: p.name,
    collegeOrg: p.collegeOrg,
    bio: p.bio || '',
    linkedinUrl: p.linkedinUrl || '',
    badgeCode: p.badgeCode,
    accentColor: p.accentColor,
    patternId: p.patternId,
    avatarUrl: p.avatarUrl || '',
    blocksOwned: p.blocksOwned || 0,
    centralEventsWon: p.centralEventsWon || 0,
    uniqueOpponentsDefeated: p.uniqueOpponentsDefeated || 0,
    challengeVictories: p.challengeVictories || 0,
    matchesPlayed: p.matchesPlayed || 0,
    blocksCaptured: p.blocksCaptured || 0,
    blocksLost: p.blocksLost || 0
  };
}

function sanitizeSelfPlayer(p) {
  if (!p) return null;
  return {
    uid: p.uid,
    email: p.email || '',
    name: p.name,
    collegeOrg: p.collegeOrg,
    bio: p.bio || '',
    linkedinUrl: p.linkedinUrl || '',
    avatarUrl: p.avatarUrl || '',
    badgeCode: p.badgeCode,
    accentColor: p.accentColor,
    patternId: p.patternId,
    role: p.role,
    accountStatus: p.accountStatus,
    blocksOwned: p.blocksOwned || 0,
    centralEventsWon: p.centralEventsWon || 0,
    challengeVictories: p.challengeVictories || 0,
    matchesPlayed: p.matchesPlayed || 0,
    uniqueOpponentsDefeated: p.uniqueOpponentsDefeated || 0,
    defeatedOpponentUids: Array.isArray(p.defeatedOpponentUids) ? p.defeatedOpponentUids : [],
    blocksCaptured: p.blocksCaptured || 0,
    blocksLost: p.blocksLost || 0,
    enteredLeaderboard: Boolean(p.enteredLeaderboard),
    hasTempPassword: Boolean(p.hasTempPassword),
    mustChangePassword: Boolean(p.mustChangePassword),
    passwordUpdatedAt: p.passwordUpdatedAt || null,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt
  };
}

function computeLeaderboard(playersList) {
  const activeCompetitive = (playersList || []).filter(isPlayerEligibleForLeaderboard);
  activeCompetitive.sort((a, b) => {
    if ((b.blocksOwned || 0) !== (a.blocksOwned || 0)) {
      return (b.blocksOwned || 0) - (a.blocksOwned || 0);
    }
    if ((b.uniqueOpponentsDefeated || 0) !== (a.uniqueOpponentsDefeated || 0)) {
      return (b.uniqueOpponentsDefeated || 0) - (a.uniqueOpponentsDefeated || 0);
    }
    if ((b.centralEventsWon || 0) !== (a.centralEventsWon || 0)) {
      return (b.centralEventsWon || 0) - (a.centralEventsWon || 0);
    }
    if ((b.challengeVictories || 0) !== (a.challengeVictories || 0)) {
      return (b.challengeVictories || 0) - (a.challengeVictories || 0);
    }
    return String(a.name || '').localeCompare(String(b.name || ''));
  });

  const rankByUid = new Map();
  const leaderboard = [];
  for (let i = 0; i < activeCompetitive.length; i++) {
    const curr = activeCompetitive[i];
    let rank = i + 1;
    if (i > 0) {
      const prev = activeCompetitive[i - 1];
      const tied =
        (prev.blocksOwned || 0) === (curr.blocksOwned || 0) &&
        (prev.uniqueOpponentsDefeated || 0) === (curr.uniqueOpponentsDefeated || 0) &&
        (prev.centralEventsWon || 0) === (curr.centralEventsWon || 0);
      if (tied) {
        rank = rankByUid.get(prev.uid);
      }
    }
    rankByUid.set(curr.uid, rank);
    leaderboard.push(toPublicPlayerSummary(curr, rank));
  }

  const directory = (playersList || [])
    .filter(p => p && p.accountStatus === 'active')
    .map(p => ({
      uid: p.uid,
      name: p.name,
      collegeOrg: p.collegeOrg,
      badgeCode: p.badgeCode,
      accentColor: p.accentColor,
      patternId: p.patternId,
      avatarUrl: p.avatarUrl || '',
      blocksOwned: p.blocksOwned || 0,
      officialRank: rankByUid.get(p.uid) ?? null
    }))
    .sort((a, b) => {
      if (a.officialRank !== null && b.officialRank !== null) {
        return a.officialRank - b.officialRank || a.name.localeCompare(b.name);
      }
      if (a.officialRank !== null) return -1;
      if (b.officialRank !== null) return 1;
      return a.name.localeCompare(b.name);
    });

  return { leaderboard, directory, rankByUid };
}

function makeNotifDoc(meta, { recipientUid, type, title, body, entityType, entityId }) {
  const seq = meta.nextNotifSeq++;
  const notifId = formatSeqId('NTF', seq);
  return {
    notifId,
    recipientUid,
    type,
    title: sanitizeText(title, 120),
    body: sanitizeText(body, 320),
    entityType,
    entityId,
    read: false,
    createdAt: nowIso()
  };
}

function makeAuditDoc(meta, { actorUid, actorRole, action, targetType, targetId, summary, details = {}, idempotencyKey = '' }) {
  const seq = meta.nextAuditSeq++;
  const auditId = formatSeqId('AUD', seq);
  return {
    auditId,
    actorUid,
    actorRole,
    action,
    targetType,
    targetId: String(targetId || ''),
    summary: sanitizeText(summary, 240),
    details,
    idempotencyKey: idempotencyKey || '',
    createdAt: nowIso()
  };
}

async function runIdempotentTx(store, actorUid, action, idempotencyKey, fn, requestPayload) {
  const cleanKey = validateIdempotencyKey(idempotencyKey);
  const keyHash = sha256Hex(JSON.stringify([String(actorUid || ''), String(action || ''), cleanKey]));
  const requestHash = requestPayload !== undefined ? sha256Hex(stableStringify(requestPayload)) : null;

  return store.runTransaction(async (tx) => {
    const existingIdem = await tx.getDoc('arena_idempotency', keyHash);
    if (existingIdem) {
      if (existingIdem.requestHash && requestHash && existingIdem.requestHash !== requestHash) {
        throw new HttpError(
          409,
          'idempotency_key_conflict',
          'idempotencyKey was already used with a different request payload.'
        );
      }
      return {
        replay: true,
        statusCode: existingIdem.statusCode,
        responseBody: existingIdem.responseBody
      };
    }

    const result = await fn(tx, cleanKey);
    const statusCode = result.statusCode || 200;
    const responseBody = result.responseBody;
    tx.setDoc('arena_idempotency', keyHash, {
      keyHash,
      actorUid,
      action,
      requestHash,
      statusCode,
      responseBody,
      createdAt: nowIso()
    });
    return {
      replay: false,
      statusCode,
      responseBody
    };
  });
}

// ============================================================================
// PUBLIC & DASHBOARD READERS
// ============================================================================
async function buildPublicState(store) {
  const [metaRaw, shardDocs, playerDocs, historyDocs, eventDocs, certDocs] = await Promise.all([
    store.getDoc('arena_meta', 'global'),
    store.listDocs('arena_block_shards'),
    store.listDocs('arena_players'),
    store.listDocs('arena_block_history'),
    store.listDocs('arena_events'),
    store.listDocs('arena_certificates', [['status', '==', 'active']])
  ]);

  const meta = ensureMeta(metaRaw);
  const blocks = [];
  for (const sd of shardDocs) {
    const map = (sd.data && sd.data.blocks) || {};
    for (const entry of Object.values(map)) {
      if (!entry) continue;
      blocks.push({
        seq: entry.s,
        blockId: entry.id,
        ownerUid: entry.o,
        mintedByUid: entry.m,
        eventId: entry.e,
        eventName: entry.en,
        transferCount: entry.tc || 0,
        mintedAt: entry.ma,
        lastTransferAt: entry.lt || null
      });
    }
  }
  blocks.sort((a, b) => a.seq - b.seq);

  const players = playerDocs.map(d => d.data).filter(Boolean);
  const playerMap = new Map(players.map(p => [p.uid, p]));
  const { leaderboard, directory } = computeLeaderboard(players);

  const recentCaptures = historyDocs
    .map(d => d.data)
    .filter(Boolean)
    .sort((a, b) => parseSeqNum(b.historyId) - parseSeqNum(a.historyId) || compareIsoDesc(a.createdAt, b.createdAt))
    .slice(0, 25)
    .map(h => ({
      historyId: h.historyId,
      seq: h.seq,
      blockId: h.blockId,
      type: h.type,
      fromUid: h.fromUid || null,
      fromName: h.fromUid ? (playerMap.get(h.fromUid)?.name || h.fromUid) : null,
      toUid: h.toUid,
      toName: playerMap.get(h.toUid)?.name || h.toUid,
      eventId: h.eventId || null,
      eventName: h.eventName || null,
      challengeId: h.challengeId || null,
      matchId: h.matchId || null,
      note: h.note || '',
      createdAt: h.createdAt
    }));

  const upcomingEvents = eventDocs
    .map(d => d.data)
    .filter(e => e && e.status !== 'draft')
    .sort((a, b) => String(b.eventDate || '').localeCompare(String(a.eventDate || '')))
    .map(e => ({
      eventId: e.eventId,
      title: e.title,
      category: e.category,
      format: e.format,
      eventDate: e.eventDate,
      description: e.description,
      status: e.status,
      winnerUid: e.winnerUid || null,
      winnerName: e.winnerUid ? (playerMap.get(e.winnerUid)?.name || null) : null,
      mintedBlockId: e.mintedBlockId || null
    }));

  const publicCertificates = certDocs
    .map(d => d.data)
    .filter(c => c && c.status === 'active')
    .sort((a, b) => compareIsoDesc(a.achievedDate || a.issuedAt, b.achievedDate || b.issuedAt) || parseSeqNum(b.certId) - parseSeqNum(a.certId))
    .map(c => ({
      verificationId: c.verificationId,
      recipientUid: c.recipientUid,
      recipientName: c.recipientName,
      collegeOrg: c.collegeOrg || 'InteractUp',
      eventId: c.eventId || null,
      eventName: c.eventName,
      position: c.position,
      category: c.category || 'Streak Arena',
      achievedDate: c.achievedDate,
      status: 'active',
      issuedAt: c.issuedAt
    }));

  return {
    ok: true,
    meta: {
      maxBlocks: meta.maxBlocks,
      mintedCount: meta.mintedCount,
      availableSlots: Math.max(0, meta.maxBlocks - meta.mintedCount),
      capacityReached: meta.mintedCount >= meta.maxBlocks,
      totalEventsConducted: meta.totalEventsConducted,
      version: meta.version
    },
    blocks,
    leaderboard,
    directory,
    recentCaptures,
    upcomingEvents,
    publicCertificates
  };
}

async function verifyCertificatePublic(store, rawVerificationId) {
  const verificationId = sanitizeText(rawVerificationId, 64).toUpperCase();
  if (!verificationId) {
    throw new HttpError(400, 'missing_verification_id', 'verificationId is required.');
  }
  const matches = await store.listDocs('arena_certificates', [['verificationId', '==', verificationId]]);
  if (!matches.length) {
    throw new HttpError(404, 'certificate_not_found', 'Certificate verification ID not found.');
  }
  const cert = matches[0].data;
  return {
    ok: true,
    certificate: {
      verificationId: cert.verificationId,
      recipientName: cert.recipientName,
      collegeOrg: cert.collegeOrg,
      eventName: cert.eventName,
      position: cert.position,
      category: cert.category,
      achievedDate: cert.achievedDate,
      status: cert.status,
      revokeReason: cert.status === 'revoked' ? (cert.revokeReason || 'Revoked by administrator') : null,
      issuedAt: cert.issuedAt
    }
  };
}

async function buildPlayerDashboard(store, decoded) {
  const uid = decoded.uid;
  const isAdmin = isAdminDecodedToken(decoded);
  const [playerDocs, certDocs, chAsChallenger, chAsOpponent, mAsChallenger, mAsOpponent, notifDocs, historyDocs] = await Promise.all([
    store.listDocs('arena_players'),
    store.listDocs('arena_certificates', [['recipientUid', '==', uid]]),
    store.listDocs('arena_challenges', [['challengerUid', '==', uid]]),
    store.listDocs('arena_challenges', [['opponentUid', '==', uid]]),
    store.listDocs('arena_matches', [['challengerUid', '==', uid]]),
    store.listDocs('arena_matches', [['opponentUid', '==', uid]]),
    store.listDocs('arena_notifications', [['recipientUid', '==', uid]]),
    store.listDocs('arena_block_history')
  ]);

  const players = playerDocs.map(d => d.data).filter(Boolean);
  const playerMap = new Map(players.map(p => [p.uid, p]));
  const self = playerMap.get(uid) || null;

  if (self && self.accountStatus === 'locked') {
    throw new HttpError(403, 'account_locked', 'Your Arena account is locked by an administrator.');
  }

  const { rankByUid } = computeLeaderboard(players);
  const officialRank = rankByUid.get(uid) ?? null;

  const certificates = certDocs
    .map(d => d.data)
    .filter(Boolean)
    .sort((a, b) => compareIsoDesc(a.issuedAt, b.issuedAt) || parseSeqNum(b.certId) - parseSeqNum(a.certId));

  const challengeMap = new Map();
  for (const d of [...chAsChallenger, ...chAsOpponent]) {
    if (d.data) challengeMap.set(d.id, d.data);
  }
  const challenges = [...challengeMap.values()]
    .sort((a, b) => compareIsoDesc(a.createdAt, b.createdAt) || parseSeqNum(b.challengeId) - parseSeqNum(a.challengeId))
    .map(c => ({
      ...c,
      challengerName: playerMap.get(c.challengerUid)?.name || c.challengerUid,
      opponentName: playerMap.get(c.opponentUid)?.name || c.opponentUid
    }));

  const matchMap = new Map();
  for (const d of [...mAsChallenger, ...mAsOpponent]) {
    if (d.data) matchMap.set(d.id, d.data);
  }
  const matches = [...matchMap.values()]
    .sort((a, b) => compareIsoDesc(a.createdAt, b.createdAt) || parseSeqNum(b.matchId) - parseSeqNum(a.matchId))
    .map(m => ({
      ...m,
      challengerName: playerMap.get(m.challengerUid)?.name || m.challengerUid,
      opponentName: playerMap.get(m.opponentUid)?.name || m.opponentUid
    }));

  const notifications = notifDocs
    .map(d => d.data)
    .filter(Boolean)
    .sort((a, b) => compareIsoDesc(a.createdAt, b.createdAt) || parseSeqNum(b.notifId) - parseSeqNum(a.notifId))
    .slice(0, 40);

  const unreadCount = notifications.filter(n => !n.read).length;

  const recentActivity = historyDocs
    .map(d => d.data)
    .filter(h => h && (h.toUid === uid || h.fromUid === uid))
    .sort((a, b) => parseSeqNum(b.historyId) - parseSeqNum(a.historyId) || compareIsoDesc(a.createdAt, b.createdAt))
    .slice(0, 25)
    .map(h => ({
      ...h,
      fromName: h.fromUid ? (playerMap.get(h.fromUid)?.name || h.fromUid) : null,
      toName: playerMap.get(h.toUid)?.name || h.toUid
    }));

  return {
    ok: true,
    role: isAdmin ? 'admin' : 'player',
    player: sanitizeSelfPlayer(self),
    officialRank,
    certificates,
    challenges,
    matches,
    notifications,
    unreadCount,
    recentActivity
  };
}

async function buildAdminDashboard(store) {
  const [metaRaw, playerDocs, eventDocs, challengeDocs, matchDocs, certDocs, auditDocs, shardDocs] = await Promise.all([
    store.getDoc('arena_meta', 'global'),
    store.listDocs('arena_players'),
    store.listDocs('arena_events'),
    store.listDocs('arena_challenges'),
    store.listDocs('arena_matches'),
    store.listDocs('arena_certificates'),
    store.listDocs('arena_audit_logs'),
    store.listDocs('arena_block_shards')
  ]);

  const meta = ensureMeta(metaRaw);
  const players = playerDocs.map(d => d.data).filter(Boolean);
  const playerMap = new Map(players.map(p => [p.uid, p]));
  const { rankByUid } = computeLeaderboard(players);

  const playersOut = players
    .map(p => ({
      ...sanitizeSelfPlayer(p),
      officialRank: rankByUid.get(p.uid) ?? null
    }))
    .sort((a, b) => {
      if (a.officialRank !== null && b.officialRank !== null) return a.officialRank - b.officialRank;
      if (a.officialRank !== null) return -1;
      if (b.officialRank !== null) return 1;
      return String(a.name || '').localeCompare(String(b.name || ''));
    });

  const events = eventDocs
    .map(d => d.data)
    .filter(Boolean)
    .sort((a, b) => compareIsoDesc(a.createdAt, b.createdAt) || parseSeqNum(b.eventId) - parseSeqNum(a.eventId))
    .map(e => ({
      ...e,
      winnerName: e.winnerUid ? (playerMap.get(e.winnerUid)?.name || e.winnerUid) : null
    }));

  const challenges = challengeDocs
    .map(d => d.data)
    .filter(Boolean)
    .sort((a, b) => compareIsoDesc(a.createdAt, b.createdAt) || parseSeqNum(b.challengeId) - parseSeqNum(a.challengeId))
    .map(c => ({
      ...c,
      challengerName: playerMap.get(c.challengerUid)?.name || c.challengerUid,
      opponentName: playerMap.get(c.opponentUid)?.name || c.opponentUid
    }));

  const matches = matchDocs
    .map(d => d.data)
    .filter(Boolean)
    .sort((a, b) => compareIsoDesc(a.createdAt, b.createdAt) || parseSeqNum(b.matchId) - parseSeqNum(a.matchId))
    .map(m => ({
      ...m,
      challengerName: playerMap.get(m.challengerUid)?.name || m.challengerUid,
      opponentName: playerMap.get(m.opponentUid)?.name || m.opponentUid,
      winnerName: m.winnerUid ? (playerMap.get(m.winnerUid)?.name || m.winnerUid) : null
    }));

  const certificates = certDocs
    .map(d => d.data)
    .filter(Boolean)
    .sort((a, b) => compareIsoDesc(a.issuedAt, b.issuedAt) || parseSeqNum(b.certId) - parseSeqNum(a.certId));

  const auditLogs = auditDocs
    .map(d => d.data)
    .filter(Boolean)
    .sort((a, b) => parseSeqNum(b.auditId) - parseSeqNum(a.auditId) || compareIsoDesc(a.createdAt, b.createdAt))
    .slice(0, 150);

  const blocks = [];
  for (const sd of shardDocs) {
    const map = (sd.data && sd.data.blocks) || {};
    for (const entry of Object.values(map)) {
      if (!entry) continue;
      blocks.push({
        seq: entry.s,
        blockId: entry.id,
        ownerUid: entry.o,
        ownerName: playerMap.get(entry.o)?.name || entry.o,
        mintedByUid: entry.m,
        eventId: entry.e,
        eventName: entry.en,
        transferCount: entry.tc || 0,
        mintedAt: entry.ma,
        lastTransferAt: entry.lt || null
      });
    }
  }
  blocks.sort((a, b) => a.seq - b.seq);

  return {
    ok: true,
    metrics: {
      maxBlocks: meta.maxBlocks,
      mintedCount: meta.mintedCount,
      availableSlots: Math.max(0, meta.maxBlocks - meta.mintedCount),
      capacityReached: meta.mintedCount >= meta.maxBlocks,
      activePlayers: players.filter(p => p.accountStatus === 'active').length,
      zeroBlockPlayers: players.filter(p => (p.blocksOwned || 0) === 0 && p.accountStatus === 'active').length,
      totalEventsConducted: meta.totalEventsConducted,
      totalChallengesPending: challenges.filter(c => c.status === 'pending').length,
      totalMatchesScheduled: matches.filter(m => m.status === 'scheduled').length,
      totalCertificatesIssued: certificates.length,
      activeCertificates: certificates.filter(c => c.status === 'active').length,
      revokedCertificates: certificates.filter(c => c.status === 'revoked').length,
      version: meta.version
    },
    events,
    challenges,
    matches,
    certificates,
    players: playersOut,
    blocks,
    auditLogs,
    customCategories: Array.isArray(meta.customCategories) ? meta.customCategories : []
  };
}

// ============================================================================
// PLAYER AUTH / ACTIVATION / PROFILE MUTATIONS
// ============================================================================
async function registerPlayer(store, decoded, body) {
  const uid = decoded.uid;
  const email = decoded.email ? validateEmail(decoded.email) : '';
  const idempotencyKey = body.idempotencyKey;
  const nameInput = sanitizeText(body.name || decoded.name || (email ? email.split('@')[0] : 'Player'), 80);
  const collegeOrgInput = sanitizeText(body.collegeOrg || 'Independent Chapter', 100);
  const bioInput = sanitizeText(body.bio || '', 300);
  const linkedinUrlInput = body.linkedinUrl ? validateSafeHttpsUrl(body.linkedinUrl, { fieldName: 'linkedinUrl' }) : '';
  const avatarUrlInput = body.avatarUrl ? validateAvatarUrl(body.avatarUrl) : '';
  const accentColorInput = body.accentColor ? sanitizeText(body.accentColor, 20) : '';

  return runIdempotentTx(store, uid, 'register', idempotencyKey, async (tx) => {
    const existing = await tx.getDoc('arena_players', uid);
    if (existing) {
      if (existing.accountStatus === 'locked') {
        throw new HttpError(403, 'account_locked', 'Your Arena account is locked by an administrator.');
      }
      return {
        statusCode: 200,
        responseBody: { ok: true, mode: 'existing', player: sanitizeSelfPlayer(existing) }
      };
    }

    const meta = ensureMeta(await tx.getDoc('arena_meta', 'global'));
    const seedNum = meta.nextPlayerSeq++;
    const role = isAdminDecodedToken(decoded) ? 'admin' : 'player';
    const player = makePlayerRecord({
      uid,
      email,
      name: nameInput,
      collegeOrg: collegeOrgInput,
      bio: bioInput,
      linkedinUrl: linkedinUrlInput,
      avatarUrl: avatarUrlInput,
      role,
      accountStatus: 'active',
      seedNum,
      accentColor: accentColorInput
    });

    const audit = makeAuditDoc(meta, {
      actorUid: uid,
      actorRole: role,
      action: 'register_player',
      targetType: 'player',
      targetId: uid,
      summary: `Registered active player profile for ${player.name}`,
      idempotencyKey
    });
    meta.version += 1;
    meta.updatedAt = nowIso();

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_players', uid, player);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return {
      statusCode: 201,
      responseBody: { ok: true, mode: 'created', player: sanitizeSelfPlayer(player) }
    };
  }, {
    email,
    name: nameInput,
    collegeOrg: collegeOrgInput,
    bio: bioInput,
    linkedinUrl: linkedinUrlInput,
    avatarHash: avatarUrlInput ? sha256Hex(avatarUrlInput) : '',
    accentColor: accentColorInput
  });
}

async function updatePlayerProfile(store, decoded, body) {
  const uid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const reqPayload = {
    name: body.name !== undefined ? sanitizeText(body.name, 80) : undefined,
    collegeOrg: body.collegeOrg !== undefined ? sanitizeText(body.collegeOrg, 100) : undefined,
    bio: body.bio !== undefined ? sanitizeText(body.bio, 300) : undefined,
    linkedinUrl: body.linkedinUrl !== undefined ? validateSafeHttpsUrl(body.linkedinUrl, { allowEmpty: true, fieldName: 'linkedinUrl' }) : undefined,
    avatarUrl: body.avatarUrl !== undefined ? sha256Hex(validateAvatarUrl(body.avatarUrl)) : undefined
  };

  return runIdempotentTx(store, uid, 'update_profile', idempotencyKey, async (tx) => {
    const player = await tx.getDoc('arena_players', uid);
    if (!player) {
      throw new HttpError(404, 'player_not_found', 'Player profile not found.');
    }
    if (player.accountStatus === 'locked') {
      throw new HttpError(403, 'account_locked', 'Account is locked.');
    }
    if (player.accountStatus !== 'active') {
      throw new HttpError(403, 'account_not_active', 'Account is not active.');
    }

    const next = { ...player };
    if (reqPayload.name !== undefined) {
      if (!reqPayload.name) throw new HttpError(400, 'invalid_name', 'Name cannot be empty.');
      next.name = reqPayload.name;
      next.badgeCode = makeBadgeCode(reqPayload.name);
    }
    if (reqPayload.collegeOrg !== undefined) {
      if (!reqPayload.collegeOrg) throw new HttpError(400, 'invalid_college', 'College/Org cannot be empty.');
      next.collegeOrg = reqPayload.collegeOrg;
    }
    if (reqPayload.bio !== undefined) {
      next.bio = reqPayload.bio;
    }
    if (reqPayload.linkedinUrl !== undefined) {
      next.linkedinUrl = reqPayload.linkedinUrl;
    }
    if (body.avatarUrl !== undefined) {
      next.avatarUrl = validateAvatarUrl(body.avatarUrl);
    }
    next.updatedAt = nowIso();

    tx.setDoc('arena_players', uid, next);
    return {
      statusCode: 200,
      responseBody: { ok: true, player: sanitizeSelfPlayer(next) }
    };
  }, reqPayload);
}

async function markNotificationsRead(store, decoded, body) {
  const uid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const notifIdsNormalized = Array.isArray(body.notifIds) ? body.notifIds.map(String).sort() : null;

  return runIdempotentTx(store, uid, 'mark_notifications_read', idempotencyKey, async (tx) => {
    const notifs = await tx.listDocs('arena_notifications', [['recipientUid', '==', uid]]);
    const targetIds = notifIdsNormalized ? new Set(notifIdsNormalized) : null;
    let updated = 0;

    for (const nd of notifs) {
      const n = nd.data;
      if (!n || n.read) continue;
      if (targetIds && !targetIds.has(n.notifId)) continue;
      tx.updateDoc('arena_notifications', nd.id, { read: true });
      updated += 1;
    }

    return {
      statusCode: 200,
      responseBody: { ok: true, updatedCount: updated }
    };
  }, { notifIds: notifIdsNormalized });
}

async function migrateProvisionalEntitiesTx(tx, { provUid, uid, name, collegeOrg, ts }) {
  if (!provUid || provUid === uid) return null;
  const provPlayer = await tx.getDoc('arena_players', provUid);
  const [
    provOwnedBlocks,
    provMintedBlocks,
    provCerts,
    provEventsWinner,
    provAllEvents,
    provNotifs,
    provHistoryTo,
    provHistoryFrom
  ] = await Promise.all([
    tx.listDocs('arena_blocks', [['currentOwnerUid', '==', provUid]]),
    tx.listDocs('arena_blocks', [['mintedByUid', '==', provUid]]),
    tx.listDocs('arena_certificates', [['recipientUid', '==', provUid]]),
    tx.listDocs('arena_events', [['winnerUid', '==', provUid]]),
    tx.listDocs('arena_events'),
    tx.listDocs('arena_notifications', [['recipientUid', '==', provUid]]),
    tx.listDocs('arena_block_history', [['toUid', '==', provUid]]),
    tx.listDocs('arena_block_history', [['fromUid', '==', provUid]])
  ]);

  const shardIds = new Set();
  for (const bd of [...provOwnedBlocks, ...provMintedBlocks]) {
    if (bd.data && bd.data.seq) shardIds.add(getShardId(bd.data.seq));
  }
  const shardMap = new Map();
  for (const sid of shardIds) {
    const sd = await tx.getDoc('arena_block_shards', sid);
    if (sd) shardMap.set(sid, sd);
  }

  return {
    provPlayer,
    applyWrites() {
      const blockMerge = new Map();
      for (const bd of [...provOwnedBlocks, ...provMintedBlocks]) {
        blockMerge.set(bd.id, bd.data);
      }
      for (const [bid, bData] of blockMerge.entries()) {
        const updatedBlock = { ...bData };
        if (updatedBlock.currentOwnerUid === provUid) updatedBlock.currentOwnerUid = uid;
        if (updatedBlock.mintedByUid === provUid) updatedBlock.mintedByUid = uid;
        if (updatedBlock.previousOwnerUid === provUid) updatedBlock.previousOwnerUid = uid;
        if (Array.isArray(updatedBlock.priorOwnerUids)) {
          updatedBlock.priorOwnerUids = updatedBlock.priorOwnerUids.map(x => (x === provUid ? uid : x));
        }
        tx.setDoc('arena_blocks', bid, updatedBlock);

        const sid = getShardId(updatedBlock.seq);
        const sd = shardMap.get(sid);
        if (sd && sd.blocks && sd.blocks[String(updatedBlock.seq)]) {
          const entry = sd.blocks[String(updatedBlock.seq)];
          if (entry.o === provUid) entry.o = uid;
          if (entry.m === provUid) entry.m = uid;
        }
      }
      for (const [sid, sd] of shardMap.entries()) {
        tx.setDoc('arena_block_shards', sid, sd);
      }
      for (const cd of provCerts) {
        tx.updateDoc('arena_certificates', cd.id, {
          recipientUid: uid,
          recipientName: name,
          collegeOrg,
          updatedAt: ts
        });
      }
      const eventMerge = new Map();
      for (const ed of provEventsWinner) eventMerge.set(ed.id, ed.data);
      for (const ed of provAllEvents) {
        if (ed.data && Array.isArray(ed.data.participantUids) && ed.data.participantUids.includes(provUid)) {
          eventMerge.set(ed.id, ed.data);
        }
      }
      for (const [eid, eData] of eventMerge.entries()) {
        const patch = { updatedAt: ts };
        if (eData.winnerUid === provUid) patch.winnerUid = uid;
        if (Array.isArray(eData.participantUids) && eData.participantUids.includes(provUid)) {
          patch.participantUids = [...new Set(eData.participantUids.map(p => (p === provUid ? uid : p)))];
        }
        tx.updateDoc('arena_events', eid, patch);
      }
      for (const nd of provNotifs) {
        tx.updateDoc('arena_notifications', nd.id, { recipientUid: uid });
      }
      const histMerge = new Map();
      for (const hd of [...provHistoryTo, ...provHistoryFrom]) {
        histMerge.set(hd.id, hd.data);
      }
      for (const [hid, hData] of histMerge.entries()) {
        const patch = {};
        if (hData.toUid === provUid) patch.toUid = uid;
        if (hData.fromUid === provUid) patch.fromUid = uid;
        tx.updateDoc('arena_block_history', hid, patch);
      }
      if (provPlayer) {
        tx.deleteDoc('arena_players', provUid);
      }
    }
  };
}

async function activatePlayerWithCode(store, authAdmin, body) {
  if (!authAdmin) {
    throw new HttpError(503, 'not_configured', 'Authentication service unavailable.');
  }
  const rawCode = sanitizeText(body.activationCode, 64).toUpperCase();
  if (!rawCode) {
    throw new HttpError(400, 'invalid_activation_code', 'Activation code is required.');
  }
  const email = validateEmail(body.email);
  const tempPassword = typeof body.tempPassword === 'string' ? body.tempPassword : '';
  const suppliedPassword = typeof body.password === 'string' ? body.password : '';
  if (suppliedPassword && (suppliedPassword.length < 8 || suppliedPassword.length > 256)) {
    throw new HttpError(400, 'weak_password', 'Password must be between 8 and 256 characters.');
  }
  const name = sanitizeText(body.name, 80);
  const collegeOrg = sanitizeText(body.collegeOrg || '', 100);
  if (!name) {
    throw new HttpError(400, 'missing_profile_fields', 'Full name is required.');
  }
  const bio = sanitizeText(body.bio || '', 300);
  const linkedinUrl = body.linkedinUrl ? validateSafeHttpsUrl(body.linkedinUrl, { allowEmpty: true, fieldName: 'linkedinUrl' }) : '';

  const codeHash = sha256Hex(rawCode);
  const redeemingToken = crypto.randomBytes(16).toString('hex');

  // Check if email already belongs to a locked/active player or an existing Firebase Auth user.
  // NEVER overwrite an existing Firebase Auth user's password via unauthenticated activation.
  const existingByEmail = await store.listDocs('arena_players', [['email', '==', email]]);
  if (existingByEmail.some(d => d.data && d.data.accountStatus === 'locked')) {
    throw new HttpError(403, 'account_locked', 'This account is locked by an administrator.');
  }
  if (existingByEmail.some(d => d.data && d.data.accountStatus === 'active')) {
    throw new HttpError(409, 'email_already_active', 'An active Arena account already exists for this email.');
  }

  let existingAuthUser = null;
  try {
    existingAuthUser = await authAdmin.getUserByEmail(email);
  } catch (err) {
    if (!err || err.code !== 'auth/user-not-found') {
      throw err;
    }
  }
  if (existingAuthUser) {
    throw new HttpError(
      409,
      'email_already_registered',
      'An account with this email already exists. Please sign in with your existing password and redeem your code from your portal.'
    );
  }

  // Step 1: Atomically reserve the unused activation code BEFORE creating a Firebase Auth user
  let requirePasswordChangeAfterLogin = false;
  let effectiveAuthPassword = suppliedPassword;
  await store.runTransaction(async (tx) => {
    const codeDoc = await tx.getDoc('arena_activation_codes', codeHash);
    if (!codeDoc || codeDoc.status !== 'unused') {
      throw new HttpError(400, 'invalid_activation_code', 'Activation code is invalid or already used.');
    }
    if (codeDoc.expiresAt && new Date(codeDoc.expiresAt).getTime() <= Date.now()) {
      throw new HttpError(400, 'expired_activation_code', 'Activation code has expired.');
    }
    if (codeDoc.email && codeDoc.email.toLowerCase() !== email) {
      throw new HttpError(403, 'email_mismatch', 'This activation code is bound to a different email address.');
    }
    if (codeDoc.tempPasswordHash && codeDoc.tempPasswordSalt) {
      if (!tempPassword || !verifyTempPassword(tempPassword, codeDoc.tempPasswordSalt, codeDoc.tempPasswordHash)) {
        throw new HttpError(403, 'invalid_temp_password', 'Temporary password does not match the one issued by Admin.');
      }
      if (!suppliedPassword) {
        effectiveAuthPassword = tempPassword;
        requirePasswordChangeAfterLogin = true;
      }
    } else if (!suppliedPassword) {
      throw new HttpError(400, 'weak_password', 'Password must be between 8 and 256 characters.');
    }
    if (codeDoc.playerUid) {
      const targetPlayer = await tx.getDoc('arena_players', codeDoc.playerUid);
      if (targetPlayer && targetPlayer.accountStatus === 'locked') {
        throw new HttpError(403, 'account_locked', 'This account is locked by an administrator.');
      }
      if (!targetPlayer || targetPlayer.accountStatus !== 'pending_activation') {
        throw new HttpError(409, 'player_already_active', 'This provisional profile has already been activated or removed.');
      }
    }
    tx.updateDoc('arena_activation_codes', codeHash, {
      status: 'redeeming',
      redeemingStartedAt: nowIso(),
      redeemingToken
    });
  });

  const password = effectiveAuthPassword;

  const releaseCodeReservation = async () => {
    await store.runTransaction(async (tx) => {
      const codeDoc = await tx.getDoc('arena_activation_codes', codeHash);
      if (codeDoc && codeDoc.status === 'redeeming' && codeDoc.redeemingToken === redeemingToken) {
        tx.updateDoc('arena_activation_codes', codeHash, {
          status: 'unused',
          redeemingStartedAt: null,
          redeemingToken: null
        });
      }
    }).catch(() => {});
  };

  let uid = null;
  try {
    const created = await authAdmin.createUser({ email, password, displayName: name });
    uid = created.uid;
  } catch (authErr) {
    await releaseCodeReservation();
    if (authErr && authErr.code === 'auth/email-already-exists') {
      throw new HttpError(409, 'email_already_registered', 'An account with this email already exists.');
    }
    throw authErr;
  }

  try {
    const txOut = await store.runTransaction(async (tx) => {
      const codeDoc = await tx.getDoc('arena_activation_codes', codeHash);
      if (!codeDoc || codeDoc.status !== 'redeeming' || codeDoc.redeemingToken !== redeemingToken) {
        throw new HttpError(409, 'invalid_activation_code', 'Activation code reservation lost.');
      }

      const meta = ensureMeta(await tx.getDoc('arena_meta', 'global'));
      const existingSelf = await tx.getDoc('arena_players', uid);
      if (existingSelf && existingSelf.accountStatus === 'locked') {
        throw new HttpError(403, 'account_locked', 'Account is locked.');
      }
      if (existingSelf && existingSelf.accountStatus === 'active') {
        throw new HttpError(409, 'email_already_active', 'Account already active.');
      }

      const provUid = codeDoc.playerUid && codeDoc.playerUid !== uid ? codeDoc.playerUid : null;
      const ts = nowIso();
      const [migration, provAllCodes] = await Promise.all([
        migrateProvisionalEntitiesTx(tx, {
          provUid,
          uid,
          name,
          collegeOrg,
          ts
        }),
        provUid ? tx.listDocs('arena_activation_codes', [['playerUid', '==', provUid]]) : Promise.resolve([])
      ]);

      const provPlayer = migration ? migration.provPlayer : null;
      if (provPlayer && provPlayer.accountStatus === 'locked') {
        throw new HttpError(403, 'account_locked', 'This account is locked by an administrator.');
      }
      if (provUid && (!provPlayer || provPlayer.accountStatus !== 'pending_activation')) {
        throw new HttpError(409, 'player_already_active', 'Provisional profile already activated or removed.');
      }
      const seedNum = meta.nextPlayerSeq++;
      const basePlayer = provPlayer
        ? {
            ...provPlayer,
            uid,
            email,
            name,
            collegeOrg,
            bio: bio || provPlayer.bio || '',
            linkedinUrl: linkedinUrl || provPlayer.linkedinUrl || '',
            badgeCode: makeBadgeCode(name),
            accountStatus: 'active',
            role: 'player',
            hasTempPassword: requirePasswordChangeAfterLogin,
            mustChangePassword: requirePasswordChangeAfterLogin,
            passwordUpdatedAt: requirePasswordChangeAfterLogin ? null : ts,
            updatedAt: ts
          }
        : makePlayerRecord({
            uid,
            email,
            name,
            collegeOrg,
            bio,
            linkedinUrl,
            role: 'player',
            accountStatus: 'active',
            seedNum
          });
      if (!provPlayer) {
        basePlayer.hasTempPassword = requirePasswordChangeAfterLogin;
        basePlayer.mustChangePassword = requirePasswordChangeAfterLogin;
        basePlayer.passwordUpdatedAt = requirePasswordChangeAfterLogin ? null : ts;
      }

      if (migration) migration.applyWrites();

      const audit = makeAuditDoc(meta, {
        actorUid: uid,
        actorRole: 'player',
        action: 'activate_account',
        targetType: 'player',
        targetId: uid,
        summary: `Activated Arena account for ${name}`,
        details: { migratedProvisionalUid: provUid || null }
      });

      meta.version += 1;
      meta.updatedAt = ts;

      tx.setDoc('arena_meta', 'global', meta);
      tx.setDoc('arena_players', uid, basePlayer);
      tx.updateDoc('arena_activation_codes', codeHash, {
        status: 'redeemed',
        redeemedByUid: uid,
        redeemedAt: ts,
        redeemingToken: null,
        tempPasswordHash: null,
        tempPasswordSalt: null
      });
      for (const pc of provAllCodes) {
        if (pc.id !== codeHash && pc.data && (pc.data.status === 'unused' || pc.data.status === 'redeeming')) {
          tx.updateDoc('arena_activation_codes', pc.id, {
            status: 'revoked',
            revokedAt: ts,
            revokedReason: 'Account activated using another certificate code',
            tempPasswordHash: null,
            tempPasswordSalt: null
          });
        }
      }
      tx.setDoc('arena_audit_logs', audit.auditId, audit);

      return { ok: true, uid, email, mustChangePassword: requirePasswordChangeAfterLogin, player: sanitizeSelfPlayer(basePlayer) };
    });

    return txOut;
  } catch (err) {
    if (uid && typeof authAdmin.deleteUser === 'function') {
      await authAdmin.deleteUser(uid).catch(() => {});
    }
    await releaseCodeReservation();
    throw err;
  }
}

async function redeemActivationCodeAuthenticated(store, decoded, body) {
  const uid = decoded.uid;
  const email = decoded.email ? validateEmail(decoded.email) : '';
  const rawCode = sanitizeText(body.activationCode, 64).toUpperCase();
  const idempotencyKey = body.idempotencyKey;
  if (!rawCode) {
    throw new HttpError(400, 'invalid_activation_code', 'Activation code is required.');
  }
  const codeHash = sha256Hex(rawCode);
  const reqName = body.name ? sanitizeText(body.name, 80) : '';
  const reqCollegeOrg = body.collegeOrg ? sanitizeText(body.collegeOrg, 100) : '';

  return runIdempotentTx(store, uid, 'redeem_activation_code', idempotencyKey, async (tx, cleanKey) => {
    const [metaRaw, codeDoc, existingSelf] = await Promise.all([
      tx.getDoc('arena_meta', 'global'),
      tx.getDoc('arena_activation_codes', codeHash),
      tx.getDoc('arena_players', uid)
    ]);

    if (existingSelf && existingSelf.accountStatus === 'locked') {
      throw new HttpError(403, 'account_locked', 'Your Arena account is locked.');
    }
    if (!codeDoc || codeDoc.status !== 'unused') {
      throw new HttpError(400, 'invalid_activation_code', 'Activation code is invalid or already used.');
    }
    if (codeDoc.expiresAt && new Date(codeDoc.expiresAt).getTime() <= Date.now()) {
      throw new HttpError(400, 'expired_activation_code', 'Activation code has expired.');
    }
    if (codeDoc.email && codeDoc.email.toLowerCase() !== email) {
      throw new HttpError(403, 'email_mismatch', 'This activation code is bound to a different email address.');
    }
    if (codeDoc.tempPasswordHash && codeDoc.tempPasswordSalt) {
      const tempPassword = typeof body.tempPassword === 'string' ? body.tempPassword : '';
      if (!tempPassword || !verifyTempPassword(tempPassword, codeDoc.tempPasswordSalt, codeDoc.tempPasswordHash)) {
        throw new HttpError(403, 'invalid_temp_password', 'Temporary password does not match the one issued by Admin.');
      }
    }

    const meta = ensureMeta(metaRaw);
    const ts = nowIso();
    const provUid = codeDoc.playerUid && codeDoc.playerUid !== uid ? codeDoc.playerUid : null;
    const name = sanitizeText(reqName || existingSelf?.name || codeDoc.name || decoded.name || 'Player', 80);
    const collegeOrg = sanitizeText(reqCollegeOrg || existingSelf?.collegeOrg || codeDoc.collegeOrg || 'Independent Chapter', 100);

    const [migration, provAllCodes] = await Promise.all([
      migrateProvisionalEntitiesTx(tx, {
        provUid,
        uid,
        name,
        collegeOrg,
        ts
      }),
      provUid ? tx.listDocs('arena_activation_codes', [['playerUid', '==', provUid]]) : Promise.resolve([])
    ]);
    const provPlayer = migration ? migration.provPlayer : null;
    if (provPlayer && provPlayer.accountStatus === 'locked') {
      throw new HttpError(403, 'account_locked', 'This provisional Arena account is locked.');
    }
    if (provUid && (!provPlayer || provPlayer.accountStatus !== 'pending_activation')) {
      throw new HttpError(409, 'player_already_active', 'This provisional profile has already been activated or removed.');
    }
    const role = isAdminDecodedToken(decoded) ? 'admin' : (existingSelf?.role || 'player');

    const mergedDefeated = existingSelf
      ? [...new Set([
          ...(Array.isArray(existingSelf.defeatedOpponentUids) ? existingSelf.defeatedOpponentUids : []),
          ...(Array.isArray(provPlayer?.defeatedOpponentUids) ? provPlayer.defeatedOpponentUids : [])
        ])]
      : [];

    const mergedPlayer = existingSelf
      ? {
          ...existingSelf,
          email: existingSelf.email || email,
          name,
          collegeOrg,
          badgeCode: makeBadgeCode(name),
          accountStatus: 'active',
          role,
          blocksOwned: (existingSelf.blocksOwned || 0) + (provPlayer?.blocksOwned || 0),
          centralEventsWon: (existingSelf.centralEventsWon || 0) + (provPlayer?.centralEventsWon || 0),
          challengeVictories: (existingSelf.challengeVictories || 0) + (provPlayer?.challengeVictories || 0),
          matchesPlayed: (existingSelf.matchesPlayed || 0) + (provPlayer?.matchesPlayed || 0),
          defeatedOpponentUids: mergedDefeated,
          uniqueOpponentsDefeated: mergedDefeated.length,
          blocksCaptured: (existingSelf.blocksCaptured || 0) + (provPlayer?.blocksCaptured || 0),
          blocksLost: (existingSelf.blocksLost || 0) + (provPlayer?.blocksLost || 0),
          enteredLeaderboard: Boolean(existingSelf.enteredLeaderboard || provPlayer?.enteredLeaderboard),
          updatedAt: ts
        }
      : provPlayer
        ? {
            ...provPlayer,
            uid,
            email,
            name,
            collegeOrg,
            badgeCode: makeBadgeCode(name),
            accountStatus: 'active',
            role,
            updatedAt: ts
          }
        : makePlayerRecord({
            uid,
            email,
            name,
            collegeOrg,
            role,
            accountStatus: 'active',
            seedNum: meta.nextPlayerSeq++
          });

    if (migration) migration.applyWrites();

    const audit = makeAuditDoc(meta, {
      actorUid: uid,
      actorRole: role,
      action: 'redeem_activation_code',
      targetType: 'player',
      targetId: uid,
      summary: `Redeemed activation code for ${name}`,
      details: { migratedProvisionalUid: provUid || null },
      idempotencyKey: cleanKey
    });

    meta.version += 1;
    meta.updatedAt = ts;

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_players', uid, mergedPlayer);
    tx.updateDoc('arena_activation_codes', codeHash, {
      status: 'redeemed',
      redeemedByUid: uid,
      redeemedAt: ts,
      tempPasswordHash: null,
      tempPasswordSalt: null
    });
    for (const pc of provAllCodes) {
      if (pc.id !== codeHash && pc.data && (pc.data.status === 'unused' || pc.data.status === 'redeeming')) {
        tx.updateDoc('arena_activation_codes', pc.id, {
          status: 'revoked',
          revokedAt: ts,
          revokedReason: 'Account activated using another certificate code',
          tempPasswordHash: null,
          tempPasswordSalt: null
        });
      }
    }
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return {
      statusCode: 200,
      responseBody: { ok: true, uid, email, player: sanitizeSelfPlayer(mergedPlayer) }
    };
  }, { codeHash, name: reqName, collegeOrg: reqCollegeOrg });
}

// ============================================================================
// CHALLENGE MUTATIONS (PLAYER)
// ============================================================================
async function createChallenge(store, decoded, body) {
  const uid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const opponentUid = sanitizeText(body.opponentUid, 128);
  const format = sanitizeText(body.format || 'Debate', 40);
  const message = sanitizeText(body.message || '', 400);
  const targetBlockSeq = parseBlockSeqInput(body.targetBlockSeq);

  if (!opponentUid) {
    throw new HttpError(400, 'missing_opponent', 'opponentUid is required.');
  }
  if (opponentUid === uid) {
    throw new HttpError(400, 'cannot_challenge_self', 'You cannot challenge yourself.');
  }
  if (!format || format.length < 2) {
    throw new HttpError(400, 'invalid_format', 'Challenge format must be at least 2 characters.');
  }

  const pairKey = sha256Hex(JSON.stringify([uid, opponentUid].sort()));

  return runIdempotentTx(store, uid, 'create_challenge', idempotencyKey, async (tx, cleanKey) => {
    const [metaRaw, challenger, opponent, pairChallenges, targetBlock] = await Promise.all([
      tx.getDoc('arena_meta', 'global'),
      tx.getDoc('arena_players', uid),
      tx.getDoc('arena_players', opponentUid),
      tx.listDocs('arena_challenges', [['pairKey', '==', pairKey]]),
      targetBlockSeq ? tx.getDoc('arena_blocks', formatBlockDocId(targetBlockSeq)) : Promise.resolve(null)
    ]);

    if (!challenger || challenger.accountStatus !== 'active') {
      throw new HttpError(403, 'challenger_not_active', 'Your Arena profile must be active to issue challenges.');
    }
    if (!opponent || opponent.accountStatus !== 'active') {
      throw new HttpError(404, 'opponent_not_active', 'Selected opponent is not an active player.');
    }
    if (targetBlockSeq !== null) {
      if (!targetBlock || targetBlock.currentOwnerUid !== opponentUid) {
        throw new HttpError(400, 'invalid_target_block', 'Target block is not currently owned by the selected opponent.');
      }
    }

    const duplicate = pairChallenges.find(d => {
      const c = d.data;
      return (
        c &&
        c.challengerUid === uid &&
        c.opponentUid === opponentUid &&
        (c.targetBlockSeq || null) === (targetBlockSeq || null) &&
        ['pending', 'accepted', 'scheduled'].includes(c.status)
      );
    });
    if (duplicate) {
      throw new HttpError(409, 'duplicate_challenge', 'An open or scheduled challenge for this matchup already exists.');
    }

    const meta = ensureMeta(metaRaw);
    const chSeq = meta.nextChallengeSeq++;
    const challengeId = formatSeqId('CHL', chSeq);
    const ts = nowIso();

    const challenge = {
      challengeId,
      pairKey,
      challengerUid: uid,
      opponentUid,
      format,
      targetBlockSeq,
      message,
      status: 'pending',
      rejectionReason: null,
      matchId: null,
      respondedByUid: null,
      respondedAt: null,
      createdAt: ts,
      updatedAt: ts
    };

    const notif = makeNotifDoc(meta, {
      recipientUid: opponentUid,
      type: 'challenge_received',
      title: `New ${format} Challenge from ${challenger.name}`,
      body: targetBlockSeq
        ? `${challenger.name} challenged you for ${formatBlockId(targetBlockSeq)}.`
        : `${challenger.name} issued a 1v1 ${format} challenge.`,
      entityType: 'challenge',
      entityId: challengeId
    });

    const audit = makeAuditDoc(meta, {
      actorUid: uid,
      actorRole: challenger.role || 'player',
      action: 'create_challenge',
      targetType: 'challenge',
      targetId: challengeId,
      summary: `${challenger.name} challenged ${opponent.name} (${format})`,
      details: { opponentUid, targetBlockSeq },
      idempotencyKey: cleanKey
    });

    meta.totalChallengesPending += 1;
    meta.version += 1;
    meta.updatedAt = ts;

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_challenges', challengeId, challenge);
    tx.setDoc('arena_notifications', notif.notifId, notif);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return {
      statusCode: 201,
      responseBody: { ok: true, challenge }
    };
  }, { opponentUid, format, targetBlockSeq, message });
}

async function respondChallenge(store, decoded, body) {
  const uid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const challengeId = sanitizeText(body.challengeId, 64);
  const decision = sanitizeText(body.decision, 20).toLowerCase();

  if (!challengeId) {
    throw new HttpError(400, 'missing_challenge_id', 'challengeId is required.');
  }
  if (!['accept', 'decline', 'cancel'].includes(decision)) {
    throw new HttpError(400, 'invalid_decision', 'decision must be accept, decline, or cancel.');
  }

  return runIdempotentTx(store, uid, 'respond_challenge', idempotencyKey, async (tx, cleanKey) => {
    const [metaRaw, challenge, actor] = await Promise.all([
      tx.getDoc('arena_meta', 'global'),
      tx.getDoc('arena_challenges', challengeId),
      tx.getDoc('arena_players', uid)
    ]);

    if (!challenge) {
      throw new HttpError(404, 'challenge_not_found', 'Challenge not found.');
    }
    if (!actor || actor.accountStatus !== 'active') {
      throw new HttpError(403, 'forbidden', 'Active player account required.');
    }

    if (decision === 'accept' || decision === 'decline') {
      if (challenge.opponentUid !== uid) {
        throw new HttpError(403, 'forbidden', 'Only the challenged opponent can accept or decline.');
      }
      if (challenge.status !== 'pending') {
        throw new HttpError(409, 'invalid_challenge_state', `Challenge is already ${challenge.status}.`);
      }
    } else if (decision === 'cancel') {
      if (challenge.challengerUid !== uid) {
        throw new HttpError(403, 'forbidden', 'Only the challenger can cancel this challenge.');
      }
      if (!['pending', 'accepted'].includes(challenge.status)) {
        throw new HttpError(409, 'invalid_challenge_state', `Challenge cannot be cancelled from ${challenge.status}.`);
      }
    }

    const counterpartUid = uid === challenge.opponentUid ? challenge.challengerUid : challenge.opponentUid;
    if (decision === 'accept') {
      const counterpart = await tx.getDoc('arena_players', counterpartUid);
      if (!counterpart || counterpart.accountStatus !== 'active') {
        throw new HttpError(409, 'counterpart_not_active', 'Challenger account is no longer active.');
      }
    }

    const meta = ensureMeta(metaRaw);
    const wasPending = challenge.status === 'pending';
    const nextStatus = decision === 'accept' ? 'accepted' : decision === 'decline' ? 'declined' : 'cancelled';
    const ts = nowIso();

    const updated = {
      ...challenge,
      status: nextStatus,
      respondedByUid: uid,
      respondedAt: ts,
      updatedAt: ts
    };

    const notifType = decision === 'accept' ? 'challenge_accepted' : 'challenge_declined';
    const notif = makeNotifDoc(meta, {
      recipientUid: counterpartUid,
      type: notifType,
      title: `Challenge ${nextStatus}`,
      body: `${actor.name} ${nextStatus} challenge ${challengeId} (${challenge.format}).`,
      entityType: 'challenge',
      entityId: challengeId
    });

    const audit = makeAuditDoc(meta, {
      actorUid: uid,
      actorRole: actor.role || 'player',
      action: `challenge_${decision}`,
      targetType: 'challenge',
      targetId: challengeId,
      summary: `${actor.name} ${nextStatus} challenge ${challengeId}`,
      idempotencyKey: cleanKey
    });

    if (wasPending) {
      meta.totalChallengesPending = Math.max(0, meta.totalChallengesPending - 1);
    }
    meta.version += 1;
    meta.updatedAt = ts;

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_challenges', challengeId, updated);
    tx.setDoc('arena_notifications', notif.notifId, notif);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return {
      statusCode: 200,
      responseBody: { ok: true, challenge: updated }
    };
  }, { challengeId, decision });
}

// ============================================================================
// ADMIN MUTATIONS
// ============================================================================
async function adminCreateOrUpdateEvent(store, decoded, body, isUpdate) {
  const adminUid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const eventId = isUpdate ? sanitizeText(body.eventId, 64) : null;
  if (isUpdate && !eventId) {
    throw new HttpError(400, 'missing_event_id', 'eventId is required.');
  }

  const reqPayload = {
    isUpdate: Boolean(isUpdate),
    eventId,
    title: body.title !== undefined ? sanitizeText(body.title, 120) : undefined,
    category: body.category !== undefined ? sanitizeText(body.category, 60) : undefined,
    format: body.format !== undefined ? sanitizeText(body.format, 60) : undefined,
    eventDate: body.eventDate !== undefined ? sanitizeText(body.eventDate, 40) : undefined,
    description: body.description !== undefined ? sanitizeText(body.description, 1000) : undefined,
    status: body.status !== undefined ? sanitizeText(body.status, 24) : undefined,
    participantUids: Array.isArray(body.participantUids)
      ? [...new Set(body.participantUids.map(u => sanitizeText(u, 128)).filter(Boolean))].sort()
      : undefined
  };

  return runIdempotentTx(store, adminUid, isUpdate ? 'update_event' : 'create_event', idempotencyKey, async (tx, cleanKey) => {
    const [metaRaw, existingEvent, linkedCerts, linkedBlocks, linkedHistory] = await Promise.all([
      tx.getDoc('arena_meta', 'global'),
      isUpdate ? tx.getDoc('arena_events', eventId) : Promise.resolve(null),
      isUpdate ? tx.listDocs('arena_certificates', [['eventId', '==', eventId]]) : Promise.resolve([]),
      isUpdate ? tx.listDocs('arena_blocks', [['eventId', '==', eventId]]) : Promise.resolve([]),
      isUpdate ? tx.listDocs('arena_block_history', [['eventId', '==', eventId]]) : Promise.resolve([])
    ]);

    if (isUpdate && !existingEvent) {
      throw new HttpError(404, 'event_not_found', 'Event not found.');
    }

    const shardIds = new Set();
    for (const bd of linkedBlocks) {
      if (bd.data && bd.data.seq) shardIds.add(getShardId(bd.data.seq));
    }
    const shardReadList = [...shardIds];
    const shardDocs = shardReadList.length
      ? await Promise.all(shardReadList.map(sid => tx.getDoc('arena_block_shards', sid)))
      : [];

    const meta = ensureMeta(metaRaw);
    const ts = nowIso();
    const title = reqPayload.title !== undefined ? reqPayload.title : (existingEvent && existingEvent.title);
    if (!title) throw new HttpError(400, 'invalid_title', 'Event title is required.');

    const category = reqPayload.category !== undefined ? reqPayload.category : (existingEvent?.category || '');
    const format = reqPayload.format !== undefined ? reqPayload.format : (existingEvent?.format || '');
    const eventDate = reqPayload.eventDate !== undefined ? reqPayload.eventDate : (existingEvent?.eventDate || '');
    const description = reqPayload.description !== undefined ? reqPayload.description : (existingEvent?.description || '');
    const wasCompleted = Boolean(isUpdate && existingEvent.status === 'completed');
    let status;
    if (wasCompleted) {
      // Allow editing any detail on completed events while preserving completed status
      // so the event cannot accidentally revert to open and double-mint a block.
      status = 'completed';
    } else {
      status = reqPayload.status !== undefined && reqPayload.status !== '' ? reqPayload.status : (existingEvent?.status || 'open');
      if (!['draft', 'open', 'cancelled'].includes(status)) {
        throw new HttpError(400, 'invalid_status', 'Event status must be draft, open, or cancelled.');
      }
    }
    if (category) {
      const existingCats = Array.isArray(meta.customCategories) ? meta.customCategories : [];
      if (!existingCats.some(c => String(c).toLowerCase() === category.toLowerCase())) {
        meta.customCategories = [...existingCats, category].slice(0, 60);
      }
    }
    const participantUids = Array.isArray(body.participantUids)
      ? [...new Set(body.participantUids.map(u => sanitizeText(u, 128)).filter(Boolean))]
      : (existingEvent?.participantUids || []);

    const finalId = isUpdate ? eventId : formatSeqId('EVT', meta.nextEventSeq++);
    const eventDoc = isUpdate
      ? {
          ...existingEvent,
          title,
          category,
          format,
          eventDate,
          description,
          status,
          participantUids,
          updatedAt: ts
        }
      : {
          eventId: finalId,
          title,
          category,
          format,
          eventDate,
          description,
          status,
          participantUids,
          winnerUid: null,
          mintedBlockSeq: null,
          mintedBlockId: null,
          certificateId: null,
          declaredByUid: null,
          declaredAt: null,
          createdByUid: adminUid,
          createdAt: ts,
          updatedAt: ts
        };

    // Propagate updated title / category / eventDate to linked certificates, blocks, shards & history
    if (isUpdate) {
      const titleChanged = title !== existingEvent.title;
      const categoryChanged = category !== (existingEvent.category || '');
      const dateChanged = eventDate !== (existingEvent.eventDate || '');
      if (titleChanged || categoryChanged || dateChanged) {
        for (const cd of linkedCerts) {
          if (!cd.data) continue;
          const certPatch = { updatedAt: ts };
          if (titleChanged) certPatch.eventName = title;
          if (categoryChanged) certPatch.category = category || 'Central Event';
          if (dateChanged && eventDate) certPatch.achievedDate = eventDate;
          tx.setDoc('arena_certificates', cd.id, { ...cd.data, ...certPatch });
        }
      }
      if (titleChanged) {
        const shardMap = new Map();
        for (let i = 0; i < shardReadList.length; i++) {
          if (shardDocs[i]) {
            shardMap.set(shardReadList[i], { ...shardDocs[i], blocks: { ...(shardDocs[i].blocks || {}) } });
          }
        }
        for (const bd of linkedBlocks) {
          if (!bd.data) continue;
          tx.setDoc('arena_blocks', bd.id, { ...bd.data, eventName: title });
          const sid = getShardId(bd.data.seq);
          const sd = shardMap.get(sid);
          if (sd && sd.blocks && sd.blocks[String(bd.data.seq)]) {
            sd.blocks[String(bd.data.seq)] = { ...sd.blocks[String(bd.data.seq)], en: title };
          }
        }
        for (const [sid, sd] of shardMap.entries()) {
          tx.setDoc('arena_block_shards', sid, sd);
        }
        for (const hd of linkedHistory) {
          if (!hd.data) continue;
          tx.setDoc('arena_block_history', hd.id, { ...hd.data, eventName: title });
        }
      }
    }

    const audit = makeAuditDoc(meta, {
      actorUid: adminUid,
      actorRole: 'admin',
      action: isUpdate ? 'update_event' : 'create_event',
      targetType: 'event',
      targetId: finalId,
      summary: `${isUpdate ? 'Updated' : 'Created'} Central Event ${finalId}: ${title}`,
      details: isUpdate && wasCompleted
        ? { syncedCertificates: linkedCerts.length, syncedBlocks: linkedBlocks.length }
        : undefined,
      idempotencyKey: cleanKey
    });

    meta.version += 1;
    meta.updatedAt = ts;

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_events', finalId, eventDoc);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return {
      statusCode: isUpdate ? 200 : 201,
      responseBody: { ok: true, event: eventDoc }
    };
  }, reqPayload);
}

async function adminDeclareEventWinner(store, decoded, body) {
  const adminUid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const eventId = sanitizeText(body.eventId, 64);
  const winnerUid = sanitizeText(body.winnerUid, 128);
  const certificatePosition = sanitizeText(body.certificatePosition || '', 80);
  const attachmentUrl = validateAttachmentUrl(body.certificateAttachmentUrl);

  if (!eventId || !winnerUid) {
    throw new HttpError(400, 'missing_fields', 'eventId and winnerUid are required.');
  }

  const manualCode = normalizeManualCode(body.certificateCode || body.verificationId || body.activationCode);
  const manualCodeHash = sha256Hex(manualCode);
  const tempPwObj = parseOptionalTempPassword(body.tempPassword);
  let issuedActivationCode = false;

  const txRes = await runIdempotentTx(store, adminUid, 'declare_event_winner', idempotencyKey, async (tx, cleanKey) => {
    const metaRaw = await tx.getDoc('arena_meta', 'global');
    const meta = ensureMeta(metaRaw);
    if (meta.mintedCount >= MAX_BLOCKS || meta.nextBlockSeq > MAX_BLOCKS) {
      throw new HttpError(409, 'capacity_reached', '10,000 / 10,000 maximum block capacity reached.');
    }

    const seq = meta.nextBlockSeq;
    const seqStr = formatBlockDocId(seq);
    const shardId = getShardId(seq);
    const [eventDoc, winner, shardDoc, existingBlock, priorWinnerCodes, existingCertsWithCode, existingCodeDoc] = await Promise.all([
      tx.getDoc('arena_events', eventId),
      tx.getDoc('arena_players', winnerUid),
      tx.getDoc('arena_block_shards', shardId),
      tx.getDoc('arena_blocks', seqStr),
      tx.listDocs('arena_activation_codes', [['playerUid', '==', winnerUid]]),
      tx.listDocs('arena_certificates', [['verificationId', '==', manualCode]]),
      tx.getDoc('arena_activation_codes', manualCodeHash)
    ]);

    if (!eventDoc) {
      throw new HttpError(404, 'event_not_found', 'Central Event not found.');
    }
    if (eventDoc.status === 'completed' || eventDoc.status === 'cancelled' || eventDoc.winnerUid || eventDoc.mintedBlockSeq) {
      throw new HttpError(409, 'event_already_resolved', `Event is already ${eventDoc.status}.`);
    }
    if (existingBlock) {
      throw new HttpError(409, 'block_seq_conflict', `Block ${seqStr} already exists in ledger.`);
    }
    if (!winner) {
      throw new HttpError(404, 'winner_not_found', 'Winner player profile not found.');
    }
    if (winner.accountStatus === 'locked') {
      throw new HttpError(409, 'winner_locked', 'Cannot award event to a locked account.');
    }
    if (existingCertsWithCode.length > 0) {
      throw new HttpError(409, 'duplicate_certificate_code', `Certificate code "${manualCode}" is already used by another certificate.`);
    }
    const reusableWinnerCode = existingCodeDoc && existingCodeDoc.playerUid === winnerUid && existingCodeDoc.status === 'unused'
      ? existingCodeDoc
      : null;
    if (existingCodeDoc && !reusableWinnerCode) {
      throw new HttpError(409, 'duplicate_certificate_code', `Certificate / Activation code "${manualCode}" is already in use.`);
    }

    const ts = nowIso();
    const blockId = formatBlockId(seq);
    const certSeq = meta.nextCertSeq++;
    const certId = formatSeqId('CRT', certSeq);
    const verificationId = manualCode;
    const historySeq = meta.nextHistorySeq++;
    const historyId = formatSeqId('HIS', historySeq);

    const blockDoc = {
      seq,
      blockId,
      eventId,
      eventName: eventDoc.title,
      mintedByUid: winnerUid,
      currentOwnerUid: winnerUid,
      previousOwnerUid: null,
      priorOwnerUids: [],
      transferCount: 0,
      reclaimCount: 0,
      lastMatchId: null,
      mintedAt: ts,
      lastTransferAt: null
    };

    const nextShard = shardDoc ? { ...shardDoc, blocks: { ...(shardDoc.blocks || {}) } } : { shardId, blocks: {} };
    nextShard.blocks[String(seq)] = {
      s: seq,
      id: blockId,
      o: winnerUid,
      m: winnerUid,
      e: eventId,
      en: eventDoc.title,
      tc: 0,
      ma: ts,
      lt: null
    };

    const historyDoc = {
      historyId,
      seq,
      blockId,
      type: 'mint',
      fromUid: null,
      toUid: winnerUid,
      eventId,
      eventName: eventDoc.title,
      challengeId: null,
      matchId: null,
      actorUid: adminUid,
      note: `Central Event Victory — ${eventDoc.title}`,
      createdAt: ts
    };

    const certDoc = {
      certId,
      verificationId,
      recipientUid: winnerUid,
      recipientName: winner.name,
      collegeOrg: winner.collegeOrg,
      eventId,
      matchId: null,
      eventName: eventDoc.title,
      position: certificatePosition,
      category: eventDoc.category || 'Central Event',
      achievedDate: eventDoc.eventDate || ts.slice(0, 10),
      status: 'active',
      revokeReason: null,
      revokedByUid: null,
      revokedAt: null,
      attachmentUrl,
      issuedByUid: adminUid,
      issuedAt: ts,
      updatedAt: ts
    };

    const updatedWinner = {
      ...winner,
      blocksOwned: (winner.blocksOwned || 0) + 1,
      centralEventsWon: (winner.centralEventsWon || 0) + 1,
      enteredLeaderboard: true,
      updatedAt: ts
    };

    const updatedEvent = {
      ...eventDoc,
      status: 'completed',
      winnerUid,
      mintedBlockSeq: seq,
      mintedBlockId: blockId,
      certificateId: certId,
      declaredByUid: adminUid,
      declaredAt: ts,
      updatedAt: ts
    };

    const notifWin = makeNotifDoc(meta, {
      recipientUid: winnerUid,
      type: 'event_win',
      title: `Central Event Victory: ${blockId} Minted!`,
      body: `You won ${eventDoc.title} and minted ${blockId}. Certificate ${verificationId} has been issued.`,
      entityType: 'event',
      entityId: eventId
    });

    const willIssueCode = winner.accountStatus === 'pending_activation';
    issuedActivationCode = willIssueCode;
    if (willIssueCode) {
      const hasTempPw = Boolean(tempPwObj || (reusableWinnerCode && reusableWinnerCode.tempPasswordHash));
      if (!hasTempPw) {
        throw new HttpError(
          400,
          'temp_password_required',
          'A Temporary Password (min 8 chars) is required for a Pending Activation winner so their public Certificate Code cannot be claimed by someone else.'
        );
      }
      if (reusableWinnerCode) {
        const patch = {
          certId,
          verificationId,
          updatedAt: ts
        };
        if (tempPwObj) {
          patch.tempPasswordHash = tempPwObj.hash;
          patch.tempPasswordSalt = tempPwObj.salt;
          updatedWinner.hasTempPassword = true;
          updatedWinner.mustChangePassword = true;
        }
        tx.updateDoc('arena_activation_codes', manualCodeHash, patch);
      } else {
        for (const pc of priorWinnerCodes) {
          if (pc.data && (pc.data.status === 'unused' || pc.data.status === 'redeeming')) {
            tx.updateDoc('arena_activation_codes', pc.id, {
              status: 'revoked',
              revokedAt: ts,
              revokedReason: `Superseded by certificate ${verificationId}`
            });
          }
        }
        const expiresAt = new Date(Date.now() + 90 * 86400000).toISOString();
        updatedWinner.hasTempPassword = true;
        updatedWinner.mustChangePassword = true;
        tx.setDoc('arena_activation_codes', manualCodeHash, {
          codeHash: manualCodeHash,
          playerUid: winnerUid,
          email: winner.email || '',
          name: winner.name,
          collegeOrg: winner.collegeOrg || 'Independent Chapter',
          certId,
          verificationId,
          tempPasswordHash: tempPwObj.hash,
          tempPasswordSalt: tempPwObj.salt,
          status: 'unused',
          expiresAt,
          redeemedByUid: null,
          redeemedAt: null,
          createdByUid: adminUid,
          createdAt: ts
        });
      }
    }

    const audit = makeAuditDoc(meta, {
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'declare_event_winner',
      targetType: 'event',
      targetId: eventId,
      summary: `Declared ${winner.name} winner of ${eventDoc.title}; minted ${blockId} & issued ${verificationId}`,
      details: { winnerUid, seq, blockId, certId, verificationId, issuedActivationCode: willIssueCode },
      idempotencyKey: cleanKey
    });

    meta.mintedCount += 1;
    meta.nextBlockSeq += 1;
    meta.totalEventsConducted += 1;
    meta.totalCertificatesIssued += 1;
    meta.version += 1;
    meta.updatedAt = ts;

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_blocks', seqStr, blockDoc);
    tx.setDoc('arena_block_shards', shardId, nextShard);
    tx.setDoc('arena_block_history', historyId, historyDoc);
    tx.setDoc('arena_certificates', certId, certDoc);
    tx.setDoc('arena_players', winnerUid, updatedWinner);
    tx.setDoc('arena_events', eventId, updatedEvent);
    tx.setDoc('arena_notifications', notifWin.notifId, notifWin);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return {
      statusCode: 200,
      responseBody: {
        ok: true,
        event: updatedEvent,
        block: blockDoc,
        certificate: certDoc,
        issuedActivationCode: willIssueCode,
        meta: {
          mintedCount: meta.mintedCount,
          availableSlots: MAX_BLOCKS - meta.mintedCount,
          capacityReached: meta.mintedCount >= MAX_BLOCKS
        }
      }
    };
  }, {
    eventId,
    winnerUid,
    certificatePosition,
    certificateCode: manualCode,
    hasTempPassword: Boolean(tempPwObj),
    attachmentHash: attachmentUrl ? sha256Hex(attachmentUrl) : null
  });

  // Never store plaintext code in arena_idempotency or audit logs; attach only on non-replay creation
  return {
    ...txRes,
    responseBody: !txRes.replay && issuedActivationCode
      ? { ...txRes.responseBody, activationCode: manualCode }
      : txRes.responseBody
  };
}

async function adminReviewChallenge(store, decoded, body) {
  const adminUid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const challengeId = sanitizeText(body.challengeId, 64);
  const decision = sanitizeText(body.decision, 20).toLowerCase();
  const reason = sanitizeText(body.reason || '', 240);

  if (!challengeId || !['accept', 'reject'].includes(decision)) {
    throw new HttpError(400, 'invalid_request', 'challengeId and decision (accept|reject) are required.');
  }

  return runIdempotentTx(store, adminUid, 'review_challenge', idempotencyKey, async (tx, cleanKey) => {
    const [metaRaw, challenge] = await Promise.all([
      tx.getDoc('arena_meta', 'global'),
      tx.getDoc('arena_challenges', challengeId)
    ]);
    if (!challenge) throw new HttpError(404, 'challenge_not_found', 'Challenge not found.');
    if (!['pending', 'accepted'].includes(challenge.status)) {
      throw new HttpError(409, 'invalid_challenge_state', `Challenge is already ${challenge.status}.`);
    }

    const meta = ensureMeta(metaRaw);
    const ts = nowIso();
    const wasPending = challenge.status === 'pending';
    const nextStatus = decision === 'accept' ? 'accepted' : 'rejected_by_admin';
    const updated = {
      ...challenge,
      status: nextStatus,
      rejectionReason: decision === 'reject' ? (reason || 'Rejected by administrator') : null,
      respondedByUid: adminUid,
      respondedAt: ts,
      updatedAt: ts
    };

    const notifA = makeNotifDoc(meta, {
      recipientUid: challenge.challengerUid,
      type: decision === 'accept' ? 'challenge_accepted' : 'challenge_declined',
      title: `Admin ${decision === 'accept' ? 'Approved' : 'Rejected'} Challenge ${challengeId}`,
      body: decision === 'reject' ? `Reason: ${updated.rejectionReason}` : 'Challenge approved for scheduling.',
      entityType: 'challenge',
      entityId: challengeId
    });
    const notifB = makeNotifDoc(meta, {
      recipientUid: challenge.opponentUid,
      type: decision === 'accept' ? 'challenge_accepted' : 'challenge_declined',
      title: `Admin ${decision === 'accept' ? 'Approved' : 'Rejected'} Challenge ${challengeId}`,
      body: decision === 'reject' ? `Reason: ${updated.rejectionReason}` : 'Challenge approved for scheduling.',
      entityType: 'challenge',
      entityId: challengeId
    });

    const audit = makeAuditDoc(meta, {
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'review_challenge',
      targetType: 'challenge',
      targetId: challengeId,
      summary: `Admin ${decision}ed challenge ${challengeId}`,
      details: { reason: updated.rejectionReason },
      idempotencyKey: cleanKey
    });

    if (wasPending) {
      meta.totalChallengesPending = Math.max(0, meta.totalChallengesPending - 1);
    }
    meta.version += 1;
    meta.updatedAt = ts;

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_challenges', challengeId, updated);
    tx.setDoc('arena_notifications', notifA.notifId, notifA);
    tx.setDoc('arena_notifications', notifB.notifId, notifB);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return { statusCode: 200, responseBody: { ok: true, challenge: updated } };
  }, { challengeId, decision, reason });
}

async function adminScheduleMatch(store, decoded, body) {
  const adminUid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const challengeId = sanitizeText(body.challengeId, 64);
  const scheduledAt = sanitizeText(body.scheduledAt, 64);
  const rawVenue = sanitizeText(body.venueOrLink || 'InteractUp Main Arena', 240);
  if (/^(https?:|javascript:|data:|vbscript:)/i.test(rawVenue)) {
    if (!isValidHttpsUrl(rawVenue)) {
      throw new HttpError(400, 'invalid_venue_url', 'Match link must use https://.');
    }
  }
  const requestedTargetSeq = parseBlockSeqInput(body.targetBlockSeq);

  if (!challengeId || !scheduledAt) {
    throw new HttpError(400, 'missing_fields', 'challengeId and scheduledAt are required.');
  }

  const reqFormat = body.format !== undefined ? sanitizeText(body.format, 40) : undefined;

  return runIdempotentTx(store, adminUid, 'schedule_match', idempotencyKey, async (tx, cleanKey) => {
    const [metaRaw, challenge] = await Promise.all([
      tx.getDoc('arena_meta', 'global'),
      tx.getDoc('arena_challenges', challengeId)
    ]);

    if (!challenge) throw new HttpError(404, 'challenge_not_found', 'Challenge not found.');
    if (challenge.matchId || !['pending', 'accepted'].includes(challenge.status)) {
      throw new HttpError(409, 'invalid_challenge_state', `Challenge cannot be scheduled from status ${challenge.status}.`);
    }
    if (!challenge.challengerUid || !challenge.opponentUid || challenge.challengerUid === challenge.opponentUid) {
      throw new HttpError(409, 'invalid_challenge_participants', 'Challenge participants are invalid.');
    }

    const [challenger, opponent] = await Promise.all([
      tx.getDoc('arena_players', challenge.challengerUid),
      tx.getDoc('arena_players', challenge.opponentUid)
    ]);
    if (!challenger || challenger.accountStatus !== 'active' || !opponent || opponent.accountStatus !== 'active') {
      throw new HttpError(409, 'participant_not_active', 'Both challenge participants must be active to schedule a match.');
    }

    const targetBlockSeq = requestedTargetSeq !== null ? requestedTargetSeq : (challenge.targetBlockSeq || null);

    const meta = ensureMeta(metaRaw);
    const matchSeq = meta.nextMatchSeq++;
    const matchId = formatSeqId('MCH', matchSeq);
    const ts = nowIso();
    const format = sanitizeText(reqFormat || challenge.format || 'Debate', 40);

    const matchDoc = {
      matchId,
      challengeId,
      challengerUid: challenge.challengerUid,
      opponentUid: challenge.opponentUid,
      targetBlockSeq,
      format,
      scheduledAt,
      venueOrLink: rawVenue,
      status: 'scheduled',
      winnerUid: null,
      loserUid: null,
      transferredBlockSeq: null,
      transferredBlockId: null,
      isReclamation: false,
      resolutionNote: '',
      confirmedByUid: null,
      confirmedAt: null,
      createdAt: ts,
      updatedAt: ts
    };

    const wasPending = challenge.status === 'pending';
    const updatedChallenge = {
      ...challenge,
      status: 'scheduled',
      matchId,
      targetBlockSeq,
      updatedAt: ts
    };

    const notifA = makeNotifDoc(meta, {
      recipientUid: challenge.challengerUid,
      type: 'match_scheduled',
      title: `Official Match Scheduled (${matchId})`,
      body: `Format: ${format} · Time: ${scheduledAt} · Venue: ${rawVenue}`,
      entityType: 'match',
      entityId: matchId
    });
    const notifB = makeNotifDoc(meta, {
      recipientUid: challenge.opponentUid,
      type: 'match_scheduled',
      title: `Official Match Scheduled (${matchId})`,
      body: `Format: ${format} · Time: ${scheduledAt} · Venue: ${rawVenue}`,
      entityType: 'match',
      entityId: matchId
    });

    const audit = makeAuditDoc(meta, {
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'schedule_match',
      targetType: 'match',
      targetId: matchId,
      summary: `Scheduled official match ${matchId} for challenge ${challengeId}`,
      details: { scheduledAt, format, targetBlockSeq },
      idempotencyKey: cleanKey
    });

    if (wasPending) {
      meta.totalChallengesPending = Math.max(0, meta.totalChallengesPending - 1);
    }
    meta.totalMatchesScheduled += 1;
    meta.version += 1;
    meta.updatedAt = ts;

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_matches', matchId, matchDoc);
    tx.setDoc('arena_challenges', challengeId, updatedChallenge);
    tx.setDoc('arena_notifications', notifA.notifId, notifA);
    tx.setDoc('arena_notifications', notifB.notifId, notifB);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return { statusCode: 201, responseBody: { ok: true, match: matchDoc, challenge: updatedChallenge } };
  }, { challengeId, scheduledAt, venueOrLink: rawVenue, targetBlockSeq: requestedTargetSeq, format: reqFormat });
}

async function adminRecordMatchResult(store, decoded, body) {
  const adminUid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const matchId = sanitizeText(body.matchId, 64);
  const outcome = sanitizeText(body.outcome, 32).toLowerCase();
  const note = sanitizeText(body.note || '', 240);
  const requestedTargetSeq = parseBlockSeqInput(body.targetBlockSeq);
  const bodyWinnerUid = body.winnerUid ? sanitizeText(body.winnerUid, 128) : null;

  if (!matchId) {
    throw new HttpError(400, 'missing_match_id', 'matchId is required.');
  }
  if (!['challenger_win', 'opponent_win', 'draw', 'cancelled'].includes(outcome)) {
    throw new HttpError(400, 'invalid_outcome', 'outcome must be challenger_win, opponent_win, draw, or cancelled.');
  }

  return runIdempotentTx(store, adminUid, 'record_match_result', idempotencyKey, async (tx, cleanKey) => {
    const [metaRaw, match] = await Promise.all([
      tx.getDoc('arena_meta', 'global'),
      tx.getDoc('arena_matches', matchId)
    ]);

    if (!match) {
      throw new HttpError(404, 'match_not_found', 'Match not found.');
    }
    if (match.status !== 'scheduled') {
      throw new HttpError(409, 'match_already_resolved', `Match is already ${match.status}.`);
    }
    if (!match.challengerUid || !match.opponentUid || match.challengerUid === match.opponentUid) {
      throw new HttpError(409, 'invalid_match_participants', 'Match participants are invalid.');
    }

    // Read all needed docs BEFORE any writes
    const winnerUid =
      outcome === 'challenger_win'
        ? match.challengerUid
        : outcome === 'opponent_win'
          ? match.opponentUid
          : null;
    const loserUid =
      outcome === 'challenger_win'
        ? match.opponentUid
        : outcome === 'opponent_win'
          ? match.challengerUid
          : null;

    if (bodyWinnerUid && (!winnerUid || bodyWinnerUid !== winnerUid)) {
      throw new HttpError(400, 'winner_outcome_mismatch', 'winnerUid does not match outcome.');
    }

    const [challenge, challenger, opponent, loserBlockDocs] = await Promise.all([
      tx.getDoc('arena_challenges', match.challengeId),
      tx.getDoc('arena_players', match.challengerUid),
      tx.getDoc('arena_players', match.opponentUid),
      loserUid ? tx.listDocs('arena_blocks', [['currentOwnerUid', '==', loserUid]]) : Promise.resolve([])
    ]);

    if (!challenger || !opponent) {
      throw new HttpError(404, 'player_not_found', 'Match participant not found.');
    }

    // Determine target block if win and loser holds >= 1 block
    let selectedBlock = null;
    let isReclamation = false;
    let targetShardDoc = null;

    if (winnerUid && loserBlockDocs.length > 0) {
      const loserBlocks = loserBlockDocs.map(d => d.data).filter(Boolean).sort((a, b) => a.seq - b.seq);
      const preferredSeq = requestedTargetSeq !== null ? requestedTargetSeq : match.targetBlockSeq;

      if (preferredSeq !== null && preferredSeq !== undefined) {
        selectedBlock = loserBlocks.find(b => b.seq === preferredSeq) || null;
      }
      if (!selectedBlock) {
        const reclaimCandidates = loserBlocks.filter(
          b => b.mintedByUid === winnerUid || (Array.isArray(b.priorOwnerUids) && b.priorOwnerUids.includes(winnerUid))
        );
        if (reclaimCandidates.length > 0) {
          // Prioritize the most recently transferred / reclaimed prior block (UTC timestamp DESC, then higher seq)
          reclaimCandidates.sort((a, b) => {
            const tb = Date.parse(b.lastTransferAt || b.mintedAt || '') || 0;
            const ta = Date.parse(a.lastTransferAt || a.mintedAt || '') || 0;
            if (tb !== ta) return tb - ta;
            return b.seq - a.seq;
          });
          selectedBlock = reclaimCandidates[0];
        }
      }
      if (!selectedBlock) {
        selectedBlock = loserBlocks[0];
      }

      isReclamation = Boolean(
        selectedBlock.mintedByUid === winnerUid ||
        (Array.isArray(selectedBlock.priorOwnerUids) && selectedBlock.priorOwnerUids.includes(winnerUid))
      );

      targetShardDoc = await tx.getDoc('arena_block_shards', getShardId(selectedBlock.seq));
    }

    // All reads complete — begin atomic writes
    const meta = ensureMeta(metaRaw);
    const ts = nowIso();

    if (outcome === 'draw' || outcome === 'cancelled') {
      const nextMatch = {
        ...match,
        status: outcome === 'draw' ? 'draw' : 'cancelled',
        winnerUid: null,
        loserUid: null,
        transferredBlockSeq: null,
        transferredBlockId: null,
        isReclamation: false,
        resolutionNote: note,
        confirmedByUid: adminUid,
        confirmedAt: ts,
        updatedAt: ts
      };
      if (challenge) {
        tx.setDoc('arena_challenges', challenge.challengeId, {
          ...challenge,
          status: outcome === 'draw' ? 'completed' : 'cancelled',
          updatedAt: ts
        });
      }
      if (outcome === 'draw') {
        tx.setDoc('arena_players', challenger.uid, { ...challenger, matchesPlayed: (challenger.matchesPlayed || 0) + 1, enteredLeaderboard: true, updatedAt: ts });
        tx.setDoc('arena_players', opponent.uid, { ...opponent, matchesPlayed: (opponent.matchesPlayed || 0) + 1, enteredLeaderboard: true, updatedAt: ts });
      }

      const nA = makeNotifDoc(meta, {
        recipientUid: challenger.uid,
        type: 'match_result',
        title: `Match ${matchId} ${outcome === 'draw' ? 'Drawn' : 'Cancelled'}`,
        body: `No block transferred for ${match.format} match ${matchId}.`,
        entityType: 'match',
        entityId: matchId
      });
      const nB = makeNotifDoc(meta, {
        recipientUid: opponent.uid,
        type: 'match_result',
        title: `Match ${matchId} ${outcome === 'draw' ? 'Drawn' : 'Cancelled'}`,
        body: `No block transferred for ${match.format} match ${matchId}.`,
        entityType: 'match',
        entityId: matchId
      });
      const audit = makeAuditDoc(meta, {
        actorUid: adminUid,
        actorRole: 'admin',
        action: 'record_match_result',
        targetType: 'match',
        targetId: matchId,
        summary: `Resolved match ${matchId} as ${outcome} (0 blocks transferred)`,
        details: { outcome, note },
        idempotencyKey: cleanKey
      });

      meta.totalMatchesScheduled = Math.max(0, meta.totalMatchesScheduled - 1);
      meta.version += 1;
      meta.updatedAt = ts;

      tx.setDoc('arena_meta', 'global', meta);
      tx.setDoc('arena_matches', matchId, nextMatch);
      tx.setDoc('arena_notifications', nA.notifId, nA);
      tx.setDoc('arena_notifications', nB.notifId, nB);
      tx.setDoc('arena_audit_logs', audit.auditId, audit);

      return { statusCode: 200, responseBody: { ok: true, match: nextMatch, transferredBlock: null } };
    }

    // Winner / Loser resolution
    const winner = winnerUid === challenger.uid ? challenger : opponent;
    const loser = loserUid === challenger.uid ? challenger : opponent;

    const prevDefeated = Array.isArray(winner.defeatedOpponentUids) ? [...winner.defeatedOpponentUids] : [];
    if (!prevDefeated.includes(loserUid)) prevDefeated.push(loserUid);

    const updatedWinner = {
      ...winner,
      matchesPlayed: (winner.matchesPlayed || 0) + 1,
      challengeVictories: (winner.challengeVictories || 0) + 1,
      defeatedOpponentUids: prevDefeated,
      uniqueOpponentsDefeated: prevDefeated.length,
      enteredLeaderboard: true,
      updatedAt: ts
    };
    const updatedLoser = {
      ...loser,
      matchesPlayed: (loser.matchesPlayed || 0) + 1,
      enteredLeaderboard: true,
      updatedAt: ts
    };

    let updatedBlock = null;
    if (selectedBlock) {
      const priorOwners = Array.isArray(selectedBlock.priorOwnerUids) ? [...selectedBlock.priorOwnerUids] : [];
      if (!priorOwners.includes(loserUid)) priorOwners.push(loserUid);

      updatedBlock = {
        ...selectedBlock,
        previousOwnerUid: loserUid,
        currentOwnerUid: winnerUid,
        priorOwnerUids: priorOwners,
        transferCount: (selectedBlock.transferCount || 0) + 1,
        reclaimCount: (selectedBlock.reclaimCount || 0) + (isReclamation ? 1 : 0),
        lastMatchId: matchId,
        lastTransferAt: ts
      };

      updatedWinner.blocksOwned = (updatedWinner.blocksOwned || 0) + 1;
      updatedWinner.blocksCaptured = (updatedWinner.blocksCaptured || 0) + 1;
      updatedLoser.blocksOwned = Math.max(0, (updatedLoser.blocksOwned || 0) - 1);
      updatedLoser.blocksLost = (updatedLoser.blocksLost || 0) + 1;

      const sid = getShardId(updatedBlock.seq);
      const nextShard = targetShardDoc
        ? { ...targetShardDoc, blocks: { ...(targetShardDoc.blocks || {}) } }
        : { shardId: sid, blocks: {} };
      nextShard.blocks[String(updatedBlock.seq)] = {
        s: updatedBlock.seq,
        id: updatedBlock.blockId,
        o: winnerUid,
        m: updatedBlock.mintedByUid,
        e: updatedBlock.eventId,
        en: updatedBlock.eventName,
        tc: updatedBlock.transferCount,
        ma: updatedBlock.mintedAt,
        lt: ts
      };

      const historySeq = meta.nextHistorySeq++;
      const historyId = formatSeqId('HIS', historySeq);
      const historyDoc = {
        historyId,
        seq: updatedBlock.seq,
        blockId: updatedBlock.blockId,
        type: isReclamation ? 'reclaim' : 'challenge_transfer',
        fromUid: loserUid,
        toUid: winnerUid,
        eventId: updatedBlock.eventId,
        eventName: updatedBlock.eventName,
        challengeId: match.challengeId,
        matchId,
        actorUid: adminUid,
        note: note || `${isReclamation ? 'Block Reclamation' : '1v1 Challenge Win'} · ${match.format}`,
        createdAt: ts
      };

      tx.setDoc('arena_blocks', formatBlockDocId(updatedBlock.seq), updatedBlock);
      tx.setDoc('arena_block_shards', sid, nextShard);
      tx.setDoc('arena_block_history', historyId, historyDoc);
    }

    const nextMatch = {
      ...match,
      status: 'completed',
      winnerUid,
      loserUid,
      transferredBlockSeq: updatedBlock ? updatedBlock.seq : null,
      transferredBlockId: updatedBlock ? updatedBlock.blockId : null,
      isReclamation: Boolean(updatedBlock && isReclamation),
      resolutionNote: note,
      confirmedByUid: adminUid,
      confirmedAt: ts,
      updatedAt: ts
    };

    if (challenge) {
      tx.setDoc('arena_challenges', challenge.challengeId, {
        ...challenge,
        status: 'completed',
        updatedAt: ts
      });
    }

    const nWin = makeNotifDoc(meta, {
      recipientUid: winnerUid,
      type: updatedBlock ? 'block_captured' : 'match_result',
      title: updatedBlock
        ? `${isReclamation ? 'Reclaimed' : 'Captured'} ${updatedBlock.blockId}!`
        : `Victory in ${matchId}`,
      body: updatedBlock
        ? `You defeated ${loser.name} in ${match.format} and ${isReclamation ? 'reclaimed' : 'captured'} ${updatedBlock.blockId}.`
        : `You defeated ${loser.name} in ${match.format} (${loser.name} held 0 blocks).`,
      entityType: 'match',
      entityId: matchId
    });

    const nLose = makeNotifDoc(meta, {
      recipientUid: loserUid,
      type: updatedBlock ? 'block_lost' : 'match_result',
      title: updatedBlock ? `Lost ${updatedBlock.blockId}` : `Match Result: ${matchId}`,
      body: updatedBlock
        ? `${winner.name} defeated you in ${match.format} and took ${updatedBlock.blockId}.`
        : `${winner.name} won ${match.format} match ${matchId}.`,
      entityType: 'match',
      entityId: matchId
    });

    const audit = makeAuditDoc(meta, {
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'record_match_result',
      targetType: 'match',
      targetId: matchId,
      summary: updatedBlock
        ? `Confirmed ${winner.name} win over ${loser.name}; ${isReclamation ? 'reclaimed' : 'transferred'} ${updatedBlock.blockId}`
        : `Confirmed ${winner.name} win over ${loser.name} (0-block opponent, no transfer)`,
      details: {
        outcome,
        winnerUid,
        loserUid,
        transferredBlockSeq: updatedBlock ? updatedBlock.seq : null,
        isReclamation
      },
      idempotencyKey: cleanKey
    });

    meta.totalMatchesScheduled = Math.max(0, meta.totalMatchesScheduled - 1);
    meta.version += 1;
    meta.updatedAt = ts;

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_players', winnerUid, updatedWinner);
    tx.setDoc('arena_players', loserUid, updatedLoser);
    tx.setDoc('arena_matches', matchId, nextMatch);
    tx.setDoc('arena_notifications', nWin.notifId, nWin);
    tx.setDoc('arena_notifications', nLose.notifId, nLose);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return {
      statusCode: 200,
      responseBody: {
        ok: true,
        match: nextMatch,
        transferredBlock: updatedBlock
      }
    };
  }, { matchId, outcome, note, targetBlockSeq: requestedTargetSeq, winnerUid: bodyWinnerUid });
}

async function adminIssueCertificate(store, decoded, body) {
  const adminUid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const recipientUid = sanitizeText(body.recipientUid, 128);
  const eventName = sanitizeText(body.eventName, 140);
  const position = sanitizeText(body.position || '', 80);
  const category = sanitizeText(body.category || 'Streak Arena', 60);
  const achievedDate = sanitizeText(body.achievedDate || nowIso().slice(0, 10), 40);
  const eventId = body.eventId ? sanitizeText(body.eventId, 64) : null;
  const matchId = body.matchId ? sanitizeText(body.matchId, 64) : null;
  const attachmentUrl = validateAttachmentUrl(body.attachmentUrl);

  if (!recipientUid || !eventName) {
    throw new HttpError(400, 'missing_fields', 'recipientUid and eventName are required.');
  }

  const manualCode = normalizeManualCode(body.certificateCode || body.verificationId || body.activationCode);
  const manualCodeHash = sha256Hex(manualCode);
  const tempPwObj = parseOptionalTempPassword(body.tempPassword);
  let issuedActivationCode = false;

  const txRes = await runIdempotentTx(store, adminUid, 'issue_certificate', idempotencyKey, async (tx, cleanKey) => {
    const [metaRaw, recipient, priorRecipientCodes, existingCertsWithCode, existingCodeDoc] = await Promise.all([
      tx.getDoc('arena_meta', 'global'),
      tx.getDoc('arena_players', recipientUid),
      tx.listDocs('arena_activation_codes', [['playerUid', '==', recipientUid]]),
      tx.listDocs('arena_certificates', [['verificationId', '==', manualCode]]),
      tx.getDoc('arena_activation_codes', manualCodeHash)
    ]);

    if (!recipient) {
      throw new HttpError(404, 'recipient_not_found', 'Recipient player profile not found.');
    }
    if (existingCertsWithCode.length > 0) {
      throw new HttpError(409, 'duplicate_certificate_code', `Certificate code "${manualCode}" is already used by another certificate.`);
    }
    const reusableRecipientCode = existingCodeDoc && existingCodeDoc.playerUid === recipientUid && existingCodeDoc.status === 'unused'
      ? existingCodeDoc
      : null;
    if (existingCodeDoc && !reusableRecipientCode) {
      throw new HttpError(409, 'duplicate_certificate_code', `Certificate / Activation code "${manualCode}" is already in use.`);
    }

    const meta = ensureMeta(metaRaw);
    const certSeq = meta.nextCertSeq++;
    const certId = formatSeqId('CRT', certSeq);
    const verificationId = manualCode;
    const ts = nowIso();

    const certDoc = {
      certId,
      verificationId,
      recipientUid,
      recipientName: recipient.name,
      collegeOrg: recipient.collegeOrg,
      eventId,
      matchId,
      eventName,
      position,
      category,
      achievedDate,
      status: 'active',
      revokeReason: null,
      revokedByUid: null,
      revokedAt: null,
      attachmentUrl,
      issuedByUid: adminUid,
      issuedAt: ts,
      updatedAt: ts
    };

    const notif = makeNotifDoc(meta, {
      recipientUid,
      type: 'certificate_issued',
      title: `Certificate Issued: ${verificationId}`,
      body: `You received "${eventName}" (${position}).`,
      entityType: 'certificate',
      entityId: certId
    });

    const willIssueCode = recipient.accountStatus === 'pending_activation';
    issuedActivationCode = willIssueCode;
    if (willIssueCode) {
      const hasTempPw = Boolean(tempPwObj || (reusableRecipientCode && reusableRecipientCode.tempPasswordHash));
      if (!hasTempPw) {
        throw new HttpError(
          400,
          'temp_password_required',
          'A Temporary Password (min 8 chars) is required for a Pending Activation recipient so their public Certificate Code cannot be claimed by someone else.'
        );
      }
      if (reusableRecipientCode) {
        const patch = {
          certId,
          verificationId,
          updatedAt: ts
        };
        if (tempPwObj) {
          patch.tempPasswordHash = tempPwObj.hash;
          patch.tempPasswordSalt = tempPwObj.salt;
          tx.updateDoc('arena_players', recipientUid, {
            hasTempPassword: true,
            mustChangePassword: true,
            updatedAt: ts
          });
        }
        tx.updateDoc('arena_activation_codes', manualCodeHash, patch);
      } else {
        for (const pc of priorRecipientCodes) {
          if (pc.data && (pc.data.status === 'unused' || pc.data.status === 'redeeming')) {
            tx.updateDoc('arena_activation_codes', pc.id, {
              status: 'revoked',
              revokedAt: ts,
              revokedReason: `Superseded by certificate ${verificationId}`
            });
          }
        }
        const expiresAt = new Date(Date.now() + 90 * 86400000).toISOString();
        tx.updateDoc('arena_players', recipientUid, {
          hasTempPassword: true,
          mustChangePassword: true,
          updatedAt: ts
        });
        tx.setDoc('arena_activation_codes', manualCodeHash, {
          codeHash: manualCodeHash,
          playerUid: recipientUid,
          email: recipient.email || '',
          name: recipient.name,
          collegeOrg: recipient.collegeOrg || 'Independent Chapter',
          certId,
          verificationId,
          tempPasswordHash: tempPwObj.hash,
          tempPasswordSalt: tempPwObj.salt,
          status: 'unused',
          expiresAt,
          redeemedByUid: null,
          redeemedAt: null,
          createdByUid: adminUid,
          createdAt: ts
        });
      }
    }

    const audit = makeAuditDoc(meta, {
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'issue_certificate',
      targetType: 'certificate',
      targetId: certId,
      summary: `Issued certificate ${verificationId} to ${recipient.name} for ${eventName}`,
      details: { verificationId, recipientUid, eventName, issuedActivationCode: willIssueCode },
      idempotencyKey: cleanKey
    });

    meta.totalCertificatesIssued += 1;
    meta.version += 1;
    meta.updatedAt = ts;

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_certificates', certId, certDoc);
    tx.setDoc('arena_notifications', notif.notifId, notif);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return {
      statusCode: 201,
      responseBody: { ok: true, certificate: certDoc, issuedActivationCode: willIssueCode }
    };
  }, {
    recipientUid,
    eventName,
    position,
    category,
    achievedDate,
    eventId,
    matchId,
    certificateCode: manualCode,
    hasTempPassword: Boolean(tempPwObj),
    attachmentHash: attachmentUrl ? sha256Hex(attachmentUrl) : null
  });

  return {
    ...txRes,
    responseBody: !txRes.replay && issuedActivationCode
      ? { ...txRes.responseBody, activationCode: manualCode }
      : txRes.responseBody
  };
}

async function adminRevokeCertificate(store, decoded, body) {
  const adminUid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const certId = sanitizeText(body.certId, 64);
  const reason = sanitizeText(body.reason, 240);

  if (!certId || !reason) {
    throw new HttpError(400, 'missing_fields', 'certId and revocation reason are required.');
  }

  return runIdempotentTx(store, adminUid, 'revoke_certificate', idempotencyKey, async (tx, cleanKey) => {
    const [metaRaw, cert] = await Promise.all([
      tx.getDoc('arena_meta', 'global'),
      tx.getDoc('arena_certificates', certId)
    ]);

    if (!cert) throw new HttpError(404, 'certificate_not_found', 'Certificate not found.');
    if (cert.status === 'revoked') {
      throw new HttpError(409, 'certificate_already_revoked', 'Certificate is already revoked.');
    }

    const meta = ensureMeta(metaRaw);
    const ts = nowIso();
    const updated = {
      ...cert,
      status: 'revoked',
      revokeReason: reason,
      revokedByUid: adminUid,
      revokedAt: ts,
      updatedAt: ts
    };

    const notif = makeNotifDoc(meta, {
      recipientUid: cert.recipientUid,
      type: 'certificate_revoked',
      title: `Certificate Revoked: ${cert.verificationId}`,
      body: `Reason: ${reason}`,
      entityType: 'certificate',
      entityId: certId
    });

    const audit = makeAuditDoc(meta, {
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'revoke_certificate',
      targetType: 'certificate',
      targetId: certId,
      summary: `Revoked certificate ${cert.verificationId}: ${reason}`,
      details: { verificationId: cert.verificationId, reason },
      idempotencyKey: cleanKey
    });

    meta.version += 1;
    meta.updatedAt = ts;

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_certificates', certId, updated);
    tx.setDoc('arena_notifications', notif.notifId, notif);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return { statusCode: 200, responseBody: { ok: true, certificate: updated } };
  }, { certId, reason });
}

async function adminCreateActivationCode(store, decoded, body, actionName = 'create_activation_code') {
  const adminUid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const name = sanitizeText(body.name, 80);
  const collegeOrg = sanitizeText(body.collegeOrg || '', 100);
  const email = body.email ? validateEmail(body.email) : '';
  const tempPwObj = parseOptionalTempPassword(body.tempPassword);
  if (!tempPwObj) {
    throw new HttpError(
      400,
      'temp_password_required',
      'A Temporary Password (min 8 chars) is required so the public Certificate Code cannot be claimed by someone else.'
    );
  }
  const playerUidInput = body.playerUid ? sanitizeText(body.playerUid, 128) : null;
  const hasExplicitExpiry = body.expiresInDays !== undefined && body.expiresInDays !== null && body.expiresInDays !== '';
  const parsedExpiry = hasExplicitExpiry ? Number(body.expiresInDays) : 90;
  const expiresDays = Number.isFinite(parsedExpiry) ? Math.min(365, Math.max(1, Math.floor(parsedExpiry))) : 90;
  const accentColorInput = body.accentColor ? sanitizeText(body.accentColor, 20) : '';
  const idemAction = actionName === 'create_provisional_player' ? 'create_provisional_player' : 'create_activation_code';
  const replaceExistingCodes = body.replaceExistingCodes !== false && !Array.isArray(body.wins);

  if (!name && !playerUidInput) {
    throw new HttpError(400, 'missing_fields', 'name or playerUid is required.');
  }

  // Support multi-win onboarding (array of { certificateCode, eventId, newEventTitle, position })
  // while keeping single certificateCode backwards-compatible for reissue / legacy tests.
  const hasWinsArray = Array.isArray(body.wins) && body.wins.length > 0;
  let normalizedWins = [];
  if (hasWinsArray) {
    if (body.wins.length > 20) {
      throw new HttpError(400, 'too_many_wins', 'You can add up to 20 Central Event certificate entries at once.');
    }
    const seenCodes = new Set();
    normalizedWins = body.wins.map((w, idx) => {
      if (!w || typeof w !== 'object') {
        throw new HttpError(400, 'invalid_win_entry', `Certificate entry #${idx + 1} is invalid.`);
      }
      const code = normalizeManualCode(w.certificateCode || w.verificationId || w.activationCode);
      if (seenCodes.has(code)) {
        throw new HttpError(400, 'duplicate_certificate_code', `Duplicate Certificate Code "${code}" in your form.`);
      }
      seenCodes.add(code);
      const evId = w.eventId ? sanitizeText(w.eventId, 64) : '';
      const newTitle = w.newEventTitle ? sanitizeText(w.newEventTitle, 140) : '';
      if (!evId && !newTitle) {
        throw new HttpError(400, 'missing_event', `Select an existing Central Event or enter a new event name for code "${code}".`);
      }
      const position = sanitizeText(w.position || '', 80);
      return {
        certificateCode: code,
        codeHash: sha256Hex(code),
        eventId: evId,
        newEventTitle: newTitle,
        position
      };
    });
  } else {
    const manualCode = normalizeManualCode(body.certificateCode || body.activationCode || body.verificationId);
    normalizedWins = [{
      certificateCode: manualCode,
      codeHash: sha256Hex(manualCode),
      eventId: '',
      newEventTitle: '',
      position: '',
      codeOnly: true
    }];
  }

  const allCodes = normalizedWins.map(w => w.certificateCode);
  const primaryCode = allCodes[0];

  const txRes = await runIdempotentTx(store, adminUid, idemAction, idempotencyKey, async (tx, cleanKey) => {
    // 1. ALL READS FIRST (Firestore transaction requirement)
    const metaRaw = await tx.getDoc('arena_meta', 'global');
    const meta = ensureMeta(metaRaw);

    const uniqueEventIds = [...new Set(normalizedWins.map(w => w.eventId).filter(Boolean))];
    const shardIdsToRead = new Set();
    if (hasWinsArray) {
      for (let i = 0; i < normalizedWins.length; i++) {
        shardIdsToRead.add(getShardId(meta.nextBlockSeq + i));
      }
    }

    const [
      existingPlayer,
      priorCodes,
      codeChecks,
      certChecks,
      eventDocsList,
      shardDocsList
    ] = await Promise.all([
      playerUidInput ? tx.getDoc('arena_players', playerUidInput) : Promise.resolve(null),
      playerUidInput ? tx.listDocs('arena_activation_codes', [['playerUid', '==', playerUidInput]]) : Promise.resolve([]),
      Promise.all(normalizedWins.map(w => tx.getDoc('arena_activation_codes', w.codeHash))),
      Promise.all(normalizedWins.map(w => tx.listDocs('arena_certificates', [['verificationId', '==', w.certificateCode]]))),
      Promise.all(uniqueEventIds.map(id => tx.getDoc('arena_events', id))),
      Promise.all([...shardIdsToRead].map(sid => tx.getDoc('arena_block_shards', sid)))
    ]);

    if (playerUidInput && !existingPlayer) {
      throw new HttpError(404, 'player_not_found', 'Target player not found.');
    }
    if (playerUidInput && existingPlayer.accountStatus !== 'pending_activation') {
      throw new HttpError(
        409,
        'player_already_active',
        'Activation codes can only be issued for pending_activation players.'
      );
    }

    for (let i = 0; i < normalizedWins.length; i++) {
      const w = normalizedWins[i];
      if (codeChecks[i]) {
        throw new HttpError(409, 'duplicate_certificate_code', `Certificate / Activation code "${w.certificateCode}" is already in use.`);
      }
      if (certChecks[i] && certChecks[i].length > 0) {
        throw new HttpError(409, 'duplicate_certificate_code', `Certificate code "${w.certificateCode}" is already assigned to a certificate.`);
      }
    }

    const eventMap = new Map();
    for (let i = 0; i < uniqueEventIds.length; i++) {
      const evDoc = eventDocsList[i];
      if (!evDoc) {
        throw new HttpError(404, 'event_not_found', `Selected Central Event "${uniqueEventIds[i]}" was not found.`);
      }
      eventMap.set(uniqueEventIds[i], evDoc);
    }

    if (hasWinsArray && (meta.mintedCount + normalizedWins.length > MAX_BLOCKS || meta.nextBlockSeq + normalizedWins.length - 1 > MAX_BLOCKS)) {
      throw new HttpError(409, 'capacity_reached', 'Adding these wins would exceed the 10,000 maximum block capacity.');
    }

    const shardMap = new Map();
    const shardIdsArr = [...shardIdsToRead];
    for (let i = 0; i < shardIdsArr.length; i++) {
      const sid = shardIdsArr[i];
      const existingShard = shardDocsList[i];
      shardMap.set(sid, existingShard ? { ...existingShard, blocks: { ...(existingShard.blocks || {}) } } : { shardId: sid, blocks: {} });
    }

    // 2. PREPARE & APPLY WRITES
    const ts = nowIso();
    let targetUid = playerUidInput;
    let playerOut = existingPlayer;

    if (replaceExistingCodes) {
      for (const pc of priorCodes) {
        if (pc.data && (pc.data.status === 'unused' || pc.data.status === 'redeeming')) {
          tx.updateDoc('arena_activation_codes', pc.id, {
            status: 'revoked',
            revokedAt: ts,
            revokedReason: 'Superseded by newly issued activation code'
          });
        }
      }
    }

    if (!targetUid) {
      const pSeq = meta.nextPlayerSeq++;
      targetUid = `prov_${pSeq}`;
      playerOut = makePlayerRecord({
        uid: targetUid,
        email,
        name,
        collegeOrg,
        role: 'player',
        accountStatus: 'pending_activation',
        seedNum: pSeq,
        accentColor: accentColorInput
      });
    } else {
      playerOut = { ...existingPlayer, updatedAt: ts };
      if (email && !playerOut.email) playerOut.email = email;
      if (collegeOrg && (!playerOut.collegeOrg || playerOut.collegeOrg === 'Independent Chapter')) playerOut.collegeOrg = collegeOrg;
      if (name) {
        playerOut.name = name;
        playerOut.badgeCode = makeBadgeCode(name);
      }
    }
    playerOut.hasTempPassword = true;
    playerOut.mustChangePassword = true;

    const expiresAt = new Date(Date.now() + expiresDays * 86400000).toISOString();
    const createdEvents = [];
    const createdCertificates = [];
    const mintedBlocks = [];

    for (const w of normalizedWins) {
      let certId = null;
      if (!w.codeOnly) {
        let evDoc = w.eventId ? eventMap.get(w.eventId) : null;
        if (!evDoc) {
          const evSeq = meta.nextEventSeq++;
          const newEvId = formatSeqId('EVT', evSeq);
          evDoc = {
            eventId: newEvId,
            title: w.newEventTitle,
            category: 'Central Event',
            format: '',
            eventDate: '',
            description: '',
            participantUids: [targetUid],
            status: 'completed',
            winnerUid: targetUid,
            mintedBlockSeq: null,
            mintedBlockId: null,
            certificateId: null,
            createdByUid: adminUid,
            declaredByUid: adminUid,
            declaredAt: ts,
            createdAt: ts,
            updatedAt: ts
          };
          eventMap.set(newEvId, evDoc);
          createdEvents.push(evDoc);
        }

        const seq = meta.nextBlockSeq++;
        const seqStr = formatBlockDocId(seq);
        const blockId = formatBlockId(seq);
        const certSeq = meta.nextCertSeq++;
        certId = formatSeqId('CRT', certSeq);
        const historySeq = meta.nextHistorySeq++;
        const historyId = formatSeqId('HIS', historySeq);
        const shardId = getShardId(seq);
        const shardObj = shardMap.get(shardId);

        const blockDoc = {
          seq,
          blockId,
          eventId: evDoc.eventId,
          eventName: evDoc.title,
          mintedByUid: targetUid,
          currentOwnerUid: targetUid,
          previousOwnerUid: null,
          priorOwnerUids: [],
          transferCount: 0,
          reclaimCount: 0,
          lastMatchId: null,
          mintedAt: ts,
          lastTransferAt: null
        };
        if (shardObj) {
          shardObj.blocks[String(seq)] = {
            s: seq,
            id: blockId,
            o: targetUid,
            m: targetUid,
            e: evDoc.eventId,
            en: evDoc.title,
            tc: 0,
            ma: ts,
            lt: null
          };
        }

        const historyDoc = {
          historyId,
          seq,
          blockId,
          type: 'mint',
          fromUid: null,
          toUid: targetUid,
          eventId: evDoc.eventId,
          eventName: evDoc.title,
          challengeId: null,
          matchId: null,
          actorUid: adminUid,
          note: `Central Event Victory — ${evDoc.title}${w.position ? ` (${w.position})` : ''}`,
          createdAt: ts
        };

        const certDoc = {
          certId,
          verificationId: w.certificateCode,
          recipientUid: targetUid,
          recipientName: playerOut.name,
          collegeOrg: playerOut.collegeOrg,
          eventId: evDoc.eventId,
          matchId: null,
          eventName: evDoc.title,
          position: w.position,
          category: evDoc.category || 'Central Event',
          achievedDate: evDoc.eventDate || ts.slice(0, 10),
          status: 'active',
          revokeReason: null,
          revokedByUid: null,
          revokedAt: null,
          attachmentUrl: null,
          issuedByUid: adminUid,
          issuedAt: ts,
          updatedAt: ts
        };

        if (!evDoc.mintedBlockSeq && evDoc.status !== 'completed') {
          const updatedEv = {
            ...evDoc,
            status: 'completed',
            winnerUid: targetUid,
            mintedBlockSeq: seq,
            mintedBlockId: blockId,
            certificateId: certId,
            declaredByUid: adminUid,
            declaredAt: ts,
            updatedAt: ts
          };
          tx.setDoc('arena_events', evDoc.eventId, updatedEv);
          eventMap.set(evDoc.eventId, updatedEv);
        } else if (evDoc.createdByUid === adminUid && !evDoc.mintedBlockSeq && evDoc.eventId && createdEvents.includes(evDoc)) {
          evDoc.mintedBlockSeq = seq;
          evDoc.mintedBlockId = blockId;
          evDoc.certificateId = certId;
          tx.setDoc('arena_events', evDoc.eventId, evDoc);
        } else if (createdEvents.includes(evDoc)) {
          tx.setDoc('arena_events', evDoc.eventId, evDoc);
        }

        playerOut.blocksOwned = (playerOut.blocksOwned || 0) + 1;
        playerOut.centralEventsWon = (playerOut.centralEventsWon || 0) + 1;
        playerOut.enteredLeaderboard = true;
        meta.mintedCount += 1;
        meta.totalCertificatesIssued += 1;
        if (createdEvents.includes(evDoc)) {
          meta.totalEventsConducted += 1;
        }

        tx.setDoc('arena_blocks', seqStr, blockDoc);
        tx.setDoc('arena_block_history', historyId, historyDoc);
        tx.setDoc('arena_certificates', certId, certDoc);
        createdCertificates.push(certDoc);
        mintedBlocks.push(blockDoc);
      }

      const codeDoc = {
        codeHash: w.codeHash,
        playerUid: targetUid,
        verificationId: w.certificateCode,
        certId,
        email: email || (playerOut ? playerOut.email : ''),
        name: name || (playerOut ? playerOut.name : ''),
        collegeOrg: collegeOrg || (playerOut ? playerOut.collegeOrg : ''),
        tempPasswordHash: tempPwObj.hash,
        tempPasswordSalt: tempPwObj.salt,
        status: 'unused',
        expiresAt,
        redeemedByUid: null,
        redeemedAt: null,
        createdByUid: adminUid,
        createdAt: ts
      };
      tx.setDoc('arena_activation_codes', w.codeHash, codeDoc);
    }

    for (const [sid, shardObj] of shardMap.entries()) {
      tx.setDoc('arena_block_shards', sid, shardObj);
    }
    tx.setDoc('arena_players', targetUid, playerOut);

    const audit = makeAuditDoc(meta, {
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'create_activation_code',
      targetType: 'player',
      targetId: targetUid,
      summary: hasWinsArray
        ? `Onboarded ${playerOut.name} (${targetUid}) with ${normalizedWins.length} Central Event certificate code(s)`
        : `Issued manual certificate/activation code for ${playerOut.name} (${targetUid})`,
      details: {
        playerUid: targetUid,
        expiresAt,
        hasTempPassword: true,
        certificateCount: createdCertificates.length,
        mintedBlockCount: mintedBlocks.length
      },
      idempotencyKey: cleanKey
    });

    meta.version += 1;
    meta.updatedAt = ts;

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return {
      statusCode: 201,
      responseBody: {
        ok: true,
        player: sanitizeSelfPlayer(playerOut),
        expiresAt,
        hasTempPassword: true,
        verificationId: primaryCode,
        certificates: createdCertificates,
        mintedBlocks,
        createdEvents
      }
    };
  }, {
    name,
    collegeOrg,
    email,
    playerUid: playerUidInput,
    certificateCodes: allCodes,
    expiresDays,
    accentColor: accentColorInput,
    hasTempPassword: true,
    hasWinsArray
  });

  // Never store plaintext code in arena_idempotency or audit logs; attach only on non-replay creation
  return {
    ...txRes,
    responseBody: txRes.replay
      ? txRes.responseBody
      : { ...txRes.responseBody, activationCode: primaryCode, activationCodes: allCodes }
  };
}

async function adminManagePlayer(store, authAdmin, decoded, body) {
  const adminUid = decoded.uid;
  const idempotencyKey = body.idempotencyKey;
  const playerUid = sanitizeText(body.playerUid, 128);
  const reason = sanitizeText(body.reason, 240);

  if (!playerUid || !reason) {
    throw new HttpError(400, 'missing_fields', 'playerUid and reason are required.');
  }

  const reqPayload = {
    playerUid,
    reason,
    accountStatus: body.accountStatus !== undefined ? sanitizeText(body.accountStatus, 32).toLowerCase() : undefined,
    role: body.role !== undefined ? sanitizeText(body.role, 20).toLowerCase() : undefined,
    name: body.name !== undefined ? sanitizeText(body.name, 80) : undefined,
    collegeOrg: body.collegeOrg !== undefined ? sanitizeText(body.collegeOrg, 100) : undefined,
    bio: body.bio !== undefined ? sanitizeText(body.bio, 300) : undefined
  };

  if (reqPayload.accountStatus !== undefined && !['pending_activation', 'active', 'locked'].includes(reqPayload.accountStatus)) {
    throw new HttpError(400, 'invalid_status', 'Invalid accountStatus.');
  }
  if (reqPayload.role !== undefined && !['player', 'admin'].includes(reqPayload.role)) {
    throw new HttpError(400, 'invalid_role', 'role must be player or admin.');
  }

  const protectedAdminUids = getAdminUids();
  const isProtectedAdmin = protectedAdminUids.includes(playerUid);
  if (isProtectedAdmin && ((reqPayload.accountStatus !== undefined && reqPayload.accountStatus !== 'active') || (reqPayload.role !== undefined && reqPayload.role !== 'admin'))) {
    throw new HttpError(403, 'cannot_modify_protected_admin', 'Cannot lock, deactivate, or demote a protected Master Admin.');
  }
  if (playerUid === adminUid && ((reqPayload.accountStatus !== undefined && reqPayload.accountStatus !== 'active') || (reqPayload.role !== undefined && reqPayload.role !== 'admin'))) {
    throw new HttpError(403, 'cannot_self_demote_or_lock', 'You cannot lock, deactivate, or demote your own admin account.');
  }
  if (playerUid.startsWith('prov_') && (reqPayload.accountStatus === 'active' || reqPayload.role === 'admin')) {
    throw new HttpError(409, 'invalid_provisional_update', 'Provisional profiles must activate with a code before becoming active or admin.');
  }

  const res = await runIdempotentTx(store, adminUid, 'manage_player', idempotencyKey, async (tx, cleanKey) => {
    const [metaRaw, player] = await Promise.all([
      tx.getDoc('arena_meta', 'global'),
      tx.getDoc('arena_players', playerUid)
    ]);

    if (!player) throw new HttpError(404, 'player_not_found', 'Player not found.');

    const next = { ...player };
    if (reqPayload.accountStatus !== undefined) {
      if (!['pending_activation', 'active', 'locked'].includes(reqPayload.accountStatus)) {
        throw new HttpError(400, 'invalid_status', 'Invalid accountStatus.');
      }
      next.accountStatus = reqPayload.accountStatus;
    }
    if (reqPayload.role !== undefined) {
      if (!['player', 'admin'].includes(reqPayload.role)) {
        throw new HttpError(400, 'invalid_role', 'role must be player or admin.');
      }
      next.role = reqPayload.role;
    }
    if (reqPayload.name !== undefined) {
      if (!reqPayload.name) throw new HttpError(400, 'invalid_name', 'Name cannot be empty.');
      next.name = reqPayload.name;
      next.badgeCode = makeBadgeCode(reqPayload.name);
    }
    if (reqPayload.collegeOrg !== undefined) {
      if (!reqPayload.collegeOrg) throw new HttpError(400, 'invalid_college', 'College/Org cannot be empty.');
      next.collegeOrg = reqPayload.collegeOrg;
    }
    if (reqPayload.bio !== undefined) {
      next.bio = reqPayload.bio;
    }
    next.updatedAt = nowIso();

    const meta = ensureMeta(metaRaw);
    const audit = makeAuditDoc(meta, {
      actorUid: adminUid,
      actorRole: 'admin',
      action: 'manage_player',
      targetType: 'player',
      targetId: playerUid,
      summary: `Updated player ${next.name} (${playerUid}): ${reason}`,
      details: { accountStatus: next.accountStatus, role: next.role, reason },
      idempotencyKey: cleanKey
    });

    meta.version += 1;
    meta.updatedAt = nowIso();

    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_players', playerUid, next);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);

    return {
      statusCode: 200,
      responseBody: { ok: true, player: sanitizeSelfPlayer(next) }
    };
  }, reqPayload);

  if (!res.replay && authAdmin && !playerUid.startsWith('prov_')) {
    let shouldRevokeTokens = false;
    if (reqPayload.role !== undefined && typeof authAdmin.setCustomUserClaims === 'function') {
      await authAdmin.setCustomUserClaims(playerUid, { admin: reqPayload.role === 'admin' }).catch(() => {});
      shouldRevokeTokens = true;
    }
    if (reqPayload.accountStatus === 'locked') {
      if (typeof authAdmin.updateUser === 'function') {
        await authAdmin.updateUser(playerUid, { disabled: true }).catch(() => {});
      }
      shouldRevokeTokens = true;
    } else if (reqPayload.accountStatus === 'active') {
      if (typeof authAdmin.updateUser === 'function') {
        await authAdmin.updateUser(playerUid, { disabled: false }).catch(() => {});
      }
    }
    if (shouldRevokeTokens && typeof authAdmin.revokeRefreshTokens === 'function') {
      await authAdmin.revokeRefreshTokens(playerUid).catch(() => {});
    }
  }

  return res;
}

async function completePasswordChange(store, authAdmin, decoded, body) {
  const uid = decoded.uid;
  const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';
  if (newPassword.length < 8 || newPassword.length > 256) {
    throw new HttpError(400, 'weak_password', 'New password must be between 8 and 256 characters.');
  }
  if (!authAdmin || typeof authAdmin.updateUser !== 'function') {
    throw new HttpError(503, 'not_configured', 'Authentication service unavailable.');
  }

  // Update Firebase Auth password FIRST (never store plaintext password in Firestore or logs)
  await authAdmin.updateUser(uid, { password: newPassword });

  return store.runTransaction(async (tx) => {
    const [metaRaw, player] = await Promise.all([
      tx.getDoc('arena_meta', 'global'),
      tx.getDoc('arena_players', uid)
    ]);
    if (!player) {
      throw new HttpError(404, 'player_not_found', 'Arena profile not found.');
    }
    const ts = nowIso();
    const updated = {
      ...player,
      hasTempPassword: false,
      mustChangePassword: false,
      passwordUpdatedAt: ts,
      updatedAt: ts
    };
    const meta = ensureMeta(metaRaw);
    const audit = makeAuditDoc(meta, {
      actorUid: uid,
      actorRole: player.role || 'player',
      action: 'password_changed',
      targetType: 'player',
      targetId: uid,
      summary: `${player.name} replaced temporary password with a personal password`
    });
    meta.version += 1;
    meta.updatedAt = ts;
    tx.setDoc('arena_meta', 'global', meta);
    tx.setDoc('arena_players', uid, updated);
    tx.setDoc('arena_audit_logs', audit.auditId, audit);
    return {
      statusCode: 200,
      responseBody: { ok: true, player: sanitizeSelfPlayer(updated) }
    };
  });
}

async function adminAddEventCategory(store, decoded, body) {
  const adminUid = decoded.uid;
  const category = sanitizeText(body.category, 60);
  if (!category || category.length < 2) {
    throw new HttpError(400, 'invalid_category', 'Category name must be at least 2 characters.');
  }
  return runIdempotentTx(store, adminUid, 'add_event_category', body.idempotencyKey, async (tx, cleanKey) => {
    const meta = ensureMeta(await tx.getDoc('arena_meta', 'global'));
    const existing = Array.isArray(meta.customCategories) ? meta.customCategories : [];
    const matched = existing.find(c => String(c).toLowerCase() === category.toLowerCase());
    if (!matched) {
      meta.customCategories = [...existing, category].slice(0, 60);
      meta.version += 1;
      meta.updatedAt = nowIso();
      const audit = makeAuditDoc(meta, {
        actorUid: adminUid,
        actorRole: 'admin',
        action: 'add_event_category',
        targetType: 'meta',
        targetId: 'customCategories',
        summary: `Added event category: ${category}`,
        idempotencyKey: cleanKey
      });
      tx.setDoc('arena_meta', 'global', meta);
      tx.setDoc('arena_audit_logs', audit.auditId, audit);
    }
    return {
      statusCode: 200,
      responseBody: { ok: true, category: matched || category, customCategories: meta.customCategories }
    };
  }, { category });
}

module.exports = {
  MAX_BLOCKS,
  SHARD_SIZE,
  HttpError,
  parseJsonBody,
  sanitizeText,
  validateEmail,
  validateSafeHttpsUrl,
  validateAvatarUrl,
  validateAttachmentUrl,
  validateIdempotencyKey,
  parseSeqNum,
  compareIsoDesc,
  formatBlockId,
  formatBlockDocId,
  getShardId,
  formatSeqId,
  formatVerificationId,
  makeBadgeCode,
  makePlayerRecord,
  computeLeaderboard,
  buildPublicState,
  verifyCertificatePublic,
  buildPlayerDashboard,
  buildAdminDashboard,
  registerPlayer,
  updatePlayerProfile,
  markNotificationsRead,
  activatePlayerWithCode,
  redeemActivationCodeAuthenticated,
  createChallenge,
  respondChallenge,
  adminCreateOrUpdateEvent,
  adminDeclareEventWinner,
  adminReviewChallenge,
  adminScheduleMatch,
  adminRecordMatchResult,
  adminIssueCertificate,
  adminRevokeCertificate,
  adminCreateActivationCode,
  adminManagePlayer,
  completePasswordChange,
  adminAddEventCategory
};
