/* ===== Le carnet des séances : ce qui a été fait, où, quand et avec qui =====
   Demandé par un moniteur du LPC le 6 décembre 2026 : garder la trace d'une sortie en fosse, avec les noms de ceux qui y étaient.
   Le carnet vit à part du suivi des débutants. Les participants se choisissent dans la liste du club, ou se tapent à la main
   avec leur niveau. Tous les moniteurs du club lisent le même carnet, et chacun n'y modifie que ses propres séances.
   Une séance du carnet : {date, lieu, mon, monNom, parts:[{nom, niv}], fait, cree, maj}. Elle ne note aucune compétence. */
const CN_NIVS=[["D","Débutant"],["N1","Niveau 1"],["N2","Niveau 2"],["N3","Niveau 3"],["","Autre"]];
/* Le niveau, tel qu'il s'écrit à côté d'un nom. */
const nivCourt=v=>v==="D"?"Déb.":v;
const CN_MAX={lieu:80,nom:60,parts:40,fait:6000};
const cnNiv=v=>CN_NIVS.some(x=>x[0]===v)?v:"";
const cnCle=s=>String(s||"").trim().toLowerCase();
const sortiesTriees=()=>Array.from(S.sorties).sort((a,b)=>String(b[1].date||"").localeCompare(String(a[1].date||""))||String(b[1].cree||"").localeCompare(String(a[1].cree||"")));
/* Qui modifie ou supprime une séance du carnet : le moniteur qui l'a enregistrée, et lui seul. Sur le site, l'administrateur
   du club le peut aussi. Tous les moniteurs d'un club entrent avec le même code : la règle tient au nom choisi dans
   « Qui êtes-vous ? », comme le reste de l'appli. La base, elle, refuse qu'une séance change d'auteur. */
/* Un nom en fin de phrase : « Paul T. » porte déjà son point. */
const nomPoint=n=>{n=String(n||"").trim();return /\.$/.test(n)?n:n+".";};
const peutModifierSortie=s=>!readOnly()&&!!s&&(!s.mon||s.mon===S.actif||(SITE&&S.admin));
/* La date d'une séance du carnet, avec l'année quand ce n'est pas celle en cours. */
function dateCarnet(s){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(s||"")))return "date à préciser";
  return longDate(s)+(s.slice(0,4)===todayISO().slice(0,4)?"":" "+s.slice(0,4));
}
/* Les séances du carnet où figure un élève, les plus récentes d'abord. Le lien se fait par le nom, écrit de la même façon. */
const seancesDe=e=>{const k=cnCle(e&&e.nom);return k?sortiesTriees().filter(p=>(p[1].parts||[]).some(x=>cnCle(x.nom)===k)):[];};
/* Les noms déjà vus, pour ne pas les retaper : ceux du carnet avec leur dernier niveau, puis les élèves inscrits au club. */
function nomsConnus(){
  const m=new Map();
  sortiesTriees().forEach(p=>(p[1].parts||[]).forEach(x=>{const k=cnCle(x.nom);if(k&&!m.has(k))m.set(k,{nom:x.nom,niv:cnNiv(x.niv)});}));
  inscrits().forEach(p=>{const k=cnCle(p[1].nom);if(k&&!m.has(k))m.set(k,{nom:p[1].nom,niv:niveauDe(p[1])});});
  return m;
}
const lieuxConnus=()=>Array.from(new Set(sortiesTriees().map(p=>String(p[1].lieu||"").trim()).filter(Boolean))).slice(0,12);
/* Le brouillon de la séance en cours de saisie. Il reste en place tant qu'on n'a ni enregistré ni annulé. */
function cnNouveau(o){
  const der=sortiesTriees()[0];
  S.ui.cn.b=Object.assign({id:"",date:todayISO(),lieu:der?String(der[1].lieu||""):"",mon:"",monNom:"",parts:[],fait:"",nom:"",niv:"N2",fl:""},o||{});
  return S.ui.cn.b;
}
function cnReprendre(id){
  const s=S.sorties.get(id);if(!s)return null;
  if(!peutModifierSortie(s)){toast("Cette séance a été enregistrée par "+nomPoint(s.monNom||"un autre moniteur")+" Lui seul la modifie.","err");return null;}
  S.ui.cn.b={id:id,date:s.date||todayISO(),lieu:s.lieu||"",mon:s.mon||"",monNom:s.monNom||"",parts:(s.parts||[]).map(x=>({nom:String(x.nom||""),niv:cnNiv(x.niv)})),fait:s.fait||"",nom:"",niv:"N2",fl:"",cree:s.cree||""};
  return S.ui.cn.b;
}
/* Ajoute au brouillon le nom en cours de frappe. Rend vrai si la liste a changé. */
function cnAjouter(){
  const b=S.ui.cn.b;if(!b)return false;
  const nom=String(b.nom||"").trim().replace(/\s+/g," ").slice(0,CN_MAX.nom);
  if(!nom)return false;
  if(b.parts.some(x=>cnCle(x.nom)===cnCle(nom))){toast("Ce participant est déjà dans la liste.","err");b.nom="";return true;}
  if(b.parts.length>=CN_MAX.parts){toast("La liste est pleine.","err");return false;}
  b.parts.push({nom:nom,niv:cnNiv(b.niv)});b.nom="";
  // Le niveau venu avec un nom déjà connu ne vaut que pour lui : on revient au niveau choisi à la main.
  if(b.nivAvant!==undefined){b.niv=b.nivAvant;delete b.nivAvant;}
  return true;
}
function cnEnregistrer(){
  const b=S.ui.cn.b;if(!b)return;
  // Une séance porte le nom de celui qui l'enregistre : il faut donc s'être désigné.
  if(!b.id&&!actifM()){S.after=()=>cnEnregistrer();openChooser();return;}
  const avant=b.id?S.sorties.get(b.id):null;
  if(avant&&!peutModifierSortie(avant)){toast("Cette séance a été enregistrée par "+nomPoint(avant.monNom||"un autre moniteur")+" Lui seul la modifie.","err");return;}
  cnAjouter();
  const fait=String(b.fait||"").trim().slice(0,CN_MAX.fait),lieu=String(b.lieu||"").trim().slice(0,CN_MAX.lieu);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(b.date||"")){toast("Indiquez la date de la séance.","err");return;}
  if(!b.parts.length&&!fait){render();toast("Ajoutez au moins un participant, ou ce qui a été fait.","err");return;}
  // L'auteur ne change jamais : à l'enregistrement c'est le moniteur du moment, ensuite celui d'origine.
  const id=b.id||newId("s"),qui=b.id?{mon:String(b.mon||""),monNom:String(b.monNom||"")}:{mon:S.actif,monNom:actifM().nom};
  const data={date:b.date,lieu:lieu,mon:qui.mon,monNom:qui.monNom,parts:b.parts.map(x=>({nom:x.nom,niv:cnNiv(x.niv)})),fait:fait,cree:b.cree||now(),maj:now()};
  S.ui.cn.b=null;S.ui.cn.q="";
  go("carnet");
  saved(setDoc("sorties",id,data));
}
function texteSortie(s){
  const L=["Carnet des séances, "+(S.club.nom||"club"),cap(dateCarnet(s.date))+(s.lieu?", "+s.lieu:"")];
  if(s.monNom)L.push("Avec "+s.monNom);
  if((s.parts||[]).length)L.push("Participants. "+s.parts.map(x=>x.nom+(x.niv?" ("+(x.niv==="D"?"débutant":x.niv)+")":"")).join(", "));
  if(s.fait)L.push("","Ce qui a été fait",s.fait);
  return L.join("\n");
}
function viewCarnet(){
  const ro=readOnly(),all=sortiesTriees(),Z=S.ui.cn,q=cnCle(Z.q);
  let h='<a class="back" href="#programmes" data-go="programmes">Programmes</a><div class="tete"><h1>Carnet des séances</h1>'
    +(ro||S.carnetKo?"":'<button type="button" class="btn small add'+(all.length?"":" primary")+'" id="cn-add" data-action="cn-nouveau">Enregistrer une séance</button>')+'</div>'
    +'<p class="sub" id="cn-sub">Ce qui a été fait, où et avec qui. Tous les moniteurs du club lisent le carnet, chacun y modifie ses propres séances.</p>';
  if(S.carnetKo)return h+'<p class="box warn" id="cn-ko">Le carnet n\'est pas encore ouvert pour ce club. Il le sera dès que les règles de la base auront été mises à jour.</p>';
  if(!all.length)return h+'<p class="empty" id="cn-vide">Aucune séance enregistrée pour l\'instant. Après une sortie, notez ici le lieu, les participants et ce qui a été fait.</p>';
  const texte=s=>cnCle([s.lieu,s.monNom,(s.parts||[]).map(x=>x.nom).join(" "),s.fait].join(" "));
  const list=all.filter(p=>!q||texte(p[1]).indexOf(q)>=0);
  if(all.length>4||q)h+='<label class="sr" for="cn-q">Chercher dans le carnet</label><input type="search" id="cn-q" class="search" placeholder="Chercher un prénom ou un lieu" value="'+esc(Z.q)+'" autocomplete="off">';
  if(q)h+='<p class="sub" id="cn-compte">'+(list.length?plur(list.length,"séance","séances"):"Aucune séance")+' pour « '+esc(Z.q.trim())+' ». <button type="button" class="link" id="cn-tout" data-action="cn-filtre" data-q="">Tout afficher</button></p>';
  return h+'<div class="carnet" id="cn-liste">'+list.map(p=>carteSortie(p[0],p[1],ro)).join("")+'</div>';
}
/* Une séance du carnet, telle qu'elle se lit dans la liste et sur la page d'un élève. */
function carteSortie(id,s,ro){
  const parts=s.parts||[];
  return '<article class="sortie" id="cn-'+esc(id)+'"><h2>'+esc(cap(dateCarnet(s.date)))+'</h2>'
    +'<p class="by">'+esc([s.lieu,s.monNom?"avec "+s.monNom:""].filter(Boolean).join(", ")||"Lieu à préciser")+'</p>'
    +(parts.length?'<ul class="etiquettes cn-parts">'+parts.map(x=>'<li><button type="button" class="etq" data-action="cn-filtre" data-q="'+esc(x.nom)+'">'+esc(x.nom)+(x.niv?'<span class="etq-niv">'+esc(nivCourt(x.niv))+'</span>':"")+'</button></li>').join("")+'</ul>'
      :'<p class="hint">Aucun participant noté.</p>')
    +(s.fait?'<details class="cn-fait"><summary>Ce qui a été fait</summary><p>'+esc(s.fait)+'</p></details>':"")
    +'<p class="liens">'+(ro||!peutModifierSortie(s)?"":'<button type="button" class="link" id="cn-mod-'+esc(id)+'" data-action="cn-modifier" data-id="'+esc(id)+'">Modifier</button>')
    +'<button type="button" class="link" id="cn-part-'+esc(id)+'" data-action="cn-partager" data-id="'+esc(id)+'">Partager</button></p></article>';
}
/* La page d'un plongeur Niveau 1, 2 ou 3 : qui il est, puis ses séances du carnet. Pas de grille de compétences. */
function viewPlongeur(id){
  const e=S.eleves.get(id);
  if(!e)return introuvable();
  const niv=niveauNom(niveauDe(e)),ss=S.carnetKo?[]:seancesDe(e),ro=readOnly();
  // L'étiquette de saison du club parle souvent du Niveau 1 : pour un autre niveau, on n'en garde que les années.
  const saison=String(e.groupe||"").replace(/^N1\s+/,"");
  const meta=[saison?"saison "+saison:"","inscrit depuis le "+fmt(e.debut),e.ref&&mon(e.ref)?"moniteur référent "+monNom(e.ref):""].filter(Boolean).join(", ");
  let h=(NAV2?'<a class="back" href="#promo" data-go="promo">Élèves</a>':'<a class="back" href="#eleves" data-go="eleves">Élèves</a>')
    +'<div class="tete"><h1>'+esc(e.nom)+chipEx(e)+'</h1>'+(ro?"":'<button type="button" class="btn small" id="edit-eleve" data-action="modifier-eleve">Modifier</button>')+'</div>'
    +'<p class="lead" id="pl-niv">'+esc(niv)+(e.archive?", dossier archivé":"")+'</p>'
    +'<p class="sub" id="fiche-meta">'+esc(cap(meta))+'</p>';
  if(e.archive)h+='<section class="box'+(e.fin&&e.fin.r==="valide"?" ok":"")+'" id="issue"><p>'+esc(issueTexte(e))+'.'
    +(peutGerer()&&!ro?' <button type="button" class="link" id="remettre" data-action="archiver-eleve" data-id="'+esc(id)+'">Remettre dans la liste</button>':"")+'</p></section>';
  h+='<p class="hint" id="pl-note">Le suivi des dix compétences vaut pour les débutants, qui préparent le Niveau 1. Pour un plongeur '+esc(niv)+', l\'appli garde les séances du carnet.</p>';
  if(!ro&&!e.archive&&!S.carnetKo)h+='<div class="actions"><button type="button" class="btn primary" id="pl-seance" data-action="cn-pour" data-id="'+esc(id)+'">Enregistrer une séance</button></div>';
  h+='<h2>Ses séances</h2>'+(S.carnetKo?'<p class="box warn" id="cn-ko">Le carnet n\'est pas encore ouvert pour ce club.</p>'
    :ss.length?'<p class="sub" id="pl-compte">'+plur(ss.length,"séance","séances")+' au carnet.</p><div class="carnet" id="pl-liste">'+ss.map(p=>carteSortie(p[0],p[1],ro)).join("")+'</div>'
    :'<p class="empty" id="pl-vide">Aucune séance au carnet pour l\'instant.</p>');
  return h;
}
function viewSortie(){
  const retour='<a class="back" href="#carnet" data-go="carnet">Carnet des séances</a>';
  if(readOnly()||S.carnetKo)return retour+'<h1>Enregistrer une séance</h1><p class="empty">'+(S.carnetKo?"Le carnet n\'est pas encore ouvert pour ce club.":"En lecture seule, on n\'enregistre pas de séance.")+'</p>';
  const b=S.ui.cn.b||cnNouveau(),connus=nomsConnus(),deja=new Set(b.parts.map(x=>cnCle(x.nom)));
  // Les élèves du club qui ne sont pas encore dans la séance, à choisir d'un appui. Avec plusieurs niveaux, on peut n'en voir qu'un.
  const club=inscrits(),dispo=club.filter(p=>!deja.has(cnCle(p[1].nom))),nivs=NIVEAUX.map(n=>n[0]).filter(n=>dispo.some(p=>niveauDe(p[1])===n));
  if(nivs.indexOf(b.fl)<0)b.fl="";
  const vus=dispo.filter(p=>!b.fl||niveauDe(p[1])===b.fl),duClub=new Set(club.map(p=>cnCle(p[1].nom)));
  const par=b.id?(b.monNom||""):(actifM()?actifM().nom:"");
  let h=retour+'<h1>'+(b.id?"Modifier la séance":"Enregistrer une séance")+'</h1>'
    +'<p class="sub" id="cn-par">'+(par?"Enregistrée par "+esc(nomPoint(par))+" ":"")+'Une trace de la séance pour le club, elle ne note aucune compétence.</p>'
    +'<form data-form="sortie" id="cn-form" novalidate>'
    +'<div class="field"><label for="cn-date">Date</label><input type="date" id="cn-date" value="'+esc(b.date)+'" max="'+todayISO()+'"></div>'
    +'<div class="field"><label for="cn-lieu">Lieu</label><input id="cn-lieu" maxlength="'+CN_MAX.lieu+'" autocomplete="off" list="cn-lieux" placeholder="Le nom de la fosse ou de la piscine" value="'+esc(b.lieu)+'"></div>'
    +'<datalist id="cn-lieux">'+lieuxConnus().map(l=>'<option value="'+esc(l)+'">').join("")+'</datalist>'
    +'<h2>Participants</h2>'
    +(b.parts.length?'<ul class="etiquettes cn-parts" id="cn-parts">'+b.parts.map((x,i)=>'<li><button type="button" class="etq retirer" id="cn-p-'+i+'" data-action="cn-retirer" data-i="'+i+'" aria-label="Retirer '+esc(x.nom)+'">'+esc(x.nom)+(x.niv?'<span class="etq-niv">'+esc(nivCourt(x.niv))+'</span>':"")+'</button></li>').join("")+'</ul>'
        +'<p class="hint">'+plur(b.parts.length,"participant","participants")+'. Touchez un nom pour le retirer.</p>'
      :'<p class="hint" id="cn-aucun">Personne pour l\'instant.</p>')
    +'<h3 class="cn-t">Les élèves du club</h3>'
    +(nivs.length>1?'<div class="saisons" id="cn-fl" role="group" aria-label="Niveau">'+[""].concat(nivs).map(n=>'<button type="button" class="chip-s" id="cn-fl-'+(n||"tous")+'" data-action="cn-niveau" data-n="'+n+'" aria-pressed="'+(b.fl===n)+'">'+(n?NIVEAUX.find(x=>x[0]===n)[2]:"Tous")+'</button>').join("")+'</div>':"")
    +(vus.length?'<ul class="etiquettes cn-choix" id="cn-choix">'+vus.map(p=>'<li><button type="button" class="etq ajouter" id="cn-e-'+esc(p[0])+'" data-action="cn-choisir" data-id="'+esc(p[0])+'" aria-label="Ajouter '+esc(p[1].nom)+'">'+esc(p[1].nom)+'<span class="etq-niv">'+esc(nivCourt(niveauDe(p[1])))+'</span></button></li>').join("")+'</ul>'
      :'<p class="hint" id="cn-choix-vide">'+(club.length?"Tous les élèves du club sont déjà dans la séance.":"Aucun élève dans la liste du club pour l\'instant. Ils s\'ajoutent dans l\'onglet Élèves.")+'</p>')
    +'<h3 class="cn-t">Quelqu\'un d\'autre</h3>'
    +'<div class="duo cn-ajout"><div class="field"><label for="cn-nom">Prénom et initiale</label><input id="cn-nom" maxlength="'+CN_MAX.nom+'" autocomplete="off" autocapitalize="words" list="cn-noms" placeholder="Camille R." value="'+esc(b.nom)+'"></div>'
    +'<div class="field"><label for="cn-niv">Niveau</label><select id="cn-niv">'+CN_NIVS.map(x=>'<option value="'+x[0]+'"'+(b.niv===x[0]?" selected":"")+'>'+x[1]+'</option>').join("")+'</select></div></div>'
    +'<datalist id="cn-noms">'+Array.from(connus.entries()).filter(x=>!deja.has(x[0])&&!duClub.has(x[0])).slice(0,60).map(x=>'<option value="'+esc(x[1].nom)+'">').join("")+'</datalist>'
    +'<button type="button" class="btn" id="cn-plus" data-action="cn-ajouter">Ajouter ce participant</button>'
    +'<p class="hint">Pour quelqu\'un qui n\'est pas dans la liste du club. Le prénom et l\'initiale du nom suffisent.</p>'
    +'<div class="field mt16"><label for="cn-fait">Ce qui a été fait</label><textarea id="cn-fait" rows="9" maxlength="'+CN_MAX.fait+'">'+esc(b.fait)+'</textarea>'
    +'<p class="hint">Les exercices, les profondeurs, ce qu\'il faudra reprendre la prochaine fois.</p></div>'
    +'<div class="actions"><button type="submit" class="btn primary" id="cn-ok">Enregistrer</button><button type="button" class="btn" id="cn-annuler" data-action="cn-annuler">Annuler</button></div>'
    +(b.id?'<div class="actions sep"><button type="button" class="btn danger" id="cn-suppr" data-action="cn-supprimer" data-id="'+esc(b.id)+'">Supprimer cette séance</button></div>':"")
    +'</form>';
  return h;
}
