// VITE_PREVIEW_ONLY=true removes the private dashboard at compile time.
// Exercise private copy in tests/ui.mjs, and only require public strings here.
export function checkPublicBundle(code) {
  const expected = ['Healthcare', 'Full-time', 'Tiempo completo', 'All work arrangements',
    'Acceso de empleadores cerrado', 'Relevancia', 'Job safety', 'Seguridad laboral'];
  for (const phrase of expected) {
    if (!code.includes(phrase)) throw new Error('Missing public localization: ' + phrase);
  }
}
