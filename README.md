# Suivi Niveau 1 LPC

Une appli pour suivre les élèves plongeurs Niveau 1 du club, séance après séance.
Elle reprend la fiche de suivi et d'évaluation N1 du club (les 10 compétences, Acquise ou À travailler),
qui est elle-même celle que la FFESSM propose à la fin du MFT Niveau 1.

Le moniteur touche son nom, choisit un élève, dicte ce qu'il a fait pendant la séance,
puis dit où en est l'élève sur chaque compétence. Le moniteur suivant retrouve tout.

## Où la voir

Le site est servi par GitHub Pages à l'adresse https://byoyoyo.github.io/Suivi-n1/

Pour l'instant c'est une démonstration. Les élèves sont des exemples et rien n'est enregistré.
L'étape suivante branche la base du club et un identifiant.

## Ce qu'il y a dans ce dépôt

| Fichier | Rôle |
|---|---|
| `index.html` | Le site tel qu'il est servi. Ne pas le modifier à la main, il est assemblé. |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | Ce qui permet d'ajouter le site à l'écran d'accueil d'un téléphone. |
| `src/` | Les sources, en six morceaux (en-tête et styles, données, écrans, exports, actions, démarrage). |
| `build.py` | Assemble `index.html` (le site) et `build/artefact.html` (la maquette publiée dans Claude). |
| `tests/` | Les tests automatiques, joués dans Chrome sans écran. |

## Modifier l'appli

1. Changer les fichiers de `src/`.
2. Lancer `python3 build.py`.
3. Lancer les tests avec `node tests/run.cjs` puis `node tests/run-site.cjs`
   (une fois `npm ci` fait dans `tests/`, avec Playwright et Chrome installés).
4. Pousser sur `main`. Le site se met à jour tout seul en une minute ou deux.

## Données

Un prénom et une initiale suffisent pour un élève. Ni date de naissance, ni information médicale.
