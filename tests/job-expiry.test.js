import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../server/app.js';
import { digest } from '../server/security.js';
import { isPublicJob, isValidDeadline, torontoDate } from '../server/job-expiry.js';

const job = {
  status: 'published', publishedAt: '2026-03-01T14:00:00Z',
  title: 'Analyste', company: 'Exemple', location: 'Montréal', tags: [],
};

test('the deadline includes the last millisecond of both short and long Toronto days', () => {
  for (const [validThrough, midnight] of [
    ['2026-03-08', '2026-03-09T04:00:00Z'],
    ['2026-11-01', '2026-11-02T05:00:00Z'],
  ]) {
    const last = torontoDate(new Date(Date.parse(midnight) - 1));
    const next = torontoDate(new Date(midnight));
    assert.equal(last, validThrough);
    assert.equal(next, midnight.slice(0, 10));
    assert.equal(isPublicJob({ ...job, validThrough }, last), true);
    assert.equal(isPublicJob({ ...job, validThrough }, next), false);
  }
});

test('only real calendar dates are accepted and undated published jobs remain available', () => {
  const today = '2026-03-08';
  assert.equal(isValidDeadline('2028-02-29'), true);
  for (const validThrough of ['2027-02-29', '2028-04-31', '2028-1-02', '2028-01-01T00:00:00Z', '', 20280101, ['2028-01-01']]) {
    assert.equal(isValidDeadline(validThrough), false);
    assert.equal(isPublicJob({ ...job, validThrough }, today), false);
  }
  assert.equal(isPublicJob(job, today), true);
  assert.equal(isPublicJob({ ...job, validThrough: null }, today), true);
  assert.equal(isPublicJob({ ...job, status: 'draft', validThrough: '2028-02-29' }, today), false);
});

async function fixture(t) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-03-09T03:59:59Z') });
  const db = {
    jobs: [
      { ...job, id: 'expired', validThrough: '2026-03-07' },
      { ...job, id: 'invalid', validThrough: '2027-02-29' },
      { ...job, id: 'today', validThrough: '2026-03-08' },
      { ...job, id: 'legacy' },
    ],
    applications: [],
  };
  const store = { read: async () => db, update: async mutate => mutate(db) };
  const server = createApp({
    store, production: false, previewReadOnly: false, serveFrontend: false, origin: 'https://example.invalid',
  }).listen(0, '127.0.0.1');
  t.after(() => new Promise(resolve => server.close(resolve)));
  await once(server, 'listening');
  const request = (path, options) => fetch('http://127.0.0.1:' + server.address().port + path, options);
  return { request, db, store };
}

test('search totals, direct links, JobPosting and sitemap agree on public jobs', async t => {
  const { request } = await fixture(t);
  const results = await (await request('/api/jobs?q=analyste&sort=relevance')).json();
  assert.equal(results.total, 2);
  assert.deepEqual(results.jobs.map(item => item.id).sort(), ['legacy', 'today']);
  const sitemap = await (await request('/sitemap.xml')).text();
  for (const id of ['expired', 'invalid']) {
    assert.ok(!sitemap.includes('/offres/' + id));
    assert.equal((await request('/api/jobs/' + id)).status, 404);
    assert.equal((await request('/offres/' + id)).status, 404);
  }
  for (const id of ['today', 'legacy']) {
    assert.ok(sitemap.includes('/offres/' + id));
    const detail = await (await request('/api/jobs/' + id)).json();
    assert.equal(detail.job.id, id);
    const response = await request('/offres/' + id);
    assert.equal(response.status, 200);
    const html = await response.text();
    if (id === 'today') {
      assert.equal(detail.job.validThrough, '2026-03-08');
      assert.match(html, /<time itemprop="validThrough" datetime="2026-03-08">2026-03-08<\/time>/);
    } else assert.doesNotMatch(html, /itemprop="validThrough"/);
  }
});

test('employers can keep or clear a deadline and must obtain approval after renewing', async t => {
  const { request, db } = await fixture(t);
  db.users = [{ id: 'owner', company: 'Exemple', approved: true }];
  db.sessions = [{ hash: digest('fixture'), userId: 'owner', expiresAt: Date.now() + 86400000 }];
  const employer = (path, method, body) => request('/api/employer/jobs' + path, {
    method, headers: { 'Content-Type': 'application/json', Cookie: 'ed_session=fixture', Origin: 'https://example.invalid' },
    body: JSON.stringify(body),
  });
  const offer = {
    title: 'Analyste logiciel', location: 'Montréal', category: 'Technologie', type: 'Temps plein', mode: 'Hybride',
    description: 'Offre fictive utilisée pour vérifier la durée de publication et le renouvellement.',
  };
  for (const validThrough of ['2026-02-29', '2026-03-07', '']) {
    assert.equal((await employer('', 'POST', { ...offer, validThrough })).status, 400);
  }
  const response = await employer('', 'POST', { ...offer, validThrough: '2026-03-08' });
  assert.equal(response.status, 201);
  const { job: created } = await response.json();
  const path = '/' + created.id;
  const edited = await (await employer(path, 'PUT', offer)).json();
  assert.equal(edited.job.validThrough, '2026-03-08');
  assert.equal(edited.job.expired, false);
  db.jobs.find(item => item.id === created.id).reviewStatus = 'approved';
  t.mock.timers.setTime(Date.parse('2026-03-09T04:00:00Z'));
  assert.equal((await employer(path + '/publish', 'POST')).status, 400);
  const dashboard = await (await employer('', 'GET')).json();
  assert.equal(dashboard.jobs[0].expired, true);
  assert.equal((await employer(path, 'PUT', { ...offer, validThrough: '2026-03-08' })).status, 400);
  const renewed = await (await employer(path, 'PUT', { ...offer, validThrough: '2026-03-10' })).json();
  assert.equal(renewed.job.expired, false);
  assert.equal(renewed.job.reviewStatus, 'pending');
  assert.equal((await employer(path + '/publish', 'POST')).status, 403);
  const cleared = await (await employer(path, 'PUT', { ...offer, validThrough: null })).json();
  assert.equal(cleared.job.validThrough, null);
  assert.equal(cleared.job.status, 'draft');
});

test('applications check the deadline inside the write, including a wait across midnight', async t => {
  const { request, store, db } = await fixture(t);
  const apply = id => request('/api/jobs/' + id + '/applications', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test', email: 'fixture@example.invalid', consent: true,
      message: 'Candidature fictive pour le test de la date limite.',
    }),
  });
  assert.equal((await apply('today')).status, 201);
  for (const id of ['expired', 'invalid']) assert.equal((await apply(id)).status, 404);
  store.update = async mutate => {
    t.mock.timers.setTime(Date.parse('2026-03-09T04:00:00Z'));
    return mutate(db);
  };
  assert.equal((await apply('today')).status, 404);
  assert.deepEqual(db.applications.map(item => item.jobId), ['today']);
  assert.equal((await request('/api/jobs/today')).status, 404);
  const saved = await (await request('/api/jobs?savedIds=today,legacy')).json();
  assert.equal(saved.total, 1);
  assert.equal(saved.jobs[0].id, 'legacy');
});
