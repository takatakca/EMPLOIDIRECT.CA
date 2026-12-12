import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseTakatakExchange,
  parseTakatakWorkspaces,
  takatakAuthConfig,
} from '../server/takatak-auth.js';

const clientId = '11111111-1111-4111-8111-111111111111';
const identityId = '22222222-2222-4222-8222-222222222222';

test('TAKATAK Auth stays disabled unless explicitly enabled', () => {
  assert.equal(takatakAuthConfig({ NODE_ENV: 'production', TAKATAK_AUTH_ENABLED: 'false' }), null);
});

test('production TAKATAK Auth requires exact origin and a dedicated secret', () => {
  assert.throws(() => takatakAuthConfig({
    NODE_ENV: 'production', TAKATAK_AUTH_ENABLED: 'true',
    TAKATAK_AUTH_ORIGIN: 'https://evil.example', TAKATAK_EMPLOIDIRECT_SERVICE_TOKEN: 'x'.repeat(40),
  }), /takatak\.ca/);
  assert.throws(() => takatakAuthConfig({
    NODE_ENV: 'production', TAKATAK_AUTH_ENABLED: 'true',
    TAKATAK_AUTH_ORIGIN: 'https://takatak.ca', TAKATAK_EMPLOIDIRECT_SERVICE_TOKEN: 'short',
  }), /not configured/);
  const config = takatakAuthConfig({
    NODE_ENV: 'production', TAKATAK_AUTH_ENABLED: 'true',
    TAKATAK_AUTH_ORIGIN: 'https://takatak.ca', TAKATAK_EMPLOIDIRECT_SERVICE_TOKEN: 'x'.repeat(40),
  });
  assert.equal(config.launchUrl, 'https://takatak.ca/api/experiences/emploidirect/launch');
});

test('exchange accepts only the EMPLOIDIRECT product and bounded workspaces', () => {
  const now = Date.now();
  const session = parseTakatakExchange({
    ok: true,
    session: {
      masterIdentityId: identityId,
      displayName: 'Employer One',
      productCode: 'emploidirect',
      entitlements: ['emploidirect'],
      expiresAt: new Date(now + 5 * 60_000).toISOString(),
      workspaces: [{ clientId, clientName: 'Entreprise Test', role: 'manager' }],
    },
  }, now);
  assert.equal(session.masterIdentityId, identityId);
  assert.equal(session.workspaces[0].clientId, clientId);
  assert.throws(() => parseTakatakExchange({
    ok: true, session: {
      masterIdentityId: identityId, displayName: 'Employer One',
      productCode: 'other', entitlements: ['emploidirect'],
      expiresAt: new Date(now + 5 * 60_000).toISOString(),
      workspaces: [{ clientId, clientName: 'Entreprise Test', role: 'manager' }],
    },
  }, now), /Invalid/);
});

test('workspace payload rejects duplicates and untrusted roles', () => {
  assert.throws(() => parseTakatakWorkspaces([
    { clientId, clientName: 'A', role: 'manager' },
    { clientId, clientName: 'A', role: 'manager' },
  ]), /duplicate/);
  assert.throws(() => parseTakatakWorkspaces([
    { clientId, clientName: 'A', role: 'platform_admin' },
  ]), /Invalid/);
});
