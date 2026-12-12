import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from '../server/store.js';
import { inspectEmployer, approveEmployer } from '../server/employer-approval.js';

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const email = 'reviewed@example.invalid';

async function setup(t) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'emploidirect-approve-'));
  t.after(async () => rm(dir, { recursive: true, force: true }));
  const store = createStore(dir);
  await store.update(db => {
    db.users.push(
      { id: 'employer-1', email, company: 'Example Co', name: 'Employer', approved: false },
      { id: 'employer-2', email: 'other@example.invalid', company: 'Other Co', approved: false }
    );
  });
  return { dir, store };
}

test('approval is explicit, idempotent and employer-scoped', async t => {
  const { store } = await setup(t);
  assert.equal(await inspectEmployer(store, email.toUpperCase()), 'pending');
  assert.equal(await inspectEmployer(store, 'absent@example.invalid'), 'missing');
  assert.equal(await approveEmployer(store, 'absent@example.invalid', 'reviewer-1'), 'missing');
  assert.equal(await approveEmployer(store, email, 'reviewer-1'), 'approved');
  assert.equal(await inspectEmployer(store, email), 'already-approved');
  assert.equal(await approveEmployer(store, email, 'reviewer-1'), 'already-approved');
  const data = await store.read();
  assert.equal(data.users[0].approved, true);
  assert.ok(Date.parse(data.users[0].approvedAt) > 0);
  assert.equal(data.users[0].approvedBy, 'reviewer-1');
  assert.equal(data.users[1].approved, false);
  assert.equal(data.users[1].approvedAt, undefined);
});

test('invalid employer identifiers never authorize access', async t => {
  const { store } = await setup(t);
  for (const value of ['', 'not-an-email', '\n', null]) {
    await assert.rejects(approveEmployer(store, value, 'reviewer-1'), /valid employer email or TAKATAK client id/);
  }
  assert.equal((await store.read()).users[0].approved, false);
});

test('TAKATAK workspace approval is durable and applies to every linked employer profile', async t => {
  const { store } = await setup(t);
  const clientId = '11111111-1111-4111-8111-111111111111';
  const otherClientId = '33333333-3333-4333-8333-333333333333';
  await store.update(db => {
    db.users.push(
      { id: 'master-1', email: '', company: 'Master Co', name: 'One', approved: false, authSource: 'takatak', masterIdentityId: '22222222-2222-4222-8222-222222222222', clientId },
      { id: 'master-2', email: '', company: 'Master Co', name: 'Two', approved: false, authSource: 'takatak', masterIdentityId: '44444444-4444-4444-8444-444444444444', clientId },
      { id: 'master-other', email: '', company: 'Other Master Co', name: 'Three', approved: false, authSource: 'takatak', masterIdentityId: '55555555-5555-4555-8555-555555555555', clientId: otherClientId }
    );
  });
  const selector = 'client:' + clientId;
  assert.equal(await inspectEmployer(store, selector), 'pending');
  assert.equal(await approveEmployer(store, selector, 'Taktak'), 'approved');
  assert.equal(await inspectEmployer(store, selector), 'already-approved');
  const data = await store.read();
  const linked = data.users.filter(user => user.clientId === clientId);
  assert.equal(linked.length, 2);
  assert.ok(linked.every(user => user.approved && user.approvedBy === 'Taktak'));
  assert.equal(data.users.find(user => user.clientId === otherClientId).approved, false);
  assert.deepEqual(data.employerApprovals.map(item => item.clientId), [clientId]);
  assert.equal(data.employerApprovals[0].approvedBy, 'Taktak');
});

test('approval requires a valid internal operator identifier', async t => {
  const { store } = await setup(t);
  for (const value of ['', 'x', 'bad operator', null]) {
    await assert.rejects(approveEmployer(store, email, value), /valid internal operator/);
  }
  assert.equal((await store.read()).users[0].approved, false);
});

test('operator CLI is dry-run by default and needs --confirm plus operator', async t => {
  const { dir, store } = await setup(t);
  const env = { ...process.env, NODE_ENV: 'development', PREVIEW_READ_ONLY: 'false', DATA_DIR: dir, DATABASE_URL: '' };
  const execute = args => spawnSync(process.execPath, ['scripts/approve-employer.js', ...args], {
    cwd: project, env, encoding: 'utf8', timeout: 20000,
  });
  const before = execute([email]);
  assert.equal(before.status, 0, before.stderr);
  assert.match(before.stdout, /Inspection only/);
  assert.equal((await store.read()).users[0].approved, false);

  const missingOperator = execute([email, '--confirm']);
  assert.equal(missingOperator.status, 2);
  assert.equal((await store.read()).users[0].approved, false);

  const confirmed = execute([email, '--confirm', '--operator=reviewer-1']);
  assert.equal(confirmed.status, 0, confirmed.stderr);
  assert.equal((await store.read()).users[0].approved, true);
  assert.equal((await store.read()).users[0].approvedBy, 'reviewer-1');

  const repeated = execute([email, '--confirm', '--operator=reviewer-1']);
  assert.equal(repeated.status, 0, repeated.stderr);
  assert.match(repeated.stdout, /already approved/);
  assert.equal((await store.read()).users[1].approved, false);
});

test('operator CLI can inspect and approve a verified TAKATAK workspace id', async t => {
  const { dir, store } = await setup(t);
  const clientId = '11111111-1111-4111-8111-111111111111';
  await store.update(db => db.users.push({
    id: 'master-cli', email: '', company: 'Master CLI', name: 'Master',
    approved: false, authSource: 'takatak',
    masterIdentityId: '22222222-2222-4222-8222-222222222222', clientId,
  }));
  const env = { ...process.env, NODE_ENV: 'development', PREVIEW_READ_ONLY: 'false', DATA_DIR: dir, DATABASE_URL: '' };
  const execute = args => spawnSync(process.execPath, ['scripts/approve-employer.js', ...args], {
    cwd: project, env, encoding: 'utf8', timeout: 20000,
  });
  const inspect = execute(['--client=' + clientId]);
  assert.equal(inspect.status, 0, inspect.stderr);
  assert.match(inspect.stdout, /Inspection only/);
  const approve = execute(['--client=' + clientId, '--confirm', '--operator=Taktak']);
  assert.equal(approve.status, 0, approve.stderr);
  const data = await store.read();
  assert.equal(data.users.find(user => user.id === 'master-cli').approved, true);
  assert.equal(data.employerApprovals[0].clientId, clientId);
});

test('operator CLI cannot write to preview or production JSON', async t => {
  const { dir, store } = await setup(t);
  const execute = ({ flags, env }) => spawnSync(process.execPath, ['scripts/approve-employer.js', email, ...flags], {
    cwd: project, env: { ...process.env, DATA_DIR: dir, DATABASE_URL: '', ...env },
    encoding: 'utf8', timeout: 20000,
  });
  const preview = execute({env:{PREVIEW_READ_ONLY:'true', NODE_ENV:'development'},flags:['--confirm','--operator=reviewer-1']});
  assert.equal(preview.status, 2);
  assert.match(preview.stderr, /prohibited on read-only/);
  const prod = execute({env:{PREVIEW_READ_ONLY:'false', NODE_ENV:'production'},flags:['--confirm','--operator=reviewer-1']});
  assert.equal(prod.status, 2);
  assert.match(prod.stderr, /Refusing local JSON/);
  const invalid = execute({env:{PREVIEW_READ_ONLY:'false', NODE_ENV:'development'},flags:['--wrong-flag']});
  assert.equal(invalid.status, 2);
  assert.equal((await store.read()).users[0].approved, false);
});
