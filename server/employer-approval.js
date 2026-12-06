import { normalizeEmail, validEmail } from './security.js';

function verifiedEmail(email) {
  const value = normalizeEmail(email);
  if (!validEmail(value)) throw new Error('A valid employer email address is required');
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
export async function approveEmployer(store, email) {
  const normalized = verifiedEmail(email);
  return store.update(data => {
    const user = data.users.find(item => item.email === normalized);
    if (!user) return 'missing';
    if (user.approved) return 'already-approved';
    user.approved = true;
    user.approvedAt = new Date().toISOString();
    return 'approved';
  });
}
