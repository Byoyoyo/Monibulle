# Les gestes en vidéo

Schémas animés du Niveau 1, dans le style « illustration en volume » retenu par Seb le 5 décembre 2026.
Rien ici n'est encore branché au site.

- `vidage-de-masque.mp4`, 24 secondes, carré de 1080 px, sans son.
- `sources/vidage-de-masque.html` dessine la scène. La fonction `render(t)` pose l'image de la seconde `t`.
- `sources/film.cjs` filme la scène, une vidéo par temps du geste, puis ffmpeg les assemble sans réencoder.
- `sources/styles.html` garde les trois directions de style proposées (A au trait, B en silhouette, C en volume).

Le MFT cite les gestes sans décrire la technique. Les temps de chaque vidéo sont validés par un moniteur avant d'être animés.
