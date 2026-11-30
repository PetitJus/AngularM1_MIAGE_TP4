# Script de la vidéo de démonstration (environ 3 minutes)

## Avant d'enregistrer

1. `npm run seed` puis `npm start` dans `backend`, `npm start` dans `frontend-starter`.
2. Ouvrir deux fenêtres : une normale (administrateur) et une privée (`demo@example.com`).
3. Préparer une photo de voiture (JPEG) et un son (`frontend-starter/fichiers-audio-de-test/song1.mp3`
   convient pour montrer le lecteur ; un vrai son de moteur est encore mieux).
4. Ne montrer ni `.env` ni le terminal contenant des mots de passe.
5. Enregistrer avec l'Outil Capture d'écran de Windows (`Win + Maj + R`), micro activé.

## Déroulé (fenêtre privée = utilisateur, sauf mention)

| Temps | À l'écran | À dire |
|---|---|---|
| 0:00 | Page de connexion, se connecter | « Garage 89·08, un catalogue des voitures de 1989 à 2008, en Angular, Express et MongoDB. » |
| 0:15 | Faire défiler le catalogue | « 40 voitures aux photos créditées ; la suite se charge en défilant. » |
| 0:35 | Taper « impr », puis « citroen » | « La recherche accepte les mots partiels et sans accents. » |
| 0:50 | Catégorie GT, filtres avancés, tri par puissance | « Les filtres et le tri se combinent. » |
| 1:10 | Ouvrir une fiche | « Technique, anecdote, prix indicatifs, auteur et licence de la photo. » |
| 1:25 | Ajouter au garage, ouvrir « Mon garage » | « Les favoris sont enregistrés sur le compte. » |
| 1:40 | Comparer trois voitures | « La meilleure valeur de chaque ligne ressort en vert. » |
| 2:00 | « Proposer » : remplir, ajouter photo et son, envoyer | « La proposition reste en attente. » |
| 2:25 | Fenêtre administrateur : « Administration », valider | « Seul un administrateur publie ou refuse, avec un motif. » |
| 2:40 | Retour utilisateur : retrouver la voiture, jouer le son | « Elle est maintenant au catalogue, avec son moteur. » |
| 2:55 | Conclure | « Rôle vérifié côté serveur, uploads contrôlés, tests automatisés. » |

Astuce : préparer les champs de la proposition dans un bloc-notes pour les coller rapidement
(par exemple Audi, S2 Coupé, GT, Allemagne, 1991, 230 ch, 4 roues motrices).

## Ensuite

Mettre la vidéo en ligne (YouTube « non répertoriée » ou Drive avec accès par lien), vérifier le lien dans
une fenêtre privée, puis remplacer `LIEN_DE_LA_VIDEO` dans `README.md`.
