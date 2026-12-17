import { checkPublicBundle } from './check-public-bundle.mjs';

const base = String(process.env.LIVE_BASE || 'https://emploidirect.ca').replace(/\/$/, '');
const expectedBuild = String(process.env.EXPECTED_BUILD || '');
const expectedRelease = String(process.env.EXPECTED_RELEASE || '');

if (!/^[a-f0-9]{64}$/i.test(expectedBuild)) throw new Error('EXPECTED_BUILD must be a SHA-256 fingerprint');
if (!/^[a-f0-9]{40}$/i.test(expectedRelease)) throw new Error('EXPECTED_RELEASE must be a full 40-character SHA');

const wwwBase = 'https://www.emploidirect.ca';
async function get(route, host = base) {
  const response = await fetch(host + route, {
    redirect: 'manual',
    signal: AbortSignal.timeout(20000),
    headers: { Accept: route.startsWith('/api/') ? 'application/json' : '*/*' },
  });
  if (response.status !== 200) {
    throw new Error('GET ' + host + route + ': expected HTTP 200, got ' + response.status);
  }
  return response;
}

for (const host of [base, wwwBase]) {
  const healthResponse = await get('/api/health', host);
  const health = await healthResponse.json();
  if (health.ok !== true) throw new Error(host + ' LIVE health reports a failure');
  if (health.storage !== 'postgres') throw new Error(host + ' Commercial LIVE storage must be postgres');
  if (health.release !== expectedRelease) throw new Error(host + ' Commercial LIVE release mismatch');
  if (health.build !== expectedBuild) throw new Error(host + ' Commercial LIVE build mismatch');

  const metaResponse = await get('/api/meta', host);
  const meta = await metaResponse.json();
  if (meta.previewReadOnly !== false) throw new Error(host + ' Commercial writes are not open');
  if (meta.masterAuthEnabled !== true) throw new Error(host + ' TAKATAK master auth is not active');
}

const jobsResponse = await get('/api/jobs?sort=relevance&page=1');
const jobs = await jobsResponse.json();
if (!Array.isArray(jobs.jobs)) throw new Error('Invalid commercial jobs response');

const meResponse = await get('/api/auth/me');
const me = await meResponse.json();
if (me.user !== null) throw new Error('Anonymous auth probe unexpectedly has a user');

const home = await get('/');
if (!(home.headers.get('content-type') || '').includes('text/html')) throw new Error('Homepage did not return HTML');
if ((home.headers.get('x-robots-tag') || '').toLowerCase().includes('noindex')) {
  throw new Error('Commercial homepage is still noindex');
}
const html = await home.text();
if (!html.includes('<div id="root"></div>')) throw new Error('Homepage is missing the application root');
const asset = html.match(/<script[^>]+src=["']([^"']+)["']/i);
if (!asset) throw new Error('Homepage JavaScript bundle not found');
const assetUrl = new URL(asset[1], base);
if (assetUrl.origin !== base) throw new Error('Unexpected asset origin');
const bundle = await fetch(assetUrl, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
if (bundle.status !== 200) throw new Error('Public bundle did not return HTTP 200');
checkPublicBundle(await bundle.text());

const robots = await get('/robots.txt');
const robotsText = await robots.text();
for (const line of ['Allow: /', 'Disallow: /api/', 'Disallow: /employeur', 'Sitemap: ' + base + '/sitemap.xml']) {
  if (!robotsText.includes(line)) throw new Error('Commercial robots.txt missing: ' + line);
}
if (robotsText.includes('Disallow: /\n')) throw new Error('Commercial robots.txt still blocks the whole site');

const sitemap = await get('/sitemap.xml');
if (!(sitemap.headers.get('content-type') || '').includes('xml')) throw new Error('Sitemap did not return XML');
const sitemapText = await sitemap.text();
if (!sitemapText.includes('<urlset')) throw new Error('Sitemap XML is invalid');

for (const route of ['/', '/employeur']) {
  const www = await fetch(wwwBase + route, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (![301, 302, 303, 307, 308].includes(www.status) || www.headers.get('location') !== base + route) {
    throw new Error('Expected www to redirect to the canonical host for ' + route);
  }
}

console.log('PASS: commercial LIVE is open on exact release/build with PostgreSQL, TAKATAK master auth, indexable public surface and no synthetic writes.');
