import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Coolify deploy controller is opt-in and exact-release', () => {
  const workflow = readFileSync(new URL('../.github/workflows/deploy-coolify.yml', import.meta.url), 'utf8');
  const verifier = readFileSync(new URL('../scripts/verify-live-readonly.mjs', import.meta.url), 'utf8');

  for (const phrase of [
    'EMPLOIDIRECT_COOLIFY_AUTODEPLOY_ENABLED',
    'EMPLOIDIRECT_COOLIFY_DEPLOY_WEBHOOK',
    'EMPLOIDIRECT_COOLIFY_API_TOKEN',
    'EMPLOIDIRECT_COOLIFY_RESOURCE_UUID',
    'https://coolify.takatak.ca/api/v1/deploy',
    'github.event.workflow_run.head_sha',
    'Prove exact safe production release',
  ]) assert.ok(workflow.includes(phrase), phrase);

  assert.ok(verifier.includes("expectedRelease && data.release !== expectedRelease"));
  assert.ok(verifier.includes("got ' + (data.release || 'no release SHA')"));
  assert.ok(!workflow.includes('EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=true'));
});
