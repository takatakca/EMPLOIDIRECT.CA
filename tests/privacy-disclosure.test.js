import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const server = readFileSync(new URL('../server/app.js', import.meta.url), 'utf8');
const pkg = readFileSync(new URL('../package.json', import.meta.url), 'utf8');

test('privacy notice discloses collection methods and outside-Quebec gate in FR EN ES', () => {
  for (const phrase of [
    'Moyens de collecte et technologies',
    'Collection methods and technologies',
    'Medios de recopilación y tecnologías',
    'Traitement hors Québec',
    'Processing outside Québec',
    'Tratamiento fuera de Québec',
  ]) assert.ok(app.includes(phrase), phrase);
});

test('privacy notice stays truthful about browser-only preferences and tracking', () => {
  for (const phrase of [
    'stockage local de votre navigateur',
    'browser’s local storage',
    'almacenamiento local del navegador',
    'aucun outil d’analytique',
    'no analytics tool',
    'herramientas de analítica',
  ]) assert.ok(app.includes(phrase), phrase);
  assert.ok(server.includes("geolocation=()"));
  assert.doesNotMatch(pkg, /@google-analytics|mixpanel|hotjar|segment|facebook-pixel|posthog/i);
});
