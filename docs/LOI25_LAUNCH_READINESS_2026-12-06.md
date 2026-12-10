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

## État post-PR #20 — 10 décembre 2026

- La politique de confidentialité est maintenant disponible en français, anglais et espagnol dans l'application. Elle indique Pierre Lévesque comme responsable désigné, décrit les données/clauses de rétention et les droits pertinents, et précise que les coordonnées officielles ainsi que le canal de demande doivent être publiés et vérifiés avant ouverture commerciale.
- Pour le compte employeur, la case de consentement n'est pas précochée; l'API refuse une inscription sans `privacyConsent:true`, enregistre `privacyConsentAt` et ne renvoie pas cet horodatage dans `publicUser`. Le run CI #48656739760 passe le test du stockage interne et de la non-exposition.
- Le retrait d'une candidature par lien privé est fonctionnel dans le code; les autres droits (accès, correction, portabilité) ne disposent toujours pas d'un canal et d'un parcours opérationnel vérifiés. Ne pas affirmer que tous les droits sont « effectifs » ou que l'entreprise est conforme.
- Il manque toujours : dénomination légale de l'exploitant; coordonnées officielles vérifiées de Pierre Lévesque; canal de demande fonctionnel; procédure et délais d'accès/correction/portabilité; EFVP et approbations; registre réel d'incidents; ententes/localisation des fournisseurs; vérification des sauvegardes et suppression; revue juridique/GO.
- État demeure **NON APPROUVÉ POUR LA COLLECTE COMMERCIALE**. Le verrou commercial est fermé. Aucun envoi/candidature réelle, publicité, SMTP ou ouverture n'a été effectué.


## Mise à jour après PR #22 — 10 décembre 2026

PR #22 ne change que les libellés visibles de l'accueil, des filtres/résultats, du CTA employeur et du pied de page en FR/EN/ES. Aucun nouveau formulaire de collecte, CV, profil candidat, courriel, alerte ou flux de données n'est ajouté. La politique et le consentement de PR #20 demeurent en place, mais ne constituent pas une approbation juridique ni une preuve de conformité.
Le statut reste **NON APPROUVÉ POUR LA COLLECTE COMMERCIALE** : coordonnées vérifiées du responsable, canal d'exercice des droits, procédure accès/correction/portabilité, EFVP, registre d'incidents, ententes fournisseurs, restauration réelle et GO propriétaire sont toujours manquants. Le verrou commercial reste fermé.
