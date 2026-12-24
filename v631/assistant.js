// Le déroulé local reste disponible indépendamment du relais du club.
let displaying=false, runNumber=0;
const spark='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" width="21" height="21" aria-hidden="true"><path d="M10 4Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 4ZM19 2V8M16 5H22"/></svg>';
const styleNames=['Découverte','Perfectionnement','Maîtrise'];
const styleTips=['Montrer le geste en entier puis isoler le premier temps. Demander à chacun de le reformuler avant un essai accompagné.','Repartir du dernier essai et choisir une seule correction par élève. Comparer les deux passages.','Faire annoncer les critères de réussite, observer le geste complet et demander une autoévaluation avant le retour du moniteur.'];
const coaching=['Accueillir les appréhensions et convenir d’un premier essai simple, sans pression de réussite.','Décomposer le passage difficile. Montrer à nouveau le point à reprendre, puis laisser l’élève le reformuler.','Ralentir la démonstration et marquer chaque temps. Vérifier la compréhension avant d’enchaîner.','Demander à l’élève de commenter sa réalisation et d’identifier un point à améliorer.','Faire découvrir un seul repère à la fois et le faire décrire par l’élève.'];
const planKey=()=>JSON.stringify([s.ids,s.ex,s.date,s.time,s.place,s.ids.map(lastNote)]);
const validPlan=()=>!!s.plan&&s.plan.key===planKey();
const openPlan=()=>{if(box.open)closeBox();if(!validPlan())return configure();displaying=true;render(true)};
function leavePlan(){displaying=false;render(true)}
function mainAction(){return `<button class="btn wide" ${s.ex.length&&s.ids.length?'':'disabled'} onclick="openPlan()">${spark}${validPlan()?'Relire ma séance':'Préparer avec l’assistant'}</button>`}
function instructions(){return `<div class="build-card"><h3>${spark} Assistant de séance</h3><p class="help">${validPlan()?'Votre déroulé de '+s.plan.duration+' min est prêt.':s.ex.length?'Adaptez le déroulé aux élèves, aux gestes et au temps disponible.':'Choisissez au moins un geste.'}</p>${mainAction()}${validPlan()?'<button class="link wide" onclick="configure()">Modifier les paramètres</button>':''}</div>`}
function configure(){
 if(!s.ex.length||!s.ids.length)return;
 let p=s.planPrefs||{duration:45,stage:0,depth:'',goal:''};
 if(s.place!==p.place)p={...p,depth:''};
 modal('Assistant de séance',`<form id="planForm" onsubmit="makePlan(event)">
 <p class="sub">${s.ids.length} élève${s.ids.length>1?'s':''} · ${s.ex.map(i=>esc(films[i].t)).join(' · ')}</p>
 <div class="fields"><label class="label">Lieu<select name="place" onchange="this.form.elements.depth.value='';this.form.elements.fond.value='';document.getElementById('fondFosse').hidden=this.value!=='Fosse'">${['Piscine','Fosse','Mer','Lac'].map(v=>'<option '+(s.place===v?'selected':'')+'>'+v+'</option>').join('')}</select></label>
 <label class="label">Durée totale (min)<input type="number" inputmode="numeric" name="duration" value="${p.duration}" min="1" max="300" required></label></div>
 <div class="fields"><label class="label">Progression<select name="stage">${styleNames.map((t,i)=>'<option value="'+i+'" '+(i===p.stage?'selected':'')+'>'+t+'</option>').join('')}</select></label>
 <label class="label">Profondeur max. (m)<input name="depth" type="number" inputmode="decimal" step="0.1" min="0" placeholder="À préciser" value="${esc(p.depth)}"></label></div>
 <label class="label" id="fondFosse" ${s.place==='Fosse'?'':'hidden'}>Fond de la fosse<select name="fond"><option value="">À préciser</option><option value="6" ${p.fond==='6'?'selected':''}>6 m au plus</option><option value="plus" ${p.fond==='plus'?'selected':''}>Plus de 6 m</option></select></label>
 <label class="label">Priorité du moniteur<textarea name="goal" maxlength="300" placeholder="Ex. Rassurer Inès et reprendre la respiration.">${esc(p.goal)}</textarea></label>
 <div class="noticeAI">Le déroulé est préparé sur cet appareil. ${modeleLocal.origineIA?'Vous pourrez demander une seconde proposition à l’IA après avoir relu les informations transmises.':'Le relais distant est désactivé en local.'}</div>
 <p role="status" id="planStatus"></p><button id="submitPlan" class="btn">${spark} Générer la séance</button>
 </form>`);
}
function profileScore(text){
 let counts=new Map();
 for(const w of text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z]+/g)||[]){
  let z=' '+w+' ';
  for(let n=3;n<=5;n++){
   for(let q=0;q<Math.max(z.length-n+1,1);q++){let g=z.slice(q,q+n);if(Object.hasOwn(vocabulary,g))counts.set(g,1+(counts.get(g)||0))}
   if(n>=z.length)break;
  }
 }
 let score=bias.slice(),v=[...counts].map(([g,k])=>[vocabulary[g],vocabulary[g][0]*k]),l=Math.hypot(...v.map(x=>x[1]))||1;
 for(let [row,c] of v)for(let i=0;i<score.length;i++)score[i]+=row[i+1]*c/l;
 const ex=score.map(Math.exp),peak=Math.max(...ex);return peak/ex.reduce((a,b)=>a+b,0)>.42?ex.indexOf(peak):-1
}
function ordered(selected){
 const seen=new Set(),result=[];
 function visit(i){if(seen.has(i))return;seen.add(i);for(let j of selected)if(topics[i].prev.includes(topics[j].id))visit(j);result.push(i)}
 for(let i of selected)visit(i);return result
}
function allocate(total,weights){
 const sum=weights.reduce((a,b)=>a+b,0),raw=weights.map(w=>1+(total-weights.length)*w/sum),res=raw.map(Math.floor);
 const order=raw.map((_,i)=>i).sort((a,b)=>(raw[b]-res[b])-(raw[a]-res[a]));
 for(let i=0,left=total-res.reduce((a,b)=>a+b);i<left;i++)res[order[i]]++;
 return res
}
function matchesWords(text,title){return (title.toLowerCase().match(/[a-zÀ-ÿ]{3,}/gi)||[]).filter(w=>!['une','les','des','par','sans','sur','avec','dans','pour','ton','tes','aux','son','ses'].includes(w)&&norm(text).includes(norm(w))).length}
function namedMatch(text,i){return norm(text).includes(norm(people[i].split(' ')[0]))}
function matchesTopic(text,j){
 const tokens=films[j].f.split('-').filter(t=>t.length>=4);
 return tokens.some(t=>norm(text).includes(norm(t).slice(0,7)))
}
function draft(p){
 const order=ordered(s.ex),goalStyle=profileScore(p.goal),points=s.ids.map(i=>{
 let last=lastNote(i),cat=profileScore(last.split(/[.!?]/).map(t=>t.trim()).filter(Boolean).at(-1)||last),own=namedMatch(p.goal,i),answer=own&&goalStyle!==-1?goalStyle:cat;
 const previous=latest(i),failed=order.find(j=>previous?.ratings[i+'-'+j]===0),review=order.find(j=>previous?.ratings[i+'-'+j]===1);
 const which=failed??review??order.find(j=>matchesTopic(last,j))??order[0];
 let tip=coaching[answer]||styleTips[p.stage];
 if(failed!==undefined)tip=coaching[1];if(which===5&&/dissociation|bouche.nez/i.test(last))tip='Revoir la dissociation bouche-nez avec le moniteur avant de travailler le vidage de masque.';
 return {i,which,tip,last,answer}
 });
 const start=Math.max(2,Math.round(p.duration*.12)),end=Math.max(2,Math.round(p.duration*.10)),available=p.duration-start-end;
 let minutes=allocate(available,order.map(j=>1+(matchesTopic(p.goal,j)?1.2:0)+points.filter(x=>x.which===j&&x.answer!==3).length*.4));
 const timeline=order.map((j,k)=>{
 const min=minutes[k],stages=allocate(min,[[3,5,2],[2,5,3],[2,4,4]][p.stage]);
 const focus=films[j].temps.map(([title],index)=>({title,score:matchesWords(p.goal+' '+points.filter(x=>x.which===j).map(x=>x.last).join(' '),title)})).sort((a,b)=>b.score-a.score)[0];
 return {j,min,stages,focus:focus.score>0?focus.title:''}
 });
 let req=[...new Set(order.flatMap(j=>topics[j].requires))];
 const context={Piscine:'Repérer les appuis disponibles, la zone de travail et la sortie du bassin.',Fosse:'Faire préciser la zone de travail autorisée et identifier les repères disponibles.',Mer:'Vérifier avec le directeur de plongée les conditions du jour, les points de regroupement et la sortie.',Lac:'Vérifier avec le directeur de plongée la visibilité, les repères et les conditions du jour.'}[p.place];
 const intro=styleTips[p.stage]+(goalStyle>=0&&!s.ids.some(i=>namedMatch(p.goal,i))?' '+coaching[goalStyle]:'');
 return {...p,start,end,timeline,points,req,context,intro,comment:'',engine:'Modèle local et fiches Monibulle'}
}
// Use the browser language model only when already available. No download or external service.
async function localBrief(p){
 if(!globalThis.LanguageModel)return '';
 const spec={expectedInputs:[{type:'text',languages:['fr']}],expectedOutputs:[{type:'text',languages:['fr']}]};
 if(await LanguageModel.availability(spec)!=='available')return '';
 let lm;try{
 lm=await LanguageModel.create(spec);
 const data={themes:p.timeline.map(t=>films[t.j].t),approche:p.intro,conseils:p.points.map(pt=>pt.tip)};
 const result=await lm.prompt('En français, rédige une courte introduction orale à dire aux élèves avec ces objectifs. Deux phrases, sans chiffres, sans titre, sans donnée personnelle, sans consigne technique ou de sécurité. Reprends seulement ces informations. '+JSON.stringify(data));
 return result&&result.length<540&&!/[0-9<>]/.test(result)?result.trim():''
 }finally{lm?.destroy()}
}
async function makePlan(e){
 e.preventDefault();const form=e.currentTarget,raw=Object.fromEntries(new FormData(form)),p={...raw,stage:+raw.stage,duration:+raw.duration,goal:raw.goal.trim()},status=$('#planStatus');
 if(p.duration<Math.max(10,Math.ceil(s.ex.length*4/.72)+2)){status.textContent='Ce créneau est trop court pour la répartition proposée. Augmentez la durée ou réduisez le nombre de gestes.';return}
 const run=++runNumber,plan=draft(p);form.querySelectorAll('input,textarea,select,button').forEach(n=>n.disabled=true);status.textContent='Préparation du déroulé…';
 const brief=await Promise.race([localBrief(plan).catch(()=>''),new Promise(resolve=>setTimeout(()=>resolve(''),7500))]);
 if(!form.isConnected||run!==runNumber)return;
 if(brief){plan.brief=brief;plan.engine+=' · Briefing rédigé par l’IA du navigateur'}
 s.place=p.place;s.planPrefs=p;s.plan={...plan,key:planKey()};s.step=2;openPlan();
}
function timing(p){
 const items=[{min:p.start,t:'Accueil et briefing',body:p.brief||p.intro},...p.timeline.map(({j,min,stages,focus})=>({min,j,stages,focus,t:films[j].t,body:topics[j].goal})),{min:p.end,t:'Retour et bilan',body:'Demander à chacun ce qui a fonctionné, ce qui reste difficile et le point à reprendre à la prochaine séance.'}];let n=0;
 return items.map(o=>{let offset=n;n+=o.min;return {...o,offset}})
}
function timeAt(m,base){let [h,t]=base.split(':').map(Number),n=h*60+t+m;return String(Math.floor(n/60)%24).padStart(2,'0')+' h '+String(n%60).padStart(2,'0')}
function blocks(o,p){
 const end=['Nommer le repère retenu et terminer sur une étape réussie.','Comparer les deux essais et identifier ce qui s’est amélioré.','Faire expliquer le résultat à chaque élève avant de donner un retour.'];
 const middle=['Essai accompagné, avec une seule consigne à la fois.','Essai puis reprise avec une correction ciblée.','Observation du geste complet selon les critères convenus.'];
 return ['Démonstration commentée et vérification de la compréhension.',middle[p.stage]+(o.focus?' Point à observer : « '+o.focus+' ».':''),end[p.stage]].map((t,i)=>o.stages[i]+' min · '+t)
}
function planText(p,time){
 return [p.place+' · '+p.duration+' min · '+styleNames[p.stage],p.goal,p.propositionIA?'Proposition IA à vérifier par le moniteur\n'+p.propositionIA:'',p.context,'Prérequis à vérifier avec le moniteur : '+(p.req.join(', ')||'selon les gestes choisis'),...timing(p).map(o=>timeAt(o.offset,time)+' • '+o.t+' — '+o.min+' min\n'+o.body+(o.j===undefined?'':'\n'+blocks(o,p).join('\n')+'\n'+films[o.j].temps.map(a=>a.join(' — ')).join('\n'))),...p.points.map(x=>people[x.i]+' — '+x.tip),p.comment,'Projet pédagogique à adapter par le moniteur selon les consignes du directeur de plongée.'].filter(Boolean).join('\n\n')
}
async function copyPlan(){let text=planText(s.plan,s.time);try{await navigator.clipboard.writeText(text);notice('Déroulé copié')}catch{modal('Copier le déroulé','<textarea readonly style="min-height:44vh">'+esc(text)+'</textarea>');box.querySelector('textarea').select()}}
function showPlan(){
 const p=s.plan,cta=`<button class="btn wide" onclick="displaying=false;s.mode=0;step(3)">${icon('clip')} Passer au débrief</button>`;
 return `<div class="between plan-nav"><button class="link" onclick="leavePlan()">${icon('edit',17)} Modifier les gestes</button><button class="link" onclick="voirDemande()">${modeleLocal.origineIA?'Proposer avec l’IA':'Aperçu IA'}</button><button class="link" onclick="configure()">${spark} Régénérer</button></div>
 <article class="panel plan-summary"><div class="kicker">${spark} Séance proposée · Niveau 1</div><h1>Votre déroulé de ${p.duration} min</h1>
 <p>${dateStr(s.date)} · ${timeAt(0,s.time)} – ${timeAt(p.duration,s.time)} · ${esc(p.place)} · ${styleNames[p.stage]}</p><p class="sub">${esc(p.engine)} · À adapter par le moniteur</p></article>
 <div class="grid"><section class="panel stack">
 ${p.propositionIA?`<aside class="noticeAI"><h2>Proposition IA</h2><p>À valider par le moniteur et le directeur de plongée.</p><p class="preserve">${esc(p.propositionIA)}</p><button class="subtle" onclick="delete s.plan.propositionIA;render()">Retirer cette proposition</button></aside>`:''}
 <h2>Avant de commencer</h2>${p.goal?'<p class="hint"><b>Priorité du moniteur</b><br>'+esc(p.goal)+'</p>':''}
 <p>${p.context} ${p.depth?'Profondeur maximale saisie par le moniteur, '+esc(p.depth.replace('.',','))+' m. ':''}Faire confirmer le site, la profondeur, l’effectif et l’encadrement par le directeur de plongée. Cette maquette ne vérifie pas les conditions de sécurité.</p>
 ${p.req.length?'<p><b>Prérequis à vérifier</b><br>'+esc(p.req.join(' · '))+'</p>':''}
 <hr><h2>Déroulé proposé</h2><p class="sub">Les durées sont des créneaux pédagogiques indicatifs. Pour chaque geste, montrer, faire essayer puis corriger un point à la fois.</p>
 ${timing(p).map(o=>`<div class="moment"><div class="row"><strong class="stamp">${timeAt(o.offset,s.time)}</strong><span class="minor">${o.min} min</span></div><div class="between"><h3>${esc(o.t)}</h3>${o.j===undefined?'':previewButton(o.j)}</div><p>${esc(o.body)}</p>
 ${o.j===undefined?'':`<div class="phases">${blocks(o,p).map(t=>'<p>'+esc(t)+'</p>').join('')}</div><details ${p.timeline.length<3?'open':''}><summary>Étapes de la démonstration</summary><ol>${films[o.j].temps.map(([a,b])=>'<li><b>'+esc(a)+'</b><br>'+esc(b)+'</li>').join('')}</ol></details>`}</div>`).join('')}
 </section><aside class="panel stack"><h2>À adapter par élève</h2>
 ${p.points.map(x=>`<div class="advice"><div class="row">${avatar(x.i)}<div><b>${people[x.i]}</b><p class="sub">${esc(films[x.which].t)}</p></div></div><p>${esc(x.tip)}</p><details><summary>Dernière note</summary><p>${esc(x.last)}</p></details></div>`).join('')}
 <label class="label">Mes ajustements<textarea maxlength="900" placeholder="Adapter le déroulé…" oninput="s.plan.comment=this.value;save()">${esc(p.comment)}</textarea></label>
 <button class="subtle" onclick="copyPlan()">${icon('clip')} Copier le déroulé</button><div class="desktop">${cta}</div>
 <p class="sub">Ce brouillon reste disponible sur cet appareil.</p></aside></div><div class="dock mobile">${cta}</div>`
}

async function voirDemande(){
 try{
  const {preparerDemande}=await import('./demande.mjs');
  if(!validPlan()||role!==false)return;
  if(s.plan.place==='Fosse'&&!s.plan.fond)throw Error('Précisez le fond de la fosse avec « Régénérer ».');
  const q=preparerDemande(s.plan,s.ids.map(i=>state.eleves[i]),selectedMon()?.niveau);
  modal('Préparation avec l’IA',`<div class="stack"><p>${modeleLocal.origineIA?'Seuls les éléments ci-dessous seront envoyés au relais.':'Aperçu local. Aucun envoi à Cloudflare.'} Les noms et les notes libres restent sur l’appareil.</p>
  <p class="preserve">${esc(q.demande)}</p><details><summary>Cadre et fiches du club</summary><p class="preserve">${esc(q.fiche)}</p></details>
  ${modeleLocal.origineIA?'<button id="envoiIA" class="btn" onclick="envoyerIA(this)">Générer une proposition IA</button>':''}
  <button class="subtle" onclick="closeBox()">Conserver le déroulé local</button></div>`);
 }catch(e){notice(e.message)}
}
async function envoyerIA(btn){
 if(!validPlan()||role!==false||btn.disabled||!modeleLocal.origineIA)return;
 const plan=s.plan;
 btn.disabled=true;btn.textContent='Génération en cours…';
 try{
  const {proposer}=await import('./relais.mjs');
  if(!btn.isConnected||plan!==s.plan||!box.open)return;
  const texte=await proposer({auth:servicesLocaux.auth,club:activeClub,plan,eleves:s.ids.map(i=>state.eleves[i]),niveau:selectedMon()?.niveau,origine:modeleLocal.origineIA});
  if(!btn.isConnected||!box.open||plan!==s.plan||!validPlan())return;
  plan.propositionIA=texte;closeBox();render(true);
 }catch(e){
  if(!btn.isConnected||!box.open)return;
  showError(e);btn.disabled=false;btn.textContent='Réessayer';
 }
}
