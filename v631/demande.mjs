import {films} from './filmes.mjs';
import {themeDe,prereqDe,mftTexte,cadreSeance,cadreTexte} from './referentiel.mjs';
// Tous les textes transmis sont tirés du référentiel embarqué. Aucun nom, note libre ou identifiant.
export function preparerDemande(plan,eleves,niveau=''){
 const {place,duration,stage,depth,timeline}=plan;
 const progression=['Découverte','Perfectionnement','Maîtrise'];
 if(!['Piscine','Fosse','Mer','Lac'].includes(place)||!Number.isInteger(stage)||!progression[stage]||!Number.isInteger(duration)||duration<1||duration>300)throw Error('Paramètres de séance incorrects.');
 if(!Array.isArray(timeline)||!timeline.length||eleves.length<1||eleves.length>40)throw Error('Vérifiez le groupe et les exercices.');
 if(!['','E1','E2','E3','E4'].includes(niveau))throw Error('Qualification à vérifier.');
 if(typeof depth!=='number'&&typeof depth!=='string'||!String(depth).trim()||!Number.isFinite(Number(depth))||Number(depth)<0)throw Error('Précisez la profondeur maximale dans les paramètres.');
 const items=timeline.map(({j})=>{
  if(!Number.isInteger(j)||!films[j])throw Error('Exercice inconnu.');
  const f=films[j],t=themeDe(f.g);
  if(!t?.comp)throw Error('Un exercice est hors du référentiel N1. Gardez le déroulé local ou changez la sélection.');
  return {titre:f.t,t};
 });
 const cids=[...new Set(items.map(x=>x.t.comp))];
 const milieu=place==='Piscine'?'grand':place==='Fosse'?'fosse':'naturel';
 const cadre=cadreSeance({lieu:milieu,niveau,fond:plan.fond==='6'?'6':'plus',prof:Number(depth),effectif:eleves.length});
 const fiche=cadreTexte(cadre)+'\n\n'+mftTexte(cids);
 if(fiche.length>6000)throw Error('Trop de compétences pour joindre leurs fiches complètes. Réduisez la sélection.');
 const etat=g=>g?.n===2?'acquis':g?.n===1?'partiel':g?.d?'non acquis':'à vérifier';
 const demande=[place+' · '+duration+' min · '+progression[stage],'Profondeur prévue '+Number(depth)+' m',
 'Qualification encadrant · '+(niveau||'à vérifier'),'Effectif · '+eleves.length,
 ...items.map(({titre,t},i)=>(i+1)+'. '+titre+' — '+t.but),
 ...eleves.map((e,i)=>{
  if(e.niv&&e.niv!=='D')throw Error('Utilisez Programme pour les groupes hors formation N1.');
  const n=e.stats?.acq;
  if(!Number.isInteger(n)||n<0||n>10)throw Error('État des compétences inconnu.');
  const progression=items.map(({t},j)=>{
   const a=prereqDe(t.id).p.filter(k=>e.gestes?.[k]?.n!==2).map(k=>themeDe(k)?.t).filter(Boolean);
   return (j+1)+' · '+etat(e.gestes?.[t.id])+(a.length?' · Prérequis à vérifier : '+a.join(', '):'');
  });
  return '[E'+(i+1)+'] '+n+'/10 compétences validées. '+progression.join(' / ');
 })].join('\n');
 if(demande.length>3000)throw Error('Réduisez le nombre de thèmes ou l’effectif pour garder tous les prérequis.');
 return {tache:'seance',demande,fiche};
}
