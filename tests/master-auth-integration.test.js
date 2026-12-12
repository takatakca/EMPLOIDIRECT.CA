import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../server/app.js';
import { createStore } from '../server/store.js';

const identityId = '22222222-2222-4222-8222-222222222222';
const workspaceA = { clientId: '11111111-1111-4111-8111-111111111111', clientName: 'Entreprise A', role: 'manager' };
const workspaceB = { clientId: '33333333-3333-4333-8333-333333333333', clientName: 'Entreprise B', role: 'owner' };
const launchCode = 'A'.repeat(43);

function cookiePair(value) {
  return String(value || '').split(';')[0];
}
function cookieNamed(headers, name) {
  const raw = typeof headers.getSetCookie === 'function' ? headers.getSetCookie() : [headers.get('set-cookie')].filter(Boolean);
  const hit = raw.find(value => value.startsWith(name + '='));
  return cookiePair(hit);
}

test('TAKATAK master auth binds the employer session to a revalidated workspace', async t => {
  let allowed = [workspaceA, workspaceB];
  const calls = [];
  const v1 = http.createServer(async (req, res) => {
    let body = '';
    for await (const chunk of req) body += chunk;
    calls.push({ url: req.url, auth: req.headers.authorization, body });
    res.setHeader('Content-Type', 'application/json');
    if (req.url === '/exchange') {
      res.end(JSON.stringify({
        ok: true,
        session: {
          masterIdentityId: identityId,
          displayName: 'Employeur Test',
          productCode: 'emploidirect',
          entitlements: ['emploidirect'],
          workspaces: allowed,
          expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
        },
      }));
      return;
    }
    if (req.url === '/workspaces') {
      res.end(JSON.stringify({ ok: true, workspaces: allowed }));
      return;
    }
    res.statusCode = 404;
    res.end(JSON.stringify({ ok: false }));
  });
  await new Promise(resolve => v1.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => v1.close(resolve)));
  const v1Base = `http://127.0.0.1:${v1.address().port}`;

  const dir = await mkdtemp(path.join(os.tmpdir(), 'emploidirect-master-auth-'));
  const store = createStore(dir);
  const masterAuth = {
    origin: v1Base,
    serviceToken: 'synthetic-service-token-for-ci-only-123456',
    launchUrl: v1Base + '/launch',
    exchangeUrl: v1Base + '/exchange',
    workspacesUrl: v1Base + '/workspaces',
  };
  const appServer = createApp({
    store,
    production: false,
    previewReadOnly: false,
    masterAuth,
    serveFrontend: false,
  });
  const server = await new Promise(resolve => {
    const instance = appServer.listen(0, '127.0.0.1', () => resolve(instance));
  });
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(dir, { recursive: true, force: true });
  });
  const base = `http://127.0.0.1:${server.address().port}`;

  let response = await fetch(base + '/api/meta');
  assert.equal((await response.json()).masterAuthEnabled, true);

  response = await fetch(base + '/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  assert.equal(response.status, 410);
  response = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{}',
  });
  assert.equal(response.status, 410);

  response = await fetch(base + '/auth/start', { redirect: 'manual' });
  assert.equal(response.status, 303);
  const stateCookie = cookieNamed(response.headers, 'ed_auth_state');
  assert.ok(stateCookie);
  const launch = new URL(response.headers.get('location'));
  assert.equal(launch.origin + launch.pathname, v1Base + '/launch');
  const state = launch.searchParams.get('state');
  assert.match(state, /^[A-Za-z0-9_-]{43}$/);

  response = await fetch(
    base + '/auth/callback?state=' + encodeURIComponent(state) + '&code=' + launchCode,
    { redirect: 'manual', headers: { Cookie: stateCookie } },
  );
  assert.equal(response.status, 303);
  assert.equal(response.headers.get('location'), '/employeur?workspace=select');
  const sessionCookie = cookieNamed(response.headers, 'ed_session');
  assert.ok(sessionCookie);
  assert.equal(calls[0].url, '/exchange');
  assert.equal(calls[0].auth, 'Bearer synthetic-service-token-for-ci-only-123456');
  assert.deepEqual(JSON.parse(calls[0].body), { code: launchCode });

  response = await fetch(base + '/api/auth/me', { headers: { Cookie: sessionCookie } });
  let payload = await response.json();
  assert.equal(payload.user, null);
  assert.equal(payload.needsWorkspace, true);

  response = await fetch(base + '/api/auth/workspaces', { headers: { Cookie: sessionCookie } });
  payload = await response.json();
  assert.equal(response.status, 200);
  assert.deepEqual(payload.workspaces.map(item => item.clientId), [workspaceA.clientId, workspaceB.clientId]);

  response = await fetch(base + '/api/auth/workspace', {
    method: 'POST',
    headers: { Cookie: sessionCookie, 'Content-Type': 'application/json' },
    body: JSON.stringify({ clientId: workspaceA.clientId }),
  });
  payload = await response.json();
  assert.equal(response.status, 200);
  assert.equal(payload.user.company, workspaceA.clientName);
  assert.equal(payload.user.approved, false);
  assert.equal(payload.user.email, '');

  const data = await store.read();
  const linked = data.users.find(user => user.masterIdentityId === identityId && user.clientId === workspaceA.clientId);
  assert.ok(linked);
  assert.equal(linked.authSource, 'takatak');
  assert.equal(linked.approved, false);

  response = await fetch(base + '/api/auth/me', { headers: { Cookie: sessionCookie } });
  payload = await response.json();
  assert.equal(payload.user.id, linked.id);
  assert.equal(payload.needsWorkspace, false);

  // Revocation is server-side: once V1 stops returning the workspace, the
  // existing EMPLOIDIRECT cookie is no longer sufficient for employer access.
  allowed = [workspaceB];
  response = await fetch(base + '/api/employer/jobs', { headers: { Cookie: sessionCookie } });
  assert.equal(response.status, 401);
});
