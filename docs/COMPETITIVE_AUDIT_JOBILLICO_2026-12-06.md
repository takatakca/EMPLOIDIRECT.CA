# Audit d'un concurrent direct : Jobillico (6 décembre 2026)

**Concurrent étudié : Jobillico**, plateforme québécoise de recherche d'emploi et de recrutement.

## Sources publiques vérifiées

- Recherche d'emploi Jobillico : https://www.jobillico.com/recherche-emploi — recherche par emploi / entreprise et localisation.
- Site Jobillico : https://www.jobillico.com/fr/ — rayon de recherche, recommandations de postes et alertes automatiques présentés publiquement.
- Aide candidats (alertes) : https://www.jobillico.com/fr/faq/offres — préférences, alertes-emploi et notification de candidature.
- Solutions de recrutement : https://www.jobillico.com/fr/joindre-reseau — profil employeur et outils destinés aux entreprises.

Ces pages décrivent les fonctionnalités **déclarées par le concurrent**, pas leur qualité technique interne ni des performances vérifiées par audit privé. Aucune donnée Jobillico n'a été copiée/importée.

## Comparatif factuel avec le code EMPLOIDIRECT

| Capacité | Jobillico, selon ses pages officielles | EMPLOIDIRECT avant cet incrément | Travail de cet incrément / suite |
| --- | --- | --- | --- |
| Filtrage par emploi, ville, contrat, mode | Recherche par titre et localisation | Oui pour plusieurs critères | Préservé |
| Recherche rémunération | Les annonces affichent rémunération horaire / annuelle ; recherche avancée | Montants sans unité, pas de filtre dédié | **Ajout** de l'unité explicite et du salaire minimum souhaité, sans comparer heures et années |
| Offres récentes et tri | Navigation d'offres avec critères | Tri récent fixe | **Ajout** du filtre 7/30 jours et du tri par salaire compatible |
| Sauvegarde d'offres | Profil et préférences candidats | Favoris locaux mais page courante seulement | **Correction** de la pagination des favoris côté serveur, limite 100 |
| Recherches sauvegardées | Préférences et alertes-emploi | Aucune recherche enregistrée | **Ajout** : 5 recherches sauvegardées dans le navigateur, lien partageable ; aucun compte ni tracking |
| Alertes courriel | Oui, annoncées publiquement | Aucun SMTP validé | **Non activées** : besoin de consentement explicite, exploitation SMTP et accord de Matt par envoi |
| Jumelage IA | Jobillico le présente sur sa page d'accueil | Aucun modèle de jumelage validé | Non prétendu ; nécessite source de profil, politique de confidentialité et contrôle d'équité |
| Profil entreprise public | Présenté | Profil employeur interne, sans page marque publique | À développer avec comptes réels vérifiés et textes approuvés |
| Collecte réelle et Auth maître | Plateforme commercialement exploitée selon son site | Prévisualisation de lecture seule, auth locale non maître | **BLOQUÉ** : Coolify/PostgreSQL, TAKATAK Auth et conformité avant candidatures réelles |

## Décision de livraison

Priorité au **noyau utilisable sans services externes** : filtres de rémunération avec unité, tri/ancienneté, favoris paginés et recherches locales partageables. Aucun courriel, IA fictive, notification à un tiers, profil entreprise inventé ou offre copiée.

Une fonction de recherche ou une CI verte ne prouve pas la disponibilité de `emploidirect.ca`. Le relevé du blocage commercial demeure dans `docs/PRODUCTION_BLOCKERS_2026-12-06.md` et l'issue #9.
