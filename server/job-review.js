// Operator-only content review; never exposed through public routes.
const validId = value => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value || ''));
const validOperator = value => /^[a-z][a-z0-9._-]{2,48}$/i.test(String(value || ''));

export async function inspectJob(store, id) {
  if (!validId(id)) throw new Error('Valid job ID required');
  const job = (await store.read()).jobs.find(item => item.id === id);
  if (!job) return null;
  return { id: job.id, title: job.title, company: job.company, status: job.status, reviewStatus: job.reviewStatus || 'pending' };
}

export async function moderateJob(store, id, decision, operator) {
  if (!validId(id)) throw new Error('Valid job ID required');
  if (!['approve', 'reject'].includes(decision)) throw new Error('Decision must be approve or reject');
  if (!validOperator(operator)) throw new Error('Valid internal operator identifier required');
  return store.update(db => {
    const job = db.jobs.find(item => item.id === id);
    if (!job) return null;
    const at = new Date().toISOString();
    job.reviewStatus = decision === 'approve' ? 'approved' : 'rejected';
    job.reviewedAt = at;
    job.reviewedBy = operator;
    job.moderationHistory = Array.isArray(job.moderationHistory) ? job.moderationHistory : [];
    job.moderationHistory.push({ decision, operator, at });
    if (decision === 'reject') {
      // Rejected announcements must never remain public.
      job.status = 'draft';
      job.publishedAt = null;
      job.updatedAt = at;
    }
    return { id: job.id, reviewStatus: job.reviewStatus, status: job.status };
  });
}
