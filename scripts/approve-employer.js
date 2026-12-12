// Human-operated only. Never call from public API or a deploy hook.
import { createStore } from '../server/store.js';
import { createPostgresStore } from '../server/postgres-store.js';
import { inspectEmployer, approveEmployer, validClientId, validOperator } from '../server/employer-approval.js';
import { normalizeEmail, validEmail } from '../server/security.js';

const args = process.argv.slice(2);
const confirm = args.includes('--confirm');
const operatorFlags = args.filter(flag => flag.startsWith('--operator='));
const clientFlags = args.filter(flag => flag.startsWith('--client='));
const positional = args.filter(arg => !arg.startsWith('--'));
const knownFlags = args.every(arg =>
  !arg.startsWith('--') ||
  arg === '--confirm' ||
  arg.startsWith('--operator=') ||
  arg.startsWith('--client=')
);
const operator = operatorFlags.length === 1 ? operatorFlags[0].slice('--operator='.length) : '';
const clientId = clientFlags.length === 1 ? clientFlags[0].slice('--client='.length) : '';
const email = positional.length === 1 ? normalizeEmail(positional[0]) : '';
const hasClient = validClientId(clientId);
const hasEmail = validEmail(email);
const targetCount = Number(hasClient) + Number(hasEmail);
const flagsValid =
  knownFlags &&
  operatorFlags.length <= 1 &&
  clientFlags.length <= 1 &&
  positional.length <= 1 &&
  targetCount === 1 &&
  (!confirm ? operatorFlags.length === 0 : validOperator(operator));

if (!flagsValid) {
  console.error('Inspect legacy local account: npm run approve:employer -- adresse@entreprise.ca');
  console.error('Inspect TAKATAK workspace: npm run approve:employer -- --client=<workspace-uuid>');
  console.error('Approve: add --confirm --operator=staff-id to exactly one target.');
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

const identifier = hasClient ? 'client:' + clientId.toLowerCase() : email;
const store = process.env.DATABASE_URL ? createPostgresStore() : createStore();
try {
  const status = await inspectEmployer(store, identifier);
  if (!confirm) {
    console.log('Inspection only; no approval changed. Status:', status);
    console.log('Verify the business and get authorization for this specific approval before --confirm.');
  } else if (status === 'missing') {
    console.error('Employer not found. Nothing changed.');
    process.exitCode = 1;
  } else {
    const result = await approveEmployer(store, identifier, operator);
    console.log(result === 'approved' ? 'Employer approved; operator attribution stored.' : 'Employer was already approved; no change.');
  }
} catch (error) {
  console.error('Approval failed:', error.message);
  process.exitCode = 1;
} finally {
  if (typeof store.close === 'function') await store.close();
}
