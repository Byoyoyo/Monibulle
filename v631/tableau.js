// Les positions suivent l'ordre de la fiche N1. Absence de note et zéro sont distincts.
const nomsCourts=['Équipement','Mise à l’eau','Immersion','Propulsion','Ventilation','Équilibre','Signes','Sécurité','Milieu','Remontée'];
const libellesEtat=['Non acquise','Partiellement acquise','Acquise','Non évaluée'];
const symbolesEtat=[
 '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>',
 '<text x="12" y="19.5" text-anchor="middle" fill="currentColor" font-family="Arial,sans-serif" font-weight="bold" font-size="22">½</text>',
 '<path d="m4.5 12.5 5 5 10-11" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/>',
 '<path d="M6.5 12h11" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>'
];
function decalerGrille(sens){
 const cadre=document.querySelector('.cadreGrille');
 if(!cadre)return;
 const largeur=cadre.querySelector('thead th:nth-child(2)').getBoundingClientRect().width;
 const place=cadre.clientWidth-cadre.querySelector('thead th').offsetWidth;
 const pas=Math.max(1,Math.floor((place+1)/largeur));
 cadre.scrollBy({left:sens*pas*largeur,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function listeEleves(){
 tableau=false;retourGrille=null;cibleGrille=-1;render(true)
}
const etatCase=(i,j)=>{
 const n=entry(i,'c'+j)?.value;
 return [0,1,2].includes(n)?n:3;
};
const pastille=n=>`<span aria-hidden="true" class="etatIcon niveau${n}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none">${symbolesEtat[n]}</svg></span>`;
let filtreGrille=-1,cibleGrille=-1,retourGrille=null;
function vueGrille(){
 filtreGrille=-1;cibleGrille=-1;retourGrille=null;tableau=true;render(true)
}
function choisirEtat(n){
 const gauche=document.querySelector('.cadreGrille')?.scrollLeft||0;
 filtreGrille=n===filtreGrille?-1:n;
 render();
 const cadre=document.querySelector('.cadreGrille');
 if(cadre){
  cadre.scrollLeft=gauche;
  const cible=filtreGrille<0?null:cadre.querySelector('tbody .celluleGrille:not(.enRetrait)');
  if(cible){
   const coin=cadre.querySelector('thead th').getBoundingClientRect();
   const caseActive=cible.getBoundingClientRect();
   if(caseActive.left<coin.right-1||caseActive.right>coin.left+cadre.clientWidth+1)
    cadre.scrollLeft+=caseActive.left-coin.right;
  }
 }
 document.querySelector('[data-etat="'+n+'"]')?.focus({preventScroll:true});
}
function ouvrirCase(i,j=-1){
 if(role===true||!tableau||!indices().includes(i))return;
 const cadre=document.querySelector('.cadreGrille');
 retourGrille={i,j,y:window.scrollY,haut:cadre?.scrollTop||0,gauche:cadre?.scrollLeft||0};
 cibleGrille=j;
 profile(i);
 if(j>=0){
  const cible=document.getElementById('skill-'+j);
  cible?.focus({preventScroll:true});
  if(cible&&cible.getBoundingClientRect().bottom>window.innerHeight-64)cible.scrollIntoView({block:'center'});
 }
}
function retourTableau(){
 if(!tableau&&backPage==='Élèves'){dossier=null;listeEleves();return}
 if(!tableau||!retourGrille){go(backPage);return}
 const {i,j,y,haut,gauche}=retourGrille;
 dossier=null;cibleGrille=-1;focusOnly=false;openSkills.clear();retourGrille=null;
 render();
 const cadre=document.querySelector('.cadreGrille');
 if(cadre){cadre.scrollTop=haut;cadre.scrollLeft=gauche}
 window.scrollTo(0,y);
 const btn=document.getElementById('case-'+i+'-'+j)||document.querySelector('[data-etat="-1"]');
 btn?.focus({preventScroll:true});
 if(btn&&(btn.getBoundingClientRect().bottom<0||btn.getBoundingClientRect().top>window.innerHeight))btn.scrollIntoView({block:'center'});
}
function bilanGrille(ids,filtre){
 const compte=[0,0,0,0];
 const lignes=ids.map(i=>{
  const notes=skills.map((_,j)=>etatCase(i,j));
  for(const n of notes)compte[n]++;
  return {i,notes,total:notes.filter(n=>n===2).length}
 });
 return {compte,lignes:lignes.filter(l=>filtre===-1||l.notes.includes(filtre))}
}
function ligneGrille({i,notes,total}){
 const nom=people[i];
 const score=`<span class="scoreGrille ${total===skills.length?'complet':''}" aria-label="${total} sur ${skills.length} acquises">${total}<small>/${skills.length}</small></span>`;
 return `<tr><th scope="row"><button id="case-${i}--1" onclick="ouvrirCase(${i})" class="nomGrille" aria-label="Fiche de ${nom}">${avatar(i)}<span class="identiteGrille">${nom}${score}</span></button></th>
 ${notes.map((n,j)=>{
   return `<td><button class="celluleGrille${filtreGrille>=0&&n!==filtreGrille?' enRetrait':''}" id="case-${i}-${j}" aria-label="${esc(skills[j])} · ${libellesEtat[n]} · ${nom}" title="${esc(skills[j])} · ${libellesEtat[n]} · ${nom}" onclick="ouvrirCase(${i},${j})">${pastille(n)}</button></td>`
 }).join('')}
 <td class="totalGrille">${score}</td></tr>`
}
const flecheGrille='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function tableVue(){
 const tous=indices();
 const ids=tous.filter(i=>state.eleves[i].niv==='D');
 const diplomes=filtreGrille===-1?tous.filter(i=>state.eleves[i].niv!=='D'):[];

 const autres=diplomes.map(i=>`<tr><th scope="row"><button id="case-${i}--1" onclick="ouvrirCase(${i})" class="nomGrille" aria-label="Fiche de ${people[i]}">${avatar(i)}<span>${people[i]}</span></button></th><td colspan="11" class="horsN1"><span>${esc(levels[state.eleves[i].niv]||'Diplômé')} · Hors suivi N1</span></td></tr>`).join('');
 const {compte,lignes}=bilanGrille(ids,filtreGrille);
 const effectif=lignes.length+diplomes.length;
 const filtres=[-1,0,1,2,3].map(n=>`<button data-etat="${n}" aria-pressed="${filtreGrille===n}" onclick="choisirEtat(${n})">${n===-1?'Tout voir':pastille(n)+'<span>'+libellesEtat[n]+'</span><b>'+compte[n]+'</b>'}</button>`).join('');
 const entetes=nomsCourts.map((t,j)=>`<th scope="col" title="${esc(skills[j])}" aria-label="${esc(skills[j])}">${t}</th>`).join('');
 const absent=tous.length?'Aucune compétence avec ce statut.':archives?'Aucun élève archivé.':'Aucun élève actif.';
 return title('Tableau des compétences',`${archives?'Archives · ':''}${tous.length} élève${tous.length>1?'s':''} · Sélectionnez une case pour ouvrir la compétence.`,addStudent())+
 `<div class="outilsGrille"><button class="link" onclick="listeEleves()">${icon('Élèves',18)} Liste des élèves</button>
 <button class="link" onclick="download('csv')">${icon('save',18)} Exporter le suivi CSV</button></div>
 <section class="panel suiviGrille" aria-label="Progression des élèves">
 <div class="filtresGrille" role="group" aria-label="Filtrer par statut de compétence">${filtres}</div>
 <div class="texteLecteur" aria-live="polite">${effectif} sur ${tous.length} élèves affichés</div>
 ${effectif?`<div class="navigationGrille">
 <button aria-label="Compétences précédentes" onclick="decalerGrille(-1)">${flecheGrille}</button>
 <span>Faire défiler les compétences</span>
 <button aria-label="Compétences suivantes" onclick="decalerGrille(1)">${flecheGrille}</button>
 </div><div class="cadreGrille" tabindex="0" role="region" aria-label="Compétences N1"><table class="grilleN1" aria-label="Évaluations par élève"><thead><tr><th scope="col">Élève</th>${entetes}<th scope="col">Acquises</th></tr></thead><tbody>${lignes.map(ligneGrille).join('')}${autres}</tbody></table></div>`:
 `<div class="videGrille"><p>${absent}</p>${tous.length?'<button class="link" onclick="choisirEtat(-1)">Afficher tous les élèves</button>':''}</div>`}
 </section>`
}
