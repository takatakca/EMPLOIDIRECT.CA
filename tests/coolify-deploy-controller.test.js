import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

test('Coolify deploy controller is standing-authority and exact-release', () => {
  const workflowUrl = new URL('../.github/workflows/deploy-coolify.yml', import.meta.url);
  const verifier = readFileSync(new URL('../scripts/verify-live-readonly.mjs', import.meta.url), 'utf8');

  // .github is intentionally excluded from the production Docker build context.
  // Validate the workflow when present in the source checkout; always validate
  // the runtime verifier that is copied into the image.
  if (existsSync(workflowUrl)) {
    const workflow = readFileSync(workflowUrl, 'utf8');
    for (const phrase of [
      'EMPLOIDIRECT_COOLIFY_DEPLOY_WEBHOOK',
      'EMPLOIDIRECT_COOLIFY_API_TOKEN',
      'https://coolify.takatak.ca/api/v1/deploy',
      'github.event.workflow_run.head_sha',
      'Prove exact safe production release',
    ]) assert.ok(workflow.includes(phrase), phrase);
    assert.ok(workflow.includes("RESOURCE_UUID=\"$(printf '%s' \"$DEPLOY_WEBHOOK\""));
    assert.ok(workflow.includes('Deploy webhook is missing a Coolify resource uuid'));
    assert.ok(!workflow.includes('EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=true'));
    assert.ok(!workflow.includes('EMPLOIDIRECT_COOLIFY_AUTODEPLOY_ENABLED'));
  }

  assert.ok(verifier.includes("expectedRelease && data.release !== expectedRelease"));
  assert.ok(verifier.includes("got ' + (data.release || 'no release SHA')"));
  assert.ok(verifier.includes("data.masterAuthEnabled !== true"));
  assert.ok(verifier.includes("LIVE TAKATAK master auth is not enabled"));
});
