import { readFile } from 'node:fs/promises';
import { prepareImport } from '../server/employment-state.js';

const [filename, mode, ...extra] = process.argv.slice(2);
if (!filename || extra.length || !['--check', '--confirm'].includes(mode) ||
    (mode === '--confirm' && !process.env.DATABASE_URL)) {
  console.error('Usage: node scripts/import-json-to-postgres.js /secure/path/db.json --check|--confirm');
  console.error('Only --confirm writes. It requires DATABASE_URL, verified backups and an empty target.');
  process.exit(2);
}

// Never include JSON parse fragments, connection details or individual records in diagnostics.
let prepared;
try {
  prepared = prepareImport(JSON.parse(await readFile(filename, 'utf8')));
} catch {
  console.error('Source rejected. Check the backup, v1 collections and workspace approvals.');
  process.exit(1);
}
console.log('Source counts after retention:', JSON.stringify(prepared.counts));
if (mode === '--check') {
  console.log('Source check only. No database connection or writes.');
} else {
  const { createPostgresStore } = await import('../server/postgres-store.js');
  const store = createPostgresStore();
  try {
    await store.update(target => {
      Object.assign(target, prepared.state);
    }, { requireEmpty: true });
    console.log('Import committed. Verify records, permissions and retention before switching traffic.');
  } catch {
    console.error('Import not confirmed. Check the connection and target state before retrying.');
    process.exitCode = 1;
  } finally {
    await store.close();
  }
}
