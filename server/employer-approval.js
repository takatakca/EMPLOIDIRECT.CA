import { normalizeEmail, validEmail } from './security.js';

const CLIENT_ID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const validClientId = value => CLIENT_ID_RE.test(String(value || ''));

function verifiedSelector(value) {
  const raw = String(value || '').trim();
  if (raw.startsWith('client:')) {
    const clientId = raw.slice('client:'.length);
    if (!validClientId(clientId)) throw new Error('A valid employer email or TAKATAK client id is required');
    return { kind: 'client', value: clientId.toLowerCase() };
  }
  const email = normalizeEmail(raw);
  if (!validEmail(email)) throw new Error('A valid employer email or TAKATAK client id is required');
  return { kind: 'email', value: email };
}

export const validOperator = value => /^[a-z][a-z0-9._-]{2,48}$/i.test(String(value || ''));

function verifiedOperator(operator) {
  const value = String(operator || '').trim();
  if (!validOperator(value)) throw new Error('A valid internal operator identifier is required');
  return value;
}

function approvals(data) {
  if (!Array.isArray(data.employerApprovals)) data.employerApprovals = [];
  return data.employerApprovals;
}

function matchingUsers(data, selector) {
  return selector.kind === 'client'
    ? data.users.filter(item => String(item.clientId || '').toLowerCase() === selector.value)
    : data.users.filter(item => item.email === selector.value);
}

/** Inspection never changes persisted approval state. */
export async function inspectEmployer(store, identifier) {
  const selector = verifiedSelector(identifier);
  const data = await store.read();
  const users = matchingUsers(data, selector);
  if (!users.length) return 'missing';
  if (selector.kind === 'client') {
    const recorded = Array.isArray(data.employerApprovals) &&
      data.employerApprovals.some(item => String(item.clientId || '').toLowerCase() === selector.value);
    return recorded || users.every(user => user.approved) ? 'already-approved' : 'pending';
  }
  return users[0].approved ? 'already-approved' : 'pending';
}

/** Operator-only approval after independent business verification. */
export async function approveEmployer(store, identifier, operator) {
  const selector = verifiedSelector(identifier);
  const approvedBy = verifiedOperator(operator);
  return store.update(data => {
    const users = matchingUsers(data, selector);
    if (!users.length) return 'missing';

    if (selector.kind === 'client') {
      const records = approvals(data);
      const existing = records.find(item => String(item.clientId || '').toLowerCase() === selector.value);
      if (existing && users.every(user => user.approved)) return 'already-approved';
      const approvedAt = existing?.approvedAt || new Date().toISOString();
      if (!existing) records.push({ clientId: selector.value, approvedAt, approvedBy });
      else existing.approvedBy = approvedBy;
      for (const user of users) {
        user.approved = true;
        user.approvedAt = approvedAt;
        user.approvedBy = approvedBy;
      }
      return 'approved';
    }

    const user = users[0];
    if (user.approved) return 'already-approved';
    user.approved = true;
    user.approvedAt = new Date().toISOString();
    user.approvedBy = approvedBy;
    return 'approved';
  });
}
