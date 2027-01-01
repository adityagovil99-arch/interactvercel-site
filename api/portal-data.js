const {
  COLLECTION_NAME,
  DOC_ID,
  col,
  isAdminDecodedToken,
  verifyBearerToken,
  readTeamDataDoc,
  stripPasscodes,
  resolveMemberByEmailAnyGroup,
  getMemberPointsForGroup,
  resolveVaultCardPolicies,
  getIstDateString,
  getMemberMonthlyLeaveLimit,
  getMemberTerminationLimit,
  runDailyCheckinAudit,
  runOverdueTaskAudit,
  belongsToMember,
  offerRequestBelongsToMember
} = require('./_firebaseAdmin');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Reject missing/malformed Bearer header immediately without touching Firestore
    const authHeader = String((req.headers && req.headers.authorization) || '');
    if (!authHeader.startsWith('Bearer ') || authHeader.length < 8) {
      return res.status(401).json({ error: 'missing_token' });
    }
    // Run token verification and read-only Firestore fetch in parallel to cut load latency in half.
    // Auth result is checked strictly BEFORE inspecting, auditing, or returning any data.
    const [authResult, docResult] = await Promise.all([
      verifyBearerToken(req, { checkRevoked: true }),
      readTeamDataDoc()
    ]);
    if (authResult.error) {
      return res.status(authResult.status).json({ error: authResult.error });
    }
    if (docResult.error) {
      return res.status(docResult.status).json({ error: docResult.error });
    }
    let rawData = docResult.data || {};
    const decoded = authResult.decoded;
    const isAdmin = isAdminDecodedToken(decoded);

    // Authorize BEFORE running any background check-in audit writes
    if (!isAdmin) {
      const preFound = resolveMemberByEmailAnyGroup(rawData, decoded.email);
      if (!preFound || !preFound.member) {
        return res.status(403).json({ error: 'no_committee_profile' });
      }
      if (preFound.member.portalLocked) {
        return res.status(403).json({ error: 'portal_locked' });
      }
    }

    // Lightweight photo-free dry-run check avoids cloning ~1 MB of embedded base64 images on every load
    const buildAuditPreview = (src) => {
      const stripImg = (arr) => Array.isArray(arr)
        ? arr.map(m => m && typeof m === 'object' ? { ...m, image: '' } : m)
        : [];
      return {
        dailyCheckinGlobalPaused: src.dailyCheckinGlobalPaused,
        dailyCheckinResumedAt: src.dailyCheckinResumedAt,
        committeeMembers: stripImg(src.committeeMembers),
        externalMembers: stripImg(src.externalMembers),
        dailyUpdates: Array.isArray(src.dailyUpdates) ? src.dailyUpdates.map(x => x ? { ...x } : x) : [],
        memberLeaves: Array.isArray(src.memberLeaves) ? src.memberLeaves.map(x => x ? { ...x } : x) : [],
        memberResponsibilities: Array.isArray(src.memberResponsibilities) ? src.memberResponsibilities.map(x => x ? { ...x } : x) : [],
        demerits: Array.isArray(src.demerits) ? src.demerits.map(x => x ? { ...x } : x) : [],
        externalDemerits: Array.isArray(src.externalDemerits) ? src.externalDemerits.map(x => x ? { ...x } : x) : []
      };
    };

    // Run idempotent daily check-in & overdue task audits inside a Firestore transaction when supported
    if (docResult.db && typeof docResult.db.runTransaction === 'function') {
      const docRef = docResult.db.collection(col(COLLECTION_NAME)).doc(DOC_ID);
      const previewSnap = buildAuditPreview(rawData);
      const needsDaily = runDailyCheckinAudit(previewSnap);
      const needsOverdue = runOverdueTaskAudit(previewSnap);
      if (needsDaily || needsOverdue) {
        await docResult.db.runTransaction(async (tx) => {
          const snap = await tx.get(docRef);
          const latest = snap.exists ? (snap.data() || {}) : {};
          const dChanged = runDailyCheckinAudit(latest);
          const oChanged = runOverdueTaskAudit(latest);
          if (dChanged || oChanged) {
            tx.set(docRef, latest);
          }
          rawData = latest;
        }).catch(() => {});
      }
    } else {
      runDailyCheckinAudit(rawData);
      runOverdueTaskAudit(rawData);
    }

    const cleanData = stripPasscodes(rawData);

    // Master Admin receives full dataset
    if (isAdmin) {
      return res.status(200).json({
        ok: true,
        role: 'admin',
        data: cleanData
      });
    }

    // Core Committee OR Volunteer / External Role member (strict exact email match)
    const found = resolveMemberByEmailAnyGroup(cleanData, decoded.email);
    if (!found || !found.member) {
      return res.status(403).json({ error: 'no_committee_profile' });
    }
    const matchedMember = found.member;
    const memberGroup = found.group;
    if (matchedMember.portalLocked) {
      return res.status(403).json({ error: 'portal_locked' });
    }

    const demeritPool = memberGroup === 'external' ? cleanData.externalDemerits : cleanData.demerits;
    const warningPool = memberGroup === 'external' ? cleanData.externalWarnings : cleanData.warnings;
    const memberPoints = getMemberPointsForGroup(cleanData, matchedMember, memberGroup);
    const vaultPolicies = resolveVaultCardPolicies(cleanData, matchedMember, memberGroup);

    const memberDemerits = Array.isArray(demeritPool)
      ? demeritPool.filter(d => belongsToMember(d, matchedMember))
      : [];

    const memberWarnings = Array.isArray(warningPool)
      ? warningPool.filter(w => belongsToMember(w, matchedMember))
      : [];

    const memberOffers = Array.isArray(cleanData.offerLetterRequests)
      ? cleanData.offerLetterRequests.filter(o => offerRequestBelongsToMember(o, matchedMember, cleanData))
      : [];

    const memberRatings = memberGroup === 'core' && Array.isArray(cleanData.peerRatings)
      ? cleanData.peerRatings.filter(
          r => r && (r.fromMemberId === matchedMember.id || r.toMemberId === matchedMember.id)
        )
      : [];

    const memberTasks = memberGroup === 'core' && Array.isArray(cleanData.appreciationTasks)
      ? cleanData.appreciationTasks
      : [];

    const vc = (cleanData.vaultContent && typeof cleanData.vaultContent === 'object') ? cleanData.vaultContent : {};
    const exemptPast = vc.exemptPastSubmitters === undefined
      ? true
      : (vc.exemptPastSubmitters === true || vc.exemptPastSubmitters === 'true');
    const offerUnlocked = Boolean(vaultPolicies.offer.unlocked || (exemptPast && memberOffers.length > 0));

    // Only expose offerLetterUrl to the member when the Offer Letter card is unlocked for them
    const safeMember = { ...matchedMember };
    if (!offerUnlocked) {
      delete safeMember.offerLetterUrl;
    }

    // Resolve custom Career Vault cards (visible only to matching group; strip linkUrl when locked!)
    const rawCustomCards = Array.isArray(vc.customCards) ? vc.customCards : [];
    const customVaultCards = rawCustomCards
      .filter(c => c && typeof c === 'object' && (memberGroup === 'external' ? Boolean(c.visibleExternal) : c.visibleCore !== false))
      .map(c => {
        const mode = ['unlocked', 'points_required', 'locked_all'].includes(c.lockMode) ? c.lockMode : 'locked_all';
        const minPts = Number.isFinite(Number(c.minPoints)) && Number(c.minPoints) >= 0 ? Math.floor(Number(c.minPoints)) : 100;
        const unlocked = mode === 'unlocked' || (mode === 'points_required' && memberPoints >= minPts);
        return {
          id: c.id,
          icon: c.icon || '🎁',
          title: c.title || 'Privilege',
          subtitle: c.subtitle || '',
          actionLabel: c.actionLabel || 'Open',
          lockMode: mode,
          minPoints: minPts,
          unlocked,
          linkUrl: unlocked && c.linkUrl ? c.linkUrl : '',
          lockMessage: unlocked ? '' : String(c.lockMessage || '').trim().slice(0, 300)
        };
      });

    const workTimerEnabled = Boolean(matchedMember.workTimerEnabled);
    const memberWorkLogs = workTimerEnabled && Array.isArray(cleanData.workLogs)
      ? cleanData.workLogs.filter(w => belongsToMember(w, matchedMember))
      : [];

    const dailyCheckinEnabled = Boolean(matchedMember.dailyCheckinEnabled);
    const dailyCheckinPaused = Boolean(matchedMember.dailyCheckinPaused || cleanData.dailyCheckinGlobalPaused);
    const dailyCheckinGlobalPaused = Boolean(cleanData.dailyCheckinGlobalPaused);
    const memberDailyUpdates = dailyCheckinEnabled && Array.isArray(cleanData.dailyUpdates)
      ? cleanData.dailyUpdates.filter(u => belongsToMember(u, matchedMember))
      : [];
    const memberLeaves = dailyCheckinEnabled && Array.isArray(cleanData.memberLeaves)
      ? cleanData.memberLeaves.filter(l => belongsToMember(l, matchedMember))
      : [];
    const todayIst = getIstDateString();
    const monthlyLeaveLimit = getMemberMonthlyLeaveLimit(matchedMember);
    const terminationDemeritLimit = getMemberTerminationLimit(matchedMember);
    const responsibilitiesEnabled = Boolean(matchedMember.responsibilitiesEnabled);
    const responsibilitiesSelfFill = Boolean(matchedMember.responsibilitiesSelfFill);
    const dailyTaskMandatory = Boolean(matchedMember.dailyTaskMandatory);
    const kraEnabled = Boolean(matchedMember.kraEnabled);
    const kraTitle = kraEnabled ? String(matchedMember.kraTitle || '').trim() : '';
    const kraSummary = kraEnabled ? String(matchedMember.kraSummary || '').trim() : '';
    const memberResponsibilities = responsibilitiesEnabled && Array.isArray(cleanData.memberResponsibilities)
      ? cleanData.memberResponsibilities.filter(r => belongsToMember(r, matchedMember))
      : [];

    const memberLeaderboard = memberGroup === 'external'
      ? (Array.isArray(cleanData.externalLeaderboard)
          ? cleanData.externalLeaderboard.filter(l => l && l.name && String(l.name).trim().toLowerCase() === String(matchedMember.name || '').trim().toLowerCase())
          : [])
      : undefined;

    return res.status(200).json({
      ok: true,
      role: 'member',
      memberGroup,
      member: safeMember,
      privateData: {
        memberGroup,
        memberPoints,
        vaultPolicies,
        customVaultCards,
        workTimerEnabled,
        workLogs: memberWorkLogs,
        dailyCheckinEnabled,
        dailyCheckinPaused,
        dailyCheckinGlobalPaused,
        dailyUpdates: memberDailyUpdates,
        memberLeaves,
        monthlyLeaveLimit,
        terminationDemeritLimit,
        responsibilitiesEnabled,
        responsibilitiesSelfFill,
        dailyTaskMandatory,
        kraEnabled,
        kraTitle,
        kraSummary,
        memberResponsibilities,
        todayIst,
        offerUnlocked,
        offerLetterUrl: offerUnlocked ? (matchedMember.offerLetterUrl || '') : '',
        demerits: memberDemerits,
        warnings: memberWarnings,
        offerLetterRequests: memberOffers,
        peerRatings: memberRatings,
        appreciationTasks: memberTasks,
        ...(memberLeaderboard !== undefined ? { externalLeaderboard: memberLeaderboard } : {})
      }
    });
  } catch (err) {
    console.error('GET /api/portal-data failed:', err);
    return res.status(500).json({ error: 'server_error' });
  }
};
