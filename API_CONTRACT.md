# Contrat HTTP

Base : `/api`. Sauf `/health`, `/auth/*` et `/media/*`, envoyer `Authorization: Bearer <token>`.
« Admin » : le rôle est relu dans la base à chaque requête.

## Comptes

| Méthode | Route | Requête | Réponse |
|---|---|---|---|
| GET | `/health` | - | `{ "status": "ok" }` |
| POST | `/auth/register` | `{name,email,password}` (8 caractères min.) | `201 {token,user}` ; `409` email pris |
| POST | `/auth/login` | `{email,password}` | `200 {token,user}` ; `401` |
| GET | `/users/me` | - | `User` (avec `role` : `user` ou `admin`) |
| PUT | `/users/me` | `{name}` | `User` |

## Voitures

| Méthode | Route | Accès | Requête | Réponse |
|---|---|---|---|---|
| GET | `/cars` | connecté | paramètres ci-dessous | `Page<Car>`, voitures publiées uniquement |
| GET | `/cars/facets` | connecté | - | `{brands: string[], countries: string[]}` |
| GET | `/cars/mine` | connecté | - | `Car[]` proposées par l'utilisateur, tous statuts |
| GET | `/cars/pending` | admin | - | `Car[]` en attente |
| GET | `/cars/:id` | admin | - | `Car` ; `404` |
| POST | `/cars` | connecté | multipart | `201 Car` : `pending`, ou `approved` si admin ; `400` |
| PUT | `/cars/:id` | admin | multipart (fichiers facultatifs ; champ vide = effacé) | `Car` ; `400`, `404` |
| PATCH | `/cars/:id/status` | admin | `{status: "approved"\|"rejected", reason?}` | `Car` ; `400`, `404` |
| DELETE | `/cars/:id` | admin | - | `204` ; `404` |

### Paramètres de `GET /cars`

| Paramètre | Effet |
|---|---|
| `q` | mots recherchés (partiels, sans tenir compte des accents) dans marque, modèle, version, description ; tous doivent être présents |
| `category` | `rally`, `gt` ou `daily` |
| `brand`, `country` | valeur exacte |
| `drivetrain` | `FWD`, `RWD` ou `AWD` |
| `powerMin`, `powerMax` | puissance en ch |
| `yearMin`, `yearMax` | production croisant la tranche |
| `sort` | `brand` (défaut), `power`, `acceleration`, `price`, `oldest`, `newest` |
| `page`, `limit` | pagination (défaut 1 et 12, maximum 48) |

Une valeur inconnue est ignorée. `Page<Car>` contient `items`, `page`, `limit`, `total`, `pages`.

### Corps multipart

Champs : `brand`*, `model`*, `category`*, `country`*, `yearStart`* (1989-2008), `power`*, `drivetrain`*,
`version`, `yearEnd`, `torque`, `displacement`, `engine`, `gearbox`, `weight`, `zeroTo100`, `topSpeed`,
`description`, `priceNew`, `priceNow`.
Fichiers : `photo`* à la création (JPEG, PNG, WebP), `sound` (MP3, WAV, OGG, M4A), 10 Mo maximum chacun.
`status` et `ownerId` envoyés par le client sont ignorés.

## Favoris (« Mon garage »)

| Méthode | Route | Réponse |
|---|---|---|
| GET | `/favorites` | `Car[]` |
| PUT | `/favorites/:id` | `204` ; `404` si la voiture n'est pas publiée |
| DELETE | `/favorites/:id` | `204` |

## Médias

`GET /media/<uuid>.<ext>` sert les photos et sons uploadés, sans authentification (les balises `<img>`
et `<audio>` n'envoient pas de JWT) ; le nom aléatoire n'est connu que par les réponses de l'API.

## Erreurs

`400` validation, `401` authentification, `403` réservé aux administrateurs, `404` ressource,
`409` email déjà utilisé.
