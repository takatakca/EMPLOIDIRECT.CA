// Probe only read-only endpoints and malformed JSON forms. Never send personal data.
const base = 'https://emploidirect-preview.onrender.com';
const probes = [
  ['GET', '/api/health', 200], ['GET', '/api/meta', 200], ['GET', '/api/jobs', 200],
  ['POST', '/api/auth/register', 503],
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
for (let attempt = 1; attempt <= 15; attempt += 1) {
  try {
    for (const [method, route, status] of probes) await probe(method, route, status);
    console.log('PASS: read-only preview: healthy, jobs readable and all tested writes blocked.');
    process.exit(0);
  } catch (error) {
    console.error('Preview check ' + attempt + '/15: ' + error.message);
    if (attempt === 15) process.exit(1);
    await delay(15000);
  }
}
