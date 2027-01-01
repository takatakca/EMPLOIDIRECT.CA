import { isPublicJob } from './job-expiry.js';

// Published jobs only. All content is escaped and no employer-private fields are exposed.
const safe = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
}[char]));
const wage = value => new Intl.NumberFormat('fr-CA', { style:'currency', currency:'CAD' }).format(value);
const kinds = { 'Temps plein':'FULL_TIME', 'Temps partiel':'PART_TIME', 'Contrat':'CONTRACTOR', 'Stage':'INTERN', 'Temporaire':'TEMPORARY' };

export function renderJobPage(job, origin = '', today) {
  if (!isPublicJob(job, today)) throw new Error('Job must be published and open');
  const route = '/offres/' + encodeURIComponent(job.id);
  const title = safe(job.title), company = safe(job.company);
  const canonical = /^https:\/\/[a-z0-9.-]+(?::[0-9]+)?$/i.test(origin)
    ? '<link rel="canonical" href="' + safe(origin + route) + '">' : '';
  const pay = job.salaryMin != null || job.salaryMax != null
    ? '<h2>Rémunération annoncée</h2><p>' +
      (job.salaryMin != null ? wage(job.salaryMin) : '') +
      (job.salaryMax != null ? ' – ' + wage(job.salaryMax) : '') +
      (job.salaryUnit === 'hour' ? ' / heure' : job.salaryUnit === 'year' ? ' / an' : ' (unité non précisée)') +
      '</p>' : '';
  const payData = job.salaryMin != null && ['hour','year'].includes(job.salaryUnit)
    ? '<div itemprop="baseSalary" itemscope itemtype="https://schema.org/MonetaryAmount" hidden>' +
      '<meta itemprop="currency" content="CAD"><div itemprop="value" itemscope itemtype="https://schema.org/QuantitativeValue">' +
      '<meta itemprop="minValue" content="' + Number(job.salaryMin) + '">' +
      (job.salaryMax != null ? '<meta itemprop="maxValue" content="' + Number(job.salaryMax) + '">' : '') +
      '<meta itemprop="unitText" content="' + (job.salaryUnit === 'hour' ? 'HOUR' : 'YEAR') + '"></div></div>' : '';
  return '<!doctype html><html lang="fr-CA"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="description" content="' + safe(String(job.description || '').slice(0, 150)) + '">' +
    '<title>' + title + ' — ' + company + ' | EMPLOIDIRECT.CA</title>' +
    canonical + '<link rel="stylesheet" href="/job-page.css"></head><body>' +
    '<header><div class="wrap"><a href="/" class="brand">EMPLOIDIRECT.CA</a>' +
    '<a href="/">Toutes les offres</a></div></header>' +
    '<main class="wrap"><article itemscope itemtype="https://schema.org/JobPosting">' +
    '<p class="eyebrow">Offre publiée</p><h1 itemprop="title">' + title + '</h1>' +
    '<div itemprop="hiringOrganization" itemscope itemtype="https://schema.org/Organization">' +
    '<strong itemprop="name">' + company + '</strong></div>' +
    '<p itemprop="jobLocation" itemscope itemtype="https://schema.org/Place">' +
    '<span itemprop="address" itemscope itemtype="https://schema.org/PostalAddress">' +
    '<span itemprop="addressLocality">' + safe(job.location) + '</span>' +
    '<meta itemprop="addressCountry" content="CA"></span></p>' +
    '<p>' + safe(job.type) + ' · ' + safe(job.mode) + ' · ' + safe(job.category) + '</p>' +
    '<meta itemprop="datePosted" content="' + safe(job.publishedAt || job.createdAt) + '">' +
    (job.validThrough ? '<p>Date limite de candidature <time itemprop="validThrough" datetime="' +
      job.validThrough + '">' + job.validThrough + '</time> (heure de Montréal)</p>' : '') +
    (kinds[job.type] ? '<meta itemprop="employmentType" content="' + kinds[job.type] + '">' : '') +
    payData + pay + '<h2>Description du poste</h2>' +
    '<p class="description" itemprop="description">' + safe(job.description) + '</p>' +
    '<div class="action"><a href="/?offre=' + encodeURIComponent(job.id) + '">Consulter dans EMPLOIDIRECT</a>' +
    '<p>La candidature est offerte uniquement lorsque la plateforme est autorisée à la recevoir.</p></div>' +
    '</article></main><footer class="wrap">EMPLOIDIRECT.CA — GROUPE TAKATAK</footer></body></html>';
}
