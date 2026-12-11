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


## Screen 8 — second pass, 10 décembre 2026
- [x] État réconcilié : `main 63f54e47ce25f55713c08a659b2f77a17ce8b752` après fusion des PR #25–#28.
- [x] CI push du main : run **#48668484319 SUCCESS**.
- [x] Preview guard du même SHA : run **#48670211601 SUCCESS**. Contrôles distants : homepage HTML 200 + noindex, `/api/health`, `/api/meta`, `/api/jobs` HTTP 200, `previewReadOnly:true`, bundle public same-origin avec chaînes EN/ES attendues, `robots.txt` Disallow /, sitemap 404 et cinq écritures synthétiques refusées HTTP 503. Aucune donnée personnelle envoyée par le garde.
- [x] Localisation publique/taxonomies/dashboard consolidée par #25–#28; les anciennes cases de localisation ci-dessus sont historiques et ne décrivent plus le dernier main.
- [x] PR #29 head `3bedf2adc0e0acde3c1fb76d1f9275b2fd03fdd8` : mergeable, CI **#48672500821 SUCCESS**. Elle ajoute la preuve exacte `/api/health.release == workflow_run.head_sha`. **Non fusionnée sans accord explicite de Matt.**
- [x] PR #30 head initial `84ae80a1f19f11288ed0e930310891c3d3f2da7b` : transparence Loi 25 FR/EN/ES sur moyens de collecte, stockage navigateur, absence actuelle de tracking et porte traitement hors Québec. CI **#48684392727 SUCCESS** avant ce checkpoint documentaire.
- [ ] Restent owner/infrastructure : autorisation de fusion #29/#30; Coolify/service/rollback; PostgreSQL commercial persistant + sauvegarde/restauration réelle; bridge TAKATAK Auth EMPLOIDIRECT versionné et secrets autorisés; coordonnées/canal vérifiés de Pierre Lévesque + dossier Loi 25; SMTP existant autorisé; E2E commercial, DNS/TLS et GO explicite avant `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=true`.
- [ ] Drive non synchronisé conformément à l’ordre de cette rotation : aucune reconnexion Google tentée.
- Garde-fous respectés : aucun achat/paiement, aucun reset de rate-limit, aucun DNS, aucun secret, aucune donnée réelle, aucun SMTP, aucun déploiement commercial et aucun déverrouillage.
