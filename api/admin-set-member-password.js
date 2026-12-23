const {
  getAdminUids,
  isAdminDecodedToken,
  getAuth,
  verifyBearerToken
} = require('./_firebaseAdmin');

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

  const authAdmin = getAuth();
  if (!authAdmin) {
    return res.status(503).json({ error: 'not_configured' });
  }

  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    const rawEmail = payload && payload.email ? String(payload.email).trim().toLowerCase() : '';
    const password = payload && typeof payload.password === 'string' ? payload.password : '';
    const displayName = payload && payload.displayName ? String(payload.displayName).trim() : '';

    if (!rawEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      return res.status(400).json({ error: 'invalid_email', detail: 'Please enter a valid email address.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'weak_password', detail: 'Password must be at least 8 characters.' });
    }

    const adminUids = getAdminUids();
    try {
      const existing = await authAdmin.getUserByEmail(rawEmail);
      if (adminUids.includes(existing.uid) || (existing.customClaims && existing.customClaims.admin === true)) {
        return res.status(403).json({ error: 'cannot_modify_master_admin', detail: 'Cannot overwrite Master Admin password here.' });
      }
      const updatePayload = { password };
      if (displayName) updatePayload.displayName = displayName;
      await authAdmin.updateUser(existing.uid, updatePayload);
      if (typeof authAdmin.revokeRefreshTokens === 'function') {
        await authAdmin.revokeRefreshTokens(existing.uid);
      }
      return res.status(200).json({ ok: true, mode: 'updated' });
    } catch (lookupErr) {
      if (lookupErr && lookupErr.code === 'auth/user-not-found') {
        const createPayload = { email: rawEmail, password };
        if (displayName) createPayload.displayName = displayName;
        await authAdmin.createUser(createPayload);
        return res.status(200).json({ ok: true, mode: 'created' });
      }
      throw lookupErr;
    }
  } catch (err) {
    console.error('POST /api/admin-set-member-password failed:', err);
    const code = err && err.code ? String(err.code) : '';
    const detail = err && err.message ? String(err.message) : 'Failed to update member password.';
    const status = (code === 'auth/invalid-email' || code === 'auth/invalid-password') ? 400 : 500;
    return res.status(status).json({ error: code || 'server_error', detail });
  }
};
