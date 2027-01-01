import type { Job, ApplicationStatus } from './types';

export type Language = 'fr' | 'en' | 'es';
const locales = { fr: 'fr-CA', en: 'en-CA', es: 'es-CA' };
const index = { fr: 0, en: 1, es: 2 } as const;
type Text = readonly [string, string, string];

const statuses: Record<ApplicationStatus, Text> = {
  received: ['Reçue', 'Received', 'Recibida'], reviewing: ['En cours d’étude', 'Under review', 'En revisión'],
  interview: ['Entrevue envisagée', 'Interview under consideration', 'Posible entrevista'],
  declined: ['Non retenue', 'Not selected', 'No seleccionada'],
};
export const statusLabel = (status: ApplicationStatus, language: Language) => statuses[status][index[language]];
export const when = (date: string | null, language: Language) => date
  ? new Intl.DateTimeFormat(locales[language], { dateStyle: 'medium' }).format(new Date(date)) : '';

// A deadline is a calendar day. Local time zones must not shift it to the previous day.
export function deadlineDate(day: string, language: Language) {
  const date = new Date(day + 'T00:00:00Z');
  return Number.isFinite(date.getTime())
    ? new Intl.DateTimeFormat(locales[language], { dateStyle: 'long', timeZone: 'UTC' }).format(date)
    : '';
}

const torontoCalendar = new Intl.DateTimeFormat('fr-CA', {
  timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit',
});
export function todayInToronto() {
  const parts = Object.fromEntries(torontoCalendar.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  return [parts.year, parts.month, parts.day].join('-');
}

const messages = {
  deadline: ['Dernier jour pour postuler', 'Last day to apply', 'Último día para postular'],
  torontoTime: ['(heure de Toronto)', '(Toronto time)', '(hora de Toronto)'],
  save: ['Ajouter aux favoris', 'Save job', 'Guardar oferta'],
  unsave: ['Retirer des favoris', 'Remove from saved jobs', 'Quitar de favoritos'],
  view: ['Voir l’offre', 'View job', 'Ver oferta'],
  relevance: ['Pertinence', 'Relevance', 'Relevancia'],
  preview: ['Consultation seulement. Les inscriptions et candidatures sont fermées.', 'Read-only access. Registration and applications are closed.', 'Solo consulta. El registro y las candidaturas están cerrados.'],
  portal: ['Accès employeur fermé', 'Employer access is closed', 'Acceso de empleadores cerrado'],
  portalText: ['La création de comptes et la publication d’offres sont désactivées. Vous pouvez consulter les secteurs et enregistrer vos recherches sur cet appareil.', 'Account creation and job posting are disabled. You can browse industries and save searches on this device.', 'No se pueden crear cuentas ni publicar ofertas. Puedes explorar sectores y guardar búsquedas en este dispositivo.'],
  source: ['Code source', 'Source code', 'Código fuente'],
  maxSaved: ['Vous pouvez enregistrer 100 offres par appareil.', 'You can save 100 jobs per device.', 'Puedes guardar 100 ofertas por dispositivo.'],
  criteria: ['Sélectionnez des critères de recherche pour les enregistrer.', 'Choose search criteria to save.', 'Elige los criterios que quieres guardar.'],
  custom: ['Recherche personnalisée', 'Custom search', 'Búsqueda personalizada'],
  saved: ['Recherche enregistrée sur cet appareil.', 'Search saved on this device.', 'Búsqueda guardada en este dispositivo.'],
  copied: ['Lien de recherche copié.', 'Search link copied.', 'Enlace de búsqueda copiado.'],
  manualCopy: ['Copiez ce lien de recherche', 'Copy this search link', 'Copia este enlace de búsqueda'],
  logout: ['Vous êtes déconnecté.', 'You are signed out.', 'Sesión cerrada.'],
  logoutFailed: ['Déconnexion impossible.', 'Could not sign out.', 'No se pudo cerrar la sesión.'],
  registered: ['Compte créé. Vérification de l’entreprise en attente.', 'Account created. Company verification is pending.', 'Cuenta creada. La empresa está pendiente de verificación.'],
  invalid: ['Lien de suivi invalide.', 'Invalid tracking link.', 'Enlace de seguimiento no válido.'],
  expired: ['Statut indisponible ou lien expiré.', 'Status unavailable or link expired.', 'Estado no disponible o enlace caducado.'],
  removed: ['Votre candidature a été retirée.', 'Your application was withdrawn.', 'Se ha retirado tu candidatura.'],
  failed: ['Retrait impossible.', 'Could not withdraw your application.', 'No se pudo retirar la candidatura.'],
  track: ['Suivre ou retirer ma candidature', 'Track or withdraw my application', 'Consultar o retirar mi candidatura'],
  private: ['Gardez votre lien privé. Il donne accès au suivi de votre candidature. Aucun courriel automatique n’est envoyé.', 'Keep your link private. It gives access to your application status. No automatic email is sent.', 'Guarda tu enlace privado. Permite consultar el estado de tu candidatura. No se envía ningún correo automático.'],
  updated: ['Mise à jour du', 'Last updated', 'Última actualización'],
  warning: ['Le retrait efface votre candidature sur EMPLOIDIRECT.CA. Les copies déjà conservées par l’employeur restent en sa possession.', 'Withdrawal deletes your application from EMPLOIDIRECT.CA. Copies already saved by the employer remain with them.', 'El retiro elimina tu candidatura de EMPLOIDIRECT.CA. El empleador conserva las copias que ya haya guardado.'],
  working: ['Retrait en cours…', 'Withdrawing…', 'Retirando…'],
  withdraw: ['Confirmer le retrait', 'Confirm withdrawal', 'Confirmar el retiro'],
  inactive: ['Le retrait est désactivé en lecture seule.', 'Withdrawal is disabled in read-only mode.', 'El retiro está desactivado en modo de solo lectura.'],
  unavailable: ['Cette offre n’est plus disponible.', 'This job is no longer available.', 'Esta oferta ya no está disponible.'],
} as const satisfies Record<string, Text>;
export function message(language: Language, key: keyof typeof messages) { return messages[key][index[language]]; }

export function jobPay(job: Job, language: Language) {
  const i = index[language];
  const hourly = job.salaryUnit === 'hour';
  const unit = hourly ? [' / heure', ' / hour', ' / hora'][i] : job.salaryUnit === 'year'
    ? [' / an', ' / year', ' / año'][i] : [' (période non précisée)', ' (period unspecified)', ' (periodo sin indicar)'][i];
  const fmt = new Intl.NumberFormat(locales[language], {
    style: 'currency', currency: 'CAD', currencyDisplay: language === 'fr' ? 'symbol' : 'code',
    minimumFractionDigits: hourly ? 2 : 0, maximumFractionDigits: hourly ? 2 : 0,
  });
  if (job.salaryMin != null) return fmt.format(job.salaryMin) + (job.salaryMax != null ? ' – ' + fmt.format(job.salaryMax) : '+') + unit;
  return job.salaryMax != null ? ['Jusqu’à ', 'Up to ', 'Hasta '][i] + fmt.format(job.salaryMax) + unit
    : ['Salaire à discuter', 'Salary negotiable', 'Salario a convenir'][i];
}

const errors: Record<string, readonly [string, string]> = {
  'Ce courriel est déjà utilisé.': ['Email already in use.', 'Este correo ya está en uso.'],
  'Identifiants invalides.': ['Invalid email or password.', 'Correo o contraseña incorrectos.'],
  'Connexion requise.': ['Please sign in again.', 'Vuelve a iniciar sesión.'],
  'Trop de tentatives, veuillez réessayer plus tard.': ['Too many attempts. Try again later.', 'Demasiados intentos. Vuelve a intentarlo más tarde.'],
  'Cette offre n’accepte plus de candidatures.': ['This job is closed.', 'Esta oferta está cerrada.'],
  'La date limite de candidature est invalide ou passée.': ['The application deadline is invalid or in the past.', 'La fecha límite de postulación no es válida o ya pasó.'],
  'Connexion au serveur impossible. Veuillez réessayer.': ['Cannot connect. Please retry.', 'No hay conexión. Inténtalo de nuevo.'],
  'Critères de recherche invalides.': ['Check your search filters.', 'Revisa los filtros de búsqueda.'],
  'Candidature introuvable ou déjà retirée.': ['Application missing or already withdrawn.', 'Candidatura no encontrada o ya retirada.'],
  'Veuillez remplir correctement les détails de l’offre.': ['Check the job details and pay range.', 'Revisa los datos y el rango salarial.'],
  'Détails de l’offre invalides.': ['Check the job details and pay range.', 'Revisa los datos y el rango salarial.'],
  'Nom, courriel, message, consentement et lien CV valide requis.': ['Check your name, email, message, consent and any résumé link.', 'Revisa tu nombre, correo, mensaje, consentimiento y enlace al CV si lo incluiste.'],
};
export function errorText(err: unknown, language: Language, fallback: string) {
  if (!(err instanceof Error)) return fallback;
  if (language === 'fr') return err.message || fallback;
  return Object.hasOwn(errors, err.message) ? errors[err.message][language === 'en' ? 0 : 1] : fallback;
}
