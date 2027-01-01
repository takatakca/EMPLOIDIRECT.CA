// Run after npm run build. The browser can only access the temporary local server.
import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { createApp } from '../server/app.js';
import { createStore } from '../server/store.js';

const launchOptions = {
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: process.env.CI_LOW_MEMORY === '1' ? ['--disable-gpu', '--single-process', '--no-zygote'] : [],
};
const languages = [
  ['fr', 'Trouver un emploi', 'Technologie', 'TABLEAU DE BORD ENTREPRISE', 'En vérification'],
  ['en', 'Find a job', 'Technology', 'EMPLOYER DASHBOARD', 'Under review'],
  ['es', 'Buscar empleo', 'Tecnología', 'PANEL DEL EMPLEADOR', 'En revisión'],
];

for (const width of [320, 360, 1280]) test(`FR/EN/ES, relevance, consent and private draft at ${width}px`, async t => {
  const dir = await mkdtemp(join(tmpdir(), 'emploidirect-ui-'));
  const store = createStore(dir);
  const server = createApp({ store, production: false, previewReadOnly: false, origin: '' }).listen(0, '127.0.0.1');
  let browser;
  t.after(async () => {
    try { await browser?.close(); } finally {
      await new Promise(resolve => server.close(resolve));
      await rm(dir, { recursive: true, force: true });
    }
  });
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch(launchOptions);
  const page = await browser.newPage({ viewport: { width, height: 850 }, serviceWorkers: 'block' });
  page.setDefaultTimeout(25000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await page.addInitScript(() => localStorage.setItem('ed-signup-prompt-dismissed', 'true'));
  const fits = async stage => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), stage);
  const language = page.locator('.ed-language');
  await page.goto(origin + '/?q=marketing');
  for (const [locale, nav, sector] of languages) {
    await language.selectOption(locale);
    if (width <= 360) await page.locator('.mobile-menu').click();
    await page.locator('nav').getByRole('button', { name: nav, exact: true }).waitFor();
    if (width <= 360) await page.locator('.mobile-menu').click();
    assert.equal(await page.locator('.filter-pane option[value="Technologie"]').textContent(), sector);
    await page.locator('.sector-card').getByText(sector, { exact: true }).waitFor();
    await fits('home ' + locale);
    const clipped = await page.locator('.header-inner button, .footer-links button, .footer-links a').evaluateAll(
      controls => controls.filter(el => el.clientWidth > 0 && el.getBoundingClientRect().right > innerWidth + 1)
        .map(el => el.textContent)
    );
    assert.deepEqual(clipped, [], 'offscreen controls in ' + locale);
  }
  const [response] = await Promise.all([
    page.waitForResponse(r => r.url().startsWith(origin + '/api/jobs?') && new URL(r.url()).searchParams.get('sort') === 'relevance'),
    page.locator('.results-sort select').selectOption('relevance'),
  ]);
  const query = new URL(response.url()).searchParams;
  assert.equal(response.status(), 200);
  assert.equal(query.get('q'), 'marketing');
  assert.ok(!query.has('salaryUnit') && !query.has('minSalary'));

  await page.locator('.cta-button').click();
  const auth = page.locator('.auth-form-card');
  await auth.locator('.switch-auth').click();
  const fields = { name: 'UI Test', organization: 'UI Test', email: 'ui@example.invalid', 'new-password': 'synthetic-ui-only' };
  for (const [key, value] of Object.entries(fields)) await auth.locator('[autocomplete="' + key + '"]').fill(value);
  const policy = auth.locator('details > summary');
  await policy.click();
  await auth.locator('details[open]').waitFor();
  await fits('privacy');
  await policy.click();
  for (const [key, value] of Object.entries(fields)) assert.equal(await auth.locator('[autocomplete="' + key + '"]').inputValue(), value);
  const consent = auth.getByRole('checkbox');
  assert.ok(await consent.evaluate(input => input.validity.valueMissing));
  await consent.check();
  await auth.locator('button[type=submit]').click();
  await auth.locator('[autocomplete="current-password"]').fill(fields['new-password']);
  await auth.locator('button[type=submit]').click();
  await page.locator('.dashboard-toolbar .btn').click();
  const form = page.locator('.modal form');
  await form.getByLabel('Título del puesto').fill('Marketing digital');
  await form.getByLabel('Ciudad o región').fill('Montréal');
  await form.locator('select:has(option[value="hour"])').selectOption('hour');
  await form.locator('input[type=number]').first().fill('25.75');
  await form.locator('textarea').fill('Décrire les fonctions et les conditions de travail du poste pour cet essai local.');
  await form.locator('[aria-describedby="skills-hint"]').pressSequentially('Excel, Web analytics');
  await fits('draft');
  await form.locator('button[type=submit]').click();
  await page.locator('.dashboard-item').waitFor();
  for (const [locale, , , heading, status] of languages) {
    await language.selectOption(locale);
    assert.equal(await page.locator('.dashboard-head .eyebrow').textContent(), heading);
    assert.equal(await page.locator('.dashboard-item .status').textContent(), status);
    assert.ok(await page.locator('.dashboard-item .btn-small').isDisabled());
    await fits('dashboard ' + locale);
  }
  await page.locator('.dashboard-toolbar .tab-bar button').last().click();
  const summary = page.locator('.application-metrics summary');
  await summary.press('Enter');
  for (const [locale, label, unavailable] of [
    ['fr', 'Candidatures par offre', 'Indisponible'],
    ['en', 'Applications by job', 'Unavailable'],
    ['es', 'Candidaturas por oferta', 'No disponible'],
  ]) {
    await language.selectOption(locale);
    await page.getByText(label, { exact: true }).waitFor();
    await page.locator('.application-metrics dd').first().waitFor();
    assert.deepEqual(await page.locator('.application-metrics dd').allTextContents(), ['0', '0', '0', unavailable]);
    await fits('application metrics ' + locale);
  }
  const { users, jobs, applications } = await store.read();
  assert.equal(users.length, 1);
  assert.equal(users[0].approved, false);
  assert.ok(Number.isFinite(Date.parse(users[0].privacyConsentAt)));
  assert.equal(jobs.length, 1);
  assert.deepEqual([jobs[0].status, jobs[0].reviewStatus, jobs[0].category, jobs[0].salaryMin], ['draft', 'pending', 'Technologie', 25.75]);
  assert.deepEqual(jobs[0].tags, ['Excel', 'Web analytics']);
  assert.equal(applications.length, 0);
  assert.deepEqual(errors, []);
});

test('a private application survives reading the policy and can be withdrawn locally', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'ed-private-ui-'));
  const store = createStore(dir);
  const id = 'synthetic-private-ui';
  const now = new Date().toISOString();
  await store.update(data => data.jobs.push({
    id, employerId: 'local-only', title: 'Développement logiciel', company: 'UI Test', location: 'Montréal',
    category: 'Technologie', type: 'Temps plein', mode: 'Hybride', description: 'Test local',
    salaryUnit: 'hour', salaryMin: 25.75, salaryMax: null, tags: ['TypeScript'], status: 'published',
    publishedAt: now, createdAt: now, updatedAt: now,
  }));
  const server = createApp({ store, production: false, previewReadOnly: false, origin: '' }).listen(0, '127.0.0.1');
  let browser;
  t.after(async () => {
    try { await browser?.close(); } finally {
      await new Promise(resolve => server.close(resolve));
      await rm(dir, { recursive: true, force: true });
    }
  });
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  browser = await chromium.launch(launchOptions);
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'en-CA', serviceWorkers: 'block' });
  page.setDefaultTimeout(25000);
  await page.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
  await page.goto(origin + '/?offre=' + id);
  await page.locator('.detail-action button').click();
  const form = page.locator('.modal form');
  await form.locator('input[autocomplete=name]').fill('UI Test');
  await form.locator('input[autocomplete=email]').fill('candidate@example.invalid');
  const note = 'Temporary local test of a private application with no external effects.';
  await form.locator('textarea').fill(note);
  await form.locator('summary').click();
  await form.locator('details[open]').waitFor();
  // The registration timer runs after 1.2s. It must not interrupt an application.
  await page.waitForTimeout(1400);
  assert.equal(await page.getByRole('dialog').count(), 1);
  await form.locator('summary').click();
  assert.equal(await form.locator('textarea').inputValue(), note);
  await form.getByRole('checkbox').check();
  await form.locator('button[type=submit]').click();
  const receipt = await page.locator('.success-block input').inputValue();
  assert.ok(receipt.startsWith(origin + '/#suivi='));
  assert.equal((await store.read()).applications.length, 1);
  await page.goto(origin + '/employeur');
  await page.goto(receipt);
  await page.locator('.candidate-status').waitFor();
  await page.locator('.withdraw .btn').click();
  await page.getByText('Your application was withdrawn.', { exact: true }).waitFor();
  assert.equal((await store.read()).applications.length, 0);
});
