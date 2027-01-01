# EMPLOIDIRECT.CA — Agent handoff / journal de continuité

## 29 décembre 2026 — audit #50 — Claude (réservation Taktak)

- **Vérifié** (PR #51, `claude/audit50-build-identity-20261229`, base `48fead66`) : empreinte de build sur tous les modules serveur ; `addressCountry` dans JobPosting. Aucune fusion, aucun déploiement (une fusion sur main lance `deploy-coolify`). CI verte sur `cbc05b0` (validate, docker, postgres-integration). **Restant** : oui de Matt avant fusion ; preuves #9. **Non vérifié** : production live.

## 13 décembre 2026 — Origine du portail employeur — Taktak / ChatGPT

- **Vérifié** sur la base `7e64a0fbfd6e1748ac716b6c0ced4a62845fe26b`. Les deux domaines servent encore `23b10cee` en lecture seule sur JSON. La page `www.emploidirect.ca/employeur` reste sur www. V1 exige un retour sur `https://emploidirect.ca/auth/callback` et le témoin d’état est propre à l’hôte de départ. Les écritures exigent également l’origine sans www.
- **En cours** sur `fix/emploidirect-www-auth-origin-20261213`. En mode commercial ouvert avec l’origine officielle, diriger les pages de www vers le domaine sans www avant la saisie. Pour le début de connexion, changer d’hôte avant de créer le témoin. Laisser le retour d’authentification, les API et le contrôle d’origine inchangés. Le contrôle après GO vérifie directement la version, le build, PostgreSQL et le mode des deux hôtes, puis la destination de l’accueil et du portail www.
- **À faire** lors de la reprise autorisée, vérifier que le proxy conserve le nom d’hôte et que les deux API de santé répondent directement. Contrôler le parcours de connexion sur deux espaces autorisés et le retrait des droits. Les validations hors ligne et la CI ne prouvent aucun accès réel.
- **Bloqué** sur les preuves de restauration et de configuration, la revue Prisma V1 et le GO commercial distinct. Ne pas lancer de déploiement sans vérification de la file Coolify. Suivi signé dans [le ticket 9](https://github.com/takatakca/EMPLOIDIRECT.CA/issues/9) et le journal Drive du projet.


Dernier contrôle : **2026-10-28 13:47 EDT**  
Agent : **GPT-6 · session EMPLOIDIRECT**  
Dépôt : https://github.com/takatakca/EMPLOIDIRECT.CA

## État à la reprise (vérifié, pas supposé)

- SHA de `main` initial : `4c649186a23f6dd013b795bbf74e5251076a4a90`.
- Branches existantes : `main`, `build/coolify-production-gates`, `feat/postgres-production-readiness`. Ces deux anciennes branches ont des PR déjà fusionnées ; ne pas re-déployer ou cherry-pick sans comparer les SHAs.
- Pull requests : #2 et #3 fusionnées ; aucune PR active détectée.
- Dernière CI du SHA initial : **success**, exécution https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/38952753420.
- Workflow MochaHost du même SHA : **failure**, https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/38952826556. Le workflow échoue intentionnellement lorsque les secrets/variables de production manquent ; aucun déploiement MochaHost n'est confirmé.
- Render : aperçu en lecture seule documenté à https://emploidirect-preview.onrender.com ; précédente vérification de livraison « live » au 16 octobre, nouveau contrôle opérationnel à effectuer.
- Source : React + Vite, API Express, magasin JSON de développement, adaptateur PostgreSQL transactionnel JSONB, scripts import, Dockerfile, GitHub CI, tests API. **Ce n'est pas une plateforme commerciale approuvée**.
- Consignes : `AGENTS.md` créé le 28 octobre ; ce fichier inexistant auparavant.
- Drive : recherche ciblée EMPLOIDIRECT / titre exacte sans note attribuable au dépôt ; protocole général TAKATAK consulté. Toute nouvelle note doit rester dans la zone projet appropriée.

## Priorités sans hypothèses

1. **P0 Vérifications** : revérifier Render et la configuration preview, échec réel MochaHost, chaîne de test et image Docker.
2. **P0 Sécurité** : aucun accueil de candidature réelle tant que la persistance, la conformité, les sauvegardes, la vérification des comptes et la gestion des permissions ne sont pas approuvées.
3. **P1 Tests PostgreSQL réels — vérifié en CI PR #4** : concurrence multi-pool, rollback et rétention couverts par PostgreSQL 16 éphémère. **RESTE** : vraie base persistante, sauvegardes et restauration testée.
4. **P1 Identity** : contrat dédié avec TAKATAK V1, auth/sessions et entitlements autorisés par serveur. Voir https://github.com/takatakca/takatak-v1/issues/201 ; ne pas affirmer que l'auth fédérée est branchée.
5. **P1 Production** : configuration HTTPS, secrets, DNS et hébergement persistants, sauvegardes/rétablissement, messages transactionnels et E2E.
6. **P2** : modération anti-fraude, accessibilité, observabilité, performances et séparation des données TAKATAK/client.

## Journal signé (ajouter sans supprimer l'historique)

- **2026-10-28 13:47 EDT — GPT-6 · session EMPLOIDIRECT — DÉBUT** : vérification directe GitHub : `main 4c64918`, CI réussie, workflow MochaHost échoué, #2/#3 déjà fusionnées, seulement les trois branches nommées plus haut. `AGENTS.md` et `docs/AGENT_HANDOFF.md` absents. Consultation du protocole Drive et recherche de note EMPLOIDIRECT non concluante. Choix : instaurer notes et poursuivre la validation de persistance sans activer les écritures en prévisualisation.
- **2026-10-28 13:47 EDT — GPT-6 · session EMPLOIDIRECT — CHECKPOINT 1** : `AGENTS.md` créé sur `main`, commit `038b02e5560aba4f9d9e0c729267c4e0862496bc`. Ce document est le second checkpoint GitHub ; documenter chaque prochain SHA ci-dessous.

- **2026-10-28 13:52 EDT — GPT-6 · session EMPLOIDIRECT — CHECKPOINT 2** : `docs/AGENT_HANDOFF.md` créé sur `main`, commit `e124435d539edb84e840e4f7838edc778a5cfb50`, CI verte. Note Drive créée dans `00 — Opérations TAKATAK/EMPLOIDIRECT.CA — Développement et relève` (lien privé conservé uniquement dans le Drive). Render déclare ce commit `live` en preview ; ceci ne valide pas la production.
- **2026-10-28 13:53 EDT — GPT-6 · session EMPLOIDIRECT — EN COURS** : création branche `test/postgres-integration-20261028` depuis `e124435`. Développement d'un test PostgreSQL réel en CI : concurrence multi-pool, rollback, rétention ; aucune base payante ni donnée réelle.

- **2026-10-28 EDT — GPT-6 · session EMPLOIDIRECT — CHECKPOINT 3** : PR #4 fusionnée après trois jobs verts (`validate`, `docker`, `postgres-integration`) : branche commit `299725c69e6549d46b271f3fdcfd7e90406d6672`, merge `main` SHA `5f7a0b63ca61ecc4f4f7263e409266ff3bb03bc7`. PostgreSQL 16 éphémère en CI prouve la sérialisation, le rollback et la rétention. L'origine HTTPS canonique en production est obligatoire, sauf preview lecture seule.
- **2026-10-28 EDT — GPT-6 · session EMPLOIDIRECT — BLOCAGE** : échec `Deploy EMPLOIDIRECT to MochaHost` : étape `Validate deployment prerequisites`, `EMPLOIDIRECT_*` variables/secrets non configurés ; pas d'upload. Le domaine commercial et la base de production restent non vérifiés. Le preview Render reste distinct de la production.

## Interdictions de conclusion trompeuse

Ne jamais annoncer 100 %, lancement commercial, authentification TAKATAK opérationnelle, sauvegarde PostgreSQL réelle ou déploiement à `emploidirect.ca` sans preuves de bout en bout. Les blocages de secrets et de gestion DNS se résolvent dans la console autorisée, pas en inventant des valeurs.

## Reprise du 5 décembre 2026 — GPT-6 · EMPLOIDIRECT
- Début de session : main `62ea79c88a4ee69b211e81cf291e34dd502e367b`, CI du 14 novembre verte, dernière livraison MochaHost rouge (configuration manquante), Render aperçu `live` sur ce SHA.
- Les PR #5, #6 et #7 sont fermées et leur documentation est présente sur `main`. L'issue #1 a été fermée le 29 novembre sans preuve actuelle d'un lancement commercial complet : ses exigences restent des blocages à vérifier.
- Le journal Drive EMPLOIDIRECT du 28 octobre a été relu ; ses références de commit sont historiques.
- Correction en branche : l'API indique `previewReadOnly` dans `/api/meta` et le frontend refuse initialement les parcours d'écriture jusqu'à confirmation de la permission serveur.
- Check HTTP distant : GET santé/méta/offres et POST/PUT invalides `{};` aucune candidature réelle, aucun identifiant, aucune base payante ni changement DNS.
- SHA de branche : `9ad1efb02bd3de47e525b6a1dde1cdb80ac9aea8` (premier commit). La CI PR et les statuts Render restent à vérifier après la publication.

### Contrôles de clôture de cette itération — 5 décembre 2026, GPT-6
- Branche commits : `9ad1efb02bd3de47e525b6a1dde1cdb80ac9aea8` (API et UI) ; `6733a79b123b3c304cbbc418309dc9b099e96edf` (workflow de lecture seule, script et notes).
- PR #8 fusionnée sur `main` avec SHA `d79b6a118695bc9c78cbab9b81c5f81c00c105d7`.
- CI du merge : https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47593844056 — trois jobs verts (application, Docker, PostgreSQL).
- Contrôle distant Render : https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47593893450 — SUCCESS ; API disponible, lecture des offres, refus des écritures testées. Render a déclaré le SHA `d79b6a1` LIVE sur la prévisualisation.
- MochaHost : https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47593893449 — FAILURE à `Validate deployment prerequisites` (variables/secrets manquants). Aucune livraison commerciale prouvée.
- Suivi de production ouvert : https://github.com/takatakca/EMPLOIDIRECT.CA/issues/9 ; ancien dossier #1 et demande TAKATAK V1 #201 clôturés historiquement, mais intégration réelle encore non prouvée.
- La note Google Drive est à synchroniser après cette publication documentaire ; sans modification des accès, secrets ou données personnelles.

## Reprise du 5 décembre 2026 — audit de continuité TAKTAK (22:18 EST / 2026-12-06 03:18 UTC)
- AVANT : main relu à 85dadea9b9aa98aff8af9b24a33d97822d323576 ; PR ouvertes : aucune ; issue #9 P0 ouverte. Les PR #2–#8 sont fusionnées (PR #8 sur d79b6a1 avant le commit documentaire courant).
- PENDANT : CI 47593941003 SUCCESS ; contrôle distant de l'aperçu 47594002197 SUCCESS sur le SHA courant ; workflow MochaHost 47594002156 FAILURE à « Validate deployment prerequisites », les étapes de transfert et healthcheck étant ignorées. Render demeure une prévisualisation lecture seule, pas la production.
- Cible de production retenue : Coolify + PostgreSQL auto-hébergé, conformément à l'ordre du propriétaire. Le workflow MochaHost n'est donc pas la cible à poursuivre. Aucune connexion/panneau Coolify exploitable ni instance PostgreSQL de production vérifiée n'est disponible dans cette session ; ne pas inventer de configuration ni créer de service payant.
- Identité : server/app.js contient toujours l'inscription/connexion locale /api/auth/register et /api/auth/login. Le contrat EMPLOIDIRECT takatak-v1#201 est fermé not_planned ; l'issue Auth maître #141 est également fermée historiquement. La recherche du dépôt maître n'a pas établi de contrat OIDC générique public destiné à EMPLOIDIRECT (discovery, client registration, audience/scopes et révocation). Les interfaces KnowledgeAI/MIMT sont propres à ces produits et ne doivent pas être réutilisées par hypothèse. Ne pas brancher une fausse fédération ni accepter des claims client.
- Données et communications : PostgreSQL 16 CI éphémère seulement ; aucune base persistante, sauvegarde/restauration ou compte SQL minimal vérifié. Aucun flux d'envoi de courriel SMTP validé dans l'application ; aucune notification envoyée. Respecter SMTP uniquement et obtenir le oui de Matt pour chaque envoi externe.
- Autres portes : Loi 25 (responsable, avis, consentement, rétention/suppression), vérification courriel/récupération, modération/audit, anti-abus, a11y/sécurité E2E, DNS/TLS et tests HTTP réels sur le domaine final restent non prouvés.
- APRÈS : aucune modification applicative, aucun déploiement, aucune modification DNS, aucun service/abonnement, aucun secret consulté ou changé, aucune donnée réelle créée. La progression de cette passe est documentaire et le dossier de lancement reste dans l'issue #9.
- Prochaine étape sûre : préparer l'instance Coolify/PostgreSQL avec les accès et paramètres fournis par le propriétaire, puis obtenir du projet TAKATAK V1 un contrat d'identité maître explicite et versionné avant de coder l'adaptateur. Conserver l'aperçu en lecture seule jusqu'à la preuve complète et au GO humain.
- Signé : Taktak.
## 2026-12-05 22:55 EST — GPT-6 — correction en cours, preuve attendue

- Début : `main d94282e32bf027eebb83f90ee98027a3caaf1159` après les notes du précédent agent ; CI 47602775103 SUCCESS ; previews Render en lecture seule OK ; MochaHost en échec historique. Drive relu, cible Coolify confirmée.
- **DÉFAUT RÉEL** : ancien `scripts/approve-employer.js` écrivait **toujours** dans le JSON `.data/db.json` alors que le serveur utilise PostgreSQL en présence de `DATABASE_URL`. C'est un risque d'administration du mauvais stockage en exploitation.
- **TRAVAIL BRANCHÉ** : `fix/employer-approval-postgres-20261205`, SHA `b1f249b3a960a56c79ab910e0ec6d38f3c86ef2f` : sélection du backend PostgreSQL, lecture seule par défaut, confirmation `--confirm`, pas d'approbation sur preview/JSON de production, tests des garde-fous. Aucun appel SMTP ni changement de base réelle.
- **PIPELINE** : la cible MochaHost étant abandonnée, son workflow historique doit devenir strictement manuel et désactivé par défaut, sans modifier la CI ni le preview Render.
- **RÉSERVES** : ne pas confondre cette réparation avec un panel de modération complet, TAKATAK Auth ou une configuration de PostgreSQL live ; aucune approbation réelle exécutée, aucun achat ni envoi externe. PR et CI à consigner après validation.

## Clôture de l'incrément de développement — 2026-12-05, GPT-6

- **Commits poussés :** `b1f249b3a960a56c79ab910e0ec6d38f3c86ef2f` (script opérateur + tests) puis `9bf8a897ed81e89efb7a1bcb745ee72d0c2a2501` (documentation + suspension du pipeline MochaHost automatique). PR #10 fusionnée sur `main` à **`dbd01f92fbacae65fe07ade2fbfcd699747564c4`**.
- **CI vérifiée sur `main` :** GitHub Actions [run 47605907340](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47605907340), 3 jobs `success` : validation Node/TypeScript, construction Docker et PostgreSQL 16 d'intégration.
- **Preview LIVE vérifiée :** Render annonce le commit `dbd01f92` en état `live` (aperçu technique seulement). GitHub Actions [run 47605950655](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47605950655), `preview-guard success`, GET publics et refus 503 de requêtes d'écriture factices.
- **Ancien workflow MochaHost :** plus de trigger `workflow_run` après CI ; uniquement manuel, inactif par défaut tant que la variable d'activation legacy manque et sans l'acceptation de l'envoi précis. Aucune livraison de production MochaHost n'a été exécutée dans cet incrément.
- **Défaut corrigé :** l'outil d'approbation ne peut plus approuver une entreprise dans un JSON local lorsque l'application commercialement configurée utilise PostgreSQL. Sans `--confirm`, il ne fait qu'inspecter. Aucune vraie entreprise n'a été approuvée ; aucun SMTP/courriel ni transmission de CV n'a été exécuté.
- **Blocages non levés / LIVE commercial NON prouvé :** aucun accès connecté exploitable à Coolify ni instance PostgreSQL commerciale autorisée dans cette session ; restauration et sauvegardes non testées ; pas de contrat TAKATAK Auth approuvé/implémenté ; Loi 25, vérification des employeurs, identité et audit complet ; DNS/TLS du domaine final ; GO explicite du propriétaire. Suivi ouvert : [issue #9](https://github.com/takatakca/EMPLOIDIRECT.CA/issues/9).
- **Règles :** pas d'achat, pas de nouvel hébergement, pas d'envoi externe sans le oui de Matt par item ; ne pas présenter la prévisualisation en lecture seule comme la production.
- **Signature :** GPT-6 · session EMPLOIDIRECT, 2026-12-05.

## Reprise du 6 décembre 2026 — GPT-6 (source GitHub + Drive)

- Point de départ : `main b02662cfe6a3949b2245afdff29f92f29d0b5136`, PR ouvertes 0, issue #9 ouverte ; CI et aperçu Render vérifiés. La PR #8 est historique, suivie de la PR #10 et de commits de documentation.
- Dernier échec hébergeur vérifié : workflow MochaHost [47602832342](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47602832342) `failure` à `Validate deployment prerequisites` ; log : `Production deployment is NOT configured. Provide all EMPLOIDIRECT_* variables and SSH secrets before publishing.` Le journal ne liste pas les champs manquants individuellement. Cette cible est abandonnée ; Coolify est la cible décidée dans Drive.
- Render : preview live, lecture seule ; aucun Postgres dans le workspace connecté. Pas d'accès Coolify ni de statut HTTPS de la production vérifiable depuis cette session. `curl` ne résout ni le domaine final ni l'aperçu depuis son réseau, ce qui ne prouve pas une panne DNS publique.
- **Voir `docs/PRODUCTION_BLOCKERS_2026-12-06.md` pour le relevé exact**, ses incertitudes et le protocole de déblocage sans achat ni envoi tiers.
- Branche d'incrément : `fix/postgres-retention-restore-20261206`. Correction de purge post-mutation + exclusion à l'import + test de sauvegarde/restauration sur données synthétiques CI uniquement. Aucun client réel touché.
- Règles conservées : aucun achat, aucun transfert externe sans oui de Matt par item, pas d'activation des candidatures, ne pas déclarer Coolify LIVE sans preuves.

## Session complémentaire du 6 décembre 2026 — garde-fou production, GPT-6

- Depuis le commit de fusion PR #11 `ceb4c4c60a079ae846b71a6f1eda9aaa2f177673`, branche `security/commercial-launch-lock-20261206` : correction de sécurité pour garantir que la production ne puisse pas accepter des candidatures simplement parce que `PREVIEW_READ_ONLY` est omis.
- Le serveur exige un drapeau `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=true` explicite pour autoriser les mutations quand `NODE_ENV=production`. La valeur est **non définie** sur Render preview selon la liste de clés disponible ; `PREVIEW_READ_ONLY=true` demeure nécessaire et prioritaire.
- Test synthétique ajouté pour les trois cas : production verrouillée par défaut, production autorisée explicitement (uniquement test local), preview verrouillée même si l'autre drapeau est approuvé.
- Aucune configuration live modifiée. Rester bloqué jusqu'aux conditions du fichier `docs/PRODUCTION_BLOCKERS_2026-12-06.md` et au GO humain par item pour les transmissions externes.

## Checkpoint final — 6 décembre 2026, GPT-6

### SHAs poussés dans cette reprise
- `cac083a443b7e1af9f61f0964ca9512d558e8091` : suppression immédiate des candidatures expirées au moment des mutations/imports.
- `00529c0f5fe954c6ae2f9dce1f186165c7440ac5` : test `pg_dump/pg_restore` sur PostgreSQL éphémère, dossier d'incident `docs/PRODUCTION_BLOCKERS_2026-12-06.md` et notes.
- PR [#11](https://github.com/takatakca/EMPLOIDIRECT.CA/pull/11) : fusion `ceb4c4c60a079ae846b71a6f1eda9aaa2f177673`. [CI 47661836817](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47661836817) et [test HTTP de l'aperçu 47661904760](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47661904760) `success`.
- `1bb021fba41d948bdf217e14f62cf7c1a7ab58e0` : verrou des écritures commerciales fermé par défaut, tests synthétiques et guide Coolify.
- PR [#12](https://github.com/takatakca/EMPLOIDIRECT.CA/pull/12) : fusion `ee6bc00d1f5271a37f105a5746166ba96c2e1091`. [CI 47662039029](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47662039029) et [test HTTP de l'aperçu 47662104168](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47662104168) `success`. Render a déclaré ce SHA `live` en prévisualisation.
- Noms de variables Render relus : `DATA_DIR`, `NODE_ENV`, `PREVIEW_READ_ONLY`, `VITE_PREVIEW_ONLY`. Aucune clé `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED` visible dans le service preview ; aucune valeur n'a été inspectée.

### Inachevé / blocages authentiques
- Le message **MochaHost** de la dernière ancienne livraison est enregistré verbatim dans le dossier d'incident ; **cela n'établit pas** l'état de Coolify.
- Le déploiement **Coolify** et le domaine `emploidirect.ca` n'ont pas été vérifiés avec des accès de production et un réseau DNS fonctionnel. Aucune base PostgreSQL commerciale, sauvegarde et restauration de production prouvée dans les connecteurs présents.
- Identité TAKATAK maître et entitlements, processus Loi 25, modération/audit, courriels autorisés par item et E2E commercial restent à réaliser/valider avant lancement.
- Aucune création de service, dépense, transfert de CV, communication aux tiers, approbation d'entreprise réelle, changement DNS ni activation de candidatures. L'application reste **fermée commercialement par défaut**.

Source de suivi : [issue #9](https://github.com/takatakca/EMPLOIDIRECT.CA/issues/9). **Ne pas déclarer le lancement 100 % terminé.** Signé GPT-6, 6 décembre 2026.

## 6 décembre 2026 — mode finalisation, recherche concurrentielle (GPT-6)

- Reprise de l'état vérifié `main 6ca1d35228e325bd08d08f8171ba718448d245b1`. CI 47662164693 `success`, contrôle distant de l'aperçu 47662228681 `success` et Render `live` **en preview**. Notes Drive du projet relues, concordantes avec GitHub. Aucune PR ni release commerciale active au départ.
- Concurrent unique analysé : **Jobillico**, pages publiques officielles de recherche, FAQ alertes et solutions entreprises, urls et comparatif documentés dans `docs/COMPETITIVE_AUDIT_JOBILLICO_2026-12-06.md`. Fonctions manquantes observées : tri/critères rémunération, recherches conservées et partageables, profils employeurs publics, alertes et jumelage.
- En implémentation sur branche `feat/advanced-search-jobillico-parity-20261206` : recherches avec montant et période salariale, ancienneté/tri, favoris sur toutes les pages, recherches conservées dans navigateur et liens partageables. Rappel : pas d'alerte externe ni matching IA prétendu.
- Commits de la branche : `d57dde0f8d9f5604d2e8c0b079761d17fe8f6526` (API), `dd4710f7cee2dc58971465c03890fcd8a9d34a8c` (préférences + CSS), `a97f438030a6177681c34847c543f6d251e19266` (UI salaire), `452580e53813c7423b8618e7f1fa8b8ce6d41775` (état et sauvegarde), `42b4b261569d782a47fa5fc38d22522a3ca5f965` (commandes de recherche), `8c933bedab0b7646935aa1ba8b223a33af0cf644` (précision cents horaires). Ces SHA ne constituent pas encore un résultat CI/production vérifié.
- Les blocages propriétaires / infrastructure restent ceux de l'issue #9 et `docs/PRODUCTION_BLOCKERS_2026-12-06.md` : ne pas annoncer « 100 % » sans preuves du domaine, de l'Auth et des sauvegardes.
- Aucune dépense, envoi externe, nouvelle ressource, création de compte réel ni activation du mode candidatures.

## 6 décembre 2026 — correction de confidentialité et accessibilité, branche dédiée

- Préparation sur branche `security/privacy-csp-modal-accessibility-20261206` depuis la PR #13 fusionnée sur `main 6ba3172c8c7c0f9a667d35e2e324efba33f0150d`.
- Observations du code vérifiées : `index.html` chargeait des fontes via `fonts.googleapis.com` et `fonts.gstatic.com` à chaque navigateur ; `server/app.js` n'avait pas de `Content-Security-Policy` ; les dialogues React géraient Escape mais ne contenaient pas le focus ni ne le rétablissaient.
- Correctifs en branche : retrait des dépendances réseau de police Google (polices système), politique CSP stricte en production, gestion du focus clavier dans les dialogues avec retour au déclencheur, tests d'en-têtes serveur. Aucune requête à un tiers ni changement d'hébergement.
- Cette protection de base **ne remplace pas** un audit WCAG complet, la Loi 25 ou le responsable officiel des renseignements personnels.

## 6 décembre 2026 — suivi des candidatures privé, nouvelle branche

- Départ vérifié après fusion PR #14 : `main 577246e40ad0e592a9792ed2906fc4b7629e01ac`. Branche de développement `feat/private-application-status-20261206`.
- Problème observé : les candidats n'avaient qu'un lien de retrait, sans accès à l'état de leur candidature ; les employeurs n'avaient aucun moyen de consigner l'avancement, hors message externe.
- Solution en développement : 4 états explicites, mutation par l'employeur propriétaire uniquement, consultation candidat par jeton privé et en-tête HTTPS, historique local lié à la candidature, aucune notification ni transmission à un tiers.
- SHA de code initial : `223eadfd3dbd71126717fa7849550394890ea1dd`. Ne pas déclarer ce travail opérationnel avant CI/merge/contrôle live. Aucune candidature réelle utilisée.
- Blocages propriétaire et infrastructure inchangés ; rappel : prévisualisation lecture seule, pas de GO commercial.

## 6 décembre 2026 — contrôle éditorial des offres, branche dédiée

- Reprise sur `main e43c931e9996a7b8784e6bec3f695c0e9293d56a` après fusion de la PR #15, avec le suivi candidat privé.
- Observation : le rôle employeur `approved` permettait de publier n'importe quel contenu sans validation indépendante. Le formulaire `parseJob` ignore les champs supplémentaires mais n'imposait aucun drapeau de modération.
- Branche `security/job-content-review-20261206`, commit `50c48249f5c6e31503be5f137117e33c4a537924` : création/modification des annonces met `reviewStatus=pending`, publication HTTP 403 sans approbation, procédure opérateur manuelle inspect/approve/reject avec audit interne. Aucune approbation réelle ni contenu tiers.
- L'historique de vérification ne doit jamais sortir par `publicJob` : champ privé retiré du JSON public et vérifié en test.
- Blocages non levés : vraie identité de l'administrateur, UI de modération, politique légale, infrastructure commerciale et GO humain. Ne pas confondre script shell avec administration TAKATAK fédérée.

## 6 décembre 2026 — confidentialité des liens candidat (branche sécurité)

- Branche `security/private-withdrawal-links-20261206` depuis `main e24499021de605204f6d801eae0ac715d5b84623` (PR #16 fusionnée).
- Observé dans `src/App.tsx` : le reçu présentait un jeton de retrait dans `/?retrait=ID.TOKEN`, pouvant entrer dans des journaux d'accès du serveur / historique d'URL HTTP.
- Le nouveau format `/#suivi=ID.TOKEN` laisse le jeton dans le fragment uniquement ; l'ancien format reste reconnu pour les liens déjà émis. Le serveur envoie `Referrer-Policy: no-referrer` et la consultation de statut ne rend pas de données sensibles.
- Aucun lien réel consulté, aucun envoi à un utilisateur, aucune création de compte ou modification de l'aperçu/production dans cette passe de code.

## Préparation Loi 25 — 6 décembre 2026, bloc documentaire

- Sources CAI consultées directement. Le guide `docs/LOI25_LAUNCH_READINESS_2026-12-06.md` détaille les contrôles du code et les preuves juridiques et opérationnelles **non obtenues**.
- Aucun responsable ni coordonnées fictifs publiés; aucun registre d'incident rempli artificiellement.
- Les droits, la conformité officielle et la décision GO demeurent des tâches du propriétaire et du responsable désigné.

## 6 décembre 2026 — pages publiques d'offres, nouvelle branche

- Départ `main 8119a7bb0edc21e28e5a172beda1cdd00f1edfd8`, PR #17 fusionnée. Le script initial `server/app.js` ne servait que l'API et l'index React ; aucun chemin permanent par offre avec HTML côté serveur n'existait.
- Branche `feat/public-job-detail-seo-20261206`, SHA `23c8f8ec20f2571c0a2346cb96c93c8929be928f`. Ajout `/offres/:id` SSR HTML accessible, échappement et microdonnées JobPosting; uniquement `status=published`; lien de retour React, CSS local. `X-Robots-Tag noindex` tant que `previewReadOnly`.
- Aucun contenu ni profil d'entreprise inventé. Les pages d'annonces ne sont pas une preuve que Google les a indexées ou que le domaine commercial est fonctionnel.
- Intégration, tests CI, Render et statut de la PR à noter après vérification. Aucun achat, message externe, changement DNS ou activation des candidatures.

## Checkpoint consolidé du 6 décembre 2026 — GPT-6, mode finalisation

- Dernier commit applicatif fusionné : `7322b7f6d41939bd0b859c66d4523026468c6d63`, PR #18. CI [47668309889](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47668309889) success trois jobs ; garde lecture seule de la prévisualisation [47668371689](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47668371689) success ; Render preview `live` sur ce SHA.
- Les PR #13 à #18 sont fusionnées. Tous les commits poussés, les run IDs et les écarts Jobillico sont consignés dans `docs/FINALIZATION_STATUS_2026-12-06.md`.
- **L'utilisateur a demandé 100 % et LIVE**. Le code a été poussé et validé sur GitHub/Render, mais le lancement commercial ne peut PAS être attesté : Coolify et sa base, identité maîtresse TAKATAK, conformité Loi 25, autorisation de communication et domaine final restent non prouvés. Ne pas détourner ce refus de preuve en statut d'échec de CI.
- Aucune dépense, aucun envoi externe, aucune utilisation de vrais CV/comptes ni ouverture des écritures commerciales. `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED` n'a pas été activé.
- Avant de continuer : vérifier le SHA réel de `main`, la CI et la preview du commit de documentation final, puis synchroniser la note Drive.
- Signé : GPT-6 / EMPLOIDIRECT, 6 décembre 2026.

## 6 décembre 2026 — PR #19 et finalisation SEO
- PR #19 fusionnée : sitemap dynamique des seules annonces publiées et `robots.txt` conditionnel. Merge SHA `0c15dec685968e125fa94499d3a7fcfd67e40f71` ; tête de branche `8751d9962fa0386be79c6f5bafbf8dae5ba5a1e3`.
- CI de la branche PR #19 `47668515881` SUCCESS (validate, Docker, PostgreSQL + restauration synthétique). CI main `47668594704` SUCCESS. Contrôle preview lecture seule `47668653008` SUCCESS.
- Le sitemap et robots sont fermés en mode aperçu ou production verrouillée : robots refuse l'exploration, sitemap renvoie 404, X-Robots noindex persiste. En production ouverte avec origine HTTPS valide, le sitemap ne liste que les offres publiées.
- Audit Jobillico complété par consultation directe de la page d'accueil, de la FAQ alertes et du répertoire employeurs. Fonctions livrées : recherche avancée, statut candidat, modération, pages d'offres, sitemap/robots. Écarts : profils employeurs, CV/matching et alertes SMTP restent à traiter avec consentement, Loi 25 et autorisations.
- Main après le rapport concurrent : `086ca77ea82e69cabfba5b6d30419c31bc80dadb`. CI `47668668998` SUCCESS ; preview `47668720495` SUCCESS.
- Aucun accès Coolify utilisable vérifié dans cette session ; aucune base persistante de production, restauration commerciale, identité TAKATAK maître, conformité juridique approuvée ni domaine HTTPS commercial prouvés. Ne pas activer `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED`.
- Signé : Taktak.

## Reprise finale — 10 décembre 2026 (America/Toronto, EST)

### Dépôt, décisions et preuves vérifiables
- Dépôt confirmé : `takatakca/EMPLOIDIRECT.CA`, branche par défaut `main`. Les anciennes notes nommaient le SHA `80b39208134ecc8de3ac7b235bc0d968c3fb94fc` comme base.
- PR #20 fusionnée par squash le 10 décembre à 16:56:46 EST : https://github.com/takatakca/EMPLOIDIRECT.CA/pull/20 ; commit `017b477dd47d5e3ce8269fa888456d86eb28b48c`.
- CI de la tête de PR `ee0e93a59ab1ab1701d8c9a75f335c47c5570566`, run #48656739760 : SUCCESS pour `npm run check`, Docker et PostgreSQL 16 (transactions, rétention, sauvegarde/restauration synthétique).
- CI post-fusion sur `main`, run #48656997900 : SUCCESS, trois jobs `validate`, `docker`, `postgres-integration`.
- Vérification Render en lecture seule, run #48657102791 : SUCCESS. Le script `scripts/verify-preview.mjs` vérifie GET `/api/health`=200 avec `ok:true`, GET `/api/meta`=200 avec `previewReadOnly:true`, GET `/api/jobs`=200 avec un tableau, et confirme HTTP 503 pour les essais d'écriture d'inscription, candidature, retrait et édition d'offre. Aucun renseignement personnel n'est envoyé.
- PR #20 livre le sélecteur persistant FR/EN/ES (langue navigateur par défaut), les traductions essentielles des parcours employeur/candidature, l'aide locale et le pop-up d'inscription sans rabais ni montant inventé, ainsi que la politique trilingue. Le serveur exige `privacyConsent:true` et enregistre `privacyConsentAt`. Un correctif supplémentaire mémorise sur chaque appareil qu'un compte employeur connecté est déjà inscrit; le test API vérifie l'horodatage stocké et son absence des réponses `publicUser`.
- PR #20 est fusionnée; l'aperçu Render est contrôlé et en lecture seule. Cela ne prouve PAS le site commercial.

### État LIVE et infrastructure
- `https://emploidirect.ca/` et `/api/health` n'ont pas pu être chargés par l'outil Web. Le réseau du conteneur de cette session n'a pas résolu `emploidirect.ca` ni `emploidirect-preview.onrender.com`. Cela prouve uniquement l'échec de résolution depuis cet environnement, pas une panne DNS mondiale.
- Le preview Render est, lui, vérifié depuis le runner GitHub par le run #48657102791. Il reste explicitement lecture seule.
- Aucun connecteur Coolify/Render n'est disponible dans cette session; aucun workflow GitHub Coolify n'existe. `.github/workflows/deploy.yml` est l'ancien déploiement MochaHost manuel, protégé par une entrée explicite et une variable désactivée par défaut. Aucun déploiement commercial n'a été déclenché.
- PostgreSQL CI est éphémère; sauvegarde/restauration CI synthétique uniquement. Aucune preuve d'une base persistante de production ni d'une restauration réelle.
- Le verrou `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED` n'a pas été ouvert. Aucun SMTP, courriel, achat, carte, secret, DNS, compte, données ou annonce réelle n'a été touché.

### Concurrent et limites de mesure
- Revalidation publique de Jobillico le 10 décembre : recherche avancée et création d'alertes sur https://www.jobillico.com/recherche-emploi ; accueil et parcours CV/matching sur https://www.jobillico.com/fr/ ; FAQ profils, CV et préférences sur https://www.jobillico.com/fr/faq/my-jobillico et https://www.jobillico.com/fr/faq/pref-alerte-emploi. La page de recherche affichait 72 826 offres lors de la consultation; nombre volatil et non audité.
- EMPLOIDIRECT dispose de filtres, favoris/recherches locales, pages d'offres SSR, données structurées JobPosting, sitemap/robots conditionnels. Il ne revendique ni matching IA, CV téléversé, répertoire candidat/employeur, ni alertes email.
- Aucune mesure comparable Lighthouse/CrUX, Core Web Vitals, taux de conversion ou Search Console n'a été obtenue : le domaine commercial n'était pas accessible et aucun accès analytique n'est disponible. Ne pas inventer de scores ni d'indexation.

### Blocage propriétaire — non finalisé / non LIVE commercial
1. Matt doit fournir ou faire rétablir un accès autorisé au panneau Coolify et confirmer l'application/service, sa branche et le rollback, sans partager de secret dans GitHub.
2. Matt doit confirmer l'existence d'un PostgreSQL persistant déjà autorisé, les sauvegardes chiffrées et une vraie restauration, sans création de service payant.
3. Matt doit confirmer la dénomination légale, les coordonnées officielles vérifiées du responsable Pierre Lévesque et un canal fonctionnel d'accès/rectification/portabilité; les autres droits ne sont pas encore un parcours opérationnel.
4. Matt doit fournir le contrat d'intégration TAKATAK Auth/tenant/permissions et autoriser un fournisseur SMTP existant ainsi que les envois au cas par cas.
5. Après preuves DNS/TLS, `/api/health`=200, base restaurée et tests E2E synthétiques, Matt doit donner séparément son GO commercial avant toute collecte réelle.
- Issue P0 #9 reste ouverte : https://github.com/takatakca/EMPLOIDIRECT.CA/issues/9 .
- La conclusion demeure : code PR #20 fusionné, CI main/preview verts, aperçu lecture seule sain; EMPLOIDIRECT commercial LIVE et Loi 25 non certifiés. Aucun email de fin n'a été envoyé.

## 10 décembre 2026 — reprise Claude (écran 3), checkpoint de début

- État vérifié avant modification : `main` = `017b477dd47d5e3ce8269fa888456d86eb28b48c` (PR #20 fusionnée à 21:56:46 UTC par le compte `takatakca`, pendant ma vérification ; arbre identique à la tête PR `ee0e93a59ab1ab1701d8c9a75f335c47c5570566`). CI main [48656997900](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48656997900) `success` ; garde de l'aperçu [48657102791](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48657102791) `success` ; Render `emploidirect-preview` `live` sur `017b477`.
- Contrôle local de `ee0e93a` : `npm run check` = build OK, 26 tests réussis, 1 ignoré (PostgreSQL sans base locale, couvert par la CI). Contrôle Playwright : sélecteur FR/EN/ES mémorisé, langue navigateur `es` détectée, pop-up d'inscription sans montant, politique trilingue avec Pierre Lévesque et 5 droits, bulle d'aide sans erreur console.
- **Nouveau constat réseau** : `emploidirect.ca` et `www.emploidirect.ca` résolvent vers `209.145.49.63` ; `https://emploidirect.ca/api/health` répond HTTP 200 `{"ok":true}` avec CSP, HSTS et `X-Robots-Tag: noindex, nofollow` ; `/api/meta` indique `previewReadOnly: true` (verrou commercial fermé) ; `robots.txt` = `Disallow: /`, `sitemap.xml` 404, `/api/jobs` 0 offre. Le bundle servi (`index-zGpOmxdI.js`) contient les fonctions jusqu'à PR #19 mais **pas** la PR #20 : la production n'était pas encore à jour à 21:59 UTC.
- Note Drive « 2026-10-28 13:47 — EMPLOIDIRECT.CA — Note d'agent » relue par le connecteur Drive (lecture OK ; écriture refusée par le connecteur, `canEdit=false`).
- À faire : traduire l'accueil et le pied de page encore en français seulement (navigation = « essentiel » selon la directive de Matt du 6 décembre), vérifier si la production se met à jour depuis `main`, mettre à jour issue #9 et Drive. Verrou commercial non touché.


## Reprise complémentaire — PR #22 et contrôle du domaine — 10 décembre 2026 (America/Toronto)

- PR #22 fusionnée à 17:03:50 EST : https://github.com/takatakca/EMPLOIDIRECT.CA/pull/22 ; commit main `a6616e782d11a67a61a64b9fd0c9b0bbb68b13c5`. Ajout de traductions FR/EN/ES pour l'accueil, la recherche, filtres, résultats, CTA employeur et pied de page; les valeurs de filtres envoyées à l'API restent les valeurs FR canoniques.
- CI main #48658286190 SUCCESS (validate, Docker, PostgreSQL 16); preview guard #48658397224 SUCCESS.
- **Limites de localisation encore visibles dans le code main** : valeurs/noms et notes des cartes de catégories, métadonnées/étiquettes des cartes d'offres, certaines dates/labels et la majorité du tableau de bord/employeur restent en français. La page d'accueil est traduite, mais la plateforme entière n'est pas encore intégralement EN/ES. Ne pas annoncer « trilingue complet ».
- **Checkpoint réseau d'un autre contrôle de session, 21:59 UTC (antérieur à PR #22)** : `emploidirect.ca` et `www.emploidirect.ca` résolvaient vers `209.145.49.63`; `/api/health` répondait HTTP 200 `ok:true`; `/api/meta` indiquait `previewReadOnly:true`; en-tête `X-Robots-Tag: noindex, nofollow`; `robots.txt` = `Disallow: /`; `sitemap.xml` = 404; `/api/jobs` indiquait 0 offre. Le bundle servi `index-zGpOmxdI.js` correspondait à du code jusqu'à PR #19, pas PR #20. Ce snapshot précède PR #22 et n'a pas été revalidé sur le domaine après cette fusion.
- Dans cette session, l'outil Web ne charge toujours pas `https://emploidirect.ca/` ni les endpoints; ne pas interpréter cette erreur locale comme une panne globale. Le runner GitHub contrôle le preview Render séparément et en lecture seule.
- Conséquence : une réponse HTTP 200 de health est un signal de service répondant, mais pas une preuve de production commerciale; preview read-only, noindex, zéro offre et bundle antérieur à PR #20 ne satisfont pas le lancement. Aucun déploiement commercial ou ouverture de `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED` n'a été exécuté.
- Audit concurrent élargi à Jobillico, Indeed Canada et Guichet-Emplois/Job Bank; le détail, les sources et les limites de mesure sont dans `docs/COMPETITIVE_AUDIT_JOBILLICO_2026-12-06.md`.

## Reprise EMPLOIDIRECT — 2026-12-10 17:23 EST — GPT-6

- Chaîne de commits documentaires de cette passe : handoff `7828f457d03101e6773832d9aaeea5898d2a6b7a`; ROADMAP `fe6c3f040f845467f50d23dfbc8863fa9fb77675`; finalization status `0c7564b05184314b50c63f9f91f3de14bd5872fd`; production blockers `78316b564ac19baf7727f9bc367b0a51bf556231`; task queue `fee90578749c687f8e69dfe953797bac4c6b726b`; worklog/head après cette séquence `b7aaf62c42ad3196db2901e6777c7e9f7dddd4e7`.

- Dépôt confirmé via l'installation GitHub du compte `takatakca`: `takatakca/EMPLOIDIRECT.CA`, branche `main`.
- Tête documentaire observée avant cette note : `ce9d35f56301210605c6e6964785b980c2745483`. PR #20 et #22 sont fusionnées; PR #22 est `a6616e782d11a67a61a64b9fd0c9b0bbb68b13c5`.
- CI du dernier commit observé : run [48659234355](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48659234355) SUCCESS. Jobs vérifiés : `validate` SUCCESS (`npm run check`), `docker` SUCCESS, `postgres-integration` SUCCESS (transactions/rétention et sauvegarde/restauration synthétiques). Ce run ne prouve pas une base commerciale persistante ni un déploiement.
- Dernier contrôle preview retrouvé : [48658397224](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48658397224) SUCCESS sur le commit PR #22; preview Render en lecture seule. Aucun contrôle preview postérieur au commit documentaire `ce9d35f` n'a été retrouvé dans les workflows push inspectés.
- Localisation encore partielle dans `src/App.tsx`: taxonomies/cartes de catégories, labels de cartes d'offres, dates/labels et la majorité du dashboard employeur restent partiellement en français. PR #22 ne localise que l'accueil, recherche/filtres/résultats, CTA et footer. Valeurs API françaises conservées volontairement.
- Issue P0 [#9](https://github.com/takatakca/EMPLOIDIRECT.CA/issues/9) demeure le registre des portes de lancement. Verrou `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED` fermé.
- Blocages non levés : accès/identifiant de service Coolify et rollback; PostgreSQL persistant avec backup/restore réel; contrat TAKATAK Auth maître/tenants/rôles; approbations et processus Loi 25 (coordonnées et canal opérationnel, EFVP, registre, ententes); SMTP existant autorisé; E2E sur infrastructure autorisée; DNS/TLS et vérification du bundle/domaine après les derniers merges; GO commercial distinct du propriétaire.
- Le snapshot public historique disponible précède PR #22 : health 200 mais `previewReadOnly:true`, noindex, robots disallow, sitemap 404, zéro offre et bundle ancien. Il ne peut pas servir de preuve LIVE actuelle. Aucun accès réseau/domaine ou panneau Coolify n'a été confirmé dans cette passe.
- Google Drive : aucun outil/connecteur Google Drive n'est exposé dans cette session; synchronisation impossible ici. Les notes GitHub portent explicitement ce blocage de synchronisation.
- Aucune dépense, achat, création de service, consultation/modification de secret, modification DNS, candidature réelle, activation d'écritures ou envoi externe n'a été exécuté. Aucun email TERMINÉ envoyé.

## Suite de la reprise — localisation FR/EN/ES, 10 décembre 2026
- Reprise après le checkpoint documentaire a2550e54e1a27999c7dcce57847218f1fa21f87e; rate limit GitHub rétabli. Aucune PR ouverte au moment de la reprise.
- Branche feat/complete-employer-localization-20261210 créée depuis le SHA observé. Premier commit code : a968d74d69c40a739361be45bf9db7f59db2d53e.
- Étendue : secteurs et notes de catégories, menus de filtres, types/modes, cartes/détails des offres, format localisé des dates et montants CAD, suivi/retrait de candidature, tableau de bord et formulaire employeur, bandeau et portail preview. Les valeurs transmises à l'API demeurent les chaînes françaises canoniques.
- Plan E2E sécurisé consigné à docs/E2E_PREVIEW_PLAN_2026-12-10.md. La prévisualisation doit rester en lecture seule. CI PR à venir; après fusion, le workflow preview-guard se déclenche automatiquement à la suite d'une CI push main verte.
- Aucun test visuel navigateur complet exécuté dans cette passe; package.json ne déclare pas Playwright/Cypress. Aucun staging connecté avec données synthétiques n'est disponible.
- Blocages de production de l'issue #9 inchangés : Coolify/rollback, PostgreSQL persistant et restore réel, Auth maître, Loi 25 opérationnelle, SMTP autorisé, DNS/TLS commercial et GO propriétaire. Ne jamais ouvrir le verrou commercial pour valider des traductions.

## Reprise localization / CI / coordination — 10 décembre 2026

- PR #25 ouverte : `https://github.com/takatakca/EMPLOIDIRECT.CA/pull/25`, branche `feat/complete-employer-localization-20261210`, base `a2550e54e1a27999c7dcce57847218f1fa21f87e`; tête courante connue `fbfa810da01935c9e764ba94dc0ce0aec2008d0e`.
- Fichiers modifiés : `src/App.tsx`, `scripts/verify-preview.mjs`, `tests/app.test.js`, nouveau `tests/localization.test.js`, plan `docs/E2E_PREVIEW_PLAN_2026-12-10.md`, handoff/task queue/worklog.
- Localisation FR/EN/ES : taxonomies, notes secteurs, filtres, cartes et détails d'offres, dates/montants CAD, suivi/retrait, dashboard employeur, éditeur, interactions/labels accessibles et preview. Les valeurs de recherche envoyées à l'API restent les chaînes françaises canoniques.
- Plan E2E sans PII enregistré. Le script de garde preview vérifie maintenant l'accueil, le bundle (chaînes FR/EN/ES), noindex, robots, sitemap et refus HTTP 503 des écritures testées. La suite test app couvre également ces conditions.
- CI [run #48664532058](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/48664532058) : le job `postgres-integration` est SUCCESS; job `docker` encore en cours au dernier contrôle; job `validate` en file d'attente. Aucun succès global n'est confirmé. Aucun run CI associé à la tête la plus récente `fbfa810` retrouvé dans cette lecture.
- Une PR concurrente #26 (`feat/complete-locale-20261210`, tête `6f007199e44bbb08c28525ad748d8b39ec4b8149`) couvre la même portée de traduction. Les deux branches sont basées sur `main a2550e5`. Ne pas fusionner les deux sans consolidation; PR #25 apporte aussi E2E plan et contrôle preview bundle/indexation. PR #26 ajoute un test de localisation statique distinct.
- Dernier contrôle HTTPS partagé au checkpoint issue #7602804847 (22:36 UTC) : site et health HTTP 200, mais `previewReadOnly:true`, aucun job public, robots fermé, sitemap 404. Il faut revalider après merge; ceci n'est pas LIVE commercial.
- Google Drive plugin est `DISABLED_BY_ADMIN`, installation non disponible; Drive non synchronisé.
- Les portes propriétaire restent Coolify/rollback, PostgreSQL persistant + vraie restauration, Auth maître, Loi 25 opérationnelle, SMTP autorisé, E2E staging, DNS/TLS et GO commercial; verrou écritures fermé. Aucun email TERMINÉ.

## 10 décembre 2026 à 17 h 54 HNE — Intégration des travaux parallèles

- Base de départ `a2550e54e1a27999c7dcce57847218f1fa21f87e`. Les deux versions parallèles #25 (`c8de1ed`) et #26 (`b27433a`) sont rapprochées dans une seule branche d’intégration. Conserver les notes et le plan E2E. Ne pas superposer deux remplacements de l’écran principal.
- Domaine et www à 17 h 36 HNE, HTTPS 200. Les fichiers index-CsyFA7K4.js et index-CsfgozBi.css correspondaient octet pour octet à la base. /api/meta indiquait previewReadOnly=true. Aucune offre publique. Indexation volontairement fermée et sitemap 404. La console Coolify n’a pas chargé.
- Recherche multi-mots insensible aux accents, tri facultatif par pertinence, filtres API en français, interface et suivi localisés. Consultation de la politique sans perte de saisie. Une fenêtre d’inscription ne peut plus recouvrir la candidature. Les réponses employeur excluent les notes et identités de modération. Les journaux d’erreur excluent les corps de requête.
- Localement, 36 tests réussis avec PostgreSQL 16.16 temporaire. Parcours Chromium réalisés en local à 360 et 1280 px et candidature synthétique à 390 px avec lecture de la politique, suivi et retrait. Aucune de ces données n’a été créée sur le domaine public.
- Vérifier le déploiement avec GET /api/health. `build` est l’empreinte SHA-256 du code serveur et de dist/index.html. Le champ `release` ne contient une révision que lorsque la plateforme fournit SOURCE_COMMIT ou RENDER_GIT_COMMIT sur 40 caractères hexadécimaux. Pour calculer l’empreinte locale après compilation, exécuter `node --input-type=module -e "import {buildId} from './server/release.js'; console.log(buildId())"`. Le test local `CHROMIUM_PATH=/usr/bin/chromium npm run test:ui` utilise uniquement l’adresse de bouclage et détruit les données de test.
- Vérifier le SHA de fusion, les exécutions CI et la version servie dans le [ticket de lancement](https://github.com/takatakca/EMPLOIDIRECT.CA/issues/9). Étapes commerciales ouvertes, dont contrôle opérateur Coolify et retour arrière, restauration isolée de la base durable, identité TAKATAK et droits par entreprise, récupération de compte et notifications, coordonnées et processus de confidentialité validés, parcours de préproduction et décision de Matt. Aucun GO ni envoi.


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


## 13 décembre 2026 — Import PostgreSQL et reprise LIVE — Taktak / ChatGPT

- **Vérifié** sur la base de travail `23b10cee9b2647e0d94a17bd4e01eae734ae656b`. CI 49025014157 verte. À 01 h 07 HNE les deux domaines ont répondu avec ce SHA et le build attendu, mais `storage=json`. Lecture seule active et authentification maître désactivée. La console Coolify a renvoyé 500 et TAKATAK 503.
- **En cours** sur `fix/postgres-import-approvals-20261213`. L’ancien import omettait les décisions par entreprise. La correction les préserve, valide la source hors ligne et refuse une cible occupée sous verrou avant rétention. Ne pas extrapoler les tests de CI à la base commerciale.
- **Bloqué** sur la preuve de restauration isolée, la revue de l’historique V1 et la configuration réservée au propriétaire. La résolution Customer Intelligence 49069017410 a réussi. Ne pas la répéter et ne pas forcer de migration.
- **À faire** après accès opérateur et vérification de la file Coolify. Suivre [la procédure PostgreSQL](POSTGRESQL.md) puis contrôler le SHA, la santé, l’identité et les droits sur deux espaces. Conserver les écritures fermées. Les résultats des jobs et la suite signée sont consignés dans [le ticket 9](https://github.com/takatakca/EMPLOIDIRECT.CA/issues/9) et le journal Drive du projet.


## 13 décembre 2026 — Restauration isolée PostgreSQL — Taktak / ChatGPT, écran 8

- **Vérifié** sur `main` à `7e64a0fbfd6e1748ac716b6c0ced4a62845fe26b`. La PR nº 46 est fusionnée et la CI 49075923463 est verte. Le test précédent restaurait dans la base synthétique source. À 01 h 59 HNE, les deux domaines publics servaient encore `23b10cee` en JSON, verrouillés. TAKATAK a répondu 503. La page de connexion Coolify a finalement répondu 504.
- **En cours** sur `test/isolated-postgres-restore-20261213`. Restaurer le jeu synthétique dans un nouveau cluster sans réseau. Vérifier la cible vide, les contraintes, les deux espaces, la rétention, la modération et l’identité de la ligne avant et après, sans modifier la source. Le contrôle SQL local est décrit dans [POSTGRESQL.md](POSTGRESQL.md).
- **Bloqué** pour la sauvegarde et la restauration commerciales sur Coolify. La présence actuelle des secrets ne peut pas se déduire du déploiement 49075972574. Aucune relance de production ou de migration dans cette intervention.
- **À faire** dès le retour de la console. Contrôler la file avant tout déploiement, identifier les ressources privées distinctes et vérifier la sauvegarde sur place. Garder les écritures fermées. Consulter les preuves CI et la suite signée dans le [ticket nº 9](https://github.com/takatakca/EMPLOIDIRECT.CA/issues/9) et le journal Drive.


## Contrôle consolidé — 14 décembre 2026, 02:31 HNE (America/Toronto)

- **Main** : `7e64a0fbfd6e1748ac716b6c0ced4a62845fe26b`, merge de PR #46 (approbations d'employeur conservées lors de l'import PostgreSQL). CI main [49075923463](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49075923463) SUCCESS; jobs `validate`, `docker`, `postgres-integration` tous SUCCESS. L'intégration PostgreSQL est éphémère CI; elle ne prouve pas la DB persistante Coolify.
- **Protection** : `GET /branches/main` renvoie `protected=false`, `protection.enabled=false`, `required_status_checks.enforcement_level=off`, aucun check obligatoire. Action admin GitHub : protéger `main`, exiger PR/reviews/checks selon la politique et vérifier la configuration après sauvegarde. Non modifié ici.
- **PR anciennes** : #29 a été fusionnée le 12 décembre 2026 à 13:50 HNE, merge commit `d2bb695ddfbd80e7bac1e94e3f170e1241c3b713`. #30 et #31 sont fermées sans fusion. Ne pas reprendre leur contenu sans décision propriétaire distincte.
- **PR actives** : #47 `fix/emploidirect-www-auth-origin-20261213`, brouillon ouvert, head `b7a8e7842cd023c98aafd69d10400a3e0ba334a7`, 1 commit ahead / 0 behind, CI [49079923314](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49079923314) SUCCESS (validate, Docker, PostgreSQL). Elle redirige les pages www vers l'apex avant création du témoin TAKATAK et ajoute quatre scénarios HTTP en boucle locale; aucun appel Auth réel. #48 `test/isolated-postgres-restore-20261213`, brouillon ouvert, head `f2946d190c9da7a9eb216f624240190af407c1a2`, 1 ahead / 0 behind, CI [49079981008](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49079981008) SUCCESS. Le job `150972548528` confirme la cible vide refusée, la restauration synthétique dans un deuxième cluster PostgreSQL 16 sans réseau, la ligne identique et la source inchangée. Cette preuve reste CI fictive, pas une sauvegarde/restauration commerciale. #47 et #48 ont zéro review et zéro commentaire. Les deux PR préviennent que toute fusion sur main peut déclencher la livraison Coolify; elles restent brouillons, aucune fusion/approbation exécutée.
- **Déploiement Coolify** : workflow actif `.github/workflows/deploy-coolify.yml`; après un CI réussi sur un push de main (ou déclenchement manuel), il vérifie que main égale le SHA testé, nécessite les secrets `EMPLOIDIRECT_COOLIFY_DEPLOY_WEBHOOK` et `EMPLOIDIRECT_COOLIFY_API_TOKEN`, appelle le webhook puis contrôle le release public en lecture seule. Dernier essai réel identifié [49075972574](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49075972574), sur le SHA actuel : FAILURE au contrôle des prérequis, avant l'appel du webhook. Le journal du job `150959975127` affiche `DEPLOY_WEBHOOK` et `DEPLOY_TOKEN` vides; étape de déclenchement et étapes de preuve ignorées. Ne pas confondre avec [49016934150](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49016934150) : malgré le résultat global SUCCESS, son journal dit `EMPLOIDIRECT_COOLIFY_AUTODEPLOY_ENABLED is not true; deploy skipped`, donc aucun webhook/déploiement n'a eu lieu. Le run `49080037022` est également SKIPPED. Aucune preuve de déploiement Coolify actuel.
- **LIVE commercial, contrôle distant le plus récent** : [live guard 49213492931](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49213492931), schedule du 14 décembre sur main `7e64a0f...`, FAILURE. Le job `151398429110` a construit la valeur attendue (`EXPECTED_RELEASE=7e64a0f...`, `EXPECTED_BUILD=ef8836b1c2c4a15269d24722439cdceb77acabd10620ecce3da0903ebf8d6d69`) et atteint `/api/health`; 15 essais donnent exactement `LIVE storage backend is not PostgreSQL: json`. Le script vérifie `storage` avant de comparer `build` et `release`; le run ne prouve donc pas que ces deux empreintes correspondent au code servi et ne certifie pas `/api/meta`, Auth ou le portail www. Note antérieure du 13 décembre (issues #7667827625 / #7667980456) : les deux hôtes servaient encore le release `23b10cee`, build préfixe `4054bc0f…73a676`, `storage=json`, `previewReadOnly=true`, `masterAuthEnabled=false`; c'est une preuve datée, pas un relevé du 14 décembre.
- **Sondes dans cet environnement** : curl en lecture seule du 14 décembre sur `emploidirect.ca` et `www.emploidirect.ca` (health/meta/jobs/home) échoue avant HTTP par `curl exit 6 / Could not resolve host`. L'outil web ne charge ni les domaines ni Coolify. Cela n'établit pas une panne DNS mondiale; la preuve distante ci-dessus vient du runner GitHub.
- **Accès opérateur et Drive** : plugin Google Drive relu : `DISABLED_BY_ADMIN`, `installation_policy=NOT_AVAILABLE`, `installed=false`; aucune lecture, écriture ou synchro Drive. La recherche d'intégrations n'a trouvé aucun connecteur Coolify; Render existe au catalogue mais est non installé. Console Coolify n'est pas accessible par les outils de cette session. Aucun secret n'a été lu.
- **Actions owner/operator exactes** : (1) Matt/owner infrastructure ouvre l'interface Coolify autorisée et inspecte la file de déploiements et la ressource EMPLOIDIRECT avant tout webhook; confirmer qu'aucune livraison en attente ne risque d'écraser une source/DB. (2) Dans l'environnement Coolify, confirmer `DATABASE_URL` vers une ressource PostgreSQL privée et persistante, `APP_ORIGIN=https://emploidirect.ca`, `SOURCE_COMMIT` transmis au build, santé/volumes et `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=false`; ne jamais copier les valeurs sensibles dans GitHub. (3) Si et seulement si le propriétaire autorise le déploiement, Matt renseigne les deux secrets de production dans GitHub et supervise un seul déploiement du SHA approuvé; le workflow se déclenche automatiquement après CI main réussie lorsque ces secrets existent. (4) DBA réalise un backup engine-aware sur le serveur et une restauration sur ressource PostgreSQL isolée, sans exporter de dump vers GitHub; vérifier la provenance et l'intégrité sans afficher de données métier. (5) Administrateur TAKATAK confirme le contrat maître, tenants, droits et révocation; Responsable Loi 25 confirme responsable/canal, EFVP, registre et fournisseurs. (6) Après vérifications indépendantes DNS/TLS, release SHA/build, storage=postgres sur les deux hôtes, Auth, parcours E2E et rollback, Matt donne un GO commercial séparé avant toute ouverture des écritures.
- **Garde-fous** : aucun courriel, achat, paiement, partage de données personnelles, secret consulté/modifié, DNS, merge/review/approbation, webhook Coolify appelé, déploiement, migration ou mutation PostgreSQL commerciale, ou ouverture du verrou. Statut : NON TERMINÉ / 100 % LIVE non certifié.


## Cycle 3 — gouvernance, PR actives et relève — 14 décembre 2026, 03:22 HNE (America/Toronto)

- Dépôt : `takatakca/EMPLOIDIRECT.CA`. `main` demeure à `7e64a0fbfd6e1748ac716b6c0ced4a62845fe26b`, sans changement pendant cette reprise. L'API GitHub confirme `protected=false`; les notes précédentes confirment qu'aucun required status check n'est imposé. Aucun changement de protection effectué.
- PR #47 : OPEN, brouillon, non fusionnée, head `b7a8e7842cd023c98aafd69d10400a3e0ba334a7`, CI [49079923314](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49079923314) SUCCESS 3/3. PR #48 : OPEN, brouillon, non fusionnée, head `f2946d190c9da7a9eb216f624240190af407c1a2`, CI [49079981008](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49079981008) SUCCESS 3/3. Les deux PR ont zéro commentaire/review dans le relevé actuel.
- PR #49 : OPEN, brouillon, non fusionnée, base `main=7e64a0f...`, head actuel `10faf36a230a48e3767ceb6fb252e2b3150c5f67`; zéro commentaire/review. Son contenu demeure documentaire uniquement. Les workflows post-CI générés sur les commits PR (`49236904079`, `49236904088`, `49236904080`) sont tous SKIPPED, pas un événement push `main`.
- CI PR #49 : la première exécution sur le head initial `69dfced...` est SUCCESS [49236828482](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49236828482), 3/3. Les exécutions déclenchées par les ajouts documentaires ultérieurs sont encore en file au moment de ce checkpoint : [49243797982](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49243797982) sur `60b04f2...` et [49243939524](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/49243939524) sur `10faf36...`. Elles doivent être suivies jusqu'à conclusion; aucun succès n'est présumé.
- Issue de lancement #9 reste le suivi P0; les portes non vérifiées demeurent stockage PostgreSQL commercial persistant + restauration réelle, identité maître TAKATAK/Auth opérateur, conformité Loi 25, service Coolify, DNS/TLS, E2E, rollback et GO propriétaire.
- Décisions : ne pas pousser/merger `main` et ne pas fusionner #47/#48/#49 sans revue de la file Coolify et décision explicite du propriétaire. Pas de changement de code, branche de production, paramètres d'accès, secrets, DNS, base, données réelles ou verrou commercial.
- Drive : état catalogue confirmé `DISABLED_BY_ADMIN / NOT_AVAILABLE / installed=false`; la synchronisation n'est pas réalisable dans cette session.
- Signature : Taktak / ChatGPT — relève EMPLOIDIRECT.

## 1er janvier 2027 — #50, statistiques de candidatures par offre

- **En cours** sur `codex/emploi-50-application-metrics-57244799` depuis `df915bfd16f85a2199645d471dfb1e83b4df8e8d`. [Réservation signée](https://github.com/takatakca/takatak-v1/issues/675#issuecomment-8292612083). Lot indépendant de #52.
- **Vérifié dans le code** — La réponse employeur limite les candidatures aux offres du compte et contient l’historique des transitions. Réutiliser ces données sans ajouter de collecte. Les vues et les échanges externes ne sont pas mesurables.
- **À faire** — Présenter le volume conservé, le nombre au statut initial, la taille de l’échantillon et le délai médian. **Bloqué** pour l’ouverture commerciale par #9. — Codex 57244799

### Relève à Taktak, 1er janvier 2027

- **Poussés sur la branche** — `41d4c36` et `e29efbc`. Dans l’onglet Candidatures, ouvrir le résumé par offre. Le statut courant et le premier changement enregistré sont distincts. Après un retour à « Reçue », le premier délai reste mesurable.
- **À vérifier par Taktak** — Les cinq cas de `tests/application-metrics.test.js` et le parcours clavier FR, EN et ES de `tests/ui.mjs`. Vérifier aussi que les candidatures retirées disparaissent du calcul au rechargement. Aucun essai exécuté pendant ce lot.
- **Limites** — Le délai mesure un changement de statut, sans preuve de contact avec une personne. Aucun compteur de vues, aucun nouveau stockage. Ni fusion ni mise en ligne. HOLD #9 maintenu. [Suivi signé](https://github.com/takatakca/takatak-v1/issues/675#issuecomment-8292635879). — Codex 57244799
