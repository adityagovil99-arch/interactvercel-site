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

function isSafeCmsLink(val) {
  if (!val) return true;
  const s = String(val).trim();
  if (!s) return true;
  return /^https:\/\/[^\s]+$/i.test(s) || /^\/(?!\/)/.test(s) || /^assets\//.test(s);
}

function isSafeCmsImage(val) {
  if (!val) return true;
  const s = String(val).trim();
  if (!s) return true;
  if (/^https:\/\/[^\s]+$/i.test(s)) return true;
  if (/^(assets\/|\/(?!\/))/.test(s)) return true;
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(s) && s.length <= 210000) return true;
  return false;
}

function validateNestedCmsUrls(teamData) {
  if (Array.isArray(teamData.competitions)) {
    for (const ev of teamData.competitions) {
      if (ev && ev.link && !isSafeCmsLink(ev.link)) {
        throw new HttpError(400, 'invalid_event_link', 'Competition link must be an https:// URL.');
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
    for (const m of teamData.committeeMembers) {
      if (m && m.image && !isSafeCmsImage(m.image)) {
        throw new HttpError(400, 'invalid_member_image', 'Committee member image must be an https:// URL, local asset path, or PNG/JPEG/WEBP image.');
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
