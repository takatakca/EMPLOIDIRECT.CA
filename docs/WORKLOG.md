# EMPLOIDIRECT — Worklog

## 2026-12-10 17:23 EST — GPT-6

- Chaîne de commits documentaires de cette passe : handoff `7828f457d03101e6773832d9aaeea5898d2a6b7a`; ROADMAP `fe6c3f040f845467f50d23dfbc8863fa9fb77675`; finalization status `0c7564b05184314b50c63f9f91f3de14bd5872fd`; production blockers `78316b564ac19baf7727f9bc367b0a51bf556231`; task queue `fee90578749c687f8e69dfe953797bac4c6b726b`; worklog/head après cette séquence `b7aaf62c42ad3196db2901e6777c7e9f7dddd4e7`.
- Confirmé le dépôt `takatakca/EMPLOIDIRECT.CA` via l'installation GitHub `takatakca`.
- Relu `docs/AGENT_HANDOFF.md`, `docs/PRODUCTION_BLOCKERS_2026-12-06.md`, `docs/LAUNCH-GATE-CHECKLIST.md`, `ROADMAP.md` et `docs/FINALIZATION_STATUS_2026-12-06.md`.
- Vérifié PR #20/#22 fusionnées et SHA documentaire `ce9d35f56301210605c6e6964785b980c2745483`.
- Vérifié CI #48659234355 : `validate`, `docker`, `postgres-integration` tous SUCCESS; étapes PostgreSQL transactions/rétention et restore synthétique exécutées.
- Vérifié preview guard #48658397224 SUCCESS sur PR #22; aucune preuve de contrôle preview après le commit documentaire actuel.
- Constat : localisation partielle persistante; Coolify/PostgreSQL commercial/Auth/Loi 25/SMTP/E2E/DNS-TLS/GO demeurent non prouvés. Verrou commercial fermé.
- Mis à jour le handoff, ROADMAP, finalization status et production blockers avec la preuve et les limites.
- Drive non accessible via les connecteurs exposés dans cette session; aucune prétention de synchronisation.
- Aucune dépense, aucun secret, aucune donnée réelle, aucun déploiement commercial, aucun email externe.

## 2026-12-10 — reprise localisation complète
- Reprise GitHub réussie; main observé à a2550e54e1a27999c7dcce57847218f1fa21f87e, aucune PR ouverte pour ce périmètre.
- Branche feat/complete-employer-localization-20261210 créée. Modification src/App.tsx commitée sur cette branche : traductions FR/EN/ES des catalogues secteur/type/mode, cartes et détails d'offres, pay/date, dashboard employeur, suivi candidature et vues preview. Les valeurs API restent les valeurs FR canoniques.
- Plan E2E de sécurité et localisation créé dans docs/E2E_PREVIEW_PLAN_2026-12-10.md. Les tests visuels authentifiés restent à exécuter dans un staging autorisé; aucun framework Playwright/Cypress n'est défini actuellement.
- Aucune candidature, donnée personnelle, compte, notification, paiement, service, secret, DNS ou ouverture du verrou commercial créé/modifié.

## 2026-12-10 — renforcement CI/preview et coordination des PR
- PR #25 poursuivie sur `feat/complete-employer-localization-20261210`; tête au dernier contrôle `fbfa810da01935c9e764ba94dc0ce0aec2008d0e`.
- Ajout de `tests/localization.test.js` pour la couverture FR/EN/ES et le maintien des valeurs API françaises canoniques.
- Le garde-fou `scripts/verify-preview.mjs` vérifie maintenant l'accueil HTML et bundle traduit, le X-Robots noindex, robots disallow, sitemap 404 et les écritures API, notamment POST création d'offre.
- `tests/app.test.js` ajoute les assertions preview pour noindex/robots/sitemap et le refus POST création d'offre.
- CI run #48664532058 : job PostgreSQL integration SUCCESS; Docker in_progress lors du dernier contrôle; validate queued. Pas de réussite globale revendiquée; pas de résultat CI rattaché à la dernière tête `fbfa810` retrouvé.
- Détection d'une PR concurrente #26 (branche `feat/complete-locale-20261210`) sur la même base et la même portée. Aucune fusion de l'une ou l'autre dans cette passe; éviter le double merge et réconcilier les modifications.
- Google Drive plugin trouvé désactivé par l'administrateur (DISABLED_BY_ADMIN, installation indisponible); aucun contenu Drive modifié.
- Aucune dépense, donnée réelle, candidature, email, DNS, secret, infrastructure ou ouverture du verrou commercial.


## 2026-12-10 17:41–17:45 EST — GPT-5.6 Sol — localisation complémentaire

- Base de départ vérifiée : `main a2550e54e1a27999c7dcce57847218f1fa21f87e`, aucune PR ouverte au début de la passe.
- Repris le reliquat autonome explicitement listé dans `docs/TASK_QUEUE.md` : taxonomies/cartes, cartes d'offres, dates/labels, dashboard employeur et tests FR/EN/ES.
- Branche `feat/complete-locale-20261210`; PR #26 ouverte sans fusion.
- Commits applicatifs : `c46112b4c1fcba28b4cef58b7cef2a0d959908bd` (taxonomies/cartes/dashboard/suivi), `623aea7380e7069a8d6952f44db1bf30fb720f51` (bandeau preview), `68b50ed0a1a8e082ea17b38937f1b8c5f16f09d9` (test localisation).
- Les valeurs envoyées à l'API restent les valeurs françaises canoniques; seules les valeurs affichées changent selon FR/EN/ES.
- Concurrent direct revalidé publiquement : Jobillico met en avant inscription, matching/alertes et paramètres de confidentialité. EMPLOIDIRECT conserve son périmètre autorisé : candidature directe, consentement explicite, sans alerte/IA/SMTP non autorisé.
- LIVE : le checkpoint GitHub #7602804847 rapporte accueil/health 200 et `previewReadOnly:true` à 22:36 UTC. Dans cette passe, Web et shell ne résolvent pas `emploidirect.ca` (et le shell ne résout pas non plus `github.com`), donc aucune nouvelle certification réseau n'est ajoutée.
- CI PR #26 : attente de création/queue GitHub au moment de ce checkpoint. Aucun merge, déploiement, achat, Coolify, SMTP, mutation PostgreSQL ni ouverture commerciale.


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
