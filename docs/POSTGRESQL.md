# PostgreSQL — stockage durable EMPLOIDIRECT.CA

## Garantie actuelle

L'API v1 conserve son contrat `read()` / `update()` et utilise une ligne JSONB transactionnelle dans `emploidirect_state`. Un verrou de ligne `SELECT ... FOR UPDATE` garantit qu'une seule mutation s'exécute à la fois, y compris avec plusieurs instances Node. Les transactions échouées sont annulées. La rétention des candidatures reste de 180 jours lors des écritures et de la maintenance quotidienne.

Cette étape apporte la persistance et l'atomicité PostgreSQL **sans prétendre** offrir une base relationnelle finale ni une sauvegarde opérationnelle déjà activée. La base doit être provisionnée par l'exploitant : ne créez aucun service payant automatiquement.

## Configuration

1. Provisionner une base PostgreSQL persistante autorisée, privée et sauvegardée ; créer un compte applicatif à privilèges limités.
2. Dans l'environnement serveur : `NODE_ENV=production`, `DATABASE_URL=postgresql://...`, `APP_ORIGIN=https://emploidirect.ca`. Exiger TLS vérifié (chaîne CA en `DATABASE_SSL_CA_FILE` si nécessaire ; ne jamais utiliser `rejectUnauthorized=false`).
3. Ne pas activer `PREVIEW_READ_ONLY=false` sur Render Free : le système de fichiers est éphémère. Prévisualisation publique = lecture seule.
4. La première connexion crée la table `emploidirect_state` si absente et la ligne singleton vide. La table doit être sauvegardée avec une politique de rétention, récupération et contrôle d'accès.
5. Exécuter des sauvegardes PostgreSQL chiffrées, contrôles d'intégrité et **un test de restauration**. Les sauvegardes doivent respecter les obligations de protection et de suppression des renseignements personnels.

## Import depuis v1 JSON (si données existantes)

1. Maintenir les écritures fermées. Conserver une copie protégée du fichier source et une sauvegarde PostgreSQL sur l’infrastructure autorisée. Vérifier leur restauration isolée avant la bascule. Une recherche publique sans résultat ne prouve pas que le fichier est vide.
2. Vérifier la copie hors ligne avec `node scripts/import-json-to-postgres.js /private/backup/db.json --check`. Le contrôle ne se connecte à aucune base et affiche seulement les nombres de comptes, sessions, offres, candidatures conservées, approbations et candidatures exclues. Comparer les totaux à la source. Les candidatures expirées ou sans date exploitable sont exclues.
3. Le format v1 accepte les anciens fichiers sans `employerApprovals`. Une approbation individuelle ne crée aucune approbation d’entreprise. Les décisions par espace doivent être uniques, documentées et liées à un compte approuvé. Une collection inconnue, une décision incohérente ou une cible occupée impose une vérification manuelle. Ne pas vider une cible pour contourner le refus.
4. Après validation de la cible privée vide et des sauvegardes, utiliser le contexte serveur disposant déjà de `DATABASE_URL`. Lancer une seule fois `node scripts/import-json-to-postgres.js /private/backup/db.json --confirm`. Le contrôle de vacuité s’exécute sous verrou de ligne avant la rétention. En cas de résultat incertain, contrôler la cible avant toute nouvelle tentative.
5. Comparer les totaux et les décisions par entreprise, vérifier l’isolation des espaces et les retraits, puis tester la restauration de l’état importé. Exiger `storage=postgres`, le SHA et le build attendus sur les deux domaines. Maintenir le verrou commercial jusqu’aux validations d’accès, de confidentialité et au GO distinct.
6. Conserver les sauvegardes chiffrées selon la politique de rétention. Aucun secret ou enregistrement réel dans GitHub.

## Critères de lancement encore non remplis

- Contrôle légal (Loi 25), responsable des renseignements personnels et avis de confidentialité approuvés
- Intégration réelle TAKATAK Auth/entitlements et isolation multi-tenant validée
- Vérification de courriel, récupération de comptes, modération, alertes et notifications
- Tests de restauration, supervision, anti-abus et revue sécurité/a11y E2E
- Mise en production SSL/DNS et contrôle HTTPS réel sur `emploidirect.ca`

Le statut `ok:true` du healthcheck signifie que le magasin est accessible ; il ne remplace ni un audit de sécurité ni une vérification fonctionnelle de bout en bout.

## Tests PostgreSQL réels en CI (28 octobre 2026)

Le job `postgres-integration` exécute `tests/postgres-integration.test.js` contre un conteneur PostgreSQL 16 éphémère. Il vérifie les transactions concurrentes de **deux pools**, le verrouillage de ligne, le rollback et la purge de rétention. Le test refuse de s'exécuter sur tout nom de base autre que `emploidirect_ci` ou un hôte non local. Le mot de passe du job est exclusivement fictif, sans accès à la production.

Ces tests ne prouvent pas les sauvegardes, restaurations ou la performance à grande échelle : les opérations de production restent interdites tant que ces points ne sont pas validés.

## Rétention et test de restauration — 6 décembre 2026

- Les magasins JSON et PostgreSQL purgent à présent les dossiers de candidature expirés non seulement avant la mutation, mais **aussi après**. Les données anciennes introduites par un import ou une fonction applicative ne sont plus sauvegardées par accident.
- Le script d'import exclut les candidatures dépassant 180 jours ou dont la date de création est invalide, en rapportant uniquement leur **nombre**.
- La CI PostgreSQL exécute un exercice réel `pg_dump` / `pg_restore` sur **la base synthétique éphémère `emploidirect_ci`** ; l'état restauré doit être identique à l'original. Aucun dump n'est conservé comme artefact de CI.
- Les tests n'effectuent **aucune sauvegarde de données de clients**. Ils **ne prouvent pas** un plan de sauvegarde de production, son chiffrement, une restauration sur Coolify, ni la reprise après sinistre.


## Restauration isolée et contrôle du résultat — 13 décembre 2026

En CI, `scripts/verify-restore-ci.sh` lit la base synthétique du test d’intégration. Le script vérifie les deux espaces fictifs, dont un seul approuvé, la modération et la rétention. Il lance la même image PostgreSQL 16 dans un deuxième conteneur sans réseau, sans port publié, avec son propre stockage en mémoire. Il exige un identifiant de cluster distinct et une cible vide. La cible doit échouer au contrôle avant restauration. Le flux `pg_dump` va directement à `pg_restore` dans une transaction unique. La ligne entière, horodatage compris, doit avoir la même empreinte SHA-256 sur la source avant et après et sur la cible restaurée. Le conteneur cible est éphémère.

Sur Coolify, réserver le script **SQL** à la vérification locale d’une copie déjà restaurée. Identifier séparément la ressource source, la sauvegarde et la cible isolée. Vérifier la destination de la session avant toute opération. Dans le contexte PostgreSQL de la cible déjà authentifié, avant de lancer l’application, exécuter la commande suivante avec le fichier du dépôt disponible localement.

```sh
psql -X -v ON_ERROR_STOP=1 -f scripts/verify-restored-state.sql
```

Ce contrôle en lecture seule vérifie la forme de la table v1, la clé primaire, la contrainte de ligne unique, le nombre de lignes et les collections. Il refuse une table vide ou masquée par une politique de lignes. L’application pourrait initialiser une ligne vide si elle démarrait avant ce contrôle. Le succès structurel seul ne garantit ni la provenance ni l’exhaustivité. Comparer aussi les totaux et l’intégrité à la sauvegarde de référence dans le périmètre privé. En cas d’écart, arrêter la bascule et préserver la source. Ne consigner que le résultat, les références opérationnelles autorisées et l’heure.

## Preuve de sauvegarde et de restauration commerciale sur Coolify

Le workflow GitHub-hosted de preuve commerciale est volontairement **désactivé** : un dump de production ne doit pas transiter par un runner GitHub.

La preuve autorisée doit rester sur l'infrastructure Coolify :
1. le PostgreSQL commercial est une ressource privée/persistante Coolify ;
2. Coolify exécute le backup engine-aware sur le serveur de la base (`backup_now`) ;
3. l'exécution doit être `SUCCESS`, de taille non nulle et correspondre à la bonne base ;
4. le fichier serveur est restauré, via l'import Coolify `source=server`, dans un PostgreSQL jetable isolé sur l'infrastructure autorisée ;
5. la restauration doit contenir exactement la structure/ligne singleton attendue sans imprimer de valeurs métier ;
6. la base jetable est supprimée après preuve ;
7. aucun dump n'est téléchargé ou transféré à GitHub.

L'automatisation de ces appels nécessite le token API Coolify et les UUID de ressources, réservés à la configuration propriétaire.
