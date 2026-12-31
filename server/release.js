// Identify the deployed build even when the host does not supply a git revision.
// Only public code files and the compiled asset manifest contribute to this hash.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';

export function revision(env) {
  return [env.SOURCE_COMMIT, env.RENDER_GIT_COMMIT]
    .find(value => typeof value === 'string' && /^[0-9a-f]{40}$/i.test(value)) || null;
}
// Every server module takes part, so a new file cannot be left out of the release proof.
export function buildFiles() {
  return [
    ...readdirSync(new URL('.', import.meta.url)).filter(name => name.endsWith('.js')).sort(),
    '../dist/index.html',
  ];
}
export function buildId() {
  const hash = createHash('sha256');
  for (const file of buildFiles()) {
    try { hash.update(file).update(readFileSync(new URL(file, import.meta.url))); }
    catch (error) {
      if (error.code === 'ENOENT' && file === '../dist/index.html') return null;
      throw error;
    }
  }
  return hash.digest('hex');
}
