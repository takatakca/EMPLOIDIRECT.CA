# EMPLOIDIRECT.CA — état de finalisation factuel (6 décembre 2026)

> **Statut commercial : BLOQUÉ, NON 100 %.** Ce rapport distingue les changements vérifiés dans GitHub/Render des prérequis de la vraie production `emploidirect.ca`. Il ne donne pas un GO implicite et ne remplace pas les notes historiques.

## Source de vérité vérifiée

- Dépôt : https://github.com/takatakca/EMPLOIDIRECT.CA, `main` de départ de cette reprise `6ca1d35228e325bd08d08f8171ba718448d245b1`.
- Projet Drive EMPLOIDIRECT : note `2026-10-28 13:47 — EMPLOIDIRECT.CA — Note d'agent et suivi des commits`, actualisée au fil des sessions.
- Directives : `AGENTS.md`, `docs/AGENT_HANDOFF.md`, `docs/PRODUCTION_BLOCKERS_2026-12-06.md`, issue #9.
- Cible de production retenue par le propriétaire : **Coolify + PostgreSQL auto-hébergé**. Le service Render `emploidirect-preview` demeure un **aperçu en lecture seule** ; son statut `live` ne certifie jamais le domaine commercial.

## Travaux réellement intégrés dans `main` et preuves

| PR | Merge SHA | Résultat confirmé | CI main | Contrôle preview |
| --- | --- | --- | --- | --- |
| [#13](https://github.com/takatakca/EMPLOIDIRECT.CA/pull/13) | `6ba3172c8c7c0f9a667d35e2e324efba33f0150d` | Recherche avancée : filtrage par salaire horaire/annuel, ancienneté, tri, favoris paginés, recherches locales partageables | [47667012334](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47667012334) success | [47667062891](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47667062891) success |
| [#14](https://github.com/takatakca/EMPLOIDIRECT.CA/pull/14) | `577246e40ad0e592a9792ed2906fc4b7629e01ac` | Polices externes retirées, CSP de production, focus clavier des dialogues | [47667160451](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47667160451) success | [47667230174](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47667230174) success |
| [#15](https://github.com/takatakca/EMPLOIDIRECT.CA/pull/15) | `e43c931e9996a7b8784e6bec3f695c0e9293d56a` | Suivi privé des candidatures et statuts d'avancement employeur sans email | [47667404141](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47667404141) success | [47667469118](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47667469118) success |
| [#16](https://github.com/takatakca/EMPLOIDIRECT.CA/pull/16) | `e24499021de605204f6d801eae0ac715d5b84623` | Vérification manuelle du contenu des offres obligatoire avant publication, audit privé | [47667741016](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47667741016) success | [47667812689](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47667812689) success |
| [#17](https://github.com/takatakca/EMPLOIDIRECT.CA/pull/17) | `8119a7bb0edc21e28e5a172beda1cdd00f1edfd8` | Nouveau lien privé via fragment URL, `Referrer-Policy: no-referrer`, guide CAI Loi 25 | [47667975561](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47667975561) success | [47668040136](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47668040136) success |
| [#18](https://github.com/takatakca/EMPLOIDIRECT.CA/pull/18) | `7322b7f6d41939bd0b859c66d4523026468c6d63` | Page permanente `/offres/:id` uniquement pour offres réellement publiées ; HTML sécurisé, microdonnées JobPosting et `noindex` en aperçu | [47668309889](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47668309889) success | [47668371689](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47668371689) success |

Le fournisseur Render signale le merge `7322b7f6` `live` sur **le service de prévisualisation**. Les tests HTTP distants de lecture seule sont réussis ; cela ne démontre pas des candidatures réelles.

## Tous les SHA de la reprise (commits réellement poussés)

- PR #13 branche : `d57dde0f8d9f5604d2e8c0b079761d17fe8f6526`, `dd4710f7cee2dc58971465c03890fcd8a9d34a8c`, `a97f438030a6177681c34847c543f6d251e19266`, `452580e53813c7423b8618e7f1fa8b8ce6d41775`, `42b4b261569d782a47fa5fc38d22522a3ca5f965`, `8c933bedab0b7646935aa1ba8b223a33af0cf644`, `44d20515b02556ab53c58ef33e034c5503c48b89`.
- PR #14 branche : `68b2b593afc77347fc55358db537b1127cda9d1a`.
- PR #15 branche : `223eadfd3dbd71126717fa7849550394890ea1dd`, `4e387cabab54c61370d57f0a7e88ac812d7a5e9d`.
- PR #16 branche : `50c48249f5c6e31503be5f137117e33c4a537924`, `9794dfafb0e7c206464e23ed594953bef5b82fcf`.
- PR #17 branche : `d8af9c1f96c882e229460145a7ff64e6af60933d`, `631a92c452be633c5657369cb8a8fb29154a21af`, `7a1551bdd467507721bf0061edd8b4f53448edd9`.
- PR #18 branche : `23c8f8ec20f2571c0a2346cb96c93c8929be928f`, `8bbb6e47c1ba529e6415dfcb2be516119f32c07b`.

## Concurrent analysé

Concurrent **unique** : **Jobillico**, produit québécois. Recherche d'emploi, alertes, jumelage de profils et pages employeurs décrits publiquement. Audit et sources officielles : `docs/COMPETITIVE_AUDIT_JOBILLICO_2026-12-06.md`. Fonctions utiles sans nouveau prestataire ajoutées (recherche, rémunération, liens partageables et pages d'offres). **Ne pas dire égalité/parité complète** : alertes SMTP, matching intelligent validé, profils candidats publics et profils employeurs enrichis ne sont pas construits.

## Blocages restant à l'exploitant, NON VALIDÉS

1. **Infrastructure LIVE** : service Coolify, serveur/UUID, paramètres internes, domaine `emploidirect.ca`, route HTTPS/TLS et /api/health vérifiés de bout en bout. Le dernier ancien workflow MochaHost échouait avant tout transfert à la vérification des paramètres SSH/variables : voir `docs/PRODUCTION_BLOCKERS_2026-12-06.md`.
2. **Données durables** : PostgreSQL privé sur Coolify, migration de schéma si nécessaire, sauvegardes chiffrées et **test de restauration réel**, comptes SQL à privilèges minimaux. Le `pg_dump/pg_restore` CI synthétique n'est pas un test de reprise commerciale.
3. **Identité** : contrat versionné TAKATAK Auth maître, vérification des comptes et courriels, récupération d'identité, rôles, entitlements et autorisations par tenant côté serveur; non branché dans l'application.
4. **Exploitation** : modération confiée à des administrateurs réellement autorisés, approbation indépendante des entreprises et annonces, audit/anti-fraude, politique anti-discrimination.
5. **Loi 25 / juridique** : responsable nommé et coordonnées publiques, politiques et avis de collecte approuvés, EFVP et registre incidents, droits d'accès/correction/portabilité, revue légale et WCAG. Guide des preuves requises : `docs/LOI25_LAUNCH_READINESS_2026-12-06.md`.
6. **Communications** : aucun email/SMS/notification externe activé; consentement, SMTP et oui explicite de Matt pour **chaque item** avant envoi.
7. **Feu vert** : après validations E2E et production, le propriétaire doit autoriser explicitement la collecte et l'exploitant doit configurer `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=true` ; **NE PAS** configurer maintenant.

**Bilan : fonctionnalité de code améliorée et prouvée via GitHub + Render preview. Production commerciale NON PRÊTE / NON VÉRIFIÉE. AUCUN ACHAT, AUCUN ENVOI EXTERNE, AUCUNE NOUVELLE CANDIDATURE RÉELLE, AUCUN CHANGEMENT DNS.**

## PR #19 et contrôle du 6 décembre 2026 — SEO technique

| PR | Merge SHA | Livraison | CI branche | CI main | Preview |
| --- | --- | --- | --- | --- | --- |
| [#19](https://github.com/takatakca/EMPLOIDIRECT.CA/pull/19) | `0c15dec685968e125fa94499d3a7fcfd67e40f71` | Sitemap dynamique des seules offres publiées, `robots.txt` conditionnel, exclusion complète en aperçu/verrou | [47668515881](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47668515881) success | [47668594704](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47668594704) success | [47668653008](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47668653008) success |

Les tests confirment la génération du sitemap pour les annonces publiées, l'exclusion des brouillons, le refus d'indexation en aperçu et le verrou `noindex`. Aucun statut d'indexation Google n'est revendiqué.

## Audit concurrent enrichi

Jobillico reste l'unique concurrent étudié. Consultation directe du site, FAQ alertes et répertoire employeurs : il présente téléversement CV, matching automatisé, profils candidats visibles selon consentement, alertes quotidiennes/hebdomadaires et répertoire filtrable d'employeurs. EMPLOIDIRECT a livré recherche avancée, pages d'annonces, suivi privé, modération et SEO technique. Répertoire/profils employeurs, matching candidat et alertes SMTP demeurent des lacunes ; ne pas prétendre à la parité complète. Voir `docs/COMPETITIVE_AUDIT_JOBILLICO_2026-12-06.md`.

## Vérification documentaire consolidée

- Main documentaire `086ca77ea82e69cabfba5b6d30419c31bc80dadb`.
- CI `47668668998` SUCCESS (validate, Docker, PostgreSQL + restauration synthétique).
- Preview `47668720495` SUCCESS en lecture seule.
- Issue #9 demeure ouverte ; PR #19 fusionnée ; aucune PR ouverte à la dernière vérification avant ce checkpoint.
- Aucune connexion Coolify utilisable vérifiée, aucune base PostgreSQL de production/restauration commerciale, aucune fédération TAKATAK Auth, aucun GO Loi 25 et aucun domaine commercial HTTPS/healthcheck prouvés.
- Aucun achat, aucun envoi externe, aucune candidature réelle, aucun changement DNS, aucun secret modifié. Le verrou commercial demeure fermé.

**Bilan inchangé : améliorations applicatives livrées et vérifiées ; lancement commercial non complété à 100 %.**
— Taktak

## Mise à jour post-fusion — 10 décembre 2026 (America/Toronto)

- **PR #20 fusionnée** par squash à 16:56:46 EST : commit main `017b477dd47d5e3ce8269fa888456d86eb28b48c`. Contenu : sélecteur FR/EN/ES, langue navigateur et préférence persistante, parcours essentiels traduits, pop-up employeur et aide locale, politique trilingue, consentement employeur exigé et horodaté côté serveur. Aucun montant/rabais inventé; aucune alerte, IA, CV téléversé, SMTP ou envoi ajouté.
- Correctif de finalisation dans la PR : les comptes existants sont mémorisés par appareil lors de leur connexion, ce qui conserve la suppression du pop-up après déconnexion. Test ajouté : horodatage de consentement enregistré côté serveur et absent des réponses inscription/connexion.
- **CI tête PR #20** #48656739760 : SUCCESS (validation TypeScript/tests, Docker, PostgreSQL 16 transactions/rétention et sauvegarde/restauration synthétique).
- **CI main post-merge** #48656997900 : SUCCESS, trois jobs.
- **Preview guard** #48657102791 : SUCCESS. Contrôles sur `emploidirect-preview.onrender.com` : health/meta/jobs HTTP 200, `previewReadOnly:true`, et essais d'écriture testés HTTP 503. Aucune donnée personnelle réelle.
- **État commercial** : non prouvé LIVE. Accès Web de cette session à `https://emploidirect.ca/` et `/api/health` en erreur interne; résolution DNS impossible depuis le conteneur courant. Il ne s'agit pas d'une preuve de panne DNS mondiale. Aucun Coolify connector/panneau ou workflow Coolify disponible; pas de déploiement commercial déclenché. Le workflow MochaHost demeure manuel et désactivé par défaut.
- **Données / infrastructure** : aucun PostgreSQL commercial persistant ni restore réel vérifié; les tests CI ne sont qu'éphémères/synthétiques. Pas de preuve Auth maître TAKATAK, de SMTP, de sauvegardes de production ni de tests E2E commercial. `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED` fermé.
- **Loi 25** : texte trilingue et consentement employeur en place, mais coordonnées officielles de Pierre Lévesque et canal de demande inconnus/non vérifiés; accès/rectification/portabilité et approbations/EFVP/registre restent à opérationnaliser. Non certifié.
- **Concurrent** : revalidation directe Jobillico du 10 décembre confirme recherche à filtres, alertes, CV/matching et parcours candidat. Voir `docs/COMPETITIVE_AUDIT_JOBILLICO_2026-12-06.md`. Les performances, taux de conversion et indexation des deux sites ne sont pas comparés faute de mesures réelles.
- **Drive** : connecteur Google Drive absent dans cette session; les notes sont conservées dans GitHub uniquement.
- Issue P0 #9 reste ouverte. **Conclusion : PR #20 en main, CI et aperçu lecture seule verts; pas 100 % ni LIVE commercial.** Aucun email TERMINÉ envoyé.


## Reprise finale supplémentaire — 10 décembre 2026 (America/Toronto)

- **PR #22 fusionnée** à 17:03:50 EST, commit `a6616e782d11a67a61a64b9fd0c9b0bbb68b13c5` : localisation FR/EN/ES de l'accueil, recherche, filtres, résultats, CTA employeur et pied de page; valeurs API de filtre restent inchangées.
- **CI main #48658286190** SUCCESS pour validate, Docker et PostgreSQL 16. **Preview guard #48658397224** SUCCESS.
- **État public rapporté dans un checkpoint distinct à 21:59 UTC, avant PR #22** : domaine résolu vers `209.145.49.63`, `/api/health` HTTP 200, mais `/api/meta` = `previewReadOnly:true`, `X-Robots-Tag: noindex, nofollow`, `robots.txt` bloque tout, sitemap 404, `/api/jobs` zéro offre et bundle en ligne jusqu'à PR #19 (donc antérieur à PR #20). Ce constat n'est pas une vérification post-PR #22; les outils Web de cette session échouent encore à charger le domaine. Site répondant dans un environnement, mais non prouvé LIVE commercial.
- La localisation n'est pas complète sur l'ensemble des espaces : des libellés de taxonomie/cartes d'offres et plusieurs écrans du tableau de bord employeur restent en français. Ne pas revendiquer une expérience entièrement EN/ES.
- Le benchmark couvre maintenant Jobillico, Indeed Canada et Job Bank. Voir le rapport concurrent, qui note les CTA/UX et les écarts, mais n'invente aucun taux de conversion ni score Core Web Vitals.
- Le verrou commercial reste fermé; aucun déploiement explicite ou écriture de production n'a eu lieu. Issue P0 #9 reste ouverte. **Pas 100 %, pas LIVE commercial.**

## Revalidation de session — 2026-12-10 17:23 EST

**Résultat vérifiable :** dépôt `takatakca/EMPLOIDIRECT.CA`; dernier commit documentaire observé `ce9d35f56301210605c6e6964785b980c2745483`; PR #20/#22 fusionnées. CI push #48659234355 SUCCESS avec trois jobs : `validate` (dont `npm run check`), `docker`, `postgres-integration` (transactions/rétention + backup/restore synthétiques). Preview guard #48658397224 SUCCESS sur le commit PR #22, preview en lecture seule; pas de preuve d'un nouveau contrôle preview après #48659234355.

**Non vérifié / non finalisé :** Coolify et rollback; PostgreSQL commercial persistant et restore réel; TAKATAK Auth maître; processus Loi 25 complet; SMTP; E2E commercial; DNS/TLS et bundle du domaine après PR #22; GO propriétaire. La localisation EN/ES reste incomplète dans les taxonomies/cartes d'offres et l'espace employeur. L'issue P0 #9 reste ouverte et le verrou commercial fermé.

**Limite de synchronisation :** aucun connecteur Google Drive n'est disponible dans cette session. Handoff et task queue ont été consolidés dans GitHub; Drive reste à synchroniser dès qu'un connecteur/accès d'édition est disponible.

**Conclusion :** CI code verte; preview technique antérieure vérifiée en lecture seule; **pas 100 %, pas LIVE commercial**. Aucun achat, service, secret, DNS, donnée réelle, envoi externe ou ouverture d'écritures n'a été effectué.


## Réconciliation GitHub — 11 décembre 2026, 20 h 04 HNE

Vérification API directe effectuée pendant cette reprise :

- `main` confirmé à `63f54e47ce25f55713c08a659b2f77a17ce8b752`. CI push `48668484319` : SUCCESS, trois jobs `validate`, `postgres-integration`, `docker`. Le contrôle preview `48670211601` : SUCCESS, mais il précède l'ajout du contrôle de correspondance exacte du SHA par la PR #29.
- PR #29, tête `3bedf2adc0e0acde3c1fb76d1f9275b2fd03fdd8), reste OPEN; CI `48672500821` SUCCESS. Elle exige `/api/health.release == workflow_run.head_sha` et un `build` SHA-256 valide. Elle n'est pas fusionnée.
- PR #30, tête `52194c10fdc3e37943781830bd9ccecf3fddd77f), reste OPEN; CI `48684612948` SUCCESS (validate, Docker, PostgreSQL). Divulgations FR/EN/ES sur collecte et stockage local; traitement hors Québec fail-closed. Coordonnées officielles et processus Loi 25 non validés.
- PR #31, tête `7e95960fbbdee4ba8d56faba418b1f49a1ca2e99`, reste OPEN; CI `48684932783` SUCCESS (validate, Docker, PostgreSQL). Attribution `approvedBy` dans la piste d'approbation employeur; ceci ne remplace pas l'authentification TAKATAK des opérateurs.
- Les PR #29, #30 et #31 indiquent explicitement qu'elles ne doivent pas être fusionnées sans accord explicite de Matt. Elles restent donc non fusionnées malgré leurs CI vertes.
- Issue P0 #9 reste OPEN. Le dernier checkpoint détaillé vérifiable est le commentaire #7605780081 (11 décembre 00:51 UTC). Il confirme le verrou commercial fermé et les portes owner-only.
- Aucune nouvelle preuve HTTPS/Render/Coolify ou domaine commercial n'a été produite dans cette reprise. Le dernier contrôle externe consigné (#7603545009, 10 décembre 18:05 HNE) signalait Render preview sur 63f54e47 en lecture seule, mais le domaine commercial servait encore les anciens bundles et `/api/jobs?sort=relevance` retournait HTTP 400. Cela ne doit pas être extrapolé comme statut réseau actuel.
- Aucun accès Coolify, PostgreSQL commercial persistant/restauration réelle, bridge TAKATAK Auth, SMTP autorisé, coordonnées/canal Loi 25, E2E commercial ou GO explicite n'est prouvé. `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED` doit rester fermé.
- Google Drive : le commentaire #7603545009 affirme qu'un journal a été retrouvé, mis à jour et relu dans une autre session; le connecteur Google Drive est toutefois indisponible/désactivé dans la présente session. Cette mise à jour Drive n'est donc pas vérifiable ici et aucune nouvelle écriture Drive n'est revendiquée.
- Aucun achat/paiement, secret, DNS, déploiement commercial, donnée réelle, candidature, email externe ou déverrouillage n'a été effectué. Aucun email « TERMINÉ » ne doit être envoyé.

### Actions suivantes
1. Obtenir l'accord explicite de Matt sur chacune des PR #29, #30 et #31 avant fusion.
2. Obtenir l'accès autorisé Coolify et vérifier service/source/branche/déploiement/rollback; identifier le PostgreSQL commercial existant et prouver une sauvegarde/restauration isolée.
3. Versionner le bridge TAKATAK Auth et les rôles/tenants/sessions révocables; ne pas inventer d'endpoint ou de secret.
4. Faire valider coordonnées/canal du responsable Loi 25, EFVP/registre/ententes et traitement hors Québec.
5. Faire autoriser le transport SMTP existant et ses usages.
6. Après seulement ces preuves : E2E staging puis commercial, TLS/health et assets sur les deux domaines, puis GO propriétaire distinct avant activation des écritures.


## Reprise et vérification — 11 décembre 2026, 09 h 23 HNE

Contrôle GitHub effectué à nouveau :
- Tête courante de `main` : `6b977da41a8e9eae26a832a2571cd8fd8847c60b` (dernier commit documentaire). Son CI push `48687275637` est SUCCESS; jobs `validate`, `docker`, `postgres-integration` tous terminés SUCCESS.
- Garde preview `workflow_run` sur ce SHA : runs `48687713896` et `48687688957` SUCCESS; job `preview-guard` réussi. Le log du job `149654741651` confirme le checkout de main au SHA exact `6b977da41a8e9eae26a832a2571cd8fd8847c60b` et le succès du contrôle read-only : santé, bundle public traduit, robots/sitemap privés et écritures de test HTTP 503.
- Important : relecture du workflow et du script sur main montre que le garde actuellement fusionné **ne compare pas encore** `/api/health.release` à un SHA attendu. Cette amélioration se trouve dans la PR #29, toujours ouverte; ne pas confondre le succès du garde actuel avec la preuve de correspondance de release.
- PR #29 : OPEN, non fusionnée, mergeable=true, tête `3bedf2adc0e0acde3c1fb76d1f9275b2fd03fdd8`, CI `48672500821` SUCCESS. Description demande l'accord explicite de Matt avant fusion.
- PR #30 : OPEN, non fusionnée, mergeable=false au dernier relevé, tête `52194c10fdc3e37943781830bd9ccecf3fddd77f`, CI `48684612948` SUCCESS. La transparence Loi 25 reste non validée légalement; vérifier/rebaser les conflits éventuels après autorisation.
- PR #31 : OPEN, non fusionnée, mergeable=false au dernier relevé, tête `7e95960fbbdee4ba8d56faba418b1f49a1ca2e99`, CI `48684932783` SUCCESS. `approvedBy` n'est pas une authentification maître; vérifier/rebaser les conflits éventuels après autorisation.
- Les trois PR portent une consigne explicite de non-fusion sans accord de Matt. Aucun merge n'a été exécuté.
- Nouveau contrôle HTTPS direct depuis l'environnement de cette session : DNS échoue (curl code 6) pour preview Render, `emploidirect.ca` et `www.emploidirect.ca`. Cela ne prouve pas une panne globale; il n'y a donc pas de nouvelle preuve HTTP indépendante pour les domaines. Le dernier relevé externe historisé dans #7603545009 montrait l'aperçu sur 63f54e47 en lecture seule, mais le domaine commercial sur d'anciens bundles et le tri par pertinence HTTP 400. Ne pas le présenter comme preuve actuelle.
- Google Drive est toujours `DISABLED_BY_ADMIN` / `NOT_AVAILABLE` au contrôle du répertoire de plugins. Aucune lecture ni écriture Drive possible dans cette session; aucun sync Drive n'est revendiqué.
- Verrou `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED` maintenu fermé. Aucun achat/paiement, secret, DNS, déploiement commercial, donnée réelle ou email externe.

### Blocages exacts et prochaine action
1. Matt doit donner un accord explicite de fusion pour #29, #30, #31 ou préciser celles à refuser. #30 et #31 sont actuellement non mergeables; après autorisation, rebase/correction de conflits et CI complète avant merge. Ne pas contourner la règle propriétaire.
2. Connecter/autoriser l'intégration Render (non installée) ou fournir un accès opérateur autorisé à la ressource de preview; confirmer deployment, service et logs. Répéter HTTPS depuis un réseau indépendant jusqu'à obtenir des preuves fraîches.
3. Fournir accès Coolify autorisé, service/branche/variables/rollback et accès PostgreSQL commercial; prouver backup chiffré et restauration isolée réelle.
4. Finaliser le bridge TAKATAK Auth versionné (tenants, rôles, sessions révocables), les coordonnées/canal Loi 25 et documents EFVP/registre/ententes, ainsi que le SMTP existant autorisé.
5. Après ces prérequis seulement : E2E staging/commercial, vérification des deux domaines (TLS, SHA/release, bundles, health, pertinence), puis GO explicite propriétaire distinct avant ouverture des écritures.


## Reprise de vérification — 11 décembre 2026, 11 h 48 HNE

### État GitHub confirmé
- `main` au début de cette vérification : `7fabe1e0c479674859e08d3a2ac7669104af41bc`.
- CI push `48802146788` : SUCCESS sur ce SHA. Les trois jobs `validate`, `docker` et `postgres-integration` sont terminés avec succès. PostgreSQL CI reste une base éphémère; l’exercice de backup/restore est synthétique, pas une restauration de la base commerciale.
- Preview guard `48802422838` : SUCCESS. Le job `150043706776` a checkout exactement `7fabe1e0c479674859e08d3a2ac7669104af41bc` (confirmation `git log -1`) puis a passé le probe distant Render : health/meta/jobs 200, `previewReadOnly:true`, page HTML/noindex et bundle public contrôlés, robots Disallow, sitemap 404, toutes les écritures synthétiques testées HTTP 503. Les runs de garde 48802382658, 48802307958 et 48802223638 sont aussi SUCCESS; 48802210238 est CANCELLED.
- Limite P0 : le workflow actuellement sur `main` checkout `ref: main` et le script `scripts/verify-preview.mjs` ne lit/compare toujours pas `GET /api/health.release` au SHA CI attendu. Le log n'expose pas non plus l'empreinte de build. Le succès du guard prouve le comportement read-only de l'aperçu, pas l'identité exacte du release déployé. La PR #29 contient ce renforcement; elle n'est pas fusionnée.
- La branche `main` est actuellement signalée `protected:false`; la réponse de protection indique aussi `enabled:false` et aucun required status check. À traiter comme un risque de gouvernance distinct de la CI verte.

### PR ouvertes — aucun merge ni approbation
- #29 — head `3bedf2adc0e0acde3c1fb76d1f9275b2fd03fdd8`, CI `48672500821` SUCCESS sur ce head; `open`, `mergeable_state=clean`, 2 commits en avance et 10 en retard sur `main`, aucune revue enregistrée. La PR ajoute le contrôle du SHA release et du fingerprint SHA-256. Le corps demande l'accord explicite de Matt avant fusion.
- #30 — head `52194c10fdc3e37943781830bd9ccecf3fddd77f`, CI `48684612948` SUCCESS sur ce head; `open`, `mergeable_state=dirty`, 4 commits en avance et 10 en retard, aucune revue enregistrée. La PR ajoute les divulgations de collecte FR/EN/ES et le verrou de traitement hors Québec. GitHub signale un conflit à résoudre; réconcilier le changement avec le `main` actuel puis relancer toute la CI seulement après autorisation de poursuivre. Le corps demande l'accord explicite de Matt avant fusion.
- #31 — head `7e95960fbbdee4ba8d56faba418b1f49a1ca2e99`, CI `48684932783` SUCCESS sur ce head; `open`, `mergeable_state=clean`, 5 commits en avance et 10 en retard, aucune revue enregistrée. Ajoute `approvedBy` et le garde-fou CLI `--confirm` + `--operator`; cela ne fournit toujours pas une authentification TAKATAK. Le corps demande l'accord explicite de Matt avant fusion.
- Les trois branches utilisent encore le point de base historique `63f54e47ce25f55713c08a659b2f77a17ce8b752`; les succès CI ci-dessus concernent leurs heads actuels au moment des runs, pas une validation après réconciliation avec le `main` courant. Ne rien fusionner sans autorisation écrite explicite de Matt pour chaque PR.

### Vérification réseau et intégrations
- Les probes externes exécutés depuis cet environnement vers preview, emploidirect.ca et www.emploidirect.ca échouent à la résolution DNS (curl exit 6); l'ouverture directe par l'outil web est également indisponible. Cela ne prouve pas une panne DNS globale. Le runner GitHub Actions a toutefois accédé avec succès à l'aperçu Render dans le guard ci-dessus.
- Aucune preuve fraîche n'a été obtenue pour les domaines commerciaux (TLS, release exact, bundles, health, recherche/tri pertinence, indexabilité ou parcours candidats/employeurs). Ne pas présenter les anciens contrôles du 10 décembre comme preuve LIVE actuelle.
- Render : connecteur visible mais `installed=false`; aucun compte/service Render connecté dans cette session. Aucun accès Coolify exploitable n'est connecté/vérifié. Aucun changement de déploiement, DNS, secret ou base commerciale n'a été fait.
- Google Drive : recontrôle du répertoire de plugins = `DISABLED_BY_ADMIN`, `NOT_AVAILABLE`, `installed=false`. Aucune lecture/écriture Drive possible; aucune synchronisation Drive n'est revendiquée.

### Blocages exacts et action attendue
1. **Propriétaire Matt — décision PR** : fournir un accord écrit explicite par PR (#29 et/ou #30 et/ou #31), ou indiquer laquelle refuser. Aucun avis/review n'est enregistré. Après autorisation, résoudre le conflit de #30, actualiser les branches avec `main`, puis exiger une CI verte sur les nouveaux heads avant toute fusion. Aucun merge ni auto-merge ne doit être activé avant cette décision.
2. **Opérateur Render/Coolify — accès lecture seule** : connecter le compte Render autorisé ou donner un accès opérateur read-only au service/à la preview et fournir l'accès Coolify autorisé (service, branche, journaux, variables non secrètes pertinentes, rollback). Ensuite relever release SHA/build depuis la plateforme et effectuer les contrôles HTTPS depuis un réseau indépendant.
3. **Opérateur base de données** : identifier la PostgreSQL commerciale persistante, fournir un accès approuvé et démontrer sauvegarde chiffrée + restauration isolée réelle. Les tests PostgreSQL CI et le backup/restore synthétique ne satisfont pas cette porte.
4. **Propriétaire/administrateur TAKATAK** : fournir le contrat/bridge Auth versionné et les accès approuvés pour tenants, rôles, sessions révocables, récupération et authentification des opérateurs. `approvedBy` seul n'est pas une identité authentifiée.
5. **Responsable Loi 25** : confirmer officiellement l'identité et les coordonnées/canal fonctionnel de la personne responsable, l'EFVP, le registre, les durées de conservation, les fournisseurs et lieux de traitement ainsi que les ententes/évaluations hors Québec.
6. **Opérateur communications** : fournir le transport SMTP existant et une autorisation explicite d'usage; aucun email n'est envoyé dans cette tâche.
7. **Go-live** : exécuter staging puis E2E commercial sans données réelles non autorisées, prouver DNS/TLS, release SHA/build exact, bundles, health, recherche/tri, indexabilité approuvée, backups/rollback et parcours. Matt doit ensuite donner un GO commercial explicite distinct avant toute ouverture de EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED.

Garde-fous de cette reprise : aucun merge, aucune approbation/revue, aucun partage de données personnelles, aucun email, achat/paiement, secret consulté/modifié, changement DNS, déploiement commercial, mutation de base commerciale ou ouverture du verrou d'écriture.

## Reprise — 11 décembre 2026, contrôle suivant (16:53 UTC environ)

### État main / CI / preview
- `main` relu au SHA `ef28d36282a46b3a2643a644f10744ca8751fcc0`; `protected:false`, `protection.enabled:false` (la lecture publique des réglages détaillés de protection n'est pas autorisée par l'intégration).
- CI `48829829891` SUCCESS sur ce SHA : `validate`, `docker`, `postgres-integration` tous SUCCESS. PostgreSQL est un service éphémère CI; la sauvegarde/restauration testée est synthétique et ne démontre pas la restauration de la DB commerciale.
- Preview guard `48829938052` SUCCESS; job `150141294445` a checkout exactement `ef28d36282a46b3a2643a644f10744ca8751fcc0` et affiche le PASS : aperçu Render sain, traductions présentes, robots/sitemap privés et toutes les écritures sondées HTTP 503.
- La limitation de preuve reste entière : `.github/workflows/preview-guard.yml` checkout `main`, et `scripts/verify-preview.mjs` vérifie `health.ok` sans comparer `health.release` au SHA attendu ni vérifier/consigner le fingerprint build. Le guard confirme le comportement preview read-only, pas l'identité exacte du release. La mise à niveau est dans la PR #29 non fusionnée.

### PR #29–#31 (heads inchangés, vérification relue)
- #29 head `3bedf2adc0e0acde3c1fb76d1f9275b2fd03fdd8`; CI `48672500821` SUCCESS; open, mergeable actuellement `true`; comparaison `main...head` diverged, 2 commits ahead / 15 behind du merge-base `63f54e47ce25f55713c08a659b2f77a17ce8b752`; aucun commentaire ni review. Le merge reste interdit sans accord explicite de Matt.
- #30 head `52194c10fdc3e37943781830bd9ccecf3fddd77f`; CI `48684612948` SUCCESS; open, mergeable `false` (conflit / état dirty); 4 ahead / 15 behind du même merge-base; aucun commentaire ni review. Résoudre le conflit et réactualiser sur `main` après autorisation propriétaire seulement.
- #31 head `7e95960fbbdee4ba8d56faba418b1f49a1ca2e99`; CI `48684932783` SUCCESS; open, mergeable actuellement `true`; 5 ahead / 15 behind du même merge-base; aucun commentaire ni review. `approvedBy` ne remplace pas l'authentification TAKATAK. Ne pas fusionner sans accord explicite de Matt.
- Ces CI vertes ont été exécutées sur les anciens heads, pas après intégration des 15 commits `main` récents. Réactualiser/rebase et relancer la CI avant toute fusion autorisée.

### Déploiement et blocage opérateur retrouvé dans les logs
- `.github/workflows/deploy.yml` sur `main` est encore `Legacy MochaHost deploy (manual opt-in only)`; aucune configuration de pipeline Coolify n'est présente dans ce workflow. Il exige un déclenchement manuel avec `owner_approved=true` et `vars.EMPLOIDIRECT_ENABLE_LEGACY_MOCHAHOST == 'true'`.
- Historique des 189 Actions runs relu : dernier run `Deploy EMPLOIDIRECT to MochaHost` = `47605898991` (6 décembre 2026, SKIPPED); les runs `47602832342` et `47602822139` (6 décembre) sont FAILED; aucun run de déploiement plus récent sur `main`.
- Logs exacts `47602832342` / job `145934717319` : validation arrêtée avant checkout/build/transfert, avec `HOST`, `PORT`, `USER`, `APP_ROOT`, `URL`, `PRIVATE_KEY` et `KNOWN_HOSTS` vides. Le script dit explicitement que le déploiement n'est pas configuré. Le run `47593893449` échoue au même contrôle. Aucune valeur secrète n'a été lue ou publiée.
- Pour l'ancien pipeline MochaHost seulement, un administrateur/owner devrait renseigner dans les paramètres GitHub Actions les variables `EMPLOIDIRECT_PRODUCTION_HOST`, `EMPLOIDIRECT_PRODUCTION_PORT` (optionnel), `EMPLOIDIRECT_PRODUCTION_USER`, `EMPLOIDIRECT_PRODUCTION_APP_ROOT`, `EMPLOIDIRECT_PRODUCTION_URL`, les secrets `EMPLOIDIRECT_SSH_PRIVATE_KEY` et `EMPLOIDIRECT_KNOWN_HOSTS`, puis activer `EMPLOIDIRECT_ENABLE_LEGACY_MOCHAHOST` et approuver explicitement ce déploiement précis. Ce n'est pas l'architecture cible Coolify; ne pas activer cette voie legacy sans décision propriétaire. Préférer l'accès opérateur Coolify autorisé et un workflow validé pour la cible retenue.

### Preuve publique indépendante / connecteurs
- Nouvelle tentative directe read-only depuis l'environnement : `curl` retourne exit 6 (Could not resolve host) pour preview `/api/health`, `/api/meta`, `/api/jobs?sort=relevance`, ainsi que les trois mêmes chemins sur `emploidirect.ca` et `www.emploidirect.ca`. L'ouverture HTTPS directe avec l'outil web est indisponible aussi. Cela limite cette session et ne prouve pas une panne DNS mondiale.
- Le runner GitHub Actions confirme le service d'aperçu à `48829938052`; aucune preuve fraîche n'est disponible pour les deux domaines commerciaux, TLS, release/build, indexation ou recherche de production.
- Connecteur Render : disponible mais non installé (`installed:false`); aucun service Render/Coolify connecté ou inspecté dans cette session.
- Google Drive recontrôlé : `DISABLED_BY_ADMIN`, `NOT_AVAILABLE`, `installed:false`. Aucune lecture/écriture possible; aucune synchronisation Drive n'est revendiquée.

### Prochaines actions et détenteurs
1. **Matt / propriétaire** : décision écrite explicite pour chaque PR (#29, #30, #31), fusion autorisée ou refusée; aucune review/commentaire propriétaire à cette vérification. Ne pas fusionner automatiquement.
2. **Mainteneur GitHub autorisé** : après décision de Matt, rebaser les PR approuvées sur `main`, résoudre le conflit #30 si elle est approuvée, exécuter la CI sur les nouveaux heads, puis demander/obtenir les reviews requises. Configurer aussi la protection de `main` et les status checks obligatoires.
3. **Owner infrastructure / opérateur** : confirmer la cible (Coolify/PostgreSQL auto-hébergé plutôt que MochaHost legacy), connecter l'accès Render read-only et l'accès Coolify autorisé; fournir service, branche, journaux, variables non secrètes pertinentes, health et rollback. Ne pas partager de secrets dans les notes.
4. **Opérateur DBA** : prouver DB PostgreSQL persistante, sauvegarde chiffrée, rétention et restauration isolée réelle avec accès approuvé.
5. **Administrateur TAKATAK** : finaliser le bridge Auth maître (tenants, rôles, sessions révocables, récupération et identité opérateur authentifiée).
6. **Responsable Loi 25** : confirmer officiellement le responsable et son canal, EFVP, registre, fournisseurs/lieux, ententes et évaluations hors Québec.
7. **Opérateur communications** : autoriser le transport SMTP existant si requis; aucun email n'est envoyé dans cette tâche.
8. **GO commercial** : après staging + E2E, vérifier les deux domaines depuis réseau indépendant (TLS, release SHA/build exact, bundles, health, tri pertinence, indexation approuvée), backup/rollback et parcours; obtenir un GO explicite séparé de Matt avant d'ouvrir `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED`.

Garde-fous maintenus : aucun merge, approbation/review, partage ou manipulation de données personnelles, aucun achat/paiement, aucun email, secret lu/modifié, DNS modifié, déploiement lancé, mutation PostgreSQL commerciale ou ouverture du verrou.

## Reprise de validation — 11 décembre 2026, après CI/preview sur le SHA documentaire

### Preuve CI et preview attachées au main courant
- `main` à cette vérification : `d4a5dda6fe641789849e508c6a742268f56913ab` (la branche demeure non protégée : `protected:false`, `protection.enabled:false`).
- CI push `48832382866` : SUCCESS sur `d4a5dda6fe641789849e508c6a742268f56913ab`; les jobs `validate`, `docker`, `postgres-integration` sont tous SUCCESS. Le job PostgreSQL utilise le service éphémère CI et un exercice de restauration synthétique; cela ne démontre pas un backup/restore de la DB commerciale.
- Preview guard `48832470886` : SUCCESS sur le même SHA `d4a5dda6fe641789849e508c6a742268f56913ab`. Job `150150262270`; log `git log -1` confirme le checkout du SHA exact et le PASS distant : preview Render sain, traductions publiques présentes, robots/sitemap privés, toutes les écritures testées HTTP 503.
- Ce PASS confirme le comportement read-only de l'aperçu sur le SHA du code vérifié. Il ne prouve toujours pas l'identité du release déployé : le workflow checkout `main`, et le script de garde ne compare pas `GET /api/health.release` à un SHA attendu et n'imprime pas le fingerprint `build`. Le contrôle durci est toujours dans PR #29 non fusionnée.

### PR ouvertes — état et historique exacts
- #29 — head `3bedf2adc0e0acde3c1fb76d1f9275b2fd03fdd8`, run CI `48672500821` SUCCESS; état open, `mergeable=true`, `mergeable_state=clean`; base SHA `63f54e47ce25f55713c08a659b2f77a17ce8b752`; comparaison main/head : diverged, 2 commits ahead / 16 behind; 0 commentaires, 0 reviews. Accord explicite de Matt requis avant merge.
- #30 — head `52194c10fdc3e37943781830bd9ccecf3fddd77f`, run CI `48684612948` SUCCESS; open, `mergeable=false`, `mergeable_state=dirty`; base SHA identique `63f54e...`; 4 ahead / 16 behind; 0 commentaires, 0 reviews. Conflit à résoudre seulement après décision de Matt.
- #31 — head `7e95960fbbdee4ba8d56faba418b1f49a1ca2e99`, run CI `48684932783` SUCCESS; open, `mergeable=true`, `mergeable_state=clean`; base SHA identique `63f54e...`; 5 ahead / 16 behind; 0 commentaires, 0 reviews. `approvedBy` ne remplace pas l'identité d'un opérateur authentifié par TAKATAK.
- Les trois CI sont attachées aux anciens heads listés. Il faut actualiser les branches à partir de main après autorisation propriétaire, résoudre le conflit #30 si approuvée, puis exécuter une nouvelle CI sur les nouveaux heads. Aucun merge, review ou auto-merge fait.

### Vérification réseau et déploiement commercial
- Nouvelle tentative directe read-only avec curl dans cette session sur neuf URLs (`/api/health`, `/api/meta`, `/api/jobs?sort=relevance` pour preview Render, `emploidirect.ca` et `www.emploidirect.ca`) : toutes échouent avant HTTP avec `Could not resolve host`, HTTP 000, exit 6. L'ouverture directe de ces endpoints par le web tool échoue également. C'est une limite de résolution DNS de cet environnement; ce n'est pas une preuve d'une panne DNS mondiale. Aucun résultat HTTPS frais n'est disponible pour les deux domaines commerciaux.
- Sur les 191 exécutions Actions parcourues (deux pages), le déploiement le plus récent est `47605898991` (`Deploy EMPLOIDIRECT to MochaHost`, 6 décembre 2026) SKIPPED; les runs `47602832342` et `47602822139` FAILED. Aucun run de déploiement plus récent n'est présent.
- Le job de `47602832342` (`145934717319`) échoue à l'étape `Validate deployment prerequisites`, avant checkout/build/transfert. Les valeurs non renseignées dans le contexte du job sont : `HOST`, `PORT`, `USER`, `APP_ROOT`, `URL`, `PRIVATE_KEY`, `KNOWN_HOSTS`. Le workflow source mappe les paramètres publics vers les variables `EMPLOIDIRECT_PRODUCTION_HOST`, `EMPLOIDIRECT_PRODUCTION_PORT`, `EMPLOIDIRECT_PRODUCTION_USER`, `EMPLOIDIRECT_PRODUCTION_APP_ROOT`, `EMPLOIDIRECT_PRODUCTION_URL`, et les secrets `EMPLOIDIRECT_SSH_PRIVATE_KEY`, `EMPLOIDIRECT_KNOWN_HOSTS`. Aucun contenu secret n'a été extrait.
- `.github/workflows/deploy.yml` est toujours intitulé `Legacy MochaHost deploy (manual opt-in only)`; la cible architecturale documentée reste Coolify + PostgreSQL auto-hébergé. Ne pas activer le déploiement legacy sans décision explicite du propriétaire; un pipeline Coolify dédié et contrôlé reste à établir.
- Connecteur Render : disponible dans le catalogue mais `installed:false`; Coolify : aucun plugin trouvé. Aucun accès service/opérateur Render ou Coolify connecté/vérifié dans la session.
- Google Drive : `DISABLED_BY_ADMIN`, `installation_policy=NOT_AVAILABLE`, `installed:false`. Aucun accès lecture/écriture à Drive; aucun document Drive synchronisé. Notes mises à jour uniquement dans GitHub.

### Actions bloquantes et prochaine action précise
1. **Matt / owner du produit** : inscrire une décision explicite pour chacune des PR #29, #30 et #31 (fusion autorisée / refusée). Tant que cette décision manque, ne pas fusionner ni déclencher d'auto-merge.
2. **Mainteneur avec accès push** : pour chaque PR approuvée seulement, rebaser/actualiser sa branche sur `main` SHA `d4a5dda…`, résoudre les conflits de #30 si elle est approuvée, relancer la CI, obtenir les reviews requises; protéger `main` et rendre les contrôles CI obligatoires.
3. **Owner infrastructure / opérateur** : confirmer Coolify comme cible (ou signer explicitement la dérogation MochaHost legacy); donner un accès opérateur read-only Render et accès Coolify autorisé; fournir service, branche, journaux, statut déploiement, variables non secrètes, health et rollback. Ne déposer aucun secret dans les notes.
4. **Administrateur GitHub/infrastructure, seulement si MochaHost legacy est explicitement retenu** : configurer les variables `EMPLOIDIRECT_PRODUCTION_HOST`, `EMPLOIDIRECT_PRODUCTION_USER`, `EMPLOIDIRECT_PRODUCTION_APP_ROOT`, `EMPLOIDIRECT_PRODUCTION_URL` (et PORT si nécessaire), stocker `EMPLOIDIRECT_SSH_PRIVATE_KEY` + `EMPLOIDIRECT_KNOWN_HOSTS` dans les secrets GitHub; activer la variable `EMPLOIDIRECT_ENABLE_LEGACY_MOCHAHOST` et fournir le `owner_approved=true` pour ce déploiement manuel précis. Cette voie n'est pas la cible Coolify et doit rester désactivée sans approbation.
5. **Opérateur DBA** : prouver l'existence de la PostgreSQL commerciale persistante, la sauvegarde chiffrée, la rétention et la restauration isolée effective.
6. **Administrateur TAKATAK** : livrer le bridge Auth versionné (tenants, rôles, sessions révocables, récupération, identité authentifiée des opérateurs).
7. **Responsable Loi 25** : confirmer officiellement le responsable et son canal de contact, l'EFVP, le registre, les fournisseurs/lieux de traitement, ententes et évaluations hors Québec.
8. **Opérateur communications** : autoriser le transport SMTP existant si nécessaire; aucun email ne sera envoyé dans cette reprise.
9. **GO commercial** : après staging/E2E, vérifier les deux domaines depuis un réseau externe indépendant (TLS, release SHA + build fingerprint exact, bundles, health, tri pertinence, indexabilité approuvée, sauvegarde/rollback et parcours candidat/employeur); obtenir ensuite un GO explicite distinct de Matt avant d'ouvrir `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED`.

Garde-fous : aucun merge, review, approbation, achat/paiement, email, partage/donnée personnelle, secret lu/modifié, DNS, déploiement ou mutation de la DB commerciale; le verrou d'écriture demeure fermé.

## Reprise de validation — 11 décembre 2026, checkpoint après CI et preview

- **Main** : le ref `main` a été relu et reste au SHA `c2268b751c6f474a49586126d40b1a4d5dc4a288`. La lecture du endpoint GitHub de protection de branche a renvoyé HTTP 403 `Resource not accessible by integration` pendant cette passe : l'état actuel de la protection ne peut donc pas être certifié ici. Faire vérifier/activer par l'administrateur GitHub les règles de protection et les checks obligatoires.
- **CI exacte** : run [48835083177](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48835083177) SUCCESS sur le SHA ci-dessus; les trois jobs `validate`, `docker`, `postgres-integration` sont SUCCESS. PostgreSQL reste éphémère en CI; le test de backup/restore y est synthétique, pas celui de l'instance commerciale.
- **Preview** : run [48835174839](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48835174839), job `150159866794`, SUCCESS sur le même SHA. Le log prouve le checkout exact `c2268b751c6f474a49586126d40b1a4d5dc4a288` et le PASS read-only : santé, traductions publiques, robots/sitemap privés, écritures testées HTTP 503. Le workflow actuel checkout `main` et le script n'impriment ni ne comparent `api/health.release`/SHA attendu ni le fingerprint `build`; le release exact n'est donc pas attesté. La correction correspondante est dans PR #29, non fusionnée.
- **PR** : #29 reste open/non mergée, head `3bedf2adc0e0acde3c1fb76d1f9275b2fd03fdd8`, mergeable=true, 2 commits ahead et 17 behind `main`; CI connue `48672500821` SUCCESS sur l'ancien head. #30 reste open/non mergée, head `52194c10fdc3e37943781830bd9ccecf3fddd77f`, mergeable=false (conflit), 4 ahead et 17 behind; CI connue `48684612948` SUCCESS sur l'ancien head. #31 reste open/non mergée, head `7e95960fbbdee4ba8d56faba418b1f49a1ca2e99`, mergeable=true, 5 ahead et 17 behind; CI connue `48684932783` SUCCESS sur l'ancien head. Les trois branches partagent l'ancêtre `63f54e47ce25f55713c08a659b2f77a17ce8b752`; aucune de ces CI ne valide la mise à jour sur le main actuel. Le corps des PR demande l'accord explicite de Matt : pas de rebase/push/merge avant cette décision.
- **Déploiement** : `.github/workflows/deploy.yml` reste `Legacy MochaHost deploy (manual opt-in only)`, ID workflow `384685469`, déclenchement manuel seulement avec `owner_approved=true` ET `EMPLOIDIRECT_ENABLE_LEGACY_MOCHAHOST=true`. Dernier run de déploiement confirmé [47605898991](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47605898991) : SKIPPED le 6 décembre; run [47602832342](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47602832342) : FAILED avant checkout/build/transfert, prérequis vides (`HOST`, `PORT`, `USER`, `APP_ROOT`, `URL`, `PRIVATE_KEY`, `KNOWN_HOSTS`). Noms des réglages legacy requis déjà relevés dans le dossier; aucune valeur de secret ne doit être copiée dans les notes. La cible de production documentée demeure Coolify + PostgreSQL auto-hébergé; aucun accès Coolify ni pipeline de production vérifié.
- **Preuve LIVE publique** : nouvelles tentatives HTTPS directes GET `/api/health` sur preview, domaine nu et `www` échouent avant HTTP par DNS `curl exit 6`, HTTP 000; l'ouverture web des endpoints santé du preview et du domaine commercial est aussi indisponible. Cela caractérise la limite de cet environnement, pas une panne DNS mondiale. Aucun certificat actuel n'a été obtenu pour le domaine commercial (TLS, release SHA/build, recherche/tri, parcours).
- **Google Drive** : nouvelle recherche du connecteur : `DISABLED_BY_ADMIN`, `installation_policy=NOT_AVAILABLE`, `installed=false`. Aucune lecture, écriture ou synchronisation Drive n'a été faite.
- **Actions owner/operator** : (1) Matt consigne une décision explicite par PR #29/#30/#31 (approuver ou refuser); après autorisation seulement, maintenir les branches sur main, résoudre #30 si approuvée et relancer CI. (2) Administrateur GitHub vérifie/active la protection de main et les checks requis. (3) Owner infra confirme Coolify ou approuve expressément une dérogation legacy, puis fournit accès opérateur autorisé, informations de service non secrètes, logs, health et rollback; établir un pipeline contrôlé pour la cible choisie. (4) DBA démontre PostgreSQL persistante, backup chiffré et restauration isolée réelle. (5) Admin TAKATAK livre Auth/tenants/roles/sessions révocables et authentification d'opérateur. (6) Responsable Loi 25 confirme officiellement responsable/canal, EFVP, registre, fournisseurs et lieux de traitement. (7) Après staging/E2E, un opérateur sur réseau indépendant prouve DNS/TLS, SHA release + fingerprint build, health, recherche/tri, parcours et rollback; Matt donne ensuite un GO commercial distinct avant ouverture du verrou d'écriture.
- **Garde-fous** : aucun email/courriel, achat, partage de données personnelles, secret lu/modifié, DNS, déploiement, merge/review/approbation, mutation de PostgreSQL commerciale ni ouverture du verrou d'écriture. Le statut reste NON TERMINÉ / LIVE commercial non certifié.


## Reprise de continuité — 11 décembre 2026, recontrôle courant

- **Main et protection** : `main` est toujours à `1b1dfe286a8789fc4e0e2d135bd812053cd5f391` avant ce checkpoint. L'API branches renvoie explicitement `protected:false` et `protection.enabled:false`, avec `required_status_checks.enforcement_level=off` et aucun contexte/check requis. **Action précise :** administrateur GitHub configure des règles de protection pour `main` (PR obligatoire, reviews requises selon la politique projet, checks CI/preview requis, interdiction de force-push/suppression), puis vérifie leur application. Ne pas affirmer que le dépôt est protégé tant que ces réglages ne sont pas observés.
- **CI et preview sur main** : [CI run 48839873136](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48839873136) SUCCESS sur `1b1dfe286a8789fc4e0e2d135bd812053cd5f391`; jobs `validate`, `docker`, `postgres-integration` SUCCESS. [Preview guard 48839952004](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48839952004) SUCCESS; job `150176883050` checkout exact `1b1dfe286a8789fc4e0e2d135bd812053cd5f391`, journal PASS read-only (santé, traductions, robots/sitemap privés, toutes écritures testées HTTP 503). Le guard ne logue/comparera toujours pas `api/health.release` ou le fingerprint `build` : l'identité exacte du release preview reste non prouvée par ce contrôle.
- **PR réévaluées depuis le main actuel** : #29 reste open/non fusionnée, head `3bedf2adc0e0acde3c1fb76d1f9275b2fd03fdd8`, GitHub `mergeable=true`, comparaison diverged 2 commits ahead / 18 behind, base/merge-base `63f54e47ce25f55713c08a659b2f77a17ce8b752`, CI historique `48672500821` SUCCESS sur ce head. #30 open/non fusionnée, head `52194c10fdc3e37943781830bd9ccecf3fddd77f`, `mergeable=false`, diverged 4 ahead / 18 behind, même merge-base, CI historique `48684612948` SUCCESS sur cet ancien head; conflit à réconcilier. #31 open/non fusionnée, head `7e95960fbbdee4ba8d56faba418b1f49a1ca2e99`, `mergeable=true`, diverged 5 ahead / 18 behind, même merge-base, CI historique `48684932783` SUCCESS sur cet ancien head. Les checks de PR ne sont pas sur des heads rebasés depuis le main courant. Les descriptions des PR imposent la décision explicite de Matt : ne pas pousser/rebaser/merger sans cette autorisation, PR par PR. Les trois PR sont toujours ouvertes; pas de review/approbation effectuée.
- **Déploiement** : workflow `.github/workflows/deploy.yml` (ID `384685469`) toujours actif et nommé `Legacy MochaHost deploy (manual opt-in only)`; déclencheur manuel uniquement, garde `owner_approved=true` ET `EMPLOIDIRECT_ENABLE_LEGACY_MOCHAHOST=true`. Sur l'ensemble des 246 runs Actions paginés (3 pages), plus récent deploy MochaHost = [47605898991](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47605898991), SKIPPED, 6 décembre 2026; précédent [47602832342](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47602832342) FAILED, job `145934717319`, avant checkout/build/transfert. Log recontrôlé : `HOST`, `PORT`, `USER`, `APP_ROOT`, `URL`, `PRIVATE_KEY`, `KNOWN_HOSTS` tous vides; message `Production deployment is NOT configured`. Aucune valeur secrète n'a été lue. Cette voie n'est pas la cible architecturale documentée Coolify + PostgreSQL auto-hébergé. **Action précise :** owner infrastructure confirme par écrit la cible, puis fournit un accès opérateur approprié à Coolify et les détails non secrets (app/service, branche, santé, logs, rollback) pour établir/valider un pipeline dédié. N'activer/configurer MochaHost que si le propriétaire autorise expressément cette dérogation.
- **LIVE public read-only** : nouvelles requêtes `GET https://emploidirect-preview.onrender.com/api/health`, `https://emploidirect.ca/api/health` et `https://www.emploidirect.ca/api/health` via curl échouent avant HTTP : `curl exit 6`, `Could not resolve host`, HTTP 000. Les ouvertures directes Web échouent aussi comme non accessibles. Cela prouve la limite DNS/réseau dans cet environnement seulement, pas une panne globale. Aucun certificat public frais pour domaine commercial, TLS, release SHA/build, recherche/tri, indexabilité ou parcours n'a été produit. Preview runner GitHub prouve uniquement son test read-only PASS.
- **Google Drive** : recherche du catalogue relue : `DISABLED_BY_ADMIN`, `installation_policy=NOT_AVAILABLE`, `installed=false`. Aucune lecture/écriture/synchronisation Drive possible; ne pas revendiquer un sync.
- **Séquence de déblocage (détenteurs)** : (1) Matt fournit une décision écrite par PR #29/#30/#31 (approve/refuse); mainteneur actualise uniquement les branches approuvées, règle le conflit #30 si nécessaire et relance CI sur les nouveaux heads. (2) Admin GitHub protège `main` et rend les checks obligatoires. (3) Owner infra choisit/autorise Coolify et ouvre l'accès opérateur; opérateur publie la preuve de service, logs, health et rollback. (4) DBA apporte preuve PostgreSQL persistante + backup chiffré + restauration isolée réelle. (5) Admin TAKATAK fournit le contrat Auth versionné (tenants/roles/sessions révocables/auth opérateur). (6) Responsable Loi 25 confirme officiellement responsable/canal, EFVP, registre et fournisseurs/lieux. (7) Opérateur réseau indépendant démontre DNS/TLS, SHA release + fingerprint build, health, recherche/tri et E2E/rollback; Matt signe un GO commercial distinct avant ouverture du verrou.
- **Garde-fous** : aucun email, achat, partage de données personnelles, secret lu/modifié, DNS, déploiement, merge, review/approbation, mutation de base commerciale ou ouverture du verrou commercial. Statut : NON TERMINÉ / LIVE commercial non certifié.


## Contrôle de continuité — 11 décembre 2026, 13:23 America/Toronto

- **SHA observé avant ce commit documentaire** : `28cf54e80855838680419046768409d1dc19bf46`. L'API GitHub `GET /branches/main` retourne `protected:false`, `protection.enabled:false`, `required_status_checks.enforcement_level=off` et aucun contexte/check obligatoire. **Action owner :** l'administrateur du dépôt doit appliquer une règle de protection sur `main` (PR obligatoire, reviews et checks requis selon la politique), interdire les force-push/suppressions, puis relire la configuration effective. Aucune règle n'a été modifiée dans ce contrôle.
- **CI main** : run [48842478272](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48842478272), push sur le SHA observé, SUCCESS. Jobs `validate` (ID `150185914615`), `docker` (`150185915223`) et `postgres-integration` (`150185915337`) SUCCESS. Le test PostgreSQL utilise une base éphémère et une restauration synthétique; ce n'est pas une preuve de base commerciale persistante ni de restauration production.
- **Preview guard** : run [48842579221](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48842579221), job `150186253647`, SUCCESS. Le journal vérifie le checkout et le `git log -1` à `28cf54e80855838680419046768409d1dc19bf46`, puis PASS : preview sain, traductions publiques, robots/sitemap privés, toutes écritures testées HTTP 503. Toutefois, `.github/workflows/preview-guard.yml` checkout `ref: main` et `scripts/verify-preview.mjs` ne lit ni ne compare `/api/health.release`, ne vérifie pas un SHA attendu et n'imprime pas le fingerprint `build`. Le run a contrôlé le main présent à son checkout, mais ne certifie pas le lien entre l'événement CI initiateur, le code déployé et l'empreinte de release. Le renforcement est encore dans PR #29, non fusionnée.
- **PR ouvertes, non fusionnées** (toutes basées sur `63f54e47ce25f55713c08a659b2f77a17ce8b752`; comparaison à `main=28cf54e...`) : #29 head `3bedf2adc0e0acde3c1fb76d1f9275b2fd03fdd8`, 2 ahead / 19 behind, `mergeable=false`, CI historique [48672500821](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48672500821) SUCCESS sur ancien head; #30 head `52194c10fdc3e37943781830bd9ccecf3fddd77f`, 4 ahead / 19 behind, `mergeable=false`, CI historique [48684612948](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48684612948) SUCCESS sur ancien head; #31 head `7e95960fbbdee4ba8d56faba418b1f49a1ca2e99`, 5 ahead / 19 behind, `mergeable=false`, CI historique [48684932783](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48684932783) SUCCESS sur ancien head. Les 3 PR ont 0 review et 0 commentaire. Les CI vertes ne valident pas des têtes rebasées sur le main courant. **Action Matt :** fournir une décision explicite, séparée, pour chaque PR (#29 autoriser/refuser, #30 autoriser/refuser, #31 autoriser/refuser). **Action mainteneur après autorisation seulement :** actualiser les branches approuvées contre main, résoudre tout conflit qui apparaît (la mergeabilité actuelle est false), exécuter les checks sur les nouveaux heads et obtenir les reviews prévues. Pas de merge/approval/auto-merge effectué.
- **Déploiement** : le workflow [`deploy.yml`](https://github.com/takatakca/EMPLOIDIRECT.CA/blob/main/.github/workflows/deploy.yml), ID `384685469`, est actif et nommé `Legacy MochaHost deploy (manual opt-in only)`. Il ne s'exécute qu'en `workflow_dispatch` et nécessite à la fois `owner_approved=true` et `EMPLOIDIRECT_ENABLE_LEGACY_MOCHAHOST=true`. Plus récent run de ce workflow retrouvé : [47605898991](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47605898991), SKIPPED le 6 décembre; le run [47602832342](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47602832342) a échoué avant checkout/build/transfert. Son journal montre les champs env vides `HOST`, `PORT`, `USER`, `APP_ROOT`, `URL`, `PRIVATE_KEY`, `KNOWN_HOSTS`, sans lire les valeurs secrètes. Aucun run de déploiement plus récent n'a été trouvé. La cible documentée reste Coolify + PostgreSQL auto-hébergé. **Action owner infra :** confirmer cette cible (ou autoriser explicitement la dérogation MochaHost), fournir l'accès opérateur et les infos de service non secrètes, journaux, health/rollback, puis définir un pipeline de déploiement contrôlé pour la cible retenue. Ne pas activer les variables ou secrets legacy sans décision du propriétaire.
- **Preuve LIVE publique en lecture seule** : les 9 GET effectués depuis cet environnement (`/api/health`, `/api/meta`, `/api/jobs?sort=relevance` sur preview Render, domaine nu et `www`) ont tous échoué avant HTTP avec curl exit 6 / HTTP 000 / `Could not resolve host`. Les ouvertures Web de ces trois endpoints santé et des deux homepages ne sont pas accessibles via l'outil. Cela décrit la limitation DNS/réseau de cet environnement seulement, pas une panne DNS mondiale. Aucun HTTP/TLS, SHA de release, build fingerprint ou résultat de recherche/tri n'a été obtenu pour le domaine commercial.
- **Google Drive** : recherche du catalogue confirmée à ce checkpoint : `DISABLED_BY_ADMIN`, `installation_policy=NOT_AVAILABLE`, `installed=false`. Aucun accès lecture/écriture disponible; aucune synchronisation Drive effectuée. Ne pas déclarer le Drive synchronisé.
- **Autres portes de finalisation** : DBA : preuve PostgreSQL persistante, backup chiffré/rétention et restauration isolée réelle; administrateur TAKATAK : bridge Auth versionné, tenants, rôles, sessions révocables et identité opérateur authentifiée; responsable Loi 25 : responsable/canal confirmés, EFVP, registre, fournisseurs et lieux de traitement; opérateur réseau indépendant : DNS/TLS, SHA + build fingerprint, health, recherche, parcours E2E et rollback; Matt : GO commercial explicite distinct avant ouverture de `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED`.
- **Garde-fous** : aucun email/courriel, achat, partage de données personnelles, secret lu/modifié, DNS, déploiement, merge, review/approbation, mutation PostgreSQL commerciale ou ouverture du verrou d'écriture. Statut : NON TERMINÉ, production LIVE non certifiée.


## État de finalisation vérifié — 14 décembre 2026, 02:31 HNE

**Statut : NON TERMINÉ / 100 % LIVE commercial non certifié.** Main `7e64a0fbfd6e1748ac716b6c0ced4a62845fe26b`; CI `49075923463` SUCCESS (validate, docker, postgres-integration). Main reste non protégé.

### Fonctionnalité et PR
- #29 merge commit `d2bb695ddfbd80e7bac1e94e3f170e1241c3b713`; #30/#31 closed non merged.
- #47 et #48 restent des drafts. CI #47 `49079923314` et #48 `49079981008` SUCCESS 3/3. #47 corrige la canonicalisation www/apex pour le portail Auth sans toucher V1; #48 vérifie une restauration fictive dans un second cluster PostgreSQL 16 isolé. Ni l'un ni l'autre n'apporte une preuve commerciale LIVE, sauvegarde réelle ou Auth maître validée.

### Production et live
- Dernier workflow Coolify effectif [49075972574](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49075972574) : gate en échec, webhook non appelé; les environnements `DEPLOY_WEBHOOK` et `DEPLOY_TOKEN` étaient vides. Le run `49016934150` globalement vert a sauté le webhook; ne pas compter comme déploiement.
- Dernier contrôle public par runner [49213492931](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49213492931) : 15 essais avec `storage=json`, pas PostgreSQL. Le contrôle s'arrête avant confirmation du release et du fingerprint build. Curl local et outil web ne résolvent/ouvrent pas les domaines, limite de cette session seulement.
- Dernier relevé des deux domaines au 13 décembre : release `23b10cee`, JSON, read-only vrai, Auth maître faux; ne pas prétendre que cette valeur est encore le release servi le 14 décembre.

### Contrôles externes restants
1. Console Coolify et file/service non accessibles ici; owner infra doit vérifier la queue, la ressource, les journaux et le rollback avant tout appel webhook.
2. Configurer DB PostgreSQL durable, sauvegarde chiffrée et restauration isolée réelle; preuve CI #48 ne suffit pas.
3. Auth TAKATAK maître, memberships/roles/tenants, révocation; responsables et processus Loi 25.
4. Tests E2E et DNS/TLS sur les deux hôtes, exact SHA/build, storage=postgres, mode verrouillé et rollback.
5. GO distinct de Matt avant l'ouverture du verrou commercial.

Google Drive demeure `DISABLED_BY_ADMIN`; aucune synchronisation effectuée. Aucun courriel, achat, paiement, secret, changement DNS, webhook, déploiement commercial, fusion/approbation, mutation de DB ou ouverture des écritures. — Taktak / ChatGPT


## Actualisation du statut — 14 décembre 2026, 03:22 HNE

- Dépôt main : `7e64a0fbfd6e1748ac716b6c0ced4a62845fe26b`; CI main run `49075923463` SUCCESS 3/3 (validation, Docker, PostgreSQL 16 éphémère).
- Live guard programmé `49213492931` FAILURE 15/15 : message exact `LIVE storage backend is not PostgreSQL: json`. Le contrôle échoue avant de certifier la correspondance SHA/build réellement servie et avant Auth/méta. La production commerciale n'est pas certifiée.
- Déploiement Coolify run `49075972574` FAILURE au contrôle des prérequis; `DEPLOY_WEBHOOK` et `DEPLOY_TOKEN` vides; aucun appel webhook; les étapes de build/preuve ont été ignorées. Un run antérieur `49016934150` est SUCCESS global mais indique explicitement `EMPLOIDIRECT_COOLIFY_AUTODEPLOY_ENABLED is not true; deploy skipped`, donc aucune preuve de livraison.
- PR #47 et #48 demeurent brouillons ouvertes, CI historique 3/3 réussie, aucune review/commentaire; elles ne sont pas fusionnées. PR documentaire #49 ouverte en brouillon. Ses CI sur les derniers commits documentaires doivent encore terminer; ne pas présumer leur résultat.
- `main` n'est pas protégée (`protected=false`). Google Drive : `DISABLED_BY_ADMIN / NOT_AVAILABLE / installed=false`; aucune synchronisation possible. Aucun connecteur Coolify n'a été trouvé.
- Conclusion : **BLOQUÉ / PAS 100 % / LIVE commercial non certifié**. Garder l'aperçu en lecture seule et `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED` fermé.
- Actions indispensables : (1) owner/infra inspecte la file et la ressource Coolify; (2) après décision expresse seulement, owner configure les deux secrets via les paramètres protégés sans en exposer les valeurs; (3) opérateur/DBA confirme PostgreSQL persistante et backup/restauration isolée réelle; (4) Admin TAKATAK et responsable Loi 25 fournissent les preuves Auth/tenants/permissions et conformité; (5) opérateur indépendant valide DNS/TLS, SHA/build, stockage, Auth, parcours et rollback; (6) Matt donne un GO commercial distinct avant toute ouverture.
