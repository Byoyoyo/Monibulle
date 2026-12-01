/* ===== Exports ===== */
function sauver(filename,data){
/*SITE*/
  // Sur le site, un téléchargement ordinaire du navigateur.
  try{
    const type=/\.csv$/.test(filename)?"text/csv":/\.json$/.test(filename)?"application/json":"text/html";
    const url=URL.createObjectURL(new Blob([data],{type:type+";charset=utf-8"})),a=document.createElement("a");
    a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
    toast("Fichier prêt");
  }catch(e){toast("Téléchargement impossible sur cet appareil.","err");}
  return;
/*FIN-SITE*/
  if(!downloads){toast("Téléchargement indisponible ici.","err");return;}
  downloads.save({filename:filename,data:data}).then(()=>toast("Fichier prêt")).catch(e=>{
    if(e&&e.code==="declined")return;
    toast("Téléchargement impossible ici. Ouvrez la page dans un navigateur.","err");
  });
}
function csvCell(v){v=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return /[";\r\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
function csvGroupe(){
  const rows=[["Élève","Groupe","Entrée en formation","Moniteur référent"].concat(COMPS.map((c,i)=>(i+1)+". "+c.t)).concat(["Compétences acquises","État","Échéance des 15 mois"])];
  Array.from(S.eleves).filter(p=>!p[1].archive).sort(byNom).forEach(p=>{
    const e=p[1],st=stats(e);
    rows.push([e.nom,e.groupe||"",fmt(e.debut),e.ref&&mon(e.ref)?monNom(e.ref):""].concat(COMPS.map(c=>{const s=compOf(e,c.id);return NIV[s.n]+(s.n&&s.d?" "+fmt(s.d):"");})).concat([st.acq+"/"+NC,ETATS[st.etat],fmt(st.limite)]));
  });
  return String.fromCharCode(0xFEFF)+rows.map(r=>r.map(csvCell).join(";")).join("\r\n");
}
function slug(s){return String(s||"eleve").normalize("NFD").replace(/[^\x00-\x7F]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40)||"eleve";}
/* La fiche téléchargée reprend la présentation de la fiche du club, avec ses mots à elle : en-tête, puis la grille Acquise / À travailler
   (dans l'appli, « Partiellement »).
   Le suivi séance par séance et les mots des moniteurs viennent en plus, sans rien demander à personne. */
function ficheHTML(e){
  const st=stats(e),all=seances(e);
  const dates=uniq(all.map(x=>x.d)).sort();
  const cb=on=>'<span class="cb">'+(on?"X":"")+'</span>';
  let h='<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fiche de suivi N1 '+esc(e.nom)+'</title><style>'
    +'body{font-family:Arial,Helvetica,sans-serif;color:#111;margin:28px;font-size:13px;line-height:1.4}h1{font-size:19px;margin:2px 0 14px}h2{font-size:15px;margin:22px 0 6px}p{margin:3px 0}.club{color:#444}'
    +'table{border-collapse:collapse;width:100%;margin-top:8px}th,td{border:1px solid #777;padding:6px 8px;text-align:center}th.l,td.l{text-align:left}thead th{background:#eee}th.h{width:170px;background:#eee}'
    +'.cb{display:inline-block;width:15px;height:15px;border:1.5px solid #111;line-height:14px;font-size:12px;font-weight:bold;vertical-align:middle}'
    +'.sig{display:flex;gap:24px;margin-top:26px}.sig div{flex:1;border:1px solid #777;min-height:84px;padding:8px}small{color:#444}ul{margin:4px 0;padding-left:18px}'
    +'.logo{float:right;width:64px;height:64px;object-fit:contain}@media print{body{margin:12mm}}</style></head><body>'
    +(logoClub()?'<img class="logo" src="'+esc(logoClub())+'" alt="">':"")
    +'<p class="club">Club '+esc(S.club.nom||"")+' • Formation plongeur Niveau 1</p><h1>FICHE DE SUIVI ET D\'ÉVALUATION N1</h1>'
    +'<table><tbody><tr><th class="l h">Candidat</th><td class="l">'+esc(e.nom)+'</td></tr>'
    +'<tr><th class="l h">Moniteur référent</th><td class="l">'+esc(e.ref&&mon(e.ref)?monLabel(e.ref):"")+'</td></tr>'
    +'<tr><th class="l h">Formation</th><td class="l">'+esc(e.groupe?e.groupe+", ":"")+'depuis le '+fmt(e.debut)+'. Au '+fmt(todayISO())+', '+st.acq+(st.acq>1?" compétences acquises":" compétence acquise")+' sur '+NC+'.</td></tr></tbody></table>'
    +'<table><thead><tr><th>N°</th><th class="l">Compétence à valider</th><th>Acquise</th><th>À travailler</th><th class="l">Date et moniteur</th></tr></thead><tbody>'
    +COMPS.map((c,i)=>{const s=compOf(e,c.id);return '<tr><td><b>'+(i+1)+'</b></td><td class="l">'+esc(c.g||c.t)+'</td><td>'+cb(s.n===2)+'</td><td>'+cb(s.n===1)+'</td><td class="l">'+(s.n?fmt(s.d)+", "+esc(monLabel(s.m)):"")+'</td></tr>';}).join("")+'</tbody></table>';
  if(dates.length){
    h+='<h2>Suivi par séance</h2><table><thead><tr><th class="l">Compétence</th>'+dates.map((d,i)=>'<th>S'+(i+1)+'<br><small>'+fmtC(d)+'</small></th>').join("")+'</tr></thead><tbody>'
      +COMPS.map((c,i)=>'<tr><td class="l">'+(i+1)+'. '+esc(c.t)+'</td>'+dates.map(d=>{const xs=all.filter(x=>x.k==="comp"&&x.ref===c.id&&x.d===d),n=xs.length?Math.max.apply(null,xs.map(x=>x.n||0)):0;return '<td>'+(n===2?"A":n===1?"T":"")+'</td>';}).join("")+'</tr>').join("")
      +'</tbody></table><p><small>A acquise, T à travailler. Moniteurs par séance, '
      +esc(dates.map((d,i)=>"S"+(i+1)+" "+uniq(all.filter(x=>x.d===d).map(x=>monNom(x.m))).join(" et ")).join(", "))+'.</small></p>';
  }
  const notes=all.filter(x=>x.txt);
  if(notes.length)h+='<h2>Mots des moniteurs</h2><ul>'+notes.map(x=>{const c=compById(x.ref);return '<li>'+fmt(x.d)+', '+esc(monNom(x.m))+(c?", "+esc(c.t):"")+'. '+esc(x.txt)+'</li>';}).join("")+'</ul>';
  if(st.complet&&st.first)h+='<p>Les '+NC+' compétences sont acquises, du '+fmt(st.first)+' au '+fmt(st.last)+'.</p>';
  else if(st.limite)h+='<p>Règle fédérale des 15 mois, tout doit être acquis avant le '+fmt(st.limite)+'.</p>';
  h+='<div class="sig"><div><b>Validé le</b></div><div><b>Nom et signature du moniteur</b></div><div><b>Vérification du président</b></div></div>';
  return h+'</body></html>';
}

