// Exécution depuis la racine du dépôt avec node tests/securite-n1.cjs
// Test hors ligne des vues et des événements du quiz, sans données de club.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const lire = nom => fs.readFileSync(nom,'utf8');
const cible = {focus(){},scrollIntoView(){},addEventListener(){}};
const jeu = {querySelector:()=>cible,replaceChildren(){this.innerHTML=''}};
const bloc = {querySelector:sel=>sel==='.sn-jeu'?jeu:cible};
const matches = {};
const contexte = vm.createContext({window:{},document:{
  addEventListener(n,fn){if(n==='click')contexte.click=fn},
  querySelector(sel){return sel==='#matches'?matches:cible}
}});
function run(code){return vm.runInContext(code,contexte)}
run(lire('v631/securite.js'));
run(lire('v631/catalogue.js'));
run(lire('v631/app.js'));
run("state={nom:'Club',groupe:'Niveau 1'}");
function controleAccueil(html){
  assert.equal((html.match(/<li><strong>/g)||[]).length,10);
  assert.match(html,/https:\/\/mft\.ffessm\.fr\//);
  assert.match(html,/https:\/\/api\.ffessm\.fr\/V1\/Commissions\/ManuelFormationList\/Download\//);
  assert.match(html,/data-sn="debut"/);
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
const cle = [1,2,0,1,2,0,1,2,0,1];
for(const n of [0,6,10]){
  clic('debut');
  for(let i=0;i<10;i++){
    assert.match(jeu.innerHTML,new RegExp('Question '+(i+1)+' sur 10'));
    assert.equal((jeu.innerHTML.match(/data-sn="[0-2]"/g)||[]).length,3);
    clic((cle[i]+Number(i>=n))%3);
    assert.equal(jeu.innerHTML.includes('Bonne réponse !'),i<n);
    assert.match(jeu.innerHTML,/sn-correction"><strong>.+?<\/strong><p>.{60,}<\/p>/);
    clic('suite');
  }
  assert.ok(jeu.innerHTML.includes('Ton résultat · '+n+' / 10'));
  assert.equal((jeu.innerHTML.match(/class="sn-revoir"/g)||[]).length,10-n);
}
clic('fin');
assert.equal(jeu.hidden,true);
clic('debut');
assert.match(jeu.innerHTML,/Question 1 sur 10/);
console.log('OK · 3 profils, 2 catalogues, 57 rappels, filtres, favoris, corrections, scores 0/6/10, reprise.');
