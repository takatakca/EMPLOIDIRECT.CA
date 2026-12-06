import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createStore } from '../server/store.js';
import { inspectJob, moderateJob } from '../server/job-review.js';
import { publicJob } from '../server/security.js';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const id = 'cba8373b-1017-42c9-89da-d75745620c36';

async function setup(t) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'ed-moderation-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const store = createStore(dir);
  await store.update(db => {
    db.jobs.push({
      id, employerId: 'internal-user', company: 'Synthetic Company', title: 'Synthetic Job',
      status: 'draft', publishedAt: null, reviewStatus: 'pending', moderationHistory: [],
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    });
  });
  return { dir, store };
}

test('review is explicit and audit stays server-side only', async t => {
  const { store } = await setup(t);
  assert.equal((await inspectJob(store, id)).reviewStatus, 'pending');
  assert.equal(await inspectJob(store, '11111111-1111-4111-8111-111111111111'), null);
  await assert.rejects(moderateJob(store, id, 'approved', 'owner'), /Decision/);
  await assert.rejects(moderateJob(store, id, 'approve', 'x'), /operator/);
  assert.equal((await store.read()).jobs[0].reviewStatus, 'pending');

  const approved = await moderateJob(store, id, 'approve', 'reviewer-1');
  assert.equal(approved.reviewStatus, 'approved');
  const job = (await store.read()).jobs[0];
  assert.equal(job.moderationHistory.length, 1);
  assert.equal(job.reviewedBy, 'reviewer-1');
  const publicOffer = publicJob(job);
  assert.equal(publicOffer.employerId, undefined);
  assert.equal(publicOffer.reviewStatus, undefined);
  assert.equal(publicOffer.reviewedBy, undefined);
  assert.equal(publicOffer.reviewedAt, undefined);
  assert.equal(publicOffer.moderationHistory, undefined);
  await store.update(db => { db.jobs[0].status = 'published'; db.jobs[0].publishedAt = new Date().toISOString(); });
  const rejected = await moderateJob(store, id, 'reject', 'reviewer-1');
  assert.equal(rejected.reviewStatus, 'rejected');
  assert.equal((await store.read()).jobs[0].status, 'draft');
  assert.equal((await store.read()).jobs[0].publishedAt, null);
  assert.equal((await store.read()).jobs[0].moderationHistory.length, 2);
});

test('operator tool is dry-run, refuses preview, requires a per-ad confirmation', async t => {
  const { dir, store } = await setup(t);
  const run = (args, env = {}) => spawnSync(process.execPath, ['scripts/moderate-job.js', id, ...args], {
    cwd: project,
    env: { ...process.env, DATABASE_URL: '', DATA_DIR: dir, NODE_ENV: 'development', PREVIEW_READ_ONLY: 'false', ...env },
    encoding: 'utf8', timeout: 20000,
  });
  const inspect = run([]);
  assert.equal(inspect.status, 0, inspect.stderr);
  assert.match(inspect.stdout, /Inspection only/);
  assert.equal((await store.read()).jobs[0].reviewStatus, 'pending');

  const wrong = run(['--decision=approve', '--operator=reviewer-1']);
  assert.equal(wrong.status, 2);
  const preview = run(['--decision=approve', '--operator=reviewer-1', '--confirm'], { PREVIEW_READ_ONLY: 'true' });
  assert.equal(preview.status, 2);
  const prod = run(['--decision=approve', '--operator=reviewer-1', '--confirm'], { NODE_ENV: 'production' });
  assert.equal(prod.status, 2);
  assert.equal((await store.read()).jobs[0].reviewStatus, 'pending');

  const confirm = run(['--decision=approve', '--operator=reviewer-1', '--confirm']);
  assert.equal(confirm.status, 0, confirm.stderr);
  assert.equal((await store.read()).jobs[0].reviewStatus, 'approved');
});
