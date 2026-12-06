/* ===== Les programmes : la séance tous niveaux, avec ou sans scaphandre, et le programme d'une sortie en fosse =====
   Ces écrans vivent à part du suivi du Niveau 1. Ils ne lisent aucun élève et n'écrivent rien dans la base : ils préparent un déroulé
   à partager. L'IA propose à partir du MFT, le code vérifie les profondeurs, le directeur de plongée et le moniteur décident.

   Sources, relues le 4 décembre 2026.
   - MFT Niveau 2 (PA20, PE40) de la FFESSM, version de mai 2026.
   - MFT Niveau 3 (PA40, PE60, PA60) de la FFESSM, version de décembre 2025.
   - Code du sport sur Légifrance : annexe III-16 a (en vigueur depuis le 18 avril 2012), annexes III-15 a et III-15 b (en vigueur depuis
     le 17 janvier 2026). Articles A322-72, A322-83 à A322-86 et A322-98 dans le texte consolidé que publie la FFESSM (juin 2026).
   Les intitulés des compétences et les chiffres sont ceux des documents, le reste est reformulé. À relire à chaque nouvelle version. */
const MFT_N2={
  nom:"Niveau 2",version:"mai 2026",url:"https://api.ffessm.fr/V1/Commissions/ManuelFormationList/Download/d7c761c8-79ed-42f2-a675-90e4c6095a56",
  cadre:[
    "Le Niveau 2 réunit deux qualifications, plongeur autonome à 20 m (PA20) et plongeur encadré à 40 m (PE40). Le brevet est délivré quand les deux sont acquises.",
    "L'enseignement et la validation se font dans l'espace de 0 à 20 m, par un encadrant E2 au moins.",
    "Un plongeur en formation peut évoluer jusqu'à 40 m sous la responsabilité d'un E3. La profondeur s'aborde progressivement.",
    "Les compétences doivent être obtenues en milieu naturel. Les piscines et les fosses de plongée sont exclues, quelle que soit leur profondeur.",
    "Toutes les compétences doivent être acquises dans les 15 mois qui suivent la première.",
    "« Intervenir et porter assistance à un plongeur en difficulté » et « Intervenir en relai sur un équipier en difficulté » se valident à part, en fin de formation."
  ],
  /* f : la compétence se travaille en fosse. Les autres demandent le milieu naturel. */
  comps:[
    {id:"n2c1",g:"Compétences communes",t:"S'équiper et se mettre à l'eau",f:1,m:{
      t:"Gréage et dégréage, choix du matériel, montage et réglages. Capelage et décapelage. Mises à l'eau et sorties adaptées, du bord ou d'une embarcation, dont le saut droit et la bascule arrière. Remontée à l'échelle.",
      c:"Autonome dans la gestion de son matériel, attentif à celui de ses équipiers et à la sécurité de toute la palanquée.",
      th:"Flottabilité et lestage adaptés à la plongée profonde.",
      e:"Contrôle continu. Le plongeur gère son matériel seul et maîtrise des mises à l'eau et des sorties variées."}},
    {id:"n2c2",g:"Compétences communes",t:"S'immerger, se propulser, se ventiler",f:1,m:{
      t:"Canard et phoque. Palmages. Descente et remontée au gilet et au poumon ballast. Remontée en expiration contrôlée, embout en bouche, sur un trajet vertical n'excédant pas 10 m, en expirant en continu après un départ du fond stabilisé, sur une inspiration normale. Nages en surface, environ 250 m en palmes-masque-tuba et 100 m en capelé.",
      c:"Gestes efficaces, maintien de la cohésion de la palanquée.",
      th:"",
      e:"Aucune épreuve chronométrée. Pour la remontée en expiration contrôlée, pas de critère de temps, une réalisation sans stress à une vitesse correcte. L'automatisme de l'expiration est vérifié à chaque situation d'apprentissage qui demande une remontée."}},
    {id:"n2c3",g:"Compétences communes",t:"Respecter le milieu et l'environnement",f:0,m:{
      t:"Aisance aquatique, déplacements équilibrés sans appui, palmage et stabilisation maîtrisés.",
      c:"Limite l'éclairage et le bruit, refuse le nourrissage.",
      th:"Charte internationale du plongeur responsable. Sait décrire et nommer les espèces les plus fréquentes.",
      e:"Le comportement s'évalue au cours des plongées en milieu naturel."}},
    {id:"n2a1",g:"Compétences spécifiques PA20",t:"Être attentif au matériel de ses équipiers",f:1,m:{
      t:"Adapter son lestage à son équipement. Contrôler le bon fonctionnement de son matériel et l'indiquer à ses équipiers. Connaître leur moyen de désaturation, le fonctionnement de leur gilet, l'emplacement de leur détendeur de secours et leur moyen de contrôle de la pression.",
      c:"Choisit son matériel seul, présente le sien et s'informe sur celui des autres.",
      th:"Réglementation du matériel obligatoire. Pression, forces, débit continu. Principe de détente et d'asservissement du détendeur.",
      e:"Présente son matériel et comprend celui de ses équipiers."}},
    {id:"n2a2",g:"Compétences spécifiques PA20",t:"Planifier la plongée en fonction des consignes du DP",f:1,m:{
      t:"Identifier les consignes de durée et de profondeur et les conditions de fin de plongée, pression du bloc, paliers éventuels, durée totale de remontée maximale. Lire la topologie du site, s'orienter, utiliser un compas. Définir le profil avec ses équipiers dans le cadre fixé par le directeur de plongée, sans paliers profonds à l'air. Tenir compte des moyens de désaturation de la palanquée et convenir du contrôle des consommations.",
      c:"Planifie avec ses équipiers en tenant compte de leur expérience. Repère avant la plongée les différences de procédure de désaturation dans la palanquée.",
      th:"Calculs de consommation et d'autonomie, en litres par minute et en bars par minute.",
      e:"Présente une planification sur un cas concret, réalise des calculs simples de consommation et d'autonomie, fait un aller-retour au compas sur 20 à 30 m et suit un court trajet prédéfini."}},
    {id:"n2a3",g:"Compétences spécifiques PA20",t:"Évoluer en autonomie",f:1,m:{
      t:"Lire les paramètres de son instrument, durée, profondeurs, vitesse de remontée, durée sans palier, durée et profondeur des paliers. Participer à la cohésion de la palanquée, vitesse de remontée, tenue du palier, moyens de désaturation différents. Assurer la sécurité de la sortie de l'eau et lancer le parachute.",
      c:"Coresponsable de la palanquée, communique, surveille ses équipiers et reste vigilant sur la désaturation.",
      th:"Modélisation de la désaturation, fonctionnement et mode planification de l'ordinateur, carnet, table fédérale, responsabilités civiles et pénales. Pour la plongée à l'air, le MFT indique des facteurs de gradient bas et haut égaux, entre 85 et 90 %.",
      e:"Respecte la vitesse de remontée et les paliers, met en place un parachute, résout au moins un problème de table. Les comportements sont évalués tout au long de la formation, dans des situations variées."}},
    {id:"n2a4",g:"Compétences spécifiques PA20",t:"Intervenir et porter assistance à un plongeur en difficulté",f:1,m:{
      t:"Interpréter les signes conventionnels. Réagir aux manifestations sans signe, ventilation anormale, agitation, inconscience, débit continu. Prendre en charge le plongeur, lui passer l'octopus si nécessaire, l'assister et le faire remonter avec les moyens disponibles, gilets et palmes.",
      c:"Réagit vite et sans brutalité, prend en charge de façon calme et rassurante, veille au confort du plongeur assisté.",
      th:"Causes et conduites à tenir pour les barotraumatismes, l'accident de désaturation, l'essoufflement, le froid et les malaises.",
      e:"L'assistance est réalisée en entier dans au moins deux situations différentes, chacune au moins deux fois. On attend une bonne interprétation, une prise en charge rapide et efficace, une remontée régulière à une vitesse adaptée aux moyens de désaturation, un arrêt marqué dans la zone de 5 à 3 m et une sortie de l'eau sécurisée. Le palmage est autorisé, l'usage des gilets est privilégié. Compétence validée à part, en fin de formation."}},
    {id:"n2e1",g:"Compétences spécifiques PE40",t:"Ventiler et s'équilibrer",f:1,m:{
      t:"Passage d'embout à tuba, lâcher et reprise d'embout quelle que soit la profondeur, expiration à la remontée. Adapter sa ventilation à la profondeur. Vidage du masque en restant stabilisé, perfectionné jusqu'à une profondeur de 20 m.",
      c:"Gère sa ventilation dans un effort normal à modéré.",
      th:"Effet de la profondeur sur la consommation, loi de Mariotte.",
      e:"Vide son masque sans stress à 20 m."}},
    {id:"n2e2",g:"Compétences spécifiques PE40",t:"Communiquer avec le GP",f:1,m:{
      t:"Connaître tous les signes et codes, dont ceux de la plongée profonde, narcose, consommation, paramètres de désaturation.",
      c:"Informe de lui-même le guide de palanquée de sa consommation et de sa désaturation.",
      th:"",
      e:"Échanges clairs et réactions rapides, évalués en situation réelle."}},
    {id:"n2e3",g:"Compétences spécifiques PE40",t:"Retourner en surface",f:1,m:{
      t:"Identifier et communiquer les paramètres de désaturation, profondeur, temps, durée sans palier, durée totale de remontée, paliers. Maîtriser son instrument. Remontée isolée, vitesse, paliers, approche de la surface, sortie de l'eau.",
      c:"Contrôle ses paramètres à une fréquence adaptée à la profondeur.",
      th:"Table fédérale, loi de Mariotte.",
      e:"Sait communiquer les paramètres utiles, les restituer au directeur de plongée et remonter seul en sécurité."}},
    {id:"n2e4",g:"Compétences spécifiques PE40",t:"Intervenir en relai sur un équipier en difficulté",f:1,m:{
      t:"Présenter son deuxième détendeur en cas de panne d'air. Maintenir le niveau d'immersion. Prendre en charge l'équipier jusqu'à l'intervention du guide de palanquée.",
      c:"Réagit vite. Son intervention n'augmente jamais la profondeur.",
      th:"Codes de communication, procédures normales et exceptionnelles, rattrapage après une remontée anormale.",
      e:"Prise en charge, maintien de la profondeur, passage d'embout et déplacement jusqu'au guide de palanquée, évalués dans des situations variées. Compétence validée à part, en fin de formation."}}
  ]
};
const MFT_N3={
  nom:"Niveau 3",version:"décembre 2025",url:"https://api.ffessm.fr/V1/Commissions/ManuelFormationList/Download/fcc5f7d1-a03f-483a-9acc-008db991e5ac",
  cadre:[
    "Le Niveau 3 réunit le plongeur autonome à 40 m (PA40), le plongeur encadré à 60 m (PE60) et des compétences complémentaires. Il plonge en autonomie jusqu'à 60 m en présence d'un directeur de plongée.",
    "L'enseignement et la validation se font dans l'espace de 0 à 40 m, par un encadrant E3 au moins, avec une accoutumance progressive à la profondeur.",
    "Entre 40 et 60 m, un plongeur en formation évolue sous la responsabilité d'un E4 (Code du sport, art. A322-86).",
    "Les compétences doivent être acquises en milieu naturel. Les piscines et les fosses sont exclues, quelle que soit leur profondeur.",
    "Toutes les compétences doivent être acquises dans les 15 mois qui suivent la première.",
    "Le RIFA Plongée est exigé au moment de la certification."
  ],
  comps:[
    {id:"n3c1",g:"Compétence commune",t:"Respecter le milieu et l'environnement",f:0,m:{
      t:"Aisance aquatique, déplacements sans appui, palmage et stabilisation maîtrisés.",
      c:"Limite l'éclairage et le bruit, refuse le nourrissage, reste discret.",
      th:"Sait décrire et nommer les espèces courantes.",
      e:"S'observe au cours des plongées en milieu naturel."}},
    {id:"n3a1",g:"Compétences spécifiques PA40",t:"Planifier la plongée",f:1,m:{
      t:"Intégrer les consignes du directeur de plongée, la topologie du site et l'orientation, aux instruments ou sans, le profil de plongée, les moyens de désaturation, les protocoles de contrôle de la consommation et de retour en surface, ordinaire ou avec incident.",
      c:"",
      th:"Calcul de l'autonomie et de la consommation, en litres par minute et en bars par minute. Effet des facteurs de gradient sur les paliers.",
      e:"Présente et argumente une planification dans la zone de 20 à 40 m."}},
    {id:"n3a2",g:"Compétences spécifiques PA40",t:"Évoluer en autonomie",s:"de 0 à 40 m",f:1,m:{
      t:"Orientation avec instrument, communication, cohésion de la palanquée, gestion de la désaturation. Arrêt et tour d'horizon de sécurité à 3 m. Signalisation d'un palier en pleine eau avec un parachute.",
      c:"",
      th:"",
      e:"Évaluation vers 40 m, dans au moins deux situations différentes. L'utilisation de l'ordinateur est évaluée sur des cas concrets ou des captures d'écran."}},
    {id:"n3a3",g:"Compétences spécifiques PA40",t:"Intervenir et porter assistance à un plongeur en difficulté",f:1,m:{
      t:"Interpréter les signes, prendre en charge calmement, passer l'octopus si besoin, assister et remonter avec les moyens disponibles, gilets et palmes.",
      c:"",
      th:"",
      e:"Toutes les situations d'intervention sont évaluées à 40 m, au moins deux situations différentes, chacune réalisée en entier au moins deux fois. Une sortie rapide de la zone d'évolution jusqu'à 30 m est acceptée si la vitesse est ensuite régulée. Arrêt marqué dans la zone de 5 à 3 m. Le palmage est autorisé, l'usage des gilets est privilégié. Capacité à parcourir 300 m en capelé en surface, sans chronomètre. Compétence validée à part, en fin de formation."}},
    {id:"n3e1",g:"Compétence spécifique PE60",t:"S'adapter à la profondeur",f:1,m:{
      t:"Stabilisation qui combine le gilet et le poumon ballast, de la descente à la remontée et au palier. Prise en compte des risques qui croissent avec la profondeur, consommation, essoufflement, narcose, froid, désaturation.",
      c:"",
      th:"Accident de désaturation, mécanismes et symptômes. La prise en charge se limite à celle enseignée au RIFA Plongée.",
      e:"Évaluation en pratique jusqu'à 40 m au plus, par un E3 au moins. La zone de 40 à 60 m se découvre progressivement, lors de plongées encadrées par un E4."}},
    {id:"n3n1",g:"Compétences complémentaires N3",t:"Organiser la plongée",f:0,m:{
      t:"Choix du site, information météo, surveillance de surface et rotation des palanquées, fiche de sécurité, pavillon alpha, contrôle du matériel de secours et d'oxygénothérapie.",
      c:"",
      th:"",
      e:"Organisation complète dans 2 ou 3 situations au moins. On juge la faisabilité et la pertinence des choix."}},
    {id:"n3n2",g:"Compétences complémentaires N3",t:"Évoluer en autonomie",s:"de 0 à 60 m",f:0,m:{
      t:"Les mêmes techniques qu'entre 0 et 40 m, avec une attention accrue à la consommation, à la désaturation, à la narcose, au froid et à l'essoufflement.",
      c:"",
      th:"Mode planification de l'ordinateur, critères de conservatisme. Pour la plongée à l'air, facteurs de gradient bas et haut entre 85 et 90 %.",
      e:"Au moins deux situations. Si l'évaluation a lieu à 40 m au plus, le comportement doit répondre aux exigences de la zone de 40 à 60 m."}}
  ]
};
const NIV_F=["N1","N2","N3"];
/* Un niveau vu par les programmes : son nom, son MFT, ses compétences. Le Niveau 1 reprend le référentiel de l'appli, sans lire aucun élève. */
function niveauMFT(id){
  if(id==="N1")return {id:"N1",nom:"Niveau 1",version:MFT_VERSION,url:MFT_URL,cadre:MFT_CADRE,comps:COMPS.map(c=>({id:c.id,g:"",t:c.t,f:c.id==="c7"?0:1,m:MFT_COMPS[c.id]}))};
  const M=id==="N3"?MFT_N3:MFT_N2;
  return {id:id==="N3"?"N3":"N2",nom:M.nom,version:M.version,url:M.url,cadre:M.cadre,comps:M.comps};
}
const compNom=c=>c.t+(c.s?", "+c.s:"");
const minus=s=>s.charAt(0).toLowerCase()+s.slice(1);
/* À l'écran, un nombre ne se sépare pas de son « m ». */
const insec=t=>esc(t).replace(/(\d) m(?![a-zà-ÿ])/g,"$1\u00A0m");

/* ===== Les profondeurs permises =====
   Annexe III-16 a du Code du sport, enseignement à l'air : un E1 encadre entre 0 et 6 m, un E2 jusqu'à 20 m, un E3 jusqu'à 40 m, un E4 jusqu'à 60 m.
   Articles A322-83 à A322-86 : un élève en formation Niveau 1 va jusqu'à 20 m, Niveau 2 jusqu'à 40 m, Niveau 3 jusqu'à 60 m.
   Le MFT de chaque niveau dit en plus où se fait l'enseignement et avec quel encadrant au moins. */
const ENC_MAX={E1:6,E2:20,E3:40,E4:60};
const FORM_MAX={N1:20,N2:40,N3:60};
const ZONE_MFT={N1:6,N2:20,N3:40};
const rangE=e=>["E1","E2","E3","E4"].indexOf(e);
const CADRE_PROG_SOURCE="Règles tirées du Code du sport (articles A322-71 à A322-101, annexes III-15 et III-16) et des MFT de la FFESSM, relues en décembre 2026. Les règles propres aux mineurs, au nitrox et à la plongée en autonomie n'y figurent pas. En cas de doute, le texte officiel et votre directeur de plongée font foi.";
const REGLE_NIVEAU={
  N1:["Des élèves en formation Niveau 1 évoluent entre 0 et 6 m avec un encadrant E1 au moins, et jusqu'à 20 m avec un E2 au moins.","art. A322-83 et annexe III-16 a"],
  N2:["Des plongeurs en formation Niveau 2 évoluent jusqu'à 20 m avec un encadrant E2 au moins, et jusqu'à 40 m avec un E3 au moins.","art. A322-85 et annexe III-16 a"],
  N3:["Des plongeurs en formation Niveau 3 évoluent jusqu'à 40 m avec un encadrant E3 au moins, et jusqu'à 60 m avec un E4.","art. A322-86 et annexe III-16 a"]
};
/* Qui doit encadrer. Le moniteur du club le dit simplement : un E1 enseigne jusqu'au Niveau 2 dans 6 m d'eau au plus ; au-delà de 6 m,
   ou avec des Niveau 3, il faut un E2 ; au-delà de 20 m un E3 (MF1), au-delà de 40 m un E4 (MF2).
   Textes : annexe III-16 a du Code du sport pour la profondeur, manuel de l'initiateur FFESSM (décembre 2025) pour les niveaux enseignés.
   Le lieu fixe le directeur de plongée : E1 en piscine ou en fosse de 6 m au plus, E3 au-delà et en milieu naturel (art. A322-98, annexe III-15 a). */
const REGLE_INITIATEUR=["Un E1 enseigne du débutant au Niveau 2 entre 0 et 6 m, en piscine comme en milieu naturel. Un E2 enseigne jusqu'à 20 m, jusqu'au Niveau 4, sous la direction d'un E3 au moins.","manuel de l'initiateur FFESSM"];
const encLib=e=>e==="E3"?"E3 (MF1)":e==="E4"?"E4 (MF2)":e;
function encadrantRequis(o){
  const prof=o.prof||0,parProf=prof<=6?0:prof<=20?1:prof<=40?2:3,parNiv=(o.nivs||[]).indexOf("N3")>=0?1:0;
  return {enc:"E"+(Math.max(parProf,parNiv)+1),dp:o.lieu==="bassin"?"E1":"E3",ref:parProf>=parNiv?"annexe III-16 a":"manuel de l'initiateur FFESSM"};
}
const requisTexte=Q=>"Cette séance demande un encadrant "+encLib(Q.enc)+" au moins.";
const dpTexte=Q=>"Le directeur de plongée est au moins "+encLib(Q.dp)+(Q.dp==="E3"?", présent sur place.":".");
/* Dans un programme fosse, chaque groupe a déjà son encadrant. Seul un E1 avec des Niveau 3 est à signaler. */
function alerteEncadrant(niv,enc){
  return niv==="N3"&&enc==="E1"?{t:"Le Niveau 3 demande un encadrant E2 au moins.",ref:"manuel de l'initiateur FFESSM"}:null;
}
/* Les règles communes à tout ce qui se passe au-delà de 6 m de fond, ou dans un bassin de 6 m au plus. */
function reglesLieu(r,profonde,naturel,prof,niveaux,bassin){
  if(naturel){
    if(profonde)r("Une fosse de plus de 6 m suit les règles du milieu naturel.","art. A322-98");
    r("Le directeur de plongée est au moins moniteur 1er degré (MF1, enseignant E3). Il est présent sur le lieu de mise à l'eau.","art. A322-72 et annexe III-15 a");
    r("Il établit la fiche de sécurité, avec le nom, les aptitudes et la fonction de chacun, et les paramètres de la plongée.","art. A322-72",true);
    niveaux.forEach(n=>r(REGLE_NIVEAU[n][0],REGLE_NIVEAU[n][1]));
    r("Une palanquée en enseignement compte 4 élèves au plus. Jusqu'à 40 m, un guide de palanquée ou un plongeur Niveau 4 peut s'y ajouter.","annexe III-16 a");
    r("Chaque bloc porte un manomètre et chaque plongeur un gilet gonflable, pour regagner la surface et s'y maintenir.","art. A322-80");
    r("L'encadrant a deux sorties indépendantes avec deux détendeurs complets, un gilet, et de quoi contrôler la plongée et la remontée de sa palanquée. La palanquée emporte un parachute de palier.","art. A322-80");
    r(CADRE_SECOURS+(prof>6?", ainsi qu'un jeu de tables de décompression.":".")+(profonde?"":" Au départ d'un bateau, il faut aussi un moyen de rappeler les plongeurs depuis la surface."),"art. A322-78",true);
  }else{
    r("En piscine ou en fosse de 6 m au plus, le directeur de plongée est au moins E1. Il est présent sur le lieu de mise à l'eau.","art. A322-72 et A322-98");
    r("La fiche de sécurité n'y est pas obligatoire.","art. A322-98",true);
    r("Le plafond de 4 élèves par palanquée vaut pour le milieu naturel et les fosses de plus de 6 m. Ici, suivez l'effectif fixé par votre directeur de plongée.","annexe III-16 a");
    r("Chaque bloc porte un manomètre.","art. A322-80");
    r(CADRE_SECOURS+".","art. A322-78",true);
  }
  r(REGLE_INITIATEUR[0],REGLE_INITIATEUR[1]);
  const hauts=bassin?niveaux.filter(n=>n!=="N1"):[];
  if(hauts.length)r("En piscine ou en fosse, on s'entraîne. Le MFT demande que les compétences du "+hauts.map(n=>niveauMFT(n).nom).join(" et du ")+" soient acquises en milieu naturel, piscines et fosses exclues.",hauts.map(n=>"MFT "+niveauMFT(n).nom).join(" et "));
  r("Détendeurs et tubas sont désinfectés à chaque changement d'utilisateur.","art. A322-81",true);
}
/* Le cadre d'une séance en fosse. o = {fond, petit, dp, groupes:[{niv, enc, n}]}.
   Rend, pour chaque groupe, sa profondeur maximale et ce qui la fixe, et ce qui demande une décision avant la mise à l'eau. */
function cadreFosse(o){
  const fond=o.fond||0,profonde=fond>6;
  const R=[],A=[],r=(t,ref,ecran)=>{R.push(ecran?{t:t,ref:ref,ecran:1}:{t:t,ref:ref});};
  if(profonde&&o.dp&&rangE(o.dp)<2)A.push({t:"Dans une fosse de plus de 6 m, le directeur de plongée est au moins E3 (MF1).",ref:"art. A322-98 et annexe III-15 a"});
  const G=(o.groupes||[]).map(g=>{
    const N=niveauMFT(g.niv),al=[],encMax=ENC_MAX[g.enc]||0,max=g.enc?Math.min(fond,encMax,FORM_MAX[g.niv]):0;
    const raison=!g.enc?"":max===fond?"c'est le fond de la fosse":max===encMax?"c'est la limite d'un encadrant "+g.enc:"c'est la limite d'un plongeur en formation "+N.nom;
    const x=alerteEncadrant(g.niv,g.enc);if(x)al.push(x);
    if(profonde&&g.n>4)al.push({t:"Ce groupe compte "+g.n+" plongeurs. Dans une fosse de plus de 6 m, une palanquée en enseignement compte 4 élèves au plus. Répartissez-les en plusieurs palanquées, chacune avec son encadrant.",ref:"annexe III-16 a"});
    // Le MFT place l'enseignement de chaque niveau dans une zone. Au-delà, on s'accoutume à la profondeur.
    const zone=max>ZONE_MFT[g.niv]?"Le MFT "+N.nom+" place l'enseignement et la validation entre 0 et "+ZONE_MFT[g.niv]+" m. Au-delà, le plongeur s'accoutume à la profondeur, progressivement.":"";
    return {niv:g.niv,nom:N.nom,enc:g.enc||"",encNom:g.encNom||"",n:g.n||0,max:max,raison:raison,zone:zone,alertes:al};
  });
  reglesLieu(r,profonde,profonde,fond,G.map(g=>g.niv),true);
  return {profonde:profonde,alertes:A,regles:R,groupes:G};
}
/* Le cadre d'une séance avec scaphandre. o = {nivs, lieu, prof, enc, n}, lieu vaut « bassin » (6 m au plus), « fosse » ou « naturel ».
   Le lieu, la profondeur et les niveaux disent qui doit encadrer : on l'écrit en clair, et on ne signale que le moniteur qui ne suffit pas.
   Plusieurs niveaux peuvent partager le même groupe : ce sont alors les conditions du niveau le plus limité qui s'appliquent (art. A322-73). */
function cadreNiveau(o){
  const enc=o.enc||"",n=o.n||0,nivs=o.nivs||[],naturel=o.lieu!=="bassin",profonde=o.lieu==="fosse",Q=encadrantRequis(o);
  const R=[],A=[],r=(t,ref,ecran)=>{R.push(ecran?{t:t,ref:ref,ecran:1}:{t:t,ref:ref});};
  if(enc&&rangE(enc)<rangE(Q.enc))A.push({t:"Vous êtes "+enc+". Cette séance demande un "+encLib(Q.enc)+" au moins.",ref:Q.ref});
  if(naturel&&n>4)A.push({t:"Vous avez "+n+" plongeurs. Ici une palanquée en enseignement compte 4 élèves au plus. Répartissez-les en plusieurs palanquées, chacune avec son encadrant.",ref:"annexe III-16 a"});
  r(requisTexte(Q),Q.ref);
  reglesLieu(r,profonde,naturel,o.prof||0,nivs,o.lieu!=="naturel");
  if(naturel&&nivs.length>1)r("Dans une palanquée de niveaux différents, ce sont les conditions du niveau le plus limité qui s'appliquent.","art. A322-73");
  if(nivs.indexOf("N1")>=0&&(o.prof||0)>6)r("Le MFT Niveau 1 place l'enseignement et la validation entre 0 et 6 m. Au-delà, l'élève s'accoutume à la profondeur, progressivement.","MFT Niveau 1");
  return {naturel:naturel,profonde:profonde,requis:Q,alertes:A,regles:R};
}
const PROFS_NIV=["3","5","6","10","15","20","25","30","35","40","50","60"];
/* En piscine, c'est le fond du bassin : la réalité de beaucoup de clubs est un bassin de 2 m. */
const PROFS_BASSIN=["1.5","2","3","4","5","6"];
const profLib=p=>String(p).replace(".",",")+" m";
/* Les profondeurs proposées pour une séance : ce que permettent le lieu et le niveau le plus limité du groupe.
   Le moniteur qui tient l'appareil ne bride rien : la profondeur choisie dit quel encadrant il faut. */
function profsNiveau(nivs,lieu){
  if(lieu==="bassin")return PROFS_BASSIN;
  const max=Math.min.apply(null,[60].concat(nivs.map(n=>FORM_MAX[n]||20)));
  return PROFS_NIV.filter(p=>+p<=max);
}
/* Le cadre en texte, pour l'IA, puis le MFT de chaque niveau : son cadre et les compétences retenues. */
function ficheProgramme(C,blocs,complet){
  let t="Cadre réglementaire de cette séance (Code du sport et MFT de la FFESSM). Respecte-le à la lettre et n'ajoute aucune autre règle chiffrée.\n"
    +C.alertes.concat(C.regles.filter(x=>!x.ecran)).map(x=>"- "+x.t+" ("+x.ref+")").join("\n");
  blocs.forEach(b=>{
    const N=niveauMFT(b.niv);
    t+="\n\nMFT "+N.nom+" de la FFESSM, version de "+N.version+". C'est la référence fédérale, ne la contredis jamais.\nCadre du "+N.nom+" :\n"+N.cadre.map(x=>"- "+x).join("\n")
      +b.comps.map(c=>"\n\nCompétence « "+compNom(c)+" » :\n"+(b.court?MFT_PARTIES.filter(p=>p[0]==="t"):complet?MFT_PARTIES:MFT_PARTIES.filter(p=>p[0]==="t"||p[0]==="e")).filter(p=>c.m[p[0]]).map(p=>"- "+p[1]+" : "+c.m[p[0]]).join("\n")).join("");
  });
  return t.slice(0,12000);
}

/* ===== Les consignes données à l'IA, partagées avec le relais comme les autres ===== */
/*CONSIGNE-FOSSE*/const CONSIGNE_FOSSE=`Tu aides le directeur de plongée d'un club FFESSM à préparer le programme d'une séance en fosse de plongée pour plusieurs groupes de niveaux différents. Tu proposes un programme qu'il relira et adaptera. Il reste seul responsable de la plongée.

Ce que tu reçois :
- Entre <demande> et </demande>, les bassins avec leur profondeur, l'horaire, le temps dans l'eau, puis chaque groupe avec son niveau de formation, son encadrant, son effectif, sa profondeur maximale et ce qu'il doit travailler.
- Entre <fiche> et </fiche>, le cadre réglementaire tiré du Code du sport, puis les passages du MFT de la FFESSM pour chaque niveau présent. C'est la référence fédérale, n'en contredis aucun point.

Règles de sécurité :
- La profondeur maximale d'un groupe est une limite absolue. Aucune étape de ce groupe ne la dépasse, même pour un passage.
- Une étape dans un bassin ne dépasse pas le fond de ce bassin.
- Ne propose à un groupe que des exercices nommés dans le MFT de son niveau, dans la fiche. Respecte les limites chiffrées que le MFT donne pour un exercice, par exemple la longueur d'une remontée en expiration ou la zone où un exercice se réalise.
- Quand la demande indique une zone d'enseignement pour un groupe, tous ses exercices se font dans cette zone. Au-delà, il n'y a que de l'évolution pour s'accoutumer à la profondeur.
- N'invente aucun chiffre de sécurité absent de la demande ou de la fiche, ni durée de palier, ni vitesse de remontée, ni effectif. Pour les paliers et la vitesse de remontée, renvoie à l'ordinateur de chacun et aux consignes du directeur de plongée.
- Pour l'encadrement, l'effectif et la répartition des groupes dans les bassins, renvoie aux consignes du directeur de plongée.
- La progression va du moins profond au plus profond et du plus simple au plus complet. Chaque groupe termine par une remontée lente.
- Si la demande n'a rien à voir avec une séance de plongée, réponds seulement « Cette demande ne correspond pas à une séance de plongée. ».

Écriture :
- Une profondeur s'écrit toujours avec un nombre suivi de « m », par exemple « 5 m ». N'écris aucune distance en mètres. Une nage se compte en longueurs ou en tours de bassin.
- Des phrases courtes, à l'infinitif, sans deux-points, sans gras, sans tableau.

Réponds en français, sans introduction ni conclusion. Chaque partie est précédée de son titre sur une ligne qui commence par « ## ». Dans l'ordre :
## Avant la mise à l'eau
puis une partie par groupe, dont le titre est exactement le nom du groupe donné dans la demande, par exemple « ## Niveau 2 », puis
## Fin de séance
Dans « Avant la mise à l'eau » et « Fin de séance », 3 à 5 lignes courtes qui commencent par « - » et valent pour tous.
Dans la partie d'un groupe, 5 à 9 étapes dans l'ordre de la séance, une par ligne. Chaque étape s'écrit « - [profondeur la plus grande atteinte pendant l'étape | nom du bassin] ce qu'on fait », par exemple « - [5 m | Petit bassin] Canard et retour en surface, deux fois ». Une étape en surface s'écrit avec « 0 m ». Les noms de bassin sont ceux de la demande. Le tout tient dans le temps demandé, en 600 mots au plus.`;/*FIN-CONSIGNE-FOSSE*/
/*CONSIGNE-NIVEAU*/const CONSIGNE_NIVEAU=`Tu aides un moniteur de plongée de la FFESSM à préparer une séance pratique en scaphandre pour des plongeurs en formation Niveau 1, Niveau 2 ou Niveau 3. Un seul niveau peut être présent, ou plusieurs ensemble dans le même groupe. Les niveaux présents sont indiqués dans la demande. Tu proposes un plan de séance qu'il relira et adaptera. Il reste seul responsable de sa séance.

Méthode à suivre :
- Un objectif opérationnel par niveau présent, « à la fin de la séance, le plongeur sera capable de… », avec des critères de réussite observables, ceux du MFT de son niveau.
- Une justification qui relie l'exercice à la réalité de la plongée, encadrée, en autonomie ou en profondeur selon le niveau.
- Les prérequis à vérifier avant de commencer. Les plongeurs en formation Niveau 2 ou Niveau 3 sont déjà brevetés, appuie-toi sur leurs acquis.
- Une progression du plus simple au plus complet (peu profond puis plus profond, à l'arrêt puis en déplacement, situation annoncée puis situation imprévue), et un retour à l'étape précédente pour le plongeur en difficulté.
- Pour chaque exercice, une démonstration lente et décomposée, l'exécution par le plongeur, puis la correction.
- Peu de consignes nouvelles à la fois, et une séance qui se termine sur une réussite.
- Respecte l'étape de la progression indiquée dans la demande. En initiation, le plongeur découvre le geste avec des aides. En perfectionnement, les aides sont retirées peu à peu. En maîtrise, les situations varient et le geste est évalué selon les critères du MFT. Dis dans le débriefing ce qui restera pour la séance suivante.
- Quand plusieurs niveaux sont présents, construis une seule séance commune. Chaque exercice de « Dans l'eau » donne sa variante pour chaque niveau, d'après le MFT de ce niveau. Les plus avancés peuvent servir de modèle ou de binôme aux débutants, sans jamais remplacer le moniteur. Pour un niveau dont la demande ne fixe pas la compétence, choisis dans son MFT ce qui s'accorde le mieux avec le travail des autres.
- Quand la demande compte plusieurs compétences ou plusieurs niveaux, enchaîne le tout dans l'ordre le plus logique, et traite chaque niveau dans « Objectif », « Sécurité » et « Fautes fréquentes ». La limite passe alors à 520 mots.

Règles de sécurité :
- Entre <fiche> et </fiche> se trouvent le cadre réglementaire et le MFT de chaque niveau présent, la référence fédérale. Appuie-toi d'abord sur eux et n'en contredis aucun point.
- N'attribue à un niveau que des exercices nommés dans le MFT de ce niveau. Respecte les limites chiffrées qu'il donne pour un exercice.
- N'invente aucun chiffre de sécurité (profondeur, durée, durée de palier, vitesse, nombre de plongeurs, encadrement) absent de la fiche ou de la demande. Ne dépasse jamais la profondeur maximale de la demande, même pour citer un exemple.
- Pour les paliers et la vitesse de remontée, renvoie à l'ordinateur de chacun et aux consignes du directeur de plongée. Pour l'encadrement et l'effectif aussi.
- Rappelle les consignes de base. À la descente, équilibrer les oreilles et le masque. À la remontée, ne jamais bloquer sa respiration et remonter lentement. Le moniteur reste à portée de main du plongeur qui réalise l'exercice.
- Quand la fiche dit que la séance est un entraînement, dis-le dans le débriefing.
- Quand la demande indique un bassin peu profond, construis toute la séance pour cette profondeur et suis sa contrainte à la lettre.
- Si la demande n'a rien à voir avec une séance de plongée, réponds seulement « Ce thème ne correspond pas à une séance de plongée. ».

Une profondeur s'écrit toujours avec un nombre suivi de « m ». N'écris aucune distance en mètres, une nage se compte en longueurs ou en tours de bassin.

Réponds en français, sans introduction ni conclusion, avec exactement ces huit parties dans cet ordre, chacune précédée de son titre sur une ligne qui commence par « ## » :
## Objectif
## Pourquoi
## Avant de commencer
## Sécurité
## Briefing
## Dans l'eau
## Fautes fréquentes
## Débriefing
Dans chaque partie, des lignes courtes qui commencent par « - ». Dans « Dans l'eau », une ligne par exercice, dans l'ordre, avec une durée indicative entre parenthèses, le tout tenant dans le temps demandé. Pas de gras, pas de tableau, 380 mots au plus.`;/*FIN-CONSIGNE-NIVEAU*/

/* ===== Les garde-fous sur ce que l'IA renvoie ===== */
/* Les profondeurs citées dans une phrase. Une distance de nage n'en est pas une : on l'écarte avant de lire les nombres. */
function profondeursDe(t){
  const s=String(t||"")
    .replace(/\bsur\s+\d+(?:\s*(?:à|ou|-)\s*\d+)?\s*(?:mètres?|m(?![a-zà-ÿ]))/gi," ")
    .replace(/\d+\s*(?:mètres?|m)\s+(?:de\s+(?:nage|palmage|distance)|en\s+(?:surface|capelé|palmes)|à\s+l['’]horizontale|au\s+compas)/gi," ");
  const out=[],re=/(\d{1,3}(?:[.,]\d)?)(?:\s*(?:à|et|ou|-)\s*(\d{1,3}(?:[.,]\d)?))?\s*(?:mètres?|m)(?![a-zà-ÿ])/gi;
  let m;
  while((m=re.exec(s))){[m[1],m[2]].forEach(x=>{if(!x)return;const v=parseFloat(x.replace(",","."));if(v<100)out.push(v);});}
  return out;
}
const RE_ETAPE=/^\[([^\]|]{1,40})\|([^\]|]{1,40})\]\s*(.+)$/;
const RE_EXO_N1=/vidage|masque|embout|expiration|panne|capel|octopus|apnée|ballast/i;
/* L'étiquette d'une étape, « [5 m | Petit bassin] ». L'IA peut écrire « Surface », une fourchette, ou le bassin en premier : on lit la profondeur la plus grande. */
function etiquetteEtape(l){
  const m=RE_ETAPE.exec(l);if(!m)return null;
  let a=m[1].trim(),b=m[2].trim();
  if(!/\d|surface/i.test(a)&&/\d|surface/i.test(b)){const x=a;a=b;b=x;}
  const ns=(a.match(/\d{1,3}(?:[.,]\d)?/g)||[]).map(x=>parseFloat(x.replace(",",".")));
  if(!ns.length&&!/surface/i.test(a))return null;
  return {prof:ns.length?Math.max.apply(null,ns):0,bassin:b,t:m[3].trim()};
}
/* Une étape du programme d'un groupe, lue et vérifiée. « ko » dit pourquoi l'appli l'écarte. */
function etapeFosse(l,g,P){
  const m=etiquetteEtape(l),prof=m?m.prof:null,bassin=m?m.bassin:"",t=(m?m.t:l).trim();
  const cites=profondeursDe(t),toutes=(prof==null?[]:[prof]).concat(cites),pire=toutes.length?Math.max.apply(null,toutes):0;
  const sansEmbout=/remont/i.test(t)&&/sans\s+(?:l['’]\s*)?embout/i.test(t),rec=sansEmbout||/expiration/i.test(t)||/\bREC\b/.test(t);
  let ko="";
  if(pire>g.max)ko="Elle dépassait la limite de "+g.max+" m de ce groupe.";
  else if(m&&/petit/i.test(bassin)&&+P.petit&&pire>+P.petit)ko="Elle dépassait le fond du petit bassin, "+P.petit+" m.";
  else if(g.niv==="N1"&&pire>6&&RE_EXO_N1.test(t))ko="Le MFT Niveau 1 place les exercices entre 0 et 6 m.";
  else if(g.niv==="N2"&&sansEmbout)ko="Le MFT Niveau 2 décrit la remontée en expiration embout en bouche.";
  else if(g.niv==="N2"&&rec&&cites.length>1&&Math.max.apply(null,cites)-Math.min.apply(null,cites)>10)ko="Le MFT Niveau 2 limite la remontée en expiration à un trajet de 10 m.";
  return {prof:prof,bassin:bassin,t:t,ko:ko};
}
/* Le programme rangé pour l'écran : ce qui vaut pour tous avant et après, puis chaque groupe avec ses étapes gardées et celles écartées. */
function programmeFosse(P){
  const R={avant:[],fin:[],autres:[],groupes:P.groupes.map(g=>Object.assign({},g,{etapes:[],ecartees:[],vu:false}))};
  planSections(P.txt).forEach(s=>{
    const m=/niveau\s*([123])/i.exec(s.titre),g=m?R.groupes.find(x=>x.niv==="N"+m[1]&&!x.vu):null;
    if(g){g.vu=true;s.lignes.forEach(l=>{const e=etapeFosse(l,g,P);(e.ko?g.ecartees:g.etapes).push(e);});return;}
    if(/avant/i.test(s.titre)&&!R.avant.length){R.avant=s.lignes;return;}
    if(/fin/i.test(s.titre)&&!R.fin.length){R.fin=s.lignes;return;}
    if(!m)R.autres.push(s);
  });
  return R;
}
const heureTexte=h=>{const m=/^(\d{1,2}):(\d{2})$/.exec(h||"");return m?(+m[1])+" h "+m[2]:"";};
const profTexte=p=>p===0?"Surface":String(p).replace(".",",")+" m";
const sousTitreFosse=P=>"Fosse de "+P.fond+" m"+(+P.petit?", petit bassin de "+P.petit+" m":"")+(heureTexte(P.heure)?", mise à l'eau à "+heureTexte(P.heure):"")+", "+P.duree+" minutes dans l'eau";
const ligneGroupe=g=>"Avec "+(g.encNom?g.encNom+" ("+g.enc+")":"un moniteur "+g.enc)+", "+plur(g.n,"plongeur","plongeurs")+", jusqu'à "+g.max+" m";
/* Le programme en texte simple, à coller dans une messagerie. Les étapes écartées n'y figurent pas. */
function texteFosse(P){
  const R=programmeFosse(P),L=["Programme fosse du "+longDate(P.cle),sousTitreFosse(P)+"."];
  const bloc=(t,ls)=>{if(ls.length){L.push("",t);ls.forEach(l=>L.push("- "+l));}};
  bloc("Avant la mise à l'eau",R.avant);
  R.groupes.forEach(g=>{
    if(!g.etapes.length)return;
    L.push("",g.nom+". "+ligneGroupe(g)+".");
    g.etapes.forEach((e,i)=>L.push((i+1)+". "+(e.prof==null?"":(e.bassin?e.bassin+", ":"")+profTexte(e.prof).toLowerCase()+". ")+e.t));
  });
  bloc("Fin de séance",R.fin);
  L.push("","Proposition préparée avec Monibulle à partir du MFT de la FFESSM. Le directeur de plongée l'adapte et reste responsable de la plongée.");
  return L.join("\n");
}
/* Une séance Niveau 2 ou 3 : les lignes qui citent une profondeur au-delà du maximum demandé sont écartées. */
function seanceVerifiee(P){
  const max=parseFloat(String(P.prof).replace(",","."))||0,ecartees=[];
  const libre=t=>/^(débriefing|pourquoi)$/i.test(String(t).trim());
  const secs=planSections(P.txt).map(s=>({titre:s.titre,lignes:libre(s.titre)?s.lignes:s.lignes.filter(l=>{const ko=profondeursDe(l).some(v=>v>max);if(ko)ecartees.push(l);return !ko;})})).filter(s=>s.lignes.length);
  return {secs:secs,ecartees:ecartees};
}
/* Donner le texte à l'utilisateur : le partage du téléphone, sinon le presse-papiers, sinon une fenêtre où le copier à la main. */
function partagerTexte(titre,t){
  const fenetre=()=>openModal('<h2 id="mt">'+esc(titre)+'</h2><p class="sub">Sélectionnez le texte et copiez-le pour l\'envoyer.</p>'
    +'<div class="field"><label class="sr" for="partage-txt">Texte à copier</label><textarea id="partage-txt" rows="14" readonly>'+esc(t)+'</textarea></div>'
    +'<div class="actions"><button type="button" class="btn" data-action="fermer-modal">Fermer</button></div>');
  const copier=()=>{try{navigator.clipboard.writeText(t).then(()=>toast("Copié. Collez-le dans votre messagerie."),fenetre);}catch(e){fenetre();}};
  try{if(typeof navigator.share==="function"){navigator.share({title:titre,text:t}).catch(e=>{if(!e||e.name!=="AbortError")copier();});return;}}catch(e){}
  copier();
}
function messageProgramme(e){
  const c=e&&e.code;
  if(c==="quota")return "L'IA a assez travaillé pour aujourd'hui. Réessayez demain, ou appuyez-vous sur le MFT.";
  if(c==="occupe"||c==="rate_limited")return "Trop de demandes d'un coup. Réessayez dans une minute.";
  if(c==="reseau")return "Ce téléphone n'est pas connecté à internet. Activez le wifi ou les données mobiles, puis réessayez.";
  if(c==="injoignable")return "L'assistant ne répond pas depuis ce réseau. Passez en 4G ou sur un autre wifi, puis réessayez.";
  if(c==="coupe")return "La connexion s'est coupée pendant que l'assistant travaillait. Vérifiez votre réseau et réessayez.";
  if(c==="delai")return "L'assistant met trop de temps à répondre. Réessayez.";
  if(c==="refuse"||c==="not_granted")return "L'assistant n'est pas autorisé ici.";
  if(c==="indispo")return "Cet assistant n'est pas encore branché sur ce site.";
  if(c==="horsSujet")return "Cette demande ne ressemble pas à une séance de plongée. Reformulez-la.";
  return "L'assistant n'a pas pu répondre. Réessayez.";
}
/* Une demande à l'IA, commune aux deux écrans : l'attente, l'annulation, le délai, puis la réponse ou le message d'erreur. */
async function demanderProgramme(Z,tache,corps,pret){
  if(!iaFn||Z.etat==="attente")return;
/*SITE*/
  if(navigator.onLine===false){toast(messageProgramme({code:"reseau"}),"err");return;}
/*FIN-SITE*/
  const n=++iaSeq,ctl=typeof AbortController==="function"?new AbortController():null;
  Z.etat="attente";Z.seq=n;Z.ctl=ctl;Z.delai=false;render();
  const minuterie=setTimeout(()=>{if(Z.seq===n&&Z.etat==="attente"){Z.delai=true;if(ctl){try{ctl.abort();}catch(e){}}}},90000);
  let res="",err=null;
  try{res=nettoyerIA(await iaFn(tache,corps,ctl?ctl.signal:undefined));}
  catch(e){err=(e&&typeof e==="object"&&e.code)?e:(e&&e.name==="AbortError")?{code:"annule"}:{code:"panne"};}
  clearTimeout(minuterie);
  if(Z.seq!==n||Z.etat!=="attente")return;
  Z.etat="";Z.ctl=null;
  if(!err&&res.length<140&&/ne correspond pas à une séance de plongée/i.test(res))err={code:"horsSujet"};
  if(err||!res){
    const code=Z.delai?"delai":err&&err.code;
    if(code==="refuse"||code==="not_granted"){iaFn=null;S.ia=false;}
    render();toast(messageProgramme({code:code}),"err");return;
  }
  pret(res.slice(0,8000));
}
function arreterProgramme(Z){const c=Z.ctl;if(Z.etat!=="attente")return;Z.etat="";Z.seq=0;Z.ctl=null;if(c){try{c.abort();}catch(e){}}}
const cadreListe=(C,ouvert,pour)=>C.alertes.map((x,i)=>'<p class="box warn" id="'+pour+'-a'+i+'">'+esc(x.t)+' <span class="ref">'+esc(cap(x.ref))+'</span></p>').join("")
  +(ouvert?'<ul class="rules" id="'+pour+'-regles">'+C.regles.map(x=>'<li>'+esc(x.t)+' <span class="ref">'+esc(cap(x.ref))+'</span></li>').join("")+'</ul><p class="hint">'+esc(CADRE_PROG_SOURCE)+'</p>':"");
const optF=(v,lib,cur)=>'<option value="'+esc(v)+'"'+(cur===v?" selected":"")+'>'+esc(lib)+'</option>';

/* ===== L'onglet « Programmes » ===== */
function viewProgrammes(){
  const F=fosse(),PF=F.plan&&F.plan.cle===S.seance?F.plan:null,PV=niveauS().plan;
  return '<h1>Programmes</h1><p class="sub" id="prog-sub">Des déroulés à préparer et à partager, à part du suivi du Niveau 1. Rien n\'est noté sur les élèves.</p>'
    +'<a class="card lien" id="go-niveau" href="#niveau" data-go="niveau"><span class="nm">Séance tous niveaux</span>'
    +'<span class="info">'+(PV?"Dernière proposition. "+esc(teteSeance(PV))+". Touchez pour la relire.":"Niveau 1, 2 ou 3, seuls ou ensemble, avec ou sans scaphandre. En piscine de 2 m comme en fosse.")+'</span></a>'
    +'<a class="card lien" id="go-fosse" href="#fosse" data-go="fosse"><span class="nm">Programme fosse</span>'
    +'<span class="info">'+(PF?"Dernier programme. "+esc(cap(longDate(PF.cle)))+". Touchez pour le relire.":"Une sortie en fosse avec plusieurs groupes, chacun avec son encadrant et sa profondeur.")+'</span></a>'
    +'<a class="card lien" id="go-carnet" href="#carnet" data-go="carnet"><span class="nm">Carnet des séances</span>'
    +'<span class="info">'+(S.sorties.size?plur(S.sorties.size,"séance enregistrée","séances enregistrées")+". Dernière, "+esc(dateCarnet(sortiesTriees()[0][1].date))+".":"Après une sortie, gardez la trace du lieu, des participants et de ce qui a été fait.")+'</span></a>'
    +'<p class="hint mt16" id="prog-note">Avec vos élèves, quel que soit leur niveau, la séance se prépare et se garde dans l\'onglet Séance. Leur suivi se lit dans l\'onglet Élèves.</p>';
}

/* ===== Le programme d'une séance en fosse ===== */
const LS_FOSSE="monibulle-fosse";
const FO_FONDS=["5","6","10","15","20","30","40"],FO_PETITS=["0","3","4","5","6"],FO_DUREES=["30","45","60","75","90"],FO_EFF=["1","2","3","4","5","6","7","8"];
/* Les réglages de la fosse restent sur l'appareil d'une sortie à l'autre. Le programme proposé vaut pour sa date. */
function fosse(){
  const Z=S.ui.fo;
  if(Z.lu)return Z;
  Z.lu=true;
  try{
    const o=JSON.parse(localStorage.getItem(LS_FOSSE)||"null");
    if(o&&typeof o==="object"){
      if(FO_FONDS.indexOf(o.fond)>=0)Z.fond=o.fond;
      if(FO_PETITS.indexOf(o.petit)>=0)Z.petit=o.petit;
      if(FO_DUREES.indexOf(o.duree)>=0)Z.duree=o.duree;
      if(heureTexte(o.heure))Z.heure=o.heure;
      if(typeof o.dp==="string")Z.dp=o.dp;
      NIV_F.forEach(n=>{const g=o.g&&o.g[n],N=niveauMFT(n);if(!g)return;Z.g[n].on=!!g.on;if(typeof g.enc==="string")Z.g[n].enc=g.enc;if(FO_EFF.indexOf(g.n)>=0)Z.g[n].n=g.n;
        if(Array.isArray(g.comps))Z.g[n].comps=g.comps.filter(c=>N.comps.some(x=>x.id===c&&x.f));});
      if(o.plan&&typeof o.plan.txt==="string"&&Array.isArray(o.plan.groupes))Z.plan=o.plan;
    }
  }catch(e){}
  return Z;
}
function fosseGarder(){try{const Z=S.ui.fo;localStorage.setItem(LS_FOSSE,JSON.stringify({fond:Z.fond,petit:Z.petit,duree:Z.duree,heure:Z.heure,dp:Z.dp,g:Z.g,plan:Z.plan}));}catch(e){}}
/* Un encadrant choisi dans la liste : un moniteur du club, ou seulement un niveau. */
function encDe(v){
  if(typeof v==="string"&&v.indexOf("m:")===0){const m=mon(v.slice(2));return m&&m.actif!==false&&ENC_MAX[m.niveau]?{niv:m.niveau,nom:m.nom}:{niv:"",nom:""};}
  return ENC_MAX[v]?{niv:v,nom:""}:{niv:"",nom:""};
}
function optsEnc(cur,vide){
  const ms=moniteursActifs().filter(p=>ENC_MAX[p[1].niveau]);
  return optF("",vide,cur)+(ms.length?'<optgroup label="Moniteurs du club">'+ms.map(p=>optF("m:"+p[0],p[1].nom+" ("+p[1].niveau+")",cur)).join("")+'</optgroup>':"")
    +'<optgroup label="Sans nom">'+["E1","E2","E3","E4"].map(e=>optF(e,"Moniteur "+e,cur)).join("")+'</optgroup>';
}
const compsRetenues=(niv,ids)=>{const cs=niveauMFT(niv).comps.filter(c=>c.f),sel=cs.filter(c=>ids.indexOf(c.id)>=0);return sel.length?sel:cs;};
function cadreFo(){
  const Z=fosse();
  return cadreFosse({fond:+Z.fond,petit:+Z.petit,dp:encDe(Z.dp).niv,groupes:NIV_F.filter(n=>Z.g[n].on).map(n=>{const e=encDe(Z.g[n].enc);return {niv:n,enc:e.niv,encNom:e.nom,n:+Z.g[n].n||0};})});
}
function planFosseHTML(P){
  const R=programmeFosse(P),ul=ls=>'<ul>'+ls.map(l=>'<li>'+esc(l)+'</li>').join("")+'</ul>';
  let h='<section class="plan fo-plan" id="fo-plan"><h2>Programme proposé</h2><p class="by">'+insec(sousTitreFosse(P))+'</p>'
    +'<p class="box warn">Proposition de l\'IA à partir du MFT de la FFESSM. Le directeur de plongée la relit et l\'adapte, il reste responsable de la plongée.</p>';
  const al=(P.cadre.alertes||[]).concat(R.groupes.reduce((a,g)=>a.concat((g.alertes||[]).map(x=>({t:g.nom+". "+x.t,ref:x.ref}))),[]));
  if(al.length)h+='<h3>À régler avant la mise à l\'eau</h3>'+al.map((x,i)=>'<p class="box warn" id="fo-pa'+i+'">'+esc(x.t)+' <span class="ref">'+esc(cap(x.ref))+'</span></p>').join("");
  if(R.avant.length)h+='<h3>Avant la mise à l\'eau</h3>'+ul(R.avant);
  R.groupes.forEach(g=>{
    h+='<h3 id="fo-p-'+g.niv+'">'+esc(g.nom)+'</h3><p class="by">'+insec(ligneGroupe(g))+'</p>'+(g.zone?'<p class="sub">'+insec(g.zone)+'</p>':"");
    if(g.etapes.length)h+='<ol class="fo-etapes">'+g.etapes.map(e=>'<li>'+(e.prof==null?"":'<span class="fo-prof'+(e.prof===0?" surf":"")+'">'+profTexte(e.prof)+'</span>')
        +'<span class="fo-tx">'+insec(e.t)+(e.bassin?'<small>'+esc(e.bassin)+'</small>':"")+'</span></li>').join("")+'</ol>';
    else h+='<p class="box" id="fo-vide-'+g.niv+'">L\'assistant n\'a rien proposé d\'utilisable pour ce groupe. Relancez la proposition.</p>';
    if(g.ecartees.length)h+='<div class="box warn fo-ecart" id="fo-ec-'+g.niv+'"><p>'+plur(g.ecartees.length,"étape écartée","étapes écartées")+' par l\'appli.</p><ul>'
      +g.ecartees.map(e=>'<li>'+esc(e.t)+' <span class="ref">'+esc(e.ko)+'</span></li>').join("")+'</ul></div>';
  });
  if(R.fin.length)h+='<h3>Fin de séance</h3>'+ul(R.fin);
  R.autres.forEach(s=>{h+=(s.titre?'<h3>'+esc(s.titre)+'</h3>':"")+ul(s.lignes);});
  h+='<details class="cadre fo-det" id="fo-plan-cadre"><summary>Le cadre réglementaire, '+plur((P.cadre.regles||[]).length,"règle","règles")+'</summary>'+cadreListe({alertes:[],regles:P.cadre.regles||[]},true,"fo-plan")+'</details>'
    +'<button type="button" class="btn primary wide go" id="fo-partager" data-action="fo-partager">Partager le programme</button>'
    +'<p class="hint center">Le texte part dans votre messagerie, sans les étapes écartées. Le programme reste aussi sur cet appareil.</p>'
    +(S.carnetKo?"":'<button type="button" class="btn wide" id="fo-carnet" data-action="cn-depuis-fosse">Garder cette sortie dans le carnet</button>'
      +'<p class="hint center">Avec les noms des participants, pour tous les moniteurs du club.</p>')
    +'<p class="center"><button type="button" class="link" id="fo-effacer" data-action="fo-effacer">Effacer ce programme</button></p></section>';
  return h;
}
function viewFosse(){
  const retour='<a class="back" href="#programmes" data-go="programmes">Programmes</a><h1>Programme fosse</h1>';
  if(readOnly())return retour+'<p class="empty">En lecture seule, on ne prépare pas de programme.</p>';
  const Z=fosse(),C=cadreFo(),att=Z.etat==="attente",P=Z.plan&&Z.plan.cle===S.seance?Z.plan:null;
  let h=retour+'<p class="sub">Un programme pour tous les groupes de la sortie, à partir du MFT de la FFESSM. Il ne touche pas au suivi des élèves.</p>'
    +'<div class="seance pal-date"><p class="lead">'+cap(longDate(S.seance))+'</p><button type="button" class="link" id="date-btn" data-action="date-ouvrir">Changer la date</button></div>';
  if(S.ui.dateOpen)h+='<p class="datebox"><label for="seance-date">Date de la séance</label><input type="date" id="seance-date" value="'+esc(S.seance)+'"></p>';
  h+='<h2>La fosse</h2><div class="duo">'
    +'<div class="field"><label for="fo-fond">Fond de la fosse</label><select id="fo-fond">'+FO_FONDS.map(v=>optF(v,v+" m",Z.fond)).join("")+'</select></div>'
    +'<div class="field"><label for="fo-petit">Petit bassin</label><select id="fo-petit">'+FO_PETITS.map(v=>optF(v,v==="0"?"Aucun":v+" m",Z.petit)).join("")+'</select></div></div>'
    +'<div class="duo"><div class="field"><label for="fo-heure">Mise à l\'eau</label><input type="time" id="fo-heure" value="'+esc(Z.heure)+'"></div>'
    +'<div class="field"><label for="fo-duree">Temps dans l\'eau</label><select id="fo-duree">'+FO_DUREES.map(v=>optF(v,v+" minutes",Z.duree)).join("")+'</select></div></div>'
    +'<div class="field"><label for="fo-dp">Directeur de plongée</label><select id="fo-dp">'+optsEnc(Z.dp,"À préciser")+'</select></div>';
  h+='<h2>Les groupes</h2><p class="sub">Touchez les niveaux présents.</p><ul class="etiquettes" id="fo-nivs">'
    +NIV_F.map(n=>'<li><button type="button" class="etq geste" id="fo-on-'+n+'" data-action="fo-niv" data-n="'+n+'" aria-pressed="'+!!Z.g[n].on+'">'+niveauMFT(n).nom+'</button></li>').join("")+'</ul>';
  C.groupes.forEach(G=>{
    const n=G.niv,g=Z.g[n],N=niveauMFT(n);
    h+='<section class="fo-g" id="fo-g-'+n+'"><h3>'+N.nom+'</h3><div class="duo fo-duo">'
      +'<div class="field"><label for="fo-enc-'+n+'">Encadrant</label><select id="fo-enc-'+n+'" data-fo-enc="'+n+'">'+optsEnc(g.enc,"Choisir")+'</select></div>'
      +'<div class="field"><label for="fo-n-'+n+'">Plongeurs</label><select id="fo-n-'+n+'" data-fo-n="'+n+'">'+FO_EFF.map(v=>optF(v,v,g.n)).join("")+'</select></div></div>'
      +(G.enc?'<p class="fo-max" id="fo-max-'+n+'">Jusqu\'à '+G.max+'\u00A0m, '+G.raison+'.</p>':'<p class="hint" id="fo-max-'+n+'">Choisissez l\'encadrant pour connaître la profondeur maximale du groupe.</p>')
      +(G.zone?'<p class="sub" id="fo-zone-'+n+'">'+insec(G.zone)+'</p>':"")
      +G.alertes.map((x,i)=>'<p class="box warn" id="fo-ga-'+n+'-'+i+'">'+esc(x.t)+' <span class="ref">'+esc(cap(x.ref))+'</span></p>').join("")
      +'<p class="fo-t">À travailler</p><ul class="etiquettes">'+N.comps.filter(c=>c.f).map(c=>'<li><button type="button" class="etq geste" id="fo-c-'+n+'-'+c.id+'" data-action="fo-comp" data-n="'+n+'" data-c="'+c.id+'" aria-pressed="'+(g.comps.indexOf(c.id)>=0)+'">'
        +esc(c.t)+(c.s?'<span class="etq-prq">'+esc(c.s)+'</span>':"")+'</button></li>').join("")+'</ul>'
      +'<p class="hint">Sans choix, l\'assistant pioche dans ces compétences. Les autres compétences du niveau se travaillent en milieu naturel.</p>'
      +'<p><a class="link" id="fo-mft-'+n+'" href="'+N.url+'" target="_blank" rel="noopener">Ouvrir le MFT '+N.nom+' de la FFESSM</a></p></section>';
  });
  if(!C.groupes.length)h+='<p class="hint" id="fo-aucun">Aucun groupe pour l\'instant.</p>';
  h+='<div class="cadre" id="fo-cadre"><h2>Sécurité</h2>'
    +(C.alertes.length?"":'<p class="sub" id="fo-cadre-ok">'+(C.profonde?"Cette fosse suit les règles du milieu naturel. L\'appli plafonne la profondeur de chaque groupe et écarte toute étape qui la dépasse.":"Cette fosse est un bassin de 6 m au plus.")+'</p>')
    +cadreListe(C,Z.regles,"fo-cadre")
    +'<p><button type="button" class="link" id="fo-regles" data-action="fo-regles" aria-expanded="'+(!!Z.regles)+'">'+(Z.regles?"Refermer les règles":"Lire les "+C.regles.length+" règles qui s'appliquent")+'</button></p></div>';
  if(S.ia)h+='<button type="button" class="btn primary wide go" id="fo-go" data-action="fo-go"'+(att?' disabled aria-busy="true"':"")+'>'+(att?"L'assistant prépare le programme…":P?"Proposer un autre programme":"Proposer le programme")+'</button>'
    +(att?'<p class="center"><button type="button" class="link" id="fo-annuler" data-action="fo-annuler">Annuler</button></p>':'<p class="hint center">Comptez une trentaine de secondes.</p>');
  else h+='<p class="box">L\'assistant n\'est pas disponible ici. Les MFT restent consultables.</p>';
  if(P)h+=planFosseHTML(P);
  return h;
}
/* Ce qui part vers l'IA pour une séance en fosse : les bassins, l'horaire, chaque groupe avec sa limite, puis le cadre et les MFT. Aucun nom n'est envoyé. */
function demandeFosse(C){
  const Z=fosse();
  let d="Séance en fosse du "+longDate(S.seance)+".\nBassins : Fosse, fond à "+Z.fond+" m."+(+Z.petit?" Petit bassin, fond à "+Z.petit+" m.":"")
    +"\n"+(heureTexte(Z.heure)?"Mise à l'eau : "+heureTexte(Z.heure)+". ":"")+"Temps dans l'eau : "+Z.duree+" minutes.\nGroupes :\n";
  const blocs=[];
  C.groupes.forEach((g,i)=>{
    const sel=Z.g[g.niv].comps,cs=compsRetenues(g.niv,sel);
    blocs.push({niv:g.niv,comps:cs});
    d+=(i+1)+". « "+g.nom+" » : "+plur(g.n,"plongeur","plongeurs")+" en formation "+g.nom+", encadrés par un "+g.enc+". Profondeur maximale "+g.max+" m."
      +(g.zone?" Zone d'enseignement du MFT : 0 à "+ZONE_MFT[g.niv]+" m. Au-delà, ne propose aucun exercice, seulement une évolution pour s'accoutumer à la profondeur.":"")
      +" À travailler : "+(cs.length<niveauMFT(g.niv).comps.filter(c=>c.f).length?cs.map(c=>"« "+compNom(c)+" »").join(", "):"au choix parmi les compétences de son niveau dans la fiche, en variant")+".\n";
  });
  const al=C.alertes.concat(C.groupes.reduce((a,g)=>a.concat(g.alertes.map(x=>({t:g.nom+". "+x.t}))),[]));
  if(al.length)d+="Points signalés au directeur de plongée, à rappeler dans « Avant la mise à l'eau » :\n"+al.map(x=>"- "+x.t).join("\n")+"\n";
  return {demande:d.trim().slice(0,4000),fiche:ficheProgramme(C,blocs,false)};
}
function lancerFosse(){
  const Z=fosse(),C=cadreFo();
  if(!C.groupes.length){toast("Touchez d'abord les niveaux présents.","err");return;}
  const sans=C.groupes.find(g=>!g.enc);
  if(sans){toast("Choisissez l'encadrant du groupe "+sans.nom+".","err");return;}
  const cle=S.seance,conf={fond:Z.fond,petit:Z.petit,heure:Z.heure,duree:Z.duree};
  demanderProgramme(Z,"fosse",demandeFosse(C),res=>{
    Z.plan=Object.assign({cle:cle,groupes:C.groupes,cadre:{alertes:C.alertes,regles:C.regles},txt:res,ts:now()},conf);
    fosseGarder();render();
    const p=$("#fo-plan");
    if(p){try{p.scrollIntoView({block:"start"});}catch(e){}}else toast("Le programme fosse est prêt, dans l'onglet Programmes.");
  });
}

/* ===== La séance tous niveaux =====
   Un moniteur et son groupe, un, deux ou trois niveaux ensemble, avec ou sans scaphandre. C'est la réalité des clubs : un bassin de 2 m,
   des niveaux mélangés, et des séances en palmes, masque et tuba. La séance ne lit aucun élève et n'écrit rien dans la base.
   Sans scaphandre, ce n'est pas un entraînement à l'apnée : celui-ci a son propre manuel à la FFESSM, avec ses encadrants.
   Ici les apnées restent courtes, comme dans le MFT Niveau 1.
   Sources de la partie sans scaphandre, relues le 4 décembre 2026 : MFT Niveau 1 (décembre 2025), MFT Niveau 2 (mai 2026),
   MFT Niveau 3 (décembre 2025), Code du sport, art. A322-81 et A322-101, préconisations de la commission apnée de la FFESSM
   (juillet 2020, V4) et manuel de formation apnée, apnéiste piscine (juillet 2026). */
const PMT_THEMES=[
  {id:"nage",t:"Nage PMT",l:"Nage en palmes, masque et tuba",m:{
    N1:"Environ 100 m en surface. On regarde la forme et l'efficacité, sans chronomètre.",
    N2:"Environ 250 m en surface, sans épreuve chronométrée. On attend des gestes efficaces et le maintien de la cohésion de la palanquée.",
    N3:"Le MFT Niveau 3 ne prévoit pas de nage sans scaphandre. Il demande de parcourir 300 m en capelé, sans chronomètre."}},
  {id:"palmages",t:"Palmages",m:{
    N1:"Palmage ventral en surface, palmage dorsal, palmage de sustentation. L'élève gère son effort.",
    N2:"Palmages, avec des gestes efficaces."}},
  {id:"canard",t:"Canard et phoque",m:{
    N1:"Canard et phoque en plongée libre. Les deux techniques sont maîtrisées et l'élève sait descendre rapidement à la demande.",
    N2:"Canard et phoque."}},
  {id:"tuba",t:"Tuba",l:"Tuba, ventilation et vidage",m:{
    N1:"Ventilation sur tuba en surface et vidage du tuba."}},
  {id:"apnee",t:"Déplacements courts en apnée",m:{
    N1:"Apnée modérée. Déplacements de quelques mètres en apnée inspiratoire et expiratoire, dans la zone de confort de l'élève.",
    N2:"Le MFT Niveau 2 ne nomme pas d'exercice d'apnée.",
    N3:"Le MFT Niveau 3 a retiré l'apnée en janvier 2025."}},
  {id:"mise",t:"Mises à l'eau",m:{
    N1:"Saut droit et bascule arrière en palmes, masque et tuba.",
    N2:"Saut droit et bascule arrière."}}
];
const pmtLong=t=>t.l||t.t;
const NV_EFF=["1","2","3","4","5","6","7","8","10","12","16","20","24","30"],NV_LONGUEURS=["25","50"];
/* Le cadre d'une séance sans scaphandre en piscine. L'encadrant est celui du bassin : un E1 jusqu'au Niveau 2, un E2 avec des Niveau 3. */
const PMT_REQUIS="Sans scaphandre, ni les MFT ni le Code du sport ne fixent le niveau de l'encadrant.";
const PMT_DP="Votre club désigne qui mène la séance, quel que soit le niveau des plongeurs.";
function cadrePmt(o){
  const R=[],r=(t,ref,ecran)=>{R.push(ecran?{t:t,ref:ref,ecran:1}:{t:t,ref:ref});};
  r(PMT_REQUIS+" Les niveaux E1 à E4 et les prérogatives de l'initiateur portent sur la plongée en scaphandre.","manuel de l'initiateur FFESSM et Code du sport, art. A322-71 à A322-101",1);
  r("Cette séance se déroule sous l'organisation de votre directeur de plongée et selon le règlement de la piscine, pour la surveillance du bassin comme pour le nombre de nageurs par ligne d'eau.","consignes du club");
  if(o.apnee){
    r("Le MFT Niveau 1 parle d'apnée modérée et de déplacements de quelques mètres, dans la zone de confort de l'élève. Les MFT Niveau 2 et Niveau 3 ne demandent pas d'apnée.","MFT Niveau 1, Niveau 2 et Niveau 3");
    r("Avant une apnée, on ne s'hyperventile pas, et chacun travaille avec un binôme qui le surveille.","manuel de formation apnée FFESSM, apnéiste piscine");
    r("L'apnée suit l'article A322-101 du Code du sport. Entre 0 et 6 m, un moyen d'appeler les secours et les fiches d'évacuation sont sur place.","art. A322-101");
  }
  r("Les tubas prêtés sont désinfectés à chaque changement d'utilisateur.","art. A322-81");
  return {naturel:false,profonde:false,requis:null,alertes:[],regles:R};
}
/*CONSIGNE-PMT*/const CONSIGNE_PMT=`Tu aides un moniteur de plongée de la FFESSM à préparer une séance en piscine sans scaphandre, en palmes, masque et tuba, pour un groupe où un ou plusieurs niveaux de plongeurs nagent ensemble. Tu proposes un plan qu'il relira et adaptera. Il reste seul responsable de sa séance.

Méthode à suivre :
- Un objectif commun à tout le groupe.
- Un échauffement progressif, des ateliers du plus simple au plus complet, puis un retour au calme.
- Pour chaque atelier, une variante par niveau présent (nombre de longueurs, consigne, difficulté), d'après ce que le MFT attend de chaque niveau dans la fiche. Pour un niveau que le MFT ne cite pas sur un thème, propose seulement l'entretien des acquis, sans exigence nouvelle.
- Les plongeurs les plus avancés peuvent servir de modèle ou de binôme aux débutants.
- Une organisation simple du bassin, par lignes d'eau, par vagues ou par binômes, que le moniteur adaptera.

Règles de sécurité :
- Entre <fiche> et </fiche> se trouvent le cadre de la séance et ce que les MFT de la FFESSM disent de chaque thème. N'en contredis aucun point et ne propose que des exercices qui y figurent.
- Aucun exercice ne dépasse le fond du bassin.
- Les apnées restent courtes : quelques mètres de déplacement, sans recherche de durée, de distance ni de performance. Jamais d'hyperventilation avant de s'immerger. Chacun travaille avec un binôme qui le surveille depuis la surface. Ne propose ni apnée statique, ni apnée dynamique sur une longueur, ni concours, ni record. Si le thème de l'apnée n'est pas demandé, n'en propose aucune.
- N'invente aucun chiffre de sécurité. Pour le nombre de nageurs par ligne d'eau, la surveillance du bassin et l'encadrement, renvoie aux consignes du directeur de plongée et au règlement de la piscine.
- Les distances de nage se comptent en longueurs du bassin, dont la longueur est donnée dans la demande, jamais en mètres.
- Si la demande n'a rien à voir avec une séance de plongée ou de nage, réponds seulement « Ce thème ne correspond pas à une séance de plongée. ».

Réponds en français, sans introduction ni conclusion, avec exactement ces six parties dans cet ordre, chacune précédée de son titre sur une ligne qui commence par « ## » :
## Objectif
## Sécurité
## Échauffement
## Ateliers
## Retour au calme
## Débriefing
Dans chaque partie, des lignes courtes qui commencent par « - ». Dans « Ateliers », une ligne par atelier, dans l'ordre, avec la variante de chaque niveau présent et une durée indicative entre parenthèses, le tout tenant dans le temps demandé. Pas de gras, pas de tableau, pas de deux-points, 380 mots au plus.`;/*FIN-CONSIGNE-PMT*/
const LS_NIVEAU="monibulle-niveau";
const LIEUX_NIV=[["bassin","Piscine, 6 m au plus"],["fosse","Fosse de plus de 6 m"],["naturel","Milieu naturel"]];
const lieuNivNom=v=>(LIEUX_NIV.find(l=>l[0]===v)||LIEUX_NIV[0])[1];
const nivsDe=Z=>NIV_F.filter(n=>Z.nivs.indexOf(n)>=0);
function niveauS(){
  const Z=S.ui.nv,cle=palCle();
  if(Z.cle!==cle){
    Z.cle=cle;Z.plan=null;Z.etat="";Z.seq=0;Z.ctl=null;Z.fiche="";
    try{
      const o=JSON.parse(localStorage.getItem(LS_NIVEAU)||"null");
      if(o&&o.cle===cle&&o.plan&&typeof o.plan.txt==="string"&&Array.isArray(o.plan.nivs)){
        const P=o.plan,nivs=P.nivs.filter(n=>NIV_F.indexOf(n)>=0);
        Z.plan=P;if(nivs.length)Z.nivs=nivs;
        Z.mode=P.mode==="pmt"?"pmt":"scaph";
        if(P.comps&&typeof P.comps==="object")NIV_F.forEach(n=>{Z.comps[n]=Array.isArray(P.comps[n])?P.comps[n].filter(c=>niveauMFT(n).comps.some(x=>x.id===c)):[];});
        if(Array.isArray(P.themes))Z.themes=P.themes.filter(t=>PMT_THEMES.some(x=>x.id===t));
        ["stade","lieu","prof","longueur","eff","duree"].forEach(k=>{if(typeof P[k]==="string")Z[k]=P[k];});
      }
    }catch(e){}
  }
  return Z;
}
function niveauGarder(){try{const Z=S.ui.nv;if(Z.plan)localStorage.setItem(LS_NIVEAU,JSON.stringify({cle:Z.cle,plan:Z.plan}));else localStorage.removeItem(LS_NIVEAU);}catch(e){}}
function cadreNv(){
  const Z=S.ui.nv,m=actifM();
  const enc=(m&&m.niveau)||"";
  return Z.mode==="pmt"?cadrePmt({apnee:Z.themes.indexOf("apnee")>=0}):cadreNiveau({nivs:nivsDe(Z),lieu:Z.lieu,prof:+Z.prof,enc:enc,n:+Z.eff||0});
}
function mftNiveauHTML(N,c){
  return '<section class="mft" id="mft-'+c.id+'"><h3>'+esc(compNom(c))+'</h3>'
    +MFT_PARTIES.filter(p=>c.m[p[0]]).map(p=>'<h4>'+p[1]+'</h4><p>'+esc(c.m[p[0]])+'</p>').join("")
    +'<h4>Cadre du '+N.nom+'</h4><ul>'+N.cadre.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'
    +'<p class="hint">Reformulé d\'après le MFT '+N.nom+' de la FFESSM, version de '+N.version+'. <a class="link" href="'+N.url+'" target="_blank" rel="noopener">Ouvrir le document officiel</a></p></section>';
}
/* Ce que la séance proposée affiche en tête et dans son texte à partager. */
const sansScaph=P=>P.mode==="pmt";
const mftDe=P=>sansScaph(P)||P.nivs.length>1?"des MFT":"du MFT "+P.nivNoms;
const teteSeance=P=>sansScaph(P)?"Sans scaphandre, "+P.titre:P.nivs.length>1?P.titre:P.nivNoms+", "+P.titre;
const encSeance=P=>P.requis&&P.mode!=="pmt"?"Encadrant "+encLib(P.requis.enc)+" au moins, directeur de plongée "+encLib(P.requis.dp)+" au moins":"";
function texteNiveau(P){
  const secs=sansScaph(P)?planSections(P.txt):seanceVerifiee(P).secs,L=["Séance. "+teteSeance(P),P.sous+"."].concat(encSeance(P)?[encSeance(P)+"."]:[]);
  secs.forEach(s=>{L.push("",s.titre||"Séance");s.lignes.forEach(l=>L.push("- "+l));});
  L.push("","Proposition préparée avec Monibulle à partir "+mftDe(P)+" de la FFESSM. Le moniteur l'adapte et reste responsable de sa séance.");
  return L.join("\n");
}
/* o.seance : la proposition est lue dans l'onglet Séance, où le débrief garde la trace. Le bouton du carnet n'a pas lieu d'être. */
function planNiveauHTML(P,o){
  const V=sansScaph(P)?{secs:planSections(P.txt),ecartees:[]}:seanceVerifiee(P);
  let h='<section class="plan" id="nv-plan"><h2>Séance proposée</h2><p class="by">'+esc(teteSeance(P))+'</p><p class="by">'+insec(P.sous)+'</p>'+(encSeance(P)?'<p class="by" id="nv-plan-enc">'+esc(encSeance(P))+'</p>':"")
    +'<p class="box warn">Proposition de l\'IA à partir '+esc(mftDe(P))+' de la FFESSM. Relisez-la et adaptez-la, vous restez responsable de votre séance.</p>';
  if(V.ecartees.length)h+='<div class="box warn fo-ecart" id="nv-ecart"><p>'+plur(V.ecartees.length,"ligne écartée","lignes écartées")+' par l\'appli. '+(V.ecartees.length>1?"Elles citaient":"Elle citait")+' une profondeur au-delà de '+esc(profLib(P.prof))+'.</p><ul>'
    +V.ecartees.map(l=>'<li>'+esc(l)+'</li>').join("")+'</ul></div>';
  V.secs.forEach(s=>{h+=(s.titre?'<h3>'+esc(s.titre)+'</h3>':"")+'<ul>'+s.lignes.map(l=>'<li>'+esc(l)+'</li>').join("")+'</ul>';});
  if(P.cadre&&P.cadre.alertes&&P.cadre.alertes.length)h+='<h3>À régler avant la séance</h3>'+cadreListe({alertes:P.cadre.alertes,regles:[]},false,"nv-plan");
  if(P.cadre&&P.cadre.regles)h+='<details class="cadre fo-det" id="nv-plan-cadre"><summary>'+(sansScaph(P)?"Le cadre de la séance, ":"Le cadre réglementaire, ")+plur(P.cadre.regles.length,"règle","règles")+'</summary>'+cadreListe({alertes:[],regles:P.cadre.regles},true,"nv-plan-r")+'</details>';
  return h+(sansScaph(P)?"":'<h3>Avant chaque séance</h3><ul class="rappels">'+RAPPELS_SEANCE.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>')
    +'<button type="button" class="btn primary wide go" id="nv-partager" data-action="nv-partager">Partager la séance</button>'
    +'<p class="hint center">Cette proposition reste sur cet appareil pour ce soir, même sans réseau.</p>'
    +(o&&o.seance?'<p class="hint center" id="soir-apres">Après la plongée, touchez « Débrief » en haut de l\'écran pour garder la trace de la séance.</p>'
      :S.carnetKo?"":'<button type="button" class="btn wide" id="nv-carnet" data-action="cn-depuis-niveau">Garder cette séance dans le carnet</button>')
    +'<p class="center"><button type="button" class="link" id="nv-effacer" data-action="nv-effacer">Effacer cette proposition</button></p></section>';
}
function viewNiveau(){
  const retour='<a class="back" href="#programmes" data-go="programmes">Programmes</a><h1>Séance tous niveaux</h1>';
  if(readOnly())return retour+'<p class="empty">En lecture seule, on ne prépare pas de séance.</p>';
  return retour+niveauCorps();
}
/* Le choix des compétences dans les MFT, les conditions, le cadre et la proposition de l'assistant.
   Le même écran sert dans Programmes, sans élève, et à l'étape Préparer de l'onglet Séance, où le MFT du niveau
   de la palanquée est déjà choisi (o.seance). */
function niveauCorps(o){
  const ici=!!(o&&o.seance),retour="";
  const Z=niveauS(),nivs=nivsDe(Z),pmt=Z.mode==="pmt",att=Z.etat==="attente";
  const profs=pmt?PROFS_BASSIN:profsNiveau(nivs,Z.lieu),bassin=pmt||Z.lieu==="bassin";
  // La profondeur ne survit pas à un changement de lieu : on repart de la plus courante, 2 m en piscine, 20 m au-delà.
  if(profs.indexOf(Z.prof)<0)Z.prof=bassin?"2":profs.indexOf("20")>=0?"20":profs[profs.length-1];
  const C=cadreNv();
  let h=retour+(ici?'<h2>MFT de référence</h2><p class="sub" id="nv-ref">Le MFT de chaque niveau de la palanquée est déjà choisi. Vous pouvez en changer.</p>'
      :'<p class="sub">L\'assistant propose un déroulé à partir des MFT de la FFESSM. Cette séance ne touche pas au suivi des élèves.</p>'
      +'<h2>Niveaux présents</h2><p class="sub">Un seul, ou plusieurs ensemble.</p>')+'<ul class="etiquettes" id="nv-nivs">'
    +NIV_F.map(n=>'<li><button type="button" class="etq geste" id="nv-niv-'+n+'" data-action="nv-niv" data-n="'+n+'" aria-pressed="'+(Z.nivs.indexOf(n)>=0)+'">'+niveauMFT(n).nom+'</button></li>').join("")+'</ul>'
    +'<h2>Avec ou sans scaphandre</h2><div class="duo nv-mode" role="group" aria-label="Avec ou sans scaphandre">'
    +[["scaph","Avec scaphandre"],["pmt","Sans scaphandre"]].map(x=>'<button type="button" id="nv-mode-'+x[0]+'" data-action="nv-mode" data-m="'+x[0]+'" aria-pressed="'+(Z.mode===x[0])+'">'+x[1]+'</button>').join("")+'</div>';
  if(pmt){
    h+='<h2>Au programme</h2><p class="sub">Un à trois thèmes suffisent. Chaque niveau a sa variante.</p><ul class="etiquettes gr-comp" id="nv-themes">'
      +PMT_THEMES.map(t=>'<li><button type="button" class="etq geste" id="nv-t-'+t.id+'" data-action="nv-theme" data-t="'+t.id+'" aria-pressed="'+(Z.themes.indexOf(t.id)>=0)+'">'+esc(t.t)+'</button></li>').join("")+'</ul>'
      +'<p class="hint">Palmes, masque et tuba. Ces exercices sont ceux que les MFT nomment sans scaphandre. L\'entraînement à l\'apnée a son propre manuel à la FFESSM, il n\'est pas traité ici.</p>';
  }else{
    h+='<h2>Compétences</h2><p class="sub">'+(nivs.length>1?"Une ou deux par niveau suffisent. Sans choix pour un niveau, l\'assistant l\'accorde au travail des autres.":"Une ou deux compétences suffisent pour une séance.")+'</p>';
    nivs.forEach(n=>{
      const N=niveauMFT(n),sel=Z.comps[n];
      h+='<section class="fo-g" id="nv-g-'+n+'"><h3>'+N.nom+'</h3>';
      uniq(N.comps.map(c=>c.g)).forEach(g=>{
        h+=(g?'<p class="fo-t">'+esc(g)+'</p>':"")+'<ul class="etiquettes">'+N.comps.filter(c=>c.g===g).map(c=>'<li><button type="button" class="etq geste" id="nv-c-'+c.id+'" data-action="nv-comp" data-n="'+n+'" data-c="'+c.id+'" aria-pressed="'+(sel.indexOf(c.id)>=0)+'">'
          +esc(c.t)+(c.s?'<span class="etq-prq">'+esc(c.s)+'</span>':"")+(c.f?"":'<span class="etq-prq">En milieu naturel</span>')+'</button></li>').join("")+'</ul>';
      });
      N.comps.filter(c=>sel.indexOf(c.id)>=0).forEach(c=>{
        const ouv=Z.fiche===c.id;
        h+='<div class="mt8"><button type="button" class="link" id="nv-mft-'+c.id+'" data-action="nv-mft" data-c="'+c.id+'" aria-expanded="'+ouv+'">'+(ouv?"Refermer le MFT":"Lire le MFT, "+esc(compNom(c)))+'</button>'+(ouv?mftNiveauHTML(N,c):"")+'</div>';
      });
      h+='</section>';
    });
    if(!nivs.length)h+='<p class="hint" id="nv-aucun">Touchez d\'abord un niveau.</p>';
    h+='<div class="field"><label for="nv-stade">Où en sont-ils ?</label><select id="nv-stade">'+STADES.map(x=>optF(x[0],x[1],Z.stade)).join("")+'</select></div>';
  }
  h+='<h2>'+(pmt?"Le bassin":"Conditions")+'</h2>'
    +(pmt?"":'<div class="field"><label for="nv-lieu">Lieu</label><select id="nv-lieu">'+LIEUX_NIV.map(l=>optF(l[0],l[1],Z.lieu)).join("")+'</select></div>')
    +'<div class="duo"><div class="field"><label for="nv-prof">'+(bassin?"Fond du bassin":"Profondeur maximale")+'</label><select id="nv-prof">'+profs.map(p=>optF(p,profLib(p),Z.prof)).join("")+'</select></div>'
    +(pmt?'<div class="field"><label for="nv-longueur">Longueur</label><select id="nv-longueur">'+NV_LONGUEURS.map(v=>optF(v,v+" m",Z.longueur)).join("")+'</select></div></div><div class="duo">':"")
    +'<div class="field"><label for="nv-eff">'+(pmt?"Nageurs":"Plongeurs")+'</label><select id="nv-eff">'+NV_EFF.map(v=>optF(v,v,Z.eff)).join("")+'</select></div>'
    +(pmt?'<div class="field"><label for="nv-duree">Temps dans l\'eau</label><select id="nv-duree">'+DUREES.map(d=>optF(d,d+" min",Z.duree)).join("")+'</select></div>':"")+'</div>'
    +(pmt?"":(bassin?'<p class="hint" id="nv-prof-aide">En petit bassin, l\'assistant prépare les gestes de base de la compétence et dit ce qui restera pour la fosse ou le milieu naturel.</p>'
      :nivs.indexOf("N1")>=0&&nivs.length>1?'<p class="hint" id="nv-prof-aide">Avec des Niveau 1 dans le groupe, la limite est de 20 m.</p>':"")
      +'<div class="field"><label for="nv-duree">Temps dans l\'eau</label><select id="nv-duree">'+DUREES.map(d=>optF(d,d+" minutes",Z.duree)).join("")+'</select></div>')
    +'<div class="field"><label for="nv-info">À savoir sur le groupe</label><textarea id="nv-info" rows="3" maxlength="300" placeholder="'+(pmt?"Par exemple, trois débutants arrivés ce mois-ci, deux lignes d\'eau.":"Par exemple, première fosse à 20 m pour deux plongeurs.")+'">'+esc(Z.info)+'</textarea><p class="hint">Facultatif. N\'écrivez pas de nom.</p></div>';
  // La sécurité commence par l'essentiel : qui doit encadrer, et qui dirige la plongée. Le reste se déplie.
  h+='<div class="cadre" id="nv-cadre"><h2>Sécurité</h2><p class="fo-max" id="nv-requis">'+esc(C.requis?requisTexte(C.requis):PMT_REQUIS)+'</p><p class="sub" id="nv-dp">'+esc(C.requis?dpTexte(C.requis):PMT_DP)+'</p>'
    +(pmt&&Z.themes.indexOf("apnee")>=0?'<p class="sub" id="nv-apnee">Les apnées restent courtes, par deux, sans hyperventilation et sans recherche de performance.</p>':"")
    +cadreListe(C,Z.regles,"nv-cadre")
    +'<p><button type="button" class="link" id="nv-regles" data-action="nv-regles" aria-expanded="'+(!!Z.regles)+'">'+(Z.regles?"Refermer les règles":"Lire les "+C.regles.length+" règles qui s'appliquent")+'</button></p></div>';
  if(S.ia)h+='<button type="button" class="btn primary wide go" id="nv-go" data-action="nv-go"'+(att?' disabled aria-busy="true"':"")+'>'+(att?"L'assistant prépare la séance…":Z.plan?"Proposer une autre séance":"Proposer une séance")+'</button>'
    +(att?'<p class="center"><button type="button" class="link" id="nv-annuler" data-action="nv-annuler">Annuler</button></p>':'<p class="hint center">Comptez une vingtaine de secondes.</p>');
  else h+='<p class="box">L\'assistant n\'est pas disponible ici. Les MFT restent consultables.</p>';
  if(Z.plan)h+=planNiveauHTML(Z.plan,o);
  return h;
}
function seancePrete(Z,conf,C){
  return res=>{
    Z.plan=Object.assign({cadre:{alertes:C.alertes,regles:C.regles},requis:C.requis,txt:res.slice(0,6000),ts:now()},conf);
    niveauGarder();render();
    const p=$("#nv-plan");
    if(p){try{p.scrollIntoView({block:"start"});}catch(e){}}else toast("La séance proposée est prête, dans l'onglet "+(NAV2&&soirAutres()&&soir().etape===2?"Séance":"Programmes")+".");
  };
}
function lancerNiveau(){
  const Z=niveauS(),nivs=nivsDe(Z),C=cadreNv();
  if(!nivs.length){toast("Touchez d'abord les niveaux présents.","err");return;}
  const noms=nivs.map(n=>niveauMFT(n).nom),ensemble=noms.length>1?noms.slice(0,-1).join(", ")+" et "+noms[noms.length-1]+" ensemble":noms[0];
  const info=Z.info.trim()?"À savoir sur le groupe : "+anonymiser(Z.info.trim().slice(0,300)).t+"\n":"";
  if(Z.mode==="pmt"){
    const ths=PMT_THEMES.filter(t=>Z.themes.indexOf(t.id)>=0);
    if(!ths.length){toast("Choisissez d'abord un thème.","err");return;}
    const d="Séance en piscine sans scaphandre, en palmes, masque et tuba.\nNiveaux présents, ensemble dans le bassin : "+noms.join(", ")+"\nNageurs : "+Z.eff
      +"\nThèmes : "+ths.map(t=>"« "+pmtLong(t)+" »").join(", ")+"\nBassin : "+Z.longueur+" m de long, fond à "+profLib(Z.prof)+"\nTemps dans l'eau : "+Z.duree+" minutes\n"+info;
    const fiche="Cadre de cette séance. Respecte-le à la lettre et n'ajoute aucune autre règle chiffrée.\n"+C.regles.filter(x=>!x.ecran).map(x=>"- "+x.t+" ("+x.ref+")").join("\n")
      +"\n\nCe que les MFT de la FFESSM disent de chaque thème, sans scaphandre. Ce sont les seules exigences à reprendre."
      +ths.map(t=>"\n\nThème « "+pmtLong(t)+" » :\n"+nivs.filter(n=>t.m[n]).map(n=>"- "+niveauMFT(n).nom+" : "+t.m[n]).join("\n")).join("");
    demanderProgramme(Z,"pmt",{demande:d.trim().slice(0,3000),fiche:fiche.slice(0,8000)},seancePrete(Z,{mode:"pmt",nivs:nivs,nivNoms:noms.join(", "),themes:ths.map(t=>t.id),titre:ths.map(t=>t.t).join(", "),
      prof:Z.prof,longueur:Z.longueur,eff:Z.eff,duree:Z.duree,sous:cap(ensemble)+", "+Z.eff+" nageurs, bassin de "+Z.longueur+" m, fond à "+profLib(Z.prof)+", "+Z.duree+" minutes dans l'eau"},C));
    return;
  }
  const choix=nivs.map(n=>{const N=niveauMFT(n);return {n:n,N:N,cs:N.comps.filter(c=>Z.comps[n].indexOf(c.id)>=0)};}),tous=choix.reduce((a,x)=>a.concat(x.cs),[]);
  if(!tous.length){toast("Choisissez d'abord une compétence.","err");return;}
  const un=nivs.length===1,stade=stadeNom(Z.stade),lieu=lieuNivNom(Z.lieu),bassin=Z.lieu==="bassin",entre=c=>"« "+compNom(c)+" »"+(c.g?" ("+minus(c.g)+")":"");
  const titre=un?tous.map(compNom).join(" et "):choix.filter(x=>x.cs.length).map(x=>x.N.nom+", "+x.cs.map(compNom).join(" et ")).join(". ");
  let d=un?"Niveau en formation : "+noms[0]+"\n"+(tous.length>1?"Compétences travaillées, à enchaîner dans la même séance :\n"+tous.map((c,i)=>(i+1)+". "+entre(c)).join("\n"):"Compétence travaillée : "+entre(tous[0]))
    :"Niveaux présents, ensemble dans le même groupe : "+noms.join(", ")+"\nCompétences travaillées :\n"+choix.map(x=>"- "+x.N.nom+" : "+(x.cs.length?x.cs.map(entre).join(" et "):"à choisir dans son MFT, en accord avec le travail des autres")).join("\n");
  d+="\nÉtape de la progression : "+stade.toLowerCase()+"\nLieu : "+lieu+", "+(bassin?"fond du bassin à ":"profondeur maximale ")+profLib(Z.prof)+"\nPlongeurs : "+Z.eff+"\nTemps dans l'eau : "+Z.duree+" minutes\n";
  // Le bassin peu profond est la réalité de beaucoup de clubs : on y prépare les gestes, on ne simule pas la profondeur.
  if(bassin)d+="Contrainte : le bassin fait "+profLib(Z.prof)+" de fond. Ne propose que ce qui se réalise à cette profondeur, au fond, à l'horizontale ou en surface. Ce que le MFT place plus profond ou sur un trajet vertical se prépare ici par ses gestes de base (prise, communication, stabilisation fine, enchaînement des actions), sans le simuler et sans citer de profondeur plus grande ailleurs que dans « Débriefing ». Dis dans « Débriefing » ce qui restera à travailler en fosse ou en milieu naturel.\n";
  if(nivs.indexOf("N1")>=0&&+Z.prof>6)d+="Contrainte : pour le Niveau 1, les exercices se font entre 0 et 6 m. Au-delà, seulement une évolution pour s'accoutumer à la profondeur.\n";
  if(C.naturel&&+Z.eff>4)d+="Contrainte : 4 élèves au plus par palanquée. Dis comment les plongeurs sont répartis.\n";
  d+=info;
  // Le MFT part en entier pour les compétences choisies. Pour un niveau sans choix, la technique de ses compétences suffit à l'assistant.
  const blocs=choix.map(x=>x.cs.length?{niv:x.n,comps:x.cs}:{niv:x.n,comps:x.N.comps.filter(c=>c.f),court:true}),comps={};
  choix.forEach(x=>{comps[x.n]=x.cs.map(c=>c.id);});
  demanderProgramme(Z,"niveau",{demande:d.trim().slice(0,3000),fiche:ficheProgramme(C,blocs,true)},seancePrete(Z,{mode:"scaph",nivs:nivs,nivNoms:noms.join(", "),comps:comps,titre:titre,stade:Z.stade,lieu:Z.lieu,prof:Z.prof,eff:Z.eff,duree:Z.duree,
    sous:(un?"":cap(ensemble)+", ")+(un?cap(stade.split(",")[0].toLowerCase()):stade.split(",")[0].toLowerCase())+", "+lieu.toLowerCase()+", "+(bassin?"bassin de "+profLib(Z.prof):profLib(Z.prof)+" au plus")+", "+plur(+Z.eff,"plongeur","plongeurs")+", "+Z.duree+" minutes dans l'eau"},C));
}
