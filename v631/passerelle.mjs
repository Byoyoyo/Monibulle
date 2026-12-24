import {profil,projectId,modeLocal} from './local.mjs';
import {modifier,vue,extraire,jour} from './club.mjs';
import {films} from './filmes.mjs';
const ordre=x=>JSON.stringify(x,(_,v)=>v && typeof v==='object' && !Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const egal=(x,y)=>ordre(x)===ordre(y);
const exiger=(ok,msg)=>{if(!ok)throw Error(msg)};
const conflit='Données modifiées sur un autre appareil. Actualisez le club et vérifiez votre saisie.';
const listes=['eleves','sorties','moniteurs'];
const depuisServeur={source:'server'};
const simple=x=>{if(x&&typeof x==='object'){
 exiger(Array.isArray(x)||Object.getPrototypeOf(x)===Object.prototype,'Format historique non reconnu. Écriture suspendue.');
 Object.values(x).forEach(simple);
}return x};
function dto(snap){
 return Object.fromEntries(snap.docs.map(x=>{
  exiger(/^[A-Za-z0-9_-]+$/.test(x.id)&&!Object.hasOwn(Object.prototype,x.id),'Identifiant incompatible.');
  return [x.id,simple(x.data())];
 }));
}
export function projection(d,role){
 const v=vue({...d,moniteurs:structuredClone(d.moniteurs)},role);
 for(const m of Object.values(v.moniteurs||{}))if(m.actif==null)m.actif=true;
 v.eleves.forEach(e=>{e.niv=d.eleves[e.id].niv||(['N2','N3'].includes(d.eleves[e.id].formation)?d.eleves[e.id].formation:'D')});
 return v;
}
function recap(d,l){
 const parts=l.ids.map(id=>({nom:d.eleves[id].nom,niv:d.eleves[id].niv||'D'}));
 const fait=['Séance du '+l.date+' à '+l.time,...l.ids.map(id=>[d.eleves[id].nom,...l.ex.map(j=>'• '+films[j].t+' ('+films[j].id+') — '+['Non acquis','Partiellement','Acquis'][l.ratings[id+'-'+j]]),l.notes[id]||''].filter(Boolean).join('\n'))].join('\n\n');
 exiger(fait.length<=6000,'Le compte rendu dépasse 6 000 caractères. Divisez la séance avant de confirmer.');
 const now=new Date().toISOString();
 return {date:l.date,lieu:l.place,mon:l.mon,monNom:d.moniteurs[l.mon].nom,parts,fait,cree:now,maj:now};
}
// Le serveur exige un nouveau marqueur à chaque lot, y compris les suppressions.
export function marquer(lot,base,uid){
 lot.set(base.collection('technique').doc('synchro'),{uid,operation:crypto.randomUUID()});
}
export function passerelle({auth,db,app},storage){
 exiger(app.options.projectId===projectId && app.firestore()===db && app.auth()===auth,'Projet incompatible.');
 const user=auth.currentUser;
 exiger(user,'Session requise.');
 const {club,role}=profil(user.email);
 const base=db.doc('clubs/'+club);
 let courant,version=0;
 const dossier=(k,id)=>base.collection(k).doc(id);
 const cle=(modeLocal?'v6.demo.':'v63.'+projectId+'.')+club+'.'+user.uid;
 const lectureLocale=()=>JSON.parse(storage.getItem(cle)||'{"programmes":[],"seances":[]}');
 const verifier=()=>exiger(user===auth.currentUser,'Session terminée.');
 const reponse=()=>({version,data:projection(courant,role)});
 async function lire(){
  verifier();
  if(role==='eleve')return {version,data:{nom:club.toUpperCase(),groupe:'Vidéos',eleves:[],comps:[],jour:jour()}};
  const [config,eleves,sorties,moniteurs]=await Promise.all([dossier('club','config').get(depuisServeur),...listes.map(k=>base.collection(k).get(depuisServeur))]);
  verifier();
  exiger(config.exists,'Configuration du club introuvable.');
  const local=lectureLocale();
  const d={config:simple(config.data()),eleves:dto(eleves),sorties:dto(sorties),moniteurs:dto(moniteurs),changements:[],programmes:local.programmes,seances:[]};
  d.seances=local.seances.filter(l=>d.sorties[l.id]?.maj===l.maj&&l.ids.every(id=>Object.hasOwn(d.eleves,id)));
  for(const [id,e] of Object.entries(d.eleves)){
   for(const x of Object.values(e.j||{})){
    if(!['geste','comp'].includes(x.k)||!x.d||!x.ref)continue;
    d.changements.push({id,geste:x.k==='geste',ref:x.ref,value:x.n,mon:x.m,date:x.d,source:x.fiche?'Fiche':'Journal',stamp:x.d+(x.ts||'')});
   }
  }
  d.changements.sort((a,b)=>b.stamp.localeCompare(a.stamp));
  courant=d;version++;return reponse();
 }
 async function request(a){
  // Figer la saisie avant toute lecture asynchrone et normaliser les objets échangés entre contextes.
  a=structuredClone(a);
  verifier();
  exiger((!a.club||a.club===club)&&(!a.role||a.role===role),'Profil incompatible avec le compte connecté.');
  if(a.op==='lire')return lire();
  exiger(role!=='eleve'&&courant,'Accès réservé à l’encadrement.');
  if(a.op==='export'){
   const session=passerelle({app,db,auth},storage);
   await session.request({op:'lire'});
   return session.exporter(a);
  }
  exiger(a.version===version,conflit);
  const avant=courant;
  const apres=structuredClone(avant);
  const op={...a,role};
  if(a.op==='programme'){
    modifier(apres,op);
    storage.setItem(cle,JSON.stringify({...lectureLocale(),programmes:apres.programmes}));
    courant=apres;version++;return reponse();
  }
  if(a.op==='sortie'&&a.id){
    exiger(avant.sorties[a.id]&&a.origine,conflit);
  }
  // Empêcher une transaction si le SDK est déjà déconnecté. Une lecture
  // forcée sur le serveur échoue sans connexion et ne valide jamais le cache.
  exiger(globalThis.navigator?.onLine!==false,'Hors ligne. Le brouillon reste sur cet appareil.');
  const registre=await base.get(depuisServeur);
  exiger(registre.exists,'Club fermé.');
  verifier();
  const idSeance=a.op==='seance'?(a.ticket??('b'+crypto.randomUUID().replaceAll('-',''))):null;
  if(idSeance)exiger(/^b[a-f0-9]{32}$/.test(idSeance),'Référence du débrief incorrecte.');
  if(a.op==='seance')exiger(idSeance,'Référence du débrief requise.');
  const obtenu=await db.runTransaction(async tx=>{
   verifier();exiger(avant===courant,conflit);
   const d=structuredClone(avant);
   const cibles=new Map();
   const prendre=(k,id)=>{
    exiger(typeof id==='string'&&Object.hasOwn(avant[k],id),conflit);
    cibles.set(k+'/'+id,[k,id]);
   };
   if(idSeance){
    const trace=await tx.get(dossier('sorties',idSeance));
    if(trace.exists){
     const existante=trace.data();
     const tentative={...a,id:idSeance,mon:a.mon,maj:existante.maj,
      notes:Object.fromEntries(a.ids.map(i=>[i,(a.notes?.[i]||'').trim()]))};
     const attendue=recap(avant,tentative);
     exiger(egal({...attendue,cree:existante.cree,maj:existante.maj},existante),
      'Ce débrief a déjà été enregistré avec un contenu différent. Contrôlez le carnet.');
     return {relecture:true,detail:tentative};
    }
   }
   const secours=role==='admin'&&a.op==='encadrant'&&!Object.values(avant.moniteurs).some(x=>x.actif!==false);
   if(!secours)prendre('moniteurs',a.mon);
   if(a.op==='seance')for(const id of a.ids)prendre('eleves',id);
   if(['fiche','geste','competence'].includes(a.op))prendre('eleves',a.id);
   if(a.op==='fiche')prendre('moniteurs',a.ref);
   if(a.op==='encadrant'&&a.id)prendre('moniteurs',a.id);
   if(['supprimer','sortie'].includes(a.op)&&a.id)prendre('sorties',a.id);
   const touches=[...cibles.values()];
   const snapshots=await Promise.all(touches.map(([k,id])=>tx.get(dossier(k,id))));
   for(const [i,snap] of snapshots.entries()){
    const [k,id]=touches[i];exiger(snap.exists,conflit);
    const v=simple(snap.data());
    if(k==='sorties'&&a.op==='sortie')d[k][id]=v;
    else exiger(egal(avant[k][id],v),conflit);
   }
   if(a.op==='config'||a.op==='inscrire'){
    const c=await tx.get(dossier('club','config'));
    exiger(c.exists&&egal(c.data(),avant.config),conflit);
   }
   const origine=structuredClone(d);
   modifier(d,op);
   if(a.op==='seance'){
    const l=d.seances[0],sortie=recap(d,l);
    l.id=idSeance;l.maj=sortie.maj;d.sorties[l.id]=sortie;
   }
   const changements=[];
   for(const k of listes){
    for(const id of new Set([...Object.keys(origine[k]),...Object.keys(d[k])])){
     const old=origine[k][id],next=d[k][id];
     if(egal(old,next))continue;
     const ref=dossier(k,id);
     if(!old)exiger(!(await tx.get(ref)).exists,conflit);
     else exiger(cibles.has(k+'/'+id),conflit);
     if(k==='eleves'&&next)for(const [key,x] of Object.entries(next.j||{})){
      if(x.uid==='recette'&&!egal(old?.j?.[key],x))x.uid=user.uid;
     }
     changements.push({ref,old,next});
    }
   }
   if(a.op==='config'){
    const reg=await tx.get(base);exiger(reg.exists&&reg.data().nom===avant.config.nom,conflit);
    tx.update(base,{nom:d.config.nom});tx.update(dossier('club','config'),{nom:d.config.nom,groupe:d.config.groupe});
   }
   verifier();
   if(changements.length||a.op==='config')marquer(tx,base,user.uid);
   for(const {ref,old,next} of changements){
    if(!next)tx.delete(ref);
    else if(!old)tx.set(ref,next);
    else tx.update(ref,Object.fromEntries(Object.entries(next).filter(([k,v])=>!egal(v,old[k]))));
   }
   return d;
  });
  if(obtenu.relecture){
   await lire();
   const l=obtenu.detail;
   exiger(courant.sorties[l.id]?.maj===l.maj,conflit);
   const detail=Object.fromEntries(['id','mon','maj','date','time','ids','ex','ratings','notes','place','outline'].map(k=>[k,l[k]]));
   courant.seances=[detail,...courant.seances.filter(x=>x.id!==l.id)];
  }else{courant=obtenu;version++}
  courant.seances=courant.seances.filter(l=>courant.sorties[l.id]?.maj===l.maj);
  const rep=reponse();
  if(obtenu.relecture)rep.avertissement='Séance déjà enregistrée. Aucun doublon créé.';
  if(['seance','supprimer','sortie'].includes(a.op)){
   try{storage.setItem(cle,JSON.stringify({...lectureLocale(),seances:courant.seances}))}
   catch{rep.avertissement='Compte rendu enregistré dans Sorties. La copie détaillée locale n’a pas pu être conservée.'}
  }
  return rep;
 }
 function exporter(a){verifier();exiger(courant&&role!=='eleve','Export interdit.');return {content:extraire(courant,{...a,role})}}
 return {club,role,request,exporter};
}
