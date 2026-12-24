// Révision Niveau 1. Les réponses restent dans la page, sans écriture dans le carnet.
// Référentiel FFESSM N1 PE20 (décembre 2025), pages 3 à 15.
window.securiteN1 = (() => {
  'use strict';
  const regles = [
    ['Respire sans bloquer', 'En plongée avec bouteille, respire normalement sur ton détendeur. Ne retiens jamais ta respiration, surtout en remontant.'],
    ['Maîtrise ta remontée', 'Remonte lentement avec ton guide, à la vitesse indiquée. Reste attentif aux derniers mètres et regarde au-dessus de toi.'],
    ['Équilibre tes oreilles', 'Commence dès la surface, puis recommence souvent à la descente. En cas de gêne, arrête la descente et préviens ton guide. Ne force jamais.'],
    ['Ne plonge jamais seul', 'Au Niveau 1, plonge avec un guide de palanquée. Avant de partir, repère ton binôme et vérifie que tu connais les consignes.'],
    ['Reste avec ta palanquée', 'Garde ton guide et ton binôme en vue, assez près pour communiquer et vous aider. En cas de séparation, applique la procédure du briefing.'],
    ['Surveille ton air', 'Lis régulièrement ton manomètre. Signale à ton guide les pressions convenues au briefing, sans attendre sa demande.'],
    ['Signale toute difficulté', 'Froid, gêne, douleur, essoufflement ou inquiétude, fais signe tout de suite. Si tu es essoufflé, arrête l’effort et demande de l’aide.'],
    ['Respecte les limites et les paliers', 'Suis les consignes du guide pour la profondeur, la durée et les paliers. Montre-lui toute alerte de ton ordinateur.'],
    ['Vérifie ton matériel', 'Avant chaque mise à l’eau, contrôle avec ton binôme la pression, les détendeurs, le gilet et ses purges. Repérez ensemble vos détendeurs de secours.'],
    ['Sache renoncer', 'Si tu ne te sens pas prêt, dis-le à ton moniteur. Tu peux renoncer avant de partir ou demander à interrompre la plongée à tout moment.']
  ];
  // Les clés stables des vidéos sont communes aux deux catalogues.
  const rappels = {
    'tuba': 'Si le tube se remplit, relève la tête pour respirer en surface. Vérifie que le tuba est vide avant de reprendre une inspiration.',
    'passage-embout-tuba': 'Change d’embout uniquement en surface, une fois ta flottabilité assurée. Garde le détendeur à portée de main.',
    'dissociation-bucco-nasale-tuba': 'Reste en surface avec ton moniteur. Si de l’eau te gêne, relève la tête et retrouve une respiration calme.',
    'dissociation-bucco-nasale-detendeur': 'Garde le détendeur en bouche et inspire par la bouche. Si tu es gêné sans masque, signale-le au moniteur.',
    'eau-dans-le-masque': 'De l’eau dans le masque ne bloque pas ton détendeur. Respire par la bouche, garde ta profondeur et fais signe si besoin.',
    'vidage-de-masque': 'Garde le détendeur en bouche. Inspire par la bouche et souffle par le nez sans remonter. Si la gêne persiste, avertis ton moniteur.',
    'lre-en-soufflant': 'Quand l’embout est hors de ta bouche, laisse filer de petites bulles. Vide le détendeur avant d’inspirer à nouveau.',
    'lre-au-bouton': 'Entraîne-toi avec ton moniteur. Replace l’embout avant d’appuyer brièvement sur le bouton et reprends une inspiration douce.',
    'equilibrer-ses-oreilles': 'Équilibre tôt et souvent. Si une oreille ne passe pas, arrête la descente, avertis ton guide et ne force pas. Renonce si la gêne persiste.',
    'remonter-en-expirant': 'Cet exercice se pratique uniquement avec ton moniteur. Garde le détendeur en bouche et laisse l’air sortir en continu, sans précipiter la remontée.',
    'bascule-arriere': 'Vérifie que personne ne se trouve derrière toi. Garde masque et détendeur en place et attends le signal de mise à l’eau.',
    'saut-droit': 'Vérifie avec ton moniteur la profondeur et l’espace disponible. Attends son signal et que la zone soit libre.',
    'depart-plage': 'Observe les vagues et les appuis avec ton binôme. Si les conditions se dégradent, préviens ton guide avant de poursuivre.',
    'entree-assise': 'Vérifie que l’espace sous tes pieds est libre. Garde un appui stable jusqu’au signal du moniteur.',
    'sortie-echelle': 'Reste à l’écart de l’échelle pendant que le plongeur précédent monte. Une chute avec le bloc pourrait te blesser.',
    'canard': 'Vérifie l’espace sous toi avant de basculer. Contrôle ta descente pour pouvoir t’arrêter dès que tes oreilles te gênent.',
    'phoque': 'Garde le guide en vue et équilibre dès le début. Si tu descends trop vite, arrête la descente et signale la difficulté.',
    'palmage-ventral': 'Relève régulièrement la tête pour vérifier la direction, les obstacles et la position de ton binôme.',
    'palmage-dorsal': 'Sur le dos, tu vois mal où tu vas. Vérifie souvent ta trajectoire et reste au contact du groupe.',
    'palmage-sustentation': 'Ne cherche pas à tenir jusqu’à l’épuisement. Dès que tu fatigues, préviens ton moniteur et retrouve un appui sûr.',
    'palmage-immersion': 'Si le rythme devient trop soutenu, arrête l’effort et fais signe au guide. Ne t’épuise pas à rattraper le groupe.',
    'nage-capele': 'Assure ta flottabilité en surface avant de palmer. Préviens ton guide dès que tu as du mal à reprendre ton souffle.',
    'poumon-ballast': 'Ajuste l’amplitude de ta respiration sans la bloquer. Surveille ta profondeur pendant tout le mouvement.',
    'inflateur-purges': 'Repère les purges avant la mise à l’eau. Surveille l’effet de chaque ajout d’air pour éviter une remontée incontrôlée.',
    'stabilisation': 'Choisis un repère de profondeur et respire régulièrement. Préviens ton moniteur si tu ne parviens pas à te stabiliser.',
    'gilet-surface': 'Assure ta flottabilité en gonflant ton gilet en surface. Garde ton détendeur en bouche tant que les vagues peuvent te gêner.',
    'capelage': 'Garde un appui stable avec ton moniteur. Avant de quitter cet appui, vérifiez ensemble les attaches et la flottabilité.',
    'decapelage': 'Avant de retirer ton gilet en surface, assure ta propre flottabilité et coordonne le passage du bloc avec la personne qui le reçoit.',
    'choisir-pmt': 'Un masque douloureux ou des palmes qui compriment le pied méritent un autre réglage. Signale la gêne avant le départ.',
    'lestage': 'Vérifie ton lestage avec ton moniteur dès que tu changes de combinaison, de bloc ou de milieu. Trop de lest rend la flottabilité plus difficile à gérer.',
    'greage': 'Immobilise la bouteille et vérifie la fixation du gilet avec ton binôme. Ne laisse jamais un bloc debout sans maintien.',
    'controle-binome': 'Testez les détendeurs et le gilet ensemble. En cas de doute sur la pression ou le fonctionnement du matériel, reporte la mise à l’eau et préviens ton guide.',
    'degreage': 'Sécurise le bloc. Vérifie avec ton moniteur que le circuit est dépressurisé avant de débrancher le détendeur.',
    'signes-direction': 'Si tu ne comprends pas un signe, demande au guide de le répéter. Réponds « OK » uniquement si tout va bien.',
    'surveiller-air': 'Contrôle ta pression régulièrement et annonce les seuils convenus, même si ton guide ne te pose pas la question.',
    'signes-alerte': 'Fais le signe adapté dès les premiers symptômes et vérifie que ton guide t’a vu. N’attends pas que la gêne augmente.',
    'palanquee': 'Reste assez près pour échanger des signes et recevoir de l’aide. Si le groupe accélère trop, signale-le au guide.',
    'perte-palanquee': 'Applique la procédure de séparation annoncée au briefing. Évite une recherche prolongée et garde le contrôle de ta remontée en respirant.',
    'panne-air': 'Signale immédiatement la panne et prends le détendeur de secours proposé. Reste au contact du donneur pendant la remontée encadrée.',
    'relais-octopus': 'Repère le détendeur de secours avant la plongée. En cas de panne, présente-le sans attendre, vérifie que ton équipier respire et alerte le guide.',
    'essoufflement': 'Arrête aussitôt l’effort, signale ton essoufflement au guide et accepte son assistance. Ne lutte pas pour suivre le groupe.',
    'froid-crampe-malaise': 'Fais signe dès les premiers frissons, la première crampe ou une sensation inhabituelle. Reste près du guide pour recevoir de l’aide.',
    'exercice-panne': 'Ne simule une panne que sous le contrôle direct de ton moniteur. Ne ferme jamais ta bouteille pour cet exercice.',
    'remontee-controlee': 'Respire sans bloquer et suis la vitesse du guide. L’air du gilet se dilate en montant, surveille ta flottabilité jusqu’à la surface.',
    'tenir-palier': 'Surveille ta profondeur et ton air. Si tu as du mal à tenir le palier, avertis immédiatement ton guide.',
    'remontee-anormale': 'Avertis le guide de toute remontée trop rapide ou de tout palier interrompu. En surface, ne te réimmerge jamais de ta propre initiative.',
    'apres-plongee': 'Après la plongée, toute sensation inhabituelle doit être signalée immédiatement au responsable et aux secours, même si elle semble disparaître.',
    'apnee-encadree': 'Jamais d’apnée seul ni d’hyperventilation. Ton encadrant doit assurer une surveillance directe pendant l’apnée et après ton retour en surface.',
    'entrees-pmt': 'Vérifie la profondeur et l’absence d’obstacle avec ton moniteur. Attends son signal avant d’entrer dans l’eau.',
    'immersions-pmt': 'En apnée, assure-toi qu’une personne dédiée te surveille directement. Équilibre sans forcer et interromps la descente en cas de gêne.',
    'palmage-costal': 'Sur le côté, pense à contrôler ce qui se trouve hors de ton champ de vision. Garde ton binôme en vue.',
    'respect-milieu': 'Garde tes distances avec le fond et les animaux. Pour observer, stabilise-toi sans prendre appui sur le milieu.',
    'sens-sous-eau': 'Sous l’eau, la direction d’un son est trompeuse. Avant de faire surface, regarde tout autour de toi et au-dessus de toi.',
    'pression-volumes': 'En remontant, l’air se dilate, même près de la surface. En plongée avec bouteille, ne bloque jamais ta respiration.',
    'desaturation': 'Surveille ton ordinateur et montre les alertes au guide. Reste avec la palanquée et respecte les paliers requis.',
    'cadre-n1': 'Les 20 mètres sont une limite en exploration encadrée, pas un objectif. Respecte la profondeur fixée pour ta plongée.',
    'carnet-plongee': 'En cas de symptôme inhabituel, alerte immédiatement les secours et le responsable. Garde ton ordinateur disponible pour leur transmettre tes paramètres.'
  };

  // Questions originales inspirées du MFT FFESSM N1 PE20 (décembre 2025).
  // Chaque ligne contient la page de référence, la question, la réponse exacte,
  // deux autres propositions, l’explication et la notion. Les trois choix sont mélangés à chaque tirage.
  const banque = {
    "Prévention des accidents": [
      [13, "Tu dois palmer de plus en plus vite et ton souffle s’emballe. Quel est ton premier réflexe ?", "Arrêter l’effort et signaler mon essoufflement", "Changer de palmage pour garder la même allure", "Attendre la prochaine pause pour en parler", "Poursuivre l’effort peut aggraver l’essoufflement. Avertis le guide immédiatement et accepte son assistance.", "essoufflement"],
      [13, "Tu ressens les premiers frissons au cours de l’exploration. Quand préviens-tu le guide ?", "Dès les premiers signes de froid", "Lorsque mes doigts deviennent maladroits", "Quand le guide interroge la palanquée", "Le froid peut rendre les gestes plus difficiles. Un signal précoce permet au guide d’organiser le retour avec toi.", "froid"],
      [13, "Une crampe au mollet t’empêche de palmer normalement. Comment réagis-tu ?", "Je cesse de forcer et j’appelle le guide par signe.", "Je compense avec l’autre jambe jusqu’au bateau.", "Je détache ma palme sans prévenir le groupe.", "Avec une crampe, tu risques de t’épuiser ou de t’éloigner. Garde le contact et laisse le guide t’aider.", "crampe"],
      [13, "En plongée, tu ressens un malaise difficile à décrire. Que dois-tu communiquer ?", "Que ça ne va pas, même sans connaître la cause", "Un diagnostic précis avant de demander de l’aide", "Uniquement la profondeur où le malaise a commencé", "Tu n’as pas à identifier la cause pour demander de l’aide. Le guide doit savoir sans délai que tu es en difficulté.", "malaise"],
      [13, "Ton équipier te signale une panne d’air. Comment l’aides-tu immédiatement ?", "Je présente mon détendeur de secours et alerte le guide.", "Je commence par lui montrer la pression de ma bouteille.", "Je rejoins le guide avant de revenir vers lui.", "L’équipier a besoin d’une source d’air immédiatement. Vérifie qu’il respire sur ton détendeur de secours et reste en contact.", "secours"],
      [13, "Tu viens de prendre le détendeur de secours de ton guide. Que fais-tu ensuite ?", "Je respire et reste près de lui pour la remontée.", "Je reprends seul le trajet vers le bateau.", "Je m’éloigne pour libérer de la place.", "Le flexible vous relie. Reste proche du donneur, communique avec lui et suis la remontée qu’il organise.", "secours"],
      [5, "En remontant à bord, où attends-tu que la personne devant toi termine son ascension ?", "Sur le côté, à bonne distance", "Directement sous ses palmes", "Contre le barreau qu’elle vient de quitter", "Un plongeur équipé peut glisser. Laisse la zone libre et attends le signal avant de t’engager à ton tour.", "echelle"],
      [5, "Le signal de mise à l’eau est donné mais un plongeur revient dans ta zone de saut. Que fais-tu ?", "J’attends la zone libre et un nouveau signal.", "Je saute en visant le côté opposé.", "Je choisis une bascule arrière à la place du saut.", "Un signal ne dispense pas de contrôler l’espace. Si la situation a changé, attends et fais confirmer le départ.", "saut"],
      [12, "Après la sortie, un équipier signale des fourmillements inhabituels et une grande faiblesse. Que fais-tu ?", "J’alerte immédiatement le responsable et les secours.", "Je note les symptômes pour le prochain entraînement.", "J’attends de voir si le repos suffit.", "Ces symptômes peuvent évoquer un accident de plongée. Fais déclencher les secours sans attendre, même si les signes diminuent.", "accident"],
      [13, "Le guide vient te porter assistance. Comment facilites-tu son intervention ?", "Rester en contact, respirer et suivre ses indications", "Décider seul de la vitesse de remontée", "Continuer le parcours pendant qu’il vérifie le matériel", "Le guide coordonne l’assistance. Regarde-le, réponds à ses signes et indique-lui toute évolution de ton état.", "assistance"]
    ],
    "Pression et barotraumatismes": [
      [14, "Que devient la pression de l’eau quand tu descends ?", "Elle augmente.", "Elle diminue.", "Elle reste constante sous la surface.", "Plus tu descends, plus la colonne d’eau au-dessus de toi est importante. Cette pression agit aussi sur les volumes d’air.", "*pression"],
      [14, "Une bulle d’air libre remonte vers la surface. Comment évolue son volume ?", "Il augmente.", "Il diminue.", "Il reste le même.", "La pression ambiante baisse pendant la remontée. L’air se dilate, ce qui explique aussi pourquoi le gilet prend du volume.", "*dilatation"],
      [6, "Quand commences-tu à équilibrer tes oreilles ?", "Dès le début de la descente, avant la gêne", "À la première douleur marquée", "Une seule fois en arrivant au fond", "Équilibre tôt, doucement et souvent. Il est plus facile de prévenir une différence de pression que de la rattraper une fois installée.", "oreilles"],
      [6, "À la descente, une oreille reste bloquée. Que fais-tu ?", "Je m’arrête et préviens le guide.", "Je descends encore pour tester l’autre oreille.", "Je force davantage la manœuvre habituelle.", "Ne force jamais. Avec le guide, remonte un peu pour retrouver le confort. Ne reprends la descente que si tu arrives à équilibrer sans douleur.", "oreilles"],
      [6, "Ton masque commence à se plaquer sur ton visage en descendant. Comment rétablis-tu la pression dans le masque ?", "Je souffle doucement par le nez dans le masque.", "Je souffle plus fort dans le détendeur.", "Je resserre la sangle du masque.", "Le volume d’air du masque diminue à la descente. Ajouter un peu d’air par le nez évite l’effet de ventouse.", "masque"],
      [8, "Pendant la descente, tu ressens une douleur au front, au niveau des sinus. Que fais-tu ?", "Je m’arrête et le signale au guide.", "Je serre davantage la sangle du masque.", "J’attends la profondeur prévue pour faire signe.", "Une cavité qui s’équilibre mal peut devenir douloureuse. Ne poursuis pas la descente dans la douleur et ne force pas.", "sinus"],
      [12, "Pourquoi ne faut-il jamais bloquer sa respiration en remontant après avoir respiré sur un détendeur ?", "L’air qui se dilate doit pouvoir sortir.", "Le détendeur se mettrait automatiquement en débit continu.", "Le manomètre ne pourrait plus indiquer la pression.", "Quand la pression baisse, l’air pulmonaire se dilate. Continue à respirer librement pour prévenir une surpression pulmonaire.", "*poumons"],
      [12, "À distance verticale égale, où la variation relative de volume d’air est-elle la plus forte ?", "Tout près de la surface", "Dans la partie la plus profonde du parcours", "Elle est identique à toutes les profondeurs.", "Les derniers mètres comptent particulièrement. Même en faible profondeur, contrôle ta remontée et garde une respiration libre.", "*pression"],
      [8, "Pourquoi une manœuvre d’équilibrage des oreilles doit-elle rester douce ?", "Une pression excessive peut blesser l’oreille.", "Elle fait varier la pression de la bouteille.", "Elle augmente le volume du gilet.", "Si l’équilibrage ne passe pas, forcer risque d’endommager l’oreille. Arrête la descente et informe le guide.", "*oreilles"],
      [6, "Tu as équilibré tes oreilles mais tu ressens toujours une aspiration autour des yeux. Pourquoi ?", "Le masque contient un volume d’air à équilibrer séparément.", "Le lestage a augmenté pendant la descente.", "Les oreilles et le masque communiquent directement.", "Équilibrer les oreilles ne remplit pas le masque. À la descente, souffle doucement par le nez dans celui-ci.", "*masque"]
    ],
    "Matériel et équipement": [
      [4, "Tu prépares ton bloc sur un pont qui bouge. Comment évites-tu qu’il tombe ?", "Je l’immobilise avec le dispositif prévu à bord.", "Je le laisse debout contre mon sac.", "Je le pose debout entre deux paires de palmes.", "Une bouteille est lourde et sous pression. Sécurise-la dès que tu la poses, y compris pendant le montage.", "arrimage"],
      [4, "Le bloc glisse dans la sangle du gilet pendant la vérification. Que fais-tu avant de partir ?", "Je refixe le bloc et vérifie sa tenue.", "Je resserre les bretelles du gilet sur mes épaules.", "Je reporte le réglage à la première immersion.", "La sangle doit maintenir la bouteille sur le gilet. Une fixation incertaine peut déplacer le bloc et tirer sur les flexibles.", "fixation"],
      [4, "Comment vérifies-tu que ton détendeur principal te fournit de l’air avant la mise à l’eau ?", "Je respire dessus en surveillant le manomètre.", "Je regarde uniquement la couleur du flexible.", "Je vérifie seulement que l’embout est propre.", "Une pression affichée à l’arrêt ne suffit pas. Si l’air arrive mal ou si l’aiguille chute à chaque inspiration, préviens l’encadrant avant de partir.", "manometre"],
      [4, "Quel contrôle permet de vérifier les deux fonctions du gilet avant l’immersion ?", "Tester le gonflage et l’évacuation de l’air", "Régler les bretelles et fermer la ceinture", "Examiner uniquement les poches de lest", "Tu dois pouvoir ajouter de l’air et en retirer. Repère et teste l’inflateur et les purges avant la mise à l’eau.", "gilet"],
      [4, "Tu passes d’une piscine d’eau douce à la mer avec la même combinaison. Que faut-il revoir ?", "Le lestage avec le moniteur", "La graduation du profondimètre en mètres", "La taille des verres du masque", "L’eau salée porte davantage que l’eau douce. Vérifie le lestage dans les conditions réelles avec ton moniteur.", "*flottabilite"],
      [4, "Tu changes pour une combinaison plus épaisse. Pourquoi refaire un contrôle de lestage ?", "La combinaison peut modifier ma flottabilité.", "Le volume intérieur du bloc change.", "Le détendeur fournit alors un air plus léger.", "Le matériau et l’épaisseur de la combinaison modifient la façon dont tu flottes. Ne recopie pas automatiquement ton ancien lestage.", "*flottabilite"],
      [4, "Un embout prêté présente une déchirure. Quelle est la bonne démarche ?", "Faire remplacer la pièce avant usage", "Le garder pour les plongées peu profondes", "Réserver ce détendeur au secours", "Un équipement défectueux doit être signalé et contrôlé. Un détendeur de secours doit lui aussi être prêt à servir.", "embout"],
      [4, "Quelle précaution prends-tu pour un embout partagé entre plusieurs utilisateurs ?", "Suivre le protocole de nettoyage et de désinfection du club", "Le sécher avec une serviette après chaque prêt", "Le rincer rapidement à l’eau de mer", "Le rinçage retire notamment le sel. La désinfection du matériel partagé demande un protocole adapté au matériel et au produit.", "hygiene"],
      [4, "Pourquoi libérer la pression du circuit après avoir fermé le robinet, avant de démonter le détendeur ?", "Pour ne pas desserrer un raccord encore sous pression", "Pour vider entièrement la bouteille", "Pour évacuer l’air du masque", "De l’air peut rester sous pression dans le détendeur après la fermeture. Suis la procédure de dégréage apprise et ne force pas le raccord.", "*circuit"],
      [4, "À l’essayage, quel critère privilégies-tu pour choisir un masque de plongée ?", "Une jupe adaptée et un nez accessible", "Une sangle très tendue pour garantir l’étanchéité", "Un grand volume intérieur pour élargir le champ de vision", "Le masque doit être confortable et étanche sans serrage excessif. Un nez accessible facilite certaines techniques d’équilibrage.", "masque"]
    ],
    "Communication et signes": [
      [11, "Sous l’eau, ton guide forme un cercle avec le pouce et l’index en te regardant. Tout va bien. Que réponds-tu ?", "Je reproduis le signe OK.", "Je tends le pouce vers le haut.", "Je fais osciller ma main à plat.", "Le signe OK sert à demander et à confirmer que tout va bien. Le pouce vers le haut indique une remontée.", "ok"],
      [11, "Sous l’eau, ton guide te montre le poing fermé, pouce dirigé vers le haut. Quel message envoie-t-il ?", "On remonte.", "Tout va bien.", "On reste à cette profondeur.", "Le pouce indique ici une direction. Si tu es prêt, confirme que tu as compris et suis la remontée du guide.", "monter"],
      [11, "Sous l’eau, que demande le guide avec le pouce dirigé vers le bas ?", "De descendre", "De faire demi-tour", "De signaler la réserve", "Le pouce orienté vers le bas indique la descente. Avant de suivre, signale toute difficulté, notamment aux oreilles.", "descendre"],
      [11, "Tu veux indiquer que quelque chose ne va pas et préciser où tu as mal. Quel signe utilises-tu ?", "La main à plat qui oscille, puis je montre la zone.", "Le pouce et l’index réunis, puis je montre la zone.", "Les deux mains en T, puis je montre la zone.", "Le mouvement de la main à plat annonce une difficulté. Montrer la zone concernée aide ensuite le guide à comprendre.", "gene"],
      [11, "Un équipier fait plusieurs allers-retours avec ses mains devant la poitrine. Quel problème signale-t-il ?", "Un essoufflement", "Une douleur à l’oreille", "Une difficulté à vider son masque", "Reconnais vite le signe d’essoufflement. Alerte le guide et reste auprès de l’équipier pour faciliter l’assistance.", "essoufflement"],
      [11, "Un plongeur croise les bras et se frotte les bras avec les mains. Que veut-il dire ?", "J’ai froid.", "Je suis à mi-pression.", "Je veux descendre.", "Ce geste évoque les frissons. Le froid doit être signalé tôt pour permettre au guide d’adapter la plongée.", "froid"],
      [11, "Lors du briefing, le guide rappelle le signe en T formé avec les deux mains. Que signale ce geste ?", "La mi-pression", "Une panne d’air", "La direction du retour", "Le T indique la mi-pression. Retiens le seuil annoncé par le guide et contrôle régulièrement le manomètre.", "seuil"],
      [11, "Dans le code de communication fédéral, que signifie un poing fermé présenté près de la tête ?", "Je suis sur réserve.", "J’ai une crampe.", "Je suis à mi-pression.", "Ce signe prévient le guide que le seuil de réserve est atteint. Il faut encore de l’air pour le retour et la remontée.", "seuil"],
      [11, "Ton binôme passe sa main à plat devant sa gorge en faisant un va-et-vient. Quel message dois-tu reconnaître ?", "Je n’ai plus d’air.", "J’ai atteint la mi-pression.", "J’ai froid.", "C’est une urgence. Présente aussitôt une source d’air de secours et alerte le guide selon la procédure apprise.", "secours"],
      [11, "Ton guide fait un signe que tu n’as pas compris. Comment éviter un malentendu ?", "Je lui fais répéter le signe avant de confirmer.", "Je réponds OK et j’observe les autres.", "Je choisis le sens qui me paraît le plus probable.", "Une réponse confirme que le message a été compris. Reste en vue du guide et fais clarifier une consigne incertaine.", "incomprehension"]
    ],
    "Gestion de l’air": [
      [4, "Avant de te mettre à l’eau, quel instrument consultes-tu pour connaître la pression de ta bouteille ?", "Le manomètre relié au bloc", "Le profondimètre", "Le compas", "Le manomètre renseigne sur la pression de l’air dans le bloc. Repère-le et vérifie la pression avant de partir.", "manometre"],
      [8, "Avec la même bouteille et le même rythme respiratoire, qu’est-ce qui change quand tu plonges plus profond ?", "Le bloc se vide plus vite.", "Le bloc se vide moins vite.", "La profondeur ne change rien à l’autonomie.", "Le détendeur fournit l’air à la pression ambiante. À volume inspiré égal, chaque respiration en profondeur prélève davantage d’air dans le bloc.", "*consommation"],
      [7, "Tu dois palmer contre un léger courant. Quel effet l’effort peut-il avoir sur ta consommation ?", "Elle augmente si je respire davantage.", "Elle diminue car je progresse moins vite.", "Elle dépend uniquement de la profondeur.", "Le travail musculaire augmente les besoins ventilatoires. Dose l’effort, surveille ton air et signale toute difficulté au guide.", "*effort"],
      [11, "Le guide a demandé de l’avertir à 120 bar. Tu viens d’atteindre cette valeur. Quand l’informes-tu ?", "Maintenant, comme convenu", "À 100 bar, quel que soit le briefing", "Lorsqu’il interrogera le groupe", "Le seuil de cet exemple a été choisi pour la plongée du jour. Signale-le spontanément dès qu’il est atteint.", "seuil"],
      [11, "Ton binôme a encore beaucoup d’air. Comment sais-tu ce qu’il te reste dans ta propre bouteille ?", "Je contrôle régulièrement mon propre manomètre.", "Je me fie à la consommation du binôme.", "Je calcule mon air restant avec le seul temps écoulé.", "Même au sein d’une palanquée, la consommation varie selon les personnes et l’effort. Vérifie ta propre pression.", "manometre"],
      [8, "Quelle habitude aide à mieux gérer ton air en immersion ?", "Me stabiliser et garder une respiration régulière", "Espacer les inspirations en bloquant mon souffle", "Enchaîner de grands coups de palmes pour rester à niveau", "Une bonne stabilisation limite les efforts inutiles. Ne cherche pas à économiser de l’air en retenant ta respiration.", "economie"],
      [13, "Au cours de la plongée, tu constates une baisse de pression beaucoup plus rapide que prévu. Comment réagis-tu ?", "Je montre immédiatement mon manomètre au guide.", "Je modifie seul le trajet pour raccourcir la plongée.", "J’attends que le manomètre atteigne la réserve.", "Une baisse inhabituelle peut modifier l’autonomie disponible. Le guide doit en être informé pour adapter le retour et vérifier la situation.", "baisse"],
      [11, "Quelle différence fais-tu entre être sur réserve et être en panne d’air ?", "Sur réserve, il reste de l’air au seuil convenu. En panne, je ne reçois plus d’air de mon détendeur.", "Les deux signes annoncent que le bloc est vide.", "Les deux signes annoncent la moitié de la pression initiale.", "La réserve sert à anticiper le retour. Une panne exige immédiatement une autre source d’air et le signe d’urgence adapté.", "secours"],
      [8, "Au fil de la plongée, à profondeur et équipement identiques, quel effet a l’air consommé sur ta flottabilité ?", "Le bloc s’allège et j’ai tendance à flotter davantage.", "Le bloc s’alourdit et j’ai tendance à couler.", "La masse de l’air contenu dans le bloc ne change pas.", "L’air a une masse. En consommant une partie de cet air, tu allèges le bloc et tu dois en tenir compte pour rester stable.", "*flottabilite"],
      [11, "Le guide te demande ta pression et tu hésites sur la lecture de ton cadran. Que fais-tu ?", "Je lui montre le cadran.", "Je donne ma dernière valeur connue.", "J’indique la même valeur que mon binôme.", "Une lecture directe permet au guide de disposer d’une information fiable. Demande à revoir la lecture du manomètre avec lui.", "manometre"]
    ],
    "Remontée et désaturation": [
      [12, "Au signal de remontée, quelle allure adoptes-tu avec la palanquée ?", "Je contrôle ma vitesse en suivant le guide.", "Je monte à la vitesse de mes plus grosses bulles.", "Je cherche à atteindre la surface avant le groupe.", "Contrôle ta vitesse tout au long de la remontée. Reste au contact du guide et signale toute difficulté à suivre ses consignes.", "vitesse"],
      [12, "Ton gilet contient de l’air. Pourquoi peux-tu accélérer sans palmer pendant la remontée ?", "L’air du gilet se dilate et me porte davantage.", "La pression ambiante augmente à la remontée.", "La bouteille se remplit à la remontée.", "En montant, l’air du gilet prend plus de place. Anticipe en utilisant les purges comme tu l’as appris avec ton moniteur.", "*dilatation"],
      [12, "Ton ordinateur signale une vitesse de remontée excessive. Quelle est ta priorité ?", "Maîtriser ma vitesse et avertir le guide immédiatement", "Attendre la surface pour lire l’alerte", "Suivre les bulles les plus rapides", "Une alerte de vitesse demande une réaction immédiate. Garde une respiration libre et applique avec le guide la procédure adaptée.", "alerte"],
      [12, "Comment vérifies-tu que tu tiens la bonne profondeur pendant un palier en pleine eau ?", "Je surveille la profondeur affichée et j’ajuste ma flottabilité.", "Je vérifie seulement mon temps de plongée.", "Je garde les yeux sur le fond sans autre contrôle.", "Sans support fixe, une petite variation peut passer inaperçue. Utilise tes instruments et garde le contact avec ton guide.", "palier"],
      [12, "Ton ordinateur indique encore un palier obligatoire alors que celui de ton binôme est terminé. Que fais-tu ?", "Je montre mon écran au guide et respecte le palier requis.", "Je me fie au premier ordinateur qui autorise la sortie.", "Je fais la moyenne des deux durées.", "Les profils et les instruments peuvent différer. Le guide a besoin de connaître les contraintes de chacun pour organiser la remontée.", "palier"],
      [12, "Pourquoi fais-tu un tour d’horizon en approchant de la surface ?", "Pour repérer les obstacles, les bateaux et les autres plongeurs", "Pour calculer la quantité d’air consommée", "Pour déterminer le temps restant sans palier", "Regarde autour de toi et au-dessus de toi. Ce contrôle aide à choisir une zone de sortie dégagée avec le guide.", "horizon"],
      [12, "Une fois en surface, comment assures-tu ta flottabilité sans t’épuiser ?", "Je gonfle suffisamment mon gilet pour flotter confortablement.", "Je maintiens un palmage rapide en continu.", "Je garde le gilet vide en attendant le bateau.", "Une flottabilité positive aide à maintenir les voies respiratoires hors de l’eau et permet de communiquer avec moins d’effort.", "surface"],
      [14, "En plongée à l’air, quel gaz s’accumule sous pression dans les tissus et doit être éliminé progressivement ?", "L’azote", "La vapeur d’eau", "Le dioxyde de carbone", "Sous pression, davantage d’azote peut se dissoudre dans les tissus. Il s’élimine progressivement pendant et après la remontée.", "*azote"],
      [14, "Sur ton ordinateur, que représente le temps restant sans palier obligatoire à la profondeur actuelle ?", "Une estimation du temps avant qu’un palier obligatoire soit nécessaire", "Le temps qu’il me reste avant d’atteindre la réserve d’air", "Le temps nécessaire pour rejoindre le bateau", "Cette estimation varie avec le profil de plongée. Elle ne renseigne pas sur ta réserve d’air et ne remplace pas les consignes du guide.", "*limite"],
      [14, "Pourquoi respecte-t-on la vitesse de remontée et les paliers imposés ?", "Pour laisser le temps à l’azote de s’éliminer et réduire le risque d’accident", "Pour que l’air restant dans la bouteille retrouve sa pression initiale", "Pour éviter tout changement de température", "Une diminution trop rapide de la pression peut favoriser la formation de bulles dans l’organisme. Le respect des procédures réduit le risque sans l’annuler.", "*azote"]
    ],
    "Vie en palanquée": [
      [13, "Tu n’as pas entendu la consigne en cas de perte du groupe. Quand demandes-tu une précision ?", "Avant la mise à l’eau", "Au premier changement de profondeur", "Une fois revenu au bateau", "La procédure de séparation se prépare au briefing. Chacun doit savoir comment réagir avant de s’immerger.", "perte"],
      [7, "En exploration, où te places-tu par rapport à ton guide ?", "À proximité, à la profondeur qu’il indique", "Plus bas que lui pour mieux voir le fond", "Loin devant pour lui montrer le trajet", "En restant proche du guide et à la profondeur prévue, tu peux suivre ses signes et bénéficier rapidement d’une aide.", "groupe"],
      [11, "La visibilité diminue. Comment maintiens-tu la communication avec tes équipiers ?", "Je me rapproche selon les consignes et je vérifie le contact visuel.", "Je conserve la même distance même si je ne vois plus les signes.", "Je me fie au bruit des bulles pour suivre le groupe.", "La distance utile dépend de la visibilité. Reste assez près pour échanger des signes sans gêner les mouvements des autres.", "visibilite"],
      [7, "Un équipier peine à suivre le groupe. Comment l’aides-tu ?", "Je préviens le guide et reste proche de l’équipier.", "J’accélère pour ne pas retarder la sortie.", "Je lui propose de rentrer seul par le même trajet.", "L’allure doit rester adaptée au groupe. Signaler tôt une difficulté aide le guide à prévenir la fatigue et la séparation.", "entraide"],
      [13, "Après la recherche brève prévue au briefing, ta palanquée reste introuvable. Que fais-tu ?", "Je remonte selon la procédure du briefing.", "Je poursuis seul le parcours prévu au fond.", "Je prolonge la recherche jusqu’à la réserve.", "Évite de prolonger l’isolement. Pour revenir en surface, contrôle ta vitesse, ta respiration et les éventuels paliers selon la procédure apprise.", "perte"],
      [12, "Tu as rejoint la surface après avoir perdu le groupe. Quelle action permet au support de plongée de te repérer ?", "Assurer ma flottabilité et me signaler selon le briefing", "Redescendre aussitôt au dernier point de contact", "Rester silencieux en attendant que les autres me trouvent", "Rends-toi visible et signale ta présence après avoir assuré ta flottabilité. Ne repars pas seul sous l’eau.", "surface"],
      [10, "Tu t’arrêtes pour observer un animal et le guide commence à s’éloigner. Que privilégies-tu ?", "Je reste avec le groupe.", "Je reste photographier l’animal puis je chercherai le groupe.", "Je demande à mon binôme de continuer sans moi.", "Une observation peut vite détourner ton attention. Vérifie souvent la position du guide et de ton binôme.", "observation"],
      [6, "En surface, tu es prêt à descendre mais ton binôme règle encore son masque. Que fais-tu ?", "J’attends avec le groupe que le guide donne le départ.", "Je descends seul au premier repère.", "Je commence à descendre dès que le bateau s’éloigne.", "Le départ est coordonné. Le guide doit savoir que tout le monde est prêt avant d’engager l’immersion.", "depart"],
      [4, "Avant la plongée, pourquoi regardez-vous chacun où se trouve le détendeur de secours de l’autre ?", "Pour pouvoir le trouver rapidement en cas de besoin", "Pour vérifier que vos bouteilles sont de la même taille", "Pour choisir qui descendra en premier", "L’équipement peut varier d’un plongeur à l’autre. Repérer le matériel de son équipier facilite une intervention rapide.", "secours"],
      [11, "Tu souhaites interrompre l’exploration alors que le reste du groupe semble à l’aise. Comment procèdes-tu ?", "Je demande le retour au guide.", "Je quitte discrètement le groupe avec mon binôme.", "J’attends que quelqu’un d’autre demande à remonter.", "Tu peux demander à mettre fin à la plongée. Communique ta décision pour que le guide coordonne la remontée de la palanquée.", "fin"]
    ],
    "Milieu et environnement": [
      [10, "Tu veux regarder de près une petite anémone. Comment t’installes-tu ?", "Je me stabilise à distance sans prendre appui.", "Je pose mes genoux juste à côté.", "Je tiens le support sur lequel elle vit.", "Une bonne stabilisation permet d’observer sans écraser d’organismes ni abîmer leur support.", "stabilisation"],
      [10, "Tes palmes soulèvent un nuage de sable près du fond. Que peux-tu améliorer ?", "Ma distance au fond et l’amplitude de mes battements", "La puissance de mes battements vers le bas", "Le serrage de mon masque", "Le sable soulevé réduit la visibilité et peut recouvrir des organismes. Reprends une position équilibrée à bonne distance du fond.", "palmage"],
      [10, "Un poisson se réfugie dans une faille à ton approche. Quelle attitude adoptes-tu ?", "Je le laisse tranquille et garde mes distances.", "Je dirige un jet de bulles dans la faille.", "Je bloque l’autre sortie pour mieux l’observer.", "Un animal qui se cache cherche un abri. Respecte son comportement et laisse-lui toujours une voie de fuite.", "observation"],
      [10, "Tu aperçois un beau coquillage qui semble vide. Que préconise une plongée responsable ?", "L’observer sur place", "Le prélever s’il semble inoccupé", "Le déplacer vers un endroit plus visible", "Même une coquille apparemment vide peut servir d’abri. Observe le milieu sans prélever de souvenir.", "prelevement"],
      [10, "Un ami veut apporter de la nourriture pour attirer les poissons. Que lui proposes-tu ?", "Observer leurs comportements naturels sans les nourrir", "Distribuer de petites portions uniquement", "Réserver le nourrissage aux gros poissons", "Nourrir les animaux modifie leurs habitudes et peut provoquer des comportements inattendus. Laisse-les chercher leur nourriture.", "nourrissage"],
      [10, "Avant d’explorer un site inconnu, comment anticiper les risques liés aux espèces locales ?", "Demander au guide quelles espèces observer à distance et quels contacts éviter", "Se fier seulement à la couleur des animaux", "Considérer les espèces immobiles comme inoffensives", "Certaines espèces sont fragiles, urticantes ou venimeuses. Le briefing aide à connaître les risques locaux et à garder ses distances.", "especes"],
      [14, "À travers un masque à vitre plane, comment un objet immergé peut-il t’apparaître ?", "Plus proche et plus grand", "Plus loin et plus petit", "Toujours à sa taille et à sa distance réelles", "Le passage de la lumière entre l’eau et l’air du masque modifie la perception. Garde une marge autour des obstacles.", "*vision"],
      [14, "Pourquoi un objet rouge paraît-il plus terne en profondeur, en lumière naturelle ?", "L’eau absorbe rapidement la lumière rouge.", "La pression décolore instantanément le matériau.", "L’air du masque filtre uniquement le rouge.", "Les couleurs ne pénètrent pas toutes aussi loin dans l’eau. Une lampe proche peut faire réapparaître les teintes rouges.", "*couleurs"],
      [14, "Tu entends un moteur sous l’eau. Pourquoi ne peux-tu pas te fier uniquement à ton oreille ?", "La direction du son est difficile à localiser sous l’eau.", "Le son vient toujours de la verticale.", "Le bruit d’un moteur indique forcément qu’il s’éloigne.", "Sous l’eau, nos repères auditifs changent. Suis ton guide et contrôle visuellement la zone avant de faire surface.", "*audition"],
      [10, "Un flexible traîne sur le relief pendant que tu nages. Quelle correction protège le milieu ?", "Le fixer près du gilet en le gardant accessible", "Le laisser toucher le fond pour connaître ma hauteur", "Le coincer sous un rocher pendant l’observation", "Un accessoire qui pend peut s’accrocher ou casser des organismes. Range-le sans gêner l’accès au matériel de sécurité.", "flexible"]
    ],
    "Prérogatives et formation N1": [
      [3, "Pour un adulte certifié Niveau 1 en exploration encadrée dans le cadre fédéral français, que signifie PE20 ?", "Plongeur encadré jusqu’à 20 mètres", "Plongeur autonome jusqu’à 20 mètres", "Plongeur encadré ayant réalisé 20 plongées", "Le Niveau 1 permet d’explorer jusqu’à 20 m avec un guide. La profondeur effective peut être inférieure selon les conditions et les consignes.", "pe20"],
      [3, "Deux adultes titulaires uniquement du Niveau 1 veulent plonger ensemble sans guide à 6 m en exploration en club. Leurs brevets suffisent-ils ?", "Non, le Niveau 1 seul ne donne pas l’autonomie.", "Oui, dès que le fond est visible.", "Oui, si tous deux ont un ordinateur.", "Le Niveau 1 correspond à une aptitude de plongeur encadré. Ni la faible profondeur ni l’équipement ne donnent à eux seuls une aptitude à l’autonomie.", "autonomie"],
      [3, "Qui assure l’organisation de la plongée sur le site dans le cadre présenté par le MFT Niveau 1 ?", "Le directeur de plongée", "Le plongeur qui connaît le mieux le site", "Le dernier plongeur à entrer dans l’eau", "Le directeur de plongée organise la sécurité de l’activité. Le guide de palanquée conduit le groupe auquel tu participes.", "directeur"],
      [3, "Dans l’eau, qui conduit l’exploration de ta palanquée de plongeurs Niveau 1 ?", "Le guide de palanquée", "Le plongeur qui possède le plus gros bloc", "Le pilote du bateau resté à bord", "Le guide conduit la plongée dans le cadre fixé par le directeur de plongée. Reste attentif à ses consignes.", "guide"],
      [14, "Ton guide fixe une limite à 12 m alors que tu es qualifié PE20. Quelle profondeur maximale respectes-tu aujourd’hui ?", "12 m", "20 m", "La profondeur atteinte par la palanquée précédente", "La qualification donne un plafond de pratique. La consigne plus restrictive du jour s’applique à ta plongée.", "profondeur"],
      [3, "Quel document médical est demandé pour entrer en formation Niveau 1 FFESSM ?", "Un certificat d’absence de contre-indication conforme aux règles fédérales", "Une copie de ma carte de niveau", "Une attestation d’assurance du bateau", "Le certificat d’absence de contre-indication, souvent appelé CACI, fait partie des conditions d’accès. Vérifie sa conformité avec ton club.", "certificat"],
      [3, "Quelle est la première immersion avec bouteille prévue pour un débutant qui n’en a encore jamais fait ?", "Un baptême de plongée", "Une validation de remontée assistée", "Une exploration autonome", "Le baptême est la première immersion en scaphandre s’il n’a pas déjà été réalisé. La découverte de la profondeur se fait ensuite progressivement.", "bapteme"],
      [3, "Le N1 t’a été délivré en milieu artificiel. Que dois-tu faire dans les douze mois suivant la certification ?", "Faire attester au moins quatre plongées en milieu naturel dans mon carnet", "Refaire quatre séances en piscine uniquement", "Repousser la première plongée en milieu naturel d’un an", "Le MFT prévoit au moins quatre plongées en milieu naturel attestées dans le carnet dans ce délai pour un brevet délivré en milieu artificiel.", "carnet"],
      [14, "Pourquoi remplir ton carnet de plongée numérique après une sortie ?", "Pour conserver les paramètres et la trace de mon expérience", "Pour obtenir automatiquement une aptitude à l’autonomie", "Pour remplacer le certificat médical", "Note notamment la date, le site, la profondeur maximale et la durée. Le carnet permet de retrouver tes expériences et de les partager avec l’encadrant.", "carnet"],
      [15, "Tu réussis toutes les questions de Monibulle. Comment tes compétences de Niveau 1 sont-elles validées ?", "Par l’encadrant en contrôle continu, avec la théorie à l’oral en situation", "Par le score du quiz une fois les 100 questions vues", "Par un examen écrit fédéral obligatoire en fin de parcours", "Le quiz sert à réviser. L’encadrant observe les gestes et vérifie les connaissances en situation. Toutes les compétences doivent être acquises.", "validation"]
    ],
    "Gestes techniques": [
      [8, "De l’eau entre dans ton masque. Tu as le détendeur en bouche. Par où continues-tu à inspirer ?", "Par la bouche sur le détendeur", "Par le nez dans le masque", "Par la bouche après avoir retiré le détendeur", "Le détendeur continue à fournir de l’air, même quand le masque contient de l’eau. Garde une respiration calme et ta profondeur.", "masque"],
      [8, "Pendant un vidage de masque avec ton moniteur, comment chasses-tu l’eau du masque ?", "Je souffle par le nez dans le masque.", "Je souffle uniquement par la bouche dans le détendeur.", "Je presse le bouton de surpression du détendeur.", "L’air que tu envoies par le nez prend la place de l’eau et la pousse vers le bas de la jupe du masque.", "masque"],
      [8, "Pendant un exercice encadré de reprise d’embout, deux techniques permettent de vider le détendeur remis en bouche. Lesquelles ?", "Expirer dans l’embout ou utiliser brièvement le bouton de surpression", "Inspirer dans l’embout ou purger le gilet", "Expirer par le nez ou appuyer sur le masque", "Chasse l’eau du deuxième étage avant d’inspirer. Les deux méthodes se travaillent avec ton moniteur.", "embout"],
      [8, "En surface, de l’eau a rempli ton tuba et tu n’as plus assez d’air pour le vider en soufflant. Comment reprends-tu ta respiration ?", "Je sors la bouche de l’eau et retire le tuba pour respirer.", "Je tente une grande inspiration par le tube plein.", "Je plonge la tête plus profondément.", "Mets les voies respiratoires hors de l’eau avant d’inspirer. Retrouve une respiration calme et signale toute difficulté.", "tuba"],
      [6, "Quelle différence distingue les immersions en canard et en phoque ?", "Le canard se fait tête en premier, le phoque pieds en premier.", "Les deux commencent tête en premier.", "Le phoque se pratique uniquement depuis un bateau.", "Le canard commence par une bascule du buste. Le phoque permet de descendre verticalement, pieds vers le bas. Suis la technique demandée.", "immersion"],
      [9, "À profondeur stable, quel effet a une inspiration un peu plus ample, sans bloquer la respiration ?", "Une tendance à monter", "Une tendance à descendre", "Une diminution du volume des poumons", "Les poumons prennent un peu plus de volume, ce qui augmente la flottabilité. Le poumon-ballast permet de petits ajustements en continuant à respirer.", "*flottabilite"],
      [9, "Quel dispositif utilises-tu pour retirer une partie de l’air du gilet ?", "Une purge adaptée à ma position", "Le bouton de gonflage du gilet", "Le bouton de surpression du détendeur", "L’air se rassemble dans la partie haute du gilet. Choisis avec ton moniteur la purge appropriée à ta position et dose son action.", "gilet"],
      [9, "À l’arrêt, tu gardes la même profondeur sans palmer et en respirant calmement. Quelle est ta flottabilité moyenne ?", "Neutre", "Fortement positive", "Fortement négative", "À l’équilibre, tu n’as pas de tendance durable à monter ou à descendre. Ta respiration peut produire de petits mouvements autour de cette position.", "*flottabilite"],
      [7, "Pendant une nage de surface au Niveau 1, quel critère prime ?", "Un déplacement efficace sans essoufflement", "Un temps inférieur à celui des autres", "Un rythme de palmage identique pour tout le groupe", "Cherche un geste régulier et économique. L’évaluation privilégie l’efficacité et la maîtrise de l’effort plutôt que le chronomètre.", "palmage"],
      [12, "Pour l’exercice spécifique de remontée en expiration contrôlée du N1, que recherches-tu avec ton moniteur ?", "Une expiration continue, embout en bouche, à vitesse maîtrisée", "Un record de durée sans respirer", "Une remontée la plus rapide possible", "Cet exercice encadré débute à 6 m au maximum après une inspiration normale. Laisse sortir l’air sans précipitation. En remontée courante, respire normalement sans bloquer.", "poumons"]
    ],
  };

  const icone = d => '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
  const bouclier = icone('M12 2 3.5 5.5V11c0 5 4 9 8.5 11 4.5-2 8.5-6 8.5-11V5.5Z M8 12l3 3 5-6');
  const externe = icone('M6 18 18 6 M7 6h11v11');
  const mft = 'https://api.ffessm.fr/V1/Commissions/ManuelFormationList/Download/ccafd736-20f8-476e-808d-c311c69dd485';
  const lien = (url,t) => '<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+t+externe+'</a>';
  const bouton = (action,libelle) => '<button type="button" class="sn-action" data-sn="'+action+'">'+libelle+'</button>';

  function accueil(){
    return `<section class="sn-bloc" aria-label="Sécurité en plongée Niveau 1">
      <div class="sn-entete">
        <details class="sn-regles">
          <summary>${bouclier}<span>Les 10 règles d’or du plongeur</span>${icone('M6 9l6 6 6-6')}</summary>
          <ol>${regles.map(([titre,texte])=>`<li><strong>${titre}</strong><p>${texte}</p></li>`).join('')}</ol>
          <p class="sn-note">Ces rappels complètent les consignes de ton moniteur. Travaille les gestes dans l’eau avec lui.</p>
        </details>
        <div class="sn-modes">
          ${window.theorieN1?bouton('fiches','Fiches de théorie <span>8 fiches</span>'):''}
          ${bouton('quiz','Quiz Niveau 1 <span>10 questions</span>')}
        </div>
      </div>
      <div class="sn-cours" hidden></div>
      <div class="sn-jeu" hidden></div>
      <div class="sn-liens" role="group" aria-label="Manuel de formation technique de la FFESSM">
        ${lien(mft,'MFT Niveau 1 · PDF')}
        ${lien('https://mft.ffessm.fr/','MFT complet FFESSM')}
      </div>
    </section>`;
  }
  function rappel(id){
    const texte = rappels[id] || 'Travaille ce geste avec ton moniteur et signale immédiatement toute difficulté.';
    return `<aside class="sn-rappel"><strong>${bouclier} Le réflexe sécurité</strong><p>${texte}</p></aside>`;
  }

  function melanger(liste){
    const copie = [...liste];
    for(let i=copie.length-1;i>0;i--){
      const j = Math.floor(Math.random()*(i+1));
      [copie[i],copie[j]] = [copie[j],copie[i]];
    }
    return copie;
  }

  // La dernière colonne de chaque question précise la notion abordée.
  // Le préfixe * désigne les questions de physique ou de physiologie.
  const themes = Object.keys(banque);
  const notions = Object.values(banque).map(lignes=>lignes.map(ligne=>({
    theorie:ligne[6].startsWith('*'), sujet:ligne[6].replace(/^\*/,'')
  })));
  const indices = themes.map((_,i)=>i);
  function serieValide(ids){
    if(!Array.isArray(ids)||ids.length!==10||!ids.every(i=>indices.includes(i)))return false;
    const items=ids.map((i,t)=>notions[t][i]);
    const n=items.filter(x=>x.theorie).length;
    return n>=2 && n<=3 && new Set(items.map(x=>x.sujet)).size===10;
  }
  // Chaque thème distribue ses dix questions entre dix parties.
  // Les 21 sujets théoriques tournent sur les dix parties, deux ou trois par partie.
  function cycle(){
    const lignes=indices.map(()=>[]);
    const sujets=indices.map(()=>new Set());
    let compteur=0;
    for(const t of melanger(indices)){
      const repartition=indices.map(()=>false);
      for(const q of notions[t])if(q.theorie)repartition[compteur++%10]=true;
      const candidats=notions[t].map(q=>melanger(indices.filter(k=>
        repartition[k]===q.theorie && !sujets[k].has(q.sujet))));
      // Si une place est occupée, essayer de replacer sa question ailleurs.
      const places=[];
      function placer(i,visites){
        for(const k of candidats[i]){
          if(visites.has(k))continue;
          visites.add(k);
          if(places[k]===undefined || placer(places[k],visites)){
            places[k]=i;
            return true;
          }
        }
        return false;
      }
      if(!melanger(indices).every(i=>placer(i,new Set())))return null;
      places.forEach((i,k)=>{
        lignes[k][t]=i;
        sujets[k].add(notions[t][i].sujet);
      });
    }
    return melanger(lignes);
  }

  // Les indices seuls restent sur cet appareil, sans score, profil ni réponse.
  const cle='monibulle-quiz-n1-cycle-v2';
  let memoire, stockage=true;
  function historique(){
    let h=memoire;
    if(stockage){
      try{h=JSON.parse(localStorage.getItem(cle))}catch{}
    }
    if(!Array.isArray(h?.plan)||h.plan.length!==10||!h.plan.every(serieValide)
      ||!Number.isInteger(h.prochain)||h.prochain<1||h.prochain>10
      ||!indices.every(t=>new Set(h.plan.map(ids=>ids[t])).size===10))return null;
    return h;
  }
  // Solution de repli, contrôlée dans les tests avec la même banque.
  const secours=[[1,7,5,0,6,3,5,9,4,2],[4,4,7,1,2,8,1,1,6,6],[9,1,4,9,5,4,9,2,7,9],[0,2,0,8,9,7,0,8,1,1],[8,3,9,2,0,0,7,6,2,5],[5,5,2,4,3,9,6,7,9,0],[2,9,6,3,8,2,3,3,0,4],[3,8,3,7,1,1,4,5,5,3],[7,6,1,6,4,6,8,0,8,7],[6,0,8,5,7,5,2,4,3,8]];
  function nouveauCycle(avant){
    const dernier=avant?.plan[9];
    for(let essai=0;essai<50;essai++){
      const plan=cycle();
      if(!plan)continue;
      const debut=plan.findIndex(ids=>!dernier||ids.every((i,t)=>i!==dernier[t]));
      if(debut<0)continue;
      [plan[0],plan[debut]]=[plan[debut],plan[0]];
      return plan;
    }
    // Si le générateur aléatoire se répète, permuter des séries déjà équilibrées.
    if(avant)return [...melanger(avant.plan.slice(0,9)),dernier];
    return melanger(secours);
  }
  function tirage(){
    let h=historique();
    if(!h||h.prochain===10)h={plan:nouveauCycle(h),prochain:0};
    const ids=h.plan[h.prochain++];
    memoire=h;
    try{localStorage.setItem(cle,JSON.stringify(h))}catch{stockage=false}
    return melanger(ids.map((i,t)=>{
      const theme=themes[t];
      const [page,intitule,bonne,a,b,explication]=banque[theme][i];
      return {theme,page,intitule,bonne,choix:melanger([bonne,a,b]),explication};
    }));
  }

  const parties = new WeakMap();
  function afficher(jeu,html){
    jeu.innerHTML = html;
    const titre = jeu.querySelector('[tabindex]');
    titre.focus({preventScroll:true});
    titre.scrollIntoView({block:'start'});
  }
  function question(jeu,p){
    const i=p.reponses.length, total=p.serie.length;
    const {intitule,choix,theme}=p.serie[i];
    p.etape='question';
    afficher(jeu,`<div class="sn-ligne"><strong>Question ${i+1} sur ${total}</strong>${bouton('fin','Quitter')}</div>
      <progress value="${i+1}" max="${total}" aria-label="Position dans le quiz"></progress>
      <p class="sn-theme">${theme}</p>
      <h2 tabindex="-1">${intitule}</h2>
      <div class="sn-choix">${choix.map((c,k)=>bouton(k,'<span>'+String.fromCharCode(65+k)+'</span>'+c)).join('')}</div>
      <p class="sn-note">10 questions, une par thème. Aucun score enregistré.</p>`);
  }
  function correction(q){
    return `<div class="sn-correction"><strong>${q.bonne}</strong><p>${q.explication}</p>
      ${lien(mft+'#page='+q.page,'MFT Niveau 1 · p. '+q.page)}</div>`;
  }
  function bilan(jeu,p){
    p.etape='bilan';
    const erreurs = p.serie.filter((q,i)=>p.reponses[i]!==q.bonne);
    const total=p.serie.length;
    const revoir=Object.keys(banque).map(theme=>{
      const questions=erreurs.filter(q=>q.theme===theme);
      if(!questions.length)return '';
      return `<details class="sn-revoir"><summary>${theme} · ${questions.length} à revoir</summary>
        ${questions.map(q=>`<p>${q.intitule}</p>${correction(q)}`).join('')}</details>`;
    }).join('');
    afficher(jeu,`<h2 tabindex="-1">Ton résultat · ${total-erreurs.length} / ${total}</h2>
      <p>${erreurs.length?'Revois les corrections par thème avec ton moniteur.':'Bravo, tu as trouvé toutes les bonnes réponses !'}</p>
      <p class="sn-note">Seul ton moniteur valide tes compétences en plongée.</p>
      <div class="sn-suite">${bouton('quiz','Nouveau quiz · 10 questions')}${bouton('fin','Revenir aux leçons')}</div>
      ${revoir}`);
  }
  document.addEventListener('click',ev=>{
    const b = ev.target.closest?.('button[data-sn], .th-figure [data-lecture]');
    const bloc = b?.closest('.sn-bloc');
    if(!bloc || b.disabled) return;
    const jeu = bloc.querySelector('.sn-jeu');
    const modes = bloc.querySelector('.sn-modes');
    const action = b.dataset.sn ?? 'lecture-'+b.dataset.lecture;
    const p = parties.get(jeu);
    const cours=bloc.querySelector('.sn-cours');
    if(action==='retour'){
      cours.hidden=true;
      cours.replaceChildren();
      modes.hidden=false;
      modes.querySelector('[data-sn="fiches"]').focus();
      return;
    }
    if(window.theorieN1 && (action==='fiches'||/^fiche-[0-7]$/.test(action))){
      bloc.querySelector('.sn-regles').open=false;
      modes.hidden=true;
      cours.hidden=false;
      afficher(cours,action==='fiches'?window.theorieN1.menu():window.theorieN1.fiche(Number(action.slice(-1)),mft));
      return;
    }
    if(/^(metres|azote|charge|lecture)-/.test(action)){
      window.theorieN1.illustrer(cours,action);
      return;
    }
    if(action==='fin'){
      parties.delete(jeu);
      jeu.replaceChildren();
      jeu.hidden=true;
      modes.hidden=false;
      modes.querySelector('[data-sn="quiz"]').focus();
      return;
    }
    if(action==='quiz'){
      bloc.querySelector('.sn-regles').open=false;
      modes.hidden=true;
      jeu.hidden=false;
      const partie={serie:tirage(),reponses:[]};
      parties.set(jeu,partie);
      return question(jeu,partie);
    }
    if(!p)return;
    const total=p.serie.length;
    if(action==='suite' && p.etape==='correction'){
      return p.reponses.length===total?bilan(jeu,p):question(jeu,p);
    }
    if(p.etape!=='question'||!/^[012]$/.test(action))return;
    const q = p.serie[p.reponses.length];
    const rep = q.choix[Number(action)];
    const juste = rep===q.bonne;
    p.reponses.push(rep);
    p.etape='correction';
    afficher(jeu,`<div class="sn-ligne"><strong>Correction · ${p.reponses.length} / ${total}</strong>${bouton('fin','Quitter')}</div>
      <h2 tabindex="-1">${juste?'Bonne réponse !':'À retenir'}</h2>
      <p>${q.intitule}</p>
      ${juste?'':'<p class="sn-erreur">Ta réponse est incorrecte. Tu as choisi « '+rep+' »</p>'}
      ${correction(q)}
      ${bouton('suite',p.reponses.length===total?'Voir mon résultat':'Question suivante')}`);
  });
  return {accueil,rappel};
})();
