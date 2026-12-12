import { checkPublicBundle } from './check-public-bundle.mjs';

const base = String(process.env.LIVE_BASE || 'https://emploidirect.ca').replace(/\/$/, '');
const expectedBuild = String(process.env.EXPECTED_BUILD || '');
const expectedRelease = String(process.env.EXPECTED_RELEASE || '');

if (!/^[a-f0-9]{64}$/i.test(expectedBuild)) throw new Error('EXPECTED_BUILD must be a SHA-256 fingerprint');
if (!/^[a-f0-9]{40}$/i.test(expectedRelease)) throw new Error('EXPECTED_RELEASE must be a full 40-character SHA');

async function get(route, expectedStatus = 200) {
  const response = await fetch(base + route, {
    redirect: 'manual',
    signal: AbortSignal.timeout(20000),
    headers: { Accept: route.startsWith('/api/') ? 'application/json' : '*/*' },
  });
  if (response.status !== expectedStatus) {
    throw new Error('GET ' + route + ': expected HTTP ' + expectedStatus + ', got ' + response.status);
  }
  return response;
}

const healthResponse = await get('/api/health');
const health = await healthResponse.json();
if (health.ok !== true) throw new Error('LIVE health reports a failure');
if (health.storage !== 'postgres') throw new Error('Commercial LIVE storage must be postgres');
if (health.release !== expectedRelease) throw new Error('Commercial LIVE release mismatch');
if (health.build !== expectedBuild) throw new Error('Commercial LIVE build mismatch');

const metaResponse = await get('/api/meta');
const meta = await metaResponse.json();
if (meta.previewReadOnly !== false) throw new Error('Commercial writes are not open');
if (meta.masterAuthEnabled !== true) throw new Error('TAKATAK master auth is not active');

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

const www = await fetch('https://www.emploidirect.ca/', { redirect: 'manual', signal: AbortSignal.timeout(20000) });
if (![200, 301, 302, 307, 308].includes(www.status)) throw new Error('www.emploidirect.ca is unavailable');

console.log('PASS: commercial LIVE is open on exact release/build with PostgreSQL, TAKATAK master auth, indexable public surface and no synthetic writes.');
