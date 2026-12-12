import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

test('production PostgreSQL proof workflow is manual, isolated and non-exporting', () => {
  const url = new URL('../.github/workflows/postgres-production-proof.yml', import.meta.url);
  if (!existsSync(url)) return;
  const source = readFileSync(url, 'utf8');
  for (const phrase of [
    'workflow_dispatch',
    'BACKUP_RESTORE',
    'EMPLOIDIRECT_PRODUCTION_DATABASE_URL',
    'pg_dump',
    'postgres:16-bookworm',
    'pg_restore',
    'isolated disposable PostgreSQL',
    'shred -u',
  ]) assert.ok(source.includes(phrase), phrase);
  assert.ok(!source.includes('actions/upload-artifact'));
  assert.ok(!source.includes('EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=true'));
});
