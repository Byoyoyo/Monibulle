// Exécution depuis la racine du dépôt avec node tests/securite-n1.cjs
// Test hors ligne des vues et des événements du quiz, sans données de club.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const lire = nom => fs.readFileSync(nom,'utf8');
const cible = {focus(){},scrollIntoView(){},addEventListener(){}};
const jeu = {querySelector:()=>cible,replaceChildren(){this.innerHTML=''}};
const modes = {querySelector:()=>cible};
const bloc = {querySelector:sel=>sel==='.sn-jeu'?jeu:sel==='.sn-modes'?modes:cible};
const matches = {};
const contexte = vm.createContext({window:{},document:{
  addEventListener(n,fn){if(n==='click')contexte.click=fn},
  querySelector(sel){return sel==='#matches'?matches:cible}
}});
function run(code){return vm.runInContext(code,contexte)}
let trace;
contexte.localStorage={getItem:()=>trace,setItem:(k,v)=>{trace=v}};
const source=lire('v631/securite.js').replace('return {accueil,rappel};','return {accueil,rappel,banque,tirage};');
run(source);
run(lire('v631/catalogue.js'));
run(lire('v631/app.js'));
run("state={nom:'Club',groupe:'Niveau 1'}");
function controleAccueil(html){
  assert.equal((html.match(/<li><strong>/g)||[]).length,10);
  assert.match(html,/https:\/\/mft\.ffessm\.fr\//);
  assert.match(html,/https:\/\/api\.ffessm\.fr\/V1\/Commissions\/ManuelFormationList\/Download\//);
  assert.match(html,/data-sn="express">Quiz express <span>10 questions/);
  assert.match(html,/data-sn="complet">Quiz complet <span>30 questions/);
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
const {banque,tirage}=contexte.window.securiteN1;
const toutes=new Map();
assert.equal(Object.keys(banque).length,10);
for(const [theme,lignes] of Object.entries(banque)){
  assert.equal(lignes.length,10);
  for(const [page,titre,bonne,a,b,explication] of lignes){
    assert.ok(page>=3 && page<=15 && Number.isInteger(page));
    assert.ok(titre.endsWith('?')&&explication.length>=60);
    assert.equal(new Set([bonne,a,b]).size,3);
    toutes.set(titre,{theme,bonne,page,explication});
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
  dernier=titres;
}
const cycle=new Set();
for(let i=0;i<10;i++){
  verifier(tirage('express'),10);
  for(const titre of dernier)cycle.add(titre);
}
assert.equal(cycle.size,100);
for(let i=0;i<2000;i++){
  const complet=i%4<2;
  verifier(tirage(complet?'complet':'express'),complet?30:10);
}
for(const pos of positions.values())assert.equal(pos.size,3);
assert.doesNotMatch(trace,/score|reponses|élève|intitule/);
run(source); // Rechargement, mémoire vide mais même stockage
verifier(contexte.window.securiteN1.tirage('complet'),30);
function partie(n,score){
  const action=n===30?'complet':'express';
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
for(const n of [10,30])for(const score of [0,n-2,n])partie(n,score);
clic('fin');
assert.equal(jeu.hidden,true);
assert.equal(modes.hidden,false);
clic('complet');clic('fin');clic('express');assert.match(jeu.innerHTML,/Question 1 sur 10/);
for(const stockage of [{getItem:()=>'[[null],123]',setItem(){throw Error()}},undefined]){
  contexte.localStorage=stockage;
  run(source);
  dernier.clear();
  for(let i=0;i<12;i++)verifier(contexte.window.securiteN1.tirage('complet'),30);
}
console.log('OK · 2 catalogues, 3 profils, 57 rappels, 100 questions, 2 000 tirages mixtes, 3 positions par réponse, 6 bilans, rechargement et stockage indisponible.');
