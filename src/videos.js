/* ===== Les leçons : les gestes du Niveau 1 en vidéo, pour les élèves =====
   Une section à part : les élèves y entrent avec le code des élèves de leur club, qui n'ouvre rien d'autre.
   On n'y voit aucun élève ni aucune donnée du club. Les moniteurs y passent par l'onglet Leçons.
   Les titres et les temps sont ceux des vidéos. Ils viennent du livre « Plongée Plaisir, Initiateur » et des fiches du club,
   reformulés. La liste ci-dessous est tirée du catalogue par videos/sources/extraire.cjs : on ne la retouche pas à la main.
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
const VIDEO_FAMILLES=[["tuba","Le tuba"],["masque","Le masque"],["detendeur","Le détendeur"],["profondeur","Descendre et remonter"]];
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
   fin:["Le réflexe à garder", "À chaque remontée, laisse l’air s’échapper. Ne bloque jamais ta respiration."]}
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
  VIDEO_FAMILLES.forEach(F=>{h+='<h2 id="fam-'+F[0]+'">'+esc(F[1])+'</h2><ul class="vids">'+VIDEOS.filter(v=>v.fam===F[0]).map(vignetteVideo).join("")+'</ul>';});
  h+='<p class="hint mt16" id="videos-suite">D\'autres gestes arrivent.</p>';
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
