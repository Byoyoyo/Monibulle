# Les gestes en vidéo

Schémas animés du Niveau 1. Rien ici n'est encore branché au site.

## Les vidéos

Carré de 1080 px, 30 images par seconde, sans son.

- `vidage-de-masque.mp4`, 24 secondes.
- `lre-en-soufflant.mp4`, 20 secondes. Lâcher et reprise d'embout quand il reste de l'air dans les poumons. On souffle dans l'embout pour chasser l'eau.
- `lre-au-bouton.mp4`, 20 secondes. Lâcher et reprise d'embout quand les poumons sont vides. On appuie légèrement sur le bouton de surpression pendant que l'embout arrive en bouche.

- `eau-dans-le-masque.mp4`, 24 secondes. Respirer avec de l'eau dans le masque. Temps validés par Seb le 5 décembre 2026.
- `dissociation-bucco-nasale-detendeur.mp4`, 25 secondes. Sans masque, sous l'eau, au détendeur. Seb veut aussi la version en surface, au tuba, qui reste à faire.

Les deux techniques du lâcher et reprise d'embout ont été décrites par Seb le 5 décembre 2026.

## Ce qui reste

Seb a demandé toutes les vidéos des gestes du Niveau 1, par séries qu'il valide en les regardant.

- Le gros plan du visage. Dissociation au tuba, respirer au tuba, passage embout et tuba, équilibrage des oreilles, remontée en expirant, surveiller son air, signes.
- Le plongeur en entier, à dessiner d'abord. Mises à l'eau, canard, phoque, palmages, gilet, poumon-ballast, stabilisation, remontée, panne d'air.

## Le style

Seb a d'abord retenu une illustration en volume, puis l'a trouvée trop enfantine. La charte actuelle, du 5 décembre 2026, vise un dessin plus réaliste, avec un visage aux proportions d'adulte, un œil de profil, des ombres, un matériel plus fidèle et un décor de piscine carrelée. Le premier style est gardé dans `sources/premier-style`.

## Les sources

- `sources/charte.css` et `sources/charte.js` portent la charte commune. Le personnage, son matériel, les mains, le décor, le titre, les temps et le panneau du bas y sont définis une fois. Retoucher la charte change toutes les vidéos, il suffit de les refilmer.
- Une scène par geste. Elle donne son titre et ses temps à `CH.monter`, puis dessine le geste dans `render(t)`, qui pose l'image de la seconde `t`.
- `sources/lacher-et-reprise-embout.html` sert aux deux techniques, avec `?v=souffle` ou `?v=bouton`.
- `sources/film.cjs` filme une scène, une vidéo par temps du geste, puis ffmpeg les assemble sans réencoder.
- `sources/styles.html` garde les trois directions de style proposées au départ (A au trait, B en silhouette, C en volume).

## La règle

Le MFT cite les gestes sans décrire la technique. Les temps de chaque vidéo sont validés par un moniteur avant d'être animés.
