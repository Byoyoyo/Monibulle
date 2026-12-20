/* ===== Les leçons : les gestes du Niveau 1 en vidéo, pour les élèves =====
   Une section à part : les élèves y entrent avec le code des élèves de leur club, qui n'ouvre rien d'autre.
   On n'y voit aucun élève ni aucune donnée du club. Les moniteurs y passent par l'onglet Leçons.
   Les titres et les temps sont ceux des vidéos. Ils viennent du livre « Plongée Plaisir, Initiateur » et des fiches du club,
   reformulés. La liste ci-dessous est tirée des scènes par videos/sources/extraire.cjs : on ne la retouche pas à la main.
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
  {id:"tuba",fam:"tuba",f:"tuba",t:"Le tuba",st:"Respirer et vider",s:24,
   temps:[["Respirer par la bouche", "Les lèvres serrent doucement l'embout, comme au détendeur."], ["Le tube se remplit d'eau", "Après une apnée ou une vague. On le vide avant d'inspirer."], ["Souffler d'un coup sec", "Un souffle fort et bref, comme pour dire « tu »."], ["Puis un souffle léger", "Il vérifie que le tube est vide. Sinon, on recommence."]],
   fin:["Tuba vidé", "Avec un tuba à purge, une simple expiration suffit."]},
  {id:"passage",fam:"tuba",f:"passage-embout-tuba",t:"Passage embout et tuba",st:"En surface",s:31,
   temps:[["Inspirer sur le détendeur", "Le tuba est déjà prêt à venir en bouche."], ["Retirer l'embout, tourné vers le bas", "Ainsi le détendeur ne fuse pas."], ["Tuba en bouche, souffler d'abord", "La première expiration chasse l'eau du tube."], ["Respirer sur le tuba", "L'air de la bouteille est gardé pour la plongée."], ["Pour revenir à l'embout", "On inspire au tuba, on change, puis on souffle dans l'embout."]],
   fin:["Passage réussi", "Dans un sens comme dans l'autre, on souffle avant d'inspirer."]},
  {id:"dbn-tuba",fam:"masque",f:"dissociation-bucco-nasale-tuba",t:"Dissociation bucco-nasale",st:"Au tuba, en surface",s:25,
   temps:[["Visage dans l'eau, sans masque", "Là où l'on a pied, sans longue nage. Le tuba reste en bouche."], ["Pincer le nez pour commencer", "On inspire et on souffle par la bouche, dans le tuba."], ["Lâcher le nez", "L'eau le touche. On continue à respirer par la bouche."], ["Souffler par le nez", "On inspire par la bouche. De petites bulles sortent du nez."]],
   fin:["Bouche et nez dissociés", "Objectif, tenir dix à vingt secondes sans se pincer le nez."]},
  {id:"dbn-detendeur",fam:"masque",f:"dissociation-bucco-nasale-detendeur",t:"Dissociation bucco-nasale",st:"Au détendeur",s:25,
   temps:[["Retirer le masque", "Le nez et les yeux sont dans l'eau."], ["Inspirer par la bouche", "Lentement, sur le détendeur."], ["Souffler par la bouche ou le nez", "On n'inspire jamais par le nez."], ["Remettre le masque et le vider", "On souffle par le nez, la tête s'incline à la fin."]],
   fin:["Bouche et nez dissociés", "On respire par la bouche, même sans masque."]},
  {id:"eau-masque",fam:"masque",f:"eau-dans-le-masque",t:"De l'eau dans le masque",st:"Continuer à respirer",s:24,
   temps:[["Soulever le haut du masque", "Un court instant, pour laisser entrer un peu d'eau."], ["Respirer lentement par la bouche", "Quelques respirations sur le détendeur, sans se presser."], ["Ne rien inspirer par le nez", "Le nez est dans l'eau, l'air arrive par la bouche."], ["Puis vider le masque", "On souffle par le nez, la tête s'incline à la fin."]],
   fin:["Masque vidé", "Si l'eau entre un jour toute seule, on sait quoi faire."]},
  {id:"vidage",fam:"masque",f:"vidage-de-masque",t:"Vidage de masque",st:"",s:33,son:true,
   temps:[["Appuyer en haut du masque", "Maintenir le bord supérieur contre le front."], ["Relever légèrement la tête", "Continuer à respirer calmement sur le détendeur."], ["Inspirer uniquement par la bouche", "En inspirant aussi par le nez, on risque d’aspirer de l’eau."], ["Souffler uniquement par le nez", "L’air remplit le masque et chasse l’eau par le bas. Si on souffle aussi par la bouche, moins d’air entre dans le masque."]],
   fin:["Masque vide", "S'il reste de l'eau, on recommence calmement."]},
  {id:"lre-souffle",fam:"detendeur",f:"lre-en-soufflant",t:"Lâcher et reprise d'embout",st:"En soufflant",s:20,
   temps:[["Inspirer, puis retirer l'embout", "On le garde en main, tourné vers le bas."], ["Souffler un filet de bulles", "En continu. On ne bloque jamais sa respiration."], ["Remettre l'embout en bouche", "Il reste de l'air dans les poumons."], ["Souffler pour chasser l'eau", "L'air qui reste vide l'embout, puis on inspire."]],
   fin:["Embout repris", "On respire à nouveau normalement."]},
  {id:"lre-bouton",fam:"detendeur",f:"lre-au-bouton",t:"Lâcher et reprise d'embout",st:"Au bouton de surpression",s:20,
   temps:[["Retirer l'embout, tourné vers le bas", "Un doigt se place sur le bouton de surpression."], ["Souffler par la bouche", "Les poumons se vident, on ne pourra pas chasser l'eau."], ["Remettre l'embout en le faisant fuser", "Une légère pression sur le bouton, juste avant la bouche."], ["Inspirer légèrement", "S'il reste un peu d'eau, on souffle pour la chasser."]],
   fin:["Embout repris", "On respire à nouveau normalement."]},
  {id:"oreilles",fam:"profondeur",f:"equilibrer-ses-oreilles",t:"Équilibrer ses oreilles",st:"À la descente",s:33,
   temps:[["Dès que l'on descend", "La pression de l'eau se sent vite dans les oreilles, comme en avion."], ["Avaler sa salive ou bouger la mâchoire", "Comme pour bâiller. Sans effort, surtout dans les tout premiers mètres."], ["Ou pincer le nez et souffler doucement", "Entre le pouce et l'index, comme pour se moucher, sans à-coup."], ["Recommencer tout au long de la descente", "Sans attendre la gêne, ou dès qu'elle apparaît."], ["Ça ne passe pas ? Remonter un peu", "On fait signe, on montre l'oreille, puis on réessaie en douceur."]],
   fin:["Oreilles équilibrées", "De temps en temps, on souffle aussi un peu d'air dans le masque."]},
  {id:"remontee",fam:"profondeur",f:"remonter-en-expirant",t:"Remonter en expirant",st:"Embout en bouche",s:26,
   temps:[["Inspirer, puis quitter le fond", "Une bonne impulsion, gilet vide. L'embout reste en bouche."], ["Expirer sans jamais s'arrêter", "Un souffle continu jusqu'en haut. Dire « aaa » aide à ne pas s'interrompre."], ["Remonter lentement", "Le regard vers le haut, vers le moniteur."], ["Près de la surface, un tour d'horizon", "On vérifie que la voie est libre, puis on sort sur le signe OK."]],
   fin:["Un réflexe à garder", "À chaque remontée, on expire. On ne bloque jamais sa respiration."]}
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
