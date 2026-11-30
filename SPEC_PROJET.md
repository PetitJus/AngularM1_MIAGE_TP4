# Mini-projet : catalogue de voitures 1989-2008

Catalogue de voitures (rally / GT / daily) avec recherche, fiche détaillée en popup, propositions d'utilisateurs validées par un admin.

## Décisions validées

| Sujet | Choix |
|---|---|
| Données | Seed JSON (~40 voitures : ~15 rally, ~12 GT, ~13 daily) + CRUD via l'appli |
| Accès | Connexion obligatoire pour tout (comme le prototype) |
| Écriture | Les users proposent une voiture (`status: pending`), l'admin valide ou refuse (`approved` / `rejected`, motif de refus optionnel) |
| Rôle admin | Champ `role: user \| admin` sur `User`, compte admin créé par le script de seed (identifiants dans `.env`) |
| Catégorie | Une seule : `rally \| gt \| daily` |
| Photo | Une photo principale uploadée (multer), seed depuis Wikimedia Commons avec crédit et licence stockés |
| Audio | Le modèle `Track` est remplacé par un fichier optionnel « son moteur » par voiture, jouable dans la popup |
| Fiche | Identité (marque, modèle, version, années, pays, catégorie) + technique (puissance, couple, cylindrée, moteur, transmission, boîte, poids, 0-100, vitesse max) + description/anecdote + prix neuf / cote |
| Recherche | Texte libre (index texte MongoDB) + filtre catégorie + tranche d'années + filtres avancés (marque, pays, puissance, transmission) + tri |
| Liste | Grille de cartes, scroll infini (pagination serveur) |
| Extras | Favoris / Mon garage, comparateur 2-3 voitures |
| Design | Sombre, type showroom, CSS maison, popup modale |
| Qualité | Tests API backend, tests composants Angular, README + captures, déploiement en ligne (Render/Railway + MongoDB Atlas) |

## Étapes proposées (v1 d'abord)

1. Modèle `Car` + `User.role` + script de seed (40 voitures, photos Wikimedia) + routes `GET /cars` (recherche, filtres, tri, pagination).
2. Page catalogue : barre de recherche (debounce), filtres, grille, scroll infini.
3. Popup de détail : photo, caractéristiques, anecdote, son moteur.
4. Proposition d'une voiture (formulaire + upload photo/son), statut `pending`, « mes propositions ».
5. Espace admin : liste des `pending`, valider / refuser, modifier / supprimer.
6. Favoris / Mon garage.
7. Comparateur.
8. Tests, README + captures, déploiement.

## Hors périmètre v1

Notes et commentaires, galerie multi-photos, API externe, scroll/liste commutable.
