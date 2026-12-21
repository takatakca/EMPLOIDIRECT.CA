import test from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { createPostgresStore } from '../server/postgres-store.js';

const connectionString = process.env.TEST_DATABASE_URL;

test('real PostgreSQL: competing imports, row-level serialization, rollback, and 180-day retention', {
  skip: !connectionString && 'TEST_DATABASE_URL not configured',
  timeout: 30000,
}, async t => {
  const parsed = new URL(connectionString);
  // Only allow a dedicated, ephemeral CI test database. Never point this at a live DB.
  if (parsed.pathname !== '/emploidirect_ci' || !['127.0.0.1', 'localhost', 'postgres'].includes(parsed.hostname)) {
    throw new Error('Integration test requires a local emploidirect_ci database; refusing to touch another database');
  }
  // Re-runnable locally: the guard above guarantees this is the dedicated ephemeral CI database.
  const pg = (await import('pg')).default;
  const reset = new pg.Client({ connectionString });
  await reset.connect();
  try { await reset.query('DROP TABLE IF EXISTS emploidirect_state'); } finally { await reset.end(); }
  const first = createPostgresStore({ connectionString });
  const second = createPostgresStore({ connectionString });
  try {
    const initial = await first.read();
    assert.equal(initial.version, 1);
    assert.deepEqual(initial.users, []);
    const dir = await mkdtemp(join(tmpdir(), 'emploidirect-pg-'));
    t.after(() => rm(dir, { recursive: true, force: true }));
    const filename = join(dir, 'db.json');
    const clientId = '11111111-1111-4111-8111-111111111111';
    const approval = { clientId, approvedAt: new Date().toISOString(), approvedBy: 'ci-operator' };
    const source = {
      ...initial,
      users: [
        { ...approval, id: 'ci-owner', authSource: 'takatak', approved: true },
        { id: 'ci-pending', authSource: 'takatak', clientId: '22222222-2222-4222-8222-222222222222', approved: false },
      ],
      employerApprovals: [approval],
      jobs: [{ id: 'ci-job', moderationHistory: [{ decision: 'approve' }] }],
    };
    await writeFile(filename, JSON.stringify(source), { mode: 0o600 });
    const importOnce = () => promisify(execFile)(process.execPath,
      ['scripts/import-json-to-postgres.js', filename, '--confirm'],
      { env: { DATABASE_URL: connectionString }, timeout: 15000 });
    const attempts = await Promise.allSettled([importOnce(), importOnce()]);
    assert.equal(attempts.filter(r => r.status === 'fulfilled').length, 1);
    const rejected = attempts.find(r => r.status === 'rejected');
    assert.match(rejected.reason.stderr, /Import not confirmed/);
    assert.deepEqual(await second.read(), source);

    const updateOne = (store, index) => store.update(async data => {
      const prior = data.users.length;
      await new Promise(resolve => setTimeout(resolve, index % 3));
      data.users.push({ id: 'ci-user-' + index });
      return prior;
    });
    const results = await Promise.all(Array.from({ length: 16 }, (_, i) =>
      updateOne(i % 2 ? first : second, i)
    ));
    assert.deepEqual([...results].sort((a, b) => a - b), Array.from({ length: 16 }, (_, i) => i + source.users.length));
    assert.equal((await second.read()).users.length, source.users.length + 16);
    await assert.rejects(first.update(data => {
      data.users.push({ id: 'must-rollback' });
      throw new Error('intentional rollback');
    }), /intentional rollback/);
    assert.equal((await second.read()).users.length, source.users.length + 16);
    await first.update(data => {
      data.applications.push({ id: 'expired', createdAt: new Date(Date.now() - 181 * 86400000).toISOString() });
      data.applications.push({ id: 'recent', createdAt: new Date().toISOString() });
    });
    // Historical inserts must not survive even their FIRST transaction.
    assert.deepEqual((await first.read()).applications.map(a => a.id), ['recent']);
    await second.update(() => {});
    assert.deepEqual((await second.read()).employerApprovals, [approval]);
    assert.deepEqual((await first.read()).applications.map(a => a.id), ['recent']);
  } finally {
    await Promise.all([first.close(), second.close()]);
  }
});
