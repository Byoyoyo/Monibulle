# Les gestes en vidéo

Schémas animés du Niveau 1, dans le style « illustration en volume » retenu par Seb le 5 décembre 2026.
Rien ici n'est encore branché au site.

## Les vidéos

Carré de 1080 px, 30 images par seconde, sans son.

- `vidage-de-masque.mp4`, 24 secondes.
- `lacher-et-reprise-embout.mp4`, 22 secondes. Temps validés par Seb le 5 décembre 2026.

## Les sources

- `sources/charte.css` et `sources/charte.js` portent la charte commune. Le personnage, ses couleurs, le décor, le titre, les temps et le panneau du bas y sont définis une fois.
- Une scène par geste. Elle donne son titre et ses temps à `CH.monter`, puis dessine le geste dans `render(t)`, qui pose l'image de la seconde `t`.
- `sources/vidage-de-masque.html` a été écrite avant la charte commune et la contient en entier. Elle est à porter sur `charte.js` à la prochaine retouche.
- `sources/film.cjs` filme une scène, une vidéo par temps du geste, puis ffmpeg les assemble sans réencoder.
- `sources/styles.html` garde les trois directions de style proposées (A au trait, B en silhouette, C en volume).

## La règle

Le MFT cite les gestes sans décrire la technique. Les temps de chaque vidéo sont validés par un moniteur avant d'être animés.
