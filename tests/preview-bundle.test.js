import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { checkPublicBundle } from '../scripts/check-public-bundle.mjs';

test('the public preview guard works without private employer code', async () => {
  const index = new URL('../dist/index.html', import.meta.url);
  const html = await readFile(index, 'utf8');
  const path = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
  assert.ok(path);
  const bundle = await readFile(new URL('.' + path, index), 'utf8');
  const publicCopy = bundle.replaceAll('PANEL DEL EMPLEADOR', '');
  assert.doesNotThrow(() => checkPublicBundle(publicCopy));
  assert.throws(() => checkPublicBundle(publicCopy.replaceAll('Relevancia', '')), /Relevancia/);
});
