const {
  verifyBearerToken,
  getAuth,
  checkStoreRateLimit,
  getClientIp,
  sha256Hex
} = require('./_firebaseAdmin');
const { getArenaStore } = require('./_arenaStore');
const {
  HttpError,
  parseJsonBody,
  sanitizeText,
  buildPlayerDashboard,
  updatePlayerProfile,
  markNotificationsRead,
  activatePlayerWithCode,
  redeemActivationCodeAuthenticated,
  completePasswordChange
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

  const store = getArenaStore();
  if (!store) {
    return res.status(503).json({ ok: false, error: 'not_configured', detail: 'Arena database is not configured.' });
  }

  if (req.method === 'GET') {
    const authResult = await verifyBearerToken(req, { checkRevoked: true });
    if (authResult.error) {
      return res.status(authResult.status).json({ ok: false, error: authResult.error });
    }
    try {
      const dashboard = await buildPlayerDashboard(store, authResult.decoded);
      return res.status(200).json(dashboard);
    } catch (err) {
      return handleError(res, err, 'GET /api/arena-auth');
    }
  }

  if (req.method === 'POST') {
    try {
      const body = parseJsonBody(req);
      const action = body && body.action ? String(body.action).trim() : '';
      if (!action) {
        return res.status(400).json({ ok: false, error: 'missing_action' });
      }

      if (action === 'activate') {
        const ip = getClientIp(req);
        const rawCode = sanitizeText(body.activationCode, 64).toUpperCase();
        const codeHash = rawCode ? sha256Hex(rawCode) : 'empty';

        const rlIp = await checkStoreRateLimit(store, `activate:ip:${ip}`, 10, 300000);
        if (!rlIp.allowed) {
          return res.status(429).json({ ok: false, error: 'rate_limited', detail: 'Too many activation attempts from this IP. Please wait 5 minutes.' });
        }
        const rlCode = await checkStoreRateLimit(store, `activate:code:${codeHash}`, 5, 900000);
        if (!rlCode.allowed) {
          return res.status(429).json({ ok: false, error: 'rate_limited', detail: 'Too many attempts for this activation code. Please wait 15 minutes.' });
        }

        const out = await activatePlayerWithCode(store, getAuth(), body);
        return res.status(200).json(out);
      }

      const authResult = await verifyBearerToken(req, { checkRevoked: true });
      if (authResult.error) {
        return res.status(authResult.status).json({ ok: false, error: authResult.error });
      }

      let txRes;
      if (action === 'register') {
        return res.status(403).json({
          ok: false,
          error: 'registration_closed',
          detail: 'Open registration is disabled. Only InteractUp-certified players can create an account using the one-time Activation Code issued with their certificate.'
        });
      } else if (action === 'redeem_activation_code') {
        const ip = getClientIp(req);
        const rlUid = await checkStoreRateLimit(store, `redeem:uid:${authResult.decoded.uid}`, 10, 300000);
        const rlIp = await checkStoreRateLimit(store, `redeem:ip:${ip}`, 15, 300000);
        if (!rlUid.allowed || !rlIp.allowed) {
          return res.status(429).json({ ok: false, error: 'rate_limited', detail: 'Too many activation code attempts. Please wait 5 minutes.' });
        }
        txRes = await redeemActivationCodeAuthenticated(store, authResult.decoded, body);
      } else if (action === 'update_profile') {
        txRes = await updatePlayerProfile(store, authResult.decoded, body);
      } else if (action === 'mark_notifications_read') {
        txRes = await markNotificationsRead(store, authResult.decoded, body);
      } else if (action === 'complete_password_change') {
        txRes = await completePasswordChange(store, getAuth(), authResult.decoded, body);
      } else {
        return res.status(400).json({ ok: false, error: 'unknown_action' });
      }

      return res.status(txRes.statusCode).json(txRes.responseBody);
    } catch (err) {
      return handleError(res, err, 'POST /api/arena-auth');
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ ok: false, error: 'method_not_allowed' });
};
