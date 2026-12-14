# Suivi de développement — EMPLOIDIRECT.CA

## Livré dans le premier socle

- [x] Projet existant inspecté (README seul au départ)
- [x] Interface française responsive, recherche et filtres combinables
- [x] Recherche des offres publiées uniquement, pagination
- [x] Favoris conservés côté navigateur
- [x] Inscription et connexion des employeurs (mot de passe haché)
- [x] Vérification administrative préalable à la publication
- [x] Création, modification, publication et retrait des offres
- [x] Candidature associée à une offre publiée
- [x] Accès employeur limité à ses candidatures
- [x] Lien privé de retrait de candidature
- [x] Tests d'API et build automatisés dans GitHub Actions
- [x] Workflow de livraison MochaHost conditionnel

## À traiter avant un lancement commercial complet

- [ ] Contrôler et valider les coordonnées légales / politique de confidentialité / responsable de la protection des renseignements personnels (Québec, Loi 25)
- [ ] Configuration des secrets d'hébergement, application Node et DNS/TLS pour `emploidirect.ca`
- [x] Ajouter le stockage PostgreSQL transactionnel (adaptateur compatible v1), import JSON protégé et contrôle de santé de la base
- [ ] Configurer une base PostgreSQL persistante réelle, sauvegardes automatisées, restaurations testées et validation de purge
- [ ] Migrer le stockage JSONB transactionnel vers un schéma relationnel pour l'échelle commerciale
- [ ] Envoyer les notifications réelles aux employeurs et confirmations aux candidats (fournisseur courriel vérifié, consentements)
- [ ] Réinitialisation de mot de passe sécurisée, vérification de courriel et protection anti-bot plus forte
- [ ] Tableau d'administration pour vérification des employeurs et modération des offres, historique d'audit
- [ ] Intégration TAKATAK Auth, gestion des entitlements et isolation multi-tenant centralisée
- [ ] Mesures anti-fraude / modération des annonces, signalement, conformité, politique anti-discrimination
- [ ] Gestion avancée des CV/téléversements sécurisés, contrôle des documents sensibles
- [ ] Observabilité, tests E2E et vérification opérationnelle en environnement de préproduction
- [ ] Revue sécurité et tests d'accessibilité WCAG sur les parcours principaux

## Reprise par le prochain agent

1. Lire ce document et `docs/DEPLOIEMENT.md`, puis consulter le dernier commit, les workflows et leurs résultats.
2. Ne pas inventer d'offres ni d'entreprises actives. Ne pas déclarer le déploiement terminé sans confirmation de la cible et de la réponse HTTP.
3. Corriger d'abord tout échec CI. Préserver l'isolation employeur et les données utilisateurs.
4. Priorité : stockage SQL persistant, rétention automatique, vérification des comptes et conformité avant accueil du public.
5. Consigner les modifications réalisées et les blocages restants ici à chaque reprise.

## Reprise du 16 octobre 2026

- Ajout de `server/postgres-store.js` (transactions SQL / verrou de ligne / rétention 180 jours), script d'import sous confirmation et test de transaction avec pool simulé.
- En production hors aperçu, `DATABASE_URL` devient obligatoire; `/api/health` vérifie le magasin de données.
- **Ne pas activer les candidatures** tant que PostgreSQL réel, authentification TAKATAK et conformité ne sont pas vérifiés. Le mode aperçu existant demeure lecture seule.

- [x] Dockerfile multi-stage Node 22 pour Coolify/Contabo, avec build CI, non-root et healthcheck
- [x] Le workflow MochaHost échoue explicitement quand les secrets/variables sont absents : un pipeline vert ne signifie plus un déploiement fictif
- [ ] Provisionner PostgreSQL et associer le domaine final sur Coolify, puis vérifier le service réel

## Reprise du 28 octobre 2026 — GitHub / Drive

- [x] Créer les règles permanentes `AGENTS.md` et le suivi `docs/AGENT_HANDOFF.md`, synchronisés avec le protocole TAKATAK Drive.
- [x] Créer une note Drive EMPLOIDIRECT dédiée dans `00 — Opérations TAKATAK / EMPLOIDIRECT.CA — Développement et relève`, sans identifiant personnel dans GitHub.
- [x] PR #4 : PostgreSQL 16 réel en CI (transactions multi-pool, rollback, rétention), Docker et application : trois jobs réussis. Code fusionné sur `main` : `5f7a0b63ca61ecc4f4f7263e409266ff3bb03bc7`.
- [x] Faire échouer le démarrage commercial sans `APP_ORIGIN` HTTPS canonique. Le preview lecture seule demeure compatible.
- [ ] Obtenir et configurer les variables/secrets de production MochaHost **ou** choisir une seule cible Coolify ; le workflow MochaHost signale correctement l'absence des prérequis.
- [ ] Vérifier l'état de la CI sur le dernier SHA de `main`, puis Render après tout commit de documentation.
- [ ] Fournir PostgreSQL persistant, des sauvegardes et un test de restauration avant toute candidature réelle.

## Reprise du 5 décembre 2026 — protection du mode aperçu
- [x] Vérifier en CI les tests de signalisation `previewReadOnly` et l'affichage du parcours de candidature bloqué en aperçu.
- [x] Exécuter le contrôle distant Render à l'aide du workflow `Verify EMPLOIDIRECT read-only preview` et conserver l'historique Actions.
- [x] Confirmer la CI et le SHA `main` après fusion, puis le déploiement Render correspondant.
- [ ] Ne pas confondre ce jalon avec TAKATAK Auth, PostgreSQL permanent, sauvegardes, conformité Loi 25 ou lancement du domaine final.

Vérification du 5 décembre 2026 : PR #8 fusionnée (`d79b6a1`), CI run 47593844056 verte, vérification distante run 47593893450 verte, Render preview `live`. Déploiement MochaHost run 47593893449 **échoué sur les prérequis**. Production commerciale suivie dans l'issue #9 ; non terminée.

## Reprise du 5 décembre 2026 — cible et blocages reconfirmés
- Cible de production retenue selon l'ordre du propriétaire : Coolify + PostgreSQL auto-hébergé (ne pas poursuivre MochaHost comme cible).
- CI 47593941003 et contrôle distant lecture seule 47594002197 : SUCCESS sur main 85dadea9b9aa98aff8af9b24a33d97822d323576. MochaHost 47594002156 : FAILURE au contrôle des prérequis ; aucun transfert exécuté.
- L'API emploie encore l'authentification employeur locale. Le contrat takatak-v1#201 est fermé not_planned ; aucun contrat OIDC générique activable pour EMPLOIDIRECT n'a été établi. Ne pas coder une fédération par supposition.
- PostgreSQL de production, restauration, secrets Coolify, courriels SMTP, Loi 25, vérification/modération, E2E et DNS/TLS final restent bloquants.
- Aucune mise en production ni candidature réelle activée. Voir issue #9 et docs/AGENT_HANDOFF.md.
- Signé : Taktak.
## 2026-12-05 22:55 EST — reprise Coolify, sans dépenses ni envois

- [x] Script CLI corrigé : lecture seule par défaut, approbation uniquement avec `--confirm`, PostgreSQL sélectionné si `DATABASE_URL`, refus des JSON de production et de toute approbation en aperçu. **Validation en cours sur branche.**
- [x] Test de non-régression du script avec JSON local de test, approbation ciblée, idempotence, et garde-fous de production.
- [x] Pipeline MochaHost ancien réservé au déclenchement manuel opt-in ; plus de redéploiement automatique vers la mauvaise cible.
- [x] Vérifier CI en PR, fusionner après réussite et inscrire les SHA dans le journal.
- [ ] Bloqué LIVE : accès Coolify, PostgreSQL persistant réel, sauvegarde et restauration, contrat TAKATAK Auth, audit/vérification, Loi 25 et feu vert du propriétaire.

**Preuves de décembre 2026 :** PR #10 fusionnée `dbd01f92fbacae65fe07ade2fbfcd699747564c4`, CI sur `main` run 47605907340 `success`, Render aperçu `live`, preview guard run 47605950655 `success`. **Pas de production Coolify déployée ni de candidature réelle autorisée.**

## 6 décembre 2026 — fiabilité des imports et préparation des données

- [x] Confirmer en CI que les candidatures déjà expirées lors de leur insertion sont immédiatement purgées (JSON et PostgreSQL).
- [x] Confirmer en CI que `pg_dump` et `pg_restore` restituent réellement une base synthétique éphémère, sans confondre ceci avec une restauration commerciale.
- [ ] Vérifier le SHA final, les jobs CI et le mode lecture seule Render, puis journaliser dans GitHub et Drive.
- [ ] Bloqueur extérieur : l'instance Coolify/PostgreSQL commerciale et sa configuration DNS/TLS ne sont pas vérifiables par les connecteurs présents ; aucune production commerciale n'est déclarée.

## 6 décembre 2026 — verrou de mise en marché

- [x] Vérifier en CI que les écritures sont interdites en `NODE_ENV=production` sans `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=true`.
- [x] Vérifier que `PREVIEW_READ_ONLY=true` bloque toutes les écritures même avec le drapeau commercial actif.
- [ ] Valider GitHub CI + Render après fusion, puis conserver ce verrou par défaut jusqu'à décision humaine et preuves de lancement.

### Validation finale de l'incrément 6 décembre 2026

- [x] PR #11 `ceb4c4c60a079ae846b71a6f1eda9aaa2f177673` : [CI 47661836817](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47661836817) et [preview HTTP 47661904760](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47661904760) réussis.
- [x] PR #12 `ee6bc00d1f5271a37f105a5746166ba96c2e1091` : [CI 47662039029](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47662039029) et [preview HTTP 47662104168](https://github.com/takatakca/EMPLOIDIRECT.CA/actions/runs/47662104168) réussis. Render indique ce SHA `live` **en aperçu**.
- [x] Le verrou de production est **fermé par défaut** ; aucun drapeau d'ouverture commerciale n'est présent dans les noms de variables du service Render aperçu.
- [ ] **P0 inchangé** : accès Coolify réel, PostgreSQL commercial et restauration testée, TAKATAK Auth/tenant, conformité Loi 25, modération/audit, SMTP sous approbation individuelle, DNS/TLS de `emploidirect.ca`, GO humain.

## MODE FINALISATION — 6 décembre 2026 — concurrence Jobillico

- [ ] Déployer et confirmer le filtrage par rémunération horaire/annuelle, tri et date de publication sur la base des annonces réellement publiées.
- [ ] Vérifier les recherches enregistrées sur l'appareil, liens partageables et favoris paginés (aucune alerte email).
- [ ] Vérifier la CI après la PR et le statut exact du service Render ; journaliser le SHA de chaque commit poussé.
- [ ] Fonctionnalités concurrentes restantes : profils employeurs publics vérifiés, alertes opt-in avec SMTP approuvé item par item, jumelage seulement si validé avec politique de confidentialité/équité.
- [ ] Dépendances propriétaire non résolues : Coolify/PostgreSQL persistant/restauration, identité maître TAKATAK, Loi 25 et coordonnées officielles, SMS/SMTP/accords par item, domaine commercial et GO.

## 6 décembre 2026 — confidentialité et accessibilité sans fournisseur tiers

- [ ] Ne plus télécharger les Google Fonts externes lors de l'affichage du site ; rendu utilisant les polices système sans perte de contenu.
- [ ] Déployer une politique CSP en production interdisant les connexions et scripts externes.
- [ ] Contenir et restituer le focus clavier lors de l'ouverture/fermeture des dialogues.
- [ ] Vérifier TypeScript, tests et build puis livrer après CI réussie.
- [ ] Audit WCAG complet et validation juridique Loi 25 restent à faire avec les acteurs autorisés.

## 6 décembre 2026 — transparence du suivi des candidatures (en cours de CI)

- [ ] Afficher au candidat le statut via son jeton privé, sans compte supplémentaire ou envoi externe.
- [ ] Ajouter aux employeurs la mise à jour de statut avec isolation des dossiers par compte et historique limité par la rétention.
- [ ] Vérifier les refus en cas de faux jeton, entreprise non propriétaire, statut invalide, candidature retirée.
- [ ] Vérifier la chaîne CI et le déploiement en prévisualisation avant de déclarer cet incrément livré.
- [ ] Aucun message d'entrevue ni email automatique : tout envoi réel exige le oui explicite du propriétaire par élément.

## 6 décembre 2026 — modération de contenu des offres (branche en CI)

- [ ] Publication refusée par défaut si l'offre n'a pas été approuvée ; nouvelle soumission après toute modification.
- [ ] Inspection opérateur en lecture seule, décision `approve/reject` avec `--confirm` et identifiant interne, historique conservé côté serveur et masqué des offres publiques.
- [ ] Valider tests d'isolation, échec de publication, retrait d'annonce rejetée et refus de l'opération en aperçu.
- [ ] Tableau admin authentifié TAKATAK, revue indépendante et responsable modération restent à finaliser avec contrat/autorisation propriétaire.

## 6 décembre 2026 — confidentialité des liens de retrait

- [ ] Générer des liens `#suivi=ID.TOKEN` au lieu d'envoyer le jeton de retrait dans la query de la page.
- [ ] Garder la prise en charge des liens `?retrait=` existants et renforcer le `Referrer-Policy` côté API.
- [ ] Valider build, tests et CI avant de déclarer la modification livrée.

## 6 décembre 2026 — pages d'annonces publiques et référencement

- [ ] Vérifier les pages `/offres/:id` issues seulement des annonces publiées, avec HTML sécurisé et données publiques limitées.
- [ ] Vérifier balisage JobPosting, lien canonique en production HTTPS, lien ouvrant le détail React.
- [ ] Répondre 404 aux brouillons et `X-Robots-Tag: noindex, nofollow` sur toute prévisualisation verrouillée.
- [ ] Valider CI et Render preview du SHA final ; l'indexation sur `emploidirect.ca` reste un prérequis commercial extérieur au code.

## Checkpoint consolidé 6 décembre 2026 — code livré vs production

- [x] Les PR #13–#18 sont fusionnées et les trois jobs CI sur **chacun des commits applicatifs fusionnés** ont réussi; les contrôles HTTP de lecture seule Render sont également réussis. Voir `docs/FINALIZATION_STATUS_2026-12-06.md`.
- [x] Recherche avancée, liens d'offres, statut privé des candidatures, modération obligatoire, polices locales, CSP, liens de retrait moins exposés, inventaire des obligations Loi 25 préparé.
- [x] Audit documenté d'un concurrent unique, Jobillico : points de parité ajoutés et lacunes restantes conservées explicitement.
- [ ] Déploiement de production **Coolify** et tests HTTP/TLS sur `emploidirect.ca` non vérifiés.
- [ ] PostgreSQL durable, sauvegarde/restauration réelle, Auth TAKATAK maître, Loi 25, consentements et GO Matt bloquants.
- [ ] Aucune déclaration « 100 % » avant preuve que les tâches de cette liste et du dossier de lancement #9 sont remplies.

## 6 décembre 2026 — incrément SEO finalisé
- [x] PR #18 : pages SSR `/offres/:id`, offres publiées seulement, balisage `JobPosting`, HTML échappé, preview `noindex`.
- [x] PR #19 : sitemap dynamique d'offres publiées seulement et `robots.txt` qui n'autorise l'indexation que lorsque l'origine HTTPS est valide et que le verrou commercial est ouvert.
- [x] PR #19 fusion `0c15dec685968e125fa94499d3a7fcfd67e40f71`; CI branche `47668515881` et CI main `47668594704` SUCCESS ; preview `47668653008` SUCCESS.
- [x] Rapport Jobillico mis à jour avec recherche par CV, alertes, répertoire employeurs et écarts restants.
- [ ] Profils employeurs publics vérifiés, CV/matching et alertes SMTP : pas de profils ou de CV fictifs, pas d'email sans consentement, configuration SMTP et accord de Matt par envoi.
- [ ] Coolify/PostgreSQL persistant, restauration commerciale, TAKATAK Auth, Loi 25, DNS/TLS, tests de parcours sur domaine final et GO propriétaire restent bloquants.
- Dernier checkpoint documentaire `086ca77ea82e69cabfba5b6d30419c31bc80dadb` : CI `47668668998` SUCCESS ; preview `47668720495` SUCCESS. Preview uniquement, aucune production commerciale.
- Signé : Taktak.

## État de lancement — 10 décembre 2026 (America/Toronto)

### Livré sur main
- [x] PR #20 fusionnée par squash : `017b477dd47d5e3ce8269fa888456d86eb28b48c`.
- [x] Parcours essentiels FR/EN/ES, langue navigateur + préférence locale, aide et pop-up employeur sans offre commerciale inventée.
- [x] Consentement explicite obligatoire à la politique pour créer un compte employeur; horodatage serveur non exposé dans `publicUser`; tests dédiés.
- [x] Le pop-up reste masqué sur l'appareil après inscription ou connexion à un compte existant.
- [x] CI PR #20 #48656739760 SUCCESS; CI main #48656997900 SUCCESS (validate, Docker, PostgreSQL 16).
- [x] Preview Render contrôlé #48657102791 SUCCESS : santé/méta/offres HTTP 200; écritures sondées HTTP 503. Preview en lecture seule uniquement.

### Toujours bloquant pour production commerciale
- [ ] Accès Coolify, application/service, domaine, certificat HTTPS, rollback et preuve d'un déploiement commercial.
- [ ] PostgreSQL permanent et sauvegardes chiffrées avec restauration réelle; la CI ne prouve que PostgreSQL éphémère et restore synthétique.
- [ ] TAKATAK Auth maître, tenants, rôles et permissions.
- [ ] Responsable Loi 25 : identité légale/exploitant, coordonnées publiques vérifiées de Pierre Lévesque et canal effectif pour accès, rectification, retrait et portabilité; approbations/EFVP/registre/ententes à fournir.
- [ ] SMTP autorisé, vérification/récupération de compte et notifications (aucun courriel automatique n'est intégré).
- [ ] Tests E2E sur infrastructure autorisée et HTTPS commercial, puis GO explicite de Matt avant d'activer les écritures et les candidatures.

### SEO, conversion et performance
Les pages d'offres SSR avec `JobPosting`, le sitemap dynamique et les règles robots conditionnelles restent en place. Le verrou garde le sitemap fermé et les pages en noindex tant que le mode commercial n'est pas validé. Jobillico expose aujourd'hui filtres, CV/matching et alertes; EMPLOIDIRECT ne revendique pas ces capacités. Pas de chiffres Lighthouse/CrUX, conversion ni indexation EMPLOIDIRECT certifiés faute de site commercial accessible et d'accès analytique.

### Sécurité / non-actions
Aucun secret, achat, carte, compte, donnée, DNS, SMTP, message externe ou annonce réelle modifié. `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED` reste fermé. Le site commercial n'est pas déclaré LIVE.


## Mise à jour supplémentaire — 10 décembre 2026 (America/Toronto)
- [x] PR #22 fusionnée : accueil, recherche, contrôles de filtre, résultats, CTA employeur et pied de page FR/EN/ES, commit `a6616e782d11a67a61a64b9fd0c9b0bbb68b13c5`.
- [x] CI main #48658286190 et preview guard #48658397224 SUCCESS.
- [ ] Localisation encore partielle : taxonomies/carte sectorielle, labels des cartes d'offres et tableau de bord/employeur gardent des textes français. Valeurs API FR conservées volontairement; labels UI devraient rester localisés.
- [ ] Domaine public : un checkpoint de session à 21:59 UTC avant PR #22 a rapporté health 200 mais `previewReadOnly:true`, `X-Robots-Tag: noindex`, `robots.txt Disallow: /`, sitemap 404, 0 offre et bundle antérieur à PR #20. Non revalidé après PR #22; aucun lancement commercial prouvé.
- [x] Audit direct élargi : Jobillico, Indeed Canada et Guichet-Emplois/Job Bank; voir le rapport concurrent.

## Reprise finale EMPLOIDIRECT — 2026-12-10 17:23 EST

- [x] Repo confirmé : `takatakca/EMPLOIDIRECT.CA`, `main`.
- [x] PR #20 et #22 fusionnées; dernier commit documentaire observé `ce9d35f56301210605c6e6964785b980c2745483`.
- [x] CI #48659234355 : validate/npm check, Docker et PostgreSQL integration (transactions, rétention, restore synthétique) SUCCESS.
- [x] Preview guard #48658397224 SUCCESS sur PR #22, en lecture seule.
- [ ] Traduction complète des taxonomies/cartes d'offres, dates/labels et du dashboard employeur FR/EN/ES.
- [ ] Contrôle preview après le commit documentaire #48659234355; le contrôle #48658397224 est antérieur.
- [ ] Vérification Coolify/service/rollback et déploiement réel autorisé.
- [ ] PostgreSQL commercial persistant, sauvegarde chiffrée et restauration réelle prouvée.
- [ ] Contrat TAKATAK Auth maître, tenants, rôles et permissions.
- [ ] Loi 25 opérationnelle : identité légale, coordonnées et canal effectif du responsable, accès/rectification/portabilité, EFVP, registre et ententes.
- [ ] SMTP existant autorisé, vérification/récupération de compte et notifications conformes.
- [ ] E2E, DNS/TLS, bundle actuel, healthcheck et contrôle d'indexation sur le domaine final.
- [ ] GO explicite du propriétaire avant toute collecte commerciale ou ouverture du verrou.
- [ ] Synchronisation Google Drive : bloquée dans cette session, connecteur absent.

Ne pas annoncer 100 %, LIVE commercial ou conformité certifiée avant fermeture documentée de toutes les portes ci-dessus.


## Reprise de validation — 14 décembre 2026, 02:31 HNE

- [x] Main confirmé à `7e64a0fbfd6e1748ac716b6c0ced4a62845fe26b`; CI main `49075923463` réussie 3/3.
- [x] PR #29 fusionnée (merge SHA `d2bb695ddfbd80e7bac1e94e3f170e1241c3b713`); PR #30/#31 fermées non fusionnées.
- [x] PR #47 et #48 ouvertes en draft; CI #49079923314/#49079981008 réussies 3/3. #48 prouve seulement un restore fictif séparé CI; pas de base commerciale.
- [ ] Activer les protections de `main` et status checks obligatoires.
- [ ] File Coolify et ressource EMPLOIDIRECT contrôlées par l'owner; le dernier gate `49075972574` n'a pas appelé le webhook, secrets de déploiement vides dans les logs.
- [ ] Storage LIVE doit être PostgreSQL : live guard `49213492931` a échoué 15 fois avec `storage=json`. SHA/build servis non certifiés à cette vérification.
- [ ] PostgreSQL privée/persistante, backup chiffré et restauration commerciale isolée; Auth TAKATAK maître/tenants/rôles/révocation; processus Loi 25; E2E et rollback.
- [ ] GO Matt distinct avant ouverture de `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED`.

Ne pas fusionner #47/#48 ni pousser main avant contrôle de la file Coolify : un CI push main réussi peut lancer le workflow Coolify si les secrets de production sont configurés. Aucune production, écriture commerciale ou dépense modifiée dans cette passe. — Taktak
