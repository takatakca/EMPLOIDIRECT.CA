import express from 'express';
import { revision, buildId } from './release.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { createStore } from './store.js';
import { renderJobPage } from './job-page.js';
import { acceptsDate, isPublicJob, torontoDate } from './job-expiry.js';
import { token, digest, normalizeEmail, clean, validEmail, validUrl, hashPassword, verifyPassword, publicUser, publicJob, cookieOptions, categories, types, modes } from './security.js';
import { takatakAuthConfig, exchangeTakatakLaunch, revalidateTakatakWorkspaces } from './takatak-auth.js';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const build = buildId();
const release = revision(process.env);
const LIMIT = 80;
const MAX_JSON = '32kb';
const sessionDays = 7;
const salaryUnits = ['hour', 'year'];
const applicationStatuses = ['received', 'reviewing', 'interview', 'declined'];
const listingSorts = ['recent', 'salary-desc', 'salary-asc'];
const now = () => new Date().toISOString();
const deadlineError = 'La date limite de candidature est invalide ou passée.';
const badRequest = (res, message, code = 400) => res.status(code).json({ error: message });
const allowed = (v, arr) => arr.includes(v);
const safeText = (value, max, min = 1) => {
  const text = clean(value, max + 1);
  return text.length >= min && text.length <= max ? text : null;
};

/** Configure APP_ORIGIN in production (e.g. https://emploidirect.ca). */
export function createApp({
  store = createStore(),
  production = process.env.NODE_ENV === 'production',
  origin = process.env.APP_ORIGIN,
  commercialWritesApproved = process.env.EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED === 'true',
  // Even if PREVIEW_READ_ONLY was unset, commercial writes need an explicit GO.
  previewReadOnly = process.env.PREVIEW_READ_ONLY === 'true' || (production && !commercialWritesApproved),
  masterAuth = takatakAuthConfig(process.env),
  serveFrontend = true,
} = {}) {
  const app = express();
  app.disable('x-powered-by');
  if (process.env.TRUST_PROXY === 'true') app.set('trust proxy', 1);
  app.use(express.json({ limit: MAX_JSON }));
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'no-referrer');
    res.set('X-Frame-Options', 'DENY');
    res.set('Cross-Origin-Opener-Policy', 'same-origin');
    res.set('Cross-Origin-Resource-Policy', 'same-origin');
    res.set('X-Permitted-Cross-Domain-Policies', 'none');
    res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (production) {
      res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
      // All bundles, images, fonts and API calls are same-origin; block exfiltration.
      res.set('Content-Security-Policy', [
        "default-src 'self'", "base-uri 'self'", "object-src 'none'",
        "frame-ancestors 'none'", "form-action 'self'",
        "img-src 'self' data:", "script-src 'self'",
        "style-src 'self'", "font-src 'self'", "connect-src 'self'",
        "upgrade-insecure-requests",
      ].join('; '));
    }
    if (previewReadOnly) res.set('X-Robots-Tag', 'noindex, nofollow');
    if (req.path.startsWith('/api/')) res.set('Cache-Control', 'no-store');
    next();
  });
  // TAKATAK returns to the apex host. Set the host-only state cookie there,
  // and keep the browser on the same origin as the API before any form entry.
  const needsApex = req => production && !previewReadOnly &&
    origin === 'https://emploidirect.ca' && req.hostname?.toLowerCase() === 'www.emploidirect.ca';
  app.get(['/', '/index.html', '/employeur', '/offres', '/offres/:id', '/confidentialite'], (req, res, next) => {
    if (!needsApex(req)) return next();
    const query = req.originalUrl.indexOf('?');
    const search = query === -1 ? '' : req.originalUrl.slice(query);
    res.set('Cache-Control', 'no-store').redirect(302, origin + req.path + search);
  });
  // Cross-origin POST/PUT/PATCH/DELETE requests are blocked (cookies are SameSite=Lax too).
  app.use('/api', (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    if (previewReadOnly) return badRequest(res, 'Mode aperçu : actions désactivées.', 503);
    const requestOrigin = req.get('origin');
    if (production && !origin) return badRequest(res, 'APP_ORIGIN doit être configuré.', 503);
    if (requestOrigin && origin && requestOrigin !== origin) return badRequest(res, 'Origine non autorisée.', 403);
    if (production && !requestOrigin) return badRequest(res, 'Origine requise.', 403);
    next();
  });
  const attempts = new Map();
  const rateLimit = (scope, max, windowMs) => (req, res, next) => {
    const key = `${scope}:${req.ip}`;
    const current = Date.now();
    const item = attempts.get(key) || { until: current + windowMs, count: 0 };
    if (item.until < current) { item.until = current + windowMs; item.count = 0; }
    item.count += 1;
    attempts.set(key, item);
    if (attempts.size > 5000) for (const [k, v] of attempts) if (v.until < current) attempts.delete(k);
    if (item.count > max) return badRequest(res, 'Trop de tentatives, veuillez réessayer plus tard.', 429);
    next();
  };
  const cookieValue = (req, name) => {
    const values = String(req.headers.cookie || '').split(';');
    for (const item of values) {
      const separator = item.indexOf('=');
      if (separator < 0) continue;
      if (item.slice(0, separator).trim() === name) return decodeURIComponent(item.slice(separator + 1).trim());
    }
    return null;
  };
  const getCookie = req => cookieValue(req, 'ed_session');
  async function getSession(req) {
    const id = getCookie(req);
    if (!id) return null;
    const data = await store.read();
    return data.sessions.find(row => row.hash === digest(id) && row.expiresAt > Date.now()) || null;
  }
  async function getAccount(req) {
    const session = await getSession(req);
    if (!session?.userId) return null;
    const data = await store.read();
    const user = data.users.find(item => item.id === session.userId) || null;
    if (!user) return null;
    if (session.authSource === 'takatak') {
      if (!masterAuth || !session.masterIdentityId || !session.clientId) return null;
      const workspaces = await revalidateTakatakWorkspaces(masterAuth, session.masterIdentityId);
      if (!workspaces.some(item => item.clientId === session.clientId)) return null;
      if (user.masterIdentityId !== session.masterIdentityId || user.clientId !== session.clientId) return null;
    }
    return user;
  }
  function upsertTakatakAccount(data, identity, workspace) {
    const workspaceApproval = Array.isArray(data.employerApprovals)
      ? data.employerApprovals.find(item => item.clientId === workspace.clientId)
      : null;
    let user = data.users.find(item =>
      item.authSource === 'takatak' &&
      item.masterIdentityId === identity.masterIdentityId &&
      item.clientId === workspace.clientId
    );
    if (!user) {
      user = {
        id: crypto.randomUUID(),
        name: identity.displayName,
        email: '',
        company: workspace.clientName,
        approved: Boolean(workspaceApproval),
        ...(workspaceApproval ? {
          approvedAt: workspaceApproval.approvedAt,
          approvedBy: workspaceApproval.approvedBy,
        } : {}),
        authSource: 'takatak',
        masterIdentityId: identity.masterIdentityId,
        clientId: workspace.clientId,
        createdAt: now(),
      };
      data.users.push(user);
    } else {
      user.name = identity.displayName;
      user.company = workspace.clientName;
      if (workspaceApproval) {
        user.approved = true;
        user.approvedAt = workspaceApproval.approvedAt;
        user.approvedBy = workspaceApproval.approvedBy;
      }
    }
    return user;
  }
  const authenticated = async (req, res, next) => {
    try { req.account = await getAccount(req); if (!req.account) return badRequest(res, 'Connexion requise.', 401); next(); }
    catch (error) { next(error); }
  };
  app.get('/api/health', async (_req, res) => {
    try {
      await store.read();
      res.json({ ok: true, name: 'emploidirect', at: now(), release, build, storage: store.backend || 'unknown' });
    } catch {
      console.error('[emploidirect] readiness failed');
      res.status(503).json({ ok: false, name: 'emploidirect' });
    }
  });
  app.get('/api/meta', (_req, res) => res.json({ categories, types, modes, previewReadOnly, masterAuthEnabled: Boolean(masterAuth) }));
  app.get('/offres/:id', async (req, res, next) => {
    try {
      res.set('Cache-Control', 'no-store');
      if (!/^[a-zA-Z0-9-]{1,64}$/.test(req.params.id)) return res.status(404).send('Offre introuvable');
      const job = (await store.read()).jobs.find(item => item.id === req.params.id);
      const today = torontoDate();
      if (!isPublicJob(job, today)) return res.status(404).send('Offre introuvable');
      res.type('html').send(renderJobPage(job, origin, today));
    } catch (error) { next(error); }
  });
  const validPublicOrigin = typeof origin === 'string' && /^https:\/\/[a-z0-9.-]+(?::[0-9]+)?$/i.test(origin);
  const xmlSafe = value => String(value ?? '').replace(/[<>&"']/g, char => ({
    '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;',
  }[char]));
  app.get('/robots.txt', (_req, res) => {
    if (previewReadOnly || !validPublicOrigin) {
      return res.type('text/plain').send('User-agent: *\nDisallow: /\n');
    }
    return res.type('text/plain').send(
      'User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /employeur\nSitemap: ' + origin + '/sitemap.xml\n'
    );
  });
  app.get('/sitemap.xml', async (_req, res, next) => {
    try {
      res.set('Cache-Control', 'no-store');
      if (previewReadOnly || !validPublicOrigin) return res.status(404).type('text/plain').send('Not found');
      const data = await store.read();
      const today = torontoDate();
      const jobs = data.jobs.filter(job =>
        isPublicJob(job, today) && /^[a-zA-Z0-9-]{1,64}$/.test(String(job.id || ''))
      );
      const entries = jobs.map(job => {
        const loc = xmlSafe(origin + '/offres/' + encodeURIComponent(job.id));
        const parsed = Date.parse(job.updatedAt || job.publishedAt || '');
        const lastmod = Number.isFinite(parsed) ? '<lastmod>' + new Date(parsed).toISOString().slice(0, 10) + '</lastmod>' : '';
        return '<url><loc>' + loc + '</loc>' + lastmod + '</url>';
      }).join('');
      res.type('application/xml').send(
        '<?xml version="1.0" encoding="UTF-8"?>' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries + '</urlset>'
      );
    } catch (error) { next(error); }
  });
  app.get('/api/jobs', async (req, res, next) => {
    try {
      // Keep technical names such as C++, C# and .NET distinct.
      const fold = value => String(value ?? '').toLocaleLowerCase('fr-CA')
        .normalize('NFD').replace(/\p{M}/gu, '').replaceAll('œ', 'oe').replaceAll('æ', 'ae');
      const words = [...new Set(fold(clean(req.query.q, LIMIT)).split(/[\s,;:/–—-]+/u).filter(Boolean))];
      const where = fold(clean(req.query.location, LIMIT));
      const category = clean(req.query.category, LIMIT);
      const type = clean(req.query.type, LIMIT);
      const mode = clean(req.query.mode, LIMIT);
      const salaryUnit = clean(req.query.salaryUnit, 12);
      const sort = clean(req.query.sort, 20) || 'recent';
      const byRelevance = sort === 'relevance';
      const postedWithin = clean(req.query.postedWithin, 2);
      const salaryRaw = req.query.minSalary;
      const salarySpecified = salaryRaw !== undefined;
      if ((salaryUnit && !salaryUnits.includes(salaryUnit)) ||
          (!byRelevance && !listingSorts.includes(sort)) ||
          (postedWithin && !['7', '30'].includes(postedWithin)) ||
          (salarySpecified && (typeof salaryRaw !== 'string' || !/^(0|[1-9][0-9]{0,7})(\.[0-9]{1,2})?$/.test(salaryRaw) || Number(salaryRaw) > 10000000 || (salaryUnit !== 'hour' && salaryRaw.includes('.')))) ||
          ((salarySpecified || sort.startsWith('salary-')) && !salaryUnit)) {
        return badRequest(res, 'Critères de recherche invalides.', 400);
      }
      const idsProvided = Object.prototype.hasOwnProperty.call(req.query, 'savedIds');
      let savedIds = null;
      if (idsProvided) {
        const raw = req.query.savedIds;
        if (typeof raw !== 'string' || raw.length > 6500) return badRequest(res, 'Liste des favoris invalide.', 400);
        const ids = raw ? raw.split(',') : [];
        if (ids.length > 100 || ids.some(id => !/^[a-zA-Z0-9-]{1,64}$/.test(id))) return badRequest(res, 'Liste des favoris invalide.', 400);
        savedIds = new Set(ids);
      }
      const data = await store.read();
      const today = torontoDate();
      let jobs = data.jobs.filter(job => isPublicJob(job, today));
      if (where) jobs = jobs.filter(job => fold(job.location).includes(where));
      if (category) jobs = jobs.filter(job => job.category === category);
      if (type) jobs = jobs.filter(job => job.type === type);
      if (mode) jobs = jobs.filter(job => job.mode === mode);
      if (savedIds) jobs = jobs.filter(job => savedIds.has(job.id));
      if (postedWithin) {
        const cutoff = Date.now() - Number(postedWithin) * 86400000;
        jobs = jobs.filter(job => Date.parse(job.publishedAt) >= cutoff);
      }
      if (salaryUnit) {
        jobs = jobs.filter(job => job.salaryUnit === salaryUnit && Number.isFinite(job.salaryMin));
        if (salarySpecified) jobs = jobs.filter(job => job.salaryMin >= Number(salaryRaw));
      }
      // All words must match, in any order. Count each only in its best public field.
      const ranks = new Map();
      if (words.length) jobs = jobs.filter(job => {
        const fields = [job.title, (job.tags ?? []).join(' '), job.company, job.description].map(fold);
        const hits = [0, 0, 0, 0];
        for (const word of words) {
          const index = fields.findIndex(field => field.includes(word));
          if (index < 0) return false;
          hits[index]++;
        }
        if (byRelevance) ranks.set(job, hits);
        return true;
      });
      const recent = (a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0) || a.id.localeCompare(b.id);
      if (byRelevance && words.length) {
        jobs.sort((a, b) => {
          const left = ranks.get(a);
          const right = ranks.get(b);
          for (let i = 0; i < left.length; i++) {
            if (left[i] !== right[i]) return right[i] - left[i];
          }
          return recent(a, b);
        });
      } else if (sort === 'recent' || byRelevance) jobs.sort(recent);
      else jobs.sort((a, b) => (sort === 'salary-desc' ? b.salaryMin - a.salaryMin : a.salaryMin - b.salaryMin) || recent(a, b));
      const page = Math.max(1, Math.min(1000, Number.parseInt(req.query.page, 10) || 1));
      const perPage = 12;
      res.json({ jobs: jobs.slice((page - 1) * perPage, page * perPage).map(publicJob), total: jobs.length, page, perPage });
    } catch (error) { next(error); }
  });
  app.get('/api/jobs/:id', async (req, res, next) => {
    try {
      const job = (await store.read()).jobs.find(item => item.id === req.params.id);
      if (!isPublicJob(job)) return badRequest(res, 'Offre introuvable.', 404);
      res.json({ job: publicJob(job) });
    } catch (error) { next(error); }
  });
  app.get('/auth/start', rateLimit('master-auth-start', 30, 15 * 60000), (req, res, next) => {
    try {
      if (previewReadOnly) return badRequest(res, 'Mode aperçu : authentification employeur désactivée.', 503);
      if (!masterAuth) return badRequest(res, 'TAKATAK Auth non configuré.', 503);
      res.set('Cache-Control', 'no-store');
      if (needsApex(req)) return res.redirect(303, origin + '/auth/start');
      const state = token();
      const launch = new URL(masterAuth.launchUrl);
      launch.searchParams.set('state', state);
      res.cookie('ed_auth_state', state, { ...cookieOptions(production), maxAge: 10 * 60 * 1000 });
      res.redirect(303, launch.toString());
    } catch (error) { next(error); }
  });

  app.get('/auth/callback', rateLimit('master-auth-callback', 30, 15 * 60000), async (req, res, next) => {
    try {
      if (previewReadOnly) return badRequest(res, 'Mode aperçu : authentification employeur désactivée.', 503);
      if (!masterAuth) return badRequest(res, 'TAKATAK Auth non configuré.', 503);
      const state = typeof req.query.state === 'string' ? req.query.state : '';
      const code = typeof req.query.code === 'string' ? req.query.code : '';
      const expectedState = cookieValue(req, 'ed_auth_state') || '';
      if (!/^[A-Za-z0-9_-]{43}$/.test(state) || !expectedState || digest(state) !== digest(expectedState)) {
        return badRequest(res, 'État TAKATAK Auth invalide.', 403);
      }
      res.clearCookie('ed_auth_state', { path: '/', sameSite: 'lax', secure: production });
      const identity = await exchangeTakatakLaunch(masterAuth, code);
      const sessionToken = token();
      const sessionHash = digest(sessionToken);
      let redirect = '/employeur';
      await store.update(data => {
        data.sessions = data.sessions.filter(item => item.expiresAt > Date.now() && item.masterIdentityId !== identity.masterIdentityId);
        if (identity.workspaces.length === 1) {
          const user = upsertTakatakAccount(data, identity, identity.workspaces[0]);
          data.sessions.push({
            hash: sessionHash, userId: user.id, authSource: 'takatak',
            masterIdentityId: identity.masterIdentityId, clientId: identity.workspaces[0].clientId,
            expiresAt: Date.now() + sessionDays * 86400000,
          });
        } else {
          data.sessions.push({
            hash: sessionHash, userId: null, authSource: 'takatak_pending',
            masterIdentityId: identity.masterIdentityId, displayName: identity.displayName,
            expiresAt: Math.min(identity.expiresAt, Date.now() + 10 * 60_000),
          });
          redirect = '/employeur?workspace=select';
        }
      });
      res.cookie('ed_session', sessionToken, cookieOptions(production));
      res.redirect(303, redirect);
    } catch (error) { next(error); }
  });

  app.get('/api/auth/workspaces', async (req, res, next) => {
    try {
      if (!masterAuth) return badRequest(res, 'TAKATAK Auth non configuré.', 503);
      const session = await getSession(req);
      if (!session?.masterIdentityId || !['takatak', 'takatak_pending'].includes(session.authSource)) {
        return badRequest(res, 'Connexion TAKATAK requise.', 401);
      }
      const workspaces = await revalidateTakatakWorkspaces(masterAuth, session.masterIdentityId);
      res.json({ workspaces, selectedClientId: session.clientId || null });
    } catch (error) { next(error); }
  });

  app.post('/api/auth/workspace', async (req, res, next) => {
    try {
      if (!masterAuth) return badRequest(res, 'TAKATAK Auth non configuré.', 503);
      const clientId = String(req.body?.clientId || '');
      const sessionToken = getCookie(req);
      const session = await getSession(req);
      if (!sessionToken || !session?.masterIdentityId || !['takatak', 'takatak_pending'].includes(session.authSource)) {
        return badRequest(res, 'Connexion TAKATAK requise.', 401);
      }
      const workspaces = await revalidateTakatakWorkspaces(masterAuth, session.masterIdentityId);
      const workspace = workspaces.find(item => item.clientId === clientId);
      if (!workspace) return badRequest(res, 'Espace TAKATAK non autorisé.', 403);
      let user;
      await store.update(data => {
        const current = data.sessions.find(item => item.hash === digest(sessionToken) && item.expiresAt > Date.now());
        if (!current || current.masterIdentityId !== session.masterIdentityId) throw new Error('TAKATAK session changed');
        user = upsertTakatakAccount(data, {
          masterIdentityId: session.masterIdentityId,
          displayName: session.displayName || 'Employer',
        }, workspace);
        current.userId = user.id;
        current.authSource = 'takatak';
        current.clientId = workspace.clientId;
        current.expiresAt = Date.now() + sessionDays * 86400000;
        delete current.displayName;
      });
      res.json({ user: publicUser(user) });
    } catch (error) { next(error); }
  });
  app.post('/api/auth/register', rateLimit('register', 8, 3600000), async (req, res, next) => {
    try {
      if (masterAuth) return badRequest(res, 'TAKATAK Auth est requis pour les comptes employeurs.', 410);
      const name = safeText(req.body?.name, 100, 2);
      const company = safeText(req.body?.company, 130, 2);
      const email = normalizeEmail(req.body?.email);
      const password = req.body?.password;
      if (!name || !company || !validEmail(email) || typeof password !== 'string' || password.length < 12 || password.length > 128 || req.body?.privacyConsent !== true)
        return badRequest(res, 'Nom, entreprise, courriel, mot de passe (12 caractères minimum) et consentement à la politique requis.');
      const user = { id: crypto.randomUUID(), name, company, email, passwordHash: hashPassword(password), privacyConsentAt: now(), approved: false, createdAt: now() };
      const inserted = await store.update(data => {
        if (data.users.some(item => item.email === email)) return false;
        data.users.push(user); return true;
      });
      if (!inserted) return badRequest(res, 'Ce courriel est déjà utilisé.', 409);
      res.status(201).json({ message: 'Compte créé. Vérification de l’entreprise en attente.', user: publicUser(user) });
    } catch (error) { next(error); }
  });
  app.post('/api/auth/login', rateLimit('login', 12, 15 * 60000), async (req, res, next) => {
    try {
      if (masterAuth) return badRequest(res, 'TAKATAK Auth est requis pour les comptes employeurs.', 410);
      const email = normalizeEmail(req.body?.email);
      const password = req.body?.password;
      const data = await store.read();
      const user = data.users.find(item => item.email === email);
      if (typeof password !== 'string' || password.length > 128 || !user || !verifyPassword(password, user.passwordHash))
        return badRequest(res, 'Identifiants invalides.', 401);
      const sessionToken = token();
      await store.update(db => {
        db.sessions = db.sessions.filter(item => item.expiresAt > Date.now() && item.userId !== user.id);
        db.sessions.push({ hash: digest(sessionToken), userId: user.id, expiresAt: Date.now() + sessionDays * 86400000 });
      });
      res.cookie('ed_session', sessionToken, cookieOptions(production));
      res.json({ user: publicUser(user) });
    } catch (error) { next(error); }
  });
  app.get('/api/auth/me', async (req, res, next) => {
    try {
      const session = await getSession(req);
      const user = publicUser(await getAccount(req));
      res.json({ user, needsWorkspace: !user && session?.authSource === 'takatak_pending' });
    } catch (error) { next(error); }
  });
  app.post('/api/auth/logout', async (req, res, next) => {
    try {
      const current = getCookie(req);
      if (current) await store.update(data => { data.sessions = data.sessions.filter(item => item.hash !== digest(current)); });
      res.clearCookie('ed_session', { path: '/', sameSite: 'lax', secure: production });
      res.json({ ok: true });
    } catch (error) { next(error); }
  });
  // The dashboard needs the decision, never reviewer IDs, notes or the audit trail.
  function employerJob(job, today = torontoDate()) {
    return {
      id: job.id, company: job.company, title: job.title, location: job.location,
      category: job.category, type: job.type, mode: job.mode, description: job.description,
      salaryMin: job.salaryMin, salaryMax: job.salaryMax, salaryUnit: job.salaryUnit,
      tags: job.tags, status: job.status, reviewStatus: job.reviewStatus,
      validThrough: job.validThrough ?? null, expired: !acceptsDate(job.validThrough, today),
      createdAt: job.createdAt, updatedAt: job.updatedAt, publishedAt: job.publishedAt,
    };
  }
  app.get('/api/employer/jobs', authenticated, async (req, res, next) => {
    try {
      const jobs = (await store.read()).jobs.filter(job => job.employerId === req.account.id);
      const today = torontoDate();
      res.json({ jobs: jobs.map(job => employerJob(job, today)) });
    }
    catch (error) { next(error); }
  });
  app.get('/api/employer/applications', authenticated, async (req, res, next) => {
    try {
      const db = await store.read();
      const ids = new Set(db.jobs.filter(job => job.employerId === req.account.id).map(job => job.id));
      res.json({ applications: db.applications.filter(application => ids.has(application.jobId)).map(({ withdrawalHash, ...visible }) => visible) });
    } catch (error) { next(error); }
  });
  app.patch('/api/employer/applications/:id/status', authenticated, rateLimit('application-review', 100, 3600000), async (req, res, next) => {
    try {
      const status = req.body?.status;
      if (!applicationStatuses.includes(status)) return badRequest(res, 'Statut de candidature invalide.');
      const result = await store.update(db => {
        const application = db.applications.find(item => item.id === req.params.id);
        if (!application || !db.jobs.some(job => job.id === application.jobId && job.employerId === req.account.id)) return null;
        const previous = application.status || 'received';
        if (previous !== status) {
          const updatedAt = now();
          application.status = status;
          application.statusUpdatedAt = updatedAt;
          application.statusHistory = Array.isArray(application.statusHistory) ? application.statusHistory : [];
          application.statusHistory.push({ status, updatedAt, employerId: req.account.id });
          // Audit stays with the application and is deleted on withdrawal/retention.
        }
        return { status: application.status || 'received', statusUpdatedAt: application.statusUpdatedAt || application.createdAt };
      });
      if (!result) return badRequest(res, 'Candidature introuvable.', 404);
      res.json(result);
    } catch (error) { next(error); }
  });
  function parseJob(input) {
    const title = safeText(input?.title, 120, 5);
    const location = safeText(input?.location, 100, 2);
    const category = input?.category;
    const type = input?.type;
    const mode = input?.mode;
    const description = safeText(input?.description, 6000, 50);
    const salaryMin = input?.salaryMin === '' || input?.salaryMin == null ? null : Number(input.salaryMin);
    const salaryMax = input?.salaryMax === '' || input?.salaryMax == null ? null : Number(input.salaryMax);
    const salaryUnit = input?.salaryUnit === '' || input?.salaryUnit == null ? null : input.salaryUnit;
    const tags = Array.isArray(input?.tags) ? [...new Set(input.tags.map(t => clean(t, 35)).filter(Boolean))].slice(0, 6) : [];
    if (!title || !location || !description || !allowed(category, categories) || !allowed(type, types) || !allowed(mode, modes)) return null;
    if ([salaryMin, salaryMax].some(salary => salary != null && (
      !Number.isFinite(salary) || salary < 0 || salary > 10000000 ||
      (salaryUnit === 'hour' ? Number(salary.toFixed(2)) !== salary : !Number.isInteger(salary))
    ))) return null;
    // Do not silently compare hourly and annual remuneration.
    if (salaryUnit !== null && !salaryUnits.includes(salaryUnit)) return null;
    if ((salaryMin !== null || salaryMax !== null) && salaryUnit === null) return null;
    if (salaryMin != null && salaryMax != null && salaryMin > salaryMax) return null;
    // Clients predating this field must not silently erase an existing deadline on edit.
    const deadline = Object.hasOwn(input, 'validThrough') ? { validThrough: input.validThrough } : {};
    return { title, location, category, type, mode, description, salaryMin, salaryMax, salaryUnit, tags, ...deadline };
  }
  app.post('/api/employer/jobs', authenticated, rateLimit('jobs', 30, 3600000), async (req, res, next) => {
    try {
      const input = parseJob(req.body);
      if (!input) return badRequest(res, 'Veuillez remplir correctement les détails de l’offre.');
      if (!acceptsDate(input.validThrough)) return badRequest(res, deadlineError);
      const job = { id: crypto.randomUUID(), employerId: req.account.id, company: req.account.company, ...input, status: 'draft', reviewStatus: 'pending', reviewedAt: null, reviewedBy: null, moderationHistory: [], createdAt: now(), updatedAt: now(), publishedAt: null };
      await store.update(db => db.jobs.push(job));
      res.status(201).json({ job: employerJob(job) });
    } catch (error) { next(error); }
  });
  app.put('/api/employer/jobs/:id', authenticated, async (req, res, next) => {
    try {
      const input = parseJob(req.body);
      if (!input) return badRequest(res, 'Détails de l’offre invalides.');
      if (!acceptsDate(input.validThrough)) return badRequest(res, deadlineError);
      const updated = await store.update(db => {
        const job = db.jobs.find(item => item.id === req.params.id && item.employerId === req.account.id);
        if (!job) return null;
        Object.assign(job, input, { updatedAt: now(), status: 'draft', publishedAt: null, reviewStatus: 'pending', reviewedAt: null, reviewedBy: null });
        return job;
      });
      if (!updated) return badRequest(res, 'Offre introuvable.', 404);
      res.json({ job: employerJob(updated) });
    } catch (error) { next(error); }
  });
  app.post('/api/employer/jobs/:id/publish', authenticated, async (req, res, next) => {
    try {
      if (!req.account.approved) return badRequest(res, 'Entreprise en attente de vérification.', 403);
      const updated = await store.update(db => {
        const job = db.jobs.find(item => item.id === req.params.id && item.employerId === req.account.id);
        if (!job) return null;
        if (job.reviewStatus !== 'approved') return 'requires-review';
        if (!acceptsDate(job.validThrough)) return 'expired';
        job.status = 'published'; job.publishedAt = now(); job.updatedAt = now(); return job;
      });
      if (!updated) return badRequest(res, 'Offre introuvable.', 404);
      if (updated === 'requires-review') return badRequest(res, 'L’annonce doit être vérifiée avant publication.', 403);
      if (updated === 'expired') return badRequest(res, deadlineError);
      res.json({ job: employerJob(updated) });
    } catch (error) { next(error); }
  });
  app.post('/api/employer/jobs/:id/unpublish', authenticated, async (req, res, next) => {
    try {
      const updated = await store.update(db => {
        const job = db.jobs.find(item => item.id === req.params.id && item.employerId === req.account.id);
        if (!job) return null;
        job.status = 'draft'; job.publishedAt = null; job.updatedAt = now(); return job;
      });
      if (!updated) return badRequest(res, 'Offre introuvable.', 404);
      res.json({ job: employerJob(updated) });
    } catch (error) { next(error); }
  });
  app.post('/api/jobs/:id/applications', rateLimit('apply', 15, 3600000), async (req, res, next) => {
    try {
      // Honeypot: suspicious submissions get no stored data.
      if (req.body?.website) return res.status(202).json({ ok: true });
      const name = safeText(req.body?.name, 100, 2);
      const email = normalizeEmail(req.body?.email);
      const message = safeText(req.body?.message, 3000, 30);
      const resumeUrl = clean(req.body?.resumeUrl || '', 400);
      if (!name || !validEmail(email) || !message || !validUrl(resumeUrl) || req.body?.consent !== true)
        return badRequest(res, 'Nom, courriel, message, consentement et lien CV valide requis.');
      const withdrawalToken = token();
      const application = { id: crypto.randomUUID(), jobId: req.params.id, name, email, message, resumeUrl, createdAt: now(), status: 'received', statusUpdatedAt: now(), statusHistory: [], withdrawalHash: digest(withdrawalToken) };
      const found = await store.update(db => {
        // Recheck under the write lock, including submissions from an older open tab.
        if (!db.jobs.some(job => job.id === req.params.id && isPublicJob(job))) return false;
        db.applications.push(application); return true;
      });
      if (!found) return badRequest(res, 'Cette offre n’accepte plus de candidatures.', 404);
      res.status(201).json({ ok: true, message: 'Candidature reçue par l’entreprise.', withdrawal: { id: application.id, token: withdrawalToken } });
    } catch (error) { next(error); }
  });
  // A candidate can read ONLY their own status by presenting the random 256-bit
  // withdrawal token in a header, never a URL query or untrusted client user id.
  app.get('/api/applications/:id/status', rateLimit('candidate-status', 60, 3600000), async (req, res, next) => {
    try {
      const secret = clean(req.get('x-application-token'), 200);
      const id = clean(req.params.id, 100);
      if (!secret || !id) return badRequest(res, 'Candidature introuvable.', 404);
      const application = (await store.read()).applications.find(item => item.id === id && item.withdrawalHash === digest(secret));
      if (!application) return badRequest(res, 'Candidature introuvable.', 404);
      // Never return the CV, email, notes, session or withdrawal token.
      res.json({ status: application.status || 'received', statusUpdatedAt: application.statusUpdatedAt || application.createdAt });
    } catch (error) { next(error); }
  });
  app.post('/api/applications/withdraw', rateLimit('withdraw', 25, 3600000), async (req, res, next) => {
    try {
      const id = clean(req.body?.id, 100);
      const secret = clean(req.body?.token, 200);
      if (!id || !secret) return badRequest(res, 'Lien de retrait invalide.', 400);
      const removed = await store.update(db => {
        const before = db.applications.length;
        db.applications = db.applications.filter(item => !(item.id === id && item.withdrawalHash === digest(secret)));
        return db.applications.length !== before;
      });
      if (!removed) return badRequest(res, 'Candidature introuvable ou déjà retirée.', 404);
      res.json({ ok: true });
    } catch (error) { next(error); }
  });
  app.use('/api', (_req, res) => badRequest(res, 'Point d’accès introuvable.', 404));
  if (serveFrontend) {
    app.use(express.static(path.join(rootDir, 'dist'), {
      index: 'index.html',
      setHeaders(res, file) {
        if (file.endsWith('.html')) res.set('Cache-Control', 'no-cache');
        else if (production && /[.-][A-Za-z0-9_-]{8}\.(js|css)$/.test(file)) {
          res.set('Cache-Control', 'public, max-age=31536000, immutable');
        }
      },
    }));
    app.get(['/employeur', '/confidentialite', '/offres'], (_req, res) => {
      res.set('Cache-Control', 'no-cache').sendFile(path.join(rootDir, 'dist', 'index.html'));
    });
    app.get('*', (_req, res) => res.status(404).type('text/plain').send('Page introuvable'));
  }
  // Parser exceptions can contain the entire submitted form, including credentials.
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.too.large') return badRequest(res, 'Contenu trop volumineux.', 413);
    if (err.type === 'entity.parse.failed') return badRequest(res, 'JSON invalide.', 400);
    console.error('[emploidirect] internal request error');
    return badRequest(res, 'Erreur interne. Veuillez réessayer.', 500);
  });
  return app;
}
