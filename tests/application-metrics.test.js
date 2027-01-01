import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

async function loadModule(file) {
  const source = await readFile(new URL('../src/' + file, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  });
  return import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'));
}
const { summarizeApplications } = await loadModule('application-metrics.ts');
const { formatDelay } = await loadModule('application-metrics-copy.ts');

const createdAt = '2026-12-01T12:00:00.000Z';
const event = (status, ms) => ({ status, updatedAt: new Date(Date.parse(createdAt) + ms).toISOString() });

test('preserves job order, excludes unknown jobs and returns only aggregate fields', () => {
  const jobs = [{ id: 'empty' }, { id: 'b' }, { id: 'a' }];
  const applications = [
    { jobId: 'a', createdAt, email: 'synthetic@example.invalid' },
    { jobId: 'b', createdAt, status: 'received', message: 'Synthetic' },
    { jobId: 'a', createdAt, status: 'interview', statusUpdatedAt: event('interview', 75).updatedAt },
    { jobId: 'unlisted', createdAt, statusHistory: [event('reviewing', 10)] },
  ];
  assert.deepEqual(summarizeApplications(jobs, applications), [
    { jobId: 'empty', total: 0, received: 0, measured: 0, medianMs: null },
    { jobId: 'b', total: 1, received: 1, measured: 0, medianMs: null },
    { jobId: 'a', total: 2, received: 1, measured: 0, medianMs: null },
  ]);
});

test('measures real elapsed time across a clock change and excludes ambiguous or impossible dates', () => {
  const apps = ['2026-03-08T01:55:00-05:00', '2026-03-08T01:55:00', '2026-02-30T01:55:00Z'].map(start => ({
    jobId: 'one', createdAt: start, status: 'reviewing',
    statusHistory: [{ status: 'reviewing', updatedAt: '2026-03-08T03:05:00-04:00' }],
  }));
  assert.deepEqual(summarizeApplications([{ id: 'one' }], apps), [
    { jobId: 'one', total: 3, received: 0, measured: 1, medianMs: 600000 },
  ]);
  assert.deepEqual(summarizeApplications([{ id: 'one' }], apps.slice(1)), [
    { jobId: 'one', total: 2, received: 0, measured: 0, medianMs: null },
  ]);
});

test('distinguishes unknown, sub-minute and multi-day durations in all three languages', () => {
  for (const [locale, unavailable, day] of [
    ['fr', 'Indisponible', 'j'], ['en', 'Unavailable', 'd'], ['es', 'No disponible', 'd'],
  ]) {
    assert.equal(formatDelay(null, locale), unavailable);
    assert.equal(formatDelay(0, locale), '<1 min');
    assert.equal(formatDelay(59999, locale), '<1 min');
    assert.equal(formatDelay(60000, locale), '1 min');
    assert.equal(formatDelay(1502 * 60000, locale), '1 ' + day + ' 1 h 2 min');
  }
});

test('uses the earliest valid decision even after a return to received, without reordering history', () => {
  const statusHistory = [
    event('received', 60), event('interview', 40), event('reviewing', -1),
    { status: 'reviewing', updatedAt: 'invalid' }, event('other', 2), event('received', 1),
    event('reviewing', 15),
  ];
  const applications = [
    { jobId: 'a', createdAt, status: 'received', statusHistory },
    { jobId: 'a', createdAt: 'invalid', status: 'declined', statusHistory: [event('declined', 6)] },
    { jobId: 'a', createdAt, status: 'received', statusHistory: [event('received', 0)] },
  ];
  const original = structuredClone(applications);
  assert.deepEqual(summarizeApplications([{ id: 'a' }], applications), [
    { jobId: 'a', total: 3, received: 2, measured: 1, medianMs: 15 },
  ]);
  assert.deepEqual(applications, original);
});

test('medians include zero latency, use numeric order and retain fractional milliseconds', () => {
  const jobs = [{ id: 'odd' }, { id: 'even' }];
  const sample = (jobId, status, delay) => ({ jobId, createdAt, status, statusHistory: [event(status, delay)] });
  const applications = [
    sample('even', 'interview', 7), sample('odd', 'declined', 100),
    sample('odd', 'reviewing', 0), sample('even', 'declined', 0),
    sample('odd', 'interview', 9), sample('even', 'reviewing', 30), sample('even', 'interview', 2),
  ];
  assert.deepEqual(summarizeApplications(jobs, applications), [
    { jobId: 'odd', total: 3, received: 0, measured: 3, medianMs: 9 },
    { jobId: 'even', total: 4, received: 0, measured: 4, medianMs: 4.5 },
  ]);
});
