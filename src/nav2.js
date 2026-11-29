/* ===== La nouvelle navigation : deux onglets, « Séance » et « Promo » =====
   « Séance » suit la soirée du moniteur en trois temps : composer sa palanquée, préparer, débriefer.
   « Promo » réunit le suivi de la saison : les élèves, les compétences, le tableau.
   Un troisième onglet, « Club », garde les moniteurs, les réglages et les exports. La pastille en haut à droite change de moniteur.
   Pendant l'essai, l'ancienne navigation reste dans le code : le site la garde, et « ?nav=1 » la rappelle dans la maquette. */
const LS_SOIR="suivi-n1-soir";
const ETIQUETTES=["À l'aise","Appréhension","Lestage à revoir","Prêt pour la validation"];
/* Où l'on arrive avec la nouvelle navigation, quel que soit l'ancien lien suivi. */
function routeNav2(r,h){
  if(r.name==="comps"||r.name==="fiche")return {name:"eleve",id:r.id};
  if(r.name==="palanquee")return {name:"soir"};
  if(r.name==="tableau")return {name:"promo"};
  if(r.name==="eleves")return {name:h==="eleves"?"promo":"soir"};
  return r;
}
/* L'état de la soirée suit la séance et le moniteur, comme la palanquée : l'étape où l'on en est et les compétences prévues. */
function soir(){
  const Z=S.ui.soir,cle=palCle();
  if(Z.cle!==cle){
    let o=null;
    try{o=JSON.parse(localStorage.getItem(LS_SOIR)||"null");}catch(e){}
    const ok=!!o&&o.cle===cle;
    Z.cle=cle;Z.plus="";
    Z.etape=ok&&(o.etape===2||o.etape===3)?o.etape:1;
    Z.comps=ok&&Array.isArray(o.comps)?o.comps.filter(c=>COMPS.some(x=>x.id===c)):[];
  }
  return Z;
}
function soirGarder(){try{const Z=S.ui.soir;localStorage.setItem(LS_SOIR,JSON.stringify({cle:Z.cle,etape:Z.etape,comps:Z.comps}));}catch(e){}}
/* Les mots en cours sur les cartes du débrief partent tous ensemble, sans rien changer à l'écran si on le demande. */
function soirNotes(o){palIds().forEach(id=>saveNote(id,Object.assign({quiet:true},o||{})));}

function viewSoir(){
  if(readOnly())return '<h1>Séance</h1><p class="empty">En lecture seule, on ne note pas de séance. Le suivi se lit dans l\'onglet Promo.</p>';
  const Z=soir(),ids=palIds(),tous=enFormation();
  if(!ids.length)Z.etape=1;
  const et=Z.etape,els=ids.map(id=>[id,S.eleves.get(id)]);
  let h='<h1>Séance</h1>'
    +'<div class="seance pal-date"><p class="lead">'+cap(longDate(S.seance))+'</p><button type="button" class="link" id="date-btn" data-action="date-ouvrir">Changer la date</button></div>';
  if(S.ui.dateOpen)h+='<p class="datebox"><label for="seance-date">Date de la séance</label><input type="date" id="seance-date" value="'+esc(S.seance)+'"></p>';
  h+='<nav class="steps" aria-label="Les trois temps de la séance">'
    +[[1,"Palanquée"],[2,"Préparer"],[3,"Débrief"]].map(x=>'<button type="button" class="step" id="soir-'+x[0]+'" data-action="soir-etape" data-e="'+x[0]+'"'
      +(et===x[0]?' aria-current="step"':"")+(x[0]>1&&!ids.length?" disabled":"")+'>'+x[1]+'</button>').join("")+'</nav>';

  if(et===1){
    h+='<h2>Qui est avec vous ?</h2>';
    if(!tous.length)return h+'<p class="empty">Aucun élève en formation pour l\'instant. Ajoutez-les dans l\'onglet Promo.</p>';
    h+='<p class="sub">Touchez vos élèves de ce soir. Un seul suffit.</p><ul class="pal-choix">'+tous.map(p=>{
        const on=ids.indexOf(p[0])>=0;
        return '<li><button type="button" class="pal-el" id="pal-'+esc(p[0])+'" data-action="pal-eleve" data-id="'+esc(p[0])+'" aria-pressed="'+on+'"><span class="nm">'+esc(p[1].nom)+'</span><small>'+stats(p[1]).acq+'/'+NC+' acquises</small></button></li>';
      }).join("")+'</ul>';
    // Dès qu'un élève est choisi, ce que le moniteur d'avant a laissé sur lui.
    if(ids.length)h+='<h2>La dernière fois</h2><ul class="dernieres">'+els.map(p=>{
        const d=derniere(p[1]);
        return '<li id="dern-'+esc(p[0])+'"><h3>'+esc(p[1].nom)+'</h3>'+(d?'<p class="by">'+cap(jourDe(d.d))+' '+fmtC(d.d)+' avec '+esc(d.who.map(monNom).join(" et "))+'</p>'+mots(d)+ceJour(d.xs):'<p class="by">Pas encore de séance notée.</p>')+'</li>';
      }).join("")+'</ul>';
    return h+'<button type="button" class="btn primary wide go" id="soir-suite" data-action="soir-etape" data-e="2"'+(ids.length?"":" disabled")+'>'+(ids.length?"Continuer avec "+plur(ids.length,"élève","élèves"):"Continuer")+'</button>';
  }

  const qui='<div class="pal-qui"><ul class="tags">'+els.map(p=>'<li>'+esc(p[1].nom)+'</li>').join("")+'</ul></div>';
  if(et===2){
    // Ce qu'il reste à travailler, en commençant par ce qui concerne le plus d'élèves.
    const reste=COMPS.map((c,i)=>({c:c,i:i,qui:els.filter(p=>compOf(p[1],c.id).n<2)})).filter(x=>x.qui.length).sort((a,b)=>b.qui.length-a.qui.length||a.i-b.i);
    h+=qui+'<h2>Que travaillez-vous ce soir ?</h2>';
    if(!reste.length)h+='<p class="box ok">Ces élèves ont déjà tout acquis.</p>';
    else h+='<p class="sub">Cochez ce que vous prévoyez. Vous le retrouverez au débrief, prêt à noter.</p><ul class="prevu">'+reste.map(x=>{
        const on=Z.comps.indexOf(x.c.id)>=0,tousLa=x.qui.length===els.length;
        return '<li><button type="button" class="pal-el" id="prevu-'+x.c.id+'" data-action="soir-comp" data-c="'+x.c.id+'" aria-pressed="'+on+'"><span class="nm">'+esc(x.c.t)+'</span>'
          +'<small>'+(tousLa?(els.length>1?"À travailler par tous":"À travailler"):"À travailler par "+x.qui.map(p=>esc(prenom(p[1]))).join(", "))+'</small></button></li>';
      }).join("")+'</ul>';
    const P=sea().plan;
    h+='<button type="button" class="card lien" id="go-seance" data-action="soir-assistant"><span class="nm">'+(P?"Séance préparée":"Proposer un déroulé avec l'IA")+'</span>'
      +'<span class="info">'+(P?esc(P.titre)+". Touchez pour la relire.":"L'assistant prépare une séance adaptée à ces élèves.")+'</span></button>';
    return h+'<button type="button" class="btn primary wide go" id="soir-debrief" data-action="soir-etape" data-e="3">Après la plongée, noter la séance</button>';
  }

  const prevues=COMPS.filter(c=>Z.comps.indexOf(c.id)>=0);
  h+='<h2>Débrief</h2><p class="sub">'+(prevues.length?"Les compétences prévues sont en tête de chaque élève.":"Aucune compétence n'a été cochée à la préparation. Ouvrez « Autres compétences » pour noter.")+' Chaque appui est enregistré tout de suite.</p>';
  els.forEach(p=>{
    const id=p[0],e=p[1],st=stats(e),ouvert=Z.plus===id;
    h+='<section class="carte-el" id="carte-'+esc(id)+'"><div class="carte-t"><h3>'+esc(e.nom)+'</h3><span class="fig'+(st.complet?" ok":"")+'">'+st.acq+'<small>/'+NC+'</small></span></div>'
      +(ouvert?COMPS:prevues).map(c=>{
        const s=compOf(e,c.id),tr=traceDe(s);
        return '<div class="pal-l" id="deb-'+esc(id)+'-'+c.id+'"><h4>'+esc(c.t)+'</h4>'+(tr?'<p class="trace">'+tr+'</p>':"")+troisReponses(id,c.id,s,e.nom+", "+c.t,false)+'</div>';
      }).join("")
      +'<p><button type="button" class="link" id="plus-'+esc(id)+'" data-action="soir-plus" data-id="'+esc(id)+'" aria-expanded="'+ouvert+'">'+(ouvert?"Revenir aux compétences prévues":"Autres compétences")+'</button></p>'
      +noteCarte(id,e)+'</section>';
  });
  return h+'<button type="button" class="btn primary wide go" id="soir-termine" data-action="soir-termine">Terminer la séance</button>';
}
/* Le mot sur un élève, dans sa carte de débrief : on dicte, on touche une étiquette, ou on reprend le mot déjà écrit pour un autre. */
function noteCarte(id,e){
  const val=noteValue(id,e),cible="e:"+id,rep=val?null:motDeCeSoir(id);
  return '<label class="lbl" for="note-'+esc(id)+'">Un mot sur '+esc(prenom(e))+'</label>'
    +'<textarea class="mot-in court" id="note-'+esc(id)+'" data-note="'+esc(id)+'" maxlength="800" placeholder="Facultatif. Pour dicter, touchez le micro de votre clavier."'+(iaOccupe(cible)?' readonly aria-busy="true"':"")+'>'+esc(val)+'</textarea>'
    +'<ul class="etiquettes">'+ETIQUETTES.map((t,i)=>'<li><button type="button" class="etq" data-action="etiquette" data-id="'+esc(id)+'" data-i="'+i+'">'+esc(t)+'</button></li>').join("")+'</ul>'
    +(rep?'<p class="reprise"><button type="button" class="link" data-action="reprendre-mot-carte" data-id="'+esc(id)+'">Reprendre mon mot écrit pour '+esc(prenom(rep.e))+'</button></p>':"")
    +outilsMot(cible,false);
}

/* Promo : la saison en trois vues, sans changer d'onglet. */
function viewPromo(){
  const v=S.ui.promo;
  const h='<nav class="steps" aria-label="Les vues de la promo">'
    +[["eleves","Élèves"],["comps","Compétences"],["tableau","Tableau"]].map(x=>'<button type="button" class="step" id="promo-'+x[0]+'" data-action="promo-vue" data-v="'+x[0]+'"'+(v===x[0]?' aria-current="step"':"")+'>'+x[1]+'</button>').join("")+'</nav>';
  return h+(v==="comps"?viewTableau("comps"):v==="tableau"?viewTableau("tableau"):viewEleves());
}

/* Un élève, sur une seule page : où il en est, ses dix compétences à modifier d'un appui, puis ses séances passées. */
function viewEleve2(id){
  const e=S.eleves.get(id);
  if(!e)return introuvable();
  const st=stats(e),ro=readOnly()||!!e.archive,js=parJour(e);
  const meta=[e.groupe||"","en formation depuis le "+fmt(e.debut),e.ref&&mon(e.ref)?"moniteur référent "+monNom(e.ref):""].filter(Boolean).join(", ");
  let h='<a class="back" href="#promo" data-go="promo">Promo</a><div class="tete"><h1>'+esc(e.nom)+chipEx(e)+'</h1>'
    +(readOnly()?"":'<button type="button" class="btn small" id="edit-eleve" data-action="modifier-eleve">Modifier</button>')+'</div>'
    +'<p class="lead">'+st.acq+(st.acq>1?" compétences acquises":" compétence acquise")+' sur '+NC+(e.archive?", dossier archivé":"")+'</p>'+bar10(e)
    +'<p class="sub" id="fiche-meta">'+esc(cap(meta))+'</p>'+boiteComplet(st);
  if(st.alerte==="depasse")h+='<section class="box bad"><p>Le délai fédéral de 15 mois est dépassé. Parlez-en au président.</p></section>';
  else if(st.alerte==="delai")h+='<section class="box warn"><p>Il reste '+plur(st.reste,"jour","jours")+' pour tout acquérir, c\'est la règle fédérale des 15 mois.</p></section>';
  h+='<div class="actions">'+(ro?"":'<button type="button" class="btn primary" id="noter-eleve" data-action="noter-eleve">Noter sa séance</button>')
    +(canExport()?'<button type="button" class="btn" id="exp-fiche" data-action="export-fiche">Télécharger la fiche</button>':"")+'</div>'
    +'<h2>Les 10 compétences</h2>'
    +(ro?"":'<p class="sub">Une correction ? Un appui suffit, elle est notée au '+fmtC(S.seance)+' à votre nom.</p>')
    +'<p class="aide"><button type="button" class="link" id="aide-btn" data-action="aide" aria-pressed="'+!!S.ui.aide+'">'+(S.ui.aide?"Masquer ce qu'il faut observer":"Afficher ce qu'il faut observer")+'</button></p>'
    +(S.ui.aide?'<p class="aide"><a class="link" id="aide-mft" href="'+MFT_URL+'" target="_blank" rel="noopener">Voir le détail dans le MFT Niveau 1 de la FFESSM</a></p>':"")
    +'<ol class="comps">';
  COMPS.forEach((c,i)=>{
    const s=compOf(e,c.id),tr=traceDe(s);
    h+='<li class="comp s'+s.n+'" id="comp-'+c.id+'"><div class="ct"><span class="num">'+(i+1)+'</span><div class="cx"><h3>'+esc(c.t)+'</h3>'
      +(S.ui.aide?'<p class="desc">'+esc(c.d)+'</p>':"")+(tr?'<p class="trace">'+tr+'</p>':"")+'</div></div>'
      +troisReponses(id,c.id,s,c.t,ro)+'</li>';
  });
  h+='</ol><h2>Séances passées</h2>';
  return h+(js.length?'<ol class="journal">'+js.map(j=>'<li><h3>'+cap(jourDe(j.d))+' '+fmt(j.d)+', '+esc(j.who.map(monNom).join(" et "))+'</h3>'+mots(j)+ceJour(j.xs)+'</li>').join("")+'</ol>'
    :'<p class="empty">Aucune séance notée pour l\'instant.</p>');
}
