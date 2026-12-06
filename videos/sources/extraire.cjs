// Lit le titre, le sous-titre, la durée et les temps de chaque scène, pour la page des élèves.
const fs=require('fs'),vm=require('vm');
const charte=fs.readFileSync(__dirname+'/charte.js','utf8');
const SCENES=[["tuba","tuba.html","",13.0],["passage-embout-tuba","passage.html","",13.75],["dissociation-bucco-nasale-tuba","dbn-tuba.html","",19.0],["dissociation-bucco-nasale-detendeur","dbn.html","",13.6],
 ["eau-dans-le-masque","eau.html","",4.8],["vidage-de-masque","vidage.html","",13.4],["lre-en-soufflant","lre.html","?v=souffle",8.6],["lre-au-bouton","lre.html","?v=bouton",11.5],
 ["equilibrer-ses-oreilles","oreilles.html","",15.7],["remonter-en-expirant","remontee.html","",10.0]];
const out=SCENES.map(([f,page,q,vignette])=>{
  const html=fs.readFileSync(__dirname+'/'+page,'utf8'),js=html.split('<script>')[1].split('</script>')[0],i=js.indexOf('$("camera").innerHTML');
  const ctx={location:{search:q},URLSearchParams,document:{},Math,console};vm.createContext(ctx);
  vm.runInContext(charte+'\nlet PRIS=null;CH.monter=o=>{PRIS=o;};\n'+js.slice(0,i)+'\nthis.PRIS=PRIS;',ctx);
  const o=ctx.PRIS;return {f,vignette,t:o.titre,st:o.sousTitre||"",s:Math.round(o.duree),acc:o.etapes[0].p,temps:o.etapes.slice(1,-1).map(e=>[e.h,e.p]),fin:[o.etapes[o.etapes.length-1].h,o.etapes[o.etapes.length-1].p]};
});
fs.writeFileSync(__dirname+'/out/videos.json',JSON.stringify(out,null,1));
out.forEach(v=>console.log(v.f,'|',v.t,'|',v.st,'|',v.s,'s |',v.temps.length,'temps'));
