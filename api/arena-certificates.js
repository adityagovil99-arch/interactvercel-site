const fs = require('fs');
const path = require('path');
const {
  verifyBearerToken,
  isAdminDecodedToken,
  checkStoreRateLimit,
  getClientIp
} = require('./_firebaseAdmin');
const { getArenaStore } = require('./_arenaStore');
const {
  HttpError,
  sanitizeText,
  parseSeqNum,
  compareIsoDesc,
  verifyCertificatePublic
} = require('./_arenaLedger');

let _cachedLogoDataUri = null;
function getLogoDataUri() {
  if (_cachedLogoDataUri !== null) return _cachedLogoDataUri;
  try {
    const logoPath = path.join(__dirname, '..', 'assets', 'images', 'logo.png');
    const b64 = fs.readFileSync(logoPath).toString('base64');
    _cachedLogoDataUri = `data:image/png;base64,${b64}`;
  } catch (_) {
    _cachedLogoDataUri = '';
  }
  return _cachedLogoDataUri;
}

function getQueryParams(req) {
  if (req && req.query && typeof req.query === 'object') {
    return req.query;
  }
  const url = (req && req.url) || '/';
  const parsed = new URL(url, 'http://localhost');
  return Object.fromEntries(parsed.searchParams.entries());
}

function escapeXml(val) {
  return String(val === undefined || val === null ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderCertificateSvg(cert) {
  const isRevoked = cert.status === 'revoked';
  const primaryBlue = isRevoked ? '#7f1d1d' : '#0b4280';
  const darkBlue = isRevoked ? '#450a0a' : '#0a2540';
  const logoUri = getLogoDataUri();
  const logoMarkup = logoUri
    ? `<image href="${logoUri}" x="92" y="86" width="94" height="94" preserveAspectRatio="xMidYMid meet"/>`
    : `<text x="96" y="138" font-family="Georgia,serif" font-size="22" font-weight="700" fill="${primaryBlue}">InteractUP</text>`;
  const adityaSigMarkup = `<g transform="translate(-88,-66) scale(0.8)" fill="none" stroke="${isRevoked ? '#7f1d1d' : '#0b2c59'}" stroke-linecap="round" stroke-linejoin="round">
      <path d="M 18 56 C 24 36, 36 16, 44 12 C 47 10, 48 16, 46 30 C 44 42, 42 50, 42 55" stroke-width="2.8"/>
      <path d="M 22 41 C 32 39, 44 37, 56 35" stroke-width="2.0"/>
      <path d="M 78 18 C 68 15, 58 26, 56 38 C 54 49, 60 55, 69 52 C 76 49, 80 41, 80 35 L 71 36" stroke-width="2.6"/>
      <path d="M 80 39 C 83 47, 92 49, 98 43 C 102 38, 100 32, 95 32 C 90 32, 87 38, 90 43 C 93 47, 100 47, 106 38 C 109 34, 111 45, 116 45 C 121 45, 126 35, 129 33 C 130 39, 130 45, 134 45 C 139 45, 146 28, 151 16 C 149 28, 145 43, 149 46 C 154 49, 165 40, 176 34" stroke-width="2.3"/>
      <circle cx="131" cy="25" r="1.6" fill="${isRevoked ? '#7f1d1d' : '#0b2c59'}" stroke="none"/>
      <path d="M 38 61 C 88 56, 142 50, 198 47" stroke-width="1.6"/>
    </g>`;

  const watermark = isRevoked
    ? `<text x="528" y="400" text-anchor="middle" font-family="Montserrat,Segoe UI,sans-serif" font-size="92" font-weight="900" letter-spacing="8" fill="rgba(190,18,60,0.20)" transform="rotate(-18 528 400)">REVOKED</text>`
    : '';

  // Subtle decorative background diamonds
  const bgDiamonds = [
    'M 210 120 L 360 270 L 210 420 L 60 270 Z',
    'M 850 180 L 1000 330 L 850 480 L 700 330 Z',
    'M 420 50 L 560 190 L 420 330 L 280 190 Z',
    'M 640 420 L 780 560 L 640 700 L 500 560 Z'
  ].map(d => `<path d="${d}" fill="rgba(11,66,128,0.025)"/>`).join('\n    ');

  // Subtle diagonal hairline grid
  const gridLines = [];
  for (let i = -750; i < 1200; i += 140) {
    gridLines.push(`<line x1="${i}" y1="0" x2="${i + 746}" y2="746" stroke="rgba(148,163,184,0.16)" stroke-width="1"/>`);
    gridLines.push(`<line x1="${i + 746}" y1="0" x2="${i}" y2="746" stroke="rgba(148,163,184,0.14)" stroke-width="1"/>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1056" height="746" viewBox="0 0 1056 746">
  <defs>
    <linearGradient id="iuGold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#9a6b08"/>
      <stop offset="35%" stop-color="#e2b74a"/>
      <stop offset="60%" stop-color="#c99316"/>
      <stop offset="100%" stop-color="#8b5e04"/>
    </linearGradient>
    <linearGradient id="iuGoldSoft" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#d4b072" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#b48a46" stop-opacity="0.22"/>
    </linearGradient>
    <linearGradient id="iuNavy" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${isRevoked ? '#991b1b' : '#1253a3'}"/>
      <stop offset="55%" stop-color="${primaryBlue}"/>
      <stop offset="100%" stop-color="${darkBlue}"/>
    </linearGradient>
    <linearGradient id="iuWaveSoft" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${isRevoked ? '#fca5a5' : '#4f7ea8'}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="${isRevoked ? '#fecaca' : '#94b3cd'}" stop-opacity="0.08"/>
    </linearGradient>
    <radialGradient id="iuSealGold" cx="40%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#fce28b"/>
      <stop offset="45%" stop-color="#d9a520"/>
      <stop offset="100%" stop-color="#956506"/>
    </radialGradient>
  </defs>

  <!-- Crisp Paper Background -->
  <rect width="1056" height="746" fill="#fcfdff"/>
  ${bgDiamonds}
  ${gridLines.join('\n  ')}

  <!-- Soft Secondary Corner Arcs -->
  <path d="M 0 0 L 420 0 C 310 72, 160 112, 0 120 Z" fill="url(#iuWaveSoft)"/>
  <path d="M 190 0 C 260 40, 355 58, 490 52 C 360 18, 285 4, 240 0 Z" fill="url(#iuGoldSoft)"/>
  <path d="M 1056 746 L 620 746 C 735 678, 895 645, 1056 640 Z" fill="url(#iuWaveSoft)"/>

  <!-- Fine Outer Frame -->
  <rect x="58" y="54" width="940" height="638" fill="#ffffff" fill-opacity="0.72" stroke="${isRevoked ? '#991b1b' : '#48607e'}" stroke-width="2.5"/>

  <!-- Top-Right Royal Navy & Gold Ribbon Swooshes -->
  <path d="M 735 0 C 815 95, 920 185, 1056 260 L 1056 0 Z" fill="url(#iuNavy)"/>
  <path d="M 780 0 C 850 85, 945 162, 1056 226 L 1056 184 C 962 128, 882 65, 834 0 Z" fill="url(#iuGold)"/>
  <path d="M 885 0 C 930 58, 990 105, 1056 140 L 1056 0 Z" fill="${darkBlue}" fill-opacity="0.72"/>

  <!-- Bottom-Left Royal Navy & Gold Ribbon Swooshes -->
  <path d="M 0 515 C 68 595, 140 672, 222 746 L 0 746 Z" fill="url(#iuNavy)"/>
  <path d="M 0 554 C 62 624, 128 688, 188 746 L 154 746 C 98 692, 44 636, 0 582 Z" fill="url(#iuGold)"/>
  <path d="M 0 626 C 36 668, 76 708, 118 746 L 0 746 Z" fill="${darkBlue}" fill-opacity="0.74"/>

  <!-- Double Gold Corner Accents (Bottom-Right) -->
  <path d="M 885 680 L 986 680 L 986 580" fill="none" stroke="#c99316" stroke-width="2.4"/>
  <path d="M 865 670 L 976 670 L 976 556" fill="none" stroke="#d4a017" stroke-width="1.3"/>

  <!-- InteractUp Official Logo -->
  ${logoMarkup}

  <!-- Title Block -->
  <text x="528" y="160" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="64" font-weight="700" letter-spacing="5" fill="${primaryBlue}">CERTIFICATE</text>
  <text x="528" y="208" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="29" font-weight="400" letter-spacing="2.5" fill="${primaryBlue}">OF ACHIEVEMENT</text>
  <text x="528" y="256" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="18" fill="#1e293b">This certificate is proudly presented to :</text>

  <!-- Recipient Name in Golden Script/Italic Serif -->
  <text x="528" y="330" text-anchor="middle" font-family="'Segoe Script','Brush Script MT',Georgia,serif" font-style="italic" font-size="52" font-weight="700" fill="url(#iuGold)">${escapeXml(cert.recipientName)}</text>
  <text x="528" y="362" text-anchor="middle" font-family="Inter,Segoe UI,sans-serif" font-size="14" font-weight="600" letter-spacing="0.4" fill="#475569">${escapeXml(cert.collegeOrg || 'InteractUp Community')}</text>

  <!-- Gold Ornamental Star Divider -->
  <g transform="translate(528,386)">
    <line x1="-220" y1="0" x2="-46" y2="0" stroke="#c99316" stroke-width="1.8"/>
    <circle cx="-228" cy="0" r="3" fill="#c99316"/>
    <circle cx="-238" cy="0" r="2.2" fill="#c99316"/>
    <circle cx="-246" cy="0" r="1.5" fill="#c99316"/>
    <path d="M 0 -10 L 3 -3 L 10 0 L 3 3 L 0 10 L -3 3 L -10 0 L -3 -3 Z" fill="#c99316"/>
    <path d="M -26 -6 L -24 -2 L -20 0 L -24 2 L -26 6 L -28 2 L -32 0 L -28 -2 Z" fill="#d4a017"/>
    <path d="M 26 -6 L 28 -2 L 32 0 L 28 2 L 26 6 L 24 2 L 20 0 L 24 -2 Z" fill="#d4a017"/>
    <line x1="46" y1="0" x2="220" y2="0" stroke="#c99316" stroke-width="1.8"/>
    <circle cx="228" cy="0" r="3" fill="#c99316"/>
    <circle cx="238" cy="0" r="2.2" fill="#c99316"/>
    <circle cx="246" cy="0" r="1.5" fill="#c99316"/>
  </g>

  <!-- Recognition Statement -->
  <text x="528" y="428" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="20" fill="#1e293b">
    ${cert.position && String(cert.position).trim()
      ? `In recognition of securing <tspan font-weight="700" fill="${primaryBlue}">${escapeXml(cert.position)}</tspan> in <tspan font-weight="700" fill="${primaryBlue}">${escapeXml(cert.eventName)}</tspan>,`
      : `In recognition of winning in <tspan font-weight="700" fill="${primaryBlue}">${escapeXml(cert.eventName)}</tspan>,`}
  </text>
  <text x="528" y="458" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="19" fill="#334155">
    in appreciation of your outstanding performance and dedication.
  </text>
  <text x="528" y="486" text-anchor="middle" font-family="Inter,Segoe UI,sans-serif" font-size="12.5" font-weight="600" fill="#64748b">
    Category: ${escapeXml(cert.category || 'Streak Arena')} · Awarded on ${escapeXml(cert.achievedDate || '')}
  </text>

  <!-- Signature Block (Founder Only — Judge Block Removed) -->
  <g transform="translate(382,602)">
    ${adityaSigMarkup}
    <line x1="-96" y1="-4" x2="96" y2="-4" stroke="#64748b" stroke-width="1.2"/>
    <text x="0" y="18" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="17" font-weight="700" fill="${darkBlue}">Aditya Govil</text>
    <text x="0" y="38" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-size="14" fill="#334155">Founder · InteractUp</text>
  </g>

  <!-- Official Gold & Navy Rosette Seal (Original Vector, No Watermark) -->
  <g transform="translate(682,590)">
    <circle cx="0" cy="0" r="56" fill="url(#iuSealGold)" stroke="#8b5e04" stroke-width="1.5"/>
    <circle cx="0" cy="0" r="49" fill="none" stroke="#fff3c4" stroke-width="1.5" stroke-dasharray="4 3"/>
    <circle cx="0" cy="0" r="43" fill="url(#iuNavy)"/>
    <circle cx="0" cy="0" r="32" fill="url(#iuSealGold)"/>
    <text x="0" y="-33" text-anchor="middle" font-family="Georgia,serif" font-size="9" fill="#fde68a">&#9733; &#9733; &#9733;</text>
    <text x="0" y="3" text-anchor="middle" font-family="Montserrat,Segoe UI,sans-serif" font-size="9.5" font-weight="900" letter-spacing="0.8" fill="${darkBlue}">VERIFIED</text>
    <text x="0" y="15" text-anchor="middle" font-family="Inter,Segoe UI,sans-serif" font-size="7" font-weight="800" letter-spacing="0.5" fill="${darkBlue}">INTERACTUP</text>
  </g>

  <!-- Verification Footer -->
  <text x="536" y="672" text-anchor="middle" font-family="Inter,Segoe UI,sans-serif" font-size="11" font-weight="700" letter-spacing="0.3" fill="${isRevoked ? '#991b1b' : '#475569'}">
    ID: ${escapeXml(cert.verificationId)} · Status: ${escapeXml(String(cert.status || 'active').toUpperCase())} · Verify at interactup.in/streak?verify=${escapeXml(cert.verificationId)}
  </text>

  ${watermark}
</svg>`;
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
    const certId = query.certId ? sanitizeText(query.certId, 64) : '';
    const verificationId = query.verificationId ? sanitizeText(query.verificationId, 64).toUpperCase() : '';
    const download = query.download === '1' || query.download === 'true';
    const format = sanitizeText(query.format || '', 16).toLowerCase();
    const hasAuthHeader = Boolean(req && req.headers && (req.headers.authorization || req.headers.Authorization));

    // Case 1: Authenticated owner/admin lookup by certId
    if (certId) {
      const authResult = await verifyBearerToken(req, { checkRevoked: true });
      if (authResult.error) {
        return res.status(authResult.status).json({ ok: false, error: authResult.error });
      }
      const rlUid = await checkStoreRateLimit(store, `cert-id:uid:${authResult.decoded.uid}`, 40, 60000);
      if (!rlUid.allowed) {
        return res.status(429).json({ ok: false, error: 'rate_limited' });
      }
      const cert = await store.getDoc('arena_certificates', certId);
      if (!cert) {
        return res.status(404).json({ ok: false, error: 'certificate_not_found' });
      }
      const isAdmin = isAdminDecodedToken(authResult.decoded);
      if (!isAdmin && cert.recipientUid !== authResult.decoded.uid) {
        return res.status(403).json({ ok: false, error: 'forbidden', detail: 'You do not have access to this certificate.' });
      }

      if (download) {
        const svg = renderCertificateSvg(cert);
        if (format === 'svg') {
          const safeFilename = String(cert.verificationId || 'certificate').replace(/[^A-Za-z0-9._-]/g, '_');
          res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
          res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}.svg"`);
          res.setHeader('X-Content-Type-Options', 'nosniff');
          res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
          return res.status(200).send(svg);
        }
        const safeJsonFilename = String(cert.verificationId || 'certificate').replace(/[^A-Za-z0-9._-]/g, '_');
        return res.status(200).json({
          ok: true,
          certificate: cert,
          svgMarkup: svg,
          filename: `${safeJsonFilename}.svg`
        });
      }

      return res.status(200).json({ ok: true, certificate: cert });
    }

    // Case 2: Public verification by verificationId
    if (verificationId) {
      const ip = getClientIp(req);
      const rl = await checkStoreRateLimit(store, `cert-verify:${ip}`, 30, 60000);
      if (!rl.allowed) {
        return res.status(429).json({ ok: false, error: 'rate_limited' });
      }
      const pubRes = await verifyCertificatePublic(store, verificationId);
      const cert = pubRes.certificate;

      if (download) {
        if (cert.status !== 'active') {
          return res.status(403).json({
            ok: false,
            error: 'certificate_revoked',
            detail: 'Revoked certificates cannot be publicly downloaded.'
          });
        }
        const svg = renderCertificateSvg(cert);
        if (format === 'svg') {
          const safeFilename = String(cert.verificationId || 'certificate').replace(/[^A-Za-z0-9._-]/g, '_');
          res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
          res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}.svg"`);
          res.setHeader('X-Content-Type-Options', 'nosniff');
          res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
          return res.status(200).send(svg);
        }
        const safeJsonFilename = String(cert.verificationId || 'certificate').replace(/[^A-Za-z0-9._-]/g, '_');
        return res.status(200).json({
          ok: true,
          certificate: cert,
          svgMarkup: svg,
          filename: `${safeJsonFilename}.svg`
        });
      }

      return res.status(200).json(pubRes);
    }

    // Case 3: Authenticated caller's certificate list
    if (!hasAuthHeader) {
      return res.status(400).json({ ok: false, error: 'missing_parameter', detail: 'verificationId or certId is required.' });
    }
    const authResult = await verifyBearerToken(req, { checkRevoked: true });
    if (authResult.error) {
      return res.status(authResult.status).json({ ok: false, error: authResult.error });
    }
    const list = await store.listDocs('arena_certificates', [['recipientUid', '==', authResult.decoded.uid]]);
    const certificates = list
      .map(d => d.data)
      .filter(Boolean)
      .sort((a, b) => compareIsoDesc(a.issuedAt, b.issuedAt) || parseSeqNum(b.certId) - parseSeqNum(a.certId));
    return res.status(200).json({ ok: true, certificates });
  } catch (err) {
    return handleError(res, err, 'GET /api/arena-certificates');
  }
};
