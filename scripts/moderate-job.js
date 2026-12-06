// Manual operator script: inspect without writes by default.
import { createStore } from '../server/store.js';
import { createPostgresStore } from '../server/postgres-store.js';
import { inspectJob, moderateJob } from '../server/job-review.js';

const [id, ...flags] = process.argv.slice(2);
const confirm = flags.includes('--confirm');
const decisionFlag = flags.find(value => value.startsWith('--decision='));
const operatorFlag = flags.find(value => value.startsWith('--operator='));
const decision = decisionFlag?.slice('--decision='.length);
const operator = operatorFlag?.slice('--operator='.length);
const validFlags = flags.every(flag => flag === '--confirm' || flag.startsWith('--decision=') || flag.startsWith('--operator='));
if (!id || !validFlags || (confirm && (!decisionFlag || !operatorFlag)) || (!confirm && flags.length > 0)) {
  console.error('Usage: node scripts/moderate-job.js UUID [--decision=approve|reject --operator=staff-id --confirm]');
  console.error('Without flags: inspection only. Review each specific job before any write.');
  process.exit(2);
}
if (process.env.PREVIEW_READ_ONLY === 'true') {
  console.error('Cannot moderate jobs on a read-only preview.');
  process.exit(2);
}
if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) {
  console.error('Production moderation requires the real persistent PostgreSQL DATABASE_URL.');
  process.exit(2);
}
const store = process.env.DATABASE_URL ? createPostgresStore() : createStore();
try {
  const inspected = await inspectJob(store, id);
  if (!inspected) {
    console.error('Job not found.');
    process.exitCode = 1;
  } else if (!confirm) {
    console.log(JSON.stringify(inspected));
    console.log('Inspection only. No change; obtain human review before --confirm.');
  } else {
    const result = await moderateJob(store, id, decision, operator);
    console.log(JSON.stringify(result));
  }
} catch (error) {
  console.error('Job review rejected:', error.message);
  process.exitCode = 1;
} finally {
  if (typeof store.close === 'function') await store.close();
}
