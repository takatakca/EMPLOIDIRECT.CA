import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('FR EN ES catalogs localize display labels without changing API taxonomy values', async () => {
  const source = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');

  const listing = await readFile(new URL('../src/listing-copy.ts', import.meta.url), 'utf8');
  const dashboard = await readFile(new URL('../src/dashboard-copy.ts', import.meta.url), 'utf8');
  // Values remain canonical French labels when sent to the API.
  assert.match(source, /const categories = \['Tous les secteurs', 'Technologie'/);
  assert.match(source, /const types = \['Tous les contrats', 'Temps plein'/);
  assert.match(source, /const modes = \['Tous les modes', 'Sur place'/);
  assert.match(source, /params\.set\('category', category\)/);
  assert.match(source, /params\.set\('type', type\)/);
  assert.match(source, /params\.set\('mode', mode\)/);

  for (const phrase of [
    "Technologie: 'Technology'", "Technologie: 'Tecnología'",
    "'Temps plein': 'Full-time'", "'Temps plein': 'Tiempo completo'",
    "'Sur place': 'On-site'", "'Sur place': 'Presencial'",
    "safetyTitle: 'Job safety'", "safetyTitle: 'Seguridad laboral'"
  ]) assert.ok(source.includes(phrase), phrase);
  for (const phrase of ['EMPLOYER DASHBOARD', 'PANEL DEL EMPLEADOR']) assert.ok(dashboard.includes(phrase));
  for (const phrase of ['Track or withdraw my application', 'Consultar o retirar mi candidatura',
    'Consultation seulement', 'Read-only access', 'Solo consulta']) assert.ok(listing.includes(phrase));

  assert.match(source, /function catalogLabel\(/);
  assert.match(source, /catalogLabel\('categories', job\.category, language\)/);
  assert.match(source, /catalogLabel\('types', job\.type, language\)/);
  assert.match(source, /catalogLabel\('modes', job\.mode, language\)/);
  assert.match(source, /<EmployerDashboard language=\{language\}/);
  assert.match(source, /Withdraw[^\n]+language: Language/);
});
