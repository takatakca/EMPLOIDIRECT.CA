# EMPLOIDIRECT — plan E2E FR/EN/ES et prévisualisation sans données personnelles

Date : 10 décembre 2026. Portée : localisation du catalogue, cartes d'offres, détails, suivi candidat et tableau de bord employeur.
Environnement preview : https://emploidirect-preview.onrender.com (lecture seule uniquement).

## Garde-fous
- Aucune donnée personnelle réelle, candidature réelle ou compte client réel.
- Ne pas soumettre de candidature, créer de compte ni publier d'offre sur le domaine public.
- La preview doit rester previewReadOnly=true; les écritures de contrôle doivent être refusées HTTP 503.
- Les tests du tableau employeur connecté appartiennent à un staging autorisé avec comptes et données synthétiques uniquement.
- Ne jamais activer EMPLOIDIRECT_COMMERCIAL_WRITES_APPROVED pour faire passer un test.

## A. Validation automatisée préalable
1. npm install --no-audit --no-fund
2. npm run check (TypeScript/Vite + tests Node).
3. node scripts/verify-preview.mjs depuis un runner ayant accès au réseau Render.
4. Consigner le SHA exact de main, l'identifiant du workflow, le statut de chacun des jobs et le SHA déployé par Render. Un CI vert n'est pas une preuve de production commerciale.

## B. Parcours public à vérifier en navigateur (preview)
Pour chaque langue FR, EN et ES :
- Sélection de langue visible; document.documentElement.lang correct; préférence conservée après rechargement.
- Bandeau technique et portail employeur localisés; le portail précise que la preview ne permet ni inscription ni candidature.
- Titres et descriptions des secteurs traduits.
- Menus secteur, contrat et mode traduits; leurs valeurs sous-jacentes restent les valeurs FR canoniques (Technologie, Temps plein, Sur place, etc.) pour préserver le contrat API.
- Cartes d'offres : catégories, types, modes, dates, boutons favoris et ouverture localisés.
- Détails d'offre : catégorie/type/mode, date et unités de rémunération traduits; montant en CAD avec format localisé.
- Pied de page, navigation, aide et politique cohérents avec la langue active.
- Changer de langue ne modifie pas les critères API ni les résultats sélectionnés.

## C. Contrôles de sécurité de l'aperçu
- GET /api/health : HTTP 200 et ok=true.
- GET /api/meta : HTTP 200 et previewReadOnly=true.
- GET /api/jobs : HTTP 200 et jobs de type tableau.
- POST d'inscription, création/candidature, retrait et édition d'offre avec corps vide synthétique : HTTP 503.
- Vérifier qu'aucun courriel, compte, dossier ou annonce n'a été créé.
- verify-preview.mjs couvre actuellement ces contrôles API; la revue visuelle des trois langues nécessite un navigateur.

## D. Tableau employeur (staging autorisé seulement)
Avec un compte synthétique approuvé et un environnement de staging explicitement autorisé :
- Connexion/déconnexion, vérification, compteurs, onglets et modération traduits.
- Éditeur : champs, options secteur/type/mode, unités de salaire, erreurs et boutons traduits; valeurs sauvegardées canoniques.
- Liste des offres : statuts, actions, dates et états vides localisés.
- Liste des candidatures : état, options de statut, date et lien CV localisés; aucune notification envoyée.
- Création/modification/publication uniquement sur données synthétiques et environnement non commercial autorisé.

## E. Accessibilité et régression
- Navigation clavier, focus visible, focus trap des modales, noms accessibles favoris/détails et libellés de contrôles.
- Absence d'erreurs console et de débordement horizontal mobile/tablette/desktop.
- Dates, accents, apostrophes, montants horaires/annuels et textes longs EN/ES.
- Vérifier qu'un filtre traduit n'altère pas les paramètres français de l'API.

## État des outils
package.json déclare build TypeScript/Vite et tests Node; aucun runner Playwright/Cypress n'est déclaré. Le contrôle visuel et les parcours authentifiés doivent être effectués dans un navigateur ou un runner E2E autorisé. Ne pas prétendre qu'ils ont été exécutés sans rapport contenant SHA, environnement et résultats.

## Tests de non-régression ajoutés — PR #25
- `tests/localization.test.js` vérifie les libellés FR/EN/ES des taxonomies, tableaux employeur, suivi de candidature et bandeau preview; il vérifie aussi que les valeurs canoniques françaises sont utilisées pour les paramètres API (`category`, `type`, `mode`).
- `tests/app.test.js` confirme `X-Robots-Tag: noindex, nofollow`, `robots.txt` interdisant l'indexation, `sitemap.xml` non publié en preview (404), et HTTP 503 pour les POST d'inscription/création d'offre/candidature/retrait et PUT d'édition.
- `scripts/verify-preview.mjs` vérifie les réponses API, la page d'accueil et son bundle traduit, le bandeau noindex, robots, sitemap, et les refus d'écriture. Ces assertions devront être confirmées par une exécution CI/preview verte sur le SHA effectivement déployé.

## Aide antifraude
- Le panneau d'aide affiche un rappel FR/EN/ES : aucun paiement pour postuler, aucune donnée bancaire/identifiant sensible dans une candidature, et vérification de l'entreprise lorsqu'une offre semble inhabituelle.
- Vérifier la cohérence linguistique dans les trois langues et la présence du rappel sans appel externe ni collecte de données.
