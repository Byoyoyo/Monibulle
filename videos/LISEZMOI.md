# Les gestes en vidéo

Les gestes du Niveau 1 sont rangés dans la section Leçons de l'appli.

## Les vidéos

Carré de 1080 px, 30 images par seconde. Seul le vidage de masque est sonorisé.

- `vidage-de-masque.mp4`, 33 secondes. La V5 est montée séparément. Le fichier `sources/vidage-de-masque.html` correspond à l'ancienne version. Pour la V5, les temps viennent de `sources/extraire.cjs` et la vignette est extraite à 4,12 s. Sons de plongée sous licence CC0 de [timsc](https://freesound.org/people/timsc/sounds/274491/) et [davi-sh](https://freesound.org/people/davi-sh/sounds/490661/).
- `lre-en-soufflant.mp4`, 20 secondes. Lâcher et reprise d'embout quand il reste de l'air dans les poumons. On souffle dans l'embout pour chasser l'eau.
- `lre-au-bouton.mp4`, 20 secondes. Lâcher et reprise d'embout quand les poumons sont vides. On appuie légèrement sur le bouton de surpression pendant que l'embout arrive en bouche.

- `eau-dans-le-masque.mp4`, 24 secondes. Respirer avec de l'eau dans le masque. L'eau entre par le haut de la jupe, comme au club de Seb. Le livre conseille plutôt le bas de la jupe et juge l'entrée par le haut délicate, parce que le masque peut se remplir en entier. La vidéo montre donc un haut de masque soulevé un court instant.
- `dissociation-bucco-nasale-detendeur.mp4`, 25 secondes. Sans masque, sous l'eau, au détendeur.
- `dissociation-bucco-nasale-tuba.mp4`, 25 secondes. En surface, au tuba, sans masque, là où l'on a pied. Fiche 13 du livre.
- `tuba.mp4`, 24 secondes. Respirer sur le tuba, puis le vider d'un coup sec. Fiche 16 du livre.
- `passage-embout-tuba.mp4`, 30 secondes. De l'embout au tuba, puis du tuba à l'embout. Fiche 17 du livre.
- `equilibrer-ses-oreilles.mp4`, 33 secondes. Deux méthodes. D'abord avaler sa salive ou bouger la mâchoire, comme pour bâiller, sans effort, surtout dans les tout premiers mètres. Cette méthode vient de Seb (6 décembre 2026), le livre ne la détaille pas. Puis pincer le nez et souffler doucement, tout au long de la descente. Si ça ne passe pas, on fait signe, on montre l'oreille, on remonte un peu et on réessaie. Fiche 41 du livre, pages 157, 161 et 163.
- `remonter-en-expirant.mp4`, 26 secondes. La remontée en expiration contrôlée du Niveau 1, embout en bouche. Fiche 29 du livre. La vidéo ne parle jamais de panne d'air, le livre demande de ne pas justifier l'exercice ainsi.

Les deux techniques du lâcher et reprise d'embout ont été décrites par Seb le 5 décembre 2026.

## La page des élèves

Depuis le 5 décembre 2026, l'appli porte une section pour les élèves. Seb a demandé le 6 décembre un nom plus parlant, elle s'appelle « Leçons » et se trouve à l'adresse `#lecons` (`#videos` marche toujours). Elle ne montre aucun élève ni aucune donnée du club.

Seb a voulu une section à part, avec un code dédié aux élèves, un par club. Chaque club a donc un troisième compte, `eleves.<identifiant>@…`, à côté de ceux des moniteurs et de l'administrateur.

- L'élève tape le code des élèves sur l'écran de connexion du club. Il arrive dans sa section et ne voit rien d'autre, quelle que soit l'adresse.
- Ce compte n'a aucun droit dans la base. Il ne lit que la fiche du club, son nom et son logo, comme n'importe qui. Les règles de la base n'ont pas changé.
- Le relais lui refuse l'IA.
- La plateforme pose ce code à l'ouverture d'un club, ou après coup par « Changer un code ». C'est aussi ce qui crée le compte pour un club ouvert avant.
- Un moniteur ou un administrateur voit la section par l'onglet Leçons, entre Programmes et Club, avec le lien du club à donner.
- Sans code, la section reste fermée sur le site. Dans la maquette, où il n'y a pas de connexion, elle s'ouvre telle quelle.

Une limite. Le code ouvre la section, il ne protège pas les fichiers. Une vidéo reste un fichier du site, lisible par qui en connaît l'adresse exacte.

- `src/videos.js` porte la liste des vidéos, leurs temps et les deux écrans. Les titres et les temps sont tirés des scènes par `sources/extraire.cjs`, on ne les retouche pas à la main. Une nouvelle vidéo s'ajoute à la fin de la liste, avec sa famille.
- Quatre familles, « Le tuba », « Le masque », « Le détendeur » et « Descendre et remonter ».
- Chaque vidéo a sa vignette, un `.jpg` du même nom, découpée dans une image de la vidéo.
- `python3 build.py` vérifie que chaque fichier nommé existe et écrit `build/fichiers-maquette.txt`, la liste des fichiers à publier à côté de la maquette.

## Ce qui reste

Seb a demandé toutes les vidéos des gestes du Niveau 1, par séries qu'il valide en les regardant.

- Le gros plan du visage. Le masque (fiche 12), surveiller son air. Les signes demandent un personnage vu de face et les photos de la fiche 28.
- Le plongeur en entier, à dessiner d'abord. Mises à l'eau, canard, phoque, palmages, gilet, poumon-ballast, stabilisation, remontée, panne d'air.

## Le style

Seb a d'abord retenu une illustration en volume, puis l'a trouvée trop enfantine. La charte actuelle, du 5 décembre 2026, vise un dessin plus réaliste, avec un visage aux proportions d'adulte, un œil de profil, des ombres, un matériel plus fidèle et un décor de piscine carrelée. Le premier style est gardé dans `sources/premier-style`.

## Les sources

- `sources/charte.css` et `sources/charte.js` portent la charte commune. Le personnage, son matériel, les mains, le décor, le titre, les temps et le panneau du bas y sont définis une fois. Retoucher la charte change toutes les vidéos, il suffit de les refilmer.
- Une scène par geste. Elle donne son titre et ses temps à `CH.monter`, puis dessine le geste dans `render(t)`, qui pose l'image de la seconde `t`.
- `sources/lacher-et-reprise-embout.html` sert aux deux techniques, avec `?v=souffle` ou `?v=bouton`.
- Pour les gestes faits en surface, la charte porte aussi la ligne d'eau, le bord du bassin, le buste du plongeur penché et le tuba. Le tuba est porté à gauche, il passe donc derrière la tête vue de profil.
- Pour descendre et remonter, la charte porte un décor qui défile, un repère de profondeur à droite de l'image, la main du signe OK et une main qui montre du doigt.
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

Sources lues le 6 décembre 2026, pour les oreilles et la remontée.

- La page d'Allo Docteurs sur la manœuvre de Valsalva. On se pince le nez et on souffle doucement, comme pour se moucher.
- L'article du Figaro Nautisme sur la compensation. La manœuvre reste brève et légère. Si elle ne passe pas, on arrête la descente, on remonte un peu et on recommence sans forcer.
- La fiche « La remontée » du Niveau 1 du club CPSMA. Toujours lentement, avec un tour d'horizon près de la surface.

Un point laissé à Seb. Pour vérifier que le tuba est vide, le livre écrit « une expiration légère, dite interrogative ». Beaucoup de clubs disent plutôt une inspiration prudente. La vidéo suit le livre.

Le 5 décembre 2026, quatre vidéos ont été corrigées après relecture de ces sources. La première version du vidage de masque montrait la tête qui s'incline avant le souffle, ce que le livre présente comme une erreur d'enseignement et la fiche du club comme une faute à corriger.
