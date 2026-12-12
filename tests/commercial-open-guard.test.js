import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

test('post-GO verifier is read-only and requires all commercial gates', () => {
  const verifier = readFileSync(new URL('../scripts/verify-live-commercial-open.mjs', import.meta.url), 'utf8');
  for (const phrase of [
    "health.storage !== 'postgres'",
    "health.release !== expectedRelease",
    "health.build !== expectedBuild",
    "meta.previewReadOnly !== false",
    "meta.masterAuthEnabled !== true",
    "'Allow: /'",
    "'Disallow: /api/'",
    "'Disallow: /employeur'",
    "/sitemap.xml",
  ]) assert.ok(verifier.includes(phrase), phrase);
  assert.ok(!verifier.includes("method: 'POST'"));
  assert.ok(!verifier.includes("method: 'PUT'"));
  assert.ok(!verifier.includes("method: 'DELETE'"));

  const workflowUrl = new URL('../.github/workflows/commercial-open-guard.yml', import.meta.url);
  if (existsSync(workflowUrl)) {
    const workflow = readFileSync(workflowUrl, 'utf8');
    assert.ok(workflow.includes('GO_LIVE_VERIFIED'));
    assert.ok(workflow.includes('workflow_dispatch'));
  }
});
