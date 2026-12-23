const {
  COLLECTION_NAME,
  DOC_ID,
  col,
  getFirestore,
  isAdminDecodedToken,
  verifyBearerToken,
  resolveMemberByEmail,
  belongsToMember
} = require('./_firebaseAdmin');
const { sanitizeText, validateEmail, parseJsonBody, HttpError } = require('./_arenaLedger');

function getMemberPoints(data, member) {
  if (!Array.isArray(data.leaderboard) || !member || !member.name) return 0;
  const target = String(member.name).trim().toLowerCase();
  const item = data.leaderboard.find(l => l && l.name && String(l.name).trim().toLowerCase() === target);
  return item && typeof item.points === 'number' ? item.points : 0;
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

  const db = getFirestore();
  if (!db) {
    return res.status(503).json({ error: 'not_configured' });
  }

  try {
    const body = parseJsonBody(req);
    const action = body && body.action ? String(body.action).trim() : '';
    if (!action) {
      return res.status(400).json({ error: 'missing_action' });
    }

    if (action === 'sync_tasks') {
      return res.status(403).json({ error: 'forbidden', detail: 'Bulk task overwrite is disabled. Use granular task actions.' });
    }

    const decoded = authResult.decoded;
    const isAdmin = isAdminDecodedToken(decoded);
    const docRef = db.collection(col(COLLECTION_NAME)).doc(DOC_ID);

    const outcome = await db.runTransaction(async (tx) => {
      const snap = await tx.get(docRef);
      const data = snap.exists ? JSON.parse(JSON.stringify(snap.data() || {})) : {};
      const members = Array.isArray(data.committeeMembers) ? data.committeeMembers : [];
      const member = resolveMemberByEmail(members, decoded.email);

      if (!isAdmin && (!member || member.portalLocked)) {
        throw new HttpError(403, 'forbidden', 'Forbidden');
      }

      // Admin can target a specific memberId; regular members act strictly as themselves
      const targetMember = isAdmin && body.memberId
        ? members.find(m => m && m.id === String(body.memberId))
        : member;

      if (!targetMember) {
        throw new HttpError(400, 'invalid_member', 'Target member profile not found.');
      }

      if (action === 'offer_letter_request') {
        const emailVal = validateEmail(body.email);

        // Server-side Vault offer lock policy enforcement
        const vc = (data.vaultContent && typeof data.vaultContent === 'object') ? data.vaultContent : {};
        const lockMode = vc.offerLockMode || 'unlocked';
        const minPoints = Number.isFinite(Number(vc.offerMinPoints)) ? Number(vc.offerMinPoints) : 100;
        const exemptPastSubmitters = vc.exemptPastSubmitters === undefined
          ? true
          : (vc.exemptPastSubmitters === true || vc.exemptPastSubmitters === 'true');

        if (!Array.isArray(data.offerLetterRequests)) data.offerLetterRequests = [];
        const existing = data.offerLetterRequests.find(r => belongsToMember(r, targetMember));
        const isExempt = Boolean(existing && exemptPastSubmitters);

        if (!isExempt && !isAdmin) {
          if (lockMode === 'locked_all') {
            throw new HttpError(403, 'offer_letter_locked', 'Official offer letter requests are currently closed.');
          }
          if (lockMode === 'points_required') {
            const pts = getMemberPoints(data, targetMember);
            if (pts < minPoints) {
              throw new HttpError(403, 'insufficient_points', `At least ${minPoints} points required (current: ${pts}).`);
            }
          }
        }

        const nowFormatted = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });

        if (existing) {
          existing.email = emailVal;
          existing.requestedAt = nowFormatted;
          existing.status = 'Pending Dispatch';
        } else {
          data.offerLetterRequests.unshift({
            id: 'req-' + Date.now(),
            memberId: targetMember.id,
            memberName: targetMember.name,
            email: emailVal,
            requestedAt: nowFormatted,
            status: 'Pending Dispatch'
          });
        }

        tx.set(docRef, data);
        return { ok: true };
      }

      if (action === 'peer_rating') {
        const review = body && body.review;
        if (!review || typeof review !== 'object') {
          throw new HttpError(400, 'invalid_review', 'Review payload is required.');
        }
        const toMemberId = sanitizeText(review.toMemberId, 128);
        const project = sanitizeText(review.project, 120);
        const description = sanitizeText(review.description, 800);
        const ratingNum = Number(review.rating);

        if (!toMemberId || toMemberId === targetMember.id) {
          throw new HttpError(400, 'invalid_review_target', 'You must rate another committee member.');
        }
        const recipient = members.find(m => m && m.id === toMemberId);
        if (!recipient) {
          throw new HttpError(404, 'recipient_not_found', 'Rated member does not exist.');
        }
        if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
          throw new HttpError(400, 'invalid_rating', 'Rating must be an integer between 1 and 5.');
        }
        if (!project || !description) {
          throw new HttpError(400, 'invalid_review_content', 'Project and feedback description are required.');
        }

        if (!Array.isArray(data.peerRatings)) data.peerRatings = [];
        data.peerRatings.unshift({
          id: 'review-' + Date.now(),
          fromMemberId: targetMember.id,
          fromMemberName: targetMember.name,
          toMemberId: recipient.id,
          toMemberName: recipient.name,
          project,
          rating: ratingNum,
          description,
          createdAt: new Date().toLocaleString()
        });

        tx.set(docRef, data);
        return { ok: true };
      }

      if (action === 'claim_task') {
        const taskId = sanitizeText(body.taskId, 128);
        const partnerId = body.partnerId ? sanitizeText(body.partnerId, 128) : null;
        if (!Array.isArray(data.appreciationTasks)) data.appreciationTasks = [];
        const task = data.appreciationTasks.find(t => t && t.id === taskId);
        if (!task) {
          throw new HttpError(404, 'task_not_found', 'Task not found.');
        }
        if (!Array.isArray(task.claims)) task.claims = [];
        if (task.claims.some(c => c && c.memberId === targetMember.id)) {
          throw new HttpError(409, 'already_claimed', 'You have already claimed this task.');
        }
        let partnerObj = null;
        if (partnerId) {
          if (!task.allowTeam) {
            throw new HttpError(400, 'solo_task_only', 'This task does not allow teammates.');
          }
          if (partnerId === targetMember.id) {
            throw new HttpError(400, 'invalid_partner', 'Cannot invite yourself as teammate.');
          }
          partnerObj = members.find(m => m && m.id === partnerId) || null;
          if (!partnerObj) {
            throw new HttpError(404, 'partner_not_found', 'Invited teammate not found.');
          }
        }

        task.claims.push({
          id: 'claim-' + Date.now(),
          memberId: targetMember.id,
          memberName: targetMember.name,
          claimedAt: new Date().toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
          teammateId: partnerObj ? partnerObj.id : null,
          teammateName: partnerObj ? partnerObj.name : null,
          teammateStatus: partnerObj ? 'pending' : 'none',
          isAllotted: false
        });
        tx.set(docRef, data);
        return { ok: true };
      }

      if (action === 'respond_task_invite') {
        const taskId = sanitizeText(body.taskId, 128);
        const claimId = sanitizeText(body.claimId, 128);
        const responseStatus = sanitizeText(body.responseStatus, 24);
        if (!['accepted', 'declined'].includes(responseStatus)) {
          throw new HttpError(400, 'invalid_response', 'responseStatus must be accepted or declined.');
        }
        const task = (Array.isArray(data.appreciationTasks) ? data.appreciationTasks : []).find(t => t && t.id === taskId);
        const claim = task && Array.isArray(task.claims) ? task.claims.find(c => c && c.id === claimId) : null;
        if (!claim) {
          throw new HttpError(404, 'claim_not_found', 'Task claim not found.');
        }
        if (claim.teammateId !== targetMember.id) {
          throw new HttpError(403, 'forbidden', 'Only the invited teammate can respond.');
        }
        claim.teammateStatus = responseStatus;
        tx.set(docRef, data);
        return { ok: true };
      }

      throw new HttpError(400, 'unknown_action', 'Unknown action.');
    });

    return res.status(200).json(outcome);
  } catch (err) {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.code, detail: err.detail });
    }
    console.error('POST /api/member-action failed:', err);
    return res.status(500).json({ error: 'server_error' });
  }
};
