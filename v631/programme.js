let outView=null;
const formats=[
 ['Fosse','Organiser les groupes par profondeur','/v631/fosse-ucpa-profondeur.webp'],
 ['Milieu naturel','Préparer une sortie en mer ou en lac','/videos/bascule-arriere.jpg'],
 ['Piscine','Créer une séance libre, tous niveaux','/v631/piscine-municipale.webp']
];
const blankGroup=()=>({name:'',lead:'',depth:'',ex:[]});
function newOut(mode){
 if(role===true)return;
 s.outDraft={mode,title:'',date:today(),time:'',site:'',memo:'',groups:[blankGroup()]};outView='draft';render(true)
}
const outTitle=p=>p.title.trim()||'Sortie · '+formats[p.mode][0];
const dateFull=d=>d?dateStr(d)+' '+d.slice(0,4):'Date à définir';
function programmes(){
 if(outView==='draft'&&s.outDraft)return outEditor(s.outDraft);
 if(Number.isInteger(outView)&&s.programmes?.[outView])return outDetails(s.programmes[outView]);
 return `<div class="title"><div class="kicker">Club <i></i> Tous niveaux</div><h1>Programme</h1><p class="help">Les programmes restent sur cet appareil et ne modifient pas le suivi des élèves.</p></div>
 ${s.outDraft?`<section class="between panel wrapline draftBox"><div><div class="kicker">Brouillon</div><h3>${esc(outTitle(s.outDraft))}</h3></div><div class="actions"><button class="secondary" onclick="outView='draft';render(true)">Reprendre</button><button class="link" onclick="discardDraft()">Abandonner</button></div></section>`:''}
 <div class="formats">${formats.map(([t,h,img],j)=>`<button class="panel format" onclick="startOut(${j})"><img src="${img}" alt=""><span class="between"><strong>${t}</strong>${icon('plus',22)}</span><small>${h}</small></button>`).join('')}</div>
 <div class="grid outings"><section class="panel stack"><h2>Mes programmes</h2>${(s.programmes||[]).map((p,id)=>`<button class="pick" onclick="outView=${id};render(true)">${icon('cal',26)}<span class="grow"><b>${esc(outTitle(p))}</b><br><small>${dateFull(p.date)} · ${p.groups.length} groupe${p.groups.length>1?'s':''}</small></span>${icon('eye')}</button>`).join('')||'<p class="sub">Choisissez un milieu pour créer une sortie. Vous pourrez ensuite la dupliquer ou la partager.</p>'}</section>
 <aside class="panel stack"><h3>Avec ou sans suivi ?</h3><p class="sub">Ici, chaque groupe a ses propres exercices. Pour évaluer un élève, utilisez sa fiche ou préparez une séance N1.</p><button class="subtle" onclick="go('Élèves')">Voir les élèves</button></aside></div>`
}
function startOut(j,id=null,copy=false){
 if(s.outDraft){
  modal('Un brouillon est en cours',`<div class="stack"><p>Vous pouvez le reprendre ou le remplacer. Les programmes enregistrés seront conservés.</p><button class="secondary" onclick="closeBox();outView='draft';render(true)">Reprendre mon brouillon</button><button class="subtle" onclick="closeBox();delete s.outDraft;startOut(${j},${id},${copy})">Remplacer le brouillon</button></div>`);return
 }
 if(id===null)return newOut(j);
 let p=s.outDraft=JSON.parse(JSON.stringify(s.programmes[id]));
 if(copy){p.date=today();p.time='';p.title=('Copie · '+outTitle(p)).slice(0,80)}
 else p.from=id;
 outView='draft';render(true)
}
function discardDraft(){
 modal('Abandonner le brouillon ?',`<div class="stack"><p>Les programmes déjà enregistrés restent disponibles.</p><button class="secondary" onclick="delete s.outDraft;go('Programme')">Abandonner le brouillon</button><button class="subtle" onclick="closeBox()">Annuler</button></div>`)
}
function outInput(label,field,ph='',index=-1,type='text'){
 let obj=index<0?s.outDraft:s.outDraft.groups[index],base=index<0?'s.outDraft':'s.outDraft.groups['+index+']';
 return `<label class="label">${label}<input type="${type}" value="${esc(obj[field])}" placeholder="${ph}" maxlength="80" ${type==='date'?'required':''} ${type==='number'?'min="0" step="any" inputmode="decimal"':''} oninput="${base}.${field}=this.value;save()"></label>`
}
function addGroup(){
 let gs=s.outDraft.groups;gs.push(blankGroup());render();$('#g'+(gs.length-1)).scrollIntoView({block:'start'})
}
function removeGroup(i){
 modal('Retirer le groupe '+(i+1)+' ?',`<div class="stack"><p>Ses exercices seront retirés du brouillon.</p><button class="secondary" onclick="s.outDraft.groups.splice(${i},1);closeBox();render()">Retirer ce groupe</button><button class="subtle" onclick="closeBox()">Annuler</button></div>`)
}
function addExercise(i,n=-1){
 let g=s.outDraft.groups[i],name=n===-1?'':films[n].t;
 g.ex.push({name,film:n});render();
 if(n<0)$('#custom'+i+'-'+(g.ex.length-1)).focus()
}
function moveExercise(i,j,dir){
 let xs=s.outDraft.groups[i].ex;
 if(!dir)xs.splice(j,1);else if(xs[j+dir])[xs[j+dir],xs[j]]=[xs[j],xs[j+dir]];
 render()
}
function groupEditor(g,i){
 return `<article class="panel stack" id="g${i}"><div class="between"><h2>Groupe ${i+1}</h2>${s.outDraft.groups.length>1?`<button type="button" class="link" onclick="removeGroup(${i})">Retirer</button>`:''}</div>
 <div class="fields">${outInput('Groupe ou participants','name','Noms, niveaux, effectif…',i)}${outInput('Encadrant','lead','Nom du moniteur',i)}</div>
 <div class="depth">${outInput('Profondeur prévue (m)','depth','À définir',i,'number')}<div class="actions">${[5,10,20].map(v=>`<button type="button" class="chip" onclick="s.outDraft.groups[${i}].depth='${v}';render()">${v} m</button>`).join('')}</div></div>
 <div class="between"><h3>Exercices</h3><span class="count">${g.ex.length}</span></div>
 ${g.ex.map((x,j)=>`<div class="row task"><span class="num">${j+1}</span><input aria-label="Exercice ${j+1} du groupe ${i+1}" class="grow" id="custom${i}-${j}" value="${esc(x.name)}" required pattern=".*\\S.*" maxlength="160" placeholder="Objectif ou exercice" oninput="s.outDraft.groups[${i}].ex[${j}].name=this.value;save()">
 ${j?`<button type="button" class="iconbtn up" aria-label="Remonter l’exercice ${j+1}" onclick="moveExercise(${i},${j},-1)">${icon('down')}</button>`:''}
 <button type="button" class="iconbtn" aria-label="Supprimer l’exercice ${j+1}" onclick="moveExercise(${i},${j},0)">${icon('x')}</button></div>`).join('')}
 <div class="fields"><select aria-label="Catalogue du groupe ${i+1}" onchange="if(this.value!=='')addExercise(${i},+this.value)"><option value="">Choisir un geste…</option>${activity.map(n=>`<option value="${n}">${esc(films[n].t)} · ${esc(films[n].st)}</option>`).join('')}</select>
 <button type="button" class="subtle" onclick="addExercise(${i})">${icon('plus',18)}Exercice libre</button></div></article>`
}
const backOut=()=>`<button type="button" class="link" onclick="go('Programme')">${backArrow} Mes programmes</button>`;
function outEditor(p){
 return `${backOut()}<div class="title"><div class="kicker">${formats[p.mode][0]} <i></i> Hors suivi</div><h1>${p.from==null?'Préparer la sortie':'Modifier la sortie'}</h1><p class="help">Votre brouillon reste sur cet appareil.</p></div>
 <form onsubmit="saveOut(event)" class="grid outform"><div class="stack">
 <section class="panel stack"><div class="fields">${outInput('Nom de la sortie','title',outTitle(p))}${outInput('Site','site','Lieu de rendez-vous')}</div>
 <div class="fields">${outInput('Date','date','',-1,'date')}${outInput('Heure','time','',-1,'time')}</div></section>
 ${p.groups.map(groupEditor).join('')}<button type="button" class="subtle newgroup" onclick="addGroup()">${icon('plus')}Ajouter un groupe</button></div>
 <aside class="panel stack"><h2>Pour les encadrants</h2><label class="label">Consignes communes<textarea rows="4" maxlength="1000" oninput="s.outDraft.memo=this.value;save()" placeholder="Objectifs, organisation, matériel…">${esc(p.memo)}</textarea></label>
 <p class="hint">Les profondeurs sont saisies par le moniteur. Le directeur de plongée et les encadrants valident les conditions de la sortie.</p>
 <button class="btn" type="submit">${icon('check')}Enregistrer le programme</button></aside></form>`
}
async function saveOut(e){
 e.preventDefault();let p=s.outDraft;if(!p||role===true)return;
 let i=p.groups.findIndex(g=>!g.ex.length||g.ex.some(x=>!x.name.trim()));
 if(i!==-1){notice('Ajoutez un exercice au groupe '+(i+1));$('#g'+i).scrollIntoView({block:'center'});return}
 let id=p.from==null?null:p.id;const ok=await mutate({op:'programme',p,id});if(!ok)return;
 outView=id?state.programmes.findIndex(x=>x.id===id):0;
 delete s.outDraft;render(true);notice('Programme enregistré sur cet appareil')
}
const groupName=(g,i)=>g.name.trim()||'Groupe '+(i+1);
const groupDetails=g=>[g.lead.trim()?'Encadrement · '+g.lead:'Encadrant à préciser',g.depth?g.depth+' m':'Profondeur à définir'].join(' · ');
const outWhen=p=>[formats[p.mode][0],p.site,dateFull(p.date),p.time].filter(Boolean).join(' · ');
function outText(p){
 return [outTitle(p),outWhen(p),p.memo,...p.groups.map((g,i)=>[groupName(g,i),groupDetails(g),...g.ex.map((x,j)=>(j+1)+'. '+x.name)].join('\n'))].filter(Boolean).join('\n\n')
}
async function copyOut(){
 let t=outText(s.programmes[outView]);try{await navigator.clipboard.writeText(t);notice('Programme copié')}catch{modal('Copier le programme',`<textarea readonly rows="12" onclick="this.select()">${esc(t)}</textarea>`);$('dialog textarea').select()}
}
function outDetails(p){
 return `${backOut()}<section class="hero trip${p.mode===0?' fosse-trip':p.mode===2?' pool-trip':''}"><div class="kicker">Programme <i></i> Hors suivi</div><h1>${esc(outTitle(p))}</h1><p>${esc(outWhen(p))}</p></section>
 <div class="grid outings"><div class="stack">${p.groups.map((g,i)=>`<section class="panel stack"><h2>${esc(groupName(g,i))}</h2><p class="sub">${esc(groupDetails(g))}</p>${g.ex.map((x,j)=>`<div class="row"><span class="count">${j+1}</span><span class="grow">${esc(x.name)}</span>${x.film>=0?previewButton(x.film):''}</div>`).join('')}</section>`).join('')}</div>
 <aside class="panel stack">${p.memo?`<h3>Consignes communes</h3><p class="preserve">${esc(p.memo)}</p>`:''}
 <button class="secondary" onclick="copyOut()">${icon('clip')}Copier le programme</button>
 <button class="subtle" onclick="startOut(${p.mode},${outView})">${icon('edit')}Modifier</button>
 <button class="subtle" onclick="startOut(${p.mode},${outView},true)">${icon('plus')}Dupliquer</button>
 <p class="sub">Cette sortie reste indépendante du carnet N1 et des fiches élèves.</p></aside></div>`
}
