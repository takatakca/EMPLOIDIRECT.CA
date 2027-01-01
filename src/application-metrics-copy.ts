import type { Language } from './listing-copy';

const fr = {
  summary: 'Candidatures par offre',
  note: 'Seules les candidatures encore présentes dans le tableau de bord sont comptées. Le délai va du dépôt au premier statut enregistré autre que « Reçue ». La médiane exclut les candidatures pour lesquelles une de ces dates manque.',
  total: 'Candidatures',
  received: 'Au statut « Reçue »',
  measured: 'Candidatures incluses dans la médiane',
  median: 'Délai médian avant le premier changement de statut',
  unavailable: 'Indisponible',
};

export const metricsCopy = {
  fr,
  en: {
    summary: 'Applications by job',
    note: 'Only applications still in the dashboard count. Time runs from submission to the first recorded status other than “Received”. The median excludes applications missing either timestamp.',
    total: 'Applications',
    received: 'Currently marked “Received”',
    measured: 'Applications included in the median',
    median: 'Median time to first status change',
    unavailable: 'Unavailable',
  },
  es: {
    summary: 'Candidaturas por oferta',
    note: 'Solo se cuentan las candidaturas que siguen en el panel. El tiempo se mide desde el envío hasta el primer estado registrado distinto de «Recibida». La mediana excluye las candidaturas en las que falta alguna de estas fechas.',
    total: 'Candidaturas',
    received: 'Con estado «Recibida»',
    measured: 'Candidaturas incluidas en la mediana',
    median: 'Mediana del tiempo hasta el primer cambio de estado',
    unavailable: 'No disponible',
  },
} satisfies Record<Language, typeof fr>;

export function formatDelay(ms: number | null, language: Language): string {
  if (ms === null || !Number.isFinite(ms) || ms < 0) return metricsCopy[language].unavailable;
  const minutes = Math.floor(ms / 60_000);
  if (minutes === 0) return '<1 min';

  const days = Math.floor(minutes / 1440);
  const hours = Math.floor(minutes / 60) % 24;
  const parts = [];
  if (days) parts.push(days.toLocaleString(language + '-CA') + (language === 'fr' ? ' j' : ' d'));
  if (hours) parts.push(hours + ' h');
  if (minutes % 60) parts.push(minutes % 60 + ' min');
  return parts.join(' ');
}
