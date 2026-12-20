// Lit le titre, le sous-titre, la durée et les temps de chaque scène, pour la page des élèves.
const fs=require('fs'),vm=require('vm');
const charte=fs.readFileSync(__dirname+'/charte.js','utf8');
const SCENES=[["tuba","tuba.html","",13.0],["passage-embout-tuba","passage-embout-tuba.html","",13.75],["dissociation-bucco-nasale-tuba","dissociation-bucco-nasale-tuba.html","",19.0],["dissociation-bucco-nasale-detendeur","dissociation-bucco-nasale-detendeur.html","",13.6],
 ["eau-dans-le-masque","eau-dans-le-masque.html","",4.8],["vidage-de-masque",null,"",4.12],["lre-en-soufflant","lacher-et-reprise-embout.html","?v=souffle",8.6],["lre-au-bouton","lacher-et-reprise-embout.html","?v=bouton",11.5],
 ["equilibrer-ses-oreilles","equilibrer-ses-oreilles.html","",15.7],["remonter-en-expirant","remonter-en-expirant.html","",10.0]];
const out=SCENES.map(([f,page,q,vignette])=>{
  // La V5 est un film monté séparément. Les textes suivent les légendes du MP4.
  if(f==="vidage-de-masque")return {f,vignette,t:"Vidage de masque",st:"",s:33,son:true,acc:"Le geste en quatre temps",
    temps:[
      ["Appuyer en haut du masque","Maintenir le bord supérieur contre le front."],
      ["Relever légèrement la tête","Continuer à respirer calmement sur le détendeur."],
      ["Inspirer uniquement par la bouche","En inspirant aussi par le nez, on risque d’aspirer de l’eau."],
      ["Souffler uniquement par le nez","L’air remplit le masque et chasse l’eau par le bas. Si on souffle aussi par la bouche, moins d’air entre dans le masque."]],
    fin:["Masque vide","S'il reste de l'eau, on recommence calmement."]};
  const html=fs.readFileSync(__dirname+'/'+page,'utf8'),js=html.split('<script>')[1].split('</script>')[0],i=js.indexOf('$("camera").innerHTML');
  const ctx={location:{search:q},URLSearchParams,document:{},Math,console};vm.createContext(ctx);
  vm.runInContext(charte+'\nlet PRIS=null;CH.monter=o=>{PRIS=o;};\n'+js.slice(0,i)+'\nthis.PRIS=PRIS;',ctx);
  const o=ctx.PRIS;return {f,vignette,t:o.titre,st:o.sousTitre||"",s:Math.round(o.duree),acc:o.etapes[0].p,temps:o.etapes.slice(1,-1).map(e=>[e.h,e.p]),fin:[o.etapes[o.etapes.length-1].h,o.etapes[o.etapes.length-1].p]};
});
fs.mkdirSync(__dirname+'/out',{recursive:true});
fs.writeFileSync(__dirname+'/out/videos.json',JSON.stringify(out,null,1));
out.forEach(v=>console.log(v.f,'|',v.t,'|',v.st,'|',v.s,'s |',v.temps.length,'temps'));
