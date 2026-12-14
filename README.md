# EMPLOIDIRECT.CA

Plateforme d'emploi francophone, développée pour **GROUPE TAKATAK**. Version initiale fonctionnelle : recherche d'offres, filtres, favoris locaux, comptes employeurs, offres en brouillon/publication après vérification, réception des candidatures et retrait autonome d'une candidature.

> **État au 14 octobre 2026 :** socle MVP, pas un lancement commercial complet. Le dépôt ne contenait initialement qu'un README. Aucune offre réelle n'est créée artificiellement. Voir [ROADMAP.md](ROADMAP.md) et [docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md).

## Développer localement

Nécessite **Node.js 22+**.

```bash
npm install
npm run dev
```

Ouvrir **http://localhost:5173**. Vite sert l'interface, Express sert `/api` sur `http://localhost:3001`.

```bash
npm run check  # tests API + vérification TypeScript + build frontend
npm run build  # frontend dans dist/
PORT=3001 NODE_ENV=development node server/index.js
```

Pour une exécution locale persistante : créer `.env` à partir de `.env.example`, puis utiliser `node --env-file=.env server/index.js`. `npm start` lit les variables de l'environnement fourni par l'hébergeur et **ne charge pas automatiquement `.env`**.

## Parcours fonctionnels

1. En mode maître (`TAKATAK_AUTH_ENABLED=true`), un employeur se connecte via TAKATAK et choisit uniquement un workspace autorisé par V1. Tant que le bridge est désactivé, le compte local historique reste disponible pour développement/transition.
2. Il prépare des offres en brouillon. La publication est bloquée jusqu'à ce que l'entreprise soit vérifiée par l'administrateur.
3. L'administrateur vérifie l'entreprise **hors plateforme**. Pour un workspace TAKATAK : `npm run approve:employer -- --client=<workspace-uuid>` inspecte sans modifier, puis `npm run approve:employer -- --client=<workspace-uuid> --confirm --operator=staff-id` enregistre l'approbation. L'ancien ciblage par courriel reste réservé aux comptes locaux historiques.
4. L'employeur publie, modifie ou retire ses propres offres. Modifier une offre publiée la remet en brouillon.
5. Les candidats recherchent les offres publiées, sauvegardent des favoris dans leur navigateur et postulent. Ils reçoivent un lien privé de retrait à conserver.
6. Chaque employeur ne consulte que les candidatures liées à **ses** offres.

Les candidatures ne déclenchent **pas encore de courriel**. L'employeur doit consulter son tableau de bord. Les données de candidature expirées (180 jours) sont purgées au démarrage, toutes les 24 heures et à chaque écriture. Avant lancement, prévoir les sauvegardes, le contact légal et un suivi opérationnel de la purge.

## API principales

| Méthode | Chemin | Accès |
| --- | --- | --- |
| GET | `/api/health` | Public |
| GET | `/api/meta` | Public |
| GET | `/api/jobs?q=&location=&category=&type=&mode=&page=` | Public |
| GET | `/api/jobs/:id` | Public (publiées) |
| GET | `/auth/start` et `/auth/callback` | TAKATAK master identity (si activé) |
| GET/POST | `/api/auth/workspaces` et `/api/auth/workspace` | Session TAKATAK, tenant revalidé |
| POST | `/api/auth/register` et `/api/auth/login` | Local historique seulement; HTTP 410 si TAKATAK Auth est activé |
| POST | `/api/auth/logout` | Session |
| GET | `/api/auth/me` | Session |
| GET/POST | `/api/employer/jobs` | Employeur |
| PUT | `/api/employer/jobs/:id` | Propriétaire |
| POST | `/api/employer/jobs/:id/publish` et `/unpublish` | Propriétaire approuvé |
| GET | `/api/employer/applications` | Employeur (ses offres) |
| POST | `/api/jobs/:id/applications` | Public (offre publiée) |
| POST | `/api/applications/withdraw` | Lien privé |

## Architecture

- **Client** : React 18 + TypeScript + Vite, interface responsive FR-CA.
- **API** : Node.js 22 + Express, sessions opaques HTTP-only, hachage `scrypt`, protection d'origine et limitation de débit basique.
- **Stockage** : PostgreSQL avec transactions/écritures sérialisées par verrou de ligne si `DATABASE_URL` est configuré (obligatoire pour la production non-preview). Stockage JSON local seulement pour développement et aperçu en lecture seule. L'adaptateur PostgreSQL v1 utilise encore une ligne JSONB unique et devra évoluer vers un schéma relationnel à grande échelle. Voir `docs/POSTGRESQL.md`.
- **Isolation** : les ressources sont indexées par propriétaire côté serveur. Le bridge TAKATAK Auth, lorsqu'il est activé, échange un code one-time serveur-à-serveur puis revalide le `clientId` autorisé auprès de V1 avant chaque accès employeur; l'utilisateur ne peut pas s'auto-attribuer un tenant.

## Aperçu Render en lecture seule

Une prévisualisation éventuelle peut être publiée sur Render avec `PREVIEW_READ_ONLY=true` (serveur) et `VITE_PREVIEW_ONLY=true` (build). Les écritures API sont alors refusées et le parcours employeur désactivé dans l'interface. **Ne jamais** permettre la saisie de candidatures sur une instance à stockage non persistant.

## Conditions de mise en production

Le workflow CI exécute les validations, puis compile hors serveur. La cible retenue est **Coolify + PostgreSQL auto-hébergé** : `.github/workflows/deploy-coolify.yml` se déclenche après un CI réussi sur un push de `main` (ou manuellement), vérifie le SHA courant, exige les secrets Coolify de production, appelle le webhook et contrôle le release en lecture seule. Il ne déverrouille jamais les écritures commerciales. Le workflow `.github/workflows/deploy.yml` est l'ancien déploiement MochaHost, manuel et opt-in uniquement; ne pas le choisir sans décision expresse. Voir [docs/COOLIFY.md](docs/COOLIFY.md) et [docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md).

## Sécurité du démarrage

En production, hors mode `PREVIEW_READ_ONLY`, l'application **refuse de démarrer sans `DATABASE_URL`**. `/api/health` vérifie réellement l'accès au stockage et renvoie HTTP 503 en cas d'indisponibilité. L'aperçu Render reste en lecture seule. Aucune base de données payante n'est automatiquement provisionnée.

## Alternative Coolify / Contabo

Un `Dockerfile` multi-stage compile et vérifie le projet en CI puis exécute Node 22 sous utilisateur non privilégié. Voir [docs/COOLIFY.md](docs/COOLIFY.md). Aucune instance Coolify n'est créée par GitHub seul. Le workflow MochaHost échoue maintenant explicitement lorsque les variables ou clés de livraison sont absentes : aucune réussite trompeuse.

## Contrôle de sûreté de la prévisualisation
L'API `/api/meta` expose désormais `previewReadOnly`. Le frontend refuse les parcours de candidature et l'accès employeur par défaut jusqu'à la réponse de l'API. Cela protège contre un `VITE_PREVIEW_ONLY` manquant sur Render.
Le workflow `.github/workflows/preview-guard.yml` teste le site d'aperçu distant sans données personnelles : accès santé/offres et refus HTTP 503 de requêtes invalides `POST`/`PUT`. Son succès ne certifie pas la production commerciale.

### Vérification employeur dans Coolify

Le script d'approbation choisit PostgreSQL dès que `DATABASE_URL` est configuré (même source de données que l'API). En production, il refuse de modifier le JSON local ; sur l'aperçu `PREVIEW_READ_ONLY=true`, aucune approbation n'est possible. Sans `--confirm`, l'opération est seulement une consultation. Une approbation exige aussi `--operator=staff-id`; l'identifiant est enregistré dans `approvedBy` pour l'audit, sans constituer à lui seul une authentification TAKATAK. Aucune communication sortante n'est déclenchée par ce script. Voir `docs/COOLIFY.md`.

## Recherche avancée et recherche enregistrée (6 décembre 2026)

Les personnes en recherche d'emploi peuvent filtrer des offres publiées par secteur, contrat, mode, ville, ancienneté (7/30 jours) et **unité de rémunération déclarée** (CAD/heure ou CAD/an), avec seuil minimum et tri salarial compatible. Les annonces historiques sans unité ne sont pas comparées à tort aux salaires horaires/annuels. Le tri et les favoris sont appliqués sur l'ensemble des résultats **avant** pagination.

Jusqu'à 5 ensembles de critères sont conservés dans le `localStorage` du navigateur et peuvent être rappelés, supprimés ou partagés par un lien URL ; aucune préférence n'est envoyée par courriel ni synchronisée vers un fournisseur. Un utilisateur qui change d'appareil ne retrouve pas automatiquement ses recherches. Les alertes courriel automatiques et le jumelage IA ne sont **pas** des fonctionnalités revendiquées.

Les employeurs peuvent préciser l'unité du salaire dans les nouvelles offres (requis lorsqu'un montant est indiqué) ; les montants horaires supportent les cents et les annuels sont des entiers. Les anciennes offres qui ne précisent pas l'unité continuent à afficher « période non précisée » au lieu d'une inférence trompeuse.

La comparaison documentée avec un concurrent québécois est dans [`docs/COMPETITIVE_AUDIT_JOBILLICO_2026-12-06.md`](docs/COMPETITIVE_AUDIT_JOBILLICO_2026-12-06.md).

**Cible opérationnelle actuelle : Coolify + PostgreSQL auto-hébergé**, soumise à prérequis et GO humain. Le pipeline MochaHost historique a été retiré des déclenchements automatiques ; il n'est pas la voie commerciale choisie. Render demeure un aperçu de lecture seule.

## Suivi privé des candidatures sans notification externe

Pour une offre publiée, un candidat reçoit avec le récépissé un lien privé `/?retrait=ID.TOKEN`. Ce lien permet désormais de **consulter l'état du dossier** (reçue, en étude, entrevue envisagée, non retenue) puis de retirer sa candidature. La consultation passe par `GET /api/applications/:id/status` avec un jeton de 256 bits placé dans un en-tête `X-Application-Token` et jamais dans l'URL de l'API. La réponse ne contient ni adresse, ni nom, ni CV.

L'employeur propriétaire peut modifier ce statut depuis son tableau de bord. Le serveur vérifie le lien de propriété offre-employeur avant toute mutation ; les changements sont consignés avec horodatage et identifiant interne du compte et disparaissent avec la candidature lors du retrait ou de la rétention. **Aucun email/SMS n'est envoyé**, même lors d'un changement vers « entrevue envisagée ». Le mot « entrevue envisagée » ne constitue pas une convocation.

L'accès réel aux candidatures reste **fermé** tant que les prérequis de lancement et l'activation commerciale du serveur ne sont pas confirmés.

## Modération des annonces avant publication — procédure opérateur

Un employeur validé **ne peut pas publier** une nouvelle annonce tant que son contenu n'a pas été approuvé. La création et toute modification d'annonce remettent `reviewStatus=pending`. Les tentatives de publication sans validation échouent avec HTTP 403. Le tableau de bord affiche « En vérification », « Approuvée » ou « À corriger ».

L'opérateur autorisé, après examen indépendant de chaque offre, utilise **dans l'environnement ayant accès à la même base PostgreSQL** :

```bash
node scripts/moderate-job.js UUID-ANNONCE
# Consultation seule, ne modifie rien
node scripts/moderate-job.js UUID-ANNONCE --decision=approve --operator=staff-id --confirm
# Ou, pour refuser/retirer une annonce explicitement visée :
node scripts/moderate-job.js UUID-ANNONCE --decision=reject --operator=staff-id --confirm
```

En production sans PostgreSQL, ou en preview lecture seule, ce script refuse les décisions. Il consigne l'horodatage, le code opérateur et l'approbation/refus avec l'annonce ; son historique **n'est pas rendu public**. Une décision de rejet retire l'offre de la publication lorsqu'elle y était. Aucun message automatique n'est envoyé à l'employeur ni à un tiers.

**Limitation vérifiable** : ce premier contrôle est opéré depuis un shell ayant déjà une permission administrative. Il ne constitue pas encore un **tableau de modération** ni une vérification indépendante d'identité via TAKATAK Auth. Le propriétaire doit désigner les opérateurs habilités et approuver le processus avant exploitation commerciale.

## Liens de candidature et confidentialité des jetons

Les **nouveaux** reçus de candidature utilisent `/#suivi=ID.JETON` (fragment d'URL). Le fragment est conservé localement dans le navigateur, sans être transmis dans le chemin de la requête HTTP initiale ni dans l'en-tête Referer. Les **anciens** liens `/?retrait=ID.JETON` restent reconnus pour permettre le retrait des dossiers antérieurs ; ils devraient être remplacés dès qu'un nouveau reçu est généré. L'en-tête HTTP `Referrer-Policy: no-referrer` évite la transmission involontaire de l'URL actuelle lors d'une navigation externe.

Le jeton représente toujours une capacité privée : il doit rester confidentiel, et une personne qui obtient le lien peut consulter l'état et demander le retrait. Ceci ne constitue pas une authentification candidat TAKATAK, ni une vérification d'identité suffisante pour une demande Loi 25 autre que le retrait déjà autorisé.

## Pages publiques d’offres d’emploi (partage et SEO)

Les offres **publiées** sont accessibles via un lien stable `/offres/ID`. Le serveur rend immédiatement les données publiques (titre, entreprise, lieu, type, date, description, salaire quand fourni) dans une page HTML native `lang=fr-CA` avec métadonnées et balisage `JobPosting` de schema.org. Les offres en brouillon ou absentes renvoient 404 ; les identifiants internes, commentaires de modération et données de candidats ne sont pas exposés. Le contenu est échappé côté serveur pour éviter les injections HTML.

Chaque page propose un lien vers le détail dans l’interface React (`/?offre=ID`), qui ouvre la même annonce après vérification de sa publication. La page de détail utilise un CSS local et aucune police ou ressource d'un tiers. La prévisualisation et tout environnement de lancement encore verrouillé renvoient `X-Robots-Tag: noindex, nofollow` : aucune prétention d’indexation ou de référencement commercial avant que le domaine live soit effectivement vérifié.

Référencement de Google et classement des pages **non prouvés** à cette étape ; vérifier domaine canonical HTTPS, indexation et annonces réelles autorisées en production avec le responsable de la conformité.

## Activation TAKATAK Auth

Le bridge est **désactivé par défaut**. L'activer uniquement après fusion/déploiement du contrat V1 EMPLOIDIRECT et application de sa migration `manage_employment`.

Configuration EMPLOIDIRECT :
- `TAKATAK_AUTH_ENABLED=true`
- `TAKATAK_AUTH_ORIGIN=https://takatak.ca`
- `TAKATAK_EMPLOIDIRECT_SERVICE_TOKEN=<secret dédié saisi par Matt>`

Configuration V1 correspondante :
- `EMPLOIDIRECT_EXPERIENCE_CALLBACK_URL=https://emploidirect.ca/auth/callback`
- le même `TAKATAK_EMPLOIDIRECT_SERVICE_TOKEN`

Quand le bridge est actif, l'inscription/connexion par mot de passe local est refusée HTTP 410. Le callback TAKATAK crée uniquement une session produit liée à `masterIdentityId + clientId`. L'entreprise reste `approved:false` jusqu'à vérification opérateur distincte. Si V1 retire le membership/permission, les requêtes employeur suivantes échouent même si le cookie EMPLOIDIRECT n'a pas encore expiré.
