# Les gestes en vidéo

Schémas animés du Niveau 1. Rien ici n'est encore branché au site.

## Les vidéos

Carré de 1080 px, 30 images par seconde, sans son.

- `vidage-de-masque.mp4`, 24 secondes.
- `lre-en-soufflant.mp4`, 20 secondes. Lâcher et reprise d'embout quand il reste de l'air dans les poumons. On souffle dans l'embout pour chasser l'eau.
- `lre-au-bouton.mp4`, 20 secondes. Lâcher et reprise d'embout quand les poumons sont vides. On appuie légèrement sur le bouton de surpression pendant que l'embout arrive en bouche.

- `eau-dans-le-masque.mp4`, 24 secondes. Respirer avec de l'eau dans le masque. L'eau entre par le haut de la jupe, comme au club de Seb. Le livre conseille plutôt le bas de la jupe et juge l'entrée par le haut délicate, parce que le masque peut se remplir en entier. La vidéo montre donc un haut de masque soulevé un court instant.
- `dissociation-bucco-nasale-detendeur.mp4`, 25 secondes. Sans masque, sous l'eau, au détendeur.
- `dissociation-bucco-nasale-tuba.mp4`, 25 secondes. En surface, au tuba, sans masque, là où l'on a pied. Fiche 13 du livre.
- `tuba.mp4`, 24 secondes. Respirer sur le tuba, puis le vider d'un coup sec. Fiche 16 du livre.
- `passage-embout-tuba.mp4`, 30 secondes. De l'embout au tuba, puis du tuba à l'embout. Fiche 17 du livre.

Les deux techniques du lâcher et reprise d'embout ont été décrites par Seb le 5 décembre 2026.

## La page des élèves

Depuis le 5 décembre 2026, l'appli porte une section « Les gestes du Niveau 1 en vidéo », à l'adresse `#videos`. Elle ne montre aucun élève ni aucune donnée du club. Rien n'est en ligne tant que Seb ne l'a pas demandé.

Seb a voulu une section à part, avec un code dédié aux élèves, un par club. Chaque club a donc un troisième compte, `eleves.<identifiant>@…`, à côté de ceux des moniteurs et de l'administrateur.

- L'élève tape le code des élèves sur l'écran de connexion du club. Il arrive dans sa section et ne voit rien d'autre, quelle que soit l'adresse.
- Ce compte n'a aucun droit dans la base. Il ne lit que la fiche du club, son nom et son logo, comme n'importe qui. Les règles de la base n'ont pas changé.
- Le relais lui refuse l'IA.
- La plateforme pose ce code à l'ouverture d'un club, ou après coup par « Changer un code ». C'est aussi ce qui crée le compte pour un club ouvert avant.
- Un moniteur ou un administrateur voit la section par la carte « Espace élèves » de l'onglet Club, avec le lien du club à donner.
- Sans code, la section reste fermée sur le site. Dans la maquette, où il n'y a pas de connexion, elle s'ouvre telle quelle.

Une limite. Le code ouvre la section, il ne protège pas les fichiers. Une vidéo reste un fichier du site, lisible par qui en connaît l'adresse exacte.

- `src/videos.js` porte la liste des vidéos, leurs temps et les deux écrans. La liste est tirée des scènes par `sources/extraire.cjs`, on ne la retouche pas à la main.
- Chaque vidéo a sa vignette, un `.jpg` du même nom, découpée dans une image de la vidéo.
- `python3 build.py` vérifie que chaque fichier nommé existe et écrit `build/fichiers-maquette.txt`, la liste des fichiers à publier à côté de la maquette.

## Ce qui reste

Seb a demandé toutes les vidéos des gestes du Niveau 1, par séries qu'il valide en les regardant.

- Le gros plan du visage. Équilibrage des oreilles, remontée en expirant, surveiller son air, signes.
- Le plongeur en entier, à dessiner d'abord. Mises à l'eau, canard, phoque, palmages, gilet, poumon-ballast, stabilisation, remontée, panne d'air.

## Le style

Seb a d'abord retenu une illustration en volume, puis l'a trouvée trop enfantine. La charte actuelle, du 5 décembre 2026, vise un dessin plus réaliste, avec un visage aux proportions d'adulte, un œil de profil, des ombres, un matériel plus fidèle et un décor de piscine carrelée. Le premier style est gardé dans `sources/premier-style`.

## Les sources

- `sources/charte.css` et `sources/charte.js` portent la charte commune. Le personnage, son matériel, les mains, le décor, le titre, les temps et le panneau du bas y sont définis une fois. Retoucher la charte change toutes les vidéos, il suffit de les refilmer.
- Une scène par geste. Elle donne son titre et ses temps à `CH.monter`, puis dessine le geste dans `render(t)`, qui pose l'image de la seconde `t`.
- `sources/lacher-et-reprise-embout.html` sert aux deux techniques, avec `?v=souffle` ou `?v=bouton`.
- Pour les gestes faits en surface, la charte porte aussi la ligne d'eau, le bord du bassin, le buste du plongeur penché et le tuba. Le tuba est porté à gauche, il passe donc derrière la tête vue de profil.
- `sources/film.cjs` filme une scène, une vidéo par temps du geste, puis ffmpeg les assemble sans réencoder.
- `sources/styles.html` garde les trois directions de style proposées au départ (A au trait, B en silhouette, C en volume).

## La règle

La technique de chaque geste vient des documents que Seb a fournis, jamais de l'assistant.

- Le livre « Plongée Plaisir, Initiateur » d'Alain Foret. Sa première partie compte 32 fiches de gestes techniques, que la liste des gestes de Monibulle suit de près. Chaque fiche décrit le geste, les erreurs d'enseignement, les préalables et la sécurité.
- Les fiches pédagogiques du club, dont celle du vidage de masque.
- Le MFT, qui cite les gestes sans en décrire la technique.

Avant d'animer un geste, on relit sa fiche dans le livre et la fiche du club si elle existe. Les textes des vidéos sont reformulés, le livre n'est pas recopié.

Quand Seb dit comment son club pratique un geste, c'est sa pratique qui est montrée, et l'écart avec le livre lui est signalé.

Des sources en ligne servent à recouper et à trouver de bons exercices, jamais à remplacer le livre. Les vidéos de YouTube ne peuvent pas être visionnées par l'assistant, seuls les textes sont lus. Sources lues le 5 décembre 2026.

- Le blog de Philippe Jourdren, moniteur, sur le vidage de masque. Une progression d'exercices, de la dissociation à sec jusqu'au vidage en équilibre.
- Les supports du stage initial initiateur du Codep 01. Le vidage de masque découpé en apprentissages, avec une jupe soulevée plus ou moins longtemps pour doser l'eau.
- Le livret « Apprendre à plonger avec l'UCPA ». Les gestes du premier niveau en images, avec des tutos vidéo.
- Les fiches pédagogiques du Niveau 1 du site plobo.fr. L'élève y remplit son masque en soulevant le haut de la jupe.

Un point laissé à Seb. Pour vérifier que le tuba est vide, le livre écrit « une expiration légère, dite interrogative ». Beaucoup de clubs disent plutôt une inspiration prudente. La vidéo suit le livre.

Le 5 décembre 2026, quatre vidéos ont été corrigées après relecture de ces sources. La première version du vidage de masque montrait la tête qui s'incline avant le souffle, ce que le livre présente comme une erreur d'enseignement et la fiche du club comme une faute à corriger.
