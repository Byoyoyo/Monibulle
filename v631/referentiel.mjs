const COMPS=[
  {id:"c1",s:"S'équiper",t:"S'équiper et se déséquiper",d:"Savoir mettre son matériel, vérifier son fonctionnement et signaler une anomalie."},
  {id:"c2",s:"Mise à l'eau",t:"Se mettre à l'eau et en sortir",d:"Réaliser une entrée et une sortie adaptées aux conditions et aux consignes."},
  {id:"c3",s:"S'immerger",t:"S'immerger",g:"Évoluer dans l'eau – s'immerger",d:"Descendre correctement, sans précipitation, en maîtrisant sa ventilation et son équilibrage."},
  {id:"c4",s:"Se propulser",t:"Se propulser",g:"Évoluer dans l'eau – se propulser",d:"Maîtriser son palmage et se déplacer sans effort excessif."},
  {id:"c5",s:"Se ventiler",t:"Se ventiler",g:"Évoluer dans l'eau – se ventiler",d:"Respirer normalement au détendeur, maîtriser les exercices de ventilation et ne jamais bloquer sa respiration à la remontée."},
  {id:"c6",s:"S'équilibrer",t:"S'équilibrer",g:"Évoluer dans l'eau – s'équilibrer",d:"Maîtriser sa flottabilité à l'aide du gilet et de la ventilation pour rester stable sans effort."},
  {id:"c8",s:"Communiquer",t:"Communiquer",d:"Connaître et utiliser les signes conventionnels, comprendre les consignes du guide de palanquée."},
  {id:"c10",s:"Sécurité",t:"Appliquer les conduites de sécurité",d:"Surveiller son autonomie en air, rester auprès de la palanquée et savoir réagir face à une difficulté."},
  {id:"c7",s:"Milieu",t:"Respecter le milieu",g:"Respecter le milieu et l'environnement",d:"Maîtriser son palmage et sa flottabilité pour éviter les contacts avec le fond et la faune."},
  {id:"c9",s:"Retour en surface",t:"Retourner en surface",d:"Savoir effectuer une remontée contrôlée, notamment en cas de perte de palanquée, et assurer sa sécurité en surface."}
];
/* ===== Le MFT Niveau 1 de la FFESSM =====
   La référence de tous les clubs pour ce qu'on enseigne au Niveau 1 et pour la sécurité. L'assistant le reçoit avec chaque demande
   de séance et n'a pas le droit de le contredire. Le moniteur peut le lire dans « Préparer ».
   Reformulé fidèlement, compétence par compétence, d'après la version de décembre 2025 publiée par la commission technique nationale.
   Les intitulés des gestes et les chiffres sont ceux du document. À relire à chaque nouvelle version publiée par la FFESSM. */
const MFT_VERSION="décembre 2025";
const MFT_CADRE=[
  "Le plongeur Niveau 1 plonge jusqu'à 20 m dans une palanquée conduite par un guide de palanquée, sous la direction d'un directeur de plongée.",
  "L'enseignement et la validation des compétences se font dans la zone de 0 à 6 m, encadrés par un enseignant E1 au moins.",
  "En formation technique, un élève peut évoluer jusqu'à 20 m encadré par un E2 au moins (Code du sport, art. A322-83). L'accoutumance à la profondeur est progressive.",
  "Toutes les compétences doivent être acquises dans les 15 mois qui suivent la première validée.",
  "La théorie s'évalue à l'oral, en situation, sans examen écrit. L'accent est mis sur la prévention."
];
/* t : technique (les gestes, avec leurs intitulés du MFT), c : comportement, th : théorie, e : modalités d'évaluation. */
const MFT_COMPS={
  c1:{t:"Gréage et dégréage, capelage et décapelage, choix de son matériel personnel. Monter et démonter bloc, gilet et détendeur sans erreur, contrôler la pression du bloc et le bon fonctionnement du matériel, se lester correctement selon l'eau.",
    c:"Autonome, respecte les règles de sécurité, comprend les notions de binôme et d'équipe.",
    th:"Risques liés à la chute d'un bloc et au matériel sous pression, entretien et hygiène du matériel, flottabilité et lestage.",
    e:"Gère son matériel sans aide, à terre comme dans l'eau."},
  c2:{t:"Saut droit, bascule arrière, départ plage en scaphandre et en palmes-masque-tuba, retrait du gilet en surface, sortie de l'eau sur un support.",
    c:"Veille à sa sécurité et à celle des autres, s'adapte au type d'embarcation, suit les consignes du directeur de plongée.",
    th:"Chutes et heurts avec l'embarcation ou un autre plongeur, selon la hauteur et le courant.",
    e:"Suit les consignes du directeur de plongée et maîtrise les techniques courantes. L'entraînement se rapproche le plus possible des conditions réelles."},
  c3:{t:"Canard et phoque, en scaphandre et en apnée. Lestage correct, équilibre vers 3 m.",
    c:"Suit les consignes du guide de palanquée pour la descente.",
    th:"Barotraumatismes des oreilles et des sinus, placage de masque, flottabilité liée à la ventilation, le poumon ballast.",
    e:"Les deux techniques sont maîtrisées et le plongeur sait descendre rapidement à la demande."},
  c4:{t:"Palmage ventral en surface, palmage dorsal, palmage de sustentation, palmage en immersion, nage en capelé.",
    c:"Gère son effort, reste groupé, se tient près du guide de palanquée à la bonne profondeur.",
    th:"Principes d'appui et de levier de la palme, types de palmes, prévention de l'essoufflement, gestion de la consommation d'air.",
    e:"Environ 100 m en palmes-masque-tuba en surface, et environ 50 m de nage capelée, par exemple pour simuler un retour au bateau. On regarde la forme et l'efficacité, sans chronomètre."},
  c5:{t:"Ventilation en immersion, ventilation sur tuba et vidage du tuba, vidage du masque, lâcher et reprise d'embout (par expiration ou par le bouton de surpression), apnée modérée.",
    c:"Reste dans sa zone de confort, s'aide d'apnées de contrôle, vide son masque calmement dans des situations variées, contrôle sa ventilation à la remontée.",
    th:"Prévention des barotraumatismes (Valsalva, BTV, Frenzel), des sinus et du placage de masque, prévention de la noyade, consommation d'air et flottabilité.",
    e:"Gère sa ventilation pendant un effort modéré, léger courant ou retour au bateau. Vidage de masque dans la zone de 0 à 6 m. Apnées inspiratoires et expiratoires de quelques mètres."},
  c6:{t:"Gestion du gilet de stabilisation (inflateur et purges), poumon ballast, et les deux combinés.",
    c:"S'équilibre à la demande, réagit aux variations de profondeur, tient une profondeur stable au poumon ballast.",
    th:"Flottabilité positive, négative et nulle, recherche du bon lestage.",
    e:"S'équilibre à la demande du guide de palanquée, plusieurs fois, en statique et en déplacement, à plus ou moins 1 mètre."},
  c7:{t:"Aisance aquatique, déplacement équilibré sans appui, palmage maîtrisé et stabilisation.",
    c:"Limite son impact sur le milieu, développe son sens de l'observation.",
    th:"Faune et flore courantes, dangers, respect du vivant, charte internationale du plongeur responsable.",
    e:"Le comportement responsable s'évalue au cours des plongées en milieu naturel."},
  c8:{t:"Exécution des signes conventionnels, dont OK, monter, descendre, ça ne va pas, mi-pression, réserve, panne d'air, essoufflement, froid, fin de plongée ou d'exercice.",
    c:"Attentif, communique de lui-même, fait des signes précis.",
    th:"Sens des signes et réponses attendues.",
    e:"Comprend et exécute les signes, en statique et en déplacement, seul ou en groupe, avec précision et rapidité."},
  c9:{t:"Maîtrise de la vitesse de remontée (palmes et gilet, avec et sans repère visuel), tenue d'un palier y compris en pleine eau, tour d'horizon, gonflage du gilet en surface, remontée en expiration contrôlée depuis une profondeur n'excédant pas 6 m.",
    c:"Reste avec la palanquée, suit les consignes du guide, signale s'il est séparé du groupe, sait remonter seul.",
    th:"Barotraumatismes et prévention, surpression pulmonaire, accident de décompression et plongée sans palier, ordinateur et table fédérale (lecture de base), procédures de remontée anormale dont la remontée seul.",
    e:"Gère sa remontée seul ou en groupe. Pas de critère de temps, on attend une remontée calme à vitesse sûre."},
  c10:{t:"Application des procédures mises en œuvre par le guide de palanquée (réserve, froid), réaction aux incidents (panne d'air, essoufflement, crampe, malaise), intervention en relais (passage de l'octopus, échange d'embout simulé). La panne d'air se simule par une apnée expiratoire sur 10 m à l'horizontale, avec l'octopus du guide de palanquée.",
    c:"Applique les procédures sans délai et sans erreur, accepte calmement les décisions du guide, donne de l'air ou aide quand on le lui signale.",
    th:"Codes de communication, procédures normales et anormales, conduite à tenir en cas de perte de palanquée.",
    e:"Toutes les situations qui demandent l'intervention du guide de palanquée sont évaluées, de façon répétée et variée."}
};
const MFT_PARTIES=[["t","Technique"],["c","Comportement"],["th","Théorie"],["e","Évaluation"]];
/* Le passage du MFT envoyé à l'IA : le cadre du Niveau 1, puis chaque compétence travaillée, une seule fois chacune. */
function mftTexte(cids){
  const L=Array.from(new Set(cids.filter(c=>MFT_COMPS[c])));
  return "MFT Niveau 1 de la FFESSM, version de "+MFT_VERSION+". C'est la référence fédérale, ne la contredis jamais.\nCadre du Niveau 1 :\n"+MFT_CADRE.map(x=>"- "+x).join("\n")
    +L.map(id=>{const c=COMPS.find(x=>x.id===id);return "\n\nCompétence « "+(c?c.t:id)+" » :\n"+MFT_PARTIES.map(p=>"- "+p[1]+" : "+MFT_COMPS[id][p[0]]).join("\n");}).join("");
}

/* ===== Tous les thèmes de séance du Niveau 1 =====
   Rangés par compétence de la fiche de suivi : [compétence, identifiant, titre, but de la séance en une phrase].
   L'assistant reçoit, pour chacun, le passage du MFT de sa compétence. Les trois derniers sont des séances entières, sans compétence attitrée. */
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
  ["c5","vdm","Vidage de masque","Vider son masque sous l'eau calmement, sans remonter, dans la zone de 0 à 6 m."],
  ["c5","eau-masque","Respirer avec de l'eau dans le masque","Continuer à respirer calmement avec un masque en partie rempli."],
  ["c5","lre","Lâcher et reprise d'embout","Retirer son détendeur, le retrouver et le remettre en bouche, sans jamais bloquer sa respiration."],
  ["c5","embout-tuba","Passage embout et tuba","Passer du détendeur au tuba, puis du tuba au détendeur, en surface."],
  ["c5","tuba","Respirer au tuba","Respirer au tuba en surface et le vider après une immersion."],
  ["c5","apnee","Initiation à l'apnée","Réaliser une courte apnée, calmement, sous la surveillance directe du moniteur."],
  ["c5","apnee2","Perfectionnement à l'apnée","Allonger un peu son apnée et son déplacement, toujours sous la surveillance directe du moniteur."],
  ["c6","ballast","Poumon-ballast","Monter et descendre de quelques dizaines de centimètres avec sa seule respiration."],
  ["c6","gilet","Découverte du gilet","Découvrir l'inflateur et les purges du gilet pour régler sa flottabilité."],
  ["c6","gilet-surface","Le gilet, bouée en surface","Gonfler son gilet pour se reposer en surface sans palmer."],
  ["c6","stab","Stabilisation au gilet","Rester stable en pleine eau en combinant le gilet et le poumon-ballast."],
  ["c8","signes","Signes de plongée","Connaître les signes, y répondre et les utiliser à bon escient."],
  ["c10","air","Surveiller son air","Lire son manomètre et prévenir son moniteur à la mi-pression, puis à la réserve."],
  ["c10","panne","Réagir à une panne d'air","Signaler la panne d'air et respirer sur l'octopus du guide de palanquée, sans précipitation."],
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
].map(x=>({comp:x[0],id:x[1],t:x[2],but:x[3]}));
const themeDe=id=>THEMES.find(t=>t.id===id)||null;

/* ===== Les prérequis de chaque geste =====
   Ce que l'élève doit déjà savoir faire avant d'aborder le geste. Chaque lien porte sa source :
   les supports de la formation initiateur (E1) suivie au club, ceux de comités départementaux de la FFESSM, ou un choix pédagogique
   qui reste à valider par l'équipe. Le MFT ne donne pas de liste officielle de prérequis.
   « p » liste les gestes de l'appli, que l'on peut vérifier dans le cursus de l'élève. « a » liste ce qui ne se vérifie pas ici. */
const PRQ_SOURCES={
  e1:"Supports de formation initiateur E1",
  codep01:"CODEP 01, stage initiateur",
  codep54:"CODEP 54, stage initiateur",
  codep67:"CODEP 67, stage initiateur",
  choix:"Choix pédagogique, à valider"
};
const PREREQ={
  vdm:{src:"e1",p:["pmt","dbn","lre","rec"],a:[["Savoir se poser capelé sur petit fond","codep01"]]},
  gilet:{src:"e1",p:["ballast","greer","vdm","lre","signes"],a:[["Se mettre à l'eau et s'immerger","e1"]]},
  panne:{src:"e1",p:["signes","rec","lre","vdm"],a:[["Lâcher et reprise d'embout poumons pleins puis poumons vides","e1"]]},
  "saut-droit":{src:"codep01",p:["apnee","tuba","sustentation","dbn","gilet-surface"],a:[["Savoir nager","codep01"]]},
  phoque:{src:"codep67",p:["sustentation","oreilles","lestage"],a:[["Apnée expiratoire","codep67"]]},
  lre:{src:"codep54",p:["rec"],a:[["À 3 m seulement, après la remontée en expirant. En petit fond, une courte apnée suffit","codep54"]]},
  echelle:{src:"codep54",p:[]},
  tuba:{src:"codep54",p:[]},
  "eau-masque":{src:"choix",p:["dbn"]},
  "embout-tuba":{src:"choix",p:["tuba","lre"]},
  apnee:{src:"choix",p:["tuba","canard"]},
  apnee2:{src:"choix",p:["apnee"]},
  canard:{src:"choix",p:["ventral"]},
  oreilles:{src:"choix",p:["canard"]},
  ballast:{src:"choix",p:["lestage"]},
  "gilet-surface":{src:"choix",p:["gilet"]},
  stab:{src:"choix",p:["ballast","gilet"]},
  sustentation:{src:"choix",p:["pmt"]},
  ventral:{src:"choix",p:["pmt"]},
  dorsal:{src:"choix",p:["ventral"]},
  capelage:{src:"choix",p:["gilet-surface"]},
  "bascule-arriere":{src:"choix",p:["saut-droit"]},
  air:{src:"choix",p:["signes"]},
  essoufflement:{src:"choix",p:["signes"]},
  palanquee:{src:"choix",p:["signes"]},
  remontee:{src:"choix",p:["stab","signes"]},
  perte:{src:"choix",p:["palanquee","remontee"]},
  respect:{src:"choix",p:["stab"]},
  especes:{src:"choix",p:["respect"]}
};
const prereqDe=id=>PREREQ[id]||{src:"choix",p:[]};
/* Le thème proposé d'office pour une compétence : le premier de la liste. */
const themeDeComp=cid=>THEMES.find(t=>t.comp===cid)||null;
/* Ce qui vaut pour toutes les séances. Ces rappels sont toujours affichés, ils ne viennent pas de l'IA. */
/* ===== Le cadre réglementaire d'une séance =====
   Règles relues en novembre 2026 dans le Code du sport (articles A322-71 à A322-101, annexes III-15 a et III-16 a, dans les textes
   consolidés que publient la FFESSM, version de juin 2026, et la FSGT) et dans le manuel de formation technique de l'initiateur FFESSM,
   version de décembre 2025. Les annexes III-15 a et III-15 b ont été modifiées par l'arrêté du 24 novembre 2025, en vigueur le 17 janvier 2026.
   On n'écrit ici que ce que ces textes disent, avec leur référence. Ce qu'ils laissent au directeur de plongée lui est renvoyé.
   Ne sont pas traités : les plongeurs de moins de 14 ans, le nitrox et les mélanges, la plongée en autonomie. */
const CADRE_SOURCE="Règles tirées du Code du sport (articles A322-71 à A322-101 et annexes) et du manuel de formation de l'initiateur FFESSM, relues en novembre 2026. Les règles propres aux plongeurs de moins de 14 ans n'y figurent pas. En cas de doute, le texte officiel et votre directeur de plongée font foi.";
const CADRE_SECOURS="Sont sur place avant la mise à l'eau le plan de secours, un moyen d'appeler les secours, de l'eau douce potable, l'oxygène avec son ballon insufflateur, ses masques et un masque à haute concentration, une couverture isothermique, les fiches d'évacuation, un bloc d'air de secours avec son détendeur et une tablette de notation";
/* o = {lieu, fond, prof, niveau, effectif}. Rend le régime (bassin de 6 m au plus, ou milieu naturel), ce qui demande une action (alertes) et les règles qui s'appliquent. */
function cadreSeance(o){
  const niv=o.niveau||"",prof=parseFloat(String(o.prof||"0").replace(",","."))||0,n=o.effectif||0;
  const profonde=o.lieu==="fosse"&&o.fond!=="6",naturel=o.lieu==="naturel"||profonde;
  // « ecran » : la règle s'affiche pour le moniteur mais n'est pas envoyée à l'IA, qui n'en a pas besoin pour bâtir la séance.
  const R=[],A=[],r=(t,ref,ecran)=>{R.push(ecran?{t:t,ref:ref,ecran:1}:{t:t,ref:ref});},a=(t,ref)=>{A.push({t:t,ref:ref});};
  if(naturel){
    if(niv==="E1")a("Vous êtes E1. Ici vous ne pouvez pas diriger la plongée, un directeur de plongée E3 (MF1) doit être sur place. Votre palanquée reste entre 0 et 6 m.",profonde?"art. A322-98 et annexe III-15 a":"annexe III-15 a et manuel de l'initiateur FFESSM");
    if(niv==="E2")a("Vous êtes E2. Ici la plongée est dirigée par un moniteur E3 (MF1) au moins.",profonde?"art. A322-98 et annexe III-15 a":"annexe III-15 a");
    if(n>4)a("Vous avez "+n+" élèves. Ici une palanquée compte 4 élèves au plus. Répartissez-les en plusieurs palanquées, chacune avec son encadrant.","annexe III-16 a");
    if(profonde)r("Une fosse de plus de 6 m suit les règles du milieu naturel.","art. A322-98");
    r("Le directeur de plongée est au moins moniteur 1er degré (MF1, enseignant E3). Il est présent sur le lieu de mise à l'eau.","art. A322-72 et annexe III-15 a");
    r("Il établit la fiche de sécurité, avec le nom, les aptitudes et la fonction de chacun, et les paramètres de la plongée.","art. A322-72",true);
    if(prof<=6)r("Des débutants évoluent entre 0 et 6 m, avec un encadrant E1 au moins et 4 élèves au plus par palanquée. Un plongeur guide de palanquée ou Niveau 4 peut s'y ajouter.","art. A322-83 et annexe III-16 a");
    else{
      r("Entre 6 et 20 m, des élèves en formation Niveau 1 évoluent avec un encadrant E2 au moins et 4 élèves au plus par palanquée. Un plongeur guide de palanquée ou Niveau 4 peut s'y ajouter.","art. A322-83 et annexe III-16 a");
      if(niv==="E2")r("En tant qu'E2, vous enseignez jusqu'à 20 m sous la direction d'un moniteur E3 au moins.","manuel de l'initiateur FFESSM");
    }
    if(niv==="E1")r("En tant qu'E1, vous enseignez du débutant au Niveau 2 entre 0 et 6 m.","manuel de l'initiateur FFESSM");
    r("Chaque bloc porte un manomètre et chaque élève un gilet gonflable, pour regagner la surface et s'y maintenir.","art. A322-80");
    r("L'encadrant a deux sorties indépendantes avec deux détendeurs complets, un gilet, et de quoi contrôler la plongée et la remontée de sa palanquée. La palanquée emporte un parachute de palier.","art. A322-80");
    r(CADRE_SECOURS+(prof>6?", ainsi qu'un jeu de tables de décompression.":".")+(profonde?"":" Au départ d'un bateau, il faut aussi un moyen de rappeler les plongeurs depuis la surface."),"art. A322-78",true);
  }else{
    r("En piscine ou en fosse de 6 m au plus, le directeur de plongée est au moins E1. Il est présent sur le lieu de mise à l'eau.","art. A322-72 et A322-98");
    if(niv==="E1")r("En tant qu'E1, vous pouvez diriger la plongée dans ce bassin si vous êtes majeur, et vous enseignez du débutant au Niveau 2 entre 0 et 6 m.","manuel de l'initiateur FFESSM");
    if(niv==="E2")r("En tant qu'E2, vous pouvez diriger la plongée dans ce bassin si vous êtes majeur.","manuel de l'initiateur FFESSM");
    r("La fiche de sécurité n'y est pas obligatoire.","art. A322-98",true);
    r("Le plafond de 4 élèves par palanquée vaut pour le milieu naturel et les fosses de plus de 6 m. Ici, suivez l'effectif fixé par votre directeur de plongée.","annexe III-16 a");
    r("Chaque bloc porte un manomètre.","art. A322-80");
    r(CADRE_SECOURS+".","art. A322-78",true);
  }
  r("Détendeurs et tubas sont désinfectés à chaque changement d'utilisateur.","art. A322-81",true);
  return {naturel:naturel,profonde:profonde,alertes:A,regles:R};
}
/* Le même cadre, en texte, pour l'IA : il passe en tête de la fiche, que la consigne lui demande de ne jamais contredire. */
function cadreTexte(c){
  return "Cadre réglementaire de cette séance (Code du sport et manuel fédéral). Respecte-le à la lettre, reprends dans « Sécurité » les points qui concernent la séance et n'ajoute aucune autre règle chiffrée.\n"
    +c.alertes.concat(c.regles.filter(x=>!x.ecran)).map(x=>"- "+x.t+" ("+x.ref+")").join("\n");
}
const RAPPELS_SEANCE=[
  "Suivez les consignes du directeur de plongée pour l'encadrement, l'effectif et la zone du bassin.",
  "Vérifiez votre matériel, puis celui des élèves avant la mise à l'eau.",
  "Sachez où sont l'oxygène, le téléphone et la sortie de secours.",
  "Le moniteur se met à l'eau en premier et sort en dernier."
];
export {themeDe,prereqDe,mftTexte,cadreSeance,cadreTexte,MFT_VERSION};
