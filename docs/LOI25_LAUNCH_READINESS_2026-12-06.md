# Préparation Loi 25 — EMPLOIDIRECT.CA (6 décembre 2026)

> **État : NON APPROUVÉ POUR LA COLLECTE COMMERCIALE.** Modèle d'exécution et de preuves, pas un avis juridique ni une déclaration de conformité. Aucune identité, courriel officiel ou confirmation de Matt inventé.

## Sources officielles consultées

1. Commission d'accès à l'information, « Principaux changements — Loi 25 » : https://www.cai.gouv.qc.ca/protection-renseignements-personnels/sujets-et-domaines-dinteret/principaux-changements-loi-25
2. CAI, rôle et responsabilité d'une entreprise : https://www.cai.gouv.qc.ca/protection-renseignements-personnels/information-entreprises-privees/responsable-protection-renseignements-personnels-entreprise
3. CAI, incidents de confidentialité : https://www.cai.gouv.qc.ca/protection-renseignements-personnels/information-entreprises-privees/incidents-confidentialite-mesures-securite-entreprises
4. CAI, consentement : https://www.cai.gouv.qc.ca/protection-renseignements-personnels/information-entreprises-privees/consentement-personnes-entreprises

## Contrôles applicatifs vérifiables dans le code (PAS un certificat)

- [x] Les inscriptions et candidatures sont refusées en aperçu; le serveur commercial est fermé par défaut sans `EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED=true`.
- [x] Accès employeur aux candidatures reliées à ses annonces, sans accès interentreprise par routes protégées.
- [x] Dossiers candidats automatiquement épurés au plus tard après 180 jours par maintenance et chaque mutation. Le script d'import élimine les dossiers déjà expirés.
- [x] Retrait par lien privé, suppression du dossier et de son historique interne. Pour les nouveaux liens, le jeton est conservé dans `#suivi=...` (fragment navigateur) et l'en-tête HTTP `Referrer-Policy: no-referrer`.
- [x] La prévisualisation n'envoie pas de courriels/SMS. Aucun service d'alertes ni transfert automatisé de CV à des tiers n'est intégré.
- [x] Les en-têtes CSP de production bloquent les ressources tierces ; les polices externes ont été retirées.
- [ ] Vérification indépendante de l'efficacité des contrôles sur le **serveur commercial LIVE** et base persistante, notamment sauvegardes, accès, rotation de clés et destruction dans les sauvegardes.

## Pièces à fournir ou approuver par le propriétaire

- [ ] Dénomination officielle de l'exploitant et contact vérifié ; désignation écrite du responsable de la protection des renseignements personnels, **titre et coordonnées publiés** sur le domaine commercial.
- [ ] Avis à la collecte approuvé, clair sur chaque finalité, les personnes ayant accès aux données (entreprises), les prestataires réellement utilisés, conservation, retrait, rectification et droits.
- [ ] Politique de confidentialité publique vérifiée par l'exploitant (collecte, utilisation, conservation, sauvegardes et destruction, lieu de traitement, contact).
- [ ] Analyse des facteurs relatifs à la vie privée proportionnée au projet et, si une communication hors Québec est envisagée, évaluation préalable et garanties appropriées.
- [ ] Registre des incidents de confidentialité **réel**, avec responsable, procédure de détection/triage, consignation et avis lorsque requis. Le présent fichier n'est **pas** ce registre.
- [ ] Procédure d'accès, correction, retrait et portabilité; délais de réponse et modalités d'escalade vers le responsable.
- [ ] Ententes réelles avec les fournisseurs autorisés de stockage/communications, y compris localisation et sous-traitants.
- [ ] Inventaire des données réelles, durée de rétention et suppression dans les sauvegardes, rotation et journal d'accès.
- [ ] Revue de non-discrimination des critères d'emploi, politique anti-fraude et processus d'examen/modération des annonces.
- [ ] Validation juridique et GO commercial signés et datés; ne pas écrire « conforme Loi 25 » avant cette décision.

## Règle de fermeture

Ne cocher aucun élément propriétaire en l'absence d'un document d'approbation vérifiable. Sans les contrôles ci-dessus et sans TAKATAK Auth/tenant, PostgreSQL restauré sur infrastructure permanente et domaine HTTPS live, laisser les candidatures **fermées**. Les alertes et notifications nécessitent toujours le oui explicite de Matt **par item**.
