/* ===== Les fiches du club =====
   Une fiche par thème de séance. Elles viennent des cours de la formation initiateur du club, réécrites avec nos mots.
   L'assistant s'appuie dessus pour proposer une séance : ce qui touche à la sécurité vient d'ici, pas de l'IA.
   Chaque fiche doit être relue et validée par un moniteur du club avant d'être ajoutée ou modifiée. */
const FICHES=[
  {id:"vdm",titre:"Vidage de masque",comp:"c5",
    objectif:"Vider son masque sous l'eau, sans remonter et sans stress, en gardant les yeux ouverts.",
    pourquoi:[
      "Sécurité. De l'eau dans le masque ne doit provoquer ni panique ni remontée précipitée.",
      "Confort. L'élève retrouve une vision nette sans quitter sa palanquée.",
      "C'est attendu pour le Niveau 1, sur un fond de 3 à 5 mètres."],
    prerequis:[
      "Utiliser palmes, masque et tuba.",
      "Lâcher et reprendre son embout.",
      "Remonter en expirant, sans bloquer sa respiration.",
      "Respirer par la bouche avec le nez dans l'eau, avec puis sans masque."],
    technique:[
      "Laisser entrer un peu d'eau dans le masque.",
      "Appuyer la paume sur le haut du masque, au-dessus du nez. Autre prise possible, tenir le masque sur les côtés entre le pouce et l'index. Dans les deux cas, le haut du masque reste plaqué sur le front.",
      "Inspirer par la bouche.",
      "Souffler par le nez, en continu et avec énergie, en levant la tête d'environ 45 degrés.",
      "Relâcher le masque avant la fin de l'expiration."],
    progression:[
      "Masque à moitié rempli, puis rempli entièrement.",
      "Masque gardé sur le visage, puis retiré et remis.",
      "En surface, puis à 1 mètre, puis à 3 mètres.",
      "À l'arrêt, puis en déplacement.",
      "L'élève remplit lui-même son masque. En fin de progression, c'est le moniteur qui le remplit."],
    criteres:[
      "Le masque est vidé en moins de trois expirations.",
      "L'élève respire normalement avant de vider, sans précipitation.",
      "Les yeux restent ouverts.",
      "L'élève ne change pas de profondeur pendant l'exercice."],
    securite:[
      "À la descente, équilibrer les oreilles et le masque.",
      "À la remontée, ne jamais bloquer sa respiration, remonter moins vite que ses petites bulles, faire un tour d'horizon avant la surface.",
      "Au début, le moniteur tient l'élève par une sangle, prêt à l'aider.",
      "Rappeler les signes avant la mise à l'eau, dont « ça ne va pas », « on monte » et « fin d'exercice »."],
    fautes:[
      ["Souffler par la bouche","Le masque ne se vide pas. Reprendre la respiration par la bouche avec le nez dans l'eau."],
      ["Souffler trop faiblement ou par à-coups","Le masque ne se vide qu'en partie. Demander une expiration longue et continue."],
      ["Lever la tête trop tôt, avant de souffler","L'eau entre dans le nez et bloque l'expiration. Commencer à souffler, puis lever la tête."],
      ["Garder le masque décollé en fin d'expiration","L'eau revient dans le masque. Relâcher avant la fin du souffle."],
      ["Fermer les yeux","L'élève risque de perdre sa palanquée. Lui demander de regarder le moniteur pendant tout l'exercice."]],
    suite:"Plusieurs séances sont souvent nécessaires. Montrer les deux prises du masque et laisser l'élève choisir. Une fois le geste acquis en scaphandre, il peut être repris en apnée lors d'une autre séance."},

  {id:"gilet",titre:"Découverte du gilet",comp:"c6",
    objectif:"Connaître le fonctionnement de son gilet et se stabiliser à quelques dizaines de centimètres du fond, en l'associant au poumon-ballast.",
    pourquoi:[
      "En surface, le gilet sert de bouée. Il économise les forces et sécurise un plongeur fatigué.",
      "En plongée, il permet de régler sa flottabilité et de moins se fatiguer.",
      "Sécurité. Bien le maîtriser est indispensable pour respecter la vitesse de remontée."],
    prerequis:[
      "Poumon-ballast.",
      "S'équiper, se mettre à l'eau, s'immerger, se déséquiper.",
      "Vidage de masque, lâcher et reprise d'embout, signes."],
    technique:[
      "Présenter le gilet au bord du bassin, avec ses sangles, sa ceinture et ses bretelles.",
      "Le gonflage se fait au direct system, par petites pressions successives. Un gonflage trop franc fait remonter trop vite.",
      "Les purges, lente et rapides, haute et basse. Montrer laquelle utiliser selon la position.",
      "Faire sentir le temps de réaction du gilet, qui n'agit pas tout de suite après un gonflage ou une purge."],
    progression:[
      "Au bord, choisir un gilet à sa taille, le fixer sur le bloc et vérifier la fixation en soulevant la bouteille par le gilet.",
      "Toujours au sec, manipuler le gonflage et les purges.",
      "Mise à l'eau, immersion, regroupement au fond face au moniteur.",
      "Démonstration du moniteur, allongé, assis ou vertical. Monter et descendre de quelques centimètres, puis d'un mètre, puis se stabiliser.",
      "L'élève reproduit, d'abord à l'arrêt.",
      "Se déplacer stabilisé à 50 centimètres du fond, en suivant la profondeur du moniteur sans toucher le fond.",
      "Retour en surface en contrôlant sa vitesse de remontée."],
    criteres:[
      "L'élève ne confond pas le gonflage et la purge.",
      "Il dose ses pressions et attend l'effet avant de corriger.",
      "Il reste stable près du fond sans le toucher et sans remonter."],
    securite:[
      "À la descente, équilibrer les oreilles et le masque.",
      "À la remontée, ne jamais bloquer sa respiration.",
      "Délimiter la zone de travail, par exemple avec une ligne d'eau.",
      "Faire dégonfler complètement le gilet entre deux exercices.",
      "Le moniteur reste tout près de l'élève qui réalise l'exercice, à sa hauteur, prêt à purger son gilet en cas de remontée rapide."],
    fautes:[
      ["Confondre la purge et le gonflage","L'effet est l'inverse de celui attendu. Refaire manipuler à sec, en nommant chaque bouton."],
      ["Gonfler par longues pressions","L'élève décolle et remonte. Revenir à de toutes petites pressions, une à la fois."],
      ["Mal doser les purges","L'élève retombe au fond. Purger peu et attendre l'effet."],
      ["Gilet trop petit ou trop serré","L'élève est gêné pour respirer et le gilet manque de volume. Changer de taille avant la mise à l'eau."]],
    suite:"La séance suivante perfectionne l'usage du gilet. Si le temps manque, garder la mise à l'eau pour la séance d'après et rester sur la découverte au sec."},

  {id:"panne",titre:"Réagir à une panne d'air",comp:"c10",
    objectif:"Signaler une panne d'air à son moniteur et recevoir son détendeur de secours, sans remonter seul.",
    pourquoi:[
      "Sécurité. Une panne d'air ne doit jamais finir en remontée panique.",
      "Prévention. L'élève apprend d'abord à surveiller son air et à prévenir son moniteur avant d'en manquer."],
    prerequis:[
      "Signes de communication.",
      "Remontée en expirant, sans bloquer sa respiration.",
      "Lâcher et reprise d'embout, poumons pleins puis poumons vides.",
      "Vidage de masque, palmage, mises à l'eau et immersion."],
    technique:[
      "Faire le signe « je n'ai plus d'air » au moniteur, sans attendre.",
      "Se rapprocher de lui sans remonter.",
      "Prendre le détendeur de secours qu'il présente, le mettre en bouche et souffler pour chasser l'eau.",
      "Retrouver une respiration calme, puis répondre OK.",
      "Remonter ensemble, à la vitesse du moniteur, sans bloquer sa respiration."],
    progression:[
      "Au bord du bassin, apprendre à lire son manomètre, à suivre sa consommation et à prévenir son moniteur.",
      "Revoir le lâcher et la reprise d'embout.",
      "Simulation de panne d'air de l'élève vers le moniteur, à l'arrêt et à faible profondeur.",
      "La même simulation en déplacement.",
      "Simulation entre élèves, puis de nouveau vers le moniteur."],
    criteres:[
      "Le signe est clair et fait sans attendre.",
      "L'élève ne remonte pas seul.",
      "Il reprend une respiration calme sur le détendeur de secours avant de remonter."],
    securite:[
      "À la descente, équilibrer les oreilles et le masque.",
      "À la remontée, ne jamais bloquer sa respiration et remonter lentement.",
      "La panne est toujours simulée, le robinet de l'élève reste ouvert.",
      "Commencer à faible profondeur. Le moniteur est à portée de main, son détendeur de secours prêt."],
    fautes:[
      ["Signe hésitant ou tardif","Le moniteur ne comprend pas. Refaire le signe à sec, puis en immersion à l'arrêt."],
      ["Retenir sa respiration en attendant l'embout","Garder un filet de bulles, comme pour le lâcher d'embout."],
      ["Partir vers la surface","Reprendre à l'arrêt, plus près du moniteur, avant de refaire en déplacement."]],
    suite:"Le cursus du club étale ce thème sur plusieurs séances, de l'initiation à la maîtrise.",
    aRevoir:true}
];
const ficheDe=id=>FICHES.find(f=>f.id===id)||null;

/* ===== Tous les thèmes de séance du Niveau 1 =====
   Rangés par compétence de la fiche de suivi : [compétence, identifiant, titre, but de la séance en une phrase].
   Un thème qui porte l'identifiant d'une fiche ci-dessus s'appuie sur elle. Les autres suivent la méthode générale,
   en attendant leur fiche. Les trois derniers sont des séances entières, sans compétence attitrée. */
const THEMES=[
  ["c1","greer","Gréer et dégréer son scaphandre","Monter son bloc, son gilet et son détendeur, vérifier que tout fonctionne, puis tout démonter et ranger."],
  ["c1","pmt","Palmes, masque et tuba","Choisir, régler et utiliser son petit matériel."],
  ["c1","lestage","Combinaison et lestage","S'équiper d'une combinaison et régler son lestage pour ne pas être trop lourd."],
  ["c1","capelage","Capelage et décapelage en surface","Enlever puis remettre son scaphandre en surface, gilet gonflé."],
  ["c1","entretien","Rinçage et entretien du matériel","Rincer, désinfecter et ranger son matériel après la séance."],
  ["c2","saut-droit","Saut droit","Entrer dans l'eau debout, d'un grand pas en avant, une main sur le masque et le détendeur, puis faire le signe OK."],
  ["c2","bascule-arriere","Bascule arrière","Entrer dans l'eau en basculant en arrière depuis le bord, une main sur le masque et le détendeur, puis faire le signe OK."],
  ["c2","echelle","Mise à l'eau par l'échelle ou assis au bord","Entrer dans l'eau en douceur, sans sauter, puis faire le signe OK."],
  ["c2","sortie","Sortie de l'eau","Sortir de l'eau en sécurité, à l'échelle ou au bord, sans gêner les autres."],
  ["c3","canard","Canard","S'immerger depuis la surface en basculant le buste à la verticale, sans effort."],
  ["c3","phoque","Phoque","S'immerger à la verticale, les pieds en premier, en se laissant couler."],
  ["c3","oreilles","Descente et équilibrage des oreilles","Descendre sans précipitation en équilibrant ses oreilles et son masque."],
  ["c4","sustentation","Palmage de sustentation","Se maintenir en surface, la tête hors de l'eau, par le seul palmage."],
  ["c4","ventral","Palmage ventral","Se déplacer sur le ventre avec un palmage ample et souple, sans s'essouffler."],
  ["c4","dorsal","Palmage dorsal","Se déplacer sur le dos en surface, pour se reposer ou revenir au bord."],
  ["c5","dbn","Dissociation bucco-nasale","Respirer par la bouche sans masque, le nez dans l'eau."],
  ["c5","vdm","Vidage de masque",""],
  ["c5","eau-masque","Respirer avec de l'eau dans le masque","Continuer à respirer calmement avec un masque en partie rempli."],
  ["c5","lre","Lâcher et reprise d'embout","Retirer son détendeur, le retrouver et le remettre en bouche, sans jamais bloquer sa respiration."],
  ["c5","embout-tuba","Passage embout et tuba","Passer du détendeur au tuba, puis du tuba au détendeur, en surface."],
  ["c5","tuba","Respirer au tuba","Respirer au tuba en surface et le vider après une immersion."],
  ["c5","apnee","Initiation à l'apnée","Réaliser une courte apnée, calmement, sous la surveillance directe du moniteur."],
  ["c5","apnee2","Perfectionnement à l'apnée","Allonger un peu son apnée et son déplacement, toujours sous la surveillance directe du moniteur."],
  ["c6","ballast","Poumon-ballast","Monter et descendre de quelques dizaines de centimètres avec sa seule respiration."],
  ["c6","gilet","Découverte du gilet",""],
  ["c6","gilet-surface","Le gilet, bouée en surface","Gonfler son gilet pour se reposer en surface sans palmer."],
  ["c6","stab","Stabilisation au gilet","Rester stable en pleine eau en combinant le gilet et le poumon-ballast."],
  ["c8","signes","Signes de plongée","Connaître les signes, y répondre et les utiliser à bon escient."],
  ["c10","air","Surveiller son air","Lire son manomètre et prévenir son moniteur à la mi-pression, puis à la réserve."],
  ["c10","panne","Réagir à une panne d'air",""],
  ["c10","palanquee","Évoluer en palanquée","Rester groupé, à portée de vue et à la profondeur de son moniteur."],
  ["c10","essoufflement","Réagir à un essoufflement","Reconnaître un essoufflement, arrêter tout effort et prévenir son moniteur."],
  ["c7","respect","Palmage respectueux du milieu","Palmer sans toucher le fond ni soulever de sédiment."],
  ["c7","especes","Approche des espèces","Observer la faune et la flore sans toucher ni déranger."],
  ["c9","rec","Remontée en expirant","Remonter en soufflant en continu, pour ne jamais bloquer sa respiration."],
  ["c9","remontee","Remontée contrôlée et tour d'horizon","Remonter à la vitesse de son moniteur, faire un tour d'horizon, puis le signe OK en surface."],
  ["c9","perte","Perte de palanquée","Connaître la conduite à tenir quand on a perdu sa palanquée."],
  ["","apres-bapteme","Première séance après un baptême","Faire découvrir le matériel et les premières sensations, sans précipiter les exercices."],
  ["","evaluation","Évaluation de fin de Niveau 1","Faire le point sur les dix compétences avant la validation."],
  ["","milieu-naturel","Avant la première plongée en milieu naturel","Préparer l'élève à ce qui change en milieu naturel, la visibilité, le froid et la mise à l'eau."]
].map(x=>{const f=ficheDe(x[1]);return {comp:x[0],id:x[1],t:f?f.titre:x[2],but:f?f.objectif:x[3],fiche:!!f};});
const themeDe=id=>THEMES.find(t=>t.id===id)||null;
/* Le thème proposé d'office pour une compétence : celui qui a une fiche du club, sinon le premier. */
const themeDeComp=cid=>THEMES.find(t=>t.comp===cid&&t.fiche)||THEMES.find(t=>t.comp===cid)||null;
/* Les parties d'une fiche, dans l'ordre où on les lit. */
const FICHE_PARTIES=[["pourquoi","Pourquoi"],["prerequis","Prérequis"],["technique","Le geste"],["progression","Progression"],["criteres","Critères de réussite"],["securite","Sécurité"]];
/* La fiche en texte simple, telle qu'elle est donnée à l'IA. */
function ficheTexte(f){
  let t="Thème : "+f.titre+"\nObjectif : "+f.objectif+"\n";
  FICHE_PARTIES.forEach(p=>{t+=p[1]+" :\n"+f[p[0]].map(x=>"- "+x).join("\n")+"\n";});
  t+="Fautes fréquentes et corrections :\n"+f.fautes.map(x=>"- "+x[0]+". "+x[1]).join("\n")+"\n";
  return t+"Pour la suite : "+f.suite;
}
/* Ce qui vaut pour toutes les séances. Ces rappels sont toujours affichés, ils ne viennent pas de l'IA. */
const RAPPELS_SEANCE=[
  "Suivez les consignes du directeur de plongée pour l'encadrement, l'effectif et la zone du bassin.",
  "Vérifiez votre matériel, puis celui des élèves avant la mise à l'eau.",
  "Sachez où sont l'oxygène, le téléphone et la sortie de secours.",
  "Le moniteur se met à l'eau en premier et sort en dernier."
];
