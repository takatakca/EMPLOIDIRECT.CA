const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CODE_RE = /^[A-Za-z0-9_-]{43}$/;
const ROLES = new Set(['owner', 'admin', 'manager', 'editor', 'staff', 'viewer']);
const MAX_WORKSPACES = 25;

function exactOrigin(raw, production) {
  let url;
  try { url = new URL(String(raw || '')); }
  catch { throw new Error('TAKATAK_AUTH_ORIGIN is invalid'); }
  const local = !production && ['localhost', '127.0.0.1'].includes(url.hostname);
  if ((url.protocol !== 'https:' && !local) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('TAKATAK_AUTH_ORIGIN must be a bare HTTPS origin');
  }
  if (production && url.origin !== 'https://takatak.ca') {
    throw new Error('Production TAKATAK Auth origin must be https://takatak.ca');
  }
  return url.origin;
}

export function takatakAuthConfig(env = process.env) {
  if (env.TAKATAK_AUTH_ENABLED !== 'true') return null;
  const production = env.NODE_ENV === 'production';
  const origin = exactOrigin(env.TAKATAK_AUTH_ORIGIN, production);
  const serviceToken = String(env.TAKATAK_EMPLOIDIRECT_SERVICE_TOKEN || '').trim();
  if (serviceToken.length < 32) throw new Error('TAKATAK_EMPLOIDIRECT_SERVICE_TOKEN is not configured');
  return {
    origin,
    serviceToken,
    launchUrl: origin + '/api/experiences/emploidirect/launch',
    exchangeUrl: origin + '/api/experiences/emploidirect/exchange',
    workspacesUrl: origin + '/api/experiences/emploidirect/workspaces',
  };
}

function parseWorkspace(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid TAKATAK workspace');
  const clientId = String(value.clientId || '');
  const clientName = String(value.clientName || '').trim();
  const role = String(value.role || '');
  if (!UUID_RE.test(clientId) || clientName.length < 1 || clientName.length > 130 || !ROLES.has(role)) {
    throw new Error('Invalid TAKATAK workspace');
  }
  return { clientId, clientName, role };
}

export function parseTakatakWorkspaces(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > MAX_WORKSPACES) {
    throw new Error('TAKATAK Auth returned no usable employer workspace');
  }
  const workspaces = value.map(parseWorkspace);
  if (new Set(workspaces.map(item => item.clientId)).size !== workspaces.length) {
    throw new Error('TAKATAK Auth returned duplicate workspaces');
  }
  return workspaces;
}

export function parseTakatakExchange(value, now = Date.now()) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.ok !== true ||
      !value.session || typeof value.session !== 'object' || Array.isArray(value.session)) {
    throw new Error('Invalid TAKATAK Auth exchange response');
  }
  const session = value.session;
  const masterIdentityId = String(session.masterIdentityId || '');
  const displayName = String(session.displayName || '').trim();
  const expiresAt = Date.parse(String(session.expiresAt || ''));
  if (!UUID_RE.test(masterIdentityId) || displayName.length < 1 || displayName.length > 100 ||
      session.productCode !== 'emploidirect' ||
      !Array.isArray(session.entitlements) || !session.entitlements.includes('emploidirect') ||
      !Number.isFinite(expiresAt) || expiresAt <= now || expiresAt > now + 15 * 60_000) {
    throw new Error('Invalid TAKATAK Auth exchange session');
  }
  return {
    masterIdentityId,
    displayName,
    workspaces: parseTakatakWorkspaces(session.workspaces),
    expiresAt,
  };
}

async function postJson(url, serviceToken, body) {
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + serviceToken,
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('TAKATAK Auth is temporarily unavailable');
  }
  const value = await response.json().catch(() => null);
  if (!response.ok) throw new Error('TAKATAK Auth refused the request');
  return value;
}

export async function exchangeTakatakLaunch(config, code) {
  if (!CODE_RE.test(String(code || ''))) throw new Error('Invalid TAKATAK launch code');
  return parseTakatakExchange(await postJson(config.exchangeUrl, config.serviceToken, { code }));
}

export async function revalidateTakatakWorkspaces(config, masterIdentityId) {
  if (!UUID_RE.test(String(masterIdentityId || ''))) throw new Error('Invalid TAKATAK master identity');
  const value = await postJson(config.workspacesUrl, config.serviceToken, { masterIdentityId });
  if (!value || typeof value !== 'object' || value.ok !== true) throw new Error('Invalid TAKATAK workspace response');
  return parseTakatakWorkspaces(value.workspaces);
}
