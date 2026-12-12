import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Coolify production gate stays exact-SHA and fail-closed', () => {
  const workflow = readFileSync(new URL('../.github/workflows/deploy-coolify.yml', import.meta.url), 'utf8');
  const verifier = readFileSync(new URL('../scripts/verify-production-live.mjs', import.meta.url), 'utf8');

  for (const phrase of [
    'EMPLOIDIRECT_COOLIFY_AUTODEPLOY_ENABLED',
    'EMPLOIDIRECT_COOLIFY_DEPLOY_WEBHOOK',
    'EMPLOIDIRECT_COOLIFY_API_TOKEN',
    'EMPLOIDIRECT_COOLIFY_RESOURCE_UUID',
    'https://coolify.takatak.ca/api/v1/deploy',
    'github.event.workflow_run.head_sha',
  ]) assert.ok(workflow.includes(phrase), phrase);

  for (const phrase of [
    "health.release !== expectedRelease",
    "meta.previewReadOnly !== true",
    "/api/jobs?sort=relevance",
    "['POST', '/api/auth/register']",
    "['POST', '/api/employer/jobs']",
    "['POST', '/api/jobs/nonexistent-live-check/applications']",
    "['POST', '/api/applications/withdraw']",
    "['PUT', '/api/employer/jobs/nonexistent-live-check']",
    "Disallow: /",
    "/sitemap.xml",
  ]) assert.ok(verifier.includes(phrase), phrase);

  assert.ok(!workflow.includes('EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=true'));
});
