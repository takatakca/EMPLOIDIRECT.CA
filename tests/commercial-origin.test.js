import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../server/app.js';

const apex = 'emploidirect.ca';
const www = 'www.' + apex;
const origin = 'https://' + apex;

async function localSite(t, overrides = {}) {
  const app = createApp({
    production: true,
    commercialWritesApproved: true,
    previewReadOnly: false,
    origin,
    masterAuth: { launchUrl: 'https://takatak.ca/api/experiences/emploidirect/launch' },
    store: { backend: 'postgres', read: async () => ({}) },
    ...overrides,
  });
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => server.once('listening', resolve).once('error', reject));
  t.after(() => new Promise(resolve => server.close(resolve)));

  // Connect to loopback exclusively. Never follow a redirect or call TAKATAK.
  return (path, host = www, method = 'GET') => new Promise((resolve, reject) => {
    const req = http.request({
      hostname: '127.0.0.1', port: server.address().port, path, method,
      headers: { Host: host, Origin: 'https://' + host },
    }, res => {
      res.on('error', reject);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers }));
      res.resume();
    });
    req.on('error', reject);
    req.end();
  });
}

test('commercial www pages preserve the requested page and search on the fixed apex', async t => {
  const read = await localSite(t);
  for (const path of ['/', '/index.html', '/employeur', '/offres', '/offres/abc-123',
    '/confidentialite', '/?q=Montr%C3%A9al&sort=relevance&page=2']) {
    const result = await read(path);
    assert.equal(result.status, 302);
    assert.equal(result.headers.location, origin + path);
    assert.equal(result.headers['cache-control'], 'no-store');
    assert.equal(result.headers['set-cookie'], undefined);
  }
  assert.equal((await read('/employeur', 'WWW.EMPLOIDIRECT.CA:443', 'HEAD')).headers.location, origin + '/employeur');
});

test('only the apex initiates TAKATAK auth and sets the host-only state cookie', async t => {
  const read = await localSite(t);
  const first = await read('/auth/start?state=discard');
  assert.equal(first.status, 303);
  assert.equal(first.headers.location, origin + '/auth/start');
  assert.equal(first.headers['set-cookie'], undefined);
  const start = await read('/auth/start', apex);
  assert.equal(start.status, 303);
  const target = new URL(start.headers.location);
  assert.equal(target.origin + target.pathname, 'https://takatak.ca/api/experiences/emploidirect/launch');
  assert.match(target.searchParams.get('state'), /^[A-Za-z0-9_-]{43}$/);
  const cookie = start.headers['set-cookie'][0];
  assert.ok(cookie.startsWith('ed_auth_state=' + target.searchParams.get('state') + ';'));
  assert.ok(cookie.includes('HttpOnly') && cookie.includes('Secure') && !/domain=/i.test(cookie));
  assert.equal(start.headers['cache-control'], 'no-store');
  const invalid = await read('/auth/callback?state=invalid');
  assert.equal(invalid.status, 403);
  assert.equal(invalid.headers.location, undefined);
});

test('www health and metadata stay direct and cross-origin writes stay rejected', async t => {
  const read = await localSite(t);
  for (const host of [www, apex]) {
    for (const path of ['/api/health', '/api/meta']) {
      const result = await read(path, host);
      assert.equal(result.status, 200);
      assert.equal(result.headers.location, undefined);
    }
  }
  const write = await read('/api/auth/workspace', www, 'POST');
  assert.equal(write.status, 403);
  assert.equal(write.headers.location, undefined);
});

test('read-only mode never launches auth, redirects the portal or accepts a write', async t => {
  const read = await localSite(t, { previewReadOnly: true });
  assert.equal((await read('/employeur')).headers.location, undefined);
  for (const path of ['/auth/start', '/auth/callback']) {
    const result = await read(path);
    assert.equal(result.status, 503);
    assert.equal(result.headers.location, undefined);
    assert.equal(result.headers['set-cookie'], undefined);
  }
  assert.equal((await read('/api/auth/workspace', www, 'POST')).status, 503);
});
