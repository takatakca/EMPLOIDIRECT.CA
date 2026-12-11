// Human-operated only. Never call from public API or a deploy hook.
import { createStore } from '../server/store.js';
import { createPostgresStore } from '../server/postgres-store.js';
import { inspectEmployer, approveEmployer, validOperator } from '../server/employer-approval.js';
import { normalizeEmail, validEmail } from '../server/security.js';

const [rawEmail, ...flags] = process.argv.slice(2);
const email = normalizeEmail(rawEmail);
const confirm = flags.includes('--confirm');
const operatorFlags = flags.filter(flag => flag.startsWith('--operator='));
const operator = operatorFlags.length === 1 ? operatorFlags[0].slice('--operator='.length) : '';
const flagsValid = flags.every(flag => flag === '--confirm' || flag.startsWith('--operator=')) &&
  new Set(flags).size === flags.length && operatorFlags.length <= 1;
if (!validEmail(email) || !flagsValid || (!confirm && operatorFlags.length > 0) || (confirm && !validOperator(operator))) {
  console.error('Usage: npm run approve:employer -- adresse@entreprise.ca');
  console.error('Approve: npm run approve:employer -- adresse@entreprise.ca --confirm --operator=staff-id');
  console.error('Without --confirm: inspect only. Approval requires both --confirm and a valid internal operator identifier after real verification.');
  process.exit(2);
}
if (process.env.PREVIEW_READ_ONLY === 'true') {
  console.error('Approval is prohibited on read-only preview environments.');
  process.exit(2);
}
if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
  console.error('Refusing local JSON in production. Set DATABASE_URL for the same PostgreSQL instance as the application.');
  process.exit(2);
}

const store = process.env.DATABASE_URL ? createPostgresStore() : createStore();
try {
  const status = await inspectEmployer(store, email);
  if (!confirm) {
    console.log('Inspection only; no approval changed. Status:', status);
    console.log('Verify the business and get authorization for this specific approval before --confirm.');
  } else {
    if (status === 'missing') {
      console.error('Employer not found. Nothing changed.');
      process.exitCode = 1;
    } else {
      const result = await approveEmployer(store, email, operator);
      console.log(result === 'approved' ? 'Employer approved; operator attribution stored.' : 'Employer was already approved; no change.');
    }
  }
} catch (error) {
  console.error('Approval failed:', error.message);
  process.exitCode = 1;
} finally {
  if (typeof store.close === 'function') await store.close();
}
