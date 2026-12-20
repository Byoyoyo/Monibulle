/* ===== Saisies ===== */
function saved(p,quiet){return p.then(ok=>{if(ok&&!quiet)toast(S.mode!=="live"?"Noté (démonstration, rien n'est enregistré)":ok==="tard"?"Gardé sur cet appareil. L'envoi se fera au retour du réseau.":"Enregistré");return ok;});}
function withActor(fn,opts){
  if(readOnly()){toast("Lecture seule, rien n'est modifié.","err");return;}
  const m=actifM();
  if(!m){S.after=()=>withActor(fn,opts);openChooser();return;}
  if(opts&&opts.encadrant&&!m.niveau){toast("Seul un moniteur, E1 ou plus, peut noter une compétence.","err");return;}
  fn(m);
}
/* Un appui sur une des trois réponses d'une compétence. Tout part tout de suite, il n'y a rien à valider ensuite. */
/* « Partiellement » veut dire qu'au moins un geste de la compétence est partiellement acquis ou acquis.
   Un geste noté « Non acquis » ne suffit pas. */
const GESTE_AVANCE=["progres","maitrise","acquis"];
const gesteTravaille=(e,cid,sauf)=>THEMES.some(t=>t.comp===cid&&t.id!==sauf&&GESTE_AVANCE.indexOf(etatGeste(e,t.id).e)>=0);
function poserNiveau(eid,cid,n){
  const e=S.eleves.get(eid);if(!e)return {r:"rien"};
  const cur=compOf(e,cid);
  // L'ancienne navigation ne note pas les gestes : la règle ne vaut que dans la nouvelle.
  if(NAV2&&n===1&&cur.n!==1&&!gesteTravaille(e,cid))return {r:"sansgeste"};
  if(cur.n===n){
    // Une compétence acquise garde sa date et son moniteur d'origine, même si on retouche le bouton plus tard.
    if(n===2)return {r:"deja",d:cur.d};
    if(cur.d===S.seance&&cur.m===S.actif)return {r:"rien"};
  }
  const key=jkey(S.seance,cid,S.actif),prev=e.j&&e.j[key];
  const patch={j:{},maj:now()};
  patch.j[key]={k:"comp",ref:cid,n:n,d:S.seance,m:S.actif,uid:S.uid,ts:now(),txt:(prev&&prev.txt)||""};
  // Séance antidatée : l'historique se complète, l'état actuel ne recule pas.
  if(cur.n>0&&cur.d&&S.seance<cur.d)return {r:"ancien",d:cur.d,p:patchDoc("eleves",eid,patch)};
  patch.comp={};
  patch.comp[cid]={n:n,d:S.seance,m:S.actif};
  /* Une compétence acquise qui redescend ne doit pas effacer ses gestes. Ceux qui n'étaient acquis que par elle
     sont notés acquis à part, à la date et au nom de la validation, avant qu'elle ne bouge. */
  if(cur.n===2&&n<2)THEMES.filter(t=>t.comp===cid&&etatGeste(e,t.id).e==="acquis").forEach(t=>{
    const d=cur.d||S.seance,m=cur.m||S.actif;
    patch.j[jkey(d,"g-"+t.id,m)]={k:"geste",ref:t.id,n:2,e:3,d:d,m:m,uid:S.uid,ts:now(),auto:true};
  });
  return {r:"ok",p:patchDoc("eleves",eid,patch)};
}
function setNiveau(eid,cid,n){
  withActor(()=>{
    const x=poserNiveau(eid,cid,n);
    if(x.r==="sansgeste")toast("Aucun geste de cette compétence n'est encore partiellement acquis. Notez un geste « Partiellement » ou « Acquis », la compétence suivra d'elle-même.","err");
    else if(x.r==="deja")toast(x.d?"Déjà acquise depuis le "+fmtC(x.d)+".":"Déjà acquise.");
    else if(x.r==="ancien")toast("Une note plus récente existe, du "+fmtC(x.d)+". L'historique est complété, l'état actuel ne change pas.");
    else if(x.r==="ok")saved(x.p);
  },{encadrant:true});
}
/* La même réponse pour toute la palanquée, en un appui. Une compétence déjà acquise n'est jamais touchée :
   ni validée une seconde fois, ni rétrogradée. */
function niveauPourTous(cid,n){
  withActor(()=>{
    let fait=0,deja=0,sans=0;const ps=[];
    palIds().forEach(id=>{
      if(compOf(S.eleves.get(id),cid).n===2){deja++;return;}
      const x=poserNiveau(id,cid,n);
      if(x.r==="sansgeste")sans++;
      if(x.p){fait++;ps.push(x.p);}
    });
    if(!fait){toast(sans?"Aucun geste de cette compétence n'est encore partiellement acquis. Notez d'abord un geste.":deja?"Toute la palanquée l'a déjà acquise.":"C'est déjà noté pour ce soir.",sans?"err":undefined);return;}
    const quoi=nomCourt(cid)+(n===2?", acquise pour ":", partiellement acquise pour ")+plur(fait,"élève","élèves")+"."
      +(deja?" "+(deja>1?deja+" élèves l'avaient":"Un élève l'avait")+" déjà acquise.":"")
      +(sans?" "+(sans>1?sans+" élèves n'ont":"Un élève n'a")+" encore aucun geste partiellement acquis, rien ne change pour "+(sans>1?"eux":"lui")+".":"");
    Promise.all(ps).then(rs=>{
      if(!rs.every(Boolean))return;
      toast(S.mode==="live"&&rs.indexOf("tard")>=0?"Gardé sur cet appareil. L'envoi se fera au retour du réseau.":quoi);
    });
  },{encadrant:true});
}
/* Le mot commun de la palanquée : celui que tous ses élèves partagent déjà ce soir, sinon rien. */
function motCommun(){
  const ts=palIds().map(id=>{const x=myEntry(S.eleves.get(id),"note");return (x&&x.txt)||"";});
  return ts.length&&ts.every(t=>t===ts[0])?ts[0]:"";
}
/* Le mot commun va sur la fiche de chacun. Un mot déjà écrit pour un élève en particulier n'est pas écrasé : le mot commun s'ajoute dessous. */
function saveMotPalanquee(o){
  const P=S.ui.pal,raw=P.mot;
  if(raw==null||readOnly()||!actifM())return 0;
  const txt=String(raw).trim().slice(0,800),base=motCommun(),key=jkey(S.seance,"note",S.actif);
  let n=0;
  palIds().forEach(id=>{
    const e=S.eleves.get(id),prev=e.j&&e.j[key],avant=(prev&&prev.txt)||"";
    let apres;
    if(avant===""||avant===base)apres=txt;
    else if(!txt||avant.indexOf(txt)>=0)return;
    else apres=(avant+"\n"+txt).slice(0,800);
    if(apres===avant)return;
    const patch={j:{},maj:now()};
    patch.j[key]=prev?{txt:apres,ts:now()}:{k:"note",ref:"",n:0,d:S.seance,m:S.actif,uid:S.uid,ts:now(),txt:apres};
    patchDoc("eleves",id,patch);n++;
  });
  if(!(o&&o.keep))P.mot=null;
  return n;
}
/* Le mot de la séance. Le brouillon reste en mémoire tant qu'il n'est pas enregistré, même si on change d'écran. */
const draftKey=id=>id+"|note";
function noteValue(id,e){const mine=myEntry(e,"note"),dk=draftKey(id);return dk in S.ui.drafts?S.ui.drafts[dk]:(mine&&mine.txt)||"";}
function saveNote(eid,o){
  o=o||{};
  const e=S.eleves.get(eid);
  if(!e||e.archive||readOnly()||!actifM())return false;
  const dk=draftKey(eid),ta=S.route.name==="eleve"&&S.route.id===eid?$("#note-seance"):null;
  const raw=ta?ta.value:(dk in S.ui.drafts?S.ui.drafts[dk]:null);
  if(raw==null)return false;
  const txt=String(raw).trim().slice(0,800);
  const key=jkey(S.seance,"note",S.actif),prev=e.j&&e.j[key];
  if(o.keep)S.ui.drafts[dk]=raw;else delete S.ui.drafts[dk];
  if(txt===((prev&&prev.txt)||""))return false;
  const patch={j:{},maj:now()};
  patch.j[key]=prev?{txt:txt,ts:now()}:{k:"note",ref:"",n:0,d:S.seance,m:S.actif,uid:S.uid,ts:now(),txt:txt};
  saved(patchDoc("eleves",eid,patch),!!o.quiet);
  return true;
}
/* Ce moniteur a-t-il déjà noté quelque chose pour cet élève à la séance en cours ? */
function noteParMoi(e){return !!(e&&S.actif)&&Object.keys(e.j||{}).some(k=>{const x=e.j[k];return x&&x.d===S.seance&&x.m===S.actif&&(x.n>0||!!x.txt||x.k==="geste");});}
/* Le mot que ce moniteur a déjà écrit ce soir pour un autre élève : souvent le même pour toute la palanquée. */
function motDeCeSoir(eid){
  if(!S.actif)return null;
  const key=jkey(S.seance,"note",S.actif);let best=null;
  S.eleves.forEach((e,id)=>{if(id===eid||!e.j)return;const x=e.j[key];if(x&&x.txt&&(!best||String(x.ts||"")>String(best.x.ts||"")))best={x:x,e:e};});
  return best;
}

/* ===== Rendu ===== */
const MOIS=["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];
function longDate(s){const d=parseISO(s);return jourDe(s)+" "+d.getDate()+(d.getDate()===1?"er":"")+" "+MOIS[d.getMonth()];}
const prenom=e=>String(e.nom||"").trim().split(/\s+/)[0]||"l'élève";
/* « de Camille », « d'Inès » */
const de=s=>(/^[aeiouyhàâäéèêëîïôöùûüœ]/i.test(String(s))?"d'":"de ")+s;
const chipEx=x=>x.exemple?'<span class="chip-ex">exemple</span>':"";
const canExport=()=>S.dl;
const nomCourt=id=>{const c=compById(id);return c?c.s:"Compétence";};
const MIC='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/></svg>';
const PLUME='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l4.2-1.1L19.4 7.7a2 2 0 0 0 0-2.8l-.3-.3a2 2 0 0 0-2.8 0L5.1 15.8z"/><path d="M14.6 6.3l3.1 3.1"/><path d="M19 14.5l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z"/></svg>';
/* Sous le mot de la séance : la dictée, puis la mise au propre par l'IA quand elle est possible. */
function outilsMot(cible,dictee){
  const I=S.ui.ia,moi=I.cible===cible;
  let h='<div class="mot-outils">'+(dictee?'<p class="hint dictee">'+MIC+'<span>Pour dicter, touchez le micro de votre clavier.</span></p>':"");
  if(S.ia&&!(moi&&I.etat==="fait")){
    const att=moi&&I.etat==="attente";
    h+='<p class="ia-ligne"><button type="button" class="btn small ia" id="ia-'+cible.replace(":","-")+'" data-action="ia-mettre" data-cible="'+esc(cible)+'"'+(att?' disabled aria-busy="true"':"")+'>'+PLUME+'<span>'+(att?"Correction par l'IA…":"Corriger avec l'IA")+'</span></button>'
      +(att?'<button type="button" class="link" id="ia-annuler" data-action="ia-annuler">Annuler</button>':"")+'</p>';
  }
  h+='</div>';
  if(moi&&I.etat==="fait")h+='<div class="ia-fait" id="ia-fait" role="status"><p>Texte corrigé par l\'IA. Relisez-le, vous pouvez encore le modifier.</p>'
    +'<p class="ia-choix"><button type="button" class="btn small primary" id="ia-garder" data-action="ia-garder">Garder</button>'
    +'<button type="button" class="btn small" id="ia-revenir" data-action="ia-revenir">Revenir à mon texte</button></p></div>';
  return h;
}
const iaOccupe=cible=>S.ui.ia.cible===cible&&S.ui.ia.etat==="attente";
function parse(h){const k=String(h||"").replace(/^#/,""),r=parse1(k);return NAV2?routeNav2(r,k):r;}
function parse1(h){
  // Les gestes en vidéo : la page des élèves, ouverte sans code.
  // « Leçons » : la section des gestes en vidéo. L'ancienne adresse #videos y mène aussi.
  if(h==="lecons"||h==="videos")return {name:"videos"};
  if(h.indexOf("v-")===0&&h.length>2)return {name:"video",id:h.slice(2)};
  if(NAV2&&(h==="soir"||h==="promo"||h==="programmes"||h==="fosse"||h==="niveau"||h==="carnet"||h==="sortie"))return {name:h};
  if(h.indexOf("e-")===0&&h.length>2)return {name:"eleve",id:h.slice(2)};
  if(h.indexOf("c-")===0&&h.length>2)return {name:"comps",id:h.slice(2)};
  if(h.indexOf("d-")===0&&h.length>2)return {name:"fiche",id:h.slice(2)};
  if(h==="moniteurs"||h==="club"||h==="referentiel"||h==="aide"||h==="palanquee"||h==="tableau"||h==="seance")return {name:h};
  if(h==="reglages")return {name:"club"};
  return {name:"eleves"};
}
const same=(a,b)=>a.name===b.name&&(a.id||"")===(b.id||"");
function resetView(){S.ui.dateOpen=false;arreterIA();}
function arreterIA(){const c=S.ui.ia.ctl;S.ui.ia=iaVide();if(c){try{c.abort();}catch(e){}}}
/* Le texte du champ visé, tel qu'il est à l'écran, et la façon d'y poser le nouveau. */
function texteCible(c){
  if(c.indexOf("e:")===0){const id=c.slice(2),z=document.getElementById("note-"+id);if(z)return z.value;const x=S.eleves.get(id);return x?noteValue(id,x):"";}
  const t=$(c==="pal"?"#pal-mot":"#note-seance");if(t)return t.value;
  if(c==="pal")return S.ui.pal.mot!=null?S.ui.pal.mot:motCommun();
  const e=S.eleves.get(S.route.id);return e?noteValue(S.route.id,e):"";
}
function poserCible(c,v){if(c.indexOf("e:")===0)S.ui.drafts[draftKey(c.slice(2))]=v;else if(c==="pal")S.ui.pal.mot=v;else S.ui.drafts[draftKey(S.route.id)]=v;}
async function lancerIA(c){
  if(!iaFn||S.ui.ia.etat==="attente")return;
  const avant=texteCible(c);
  if(avant.trim().split(/\s+/).filter(Boolean).length<3){toast("Écrivez ou dictez d'abord quelques mots.","err");return;}
/*SITE*/
  if(navigator.onLine===false){toast(messageIA({code:"reseau"}),"err");return;}
/*FIN-SITE*/
  poserCible(c,avant);
  const n=++iaSeq,ctl=typeof AbortController==="function"?new AbortController():null;
  S.ui.ia={cible:c,etat:"attente",avant:avant,n:n,ctl:ctl,delai:false};render();
  const minuterie=setTimeout(()=>{const I=S.ui.ia;if(I.n===n&&I.etat==="attente"){I.delai=true;if(ctl){try{ctl.abort();}catch(e){}}}},30000);
  let res=null,err=null;
  try{res=await iaMettreAuPropre(avant,ctl?ctl.signal:undefined);}catch(e){err=e;}
  clearTimeout(minuterie);
  const I=S.ui.ia;
  // Annulée, ou l'écran a changé entre-temps : la réponse arrive trop tard, on la laisse de côté.
  if(I.n!==n||I.etat!=="attente")return;
  if(err||!res){
    const code=I.delai?"delai":err&&err.code;
    S.ui.ia=iaVide();
    if(code==="refuse"||code==="not_granted"){iaFn=null;S.ia=false;}
    render();toast(messageIA({code:code}),"err");return;
  }
  if(res.trim()===avant.trim()){S.ui.ia=iaVide();render();toast("Rien à corriger, votre texte est déjà propre.");return;}
  poserCible(c,res);
  S.ui.ia={cible:c,etat:"fait",avant:avant,n:n,ctl:null,delai:false};render();
}
function revenirIA(){const I=S.ui.ia;if(I.etat!=="fait")return;poserCible(I.cible,I.avant);S.ui.ia=iaVide();render();}
/* En quittant l'écran de la séance, par n'importe quel chemin, le mot en cours part avec. */
function quitter(){if(S.route.name==="eleve")saveNote(S.route.id,{quiet:true});else if(S.route.name==="palanquee")saveMotPalanquee();else if(S.route.name==="soir")soirNotes();}
/* La liste des élèves et le tableau gardent leur place : en revenant d'un élève, on retrouve l'écran là où on l'avait laissé.
   Partout ailleurs, un nouvel écran s'ouvre en haut. */
const GARDE=["eleves","tableau","promo"];
function noterDefil(){const n=S.route.name;if(GARDE.indexOf(n)>=0){try{S.ui.defil[n]=window.scrollY||0;}catch(e){}}}
function poserDefil(){const n=S.route.name;try{window.scrollTo(0,GARDE.indexOf(n)>=0?S.ui.defil[n]||0:0);}catch(e){}}
function changerRoute(r){noterDefil();quitter();S.route=r;resetView();}
function go(h){
  const r=parse(h),ch=!same(r,S.route);
  if(ch)changerRoute(r);else S.route=r;
  try{if(location.hash!=="#"+h)location.hash=h;}catch(e){}
  render();
  if(ch)poserDefil();
}
/* Tant que personne n'a dit qui il est sur cet appareil, on ne montre que ce choix. */
const porte=()=>!readOnly()&&!actifM()&&S.mode!=="loading"&&(S.mode!=="live"||S.loaded.m);
function chrome(){
  // Tant que le club n'est pas connu (écran du code, espace de la plateforme), l'en-tête ne porte que le nom de l'appli.
  $("#club-nom").textContent=S.club.nom||"";
  const lg=$("#club-logo"),lsrc=S.club.nom?logoClub():"";
  if(lg){if(lsrc){if(lg.getAttribute("src")!==lsrc)lg.src=lsrc;lg.hidden=false;}else{lg.hidden=true;lg.removeAttribute("src");}}
  document.body.classList.toggle("pas-admin",!peutGerer());
  const m=actifM(),n=S.route.name;
  $("#btn-moniteur").hidden=readOnly()||S.mode==="loading"||!m
/*SITE*/
    ||!!S.fatal
/*FIN-SITE*/
    ;
  $("#who-av").textContent=m?initiales(m.nom):"?";
  $("#who-label").textContent=m?m.nom:"Qui êtes-vous ?";
  $("#who-sub").textContent=m?"Changer":"Choisir";
  // La barre du bas ne disparaît jamais une fois qu'on sait qui tient l'appareil : on change d'endroit depuis n'importe quel écran.
  $("#tabs").hidden=S.mode==="loading"||porte()
/*SITE*/
    ||S.mode==="login"||!!S.fatal||(S.mode==="live"&&!(S.loaded.e&&S.loaded.m))||S.plateforme||!!S.eleve
/*FIN-SITE*/
    ;
  [["tab-eleves",n==="eleves"||n==="eleve"||n==="comps"||n==="fiche"],["tab-palanquee",n==="palanquee"||n==="seance"],["tab-tableau",n==="tableau"],["tab-club",n==="club"||n==="aide"||n==="moniteurs"||n==="referentiel"]].forEach(p=>{
    const a=document.getElementById(p[0]);if(p[1])a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
  });
  // En lecture seule on ne note pas de palanquée : l'onglet s'efface. Sinon, il rappelle combien d'élèves sont choisis ce soir.
  const ro=readOnly(),np=ro||$("#tabs").hidden?0:palIds().length,pn=$("#tab-pal-n");
  $("#tab-palanquee").hidden=ro;
  pn.hidden=!np;pn.textContent=np?String(np):"";
  $("#tab-pal-sr").textContent=np?", "+plur(np,"élève choisi","élèves choisis"):"";
  if(NAV2){
    // Cinq onglets : la séance, la promo, les programmes, les leçons en vidéo, et le club pour les moniteurs, les réglages et les exports.
    $("#tabs").classList.add("cinq");
    ["tab-eleves","tab-palanquee","tab-tableau"].forEach(i=>{document.getElementById(i).hidden=true;});
    [["tab-soir",n==="soir"||n==="seance"],["tab-promo",n==="promo"||n==="eleve"],["tab-prog",n==="programmes"||n==="fosse"||n==="niveau"||n==="carnet"||n==="sortie"],["tab-lecons",n==="videos"||n==="video"]].forEach(p=>{
      const a=document.getElementById(p[0]);a.hidden=false;if(p[1])a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
    });
    $("#tab-prog").hidden=ro;
    const ns=ro||$("#tabs").hidden?0:soirIds().length,sn=$("#tab-soir-n");sn.hidden=!ns;sn.textContent=ns?String(ns):"";
    $("#tab-soir-sr").textContent=ns?", "+plur(ns,"élève choisi","élèves choisis"):"";
  }
  let b="";
/*SITE*/
  // Sur le site, une panne a son propre écran. Le bandeau sert à dire que le réseau manque et ce que deviennent les saisies.
  if(S.fatal||S.mode!=="live")b="";
  else if(S.sync.hors)b='<div class="banner"><div class="wrap" id="hors-ligne">'+(!S.sync.attente?"Pas de réseau. Ce qui s'affiche date de votre dernière connexion."
    :S.sync.persist?"Pas de réseau. Vos saisies sont gardées sur cet appareil et partiront toutes seules au retour de la connexion."
    :"Pas de réseau. Gardez cette page ouverte jusqu'au retour de la connexion, sinon vos dernières saisies seront perdues.")+'</div></div>';
  else
/*FIN-SITE*/
  if(S.fatal)b='<div class="banner bad"><div class="wrap">Les données ne sont plus accessibles depuis cette page. Rechargez-la, ou vérifiez votre accès.</div></div>';
  else if(S.mode==="demo")b='<div class="banner"><div class="wrap">'+(SITE?"Démonstration. Les élèves sont des exemples et rien n'est enregistré.":S.hors?"Démonstration. Rien n'est enregistré hors de la page publiée.":"Démonstration. Pour enregistrer, ouvrez cette page en étant connecté à Claude.")+'</div></div>';
  else if(readOnly())b='<div class="banner"><div class="wrap">Lecture seule. Vous pouvez consulter les élèves, pas modifier.</div></div>';
  else if(S.slow)b='<div class="banner"><div class="wrap">Les données tardent à répondre. Ce qui s\'affiche peut ne pas être à jour.</div></div>';
  // La page des élèves ne porte aucun bandeau : rien de ce qu'ils disent ne la concerne.
  if(n==="videos"||n==="video"||S.eleve)b="";
  const bn=$("#banner");if(bn.innerHTML!==b)bn.innerHTML=b;
}
/* Tant qu'un doigt ou la souris appuie sur un bouton, on ne redessine pas l'écran : le bouton serait remplacé sous le doigt
   et l'appui perdu. C'est ce qui arrivait en touchant « Terminer la séance » juste après avoir écrit un mot : quitter le champ
   enregistre le mot, ce qui redessinait la page avant la fin de l'appui. Le dessin attend donc la fin de l'appui, 0,7 s au plus. */
let appui=0,renduDu=false,tAppui=0,vuVideo="";
const enAppui=()=>appui>0&&Date.now()-appui<700;
function debutAppui(ev){const t=ev.target;if(t&&t.closest&&t.closest("button,a,[data-action],[data-go]"))appui=Date.now();}
function finAppui(){if(!appui)return;appui=0;if(renduDu)setTimeout(renduAttendu,0);}
function renduAttendu(){if(renduDu&&!enAppui()){appui=0;render();}}
function render(){
  if(enAppui()){
    if(!renduDu){renduDu=true;clearTimeout(tAppui);tAppui=setTimeout(()=>{appui=0;renduAttendu();},750);}
    return;
  }
  renduDu=false;
  chrome();
  const main=$("#main"),act=document.activeElement;
  let keep=null;
  if(act&&act.id&&main.contains(act))keep={id:act.id,txt:act.tagName==="TEXTAREA"||(act.tagName==="INPUT"&&act.type!=="checkbox"),s:0,e:0};
  if(keep&&keep.txt){try{keep.s=act.selectionStart;keep.e=act.selectionEnd;}catch(x){keep.txt=false;}}
  const vals={};
  if(act&&main.contains(act)&&act.closest&&act.closest("form.inline"))main.querySelectorAll("form.inline input[id],form.inline select[id]").forEach(i=>{vals[i.id]=i.value;});
  // Une vidéo en cours de lecture n'est pas redessinée tant que sa page ne change pas.
  const html=view();
  if(S.route.name==="video"&&vuVideo===html)return;
  // Libérer le flux de la leçon quittée, même si sa lecture est en pause.
  const film=main.querySelector("video#film");
  if(film){
    film.pause();
    film.removeAttribute("src");
    film.load();
  }
  vuVideo=S.route.name==="video"?html:"";
  main.innerHTML=html;
  Object.keys(vals).forEach(k=>{const i=document.getElementById(k);if(i)i.value=vals[k];});
  if(keep){const el=document.getElementById(keep.id);if(el){try{el.focus({preventScroll:true});if(keep.txt&&keep.s!=null)el.setSelectionRange(keep.s,keep.e);}catch(x){}}}
}
function view(){
  // La section des élèves ne demande pas de choisir un moniteur et ne lit rien dans la base. Sur le site, il faut être entré avec un code du club.
  if((S.route.name==="videos"||S.route.name==="video")&&sectionOuverte())return S.route.name==="videos"?viewVideos():viewVideo(S.route.id);
/*SITE*/
  if(S.fatal)return viewPanne();
  if(S.depart)return '<p class="empty" id="depart">Déconnexion…</p>';
  if(S.mode==="login")return viewConnexion();
  // Entré avec le code des élèves, on ne voit que leur section, quelle que soit l'adresse.
  if(S.eleve&&S.mode==="live")return viewVideos();
  if(S.mode==="live"&&!(S.loaded.e&&S.loaded.m)&&S.sync.hors)return '<p class="empty" id="attente-reseau">Pas de réseau pour l\'instant. La liste arrivera dès que la connexion revient.</p>';
/*FIN-SITE*/
/*SITE*/
  // La base ne répond pas : plutôt qu'un « Chargement… » sans fin, une sortie.
  if(S.mode==="live"&&!(S.loaded.e&&S.loaded.m)&&!S.fatal&&Date.now()-(S.debutCharge||0)>10000)
    return '<h1 id="lent">Le chargement est long</h1><p class="sub">La base ne répond pas encore. Si Monibulle est ouvert dans d\'autres onglets, fermez-les, puis rechargez la page. Vérifiez aussi la connexion.</p>'
      +'<div class="actions"><button type="button" class="btn primary" id="lent-recharger" data-action="recharger">Recharger la page</button>'
      +'<button type="button" class="btn" id="lent-deco" data-action="deconnexion">Se déconnecter</button></div>';
/*FIN-SITE*/
  if(S.mode==="loading"||(S.mode==="live"&&!(S.loaded.e&&S.loaded.m)&&!S.fatal))return '<p class="empty">Chargement…</p>';
/*SITE*/
  // Le compte de la plateforme n'a pas de club : il ne voit que la liste des clubs.
  if(S.plateforme)return viewEspacePlateforme();
/*FIN-SITE*/
  // Tant qu'on n'a pas dit qui l'on est, la barre du bas n'est pas là : sur le site, on doit quand même pouvoir se déconnecter d'ici,
  // pour changer de code. Sans cela, le code moniteur d'un club encore vide menait à une impasse.
  if(porte())return quiEtesVous()+'<p class="box note-admin">Seul l\'administrateur peut ajouter des moniteurs.</p>'
/*SITE*/
    +'<p class="center mt16"><button type="button" class="link" id="deco-porte" data-action="deconnexion">Se déconnecter</button></p>'
/*FIN-SITE*/
    ;
  const r=S.route;
  if(r.name==="soir")return viewSoir();
  if(r.name==="promo")return viewPromo();
  if(r.name==="programmes")return viewProgrammes();
  if(r.name==="fosse")return viewFosse();
  if(r.name==="niveau")return viewNiveau();
  if(r.name==="carnet")return viewCarnet();
  if(r.name==="sortie")return viewSortie();
  // Un plongeur Niveau 1, 2 ou 3 n'a pas de grille à noter : sa page montre ses séances du carnet.
  if(r.name==="eleve"||r.name==="comps"||r.name==="fiche"){const x=S.eleves.get(r.id);if(x&&!estDebutant(x))return viewPlongeur(r.id);}
  if(r.name==="eleve")return NAV2?viewEleve2(r.id):viewEleve(r.id);
  if(r.name==="comps")return viewComps(r.id);
  if(r.name==="fiche")return viewFiche(r.id);
  if(r.name==="moniteurs")return viewMoniteurs();
  if(r.name==="club")return viewClub();
  if(r.name==="referentiel")return viewReferentiel();
  if(r.name==="aide")return viewAide();
  if(r.name==="palanquee")return viewPalanquee();
  if(r.name==="seance")return viewSeance();
  if(r.name==="tableau")return viewTableau();
  return viewEleves();
}
const bar10=e=>'<span class="bar10" aria-hidden="true">'+COMPS.map(c=>'<i class="s'+compOf(e,c.id).n+'"></i>').join("")+'</span>';
const pickBtn=(id,m,pre)=>'<li><button type="button" class="card pick" id="'+pre+esc(id)+'" data-action="set-moniteur" data-id="'+esc(id)+'"><span class="av">'+esc(initiales(m.nom))+'</span><span class="nm">'+esc(m.nom)+chipEx(m)+'<small>'+esc(roleText(m))+'</small></span></button></li>';
const moniteursActifs=()=>Array.from(S.moniteurs).filter(p=>p[1].actif!==false).sort(byNom);
const introuvable=()=>'<a class="back" href="#eleves" data-go="eleves">Élèves</a><p class="empty">Cet élève n\'existe pas ou a été supprimé.</p>';
/* Les mots laissés un jour donné. S'ils étaient plusieurs moniteurs, chacun signe le sien. */
const mots=j=>j.xs.filter(x=>x.txt).map(x=>'<p class="quote">'+esc(x.txt)+(j.who.length>1?' <small>'+esc(monNom(x.m))+'</small>':"")+'</p>').join("");
const ceJour=xs=>{
  // Ce qui a été travaillé ce jour-là : les gestes d'abord, puis les compétences de la fiche qui ont bougé.
  const ges=xs.filter(x=>x.k==="geste").map(x=>{const t=themeDe(x.ref);return (t?t.t:"Geste")+" "+GNIV[x.n===1||x.n===2?x.n:0].toLowerCase();});
  const vus=ges.concat(xs.filter(x=>x.k==="comp"&&x.n>0).map(x=>nomCourt(x.ref)+" "+(x.n===2?"acquise":"partiellement acquise")));
  return vus.length?'<p class="vus">'+esc(vus.join(", "))+'.</p>':"";
};

/* Connexion : qui tient l'appareil */
function quiEtesVous(){
  const ms=moniteursActifs();
  return '<h1>Qui êtes-vous ?</h1><p class="sub">'+(ms.length?"Touchez votre nom. Cet appareil s'en souviendra.":peutGerer()?"Aucun moniteur n'est encore enregistré. Commencez par vous ajouter.":"Aucun moniteur n'est encore enregistré. La liste se crée avec le code administrateur du club.")+'</p>'
    +(ms.length?'<ul class="big">'+ms.map(p=>pickBtn(p[0],p[1],"qui-")).join("")+'</ul>':"")
    +'<button type="button" class="btn wide'+(ms.length?"":" primary")+'" id="add-mon" data-action="ajouter-moniteur">'+(ms.length?"Je ne suis pas dans la liste":"M'ajouter à la liste")+'</button>';
}

/* Élèves : la liste, et rien d'autre */
function viewEleves(){
  const all=Array.from(S.eleves).map(p=>({id:p[0],e:p[1],st:stats(p[1])}));
  const actifs=all.filter(x=>!x.e.archive),arch=all.filter(x=>x.e.archive);
  if(S.ui.arch&&!arch.length)S.ui.arch=false;
  const q=S.ui.q.trim().toLowerCase(),ro=readOnly();
  // Plusieurs saisons en cours : on peut n'en voir qu'une. Une seule : rien ne change à l'écran.
  const saisons=Array.from(new Set(actifs.map(x=>x.e.groupe||""))).sort().reverse();
  if(saisons.indexOf(S.ui.saison)<0)S.ui.saison="";
  // Plusieurs niveaux préparés au club : on peut n'en voir qu'un.
  const nivs=NIVEAUX.map(n=>n[0]).filter(n=>actifs.some(x=>niveauDe(x.e)===n));
  if(nivs.indexOf(S.ui.niv)<0)S.ui.niv="";
  const base=S.ui.arch?arch:actifs.filter(x=>(!S.ui.saison||(x.e.groupe||"")===S.ui.saison)&&(!S.ui.niv||niveauDe(x.e)===S.ui.niv));
  const list=base.filter(x=>!q||String(x.e.nom||"").toLowerCase().indexOf(q)>=0)
    .sort((a,b)=>S.ui.arch&&(a.e.groupe||"")!==(b.e.groupe||"")?((a.e.groupe||"")<(b.e.groupe||"")?1:-1):byNom([0,a.e],[0,b.e]));
  // Le bouton d'ajout est à côté du titre : on le voit sans faire défiler la liste.
  let h='<div class="tete"><h1>'+(S.ui.arch?"Élèves archivés":"Élèves")+'</h1>'
    +(!ro&&!S.ui.arch?'<button type="button" class="btn small add'+(actifs.length?"":" primary")+'" id="add-eleve" data-action="ajouter-eleve">Ajouter un élève</button>':"")+'</div>';
  if(!S.ui.arch&&saisons.length>1){
    // Sur les boutons, le début commun (« N1 ») est retiré : « 2026-2027 » tient sur une ligne de téléphone.
    const mots=saisons.map(g=>g.split(" ")),pre=mots[0].length>1&&mots.every(m=>m.length>1&&m[0]===mots[0][0])?mots[0][0]+" ":"";
    h+='<div class="saisons" role="group" aria-label="Saison'+(pre?", "+esc(pre.trim()):"")+'">'+[""].concat(saisons).map((g,i)=>'<button type="button" class="chip-s" id="sais-'+i+'" data-action="saison-filtre" data-g="'+esc(g)+'" aria-pressed="'+(S.ui.saison===g)+'">'+esc(g?g.slice(pre.length):"Toutes")+'</button>').join("")+'</div>';
  }
  if(!S.ui.arch&&nivs.length>1)h+='<div class="saisons" id="nivs-f" role="group" aria-label="Niveau">'+[""].concat(nivs).map(n=>'<button type="button" class="chip-s" id="nivf-'+(n||"tous")+'" data-action="form-filtre" data-n="'+n+'" aria-pressed="'+(S.ui.niv===n)+'">'+(n?NIVEAUX.find(x=>x[0]===n)[2]:"Tous")+'</button>').join("")+'</div>';
  if(S.ui.arch)h+='<p class="sub"><button type="button" class="link" id="tog-arch" data-action="voir-archives">Revenir aux élèves en formation</button></p>';
  else if(base.length)h+='<p class="sub">'+(ro||NAV2?"Touchez un élève pour voir où il en est.":"Touchez un élève pour noter sa séance.")+'</p>';
  if(base.length>8)h+='<label class="sr" for="q">Chercher un élève</label><input type="search" id="q" class="search" placeholder="Chercher un prénom" value="'+esc(S.ui.q)+'" autocomplete="off">';
  if(!list.length)h+='<p class="empty">'+(q?"Aucun élève à ce nom.":S.ui.arch?"Aucun élève archivé.":ro?"Aucun élève pour l'instant.":"Aucun élève pour l'instant. Ajoutez le premier.")+'</p>';
  else h+='<ul class="big">'+list.map((x,i)=>{
    const e=x.e,st=x.st,dn=derniere(e),g="e-"+esc(x.id),moi=noteParMoi(e);
    const titre=S.ui.arch&&(i===0||(list[i-1].e.groupe||"")!==(e.groupe||""))?'<li class="grp-s"><h2>'+esc(e.groupe||"Sans saison")+'</h2></li>':"";
    if(!estDebutant(e)){
      // Niveau 1, 2 ou 3 : pas de grille, le niveau et les séances du carnet.
      const ss=seancesDe(e);
      return titre+'<li><a class="card el" id="row-'+esc(x.id)+'" href="#'+g+'" data-go="'+g+'"><span class="nm">'+esc(e.nom)+chipEx(e)+'</span><span class="etq-niv">'+niveauDe(e)+'</span>'
        +'<span class="info'+(S.ui.arch?" issue"+(e.fin&&e.fin.r==="valide"?" ok":""):"")+'">'+(S.ui.arch?esc(issueTexte(e)):ss.length?plur(ss.length,"séance","séances")+" au carnet, la dernière le "+fmtC(ss[0][1].date):"Pas encore de séance au carnet")+'</span></a></li>';
    }
    if(S.ui.arch)return titre+'<li><a class="card el" id="row-'+esc(x.id)+'" href="#'+g+'" data-go="'+g+'"><span class="nm">'+esc(e.nom)+chipEx(e)+'</span>'
      +'<span class="fig'+(st.complet?" ok":"")+'">'+st.acq+'<small>/'+NC+'</small><span class="sr"> compétences acquises</span></span>'+bar10(e)
      +'<span class="info issue'+(e.fin&&e.fin.r==="valide"?" ok":"")+'">'+esc(issueTexte(e))+'</span></a></li>';
    return '<li><a class="card el" id="row-'+esc(x.id)+'" href="#'+g+'" data-go="'+g+'"><span class="nm">'+esc(e.nom)+chipEx(e)+'</span>'
      +'<span class="fig'+(st.complet?" ok":"")+'">'+st.acq+'<small>/'+NC+'</small><span class="sr"> compétences acquises</span></span>'+bar10(e)
      +'<span class="info'+(moi?" moi":"")+'">'+(st.complet?"Tout est acquis. ":"")+(moi?"Vous avez noté la séance du "+fmtC(S.seance)+".":dn?"Dernière séance le "+fmtC(dn.d)+" avec "+esc(dn.who.map(monNom).join(" et ")):"Pas encore de séance notée")+'</span></a></li>';
  }).join("")+'</ul>';
  if(!S.ui.arch&&!q&&list.some(x=>x.e.exemple))h+='<p class="hint center mt16" id="note-ex">Les élèves marqués «\u00A0exemple\u00A0» servent à essayer. Ils se suppriment dans l\'onglet Club.</p>';
  return h;
}

/* Un élève : le même en-tête et les trois mêmes sous-onglets, quel que soit l'écran */
function enteteEleve(id,e,st,step){
  const a="e-"+esc(id),b="c-"+esc(id),d="d-"+esc(id);
  return '<a class="back" href="#eleves" data-go="eleves">Élèves</a><div class="tete"><h1>'+esc(e.nom)+chipEx(e)+'</h1>'
    +(readOnly()?"":'<button type="button" class="btn small" id="edit-eleve" data-action="modifier-eleve">Modifier</button>')+'</div>'
    +'<p class="lead">'+st.acq+(st.acq>1?" compétences acquises":" compétence acquise")+' sur '+NC+(e.archive?", dossier archivé":"")+'</p>'+bar10(e)
    +'<nav class="steps" aria-label="'+esc(e.nom)+'"><a class="step" id="step-1" href="#'+a+'" data-go="'+a+'"'+(step===1?' aria-current="page"':"")+'>Séance</a>'
    +'<a class="step" id="step-2" href="#'+b+'" data-go="'+b+'"'+(step===2?' aria-current="page"':"")+'>Compétences</a>'
    +'<a class="step" id="go-fiche" href="#'+d+'" data-go="'+d+'"'+(step===3?' aria-current="page"':"")+'>Fiche</a></nav>';
}
const boiteComplet=(st,e,id)=>st.complet?'<section class="box ok" id="complet"><p>Les 10 compétences sont acquises. '
  +(id&&peutGerer()&&!readOnly()?'Le Niveau 1 peut être validé.</p><button type="button" class="btn primary" id="valider-n1" data-action="clore-eleve" data-id="'+esc(id)+'">Valider le Niveau 1</button>':'Le président peut valider le Niveau 1.</p>')+'</section>':"";

/* Étape 1 : ce que le moniteur d'avant a laissé, puis le mot de la séance */
function viewEleve(id){
  const e=S.eleves.get(id);
  if(!e)return introuvable();
  const st=stats(e),ro=readOnly()||!!e.archive,prec=precedente(e);
  let h=enteteEleve(id,e,st,1)+boiteComplet(st);
  if(st.alerte==="depasse")h+='<section class="box bad"><p>Le délai fédéral de 15 mois est dépassé. Parlez-en au président.</p></section>';
  else if(st.alerte==="delai")h+='<section class="box warn"><p>Il reste '+plur(st.reste,"jour","jours")+' pour tout acquérir, c\'est la règle fédérale des 15 mois.</p></section>';
  if(prec)h+='<section class="mot"><h2>La dernière fois</h2><p class="by">'+cap(jourDe(prec.d))+' '+fmtC(prec.d)+' avec '+esc(prec.who.map(monNom).join(" et "))+'</p>'
    +mots(prec)+ceJour(prec.xs)+'</section>';
  else h+='<p class="last">Aucune séance notée avant celle-ci.</p>';
  const reste=COMPS.filter(c=>compOf(e,c.id).n<2);
  if(reste.length&&reste.length<=5)h+='<section class="reste"><h2>Reste à valider</h2><ul class="tags">'+reste.map(c=>{const n=compOf(e,c.id).n;return '<li class="s'+n+'">'+esc(c.s)+(n===1?'<span class="sr">, partiellement acquise</span>':"")+'</li>';}).join("")+'</ul></section>';
  if(!ro){
    const val=noteValue(id,e),rep=val?null:motDeCeSoir(id);
    h+='<div class="seance"><h2>Séance du '+longDate(S.seance)+'</h2><button type="button" class="link" id="date-btn" data-action="date-ouvrir">Changer la date</button></div>';
    if(S.ui.dateOpen)h+='<p class="datebox"><label for="seance-date">Date de la séance</label><input type="date" id="seance-date" value="'+esc(S.seance)+'"></p>';
    h+='<label class="lbl" for="note-seance">Qu\'avez-vous fait pendant cette séance ?</label>'
      +'<textarea class="mot-in" id="note-seance" data-draft="note" maxlength="800" placeholder="Par exemple, vidage de masque, palmage, remontée à deux."'+(iaOccupe("note")?' readonly aria-busy="true"':"")+'>'+esc(val)+'</textarea>'
      +outilsMot("note",true)
      +(rep?'<p class="reprise"><button type="button" class="btn" id="reprendre" data-action="reprendre-mot">Reprendre mon mot écrit pour '+esc(prenom(rep.e))+'</button></p>':"")
      +'<button type="button" class="btn primary wide go" id="continuer" data-action="continuer">Continuer</button>'
      +'<p class="hint center">Ensuite, vous direz où en est '+esc(prenom(e))+' sur les compétences.</p>';
  }
  return h;
}

/* Les trois réponses d'une compétence pour un élève, et la trace de ce qui est déjà noté. */
function traceDe(s){
  const qui=esc(monNom(s.m).replace(/ (\S{1,3})$/,"\u00A0$1"));
  return s.n===2?"Acquise le "+fmtC(s.d)+" avec "+qui:s.n===1?"Vue le "+fmtC(s.d)+" avec "+qui:"";
}
function troisReponses(id,cid,s,label,ro){
  const bid="lv-"+esc(id)+"-"+cid+"-",at=' data-action="niveau" data-e="'+esc(id)+'" data-c="'+cid+'"'+(ro?" disabled":"");
  return '<div class="seg" role="group" aria-label="'+esc(label)+'">'
    +'<button type="button" class="g0" id="'+bid+'0" aria-pressed="'+(s.n===0)+'"'+at+' data-n="0">Non acquise</button>'
    +'<button type="button" class="g1" id="'+bid+'1" aria-pressed="'+(s.n===1)+'"'+at+' data-n="1">Partiellement</button>'
    +'<button type="button" class="g2" id="'+bid+'2" aria-pressed="'+(s.n===2)+'"'+at+' data-n="2">Acquise</button></div>';
}

/* Étape 2 : où en est l'élève, compétence par compétence */
function viewComps(id){
  const e=S.eleves.get(id);
  if(!e)return introuvable();
  const st=stats(e),ro=readOnly()||!!e.archive;
  let h=enteteEleve(id,e,st,2)+boiteComplet(st)
    +'<h2>Où en est '+esc(prenom(e))+' ?</h2>'
    +(ro?"":'<p class="sub">Séance du '+longDate(S.seance)+'. Touchez seulement ce que vous avez travaillé.</p>')
    +'<p class="aide"><button type="button" class="link" id="aide-btn" data-action="aide" aria-pressed="'+!!S.ui.aide+'">'+(S.ui.aide?"Masquer ce qu'il faut observer":"Afficher ce qu'il faut observer")+'</button></p>'
    +(S.ui.aide?'<p class="aide"><a class="link" id="aide-mft" href="'+MFT_URL+'" target="_blank" rel="noopener">Voir le détail dans le MFT Niveau 1 de la FFESSM</a></p>':"")
    +'<ol class="comps">';
  COMPS.forEach((c,i)=>{
    const s=compOf(e,c.id),tr=traceDe(s);
    h+='<li class="comp s'+s.n+'" id="comp-'+c.id+'"><div class="ct"><span class="num">'+(i+1)+'</span><div class="cx"><h3>'+esc(c.t)+'</h3>'
      +(S.ui.aide?'<p class="desc">'+esc(c.d)+'</p>':"")+(tr?'<p class="trace">'+tr+'</p>':"")+'</div></div>'
      +troisReponses(id,c.id,s,c.t,ro)+'</li>';
  });
  h+='</ol>';
  if(!ro)h+='<p class="hint center mt16">Chaque appui est enregistré tout de suite.</p><button type="button" class="btn primary wide go" id="termine" data-action="termine">Terminé</button>';
  return h;
}

/* La fiche : la grille du club telle qu'elle est remplie, puis les séances passées */
function viewFiche(id){
  const e=S.eleves.get(id);
  if(!e)return introuvable();
  const st=stats(e),js=parJour(e);
  const meta=[e.groupe||"","en formation depuis le "+fmt(e.debut),e.ref&&mon(e.ref)?"moniteur référent "+monNom(e.ref):""].filter(Boolean).join(", ");
  let h=enteteEleve(id,e,st,3)+'<p class="sub" id="fiche-meta">'+esc(cap(meta))+'</p>'
    +'<h2>Les 10 compétences</h2><p class="sub">'+st.acq+(st.acq>1?" acquises":" acquise")+' sur '+NC+'.'
    +(st.limite&&!st.complet?" Tout doit être acquis avant le "+fmt(st.limite)+", c'est la règle fédérale des 15 mois.":"")+'</p><ol class="grille">';
  COMPS.forEach((c,i)=>{
    const s=compOf(e,c.id);
    const et=s.n===2?"Acquise le "+fmt(s.d)+" avec "+esc(monLabel(s.m)):s.n===1?"Partiellement acquise, vue le "+fmt(s.d)+" avec "+esc(monLabel(s.m)):"Non acquise";
    h+='<li class="s'+s.n+'"><span class="num">'+(i+1)+'</span><div><b>'+esc(c.g||c.t)+'</b><span class="et">'+et+'</span></div></li>';
  });
  h+='</ol><h2>Séances passées</h2>';
  h+=js.length?'<ol class="journal">'+js.map(j=>'<li><h3>'+cap(jourDe(j.d))+' '+fmt(j.d)+', '+esc(j.who.map(monNom).join(" et "))+'</h3>'
      +mots(j)+ceJour(j.xs)+'</li>').join("")+'</ol>'
    :'<p class="empty">Aucune séance notée pour l\'instant.</p>';
  if(canExport())h+='<div class="actions"><button type="button" class="btn" id="exp-fiche" data-action="export-fiche">Télécharger la fiche</button></div>';
  return h;
}

/* Ma palanquée : plusieurs élèves notés sur un seul écran.
   D'abord qui est là, puis, compétence par compétence, où en est chacun. */
function viewPalanquee(){
  if(readOnly())return '<h1>Ma palanquée</h1><p class="empty">En lecture seule, on ne note pas de séance.</p>';
  const ids=palIds(),P=S.ui.pal,tous=enFormation();
  let h='<h1>Ma palanquée</h1>'
    +'<div class="seance pal-date"><p class="lead">Séance du '+longDate(S.seance)+'</p><button type="button" class="link" id="date-btn" data-action="date-ouvrir">Changer la date</button></div>';
  if(S.ui.dateOpen)h+='<p class="datebox"><label for="seance-date">Date de la séance</label><input type="date" id="seance-date" value="'+esc(S.seance)+'"></p>';
  // Tant que personne n'est choisi, on reste sur le choix : il ne se referme qu'avec « Continuer ».
  if(!ids.length)P.choix=true;
  if(P.choix){
    h+='<h2>Qui est avec vous ?</h2>';
    if(!tous.length)return h+'<p class="empty">Aucun élève en formation pour l\'instant.</p>';
    return h+'<p class="sub">Touchez les élèves que vous avez avec vous ce soir. Vous préparez leur séance, puis vous les notez tous sur un seul écran.</p><ul class="pal-choix">'+tous.map(p=>{
        const on=ids.indexOf(p[0])>=0;
        return '<li><button type="button" class="pal-el" id="pal-'+esc(p[0])+'" data-action="pal-eleve" data-id="'+esc(p[0])+'" aria-pressed="'+on+'"><span class="nm">'+esc(p[1].nom)+'</span><small>'+stats(p[1]).acq+'/'+NC+' acquises</small></button></li>';
      }).join("")+'</ul>'
      +'<button type="button" class="btn primary wide go" id="pal-continuer" data-action="pal-continuer"'+(ids.length?"":" disabled")+'>'+(ids.length?"Continuer avec "+plur(ids.length,"élève","élèves"):"Continuer")+'</button>';
  }
  const els=ids.map(id=>[id,S.eleves.get(id)]);
  h+='<div class="pal-qui"><ul class="tags">'+els.map(p=>'<li>'+esc(p[1].nom)+'</li>').join("")+'</ul>'
    +'<button type="button" class="link" id="pal-changer" data-action="pal-changer">Changer les élèves</button></div>'
    +carteSeance()
    +'<h2>Qu\'avez-vous travaillé ?</h2><p class="sub">Ouvrez une compétence, puis dites où en est chacun.</p><ol class="pal-comps">';
  COMPS.forEach((c,i)=>{
    const ouvert=P.open===c.id,ns=els.map(p=>compOf(p[1],c.id).n),acq=ns.filter(n=>n===2).length;
    h+='<li class="pal-c'+(ouvert?" ouvert":"")+'" id="palc-'+c.id+'">'
      +'<button type="button" class="pal-t" id="palt-'+c.id+'" data-action="pal-ouvrir" data-c="'+c.id+'" aria-expanded="'+ouvert+'"><span class="num">'+(i+1)+'</span><span class="tt">'+esc(c.t)+'</span>'
      +'<span class="mini" aria-hidden="true">'+ns.map(n=>'<i class="s'+n+'"></i>').join("")+'</span><span class="sr">, '+acq+' sur '+els.length+' l\'ont acquise</span></button>';
    if(ouvert){
      h+='<div class="pal-in"><p class="desc">'+esc(c.d)+'</p>'
        +(els.length>1?'<div class="pal-tous"><span>Pour toute la palanquée</span><div class="duo">'
          +'<button type="button" class="g1" id="tous-'+c.id+'-1" data-action="pal-tous" data-c="'+c.id+'" data-n="1">Partiellement</button>'
          +'<button type="button" class="g2" id="tous-'+c.id+'-2" data-action="pal-tous" data-c="'+c.id+'" data-n="2">Acquise</button></div></div>':"")
        +els.map(p=>{
          const s=compOf(p[1],c.id),tr=traceDe(s);
          return '<div class="pal-l" id="pall-'+esc(p[0])+'"><h3>'+esc(p[1].nom)+'</h3>'+(tr?'<p class="trace">'+tr+'</p>':"")+troisReponses(p[0],c.id,s,p[1].nom+", "+c.t,false)+'</div>';
        }).join("")+'</div>';
    }
    h+='</li>';
  });
  return h+'</ol>'
    +'<label class="lbl" for="pal-mot">Un mot pour la séance</label>'
    +'<textarea class="mot-in court" id="pal-mot" maxlength="800" placeholder="Par exemple, vidage de masque et palmage."'+(iaOccupe("pal")?' readonly aria-busy="true"':"")+'>'+esc(P.mot!=null?P.mot:motCommun())+'</textarea>'
    +'<p class="hint">Facultatif. Il sera noté sur la fiche de chacun.</p>'
    +outilsMot("pal",false)
    +'<button type="button" class="btn primary wide go" id="pal-termine" data-action="pal-termine">Terminé</button>'
    +'<p class="hint center">Chaque appui sur une compétence est enregistré tout de suite.</p>';
}

/* Tableau du groupe : tous les élèves en lignes, les dix compétences en colonnes.
   Dessous, compétence par compétence, qui doit encore la travailler : de quoi préparer la séance. */
function viewTableau(part){
  const els=enFormation(),n=els.length;
  let h='<h1>'+(part==="comps"?"Compétences":"Tableau du groupe")+'</h1>';
  if(!n)return h+'<p class="empty">Aucun élève en formation pour l\'instant.</p>';
  const etat=(p,c)=>compOf(p[1],c.id).n;
  h+='<p class="sub">'+plur(n,"élève","élèves")+' en formation, les dix compétences de la fiche.</p>'
    +'<div class="tabwrap"><table class="tableau"><caption class="sr">Où en est chaque élève sur chaque compétence</caption>'
    +'<thead><tr><th scope="col" class="coin">Élève</th>'+COMPS.map((c,i)=>'<th scope="col"><abbr title="'+esc(c.t)+'">'+(i+1)+'</abbr></th>').join("")+'</tr></thead><tbody>'
    +els.map(p=>{
      const g="e-"+esc(p[0]);
      return '<tr id="tr-'+esc(p[0])+'"><th scope="row"><a href="#'+g+'" data-go="'+g+'">'+esc(p[1].nom)+'<small>'+stats(p[1]).acq+'/'+NC+'</small></a></th>'
        +COMPS.map(c=>{const s=etat(p,c);return '<td class="s'+s+'"><i aria-hidden="true">'+(s===2?"✓":s===1?"•":"")+'</i><span class="sr">'+NIV[s]+'</span></td>';}).join("")+'</tr>';
    }).join("")
    +'</tbody><tfoot><tr><th scope="row">Acquises</th>'+COMPS.map(c=>'<td>'+els.filter(p=>etat(p,c)===2).length+'</td>').join("")+'</tr></tfoot></table></div>'
    +'<ul class="legende"><li class="s2"><i aria-hidden="true">✓</i>Acquise</li><li class="s1"><i aria-hidden="true">•</i>Partiellement</li><li class="s0"><i aria-hidden="true"></i>Non acquise</li></ul>'
    ;
  if(part==="tableau")return h;
  // Dans l'onglet Promo, la vue « Compétences » se suffit : celles qui concernent le plus d'élèves viennent en premier.
  const aFaire=c=>els.filter(p=>etat(p,c)<2).length,ordre=COMPS.map((c,i)=>[c,i]);
  if(part==="comps"){h='<h1>Compétences</h1><p class="sub">Celles qui restent au plus grand nombre viennent en premier. Touchez-en une pour voir qui doit encore la travailler.</p><ol class="prep">';ordre.sort((a,b)=>aFaire(b[0])-aFaire(a[0])||a[1]-b[1]);}
  else h+='<h2>Préparer la séance</h2><p class="sub">Touchez une compétence pour voir qui doit encore la travailler.</p><ol class="prep">';
  ordre.forEach(ci=>{
    const c=ci[0],i=ci[1];
    const at=els.filter(p=>etat(p,c)===1),pv=els.filter(p=>etat(p,c)===0),reste=at.length+pv.length,ouvert=S.ui.prep===c.id;
    h+='<li class="prep-c'+(reste?"":" fait")+(ouvert?" ouvert":"")+'" id="prep-'+c.id+'">'
      +'<button type="button" class="pal-t" id="prept-'+c.id+'" data-action="prep-ouvrir" data-c="'+c.id+'" aria-expanded="'+ouvert+'"><span class="num">'+(i+1)+'</span><span class="tt">'+esc(c.t)+'</span>'
      +'<span class="cpt">'+(reste?reste+" à faire":"Acquise par tous")+'</span></button>';
    if(ouvert){
      h+='<div class="pal-in">'
        +(at.length?'<p class="grp">Partiellement acquise</p><ul class="tags">'+at.map(p=>'<li class="s1">'+esc(p[1].nom)+'</li>').join("")+'</ul>':"")
        +(pv.length?'<p class="grp">Non acquise</p><ul class="tags">'+pv.map(p=>'<li>'+esc(p[1].nom)+'</li>').join("")+'</ul>':"")
        +'<p class="hint">'+(reste?(n-reste)+" sur "+n+" l'ont déjà acquise.":"Tous les élèves l'ont acquise.")+'</p>'
        +(reste&&!readOnly()?'<p class="prep-actions"><button type="button" class="btn small" id="prep-sea-'+c.id+'" data-action="prep-seance" data-c="'+c.id+'">'+(reste>1?"Préparer leur séance":"Préparer sa séance")+'</button>'
          +'<button type="button" class="btn small" id="prep-pal-'+c.id+'" data-action="prep-palanquee" data-c="'+c.id+'">Noter '+(reste>1?"ces "+reste+" élèves ensemble":"cet élève")+'</button></p>':"")
        +'</div>';
    }
    h+='</li>';
  });
  return h+'</ol>';
}

/* ===== L'assistant de séance ===== */
const LS_SEA="suivi-n1-seance";
const LIEUX=[["petit","Petit bain"],["grand","Grand bain"],["fosse","Fosse"],["naturel","Milieu naturel"]];
const PROFS=["1,5","2","3","5","6","10","20"];
const DUREES=["15","20","30","45","60","75"];
/* L'étape de la progression sur un thème, avec les mots des cursus du club. */
const STADES=[["1","Initiation, première séance"],["2","Perfectionnement, déjà travaillé"],["3","Maîtrise, à consolider"]];
const stadeNom=v=>(STADES.find(x=>x[0]===v)||STADES[0])[1];
const lieuNom=v=>(LIEUX.find(l=>l[0]===v)||LIEUX[1])[1];
const FONDS=[["6","6 m ou moins"],["plus","Plus de 6 m"]];
/* Le cadre réglementaire de la séance en préparation : il dépend du lieu, du fond de la fosse, de la profondeur, du moniteur et du nombre d'élèves. */
function cadreSea(){const A=S.ui.sea,m=actifM();return cadreSeance({lieu:A.lieu,fond:A.fond,prof:A.prof,niveau:(m&&m.niveau)||"",effectif:palIds().length});}
/* Un initiateur E1 enseigne jusqu'à 6 mètres. Au-delà, la profondeur n'est proposée qu'aux moniteurs E2 et plus, et seulement là où le bassin le permet. */
function profsPermises(){
  const m=actifM(),niv=(m&&m.niveau)||"",A=S.ui.sea,profond=A.lieu==="naturel"||(A.lieu==="fosse"&&A.fond!=="6");
  return PROFS.filter(p=>parseFloat(p.replace(",","."))<=6||(profond&&(niv==="E2"||niv==="E3"||niv==="E4")));
}
/* Les alertes et les règles du cadre, à l'écran. */
function cadreHTML(c,ouvert,pour){
  const li=x=>'<li>'+esc(x.t)+' <span class="ref">'+esc(cap(x.ref))+'</span></li>';
  return c.alertes.map((x,i)=>'<p class="box warn" id="'+pour+'-a'+i+'">'+esc(x.t)+' <span class="ref">'+esc(cap(x.ref))+'</span></p>').join("")
    +(ouvert?'<ul class="rules" id="'+pour+'-regles">'+c.regles.map(li).join("")+'</ul><p class="hint">'+esc(CADRE_SOURCE)+'</p>':"");
}
/* L'état de l'assistant suit la séance et le moniteur. La dernière proposition reste sur l'appareil pour être relue au bord du bassin, même sans réseau. */
function sea(){
  const A=S.ui.sea,cle=palCle();
  if(A.cle!==cle){
    let plan=null;
    try{const o=JSON.parse(localStorage.getItem(LS_SEA)||"null");if(o&&o.cle===cle&&o.plan&&typeof o.plan.txt==="string")plan=o.plan;}catch(e){}
    A.cle=cle;A.plan=plan;A.etat="";A.n=0;A.ctl=null;A.fiche=false;
    if(plan){A.theme=plan.theme||"";A.libre=plan.libre||"";if(plan.stade)A.stade=plan.stade;if(plan.lieu)A.lieu=plan.lieu;if(plan.fond)A.fond=plan.fond;if(plan.prof)A.prof=plan.prof;if(plan.duree)A.duree=plan.duree;}
  }
  return A;
}
function seaGarder(){try{const A=S.ui.sea;if(A.plan)localStorage.setItem(LS_SEA,JSON.stringify({cle:A.cle,plan:A.plan}));else localStorage.removeItem(LS_SEA);}catch(e){}}
function arreterSeance(){const A=S.ui.sea,c=A.ctl;if(A.etat!=="attente")return;A.etat="";A.n=0;A.ctl=null;if(c){try{c.abort();}catch(e){}}}
/* Sur l'écran de la palanquée : l'entrée vers l'assistant, ou la séance déjà préparée pour ce soir. */
function carteSeance(){
  const A=sea(),P=A.plan;
  return '<a class="card lien ia" id="go-seance" href="#seance" data-go="seance"><span class="nm">'+(P?"Séance préparée":"Préparer la séance")+'</span>'
    +'<span class="info">'+(P?esc(P.titre)+". Touchez pour la relire.":"L'assistant propose un déroulé adapté à ces élèves.")+'</span></a>';
}
/* Le passage du MFT d'une compétence, tel que l'assistant le reçoit, avec le lien vers le document officiel. */
function mftHTML(cid,cle){
  const m=MFT_COMPS[cid],c=COMPS.find(x=>x.id===cid);if(!m)return "";
  return '<section class="mft" id="mft-'+esc(cle)+'"><h3>'+esc(c?c.t:"")+'</h3>'
    +MFT_PARTIES.map(p=>'<h4>'+p[1]+'</h4><p>'+esc(m[p[0]])+'</p>').join("")
    +'<h4>Cadre du Niveau 1</h4><ul>'+MFT_CADRE.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'
    +'<p class="hint">Reformulé d\'après le MFT Niveau 1 de la FFESSM, version de '+MFT_VERSION+'. <a class="link" href="'+MFT_URL+'" target="_blank" rel="noopener">Ouvrir le document officiel</a></p></section>';
}
const boutonMFT=(cle,cid,ouv)=>'<button type="button" class="link" id="sea-mft'+(cle?"-"+cle:"")+'" data-action="sea-mft" data-t="'+esc(cle||"")+'" aria-expanded="'+ouv+'">'+(ouv?"Refermer le MFT":"Lire le MFT de la compétence")+'</button>'+(ouv?mftHTML(cid,cle||"theme"):"");
function planHTML(P){
  const secs=planSections(P.txt);
  let h='<section class="plan" id="sea-plan"><h2>Séance proposée</h2>'
    +'<p class="by">'+esc(P.titre)+', '+(P.themes&&P.themes.length>1?"":esc(stadeNom(P.stade||"1").split(",")[0].toLowerCase())+', ')+esc(lieuNom(P.lieu).toLowerCase())+', '+esc(P.prof)+' m au plus, '+esc(P.duree)+' minutes dans l\'eau</p>'
    +'<p class="box warn">Proposition de l\'IA à partir du MFT Niveau 1 de la FFESSM. Relisez-la et adaptez-la, vous restez responsable de votre séance.</p>';
  secs.forEach(s=>{h+=(s.titre?'<h3>'+esc(s.titre)+'</h3>':"")+'<ul>'+s.lignes.map(l=>'<li>'+esc(l)+'</li>').join("")+'</ul>';});
  // Le cadre réglementaire tel qu'il était au moment de la proposition, pour le relire au bord du bassin.
  if(P.cadre&&P.cadre.regles)h+='<div class="cadre" id="plan-cadre"><h3>Le cadre réglementaire</h3>'+cadreHTML(P.cadre,true,"plan")+'</div>';
  return h+'<h3>Avant chaque séance</h3><ul class="rappels">'+RAPPELS_SEANCE.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'
    +'<p class="hint center">Cette proposition reste sur cet appareil pour ce soir, même sans réseau.</p>'
    +'<p class="center"><button type="button" class="link" id="sea-effacer" data-action="sea-effacer">Effacer cette proposition</button></p>'
    // Après la plongée, on revient ici relire la séance : le débrief est à un appui.
    +(NAV2?'<button type="button" class="btn primary wide go" id="sea-noter" data-action="sea-noter">Noter la séance</button>'
      +'<p class="hint center" id="sea-noter-aide">Après la plongée. Vous arrivez au débrief, pour dire où en est chaque élève.</p>':"")
    +'</section>';
}
function viewSeance(){
  if(readOnly())return '<h1>Préparer une séance</h1><p class="empty">En lecture seule, on ne prépare pas de séance.</p>';
  const A=sea(),ids=palIds(),th=themeDe(A.theme),att=A.etat==="attente",profs=profsPermises();
  if(profs.indexOf(A.prof)<0)A.prof=profs[profs.length-1];
  const C=cadreSea();
  const optTheme=t=>'<option value="'+t.id+'"'+(A.theme===t.id?" selected":"")+'>'+esc(t.t)+'</option>';
  if(profs.indexOf(A.prof)<0)A.prof=profs[profs.length-1];
  const opt=(v,lib,cur)=>'<option value="'+v+'"'+(cur===v?" selected":"")+'>'+lib+'</option>';
  let h=(NAV2?'<a class="back" href="#soir" data-go="soir">Séance</a>':'<a class="back" href="#palanquee" data-go="palanquee">Ma palanquée</a>')+'<h1>Préparer une séance</h1>'
    +'<p class="sub">L\'assistant propose un déroulé à partir du MFT Niveau 1 de la FFESSM et de ce que l\'appli sait de vos élèves. Vous le relisez et vous l\'adaptez.</p>'
    +'<div class="pal-qui">'+(ids.length?'<ul class="tags">'+ids.map(id=>'<li>'+esc(S.eleves.get(id).nom)+'</li>').join("")+'</ul>':'<p class="sub">Aucun élève choisi, la séance sera générale.</p>')
    +'<button type="button" class="link" id="sea-eleves" data-action="sea-eleves">'+(ids.length?"Changer les élèves":"Choisir les élèves")+'</button></div>'
    ;
  // Depuis la soirée, les thèmes sont les gestes choisis à la préparation, chacun avec son étape. Sinon, on choisit dans la liste.
  const G=NAV2?soir().gestes.map(themeDe).filter(Boolean):[],elsG=ids.map(id=>[id,S.eleves.get(id)]);
  if(G.length){
    h+='<h2>'+(G.length>1?"Thèmes de la séance":"Thème de la séance")+'</h2><ul class="sea-themes">'+G.map(t=>{
        return '<li id="st-'+t.id+'"><b>'+esc(t.t)+'</b><span class="by">'+stadeNom(stadeSoir(t.id,elsG)).split(",")[0]+'</span>'
          +(t.comp?boutonMFT(t.id,t.comp,A.fiche===t.id):"")+'</li>';
      }).join("")+'</ul><p><button type="button" class="link" id="sea-gestes" data-action="sea-gestes">Changer les gestes ou les étapes</button></p>';
  }else{
    h+='<h2>Thème</h2><div class="field"><label class="sr" for="sea-theme">Thème de la séance</label><select id="sea-theme"><option value="">Choisir un thème</option>'
    +COMPS.map(c=>'<optgroup label="'+esc(c.t)+'">'+THEMES.filter(t=>t.comp===c.id).map(optTheme).join("")+'</optgroup>').join("")
    +'<optgroup label="Séances particulières">'+THEMES.filter(t=>!t.comp).map(optTheme).join("")+'</optgroup>'
    +'<option value="autre"'+(A.theme==="autre"?" selected":"")+'>Autre thème, à écrire</option></select></div>';
  if(A.theme==="autre")h+='<div class="field"><label for="sea-libre">Quel thème ?</label><input id="sea-libre" maxlength="80" autocomplete="off" placeholder="Par exemple, nage capelée" value="'+esc(A.libre)+'">'
    +'<p class="hint">Un thème hors liste n\'a pas de compétence du MFT attitrée. La proposition suit le cadre général du Niveau 1, relisez-la d\'autant plus.</p></div>';
  else if(th){
    h+='<p class="sub" id="sea-but">'+esc(th.but)+'</p>';
    if(th.comp)h+='<div class="mt8">'+boutonMFT("",th.comp,A.fiche===A.theme)+'</div>';
  }
  h+='<div class="field"><label for="sea-stade">Où en sont-ils sur ce thème ?</label><select id="sea-stade">'+STADES.map(x=>opt(x[0],x[1],A.stade)).join("")+'</select>'
    +'<p class="hint">Un geste se maîtrise rarement en une séance.</p></div>';
  }
  h+=''
    +'<h2>Conditions</h2><div class="duo">'
    +'<div class="field"><label for="sea-lieu">Lieu</label><select id="sea-lieu">'+LIEUX.map(l=>opt(l[0],l[1],A.lieu)).join("")+'</select></div>'
    +'<div class="field"><label for="sea-prof">Profondeur maximale</label><select id="sea-prof">'+profs.map(p=>opt(p,p+" m",A.prof)).join("")+'</select></div></div>'
    +(A.lieu==="fosse"?'<div class="field"><label for="sea-fond">Fond de la fosse</label><select id="sea-fond">'+FONDS.map(x=>opt(x[0],x[1],A.fond==="6"?"6":"plus")).join("")+'</select>'
      +'<p class="hint">Au-delà de 6 m de fond, une fosse suit les règles du milieu naturel.</p></div>':"")
    +'<div class="field"><label for="sea-duree">Temps dans l\'eau</label><select id="sea-duree">'+DUREES.map(d=>opt(d,d+" minutes",A.duree)).join("")+'</select></div>'
    +'<div class="field"><label for="sea-info">À savoir sur le groupe</label><textarea id="sea-info" rows="3" maxlength="300" placeholder="Par exemple, un élève appréhende d\'enlever son masque.">'+esc(A.info)+'</textarea><p class="hint">Facultatif. Vous pouvez dicter.</p></div>';
  // La sécurité d'abord : ce qui demande une décision est toujours affiché, la liste complète des règles s'ouvre d'un appui.
  h+='<div class="cadre" id="sea-cadre"><h2>Sécurité</h2>'
    +(C.alertes.length?"":'<p class="sub" id="cadre-ok">'+(C.naturel?"Cette séance suit les règles du milieu naturel.":"Cette séance se déroule dans un bassin de 6 m au plus.")+'</p>')
    +cadreHTML(C,A.regles,"cadre")
    +'<p><button type="button" class="link" id="cadre-voir" data-action="cadre-voir" aria-expanded="'+(!!A.regles)+'">'+(A.regles?"Refermer les règles":"Lire les "+C.regles.length+" règles qui s'appliquent")+'</button></p></div>';
  if(S.ia)h+='<button type="button" class="btn primary wide go" id="sea-go" data-action="sea-go"'+(att?' disabled aria-busy="true"':"")+'>'+(att?"L'assistant prépare la séance…":A.plan?"Proposer une autre séance":"Proposer une séance")+'</button>'
    +(att?'<p class="center"><button type="button" class="link" id="sea-annuler" data-action="sea-annuler">Annuler</button></p>':'<p class="hint center">Comptez une vingtaine de secondes.</p>');
  else h+='<p class="box">L\'assistant n\'est pas disponible ici. Le MFT reste consultable.</p>';
  if(A.plan)h+=planHTML(A.plan);
  return h;
}
/* La dernière note laissée sur un élève, tous moniteurs confondus. */
function derniereNote(e){
  let b=null;
  Object.keys((e&&e.j)||{}).forEach(k=>{const x=e.j[k];if(x&&x.k==="note"&&x.txt&&(!b||x.d>b.d||(x.d===b.d&&String(x.ts||"")>String(b.ts||""))))b=x;});
  return b?String(b.txt).replace(/\s+/g," ").trim():"";
}
/* Les thèmes de la séance à préparer : les gestes choisis pour la soirée, sinon le thème de la liste. */
function themesSea(){
  const g=NAV2?soir().gestes.map(themeDe).filter(Boolean):[];
  if(g.length)return {liste:g,soiree:true};
  const t=themeDe(S.ui.sea.theme);
  return {liste:t?[t]:[],soiree:false};
}
/* Ce que l'IA reçoit entre <fiche> et </fiche> : le cadre réglementaire d'abord, puis le MFT Niveau 1, son cadre et les compétences travaillées.
   Le relais n'accepte pas plus de 6000 caractères. S'il le faut, on garde les compétences du début de la liste. */
function ficheEnvoi(C,comps){
  const tete=cadreTexte(C);
  for(let n=comps.length;n>=0;n--){const t=tete+"\n\n"+mftTexte(comps.slice(0,n));if(t.length<=6000)return t;}
  return tete.slice(0,6000);
}
/* Ce qui part vers l'IA : le ou les thèmes, les conditions, et pour chaque élève où il en est. Les prénoms sont remplacés par des repères. */
function demandeSeance(){
  const A=S.ui.sea,ids=palIds(),M=masqueNoms(ids),m=actifM(),T=themesSea(),G=T.liste,els=ids.map(id=>[id,S.eleves.get(id)]);
  const compDe=t=>t.comp?COMPS.find(c=>c.id===t.comp):null,etapeDe=t=>T.soiree?stadeSoir(t.id,els):A.stade;
  const un=G.length===1?G[0]:null,comp=un?compDe(un):null;
  const titre=G.length?G.map(t=>t.t).join(G.length===2?" et ":", "):A.libre.trim();
  let d;
  if(G.length>1)d="Thèmes de la séance, à enchaîner dans la même séance :\n"+G.map((t,i)=>{
      const c=compDe(t);
      return (i+1)+". "+t.t+(c?" (compétence « "+c.t+" » du Niveau 1)":"")+", étape "+stadeNom(etapeDe(t)).split(",")[0].toLowerCase()+". But : "+t.but;
    }).join("\n");
  else d="Thème : "+M.cacher(titre)+(comp?" (compétence « "+comp.t+" » du Niveau 1)":"")+(un?"\nBut de la séance : "+un.but:"");
  const C=cadreSea();
  d+="\nLieu : "+lieuNom(A.lieu)+(A.lieu==="fosse"?" ("+(C.profonde?"fond à plus de 6 m":"fond à 6 m au plus")+")":"")+", profondeur maximale "+A.prof+" m\nTemps dans l'eau : "+A.duree+" minutes\n"
    +(m&&m.niveau?"Niveau du moniteur : "+m.niveau+"\n":"");
  // La limite des 6 m n'est pas le fond du bassin : l'IA doit dire comment elle est tenue.
  if(C.naturel)d+="Contrainte : la profondeur maximale est de "+A.prof+" m alors que le fond est plus bas. Dans « Sécurité », dis comment cette limite est matérialisée et surveillée.\n";
  if(C.naturel&&ids.length>4)d+="Contrainte : 4 élèves au plus par palanquée. Dis comment les élèves sont répartis.\n";
  const tete=d,eleves=max=>els.map((p,i)=>{
    const e=p[1],n=comp?compOf(e,comp.id).n:-1,note=max?derniereNote(e):"";
    return "- [E"+(i+1)+"] : "+stats(e).acq+" compétences acquises sur "+NC+(n>=0?", « "+comp.t+" » "+["non acquise","partiellement acquise","acquise"][n]:"")
      +(G.length>1?". "+G.filter(t=>t.comp).map(t=>t.t+", "+cursusTexte(e,t.id)).join(". "):un&&un.comp?". Sur ce geste, "+cursusTexte(e,un.id):"")
      +(note?". Dernière note d'un moniteur : "+M.cacher(note.slice(0,max)):"");
  }).join("\n")+"\n";
  let fin="";
  if(G.length<2)fin+="Étape de la progression : "+stadeNom(un?etapeDe(un):A.stade).toLowerCase()+"\n";
  // Les prérequis qui manquent : l'IA ouvre la séance par un rappel, ou dit s'il vaut mieux les travailler d'abord.
  const prq=G.map(t=>({t:t,L:manquesPrereq(t.id,els).filter(x=>x.qui.length)})).filter(x=>x.L.length);
  if(prq.length)fin+="Prérequis non acquis :\n"+prq.map(x=>x.L.map(m=>{const pt=themeDe(m.p);
      return "- pour « "+x.t.t+" », « "+(pt?pt.t:m.p)+" » : "+m.qui.map(q=>"[E"+(els.findIndex(p=>p[1]===q[0])+1)+"] "+PRQ_TXT[q[1]]).join(", ");}).join("\n")).join("\n")
    +"\nContrainte : commence la séance par un court rappel de ces prérequis, ou dis s'il vaut mieux les travailler à une autre séance.\n";
  if(A.info.trim())fin+="À savoir sur le groupe : "+M.cacher(A.info.trim().slice(0,300))+"\n";
  // Le relais n'accepte pas plus de 3000 caractères : avec beaucoup d'élèves, on raccourcit les dernières notes plutôt que d'échouer.
  const monter=max=>(tete+(ids.length?"Élèves : "+ids.length+"\n"+eleves(max):"Élèves : groupe non précisé\n")+fin).trim();
  d=monter(240);
  for(const max of [120,60,0]){if(d.length<=2900)break;d=monter(max);}
  d=d.slice(0,2990);
  const comps=G.map(t=>t.comp).filter(Boolean);
  return {titre:titre,themes:G.map(t=>t.id),stade:un?etapeDe(un):"",cadre:{alertes:C.alertes,regles:C.regles},
    corps:{demande:d,fiche:ficheEnvoi(C,comps)},M:M,fiche:true};
}
async function lancerSeance(){
  const A=sea();
  if(!iaFn||A.etat==="attente")return;
  if(!themesSea().soiree){
    if(!A.theme){toast("Choisissez d'abord un thème.","err");return;}
    if(A.theme==="autre"&&A.libre.trim().length<3){toast("Écrivez le thème de la séance.","err");return;}
    if(A.theme!=="autre"&&!themeDe(A.theme)){toast("Choisissez d'abord un thème.","err");return;}
  }
/*SITE*/
  if(navigator.onLine===false){toast(messageSeance({code:"reseau"}),"err");return;}
/*FIN-SITE*/
  const q=demandeSeance(),n=++iaSeq,ctl=typeof AbortController==="function"?new AbortController():null;
  A.etat="attente";A.n=n;A.ctl=ctl;A.delai=false;render();
  const minuterie=setTimeout(()=>{if(A.n===n&&A.etat==="attente"){A.delai=true;if(ctl){try{ctl.abort();}catch(e){}}}},75000);
  let res="",err=null;
  try{res=nettoyerIA(await iaFn("seance",q.corps,ctl?ctl.signal:undefined));}
  catch(e){err=(e&&typeof e==="object"&&e.code)?e:(e&&e.name==="AbortError")?{code:"annule"}:{code:"panne"};}
  clearTimeout(minuterie);
  // Annulée, ou la séance ou le moniteur ont changé entre-temps : la réponse arrive trop tard.
  if(A.n!==n||A.etat!=="attente")return;
  A.etat="";A.ctl=null;
  if(!err&&res.length<140&&/ne correspond pas à une séance de plongée/i.test(res))err={code:"horsSujet"};
  if(err||!res){
    const code=A.delai?"delai":err&&err.code;
    if(code==="refuse"||code==="not_granted"){iaFn=null;S.ia=false;}
    render();toast(messageSeance({code:code}),"err");return;
  }
  A.plan={theme:A.theme,themes:q.themes,libre:A.libre.trim(),titre:q.titre,stade:q.themes.length>1?"":q.stade||A.stade,lieu:A.lieu,fond:A.fond,prof:A.prof,duree:A.duree,fiche:q.fiche,cadre:q.cadre,txt:q.M.montrer(res).slice(0,6000),ts:now()};
  seaGarder();render();
  // On peut avoir changé d'écran pendant l'attente : la proposition est gardée, on le dit.
  const p=$("#sea-plan");
  if(p){try{p.scrollIntoView({block:"start"});}catch(e){}}else toast("La séance proposée est prête, dans l'onglet Palanquée.");
}

/* Moniteurs */
function viewMoniteurs(){
  const ro=readOnly(),ms=moniteursActifs();
  // À la porte (« Qui êtes-vous ? ») il n'y a pas encore de Club où revenir : le lien de retour n'apparaît qu'ensuite.
  let h=(porte()?"":'<a class="back" href="#club" data-go="club">Club</a>')+'<div class="tete"><h1>Moniteurs</h1>'+(ro?"":'<button type="button" class="btn small add" id="add-mon" data-action="ajouter-moniteur">Ajouter un moniteur</button>')+'</div><p class="sub">Les personnes qui notent les séances.</p>';
  h+=ms.length?'<ul class="team">'+ms.map(p=>{
      const id=p[0],m=p[1];
      return '<li id="mon-'+esc(id)+'"><span class="who-l"><span class="av">'+esc(initiales(m.nom))+'</span><span><b>'+esc(m.nom)+chipEx(m)+'</b><small>'+esc(roleText(m))+(S.actif===id?", c'est vous":"")+'</small></span></span>'
        +(ro?"":'<button type="button" class="btn small" data-action="modifier-moniteur" data-id="'+esc(id)+'">Modifier</button>')+'</li>';
    }).join("")+'</ul>':'<p class="empty">Aucun moniteur pour l\'instant.</p>';
  return h;
}

/* Club : les trois réglages, l'aide et les données */
function viewClub(){
  const ro=readOnly(),arch=Array.from(S.eleves).filter(p=>p[1].archive).length;
  const ex=Array.from(S.eleves).some(p=>p[1].exemple)||Array.from(S.moniteurs).some(p=>p[1].exemple);
  const nm=moniteursActifs().length;
  let h='<h1>Club</h1>'
    +'<p class="box note-admin" id="note-admin">Un moniteur ajoute des élèves. Pour modifier ou retirer un élève, et pour gérer les moniteurs et les réglages du club, il faut le code administrateur. Pour l\'utiliser, déconnectez-vous puis entrez ce code.</p>'
    +(SITE&&S.admin?'<p class="box ok" id="mode-admin">Vous êtes connecté en administrateur.</p>':"")
    +'<a class="card lien" id="go-mon" href="#moniteurs" data-go="moniteurs"><span class="nm">Moniteurs</span><span class="info">'+(nm?plur(nm,"moniteur","moniteurs")+". ":"")+(ro?"Voir la liste.":"Ajouter, modifier, retirer.")+'</span></a>';
  if(!ro){
    h+='<h2>Réglages</h2><form data-form="club" class="inline" novalidate>'
      +'<div class="field"><label for="c-nom">Nom du club</label><input id="c-nom" name="nom" maxlength="40" autocomplete="off" value="'+esc(S.club.nom||"")+'"></div>'
      +'<div class="field"><label for="c-groupe">Saison en cours</label><input id="c-groupe" name="groupe" maxlength="40" autocomplete="off" value="'+esc(S.club.groupe||"")+'"><p class="hint">Les nouveaux élèves y sont rangés d\'office. Pour corriger le nom, c\'est ici. Pour changer d\'année, utilisez « Passer à la saison suivante ».</p></div>'
      +'<fieldset class="field jours"><legend>Jours des séances</legend><div class="jrs">'
      +[1,2,3,4,5,6,0].map(i=>'<label class="jr" for="c-j'+i+'"><input type="checkbox" id="c-j'+i+'" name="jours" value="'+i+'"'+((S.club.jours||[]).indexOf(i)>=0?" checked":"")+'>'+cap(JOURS[i]).slice(0,3)+'</label>').join("")+'</div>'
      +'<p class="hint">Cochez un jour ou plusieurs. La date de séance se cale d\'office sur le dernier d\'entre eux, pour une saisie le soir même ou le lendemain. Sans jour coché, c\'est la date du jour.</p></fieldset>'
      +'<div class="actions"><button type="submit" class="btn primary" id="club-save">Enregistrer</button></div></form>'
      +'<h2>Logo du club</h2><div class="logo-club" id="logo-club">'+(S.club.logo?'<img id="c-logo-img" src="'+esc(S.club.logo)+'" alt="Logo du club">':'<div class="logo-vide" id="c-logo-img">Aucun logo</div>')
      +'<div><p class="sub">Il s\'affiche en haut de l\'appli, sur l\'écran du code et sur la fiche des élèves. Une image carrée rend le mieux.</p>'
      +'<div class="actions"><button type="button" class="btn" id="logo-choisir" data-action="logo-choisir">'+(S.club.logo?"Changer le logo":"Choisir une image")+'</button>'
      +(S.club.logo?'<button type="button" class="btn" id="logo-retirer" data-action="logo-retirer">Retirer</button>':"")+'</div></div></div>'
      +'<h2>Saison</h2><p class="sub">À la rentrée, ouvrez la nouvelle saison. Les élèves qui ont fini sont archivés avec leur issue, les autres continuent.</p>'
      +'<div class="actions"><button type="button" class="btn" id="sz-btn" data-action="nouvelle-saison">Passer à la saison suivante</button></div>';
  }
  h+='<h2>Aide</h2><p class="mt8"><a class="link" id="go-aide" href="#aide" data-go="aide">Questions fréquentes</a></p><p class="mt8"><a class="link" id="go-ref" href="#referentiel" data-go="referentiel">Ce qu\'il faut observer pour chaque compétence</a></p>'
    +'<p class="mt8"><a class="link" id="go-mft" href="'+MFT_URL+'" target="_blank" rel="noopener">Le MFT Niveau 1 de la FFESSM</a></p>'
    +'<h2>Données</h2><p class="sub">'+(SITE?"":"Seules les personnes invitées sur cette page voient les élèves. ")+'Un prénom et une initiale suffisent. Ne notez ni date de naissance ni information médicale.</p><div class="actions">'
    +(canExport()?'<button type="button" class="btn" id="exp-csv" data-action="export-csv">Exporter le suivi (CSV)</button><button type="button" class="btn" id="exp-json" data-action="export-json">Sauvegarde complète</button>':"")
    +(!ro&&ex?'<button type="button" class="btn danger" id="del-ex" data-action="supprimer-exemples">Supprimer les exemples</button>':"")+'</div>'
    +(arch?'<p class="mt8"><button type="button" class="link" id="tog-arch2" data-action="aller-archives">Élèves archivés ('+arch+')</button></p>':"")
    ;
  return h;
}
function viewReferentiel(){
  return '<a class="back" href="#club" data-go="club">Club</a><h1>Les 10 compétences du Niveau 1</h1>'
    +'<p class="sub">C\'est la grille de la fiche de suivi et d\'évaluation du club, avec ce qu\'il faut observer derrière chaque compétence.</p>'
    +'<p class="mt8"><a class="link" id="ref-mft" href="'+MFT_URL+'" target="_blank" rel="noopener">Ouvrir le MFT Niveau 1 de la FFESSM</a></p>'
    +'<ol class="ref">'+COMPS.map((c,i)=>'<li><span class="num">'+(i+1)+'</span><div><h3>'+esc(c.g||c.t)+'</h3><p class="desc">'+esc(c.d)+'</p></div></li>').join("")+'</ol>'
    +'<h2>Règles fédérales à garder en tête</h2><ul class="rules">'
    +'<li>L\'enseignement et la validation reviennent à un moniteur licencié, E1 au minimum, dans l\'espace 0 à 6 mètres.</li>'
    +'<li>L\'évaluation se fait en contrôle continu. La théorie se vérifie à l\'oral pendant les séances, sans examen écrit.</li>'
    +'<li>Toutes les compétences doivent être acquises dans les 15 mois qui suivent la première.</li>'
    +'<li>Le brevet est délivré par le président du club, ou par un moniteur E3 au minimum, avec son accord.</li>'
    +'<li>Après un brevet délivré en bassin, 4 plongées en milieu naturel sont à faire dans les 12 mois, notées au carnet.</li>'
    +'<li>Pour entrer en formation, il faut 12 ans au moins, une licence en cours, un certificat médical, et une autorisation parentale pour les mineurs.</li></ul>'
    +'<p class="hint">Les dix lignes et leur ordre sont ceux de la fiche de suivi que la FFESSM propose à la fin du MFT Niveau 1, version de décembre 2025.</p>';
}

/* ===== Fenêtres ===== */
function openModal(html){
  $("#modal").innerHTML='<div class="overlay" data-overlay="1"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="mt">'+html+'</div></div>';
  S.modal=true;$("#toast").textContent="";
  const f=$("#modal input:not([type=checkbox]):not([type=hidden]),#modal select,#modal button");if(f){try{f.focus();}catch(e){}}
}
function closeModal(){$("#modal").innerHTML="";S.modal=false;}
function openChooser(){
  const ms=moniteursActifs();
  openModal('<h2 id="mt">Qui êtes-vous ?</h2>'+(ms.length?'<ul class="big">'+ms.map(p=>pickBtn(p[0],p[1],"pk-")).join("")+'</ul>':'<p class="hint">Aucun moniteur enregistré pour l\'instant.</p>')
    +'<div class="actions">'+(readOnly()?"":'<button type="button" class="btn" data-action="ajouter-moniteur">Je ne suis pas dans la liste</button>')+'<button type="button" class="btn" data-action="fermer-modal">Fermer</button></div>'
/*SITE*/
    // La pastille du moniteur, en haut à droite, sert aussi à quitter l'appli : c'est là qu'on cherche son compte.
    +'<p class="center mt16"><button type="button" class="link" id="pk-deco" data-action="deconnexion">Se déconnecter de cet appareil</button></p>'
/*FIN-SITE*/
  );
}
function openMoniteur(id){
  const m=id?mon(id):null,v=m||{nom:"",niveau:"E1"};
  openModal('<form data-form="moniteur" data-id="'+esc(id||"")+'" novalidate><h2 id="mt">'+(m?"Modifier le moniteur":"Ajouter un moniteur")+'</h2>'
    +'<div class="field"><label for="m-nom">Prénom et initiale du nom</label><input id="m-nom" name="nom" required maxlength="40" autocomplete="off" placeholder="Claire D." value="'+esc(v.nom)+'"></div>'
    +'<div class="field"><label for="m-niveau">Niveau</label><select id="m-niveau" name="niveau">'
    +[["E1","Moniteur E1"],["E2","Moniteur E2"],["E3","Moniteur E3"],["E4","Moniteur E4"],["","Pas moniteur, je consulte seulement"]].map(o=>'<option value="'+o[0]+'"'+((v.niveau||"")===o[0]?" selected":"")+'>'+o[1]+'</option>').join("")+'</select></div>'
    +'<div class="actions"><button type="submit" class="btn primary">'+(m?"Enregistrer":"Ajouter")+'</button><button type="button" class="btn" data-action="fermer-modal">Annuler</button></div>'
    +(m?'<div class="actions sep"><button type="button" class="btn danger" data-action="retirer-moniteur" data-id="'+esc(id)+'">Retirer de la liste</button></div><p class="hint mt8">Ses validations passées restent à son nom.</p>':"")+'</form>');
}
function openEleve(id){
  const e=id?S.eleves.get(id):null;
  if(!e){
    openModal('<form data-form="eleve" data-id="" novalidate><h2 id="mt">Ajouter un élève</h2>'
      +'<div class="field"><label for="e-nom">Prénom et initiale du nom</label><input id="e-nom" name="nom" required maxlength="60" autocomplete="off" placeholder="Camille R."></div>'
      +'<div class="field"><label for="e-niv">Niveau</label><select id="e-niv" name="niv">'+NIVEAUX.map(n=>'<option value="'+n[0]+'"'+((S.ui.niv||"D")===n[0]?" selected":"")+'>'+n[1]+'</option>').join("")+'</select>'
      +'<p class="hint">Un débutant prépare le Niveau 1, avec tout le suivi des compétences. Pour un plongeur Niveau 1, 2 ou 3, l\'appli garde les séances du carnet.</p></div>'
      +'<div class="actions"><button type="submit" class="btn primary">Ajouter</button><button type="button" class="btn" data-action="fermer-modal">Annuler</button></div></form>');
    return;
  }
  openModal('<form data-form="eleve" data-id="'+esc(id)+'" novalidate><h2 id="mt">Modifier cet élève</h2>'
    +'<div class="field"><label for="e-nom">Prénom et initiale du nom</label><input id="e-nom" name="nom" required maxlength="60" autocomplete="off" value="'+esc(e.nom)+'"></div>'
    +'<div class="field"><label for="e-niv">Niveau</label><select id="e-niv" name="niv">'+NIVEAUX.map(n=>'<option value="'+n[0]+'"'+(niveauDe(e)===n[0]?" selected":"")+'>'+n[1]+'</option>').join("")+'</select></div>'
    +'<div class="field"><label for="e-ref">Moniteur référent</label><select id="e-ref" name="ref"><option value="">Aucun</option>'+Array.from(S.moniteurs).filter(p=>p[1].actif!==false||p[0]===e.ref).sort(byNom).map(p=>'<option value="'+esc(p[0])+'"'+(e.ref===p[0]?" selected":"")+'>'+esc(p[1].nom)+'</option>').join("")+'</select><p class="hint">Facultatif. Il apparaît sur la fiche.</p></div>'
    +'<div class="actions"><button type="submit" class="btn primary">Enregistrer</button><button type="button" class="btn" data-action="fermer-modal">Annuler</button></div>'
    +'<div class="actions sep"><button type="button" class="btn" id="clore-btn" data-action="'+(e.archive||!estDebutant(e)?"archiver-eleve":"clore-eleve")+'" data-id="'+esc(id)+'">'+(e.archive?(estDebutant(e)?"Remettre en formation":"Remettre dans la liste"):estDebutant(e)?"Clore la formation":"Archiver")+'</button><button type="button" class="btn danger" data-action="supprimer-eleve" data-id="'+esc(id)+'">Supprimer définitivement</button></div></form>');
}
function openConfirm(titre,texte,label,action,id){
  openModal('<h2 id="mt">'+esc(titre)+'</h2><p class="mt8">'+esc(texte)+'</p><div class="actions"><button type="button" class="btn danger" data-action="'+action+'" data-id="'+esc(id||"")+'">'+esc(label)+'</button><button type="button" class="btn" data-action="fermer-modal">Annuler</button></div>');
}

