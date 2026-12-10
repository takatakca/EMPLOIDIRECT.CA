import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../server/app.js';

async function searchFixture(t, rows) {
  const jobs = rows.map(row => ({
    title: 'Poste', tags: [], company: 'Test', description: '', location: 'Montréal',
    status: 'published', publishedAt: '2026-01-01T00:00:00Z', ...row,
  }));
  const store = { read: async () => ({ jobs }) };
  const server = createApp({ store, serveFrontend: false, previewReadOnly: true }).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  return async (criteria, status = 200) => {
    const params = new URLSearchParams({ sort: 'relevance', ...criteria });
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/jobs?' + params);
    assert.equal(response.status, status);
    const result = await response.json();
    return result.jobs?.map(job => job.id);
  };
}

test('all terms match in any order, ignoring case, accents and duplicate keywords', async t => {
  const search = await searchFixture(t, [
    { id: 'a', description: 'Gestion de la qualité, qualité, qualité' },
    { id: 'b', company: 'Gestion Qualite\u0301' },
    { id: 'c', tags: ['Gestion', 'Qualité'] },
    { id: 'd', title: 'Gestion', description: 'Qualité' },
    { id: 'e', title: 'Gestion de la qualité' },
    { id: 'partial', title: 'Qualité', reviewedBy: 'gestion' },
    { id: 'hidden', title: 'Gestion qualité', status: 'draft' },
    { id: 'elsewhere', title: 'Gestion qualité', location: 'Laval' },
  ]);
  const criteria = { q: 'QUALITE  gestion qualité', location: 'montreal' };
  assert.deepEqual(await search(criteria), ['e', 'd', 'c', 'b', 'a']);
  assert.deepEqual(await search({ ...criteria, q: 'gestion qualité' }), ['e', 'd', 'c', 'b', 'a']);
  assert.deepEqual(await search({ ...criteria, savedIds: 'a,c,d,hidden' }), ['d', 'c', 'a']);
  assert.deepEqual(await search({ ...criteria, sort: 'recent' }), ['a', 'b', 'c', 'd', 'e']);
});

test('ties use publication date then ID, with recent order when keywords are absent', async t => {
  const search = await searchFixture(t, [
    { id: 'b', title: 'Analyste' },
    { id: 'a', title: 'Analyste' },
    { id: 'c', title: 'Analyste', publishedAt: '2026-01-02T00:00:00Z' },
    { id: 'd', description: 'Analyste', publishedAt: '2026-01-03T00:00:00Z' },
  ]);
  assert.deepEqual(await search({ q: 'Analyste' }), ['c', 'a', 'b', 'd']);
  assert.deepEqual(await search({}), ['d', 'c', 'a', 'b']);
  assert.deepEqual(await search({ q: '   ' }), await search({ sort: 'recent' }));
});

test('ranking precedes pagination and keeps technical keywords distinct', async t => {
  const search = await searchFixture(t, [
    ...Array.from({ length: 12 }, (_, i) => ({ id: 'a' + String(i).padStart(2, '0'), description: 'C++' })),
    { id: 'best', title: 'C++' },
    { id: 'other', title: 'C#' },
  ]);
  const first = await search({ q: 'c++' });
  assert.equal(first.length, 12);
  assert.equal(first[0], 'best');
  assert.deepEqual(await search({ q: 'c++', page: 2 }), ['a11']);
  assert.deepEqual(await search({ q: 'c#' }), ['other']);
});

test('relevance respects salary limits and keeps salary ordering opt-in with units', async t => {
  const search = await searchFixture(t, [
    { id: 'a', title: 'Entretien', salaryMin: 20, salaryUnit: 'hour' },
    { id: 'b', tags: ['Entretien'], salaryMin: 25, salaryUnit: 'hour' },
    { id: 'c', title: 'Entretien', salaryMin: 60000, salaryUnit: 'year' },
  ]);
  const criteria = { q: 'entretien', salaryUnit: 'hour' };
  assert.deepEqual(await search(criteria), ['a', 'b']);
  assert.deepEqual(await search({ ...criteria, minSalary: 21 }), ['b']);
  assert.deepEqual(await search({ ...criteria, sort: 'salary-desc' }), ['b', 'a']);
  await search({ minSalary: 20 }, 400);
  await search({ sort: 'salary-asc' }, 400);
  await search({ sort: 'invalid' }, 400);
});
