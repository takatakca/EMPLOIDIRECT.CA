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

## Vérification directe complémentaire — pages officielles chargées le 6 décembre 2026

- Page d'accueil Jobillico : présente le téléversement de CV (DOC/DOCX/RTF/TXT/PDF, limite affichée 2 Mo), le jumelage par titre/profession/localisation, la visibilité du profil candidat auprès des employeurs et les alertes automatiques. Il s'agit de la présentation commerciale de Jobillico, pas d'une validation indépendante de son algorithme.
- FAQ « Préférences et alertes-emploi » : les recherches peuvent être enregistrées comme alertes, avec des courriels quotidiens ou hebdomadaires ; plusieurs alertes peuvent être annulées. La FAQ décrit aussi les alertes semblables aux postes postulés.
- Répertoire public des employeurs : la page consultée affichait 3 936 employeurs qui recrutent au moment de la consultation, avec filtres par type d'employeur, industrie et profession et liens vers les annonces.
- Références officielles directes : https://www.jobillico.com/fr/ ; https://www.jobillico.com/fr/faq/pref-alerte-emploi ; https://www.jobillico.com/fr/faq/my-jobillico ; https://www.jobillico.com/recherche-entreprise.

## État EMPLOIDIRECT après les PR #13–#19

- **Livré dans main** : filtres salaire horaire/annuel, salaire minimum, ancienneté, tri, favoris paginés, recherches enregistrées locales et partageables ; suivi privé des candidatures ; modération obligatoire des annonces ; CSP et polices locales ; jeton candidat dans le fragment ; pages HTML publiques par offre avec JobPosting schema.
- **PR #19 fusionnée** : `GET /sitemap.xml` liste les seules offres publiées ; `robots.txt` indique le sitemap uniquement lorsque le site est en mode commercial ouvert. En aperçu/verrou commercial, l'exploration est interdite, le sitemap renvoie 404 et `X-Robots-Tag` reste `noindex, nofollow`.
- **Lacunes toujours réelles** : répertoire et profils d'employeurs vérifiés, CV candidat avec consentement et gouvernance de stockage, matching candidat/offre explicable et équitable, alertes email opt-in avec SMTP, désabonnement et accord explicite de Matt. Aucun de ces éléments n'est revendiqué comme livré.
- **Choix** : les fonctions de recherche et SEO sont ajoutées sans profil fictif ni ingestion de CV. Les alertes et le matching restent bloqués tant que consentement, responsable Loi 25, traitement des CV, SMTP autorisé et contrôles anti-discrimination ne sont pas prêts.

## Revalidation directe — 10 décembre 2026

Consultation publique revalidée sur Jobillico :
- page d'accueil : https://www.jobillico.com/fr/ — recherche poste/ville, inscription mise en avant, téléversement CV, jumelage et alertes ;
- recherche : https://www.jobillico.com/recherche-emploi — filtres, tri, rayon et création d'alerte ;
- FAQ confidentialité : https://www.jobillico.com/fr/faq/inscription — visibilité du profil configurable et possibilité de rendre le compte candidat inactif.

Amélioration retenue pour EMPLOIDIRECT dans la PR #20, sans nouveau fournisseur ni communication externe :
- rendre l'inscription employeur visible par un pop-up local, sans annoncer de rabais ou montant non validé ;
- demander un consentement explicite à la politique avant création du compte et conserver uniquement l'horodatage de ce consentement dans le dossier employeur ;
- offrir les parcours essentiels FR/EN/ES et une politique de confidentialité lisible dans ces langues ;
- maintenir la différence de produit : aucune alerte, aucun matching IA, aucun envoi automatique et aucun téléversement CV ne sont revendiqués tant que SMTP, conformité et infrastructure ne sont pas autorisés.

Cette revalidation ne vaut pas preuve de production EMPLOIDIRECT. Le verrou commercial reste fermé.

## Audit complémentaire — 10 décembre 2026 (consultation publique)

### Constat concurrent actuel
- Accueil Jobillico : https://www.jobillico.com/fr/ — le site met en avant son parcours CV, jumelage IA, offres recommandées, alertes et répertoire d'employeurs. Les chiffres de 10 000 employeurs, 4,5 millions d'utilisateurs et 100 000 emplois/jour sont des affirmations marketing du site, pas des données indépendamment auditées.
- Recherche : https://www.jobillico.com/recherche-emploi — page de recherche affichant 72 826 offres à l'ouverture directe la plus récente du 10 décembre 2026 (nombre volatil), recherches par mot-clé/lieu, filtres, tri, distance et création d'alertes avec fréquence quotidienne/hebdomadaire/bihebdomadaire/mensuelle.
- FAQ : https://www.jobillico.com/fr/faq/my-jobillico — profil candidat, CV et visibilité contrôlée; https://www.jobillico.com/fr/faq/pref-alerte-emploi — sauvegarde d'alertes et courriels quotidiens/hebdomadaires; https://www.jobillico.com/fr/faq/inscription — comptes candidat et possibilité de désactivation.
- **UX/conversion observable** : Jobillico réduit les étapes via téléversement CV → profil → matchs; boutons/CTA d'inscription et d'alerte sont présents sur l'accueil et la recherche. Aucune donnée de conversion ou de taux d'inscription n'est publiée/vérifiée.
- **SEO observable** : les pages publiques de recherche et FAQ apparaissent dans l'index de recherche consulté. Pas de mesure Search Console ou de visibilité organique comparative disponible pour EMPLOIDIRECT.
- **Performance** : aucun chiffre comparable Lighthouse/CrUX/Core Web Vitals obtenu. Le site EMPLOIDIRECT commercial était inaccessible depuis les outils de cette session; ne pas interpréter cela comme un incident DNS mondial ni inventer un score concurrent.

### Position d'EMPLOIDIRECT après PR #20
EMPLOIDIRECT dispose de filtres de recherche, tri salaire/date, favoris et recherches enregistrées/partageables localement, page SSR par offre avec données structurées JobPosting, sitemap dynamique et robots conditionnels, parcours employeur/candidature essentiels FR/EN/ES, pop-up local et consentement employeur horodaté. Le preview reste noindex/lecture seule tant que le verrou commercial reste fermé.
Restent des écarts assumés : téléversement et gouvernance de CV, profils/répertoire candidats et employeurs, matching explicable/équitable, alertes email opt-in et messagerie. Aucun faux équivalent n'est revendiqué. Toute fonction traitant les CV, créant des profils ou envoyant des alertes doit attendre infrastructure persistante, conformité, SMTP autorisé et approbation explicite.

## Benchmark comparatif élargi — 10 décembre 2026 (America/Toronto)

### Résultats observables

| Plateforme | Candidats : recherche et conversion | Employeurs : produit et conversion |
| --- | --- | --- |
| **Jobillico** | Recherche par mot-clé/ville, tris date/pertinence/proximité, rayon 15–200 km et filtres de statut, diplôme, horaire, quart et expérience. Alertes quotidiennes, hebdomadaires, aux deux semaines ou mensuelles. La page affichait **72 826 offres** lors du dernier contrôle direct (instantané volatil). Parcours CV, profil et « matching IA » mis en avant par le site. | CTA de publication, répertoire d'employeurs et visibilité de profils candidats; les revendications de matching et d'accès à 10 000 entreprises sont des affirmations du fournisseur, non une validation indépendante. |
| **Indeed Canada** | Recherche poste/mot-clé/entreprise + ville/province/télétravail; requêtes/emplois/lieux tendances; profil et CV construit/téléversé, préférences et contrôle de visibilité, candidatures avec CV et alertes quotidiennes/hebdomadaires. | Dashboard de gestion/édition d'annonces, tags, budget/sponsorisation, rapports de performance, filtres et statuts candidats, messagerie, planification d'entretiens et collaboration d'équipe. Matching/screening avancés peuvent dépendre de fonctions payantes; aucun achat ou essai n'a été effectué. |
| **Guichet-Emplois / Job Bank** | Compte Standard : filtres, modèles de CV et alertes courriel quotidiennes. Compte Plus : profil/compétences, téléversement CV avec extraction des compétences, correspondance aux exigences et candidature directe. Application mobile. | Publication annoncée gratuite; inscription d'entreprise avec vérification CRA/compte de paie, annonces affichées « Verified job » après approbation; sélections guidées par listes de titres/compétences; annonces disponibles dans les deux langues officielles; ressources de bassin de travailleurs. |

### Écarts de produit pour EMPLOIDIRECT

EMPLOIDIRECT fournit recherche structurée (lieu, catégorie, mode, type, rémunération et unité, minimum salarial, date, tri), favoris et recherches sauvegardées/partageables localement, statut/retrait privé des candidatures, modération, pages d'offres SSR avec données `JobPosting`, sitemap/robots conditionnels et parcours essentiels FR/EN/ES. PR #22 a ajouté les traductions de l'accueil, des filtres et résultats, du CTA et du pied de page; plusieurs taxonomies, labels de cartes et écrans du tableau employeur restent toutefois en français.

Les écarts concurrentiels prioritaires sont : alertes courriel configurables + désabonnement; profil/CV candidat avec consentement, rétention et effacement; matching explicable et non discriminatoire; vérification/présentation publique des employeurs; tri/rapports et collaboration employeur. Ces éléments restent bloqués jusqu'à ce qu'il y ait une base persistante restaurable, un canal effectif Loi 25, les contrôles anti-discrimination, un SMTP existant approuvé et l'accord explicite de Matt.

### SEO, performance et conversion — limites de preuve

- EMPLOIDIRECT sert les pages d'offres SSR avec `JobPosting` et un sitemap/robots conditionnels. Google explique que ce balisage rend les pages admissibles à l'expérience dédiée Search, sans garantir leur indexation, leur affichage ou leur classement.
- Indeed expose une architecture de recherches, lieux, postes tendances et ressources employeurs; Jobillico publie des pages par ville, profession et employeur; Job Bank propose des pages de recherche filtrées et des ressources gouvernementales. Ces surfaces favorisent la découvrabilité, mais aucun rang SERP ou volume de trafic n'a été comparé.
- Aucun jeu de mesures Lighthouse/CrUX/Core Web Vitals comparable n'a été obtenu pour EMPLOIDIRECT et les concurrents. Aucun taux public de conversion inscription/candidature/réponse/embauche n'est vérifié.
- Les volumes d'annonces sont des instantanés de chaque plateforme, avec couverture et déduplication différentes; ils ne représentent pas une part de marché comparable.

### Sources publiques consultées le 10 décembre 2026
- Jobillico : https://www.jobillico.com/recherche-emploi ; https://www.jobillico.com/fr/faq/my-jobillico ; https://www.jobillico.com/fr/faq/pref-alerte-emploi
- Indeed Canada : https://ca.indeed.com/ ; https://ca.indeed.com/help/job-seekers/guides/getting-started-with-your-job-search ; https://ca.indeed.com/hire/resources/howtohub/employer-dashboard-faqs
- Guichet-Emplois : https://www.jobbank.gc.ca/landing-job-seekers.xhtml ; https://www.jobbank.gc.ca/employers ; https://www.jobbank.gc.ca/termsofuse-employer.xhtml
- Google Search Central : https://developers.google.com/search/docs/appearance/structured-data/job-posting
