# Fichiers tiers

`firebase-13.4.0/` contient trois fichiers du SDK JavaScript de Firebase, version 13.4.0, copiés tels quels
depuis le paquet npm `firebase` (les mêmes que Google sert sur son CDN) :

- `firebase-app-compat.js`
- `firebase-auth-compat.js` (la connexion)
- `firebase-firestore-compat.js` (la base de données)

Ils sont servis depuis le site lui-même plutôt que depuis le CDN de Google : la page ne dépend d'aucun autre
serveur pour se charger, et les tests jouent exactement les fichiers mis en ligne.

Ils sont publiés par Google sous licence Apache 2.0, dont le texte est dans `firebase-13.4.0/LICENSE`.

Pour changer de version : `npm install firebase@X.Y.Z` dans un dossier à part, copier les trois fichiers dans
`vendor/firebase-X.Y.Z/`, changer le chemin dans `src/head.html` et dans `build.py`, puis relancer les tests.
