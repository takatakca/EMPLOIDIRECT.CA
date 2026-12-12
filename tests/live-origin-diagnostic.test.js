import test from 'node:test';
import assert from 'node:assert/strict';
import { resolve4, resolve6, resolveCname } from 'node:dns/promises';

test('diagnose public LIVE origin without credentials or writes', async () => {
  const host = 'emploidirect.ca';
  const safe = async fn => { try { return await fn(); } catch { return []; } };
  const dns = {
    a: await safe(() => resolve4(host)),
    aaaa: await safe(() => resolve6(host)),
    cname: await safe(() => resolveCname(host)),
  };
  console.log('LIVE_ORIGIN_DNS=' + JSON.stringify(dns));

  const response = await fetch('https://' + host + '/api/health', {
    redirect: 'manual',
    signal: AbortSignal.timeout(20000),
    headers: { Accept: 'application/json' },
  });
  const publicHeaderNames = [
    'server','via','x-powered-by','cf-ray','cf-cache-status',
    'x-render-origin-server','x-render-routing','x-render-id',
    'x-vercel-id','fly-request-id','x-served-by'
  ];
  const headers = Object.fromEntries(
    publicHeaderNames.map(name => [name, response.headers.get(name)]).filter(([,value]) => value)
  );
  console.log('LIVE_ORIGIN_HTTP=' + JSON.stringify({ status: response.status, headers }));
  const health = await response.json();
  console.log('LIVE_ORIGIN_HEALTH=' + JSON.stringify({
    ok: health.ok, release: health.release || null, build: health.build || null,
    storage: health.storage || null
  }));
  assert.equal(response.status, 200);
  assert.equal(health.ok, true);
});
