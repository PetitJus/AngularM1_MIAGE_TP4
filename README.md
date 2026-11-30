# Garage 89·08

Un catalogue des voitures de **1989 à 2008** — rallye, GT et voitures de tous les jours — avec recherche,
fiches détaillées, comparateur et propositions des utilisateurs validées par un administrateur.

Application **Angular 22** + **Node.js / Express 5** + **MongoDB (Mongoose)**.
Projet individuel de M1 MIAGE — Lorenzo Lofredi.

## 🎬 Vidéo de démonstration

**➡️ [Voir la démonstration sur YouTube](https://www.youtube.com/watch?v=ddtSgse-9yk)** (1 min 46, voix off et légendes)

La même vidéo est aussi dans le dépôt : [docs/demo-garage-89-08.mp4](docs/demo-garage-89-08.mp4) (1080p, 19 Mo).

## Aperçu

![Catalogue : recherche, filtres et grille de voitures](docs/captures/catalogue.jpg)

| Fiche détaillée | Comparateur |
|---|---|
| ![Fiche d'une voiture](docs/captures/fiche.jpg) | ![Comparaison de deux voitures](docs/captures/comparateur.jpg) |

## Ce que le projet a d'original

**Un catalogue participatif et modéré.** Chaque utilisateur peut proposer une voiture avec sa photo et,
s'il le souhaite, le son de son moteur. La proposition reste « en attente » jusqu'à la décision d'un
administrateur, qui peut la refuser avec un motif visible par son auteur.

**Un comparateur qui désigne les gagnantes.** Jusqu'à trois voitures côte à côte ; la meilleure valeur de
chaque ligne (puissance, poids, 0 à 100 km/h, cote…) est mise en évidence.

**Le son du moteur dans la fiche.** Un fichier audio facultatif par voiture, jouable dans la popup.

**Une recherche tolérante.** « impr » trouve l'Impreza, « citroen » trouve Citroën. Elle se combine avec les
filtres (catégorie, années, marque, pays, transmission, puissance) et six tris.

**Un scroll infini robuste.** La suite se charge avant d'atteindre le bas de page. Une requête devenue
obsolète est annulée (`switchMap`), la saisie est temporisée, et un bouton reste disponible au clavier.

**De vraies photos, créditées.** 40 voitures de départ, illustrées par Wikimedia Commons : auteur, licence et
lien d'origine sont affichés sur chaque fiche.

**Des uploads défensifs.** L'extension d'un fichier reçu est déduite de son type validé et jamais de son nom,
pour qu'un faux `.jpg` ne puisse pas être resservi comme une page HTML. Le rôle administrateur est relu en
base à chaque requête, et le client ne peut pas choisir le statut de sa proposition.

## Fonctionnalités

| Visiteur connecté | Administrateur |
|---|---|
| Parcourir, chercher, filtrer, trier | Valider ou refuser les propositions |
| Ouvrir la fiche d'une voiture | Publier directement |
| Gérer « Mon garage » (favoris) | Modifier une voiture, remplacer photo ou son |
| Comparer 2 ou 3 voitures | Supprimer une voiture |
| Proposer une voiture et suivre son statut | |

L'inscription, la connexion (JWT) et le profil complètent l'ensemble.

## Lancer le projet

Prérequis : Node.js 22.22.3+ ou 24.15+ (exigé par Angular 22) et une base MongoDB (voir [ATLAS_SETUP.md](ATLAS_SETUP.md)).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
```

Renseigner dans `.env` :

| Variable | Rôle |
|---|---|
| `MONGODB_URI` | adresse de la base, par exemple `…/car-catalog` |
| `JWT_SECRET` | longue chaîne aléatoire (obligatoire) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | compte administrateur à créer (8 caractères minimum) |

```bash
npm run seed     # 40 voitures + compte administrateur (sans risque à relancer)
npm start        # http://localhost:3000
```

### 2. Frontend

Dans un second terminal :

```bash
cd frontend-starter
npm install
npm start        # http://localhost:4200
```

Comptes : l'administrateur défini dans `.env`, ou l'utilisateur de démonstration `demo@example.com` /
`Demo1234!` créé au premier démarrage du backend (à retirer avant toute mise en ligne).

## Architecture

```
backend/src/
  app.js            application Express (sans ouvrir de port, testable)
  routes/           cars.js (catalogue et modération), favorites.js
  car-query.js      traduction sûre des filtres en requête MongoDB
  upload.js         réception des photos et des sons (Multer)
  models/           Car, User
  seed/             cars.json (40 voitures) et script de création
frontend-starter/src/app/
  components/       une page ou un composant par dossier
  shared/           services, guards, intercepteur, modèles
```

Côté Angular : composants standalone, Signals, formulaires réactifs, contrôle de flux `@if` / `@for`,
guards d'authentification et d'administration, intercepteur JWT, boîtes de dialogue Angular Material et
thème sombre écrit en CSS.

Les routes sont décrites dans [API_CONTRACT.md](API_CONTRACT.md).

## Tests

```bash
cd backend && npm test            # 13 tests : sécurité des routes, uploads, recherche, jeu de départ
cd frontend-starter && npm test   # 18 tests : services, guards, intercepteur, catalogue, comparateur
```

Ces tests ne nécessitent pas de base de données.

## Limites connues

- Application non déployée en ligne : elle se lance en local.
- Les caractéristiques, anecdotes et surtout les prix sont **indicatifs** et non sourcés un par un.
- Aucun son moteur n'est fourni au départ : ils s'ajoutent par proposition ou modification.
- Les médias uploadés sont accessibles à qui connaît leur adresse (nom aléatoire).
- Le type d'un fichier est celui déclaré à l'envoi ; son contenu n'est pas analysé.
- La recherche par expressions régulières convient à quelques centaines de voitures, pas au-delà.

## Crédits et assistance

- Photos : [Wikimedia Commons](https://commons.wikimedia.org/) ; auteur et licence de chacune dans
  [`cars.json`](backend/src/seed/cars.json) et sur sa fiche. Les captures ci-dessus les reproduisent.
- Son de la vidéo (CC0, via Openverse) : « Parallel Universe » d’Andrewkn et deux « whoosh » de qubodup, sur Freesound.
- Développement réalisé avec l'assistance d'un agent IA (Claude Code).
- Travaux des séances précédentes : [TP1](docs/tp1/LIVRABLES_TP1.md), [TP2](docs/tp2/COMPTE_RENDU_TP2.md),
  [TP3](docs/tp3/COMPTE_RENDU_TP3.md) (réalisés sur l'application de départ « Guitar Practice Cloud »).
