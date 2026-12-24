const gestures=[[0,"greer","Gréer et dégréer son scaphandre",30],[0,"pmt","Palmes, masque et tuba",28],[0,"lestage","Combinaison et lestage",29],[0,"capelage","Capelage et décapelage en surface",26],[0,"entretien","Rinçage et entretien du matériel",32],[1,"saut-droit","Saut droit",11],[1,"bascule-arriere","Bascule arrière",10],[1,"echelle","Mise à l’eau par l’échelle ou assis au bord",13],[1,"sortie","Sortie de l’eau",14],[2,"canard","Canard",15],[2,"phoque","Phoque",16],[2,"oreilles","Descente et équilibrage des oreilles",8],[3,"sustentation","Palmage de sustentation",19],[3,"ventral","Palmage ventral",17],[3,"dorsal","Palmage dorsal",18],[4,"dbn","Dissociation bucco-nasale",3],[4,"vdm","Vidage de masque",5],[4,"eau-masque","Respirer avec de l’eau dans le masque",4],[4,"lre","Lâcher et reprise d’embout",6],[4,"embout-tuba","Passage embout et tuba",1],[4,"tuba","Respirer au tuba",0],[4,"apnee","Initiation à l’apnée",47],[4,"apnee2","Perfectionnement à l’apnée",47],[5,"ballast","Poumon-ballast",22],[5,"gilet","Découverte du gilet",23],[5,"gilet-surface","Le gilet, bouée en surface",25],[5,"stab","Stabilisation au gilet",24],[6,"signes","Signes de plongée",33],[7,"air","Surveiller son air",34],[7,"panne","Réagir à une panne d’air",38],[7,"palanquee","Évoluer en palanquée",36],[7,"essoufflement","Réagir à un essoufflement",40],[8,"respect","Palmage respectueux du milieu",51],[8,"especes","Approche des espèces",51],[9,"rec","Remontée en expirant",9],[9,"remontee","Remontée contrôlée et tour d’horizon",43],[9,"perte","Perte de palanquée",37]];
let dossier=null,backPage='Élèves',focusOnly=false,adminFilter=0;
const openSkills=new Set();
const tabs=()=>role===true?['Leçons']:role==='admin'?['Club','Élèves','Programme','Carnet','Leçons']:['Séance','Élèves','Programme','Carnet','Leçons'];
const actor=()=>role===true?'Vidéos':esc(state.moniteurs?.[mon]?.nom||'Profil');
const roleName=()=>role===true?'Élève':role==='admin'?'Administrateur':'Moniteur';
const backArrow='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>';
const subset=j=>gestures.flatMap(([n],k)=>n===j?[k]:[]);
const entry=(i,key)=>s.files?.[i]?.[key];
const statusOf=(i,j)=>entry(i,'c'+j)?.value??0;
const gestureOf=(i,k)=>entry(i,'g'+k)?.value??0;
const totalOf=i=>skills.filter((_,j)=>statusOf(i,j)===2).length;
function progress(i){
 if(state.eleves[i].niv!=='D')return '<small>'+levels[state.eleves[i].niv]+'</small>';let count=totalOf(i);
 return `<span class="progress" aria-label="${count} ${count===1?'compétence acquise':'compétences acquises'} sur 10"><span class="marks">${skills.map((_,j)=>'<i class="'+['manque','part','full',''][etatCase(i,j)]+'"></i>').join('')}</span><small>${count}/10</small></span>`
}
const stamp=d=>new Date(d+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'});
const rates=['Non acquise','Partiellement acquise','Acquise'];
function profile(i){if(role===true)return;if(box.open)closeBox();backPage=page;page='Élèves';dossier=i;focusOnly=false;openSkills.clear();render(true)
}
function markSkill(i,j,v,confirmed=false){
 if(role||dossier!==i||v===etatCase(i,j))return;
 let previous=statusOf(i,j);
 if(entry(i,'c'+j)?.date>today()){notice('Une évaluation plus récente est déjà enregistrée.');return}
 if(v===1&&!subset(j).some(k=>gestureOf(i,k)>0)){
  openSkills.add(j);render();notice('Notez d’abord un geste partiellement acquis ou acquis.');return
 }
 if(previous===2&&!confirmed){
  modal('Revoir la validation ?',`<div class="stack"><p>${people[i]} · ${skills[j]}</p><p>La compétence passera à « ${rates[v]} ». Les gestes déjà acquis seront conservés.</p><button class="secondary" onclick="closeBox();markSkill(${i},${j},${v},true)">Confirmer la modification</button><button class="subtle" onclick="closeBox()">Annuler</button></div>`);return
 }
 return setMark(i,j,v,false)}
function rateFromFile(i,k,v){if(!role&&dossier===i)return setMark(i,k,v,true)}
function gradesUI(i,j,isGesture=false){
 let labels=isGesture?gradeNames:rates, current=isGesture?gestureOf(i,j):etatCase(i,j);
 return `<div class="grade ${isGesture?'':'noteCompetence'}" role="group" aria-label="${esc(isGesture?gestures[j][2]:skills[j])}">${labels.map((t,v)=>`<button class="${isGesture?'':'niveau'+v}" aria-pressed="${current===v}" onclick="${isGesture?'rateFromFile':'markSkill'}(${i},${j},${v})">${isGesture?'':pastille(v)}${t}</button>`).join('')}</div>`
}
const badge=v=>`<span class="detailEtat niveau${v}">${pastille(v)}${libellesEtat[v]}</span>`;
function skillRow(i,j){
 let c=entry(i,'c'+j),list=subset(j),expanded=openSkills.has(j),done=list.filter(k=>gestureOf(i,k)===2).length;
 return `<article class="criterion ${tableau&&cibleGrille===j?'cibleN1':''}" tabindex="-1" id="skill-${j}"><div class="between"><h3>${skills[j]}</h3>${role||etatCase(i,j)===3?badge(etatCase(i,j)):''}</div>
 ${!role?gradesUI(i,j):''}
 <div class="between wrapline"><button class="link detailToggle" aria-expanded="${expanded}" onclick="openSkills.has(${j})?openSkills.delete(${j}):openSkills.add(${j});render()">${icon('down',17)} Gestes · ${done}/${list.length}</button>
 ${c?`<small>${stamp(c.date)} · ${esc(c.author)}</small>`:''}</div>
 ${expanded?`<div class="breakdown">${list.map(k=>`<div class="stack sm"><div class="row"><span class="grow">${gestures[k][2]}</span>${previewButton(gestures[k][3])}</div>${!role?gradesUI(i,k,true):`<small>${gradeNames[gestureOf(i,k)]}</small>`}</div>`).join('')}
 ${!role&&done===list.length&&statusOf(i,j)!==2?`<button class="secondary wide" onclick="markSkill(${i},${j},2)">Valider la compétence</button>`:''}</div>`:''}</article>`
}
function historyUI(i){
 let changes=(s.changes||[]).filter(x=>i==null||x.i===i);
 return `<div class="stack sm"><h3>Dernières modifications</h3>${changes.slice(0,6).map(x=>{
 let g=x.key[0]==='g',j=+x.key.slice(1);return `<div class="trace"><b>${i==null?people[x.i]+' · ':''}${g?gestures[j][2]:skills[j]}</b><p>${(g?gradeNames:rates)[x.value]}</p><small>${stamp(x.date)} · ${esc(x.author)} · ${x.source}</small></div>`}).join('')||'<p class="sub">Aucune modification dans cet essai.</p>'}</div>`
}
function fileView(i){
 let left=10-totalOf(i);
 return `<div class="between"><button class="link" onclick="retourTableau()">${tableau?'Retour au tableau':backPage==='Élèves'?'Mes élèves':backPage}</button><span class="sub">${role?'Lecture seule':'Suivi individuel · N1'}</span></div>
 <div class="between identity wrapline"><div class="row">${avatar(i)}<div><h1>${people[i]}</h1>${progress(i)}</div></div>
 ${!role?`<button class="subtle" onclick="pick(${i});notice('Palanquée mise à jour')">${icon(s.ids.includes(i)?'check':'plus',17)}${s.ids.includes(i)?'Retirer de la palanquée':'Ajouter à la palanquée'}</button>`:''}</div>
 <div class="grid"><section class="panel"><div class="between wrapline"><h2>Compétences N1</h2><button class="chip ${focusOnly?'active':''}" aria-pressed="${focusOnly}" onclick="focusOnly=!focusOnly;render()">À valider · ${left}</button></div>
 <p class="help">${role?'Consultez la progression et les gestes.':'Chaque choix est enregistré dans le club. Ouvrez « Gestes » pour noter le détail.'}</p>
 ${skills.map((_,j)=>j).sort((a,b)=>tableau?Number(b===cibleGrille)-Number(a===cibleGrille):0).map(j=>!focusOnly||statusOf(i,j)!==2?skillRow(i,j):'').join('')||'<p class="hint">Les dix compétences sont acquises.</p>'}</section>
 <aside class="panel stack"><div class="hint"><b>Dernière note du moniteur</b><p>${esc(lastNote(i))}</p></div>${historyUI(i)}</aside></div>`
}


const filterNames=['Tous les élèves','À 1 ou 2 validations','10 compétences acquises'];
function fits(i,f){let n=totalOf(i);return f===0|| (f===1?n>=8&&n<10:n===10)}
function dashboard(){
 let ids=indices();
 return title('Suivi du club','Administration · Données du club')+`<div class="reports">${filterNames.map((x,j)=>`<button aria-pressed="${j===adminFilter}" onclick="adminFilter=${j};render()" class="panel"><strong>${ids.filter(i=>fits(i,j)).length}</strong>${x}</button>`).join('')}</div>
 <div class="grid"><section class="panel stack"><h2>${filterNames[adminFilter]}</h2>${ids.filter(i=>fits(i,adminFilter)).sort((a,b)=>totalOf(b)-totalOf(a)).map(i=>`<button class="pick" onclick="profile(${i})">${avatar(i)}<span class="grow"><b>${people[i]}</b>${progress(i)}</span>${icon('eye')}</button>`).join('')||'<p class="sub">Aucun dossier dans cette sélection.</p>'}</section>
 <aside class="panel stack">${adminTools()}<hr><h2>Sorties du club</h2><p>${s.programmes?.length?(s.programmes.length===1?'1 programme enregistré':s.programmes.length+' programmes enregistrés'):'Aucun programme enregistré'}</p><button class="secondary" onclick="go('Programme')">Voir les programmes</button>${historyUI()}</aside></div>`
}
