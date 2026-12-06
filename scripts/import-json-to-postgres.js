import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createPostgresStore, validateData } from '../server/postgres-store.js';

const filename = process.argv[2];
if (!filename || process.argv[3] !== '--confirm' || !process.env.DATABASE_URL) {
  console.error('Usage: DATABASE_URL=... node scripts/import-json-to-postgres.js /secure/path/db.json --confirm');
  console.error('Make a verified JSON backup and a PostgreSQL backup before running. Target must be empty.');
  process.exit(2);
}
const content = validateData(JSON.parse(await readFile(path.resolve(filename), 'utf8')));
// Never migrate expired or malformed candidate records into PostgreSQL.
const originalApplicationCount = content.applications.length;
content.applications = content.applications.filter(row => Date.parse(row.createdAt) > Date.now() - 180 * 86400000);
const discardedApplicationCount = originalApplicationCount - content.applications.length;
const store = createPostgresStore();
try {
  await store.update(target => {
    if (['users', 'sessions', 'jobs', 'applications'].some(key => target[key].length > 0)) {
      throw new Error('Destination database is not empty; refusing to overwrite data');
    }
    for (const key of ['users', 'sessions', 'jobs', 'applications']) target[key] = content[key];
  });
  console.log('Import committed. Expired/malformed application records excluded: ' + discardedApplicationCount);
  console.log('Verify records, permissions and privacy retention before switching traffic.');
} finally {
  await store.close();
}
