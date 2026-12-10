import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, BriefcaseBusiness, Building2, Check, CheckCircle2, ChevronDown, Clock3, FileText, Filter, Globe2, HeartHandshake, Laptop, LockKeyhole, LogOut, Mail, MapPin, Menu, Search, Send, ShieldCheck, SlidersHorizontal, Sparkles, Users, X } from 'lucide-react';
import { api } from './api';
import type { Account, Application, ApplicationStatus, FormJob, Job } from './types';
import { parseSearchCriteria, serializeSearchCriteria, readSavedSearches, writeSavedSearches, type SavedSearch, type SearchCriteria, type SalaryUnit, type SearchSort } from './search-preferences';

type Language = 'fr' | 'en' | 'es';
const languageKey = 'ed-language';
function initialLanguage(): Language {
  try { const saved = localStorage.getItem(languageKey); if (saved === 'fr' || saved === 'en' || saved === 'es') return saved; } catch { /* unavailable */ }
  const browser = navigator.language.toLowerCase().split('-')[0];
  return browser === 'en' || browser === 'es' ? browser : 'fr';
}
const navigationCopy = {
  fr: { language: 'Langue', jobs: 'Trouver un emploi', sectors: 'Explorer les secteurs', employers: 'Pour les employeurs', space: 'Espace employeur', account: 'Mon espace', privacy: 'Confidentialité', help: 'Aide', helpText: 'Recherchez une offre, ouvrez ses détails ou consultez votre espace employeur. Pour suivre ou retirer une candidature, utilisez votre lien privé.', close: 'Fermer', navigationLabel: 'Navigation principale', favorite: 'Voir les favoris', openMenu: 'Ouvrir le menu', closeToast: 'Fermer', safetyTitle: 'Sécurité emploi', safetyText: 'Ne payez jamais pour postuler. Ne transmettez pas de renseignements bancaires ou d’identifiants sensibles dans une candidature. Vérifiez l’entreprise si une offre paraît inhabituelle.' },
  en: { language: 'Language', jobs: 'Find a job', sectors: 'Explore industries', employers: 'For employers', space: 'Employer portal', account: 'My account', privacy: 'Privacy', help: 'Help', helpText: 'Search for a job, open its details or visit the employer portal. To track or withdraw an application, use your private link.', close: 'Close', navigationLabel: 'Main navigation', favorite: 'View saved jobs', openMenu: 'Open menu', closeToast: 'Close', safetyTitle: 'Job safety', safetyText: 'Never pay to apply for a job. Do not include banking details or sensitive credentials in an application. Verify the company when an offer seems unusual.' },
  es: { language: 'Idioma', jobs: 'Buscar empleo', sectors: 'Explorar sectores', employers: 'Para empleadores', space: 'Portal de empleadores', account: 'Mi cuenta', privacy: 'Privacidad', help: 'Ayuda', helpText: 'Busca una oferta, consulta sus detalles o visita el portal de empleadores. Para consultar o retirar una candidatura, usa tu enlace privado.', close: 'Cerrar', navigationLabel: 'Navegación principal', favorite: 'Ver favoritos', openMenu: 'Abrir menú', closeToast: 'Cerrar', safetyTitle: 'Seguridad laboral', safetyText: 'Nunca pagues para postular a un empleo. No incluyas datos bancarios ni credenciales sensibles en una candidatura. Verifica la empresa si una oferta parece inusual.' },
} as const;

const interactionCopy: Record<Language, {
  maxSaved: string; criteriaRequired: string; annualSalary: string; hourlySalary: string; customSearch: string;
  searchSaved: string; linkCopied: string; copyUnavailable: string; signedOut: string; signOutFailed: string
}> = {
  fr: { maxSaved: 'Maximum de 100 offres sauvegardées sur cet appareil.', criteriaRequired: 'Sélectionnez des critères de recherche pour les enregistrer.', annualSalary: 'Salaire annuel', hourlySalary: 'Salaire horaire', customSearch: 'Recherche personnalisée', searchSaved: 'Recherche sauvegardée sur cet appareil, sans courriel.', linkCopied: 'Lien de recherche copié dans le presse-papiers.', copyUnavailable: 'Copie indisponible. Utilisez le partage du navigateur.', signedOut: 'Vous êtes déconnecté.', signOutFailed: 'Déconnexion impossible.' },
  en: { maxSaved: 'You can save up to 100 jobs on this device.', criteriaRequired: 'Select search criteria before saving this search.', annualSalary: 'Annual salary', hourlySalary: 'Hourly wage', customSearch: 'Custom search', searchSaved: 'Search saved on this device. No email was sent.', linkCopied: 'Search link copied to the clipboard.', copyUnavailable: 'Copy is unavailable. Use your browser sharing options.', signedOut: 'You have signed out.', signOutFailed: 'Unable to sign out.' },
  es: { maxSaved: 'Puedes guardar hasta 100 ofertas en este dispositivo.', criteriaRequired: 'Selecciona criterios de búsqueda antes de guardar.', annualSalary: 'Salario anual', hourlySalary: 'Salario por hora', customSearch: 'Búsqueda personalizada', searchSaved: 'Búsqueda guardada en este dispositivo. No se envió ningún correo.', linkCopied: 'Enlace de búsqueda copiado.', copyUnavailable: 'La copia no está disponible. Usa las opciones para compartir del navegador.', signedOut: 'Has cerrado sesión.', signOutFailed: 'No se pudo cerrar la sesión.' }
};

const signupDismissedKey = 'ed-signup-prompt-dismissed';
const registeredEmployerKey = 'ed-registered-employer';
const flowCopy = {
  fr: {
    apply: { title: 'Postuler à cette offre', saved: 'Candidature enregistrée', savedText: 'Votre candidature est disponible dans le tableau de bord de l’employeur. Conservez ce lien privé pour suivre ou retirer votre candidature.', privateLink: 'Lien privé de suivi et retrait', done: 'Terminer', fullName: 'Nom complet', email: 'Adresse courriel', resume: 'Lien vers votre CV', optional: '(facultatif)', resumeHint: 'Un lien partagé et accessible par l’employeur, plutôt qu’un téléversement de fichier.', message: 'Message de présentation', consent: 'J’accepte que mes coordonnées et mon message soient transmis uniquement à l’employeur pour cette candidature.', privacy: 'Confidentialité', sending: 'Envoi en cours…', send: 'Envoyer ma candidature', savedToast: 'Votre candidature a été enregistrée.', unknown: 'Erreur inconnue.' },
    detail: { title: 'Détails de l’offre', pay: 'CAD · rémunération indiquée par l’employeur', about: 'À propos du poste', publicPage: 'Page publique de cette offre', apply: 'Postuler maintenant', blocked: 'Les candidatures sont désactivées dans cette prévisualisation.', published: 'Publiée le' },
    auth: { employer: 'POUR LES ENTREPRISES', headlineA: 'Les bons talents.', headlineB: 'Sans détour.', story: 'Créez vos offres, gérez vos candidatures et gardez le contrôle sur votre recrutement dans un espace unique.', points: ['Un tableau de bord dédié', 'Des candidatures regroupées', 'Des offres publiées après vérification'], label: 'ESPACE EMPLOYEUR', create: 'Créer mon compte', welcome: 'Heureux de vous revoir.', registerInfo: 'Votre entreprise doit être vérifiée avant de publier.', loginInfo: 'Connectez-vous pour gérer vos offres.', name: 'Votre nom', company: 'Entreprise', email: 'Courriel professionnel', password: 'Mot de passe', processing: 'Traitement…', login: 'Se connecter', registered: 'Déjà inscrit ? Se connecter', noAccount: 'Pas de compte ? Inscrire mon entreprise', notice: 'Accès réservé à votre organisation. Vos candidatures ne sont pas visibles par les autres entreprises.', consent: 'Je confirme avoir lu la politique de confidentialité et j’accepte la collecte de ces renseignements uniquement pour créer et administrer mon compte employeur.', privacy: 'Lire la politique', createdSuffix: 'Connectez-vous pour préparer vos offres.', loginOk: 'Connexion réussie.', loginError: 'Erreur de connexion.' },
    signup: { title: 'Inscrivez votre entreprise', text: 'Créez votre espace employeur pour préparer vos offres. La publication reste soumise à la vérification de l’entreprise et du contenu.', cta: 'Créer mon compte employeur', later: 'Plus tard' },
    privacy: {
      back: 'Retour aux offres', eyebrow: 'PROTECTION DES RENSEIGNEMENTS', title: 'Confidentialité', intro: 'EMPLOIDIRECT.CA traite uniquement les renseignements nécessaires aux comptes employeurs et aux candidatures soumises volontairement.',
      responsibleTitle: 'Responsable de la protection', responsible: 'Responsable désigné : Pierre Lévesque. Les coordonnées officielles de contact et le canal de demande doivent être publiés et vérifiés avant toute ouverture commerciale; tant qu’ils ne le sont pas, le verrou commercial doit rester fermé.',
      collectTitle: 'Ce que nous recueillons', collect: 'Employeurs : nom, entreprise, courriel, preuve horodatée du consentement à la politique et empreinte cryptographique du mot de passe. Candidatures : nom, courriel, message et, s’il est fourni, lien vers le CV. Les données de session servent à sécuriser l’accès.',
      whyTitle: 'Finalités et accès', why: 'Une candidature est accessible uniquement au compte de l’employeur ayant publié l’offre concernée. Ces données ne sont pas vendues et ne servent pas au ciblage publicitaire.',
      retentionTitle: 'Conservation et retrait', retention: 'Les candidatures et leur historique de statut sont conservés au maximum 180 jours. Le lien privé remis après l’envoi permet de consulter le statut et de retirer la candidature; ce retrait supprime le dossier stocké sur EMPLOIDIRECT.CA.',
      rightsTitle: 'Vos droits', rights: ['demander l’accès aux renseignements qui vous concernent', 'demander la rectification de renseignements inexacts', 'retirer un consentement lorsque la loi le permet', 'demander la portabilité des renseignements admissibles dans un format technologique structuré', 'porter plainte auprès de la Commission d’accès à l’information du Québec'],
      rightsNote: 'Le retrait d’une candidature est déjà disponible par le lien privé. Le canal officiel pour les autres demandes doit être publié avec les coordonnées vérifiées du responsable avant l’ouverture commerciale.',
      securityTitle: 'Sécurité et limites', security: 'Les mots de passe sont hachés, les sessions utilisent des témoins HTTP-only et l’accès aux candidatures est isolé par employeur. Évitez les renseignements sensibles non nécessaires. Les CV hébergés chez un tiers restent soumis aux conditions de cet hébergeur.'
    }
  },
  en: {
    apply: { title: 'Apply for this job', saved: 'Application saved', savedText: 'Your application is available in the employer dashboard. Keep this private link to track or withdraw your application.', privateLink: 'Private tracking and withdrawal link', done: 'Done', fullName: 'Full name', email: 'Email address', resume: 'Link to your résumé', optional: '(optional)', resumeHint: 'Use a shared link accessible to the employer instead of uploading a file.', message: 'Cover message', consent: 'I agree that my contact details and message may be shared only with the employer for this application.', privacy: 'Privacy', sending: 'Sending…', send: 'Send my application', savedToast: 'Your application has been saved.', unknown: 'Unknown error.' },
    detail: { title: 'Job details', pay: 'CAD · compensation stated by the employer', about: 'About the role', publicPage: 'Public page for this job', apply: 'Apply now', blocked: 'Applications are disabled in this preview.', published: 'Published' },
    auth: { employer: 'FOR EMPLOYERS', headlineA: 'The right talent.', headlineB: 'Directly.', story: 'Create jobs, manage applications and keep control of recruiting in one place.', points: ['A dedicated dashboard', 'Applications in one place', 'Jobs published after verification'], label: 'EMPLOYER PORTAL', create: 'Create my account', welcome: 'Welcome back.', registerInfo: 'Your company must be verified before publishing.', loginInfo: 'Sign in to manage your jobs.', name: 'Your name', company: 'Company', email: 'Work email', password: 'Password', processing: 'Processing…', login: 'Sign in', registered: 'Already registered? Sign in', noAccount: 'No account? Register my company', notice: 'Access is limited to your organization. Your applications are not visible to other companies.', consent: 'I confirm that I have read the privacy policy and consent to collecting this information only to create and administer my employer account.', privacy: 'Read the policy', createdSuffix: 'Sign in to prepare your jobs.', loginOk: 'Signed in successfully.', loginError: 'Sign-in error.' },
    signup: { title: 'Register your company', text: 'Create an employer space to prepare your jobs. Publishing still requires company and content verification.', cta: 'Create my employer account', later: 'Later' },
    privacy: {
      back: 'Back to jobs', eyebrow: 'PRIVACY PROTECTION', title: 'Privacy', intro: 'EMPLOIDIRECT.CA processes only the information needed for employer accounts and applications submitted voluntarily.',
      responsibleTitle: 'Privacy officer', responsible: 'Designated privacy officer: Pierre Lévesque. Official contact details and the request channel must be published and verified before any commercial opening; until then, the commercial lock must remain closed.',
      collectTitle: 'Information we collect', collect: 'Employers: name, company, email, timestamped evidence of privacy-policy consent and a cryptographic password hash. Applications: name, email, message and, when provided, a résumé link. Session data secures account access.',
      whyTitle: 'Purposes and access', why: 'An application is available only to the account of the employer that published the job. We do not sell this information or use applications for advertising targeting.',
      retentionTitle: 'Retention and withdrawal', retention: 'Applications and their status history are kept for no more than 180 days. The private link provided after submission lets you view status and withdraw the application; withdrawal deletes the record stored on EMPLOIDIRECT.CA.',
      rightsTitle: 'Your rights', rights: ['request access to personal information about you', 'request correction of inaccurate information', 'withdraw consent where permitted by law', 'request portability of eligible information in a structured technological format', 'file a complaint with Québec’s Commission d’accès à l’information'],
      rightsNote: 'Application withdrawal is already available through the private link. The official channel for other requests must be published with the verified privacy-officer contact before commercial opening.',
      securityTitle: 'Security and limits', security: 'Passwords are hashed, sessions use HTTP-only cookies and application access is isolated by employer. Avoid unnecessary sensitive information. Résumés hosted by a third party remain subject to that provider’s terms.'
    }
  },
  es: {
    apply: { title: 'Postular a esta oferta', saved: 'Candidatura registrada', savedText: 'Tu candidatura está disponible en el panel del empleador. Conserva este enlace privado para consultar o retirar tu candidatura.', privateLink: 'Enlace privado de seguimiento y retiro', done: 'Terminar', fullName: 'Nombre completo', email: 'Correo electrónico', resume: 'Enlace a tu CV', optional: '(opcional)', resumeHint: 'Usa un enlace compartido accesible para el empleador en lugar de subir un archivo.', message: 'Mensaje de presentación', consent: 'Acepto que mis datos de contacto y mi mensaje se compartan únicamente con el empleador para esta candidatura.', privacy: 'Privacidad', sending: 'Enviando…', send: 'Enviar mi candidatura', savedToast: 'Tu candidatura ha sido registrada.', unknown: 'Error desconocido.' },
    detail: { title: 'Detalles de la oferta', pay: 'CAD · remuneración indicada por el empleador', about: 'Sobre el puesto', publicPage: 'Página pública de esta oferta', apply: 'Postular ahora', blocked: 'Las candidaturas están desactivadas en esta vista previa.', published: 'Publicada' },
    auth: { employer: 'PARA EMPLEADORES', headlineA: 'El talento adecuado.', headlineB: 'Sin rodeos.', story: 'Crea ofertas, gestiona candidaturas y mantén el control de la contratación en un solo espacio.', points: ['Un panel dedicado', 'Candidaturas agrupadas', 'Ofertas publicadas tras verificación'], label: 'PORTAL DEL EMPLEADOR', create: 'Crear mi cuenta', welcome: 'Qué bueno verte de nuevo.', registerInfo: 'Tu empresa debe verificarse antes de publicar.', loginInfo: 'Inicia sesión para gestionar tus ofertas.', name: 'Tu nombre', company: 'Empresa', email: 'Correo profesional', password: 'Contraseña', processing: 'Procesando…', login: 'Iniciar sesión', registered: '¿Ya tienes cuenta? Inicia sesión', noAccount: '¿Sin cuenta? Registrar mi empresa', notice: 'El acceso está reservado a tu organización. Tus candidaturas no son visibles para otras empresas.', consent: 'Confirmo que he leído la política de privacidad y acepto la recopilación de estos datos únicamente para crear y administrar mi cuenta de empleador.', privacy: 'Leer la política', createdSuffix: 'Inicia sesión para preparar tus ofertas.', loginOk: 'Sesión iniciada.', loginError: 'Error de inicio de sesión.' },
    signup: { title: 'Registra tu empresa', text: 'Crea un espacio de empleador para preparar tus ofertas. La publicación sigue sujeta a la verificación de la empresa y del contenido.', cta: 'Crear mi cuenta de empleador', later: 'Más tarde' },
    privacy: {
      back: 'Volver a las ofertas', eyebrow: 'PROTECCIÓN DE DATOS', title: 'Privacidad', intro: 'EMPLOIDIRECT.CA trata únicamente la información necesaria para las cuentas de empleadores y las candidaturas enviadas voluntariamente.',
      responsibleTitle: 'Responsable de privacidad', responsible: 'Responsable designado: Pierre Lévesque. Los datos oficiales de contacto y el canal de solicitudes deben publicarse y verificarse antes de cualquier apertura comercial; hasta entonces, el bloqueo comercial debe permanecer activo.',
      collectTitle: 'Información recopilada', collect: 'Empleadores: nombre, empresa, correo, prueba fechada del consentimiento a la política y huella criptográfica de la contraseña. Candidaturas: nombre, correo, mensaje y, si se proporciona, enlace al CV. Los datos de sesión protegen el acceso.',
      whyTitle: 'Finalidades y acceso', why: 'Una candidatura solo es accesible para la cuenta del empleador que publicó la oferta. No vendemos estos datos ni usamos candidaturas para publicidad dirigida.',
      retentionTitle: 'Conservación y retiro', retention: 'Las candidaturas y su historial se conservan como máximo 180 días. El enlace privado permite consultar el estado y retirar la candidatura; el retiro elimina el registro almacenado en EMPLOIDIRECT.CA.',
      rightsTitle: 'Tus derechos', rights: ['solicitar acceso a tus datos personales', 'solicitar la rectificación de datos inexactos', 'retirar el consentimiento cuando la ley lo permita', 'solicitar la portabilidad de datos elegibles en un formato tecnológico estructurado', 'presentar una queja ante la Commission d’accès à l’information du Québec'],
      rightsNote: 'El retiro de una candidatura ya está disponible mediante el enlace privado. El canal oficial para las demás solicitudes debe publicarse con los datos verificados del responsable antes de la apertura comercial.',
      securityTitle: 'Seguridad y límites', security: 'Las contraseñas se almacenan con hash, las sesiones usan cookies HTTP-only y el acceso a candidaturas se aísla por empleador. Evita datos sensibles innecesarios. Los CV alojados por terceros están sujetos a sus condiciones.'
    }
  }
} as const;

const PREVIEW_ONLY = import.meta.env.VITE_PREVIEW_ONLY === 'true';
const homeCopy = {
  fr: {
    kicker: 'LE BON EMPLOI, AU BON MOMENT', titleA: 'Votre prochaine', titleB: 'opportunité', titleC: 'commence ici',
    intro: 'Une recherche simple. Des contacts directs. Des possibilités à votre mesure, partout au Québec et au Canada.',
    what: 'QUEL POSTE ?', whatHint: 'Titre, compétence, entreprise...', where: 'OÙ ?', whereHint: 'Ville, province...', search: 'Rechercher',
    extras: ['Candidature directe', 'Recherche sans frais', 'Publication après approbation d’entreprise'],
    floatA: 'De nouvelles portes', floatAText: 'Pour votre carrière', floatB: 'Un lien direct', floatBText: 'Entre talents et entreprises',
    strip: 'UNE PLATEFORME PLUS SIMPLE', stripText: 'Moins d’étapes. Plus de possibilités.', browse: 'Parcourir les offres',
    sectorsEyebrow: 'VOTRE AVENIR, VOTRE DOMAINE', sectorsTitle: 'Explorez selon', sectorsEm: 'vos ambitions.', sectorsText: 'Des possibilités dans les secteurs qui façonnent notre économie.',
    jobsEyebrow: 'LES OPPORTUNITÉS', jobsTitle: 'Un poste pour', jobsEm: 'vous.', jobsText: 'Explorez les postes publiés directement par des employeurs.',
    refine: 'Affiner la recherche', clear: 'Effacer', sector: 'Secteur d’activité', allSectors: 'Tous les secteurs', contract: 'Type de contrat', allContracts: 'Tous les contrats', workMode: 'Mode de travail', allModes: 'Tous les modes',
    pay: 'Rémunération', payUnit: 'Unité de rémunération', allPay: 'Toutes les rémunérations', yearly: 'Salaire annuel déclaré', hourly: 'Salaire horaire déclaré',
    minimum: 'Minimum annoncé (CAD)', minimumHint: 'Filtre uniquement les offres dont le minimum déclaré atteint ce montant. Les anciennes offres sans unité ne sont pas comparées.',
    posted: 'Offres publiées', allDates: 'Toutes les dates', last7: '7 derniers jours', last30: '30 derniers jours', savedJobs: 'Offres sauvegardées',
    mySearches: 'Mes recherches', saveCriteria: 'Enregistrer ces critères', copyLink: 'Copier le lien partageable', removeSearch: 'Effacer la recherche', localOnly: 'Conservées uniquement sur cet appareil, sans alerte courriel ni envoi automatique.',
    calloutTitle: 'Votre prochain chapitre commence ici.', calloutText: 'Trouvez le poste qui vous ressemble et contactez l’employeur.', allJobs: 'Voir toutes les offres',
    loading: 'Recherche en cours…', count: (n: number) => `${n} offre${n !== 1 ? 's' : ''}`, matching: 'correspondant à votre recherche',
    sort: 'Trier', sortLabel: 'Trier les offres', recent: 'Plus récentes', salaryDesc: 'Salaire décroissant', salaryAsc: 'Salaire croissant',
    loadFailed: 'Impossible de charger les offres.', retry: 'Réessayer',
    emptySaved: 'Aucune offre sauvegardée dans ces résultats', emptySavedText: 'Sauvegardez des offres avec l’icône de marque-page, puis retrouvez-les ici.',
    emptyFirst: 'Les premières offres arrivent bientôt', emptyFirstText: 'Les entreprises préparent leurs annonces. Revenez consulter les nouvelles opportunités prochainement.',
    emptyNone: 'Aucune offre ne correspond à ces critères', emptyNoneText: 'Essayez une autre ville, un autre secteur ou des critères moins précis.', resetFilters: 'Réinitialiser les filtres',
    previous: 'Précédent', next: 'Suivant', pageOf: (page: number, pages: number) => `Page ${page} de ${pages}`,
    ctaEyebrow: 'VOUS RECRUTEZ ?', ctaTitleA: 'Les meilleurs talents', ctaTitleB: 'n’attendent', ctaEm: 'pas.', ctaText: 'Diffusez vos offres et recevez les candidatures dans votre propre espace, sans intermédiaire inutile.', ctaButton: 'Je recrute des talents',
    footerA: 'L’emploi, sans détour.', footerB: 'Une connexion plus directe entre les talents et les entreprises.', explore: 'Explorer', jobOffers: 'Offres d’emploi', information: 'Informations',
    badge: 'Des échanges directs', badgeText: 'Vos données restent propres à chaque entreprise.', rights: 'Tous droits réservés.', initiative: 'Une initiative de GROUPE TAKATAK.',
    offline: 'Le serveur n’est pas disponible. Les inscriptions et candidatures sont temporairement désactivées.'
  },
  en: {
    kicker: 'THE RIGHT JOB, AT THE RIGHT TIME', titleA: 'Your next', titleB: 'opportunity', titleC: 'starts here',
    intro: 'A simple search. Direct contacts. Opportunities that fit you, across Québec and Canada.',
    what: 'WHAT JOB?', whatHint: 'Title, skill, company...', where: 'WHERE?', whereHint: 'City, province...', search: 'Search',
    extras: ['Apply directly', 'Free job search', 'Jobs published after company approval'],
    floatA: 'New doors', floatAText: 'For your career', floatB: 'A direct link', floatBText: 'Between talent and employers',
    strip: 'A SIMPLER PLATFORM', stripText: 'Fewer steps. More possibilities.', browse: 'Browse jobs',
    sectorsEyebrow: 'YOUR FUTURE, YOUR FIELD', sectorsTitle: 'Explore by', sectorsEm: 'your ambitions.', sectorsText: 'Opportunities in the industries shaping our economy.',
    jobsEyebrow: 'OPPORTUNITIES', jobsTitle: 'A job for', jobsEm: 'you.', jobsText: 'Explore jobs posted directly by employers.',
    refine: 'Refine your search', clear: 'Clear', sector: 'Industry', allSectors: 'All industries', contract: 'Contract type', allContracts: 'All contract types', workMode: 'Work arrangement', allModes: 'All arrangements',
    pay: 'Pay', payUnit: 'Pay unit', allPay: 'All pay types', yearly: 'Declared annual salary', hourly: 'Declared hourly wage',
    minimum: 'Advertised minimum (CAD)', minimumHint: 'Only shows jobs whose declared minimum reaches this amount. Older jobs without a pay unit are not compared.',
    posted: 'Date posted', allDates: 'Any date', last7: 'Last 7 days', last30: 'Last 30 days', savedJobs: 'Saved jobs',
    mySearches: 'My searches', saveCriteria: 'Save these criteria', copyLink: 'Copy shareable link', removeSearch: 'Delete search', localOnly: 'Stored only on this device, with no email alert or automatic sending.',
    calloutTitle: 'Your next chapter starts here.', calloutText: 'Find the job that suits you and contact the employer.', allJobs: 'See all jobs',
    loading: 'Searching…', count: (n: number) => `${n} job${n !== 1 ? 's' : ''}`, matching: 'matching your search',
    sort: 'Sort', sortLabel: 'Sort jobs', recent: 'Most recent', salaryDesc: 'Highest salary', salaryAsc: 'Lowest salary',
    loadFailed: 'Unable to load jobs.', retry: 'Try again',
    emptySaved: 'No saved jobs in these results', emptySavedText: 'Save jobs with the bookmark icon, then find them here.',
    emptyFirst: 'The first jobs are coming soon', emptyFirstText: 'Companies are preparing their postings. Check back soon for new opportunities.',
    emptyNone: 'No jobs match these criteria', emptyNoneText: 'Try another city, another industry or broader criteria.', resetFilters: 'Reset filters',
    previous: 'Previous', next: 'Next', pageOf: (page: number, pages: number) => `Page ${page} of ${pages}`,
    ctaEyebrow: 'HIRING?', ctaTitleA: 'Top talent', ctaTitleB: 'doesn’t', ctaEm: 'wait.', ctaText: 'Post your jobs and receive applications in your own space, without unnecessary intermediaries.', ctaButton: 'I’m hiring',
    footerA: 'Jobs, directly.', footerB: 'A more direct connection between talent and employers.', explore: 'Explore', jobOffers: 'Jobs', information: 'Information',
    badge: 'Direct exchanges', badgeText: 'Your data stays specific to each company.', rights: 'All rights reserved.', initiative: 'An initiative of GROUPE TAKATAK.',
    offline: 'The server is unavailable. Registrations and applications are temporarily disabled.'
  },
  es: {
    kicker: 'EL EMPLEO ADECUADO, EN EL MOMENTO ADECUADO', titleA: 'Tu próxima', titleB: 'oportunidad', titleC: 'empieza aquí',
    intro: 'Una búsqueda sencilla. Contactos directos. Oportunidades a tu medida, en todo Quebec y Canadá.',
    what: '¿QUÉ PUESTO?', whatHint: 'Puesto, competencia, empresa...', where: '¿DÓNDE?', whereHint: 'Ciudad, provincia...', search: 'Buscar',
    extras: ['Postulación directa', 'Búsqueda gratuita', 'Publicación tras aprobación de la empresa'],
    floatA: 'Nuevas puertas', floatAText: 'Para tu carrera', floatB: 'Un vínculo directo', floatBText: 'Entre talentos y empresas',
    strip: 'UNA PLATAFORMA MÁS SENCILLA', stripText: 'Menos pasos. Más posibilidades.', browse: 'Ver las ofertas',
    sectorsEyebrow: 'TU FUTURO, TU ÁMBITO', sectorsTitle: 'Explora según', sectorsEm: 'tus ambiciones.', sectorsText: 'Oportunidades en los sectores que impulsan nuestra economía.',
    jobsEyebrow: 'OPORTUNIDADES', jobsTitle: 'Un puesto para', jobsEm: 'ti.', jobsText: 'Explora los puestos publicados directamente por empleadores.',
    refine: 'Afinar la búsqueda', clear: 'Borrar', sector: 'Sector de actividad', allSectors: 'Todos los sectores', contract: 'Tipo de contrato', allContracts: 'Todos los contratos', workMode: 'Modalidad de trabajo', allModes: 'Todas las modalidades',
    pay: 'Remuneración', payUnit: 'Unidad de remuneración', allPay: 'Todas las remuneraciones', yearly: 'Salario anual declarado', hourly: 'Salario por hora declarado',
    minimum: 'Mínimo anunciado (CAD)', minimumHint: 'Solo muestra las ofertas cuyo mínimo declarado alcanza este monto. Las ofertas antiguas sin unidad no se comparan.',
    posted: 'Fecha de publicación', allDates: 'Todas las fechas', last7: 'Últimos 7 días', last30: 'Últimos 30 días', savedJobs: 'Ofertas guardadas',
    mySearches: 'Mis búsquedas', saveCriteria: 'Guardar estos criterios', copyLink: 'Copiar el enlace para compartir', removeSearch: 'Borrar la búsqueda', localOnly: 'Guardadas solo en este dispositivo, sin alertas por correo ni envíos automáticos.',
    calloutTitle: 'Tu próximo capítulo empieza aquí.', calloutText: 'Encuentra el puesto que va contigo y contacta al empleador.', allJobs: 'Ver todas las ofertas',
    loading: 'Buscando…', count: (n: number) => `${n} oferta${n !== 1 ? 's' : ''}`, matching: 'que coinciden con tu búsqueda',
    sort: 'Ordenar', sortLabel: 'Ordenar las ofertas', recent: 'Más recientes', salaryDesc: 'Salario más alto', salaryAsc: 'Salario más bajo',
    loadFailed: 'No se pudieron cargar las ofertas.', retry: 'Reintentar',
    emptySaved: 'No hay ofertas guardadas en estos resultados', emptySavedText: 'Guarda ofertas con el icono de marcador y encuéntralas aquí.',
    emptyFirst: 'Las primeras ofertas llegarán pronto', emptyFirstText: 'Las empresas están preparando sus anuncios. Vuelve pronto para ver nuevas oportunidades.',
    emptyNone: 'Ninguna oferta coincide con estos criterios', emptyNoneText: 'Prueba otra ciudad, otro sector o criterios menos precisos.', resetFilters: 'Restablecer los filtros',
    previous: 'Anterior', next: 'Siguiente', pageOf: (page: number, pages: number) => `Página ${page} de ${pages}`,
    ctaEyebrow: '¿ESTÁS CONTRATANDO?', ctaTitleA: 'El mejor talento', ctaTitleB: 'no', ctaEm: 'espera.', ctaText: 'Publica tus ofertas y recibe las candidaturas en tu propio espacio, sin intermediarios innecesarios.', ctaButton: 'Quiero contratar talento',
    footerA: 'El empleo, sin rodeos.', footerB: 'Una conexión más directa entre talentos y empresas.', explore: 'Explorar', jobOffers: 'Ofertas de empleo', information: 'Información',
    badge: 'Intercambios directos', badgeText: 'Tus datos se mantienen propios de cada empresa.', rights: 'Todos los derechos reservados.', initiative: 'Una iniciativa de GROUPE TAKATAK.',
    offline: 'El servidor no está disponible. Los registros y las candidaturas están desactivados temporalmente.'
  }
} as const;
const categories = ['Tous les secteurs', 'Technologie', 'Administration', 'Santé', 'Construction', 'Vente', 'Transport', 'Restauration', 'Éducation', 'Autre'];
const types = ['Tous les contrats', 'Temps plein', 'Temps partiel', 'Contrat', 'Stage', 'Temporaire'];
const modes = ['Tous les modes', 'Sur place', 'Hybride', 'Télétravail'];
type CatalogGroup = 'categories' | 'types' | 'modes';
const catalogLabels: Record<Language, Record<CatalogGroup, Record<string, string>>> = {
  fr: {
    categories: { 'Tous les secteurs': 'Tous les secteurs', Technologie: 'Technologie', Administration: 'Administration', Santé: 'Santé', Construction: 'Construction', Vente: 'Vente', Transport: 'Transport', Restauration: 'Restauration', Éducation: 'Éducation', Autre: 'Autre' },
    types: { 'Tous les contrats': 'Tous les contrats', 'Temps plein': 'Temps plein', 'Temps partiel': 'Temps partiel', Contrat: 'Contrat', Stage: 'Stage', Temporaire: 'Temporaire' },
    modes: { 'Tous les modes': 'Tous les modes', 'Sur place': 'Sur place', Hybride: 'Hybride', Télétravail: 'Télétravail' }
  },
  en: {
    categories: { 'Tous les secteurs': 'All industries', Technologie: 'Technology', Administration: 'Administration', Santé: 'Healthcare', Construction: 'Construction', Vente: 'Sales', Transport: 'Transportation', Restauration: 'Food service', Éducation: 'Education', Autre: 'Other' },
    types: { 'Tous les contrats': 'All contract types', 'Temps plein': 'Full-time', 'Temps partiel': 'Part-time', Contrat: 'Contract', Stage: 'Internship', Temporaire: 'Temporary' },
    modes: { 'Tous les modes': 'All work arrangements', 'Sur place': 'On-site', Hybride: 'Hybrid', Télétravail: 'Remote' }
  },
  es: {
    categories: { 'Tous les secteurs': 'Todos los sectores', Technologie: 'Tecnología', Administration: 'Administración', Santé: 'Salud', Construction: 'Construcción', Vente: 'Ventas', Transport: 'Transporte', Restauration: 'Hostelería', Éducation: 'Educación', Autre: 'Otro' },
    types: { 'Tous les contrats': 'Todos los contratos', 'Temps plein': 'Tiempo completo', 'Temps partiel': 'Tiempo parcial', Contrat: 'Contrato', Stage: 'Prácticas', Temporaire: 'Temporal' },
    modes: { 'Tous les modes': 'Todas las modalidades', 'Sur place': 'Presencial', Hybride: 'Híbrido', Télétravail: 'A distancia' }
  }
};
function catalogLabel(group: CatalogGroup, value: string, language: Language) {
  return catalogLabels[language][group][value] || value;
}
const sectorNotes: Record<string, Record<Language, string>> = {
  Technologie: { fr: 'Numérique & innovation', en: 'Digital & innovation', es: 'Tecnología e innovación' },
  Santé: { fr: 'Soins & services', en: 'Care & services', es: 'Salud y servicios' },
  Administration: { fr: 'Bureaux & gestion', en: 'Office & operations', es: 'Oficinas y gestión' },
  Construction: { fr: 'Métiers & chantiers', en: 'Trades & job sites', es: 'Oficios y obras' }
};
const jobCardCopy: Record<Language, { saved: string; save: string; published: string; open: string }> = {
  fr: { saved: 'Retirer des favoris', save: 'Ajouter aux favoris', published: 'Publié le', open: 'Voir l’offre' },
  en: { saved: 'Remove from saved jobs', save: 'Save job', published: 'Posted', open: 'View job' },
  es: { saved: 'Quitar de guardados', save: 'Guardar oferta', published: 'Publicada', open: 'Ver oferta' }
};
const dashboardCopy = {
  fr: {
    dashboard: 'TABLEAU DE BORD ENTREPRISE', greeting: 'Bonjour', subtitle: 'Gérez vos recrutements au même endroit.', logout: 'Déconnexion',
    reviewTitle: 'Vérification de votre entreprise en cours', reviewBody: 'Vous pouvez préparer vos offres dès maintenant. La publication exige une vérification de l’entreprise et une validation du contenu de chaque annonce.',
    jobsCreated: 'Offres créées', jobsLive: 'Offres en ligne', applicationsReceived: 'Candidatures reçues', jobsTab: 'Mes offres', applicationsTab: 'Candidatures',
    createJob: 'Créer une offre', emptyJobsTitle: 'Votre prochaine embauche commence ici', emptyJobsText: 'Créez votre première offre. Elle restera un brouillon jusqu’à sa publication.', createFirstJob: 'Créer ma première offre',
    emptyApplicationsTitle: 'Pas encore de candidatures', emptyApplicationsText: 'Les candidatures reçues pour vos offres publiées apparaîtront ici.',
    online: 'En ligne', approved: 'Approuvée', needsChanges: 'À corriger', inReview: 'En vérification', edit: 'Modifier', remove: 'Retirer', publish: 'Publier', archivedJob: 'Offre archivée',
    applicationTracking: 'Suivi de candidature', viewResume: 'Consulter le CV', editJob: 'Modifier l’offre', newJob: 'Nouvelle offre d’emploi',
    jobTitle: 'Intitulé du poste', city: 'Ville ou région', industry: 'Secteur', contract: 'Type de contrat', arrangement: 'Mode de travail',
    payUnit: 'Unité de rémunération (obligatoire si un salaire est indiqué)', noPayUnit: 'Aucune unité précisée', hourly: 'Dollar canadien par heure', annual: 'Dollar canadien par année',
    salaryMin: 'Salaire minimum (CAD)', salaryMax: 'Salaire maximum (CAD)', description: 'Description détaillée', descriptionHint: 'Responsabilités, qualifications, avantages, horaires…',
    skills: 'Compétences (séparées par des virgules)', skillsHint: 'Gestion, Excel, Communication',
    editWarning: 'Une modification remet l’offre à l’état brouillon et nécessite une nouvelle vérification de son contenu.',
    saving: 'Enregistrement…', saveDraft: 'Enregistrer le brouillon', savedDraft: 'Offre enregistrée en brouillon.', saveFailed: 'Enregistrement impossible.', loadFailed: 'Erreur de chargement.',
    jobPublished: 'Offre publiée.', jobUnpublished: 'Offre retirée.', statusUpdatedNoEmail: 'Statut mis à jour dans l’espace privé. Aucun courriel envoyé.'
  },
  en: {
    dashboard: 'EMPLOYER DASHBOARD', greeting: 'Hello', subtitle: 'Manage your recruitment in one place.', logout: 'Sign out',
    reviewTitle: 'Your company is being verified', reviewBody: 'You can prepare job postings now. Publishing requires company verification and content approval for each posting.',
    jobsCreated: 'Jobs created', jobsLive: 'Published jobs', applicationsReceived: 'Applications received', jobsTab: 'My jobs', applicationsTab: 'Applications',
    createJob: 'Create a job', emptyJobsTitle: 'Your next hire starts here', emptyJobsText: 'Create your first job. It will remain a draft until it is approved for publication.', createFirstJob: 'Create my first job',
    emptyApplicationsTitle: 'No applications yet', emptyApplicationsText: 'Applications received for your published jobs will appear here.',
    online: 'Published', approved: 'Approved', needsChanges: 'Changes requested', inReview: 'Under review', edit: 'Edit', remove: 'Remove', publish: 'Publish', archivedJob: 'Archived job',
    applicationTracking: 'Application status', viewResume: 'View résumé', editJob: 'Edit job', newJob: 'New job posting',
    jobTitle: 'Job title', city: 'City or region', industry: 'Industry', contract: 'Contract type', arrangement: 'Work arrangement',
    payUnit: 'Pay unit (required when a salary is provided)', noPayUnit: 'No unit specified', hourly: 'Canadian dollars per hour', annual: 'Canadian dollars per year',
    salaryMin: 'Minimum salary (CAD)', salaryMax: 'Maximum salary (CAD)', description: 'Detailed description', descriptionHint: 'Responsibilities, qualifications, benefits, schedule…',
    skills: 'Skills (comma-separated)', skillsHint: 'Operations, Excel, Communication',
    editWarning: 'Editing returns the job to draft status and requires its content to be reviewed again.',
    saving: 'Saving…', saveDraft: 'Save draft', savedDraft: 'Job saved as a draft.', saveFailed: 'Unable to save the job.', loadFailed: 'Unable to load dashboard data.',
    jobPublished: 'Job published.', jobUnpublished: 'Job removed.', statusUpdatedNoEmail: 'Application status updated in the private dashboard. No email was sent.'
  },
  es: {
    dashboard: 'PANEL DEL EMPLEADOR', greeting: 'Hola', subtitle: 'Gestiona tus contrataciones en un solo lugar.', logout: 'Cerrar sesión',
    reviewTitle: 'Tu empresa está siendo verificada', reviewBody: 'Ya puedes preparar ofertas. Para publicar, es necesario verificar la empresa y aprobar el contenido de cada anuncio.',
    jobsCreated: 'Ofertas creadas', jobsLive: 'Ofertas publicadas', applicationsReceived: 'Candidaturas recibidas', jobsTab: 'Mis ofertas', applicationsTab: 'Candidaturas',
    createJob: 'Crear una oferta', emptyJobsTitle: 'Tu próxima contratación empieza aquí', emptyJobsText: 'Crea tu primera oferta. Permanecerá como borrador hasta que se apruebe su publicación.', createFirstJob: 'Crear mi primera oferta',
    emptyApplicationsTitle: 'Todavía no hay candidaturas', emptyApplicationsText: 'Aquí aparecerán las candidaturas recibidas para tus ofertas publicadas.',
    online: 'Publicada', approved: 'Aprobada', needsChanges: 'Requiere cambios', inReview: 'En revisión', edit: 'Editar', remove: 'Retirar', publish: 'Publicar', archivedJob: 'Oferta archivada',
    applicationTracking: 'Seguimiento de candidatura', viewResume: 'Ver CV', editJob: 'Editar oferta', newJob: 'Nueva oferta de empleo',
    jobTitle: 'Nombre del puesto', city: 'Ciudad o región', industry: 'Sector', contract: 'Tipo de contrato', arrangement: 'Modalidad de trabajo',
    payUnit: 'Unidad salarial (obligatoria si se indica un salario)', noPayUnit: 'Sin unidad especificada', hourly: 'Dólares canadienses por hora', annual: 'Dólares canadienses por año',
    salaryMin: 'Salario mínimo (CAD)', salaryMax: 'Salario máximo (CAD)', description: 'Descripción detallada', descriptionHint: 'Responsabilidades, requisitos, beneficios, horario…',
    skills: 'Competencias (separadas por comas)', skillsHint: 'Gestión, Excel, Comunicación',
    editWarning: 'Al editar, la oferta vuelve al estado de borrador y requiere una nueva revisión del contenido.',
    saving: 'Guardando…', saveDraft: 'Guardar borrador', savedDraft: 'Oferta guardada como borrador.', saveFailed: 'No se pudo guardar la oferta.', loadFailed: 'No se pudieron cargar los datos del panel.',
    jobPublished: 'Oferta publicada.', jobUnpublished: 'Oferta retirada.', statusUpdatedNoEmail: 'Estado actualizado en el panel privado. No se envió ningún correo.'
  }
} as const;
const withdrawCopy: Record<Language, { title: string; intro: string; status: string; unavailable: string; withdrawn: string; withdraw: string; withdrawing: string; back: string; invalid: string; lastUpdated: string; retainedCopy: string }> = {
  fr: { title: 'Suivre ou retirer ma candidature', intro: 'Seul votre lien privé permet de consulter le statut de votre dossier. Le jeton reste dans le fragment privé après le symbole # et n’est pas envoyé au serveur pendant la navigation. Aucun courriel automatique n’est envoyé.', status: 'Suivi de candidature', unavailable: 'Statut indisponible ou lien expiré.', withdrawn: 'Votre candidature a été retirée de la plateforme.', withdraw: 'Confirmer le retrait', withdrawing: 'Retrait en cours…', back: 'Retour aux offres', invalid: 'Lien de suivi invalide.', lastUpdated: 'Dernière mise à jour :', retainedCopy: 'Le retrait supprime les renseignements stockés sur EMPLOIDIRECT.CA. Il ne peut pas annuler une copie déjà consultée ou conservée par l’employeur.' },
  en: { title: 'Track or withdraw my application', intro: 'Only your private link lets you view your application status. The token stays in the private URL fragment after # and is not sent to the server during navigation. No automatic email is sent.', status: 'Application status', unavailable: 'Status unavailable or link expired.', withdrawn: 'Your application has been withdrawn from the platform.', withdraw: 'Confirm withdrawal', withdrawing: 'Withdrawing…', back: 'Back to jobs', invalid: 'Invalid tracking link.', lastUpdated: 'Last updated:', retainedCopy: 'Withdrawal deletes the application information stored on EMPLOIDIRECT.CA. It cannot remove a copy already viewed or retained by the employer.' },
  es: { title: 'Consultar o retirar mi candidatura', intro: 'Solo tu enlace privado permite consultar el estado de tu candidatura. El token permanece en el fragmento privado después de # y no se envía al servidor durante la navegación. No se envían correos automáticos.', status: 'Estado de la candidatura', unavailable: 'Estado no disponible o enlace caducado.', withdrawn: 'Tu candidatura se ha retirado de la plataforma.', withdraw: 'Confirmar el retiro', withdrawing: 'Retirando…', back: 'Volver a las ofertas', invalid: 'Enlace de seguimiento no válido.', lastUpdated: 'Última actualización:', retainedCopy: 'El retiro elimina los datos de la candidatura almacenados en EMPLOIDIRECT.CA. No puede eliminar una copia que el empleador ya haya consultado o conservado.' }
};
const previewCopy: Record<Language, { banner: string; source: string; portalEyebrow: string; portalTitle: string; portalText: string; explore: string; home: string }> = {
  fr: { banner: 'Prévisualisation technique — aucune candidature ni inscription acceptée.', source: 'Code source', portalEyebrow: 'MODE APERÇU', portalTitle: 'Votre espace employeur arrive.', portalText: 'Cette prévisualisation permet de découvrir la plateforme. Les comptes, publications et candidatures seront activés uniquement sur un hébergement de production avec stockage persistant et configuration de sécurité validée.', explore: 'Explorer la plateforme', home: 'EMPLOIDIRECT.CA — accueil' },
  en: { banner: 'Technical preview — applications and registrations are disabled.', source: 'Source code', portalEyebrow: 'PREVIEW MODE', portalTitle: 'Your employer portal is coming.', portalText: 'This preview lets you explore the platform. Accounts, job publishing and applications will only be enabled on production hosting with persistent storage and validated security settings.', explore: 'Explore the platform', home: 'EMPLOIDIRECT.CA — home' },
  es: { banner: 'Vista previa técnica: las candidaturas y los registros están desactivados.', source: 'Código fuente', portalEyebrow: 'MODO DE VISTA PREVIA', portalTitle: 'Tu panel de empleador estará disponible pronto.', portalText: 'Esta vista previa permite conocer la plataforma. Las cuentas, publicaciones y candidaturas solo se activarán en un alojamiento de producción con almacenamiento persistente y configuración de seguridad validada.', explore: 'Explorar la plataforma', home: 'EMPLOIDIRECT.CA — inicio' }
};
const categoryCards = [
  { name: 'Technologie', icon: Laptop },
  { name: 'Santé', icon: HeartHandshake },
  { name: 'Administration', icon: FileText },
  { name: 'Construction', icon: Building2 },
];
const initialForm: FormJob = { title: '', location: '', category: 'Technologie', type: 'Temps plein', mode: 'Sur place', description: '', salaryMin: null, salaryMax: null, salaryUnit: null, tags: [] };
const localeFor: Record<Language, string> = { fr: 'fr-CA', en: 'en-CA', es: 'es-ES' };
const money = (value: number, unit?: Job['salaryUnit'], language: Language = 'fr') => new Intl.NumberFormat(localeFor[language], { style: 'currency', currency: 'CAD', minimumFractionDigits: unit === 'hour' ? 2 : 0, maximumFractionDigits: unit === 'hour' ? 2 : 0 }).format(value);
const when = (date: string | null, language: Language = 'fr') => date ? new Intl.DateTimeFormat(localeFor[language], { dateStyle: 'medium' }).format(new Date(date)) : '';
const applicationStatusLabels: Record<Language, Record<ApplicationStatus, string>> = {
  fr: { received: 'Reçue', reviewing: 'En cours d’étude', interview: 'Entrevue envisagée', declined: 'Non retenue' },
  en: { received: 'Received', reviewing: 'In review', interview: 'Interview planned', declined: 'Declined' },
  es: { received: 'Recibida', reviewing: 'En revisión', interview: 'Entrevista prevista', declined: 'No seleccionada' }
};
const payUnitLabel = (job: Job, language: Language) => {
  if (language === 'en') return job.salaryUnit === 'hour' ? ' / hour' : job.salaryUnit === 'year' ? ' / year' : ' (period not specified)';
  if (language === 'es') return job.salaryUnit === 'hour' ? ' / hora' : job.salaryUnit === 'year' ? ' / año' : ' (periodo no especificado)';
  return job.salaryUnit === 'hour' ? ' / heure' : job.salaryUnit === 'year' ? ' / an' : ' (période non précisée)';
};
const jobPay = (job: Job, language: Language) => {
  const low = job.salaryMin != null ? money(job.salaryMin, job.salaryUnit, language) : '';
  const high = job.salaryMax != null ? money(job.salaryMax, job.salaryUnit, language) : '';
  const andUp = language === 'en' ? ' and up' : language === 'es' ? ' o más' : ' et +';
  const upTo = language === 'en' ? 'Up to ' : language === 'es' ? 'Hasta ' : 'Jusqu’à ';
  const discuss = language === 'en' ? 'Salary negotiable' : language === 'es' ? 'Salario a convenir' : 'Salaire à discuter';
  return job.salaryMin != null
    ? `${low}${job.salaryMax != null ? ` – ${high}` : andUp}${payUnitLabel(job, language)}`
    : job.salaryMax != null ? `${upTo}${high}${payUnitLabel(job, language)}` : discuss;
};

function IconBrand() {
  return <span className="brandmark"><span className="mark"><span /><span /><span /></span><span className="brandword">EMPLOI<span>DIRECT</span><small>.CA</small></span></span>;
}
function ActionButton({ children, onClick, variant = 'primary', type = 'button', disabled = false }: { children: ReactNode; onClick?: () => void; variant?: 'primary' | 'secondary' | 'line'; type?: 'button' | 'submit'; disabled?: boolean }) {
  return <button className={`btn btn-${variant}`} onClick={onClick} type={type} disabled={disabled}>{children}</button>;
}
function Pill({ children }: { children: ReactNode }) { return <span className="pill">{children}</span>; }
function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return <div className="empty"><div className="empty-icon"><Search size={30} /></div><h3>{title}</h3><p>{text}</p>{children}</div>;
}
function Modal({ children, onClose, title, closeText = 'Fermer' }: { children: ReactNode; onClose: () => void; title: string; closeText?: string }) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    const dialog = dialogRef.current;
    const focusable = () => Array.from(dialog?.querySelectorAll<HTMLElement>(
      'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
    ) || []).filter(el => el.getClientRects().length > 0);
    const first = focusable()[0];
    (first || dialog)?.focus();
    const keydown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); return; }
      if (e.key !== 'Tab') return;
      const items = focusable();
      if (items.length === 0) { e.preventDefault(); dialog?.focus(); return; }
      const start = items[0], end = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === start || document.activeElement === dialog)) {
        e.preventDefault(); end.focus();
      } else if (!e.shiftKey && document.activeElement === end) {
        e.preventDefault(); start.focus();
      }
    };
    window.addEventListener('keydown', keydown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', keydown);
      previousFocus?.focus();
    };
  }, []);
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <section ref={dialogRef} tabIndex={-1} className="modal" role="dialog" aria-modal="true" aria-label={title}>
      <div className="modal-top"><strong>{title}</strong><button type="button" onClick={onClose} className="icon-button" aria-label={closeText}><X size={20} /></button></div>
      <div className="modal-body">{children}</div>
    </section>
  </div>;
}
function JobCard({ job, saved, toggleSave, open, language }: { job: Job; saved: boolean; toggleSave: () => void; open: () => void; language: Language }) {
  const c = jobCardCopy[language];
  return <article className="job-card">
    <div className="job-head"><div className="company-icon">{job.company.slice(0, 1).toLocaleUpperCase(localeFor[language])}</div><div className="job-head-main"><span className="job-company">{job.company}</span><h3><button className="text-button" onClick={open}>{job.title}</button></h3></div><button type="button" className={`save-button ${saved ? 'selected' : ''}`} onClick={toggleSave} aria-label={saved ? c.saved : c.save} title={saved ? c.saved : c.save}><Bookmark size={19} fill={saved ? 'currentColor' : 'none'} /></button></div>
    <div className="job-metadata"><span><MapPin size={15} /> {job.location}</span><span><BriefcaseBusiness size={15} /> {catalogLabel('types', job.type, language)}</span><span><Globe2 size={15} /> {catalogLabel('modes', job.mode, language)}</span></div>
    <div className="job-tags"><Pill>{catalogLabel('categories', job.category, language)}</Pill>{job.tags.slice(0, 2).map(tag => <Pill key={tag}>{tag}</Pill>)}</div>
    <div className="job-footer"><div><strong>{jobPay(job, language)}</strong><span>{c.published} {when(job.publishedAt, language)}</span></div><button className="job-arrow" type="button" aria-label={`${c.open}: ${job.title}`} onClick={open}><ArrowUpRight size={22} /></button></div>
  </article>;
}

function ApplyModal({ job, close, toast, language, openPrivacy }: { job: Job; close: () => void; toast: (message: string) => void; language: Language; openPrivacy: () => void }) {
  const c = flowCopy[language].apply;
  const [form, setForm] = useState({ name: '', email: '', message: '', resumeUrl: '', consent: false, website: '' });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState<{ id: string; token: string } | null>(null);
  async function submit(event: FormEvent) {
    event.preventDefault(); setPending(true); setError('');
    try {
      const response = await api.apply(job.id, form);
      if (response.withdrawal) setReceipt(response.withdrawal);
      else { toast(c.savedToast); close(); }
    } catch (e) { setError(e instanceof Error ? e.message : c.unknown); }
    finally { setPending(false); }
  }
  const link = receipt ? window.location.origin + '/#suivi=' + encodeURIComponent(receipt.id) + '.' + encodeURIComponent(receipt.token) : '';
  return <Modal onClose={close} title={c.title} closeText={navigationCopy[language].close}>
    {receipt ? <div className="success-block"><CheckCircle2 size={48} /><h2>{c.saved}</h2><p>{c.savedText}</p><label>{c.privateLink}</label><input readOnly onFocus={e => e.target.select()} value={link} /><ActionButton onClick={close}>{c.done} <Check size={17} /></ActionButton></div> : <>
      <div className="form-note"><strong>{job.title}</strong><span>{job.company} · {job.location}</span></div>
      <form className="form-stack" onSubmit={submit}>
        <label>{c.fullName}<input required minLength={2} maxLength={100} autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
        <label>{c.email}<input required type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="nom@example.ca" /></label>
        <label>{c.resume} <span className="optional">{c.optional}</span><input type="url" maxLength={400} placeholder="https://..." value={form.resumeUrl} onChange={e => setForm({ ...form, resumeUrl: e.target.value })} /><small>{c.resumeHint}</small></label>
        <label>{c.message}<textarea required minLength={30} maxLength={3000} rows={5} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></label>
        <label className="visually-hidden">Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} /></label>
        <label className="check-label"><input required type="checkbox" checked={form.consent} onChange={e => setForm({ ...form, consent: e.target.checked })} /><span>{c.consent} <button type="button" className="inline-link" onClick={() => { close(); openPrivacy(); }}>{c.privacy}</button></span></label>
        {error && <p className="error" role="alert">{error}</p>}
        <ActionButton type="submit" disabled={pending}>{pending ? c.sending : c.send} <Send size={17} /></ActionButton>
      </form>
    </>}
  </Modal>;
}
function JobDetail({ job, close, apply, canApply, language }: { job: Job; close: () => void; apply: () => void; canApply: boolean; language: Language }) {
  const c = flowCopy[language].detail;
  return <Modal title={c.title} onClose={close} closeText={navigationCopy[language].close}>
    <div className="job-detail-head"><div className="company-icon large">{job.company.slice(0, 1).toLocaleUpperCase(localeFor[language])}</div><Pill>{catalogLabel('categories', job.category, language)}</Pill></div>
    <h2 className="detail-title">{job.title}</h2><p className="detail-company">{job.company}</p>
    <div className="detail-facts"><span><MapPin size={16} />{job.location}</span><span><Clock3 size={16} />{catalogLabel('types', job.type, language)}</span><span><Globe2 size={16} />{catalogLabel('modes', job.mode, language)}</span></div>
    <div className="detail-pay">{jobPay(job, language)} <small>{c.pay}</small></div>
    <h3>{c.about}</h3><p className="job-description">{job.description}</p>
    {job.tags.length > 0 && <div className="job-tags">{job.tags.map(tag => <Pill key={tag}>{tag}</Pill>)}</div>}
    <p><a href={'/offres/' + encodeURIComponent(job.id)} target="_blank" rel="noopener noreferrer">{c.publicPage} <ArrowUpRight size={14}/></a></p>
    <div className="detail-action">{canApply ? <ActionButton onClick={apply}>{c.apply} <ArrowRight size={18} /></ActionButton> : <p role="status">{c.blocked}</p>}<span>{c.published} {when(job.publishedAt, language)}</span></div>
  </Modal>;
}

function AuthPanel({ onLogin, toast, language, initialRegister, onRegistered, openPrivacy }: { onLogin: (account: Account) => void; toast: (message: string) => void; language: Language; initialRegister: boolean; onRegistered: () => void; openPrivacy: () => void }) {
  const c = flowCopy[language].auth;
  const [register, setRegister] = useState(initialRegister);
  const [credentials, setCredentials] = useState({ name: '', company: '', email: '', password: '', privacyConsent: false });
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  useEffect(() => { if (initialRegister) setRegister(true); }, [initialRegister]);
  async function submit(e: FormEvent) {
    e.preventDefault(); setError(''); setPending(true);
    try {
      if (register) {
        const response = await api.register(credentials);
        onRegistered();
        toast(response.message + ' ' + c.createdSuffix);
        setRegister(false);
        setCredentials({ ...credentials, password: '', privacyConsent: false });
      } else {
        const response = await api.login(credentials.email, credentials.password);
        onLogin(response.user); toast(c.loginOk);
      }
    } catch (err) { setError(err instanceof Error ? err.message : c.loginError); }
    finally { setPending(false); }
  }
  return <div className="auth-layout"><div className="auth-story"><div className="eyebrow light">{c.employer}</div><h2>{c.headlineA}<br /><em>{c.headlineB}</em></h2><p>{c.story}</p><div className="auth-points">{c.points.map(point => <span key={point}><CheckCircle2 size={18} /> {point}</span>)}</div></div>
    <div className="auth-form-card"><span className="mini-label">{c.label}</span><h2>{register ? c.create : c.welcome}</h2><p>{register ? c.registerInfo : c.loginInfo}</p>
      <form className="form-stack" onSubmit={submit}>
        {register && <><label>{c.name}<input required minLength={2} maxLength={100} autoComplete="name" value={credentials.name} onChange={e => setCredentials({ ...credentials, name: e.target.value })} /></label><label>{c.company}<input required minLength={2} maxLength={130} autoComplete="organization" value={credentials.company} onChange={e => setCredentials({ ...credentials, company: e.target.value })} /></label></>}
        <label>{c.email}<input required type="email" autoComplete="email" value={credentials.email} onChange={e => setCredentials({ ...credentials, email: e.target.value })} placeholder="you@company.ca" /></label>
        <label>{c.password}<input required type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 12 : undefined} maxLength={128} value={credentials.password} onChange={e => setCredentials({ ...credentials, password: e.target.value })} /></label>
        {register && <label className="check-label"><input required type="checkbox" checked={credentials.privacyConsent} onChange={e => setCredentials({ ...credentials, privacyConsent: e.target.checked })} /><span>{c.consent} <button type="button" className="inline-link" onClick={openPrivacy}>{c.privacy}</button></span></label>}
        {error && <p className="error" role="alert">{error}</p>}
        <ActionButton type="submit" disabled={pending}>{pending ? c.processing : register ? c.create : c.login} <ArrowRight size={17} /></ActionButton>
      </form>
      <button className="switch-auth" type="button" onClick={() => { setRegister(!register); setError(''); }}>{register ? c.registered : c.noAccount} <ArrowRight size={15} /></button>
      <p className="login-notice"><ShieldCheck size={16} /> {c.notice}</p>
    </div>
  </div>;
}
function EmployerDashboard({ account, onLogout, toast, language }: { account: Account; onLogout: () => void; toast: (message: string) => void; language: Language }) {
  const c = dashboardCopy[language];
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [tab, setTab] = useState<'jobs' | 'applications'>('jobs');
  const [editor, setEditor] = useState(false);
  const [form, setForm] = useState<FormJob>(initialForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [statusBusy, setStatusBusy] = useState<string | null>(null);
  async function refresh() {
    try { const [j, a] = await Promise.all([api.employerJobs(), api.employerApplications()]); setJobs(j.jobs); setApplications(a.applications); }
    catch (err) { setError(err instanceof Error ? err.message : c.loadFailed); }
  }
  useEffect(() => { void refresh(); }, []);
  function edit(job?: Job) {
    setEditing(job?.id || null);
    setForm(job ? { title: job.title, location: job.location, category: job.category, type: job.type, mode: job.mode, description: job.description, salaryMin: job.salaryMin, salaryMax: job.salaryMax, salaryUnit: job.salaryUnit ?? null, tags: job.tags } : { ...initialForm });
    setError(''); setEditor(true);
  }
  async function save(e: FormEvent) {
    e.preventDefault(); setPending(true); setError('');
    try { if (editing) await api.updateJob(editing, form); else await api.createJob(form); await refresh(); setEditor(false); toast(c.savedDraft); }
    catch (err) { setError(err instanceof Error ? err.message : c.saveFailed); }
    finally { setPending(false); }
  }
  async function toggle(job: Job) {
    try { await api.setPublished(job.id, job.status !== 'published'); await refresh(); toast(job.status === 'published' ? c.jobUnpublished : c.jobPublished); }
    catch (err) { toast(err instanceof Error ? err.message : c.saveFailed); }
  }
  async function reviewApplication(application: Application, status: ApplicationStatus) {
    setStatusBusy(application.id);
    try {
      await api.updateApplicationStatus(application.id, status);
      await refresh();
      toast(c.statusUpdatedNoEmail);
    } catch (err) {
      toast(err instanceof Error ? err.message : c.loadFailed);
    } finally { setStatusBusy(null); }
  }
  const jobTitles = useMemo(() => new Map(jobs.map(job => [job.id, job.title])), [jobs]);
  return <div className="dashboard page-width"><div className="dashboard-head"><div><div className="eyebrow">{c.dashboard}</div><h1>{c.greeting}, {account.name.split(' ')[0]} <span className="wave">✳</span></h1><p>{account.company} · {c.subtitle}</p></div><button className="btn btn-line" type="button" onClick={onLogout}><LogOut size={17} /> {c.logout}</button></div>
    {!account.approved && <div className="review-alert"><ShieldCheck size={22} /><div><strong>{c.reviewTitle}</strong><p>{c.reviewBody}</p></div></div>}
    <div className="stats-grid"><div><span>{c.jobsCreated}</span><strong>{jobs.length}</strong><BriefcaseBusiness size={24} /></div><div><span>{c.jobsLive}</span><strong>{jobs.filter(j => j.status === 'published').length}</strong><Globe2 size={24} /></div><div><span>{c.applicationsReceived}</span><strong>{applications.length}</strong><Users size={24} /></div></div>
    <div className="dashboard-toolbar"><div className="tab-bar"><button className={tab === 'jobs' ? 'active' : ''} onClick={() => setTab('jobs')} type="button">{c.jobsTab}</button><button className={tab === 'applications' ? 'active' : ''} onClick={() => setTab('applications')} type="button">{c.applicationsTab} <span>{applications.length}</span></button></div><ActionButton onClick={() => edit()}>{c.createJob} <ArrowRight size={17} /></ActionButton></div>
    {error && !editor && <p className="error" role="alert">{error}</p>}
    {tab === 'jobs' ? jobs.length === 0 ? <Empty title={c.emptyJobsTitle} text={c.emptyJobsText}><ActionButton onClick={() => edit()}>{c.createFirstJob} <ArrowRight size={16} /></ActionButton></Empty> : <div className="dashboard-list">{jobs.map(job => <div className="dashboard-item" key={job.id}><div className="company-icon">{job.company.slice(0, 1)}</div><div className="dashboard-item-text"><h3>{job.title}</h3><p>{job.location} · {catalogLabel('types', job.type, language)} · {when(job.createdAt, language)}</p></div><span className={job.status === 'published' ? 'status live' : 'status'}>{job.status === 'published' ? c.online : job.reviewStatus === 'approved' ? c.approved : job.reviewStatus === 'rejected' ? c.needsChanges : c.inReview}</span><button className="text-link" onClick={() => edit(job)} type="button">{c.edit}</button><button className="btn btn-small" disabled={job.status === 'draft' && (!account.approved || job.reviewStatus !== 'approved')} onClick={() => toggle(job)} type="button">{job.status === 'published' ? c.remove : c.publish}</button></div>)}</div> : applications.length === 0 ? <Empty title={c.emptyApplicationsTitle} text={c.emptyApplicationsText} /> : <div className="dashboard-list">{applications.map(a => <article className="application-row" key={a.id}><div className="application-symbol"><Mail size={20} /></div><div><h3>{a.name}</h3><p>{jobTitles.get(a.jobId) || c.archivedJob} · {when(a.createdAt, language)}</p><a href={`mailto:${encodeURIComponent(a.email)}`}>{a.email}</a><p className="application-message">{a.message}</p><label className="application-state">{c.applicationTracking} <select value={a.status || 'received'} disabled={statusBusy === a.id} onChange={e => { void reviewApplication(a, e.target.value as ApplicationStatus); }}><option value="received">{applicationStatusLabels[language].received}</option><option value="reviewing">{applicationStatusLabels[language].reviewing}</option><option value="interview">{applicationStatusLabels[language].interview}</option><option value="declined">{applicationStatusLabels[language].declined}</option></select></label>{a.resumeUrl && <a href={a.resumeUrl} target="_blank" rel="noopener noreferrer">{c.viewResume} <ArrowUpRight size={13} /></a>}</div></article>)}</div>}
    {editor && <Modal title={editing ? c.editJob : c.newJob} onClose={() => setEditor(false)} closeText={navigationCopy[language].close}><form className="form-stack" onSubmit={save}>
      <label>{c.jobTitle}<input required minLength={5} maxLength={120} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder={language === 'fr' ? 'Ex. Coordonnateur marketing' : language === 'en' ? 'e.g. Marketing coordinator' : 'Ej. Coordinador de marketing'} /></label>
      <label>{c.city}<input required minLength={2} maxLength={100} value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder={language === 'fr' ? 'Ex. Montréal, QC' : language === 'en' ? 'e.g. Montréal, QC' : 'Ej. Montreal, QC'} /></label>
      <div className="form-two"><label>{c.industry}<select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{categories.slice(1).map(value => <option key={value} value={value}>{catalogLabel('categories', value, language)}</option>)}</select></label><label>{c.contract}<select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{types.slice(1).map(value => <option key={value} value={value}>{catalogLabel('types', value, language)}</option>)}</select></label></div>
      <label>{c.arrangement}<select value={form.mode} onChange={e => setForm({ ...form, mode: e.target.value })}>{modes.slice(1).map(value => <option key={value} value={value}>{catalogLabel('modes', value, language)}</option>)}</select></label>
      <label>{c.payUnit}<select required={form.salaryMin != null || form.salaryMax != null} value={form.salaryUnit ?? ''} onChange={e => setForm({ ...form, salaryUnit: e.target.value === 'hour' || e.target.value === 'year' ? e.target.value : null })}><option value="">{c.noPayUnit}</option><option value="hour">{c.hourly}</option><option value="year">{c.annual}</option></select></label>
      <div className="form-two"><label>{c.salaryMin}<input min={0} max={10000000} type="number" value={form.salaryMin ?? ''} onChange={e => setForm({ ...form, salaryMin: e.target.value === '' ? null : Number(e.target.value) })} /></label><label>{c.salaryMax}<input min={0} max={10000000} type="number" value={form.salaryMax ?? ''} onChange={e => setForm({ ...form, salaryMax: e.target.value === '' ? null : Number(e.target.value) })} /></label></div>
      <label>{c.description}<textarea required minLength={50} maxLength={6000} rows={8} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder={c.descriptionHint} /></label>
      <label>{c.skills}<input value={form.tags.join(', ')} onChange={e => setForm({ ...form, tags: e.target.value.split(',').map(s => s.trim()).slice(0, 6) })} placeholder={c.skillsHint} /></label>
      {editing && <p className="review-alert compact"><ShieldCheck size={18} /> {c.editWarning}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <ActionButton type="submit" disabled={pending}>{pending ? c.saving : c.saveDraft} <Check size={17} /></ActionButton>
    </form></Modal>}
  </div>;
}

function Privacy({ back, language }: { back: () => void; language: Language }) {
  const c = flowCopy[language].privacy;
  return <main className="policy page-width"><button className="text-link" onClick={back} type="button"><ArrowLeft size={16} /> {c.back}</button><div className="eyebrow">{c.eyebrow}</div><h1>{c.title}</h1><p>{c.intro}</p>
    <h2>{c.responsibleTitle}</h2><p>{c.responsible}</p>
    <h2>{c.collectTitle}</h2><p>{c.collect}</p>
    <h2>{c.whyTitle}</h2><p>{c.why}</p>
    <h2>{c.retentionTitle}</h2><p>{c.retention}</p>
    <h2>{c.rightsTitle}</h2><ul className="policy-rights">{c.rights.map(right => <li key={right}>{right}</li>)}</ul><p>{c.rightsNote}</p>
    <h2>{c.securityTitle}</h2><p>{c.security}</p>
  </main>;
}
function Withdraw({ value, back, language }: { value: string; back: () => void; language: Language }) {
  const c = withdrawCopy[language];
  const [working, setWorking] = useState(false);
  const [result, setResult] = useState('');
  const [statusInfo, setStatusInfo] = useState<{ status: ApplicationStatus; statusUpdatedAt: string } | null>(null);
  const [statusError, setStatusError] = useState('');
  useEffect(() => {
    const separator = value.indexOf('.');
    if (separator < 0) { setStatusError(c.invalid); return; }
    let active = true;
    api.applicationStatus(value.slice(0, separator), value.slice(separator + 1))
      .then(data => { if (active) setStatusInfo(data); })
      .catch(() => { if (active) setStatusError(c.unavailable); });
    return () => { active = false; };
  }, [value, c.invalid, c.unavailable]);
  async function withdraw() {
    const separator = value.indexOf('.');
    if (separator < 0) return setResult(c.invalid);
    const id = value.slice(0, separator), secret = value.slice(separator + 1);
    setWorking(true);
    try { await api.withdraw(id, secret); setStatusInfo(null); setResult(c.withdrawn); }
    catch (err) { setResult(err instanceof Error ? err.message : c.unavailable); }
    finally { setWorking(false); }
  }
  return <main className="withdraw page-width"><div className="form-note"><LockKeyhole size={26} /><h1>{c.title}</h1><p>{c.intro}</p>{statusInfo && !result && <p className="candidate-status" role="status"><strong>{applicationStatusLabels[language][statusInfo.status]}</strong><span>{c.lastUpdated} {when(statusInfo.statusUpdatedAt, language)}</span></p>}{statusError && !result && <p role="status">{statusError}</p>}<p>{c.retainedCopy}</p>{result ? <p role="status">{result}</p> : <ActionButton disabled={working} onClick={withdraw}>{working ? c.withdrawing : c.withdraw} <ArrowRight size={17} /></ActionButton>}<button type="button" className="text-link" onClick={back}>{c.back}</button></div></main>;
}

export default function App() {
  const [language, setLanguage] = useState<Language>(initialLanguage);
  const [helpOpen, setHelpOpen] = useState(false);
  const copy = navigationCopy[language];
  const home = homeCopy[language];
  useEffect(() => { document.documentElement.lang = language === 'fr' ? 'fr-CA' : language; try { localStorage.setItem(languageKey, language); } catch { /* unavailable */ } }, [language]);
  const [view, setView] = useState<'jobs' | 'employer' | 'privacy' | 'withdraw'>(() => location.hash === '#confidentialite' ? 'privacy' : location.hash.startsWith('#suivi=') || new URLSearchParams(location.search).has('retrait') ? 'withdraw' : 'jobs');
  const [menu, setMenu] = useState(false);
  const [initialSearch] = useState(() => parseSearchCriteria(window.location.search));
  const [query, setQuery] = useState(initialSearch.q);
  const [locationInput, setLocationInput] = useState(initialSearch.location);
  const [searched, setSearched] = useState({ q: initialSearch.q, location: initialSearch.location });
  const [category, setCategory] = useState(initialSearch.category);
  const [type, setType] = useState(initialSearch.type);
  const [mode, setMode] = useState(initialSearch.mode);
  const [salaryUnit, setSalaryUnit] = useState<SalaryUnit>(initialSearch.salaryUnit);
  const [minSalary, setMinSalary] = useState(initialSearch.minSalary);
  const [postedWithin, setPostedWithin] = useState<SearchCriteria['postedWithin']>(initialSearch.postedWithin);
  const [sort, setSort] = useState<SearchSort>(initialSearch.sort);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>(readSavedSearches);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saved, setSaved] = useState<string[]>(() => {
    try {
      const values = JSON.parse(localStorage.getItem('ed-saved') || '[]') as unknown;
      return Array.isArray(values) ? values.filter((id): id is string => typeof id === 'string' && /^[a-zA-Z0-9-]{1,64}$/.test(id)).slice(0, 100) : [];
    } catch { return []; }
  });
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [detail, setDetail] = useState<Job | null>(null);
  const [apply, setApply] = useState<Job | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [registerIntent, setRegisterIntent] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [connected, setConnected] = useState(true);
  // Read-only until server mode is verified. The Vite flag alone is insufficient.
  const [serverPreviewOnly, setServerPreviewOnly] = useState(true);
  const previewOnly = PREVIEW_ONLY || serverPreviewOnly;
  // Remember existing accounts on each device too, so logging out never reopens the signup prompt.
  useEffect(() => {
    if (!account) return;
    try {
      localStorage.setItem(registeredEmployerKey, 'true');
      localStorage.setItem(signupDismissedKey, 'true');
    } catch { /* storage unavailable */ }
  }, [account]);
  useEffect(() => {
    if (previewOnly || account || view !== 'jobs') { setSignupOpen(false); return; }
    try {
      if (localStorage.getItem(registeredEmployerKey) === 'true' || localStorage.getItem(signupDismissedKey) === 'true') return;
    } catch { /* storage unavailable */ }
    const timer = window.setTimeout(() => setSignupOpen(true), 1200);
    return () => window.clearTimeout(timer);
  }, [previewOnly, account, view]);
  useEffect(() => {
    let active = true;
    api.meta().then(({ previewReadOnly }) => {
      if (active) setServerPreviewOnly(previewReadOnly !== false);
    }).catch(() => { if (active) setServerPreviewOnly(true); });
    return () => { active = false; };
  }, []);
  useEffect(() => { api.me().then(({ user }) => setAccount(user)).catch(() => setConnected(false)); }, []);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('offre');
    if (!id || !/^[a-zA-Z0-9-]{1,64}$/.test(id)) return;
    let active = true;
    api.job(id).then(({ job }) => { if (active) setDetail(job); }).catch(() => {});
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const params = new URLSearchParams({ page: String(page) });
    if (searched.q) params.set('q', searched.q);
    if (searched.location) params.set('location', searched.location);
    if (category) params.set('category', category);
    if (type) params.set('type', type);
    if (mode) params.set('mode', mode);
    if (salaryUnit) params.set('salaryUnit', salaryUnit);
    if (salaryUnit && minSalary) params.set('minSalary', minSalary);
    if (postedWithin) params.set('postedWithin', postedWithin);
    if (sort !== 'recent' && salaryUnit) params.set('sort', sort);
    if (favoritesOnly) params.set('savedIds', saved.join(','));
    let active = true;
    setLoading(true); setLoadError('');
    api.jobs(params).then(response => { if (active) { setJobs(response.jobs); setTotal(response.total); setConnected(true); } }).catch(e => { if (active) { setLoadError(e instanceof Error ? e.message : 'Erreur de chargement.'); setConnected(false); } }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [searched, category, type, mode, salaryUnit, minSalary, postedWithin, sort, favoritesOnly, saved, page]);
  useEffect(() => { try { localStorage.setItem('ed-saved', JSON.stringify(saved)); } catch { /* storage unavailable */ } }, [saved]);
  useEffect(() => { writeSavedSearches(savedSearches); }, [savedSearches]);
  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(''), 5500);
    return () => clearTimeout(timeout);
  }, [toast]);
  const matchingJobs = jobs; // The API applies savedIds BEFORE pagination.
  const filtersSet = Boolean(category || type || mode || salaryUnit || minSalary || postedWithin || sort !== 'recent' || searched.q || searched.location || favoritesOnly);
  function navigate(to: typeof view) { setView(to); setMenu(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function search(e: FormEvent) { e.preventDefault(); setPage(1); setSearched({ q: query.trim(), location: locationInput.trim() }); document.querySelector('#offres')?.scrollIntoView({ behavior: 'smooth' }); }
  function reset() {
    setQuery(''); setLocationInput(''); setSearched({ q: '', location: '' });
    setCategory(''); setMode(''); setType(''); setSalaryUnit(''); setMinSalary('');
    setPostedWithin(''); setSort('recent'); setFavoritesOnly(false); setPage(1);
  }
  function toggleSave(id: string) {
    if (!saved.includes(id) && saved.length >= 100) return setToast(interactionCopy[language].maxSaved);
    setSaved(old => old.includes(id) ? old.filter(item => item !== id) : [...old, id]);
    setPage(1);
  }
  function activeSearch(): SearchCriteria {
    return { q: searched.q, location: searched.location, category, type, mode, salaryUnit, minSalary, postedWithin, sort };
  }
  function saveSearch() {
    if (!filtersSet || favoritesOnly) return setToast(interactionCopy[language].criteriaRequired);
    const criteria = activeSearch();
    const label = [criteria.q, criteria.location, criteria.category, criteria.salaryUnit === 'year' ? interactionCopy[language].annualSalary : criteria.salaryUnit === 'hour' ? interactionCopy[language].hourlySalary : ''].filter(Boolean).join(' · ').slice(0, 70) || interactionCopy[language].customSearch;
    const key = serializeSearchCriteria(criteria).toString();
    setSavedSearches(old => [{ id: crypto.randomUUID(), label, criteria }, ...old.filter(item => serializeSearchCriteria(item.criteria).toString() !== key)].slice(0, 5));
    setToast(interactionCopy[language].searchSaved);
  }
  function restoreSearch(item: SavedSearch) {
    const c = item.criteria;
    setQuery(c.q); setLocationInput(c.location); setSearched({ q: c.q, location: c.location });
    setCategory(c.category); setType(c.type); setMode(c.mode);
    setSalaryUnit(c.salaryUnit); setMinSalary(c.minSalary); setPostedWithin(c.postedWithin); setSort(c.sort);
    setFavoritesOnly(false); setPage(1);
    document.querySelector('#offres')?.scrollIntoView({ behavior: 'smooth' });
  }
  async function copySearchLink() {
    const url = new URL('/', window.location.origin);
    url.search = serializeSearchCriteria(activeSearch()).toString();
    try { await navigator.clipboard.writeText(url.toString()); setToast(interactionCopy[language].linkCopied); }
    catch { setToast(interactionCopy[language].copyUnavailable); }
  }
  async function logout() { try { await api.logout(); setAccount(null); setToast(interactionCopy[language].signedOut); } catch { setToast(interactionCopy[language].signOutFailed); } }
  function dismissSignup() {
    setSignupOpen(false);
    try { localStorage.setItem(signupDismissedKey, 'true'); } catch { /* storage unavailable */ }
  }
  function beginSignup() {
    dismissSignup();
    setRegisterIntent(true);
    navigate('employer');
  }
  function markRegistered() {
    try {
      localStorage.setItem(registeredEmployerKey, 'true');
      localStorage.setItem(signupDismissedKey, 'true');
    } catch { /* storage unavailable */ }
    setSignupOpen(false);
    setRegisterIntent(false);
  }
  return <div className="app-shell">{previewOnly && <div className="preview-banner"><ShieldCheck size={16}/> {previewCopy[language].banner} <a href="https://github.com/takatakca/EMPLOIDIRECT.CA" target="_blank" rel="noopener noreferrer">{previewCopy[language].source} <ArrowUpRight size={14}/></a></div>}<header className="site-header"><div className="page-width header-inner"><button className="logo-button" onClick={() => navigate('jobs')} type="button" aria-label={previewCopy[language].home}><IconBrand /></button><nav aria-label={copy.navigationLabel} className={menu ? 'open' : ''}><button type="button" className={view === 'jobs' ? 'nav-active' : ''} onClick={() => navigate('jobs')}>{copy.jobs}</button><button type="button" onClick={() => { navigate('jobs'); document.querySelector('#secteurs')?.scrollIntoView({ behavior: 'smooth' }); }}>{copy.sectors}</button><button type="button" className={view === 'employer' ? 'nav-active' : ''} onClick={() => navigate('employer')}>{copy.employers}</button></nav><div className="header-actions"><button className="favorites-trigger" aria-label={copy.favorite} type="button" onClick={() => { navigate('jobs'); setFavoritesOnly(true); document.querySelector('#offres')?.scrollIntoView({ behavior: 'smooth' }); }}><Bookmark size={19} /> <span>{saved.length}</span></button><button className="header-employer" type="button" onClick={() => navigate('employer')}>{account ? copy.account : copy.space} <ArrowUpRight size={16} /></button></div><select className="ed-language" aria-label={copy.language} value={language} onChange={e => setLanguage(e.target.value as Language)}><option value="fr">FR</option><option value="en">EN</option><option value="es">ES</option></select><button type="button" className="mobile-menu" aria-label={copy.openMenu} aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={23} /> : <Menu size={23} />}</button></div></header>
    {view === 'employer' ? previewOnly ? <main className="preview-portal page-width"><ShieldCheck size={44}/><div className="eyebrow">{previewCopy[language].portalEyebrow}</div><h1>{previewCopy[language].portalTitle}</h1><p>{previewCopy[language].portalText}</p><ActionButton variant="secondary" onClick={() => navigate('jobs')}>{previewCopy[language].explore} <ArrowRight size={18}/></ActionButton></main> : account ? <EmployerDashboard account={account} onLogout={logout} toast={setToast} language={language} /> : <main className="page-width employer-view"><AuthPanel onLogin={setAccount} toast={setToast} language={language} initialRegister={registerIntent} onRegistered={markRegistered} openPrivacy={() => navigate('privacy')} /></main> : view === 'privacy' ? <Privacy back={() => navigate('jobs')} language={language} /> : view === 'withdraw' ? <Withdraw value={location.hash.startsWith('#suivi=') ? location.hash.slice('#suivi='.length) : new URLSearchParams(location.search).get('retrait') || ''} back={() => { history.replaceState({}, '', '/'); navigate('jobs'); }} language={language} /> : <main>
      <section className="hero"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="page-width hero-inner"><div className="hero-left"><div className="hero-kicker"><span className="kicker-light" /> {home.kicker}</div><h1>{home.titleA}<br />{home.titleB} <span>{home.titleC}<span className="title-period">.</span></span></h1><p>{home.intro}</p><form className="hero-search" onSubmit={search}><label className="search-keyword"><Search size={22} /><span><small>{home.what}</small><input value={query} onChange={e => setQuery(e.target.value)} placeholder={home.whatHint} /></span></label><div className="field-separator"/><label className="search-location"><MapPin size={21} /><span><small>{home.where}</small><input value={locationInput} onChange={e => setLocationInput(e.target.value)} placeholder={home.whereHint} /></span></label><button className="search-submit" type="submit">{home.search} <ArrowRight size={18} /></button></form><div className="hero-extras">{home.extras.map(extra => <span key={extra}><CheckCircle2 size={16} /> {extra}</span>)}</div></div><div className="hero-art" aria-hidden="true"><div className="hero-float float-top"><span className="floating-icon"><Sparkles size={22}/></span><span><strong>{home.floatA}</strong><small>{home.floatAText}</small></span></div><div className="hero-main-art"><div className="art-grid"/><div className="art-circle outer"/><div className="art-circle middle"/><div className="art-circle inner"/><div className="art-center"><BriefcaseBusiness size={94} strokeWidth={1.2}/></div><span className="art-star star-one">✦</span><span className="art-star star-two">✳</span><span className="art-line"/></div><div className="hero-float float-bottom"><span className="floating-icon blue"><ShieldCheck size={22}/></span><span><strong>{home.floatB}</strong><small>{home.floatBText}</small></span></div></div></div></section>
      <section className="quick-strip"><div className="page-width quick-inner"><span><Sparkles size={19}/> {home.strip}</span><span className="quick-divider"/><p>{home.stripText}</p><button type="button" onClick={() => document.querySelector('#offres')?.scrollIntoView({ behavior: 'smooth' })}>{home.browse} <ArrowDown size={16} /></button></div></section>
      <section id="secteurs" className="sectors-section page-width"><div className="section-header"><div><div className="eyebrow">{home.sectorsEyebrow}</div><h2>{home.sectorsTitle} <em>{home.sectorsEm}</em></h2></div><p>{home.sectorsText}</p></div><div className="sector-grid">{categoryCards.map(({ name, icon: Icon }, index) => <button className={`sector-card sector-${index}`} type="button" key={name} onClick={() => { setCategory(name); setPage(1); document.querySelector('#offres')?.scrollIntoView({ behavior: 'smooth' }); }}><div className="sector-icon"><Icon size={29} strokeWidth={1.6}/></div><div><strong>{catalogLabel('categories', name, language)}</strong><span>{sectorNotes[name][language]}</span></div><ArrowUpRight size={19}/></button>)}</div></section>
      <section className="jobs-section" id="offres"><div className="page-width"><div className="section-header listing-header"><div><div className="eyebrow">{home.jobsEyebrow}</div><h2>{home.jobsTitle} <em>{home.jobsEm}</em></h2></div><p>{home.jobsText}</p></div><div className="list-layout"><aside className="filter-pane"><div className="filter-heading"><strong><SlidersHorizontal size={19}/> {home.refine}</strong>{filtersSet && <button type="button" onClick={reset}>{home.clear}</button>}</div><label>{home.sector}<div className="select-wrap"><select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>{categories.map((value, i) => <option key={value} value={i === 0 ? '' : value}>{i === 0 ? home.allSectors : catalogLabel('categories', value, language)}</option>)}</select><ChevronDown size={17}/></div></label><label>{home.contract}<div className="select-wrap"><select value={type} onChange={e => { setType(e.target.value); setPage(1); }}>{types.map((value, i) => <option key={value} value={i === 0 ? '' : value}>{i === 0 ? home.allContracts : catalogLabel('types', value, language)}</option>)}</select><ChevronDown size={17}/></div></label><label>{home.workMode}<div className="select-wrap"><select value={mode} onChange={e => { setMode(e.target.value); setPage(1); }}>{modes.map((value, i) => <option key={value} value={i === 0 ? '' : value}>{i === 0 ? home.allModes : catalogLabel('modes', value, language)}</option>)}</select><ChevronDown size={17}/></div></label><label>{home.pay}<div className="select-wrap"><select aria-label={home.payUnit} value={salaryUnit} onChange={e => { const unit = e.target.value === 'hour' || e.target.value === 'year' ? e.target.value : ''; setSalaryUnit(unit); setMinSalary(''); setSort('recent'); setPage(1); }}><option value="">{home.allPay}</option><option value="year">{home.yearly}</option><option value="hour">{home.hourly}</option></select><ChevronDown size={17}/></div></label><label>{home.minimum}<input className="salary-filter-input" type="number" min={0} max={10000000} step={salaryUnit === 'hour' ? '0.01' : '1'} disabled={!salaryUnit} value={minSalary} placeholder={salaryUnit === 'hour' ? (language === 'en' ? 'e.g. 29.50' : language === 'es' ? 'Ej. 29.50' : 'Ex. 29.50') : (language === 'en' ? 'e.g. 65000' : language === 'es' ? 'Ej. 65000' : 'Ex. 65000')} onChange={e => { setMinSalary(e.target.value); setPage(1); }} /><small className="filter-hint">{home.minimumHint}</small></label><label>{home.posted}<div className="select-wrap"><select value={postedWithin} onChange={e => { setPostedWithin(e.target.value === '7' || e.target.value === '30' ? e.target.value : ''); setPage(1); }}><option value="">{home.allDates}</option><option value="7">{home.last7}</option><option value="30">{home.last30}</option></select><ChevronDown size={17}/></div></label><button className={`saved-filter ${favoritesOnly ? 'active' : ''}`} type="button" onClick={() => { setFavoritesOnly(!favoritesOnly); setPage(1); }}><Bookmark size={18} /> {home.savedJobs} <span>{saved.length}</span></button><div className="search-presets"><strong>{home.mySearches}</strong><button type="button" onClick={saveSearch}>{home.saveCriteria}</button><button type="button" onClick={() => { void copySearchLink(); }}>{home.copyLink}</button>{savedSearches.length > 0 && <ul>{savedSearches.map(item => <li key={item.id}><button type="button" onClick={() => restoreSearch(item)} title={item.label}>{item.label}</button><button type="button" className="remove-preset" aria-label={`${home.removeSearch} ${item.label}`} onClick={() => setSavedSearches(old => old.filter(row => row.id !== item.id))}><X size={15} /></button></li>)}</ul>}<small>{home.localOnly}</small></div><div className="aside-callout"><div><Sparkles size={23}/></div><strong>{home.calloutTitle}</strong><p>{home.calloutText}</p><button type="button" onClick={reset}>{home.allJobs} <ArrowRight size={15}/></button></div></aside><div className="results-pane"><div className="results-toolbar"><div><Filter size={18}/><strong>{loading ? home.loading : home.count(total)}</strong> <span>{home.matching}</span></div><label className="results-sort">{home.sort} <select aria-label={home.sortLabel} value={sort} onChange={e => { setSort(e.target.value as SearchSort); setPage(1); }}><option value="recent">{home.recent}</option><option value="salary-desc" disabled={!salaryUnit}>{home.salaryDesc}</option><option value="salary-asc" disabled={!salaryUnit}>{home.salaryAsc}</option></select></label></div>{loadError && <div className="error-panel" role="alert"><strong>{home.loadFailed}</strong><p>{loadError}</p><button type="button" onClick={() => setSearched({ ...searched })}>{home.retry}</button></div>}{!loadError && (loading ? <div className="loading-list"><div/><div/><div/></div> : matchingJobs.length === 0 ? <Empty title={favoritesOnly ? home.emptySaved : total === 0 && !filtersSet ? home.emptyFirst : home.emptyNone} text={favoritesOnly ? home.emptySavedText : total === 0 && !filtersSet ? home.emptyFirstText : home.emptyNoneText}>{filtersSet && <ActionButton variant="secondary" onClick={reset}>{home.resetFilters} <ArrowRight size={16}/></ActionButton>}</Empty> : <><div className="job-grid">{matchingJobs.map(job => <JobCard key={job.id} job={job} saved={saved.includes(job.id)} toggleSave={() => toggleSave(job.id)} open={() => setDetail(job)} language={language} />)}</div>{total > 12 && <div className="pagination"><button type="button" disabled={page <= 1} onClick={() => { setPage(page - 1); document.querySelector('#offres')?.scrollIntoView(); }}>{home.previous}</button><span>{home.pageOf(page, Math.ceil(total / 12))}</span><button type="button" disabled={page >= Math.ceil(total / 12)} onClick={() => { setPage(page + 1); document.querySelector('#offres')?.scrollIntoView(); }}>{home.next}</button></div>}</>)}</div></div></div></section>
      <section className="employer-cta"><div className="page-width cta-inner"><div className="cta-decoration" aria-hidden="true">✳</div><div><div className="eyebrow light">{home.ctaEyebrow}</div><h2>{home.ctaTitleA}<br />{home.ctaTitleB} <em>{home.ctaEm}</em></h2><p>{home.ctaText}</p></div><button className="cta-button" type="button" onClick={() => navigate('employer')}>{home.ctaButton} <ArrowUpRight size={19}/></button></div></section>
    </main>}
    <footer className="site-footer"><div className="page-width footer-main"><div className="footer-about"><IconBrand /><p>{home.footerA}<br />{home.footerB}</p></div><div className="footer-links"><strong>{home.explore}</strong><button type="button" onClick={() => navigate('jobs')}>{home.jobOffers}</button><button type="button" onClick={() => navigate('employer')}>{copy.space}</button></div><div className="footer-links"><strong>{home.information}</strong><button type="button" onClick={() => navigate('privacy')}>{copy.privacy}</button><a href="https://takatak.ca" target="_blank" rel="noopener noreferrer">GROUPE TAKATAK <ArrowUpRight size={13}/></a></div><div className="footer-badge"><ShieldCheck size={21}/><div><strong>{home.badge}</strong><p>{home.badgeText}</p></div></div></div><div className="page-width footer-bottom"><span>© {new Date().getFullYear()} EMPLOIDIRECT.CA. {home.rights}</span><span>{home.initiative}</span></div></footer>
    {signupOpen && !previewOnly && !account && <Modal title={flowCopy[language].signup.title} onClose={dismissSignup} closeText={copy.close}><div className="signup-prompt"><Building2 size={38}/><p>{flowCopy[language].signup.text}</p><div className="signup-actions"><ActionButton onClick={beginSignup}>{flowCopy[language].signup.cta} <ArrowRight size={17}/></ActionButton><button type="button" className="text-link" onClick={dismissSignup}>{flowCopy[language].signup.later}</button></div></div></Modal>}
    {!detail && !apply && !helpOpen && !signupOpen && <button type="button" className="ed-help" onClick={() => setHelpOpen(true)}>{copy.help}</button>}
    {helpOpen && <Modal title={copy.help} onClose={() => setHelpOpen(false)} closeText={copy.close}><p>{copy.helpText}</p><div className="review-alert compact"><ShieldCheck size={18}/><div><strong>{copy.safetyTitle}</strong><p>{copy.safetyText}</p></div></div><ActionButton onClick={() => setHelpOpen(false)}>{copy.close}</ActionButton></Modal>}
    {detail && <JobDetail job={detail} canApply={!previewOnly} language={language} close={() => setDetail(null)} apply={() => { if (!previewOnly) { setApply(detail); setDetail(null); } }} />}
    {apply && !previewOnly && <ApplyModal job={apply} close={() => setApply(null)} toast={setToast} language={language} openPrivacy={() => navigate('privacy')} />}
    {toast && <div className="toast" role="status"><CheckCircle2 size={18}/>{toast}<button type="button" aria-label={copy.closeToast} onClick={() => setToast('')}><X size={15}/></button></div>}
    {!connected && <div className="offline-notice" role="status">{home.offline}</div>}
  </div>;
}
