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
  'competitions',
  'peerRatings',
  'demerits',
  'warnings',
  'offerLetterRequests',
  'appreciations',
  'appreciationTasks'
];

const MAX_CMS_IMAGE_LEN = 400000; // ~300 KB base64 (~1 MB Firestore doc cap still enforced)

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
      return `uploaded photo is too large (~${approxKb} KB; max ~300 KB)`;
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
      if (!m || !m.image) continue;
      const reason = getCmsImageRejectionReason(m.image);
      if (reason) {
        const memberName = (m.name && String(m.name).trim()) || m.id || `Member #${i + 1}`;
        throw new HttpError(
          400,
          'invalid_member_image',
          `Photo error for "${memberName}": ${reason}.`
        );
      }
    }
  }
}

function extractRecentIdTimestamp(id) {
  const m = String(id || '').match(/^(?:req|review|claim)-(\d{10,})$/);
  return m ? Number(m[1]) : 0;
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
