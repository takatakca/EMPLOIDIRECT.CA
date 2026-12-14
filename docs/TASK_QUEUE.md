# EMPLOIDIRECT — Task queue

Dernière réconciliation : 2026-12-10 17:23 EST (America/Toronto)

- Chaîne de commits documentaires de cette passe : handoff `7828f457d03101e6773832d9aaeea5898d2a6b7a`; ROADMAP `fe6c3f040f845467f50d23dfbc8863fa9fb77675`; finalization status `0c7564b05184314b50c63f9f91f3de14bd5872fd`; production blockers `78316b564ac19baf7727f9bc367b0a51bf556231`; task queue `fee90578749c687f8e69dfe953797bac4c6b726b`; worklog/head après cette séquence `b7aaf62c42ad3196db2901e6777c7e9f7dddd4e7`.
Dépôt : https://github.com/takatakca/EMPLOIDIRECT.CA — branche `main`.

## Terminé et prouvé
- PR #20 et #22 fusionnées; commits `017b477dd47d5e3ce8269fa888456d86eb28b48c` et `a6616e782d11a67a61a64b9fd0c9b0bbb68b13c5`.
- Dernier commit documentaire observé : `ce9d35f56301210605c6e6964785b980c2745483`.
- CI #48659234355 : validate/npm check, Docker, PostgreSQL integration + restore synthétique SUCCESS.
- Preview guard #48658397224 SUCCESS sur PR #22; preview lecture seule.

## Travaux réalisables sans accès de production
- [ ] Compléter les libellés FR/EN/ES des taxonomies/cartes de secteurs, cartes d'offres, dates et labels UI.
- [ ] Ajouter tests UI/localisation FR/EN/ES pour la page d'accueil et le dashboard employeur sans créer de données réelles.
- [ ] Exécuter un nouveau preview guard sur la tête documentaire courante et consigner le SHA réellement déployé.
- [ ] Réauditer le bundle public après le dernier merge depuis un runner réseau fonctionnel; ne pas activer les écritures.

## Bloqué par accès/décision externe
- [ ] Accès Coolify autorisé : application/service, branche, variables présentes (noms seulement), domaine, certificat et rollback.
- [ ] PostgreSQL persistant déjà autorisé, sauvegarde chiffrée et restauration réelle isolée.
- [ ] Contrat TAKATAK Auth maître versionné : discovery/client/audience/scopes/tenant/roles/révocation.
- [ ] Dossier Loi 25 : identité légale, coordonnées vérifiées et canal effectif du responsable, EFVP, registre, ententes et approbations.
- [ ] SMTP existant autorisé et approbation par envoi avant toute notification externe.
- [ ] E2E commercial, DNS/TLS et GO propriétaire distinct avant toute collecte.
- [ ] Synchroniser Drive lorsque le connecteur et le droit d'édition seront disponibles.

## Garde-fous
Aucun achat, paiement, service payant, secret, donnée réelle, candidature réelle, email externe, modification DNS ou ouverture de `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED` sans autorisation explicite. Ne pas annoncer 100 %/LIVE commercial avant preuves.

## Reprise 2026-12-10 — localisation du catalogue et dashboard
- [x] Branche feat/complete-employer-localization-20261210 créée depuis a2550e54e1a27999c7dcce57847218f1fa21f87e.
- [x] Implémentation FR/EN/ES dans src/App.tsx : taxonomies/secteurs, filtres (valeurs canoniques inchangées), cartes/détails d'offres, dates/montants, suivi retrait et panneau employeur/éditeur.
- [x] Plan E2E/preview sans PII créé : docs/E2E_PREVIEW_PLAN_2026-12-10.md.
- [ ] CI PR et revue de types/tests.
- [ ] Après fusion : preview guard automatique post-CI sur le SHA main et contrôle des GET + refus HTTP 503.
- [ ] Vérification visuelle navigateur FR/EN/ES; aucun Playwright/Cypress n'est actuellement configuré.
- [ ] Drive demeure non synchronisé tant qu'aucun connecteur d'édition n'est disponible.

## Coordination et validation — PR #25 / PR #26
- [x] Ajout de `tests/localization.test.js` dans PR #25 pour vérifier le catalogue FR/EN/ES et le maintien des valeurs API canoniques.
- [x] Renforcement de `scripts/verify-preview.mjs` : page HTML, bundle avec chaînes traduites, X-Robots noindex, robots disallow, sitemap 404, et POST création employeur refusé.
- [x] Renforcement de `tests/app.test.js` : robots/sitemap et POST création employeur HTTP 503.
- [ ] CI run #48664532058 : PostgreSQL integration SUCCESS; Docker encore en cours au dernier contrôle; validate encore en file d'attente. La tête la plus récente `fbfa810da01935c9e764ba94dc0ce0aec2008d0e` n'a pas encore de run CI confirmé.
- [ ] Preview guard post-merge : non exécuté sur les nouvelles traductions.
- [ ] PR #26 (`feat: complete essential FR/EN/ES localization`) détectée sur la même portée; ne fusionner qu'une seule implementation après réconciliation. PR #25 contient en plus le plan E2E et le contrôle preview bundle/indexation.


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


## File de reprise — 14 décembre 2026, 02:31 HNE

### Vérifié
- Main `7e64a0fbfd6e1748ac716b6c0ced4a62845fe26b`; CI `49075923463` SUCCESS 3/3. Main non protégé, aucun status check obligatoire.
- PR #29 fusionnée (merge commit `d2bb695ddfbd80e7bac1e94e3f170e1241c3b713`); #30/#31 fermées sans fusion. PR #47 et #48 ouvertes en brouillon, CI respective `49079923314` et `49079981008` SUCCESS 3/3 chacune, aucune review/commentaire.
- PR #48 démontre une restauration synthétique vers un second conteneur PG16 isolé sans réseau, sans modification de la source. Pas de preuve de restauration commerciale.
- Live guard `49213492931` échoue 15 fois sur `storage=json`; deployment run `49075972574` échoue au gate car `DEPLOY_WEBHOOK` et `DEPLOY_TOKEN` sont vides. Run `49016934150` globalement vert mais le webhook est ignoré (auto-deploy toggle false).
- Google Drive `DISABLED_BY_ADMIN / NOT_AVAILABLE / installed=false`; aucune sync.

### À faire — ordre et propriétaire
1. **Matt / owner infra — priorité P0** : ouvrir Coolify par l'accès autorisé, vérifier la queue et la ressource EMPLOIDIRECT; confirmer qu'aucun déploiement n'est en cours; vérifier service/branche, volumes, `DATABASE_URL`, health, rollback et maintien du verrou d'écriture à false. Ne transmettre aucune valeur secrète.
2. **Matt, seulement après revue de la file** : décider et configurer de façon sécurisée les secrets `EMPLOIDIRECT_COOLIFY_DEPLOY_WEBHOOK` et `EMPLOIDIRECT_COOLIFY_API_TOKEN`, puis superviser un déploiement du SHA approuvé. Le workflow actuel peut lancer Coolify automatiquement après un CI réussi sur main lorsque ces secrets existent; ne pas pousser/merger main avant que ce comportement soit compris et autorisé.
3. **DBA** : backup engine-aware sur Coolify et restauration sur une ressource PG isolée, comparaison de l'état sans exporter de dump ni imprimer de valeur métier; confirmer la source persistante, le schéma et la rétention.
4. **Mainteneur + Matt** : laisser #47/#48 en draft jusqu'à contrôle de la queue; décision explicite par PR, puis CI post-merge et vérification du déploiement. #47 exige une preuve www→apex et parcours Auth; #48 ne remplace pas la restauration commerciale réelle.
5. **Admin GitHub** : protéger main et rendre les checks requis obligatoires.
6. **Admin TAKATAK + Responsable Loi 25** : bridge Auth/tenants/révocation, responsable/canal officiel, EFVP, registre, fournisseurs et traitement hors Québec.
7. **Opérateur externe + Matt** : sur les deux hôtes, prouver TLS, exact SHA/build, storage=postgres, masterAuth, verrou read-only, recherche, E2E et rollback; GO commercial distinct avant ouverture d'écritures.

### Bloqué
- Coolify et sa queue non accessibles depuis cette session; aucun webhook testé.
- Stockage public observé `json`, pas PostgreSQL; exact release/build servi non certifié par le contrôle du 14 décembre.
- Pas de preuve commerciale backup/restore, Auth maître, conformité Loi 25 ni E2E.
- Google Drive désactivé par l'administrateur; aucune synchronisation possible.


## Cycle 2 — LIVE, Coolify et connecteurs — 14 décembre 2026, 03:2x HNE (America/Toronto)

### Vérifié
- Contrôle commercial programmé [49213492931](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49213492931), sur `main=7e64a0fbfd6e1748ac716b6c0ced4a62845fe26b`, FAILURE. Job `151398429110` a construit l'empreinte attendue `ef8836b1c2c4a15269d24722439cdceb77acabd10620ecce3da0903ebf8d6d69` pour le release attendu `7e64a0fbfd6e1748ac716b6c0ced4a62845fe26b`, puis a échoué 15/15 avec le texte exact : `LIVE storage backend is not PostgreSQL: json`. Le script s'arrête au test du stockage avant de comparer le SHA/build servi et avant les validations Auth/méta. L'empreinte calculée est celle attendue, pas une preuve qu'elle est servie par LIVE.
- Tentative indépendante actuelle via navigateur : les URL `https://emploidirect.ca/api/health`, `https://www.emploidirect.ca/api/health`, `https://emploidirect-preview.onrender.com/api/health` et les deux pages d'accueil sont indiquées « not accessible via this tool ». Cela n'établit pas une panne DNS globale; aucune réponse HTTP/TLS indépendante n'a été obtenue ici.
- Déploiement Coolify [49075972574](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49075972574), job `150959975127` : FAILURE pendant `Reject stale CI and validate Coolify configuration`. Les champs `DEPLOY_WEBHOOK` et `DEPLOY_TOKEN` sont vides dans le journal; étape `Trigger authenticated Coolify deployment` SKIPPED. Aucun webhook n'a été appelé. L'ancien run [49016934150](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49016934150), quoique SUCCESS global, dit `EMPLOIDIRECT_COOLIFY_AUTODEPLOY_ENABLED is not true; deploy skipped`; aucune preuve de déploiement.
- Les exécutions créées après la CI de PR #49 — deploy `49236904079`, live guard `49236904088`, preview guard `49236904080` — ont chacune un job SKIPPED. Leur événement est la CI d'une pull request documentaire, pas un push de `main`; aucune livraison n'en découle.
- Intégrations recontrôlées : recherche du plugin Google Drive retourne `status=DISABLED_BY_ADMIN`, `installation_policy=NOT_AVAILABLE`, `installed=false`. Aucun connecteur Coolify n'apparaît à la recherche (`plugins=[]`). Pas d'outil de console Coolify utilisable dans cette session.
- État fonctionnel de la production commerciale : non certifié. Le précédent relevé historique (13 décembre) indiquait encore `storage=json`, `previewReadOnly=true`, `masterAuthEnabled=false`; ne pas extrapoler ces valeurs comme une nouvelle mesure du 14 décembre.

### Prochaines étapes précises
1. Owner/mainteneur infra : avant toute fusion/push sur `main`, ouvrir la console Coolify autorisée, inspecter la file et la ressource EMPLOIDIRECT, confirmer qu'aucun déploiement en attente ne peut remplacer le service ou la base. Confirmer branche/source, volumes, santé, rollback et verrou commercial toujours fermé.
2. Matt/owner : seulement après inspection et décision d'un déploiement précis, configurer les secrets requis `EMPLOIDIRECT_COOLIFY_DEPLOY_WEBHOOK` et `EMPLOIDIRECT_COOLIFY_API_TOKEN` dans les paramètres GitHub protégés (ne pas envoyer/copier leurs valeurs dans GitHub notes ou chat), puis superviser un seul déploiement approuvé. Ce workflow peut se déclencher après CI verte d'un push sur `main`; ne pas pousser/merger avant inspection de la queue.
3. Opérateur Coolify/DBA : prouver que le processus commercial utilise une instance PostgreSQL privée et persistante (`DATABASE_URL` correctement configuré dans l'environnement autorisé), réaliser backup engine-aware et restauration isolée réelle; les tests synthétiques CI n'y suppléent pas.
4. Après correction seulement : relancer le garde LIVE en lecture seule et obtenir success sur stockage PostgreSQL, SHA/release, fingerprint build, Auth maître, méta, et les deux domaines; exécuter staging/E2E et recueillir le GO commercial distinct de Matt avant tout déverrouillage.

### Action utile de ce cycle
- Cette file a été complétée avec les sorties Actions exactes et les blocages Drive/Coolify. Aucun accès opérateur, secret, webhook, déploiement, DNS, base, courriel, achat, fusion ou ouverture du verrou n'a été tenté.
- Google Drive : synchronisation impossible dans cette session; statut exact du catalogue : `DISABLED_BY_ADMIN / NOT_AVAILABLE / installed=false`.
- Signature : Taktak / ChatGPT — relève EMPLOIDIRECT.


## Précision de diagnostic — choix du stockage dans le code de main — 14 décembre 2026

Lecture directe de `server/index.js` (SHA fichier `ccd995a6672d2fd069c5b701fef7c33f6cc09c9f`), `server/app.js` et `docs/COOLIFY.md) :
- `store = DATABASE_URL ? createPostgresStore() : createStore()`; la santé renvoie le champ `storage` depuis `store.backend`.
- Le serveur refuse de démarrer sans `DATABASE_URL` lorsque `NODE_ENV=production` et `PREVIEW_READ_ONLY !== 'true'`. L'exception `PREVIEW_READ_ONLY=true` permet volontairement un magasin JSON en mode aperçu.
- Donc le message LIVE `storage=json` prouve seulement que le processus observé emploie le magasin JSON; il ne prouve pas à lui seul que `DATABASE_URL` est vide. Les causes à départager par l'opérateur autorisé sont : mode aperçu actif, runtime non-production, ou version/source différente de `main`. Le garde actuel s'arrête avant de révéler/comparer `release` et `build`, donc la version servie n'est pas encore déterminée.
- **Vérification opérateur précise, sans révéler les valeurs** : dans la ressource Coolify, contrôler la présence et la portée de `NODE_ENV`, `PREVIEW_READ_ONLY`, `DATABASE_URL`, `APP_ORIGIN`, le commit/source et le mode de build; confirmer que `DATABASE_URL` pointe vers la ressource PostgreSQL privée/persistante autorisée et que l'application n'est pas restée en mode preview. Garder `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=false`. Ne pas communiquer la valeur d'aucun secret.
- Aucune modification de ces variables ou de l'infrastructure n'a été faite par cette session.
