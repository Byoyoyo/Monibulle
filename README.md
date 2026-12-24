# Monibulle

## Version 6.3.1

Pour LPC et SVP, la page d’accueil est dans `index.html`. Elle charge le dossier `v631/`, les vidéos de `videos/` et le SDK de `vendor/`. Le lien de la plateforme continue de fonctionner avec `?club=monibulle`. Les fichiers de la partie historique restent utilisés pour cette gestion.

Les écritures des deux clubs exigent la publication coordonnée de `firestore.rules` et de la nouvelle interface. Les modifications de fiches et de sorties incluent un marqueur de synchronisation dans la même transaction. Les anciens clients ne peuvent plus les enregistrer. Contrôler les appareils qui contiennent des saisies hors ligne avant une bascule. Les programmes et les brouillons restent locaux. L’IA de préparation réutilise le relais du site.

Pour corriger l’interface des deux clubs, modifier `index.html` ou les fichiers de `v631/`. Vérifier les profils moniteur, élève et administrateur sur un environnement isolé. Le script historique ne réécrit plus la page d’accueil. Il reconstruit `gestion.html` et la maquette. Les tests historiques ne suffisent pas à valider la V6.

Pour un retour arrière, suspendre les saisies, conserver les nouvelles données et vérifier la compatibilité des règles avec le client retenu. La branche de référence du code est `sauvegarde/avant-v6-20261224`. Restaurer uniquement l’ancien HTML laisserait les écritures bloquées. Rétablir les règles antérieures rouvrirait le risque de conflits à la reconnexion.

## Documentation de la version historique

Monibulle aide les moniteurs d'un club de plongée à suivre leurs élèves Niveau 1, séance après séance.
Il reprend la fiche de suivi et d'évaluation que la FFESSM propose à la fin du MFT Niveau 1,
avec ses 10 compétences notées Acquise ou À travailler.

Le moniteur touche son nom, compose sa palanquée et prépare sa séance. Au débrief, il note ce que chaque élève
a fait et où il en est sur chaque compétence. Le moniteur suivant retrouve tout.

Le projet est né au club LPC sous le nom « Suivi Niveau 1 LPC ». Il est maintenant ouvert à d'autres clubs.

[Ce que fait l'appli](#ce-que-fait-lappli) · [L'appli en images](#lappli-en-images) · [Où la voir](#où-la-voir) · [Comment c'est branché](#comment-cest-branché) · [Modifier l'appli](#modifier-lappli)

<p align="center">
  <img src="docs/images/seance.gif" width="260" alt="Le moniteur touche son nom, compose sa palanquée, choisit les gestes du soir, puis l'assistant propose une séance">
  <img src="docs/images/debrief.gif" width="260" alt="Au débrief, le moniteur dit où en est chaque élève sur les gestes du soir et dicte un mot">
  <img src="docs/images/eleves.gif" width="260" alt="La liste des élèves, la fiche d'un élève avec ses dix compétences, puis le tableau du groupe">
</p>

## Ce que fait l'appli

- Le suivi de chaque élève sur les 10 compétences du Niveau 1, avec le journal de ses séances.
- Un assistant qui propose un déroulé de séance selon le lieu, la profondeur, la durée et les élèves présents.
- Le rappel des règles de sécurité qui s'appliquent à la séance, chacune avec sa référence au Code du sport
  ou au manuel de l'initiateur FFESSM. Ce rappel ne remplace ni les textes ni le directeur de plongée.
- La mise au propre par l'IA des notes dictées au bord du bassin.
- Un espace étanche par club, avec ses codes d'accès. Celui des moniteurs sert à préparer et noter les séances,
  celui de l'administrateur du club sert en plus à gérer les élèves et les moniteurs. Celui des élèves n'ouvre que les leçons.
- Des leçons en vidéo pour les élèves, les gestes du Niveau 1 à regarder avant la séance. Le geste se travaille ensuite
  dans l'eau, avec le moniteur.
- Le tableau de la promotion et des exports.
- Le niveau de chaque élève, choisi à l'ajout, Débutant, Niveau 1, Niveau 2 ou Niveau 3. Un débutant prépare le Niveau 1, c'est
  pour lui que vaut tout le suivi des dix compétences. Un plongeur Niveau 1, 2 ou 3 est dans la liste du club avec son niveau,
  sans grille. On suit ses cours par les séances du carnet, que sa page réunit. Le niveau est rangé dans le champ `niv` de
  l'élève, vide pour un débutant.
- Un carnet des séances, dans l'onglet Programmes. Après une sortie en fosse ou une séance, un moniteur y note la date, le lieu,
  les participants et ce qui a été fait. Les participants se choisissent dans la liste du club, ou se tapent à la main avec leur
  niveau. Tous les moniteurs du club lisent le carnet. Une séance porte le nom du moniteur qui l'enregistre, et lui seul la
  modifie ou la supprime, avec l'administrateur du club. Les moniteurs partagent un même code, la règle tient donc au nom choisi
  dans « Qui êtes-vous ? ». La base refuse seulement qu'une séance change d'auteur. Le carnet ne note aucune compétence.

## L'appli en images

Ces images viennent de la maquette et de ses élèves d'exemple. Aucun vrai élève n'y figure.

### La séance, en trois temps

Palanquée, préparer, débrief. Le moniteur touche ses élèves du soir et retrouve ce qui a été noté la dernière fois.
Il choisit un ou deux gestes, et l'appli lui rappelle les prérequis de chacun. Après la plongée, il dit d'un appui où en est
chaque élève et dicte un mot.

![La séance en trois écrans, la palanquée, les gestes du soir avec leurs prérequis, puis le débrief](docs/images/ecrans-seance.png)

### L'assistant de séance et le cadre réglementaire

L'assistant propose un déroulé à partir du MFT Niveau 1 de la FFESSM et de ce que l'appli sait des élèves. Les règles qui
s'appliquent à la séance s'affichent avec leur référence, article du Code du sport ou manuel de l'initiateur.
Le moniteur relit la proposition, l'adapte, et reste responsable de sa séance.

![L'assistant de séance, les règles de sécurité avec leurs références, puis la séance proposée](docs/images/ecrans-assistant.png)

### Le suivi de chaque élève

La liste des élèves, la fiche de chacun avec ses dix compétences et ses gestes, et le tableau du groupe, qui montre d'un
coup d'œil ce qui reste à travailler.

![La liste des élèves, la fiche d'un élève et le tableau du groupe](docs/images/ecrans-eleves.png)

### Les programmes et le carnet des séances

Une séance pour tous les niveaux, ou une sortie en fosse à plusieurs groupes, chacun avec son encadrant et sa profondeur.
L'appli plafonne la profondeur de chaque groupe et écarte toute étape qui la dépasse. Le carnet garde la trace des séances,
le lieu, les participants et ce qui a été fait.

<p align="center">
  <img src="docs/images/programmes.gif" width="260" alt="Le programme d'une sortie en fosse, trois groupes, puis le programme proposé avec les étapes écartées par l'appli">
</p>

![L'onglet Programmes, le programme proposé pour une fosse et le carnet des séances](docs/images/ecrans-programmes.png)

### Les leçons en vidéo

Les gestes du Niveau 1 en vidéo, à regarder avant la séance. Les élèves entrent par le lien du club, avec le code des élèves.
Ce code n'ouvre que cette section, ils ne voient ni le suivi ni les autres élèves.

<p align="center">
  <img src="docs/images/lecons.gif" width="260" alt="La liste des leçons, puis une leçon qui joue avec les temps du geste">
</p>

![La liste des leçons par famille de gestes et une leçon ouverte](docs/images/ecrans-lecons.png)

## Où la voir

Le site est à l'adresse https://monibulle.fr/

Chaque club y entre par son lien, de la forme `https://monibulle.fr/?club=<identifiant>`. L'appareil retient le club,
puis demande le code une fois. Sans lien, l'écran de connexion demande l'identifiant du club.
Le LPC, premier club de Monibulle, a pour identifiant `lpc`. Son lien est donc `https://monibulle.fr/?club=lpc`.

Le site est servi par GitHub Pages depuis ce dépôt. Le nom de domaine `monibulle.fr` est enregistré chez OVHcloud,
avec quatre enregistrements A vers GitHub Pages pour le nom lui-même et un CNAME `www` vers `byoyoyo.github.io.`.
Le fichier `CNAME` à la racine de ce dépôt dit à GitHub quel nom servir.

Les données sont dans la base Firestore du projet Firebase `monibulle-app`, hébergée à Paris.
Ce qu'on saisit quand le réseau tombe reste sur l'appareil et part tout seul au retour de la connexion.
Il faut en revanche du réseau pour ouvrir l'appli.

## Comment c'est branché

- **Un espace par club.** Dans la base, tout ce qui appartient à un club vit sous `clubs/<identifiant>/…`, avec trois
  rangements, `eleves`, `moniteurs` et `club` (un seul document, `config`). Le LPC est un club comme les autres.
  Rien ne vit à la racine.
- **Deux comptes par club, deux codes.** Dans Firebase Authentication, deux utilisateurs dont l'adresse n'est qu'un
  identifiant et dont le mot de passe est un code. `moniteurs.<identifiant>@monibulle-app.firebaseapp.com` porte le code
  des moniteurs, qui préparent et notent les séances. `admin.<identifiant>@monibulle-app.firebaseapp.com` porte le code de
  l'administrateur du club, qui gère en plus les élèves, les moniteurs et les réglages. L'écran de connexion n'a qu'un
  champ, et le code tapé est essayé comme code moniteur, puis comme code administrateur. Pour changer un code, on supprime
  l'utilisateur dans la console Firebase et on le recrée avec la même adresse.
- **Le compte des élèves.** Un troisième utilisateur, `eleves.<identifiant>@monibulle-app.firebaseapp.com`, porte le code
  des élèves. Il n'ouvre que la section des leçons et ne lit rien dans la base du club.
- **Le compte de la plateforme.** `plateforme@monibulle-app.firebaseapp.com` est le seul à ouvrir un club. Il entre par
  le lien `https://monibulle.fr/?club=monibulle`, identifiant réservé, et ne voit que la liste des clubs. Il ne lit ni
  n'écrit rien dans l'espace d'un club.
- **Ouvrir un club.** Dans l'espace de la plateforme, on donne le nom du club, son identifiant et ses deux codes. Le relais
  Cloudflare crée les deux comptes avec ces codes, puis l'appli écrit la fiche du club dans le registre (`clubs/<identifiant>`).
  Le relais le fait avec une clé de compte de service Google limitée à la gestion des comptes, rangée comme secret du Worker
  (`COMPTE_GOOGLE`, voir `cloudflare/LISEZMOI.md`). Sans cette clé, l'écran propose de créer les comptes dans la console
  Firebase (Authentication, « Ajouter un utilisateur ») et de confirmer ensuite l'ouverture. Depuis la même page, « Changer
  un code » donne un nouveau code aux moniteurs ou à l'administrateur d'un club. Les codes ne sont gardés nulle part. Tant que cette fiche n'existe pas, les règles ne laissent
  rien passer dans l'espace du club et le relais de l'IA refuse ses comptes. Des comptes créés par quelqu'un d'autre ne
  donnent donc accès à rien. On envoie enfin au club son lien et ses deux codes.
- **Le club d'un appareil** vient du lien, que l'appareil retient. Changer de club vide ce que l'appareil retenait.
  « Ce n'est pas votre club ? », sur l'écran du code, fait oublier le club.
- **Le nom du club sur l'écran du code.** La fiche d'un club dans le registre ne contient que son nom et sa date
  d'ouverture. Elle se lit sans être connecté, pour que l'écran du code affiche le nom du club à qui a reçu son lien.
  La liste des clubs, elle, n'est lisible que par la plateforme. Quand l'administrateur d'un club change son nom dans
  les réglages, la fiche suit. C'est la seule chose qu'il peut y changer.
- **Les règles d'accès** de la base appliquent ce partage. Un moniteur ne peut changer, sur un élève, que les compétences
  et le journal, et personne ne voit le club voisin. Elles sont dans `firestore.rules` et se collent dans la console
  Firebase (Firestore, onglet Règles). L'écran ne fait que masquer ce que la base refuserait.
- **Le cadre réglementaire d'une séance** est dans `src/fiches.js` (`cadreSeance`). Chaque règle porte sa référence, article du
  Code du sport (A322-71 à A322-101, annexes III-15 a et III-16 a) ou manuel de l'initiateur FFESSM. Les règles ont été relues en
  novembre 2026 dans les textes consolidés de la FFESSM (juin 2026) et de la FSGT, et dans le manuel de décembre 2025. Elles sont à
  relire à chaque arrêté modificatif. L'assistant les affiche selon le lieu, le fond de la fosse, la profondeur, le niveau du moniteur
  et l'effectif, les garde sous la séance proposée, et les joint à la demande faite à l'IA, en tête de la fiche.
  Ne sont pas traités les plongeurs de moins de 14 ans, le nitrox et la plongée en autonomie.
- **Les fiches de séance** (`FICHES`, dans `src/fiches.js`) sont celles du LPC et ne s'affichent que pour lui. Dans un autre
  club, l'assistant travaille sans fiche maison.
- **Le site ne s'utilise qu'en https.** Ouvert en http, il bascule tout seul (premier script de la page). Le relais de
  l'IA n'accepte que `https://monibulle.fr`, et depuis une page en http le navigateur voit son appel refusé. Dans
  GitHub, la case « Enforce HTTPS » des réglages Pages fait la même bascule côté serveur.
- **La configuration Firebase** écrite dans `src/base.js` n'est pas un secret, Firebase la prévoit publique.
  Ce qui protège les données, ce sont les codes des clubs et les règles.
- **L'assistant de séance** propose un déroulé à partir du thème, du lieu, de la durée et de ce que l'appli sait des
  élèves choisis. Ce qui touche à la sécurité vient du cadre réglementaire et de la fiche, pas de l'IA.
  La proposition reste sur l'appareil pour être relue au bord du bassin. Il passe par le même relais que la correction.
- **La mise au propre par l'IA** passe par un petit relais Cloudflare (`cloudflare/relais-ia.js`), sur le plan
  gratuit de Workers AI. Le site remplace les prénoms des élèves par des repères avant l'envoi. Le relais n'accepte
  que le site et les comptes d'un club ouvert, garde la consigne, et ne conserve rien. Il est à l'adresse
  https://monibulle-ia.seb-pham.workers.dev (constante `IA_URL` de `src/base.js`). Vide, le bouton n'apparaîtrait pas.
  Mise en place dans `cloudflare/LISEZMOI.md`.

## Navigation

Cinq onglets. « Séance » suit la soirée du moniteur en trois temps (palanquée, préparer, débrief). « Élèves » réunit le
suivi de la saison (la liste, les compétences, le tableau du groupe). « Programmes » propose des déroulés à part du suivi
(séance tous niveaux, programme fosse) et garde le carnet des séances. « Leçons » montre les gestes en vidéo.
« Club » garde les moniteurs, les réglages, l'aide et les exports.
Le code est dans `src/nav2.js`. L'ancienne navigation à quatre onglets reste dans le code le temps de s'assurer de
la nouvelle : `?nav=1` dans l'adresse la rappelle, et une partie des tests s'en sert encore.

## Ce qu'il y a dans ce dépôt

| Fichier | Rôle |
|---|---|
| `gestion.html` | Page historique assemblée pour la gestion de la plateforme. |
| `vendor/` | Les trois fichiers du SDK Firebase, servis par le site lui-même. Voir `vendor/LISEZMOI.md`. |
| `firestore.rules` | La copie de référence des règles d'accès de la base. |
| `CNAME` | Le nom de domaine du site, lu par GitHub Pages. Ne pas le supprimer. |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | Ce qui permet d'ajouter le site à l'écran d'accueil d'un téléphone. |
| `src/` | Les sources, en sept morceaux (en-tête et styles, données, écrans, exports, base Firebase, actions, démarrage). |
| `build.py` | Assemble `gestion.html` (la plateforme) et `build/artefact.html` (la maquette publiée dans Claude, avec ses élèves d'exemple). |
| `src/fiches.js` | Les fiches du club, une par thème de séance. L'assistant de séance s'appuie dessus. Chaque fiche est relue par un moniteur avant d'être ajoutée ou modifiée. |
| `cloudflare/` | Le relais de la mise au propre par l'IA, à coller dans un Worker Cloudflare. Voir `cloudflare/LISEZMOI.md`. |
| `tests/` | Les tests automatiques, joués dans Chrome sans écran, et ceux du relais (`node tests/run-relais.mjs`). |
| `videos/` | Les vidéos des leçons et leurs vignettes. Voir `videos/LISEZMOI.md`. |
| `docs/images/` | Les images et les animations de ce README, tirées de la maquette par `node tests/readme.cjs`. |

## Modifier l’interface historique

1. Changer les fichiers de `src/`.
2. Lancer `python3 build.py`.
3. Lancer les tests avec `node tests/run-site.cjs`, `node tests/run-clubs.cjs`, `node tests/run.cjs` et `node tests/run-relais.mjs`
   (une fois `npm ci` fait dans `tests/`, avec Playwright et Chrome installés).
4. Pousser sur `main`. Le site se met à jour tout seul en une minute ou deux.

Quand un écran a changé, `node tests/readme.cjs` refait les images et les animations de ce README (il faut ffmpeg en plus).
`node tests/readme.cjs seance eleves` ne refait que celles-là.

Les tests du site jouent le vrai SDK Firebase réseau coupé, puis une base simulée pour les écrans en ligne.
Ceux de `tests/run-clubs.cjs` vérifient l'ouverture d'un club, l'étanchéité entre clubs en lecture comme en écriture,
les comptes sans club ouvert et l'espace de la plateforme. La base simulée applique les mêmes règles que `firestore.rules`,
mais les vraies ne vivent que chez Google. Après un changement de règles, il faut donc essayer le site pour de vrai.

## Données

Un prénom et une initiale suffisent pour un élève. Ni date de naissance, ni information médicale.
Le carnet des séances suit la même règle pour ses participants. Il est rangé dans `clubs/<identifiant>/sorties`, lu et tenu par
les moniteurs et l'administrateur du club, fermé au compte des élèves. Tant que les règles publiées dans Firebase ne le
connaissent pas, la base refuse de le lire. L'appli affiche alors que le carnet n'est pas encore ouvert, et tout le reste marche.
Cela vaut aussi pour les mots de séance, qui passent par l'IA quand on les met au propre.
