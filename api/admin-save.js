const {
  COLLECTION_NAME,
  DOC_ID,
  col,
  getFirestore,
  isAdminDecodedToken,
  verifyBearerToken,
  stripPasscodes
} = require('./_firebaseAdmin');
const { HttpError, parseJsonBody } = require('./_arenaLedger');

const ARRAY_KEYS = [
  'tenures',
  'leaderboard',
  'committeeMembers',
  'externalMembers',
  'externalLeaderboard',
  'externalDemerits',
  'externalWarnings',
  'competitions',
  'peerRatings',
  'demerits',
  'warnings',
  'offerLetterRequests',
  'appreciations',
  'appreciationTasks',
  'workLogs',
  'dailyUpdates',
  'memberLeaves',
  'memberResponsibilities'
];

const MAX_CMS_IMAGE_LEN = 550000; // ~403 KB raw (~1 MB Firestore doc cap still enforced)

function isValidHttpsUrl(s) {
  if (!/^https:\/\//i.test(s)) return false;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' && Boolean(u.hostname);
  } catch (_) {
    return false;
  }
}

function isSafeCmsLink(val) {
  if (!val) return true;
  const s = String(val).trim();
  if (!s) return true;
  return isValidHttpsUrl(s) || /^\/(?!\/)/.test(s) || /^(?:\.\/)?assets\//.test(s);
}

function getCmsImageRejectionReason(val) {
  if (!val) return null;
  const s = String(val).trim();
  if (!s) return null;
  if (isValidHttpsUrl(s)) return null;
  if (/^(?:(?:\.\/)?assets\/|\/(?!\/))/.test(s)) return null;
  if (/^data:image\//i.test(s)) {
    const fmtMatch = s.match(/^data:image\/([a-z0-9+.-]+);base64,/i);
    if (!fmtMatch) return 'malformed embedded image data';
    const fmt = fmtMatch[1].toLowerCase();
    if (!['png', 'jpeg', 'jpg', 'webp'].includes(fmt)) {
      return `unsupported image format "${fmt}" (use PNG, JPEG, or WEBP)`;
    }
    if (!/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(s)) {
      return 'embedded image data contains invalid characters';
    }
    if (s.length > MAX_CMS_IMAGE_LEN) {
      const approxKb = Math.round((s.length * 0.75) / 1024);
      const maxKb = Math.round((MAX_CMS_IMAGE_LEN * 0.75) / 1024);
      return `uploaded photo is too large (~${approxKb} KB; max ~${maxKb} KB)`;
    }
    return null;
  }
  if (/^http:\/\//i.test(s)) {
    return 'uses http:// instead of https://';
  }
  return 'must be an https:// URL, local asset path (assets/...), or PNG/JPEG/WEBP image';
}

function validateNestedCmsUrls(teamData) {
  if (Array.isArray(teamData.competitions)) {
    for (const ev of teamData.competitions) {
      if (ev && ev.link && !isSafeCmsLink(ev.link)) {
        const label = ev.title ? `"${String(ev.title).trim()}"` : 'a competition';
        throw new HttpError(400, 'invalid_event_link', `Competition link for ${label} must be an https:// URL.`);
      }
    }
  }
  if (teamData.impactContent && typeof teamData.impactContent === 'object') {
    const ic = teamData.impactContent;
    if (ic.ctaWhatsappUrl && !isSafeCmsLink(ic.ctaWhatsappUrl)) {
      throw new HttpError(400, 'invalid_cta_url', 'CTA WhatsApp URL must be an https:// URL.');
    }
    if (ic.ctaPartnerUrl && !isSafeCmsLink(ic.ctaPartnerUrl)) {
      throw new HttpError(400, 'invalid_cta_url', 'CTA Partner URL must be an https:// URL.');
    }
  }
  if (Array.isArray(teamData.committeeMembers)) {
    for (let i = 0; i < teamData.committeeMembers.length; i++) {
      const m = teamData.committeeMembers[i];
      if (!m) continue;
      const memberName = (m.name && String(m.name).trim()) || m.id || `Member #${i + 1}`;
      if (m.image) {
        const reason = getCmsImageRejectionReason(m.image);
        if (reason) {
          throw new HttpError(400, 'invalid_member_image', `Photo error for "${memberName}": ${reason}.`);
        }
      }
      if (m.offerLetterUrl && !isValidHttpsUrl(String(m.offerLetterUrl).trim())) {
        throw new HttpError(400, 'invalid_offer_url', `Offer Letter link for "${memberName}" must be an https:// URL.`);
      }
      if (m.offerLockOverride !== undefined && m.offerLockOverride !== null && m.offerLockOverride !== '' &&
          !['inherit', 'unlocked', 'points_required', 'locked_all'].includes(m.offerLockOverride)) {
        throw new HttpError(400, 'invalid_offer_lock', `Invalid Offer Letter lock override for "${memberName}".`);
      }
      if (m.offerMinPointsOverride !== undefined && m.offerMinPointsOverride !== null && m.offerMinPointsOverride !== '') {
        const mp = Number(m.offerMinPointsOverride);
        if (!Number.isFinite(mp) || mp < 0) {
          throw new HttpError(400, 'invalid_offer_points', `Offer Letter minimum points for "${memberName}" must be 0 or higher.`);
        }
      }
      if (m.monthlyLeaveLimit !== undefined && m.monthlyLeaveLimit !== null && m.monthlyLeaveLimit !== '') {
        const ml = Number(m.monthlyLeaveLimit);
        if (!Number.isFinite(ml) || ml < 0 || ml > 31) {
          throw new HttpError(400, 'invalid_leave_limit', `Monthly holiday limit for "${memberName}" must be between 0 and 31 days.`);
        }
      }
      if (m.terminationDemeritLimit !== undefined && m.terminationDemeritLimit !== null && m.terminationDemeritLimit !== '') {
        const tl = Number(m.terminationDemeritLimit);
        if (!Number.isFinite(tl) || tl < 1 || tl > 999) {
          throw new HttpError(400, 'invalid_termination_limit', `Termination limit for "${memberName}" must be between 1 and 999 negative points.`);
        }
      }
    }
  }
  if (Array.isArray(teamData.externalMembers)) {
    for (let i = 0; i < teamData.externalMembers.length; i++) {
      const m = teamData.externalMembers[i];
      if (!m) continue;
      const memberName = (m.name && String(m.name).trim()) || m.id || `Volunteer #${i + 1}`;
      if (m.image) {
        const reason = getCmsImageRejectionReason(m.image);
        if (reason) {
          throw new HttpError(400, 'invalid_member_image', `Photo error for "${memberName}": ${reason}.`);
        }
      }
      if (m.offerLetterUrl && !isValidHttpsUrl(String(m.offerLetterUrl).trim())) {
        throw new HttpError(400, 'invalid_offer_url', `Offer Letter link for "${memberName}" must be an https:// URL.`);
      }
      if (m.offerLockOverride !== undefined && m.offerLockOverride !== null && m.offerLockOverride !== '' &&
          !['inherit', 'unlocked', 'points_required', 'locked_all'].includes(m.offerLockOverride)) {
        throw new HttpError(400, 'invalid_offer_lock', `Invalid Offer Letter lock override for "${memberName}".`);
      }
      if (m.offerMinPointsOverride !== undefined && m.offerMinPointsOverride !== null && m.offerMinPointsOverride !== '') {
        const mp = Number(m.offerMinPointsOverride);
        if (!Number.isFinite(mp) || mp < 0) {
          throw new HttpError(400, 'invalid_offer_points', `Offer Letter minimum points for "${memberName}" must be 0 or higher.`);
        }
      }
      if (m.monthlyLeaveLimit !== undefined && m.monthlyLeaveLimit !== null && m.monthlyLeaveLimit !== '') {
        const ml = Number(m.monthlyLeaveLimit);
        if (!Number.isFinite(ml) || ml < 0 || ml > 31) {
          throw new HttpError(400, 'invalid_leave_limit', `Monthly holiday limit for "${memberName}" must be between 0 and 31 days.`);
        }
      }
      if (m.terminationDemeritLimit !== undefined && m.terminationDemeritLimit !== null && m.terminationDemeritLimit !== '') {
        const tl = Number(m.terminationDemeritLimit);
        if (!Number.isFinite(tl) || tl < 1 || tl > 999) {
          throw new HttpError(400, 'invalid_termination_limit', `Termination limit for "${memberName}" must be between 1 and 999 negative points.`);
        }
      }
    }
  }
  if (teamData.vaultContent && teamData.vaultContent.cardPolicies && typeof teamData.vaultContent.cardPolicies === 'object') {
    for (const [key, cfg] of Object.entries(teamData.vaultContent.cardPolicies)) {
      if (!cfg || typeof cfg !== 'object') continue;
      if (cfg.lockMode !== undefined && cfg.lockMode !== null && cfg.lockMode !== '' &&
          !['unlocked', 'points_required', 'locked_all'].includes(cfg.lockMode)) {
        throw new HttpError(400, 'invalid_vault_mode', `Invalid lock mode for Career Vault card "${key}".`);
      }
      if (cfg.minPoints !== undefined && cfg.minPoints !== null && cfg.minPoints !== '') {
        const n = Number(cfg.minPoints);
        if (!Number.isFinite(n) || n < 0) {
          throw new HttpError(400, 'invalid_vault_points', `Minimum points for Career Vault card "${key}" must be 0 or higher.`);
        }
      }
    }
  }
  if (teamData.vaultContent && Array.isArray(teamData.vaultContent.customCards)) {
    for (let i = 0; i < teamData.vaultContent.customCards.length; i++) {
      const c = teamData.vaultContent.customCards[i];
      if (!c || typeof c !== 'object') continue;
      const label = (c.title && String(c.title).trim()) || `Custom Card #${i + 1}`;
      if (c.linkUrl && !isValidHttpsUrl(String(c.linkUrl).trim())) {
        throw new HttpError(400, 'invalid_vault_link', `Link URL for Career Vault item "${label}" must start with https://`);
      }
      if (c.lockMode !== undefined && c.lockMode !== null && c.lockMode !== '' &&
          !['unlocked', 'points_required', 'locked_all'].includes(c.lockMode)) {
        throw new HttpError(400, 'invalid_vault_mode', `Invalid lock mode for Career Vault item "${label}".`);
      }
      if (c.minPoints !== undefined && c.minPoints !== null && c.minPoints !== '') {
        const n = Number(c.minPoints);
        if (!Number.isFinite(n) || n < 0) {
          throw new HttpError(400, 'invalid_vault_points', `Minimum points for Career Vault item "${label}" must be 0 or higher.`);
        }
      }
    }
  }
}

function extractRecentIdTimestamp(id) {
  const m = String(id || '').match(/^(?:req|review|claim|wlog|dupd|leave|dem|resp)-(\d{10,})(?:-\d+)?$/);
  return m ? Number(m[1]) : 0;
}

function mergeRecentResponsibilities(incomingArr, serverArr, windowMs = 15000) {
  const base = mergeRecentConcurrentItems(incomingArr, serverArr, windowMs);
  if (!Array.isArray(serverArr) || serverArr.length === 0) return base;
  const cutoff = Date.now() - windowMs;
  const serverById = new Map(serverArr.filter(x => x && x.id).map(x => [x.id, x]));
  return base.map(item => {
    if (!item || !item.id) return item;
    const srv = serverById.get(item.id);
    if (srv && srv.updatedAt) {
      const srvMs = new Date(srv.updatedAt).getTime();
      const incMs = item.updatedAt ? new Date(item.updatedAt).getTime() : 0;
      if (Number.isFinite(srvMs) && srvMs >= cutoff && srvMs > incMs) return srv;
    }
    return item;
  });
}

function mergeRecentWorkLogs(incomingArr, serverArr, windowMs = 15000) {
  const base = mergeRecentConcurrentItems(incomingArr, serverArr, windowMs);
  if (!Array.isArray(serverArr) || serverArr.length === 0) return base;
  const cutoff = Date.now() - windowMs;
  const serverById = new Map(serverArr.filter(x => x && x.id).map(x => [x.id, x]));
  return base.map(item => {
    if (!item || !item.id || item.status !== 'active') return item;
    const srv = serverById.get(item.id);
    if (srv && srv.status === 'completed' && srv.endedAt) {
      const endedMs = new Date(srv.endedAt).getTime();
      if (Number.isFinite(endedMs) && endedMs >= cutoff) return srv;
    }
    return item;
  });
}

function mergeRecentDailyUpdates(incomingArr, serverArr, windowMs = 15000) {
  const base = mergeRecentConcurrentItems(incomingArr, serverArr, windowMs);
  if (!Array.isArray(serverArr) || serverArr.length === 0) return base;
  const cutoff = Date.now() - windowMs;
  const serverById = new Map(serverArr.filter(x => x && x.id).map(x => [x.id, x]));
  return base.map(item => {
    if (!item || !item.id) return item;
    const srv = serverById.get(item.id);
    if (srv && srv.submittedAt) {
      const srvMs = new Date(srv.submittedAt).getTime();
      const incMs = item.submittedAt ? new Date(item.submittedAt).getTime() : 0;
      if (Number.isFinite(srvMs) && srvMs >= cutoff && srvMs > incMs) return srv;
    }
    return item;
  });
}

function mergeRecentConcurrentItems(incomingArr, serverArr, windowMs = 15000) {
  const base = Array.isArray(incomingArr) ? [...incomingArr] : [];
  if (!Array.isArray(serverArr) || serverArr.length === 0) return base;
  const seenIds = new Set(base.map(x => x && x.id).filter(Boolean));
  const cutoff = Date.now() - windowMs;
  for (const sItem of serverArr) {
    if (!sItem || !sItem.id || seenIds.has(sItem.id)) continue;
    if (extractRecentIdTimestamp(sItem.id) >= cutoff) {
      base.unshift(sItem);
      seenIds.add(sItem.id);
    }
  }
  return base;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authResult = await verifyBearerToken(req, { checkRevoked: true });
  if (authResult.error) {
    return res.status(authResult.status).json({ error: authResult.error });
  }

  if (!isAdminDecodedToken(authResult.decoded)) {
    return res.status(403).json({ error: 'forbidden' });
  }

  const db = getFirestore();
  if (!db) {
    return res.status(503).json({ error: 'not_configured' });
  }

  try {
    const payload = parseJsonBody(req);
    const teamData = payload && payload.data ? payload.data : payload;
    if (!teamData || typeof teamData !== 'object' || Array.isArray(teamData)) {
      return res.status(400).json({ error: 'invalid_payload' });
    }

    for (const k of ARRAY_KEYS) {
      if (teamData[k] !== undefined && !Array.isArray(teamData[k])) {
        return res.status(400).json({ error: 'invalid_schema', detail: `${k} must be an array.` });
      }
    }

    validateNestedCmsUrls(teamData);
    const sanitized = stripPasscodes(teamData);
    const docRef = db.collection(col(COLLECTION_NAME)).doc(DOC_ID);

    await db.runTransaction(async (tx) => {
      const snap = await tx.get(docRef);
      const current = snap.exists ? (snap.data() || {}) : {};
      sanitized.offerLetterRequests = mergeRecentConcurrentItems(
        sanitized.offerLetterRequests,
        current.offerLetterRequests
      );
      sanitized.peerRatings = mergeRecentConcurrentItems(
        sanitized.peerRatings,
        current.peerRatings
      );
      sanitized.workLogs = mergeRecentWorkLogs(
        sanitized.workLogs,
        current.workLogs
      );
      sanitized.dailyUpdates = mergeRecentDailyUpdates(
        sanitized.dailyUpdates,
        current.dailyUpdates
      );
      sanitized.memberLeaves = mergeRecentConcurrentItems(
        sanitized.memberLeaves,
        current.memberLeaves
      );
      sanitized.memberResponsibilities = mergeRecentResponsibilities(
        sanitized.memberResponsibilities,
        current.memberResponsibilities
      );
      sanitized.lastSavedByUid = authResult.decoded.uid;
      sanitized.lastSavedAt = new Date().toISOString();
      tx.set(docRef, sanitized);
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.code, detail: err.detail });
    }
    console.error('POST /api/admin-save failed:', err);
    const msg = err && err.message ? String(err.message) : '';
    const isTooLarge = msg.includes('exceeds the maximum allowed size') || msg.includes('1048576') || msg.includes('too large');
    return res.status(isTooLarge ? 413 : 500).json({
      error: isTooLarge ? 'payload_too_large' : 'server_error',
      detail: isTooLarge ? 'Database document exceeded 1 MB limit (reduce uploaded photo sizes).' : 'Cloud write failed.'
    });
  }
};
