# Déploiement Coolify / Contabo — EMPLOIDIRECT.CA

Le dépôt fournit maintenant un `Dockerfile` multi-stage : installation, tests et build sur le builder, puis exécution Node 22 sans droits root. Ne jamais construire sur un hébergement cPanel limité.

## Déploiement autorisé

1. Dans Coolify, ajouter une application depuis `takatakca/EMPLOIDIRECT.CA`, branche `main`, type **Dockerfile** (chemin `/Dockerfile`), en production seulement si le lancement est autorisé.
2. Brancher le domaine `emploidirect.ca` après validation DNS et HTTPS. Le reverse proxy Coolify doit envoyer les requêtes vers le port interne **3001**.
3. Configurer les variables **non commitées** : `NODE_ENV=production`, `PORT=3001`, `APP_ORIGIN=https://emploidirect.ca`, `DATABASE_URL` et éventuellement `DATABASE_SSL_CA_FILE`. Ne configurer `TRUST_PROXY=true` que si Coolify fait réellement confiance au proxy d'entrée.
4. Préparer la base PostgreSQL autorisée et ses sauvegardes avant le premier démarrage. Sans `DATABASE_URL`, le conteneur refuse intentionnellement de démarrer.
5. Vérifier `https://emploidirect.ca/api/health` (HTTP 200 + `ok:true`), connexion et déconnexion, isolation des offres par employeur, publications approuvées et retraits de candidatures.
6. Activer les alertes de santé, rotation des secrets, règles de sauvegarde/restauration et revue sécurité. Ne pas accepter de données personnelles avant validation de conformité et de TAKATAK Auth.

## Interdictions opérationnelles

- **Ne pas** considérer que ce Dockerfile provisionne PostgreSQL ou active automatiquement Coolify.
- **Ne pas** connecter la version Render gratuite en écriture. L'aperçu doit garder `PREVIEW_READ_ONLY=true`.
- **Ne pas** déployer simultanément deux environnements actifs acceptant des candidatures sans stratégie de base partagée, rétention, notification et bascule.
- **Ne pas** placer une base de données dans l'image Docker ni dans `.data` éphémère.

## CI / validation

`npm run check` valide les tests API et TypeScript. Le workflow CI vérifie aussi l'image Docker avec `docker build`. Déployer uniquement un commit testé. Le healthcheck Docker interroge l'API et son magasin de données ; HTTP 503 indique un stockage indisponible.

Voir aussi `docs/POSTGRESQL.md`, `docs/DEPLOIEMENT.md` et `ROADMAP.md`.

## Vérification humaine des employeurs — opérations LIVE seulement

L'API commerciale et le script opérateur doivent accéder à **la même base PostgreSQL** via `DATABASE_URL`. Dans le shell interne du conteneur Coolify, sans utiliser la prévisualisation Render :

1. Vérifier l'identité et la légitimité de l'entreprise hors application. Documenter cette vérification de manière appropriée, sans inscrire de renseignements personnels dans GitHub.
2. **Sans mutation**, inspecter : `node scripts/approve-employer.js adresse@entreprise.ca`.
3. Seulement après l'accord explicite nécessaire pour l'employeur concerné, exécuter : `node scripts/approve-employer.js adresse@entreprise.ca --confirm --operator=staff-id`.
4. Contrôler depuis un compte interne autorisé que la publication de ses offres est autorisée, puis vérifier que les autres organisations sont inchangées.

Le script refuse une approbation sur l'aperçu et refuse le stockage JSON en production. Il n'envoie pas de courriel et ne crée pas de service. Les champs `approvedAt` et `approvedBy` consignent l'heure et l'identifiant opérateur fourni. `approvedBy` constitue une piste d'audit interne, **pas** une authentification TAKATAK de l'agent ni une preuve de la qualité des justificatifs : l'identité/les rôles TAKATAK restent un prérequis de lancement.

## Verrou de lancement serveur (ajout du 6 décembre 2026)

Même si `NODE_ENV=production`, `DATABASE_URL` et `APP_ORIGIN` sont configurés, les écritures publiques restent **bloquées par défaut**. L'API doit être explicitement autorisée avec `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=true`, et le mode `PREVIEW_READ_ONLY=true` garde toujours priorité pour bloquer la collecte. Le signal `/api/meta.previewReadOnly` reflète le verrou serveur ; l'interface n'ouvre pas les formulaires quand il est actif.

**Ne pas** définir la variable d'activation avant les preuves exigées : identité TAKATAK maîtresse et droits par tenant, PostgreSQL durable/sauvegardes/restauration prouvée, conformité Loi 25, modération/abus, domaine HTTPS fonctionnel, validation E2E et **GO explicite de Matt**. Ce signal technique ne remplace ni l'accord humain par item pour les courriels et envois externes, ni la revue juridique.

Pour une installation Coolify initiale encore non autorisée en écriture, laisser `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=false`. La route `/api/health` peut rester disponible si le stockage est sain et `/api/meta.previewReadOnly` indique `true`, sans accepter d'inscription/candidature. La preview Render conserve `PREVIEW_READ_ONLY=true` indépendamment de ce flag.

## Modération des offres — opération administrative spécifique

Chaque offre créée ou modifiée attend une décision de modération avant publication ; l'approbation préalable de l'entreprise ne suffit plus. Inspecter `node scripts/moderate-job.js UUID` depuis le terminal interne du conteneur (dry-run). Après décision autorisée par élément, exécuter `--decision=approve|reject --operator=staff-id --confirm`. Le script refuse la prévisualisation et le stockage JSON commercial. L'historique est stocké avec l'annonce et ne doit pas être exposé aux visiteurs. Cette fonction **ne fournit pas une interface d'administration protégée** et doit être restreinte aux exploitants du serveur jusqu'à l'arrivée du contrat Auth maître.


## Contrôle public du domaine commercial — lecture seule

Le workflow `.github/workflows/live-guard.yml` s'exécute après une CI `push main` réussie et depuis un runner GitHub. Il reconstruit le frontend, calcule le même fingerprint SHA-256 que `/api/health.build`, puis vérifie `https://emploidirect.ca` sans donnée personnelle : HTTPS, santé, build exact, recherche par pertinence, bundle public, robots/sitemap fermés et refus HTTP 503 des écritures synthétiques tant que le verrou commercial est fermé. Ce garde ne remplace pas la preuve PostgreSQL de production, TAKATAK Auth, Loi 25 ni un E2E commercial après GO.


## Déclencheur Coolify authentifié — 12 décembre 2026

Le workflow `.github/workflows/deploy-coolify.yml` est séparé du garde LIVE public :
- il ne suit qu'une CI `push main` réussie (ou un lancement manuel explicite) ;
- il refuse un SHA CI périmé si `main` a avancé ;
- il est autorisé en continu par l'autorité opérateur permanente de Matt ;
- il valide que le webhook est sous `https://coolify.takatak.ca/api/v1/deploy` et dérive l'UUID de ressource depuis ce webhook sans l'imprimer ;
- il utilise uniquement les secrets `EMPLOIDIRECT_COOLIFY_DEPLOY_WEBHOOK` et `EMPLOIDIRECT_COOLIFY_API_TOKEN`, jamais committés ;
- après acceptation du webhook, il reconstruit l'artefact attendu et réutilise `scripts/verify-live-readonly.mjs` pour prouver le SHA/build exact servi.

Configuration GitHub restante :
- secrets Matt-only : `EMPLOIDIRECT_COOLIFY_DEPLOY_WEBHOOK` et `EMPLOIDIRECT_COOLIFY_API_TOKEN` ;
- `EMPLOIDIRECT_HTTPS_PRODUCTION_URL=https://emploidirect.ca` est optionnelle (valeur par défaut).
Le webhook doit contenir le paramètre `uuid` de la ressource EMPLOIDIRECT ; le workflow le dérive sans l'afficher.

Dans Coolify, activer « Include Source Commit in Build » afin que le build arg `SOURCE_COMMIT` atteigne le Dockerfile et soit exposé par `/api/health.release`.

**Séparation des portes :** ce pipeline déploie une version **verrouillée en lecture seule** tant que les exigences DB/Auth/Loi 25/E2E ne sont pas toutes fermées. Il ne définit jamais `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=true`.
