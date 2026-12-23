const {
  verifyBearerToken,
  isAdminDecodedToken,
  getAuth
} = require('./_firebaseAdmin');
const { getArenaStore } = require('./_arenaStore');
const {
  HttpError,
  parseJsonBody,
  buildAdminDashboard,
  adminCreateOrUpdateEvent,
  adminDeclareEventWinner,
  adminReviewChallenge,
  adminScheduleMatch,
  adminRecordMatchResult,
  adminIssueCertificate,
  adminRevokeCertificate,
  adminCreateActivationCode,
  adminManagePlayer,
  adminAddEventCategory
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

  const authResult = await verifyBearerToken(req, { checkRevoked: true });
  if (authResult.error) {
    return res.status(authResult.status).json({ ok: false, error: authResult.error });
  }
  if (!isAdminDecodedToken(authResult.decoded)) {
    return res.status(403).json({ ok: false, error: 'forbidden', detail: 'Master Admin privileges required.' });
  }

  const store = getArenaStore();
  if (!store) {
    return res.status(503).json({ ok: false, error: 'not_configured', detail: 'Arena database is not configured.' });
  }

  const adminPlayer = await store.getDoc('arena_players', authResult.decoded.uid);
  if (adminPlayer && adminPlayer.accountStatus === 'locked') {
    return res.status(403).json({ ok: false, error: 'account_locked', detail: 'Your Arena account is locked by an administrator.' });
  }

  if (req.method === 'GET') {
    try {
      const dashboard = await buildAdminDashboard(store);
      return res.status(200).json(dashboard);
    } catch (err) {
      return handleError(res, err, 'GET /api/arena-admin');
    }
  }

  if (req.method === 'POST') {
    try {
      const body = parseJsonBody(req);
      const action = body && body.action ? String(body.action).trim() : '';
      if (!action) {
        return res.status(400).json({ ok: false, error: 'missing_action' });
      }

      let txRes;
      switch (action) {
        case 'create_event':
          txRes = await adminCreateOrUpdateEvent(store, authResult.decoded, body, false);
          break;
        case 'update_event':
          txRes = await adminCreateOrUpdateEvent(store, authResult.decoded, body, true);
          break;
        case 'declare_event_winner':
          txRes = await adminDeclareEventWinner(store, authResult.decoded, body);
          break;
        case 'review_challenge':
          txRes = await adminReviewChallenge(store, authResult.decoded, body);
          break;
        case 'schedule_match':
          txRes = await adminScheduleMatch(store, authResult.decoded, body);
          break;
        case 'record_match_result':
          txRes = await adminRecordMatchResult(store, authResult.decoded, body);
          break;
        case 'issue_certificate':
          txRes = await adminIssueCertificate(store, authResult.decoded, body);
          break;
        case 'revoke_certificate':
          txRes = await adminRevokeCertificate(store, authResult.decoded, body);
          break;
        case 'create_activation_code':
        case 'create_provisional_player':
          txRes = await adminCreateActivationCode(store, authResult.decoded, body, action);
          break;
        case 'manage_player':
          txRes = await adminManagePlayer(store, getAuth(), authResult.decoded, body);
          break;
        case 'add_event_category':
          txRes = await adminAddEventCategory(store, authResult.decoded, body);
          break;
        default:
          return res.status(400).json({ ok: false, error: 'unknown_action' });
      }

      return res.status(txRes.statusCode).json(txRes.responseBody);
    } catch (err) {
      return handleError(res, err, 'POST /api/arena-admin');
    }
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ ok: false, error: 'method_not_allowed' });
};
