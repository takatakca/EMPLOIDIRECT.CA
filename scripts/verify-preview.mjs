// Probe only read-only endpoints and malformed JSON forms. Never send personal data.
const base = 'https://emploidirect-preview.onrender.com';
const probes = [
  ['GET', '/api/health', 200], ['GET', '/api/meta', 200], ['GET', '/api/jobs', 200],
  ['POST', '/api/auth/register', 503],
  ['POST', '/api/employer/jobs', 503],
  ['POST', '/api/jobs/nonexistent-preview-check/applications', 503],
  ['POST', '/api/applications/withdraw', 503],
  ['PUT', '/api/employer/jobs/nonexistent-preview-check', 503],
];
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function probe(method, route, expected) {
  const response = await fetch(base + route, {
    method, redirect: 'manual', signal: AbortSignal.timeout(20000),
    headers: {
      Accept: 'application/json', Origin: base,
      ...(method === 'GET' ? {} : { 'Content-Type': 'application/json' }),
    },
    ...(method === 'GET' ? {} : { body: '{}' }),
  });
  if (response.status !== expected) throw new Error(method + ' ' + route + ': expected HTTP ' + expected + ', got ' + response.status);
  const data = await response.json();
  if (route === '/api/health' && data.ok !== true) throw new Error('Preview health reports a failure');
  if (route === '/api/meta' && data.previewReadOnly !== true) throw new Error('SECURITY: preview API is not read-only');
  if (route === '/api/jobs' && !Array.isArray(data.jobs)) throw new Error('Invalid jobs response');
}
async function verifyPublicSurface() {
  const home = await fetch(base + '/', { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (home.status !== 200) throw new Error('Homepage: expected HTTP 200, got ' + home.status);
  if (!(home.headers.get('content-type') || '').includes('text/html')) throw new Error('Homepage did not return HTML');
  if (!(home.headers.get('x-robots-tag') || '').toLowerCase().includes('noindex')) throw new Error('SECURITY: preview homepage must remain noindex');
  const html = await home.text();
  if (!html.includes('<div id="root"></div>')) throw new Error('Homepage is missing the application root');
  const asset = html.match(/<script[^>]+src=["']([^"']+)["']/i);
  if (!asset || !asset[1].endsWith('.js')) throw new Error('Homepage JavaScript bundle was not found');
  const assetUrl = new URL(asset[1], base);
  if (assetUrl.origin !== base) throw new Error('Unexpected preview asset origin');
  const bundle = await fetch(assetUrl, { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (bundle.status !== 200) throw new Error('Homepage bundle: expected HTTP 200, got ' + bundle.status);
  const code = await bundle.text();
  for (const expected of ['Healthcare', 'Full-time', 'Tiempo completo', 'All work arrangements', 'PANEL DEL EMPLEADOR']) {
    if (!code.includes(expected)) throw new Error('Preview bundle is missing localization string: ' + expected);
  }
  const robots = await fetch(base + '/robots.txt', { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  const robotsText = await robots.text();
  if (robots.status !== 200 || !robotsText.includes('Disallow: /\n')) {
    throw new Error('SECURITY: preview robots.txt must disallow indexing');
  }
  const sitemap = await fetch(base + '/sitemap.xml', { redirect: 'manual', signal: AbortSignal.timeout(20000) });
  if (sitemap.status !== 404) throw new Error('SECURITY: preview sitemap must not be public (expected HTTP 404, got ' + sitemap.status + ')');
}
for (let attempt = 1; attempt <= 15; attempt += 1) {
  try {
    for (const [method, route, status] of probes) await probe(method, route, status);
    await verifyPublicSurface();
    console.log('PASS: read-only preview is healthy; localized bundle is current; robots/sitemap stay private; all tested writes return HTTP 503.');
    process.exit(0);
  } catch (error) {
    console.error('Preview check ' + attempt + '/15: ' + error.message);
    if (attempt === 15) process.exit(1);
    await delay(15000);
  }
}
