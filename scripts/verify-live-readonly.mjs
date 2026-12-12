import { checkPublicBundle } from './check-public-bundle.mjs';

const base = process.env.LIVE_BASE || 'https://emploidirect.ca';
const expectedBuild = process.env.EXPECTED_BUILD || '';
const expectedRelease = process.env.EXPECTED_RELEASE || '';
if (!/^[a-f0-9]{64}$/i.test(expectedBuild)) throw new Error('EXPECTED_BUILD must be a SHA-256 fingerprint');
if (expectedRelease && !/^[a-f0-9]{40}$/i.test(expectedRelease)) throw new Error('EXPECTED_RELEASE must be a 40-character SHA');

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const probes = [
  ['GET', '/api/health', 200],
  ['GET', '/api/meta', 200],
  ['GET', '/api/jobs?sort=relevance&page=1', 200],
  ['POST', '/api/auth/register', 503],
  ['POST', '/api/employer/jobs', 503],
  ['POST', '/api/jobs/nonexistent-live-check/applications', 503],
  ['POST', '/api/applications/withdraw', 503],
  ['PUT', '/api/employer/jobs/nonexistent-live-check', 503],
];

async function jsonProbe(method, route, expectedStatus) {
  const response = await fetch(base + route, {
    method,
    redirect: 'manual',
    signal: AbortSignal.timeout(20000),
    headers: {
      Accept: 'application/json',
      Origin: base,
      ...(method === 'GET' ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(method === 'GET' ? {} : { body: '{}' }),
  });
  if (response.status !== expectedStatus) {
    throw new Error(method + ' ' + route + ': expected HTTP ' + expectedStatus + ', got ' + response.status);
  }
  const data = await response.json();
  if (route === '/api/health') {
    if (data.ok !== true) throw new Error('LIVE health reports a failure');
    if (data.storage !== 'postgres') throw new Error('LIVE storage backend is not PostgreSQL: ' + (data.storage || 'missing'));
    if (data.build !== expectedBuild) {
      throw new Error('LIVE build mismatch: expected ' + expectedBuild + ', got ' + (data.build || 'no build fingerprint'));
    }
    if (expectedRelease && data.release !== expectedRelease) {
      throw new Error('LIVE release mismatch: expected ' + expectedRelease + ', got ' + (data.release || 'no release SHA'));
    }
    if (data.release != null && !/^[a-f0-9]{40}$/i.test(data.release)) {
      throw new Error('LIVE release field is malformed');
    }
    console.log('LIVE fingerprint: release=' + (data.release || 'unavailable') + ' build=' + data.build + ' storage=' + data.storage);
  }
  if (route === '/api/meta') {
    if (data.previewReadOnly !== true) {
      throw new Error('SECURITY: commercial domain accepted writes before final launch gate');
    }
    if (data.masterAuthEnabled !== true) {
      throw new Error('LIVE TAKATAK master auth is not enabled');
    }
  }
  if (route.startsWith('/api/jobs?') && !Array.isArray(data.jobs)) throw new Error('Invalid LIVE jobs response');
}

async function verifyPublicSurface() {
  const home = await fetch(base + '/', { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (home.status !== 200) throw new Error('Homepage: expected HTTP 200, got ' + home.status);
  if (!(home.headers.get('content-type') || '').includes('text/html')) throw new Error('Homepage did not return HTML');
  if (!(home.headers.get('x-robots-tag') || '').toLowerCase().includes('noindex')) {
    throw new Error('SECURITY: locked commercial domain must remain noindex');
  }
  const html = await home.text();
  if (!html.includes('<div id="root"></div>')) throw new Error('Homepage is missing the application root');
  const asset = html.match(/<script[^>]+src=["']([^"']+)["']/i);
  if (!asset || !asset[1].endsWith('.js')) throw new Error('Homepage JavaScript bundle was not found');
  const assetUrl = new URL(asset[1], base);
  if (assetUrl.origin !== base) throw new Error('Unexpected LIVE asset origin');
  const bundle = await fetch(assetUrl, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (bundle.status !== 200) throw new Error('Homepage bundle: expected HTTP 200, got ' + bundle.status);
  checkPublicBundle(await bundle.text());

  const robots = await fetch(base + '/robots.txt', { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  const robotsText = await robots.text();
  if (robots.status !== 200 || !robotsText.includes('Disallow: /\n')) {
    throw new Error('SECURITY: locked commercial robots.txt must disallow indexing');
  }
  const sitemap = await fetch(base + '/sitemap.xml', { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (sitemap.status !== 404) throw new Error('SECURITY: locked commercial sitemap must return 404');

  const www = await fetch('https://www.emploidirect.ca/', { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (![200, 301, 302, 307, 308].includes(www.status)) {
    throw new Error('www.emploidirect.ca is not reachable (HTTP ' + www.status + ')');
  }
}

for (let attempt = 1; attempt <= 15; attempt += 1) {
  try {
    for (const [method, route, status] of probes) await jsonProbe(method, route, status);
    await verifyPublicSurface();
    console.log('PASS: commercial domain serves the exact current build in safe read-only mode; HTTPS, relevance search, public bundle, robots/sitemap and write locks verified.');
    process.exit(0);
  } catch (error) {
    console.error('LIVE check ' + attempt + '/15: ' + error.message);
    if (attempt === 15) process.exit(1);
    await delay(15000);
  }
}
