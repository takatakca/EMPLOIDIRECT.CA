import { checkPublicBundle } from './check-public-bundle.mjs';

const base = String(process.env.PRODUCTION_URL || 'https://emploidirect.ca').replace(/\/$/, '');
const expectedRelease = String(process.env.EXPECTED_RELEASE || '').toLowerCase();
const attempts = Math.max(1, Number(process.env.VERIFY_ATTEMPTS || 40));
const delayMs = Math.max(1000, Number(process.env.VERIFY_DELAY_MS || 15000));

function validateConfiguration() {
  const url = new URL(base);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('PRODUCTION_URL must be a bare HTTPS origin');
  }
  if (!/^[a-f0-9]{40}$/.test(expectedRelease)) throw new Error('EXPECTED_RELEASE must be a full 40-character git SHA');
}
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

async function request(method, route, expected, { json = true } = {}) {
  const response = await fetch(base + route, {
    method,
    redirect: 'manual',
    signal: AbortSignal.timeout(20000),
    headers: {
      Accept: json ? 'application/json' : '*/*',
      Origin: base,
      ...(method === 'GET' ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(method === 'GET' ? {} : { body: '{}' }),
  });
  if (response.status !== expected) {
    throw new Error(method + ' ' + route + ': expected HTTP ' + expected + ', got ' + response.status);
  }
  return response;
}

async function verifyApi() {
  const healthResponse = await request('GET', '/api/health', 200);
  const health = await healthResponse.json();
  if (health.ok !== true || health.name !== 'emploidirect') throw new Error('Production health reports a failure');
  if (health.release !== expectedRelease) {
    throw new Error('Production release mismatch: expected ' + expectedRelease + ', got ' + (health.release || 'no release SHA'));
  }
  if (typeof health.build !== 'string' || !/^[a-f0-9]{64}$/i.test(health.build)) {
    throw new Error('Production health is missing its SHA-256 build fingerprint');
  }

  const metaResponse = await request('GET', '/api/meta', 200);
  const meta = await metaResponse.json();
  if (meta.previewReadOnly !== true) {
    throw new Error('SECURITY: commercial writes are open before the final launch gate');
  }

  const jobsResponse = await request('GET', '/api/jobs?sort=relevance', 200);
  const jobs = await jobsResponse.json();
  if (!Array.isArray(jobs.jobs)) throw new Error('Invalid production jobs response');

  const writeProbes = [
    ['POST', '/api/auth/register'],
    ['POST', '/api/employer/jobs'],
    ['POST', '/api/jobs/nonexistent-live-check/applications'],
    ['POST', '/api/applications/withdraw'],
    ['PUT', '/api/employer/jobs/nonexistent-live-check'],
  ];
  for (const [method, route] of writeProbes) await request(method, route, 503);

  console.log('Production fingerprint: release=' + health.release + ' build=' + health.build);
}

async function verifyPublicSurface() {
  const home = await request('GET', '/', 200, { json: false });
  if (!(home.headers.get('content-type') || '').includes('text/html')) throw new Error('Homepage did not return HTML');
  if (!(home.headers.get('x-robots-tag') || '').toLowerCase().includes('noindex')) {
    throw new Error('SECURITY: production must remain noindex while commercial writes are closed');
  }
  const html = await home.text();
  if (!html.includes('<div id="root"></div>')) throw new Error('Homepage is missing the application root');
  const asset = html.match(/<script[^>]+src=["']([^"']+)["']/i);
  if (!asset || !asset[1].endsWith('.js')) throw new Error('Homepage JavaScript bundle was not found');
  const assetUrl = new URL(asset[1], base);
  if (assetUrl.origin !== base) throw new Error('Unexpected production asset origin');
  const bundle = await fetch(assetUrl, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (bundle.status !== 200) throw new Error('Homepage bundle: expected HTTP 200, got ' + bundle.status);
  checkPublicBundle(await bundle.text());

  const robots = await request('GET', '/robots.txt', 200, { json: false });
  if (!(await robots.text()).includes('Disallow: /\n')) throw new Error('SECURITY: robots.txt must disallow indexing before commercial GO');
  await request('GET', '/sitemap.xml', 404, { json: false });
}

validateConfiguration();
for (let attempt = 1; attempt <= attempts; attempt += 1) {
  try {
    await verifyApi();
    await verifyPublicSurface();
    console.log('PASS: production serves the exact verified SHA in safe read-only mode; translations/search are current; indexing and writes remain closed.');
    process.exit(0);
  } catch (error) {
    console.error('Production check ' + attempt + '/' + attempts + ': ' + error.message);
    if (attempt === attempts) process.exit(1);
    await delay(delayMs);
  }
}
