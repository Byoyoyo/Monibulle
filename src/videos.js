/* ===== Les leçons : les gestes du Niveau 1 en vidéo, pour les élèves =====
   Une section à part : les élèves y entrent avec le code des élèves de leur club, qui n'ouvre rien d'autre.
   On n'y voit aucun élève ni aucune donnée du club. Les moniteurs y passent par l'onglet Leçons.
   Les titres et les temps sont ceux des vidéos. Sources pédagogiques : MFT Niveau 1, « Plongée Plaisir, Initiateur » et fiches du club. La liste ci-dessous est tirée du catalogue par videos/sources/extraire.cjs : on ne la retouche pas à la main.
   f : le nom des fichiers dans videos/ (la vidéo en .mp4, sa vignette en .jpg). s : la durée en secondes. */
/* Le lien à donner aux élèves : celui du club. Dans la maquette, où il n'y a pas de connexion, c'est un exemple. */
function lienEleves(){
/*SITE*/
  return lienClub(CLUB);
/*FIN-SITE*/
  return "https://monibulle.fr/?club=lpc";
}
/* Dans la maquette, la section s'ouvre telle quelle. Sur le site, il faut être entré avec un code du club :
   celui des élèves, celui des moniteurs ou celui de l'administrateur. */
function sectionOuverte(){
/*SITE*/
  return S.mode==="live"&&!S.plateforme&&!S.fatal&&!S.depart;
/*FIN-SITE*/
  return true;
}
const VIDEO_FAMILLES=[["tuba","Le tuba"],["masque","Le masque"],["detendeur","Le détendeur"],["profondeur","Descendre et remonter"],["mises-eau","Se mettre à l’eau et sortir"],["immersions","S’immerger"],["palmages","Se déplacer avec les palmes"],["equilibre","Équilibre et stabilisation"],["materiel","S’équiper et se déséquiper"],["signes","Communiquer par signes"],["securite","Sécurité en palanquée"],["retour","Remontée et fin de plongée"],["libre","Plongée libre"],["milieu","Découvrir le milieu"],["theorie","Comprendre la plongée"]];
const VIDEOS=[
  {id:"tuba",fam:"tuba",f:"tuba",t:"Le tuba",st:"Respirer et vider le tube",s:29,son:true,
   temps:[["Respire par la bouche", "Laisse le haut du tuba hors de l’eau. Serre les lèvres autour de l’embout et respire par le tube."], ["De l’eau entre dans le tube", "Une vague peut remplir le tuba. Ne cherche pas à inspirer dans l’eau."], ["Souffle d’un coup sec", "Le haut du tuba doit être hors de l’eau. Souffle comme pour dire « tu »."], ["Vérifie que le tube est vide", "Souffle encore légèrement, puis inspire avec précaution. S’il reste de l’eau, vide à nouveau le tube."]],
   fin:["Si tu manques d’air pour souffler", "Relève la tête et retire le tuba pour respirer à l’air libre, avec ton moniteur."]},
  {id:"passage",fam:"tuba",f:"passage-embout-tuba",t:"Du détendeur au tuba",st:"En surface, gilet gonflé",s:32,son:true,
   temps:[["Inspire sur le détendeur", "En surface, assure ta flottabilité. Prépare le tuba à portée de bouche."], ["Retire le détendeur", "Garde-le en main, embout vers le bas, pour éviter qu’il ne fuse."], ["Passe au tuba et souffle", "Embout en bouche et haut du tube à l’air, chasse l’eau avant de reprendre de l’air."], ["Respire par le tuba", "Inspire d’abord doucement pour vérifier que le tube est vide."], ["Reprends le détendeur", "Inspire au tuba, change d’embout, puis souffle pour chasser l’eau du détendeur avant d’inspirer doucement."]],
   fin:["Dans les deux sens", "À chaque changement d’embout, souffle avant d’inspirer."]},
  {id:"dbn-tuba",fam:"masque",f:"dissociation-bucco-nasale-tuba",t:"Dissociation bucco-nasale",st:"Au tuba, en surface",s:31,son:true,
   temps:[["Mets le visage dans l’eau", "Avec ton moniteur, là où tu as pied, garde le tuba en bouche, sans masque."], ["Pince doucement ton nez", "Pour commencer, inspire et souffle par la bouche dans le tuba."], ["Relâche le nez", "Laisse l’eau toucher tes narines. Continue d’inspirer par la bouche."], ["Souffle par le nez", "Inspire par la bouche, puis expire par le nez. De petites bulles s’échappent des narines."]],
   fin:["À ton rythme", "Si tu es gêné, relève la tête. Reprends avec ton moniteur quand tu es prêt."]},
  {id:"dbn-detendeur",fam:"masque",f:"dissociation-bucco-nasale-detendeur",t:"Dissociation bucco-nasale",st:"Au détendeur",s:31,son:true,
   temps:[["Retire ton masque", "Avec ton moniteur, garde le détendeur en bouche et enlève ton masque."], ["Inspire par la bouche", "Ton nez est dans l’eau. Seule ta bouche aspire l’air du détendeur."], ["Souffle par la bouche, puis essaie par le nez", "Entre les deux, inspire uniquement par la bouche. Quand tu souffles par le nez, des bulles sortent des narines."], ["Remets le masque et vide-le", "Vérifie la jupe, appuie en haut et inspire par la bouche. Souffle par le nez et relève légèrement la tête en fin de souffle."]],
   fin:["Le repère à garder", "Avec ou sans masque, inspire par la bouche sur le détendeur."]},
  {id:"eau-masque",fam:"masque",f:"eau-dans-le-masque",t:"De l’eau dans le masque",st:"Garder une respiration calme",s:30,son:true,
   temps:[["Laisse entrer un peu d’eau", "Avec ton moniteur, décolle brièvement le haut du masque, puis replace-le."], ["Inspire par la bouche", "L’eau touche ton nez. Garde le détendeur en bouche et respire calmement."], ["N’inspire pas par le nez", "L’air arrive par le détendeur. En inspirant par le nez, tu aspirerais de l’eau."], ["Vide le masque", "Appuie en haut. Inspire par la bouche et souffle par le nez. Relève légèrement la tête en fin de souffle."]],
   fin:["Tu peux prendre ton temps", "Si de l’eau reste dans le masque, recommence calmement avec ton moniteur."]},
  {id:"vidage",fam:"masque",f:"vidage-de-masque",t:"Vidage de masque",st:"",s:33,son:true,
   temps:[["Appuyer en haut du masque", "Maintenir le bord supérieur contre le front."], ["Relever légèrement la tête", "Continuer à respirer calmement sur le détendeur."], ["Inspirer uniquement par la bouche", "En inspirant aussi par le nez, on risque d’aspirer de l’eau."], ["Souffler uniquement par le nez", "L’air remplit le masque et chasse l’eau par le bas. Si on souffle aussi par la bouche, moins d’air entre dans le masque."]],
   fin:["Masque vide", "S'il reste de l'eau, on recommence calmement."]},
  {id:"lre-souffle",fam:"detendeur",f:"lre-en-soufflant",t:"Lâcher et reprise d’embout",st:"En soufflant",s:34,son:true,
   temps:[["Inspire, puis retire l’embout", "Garde le détendeur en main, ouverture vers le bas. Laisse sortir un filet de bulles."], ["Souffle tout doucement", "Les petites bulles sortent de la bouche. Ne bloque jamais ta respiration."], ["Remets l’embout en bouche", "Continue à laisser filer un peu d’air, puis referme les lèvres autour de l’embout."], ["Souffle dans le détendeur", "Chasse l’eau, puis inspire avec précaution. S’il reste de l’eau, souffle à nouveau."]],
   fin:["D’abord vider, puis inspirer", "Répète le geste avec ton moniteur, en respirant sans te presser."]},
  {id:"lre-bouton",fam:"detendeur",f:"lre-au-bouton",t:"Lâcher et reprise d’embout",st:"Avec le bouton de surpression",s:35,son:true,
   temps:[["Repère le bouton, puis retire l’embout", "Garde le détendeur en main, ouverture vers le bas. Laisse sortir un filet de bulles."], ["Souffle sans te bloquer", "S’il te reste trop peu d’air pour vider le détendeur, utilise le bouton."], ["Remets l’embout et appuie brièvement", "Referme les lèvres autour de l’embout. Appuie légèrement sur le bouton pour chasser l’eau, puis relâche-le."], ["Inspire doucement", "S’il reste de l’eau, vide à nouveau l’embout."]],
   fin:["Le geste à retenir", "Avec ton moniteur, entraîne-toi à doser une pression brève et légère."]},
  {id:"oreilles",fam:"profondeur",f:"equilibrer-ses-oreilles",t:"Équilibrer ses oreilles",st:"À la descente",s:34,son:true,
   temps:[["Commence dès la surface", "Équilibre avant de sentir une gêne, puis souvent pendant la descente."], ["Essaie de déglutir", "Avale ta salive ou avance doucement la mâchoire, comme pour bâiller."], ["Autre méthode, le nez pincé", "Pince le nez à travers le masque et souffle très doucement, sans forcer. Relâche dès que les oreilles s’équilibrent."], ["Recommence régulièrement", "Descends lentement avec ton moniteur, sans attendre d’avoir mal."], ["En cas de gêne, arrête la descente", "Préviens ton moniteur, remonte un peu avec lui et réessaie sans forcer. Si la gêne persiste, ne redescends pas."]],
   fin:["Anticipe, sans jamais forcer", "À la remontée, ne souffle pas nez pincé."]},
  {id:"remontee",fam:"profondeur",f:"remonter-en-expirant",t:"Remonter en expirant",st:"Exercice encadré avec le détendeur",s:34,son:true,
   temps:[["Attends le signal du moniteur", "Stabilisé au fond, inspire normalement. Garde le détendeur en bouche et commence à souffler dès le départ."], ["Souffle en continu", "Laisse sortir l’air sans bloquer ta respiration. Tu peux faire le son « aaa »."], ["Maîtrise ta vitesse", "Reste avec ton moniteur et suis son rythme. Regarde au-dessus de toi en continuant à souffler."], ["Fais un tour d’horizon", "Regarde tout autour de toi en continuant d’expirer. Ne sors que sur le signe de ton moniteur."]],
   fin:["Le réflexe à garder", "À chaque remontée, laisse l’air s’échapper. Ne bloque jamais ta respiration."]},
  {id:"bascule-arriere",fam:"mises-eau",f:"bascule-arriere",t:"La bascule arrière",st:"Depuis un semi-rigide, avec ton moniteur",s:34,son:true,
   temps:[["Vérifie derrière toi", "Assieds-toi sur le boudin, dos à la mer. Vérifie que la zone est libre."], ["Maintiens ton matériel", "Gilet partiellement gonflé, tiens ensemble masque et détendeur. Regroupe tes flexibles."], ["Au signal, laisse-toi basculer", "Rentre le menton. Laisse le poids du bloc t’entraîner en arrière, sans pousser."], ["Garde la position", "Reste groupé pendant l’entrée dans l’eau. Garde le détendeur en bouche et respire."]],
   fin:["En surface, signale que tout va bien", "Assure ta flottabilité. Si tout va bien, fais OK et dégage la zone de mise à l’eau."]},
  {id:"saut-droit",fam:"mises-eau",f:"saut-droit",t:"Le saut droit",st:"Un grand pas depuis la plateforme",s:34,son:true,
   temps:[["Contrôle la zone", "Gonfle partiellement ton gilet. Vérifie la profondeur et l’absence d’obstacle."], ["Tiens le masque et le détendeur", "Doigts sur le masque, paume sur le détendeur. De l’autre main, tiens tes instruments."], ["Au signal, fais un grand pas", "Regarde droit devant. Avance une jambe sans sauter vers le haut."], ["Entre les pieds en premier", "Reste droit et maintiens ton matériel jusqu’à ton retour en surface."]],
   fin:["Libère la zone", "Assure ta flottabilité. Si tout va bien, fais OK puis rejoins ton groupe au point prévu."]},
  {id:"depart-plage",fam:"mises-eau",f:"depart-plage",t:"Le départ plage",st:"En scaphandre, par mer calme",s:33,son:true,
   temps:[["Observe le rivage", "Avec ton moniteur, repère le trajet, le fond et les points d’entrée et de sortie."], ["Entre avec ton binôme", "Masque en place, détendeur en bouche, gilet un peu gonflé, porte tes palmes à la main."], ["Enfile tes palmes dans l’eau", "Là où tu as pied, prends appui sur ton binôme. Chausse une palme à la fois."], ["Rejoins le groupe", "Quand le fond est assez loin de tes palmes, allonge-toi et palme tranquillement."]],
   fin:["Si les conditions changent", "Préviens ton moniteur. En cas de difficulté, renonce à l’entrée avec lui."]},
  {id:"entree-assise",fam:"mises-eau",f:"entree-assise",t:"L’entrée assise",st:"Depuis un bord bas et dégagé",s:34,son:true,
   temps:[["Vérifie l’espace devant toi", "Ton moniteur confirme la profondeur. Assieds-toi au bord, palmes dans l’eau."], ["Prépare ton matériel", "Gonfle un peu le gilet. Respire au détendeur. Tiens ensemble le masque et l’embout."], ["Au signal, glisse vers l’avant", "Prends appui sur le bord avec ta main libre. Écarte le bloc du bord en entrant dans l’eau."], ["Retrouve ton équilibre", "Stabilise-toi en surface. Si tout va bien, fais OK et laisse la place au suivant."]],
   fin:["Choisis un bord adapté", "Ton moniteur choisit la mise à l’eau selon le site et le matériel."]},
  {id:"sortie-echelle",fam:"mises-eau",f:"sortie-echelle",t:"Sortir à l’échelle",st:"Remonter à bord avec son scaphandre",s:33,son:true,
   temps:[["Attends à distance", "Reste en flottabilité positive, sur le côté. Ne te place jamais sous un plongeur."], ["Garde un appui", "Approche au signal, échelle libre. Enlève tes palmes seulement si la consigne le prévoit."], ["Monte face à l’échelle", "Masque et détendeur en place, monte un barreau à la fois. Garde trois points d’appui."], ["Protège tes mains", "Tiens les montants loin des charnières. Attention au mouvement du bateau."]],
   fin:["Libère le passage", "Une fois à bord, écarte-toi avec l’aide de l’équipage et sécurise ton matériel."]},
  {id:"canard",fam:"immersions",f:"canard",t:"Le canard",st:"S’immerger tête en premier, en scaphandre",s:34,son:true,
   temps:[["Prépare ta descente", "Au signal, purge ton gilet. Allonge-toi et avance doucement, détendeur en bouche."], ["Plie-toi aux hanches", "Oriente le buste vers le fond. Les jambes restent d’abord en surface."], ["Lève les jambes ensemble", "Aligne-les au-dessus du buste. Attends que les palmes soient immergées pour palmer."], ["Équilibre dès le début", "Respire en continu. Équilibre souvent tes oreilles et souffle un peu par le nez dans le masque."]],
   fin:["Si une oreille gêne, arrête-toi", "Signale-le et remonte un peu avec le moniteur. Si la gêne persiste, renonce à descendre."]},
  {id:"phoque",fam:"immersions",f:"phoque",t:"Le phoque",st:"S’immerger pieds en premier, en scaphandre",s:43,son:true,
   temps:[["Prépare ton immersion", "Au signal, reste vertical, détendeur en bouche. Lève l’inflateur et vide l’air de ton gilet."], ["Sors les épaules de l’eau", "Donne quelques coups de palmes énergiques. Garde le corps droit et regarde devant toi."], ["Arrête de palmer et expire", "Expire à fond, sans forcer, dans le détendeur. Joins les mains au-dessus de la tête en soufflant."], ["Pourquoi descends-tu ?", "En expirant, tu réduis le volume de tes poumons. Les bras hors de l’eau, tu t’immerges plus facilement."], ["Équilibre tes oreilles", "Dès le début de la descente, compense sans forcer. Respire normalement, sans bloquer ton souffle."], ["Maîtrise ta descente", "Souffle un peu par le nez dans le masque. Contrôle ta vitesse et stabilise-toi avec ton guide."]],
   fin:["Si tes oreilles te gênent", "Arrête la descente, préviens ton guide et remonte un peu avec lui. Si la gêne persiste, renonce."]},
  {id:"palmage-ventral",fam:"palmages",f:"palmage-ventral",t:"Le palmage ventral",st:"En surface, avec palmes, masque et tuba",s:34,son:true,
   temps:[["Allonge-toi sur le ventre", "Regarde le fond, nuque relâchée. Garde le haut du tuba hors de l’eau."], ["Pars des hanches", "Bats des jambes en alternance. Garde les genoux souples, sans pédaler."], ["Garde les palmes immergées", "Relâche les chevilles. La voilure fléchit et pousse l’eau derrière toi."], ["Vérifie ta direction", "Regarde régulièrement devant toi et repère ton binôme."]],
   fin:["Trouve ton rythme", "Respire régulièrement. Si l’effort devient difficile, arrête-toi et préviens ton moniteur."]},
  {id:"palmage-dorsal",fam:"palmages",f:"palmage-dorsal",t:"Le palmage dorsal",st:"En surface, le visage hors de l’eau",s:34,son:true,
   temps:[["Vérifie le trajet", "Regarde où tu vas avant de t’allonger. Repère un point fixe sur le rivage."], ["Pose la tête dans l’eau", "Regarde vers le ciel, bouche hors de l’eau. Garde le bassin près de la surface."], ["Alterne les battements", "Le mouvement part des hanches. Garde genoux et palmes sous l’eau."], ["Relâche les chevilles", "Cherche un appui régulier sur l’eau, sans éclabousser."]],
   fin:["Regarde derrière toi", "Redresse-toi régulièrement pour vérifier ta direction et la position du groupe."]},
  {id:"palmage-sustentation",fam:"palmages",f:"palmage-sustentation",t:"La sustentation",st:"Rester sur place grâce aux palmes",s:34,son:true,
   temps:[["Redresse-toi", "Garde le buste vertical, le regard horizontal et la bouche hors de l’eau."], ["Prends appui sur l’eau", "Alterne les jambes d’avant en arrière. Oriente la poussée vers le bas."], ["Dose l’amplitude", "Garde les genoux souples. Trouve un rythme qui te permet de rester à la même hauteur."], ["Reste au même endroit", "Fixe un repère sur le bord. Si tu dérives, ajuste l’inclinaison de tes palmes."]],
   fin:["Économise tes efforts", "Respire calmement. Si tu fatigues, préviens ton moniteur et reprends appui avec lui."]},
  {id:"palmage-immersion",fam:"palmages",f:"palmage-immersion",t:"Palmer en immersion",st:"Se déplacer sans toucher le fond",s:34,son:true,
   temps:[["Stabilise-toi avant de partir", "Mets-toi à la profondeur de ton guide. Laisse de l’espace entre les palmes et le fond."], ["Aligne ton corps", "Buste horizontal, pars des hanches. Garde les chevilles souples."], ["Ajuste tes battements", "Limite leur amplitude près du relief. Vérifie que tu ne soulèves pas de sable."], ["Reste au rythme du groupe", "Garde le guide en vue et respire librement. Signale toute difficulté dès qu’elle apparaît."]],
   fin:["Teste ton équilibre", "Quand tu arrêtes de palmer, tu dois pouvoir garder ta profondeur sans toucher le fond."]},
  {id:"nage-capele",fam:"palmages",f:"nage-capele",t:"La nage en capelé",st:"Rejoindre le bateau tout équipé",s:34,son:true,
   temps:[["Assure ta flottabilité", "Gonfle ton gilet pour flotter sans effort. Repère le groupe et le point de retour."], ["Installe-toi sur le dos", "Si le moniteur te le demande, allonge-toi sur le gilet, détendeur en bouche."], ["Palme sans te précipiter", "Garde les palmes sous la surface. Respire régulièrement et dose ton effort."], ["Vérifie ton trajet", "Redresse-toi souvent pour voir le bateau et rester avec ton binôme."]],
   fin:["À l’approche du bateau", "Suis les consignes de l’équipage. Reste loin de l’hélice et de la zone de mise à l’eau."]},
  {id:"poumon-ballast",fam:"equilibre",f:"poumon-ballast",t:"Le poumon-ballast",st:"Ajuster sa profondeur en respirant",s:33,son:true,
   temps:[["Prends un repère", "Le moniteur t’aide à te stabiliser. Observe le bout à côté de toi, sans t’y accrocher."], ["Quand tu inspires", "Ta poitrine prend du volume. Après un court délai, tu commences à monter légèrement."], ["Quand tu expires", "Le volume de ta poitrine diminue. Tu redescends un peu. Continue à respirer."], ["Anticipe le mouvement", "Respire sans forcer. Inverse le mouvement avant de dépasser ton repère."]],
   fin:["Si tu dérives en profondeur", "Ne bloque jamais ton souffle. Revois le réglage du gilet avec ton moniteur."]},
  {id:"inflateur-purges",fam:"equilibre",f:"inflateur-purges",t:"Inflateur et purges",st:"Savoir ajouter et retirer de l’air",s:33,son:true,
   temps:[["Repère les commandes à sec", "Avec ton moniteur, trouve le bouton de gonflage, celui de dégonflage et les tirettes de purge."], ["Pour ajouter de l’air", "En immersion, donne une brève impulsion sur le bouton de gonflage, puis relâche."], ["Pour retirer de l’air", "L’air monte dans le gilet. Choisis la purge qui se trouve au point le plus haut."], ["Buste redressé", "Lève l’extrémité du tuyau annelé. Appuie sur le dégonflage, puis relâche et observe."]],
   fin:["Si ta tête est plus basse", "La purge près des hanches peut être la plus haute. Repère-la sur ton modèle de gilet."]},
  {id:"stabilisation",fam:"equilibre",f:"stabilisation",t:"La stabilisation",st:"Garder sa profondeur, même à l’arrêt",s:33,son:true,
   temps:[["Anticipe la profondeur visée", "Pendant la descente, suis ton guide et ralentis avant d’arriver au niveau demandé."], ["Si tu continues à descendre", "Ajoute un peu d’air au gilet. Laisse-lui le temps d’agir avant de corriger à nouveau."], ["Si tu remontes malgré toi", "Souffle normalement. Si la montée continue, purge un peu d’air sans tarder."], ["Teste ton équilibre", "Arrête de palmer. Le gilet assure l’équilibre, ta respiration affine la position."]],
   fin:["Recommence en mouvement", "Garde le même niveau en avançant puis à l’arrêt. Si tu ne le maîtrises plus, avertis ton guide."]},
  {id:"gilet-surface",fam:"equilibre",f:"gilet-surface",t:"Flotter en surface",st:"Utiliser son gilet comme une bouée",s:33,son:true,
   temps:[["Garde le détendeur en bouche", "Dès ton retour en surface, garde le masque et le détendeur en place."], ["Gonfle ton gilet", "Utilise l’inflateur jusqu’à flotter sans palmer. Relâche le bouton et vérifie ton confort."], ["Relâche les jambes", "Appuie-toi sur le gilet. La bouche reste hors de l’eau, même quand tu expires."], ["Communique avec le groupe", "À proximité, fais OK si tout va bien. En difficulté, appelle et agite un bras."]],
   fin:["Garde ta flottabilité", "Reste avec ton groupe. Conserve cet appui jusqu’à la prise en charge par l’équipage."]},
  {id:"capelage",fam:"materiel",f:"capelage",t:"Le capelage",st:"Enfiler son scaphandre en surface",s:33,son:true,
   temps:[["Prépare un appui stable", "Gilet gonflé, garde le détendeur en bouche. Ton binôme maintient le bloc près de toi."], ["Glisse le premier bras", "Dégage les flexibles. Commence par le bras du côté du détendeur, comme pour un sac à dos."], ["Pivote devant le bloc", "Garde la tête loin de la robinetterie. Passe le second bras sans coincer de flexible."], ["Ferme les attaches", "Ferme la ceinture ventrale et les boucles. Ajuste les bretelles sans gêner ta respiration."]],
   fin:["Vérifie avec ton binôme", "Teste la flottabilité. Retrouve l’inflateur, les purges, le manomètre et le détendeur de secours."]},
  {id:"decapelage",fam:"materiel",f:"decapelage",t:"Le décapelage",st:"Retirer le scaphandre et le passer au bateau",s:33,son:true,
   temps:[["Sécurise ta flottabilité", "Gonfle le gilet. Avec le moniteur, prends appui et gère le lest avant de retirer le scaphandre."], ["Desserre les sangles", "Respire au détendeur. Ton binôme tient le bloc. Libère les attaches du torse et du ventre."], ["Sors un bras, puis l’autre", "Commence à l’opposé du détendeur. Fais pivoter le gilet devant toi sans tirer sur le flexible."], ["Garde le gilet en main", "Reste en appui sur le gilet gonflé. Vérifie que tu peux flotter sans lui avant de le céder."]],
   fin:["Coordonne le passage", "Dégage les flexibles et l’embout avant le levage. Lâche le bloc quand l’équipage le tient. Écarte-toi."]},
  {id:"choisir-pmt",fam:"materiel",f:"choisir-pmt",t:"Palmes, masque et tuba",st:"Adapter le matériel à ta morphologie",s:33,son:true,
   temps:[["Essaie le masque", "Pose la jupe sans coincer de cheveux. Inspire légèrement par le nez pour tester l’étanchéité."], ["Vérifie le réglage", "La sangle tient sans serrer. Tu peux pincer ton nez pour équilibrer tes oreilles."], ["Règle le tuba", "L’embout repose sans tirer sur la mâchoire. Visage dans l’eau, le haut du tube reste à l’air."], ["Essaie les palmes", "Avec tes chaussons si nécessaire, vérifie que le talon tient sans point de compression."]],
   fin:["Essaie l’ensemble en surface", "Avec ton moniteur, vérifie que tu peux respirer, voir et palmer sans gêne."]},
  {id:"lestage",fam:"materiel",f:"lestage",t:"Le bon lestage",st:"Se protéger du froid et trouver son équilibre",s:33,son:true,
   temps:[["Choisis la combinaison", "Adapte-la à la température et à la durée. Elle doit rester près du corps sans te comprimer."], ["Répartis les poids", "Avec le moniteur, fixe le lest et repère comment le libérer. Laisse les attaches accessibles."], ["Eau douce ou eau salée", "À matériel égal, l’eau salée te porte davantage. Ne recopie pas ton lestage de piscine en mer."], ["Teste avec ton moniteur", "Vérifiez l’équilibre près de 3 m en tenant compte de l’air qui restera dans le bloc en fin de plongée."]],
   fin:["Si tu dois beaucoup gonfler", "Un excès de lest peut compliquer la stabilisation. Revois le réglage en sécurité avec ton moniteur."]},
  {id:"greage",fam:"materiel",f:"greage",t:"Gréer le scaphandre",st:"Assembler le bloc, le gilet et le détendeur",s:33,son:true,
   temps:[["Immobilise la bouteille", "Couche-la ou fixe-la dans un support. Ne laisse jamais un bloc debout sans maintien."], ["Fixe le gilet", "Règle la hauteur et verrouille la sangle du bloc. Avec ton binôme, vérifie qu’il ne glisse pas."], ["Monte le premier étage", "Robinet fermé, vérifie le joint et les raccords. Serre à la main, sans forcer."], ["Raccorde l’inflateur", "Emboîte le flexible basse pression sur le raccord du gilet. Vérifie qu’il reste bien en place."]],
   fin:["Avant la mise en pression", "Démêle les flexibles. Fais vérifier ton montage par le moniteur avant d’ouvrir le bloc."]},
  {id:"controle-binome",fam:"materiel",f:"controle-binome",t:"Le contrôle en binôme",st:"Avant chaque mise à l’eau",s:33,son:true,
   temps:[["Ouvre lentement le bloc", "Éloigne le cadran des visages. Ouvre le robinet à fond sans forcer et vérifie l’absence de fuite."], ["Respire en lisant la pression", "Teste les deux détendeurs l’un après l’autre. La pression doit suffire et l’aiguille rester stable."], ["Teste le gilet", "Gonfle le gilet, contrôle chaque purge et vérifie qu’il garde l’air une fois les purges fermées."], ["Montrez-vous le matériel", "Repérez les attaches, le lest et son largage, l’octopus et les commandes de chaque gilet."]],
   fin:["Un doute, une anomalie ?", "Reste hors de l’eau. Signale le problème et recommence les contrôles après correction."]},
  {id:"degreage",fam:"materiel",f:"degreage",t:"Dégréer et entretenir",st:"Après la plongée, bloc sécurisé",s:33,son:true,
   temps:[["Ferme le robinet", "Une fois le bloc immobilisé, ferme son robinet. Le détendeur est encore sous pression."], ["Libère la pression", "Appuie sur le bouton de purge du détendeur. Vérifie que le manomètre indique zéro."], ["Débranche sans forcer", "Déconnecte le tuyau de l’inflateur, puis le premier étage. Protège son entrée avec un bouchon sec."], ["Range le bloc", "Détache le gilet en maintenant le bloc. Couche la bouteille ou fixe-la dans son support."]],
   fin:["Rince et désinfecte", "Suis le protocole du club et les notices. Fais sécher à l’ombre et signale tout défaut."]},
  {id:"signes-direction",fam:"signes",f:"signes-direction",t:"Les signes essentiels",st:"Se comprendre et répondre sous l’eau",s:33,son:true,
   temps:[["Ça va ? Ça va !", "Joins le pouce et l’index en cercle. Si tout va bien, réponds au guide avec le même signe."], ["Ça ne va pas", "Fais osciller la main à plat, puis montre la zone qui te gêne. Attends l’aide du guide."], ["On remonte", "Pouce vers le haut, poing fermé. Confirme si tout va bien et suis la remontée du guide."], ["On descend", "Pouce vers le bas. Si tu as une difficulté, signale-la avant de poursuivre."]],
   fin:["Fin d’exercice ou de plongée", "Croise les avant-bras en X. Regarde ton guide et attends la consigne suivante."]},
  {id:"surveiller-air",fam:"signes",f:"surveiller-air",t:"Surveiller son air",st:"Du manomètre aux signes de pression",s:33,son:true,
   temps:[["Regarde ton manomètre", "Lis la pression avant de partir, puis régulièrement. Montre le cadran au guide quand il le demande."], ["Mi-pression", "Forme un T avec les mains. Annonce le seuil prévu au briefing, souvent 100 bar."], ["Je suis sur réserve", "Place le poing fermé près de la tête. Respecte le seuil convenu, même au-dessus de 50 bar."], ["Je n’ai plus d’air", "Main à plat, fais un va-et-vient devant la gorge. Demande aussitôt le détendeur de secours."]],
   fin:["Anticipe la consommation", "Signale toute baisse inhabituelle. N’attends jamais la réserve pour prévenir ton guide."]},
  {id:"signes-alerte",fam:"signes",f:"signes-alerte",t:"Les signes d’alerte",st:"Exprimer une gêne avant qu’elle ne s’aggrave",s:33,son:true,
   temps:[["Une gêne apparaît", "Montre la main à plat qui oscille. Précise le problème en montrant l’endroit concerné."], ["Je suis essoufflé", "Fais des allers-retours devant ta poitrine avec les mains. Arrête tout effort."], ["J’ai froid", "Croise les bras et frotte tes bras avec les mains. Fais ce signe dès les premiers frissons."], ["Je n’ai plus d’air", "Passe la main à plat devant la gorge. Reste près du donneur et prends l’octopus proposé."]],
   fin:["Si tu vois un signe de détresse", "Réagis tout de suite. Alerte le guide et aide ton équipier selon la situation."]},
  {id:"palanquee",fam:"securite",f:"palanquee",t:"Rester en palanquée",st:"Avant le départ et tout au long de la plongée",s:33,son:true,
   temps:[["Écoute le briefing", "Repère ton guide et ton binôme. Retiens le trajet, les limites, les signes et la procédure de perte."], ["Regroupe-toi en surface", "Rejoins le point prévu. Vérifie que tout le monde est prêt et attends le signal de descente."], ["Garde ta place", "Reste proche du guide et de ton binôme, sans descendre plus bas que le guide."], ["Communique spontanément", "Annonce les seuils de pression prévus et signale sans attendre une gêne ou un rythme trop rapide."]],
   fin:["Même pendant une observation", "Regarde souvent autour de toi. Si le groupe se déplace, accompagne-le."]},
  {id:"perte-palanquee",fam:"securite",f:"perte-palanquee",t:"Perte de palanquée",st:"Retrouver le groupe en surface",s:33,son:true,
   temps:[["Arrête-toi et regarde", "Stabilise-toi. Cherche brièvement autour de toi, au-dessus et au-dessous, sans partir au hasard."], ["Si le groupe reste invisible", "Applique la procédure du briefing. Remonte à vitesse contrôlée en respirant sans blocage."], ["Maîtrise ton retour", "Contrôle ta vitesse et respecte les paliers requis. Purge ton gilet au fur et à mesure."], ["Avant de faire surface", "Marque un arrêt, fais un tour d’horizon et vérifie au-dessus. Termine lentement si la voie est libre."]],
   fin:["Rends-toi visible", "Gonfle ton gilet. Signale-toi au bateau et préviens l’encadrement. Ne redescends pas seul."]},
  {id:"panne-air",fam:"securite",f:"panne-air",t:"La panne d’air",st:"Obtenir une autre source d’air sans délai",s:33,son:true,
   temps:[["Signale immédiatement la panne", "Face au plongeur le plus proche, passe ta main à plat devant la gorge. Reste au contact."], ["Prends le détendeur proposé", "Garde ton embout jusqu’à ce que le secours soit prêt. Prends l’octopus dans le bon sens."], ["Respire sur l’octopus", "Chasse l’eau de l’embout avant d’inspirer. Confirme que tu respires et reste en contact."], ["Organisez la remontée", "Alertez le guide. La plongée prend fin. Remontez ensemble en gardant la source d’air partagée."]],
   fin:["En exercice, le moniteur organise tout", "Ne coupe jamais l’air pour simuler une panne. N’attends pas pour demander de l’aide."]},
  {id:"relais-octopus",fam:"securite",f:"relais-octopus",t:"Donner son octopus",st:"Aider un équipier en attendant le guide",s:33,son:true,
   temps:[["Avant la plongée", "Repérez vos détendeurs de secours. Vérifiez qu’ils fonctionnent et sont faciles à saisir."], ["Ton équipier n’a plus d’air", "Approche-toi sans délai. Présente ton octopus et attire l’attention du guide."], ["Présente l’embout", "Oriente l’embout vers sa bouche, dans le bon sens. Garde ton propre détendeur en bouche."], ["Vérifie qu’il respire", "Maintiens le contact et surveille la profondeur. Le guide organise la remontée ensemble."]],
   fin:["L’échange d’embout à l’entraînement", "Le partage d’un seul embout se simule avec le moniteur. Chacun garde sa source d’air."]},
  {id:"essoufflement",fam:"securite",f:"essoufflement",t:"L’essoufflement",st:"Reconnaître le manque de souffle",s:33,son:true,
   temps:[["Repère les premiers signes", "Tu respires de plus en plus vite et tu as du mal à souffler. N’essaie pas de suivre à tout prix."], ["Arrête l’effort et signale-le", "Cesse de palmer. Fais le signe d’essoufflement devant la poitrine pour obtenir de l’aide."], ["Laisse ton guide t’aider", "Garde ton détendeur en bouche. Essaie de prolonger doucement l’expiration, sans bloquer ton souffle."], ["Suis la remontée assistée", "La plongée s’arrête. Reste avec ton guide, respire et laisse-le gérer l’assistance."]],
   fin:["Une gêne qui persiste est une urgence", "Alerte aussitôt l’équipe, même si tu es déjà hors de l’eau. Ne reste pas seul."]},
  {id:"froid-crampe-malaise",fam:"securite",f:"froid-crampe-malaise",t:"Froid, crampe ou malaise",st:"Prévenir le guide dès les premiers signes",s:33,son:true,
   temps:[["Dès que tu as froid", "Frotte tes bras. Préviens le guide avant que les frissons ou la fatigue ne s’installent."], ["Une crampe te gêne", "Arrête le mouvement, signale le problème et montre le muscle. Laisse le guide t’aider."], ["Tu te sens mal", "Arrête l’effort. Préviens immédiatement le guide. Garde le détendeur et accepte l’assistance."], ["Une fois en surface", "Gonfle ton gilet. Demande de l’aide pour sortir sans effort supplémentaire."]],
   fin:["Préviens aussi l’équipe à bord", "Signale tout malaise, même s’il passe. Reste accompagné et suis les secours."]},
  {id:"exercice-panne",fam:"securite",f:"exercice-panne",t:"Simuler une panne d’air",st:"Exercice encadré et panne réelle",s:33,son:true,
   temps:[["Le moniteur fixe le cadre", "Il organise la surveillance, la source d’air immédiatement disponible et le signe d’arrêt."], ["En cas de vraie panne", "Signale-la tout de suite au plongeur le plus proche. Prends l’octopus proposé sans faire de trajet test."], ["Pendant la simulation", "Le déplacement horizontal en apnée expiratoire se travaille exclusivement avec le moniteur."], ["Le retour à la ventilation", "Prends l’octopus du guide, vide l’embout et respire. Confirme que tout va bien avant de continuer."]],
   fin:["Le droit d’arrêter", "Au moindre inconfort, reprends de l’air et signale-le. Ne ferme jamais un bloc pour cet exercice."]},
  {id:"remontee-controlee",fam:"retour",f:"remontee-controlee",t:"La remontée contrôlée",st:"Du signal de départ au retour en surface",s:33,son:true,
   temps:[["Réponds au guide", "Vérifie l’air disponible. Reste près du groupe et commence à remonter avec lui."], ["Compense la dilatation de l’air", "Respire sans bloquer. Purge progressivement l’air qui se dilate dans le gilet."], ["Surveille la vitesse", "Suis le guide, avec ou sans repère visuel. Contrôle ton ordinateur et respecte les paliers."], ["Regarde tout autour de toi", "Près de la surface, marque un arrêt. Regarde tout autour et au-dessus avant de finir lentement."]],
   fin:["Assure ta flottabilité", "Gonfle ton gilet. Si tout va bien, fais OK. Garde ton masque et ton détendeur en place."]},
  {id:"tenir-palier",fam:"retour",f:"tenir-palier",t:"Tenir un palier",st:"Avec un repère ou en pleine eau",s:33,son:true,
   temps:[["Identifie la consigne", "Distingue un palier obligatoire d’un arrêt de sécurité. Vérifie profondeur et durée."], ["Anticipe ton arrêt", "Ralentis avant le niveau demandé. Ajuste le gilet et respire sans jamais bloquer."], ["En pleine eau", "Contrôle souvent ta profondeur. Reste groupé et utilise ta ventilation pour les petits écarts."], ["Surveille aussi ton air", "Préviens le guide en cas de difficulté, de dérive ou de pression insuffisante."]],
   fin:["Attends la fin pour toute la palanquée", "Signale toute obligation restante. Termine la remontée au signal et à vitesse contrôlée."]},
  {id:"remontee-anormale",fam:"retour",f:"remontee-anormale",t:"Remontée anormale",st:"Vitesse excessive ou palier interrompu",s:33,son:true,
   temps:[["Ton ordinateur signale une alerte", "Préviens immédiatement le guide. Montre-lui l’écran et reste à ses côtés."], ["Si tu montes trop vite", "Arrête le palmage vers le haut. Purge le gilet et respire en continu en maîtrisant ta vitesse."], ["Si un palier est interrompu", "Indique le palier et la durée qui restaient. Suis la procédure dirigée par l’encadrement."], ["Si tu as déjà fait surface", "Gonfle le gilet et signale immédiatement l’incident. Ne décide jamais seul de te réimmerger."]],
   fin:["Donne les informations utiles", "Transmets ton ordinateur et décris la remontée. Au moindre symptôme, alerte les secours."]},
  {id:"apres-plongee",fam:"retour",f:"apres-plongee",t:"Après la plongée",st:"Reconnaître un accident possible",s:33,son:true,
   temps:[["Reste attentif après la sortie", "Des symptômes peuvent apparaître plus tard, même après une plongée apparemment normale."], ["Quels signes doivent alerter ?", "Fatigue inhabituelle, douleur, fourmillements, vertige ou difficulté à respirer sont des alertes."], ["Préviens immédiatement", "Alerte l’encadrement et les secours sans attendre. Ne reste pas seul, même si la gêne diminue."], ["Préserve les informations", "Garde l’ordinateur disponible. Précise les heures, les plongées et l’apparition des symptômes."]],
   fin:["Ne retourne pas sous l’eau", "L’équipe déclenche les secours et met en œuvre l’oxygène de secours selon le protocole."]},
  {id:"apnee-encadree",fam:"libre",f:"apnee-encadree",t:"L’apnée encadrée",st:"En plongée libre, sans bouteille",s:33,son:true,
   temps:[["Jamais seul", "Le moniteur te surveille directement. Convenez du trajet court et du signal de retour."], ["Respire normalement", "Ne respire ni plus vite ni plus fort pour te préparer. L’hyperventilation peut masquer le besoin d’air."], ["Deux sensations à découvrir", "Après une inspiration ou après une expiration, la flottabilité change. Suis la consigne du moniteur."], ["Reste dans ta zone de confort", "Ne cherche ni distance ni durée. Reviens en surface avant toute gêne, accompagné du moniteur."]],
   fin:["La surveillance continue en surface", "Reprends ta respiration, regarde le moniteur et confirme que tout va bien. Récupère avec lui."]},
  {id:"entrees-pmt",fam:"libre",f:"entrees-pmt",t:"Entrer en plongée libre",st:"Palmes, masque et tuba, sans bouteille",s:33,son:true,
   temps:[["Prépare l’entrée avec le moniteur", "Vérifie profondeur et zone de réception. Tiens ton masque. Attends son signal."], ["Depuis une plateforme adaptée", "Regarde devant et avance d’un grand pas. Entre les pieds en premier, le buste droit."], ["Depuis un bord bas adapté", "De dos, vérifie derrière toi. Rentre le menton et laisse-toi basculer sans impulsion."], ["Sur une plage calme", "Entre sans les palmes aux pieds. Chausse-les en appui sur ton binôme, là où tu as pied."]],
   fin:["En surface", "Reprends ton souffle, signale que tout va bien et dégage la zone. Vide le tuba avant d’y inspirer."]},
  {id:"immersions-pmt",fam:"libre",f:"immersions-pmt",t:"Canard et phoque en PMT",st:"En apnée sous surveillance directe",s:33,son:true,
   temps:[["Organise la surveillance", "Jamais seul. Respire normalement sans forcer. Au signal du moniteur, retire le tuba de la bouche."], ["Le canard", "Depuis la position allongée, plie le buste vers le bas et lève les jambes ensemble."], ["Le phoque", "À la verticale, donne une brève impulsion, puis arrête de palmer. Les pieds passent en premier."], ["Équilibre sans forcer", "Compense tes oreilles dès le début. Si ça gêne, arrête la descente et regagne la surface."]],
   fin:["Garde une marge", "Reviens tôt. Dégage les voies aériennes et respire. Reste auprès du moniteur pendant la récupération."]},
  {id:"palmage-costal",fam:"libre",f:"palmage-costal",t:"Le palmage costal",st:"Avancer sur le côté en surface",s:33,son:true,
   temps:[["Commence sur le ventre", "En surface, trouve un rythme facile. Repère le trajet et la position du binôme."], ["Roule sur le côté", "Tourne ensemble épaules et bassin. Garde la bouche hors de l’eau pour respirer."], ["Alterne les battements", "Pars des hanches comme en palmage ventral. Les jambes travaillent dans un plan horizontal."], ["Cherche un appui régulier", "Garde les palmes immergées et les chevilles souples. Limite l’amplitude si tu dévies."]],
   fin:["Vérifie ta trajectoire", "Contrôle régulièrement où tu vas. Si tu fatigues, préviens le moniteur et repose-toi avec lui."]},
  {id:"respect-milieu",fam:"milieu",f:"respect-milieu",t:"Protéger le milieu",st:"Observer sans toucher ni déranger",s:33,son:true,
   temps:[["Prépare la sortie", "Avec le guide, repère les zones fragiles, la météo, le courant et les règles locales de protection."], ["Garde tes distances", "Stabilise-toi au-dessus du fond. Fixe les flexibles pour qu’ils ne traînent pas sur le relief."], ["Observe le vivant", "Le mérou est un poisson. Les gorgones sont des colonies animales fragiles. Ne prends pas appui."], ["Laisse passer les animaux", "Ne poursuis pas les poissons, ne les nourris pas. Observe à distance et laisse une issue."]],
   fin:["Au retour", "Rapporte tes déchets. Ne prélève rien. Partage tes observations avec le club et respecte sa charte."]},
  {id:"sens-sous-eau",fam:"milieu",f:"sens-sous-eau",t:"Voir et entendre sous l’eau",st:"Quand nos repères changent",s:33,son:true,
   temps:[["Où est passé le rouge ?", "La lumière se filtre dans l’eau. Les rouges s’atténuent rapidement avec la profondeur."], ["Regarde sans t’approcher", "Avec un masque à vitre plane, les objets peuvent paraître plus grands et plus proches."], ["Garde une marge", "Surveille tes palmes, ton bloc et le relief. Ne te fie pas à ta première impression de distance."], ["D’où vient le bruit ?", "Sous l’eau, il est difficile de localiser un son. Un moteur peut être plus proche que tu ne le crois."]],
   fin:["À l’approche de la surface", "Regarde tout autour et au-dessus de toi. Suis ton guide et reste hors du trajet des bateaux."]},
  {id:"pression-volumes",fam:"theorie",f:"pression-volumes",t:"Pression et volumes",st:"Ce qui change entre la surface et 10 m",s:33,son:true,
   temps:[["Quand tu descends", "La pression augmente. Un volume d’air souple et fermé diminue de moitié vers 10 m en mer."], ["Protège tes oreilles et tes sinus", "Équilibre tôt et souvent, sans forcer. Ne plonge pas congestionné. Signale toute douleur."], ["Évite le placage du masque", "Pendant la descente, ajoute un peu d’air dans le masque en soufflant doucement par le nez."], ["Quand tu remontes", "L’air se dilate, surtout près de la surface. Purge ton gilet pour ne pas accélérer."]],
   fin:["Protège tes poumons", "Respire en continu à la remontée. Bloquer l’air peut provoquer une surpression pulmonaire."]},
  {id:"desaturation",fam:"theorie",f:"desaturation",t:"La désaturation",st:"Comprendre les indications du guide",s:33,son:true,
   temps:[["Pendant la plongée", "Sous pression, ton corps absorbe de l’azote. La profondeur et la durée influencent cette charge."], ["Comprends la limite sans palier", "Elle indique le temps restant avant qu’un palier obligatoire soit nécessaire à cette profondeur."], ["Lis ton ordinateur", "Repère la profondeur, le temps et la vitesse de remontée. Identifie les paliers demandés."], ["Découvre la table fédérale", "Avec ton moniteur, croise profondeur et durée. Repère les paliers et la vitesse prévue par la table."]],
   fin:["Laisse le temps à l’azote de sortir", "Des bulles peuvent provoquer un accident. Respecte la vitesse et les paliers avec le guide."]},
  {id:"cadre-n1",fam:"theorie",f:"cadre-n1",t:"Plonger au Niveau 1",st:"Le rôle de chacun en exploration",s:33,son:true,
   temps:[["Le cadre fédéral", "La FFESSM est la fédération française de plongée. Le club organise ta formation et valide tes acquis."], ["Prépare tes documents", "Au club, vérifie ta licence, ton certificat médical et ta carte de niveau. Mineur, prévois l’autorisation."], ["Jusqu’à 20 m en exploration", "Le Niveau 1 permet de suivre un guide dans cette zone. Il ne donne pas l’autonomie."], ["Qui décide de la plongée ?", "Le directeur de plongée fixe le cadre. Le guide conduit le groupe et adapte le parcours."]],
   fin:["Tu restes acteur de ta sécurité", "Écoute, pose tes questions et signale une gêne. Tu peux renoncer à plonger à tout moment."]},
  {id:"carnet-plongee",fam:"theorie",f:"carnet-plongee",t:"Le carnet de plongée",st:"Garder une trace de chaque immersion",s:33,son:true,
   temps:[["Relève tes paramètres", "Avec le guide, retrouve la date, le site, la durée et la profondeur maximale de ta plongée."], ["Crée une entrée dans ton carnet", "Dans le carnet numérique fédéral, renseigne ces éléments et indique le nom de ton encadrant."], ["Note tes observations", "Consigne le lestage, le matériel, tes sensations et les espèces rencontrées."], ["Demande la validation", "Fais confirmer la plongée par l’encadrant. Garde tes justificatifs disponibles pour le club."]],
   fin:["Si ton N1 a été certifié en bassin", "Fais attester au moins quatre plongées en milieu naturel dans les douze mois suivant le brevet."]}
];
const videoDe=id=>VIDEOS.find(v=>v.id===id)||null;
/* Un moniteur identifié sur cet appareil voit en plus le lien à donner aux élèves. Un élève, entré avec son code, ne voit que les vidéos. */
const moniteurLa=()=>!S.eleve&&!!actifM()&&S.mode!=="login"&&S.mode!=="loading";
function vignetteVideo(v){
  return '<li><a class="vid" id="vid-'+v.id+'" href="#v-'+v.id+'" data-go="v-'+v.id+'"><span class="im"><img src="videos/'+v.f+'.jpg" alt="" width="480" height="480" loading="lazy"><span class="jouer" aria-hidden="true"></span></span>'
    +'<span class="nm">'+esc(v.t)+'</span><span class="info">'+esc((v.st?v.st+", ":"")+v.s+" secondes")+'</span></a></li>';
}
function viewVideos(){
  const m=moniteurLa();
  let h='<h1 id="videos-titre">Leçons du Niveau 1</h1><p class="sub" id="videos-sub">Les gestes en vidéo, à regarder avant la séance. Le geste se travaille ensuite dans l\'eau, avec le moniteur.</p>';
  if(m){const l=lienEleves();h+='<div class="box partage" id="videos-partage"><p>Vos élèves entrent par le lien du club, avec le code des élèves. Ce code n\'ouvre que cette section, ils ne voient ni le suivi ni les autres élèves.</p><p><code id="videos-lien">'+esc(l.replace(/^https?:\/\//,""))+'</code></p>'
    +'<div class="actions"><button type="button" class="btn" id="videos-copier" data-action="copier-lien" data-texte="'+esc(l)+'">Copier le lien</button></div></div>';}
/*SITE*/  if(window.securiteN1)h+=window.securiteN1.accueil();/*FIN-SITE*/
  h+='<div class="lecons-filtres"><label>Thème<select id="lecons-theme"><option value="">Tous les thèmes</option>'
    +VIDEO_FAMILLES.map(([id,t])=>'<option value="'+id+'">'+esc(t)+'</option>').join("")+'</select></label>'
    +'<label>Rechercher<input id="lecons-recherche" type="search" placeholder="Masque, palier, panne d’air…" autocomplete="off"></label></div>'
    +'<p class="hint" role="status" id="lecons-compte">'+VIDEOS.length+' leçons</p>';
  VIDEO_FAMILLES.forEach(F=>{h+='<h2 id="fam-'+F[0]+'">'+esc(F[1])+'</h2><ul class="vids">'+VIDEOS.filter(v=>v.fam===F[0]).map(vignetteVideo).join("")+'</ul>';});
  if(S.eleve)h+='<p class="center mt16"><button type="button" class="link" id="videos-deco" data-action="deconnexion">Se déconnecter</button></p>';
  else if(!m)h+='<p class="center mt16"><a class="link" id="videos-moniteur" href="#soir" data-go="soir">Vous êtes moniteur ? Ouvrir Monibulle</a></p>';
  return h;
}
function viewVideo(id){
  const v=videoDe(id),retour='<a class="back" href="#lecons" data-go="lecons">Leçons</a>';
  if(!v)return retour+'<p class="empty" id="video-absente">Cette vidéo n\'existe pas ou a changé de nom.</p>';
  const sv=VIDEOS[VIDEOS.indexOf(v)+1];
  return retour+'<h1 id="video-titre">'+esc(v.t)+'</h1><p class="sub" id="video-sub">'+esc((v.st?v.st+". ":"")+v.s+" secondes, "+(v.son?"avec son.":"sans son."))+'</p>'
    +'<video class="film" id="film" controls playsinline preload="metadata" poster="videos/'+v.f+'.jpg" src="videos/'+v.f+'.mp4"></video>'
/*SITE*/    +(window.securiteN1?window.securiteN1.rappel(v.f):"")/*FIN-SITE*/
    +'<h2>Les temps du geste</h2><ol class="temps" id="video-temps">'+v.temps.map((e,k)=>'<li><span class="num">'+(k+1)+'</span><div><h3>'+esc(e[0])+'</h3><p>'+esc(e[1])+'</p></div></li>').join("")+'</ol>'
    +'<p class="box ok" id="video-fin">'+esc(v.fin[0]+". "+v.fin[1])+'</p>'
    +'<p class="hint" id="video-rappel">La vidéo prépare la séance. Le geste se travaille dans l\'eau, avec le moniteur.</p>'
    +(sv?'<h2>Geste suivant</h2><ul class="vids un">'+vignetteVideo(sv)+'</ul>':'<p class="mt16"><a class="link" id="video-tous" href="#lecons" data-go="lecons">Revenir aux leçons</a></p>');
}
/* Copier un lien : le presse-papiers s'il répond, sinon on dit de le recopier. */
function copierLien(t){
  const non=()=>toast("Copie impossible ici. Recopiez le lien affiché.","err");
  try{navigator.clipboard.writeText(t).then(()=>toast("Lien copié"),non);}catch(e){non();}
}

function filtrerLecons(e){
  if(e.target.id!=="lecons-theme" && e.target.id!=="lecons-recherche")return;
  const theme=document.getElementById("lecons-theme").value;
  const normaliser=t=>t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
  const mots=normaliser(document.getElementById("lecons-recherche").value).split(" ");
  let n=0;
  VIDEO_FAMILLES.forEach(([id,t])=>{
    const titre=document.getElementById("fam-"+id);
    const avant=n;
    VIDEOS.filter(v=>v.fam===id).forEach(v=>{
      const texte=normaliser([v.t,v.st,t].join(" "));
      const visible=(!theme||theme===id)&&mots.every(m=>texte.includes(m));
      document.getElementById("vid-"+v.id).parentElement.hidden=!visible;
      if(visible)n++;
    });
    titre.hidden=titre.nextElementSibling.hidden=n===avant;
  });
  document.getElementById("lecons-compte").textContent=n?n+(n===1?" leçon":" leçons"):"Aucune leçon. Change de thème ou efface ta recherche.";
}
document.addEventListener("input",filtrerLecons);
document.addEventListener("change",filtrerLecons);
