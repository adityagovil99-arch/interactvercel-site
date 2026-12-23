const { verifyBearerToken, checkStoreRateLimit, getClientIp } = require('./_firebaseAdmin');
const { getArenaStore } = require('./_arenaStore');
const {
  HttpError,
  parseJsonBody,
  createChallenge,
  respondChallenge
} = require('./_arenaLedger');

function handleError(res, err, label) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ ok: false, error: err.code, detail: err.detail });
  }
  console.error(`${label} failed:`, err);
  return res.status(500).json({ ok: false, error: 'server_error', detail: 'Internal server error.' });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const authResult = await verifyBearerToken(req, { checkRevoked: true });
  if (authResult.error) {
    return res.status(authResult.status).json({ ok: false, error: authResult.error });
  }

  const store = getArenaStore();
  if (!store) {
    return res.status(503).json({ ok: false, error: 'not_configured', detail: 'Arena database is not configured.' });
  }

  try {
    const body = parseJsonBody(req);
    const action = body && body.action ? String(body.action).trim() : '';
    if (!action) {
      return res.status(400).json({ ok: false, error: 'missing_action' });
    }

    const ip = getClientIp(req);
    const rlUid = await checkStoreRateLimit(store, `challenge:uid:${authResult.decoded.uid}`, 30, 60000);
    const rlIp = await checkStoreRateLimit(store, `challenge:ip:${ip}`, 40, 60000);
    if (!rlUid.allowed || !rlIp.allowed) {
      return res.status(429).json({ ok: false, error: 'rate_limited', detail: 'Too many challenge actions. Please wait a minute.' });
    }

    let txRes;
    if (action === 'create_challenge') {
      txRes = await createChallenge(store, authResult.decoded, body);
    } else if (action === 'respond_challenge') {
      txRes = await respondChallenge(store, authResult.decoded, body);
    } else {
      return res.status(400).json({ ok: false, error: 'unknown_action' });
    }

    return res.status(txRes.statusCode).json(txRes.responseBody);
  } catch (err) {
    return handleError(res, err, 'POST /api/arena-challenges');
  }
};
