const {
  COLLECTION_NAME,
  DOC_ID,
  col,
  getFirestore,
  isAdminDecodedToken,
  verifyBearerToken,
  checkRateLimit,
  resolveMemberByEmailAnyGroup,
  getMemberPointsForGroup,
  resolveVaultCardPolicies,
  getIstDateString,
  getMemberMonthlyLeaveLimit,
  runDailyCheckinAudit,
  belongsToMember,
  offerRequestBelongsToMember
} = require('./_firebaseAdmin');
const { sanitizeText, validateEmail, parseJsonBody, HttpError } = require('./_arenaLedger');

function isValidIsoCalendarDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(dateStr + 'T00:00:00.000Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === dateStr;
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
    if (!isAdmin) {
      const rl = checkRateLimit(`member-action:${decoded.uid}`, 40, 60000);
      if (!rl.allowed) {
        return res.status(429).json({ error: 'rate_limited', detail: 'Too many requests. Please wait a minute.' });
      }
    }
    const docRef = db.collection(col(COLLECTION_NAME)).doc(DOC_ID);

    const outcome = await db.runTransaction(async (tx) => {
      const snap = await tx.get(docRef);
      const data = snap.exists ? JSON.parse(JSON.stringify(snap.data() || {})) : {};
      const coreMembers = Array.isArray(data.committeeMembers) ? data.committeeMembers : [];
      const extMembers = Array.isArray(data.externalMembers) ? data.externalMembers : [];
      const found = resolveMemberByEmailAnyGroup(data, decoded.email);
      const member = found ? found.member : null;
      const memberGroup = found ? found.group : 'core';

      if (!isAdmin && (!member || member.portalLocked)) {
        throw new HttpError(403, 'forbidden', 'Forbidden');
      }

      // Admin can target a specific memberId across Core or External; regular members act strictly as themselves
      let targetMember = member;
      let targetGroup = memberGroup;
      if (isAdmin && body.memberId) {
        const idStr = String(body.memberId);
        const foundCore = coreMembers.find(m => m && m.id === idStr);
        if (foundCore) {
          targetMember = foundCore;
          targetGroup = 'core';
        } else {
          const foundExt = extMembers.find(m => m && m.id === idStr);
          if (foundExt) {
            targetMember = foundExt;
            targetGroup = 'external';
          } else {
            targetMember = null;
          }
        }
      }

      if (!targetMember) {
        throw new HttpError(400, 'invalid_member', 'Target member profile not found.');
      }

      if (action === 'offer_letter_request') {
        const emailVal = validateEmail(body.email);

        // Server-side Vault offer lock policy enforcement (respects per-member override & group)
        const vc = (data.vaultContent && typeof data.vaultContent === 'object') ? data.vaultContent : {};
        const policies = resolveVaultCardPolicies(data, targetMember, targetGroup);
        const offerPolicy = policies.offer;
        const exemptPastSubmitters = vc.exemptPastSubmitters === undefined
          ? true
          : (vc.exemptPastSubmitters === true || vc.exemptPastSubmitters === 'true');

        if (!Array.isArray(data.offerLetterRequests)) data.offerLetterRequests = [];
        const existing = data.offerLetterRequests.find(r => offerRequestBelongsToMember(r, targetMember, data));
        const isExempt = Boolean(existing && exemptPastSubmitters);

        if (!isExempt && !isAdmin) {
          if (offerPolicy.lockMode === 'locked_all') {
            throw new HttpError(403, 'offer_letter_locked', offerPolicy.lockMessage || 'Locked.');
          }
          if (offerPolicy.lockMode === 'points_required') {
            const pts = getMemberPointsForGroup(data, targetMember, targetGroup);
            if (pts < offerPolicy.minPoints) {
              throw new HttpError(403, 'insufficient_points', `At least ${offerPolicy.minPoints} points required (current: ${pts}).`);
            }
          }
        }

        const nowFormatted = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });

        if (existing) {
          existing.memberId = targetMember.id;
          existing.memberName = targetMember.name;
          existing.email = emailVal;
          existing.requestedAt = nowFormatted;
          existing.status = 'Pending Dispatch';
          existing.memberGroup = targetGroup;
        } else {
          data.offerLetterRequests.unshift({
            id: 'req-' + Date.now(),
            memberId: targetMember.id,
            memberName: targetMember.name,
            memberGroup: targetGroup,
            memberRole: targetMember.role || '',
            email: emailVal,
            requestedAt: nowFormatted,
            status: 'Pending Dispatch'
          });
        }

        tx.set(docRef, data);
        return { ok: true };
      }

      if (action === 'work_timer_start') {
        if (!targetMember.workTimerEnabled && !isAdmin) {
          throw new HttpError(403, 'work_timer_disabled', 'Work Timer is not enabled for your account.');
        }
        if (!Array.isArray(data.workLogs)) data.workLogs = [];
        const existingActive = data.workLogs.find(w => w && w.status === 'active' && belongsToMember(w, targetMember));
        if (existingActive) {
          return { ok: true, alreadyActive: true, log: existingActive };
        }
        const now = new Date();
        const entry = {
          id: 'wlog-' + now.getTime(),
          memberId: targetMember.id,
          memberName: targetMember.name,
          memberGroup: targetGroup,
          memberRole: targetMember.role || targetMember.desc || (targetGroup === 'external' ? 'Volunteer' : 'Core Committee'),
          date: now.toISOString().slice(0, 10),
          startedAt: now.toISOString(),
          endedAt: null,
          durationMinutes: 0,
          summary: '',
          status: 'active'
        };
        data.workLogs.unshift(entry);
        tx.set(docRef, data);
        return { ok: true, log: entry };
      }

      if (action === 'work_timer_stop') {
        if (!targetMember.workTimerEnabled && !isAdmin) {
          throw new HttpError(403, 'work_timer_disabled', 'Work Timer is not enabled for your account.');
        }
        const summary = sanitizeText(body.summary, 1200);
        if (!summary) {
          throw new HttpError(400, 'missing_summary', 'Please enter what you worked on before submitting.');
        }
        if (!Array.isArray(data.workLogs)) data.workLogs = [];
        const activeLog = data.workLogs.find(w => w && w.status === 'active' && belongsToMember(w, targetMember) && (!body.logId || w.id === String(body.logId)));
        if (!activeLog) {
          throw new HttpError(404, 'no_active_timer', 'No active work timer found.');
        }
        const endNow = new Date();
        const startMs = new Date(activeLog.startedAt).getTime();
        const elapsedMins = Number.isFinite(startMs)
          ? Math.max(1, Math.round((endNow.getTime() - startMs) / 60000))
          : 1;
        activeLog.endedAt = endNow.toISOString();
        activeLog.durationMinutes = elapsedMins;
        activeLog.summary = summary;
        activeLog.status = 'completed';
        tx.set(docRef, data);
        return { ok: true, log: activeLog };
      }

      if (action === 'daily_update_submit') {
        if (!targetMember.dailyCheckinEnabled && !isAdmin) {
          throw new HttpError(403, 'daily_checkin_disabled', 'Daily check-in is not enabled for your account.');
        }
        if (body.approvalStatus !== undefined && !isAdmin) {
          throw new HttpError(403, 'forbidden', 'Only Master Admin can approve or flag tracker entries.');
        }
        const summary = sanitizeText(body.summary, 1500);
        if (!summary) {
          throw new HttpError(400, 'missing_summary', 'Please enter what you worked on today.');
        }
        runDailyCheckinAudit(data);
        if (!Array.isArray(data.dailyUpdates)) data.dailyUpdates = [];
        const today = getIstDateString();
        const existing = data.dailyUpdates.find(u => u && u.date === today && belongsToMember(u, targetMember));
        const ts = new Date().toISOString();
        let entry;
        if (existing) {
          existing.summary = summary;
          existing.submittedAt = ts;
          // Member edit/resubmission ALWAYS resets to pending Admin review
          existing.approvalStatus = isAdmin && body.approvalStatus ? String(body.approvalStatus) : 'pending';
          existing.adminNote = isAdmin && body.adminNote !== undefined ? sanitizeText(body.adminNote, 400) : '';
          if (existing.approvalStatus !== 'approved') {
            delete existing.approvedAt;
          }
          entry = existing;
        } else {
          entry = {
            id: 'dupd-' + Date.now(),
            memberId: targetMember.id,
            memberName: targetMember.name,
            memberGroup: targetGroup,
            date: today,
            summary,
            approvalStatus: 'pending',
            adminNote: '',
            submittedAt: ts
          };
          data.dailyUpdates.unshift(entry);
        }
        tx.set(docRef, data);
        return { ok: true, update: entry };
      }

      if (action === 'leave_apply') {
        if (!targetMember.dailyCheckinEnabled && !isAdmin) {
          throw new HttpError(403, 'daily_checkin_disabled', 'Leave requests are not enabled for your account.');
        }
        const rawDates = Array.isArray(body.dates) ? body.dates : (body.date ? [body.date] : []);
        const dates = [...new Set(rawDates.map(d => String(d || '').trim()).filter(isValidIsoCalendarDate))];
        if (dates.length === 0) {
          throw new HttpError(400, 'invalid_dates', 'Select at least one valid date (YYYY-MM-DD).');
        }
        const maxDays = getMemberMonthlyLeaveLimit(targetMember);
        if (!isAdmin && dates.length > maxDays) {
          throw new HttpError(400, 'leave_limit_exceeded', maxDays === 0
            ? 'Monthly holiday allowance is set to 0 days for your account.'
            : `Maximum ${maxDays} leave day(s) allowed per month.`);
        }
        const today = getIstDateString();
        if (!isAdmin && dates.some(d => d < today)) {
          throw new HttpError(400, 'past_leave', 'Leave cannot be applied retroactively for past dates.');
        }
        const reason = sanitizeText(body.reason || '', 300);
        if (!Array.isArray(data.memberLeaves)) data.memberLeaves = [];
        const existingForMember = data.memberLeaves.filter(l => l && belongsToMember(l, targetMember));
        const existingDateSet = new Set(existingForMember.map(l => l.date));

        // Enforce per-member monthly holiday limit (default 7 days per YYYY-MM)
        const monthAdds = new Map();
        const newDates = [];
        for (const d of dates) {
          if (existingDateSet.has(d)) continue;
          const ym = d.slice(0, 7);
          const alreadyInMonth = existingForMember.filter(l => String(l.date || '').startsWith(ym)).length;
          const adding = (monthAdds.get(ym) || 0) + 1;
          if (alreadyInMonth + adding > maxDays) {
            throw new HttpError(400, 'leave_limit_exceeded', maxDays === 0
              ? 'Monthly holiday allowance is set to 0 days for your account.'
              : `Maximum ${maxDays} leave day(s) allowed in ${ym} (you already used ${alreadyInMonth}/${maxDays}).`);
          }
          monthAdds.set(ym, adding);
          newDates.push(d);
        }

        const ts = new Date().toISOString();
        const created = [];
        for (const d of newDates) {
          const item = {
            id: 'leave-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
            memberId: targetMember.id,
            memberName: targetMember.name,
            memberGroup: targetGroup,
            date: d,
            month: d.slice(0, 7),
            reason,
            createdAt: ts
          };
          data.memberLeaves.unshift(item);
          created.push(item);
        }
        tx.set(docRef, data);
        return { ok: true, created, leaves: data.memberLeaves.filter(l => l && belongsToMember(l, targetMember)) };
      }

      if (action === 'responsibility_save') {
        if (!targetMember.responsibilitiesEnabled && !isAdmin) {
          throw new HttpError(403, 'responsibilities_disabled', 'Responsibilities & Weekly Objectives are not enabled for your account.');
        }
        if (!Array.isArray(data.memberResponsibilities)) data.memberResponsibilities = [];
        const respId = body.id ? sanitizeText(body.id, 128) : '';
        const existing = respId
          ? data.memberResponsibilities.find(r => r && r.id === respId && belongsToMember(r, targetMember))
          : null;
        const canSelfFill = Boolean(targetMember.responsibilitiesSelfFill) || isAdmin;
        const allowedStatuses = ['pending', 'in_progress', 'done'];
        const requestedStatus = body.status !== undefined ? String(body.status).trim() : null;
        const ts = new Date().toISOString();

        if (existing) {
          // Members may always update status on their own assigned items; editing text requires self-fill or admin
          if (requestedStatus !== null) {
            if (!allowedStatuses.includes(requestedStatus)) {
              throw new HttpError(400, 'invalid_status', 'Status must be pending, in_progress, or done.');
            }
            existing.status = requestedStatus;
          }
          if ((body.targetDate !== undefined || body.overdueFlag !== undefined) && !isAdmin) {
            throw new HttpError(403, 'forbidden', 'Only Master Admin can change target dates or overdue status.');
          }
          if (isAdmin && body.targetDate !== undefined) {
            const targetDt = String(body.targetDate || '').trim();
            if (targetDt && !isValidIsoCalendarDate(targetDt)) {
              throw new HttpError(400, 'invalid_target_date', 'Please provide a valid target date (YYYY-MM-DD).');
            }
            existing.targetDate = targetDt;
          }
          if (isAdmin && body.overdueFlag !== undefined) {
            const flag = Boolean(body.overdueFlag);
            existing.overdueFlag = flag;
            existing.overdueSince = flag ? (existing.overdueSince || getIstDateString()) : '';
          }
          if (body.title !== undefined || body.periodType !== undefined || body.weekLabel !== undefined || body.taskDate !== undefined || body.notes !== undefined) {
            if (!canSelfFill) {
              throw new HttpError(403, 'self_fill_disabled', 'Only Master Admin can edit objective details for your account.');
            }
            if (body.title !== undefined) {
              const title = sanitizeText(body.title, 260);
              if (!title) throw new HttpError(400, 'missing_title', 'Objective title cannot be empty.');
              existing.title = title;
            }
            if (body.periodType !== undefined) {
              existing.periodType = ['weekly', 'daily', 'key'].includes(body.periodType) ? body.periodType : 'key';
            }
            if (body.weekLabel !== undefined) {
              existing.weekLabel = sanitizeText(body.weekLabel, 60);
            }
            if (body.taskDate !== undefined) {
              const td = String(body.taskDate || '').trim();
              if (td && !isValidIsoCalendarDate(td)) {
                throw new HttpError(400, 'invalid_date', 'Please provide a valid task date (YYYY-MM-DD).');
              }
              existing.taskDate = td;
            }
            if (body.notes !== undefined) {
              existing.notes = sanitizeText(body.notes, 600);
            }
          }
          existing.updatedAt = ts;
          tx.set(docRef, data);
          return {
            ok: true,
            item: existing,
            items: data.memberResponsibilities.filter(r => r && belongsToMember(r, targetMember))
          };
        }

        if (!canSelfFill) {
          throw new HttpError(403, 'self_fill_disabled', 'Only Master Admin can add new objectives for your account.');
        }
        const title = sanitizeText(body.title, 260);
        if (!title) {
          throw new HttpError(400, 'missing_title', 'Please enter a responsibility, weekly task, or daily task.');
        }
        const periodType = ['weekly', 'daily', 'key'].includes(body.periodType) ? body.periodType : 'key';
        const weekLabel = sanitizeText(body.weekLabel || '', 60);
        let taskDate = '';
        if (periodType === 'daily') {
          const rawTd = String(body.taskDate || '').trim() || getIstDateString();
          if (!isValidIsoCalendarDate(rawTd)) {
            throw new HttpError(400, 'invalid_date', 'Please provide a valid task date (YYYY-MM-DD).');
          }
          taskDate = rawTd;
        }
        if ((body.targetDate !== undefined || body.overdueFlag !== undefined) && !isAdmin) {
          throw new HttpError(403, 'forbidden', 'Only Master Admin can set target dates or overdue flags.');
        }
        let targetDate = '';
        if (isAdmin && body.targetDate) {
          const rawTarget = String(body.targetDate || '').trim();
          if (rawTarget && !isValidIsoCalendarDate(rawTarget)) {
            throw new HttpError(400, 'invalid_target_date', 'Please provide a valid target date (YYYY-MM-DD).');
          }
          targetDate = rawTarget;
        }
        const overdueFlag = isAdmin ? Boolean(body.overdueFlag) : false;
        const notes = sanitizeText(body.notes || '', 600);
        const status = allowedStatuses.includes(requestedStatus) ? requestedStatus : 'pending';
        const item = {
          id: 'resp-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
          memberId: targetMember.id,
          memberName: targetMember.name,
          memberGroup: targetGroup,
          title,
          periodType,
          weekLabel,
          ...(taskDate ? { taskDate } : {}),
          ...(targetDate ? { targetDate } : {}),
          ...(overdueFlag ? { overdueFlag: true, overdueSince: getIstDateString() } : {}),
          notes,
          status,
          createdBy: isAdmin ? 'admin' : 'member',
          createdAt: ts,
          updatedAt: ts
        };
        data.memberResponsibilities.unshift(item);
        tx.set(docRef, data);
        return {
          ok: true,
          item,
          items: data.memberResponsibilities.filter(r => r && belongsToMember(r, targetMember))
        };
      }

      if (action === 'responsibility_delete') {
        if (!targetMember.responsibilitiesEnabled && !isAdmin) {
          throw new HttpError(403, 'responsibilities_disabled', 'Responsibilities are not enabled for your account.');
        }
        const respId = sanitizeText(body.id, 128);
        if (!Array.isArray(data.memberResponsibilities)) data.memberResponsibilities = [];
        const existing = data.memberResponsibilities.find(r => r && r.id === respId && belongsToMember(r, targetMember));
        if (!existing) {
          throw new HttpError(404, 'not_found', 'Objective not found.');
        }
        if (!isAdmin && (!targetMember.responsibilitiesSelfFill || existing.createdBy !== 'member')) {
          throw new HttpError(403, 'forbidden', 'Only Master Admin can delete admin-assigned objectives.');
        }
        data.memberResponsibilities = data.memberResponsibilities.filter(r => !(r && r.id === respId));
        tx.set(docRef, data);
        return {
          ok: true,
          items: data.memberResponsibilities.filter(r => r && belongsToMember(r, targetMember))
        };
      }

      if (action === 'leave_remove') {
        if (!targetMember.dailyCheckinEnabled && !isAdmin) {
          throw new HttpError(403, 'daily_checkin_disabled', 'Leave requests are not enabled for your account.');
        }
        const dateStr = String(body.date || '').trim();
        const today = getIstDateString();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          throw new HttpError(400, 'invalid_dates', 'Valid date is required.');
        }
        if (dateStr < today && !isAdmin) {
          throw new HttpError(400, 'past_leave', 'Cannot cancel a past leave date.');
        }
        if (!Array.isArray(data.memberLeaves)) data.memberLeaves = [];
        data.memberLeaves = data.memberLeaves.filter(l => !(l && l.date === dateStr && belongsToMember(l, targetMember)));
        tx.set(docRef, data);
        return { ok: true, leaves: data.memberLeaves.filter(l => l && belongsToMember(l, targetMember)) };
      }

      if (action === 'peer_rating') {
        if (targetGroup !== 'core' && !isAdmin) {
          throw new HttpError(403, 'forbidden', 'Peer ratings are restricted to Core Committee members.');
        }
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
        const recipient = coreMembers.find(m => m && m.id === toMemberId);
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
        if (targetGroup !== 'core' && !isAdmin) {
          throw new HttpError(403, 'forbidden', 'Appreciation tasks are restricted to Core Committee members.');
        }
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
          partnerObj = coreMembers.find(m => m && m.id === partnerId) || null;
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
        if (targetGroup !== 'core' && !isAdmin) {
          throw new HttpError(403, 'forbidden', 'Appreciation tasks are restricted to Core Committee members.');
        }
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
