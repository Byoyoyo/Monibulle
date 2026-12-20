// Les nouveaux films sont montés en dehors des anciennes scènes HTML.
// Le catalogue reprend les étapes de leurs légendes et les durées des exports.
const fs = require('node:fs');
const path = require('node:path');
const films = require('./catalogue.json');
const sortie = path.join(__dirname, 'out');
const j = x => JSON.stringify(x);
const ids = new Set();
const lignes = films.map(({id, fam, f, t, st, s, son, temps, fin}) => {
  if (ids.has(id) || !Number.isInteger(s) || s <= 0 || !temps.length || fin.length !== 2)
    throw Error('Fiche vidéo invalide ou dupliquée : ' + id);
  ids.add(id);
  const props = Object.entries({id, fam, f, t, st, s, son}).map(([k,v]) => k+':'+j(v)).join(',');
  const paire = a => '['+a.map(j).join(', ')+']';
  return '  {'+props+',\n   temps:['+temps.map(paire).join(', ')+'],\n   fin:'+paire(fin)+'}';
});
fs.mkdirSync(sortie, {recursive:true});
fs.writeFileSync(path.join(sortie, 'videos.json'), JSON.stringify(films, null, 1));
if (process.argv.includes('--ecrire')) {
  const fichier = path.join(__dirname, '../../src/videos.js');
  const src = fs.readFileSync(fichier,'utf8');
  const bloc = /const VIDEOS=\[\n[\s\S]*?\n\];/;
  if (!bloc.test(src)) throw Error('Liste VIDEOS introuvable');
  fs.writeFileSync(fichier,src.replace(bloc, () => 'const VIDEOS=[\n'+lignes.join(',\n')+'\n];'));
}
films.forEach(v=>console.log(v.f,'|',v.t,'|',v.st,'|',v.s,'s |',v.temps.length,'temps'));
