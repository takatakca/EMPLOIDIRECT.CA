import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('production PostgreSQL proof refuses off-infrastructure database export', () => {
  const source = readFileSync(new URL('../.github/workflows/postgres-production-proof.yml', import.meta.url), 'utf8');
  assert.ok(source.includes('production PostgreSQL dumps must not transit through GitHub-hosted runners'));
  assert.ok(source.includes('Coolify server-side backup_now'));
  assert.ok(!source.includes('EMPLOIDIRECT_PRODUCTION_DATABASE_URL'));
  assert.ok(!source.includes('pg_dump'));
  assert.ok(!source.includes('pg_restore'));
  assert.ok(!source.includes('actions/upload-artifact'));
});
