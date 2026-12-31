import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { createApp } from '../server/app.js';
import { createStore } from '../server/store.js';
import { moderateJob } from '../server/job-review.js';

async function setup(t) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'emploidirect-test-'));
  const store = createStore(dir);
  const server = await new Promise(resolve => { const http = createApp({ store, production: false, serveFrontend: false }).listen(0, '127.0.0.1', () => resolve(http)); });
  t.after(async () => { await new Promise(resolve => server.close(resolve)); await rm(dir, { recursive: true, force: true }); });
  const url = `http://127.0.0.1:${server.address().port}`;
  async function call(endpoint, { method = 'GET', body, cookie, headers = {} } = {}) {
    const result = await fetch(url + endpoint, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { Cookie: cookie } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
    return { status: result.status, data: await result.json(), cookie: result.headers.get('set-cookie')?.split(';')[0] };
  }
  return { store, call, url };
}
const offer = { title: 'Développeuse full-stack', location: 'Montréal, Québec', category: 'Technologie', type: 'Temps plein', mode: 'Hybride', description: 'Développer une solution de gestion pour les clients, collaborer avec les équipes et maintenir des normes de qualité.', salaryMin: 75000, salaryMax: 95000, salaryUnit: 'year', tags: ['React', 'Node'] };

test('registration, moderation, publication, applications, withdrawal and tenant isolation', async t => {
  const { store, call } = await setup(t);
  assert.equal((await call('/api/health')).data.ok, true);
  assert.equal((await call('/api/jobs')).data.total, 0);
  const employer = { name: 'Alice Martin', company: 'Exemple Québec', email: 'alice@example.ca', password: 'verystrongpassword123', privacyConsent: true };
  const registration = await call('/api/auth/register', { method: 'POST', body: employer });
  assert.equal(registration.status, 201);
  assert.equal(registration.data.user.privacyConsentAt, undefined);
  const storedEmployer = (await store.read()).users.find(user => user.email === employer.email);
  assert.ok(storedEmployer && Number.isFinite(Date.parse(storedEmployer.privacyConsentAt)));
  assert.equal((await call('/api/auth/register', { method: 'POST', body: employer })).status, 409);
  assert.equal((await call('/api/auth/login', { method: 'POST', body: { email: employer.email, password: 'badpassword' } })).status, 401);
  const login = await call('/api/auth/login', { method: 'POST', body: employer });
  assert.equal(login.status, 200);
  assert.equal(login.data.user.approved, false);
  assert.equal(login.data.user.privacyConsentAt, undefined);
  const cookie = login.cookie;
  assert.ok(cookie?.startsWith('ed_session='));
  assert.equal((await call('/api/employer/jobs')).status, 401);
  const created = await call('/api/employer/jobs', { method: 'POST', body: offer, cookie });
  assert.equal(created.status, 201);
  const jobId = created.data.job.id;
  assert.equal((await call(`/api/employer/jobs/${jobId}/publish`, { method: 'POST', cookie })).status, 403);
  assert.equal((await call('/api/jobs')).data.total, 0);
  await store.update(db => { db.users[0].approved = true; });
  assert.equal((await call(`/api/employer/jobs/${jobId}/publish`, { method: 'POST', cookie })).status, 403);
  await store.update(db => { db.jobs.find(job => job.id === jobId).reviewStatus = 'approved'; });
  assert.equal((await call(`/api/employer/jobs/${jobId}/publish`, { method: 'POST', cookie })).status, 200);
  const listing = await call('/api/jobs?q=full-stack&location=montr%C3%A9al&category=Technologie');
  assert.equal(listing.data.total, 1);
  assert.equal(listing.data.jobs[0].employerId, undefined);
  const application = await call(`/api/jobs/${jobId}/applications`, { method: 'POST', body: { name: 'Camille Dupont', email: 'camille@example.ca', message: 'Je souhaite soumettre ma candidature parce que j’ai plusieurs années d’expérience en développement.', resumeUrl: '', consent: true } });
  assert.equal(application.status, 201);
  assert.ok(application.data.withdrawal.token);
  const employerInbox = await call('/api/employer/applications', { cookie });
  assert.equal(employerInbox.data.applications.length, 1);
  assert.equal(employerInbox.data.applications[0].withdrawalHash, undefined);
  const outsider = { ...employer, email: 'other@example.ca', company: 'Autre inc' };
  assert.equal((await call('/api/auth/register', { method: 'POST', body: outsider })).status, 201);
  const secondLogin = await call('/api/auth/login', { method: 'POST', body: outsider });
  assert.equal((await call('/api/employer/applications', { cookie: secondLogin.cookie })).data.applications.length, 0);
  assert.equal((await call(`/api/employer/jobs/${jobId}/unpublish`, { method: 'POST', cookie: secondLogin.cookie })).status, 404);
  assert.equal((await call('/api/applications/withdraw', { method: 'POST', body: { id: application.data.withdrawal.id, token: 'wrong' } })).status, 404);
  assert.equal((await call('/api/applications/withdraw', { method: 'POST', body: application.data.withdrawal })).status, 200);
  assert.equal((await call('/api/employer/applications', { cookie })).data.applications.length, 0);
  assert.equal((await call(`/api/employer/jobs/${jobId}/unpublish`, { method: 'POST', cookie })).status, 200);
  assert.equal((await call('/api/jobs')).data.total, 0);
  assert.equal((await call(`/api/jobs/${jobId}/applications`, { method: 'POST', body: { name: 'Foo', email: 'foo@example.ca', message: 'Je vous écris pour vous faire parvenir ma candidature pour votre offre.', consent: true } })).status, 404);
  assert.equal((await call('/api/auth/logout', { method: 'POST', cookie })).status, 200);
  assert.equal((await call('/api/auth/me', { cookie })).data.user, null);
});

test('input validation and origin restrictions', async t => {
  const { call } = await setup(t);
  assert.equal((await call('/api/auth/register', { method: 'POST', body: { email: 'bad', password: 'bad' } })).status, 400);
  assert.equal((await call('/api/auth/register', { method: 'POST', body: { name: 'No Consent', company: 'Synthetic', email: 'noconsent@example.invalid', password: 'synthetic-password-123' } })).status, 400);
  assert.equal((await call('/api/jobs?category=Invalid')).data.total, 0);
  assert.equal((await call('/api/no-such-route')).status, 404);
  assert.equal((await call('/api/jobs/nope')).status, 404);
  assert.equal((await call('/api/employer/jobs', { method: 'POST', body: offer })).status, 401);
});

test('request failures never log request bodies, query strings or storage errors', async t => {
  const { store, url } = await setup(t);
  const logged = t.mock.method(console, 'error', () => {});
  for (const [body, status] of [
    ['{"password":"synthetic-private-value"', 400],
    [JSON.stringify({ message: 'synthetic-private-value'.repeat(2000) }), 413],
  ]) {
    const response = await fetch(url + '/api/auth/register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body,
    });
    assert.equal(response.status, status);
    assert.doesNotMatch(await response.text(), /synthetic-private-value/);
  }
  assert.equal(logged.mock.callCount(), 0);
  t.mock.method(store, 'read', async () => { throw new Error('synthetic-private-storage-error'); });
  const response = await fetch(url + '/api/jobs?q=synthetic-private-query');
  assert.equal(response.status, 500);
  assert.doesNotMatch(await response.text(), /synthetic-private/);
  assert.deepEqual(logged.mock.calls.map(call => call.arguments), [['[emploidirect] internal request error']]);
});

test('retention removes old applications on maintenance write', async t => {
  const { store } = await setup(t);
  await store.update(db => db.applications.push({ id: 'old', createdAt: new Date(Date.now() - 190 * 86400000).toISOString() }));
  await store.update(() => {});
  assert.equal((await store.read()).applications.length, 0);
});


test('read-only preview blocks writes while keeping job search available', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'emploidirect-preview-test-'));
  const server = await new Promise(resolve => { const http = createApp({ store: createStore(dir), production: false, previewReadOnly: true, serveFrontend: false }).listen(0, '127.0.0.1', () => resolve(http)); });
  t.after(async () => { await new Promise(resolve => server.close(resolve)); await rm(dir, { recursive: true, force: true }); });
  const url = `http://127.0.0.1:${server.address().port}`;
  assert.equal((await fetch(url + '/api/jobs')).status, 200);
  const response = await fetch(url + '/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
  assert.equal(response.status, 503);
});


test('serves the compiled frontend and SPA fallback', async t => {
  const { store } = await setup(t);
  const server = await new Promise(resolve => {
    const http = createApp({ store, production: false, serveFrontend: true }).listen(0, '127.0.0.1', () => resolve(http));
  });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const target of ['/', '/employeur']) {
    const response = await fetch(base + target);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(html.includes('<div id="root"></div>'));
  }
});

test('API preview mode is visible to the frontend and all writes are blocked', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'emploidirect-runtime-preview-'));
  const store = createStore(dir);
  const server = await new Promise(resolve => {
    const http = createApp({ store, production: false, previewReadOnly: true, serveFrontend: false }).listen(0, '127.0.0.1', () => resolve(http));
  });
  t.after(async () => { await new Promise(resolve => server.close(resolve)); await rm(dir, { recursive: true, force: true }); });
  const base = 'http://127.0.0.1:' + server.address().port;
  const response = await fetch(base + '/api/meta');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('cache-control'), 'no-store');
  assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
  assert.equal((await response.json()).previewReadOnly, true);
  const robots = await fetch(base + '/robots.txt');
  assert.equal(robots.status, 200);
  assert.ok((await robots.text()).includes('Disallow: /\n'));
  const sitemap = await fetch(base + '/sitemap.xml');
  assert.equal(sitemap.status, 404);
  for (const [route, method] of [
    ['/api/auth/register', 'POST'],
    ['/api/employer/jobs', 'POST'],
    ['/api/jobs/invalid-preview-probe/applications', 'POST'],
    ['/api/applications/withdraw', 'POST'],
    ['/api/employer/jobs/invalid-preview-probe', 'PUT']
  ]) {
    const attempt = await fetch(base + route, { method, headers: { 'Content-Type': 'application/json' }, body: '{}' });
    assert.equal(attempt.status, 503, route);
  }
  const data = await store.read();
  assert.equal(data.users.length, 0);
  assert.equal(data.applications.length, 0);
});

test('regular local API reports non-preview mode', async t => {
  const { call } = await setup(t);
  const response = await call('/api/meta');
  assert.equal(response.data.previewReadOnly, false);
});


test('newly inserted expired or malformed-date applications are purged within the same update', async t => {
  const { store } = await setup(t);
  await store.update(db => {
    db.applications.push(
      { id: 'old-on-insert', createdAt: new Date(Date.now() - 185 * 86400000).toISOString() },
      { id: 'malformed-date', createdAt: 'not-a-date' },
      { id: 'recent-on-insert', createdAt: new Date().toISOString() }
    );
  });
  assert.deepEqual((await store.read()).applications.map(x => x.id), ['recent-on-insert']);
});


test('commercial production remains read-only until an explicit write approval', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'emploidirect-commercial-lock-'));
  const store = createStore(dir);
  t.after(async () => rm(dir, { recursive: true, force: true }));
  const origin = 'https://emploidirect.ca';
  async function start(commercialWritesApproved, previewReadOnly) {
    const options = { store, production: true, origin, commercialWritesApproved, serveFrontend: false };
    if (previewReadOnly !== undefined) options.previewReadOnly = previewReadOnly;
    const server = await new Promise(resolve => {
      const http = createApp(options).listen(0, '127.0.0.1', () => resolve(http));
    });
    t.after(() => new Promise(resolve => server.close(resolve)));
    return 'http://127.0.0.1:' + server.address().port;
  }
  const fakeEmployer = {
    name: 'Test Employer', company: 'Synthetic Employer',
    email: 'ci-employer@example.invalid', password: 'long-synthetic-test-password', privacyConsent: true
  };
  const register = base => fetch(base + '/api/auth/register', {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify(fakeEmployer),
  });
  const closed = await start(false);
  assert.equal((await (await fetch(closed + '/api/meta')).json()).previewReadOnly, true);
  assert.equal((await register(closed)).status, 503);
  assert.equal((await store.read()).users.length, 0);

  const approved = await start(true);
  assert.equal((await (await fetch(approved + '/api/meta')).json()).previewReadOnly, false);
  assert.equal((await register(approved)).status, 201);
  assert.equal((await store.read()).users.length, 1);

  // Explicit preview flag overrides an otherwise-approved commercial flag.
  const preview = await start(true, true);
  assert.equal((await (await fetch(preview + '/api/meta')).json()).previewReadOnly, true);
  assert.equal((await register(preview)).status, 503);
  assert.equal((await store.read()).users.length, 1);
});


test('advanced search filters pay units, dates, salary order and favorites across pages', async t => {
  const { store, call } = await setup(t);
  const recent = new Date().toISOString();
  const earlier = new Date(Date.now() - 12 * 86400000).toISOString();
  const published = [
    { ...offer, id: 'job-annual-90', employerId: 'fake', salaryMin: 90000, salaryMax: 105000, salaryUnit: 'year', publishedAt: recent, status: 'published' },
    { ...offer, id: 'job-annual-75', employerId: 'fake', salaryMin: 75000, salaryMax: 100000, salaryUnit: 'year', publishedAt: earlier, status: 'published' },
    { ...offer, id: 'job-hourly-40', employerId: 'fake', salaryMin: 40, salaryMax: 50, salaryUnit: 'hour', publishedAt: recent, status: 'published' },
    { ...offer, id: 'job-no-unit', employerId: 'fake', salaryMin: 80000, salaryMax: 85000, salaryUnit: null, publishedAt: recent, status: 'published' },
    { ...offer, id: 'job-private', employerId: 'fake', salaryMin: 100000, salaryUnit: 'year', publishedAt: recent, status: 'draft' },
  ];
  await store.update(db => db.jobs.push(...published));
  const year = await call('/api/jobs?salaryUnit=year&minSalary=80000&sort=salary-desc');
  assert.equal(year.status, 200);
  assert.deepEqual(year.data.jobs.map(x => x.id), ['job-annual-90']);
  assert.equal(year.data.jobs[0].employerId, undefined);
  const both = await call('/api/jobs?salaryUnit=year&sort=salary-asc');
  assert.deepEqual(both.data.jobs.map(x => x.id), ['job-annual-75', 'job-annual-90']);
  const recentYear = await call('/api/jobs?salaryUnit=year&postedWithin=7');
  assert.deepEqual(recentYear.data.jobs.map(x => x.id), ['job-annual-90']);
  const hourly = await call('/api/jobs?salaryUnit=hour&minSalary=40');
  assert.deepEqual(hourly.data.jobs.map(x => x.id), ['job-hourly-40']);
  const saved = await call('/api/jobs?savedIds=job-hourly-40,job-annual-75');
  assert.equal(saved.data.total, 2);
  assert.equal((await call('/api/jobs?savedIds=')).data.total, 0);
  assert.equal((await call('/api/jobs?savedIds=job-private')).data.total, 0);
  for (const invalid of ['minSalary=90000', 'salaryUnit=hour&minSalary=nan', 'sort=salary-asc', 'sort=bogus', 'postedWithin=999', 'savedIds=bad%2Cid%2C!']) {
    assert.equal((await call('/api/jobs?' + invalid)).status, 400, invalid);
  }
});

test('publishing paid offers requires a declared hourly or annual salary unit', async t => {
  const { store, call } = await setup(t);
  const employer = { name: 'Synthetic Account', company: 'Synthetic Enterprise', email: 'synthetic@example.invalid', password: 'synthetic-test-password-123', privacyConsent: true };
  assert.equal((await call('/api/auth/register', { method: 'POST', body: employer })).status, 201);
  const session = await call('/api/auth/login', { method: 'POST', body: employer });
  assert.equal((await call('/api/employer/jobs', { method: 'POST', cookie: session.cookie, body: { ...offer, salaryUnit: null } })).status, 400);
  assert.equal((await call('/api/employer/jobs', { method: 'POST', cookie: session.cookie, body: { ...offer, salaryUnit: 'weekly' } })).status, 400);
  const accepted = await call('/api/employer/jobs', { method: 'POST', cookie: session.cookie, body: offer });
  assert.equal(accepted.status, 201);
  assert.equal(accepted.data.job.salaryUnit, 'year');
  assert.equal((await store.read()).jobs.length, 1);
});


test('hourly wages preserve cents and reject fractional annual salaries', async t => {
  const { call } = await setup(t);
  const employer = { name: 'Hourly Employer', company: 'Hourly Workshop', email: 'hourly@example.invalid', password: 'hourly-synthetic-password123', privacyConsent: true };
  assert.equal((await call('/api/auth/register', { method: 'POST', body: employer })).status, 201);
  const session = await call('/api/auth/login', { method: 'POST', body: employer });
  const validHourly = { ...offer, salaryUnit: 'hour', salaryMin: 29.61, salaryMax: 47.48 };
  assert.equal((await call('/api/employer/jobs', { method: 'POST', cookie: session.cookie, body: validHourly })).status, 201);
  assert.equal((await call('/api/employer/jobs', { method: 'POST', cookie: session.cookie, body: { ...validHourly, salaryMin: 29.611 } })).status, 400);
  assert.equal((await call('/api/employer/jobs', { method: 'POST', cookie: session.cookie, body: { ...offer, salaryMin: 75000.5 } })).status, 400);
  assert.equal((await call('/api/jobs?salaryUnit=hour&minSalary=29.60')).status, 200);
  assert.equal((await call('/api/jobs?salaryUnit=year&minSalary=29.60')).status, 400);
});


test('production security policy blocks third-party resources and script injection', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'emploidirect-csp-'));
  const server = await new Promise(resolve => {
    const http = createApp({ store: createStore(dir), production: true, origin: 'https://emploidirect.ca', previewReadOnly: true, serveFrontend: false })
      .listen(0, '127.0.0.1', () => resolve(http));
  });
  t.after(async () => { await new Promise(resolve => server.close(resolve)); await rm(dir, { recursive: true, force: true }); });
  const res = await fetch('http://127.0.0.1:' + server.address().port + '/api/meta');
  const policy = res.headers.get('content-security-policy');
  assert.match(policy, /default-src 'self'/);
  assert.match(policy, /script-src 'self'/);
  assert.match(policy, /connect-src 'self'/);
  assert.match(policy, /object-src 'none'/);
  assert.match(policy, /frame-ancestors 'none'/);
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(res.headers.get('strict-transport-security'), 'max-age=31536000; includeSubDomains');
  assert.equal((await res.json()).previewReadOnly, true);
});


test('candidate private status and employer-controlled state are tenant-isolated', async t => {
  const { store, call } = await setup(t);
  const first = { name: 'First Owner', company: 'First Synthetic', email: 'first-status@example.invalid', password: 'synthetic-first-password1234', privacyConsent: true };
  const second = { name: 'Other Owner', company: 'Other Synthetic', email: 'other-status@example.invalid', password: 'synthetic-other-password1234', privacyConsent: true };
  assert.equal((await call('/api/auth/register', { method: 'POST', body: first })).status, 201);
  assert.equal((await call('/api/auth/register', { method: 'POST', body: second })).status, 201);
  const owner = await call('/api/auth/login', { method: 'POST', body: first });
  const outsider = await call('/api/auth/login', { method: 'POST', body: second });
  assert.ok(owner.cookie && outsider.cookie);
  const newJob = await call('/api/employer/jobs', { method: 'POST', cookie: owner.cookie, body: offer });
  assert.equal(newJob.status, 201);
  await store.update(db => {
    db.users.find(user => user.email === first.email).approved = true;
    db.jobs.find(job => job.id === newJob.data.job.id).reviewStatus = 'approved';
  });
  assert.equal((await call('/api/employer/jobs/' + newJob.data.job.id + '/publish', { method: 'POST', cookie: owner.cookie })).status, 200);
  const applied = await call('/api/jobs/' + newJob.data.job.id + '/applications', {
    method: 'POST', body: {
      name: 'Candidate Synthetic', email: 'candidate-status@example.invalid',
      message: 'Candidature pour une validation interne et sans transmission externe de courriel.',
      resumeUrl: '', consent: true,
    },
  });
  assert.equal(applied.status, 201);
  const { id, token } = applied.data.withdrawal;
  const statusUrl = '/api/applications/' + encodeURIComponent(id) + '/status';
  assert.equal((await call(statusUrl)).status, 404);
  assert.equal((await call(statusUrl, { headers: { 'X-Application-Token': 'invalid-token' } })).status, 404);
  const initial = await call(statusUrl, { headers: { 'X-Application-Token': token } });
  assert.equal(initial.status, 200);
  assert.deepEqual(Object.keys(initial.data).sort(), ['status', 'statusUpdatedAt']);
  assert.equal(initial.data.status, 'received');

  const changeUrl = '/api/employer/applications/' + encodeURIComponent(id) + '/status';
  assert.equal((await call(changeUrl, { method: 'PATCH', cookie: outsider.cookie, body: { status: 'reviewing' } })).status, 404);
  assert.equal((await call(changeUrl, { method: 'PATCH', cookie: owner.cookie, body: { status: 'invented' } })).status, 400);
  const reviewed = await call(changeUrl, { method: 'PATCH', cookie: owner.cookie, body: { status: 'reviewing' } });
  assert.equal(reviewed.status, 200);
  assert.equal(reviewed.data.status, 'reviewing');
  assert.equal((await call(statusUrl, { headers: { 'X-Application-Token': token } })).data.status, 'reviewing');
  assert.equal((await store.read()).applications[0].statusHistory.length, 1);
  assert.equal((await call(changeUrl, { method: 'PATCH', cookie: owner.cookie, body: { status: 'reviewing' } })).status, 200);
  assert.equal((await store.read()).applications[0].statusHistory.length, 1);
  assert.equal((await call('/api/employer/applications', { cookie: outsider.cookie })).data.applications.length, 0);
  assert.equal((await call('/api/applications/withdraw', { method: 'POST', body: { id, token } })).status, 200);
  assert.equal((await call(statusUrl, { headers: { 'X-Application-Token': token } })).status, 404);
});


test('employer cannot self-approve an advert and every edit requires a new review', async t => {
  const { store, call } = await setup(t);
  const operator = { name: 'Job Owner', company: 'Synthetic Hiring Inc', email: 'review-gate@example.invalid', password: 'synthetic-pwd-approval-123', privacyConsent: true };
  assert.equal((await call('/api/auth/register', { method: 'POST', body: operator })).status, 201);
  const user = await call('/api/auth/login', { method: 'POST', body: operator });
  const made = await call('/api/employer/jobs', { method: 'POST', cookie: user.cookie, body: offer });
  assert.equal(made.status, 201);
  const id = made.data.job.id;
  assert.equal(made.data.job.reviewStatus, 'pending');
  await store.update(data => { data.users.find(x => x.email === operator.email).approved = true; });
  assert.equal((await call('/api/employer/jobs/' + id + '/publish', { method: 'POST', cookie: user.cookie })).status, 403);
  await store.update(data => { data.jobs.find(j => j.id === id).reviewStatus = 'approved'; });
  assert.equal((await call('/api/employer/jobs/' + id + '/publish', { method: 'POST', cookie: user.cookie })).status, 200);
  const updated = await call('/api/employer/jobs/' + id, { method: 'PUT', cookie: user.cookie, body: { ...offer, title: 'Développeuse full-stack senior' , reviewStatus: 'approved' } });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.job.reviewStatus, 'pending');
  assert.equal(updated.data.job.status, 'draft');
  assert.equal((await call('/api/employer/jobs/' + id + '/publish', { method: 'POST', cookie: user.cookie })).status, 403);
  assert.equal((await call('/api/jobs')).data.total, 0);
});

test('employer offer responses expose review status but keep the audit trail internal', async t => {
  const { store, call } = await setup(t);
  const employer = { name: 'Synthetic Owner', company: 'Synthetic Enterprise', email: 'audit@example.invalid', password: 'synthetic-password-audit', privacyConsent: true };
  await call('/api/auth/register', { method: 'POST', body: employer });
  const { cookie } = await call('/api/auth/login', { method: 'POST', body: employer });
  const route = '/api/employer/jobs';
  const created = await call(route, { method: 'POST', cookie, body: offer });
  assert.equal(created.status, 201);
  const id = created.data.job.id;
  function check(job, reviewStatus) {
    assert.equal(job.id, id);
    assert.equal(job.title, offer.title);
    assert.equal(job.reviewStatus, reviewStatus);
    for (const key of ['reviewedBy', 'reviewedAt', 'moderationHistory', 'employerId', 'internalNote']) {
      assert.ok(!Object.hasOwn(job, key), key);
    }
  }
  check(created.data.job, 'pending');
  await store.update(db => {
    db.users[0].approved = true;
    db.jobs[0].internalNote = 'synthetic-private-note';
  });
  await moderateJob(store, id, 'approve', 'internal-reviewer');
  check((await call(route, { cookie })).data.jobs[0], 'approved');
  for (const action of ['publish', 'unpublish']) {
    const response = await call(route + '/' + id + '/' + action, { method: 'POST', cookie });
    assert.equal(response.status, 200);
    check(response.data.job, 'approved');
  }
  const edited = await call(route + '/' + id, { method: 'PUT', cookie, body: offer });
  assert.equal(edited.status, 200);
  check(edited.data.job, 'pending');
  assert.equal((await store.read()).jobs[0].moderationHistory[0].operator, 'internal-reviewer');
});


test('server-rendered offer pages disclose only published content with safe markup', async t => {
  const { store } = await setup(t);
  await store.update(db => db.jobs.push(
    { ...offer, id: 'published-seo-1', status: 'published', publishedAt: new Date().toISOString(),
      company: '<script>alert(1)</script>', title: '<svg onload=alert(1)> Profession',
      employerId: 'private-owner', reviewedBy: 'private-moderator',
      moderationHistory: [{ operator: 'private-moderator' }] },
    { ...offer, id: 'draft-seo-2', status: 'draft', publishedAt: null, employerId: 'private-owner' }
  ));
  const server = await new Promise(resolve => {
    const http = createApp({ store, production: true, origin: 'https://emploidirect.ca', previewReadOnly: true, serveFrontend: false })
      .listen(0, '127.0.0.1', () => resolve(http));
  });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  const response = await fetch(base + '/offres/published-seo-1');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
  const html = await response.text();
  assert.match(html, /schema.org\/JobPosting/);
  assert.match(html, /itemprop="addressCountry" content="CA"/);
  assert.match(html, /<title>&lt;svg onload=alert\(1\)&gt; Profession/);
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(!html.includes('private-moderator'));
  assert.ok(!html.includes('private-owner'));
  assert.match(html, /rel="canonical"/);
  assert.match(html, /\/\?offre=published-seo-1/);
  assert.equal((await fetch(base + '/offres/draft-seo-2')).status, 404);
  assert.equal((await fetch(base + '/offres/absent')).status, 404);
});


test('robots and sitemap expose published job permalinks only and stay closed in preview', async t => {
  const { store } = await setup(t);
  await store.update(db => db.jobs.push(
    { ...offer, id: 'sitemap-live-1', status: 'published', publishedAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
    { ...offer, id: 'sitemap-draft-2', status: 'draft', publishedAt: null }
  ));
  async function start(previewReadOnly) {
    const server = await new Promise(resolve => {
      const http = createApp({
        store, production: true, origin: 'https://emploidirect.ca',
        commercialWritesApproved: !previewReadOnly, previewReadOnly, serveFrontend: false,
      }).listen(0, '127.0.0.1', () => resolve(http));
    });
    t.after(() => new Promise(resolve => server.close(resolve)));
    return 'http://127.0.0.1:' + server.address().port;
  }
  const live = await start(false);
  const robots = await fetch(live + '/robots.txt');
  assert.equal(robots.status, 200);
  const robotsText = await robots.text();
  assert.match(robotsText, /Sitemap: https:\/\/emploidirect\.ca\/sitemap\.xml/);
  assert.match(robotsText, /Disallow: \/api\//);
  const sitemap = await fetch(live + '/sitemap.xml');
  assert.equal(sitemap.status, 200);
  assert.match(sitemap.headers.get('content-type'), /application\/xml/);
  const xml = await sitemap.text();
  assert.match(xml, /https:\/\/emploidirect\.ca\/offres\/sitemap-live-1/);
  assert.ok(!xml.includes('sitemap-draft-2'));

  const preview = await start(true);
  const previewRobots = await fetch(preview + '/robots.txt');
  assert.equal(previewRobots.status, 200);
  assert.match(await previewRobots.text(), /Disallow: \/\n/);
  const previewSitemap = await fetch(preview + '/sitemap.xml');
  assert.equal(previewSitemap.status, 404);
  assert.equal(previewSitemap.headers.get('x-robots-tag'), 'noindex, nofollow');
});
