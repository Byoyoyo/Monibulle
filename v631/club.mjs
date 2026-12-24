import {suivi} from './suivi.mjs';
import {films} from './filmes.mjs';
export const jour=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Europe/Paris'});
const heure=()=>new Date().toISOString();
const ident=p=>p+crypto.randomUUID().replaceAll('-','');
const demander=(ok,msg='Ces informations sont incomplètes.')=>{if(!ok)throw new Error(msg)};
function texte(s,max=80,obligatoire=false){
 demander(typeof s==='string'&&s.length<=max&&(!obligatoire||s.trim())&&!/[<>\u0000]/.test(s),'Vérifiez les textes et retirez les caractères < et >.');
 return s.trim();
}
function dateValide(d,futur=false){
 demander(typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d,'Date incorrecte.');
 demander(futur||d<=jour(),'Une séance future peut être préparée. Attendez le jour prévu pour la noter.');
 return d;
}
function niveau(n){demander(['D','N1','N2','N3'].includes(n));return n}
function note(n){demander([0,1,2].includes(n),'Sélectionnez une appréciation pour chaque geste.');return n}
const obtenir=(map,id)=>{demander(typeof id==='string'&&Object.hasOwn(map,id),'Cette fiche a été retirée. Actualisez la page.');return map[id]};
export function vue(d,role){
 const m=suivi(d,'mseb',jour());
 const eleves=Object.entries(d.eleves).filter(([id])=>role!=='eleve'||id==='ex1').map(([id,e])=>{
   const note=Object.values(e.j||{}).filter(x=>x.k==='note'&&x.txt).sort((a,b)=>(b.d+(b.ts||'')).localeCompare(a.d+(a.ts||'')))[0];
   return {id,nom:e.nom,archive:e.archive,niv:e.niv||'D',ref:e.ref,comp:e.comp||{},derniere:role==='eleve'?'':note?.txt||'',...m.resume({...e,j:e.j||{},comp:e.comp||{}})};
 });
 const r={nom:d.config.nom,groupe:d.config.groupe,eleves,comps:m.COMPS.map(c=>c.id),jour:jour()};
 return role==='eleve'?r:{...r,moniteurs:d.moniteurs,sorties:d.sorties,programmes:d.programmes,seances:d.seances,changements:d.changements.slice(0,200)};
}
export function extraire(d,a){
 const m=suivi(d,a.mon,jour());
 demander(['moniteur','admin'].includes(a.role));
 if(a.format==='csv')return m.csvGroupe();
 if(a.format==='fiche')return m.ficheHTML(obtenir(d.eleves,a.id)).replace('<body>','<body><strong>PRÉPRODUCTION · DONNÉES FICTIVES</strong>');
 demander(a.format==='json');
 const liste=map=>Object.entries(map).map(([id,o])=>({id,...o}));
 return JSON.stringify({environnement:'production',exporte:heure(),club:d.config,moniteurs:liste(d.moniteurs),eleves:liste(d.eleves),sorties:liste(d.sorties),seances:d.seances,programmes:d.programmes},null,2);
}
export function modifier(d,a){
 const {op,role,id,mon}=a,admin=role==='admin',date=a.date||jour();
 demander(admin||role==='moniteur','La vue élève est en lecture seule.');
 const m=suivi(d,mon,date);
 const secours=admin&&op==='encadrant'&&!Object.values(d.moniteurs).some(x=>x.actif!==false);
 if(secours)demander(a.actif===true,'Réactivez ou ajoutez un encadrant en activité.');
 const enc=secours?{actif:true}:obtenir(d.moniteurs,mon);
 demander(enc.actif!==false,'Sélectionnez un moniteur actif.');
 const actif=id=>{let e=obtenir(d.eleves,id);demander(!e.archive,'Cet élève est archivé.');return e};
 function changer(id,ref,n,geste,source){
  const e=actif(id);e.comp??={};e.j??={};demander(m.estDebutant(e),'Seuls les élèves en formation N1 sont évalués ici.');
  dateValide(date);note(n);
  if(geste){
   demander(m.THEMES.some(t=>t.id===ref&&t.comp),'Geste inconnu.');
   m.geste(id,ref,n,source==='Fiche');
  }else{
   demander(m.COMPS.some(c=>c.id===ref));
   const res=m.poserNiveau(id,ref,n);
   demander(res.r!=='sansgeste','Notez d’abord un geste partiellement acquis ou acquis.');
   if(['deja','rien'].includes(res.r))return;
  }
  d.changements.unshift({id,ref,geste,value:n,date,source,mon});
 }
 if(op==='competence'||op==='geste'||op==='seance'){
  demander(!admin&&enc.niveau,'Passez en vue moniteur pour évaluer.');
  if(op!=='seance'){changer(id,a.ref,a.value,op==='geste','Fiche');return}
  dateValide(date);
  demander(Array.isArray(a.ids)&&a.ids.length&&a.ids.length<=40&&new Set(a.ids).size===a.ids.length);
  demander(Array.isArray(a.ex)&&a.ex.length&&a.ex.length<=57&&new Set(a.ex).size===a.ex.length);
  demander(/^([01]\d|2[0-3]):[0-5]\d$/.test(a.time)&&['Piscine','Fosse','Mer','Lac'].includes(a.place));
  const l={id:ident('b'),ids:a.ids,ex:a.ex,place:a.place,date,time:a.time,mon,outline:texte(a.outline||'',20000),ratings:{},notes:{}};
  for(const id of l.ids){
   const el=actif(id),ensemble=new Map();
   for(const j of l.ex){
    demander(Number.isInteger(j)&&films[j]);
    const v=note(a.ratings[id+'-'+j]);
    l.ratings[id+'-'+j]=v;
    const g=films[j].g;
    if(g==='-'||!m.estDebutant(el))continue;
    // Plusieurs variantes d'un geste : garder les deux notes et la moins avancée pour la fiche.
    ensemble.set(g,Math.min(v,ensemble.get(g)??2));
   }
   for(const [g,v] of ensemble)changer(id,g,v,true,'Débrief');
   const txt=texte(a.notes?.[id]||'',480);l.notes[id]=txt;
   if(txt&&m.estDebutant(el))m.observation(id,txt);
  }
  d.seances.unshift(l);return;
 }
 if(op==='inscrire'){
  const nom=texte(a.nom,60,true);
  demander(!Object.values(d.eleves).some(e=>e.nom.toLowerCase()===nom.toLowerCase()),'Ce nom existe déjà. Précisez l’initiale ou vérifiez les archives.');
  d.eleves[ident('e')]={nom,niv:niveau(a.niv),ref:mon,archive:false,groupe:d.config.groupe,formation:'N1',debut:jour(),cree:heure(),maj:heure(),comp:{},j:{}};return;
 }
 if(op==='fiche'&&admin){
  const e=obtenir(d.eleves,id);obtenir(d.moniteurs,a.ref);
  Object.assign(e,{nom:texte(a.nom,60,true),ref:a.ref,niv:niveau(a.niv),archive:a.archive===true,maj:heure()});return;
 }
 if(op==='encadrant'&&admin){
  demander(['E1','E2','E3','E4'].includes(a.niveau));
  const k=id||ident('m');
  if(id)obtenir(d.moniteurs,id);
  demander(k!==mon||a.actif,'Sélectionnez un autre moniteur avant de le retirer.');
  d.moniteurs[k]={...d.moniteurs[k],nom:texte(a.nom,60,true),niveau:a.niveau,actif:!!a.actif};return;
 }
 if(op==='config'&&admin){d.config.nom=texte(a.nom,35,true);d.config.groupe=texte(a.groupe,60,true);return}
 if(op==='programme'){
  const p=a.p;demander([0,1,2].includes(p.mode)&&Array.isArray(p.groups)&&p.groups.length&&p.groups.length<=40);
  const x={id:id||ident('p'),mode:p.mode,site:texte(p.site),title:texte(p.title),date:dateValide(p.date,true),time:texte(p.time,5),memo:texte(p.memo,1000),groups:p.groups.map(g=>{
   demander(g.ex.length&&g.ex.length<=100);
   return {name:texte(g.name),lead:texte(g.lead),depth:texte(String(g.depth)),ex:g.ex.map(ex=>{
    demander(Number.isInteger(ex.film)&&(ex.film===-1||films[ex.film]));return {name:texte(ex.name,160,true),film:ex.film};
   })};
  })};
  if(id){const i=d.programmes.findIndex(p=>p.id===id);demander(i>=0);d.programmes[i]=x}else d.programmes.unshift(x);
  return;
 }
 if(op==='sortie'||op==='supprimer'){
  const o=id?obtenir(d.sorties,id):null;
  demander(!o||admin||o.mon===mon,'Seul l’auteur ou l’administrateur peut modifier cette sortie.');
  if(op==='supprimer'){demander(o);delete d.sorties[id];return}
  const x={date:dateValide(date),lieu:texte(a.lieu,80,true),fait:texte(a.fait,6000,true),parts:a.parts.map(t=>({nom:texte(t.nom,60,true),niv:t.niv?niveau(t.niv):''}))};
  demander(x.parts.length<=40);
  if(o){
   for(const k of Object.keys(x)){
    const identique=(v,w)=>JSON.stringify(v)===JSON.stringify(w);
    if(identique(a.origine[k],x[k]))continue;
    demander(identique(a.origine[k],o[k])||identique(o[k],x[k]),'Ce champ a été modifié ailleurs. Votre saisie reste ouverte.');
    o[k]=x[k];
   }
   o.maj=heure();
  }else d.sorties[ident('s')]={...x,mon,monNom:enc.nom,cree:heure(),maj:heure()};
  return;
 }
 throw Error('Action indisponible pour ce profil.');
}
