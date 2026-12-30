import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { revision, buildId, buildFiles } from '../server/release.js';
import { createApp } from '../server/app.js';

test('only full git revisions can be advertised as release IDs', () => {
  const sha = 'a'.repeat(40);
  assert.equal(revision({ SOURCE_COMMIT: sha }), sha);
  assert.equal(revision({ SOURCE_COMMIT: 'unknown', RENDER_GIT_COMMIT: sha }), sha);
  assert.equal(revision({ SOURCE_COMMIT: 'untrusted' }), null);
  assert.equal(revision({}), null);
});

test('the build fingerprint covers every server module, including auth and moderation', () => {
  const modules = readdirSync(new URL('../server/', import.meta.url)).filter(name => name.endsWith('.js'));
  for (const name of [...modules, 'takatak-auth.js', 'job-review.js']) assert.ok(buildFiles().includes(name), name);
});

test('read-only public health identifies the build without exposing settings', async t => {
  const app = createApp({ store: { backend: 'json', read: async () => ({}) }, production: true, previewReadOnly: true });
  const server = await new Promise(resolve => {
    const listening = app.listen(0, '127.0.0.1', () => resolve(listening));
  });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port;
  const health = await (await fetch(base + '/api/health')).json();
  assert.deepEqual(Object.keys(health).sort(), ['at', 'build', 'name', 'ok', 'release', 'storage']);
  assert.equal(health.storage, 'json');
  assert.equal(health.build, buildId());
  if (health.build) {
    assert.match(health.build, /^[a-f0-9]{64}$/);
    const home = await fetch(base + '/');
    assert.equal(home.headers.get('cache-control'), 'no-cache');
    assert.match(home.headers.get('x-robots-tag'), /noindex/);
    const assets = [...(await home.text()).matchAll(/"(\/assets\/[^"]+\.(?:css|js))"/g)];
    assert.ok(assets.length >= 2);
    for (const [, path] of assets) {
      assert.match((await fetch(base + path)).headers.get('cache-control'), /immutable/);
    }
  }
  assert.equal((await fetch(base + '/assets/nonexistent.js')).status, 404);
});
