# Monibulle

Monibulle aide les moniteurs d'un club de plongée à suivre leurs élèves Niveau 1, séance après séance.
Il reprend la fiche de suivi et d'évaluation que la FFESSM propose à la fin du MFT Niveau 1,
avec ses 10 compétences notées Acquise ou À travailler.

Le moniteur touche son nom, compose sa palanquée et prépare sa séance. Au débrief, il note ce que chaque élève
a fait et où il en est sur chaque compétence. Le moniteur suivant retrouve tout.

Le projet est né au club LPC sous le nom « Suivi Niveau 1 LPC ». Il s'ouvre maintenant à d'autres clubs.

## Ce que fait l'appli

- Le suivi de chaque élève sur les 10 compétences du Niveau 1, avec le journal de ses séances.
- Un assistant qui propose un déroulé de séance selon le lieu, la profondeur, la durée et les élèves présents.
- Le rappel des règles de sécurité qui s'appliquent à la séance, chacune avec sa référence au Code du sport
  ou au manuel de l'initiateur FFESSM. Ce rappel ne remplace ni les textes ni le directeur de plongée.
- La mise au propre par l'IA des notes dictées au bord du bassin.
- Deux codes d'accès, un pour les moniteurs et un pour l'administrateur qui gère les élèves et les moniteurs.
- Le tableau de la promotion et des exports.

## Où en est le projet

- Le site est en ligne pour le LPC, et ce README décrit ce site-là.
- Le mode plusieurs clubs est prêt et testé sur la branche `monibulle-clubs`. Chaque club y a son espace étanche,
  ses deux codes et son administrateur.
- La suite est le passage à l'adresse monibulle.fr, avec un projet Firebase et un relais Cloudflare au nom de Monibulle.

## Où la voir

Le site du LPC est à l'adresse https://lpc-moniteurs.fr/

Il est servi par GitHub Pages depuis ce dépôt. Le nom de domaine `lpc-moniteurs.fr` est enregistré chez OVHcloud,
avec quatre enregistrements A vers GitHub Pages pour le nom lui-même et un CNAME `www` vers `byoyoyo.github.io.`.
Le fichier `CNAME` à la racine de ce dépôt dit à GitHub quel nom servir.
Le dépôt s'appelait `Suivi-n1` jusqu'au 30 novembre 2026. La toute première adresse du site,
byoyoyo.github.io/Suivi-n1, ne répond plus depuis ce renommage.

Il demande le code du club une fois par appareil, puis chaque moniteur touche son nom.
Les données sont dans la base Firestore du projet Firebase `lpc-suivi-n1`, hébergée à Paris.
Ce qu'on saisit quand le réseau tombe reste sur l'appareil et part tout seul au retour de la connexion.
Il faut en revanche du réseau pour ouvrir l'appli.

## Comment c'est branché

- **Deux comptes, deux codes.** Dans Firebase Authentication, deux utilisateurs dont l'adresse n'est qu'un identifiant
  et dont le mot de passe est un code. `moniteurs@lpc-suivi-n1.firebaseapp.com` porte le code des moniteurs, qui
  préparent et notent les séances. `admin@lpc-suivi-n1.firebaseapp.com` porte le code de l'administrateur, qui gère
  en plus les élèves, les moniteurs et les réglages du club. L'écran de connexion n'a qu'un champ : le code tapé est
  essayé comme code moniteur, puis comme code administrateur. Pour changer un code, supprimer l'utilisateur dans la
  console Firebase et le recréer avec la même adresse.
- **Les règles d'accès** de la base appliquent ce partage : un moniteur ne peut changer, sur un élève, que les
  compétences et le journal. Elles sont dans `firestore.rules` et se collent dans la console Firebase (Firestore,
  onglet Règles). L'écran ne fait que masquer ce que la base refuserait.
- **Le cadre réglementaire d'une séance** est dans `src/fiches.js` (`cadreSeance`). Chaque règle porte sa référence, article du
  Code du sport (A322-71 à A322-101, annexes III-15 a et III-16 a) ou manuel de l'initiateur FFESSM. Les règles ont été relues en
  novembre 2026 dans les textes consolidés de la FFESSM (juin 2026) et de la FSGT, et dans le manuel de décembre 2025. Elles sont à
  relire à chaque arrêté modificatif. L'assistant les affiche selon le lieu, le fond de la fosse, la profondeur, le niveau du moniteur
  et l'effectif, les garde sous la séance proposée, et les joint à la demande faite à l'IA, en tête de la fiche. Le relais n'a pas
  besoin d'être recollé. Ne sont pas traités les plongeurs de moins de 14 ans, le nitrox et la plongée en autonomie.
- **Plusieurs clubs (Monibulle).** Le LPC, club d'origine, garde ses données à la racine de la base et ses deux comptes
  d'avant. Chaque autre club a son espace `clubs/<identifiant>/…` (`eleves`, `moniteurs`, `club/config`) et ses deux comptes,
  `moniteurs.<identifiant>@lpc-suivi-n1.firebaseapp.com` et `admin.<identifiant>@…`. Le club d'un appareil vient du lien
  `…/?club=<identifiant>`, que l'appareil retient ; sans lien, c'est le LPC sur son adresse d'origine, et sur monibulle.fr
  l'écran de connexion demande l'identifiant. Changer de club vide ce que l'appareil retenait.
- **Ouvrir un club** est réservé à l'administrateur du LPC, dans l'onglet Club. On donne le nom et l'identifiant, on crée les
  deux comptes dans la console Firebase (Authentication, « Ajouter un utilisateur »), puis on confirme l'ouverture : c'est elle
  qui écrit la fiche du club dans le registre (`clubs/<identifiant>`). Tant que cette fiche n'existe pas, les règles ne laissent
  rien passer dans l'espace du club, et le relais de l'IA refuse ses comptes. Des comptes créés par quelqu'un d'autre ne
  donnent donc accès à rien. L'administrateur de la plateforme ouvre les clubs, il ne lit pas leurs données.
- **Les fiches du club** (`FICHES`) sont celles du LPC et ne s'affichent que pour lui.
- **Les tests à plusieurs clubs** sont dans `tests/run-clubs.cjs` : ouverture d'un club, étanchéité entre clubs en lecture
  comme en écriture, comptes sans club ouvert, non-régression du LPC. La fausse base applique les mêmes règles que
  `firestore.rules`, mais les vraies ne vivent que chez Google : après chaque changement de règles, refaire un essai réel.
- **Le site ne s'utilise qu'en https.** Ouvert en http, il bascule tout seul (premier script de la page). Le relais de
  l'IA n'accepte que `https://lpc-moniteurs.fr` : depuis une page en http, le navigateur voit son appel refusé. Dans
  GitHub, la case « Enforce HTTPS » des réglages Pages fait la même bascule côté serveur.
- **La configuration Firebase** écrite dans `src/base.js` n'est pas un secret, Firebase la prévoit publique.
  Ce qui protège les données, c'est le code du club et les règles.
- **Trois collections** : `eleves`, `moniteurs`, et `club` (un seul document, `config`).
- **L'assistant de séance** propose un déroulé à partir d'une fiche du club (`src/fiches.js`), du lieu, de la durée
  et de ce que l'appli sait des élèves choisis. Ce qui touche à la sécurité vient de la fiche, pas de l'IA.
  La proposition reste sur l'appareil pour être relue au bord du bassin. Il passe par le même relais que la correction.
- **La mise au propre par l'IA** passe par un petit relais Cloudflare (`cloudflare/relais-ia.js`), sur le plan
  gratuit de Workers AI. Le site remplace les prénoms des élèves par des repères avant l'envoi. Le relais n'accepte
  que le site et le compte du club, garde la consigne, et ne conserve rien. Le relais est à l'adresse
  https://lpc-ia.seb-pham.workers.dev (constante `IA_URL` de `src/base.js`). Vide, le bouton n'apparaîtrait pas.
  Mise en place dans `cloudflare/LISEZMOI.md`.

## Navigation

Trois onglets. « Séance » suit la soirée du moniteur en trois temps (palanquée, préparer, débrief), « Promo » réunit
le suivi de la saison (élèves, compétences, tableau), « Club » garde les moniteurs, les réglages et les exports.
Le code est dans `src/nav2.js`. L'ancienne navigation à quatre onglets reste dans le code le temps de s'assurer de
la nouvelle : `?nav=1` dans l'adresse la rappelle, et une partie des tests s'en sert encore.

## Ce qu'il y a dans ce dépôt

| Fichier | Rôle |
|---|---|
| `index.html` | Le site tel qu'il est servi. Ne pas le modifier à la main, il est assemblé. |
| `vendor/` | Les trois fichiers du SDK Firebase, servis par le site lui-même. Voir `vendor/LISEZMOI.md`. |
| `firestore.rules` | La copie de référence des règles d'accès de la base. |
| `CNAME` | Le nom de domaine du site, lu par GitHub Pages. Ne pas le supprimer. |
| `manifest.webmanifest`, `icon-*.png`, `apple-touch-icon.png` | Ce qui permet d'ajouter le site à l'écran d'accueil d'un téléphone. |
| `src/` | Les sources, en sept morceaux (en-tête et styles, données, écrans, exports, base Firebase, actions, démarrage). |
| `build.py` | Assemble `index.html` (le site) et `build/artefact.html` (la maquette publiée dans Claude, avec ses élèves d'exemple). |
| `src/fiches.js` | Les fiches du club, une par thème de séance. L'assistant de séance s'appuie dessus. Chaque fiche est relue par un moniteur avant d'être ajoutée ou modifiée. |
| `cloudflare/` | Le relais de la mise au propre par l'IA, à coller dans un Worker Cloudflare. Voir `cloudflare/LISEZMOI.md`. |
| `tests/` | Les tests automatiques, joués dans Chrome sans écran, et ceux du relais (`node tests/run-relais.mjs`). |

## Modifier l'appli

1. Changer les fichiers de `src/`.
2. Lancer `python3 build.py`.
3. Lancer les tests avec `node tests/run-site.cjs`, `node tests/run.cjs` et `node tests/run-relais.mjs`
   (une fois `npm ci` fait dans `tests/`, avec Playwright et Chrome installés).
4. Pousser sur `main`. Le site se met à jour tout seul en une minute ou deux.

Les tests du site jouent le vrai SDK Firebase réseau coupé, puis une base simulée pour les écrans en ligne.
Ils ne vérifient pas les règles d'accès, qui ne vivent que chez Google : après un changement de règles,
essayer le site pour de vrai.

## Données

Un prénom et une initiale suffisent pour un élève. Ni date de naissance, ni information médicale.
Cela vaut aussi pour les mots de séance, qui passent par l'IA quand on les met au propre.
