import { normalizeEmail, validEmail } from './security.js';

function verifiedEmail(email) {
  const value = normalizeEmail(email);
  if (!validEmail(value)) throw new Error('A valid employer email address is required');
  return value;
}

export const validOperator = value => /^[a-z][a-z0-9._-]{2,48}$/i.test(String(value || ''));

function verifiedOperator(operator) {
  const value = String(operator || '').trim();
  if (!validOperator(value)) throw new Error('A valid internal operator identifier is required');
  return value;
}

/** Inspection never changes the data store. */
export async function inspectEmployer(store, email) {
  const normalized = verifiedEmail(email);
  const user = (await store.read()).users.find(item => item.email === normalized);
  if (!user) return 'missing';
  return user.approved ? 'already-approved' : 'pending';
}

/** Operator-only approval after independent business verification. */
export async function approveEmployer(store, email, operator) {
  const normalized = verifiedEmail(email);
  const approvedBy = verifiedOperator(operator);
  return store.update(data => {
    const user = data.users.find(item => item.email === normalized);
    if (!user) return 'missing';
    if (user.approved) return 'already-approved';
    user.approved = true;
    user.approvedAt = new Date().toISOString();
    user.approvedBy = approvedBy;
    return 'approved';
  });
}
