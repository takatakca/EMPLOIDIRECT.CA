import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('essential FR EN ES localization keeps canonical API taxonomy values', async () => {
  const source = await readFile(new URL('../src/App.tsx', import.meta.url), 'utf8');

  // Canonical values remain French because the API contract expects them.
  assert.match(source, /const categories = \['Tous les secteurs', 'Technologie'/);
  assert.match(source, /const types = \['Tous les contrats', 'Temps plein'/);
  assert.match(source, /const modes = \['Tous les modes', 'Sur place'/);

  // English and Spanish display labels exist for the same canonical values.
  for (const phrase of [
    "Technologie:'Technology'", "Technologie:'Tecnología'",
    "'Temps plein':'Full time'", "'Temps plein':'Tiempo completo'",
    "'Sur place':'On-site'", "'Sur place':'Presencial'",
    "eyebrow:'EMPLOYER DASHBOARD'", "eyebrow:'PANEL DEL EMPLEADOR'",
    "title:'Track or withdraw my application'", "title:'Consultar o retirar mi candidatura'",
    "banner:'Prévisualisation technique", "banner:'Technical preview", "banner:'Vista previa técnica", "safetyTitle: 'Job safety'", "safetyTitle: 'Seguridad laboral'"
  ]) assert.ok(source.includes(phrase), phrase);

  assert.match(source, /taxonomyLabel\('categories', job\.category, language\)/);
  assert.match(source, /taxonomyLabel\('types', job\.type, language\)/);
  assert.match(source, /taxonomyLabel\('modes', job\.mode, language\)/);
  assert.match(source, /EmployerDashboard[^\n]+language: Language/);
  assert.match(source, /Withdraw[^\n]+language: Language/);
});
