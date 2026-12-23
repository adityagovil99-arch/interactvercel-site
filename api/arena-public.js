const { checkRateLimit, getClientIp } = require('./_firebaseAdmin');
const { getArenaStore } = require('./_arenaStore');
const {
  HttpError,
  buildPublicState,
  verifyCertificatePublic
} = require('./_arenaLedger');

function getQueryParams(req) {
  if (req && req.query && typeof req.query === 'object') {
    return req.query;
  }
  const url = (req && req.url) || '/';
  const parsed = new URL(url, 'http://localhost');
  return Object.fromEntries(parsed.searchParams.entries());
}

function handleError(res, err, label) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ ok: false, error: err.code, detail: err.detail });
  }
  console.error(`${label} failed:`, err);
  return res.status(500).json({ ok: false, error: 'server_error', detail: 'Internal server error.' });
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  const store = getArenaStore();
  if (!store) {
    return res.status(503).json({ ok: false, error: 'not_configured', detail: 'Arena database is not configured.' });
  }

  try {
    const query = getQueryParams(req);
    if (query.verify !== undefined && query.verify !== '') {
      const ip = getClientIp(req);
      const rl = checkRateLimit(`verify:${ip}`, 40, 60000);
      if (!rl.allowed) {
        return res.status(429).json({ ok: false, error: 'rate_limited', detail: 'Too many verification requests. Please wait a minute.' });
      }
      const certRes = await verifyCertificatePublic(store, query.verify);
      return res.status(200).json(certRes);
    }

    const state = await buildPublicState(store);
    return res.status(200).json(state);
  } catch (err) {
    return handleError(res, err, 'GET /api/arena-public');
  }
};
