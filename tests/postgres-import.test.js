import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { approveEmployer } from '../server/employer-approval.js';
import { assertEmptyDestination, prepareImport } from '../server/employment-state.js';

const empty = () => ({ version: 1, users: [], sessions: [], jobs: [], applications: [] });
const clientId = '11111111-1111-4111-8111-111111111111';

async function approved() {
  const source = empty();
  source.users.push({ id: 'ci-owner', authSource: 'takatak', clientId, approved: false });
  await approveEmployer({ update: fn => fn(source) }, 'client:' + clientId, 'ci-operator');
  return source;
}

test('retains workspace approvals and audit records without creating legacy approvals', async () => {
  const source = await approved();
  source.jobs.push({ id: 'ci-job', moderationHistory: [{ decision: 'approve' }] });
  source.sessions.push({ id: 'ci-session' });
  const expected = structuredClone(source);
  assert.deepEqual(prepareImport(source).state, expected);
  const legacy = { ...empty(), users: [{ clientId, approved: true }] };
  assert.deepEqual(prepareImport(legacy).state, legacy);
  assert.equal(prepareImport(legacy).counts.employerApprovals, 0);
});

test('rejects malformed, duplicate, unrelated and unknown data instead of silently dropping it', async () => {
  const source = await approved();
  const [record] = source.employerApprovals;
  for (const value of [null, {}, [null], [record, record], [{ ...record, approvedBy: '' }],
    [{ ...record, approvedAt: 'invalid' }], [{ ...record, clientId: '22222222-2222-4222-8222-222222222222' }]]) {
    assert.throws(() => prepareImport({ ...source, employerApprovals: value }));
  }
  assert.throws(() => prepareImport({ ...source, users: [{ clientId, approved: false }] }));
  assert.throws(() => prepareImport({ ...source, futureRecords: [] }));
});

test('only empty destinations pass, including legacy states without the optional collection', () => {
  assertEmptyDestination(empty());
  assertEmptyDestination({ ...empty(), employerApprovals: [] });
  for (const key of ['users', 'sessions', 'jobs', 'applications', 'employerApprovals']) {
    assert.throws(() => assertEmptyDestination({ ...empty(), [key]: [{}] }), /not empty/);
  }
  assert.throws(() => assertEmptyDestination({ ...empty(), extra: [] }));
  assert.throws(() => assertEmptyDestination({ ...empty(), employerApprovals: null }));
});

test('counts expired and malformed applications without mutating the source', () => {
  const now = Date.parse('2026-10-01T00:00:00Z');
  const source = empty();
  source.applications.push(null, {}, { createdAt: 'invalid' },
    { createdAt: new Date(now - 180 * 86400000).toISOString() },
    { createdAt: new Date(now - 179 * 86400000).toISOString(), statusHistory: ['received'] });
  const { state, counts } = prepareImport(source, now);
  assert.deepEqual(state.applications, [source.applications[4]]);
  assert.equal(counts.discardedApplications, 4);
  assert.equal(source.applications.length, 5);
});

test('CLI --check stays offline, never prints records and rejects ambiguous commands', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'emploidirect-check-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = join(dir, 'db.json');
  const data = JSON.stringify(await approved());
  await writeFile(file, data, { mode: 0o600 });
  const run = (...args) => spawnSync(process.execPath,
    ['scripts/import-json-to-postgres.js', file, ...args], { encoding: 'utf8', env: {} });
  const result = run('--check');
  assert.equal(result.status, 0);
  assert.match(result.stdout, /"employerApprovals":1/);
  assert.doesNotMatch(result.stdout + result.stderr, /ci-owner|ci-operator|11111111/);
  assert.equal(await readFile(file, 'utf8'), data);
  for (const args of [[], ['--confirm'], ['--check', '--confirm'], ['--confirm', '--check']]) {
    assert.equal(run(...args).status, 2);
  }
  await writeFile(file, 'not-json-private-marker');
  const rejected = run('--check');
  assert.equal(rejected.status, 1);
  assert.doesNotMatch(rejected.stdout + rejected.stderr, /private-marker/);
});
