// Adaptateur V6 : les index de présentation ne traversent jamais la frontière du carnet élève.
let activeClub='lpc',mon=null,version=0,busy=false,archives=false,tableau=false,carnetMode=false,loaded=false;
const scope=()=>[modeleLocal.modeLocal?'mb-labo-fb-1':'mb-v63-'+modeleLocal.projectId,activeClub,mon,roleName()].join(':');
const who=v=>v===true?'eleve':v==='admin'?'admin':'moniteur';
const indices=()=>state.eleves.flatMap((e,i)=>(page==='Élèves'&&archives?e.archive:!e.archive)?[i]:[]);
const selectedMon=()=>state.moniteurs?.[mon];
const studentId=i=>state.eleves[i].id;
const indexOfId=id=>state.eleves.findIndex(e=>e.id===id);
const sessionIndex=(i,j)=>i+'-'+j;
const sessionFields=['step','ids','ex','ratings','notes','time','date','place','plan','planPrefs','mode','ticket'];
function loadLocal(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function save(){
 if(controleV6||!loaded)return true;
 if(role===true){try{localStorage.setItem(scope(),JSON.stringify({fav:s.fav,last:s.last}))}catch{}return true;}
 try{
  const k=scope(),draft=Object.fromEntries(sessionFields.map(field=>[field,s[field]]));
  draft.names=state.eleves.map(e=>e.id);
  localStorage.setItem(k+':day:'+s.date,JSON.stringify(draft));
  localStorage.setItem(k,JSON.stringify({date:s.date,fav:s.fav,last:s.last,outDraft:s.outDraft}));
  return true;
 }catch{notice('Brouillon non conservé sur cet appareil. Gardez cette page ouverte.');return false}
}
function switchDraft(date){
 const prefs=loadLocal(scope())||{},prev=loadLocal(scope()+':day:'+date);
 const empty={...fresh(),date,ids:[],ex:[],step:1};
 if(prev&&prev.date===date){
  const before=prev.names||[],ref=i=>indexOfId(before[i]);
  Object.assign(empty,prev,{ids:prev.ids.map(ref).filter(i=>i>=0&&!state.eleves[i].archive),ratings:{},notes:{}});
  if(empty.plan&&prev.ids.some(i=>ref(i)!==i))empty.plan=null;
  for(const [i,t] of Object.entries(prev.notes))if(ref(i)>=0)empty.notes[ref(i)]=t;
  for(const [key,r] of Object.entries(prev.ratings)){
    const [i,j]=key.split('-');if(ref(i)>=0)empty.ratings[sessionIndex(ref(i),j)]=r;
  }
 }else if(!prefs.date&&role===false){
  empty.ids=[];empty.ex=[];
 }
 s={...empty,fav:prefs.fav||[],last:prefs.last??null,outDraft:prefs.outDraft};
 if(!s.ids.length)s.step=1;
 student=s.ids[0];project();
}
function changeDay(date,time,place){
 if(date!==s.date){if(!save())return;switchDraft(date);notice('Brouillon du '+dateStr(date))}
 Object.assign(s,{date,time,place});closeBox();render()
}
function project(){
 people=state.eleves.map(e=>esc(e.nom));past=state.eleves.map(e=>e.derniere);
 s.files={};
 state.eleves.forEach((e,i)=>{
  let f=s.files[i]={};
  state.comps.forEach((cid,j)=>{let c=e.comp[cid];if(c)f['c'+j]={value:c.n,date:c.d,author:state.moniteurs?.[c.m]?.nom||'Moniteur'}});
  gestures.forEach(([,ref],k)=>{const g=e.gestes[ref];if(g)f['g'+k]={value:g.n,date:g.d}});
 });
 s.changes=(state.changements||[]).filter(x=>x.geste?gestures.some(g=>g[1]===x.ref):state.comps.includes(x.ref)).map(x=>({...x,author:state.moniteurs[x.mon]?.nom,i:indexOfId(x.id),key:x.geste?'g'+gestures.findIndex(g=>g[1]===x.ref):'c'+state.comps.indexOf(x.ref)}));
 s.programmes=state.programmes||[];
 s.log=(state.seances||[]).map(l=>{
   const ids=l.ids.map(indexOfId),ratings={},notes={};
   ids.forEach((i,k)=>{notes[i]=l.notes[l.ids[k]];for(let j of l.ex)ratings[sessionIndex(i,j)]=l.ratings[sessionIndex(l.ids[k],j)]});
   return {...l,ids,ratings,notes};
 });
 s.ids=s.ids.filter(i=>state.eleves[i]&&!state.eleves[i].archive);
 if(!s.ids.length)s.step=1;
 if(!s.ids.includes(student))student=s.ids[0];
}
function contextBar(){
 $('#contexte').innerHTML=`<button class="switch" onclick="account()">${icon('Club',16)} ${esc(state.nom)} · ${roleName()} ${icon('down',15)}</button>
 
 <button class="sync" onclick="reloadData()" title="Actualiser les données" aria-label="Actualiser les données">${icon('reset',16)} <span class="desktop">Actualiser</span></button>`;
}
function showError(message){
 if(box.open){let b=$('#failure');if(!b){b=document.createElement('p');b.id='failure';b.setAttribute('role','alert');box.querySelector('.modalHead').after(b)}
 b.textContent=message;b.scrollIntoView({block:'nearest'});}
 else notice(message);
}
async function request(action,club=activeClub,vue=role){
 if(controleV6&&action.op!=='lire')throw Error('Contrôle en lecture seule. Aucune saisie enregistrée.');
 if(!pont)throw Error('Connectez-vous au club.');
 return pont.request({...action,club,role:who(vue),mon,version});
}
function block(on){
 busy=on;document.body.classList.toggle('waiting',on);
 app.inert=on;document.querySelector('header').inert=on;box.inert=on;
}
function failure(err){
 if(err.code==='permission-denied')return 'Accès refusé pour ce profil. Vérifiez le club.';
 if(err.code==='unavailable'||err.code==='deadline-exceeded'||err.code==='aborted')return 'Connexion interrompue. Vérifiez le carnet avant de réessayer.';
 return err instanceof TypeError||err instanceof SyntaxError?'Connexion interrompue. Vérifiez le carnet avant de réessayer.':err.message}
async function openClub(club='lpc',vue=false,actorId=null){
 if(busy)return;
 if(loaded&&!save())return;
 block(true);
 try{
  const d=await request({op:'lire'},club,vue);
  activeClub=club;role=vue;state=d.data;version=d.version;
  mon=acces.choisirMoniteur(state.moniteurs,actorId);
  if(role!==true&&!mon)return identifier();
  loaded=true;archives=false;adminFilter=0;page=tabs()[0];carnetMode=false;
  document.body.classList.remove('locked');
  switchDraft(role===true?today():loadLocal(scope())?.date||today());
  go(page);
 }catch(e){
  if(!loaded)app.innerHTML=`<section class="panel stack"><h2>Ouverture du club interrompue</h2><p>${esc(failure(e))}</p><button class="btn" onclick="location.reload()">Réessayer</button><button class="subtle" onclick="deconnexion()">Se déconnecter</button></section>`;
  else showError(failure(e));
 }finally{block(false)}
}
async function reloadData(){
 if(busy)return;
 block(true);
 try{
  const r=await request({op:'lire'});version=r.version;state=r.data;
  if(state.moniteurs&&!selectedMon()?.actif)return identifier();
  switchDraft(s.date);go(tabs().includes(page)?page:tabs()[0]);notice('Données du club actualisées');
 }catch(e){showError(failure(e))}finally{block(false)}
}
async function mutate(op){
 if(busy||role===true)return false;
 block(true);
 try{
   const r=await request(op);
   state=r.data;version=r.version;project();if(r.avertissement)pendingWarning=r.avertissement;
   return true;
 }catch(e){showError(failure(e));return false}finally{block(false)}
}
async function setMark(i,j,n,g){
 if(role||dossier!==i||busy)return;
 if(await mutate({op:g?'geste':'competence',ref:g?gestures[j][1]:state.comps[j],value:n,id:studentId(i),date:today()})){
   render();notice((g?gestures[j][2]+' · '+gradeNames[n]:state.eleves[i].nom+' · '+rates[n]+' · '+totalOf(i)+'/10'));
 }
}
async function commitSession(){
 const ratings={},notes={};
 for(let i of s.ids){
  notes[studentId(i)]=s.notes[i]||'';
  s.ex.forEach(j=>ratings[sessionIndex(studentId(i),j)]=s.ratings[sessionIndex(i,j)]);
 }
 if(busy)return;
 s.ticket??='b'+crypto.randomUUID().replaceAll('-','');
 if(!save()){showError('Impossible de conserver la référence du débrief. Libérez de l’espace avant de confirmer.');return}
 if(await mutate({op:'seance',ticket:s.ticket,ids:s.ids.map(studentId),date:s.date,ex:s.ex,ratings,notes,time:s.time,place:s.place,outline:validPlan()?planText(s.plan,s.time):''})){
  Object.assign(s,{ids:[],ex:[],ratings:{},notes:{},plan:null,ticket:null,step:1});carnetMode=false;go('Carnet');notice(pendingWarning||'Séance enregistrée dans le carnet');pendingWarning=''
 }
}
function changeInstructor(id){return openClub(activeClub,role,id)}
function account(){
 if(!loaded)return;
 modal('Mon compte',`<div class="stack"><p>${esc(state.nom)} · ${roleName()}</p>
 ${role===true?'<p>Le code partagé donne accès aux leçons uniquement.</p>':'<label class="label">Encadrant<select onchange="changeInstructor(this.value)">'+optionsMon(mon)+'</select></label>'}
 ${window.monibulleInstallation?.bouton() || ''}
 <p class="sub">Les brouillons et les programmes sont conservés sur cet appareil. Les évaluations validées et les sorties sont partagées avec le club.</p>
 ${role===false?'<button class="subtle" onclick="reset()">Effacer le brouillon de séance</button>':''}
 <button class="btn" onclick="deconnexion()">Se déconnecter</button></div>`);
}
function reset(){
 modal('Effacer ce brouillon ?',`<div class="stack"><p>Seule la sélection du ${dateStr(s.date)} et les notes non validées de cette séance seront effacées.</p><button class="btn" onclick="Object.assign(s,{ids:[],ratings:{},notes:{},plan:null,ex:[],step:1});go('Séance')">Effacer le brouillon</button><button class="subtle" onclick="closeBox()">Annuler</button></div>`);
}
const optionsMon=v=>Object.entries(state.moniteurs).filter(([id,m])=>m.actif||id===v).map(([id,m])=>`<option value="${id}" ${v===id?'selected':''}>${esc(m.nom)}</option>`).join('');
const levels={D:'Débutant · préparation N1',N1:'Niveau 1',N2:'Niveau 2',N3:'Niveau 3'};
const input=(label,k,val='',max=60)=>`<label class="label">${label}<input required maxlength="${max}" name="${k}" value="${esc(val)}"></label>`;
const submit=t=>`<button class="btn" type="submit">${icon('check')}${t}</button>`;
const addStudent=()=>'<button class="secondary" onclick="studentForm()">'+icon('plus',18)+'Ajouter un élève</button>';
function studentTools(){return `<div class="actions collection"><button class="chip active" onclick="archives=false;render()">${archives?'Revenir aux actifs':'Liste'}</button><button class="chip" onclick="vueGrille()">Tableau des compétences</button>${role==='admin'?`<button class="chip ${archives?'active':''}" onclick="archives=!archives;render()">Archives (${state.eleves.filter(e=>e.archive).length})</button>`:''}</div>`}
function studentForm(i){
 const e=state.eleves[i],n=e?.niv||'D';
 modal(e?'Modifier le dossier':'Ajouter un élève',`<form class="stack" onsubmit="studentSubmit(event,${i})"><p class="sub">Vérifiez le nom et le niveau avant d’enregistrer.</p>
 ${input('Prénom et initiale','nom',e?.nom)}
 <label class="label">Niveau actuel<select name="niv">${Object.entries(levels).map(([k,t])=>`<option value="${k}" ${k===n?'selected':''}>${t}</option>`).join('')}</select></label>
 ${e?`<label class="label">Moniteur référent<select name="ref">${optionsMon(e.ref)}</select></label><label class="row"><input type="checkbox" name="archive" ${e.archive?'checked':''}> Dossier archivé</label>`:''}
 ${submit(e?'Enregistrer':'Ajouter')}</form>`)
}
async function studentSubmit(ev,i){
 ev.preventDefault();const f=Object.fromEntries(new FormData(ev.target));
 if(await mutate({...f,op:i==null?'inscrire':'fiche',id:i==null?undefined:studentId(i),archive:!!f.archive})){
  closeBox();archives=!!f.archive;render();notice(i==null?'Élève ajouté':'Dossier mis à jour');
 }
}
function ficheVue(i){
 const e=state.eleves[i];
 const tools=`<section class="panel ficheTools"><div><b>${levels[e.niv]}</b><p class="sub">Référent · ${esc(state.moniteurs[e.ref]?.nom||'À définir')}${e.archive?' · Archivé':''}</p></div><div class="actions">
 ${role==='admin'?`<button class="subtle" onclick="studentForm(${i})">Modifier la fiche</button>`:''}
 ${e.niv==='D'?`<button class="subtle" onclick="download('fiche',${i})">Télécharger la fiche</button>`:''}</div></section>`;
 if(e.niv!=='D')return `<button class="link" onclick="retourTableau()">${backArrow} ${tableau?'Retour au tableau':'Élèves'}</button><h1>${people[i]}</h1>${tools}<section class="panel stack"><p>Les plongeurs déjà diplômés participent aux sorties sans évaluation de la grille N1.</p><button class="secondary" onclick="go('Programme')">Programme</button></section>`;
 return fileView(i).replace('<div class="grid">',tools+'<div class="grid">');
}
function adminTools(){
 return `<h2>Gestion du club</h2><button class="secondary" onclick="clubForm()">Réglages et encadrants</button><button class="subtle" onclick="download('json')">Exporter le club (JSON)</button><button class="subtle" onclick="download('csv')">Tableau des compétences (CSV)</button><button class="subtle" onclick="carnetMode=true;go('Carnet')">Consulter les sorties</button>`
}
function clubForm(){
 modal('Réglages du club',`<form class="stack" onsubmit="adminSubmit(event,'config')">${input('Nom du club','nom',state.nom,35)}${input('Groupe','groupe',state.groupe)}${submit('Enregistrer')}</form><hr><div class="stack"><h3>Encadrants</h3>${Object.entries(state.moniteurs).map(([id,m])=>`<button class="pick" onclick="instructor('${id}')"><b class="grow">${esc(m.nom)}</b>${m.niveau}${m.actif?'':' · Inactif'}${icon('edit',17)}</button>`).join('')}<button class="secondary" onclick="instructor()">Ajouter un encadrant</button></div>`)
}
function instructor(id=''){
 const e=state.moniteurs[id];
 modal('Encadrant',`<form class="stack" onsubmit="adminSubmit(event,'encadrant','${id}')">${input('Nom','nom',e?.nom)}
 <label class="label">Qualification<select name="niveau">${['E1','E2','E3','E4'].map(n=>`<option ${n===e?.niveau?'selected':''}>${n}</option>`).join('')}</select></label>
 <label class="row"><input type="checkbox" name="actif" ${e?.actif!==false?'checked':''}> En activité</label>${submit('Enregistrer')}</form>`)
}
async function adminSubmit(ev,op,id){
 ev.preventDefault();const f=Object.fromEntries(new FormData(ev.target));
 if(await mutate({...f,id,op,actif:!!f.actif})){closeBox();if(!loaded)return openClub(activeClub,role);render();notice('Modifications enregistrées')}
}
async function download(format,i){
 try{
 const {content}=await request({op:'export',format,id:i==null?undefined:studentId(i)});
 const a=document.createElement('a'),ext=format==='fiche'?'html':format;
 a.download='Monibulle-'+activeClub+'-'+today()+'.'+ext;
 a.href=URL.createObjectURL(new Blob([content],{type:({json:'application/json',csv:'text/csv',html:'text/html'})[ext]+';charset=utf-8'}));
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 if(format==='json'){let c=JSON.parse(content);notice('Export · Élèves '+c.eleves.length+' · Moniteurs '+c.moniteurs.length+' · Sorties '+c.sorties.length)}
 }catch(e){showError(failure(e))}
}
function bookTabs(){
 return `<div class="actions collection">${role?'':`<button class="chip ${carnetMode?'':'active'}" onclick="carnetMode=false;render()">Débriefs · ${s.log.length}</button>`}<button class="chip ${carnetMode?'active':''}" onclick="carnetMode=true;render()">Sorties · ${Object.keys(state.sorties).length}</button><button class="secondary" onclick="sortieEditor()">Ajouter une sortie</button></div>`
}
function sortieList(){
 return `<div class="grid"><section class="stack">${Object.entries(state.sorties).sort((a,b)=>b[1].date.localeCompare(a[1].date)).map(([id,o])=>`<article class="panel stack"><p class="kicker">${stamp(o.date)}</p><h2>${esc(o.lieu)}</h2><p class="sub">Avec ${esc(o.monNom)} · ${o.parts.length} participant(s)</p><p class="preserve">${esc(o.fait)}</p>
 <div class="actions">${o.parts.map(p=>`<span class="chip">${esc(p.nom)} ${p.niv==='D'?'':esc(p.niv)}</span>`).join('')}</div>
 ${role==='admin'||o.mon===mon?`<div class="actions"><button class="subtle" onclick="sortieEditor('${id}')">Modifier</button><button class="link danger" onclick="deleteTrip('${id}')">Supprimer</button></div>`:''}</article>`).join('')||'<article class="panel">Aucune sortie pour le moment.</article>'}</section>
 <aside class="panel stack"><h2>Préparer une sortie</h2><p>Organisez les groupes et leurs exercices dans Programme. Au retour, ajoutez ici ce qui a été fait.</p><button class="secondary" onclick="go('Programme')">Voir les programmes</button></aside></div>`
}
let origine=null;
function sortieEditor(id=''){
 origine=state.sorties[id]||null;
 modal(id?'Modifier la sortie':'Ajouter une sortie',`<form class="stack" onsubmit="sortieSave(event,'${id}')">
 <label class="label">Date<input name="date" type="date" required max="${today()}" value="${origine?.date||today()}"></label>
 ${input('Lieu','lieu',origine?.lieu,80)}
 <label class="label">Participants · un par ligne<textarea rows="4" name="parts" placeholder="Prénom et initiale, niveau">${esc((origine?.parts||[]).map(t=>[t.nom,t.niv].filter(Boolean).join(', ')).join('\n'))}</textarea></label>
 <select aria-label="Ajouter un participant" onchange="addPerson(this)"><option value="">Ajouter depuis le club</option>${indices().map(i=>`<option value="${i}">${people[i]}</option>`).join('')}</select>
 <label class="label">Compte rendu<textarea name="fait" rows="4" required maxlength="6000">${esc(origine?.fait)}</textarea></label>
 ${submit('Enregistrer la sortie')}</form>`)
}
function addPerson(el){
 if(el.value==='')return;const e=state.eleves[+el.value],ta=el.form.elements.parts;
 ta.value=[ta.value.trim(),e.nom+', '+e.niv].filter(Boolean).join('\n');el.value='';
}
async function sortieSave(ev,id){
 ev.preventDefault();const f=Object.fromEntries(new FormData(ev.target));
 const parts=f.parts.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{
 const x=l.match(/^(.*),\s*(D|N[123])$/i);
 return x?{nom:x[1],niv:x[2].toUpperCase()}:{nom:l,niv:''}
 });
 if(await mutate({...f,op:'sortie',id,origine,parts})){closeBox();carnetMode=true;render(true);notice('Sortie enregistrée')}
}
function deleteTrip(id){
 modal('Supprimer cette sortie ?',`<div class="stack"><p>${esc(state.sorties[id].lieu)} · ${stamp(state.sorties[id].date)}</p><button class="subtle" onclick="closeBox()">Annuler</button><button class="secondary danger" onclick="removeTrip('${id}')">Supprimer de la préproduction</button></div>`)
}
async function removeTrip(id){if(await mutate({op:'supprimer',id})){closeBox();render();notice('Sortie supprimée')}}

let acces,pont,servicesLocaux,modeleLocal,creerPont,pendingWarning='';
async function deconnexion(){
 if(busy)return;
 if(loaded)save();
 loaded=false;
 if(box.open)closeBox();
 document.body.classList.add('locked');app.textContent='Déconnexion…';
 await servicesLocaux.auth.signOut();
 location.reload();
}
function identifier(){
 loaded=false;mon=null;dossier=null;
 if(box.open)closeBox();
 document.body.classList.add('locked');
 const liste=Object.entries(state.moniteurs||{}).filter(([,m])=>m.actif!==false);
 const choix=liste.map(([id,m])=>`<button class="secondary" onclick="changeInstructor('${id}')">${esc(m.nom)} · ${esc(m.niveau||'Club')}</button>`).join('');
 app.innerHTML=`<section class="panel stack entree"><div class="kicker">${esc(state.nom)} · ${roleName()}</div>
 <h1>${liste.length?'Qui êtes-vous ?':'Aucun encadrant actif'}</h1>
 ${choix||(!role?'<p>Contactez l’administrateur du club pour activer votre profil.</p>':'<p>Réactivez une fiche ou ajoutez le premier encadrant.</p>'+Object.entries(state.moniteurs).map(([id,m])=>`<button class="secondary" onclick="instructor('${id}')">${esc(m.nom)} · Réactiver</button>`).join('')+'<button class="btn" onclick="instructor()">Ajouter un encadrant</button>')}
 <button class="subtle" onclick="deconnexion()">Se déconnecter</button></section>`;
}
function entree(){
 if(controleV6){app.textContent='Connectez-vous sur la page principale de Monibulle puis revenez ici.';return;}
 const club=lienClubV6||dernierClub();
 app.innerHTML=`<form class="panel stack entree" onsubmit="connexion(event)">
 <div class="kicker">Monibulle · Plongée</div><h1>Connexion au club</h1>
 <label class="label">Club<select name="club" onchange="aideCode()"><option value="lpc">LPC</option><option value="svp" ${club==='svp'?'selected':''}>SVP</option></select></label>
 <label class="label">Code du club<input name="code" type="password" maxlength="128" autocomplete="current-password" autocapitalize="none" required></label>
 <button class="btn" type="submit">Se connecter</button><div id="retour" role="alert"></div>
 <p class="sub">Utilisez le code remis par votre club.</p><div id="aideCode"></div>
 ${window.monibulleInstallation?.bouton() || ''}</form>`;
 aideCode();
}
function aideCode(){
 const f=app.querySelector('form');f.elements.code.value='';
}
async function connexion(e){
 e.preventDefault();if(busy)return;
 const f=e.currentTarget,club=f.elements.club.value;
 block(true);
 try{
  await acces.ouvrirParCode(servicesLocaux.auth,club,f.elements.code.value);
  preparerSession(club);
 }catch(e){$('#retour').textContent=e.message;return}
 finally{f.elements.code.value='';block(false)}
 await openClub(club,pont.role==='eleve'?true:pont.role==='admin'?'admin':false);
}
async function demarrer(){
 try{
  acces=await import('./acces.mjs');
  modeleLocal=await import('./local.mjs');
  creerPont=(await import('./passerelle.mjs')).passerelle;
  servicesLocaux=modeleLocal.services(firebase);
  const auth=servicesLocaux.auth;
  const user=await new Promise((ok,ko)=>{const stop=auth.onAuthStateChanged(u=>{stop();ok(u)},ko)});
  if(user){
   const match=/^(admin|moniteurs|eleves)\.(lpc|svp)@monibulle-app\.firebaseapp\.com$/.exec(user.email||'');
   if(match&&(!lienClubV6||lienClubV6===match[2])){
    preparerSession(match[2]);
    return await openClub(match[2],pont.role==='eleve'?true:pont.role==='admin'?'admin':false);
   }
   if(!lienClubV6&&user.email==='plateforme@monibulle-app.firebaseapp.com')return location.replace('/gestion.html?club=monibulle');
  }
  entree();
 }catch(e){app.textContent='Connexion indisponible. Actualisez la page ou vérifiez votre connexion.'}
}
function dernierClub(){try{return localStorage.getItem('monibulle-club')}catch{return null}}
function preparerSession(club){
 const auth=servicesLocaux.auth,uid=auth.currentUser.uid;
 pont=creerPont(servicesLocaux,localStorage);
 try{localStorage.setItem('monibulle-club',club)}catch{}
 auth.onAuthStateChanged(u=>{if(!u||u.uid!==uid){loaded=false;document.body.classList.add('locked');app.textContent='Session terminée.';location.reload()}});
}
demarrer();
