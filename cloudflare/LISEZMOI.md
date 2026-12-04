# Le relais IA de la mise au propre

Le site s'en sert pour deux choses. Le bouton « Corriger avec l'IA » lui envoie le mot d'une séance à corriger.
L'assistant de séance lui envoie un thème, des conditions et une fiche du club, et reçoit un déroulé de séance.
L'onglet « Programmes » lui envoie de la même façon une séance pour un ou plusieurs niveaux, avec ou sans scaphandre,
ou le programme d'une sortie en fosse, avec le cadre réglementaire et le MFT des niveaux concernés. Un relais resté à une version plus ancienne répond que ce n'est pas encore branché.
Dans les deux cas, le texte est traité par un modèle d'IA hébergé chez Cloudflare (Workers AI).

- **Gratuit.** Le plan gratuit de Workers AI donne chaque jour une part de calcul, largement assez pour un club.
  Rien ne peut être facturé sur ce plan. Une fois la part du jour épuisée, le bouton dit de réessayer le lendemain.
- **Discret.** Le site remplace les prénoms des élèves par des repères [E1], [E2]… avant l'envoi et les remet au retour.
  Cloudflare ne garde pas les textes et ne s'en sert pas pour entraîner de modèle.
- **Fermé.** Le relais n'accepte que le site `monibulle.fr` et les appareils connectés avec le code d'un club ouvert.
  Il ne fait rien d'autre que mettre au propre une note : la consigne est dans le relais, pas dans la demande.
- **Aucune clé secrète.** Le relais parle au modèle par une liaison interne de Cloudflare.

## Mise en place (une fois, une dizaine de minutes, plus simple depuis un ordinateur)

1. Créer un compte gratuit sur https://dash.cloudflare.com/sign-up (une adresse mail et un mot de passe).
2. Dans le menu, ouvrir **Workers & Pages** (parfois rangé sous « Compute »), puis **Create**,
   puis **Start with Hello World!**. Nommer le Worker `monibulle-ia` et cliquer **Deploy**.
3. Cliquer **Edit code**. Tout effacer dans l'éditeur, coller à la place le contenu de `relais-ia.js`, puis **Deploy**.
4. Revenir au Worker, onglet **Settings**, rubrique **Bindings**, **Add**, choisir **Workers AI**.
   Nom de la variable `AI` (en majuscules). Enregistrer.
5. Ouvrir l'adresse du Worker dans un navigateur, de la forme `https://monibulle-ia.<votre-sous-domaine>.workers.dev`.
   La page doit afficher `{"erreur":"origine"}`. C'est normal : le relais refuse tout ce qui ne vient pas du site.
6. Mettre cette adresse dans `IA_URL`, au début de `src/base.js`, lancer `python3 build.py` et les tests, pousser.
   L'adresse n'est pas un secret.

Les noms des menus de Cloudflare changent parfois un peu. L'essentiel tient en trois choses, un Worker avec
ce code, une liaison Workers AI nommée `AI`, et son adresse dans `IA_URL`.

## Créer les comptes des clubs (facultatif)

Le relais sait aussi créer les deux comptes d'un club qu'on ouvre depuis l'espace Monibulle, et changer leurs codes.
Seul le compte de la plateforme peut le lui demander. Il lui faut pour cela une clé de compte de service Google.

1. Dans la console Google Cloud du projet `monibulle-app`, « IAM et administration », « Comptes de service »,
   « Créer un compte de service ». Nom `monibulle-comptes`.
2. Rôle « Administrateur Firebase Authentication », et aucun autre. Terminer.
3. Ouvrir ce compte de service, onglet « Clés », « Ajouter une clé », « Créer une clé », format JSON. Le fichier se télécharge.
4. Dans Cloudflare, le Worker, onglet **Settings**, rubrique **Variables and Secrets**, **Add**. Type **Secret**,
   nom `COMPTE_GOOGLE`, valeur le contenu entier du fichier JSON. Enregistrer, puis **Deploy** si on le demande.
5. Supprimer le fichier JSON de l'ordinateur. Cloudflare garde le secret sans jamais le réafficher.

Pour retirer ce droit, il suffit de supprimer la clé dans Google Cloud. L'IA, elle, ne dépend pas de cette clé.

## Modifier les consignes

Les deux consignes vivent dans `src/logic.js` (entre `/*CONSIGNE-IA*/` et `/*FIN-CONSIGNE-IA*/` pour la correction,
entre `/*CONSIGNE-SEANCE*/` et `/*FIN-CONSIGNE-SEANCE*/` pour l'assistant). `build.py` les recopie dans `relais-ia.js`.
Après un changement, recoller `relais-ia.js` dans le Worker (étape 3). Un relais resté à l'ancienne version continue
de corriger les notes, mais l'assistant de séance répond qu'il n'est pas encore branché.

## Modèles

Gemma 4 (Google, modèle ouvert) en premier, Mistral Small 3.1 en secours si Gemma ne répond pas.
Pour en changer, modifier la liste `MODELES` au début de `relais-ia.js`.
