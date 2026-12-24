// Noyau du suivi Monibulle, issu de la révision 2022aa9a et de ses correctifs.
// Toutes les opérations d’une requête portent sur sa propre copie du club.
// Pas d’état utilisateur global, pas d’initialisation de Firebase en recette.
export function suivi(club,moniteur,date){
const NAV2=true;
const S={club:club.config,eleves:new Map(Object.entries(club.eleves)),moniteurs:new Map(Object.entries(club.moniteurs)),seance:date,actif:moniteur,uid:'recette'};
const logoClub=()=>"";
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
const NIV=["Non acquise","Partiellement acquise","Acquise"];
const ETATS={formation:"En formation",pret:"Tout est acquis"};
const NC=COMPS.length;
const compById=id=>COMPS.find(c=>c.id===id)||null;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const toISO=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const todayISO=()=>toISO(new Date());
const now=()=>new Date().toISOString();
function parseISO(s){const p=String(s).slice(0,10).split("-").map(Number);return new Date(p[0],(p[1]||1)-1,p[2]||1);}
function fmt(s){if(!s)return"";const p=String(s).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0];}
function fmtC(s){if(!s)return"";const p=String(s).slice(0,10).split("-");return p[2]+"/"+p[1];}
function addMonths(s,n){const d=parseISO(s),day=d.getDate();const r=new Date(d.getFullYear(),d.getMonth()+n,1);const last=new Date(r.getFullYear(),r.getMonth()+1,0).getDate();r.setDate(Math.min(day,last));return toISO(r);}
function daysBetween(a,b){const A=parseISO(a),B=parseISO(b);return Math.round((Date.UTC(B.getFullYear(),B.getMonth(),B.getDate())-Date.UTC(A.getFullYear(),A.getMonth(),A.getDate()))/86400000);}
const validISO=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||""));
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const isObj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
function merge(t,p){Object.keys(p).forEach(k=>{const v=p[k];if(isObj(v)&&isObj(t[k]))merge(t[k],v);else t[k]=clone(v);});return t;}
const uniq=a=>Array.from(new Set(a));
function jkey(d,ref,mid){return String(d).replace(/-/g,"")+"_"+ref+"_"+mid;}
const compOf=(e,c)=>(e.comp&&e.comp[c])||{n:0,d:"",m:""};
const mon=id=>S.moniteurs.get(id)||null;
const monNom=id=>{const m=mon(id);return m?m.nom:"Encadrant retiré";};
const monLabel=id=>{const m=mon(id);return m?m.nom+(m.niveau?" ("+m.niveau+")":""):"Encadrant retiré";};
const initiales=n=>String(n||"").trim().split(/\s+/).map(w=>w.replace(/[^0-9A-Za-z\u00C0-\u024F]/g,"").charAt(0)).join("").slice(0,3).toUpperCase()||"?";
const court=n=>{n=String(n||"").trim();return n.length<=10?n:n.split(/\s+/)[0].slice(0,10);};
function actifM(){const m=S.actif&&mon(S.actif);return m&&m.actif!==false?m:null;}
const byNom=(a,b)=>String(a[1].nom||"").localeCompare(String(b[1].nom||""),"fr",{sensitivity:"base"});
/* Où en est un élève : seules les 10 compétences de la fiche comptent. */
function stats(e){
  let acq=0,enc=0,first="",last="";
  COMPS.forEach(c=>{const s=compOf(e,c.id);if(s.n===2){acq++;if(s.d){if(!first||s.d<first)first=s.d;if(!last||s.d>last)last=s.d;}}else if(s.n===1)enc++;});
  const limite=first?addMonths(first,15):"";
  const complet=acq===NC;
  const reste=limite?daysBetween(todayISO(),limite):null;
  const horsDelai=!!(complet&&limite&&last>limite);
  const alerte=horsDelai?"depasse":(!complet&&limite)?(reste<0?"depasse":reste<=60?"delai":""):"";
  return {acq:acq,enc:enc,first:first,last:last,limite:limite,reste:reste,complet:complet,etat:complet?"pret":"formation",alerte:alerte,horsDelai:horsDelai};
}
function journal(e){
  // Par jour, puis par heure d'écriture. Les entrées sans heure (les exemples) passent avant celles du même jour qui en ont une.
  const t=x=>String(x.ts||"");
  return Object.keys(e.j||{}).map(k=>Object.assign({key:k},e.j[k])).filter(x=>x&&x.d)
    .sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:t(a)<t(b)?-1:t(a)>t(b)?1:0);
}
/* Ce qui compte comme une séance : une compétence notée ou un mot laissé. */
function seances(e){return journal(e).filter(x=>x.k==="geste"||((x.k==="comp"||x.k==="note")&&(x.n>0||x.txt)));}
const niveauDe=e=>{const n=e&&e.niv;if(n==="N1"||n==="N2"||n==="N3")return n;const f=e&&e.formation;return n!==""&&(f==="N2"||f==="N3")?f:"D";};
const estDebutant=e=>niveauDe(e)==="D";
const enFormation=()=>Array.from(S.eleves).filter(p=>!p[1].archive&&estDebutant(p[1])).sort(byNom);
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
function cursus(e,tid){
  return Object.keys((e&&e.j)||{}).map(k=>e.j[k]).filter(x=>x&&x.k==="geste"&&x.ref===tid)
    .sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:String(a.ts||"")<String(b.ts||"")?-1:1);
}
/* Ce qui a été fait avant la séance en cours de saisie : c'est ce qui décide de l'étape de ce soir. */
function cursusAvant(e,tid){return cursus(e,tid).filter(x=>x.d<S.seance||(x.d===S.seance&&x.m!==S.actif));}
function etatGeste(e,tid){
  const c=cursus(e,tid),t=themeDe(tid),k=t&&t.comp?compOf(e,t.comp):null,der=c[c.length-1];
  // Une compétence validée après la dernière note du geste l'emporte : le geste est acquis avec elle.
  if(k&&k.n===2&&(!der||(k.d&&der.d<k.d&&der.n<2)))return {e:der&&der.n===2?"maitrise":"acquis",c:c};
  if(der)return {e:["revoir","progres","maitrise"][der.n],c:c};
  return {e:"jamais",c:c};
}
function stadeDe(e,tid){const c=cursusAvant(e,tid);return !c.length?1:c[c.length-1].n===2?3:2;}
/* Où en est l'élève sur le geste, noté par le moniteur à la fin de la séance. */
/* La compétence suit ses gestes. Un geste noté « Partiellement » ou « Acquis » fait passer une compétence « Non acquise » en « Partiellement ».
   Si plus aucun de ses gestes n'est partiellement acquis, une compétence « Partiellement » revient à « Non acquise ».
   Elle ne passe jamais « Acquise » toute seule et ne quitte jamais « Acquise ». Seul un moniteur E1 ou plus fait bouger une compétence. */
function leverComp(e,t,patch,n){
  const m=actifM();
  if(!t.comp||!m||!m.niveau)return;
  const cur=compOf(e,t.comp).n,avance=n>=1||gesteTravaille(e,t.comp,t.id);
  const vers=cur===0&&n>=1?1:cur===1&&!avance?0:-1;
  if(vers<0)return;
  const k=jkey(S.seance,t.comp,S.actif),prev=e.j&&e.j[k];
  patch.j[k]={k:"comp",ref:t.comp,n:vers,d:S.seance,m:S.actif,uid:S.uid,ts:now(),txt:(prev&&prev.txt)||"",auto:true};
  patch.comp={};patch.comp[t.comp]={n:vers,d:S.seance,m:S.actif};
}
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
function csvCell(v){v=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return /[";\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function csvGroupe(){
  const rows=[["Élève","Groupe","Entrée en formation","Moniteur référent"].concat(COMPS.map((c,i)=>(i+1)+". "+c.t)).concat(["Compétences acquises","État","Échéance des 15 mois"])];
  enFormation().forEach(p=>{
    const e=p[1],st=stats(e);
    rows.push([e.nom,e.groupe||"",fmt(e.debut),e.ref&&mon(e.ref)?monNom(e.ref):""].concat(COMPS.map(c=>{const s=compOf(e,c.id);return e.comp?.[c.id]==null?"Non évaluée":NIV[s.n]+(s.d?" "+fmt(s.d):"");})).concat([st.acq+"/"+NC,ETATS[st.etat],fmt(st.limite)]));
  });
  return String.fromCharCode(0xFEFF)+rows.map(r=>r.map(csvCell).join(";")).join("\r\n");
}
function slug(s){return String(s||"eleve").normalize("NFD").replace(/[^\x00-\x7F]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40)||"eleve";}
/* La fiche reprend les libellés de la grille N1, puis le suivi par séance. */
function ficheHTML(e){
  const st=stats(e),all=seances(e);
  const dates=uniq(all.map(x=>x.d)).sort();
  let h='<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fiche de suivi N1 '+esc(e.nom)+'</title><style>'
    +'body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:28px;font-size:13px;line-height:1.4}h1{font-size:19px;margin:2px 0 14px}h2{font-size:15px;margin:22px 0 6px}p{margin:3px 0}.club{color:#444}'
    +'table{border-collapse:collapse;width:100%;margin-top:8px}th,td{border:1px solid #777;padding:6px 8px;text-align:center}th.l,td.l{text-align:left}thead th{background:#eee}th.h{width:170px;background:#eee}'
    +'.sig{display:flex;gap:24px;margin-top:26px}.sig div{flex:1;border:1px solid #777;min-height:84px;padding:8px}small{color:#444}ul{margin:4px 0;padding-left:18px}'
    +'.logo{float:right;width:64px;height:64px;object-fit:contain}@media print{body{margin:12mm}}</style></head><body>'
    +(logoClub()?'<img class="logo" src="'+esc(logoClub())+'" alt="">':"")
    +'<p class="club">Club '+esc(S.club.nom||"")+' • Formation plongeur Niveau 1</p><h1>FICHE DE SUIVI ET D\'ÉVALUATION N1</h1>'
    +'<table><tbody><tr><th class="l h">Candidat</th><td class="l">'+esc(e.nom)+'</td></tr>'
    +'<tr><th class="l h">Moniteur référent</th><td class="l">'+esc(e.ref&&mon(e.ref)?monLabel(e.ref):"")+'</td></tr>'
    +'<tr><th class="l h">Formation</th><td class="l">'+esc(e.groupe?e.groupe+", ":"")+'depuis le '+fmt(e.debut)+'. Au '+fmt(todayISO())+', '+st.acq+(st.acq>1?" compétences acquises":" compétence acquise")+' sur '+NC+'.</td></tr></tbody></table>'
    +'<table><thead><tr><th>N°</th><th class="l">Compétence à valider</th><th class="l">Évaluation</th><th class="l">Date et moniteur</th></tr></thead><tbody>'
    +COMPS.map((c,i)=>{const s=compOf(e,c.id);return '<tr><td><b>'+(i+1)+'</b></td><td class="l">'+esc(c.g||c.t)+'</td><td class="l">'+(e.comp?.[c.id]==null?'Non évaluée':NIV[s.n])+'</td><td class="l">'+(s.d?fmt(s.d)+", "+esc(monLabel(s.m)):"")+'</td></tr>';}).join("")+'</tbody></table>';
  if(dates.length){
    h+='<h2>Suivi par séance</h2><table><thead><tr><th class="l">Compétence</th>'+dates.map((d,i)=>'<th>S'+(i+1)+'<br><small>'+fmtC(d)+'</small></th>').join("")+'</tr></thead><tbody>'
      +COMPS.map((c,i)=>'<tr><td class="l">'+(i+1)+'. '+esc(c.t)+'</td>'+dates.map(d=>{const xs=all.filter(x=>x.k==="comp"&&x.ref===c.id&&x.d===d),n=xs.length?Math.max.apply(null,xs.map(x=>x.n||0)):0;return '<td>'+(n===2?"A":n===1?"T":"")+'</td>';}).join("")+'</tr>').join("")
      +'</tbody></table><p><small>A acquise, T à travailler. Moniteurs par séance, '
      +esc(dates.map((d,i)=>"S"+(i+1)+" "+uniq(all.filter(x=>x.d===d).map(x=>monNom(x.m))).join(" et ")).join(", "))+'.</small></p>';
  }
  const notes=all.filter(x=>x.txt);
  if(notes.length)h+='<h2>Mots des moniteurs</h2><ul>'+notes.map(x=>{const c=compById(x.ref);return '<li>'+fmt(x.d)+', '+esc(monNom(x.m))+(c?", "+esc(c.t):"")+'. '+esc(x.txt)+'</li>';}).join("")+'</ul>';
  if(st.complet&&st.first)h+='<p>Les '+NC+' compétences sont acquises, du '+fmt(st.first)+' au '+fmt(st.last)+'.</p>';
  else if(st.limite)h+='<p>Règle fédérale des 15 mois, tout doit être acquis avant le '+fmt(st.limite)+'.</p>';
  h+='<div class="sig"><div><b>Validé le</b></div><div><b>Nom et signature du moniteur</b></div><div><b>Vérification du président</b></div></div>';
  return h+'</body></html>';
}

const aReporter=e=>Object.keys(e.j||{}).filter(k=>{
  const x=e.j[k];
  return x&&x.reportN1===true&&x.k==="comp"&&/^c(?:10|[1-9])$/.test(x.ref)
    &&[0,1,2].includes(x.n)&&validISO(x.d)&&x.m&&jkey(x.d,x.ref,x.m)===k;
}).sort((a,b)=>String(e.j[a].ts||"").localeCompare(String(e.j[b].ts||"")));
function niveauxEnAttente(e){
  const comp={},j={};
  aReporter(e).forEach(k=>{
    const x=e.j[k],c=comp[x.ref]||compOf(e,x.ref);
    // Un geste automatique ne peut jamais annuler une validation manuelle.
    if(!e.archive&&!(x.auto&&c.n===2)&&(!c.d||c.d<=x.d))comp[x.ref]={d:x.d,m:x.m,n:x.n};
    j[k]={reportN1:false};
  });
  return {comp,j};
}
// La transaction Firestore est le point de confirmation local. Même
// projection que le client Firestore, journal et niveau sont publiés ensemble.
function patchDoc(_,id,p){
  const e=club.eleves[id];
  for(const [cid,x] of Object.entries(p.comp||{})){
    const k=jkey(x.d,cid,x.m);
    p.j[k].reportN1=true;
  }
  delete p.comp;
  merge(e,p);
  merge(e,niveauxEnAttente(e));
}
function geste(id,ref,n,fiche){
 const e=club.eleves[id], t=themeDe(ref);
 if(!t?.comp)throw Error('Geste inconnu');
 const k=jkey(date,'g-'+ref,moniteur);
 const patch={j:{[k]:{k:'geste',ref,n,e:stadeDe(e,ref),d:date,m:moniteur,uid:S.uid,ts:now(),fiche}},maj:now()};
 leverComp(e,t,patch,n);
 patchDoc('eleves',id,patch);
}
function observation(id,txt){
 const k=jkey(date,'note',moniteur);
 const prev=club.eleves[id].j[k]?.txt;
 const final=prev&&prev!==txt?prev+'\n'+txt:txt;
 if(final.length>800)throw Error('Note trop longue pour cette séance.');
 patchDoc('eleves',id,{j:{[k]:{k:'note',ref:'',n:0,d:date,m:moniteur,uid:S.uid,ts:now(),txt:final}},maj:now()});
}
function resume(e){
 return {stats:stats(e),gestes:Object.fromEntries(THEMES.filter(t=>t.comp).map(t=>{
  const g=etatGeste(e,t.id),d=g.c.at(-1)?.d||e.comp[t.comp]?.d;
  return [t.id,{n:({acquis:2,maitrise:2,progres:1})[g.e]||0,d}];
 }))};
}
return {COMPS,THEMES,jkey,stats,poserNiveau,observation,geste,ficheHTML,csvGroupe,resume,estDebutant};
}
