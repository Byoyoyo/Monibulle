// Exécution depuis la racine du dépôt avec node tests/securite-n1.cjs
// Test hors ligne des vues et des événements du quiz, sans données de club.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const lire = nom => fs.readFileSync(nom,'utf8');
const cible = {focus(){},scrollIntoView(){},addEventListener(){}};
const jeu = {querySelector:()=>cible,replaceChildren(){this.innerHTML=''}};
const cours = {querySelector:()=>cible,replaceChildren(){this.innerHTML=""}};
const modes = {querySelector:()=>cible};
const bloc = {querySelector:sel=>sel==='.sn-jeu'?jeu:sel==='.sn-modes'?modes:sel==='.sn-cours'?cours:cible};
const matches = {};
const contexte = vm.createContext({window:{},document:{
  addEventListener(n,fn){if(n==='click')contexte.click=fn},
  querySelector(sel){return sel==='#matches'?matches:cible}
}});
function run(code){return vm.runInContext(code,contexte)}
let trace;
contexte.localStorage={getItem:()=>trace,setItem:(k,v)=>{trace=v}};
run(lire('v631/theorie.js'));
const source=lire('v631/securite.js').replace('return {accueil,rappel};','return {accueil,rappel,banque,tirage,secours,serieValide};');
run(source);
run(lire('v631/catalogue.js'));
run(lire('v631/app.js'));
run("state={nom:'Club',groupe:'Niveau 1'}");
function controleAccueil(html){
  assert.equal((html.match(/<li><strong>/g)||[]).length,10);
  assert.match(html,/https:\/\/mft\.ffessm\.fr\//);
  assert.match(html,/https:\/\/api\.ffessm\.fr\/V1\/Commissions\/ManuelFormationList\/Download\//);
  assert.match(html,/data-sn="quiz">Quiz Niveau 1 <span>10 questions/);
  assert.match(html,/data-sn="fiches">Fiches de théorie/);
  assert.doesNotMatch(html,/30 questions|express|Quiz complet/);
}
function controleFiches(fiches){
  assert.equal(fiches.length,57);
  const rappels = fiches.map(f=>{
    assert.match(f,/<video /);
    const texte = f.match(/<aside class="sn-rappel">.*?<p>(.*?)<\/p>/)[1];
    assert.doesNotMatch(texte,/Travaille ce geste avec ton moniteur/);
    return texte;
  });
  assert.equal(new Set(rappels).size,57);
}
for (const profil of [true,false,'admin']){
  contexte.profil=profil;
  controleAccueil(run('role=profil;playing=null;library()'));
  run('query="";favs=false;lessonGrid()');
  assert.equal((matches.innerHTML.match(/class="tile"/g)||[]).length,57);
  run('query="vidage de masque";lessonGrid()');
  assert.equal((matches.innerHTML.match(/class="tile"/g)||[]).length,1);
  run('query="";s.fav=[5];favs=true;lessonGrid()');
  assert.equal((matches.innerHTML.match(/class="tile"/g)||[]).length,1);
  controleFiches(run('films.map((_,i)=>{playing=i;return library()})'));
}
const ancien=lire('gestion.html');
run('const S={eleve:true};'+ancien.slice(ancien.indexOf('const VIDEO_FAMILLES='),ancien.indexOf('/* Copier un lien : le presse-papiers')));
controleAccueil(run('viewVideos()'));
controleFiches(run('VIDEOS.map(v=>viewVideo(v.id))'));
function clic(action){
  const bouton = {dataset:{sn:String(action)},closest:()=>bloc};
  contexte.click({target:{closest:()=>bouton}});
}
const {banque,tirage,secours,serieValide}=contexte.window.securiteN1;
const toutes=new Map();
assert.equal(Object.keys(banque).length,10);
for(const [theme,lignes] of Object.entries(banque)){
  assert.equal(lignes.length,10);
  for(const [page,titre,bonne,a,b,explication,notion] of lignes){
    assert.ok(page>=3 && page<=15 && Number.isInteger(page));
    assert.ok(titre.endsWith('?')&&explication.length>=60);
    assert.equal(new Set([bonne,a,b]).size,3);
    assert.ok(notion);
    toutes.set(titre,{theme,bonne,page,explication,notion});
  }
}
assert.equal(toutes.size,100);
const positions=new Map([...toutes.keys()].map(q=>[q,new Set()]));
let dernier=new Set();
function verifier(qs,n){
  const themes=new Map();
  assert.equal(qs.length,n);
  const titres=new Set(qs.map(q=>q.intitule));
  assert.equal(titres.size,n);
  for(const q of qs){
    assert.ok(!dernier.has(q.intitule),'répétition entre deux parties');
    assert.equal(toutes.get(q.intitule).bonne,q.bonne);
    assert.equal(q.choix.length,3);
    assert.ok(q.choix.includes(q.bonne));
    positions.get(q.intitule).add(q.choix.indexOf(q.bonne));
    themes.set(q.theme,(themes.get(q.theme)||0)+1);
  }
  assert.equal(themes.size,10);
  for(const nb of themes.values())assert.equal(nb,n/10);
  const notions=qs.map(q=>toutes.get(q.intitule).notion);
  assert.equal(new Set(notions.map(n=>n.replace(/^\*/,''))).size,10);
  const theorique=notions.filter(n=>n.startsWith('*')).length;
  assert.ok(theorique===2||theorique===3);
  assert.equal(themes.get('Communication et signes'),1);
  dernier=titres;
}
assert.equal(secours.length,10);
assert.ok(secours.every(serieValide));
for(let t=0;t<10;t++)assert.equal(new Set(secours.map(l=>l[t])).size,10);
for(let c=0;c<200;c++){
  const cycle=new Set();
  for(let i=0;i<10;i++){
    verifier(tirage(),10);
    for(const titre of dernier)cycle.add(titre);
  }
  assert.equal(cycle.size,100);
}
for(const pos of positions.values())assert.equal(pos.size,3);
assert.doesNotMatch(trace,/score|reponses|élève|intitule/);
run(source); // Rechargement, mémoire vide mais même stockage
verifier(contexte.window.securiteN1.tirage(),10);
function partie(n,score){
  const action='quiz';
  clic(action);
  const erreurs=new Set(),titres=new Set();
  for(let i=0;i<n;i++){
    const html=jeu.innerHTML;
    assert.ok(html.includes('Question '+(i+1)+' sur '+n+'<'));
    const titre=html.match(/<h2 tabindex="-1">(.+?)<\/h2>/)[1];
    const q=toutes.get(titre);
    assert.ok(q);
    titres.add(titre);
    const choix=[...html.matchAll(/<span>[ABC]<\/span>(.*?)<\/button>/g)].map(m=>m[1]);
    assert.equal(choix.length,3);
    const indice=choix.indexOf(q.bonne);
    assert.ok(indice>=0);
    if(i>=score)erreurs.add(q.theme);
    clic((indice+Number(i>=score))%3);
    const correction=jeu.innerHTML;
    assert.equal(correction.includes('Bonne réponse !'),i<score);
    assert.ok(correction.includes(q.explication)&&correction.includes('<strong>'+q.bonne+'</strong>'));
    assert.ok(correction.includes('#page='+q.page+'"'));
    clic(indice); // une seconde réponse ne change rien
    assert.equal(jeu.innerHTML,correction);
    clic('suite');
  }
  assert.equal(titres.size,n);
  assert.ok(jeu.innerHTML.includes('Ton résultat · '+score+' / '+n));
  assert.equal((jeu.innerHTML.match(/class="sn-revoir"/g)||[]).length,erreurs.size);
  assert.equal((jeu.innerHTML.match(/class="sn-correction"/g)||[]).length,n-score);
  assert.ok(jeu.innerHTML.includes('data-sn="'+action+'"'));
}
for(const score of [0,5,8,10])partie(10,score);
clic('fin');
assert.equal(jeu.hidden,true);
assert.equal(modes.hidden,false);
clic('quiz');clic('fin');clic('quiz');assert.match(jeu.innerHTML,/Question 1 sur 10/);
for(const stockage of [{getItem:()=>'[[null],123]',setItem(){throw Error()}},undefined]){
  contexte.localStorage=stockage;
  run(source);
  dernier.clear();
  for(let i=0;i<12;i++)verifier(contexte.window.securiteN1.tirage(),10);
}
clic('fin');
clic('fiches');
assert.equal((cours.innerHTML.match(/data-sn="fiche-/g)||[]).length,8);
const titres=new Set();
for(let i=0;i<8;i++){
  clic('fiche-'+i);
  assert.match(cours.innerHTML,/class="th-svg"/);
  assert.match(cours.innerHTML,/#page=\d+/);
  assert.doesNotMatch(cours.innerHTML,/NaN|undefined/);
  titres.add(cours.innerHTML.match(/<h2 tabindex="-1">(.+?)<\/h2>/)[1]);
}
assert.equal(titres.size,8);
clic('fiche-2');
const figure={querySelector:()=>({getAttribute:()=>''})};
cours.querySelector=sel=>sel==='.th-figure'?figure:cible;
cours.querySelectorAll=()=>[];
for(const [d,volume] of [[10,'50 %'],[20,'≈ 33 %'],[0,'100 %']]){
  clic('metres-'+d);
  assert.ok(figure.innerHTML.includes(volume));
}
clic('fiche-3');
for(const mot of ['Oreilles','Sinus','Masque','Poumons','Descente','Remontée'])assert.ok(cours.innerHTML.includes(mot));
assert.ok(cours.innerHTML.includes('/v631/plongeuse-poumons.webp'));
clic('fiche-4');
assert.ok(cours.innerHTML.includes('/v631/azote-muscle.webp'));
assert.ok(cours.innerHTML.includes('−196 °C'));
for(const path of ['v631/plongeuse-poumons.webp','v631/azote-muscle.webp']){
  const image=fs.readFileSync(path);
  assert.equal(image.toString('ascii',8,12),'WEBP');
}
for(const [n,message] of [[1,'Après un moment au fond'],[2,'En remontant puis en surface'],[0,'Avant la plongée']]){
  clic('azote-'+n);
  assert.ok(figure.innerHTML.includes(message));
  assert.ok(figure.innerHTML.includes('Azote dissous (N₂)'));
  assert.ok(figure.innerHTML.includes('/v631/azote-muscle.webp'));
}
clic('fiche-6');
assert.ok(cours.innerHTML.includes('/v631/plongeuse-poumons.webp'));
assert.ok(cours.innerHTML.includes('/v631/azote-muscle.webp'));
assert.match(cours.innerHTML,/de bas en haut/);
for(const mot of ['Tissus','Sang','Poumons','Air expiré','Azote dissous'])assert.ok(cours.innerHTML.includes(mot));
clic('fiche-5');
assert.match(cours.innerHTML,/masse volumique/);
for(const [n,masse] of [[1,'2 500'],[0,'2 000']]){
  clic('charge-'+n);
  assert.ok(figure.innerHTML.includes(masse+' t')&&figure.innerHTML.includes(masse+' m³'));
}
clic('fiche-7');
for (const [n,libelle] of ['Profondeur actuelle','Temps restant sans palier','Durée déjà écoulée'].entries()){
  clic('lecture-'+n);
  assert.ok(figure.innerHTML.includes('>'+libelle+'<'));
}
const zone={dataset:{lecture:'1'},closest:()=>bloc};
contexte.click({target:{closest:()=>zone}});
assert.match(figure.innerHTML,/>23 min</);
clic('retour');
assert.equal(cours.hidden,true);
assert.equal(modes.hidden,false);
for(const page of ['index.html','gestion.html','src/head.html']){
  const html=lire(page);
  assert.ok(html.includes('securite.css?v=n1-2'));
  assert.ok(html.includes('theorie.js?v=n1-4'));
  assert.ok(html.includes('securite.js?v=n1-3'));
  assert.ok(html.indexOf('theorie.js')<html.indexOf('securite.js'));
}
console.log('OK · 2 catalogues, 3 profils, 57 rappels, 2 000 quiz, 200 cycles de 100 questions, 2 ou 3 notions de théorie, 10 sujets distincts, scores et rechargement, 8 fiches, illustrations WebP, azote, ballon, paquebot et écran interactif.');
