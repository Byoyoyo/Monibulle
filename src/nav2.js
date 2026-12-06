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
    Z.gestes=ok&&Array.isArray(o.gestes)?o.gestes.filter(t=>!!themeDe(t)):[];
    Z.stades=ok&&o.stades&&typeof o.stades==="object"?o.stades:{};Z.tout=false;
    Z.niv=ok&&(o.niv==="T"||NIV_SOIR.indexOf(o.niv)>=0)?"T":"D";
    ["lieu","fait","sortie","pret"].forEach(k=>{Z[k]=ok&&typeof o[k]==="string"?o[k]:"";});
  }
  return Z;
}
function soirGarder(){try{const Z=S.ui.soir;localStorage.setItem(LS_SOIR,JSON.stringify({cle:Z.cle,etape:Z.etape,comps:Z.comps,gestes:Z.gestes,stades:Z.stades,niv:Z.niv,lieu:Z.lieu,fait:Z.fait,sortie:Z.sortie,pret:Z.pret}));}catch(e){}}
/* ===== Avec qui se fait la séance =====
   La palanquée se choisit parmi les débutants seuls, comme depuis le début, ou parmi tous les élèves du club, rangés par niveau.
   Le parcours vient ensuite de la palanquée, pas d'un réglage. Des débutants seuls, ce sont leurs gestes et leurs dix compétences.
   Dès qu'un élève Niveau 1, 2 ou 3 en fait partie, Préparer s'appuie sur le MFT des niveaux présents et le débrief garde
   ce qui a été fait, avec les noms, dans le carnet du club. */
const NIV_SOIR=["N1","N2","N3"];
const soirVue=()=>soir().niv==="T"?"T":"D";
/* La palanquée qui compte est celle que l'on voit : sous « Débutants », un élève d'un autre niveau choisi plus tôt est laissé de côté. */
function soirIds(){
  const d=palIds();
  if(soirVue()==="D")return d;
  return S.ui.pal.ids.filter(id=>{const e=S.eleves.get(id);return e&&!e.archive;}).sort((a,b)=>byNom([0,S.eleves.get(a)],[0,S.eleves.get(b)]));
}
const soirAutres=()=>soirVue()==="T"&&soirIds().some(id=>!estDebutant(S.eleves.get(id)));
/* Les MFT de la palanquée : celui du Niveau 1 pour un débutant, qui le prépare, celui de son niveau pour les autres. */
const soirMFT=ids=>NIV_SOIR.filter(n=>ids.some(id=>{const v=niveauDe(S.eleves.get(id));return (v==="D"?"N1":v)===n;}));
const soirChips=vue=>'<div class="saisons" id="soir-niv" role="group" aria-label="Les élèves montrés">'
  +[["D","Débutants"],["T","Tous les élèves"]].map(n=>'<button type="button" class="chip-s" id="soir-niv-'+n[0]+'" data-action="soir-niveau" data-n="'+n[0]+'" aria-pressed="'+(vue===n[0])+'">'+n[1]+'</button>').join("")+'</div>';
/* Tous les élèves du club, rangés par niveau. Les débutants gardent leur couleur et leur titre, pour ne pas les mêler aux autres par mégarde. */
function soirTous(ids){
  const tous=inscrits();
  if(!tous.length)return "";
  return '<p class="sub">Touchez vos élèves de ce soir, quel que soit leur niveau.</p>'+NIVEAUX.map(n=>{
    const L=tous.filter(p=>niveauDe(p[1])===n[0]),d=n[0]==="D";
    return L.length?'<h3 class="pal-niv'+(d?" deb":"")+'" id="pal-niv-'+n[0]+'">'+n[2]+'</h3><ul class="pal-choix">'+L.map(p=>{
        const on=ids.indexOf(p[0])>=0,k=d||S.carnetKo?0:seancesDe(p[1]).length;
        return '<li><button type="button" class="pal-el'+(d?" deb":"")+'" id="pal-'+esc(p[0])+'" data-action="pal-eleve" data-id="'+esc(p[0])+'" aria-pressed="'+on+'"><span class="nm">'+esc(p[1].nom)+'</span><small>'
          +(d?stats(p[1]).acq+'/'+NC+' acquises':k?plur(k,"séance","séances")+" au carnet":"Pas encore de séance")+'</small></button></li>';
      }).join("")+'</ul>':"";
  }).join("");
}
/* Le haut de l'écran, le même pour tous les niveaux : la date et les trois temps. */
function soirTete(et,n){
  let h='<h1>Séance</h1>'
    +'<div class="seance pal-date"><p class="lead">'+cap(longDate(S.seance))+'</p><button type="button" class="link" id="date-btn" data-action="date-ouvrir">Changer la date</button></div>';
  if(S.ui.dateOpen)h+='<p class="datebox"><label for="seance-date">Date de la séance</label><input type="date" id="seance-date" value="'+esc(S.seance)+'"></p>';
  return h+'<nav class="steps" aria-label="Les trois temps de la séance">'
    +[[1,"Palanquée"],[2,"Préparer"],[3,"Débrief"]].map(x=>'<button type="button" class="step" id="soir-'+x[0]+'" data-action="soir-etape" data-e="'+x[0]+'"'
      +(et===x[0]?' aria-current="step"':"")+(x[0]>1&&!n?" disabled":"")+'>'+x[1]+'</button>').join("")+'</nav>';
}
/* En arrivant au débrief, le lieu de la dernière fois et les compétences prévues sont déjà écrits. Le moniteur complète. */
function soirDebrief(){
  const Z=soir(),V=niveauS();
  if(Z.sortie&&S.sorties.get(Z.sortie))return;
  if(!Z.lieu&&!S.carnetKo){const e=S.eleves.get(soirIds()[0]),d=(e&&seancesDe(e)[0])||sortiesTriees()[0];Z.lieu=d?String(d[1].lieu||""):"";}
  if(!Z.fait){
    const L=V.mode==="pmt"?PMT_THEMES.filter(x=>V.themes.indexOf(x.id)>=0).map(x=>x.t)
      :nivsDe(V).reduce((a,n)=>a.concat(niveauMFT(n).comps.filter(c=>V.comps[n].indexOf(c.id)>=0).map(compNom)),[]);
    if(L.length)Z.fait=(V.mode==="pmt"?"Thèmes travaillés":"Compétences travaillées")+"\n"+L.map(x=>"- "+x).join("\n")+"\n";
  }
}
/* La séance d'une palanquée où plonge au moins un élève Niveau 1, 2 ou 3. */
function viewSoirNiveau(Z){
  const ids=soirIds();
  if(!ids.length)Z.etape=1;
  const et=Z.etape,els=ids.map(id=>[id,S.eleves.get(id)]);
  let h=soirTete(et,ids.length);
  if(et===1){
    h+='<h2>Qui est avec vous ?</h2>'+soirChips("T")+soirTous(ids);
    // Seb, le 6 décembre 2026 : on ne mélange normalement pas les débutants avec les autres. L'appli le rappelle sans l'empêcher.
    if(els.some(p=>estDebutant(p[1])))h+='<p class="box warn" id="soir-mixte">Cette palanquée mélange débutants et autres niveaux. En principe on ne le fait pas. Si vous continuez, la séance se garde au carnet. Les compétences des débutants se notent alors depuis leur fiche, dans l\'onglet Élèves.</p>';
    // Dès qu'un élève est choisi, ce que le carnet garde de sa dernière séance. Sans aucune séance au carnet, la rubrique n'apparaît pas.
    if(ids.length&&!S.carnetKo&&els.some(p=>seancesDe(p[1]).length))h+='<h2>La dernière fois</h2><ul class="dernieres">'+els.map(p=>{
        const d=seancesDe(p[1])[0],s=d&&d[1];
        return '<li id="dern-'+esc(p[0])+'"><h3>'+esc(p[1].nom)+'</h3>'+(s?'<p class="by">'+esc(cap(dateCarnet(s.date))+(s.lieu?", "+s.lieu:"")+(s.monNom?", avec "+s.monNom:""))+'</p>'
          +(s.fait?'<details class="cn-fait"><summary>Ce qui a été fait</summary><p>'+esc(s.fait)+'</p></details>':""):'<p class="by">Pas encore de séance au carnet.</p>')+'</li>';
      }).join("")+'</ul>';
    return h+'<button type="button" class="btn primary wide go" id="soir-suite" data-action="soir-etape" data-e="2"'+(ids.length?"":" disabled")+'>'+(ids.length?"Continuer avec "+plur(ids.length,"élève","élèves"):"Continuer")+'</button>';
  }
  const qui='<div class="pal-qui"><ul class="tags">'+els.map(p=>'<li>'+esc(p[1].nom)+'</li>').join("")+'</ul></div>';
  if(et===2){
    // Les MFT des niveaux de la palanquée sont choisis d'avance, l'effectif aussi. Une seule fois par composition : le moniteur peut ensuite en changer.
    const V=niveauS(),mft=soirMFT(ids),cle=Z.cle+"|"+mft.join("+");
    if(Z.pret!==cle){V.nivs=mft.slice();V.fiche="";if(NV_EFF.indexOf(String(ids.length))>=0)V.eff=String(ids.length);Z.pret=cle;soirGarder();}
    return h+qui+niveauCorps({seance:true});
  }
  const deja=Z.sortie&&!S.carnetKo?S.sorties.get(Z.sortie):null;
  h+=qui+'<h2>Débrief</h2>';
  if(S.carnetKo)return h+'<p class="box warn" id="cn-ko">Le carnet n\'est pas encore ouvert pour ce club. Il le sera dès que les règles de la base auront été mises à jour.</p>';
  return h+'<p class="sub" id="soir-deb">Gardez la trace de la séance, avec les noms. Elle rejoint le carnet du club et la page de chaque élève.</p>'
    +'<div class="field"><label for="soir-lieu">Lieu</label><input id="soir-lieu" maxlength="'+CN_MAX.lieu+'" autocomplete="off" list="cn-lieux" placeholder="Le nom de la fosse ou de la piscine" value="'+esc(Z.lieu)+'"></div>'
    +'<datalist id="cn-lieux">'+lieuxConnus().map(l=>'<option value="'+esc(l)+'">').join("")+'</datalist>'
    +'<div class="field"><label for="soir-fait">Ce qui a été fait</label><textarea id="soir-fait" rows="9" maxlength="'+CN_MAX.fait+'">'+esc(Z.fait)+'</textarea>'
    +'<p class="hint">Les exercices, les profondeurs, ce qu\'il faudra reprendre la prochaine fois.</p></div>'
    +(niveauS().plan?'<p><button type="button" class="link" id="soir-recopier" data-action="soir-recopier">Recopier la séance proposée par l\'assistant</button></p>':"")
    +(deja?'<p class="box ok" id="soir-deja">Cette séance est déjà au carnet. Un nouvel enregistrement la met à jour.</p>':"")
    +'<button type="button" class="btn primary wide go" id="soir-carnet" data-action="soir-carnet">'+(deja?"Mettre à jour le carnet":"Enregistrer la séance")+'</button>';
}
/* Les mots en cours sur les cartes du débrief partent tous ensemble, sans rien changer à l'écran si on le demande. */
function soirNotes(o){palIds().forEach(id=>saveNote(id,Object.assign({quiet:true},o||{})));}

function viewSoir(){
  if(readOnly())return '<h1>Séance</h1><p class="empty">En lecture seule, on ne note pas de séance. Le suivi se lit dans l\'onglet Élèves.</p>';
  const Z=soir(),vue=soirVue();
  if(soirAutres())return viewSoirNiveau(Z);
  const ids=soirIds(),tous=enFormation();
  if(!ids.length)Z.etape=1;
  const et=Z.etape,els=ids.map(id=>[id,S.eleves.get(id)]);
  let h=soirTete(et,ids.length);

  if(et===1){
    h+='<h2>Qui est avec vous ?</h2>'+soirChips(vue);
    if(vue==="T"&&!inscrits().length)return h+'<p class="empty" id="soir-vide">Aucun élève pour l\'instant. Ajoutez-les dans l\'onglet Élèves.</p>';
    if(vue==="D"&&!tous.length)return h+'<p class="empty">Aucun élève en formation pour l\'instant. Ajoutez-les dans l\'onglet Élèves.</p>';
    h+=vue==="T"?soirTous(ids):'<p class="sub">Touchez vos élèves de ce soir. Un seul suffit.</p><ul class="pal-choix">'+tous.map(p=>{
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
  const gestes=Z.gestes.map(themeDe).filter(Boolean);
  if(et===2){
    // Le geste est le fil de la soirée. On propose ceux des compétences qui restent à ces élèves, les plus partagées d'abord.
    const parComp=COMPS.map((c,i)=>({c:c,i:i,qui:els.filter(p=>compOf(p[1],c.id).n<2)}));
    const reste=parComp.filter(x=>x.qui.length).sort((a,b)=>b.qui.length-a.qui.length||a.i-b.i);
    h+=qui+'<h2>Quel geste travaillez-vous ce soir ?</h2>'
      +(reste.length||Z.tout?'<p class="sub">Un ou deux gestes suffisent pour une séance. Ils sont rangés par compétence.</p>':'<p class="box ok">Ces élèves ont déjà tout acquis.</p>');
    // Sans « Voir tous les gestes », l'écran montre ce qui reste à travailler, puis les gestes cochés dans une compétence déjà acquise.
    // Un geste choisi ne disparaît jamais de l'écran : il partirait sinon chez l'assistant sans que le moniteur le voie.
    const coches=x=>THEMES.filter(t=>t.comp===x.c.id&&Z.gestes.indexOf(t.id)>=0);
    const montrees=Z.tout?parComp.map(x=>[x,null]):reste.map(x=>[x,null]).concat(parComp.filter(x=>!x.qui.length&&coches(x).length).map(x=>[x,coches(x)]));
    montrees.forEach(y=>{
      const x=y[0],tousLa=x.qui.length===els.length;
      h+='<section class="gr-comp" id="gr-'+x.c.id+'"><h3>'+esc(x.c.t)+'</h3><p class="by">'
        +(!x.qui.length?"Acquise par tous":tousLa?(els.length>1?"À travailler par tous":"À travailler"):"À travailler par "+x.qui.map(p=>esc(prenom(p[1]))).join(", "))+'</p><ul class="etiquettes">'
        +(y[1]||THEMES.filter(t=>t.comp===x.c.id)).map(t=>{
          // Un geste dont un prérequis manque à un élève du soir le signale, sans empêcher de le choisir.
          const ko=manquesPrereq(t.id,els).some(m=>m.qui.length);
          return '<li><button type="button" class="etq geste'+(ko?" prq-ko":"")+'" id="ge-'+t.id+'" data-action="soir-geste" data-t="'+t.id+'" aria-pressed="'+(Z.gestes.indexOf(t.id)>=0)+'">'+esc(t.t)
            +(ko?'<span class="etq-prq">Prérequis à revoir</span>':"")+'</button></li>';
        }).join("")+'</ul></section>';
    });
    h+='<p class="mt16"><button type="button" class="link" id="soir-tout" data-action="soir-tout" aria-pressed="'+!!Z.tout+'">'+(Z.tout?"Ne montrer que ce qui reste à travailler":"Voir tous les gestes")+'</button></p>';
    if(gestes.length){
      // Pour chaque geste choisi, où en est chacun dans le cursus, et l'étape qui en découle pour ce soir.
      h+='<h2>Ce soir</h2>';
      gestes.forEach(t=>{
        const st=stadeSoir(t.id,els);
        h+='<section class="ce-soir" id="cs-'+t.id+'"><h3>'+esc(t.t)+'</h3><ul class="cursus">'
          +els.map(p=>'<li><b>'+esc(prenom(p[1]))+'</b>, '+cursusTexte(p[1],t.id)+'</li>').join("")+'</ul>'
          +prereqHTML(t.id,els)
          +'<div class="field"><label for="stade-'+t.id+'">Étape de ce soir</label><select id="stade-'+t.id+'" data-stade="'+t.id+'">'
          +STADES.map(s=>'<option value="'+s[0]+'"'+(st===s[0]?" selected":"")+'>'+s[1].split(",")[0]+'</option>').join("")+'</select>'
          +(Z.stades[t.id]?"":'<p class="hint">Étape proposée d\'après le cursus. Vous pouvez la changer.</p>')+'</div></section>';
      });
    }
    // L'assistant prépare une seule séance pour tous les gestes choisis. Le débrief, lui, s'ouvre par l'étape « Débrief » en haut de l'écran.
    const P=sea().plan,memes=!!P&&Array.isArray(P.themes)&&P.themes.join("|")===Z.gestes.join("|"),noms=gestes.map(t=>t.t).join(gestes.length===2?" et ":", ");
    h+='<button type="button" class="card lien ia" id="go-seance" data-action="soir-assistant"><span class="nm">'+(memes?"Séance préparée":"Proposer un déroulé avec l'IA")+'</span>'
      +'<span class="info">'+(memes?esc(P.titre)+". Touchez pour la relire.":gestes.length?"L'assistant prépare la séance « "+esc(noms)+" » pour ces élèves.":"Choisissez d'abord un geste.")+'</span></button>';
    return h+'<p class="hint center" id="soir-apres">Après la plongée, touchez « Débrief » en haut de l\'écran pour noter la séance.</p>';
  }

  // Les compétences du soir : celles des gestes choisis, et celles demandées depuis l'onglet Promo.
  const compsSoir=COMPS.filter(c=>Z.comps.indexOf(c.id)>=0||gestes.some(t=>t.comp===c.id));
  h+='<h2>Débrief</h2><p class="sub">'+(gestes.length?"Dites où en est chacun sur le geste du soir. Validez la compétence quand vous la jugez acquise.":compsSoir.length?"Les compétences prévues sont en tête de chaque élève.":"Aucun geste n'a été choisi à la préparation. Ouvrez « Autres compétences » pour noter.")+' Chaque appui est enregistré tout de suite.</p>';
  els.forEach(p=>{
    const id=p[0],e=p[1],st=stats(e),ouvert=Z.plus===id;
    h+='<section class="carte-el" id="carte-'+esc(id)+'"><div class="carte-t"><h3>'+esc(e.nom)+'</h3><span class="fig'+(st.complet?" ok":"")+'">'+st.acq+'<small>/'+NC+'</small></span></div>'
      // Deux suivis sur la même carte, chacun dans son bloc avec un titre et une phrase qui dit à quoi il sert :
      // les exercices de ce soir, notés sur leur propre échelle, puis les compétences officielles du Niveau 1.
      +(gestes.length?'<div class="bloc bloc-g" id="bg-'+esc(id)+'"><p class="bloc-t">Ce soir dans l\'eau</p><p class="bloc-s">Comment chaque exercice s\'est passé.</p>'
      +gestes.map(t=>{
        const moi=e.j&&e.j[jkey(S.seance,"g-"+t.id,S.actif)],n=moi?moi.n:-1,at=' data-action="geste" data-id="'+esc(id)+'" data-t="'+t.id+'"';
        const avant=cursusAvant(e,t.id).length;
        return '<div class="pal-l geste-l" id="dg-'+esc(id)+'-'+t.id+'"><h4>'+esc(t.t)+'</h4><p class="trace">'+(avant?cap(cursusTexte(e,t.id)):"Pas encore noté")+'</p>'
          +'<div class="seg" role="group" aria-label="'+esc(e.nom+", "+t.t)+'">'+GBTN.map((lib,k)=>'<button type="button" class="g'+k+'" id="gv-'+esc(id)+'-'+t.id+'-'+k+'" aria-pressed="'+(n===k)+'"'+at+' data-n="'+k+'">'+lib+'</button>').join("")+'</div></div>';
      }).join("")+'</div>':"")
      +(ouvert||compsSoir.length?'<div class="bloc bloc-c" id="bc-'+esc(id)+'"><p class="bloc-t">Compétences du Niveau 1</p><p class="bloc-s">'
        +(ouvert?"Les dix compétences officielles. Changez-en une seulement si ce soir fait avancer l\'élève."
          :"Les compétences officielles liées à cette séance. Changez-les seulement si ce soir fait avancer l\'élève.")+'</p>'
      +(ouvert?COMPS:compsSoir).map(c=>{
        const s=compOf(e,c.id),tr=traceDe(s);
        return '<div class="pal-l" id="deb-'+esc(id)+'-'+c.id+'"><h4>'+esc(c.t)+'</h4>'+(tr?'<p class="trace">'+tr+'</p>':"")+troisReponses(id,c.id,s,e.nom+", "+c.t,false)+'</div>';
      }).join("")+'</div>':"")
      +'<p><button type="button" class="link" id="plus-'+esc(id)+'" data-action="soir-plus" data-id="'+esc(id)+'" aria-expanded="'+ouvert+'">'+(ouvert?"Revenir aux compétences du soir":"Autres compétences")+'</button></p>'
      +noteCarte(id,e)+'</section>';
  });
  return h+'<button type="button" class="btn primary wide go" id="soir-termine" data-action="soir-termine">Terminer la séance</button>';
}
/* ===== Le cursus : pour chaque élève, les gestes travaillés, séance après séance =====
   Une séance sur un geste est une ligne du journal de l'élève : le geste, l'étape travaillée, et où il en est à la fin. */
/* Les mots du moniteur de plongée pour un geste. */
const GNIV=["Non acquis","Partiellement acquis","Acquis"];
/* Sur les boutons et les pastilles, le mot court se lit mieux. */
const GBTN=["Non acquis","Partiellement","Acquis"];
function cursus(e,tid){
  return Object.keys((e&&e.j)||{}).map(k=>e.j[k]).filter(x=>x&&x.k==="geste"&&x.ref===tid)
    .sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:String(a.ts||"")<String(b.ts||"")?-1:1);
}
/* Ce qui a été fait avant la séance en cours de saisie : c'est ce qui décide de l'étape de ce soir. */
function cursusAvant(e,tid){return cursus(e,tid).filter(x=>x.d<S.seance||(x.d===S.seance&&x.m!==S.actif));}
function cursusTexte(e,tid,tout){
  const c=tout?cursus(e,tid):cursusAvant(e,tid);
  if(!c.length)return "jamais travaillé";
  const d=c[c.length-1];
  return plur(c.length,"séance","séances")+", "+GNIV[d.n].toLowerCase()+" le "+fmtC(d.d)+" avec "+esc(monNom(d.m));
}
/* ===== Les prérequis, vus pour chaque élève =====
   Un prérequis est prêt quand l'élève l'a noté « Partiellement acquis » ou « Acquis » à sa dernière séance, ou quand la compétence
   du Niveau 1 dont il relève est acquise. L'appli le signale, elle n'interdit rien : c'est le moniteur qui décide. */
const PRQ_TXT={jamais:"non acquis",revoir:"non acquis",progres:"partiellement acquis",maitrise:"acquis",acquis:"acquis"};
const prqPret=x=>x==="acquis"||x==="maitrise"||x==="progres";
function etatPrereq(e,tid){
  const t=themeDe(tid);
  if(t&&t.comp&&compOf(e,t.comp).n===2)return "acquis";
  const c=cursusAvant(e,tid);
  return !c.length?"jamais":["revoir","progres","maitrise"][c[c.length-1].n];
}
/* ===== L'aide : une bulle « ? » à côté de ce qui peut surprendre, et une page de questions ===== */
const INFOS={
  prq:["Les prérequis","Un prérequis est un geste à savoir faire avant d'en aborder un autre. Pour vider son masque, il faut d'abord la dissociation bucco-nasale.","Il est prêt quand l'élève l'a noté partiellement acquis ou acquis, ou quand la compétence qui le contient est acquise. Sinon, l'assistant commence la séance par un rappel."],
  gestes:["Gestes et compétences","Les 10 compétences sont celles de la fiche de suivi FFESSM. Chacune regroupe plusieurs gestes travaillés dans l'eau.","Les gestes se notent à chaque séance, ou ici en touchant le geste. Dès qu'un geste est noté « Partiellement » ou « Acquis », sa compétence passe en « Partiellement ». Un geste « Non acquis » ne suffit pas. Elle se valide à part, avec le bouton « Acquise », quand vous jugez l'ensemble acquis. Quand tous ses gestes sont acquis, la fiche propose de la valider d'un appui."],
  couleurs:["Les couleurs","Vert, c'est acquis. Un geste compte comme acquis quand il a été noté ainsi, ou quand sa compétence est acquise. Orange, c'est partiellement acquis ou non acquis, y compris un geste jamais noté.","Les mêmes couleurs servent partout, sur la fiche de l'élève comme dans les prérequis."]
};
const infoB=k=>'<button type="button" class="info-b" data-action="info" data-k="'+k+'" aria-label="Aide, '+esc(INFOS[k][0].toLowerCase())+'">?</button>';
function openInfo(k){
  const x=INFOS[k];if(!x)return;
  openModal('<h2 id="mt">'+esc(x[0])+'</h2>'+x.slice(1).map(p=>'<p class="mt8">'+esc(p)+'</p>').join("")
    +'<div class="actions"><button type="button" class="btn primary" data-action="fermer-modal">Compris</button><button type="button" class="btn" id="info-faq" data-action="faq">Toutes les questions</button></div>');
}
const FAQ=[
  ["Comment noter une séance ?","Dans l'onglet Séance, choisissez les élèves de la palanquée et les gestes du soir. Après la plongée, notez chaque geste et, si besoin, les compétences, puis touchez « Terminer la séance »."],
  ["Quelle différence entre un geste et une compétence ?",INFOS.gestes[1]+" "+INFOS.gestes[2]],
  ["Comment valider un geste déjà acquis ?","Ouvrez la fiche de l'élève dans l'onglet Élèves, dépliez « Les gestes » sous la compétence, puis touchez le geste et choisissez « Acquis ». C'est noté à votre nom et à la date de séance."],
  ["Comment valider une compétence ?","Sur la fiche de l'élève, touchez « Acquise » sous la compétence. La date et votre nom sont enregistrés. Seul un moniteur E1 ou plus peut le faire."],
  ["Qu'est-ce qu'un prérequis ?",INFOS.prq[1]+" "+INFOS.prq[2]],
  ["D'où viennent les prérequis ?","Le MFT ne fixe pas de liste de prérequis. Ils viennent des supports de la formation initiateur E1 et de comités départementaux FFESSM. La source est indiquée sous chaque prérequis. Ceux marqués « Choix pédagogique » restent à valider par le club."],
  ["Sur quoi s'appuie l'assistant de séance ?","Sur le MFT Niveau 1 de la FFESSM, la référence de tous les clubs, et sur le cadre réglementaire du Code du sport. Vous pouvez lire le passage du MFT de chaque compétence dans « Préparer ». L'assistant ne doit jamais le contredire, mais vous restez responsable de la séance."],
  ["Que veulent dire les couleurs ?",INFOS.couleurs[1]+" "+INFOS.couleurs[2]],
  ["Comment indiquer qu'un élève a validé son Niveau 1 ?","Quand les 10 compétences sont acquises, la fiche de l'élève propose « Valider le Niveau 1 ». Sinon, touchez « Modifier » puis « Clore la formation », validée ou non. L'élève passe dans les archives avec tout son historique. Réservé à l'administrateur."],
  ["Comment passer à la saison suivante ?","Dans l'onglet Club, touchez « Passer à la saison suivante ». Les élèves qui ont tout acquis ou dont le délai est dépassé sont proposés à l'archivage. Les autres restent en formation et gardent l'étiquette de leur saison d'inscription. Réservé à l'administrateur."],
  ["Où retrouver les anciens élèves ?","Dans l'onglet Club, ouvrez « Élèves archivés ». Ils sont rangés par saison, avec leur issue, et leur fiche reste téléchargeable."],
  ["Je me suis trompé, comment corriger ?","Touchez simplement la bonne réponse. La nouvelle note remplace la vôtre du même jour, et l'historique garde la trace des autres séances."],
  ["Comment montrer les gestes en vidéo aux élèves ?","L'onglet Leçons réunit les gestes du Niveau 1 en vidéo. Vos élèves y entrent par le lien du club, avec le code des élèves. Ce code n'ouvre que cette section, ils ne voient ni le suivi ni les autres élèves."],
  ["À quoi sert l'onglet Programmes ?","À préparer un déroulé à partager, à part du suivi du Niveau 1. « Séance tous niveaux » propose une séance pour un, deux ou trois niveaux ensemble, avec ou sans scaphandre, en piscine de 2 m comme en fosse. « Programme fosse » couvre une sortie avec plusieurs groupes, chacun avec son encadrant et sa profondeur maximale. Rien n'y est noté sur les élèves."],
  ["Peut-on préparer le Niveau 2 ou le Niveau 3 dans un bassin de 2 m ?","Oui, c'est le quotidien de beaucoup de clubs. L'assistant y prépare les gestes de base de la compétence, à l'horizontale ou en surface, et dit ce qui restera pour la fosse ou le milieu naturel. Le MFT demande que les compétences du Niveau 2 et du Niveau 3 soient acquises en milieu naturel. En bassin, on s'entraîne."],
  ["Peut-on ajouter un élève du Niveau 2 ou du Niveau 3 ?","Oui. Un moniteur, comme l'administrateur, ajoute un élève dans l'onglet Élèves et choisit son niveau, Débutant, Niveau 1, Niveau 2 ou Niveau 3. Un débutant prépare le Niveau 1, avec tout le suivi des dix compétences. Un plongeur Niveau 1, 2 ou 3 apparaît dans la liste du club avec son niveau, et sa page montre ses séances du carnet. Dans l'onglet Séance, il se choisit sous « Tous les élèves ». Il n'entre pas dans le tableau du groupe. Modifier ou retirer un élève reste réservé à l'administrateur."],
  ["Comment garder la trace d'une sortie en fosse ?","Dans l'onglet Séance, touchez « Tous les élèves », choisissez vos plongeurs, puis ouvrez « Débrief » après la plongée. Notez le lieu et ce qui a été fait, la séance rejoint le carnet avec leurs noms. Pour une séance avec quelqu'un qui n'est pas dans la liste du club, ouvrez « Carnet des séances » dans l'onglet Programmes, puis « Enregistrer une séance ». Tous les moniteurs du club lisent le carnet, chacun y modifie ses propres séances."],
  ["Comment préparer une séance pour des élèves Niveau 1, 2 ou 3 ?","Dans l'onglet Séance, touchez « Tous les élèves » en haut de l'écran. Tout le club est rangé par niveau, et une palanquée peut réunir des Niveau 1, 2 et 3. À l'étape « Préparer », choisissez une ou deux compétences du MFT et l'assistant propose la séance. Après la plongée, « Débrief » garde ce qui a été fait, avec les noms, dans le carnet du club. Le suivi des dix compétences reste réservé aux débutants, qui préparent le Niveau 1 et que l'on ne mélange pas aux autres en principe."],
  ["Que vérifie l'appli dans un programme fosse ?","La profondeur de chaque étape. Elle calcule la limite de chaque groupe d'après le fond de la fosse, le niveau en formation et l'encadrant, selon le Code du sport et le MFT. Une étape qui dépasse cette limite est écartée et signalée. Le directeur de plongée relit toujours le programme, il reste responsable de la plongée."]
];
function viewAide(){
  return '<a class="back" href="#club" data-go="club">Club</a><h1>Questions fréquentes</h1>'
    +'<div class="faq" id="faq">'+FAQ.map((q,i)=>'<details id="faq-'+i+'"><summary>'+esc(q[0])+'</summary><p>'+esc(q[1]).replace(/« /g,"«\u00a0").replace(/ »/g,"\u00a0»")+'</p></details>').join("")+'</div>';
}
/* Une pastille : la couleur dit si c'est prêt, le texte dit pourquoi. */
const pastille=(etat,texte,id)=>'<span class="pas pas-'+etat+'"'+(id?' id="'+id+'"':"")+'>'+texte+'</span>';
/* Les gestes d'une compétence sur la fiche élève. Compétence acquise, la liste se replie pour garder la page courte. */
function gestesEleve(e,c,s){
  const ts=THEMES.filter(t=>t.comp===c.id);
  if(!ts.length)return "";
  const ro=readOnly(),eid=S.route.id,gs=ts.map(t=>[t,etatGeste(e,t.id)]);
  const ok=gs.filter(x=>x[1].e==="maitrise"||x[1].e==="acquis").length;
  const ul='<ul class="gestes-el">'+gs.map(x=>{const t=x[0],g=x[1],d=g.c[g.c.length-1];
    const corps='<span class="g-nm">'+esc(t.t)+'</span>'+pastille(g.e==="jamais"?"revoir":g.e,GESTE_TXT[g.e])
      +(d?'<span class="g-d">'+plur(g.c.length,"séance","séances")+', dernière le '+fmtC(d.d)+' avec '+esc(monNom(d.m))+'</span>'
        :g.e==="acquis"?'<span class="g-d">Pas noté à part, la compétence est acquise</span>':"");
    return '<li id="gst-'+t.id+'">'+(ro?'<div class="g-l">'+corps+'</div>'
      :'<button type="button" class="g-l" id="gb-'+t.id+'" data-action="geste-fiche" data-e="'+esc(eid)+'" data-t="'+t.id+'">'+corps+'</button>')+'</li>';}).join("")+'</ul>';
  // Tous les gestes sont acquis mais la compétence ne l'est pas encore : on propose de la valider d'un appui.
  // La décision reste au moniteur, la compétence ne bascule jamais toute seule.
  const tous=!ro&&s.n!==2&&ok===ts.length?'<div class="g-tous" id="gt-'+c.id+'"><p>Tous les gestes de cette compétence sont acquis.</p>'
    +'<button type="button" class="btn primary" id="gtv-'+c.id+'" data-action="niveau" data-e="'+esc(eid)+'" data-c="'+c.id+'" data-n="2">Valider la compétence</button></div>':"";
  // L'inverse : la compétence est acquise, mais un geste a été noté depuis comme non ou partiellement acquis. On le signale,
  // et on propose de la repasser en « Partiellement ». Elle ne redescend jamais toute seule.
  const recul=!ro&&s.n===2&&gs.some(x=>x[1].e==="revoir"||x[1].e==="progres")?'<div class="g-recul" id="gr-'+c.id+'"><p>Un geste n\'est plus noté acquis. La compétence reste acquise tant que vous ne la changez pas.</p>'
    +'<button type="button" class="btn" id="grv-'+c.id+'" data-action="niveau" data-e="'+esc(eid)+'" data-c="'+c.id+'" data-n="1">Repasser en Partiellement</button></div>':"";
  return tous+recul+'<details class="gestes-pli" id="gpl-'+c.id+'"><summary><span>Les gestes</span><span class="g-som">'+ok+' sur '+ts.length+' acquis</span></summary>'
    +(ro?"":'<p class="g-aide">Touchez un geste pour noter où en est l\'élève, même hors séance.</p>')+ul+'</details>';
}
/* Noter un geste depuis la fiche de l'élève, par exemple un geste déjà validé ailleurs. Même ligne de journal qu'en débrief. */
function openGesteFiche(eid,tid){
  const e=S.eleves.get(eid),t=themeDe(tid);if(!e||!t)return;
  withActor(()=>{
    const prev=e.j&&e.j[jkey(S.seance,"g-"+tid,S.actif)];
    openModal('<h2 id="mt">'+esc(t.t)+'</h2><p class="sub">'+esc(e.nom)+', noté au '+fmtC(S.seance)+' à votre nom.</p>'
      +'<div class="seg g-seg" role="group" aria-label="Où en est l\'élève">'
      +GBTN.map((l,n)=>'<button type="button" class="g'+(n===2?2:n===1?1:0)+'" id="gf-'+n+'" aria-pressed="'+!!(prev&&prev.n===n)+'" data-action="geste-n" data-e="'+esc(eid)+'" data-t="'+tid+'" data-n="'+n+'">'+l+'</button>').join("")+'</div>'
      +'<p class="hint">Acquis ou partiellement acquis, le geste compte comme prérequis prêt. La compétence, elle, se valide avec le bouton « Acquise ».</p>'
      +'<div class="actions"><button type="button" class="btn" data-action="fermer-modal">Annuler</button></div>');
  });
}
function poserGesteFiche(eid,tid,n){
  withActor(()=>{
    const e=S.eleves.get(eid),t=themeDe(tid);
    if(!e||!t||e.archive||readOnly())return;
    const key=jkey(S.seance,"g-"+tid,S.actif),patch={j:{},maj:now()};
    patch.j[key]={k:"geste",ref:tid,n:n,e:stadeDe(e,tid),d:S.seance,m:S.actif,uid:S.uid,ts:now(),fiche:true};
    leverComp(e,t,patch,n);
    closeModal();saved(patchDoc("eleves",eid,patch));
  });
}
/* Sur la fiche d'un élève, où il en est sur un geste, toutes séances comprises. */
function etatGeste(e,tid){
  const c=cursus(e,tid),t=themeDe(tid),k=t&&t.comp?compOf(e,t.comp):null,der=c[c.length-1];
  // Une compétence validée après la dernière note du geste l'emporte : le geste est acquis avec elle.
  if(k&&k.n===2&&(!der||(k.d&&der.d<k.d&&der.n<2)))return {e:der&&der.n===2?"maitrise":"acquis",c:c};
  if(der)return {e:["revoir","progres","maitrise"][der.n],c:c};
  return {e:"jamais",c:c};
}
/* Jamais noté ou noté non acquis, c'est la même chose pour le moniteur : « Non acquis ». */
const GESTE_TXT={jamais:"Non acquis",revoir:"Non acquis",progres:"Partiellement",maitrise:"Acquis",acquis:"Acquis"};
/* Pour chaque prérequis du geste, les élèves pour qui il n'est pas prêt. */
function manquesPrereq(tid,els){
  return prereqDe(tid).p.map(p=>({p:p,qui:(els||[]).map(x=>[x[1],etatPrereq(x[1],p)]).filter(q=>!prqPret(q[1]))}));
}
function prereqHTML(tid,els){
  const P=prereqDe(tid),L=manquesPrereq(tid,els),autres=P.a||[];
  const srcs=Array.from(new Set([P.src].concat(autres.map(a=>a[1])))).map(s=>PRQ_SOURCES[s]);
  let h='<div class="prq" id="prq-'+tid+'"><p class="prq-t">Prérequis'+infoB("prq")+'</p>';
  if(!PREREQ[tid])return h+'<p class="prq-vide">Aucun prérequis noté pour ce geste.</p></div>';
  if(!L.length&&!autres.length)return h+'<p class="prq-vide">Aucun prérequis.</p><p class="prq-src">'+esc(srcs.join(". "))+'</p></div>';
  // Les élèves concernés, dans l'ordre de la palanquée.
  const qui=(els||[]).map(x=>[x,L.filter(m=>m.qui.some(q=>q[0]===x[1]))]).filter(x=>x[1].length);
  if(qui.length)h+='<div class="prq-alerte" id="prq-a-'+tid+'"><p>À revoir avant ce geste</p><ul>'
    +qui.map(x=>'<li><a href="#e-'+esc(x[0][0])+'" data-go="e-'+esc(x[0][0])+'">'+esc(prenom(x[0][1]))+'</a>, '+esc(x[1].map(m=>{const t=themeDe(m.p);return (t?t.t:m.p).toLowerCase();}).join(", "))+'</li>').join("")
    +'</ul><p class="prq-ia">L\'assistant ouvrira la séance par un rappel.</p></div>';
  else if(L.length)h+='<p class="prq-pret" id="prq-a-'+tid+'">Prêts pour '+((els||[]).length>1?"toute la palanquée":"cet élève")+'.</p>';
  if(autres.length)h+='<p class="prq-verif">À vérifier aussi dans l\'eau, '+esc(autres.map(a=>a[0].charAt(0).toLowerCase()+a[0].slice(1)).join(", "))+'.</p>';
  h+='<details class="prq-det" id="prq-d-'+tid+'"><summary>Voir le détail élève par élève</summary><ul class="prq-l">'+L.map(x=>{const t=themeDe(x.p);
      return '<li class="'+(x.qui.length?"ko":"ok")+'" id="prq-'+tid+'-'+x.p+'"><b>'+esc(t?t.t:x.p)+'</b><span class="etat">'
        +(els||[]).map(p=>{const et=etatPrereq(p[1],x.p);return pastille(prqPret(et)?"ok":"ko",esc(prenom(p[1]))+", "+PRQ_TXT[et]);}).join("")+'</span></li>';}).join("")
    +autres.map((a,i)=>'<li class="info" id="prq-'+tid+'-a'+i+'"><b>'+esc(a[0])+'</b><span class="etat">À vérifier par le moniteur</span></li>').join("")+'</ul>'
    +'<p class="prq-src">'+esc(srcs.join(". "))+'</p></details>';
  return h+'</div>';
}
/* L'étape qui attend un élève sur un geste : initiation s'il ne l'a jamais travaillé, maîtrise s'il l'a réussi, sinon perfectionnement. */
function stadeDe(e,tid){const c=cursusAvant(e,tid);return !c.length?1:c[c.length-1].n===2?3:2;}
/* L'étape du soir pour la palanquée : celle du moins avancé, sauf si le moniteur en a choisi une autre. */
function stadeSoir(tid,els){const Z=S.ui.soir;return Z.stades[tid]||String(els.length?Math.min.apply(null,els.map(p=>stadeDe(p[1],tid))):1);}
/* Où en est l'élève sur le geste, noté par le moniteur à la fin de la séance. */
/* La compétence suit ses gestes. Un geste noté « Partiellement » ou « Acquis » fait passer une compétence « Non acquise » en « Partiellement ».
   Si plus aucun de ses gestes n'est partiellement acquis, une compétence « Partiellement » revient à « Non acquise ».
   Elle ne passe jamais « Acquise » toute seule et ne quitte jamais « Acquise ». Seul un moniteur E1 ou plus fait bouger une compétence. */
function leverComp(e,t,patch,n){
  const m=actifM();
  if(!t.comp||!m||!m.niveau)return;
  const cur=compOf(e,t.comp).n,avance=n>=1||gesteTravaille(e,t.comp,t.id);
  const vers=cur===0&&n>=1?1:cur===1&&!avance?0:-1;
  if(vers<0)return;
  const k=jkey(S.seance,t.comp,S.actif),prev=e.j&&e.j[k];
  patch.j[k]={k:"comp",ref:t.comp,n:vers,d:S.seance,m:S.actif,uid:S.uid,ts:now(),txt:(prev&&prev.txt)||"",auto:true};
  patch.comp={};patch.comp[t.comp]={n:vers,d:S.seance,m:S.actif};
}
function poserGeste(eid,tid,n){
  withActor(()=>{
    const e=S.eleves.get(eid),t=themeDe(tid);
    if(!e||!t||e.archive||readOnly())return;
    const key=jkey(S.seance,"g-"+tid,S.actif),prev=e.j&&e.j[key];
    if(prev&&prev.n===n){toast("C'est déjà noté pour ce soir.");return;}
    const els=palIds().map(id=>[id,S.eleves.get(id)]),patch={j:{},maj:now()};
    patch.j[key]={k:"geste",ref:tid,n:n,e:+stadeSoir(tid,els),d:S.seance,m:S.actif,uid:S.uid,ts:now()};
    leverComp(e,t,patch,n);
    saved(patchDoc("eleves",eid,patch));
  });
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
  const h='<nav class="steps" aria-label="Les vues de l\'onglet Élèves">'
    +[["eleves","Liste"],["comps","Compétences"],["tableau","Tableau"]].map(x=>'<button type="button" class="step" id="promo-'+x[0]+'" data-action="promo-vue" data-v="'+x[0]+'"'+(v===x[0]?' aria-current="step"':"")+'>'+x[1]+'</button>').join("")+'</nav>';
  return h+(v==="comps"?viewTableau("comps"):v==="tableau"?viewTableau("tableau"):viewEleves());
}

/* ===== Les saisons et la fin d'une formation =====
   Une saison est l'étiquette de groupe donnée aux élèves inscrits cette année-là. L'administrateur passe à la suivante quand il le décide.
   Un élève garde l'étiquette de son inscription, même s'il finit sa formation la saison d'après.
   Une formation se clôt par une issue, validée ou non. L'élève passe alors dans les archives avec tout son historique.
   Chaque élève porte aussi sa formation, le Niveau 1 pour l'instant, pour accueillir plus tard le N2 et les suivants. */
const FORMATIONS={N1:{nom:"Niveau 1"}};
const formationDe=e=>FORMATIONS.N1;
function saisonSuivante(g){
  const m=String(g||"").match(/(\d{4})\s*[-/]\s*(\d{4})/);
  return m?String(g).replace(m[0],(+m[1]+1)+"-"+(+m[2]+1)):"";
}
function issueTexte(e){
  const f=e.fin;
  if(!f||!f.r)return e.archive?"Archivé":"";
  return (f.r==="valide"?formationDe(e).nom+" validé":"Non validé")+(f.d?" le "+fmt(f.d):"")+(f.m&&mon(f.m)?" avec "+monNom(f.m):"");
}
function openClore(id){
  const e=S.eleves.get(id);if(!e)return;
  const st=stats(e),F=formationDe(e);
  openModal('<h2 id="mt">Clore la formation</h2><p class="sub">'+esc(e.nom)+', '+st.acq+' sur '+NC+' compétences acquises.</p>'
    +'<div class="clore"><button type="button" class="btn primary wide" id="clore-ok" data-action="clore" data-id="'+esc(id)+'" data-r="valide">'+esc(F.nom)+' validé</button>'
    +(st.complet?"":'<p class="hint">Toutes les compétences ne sont pas notées acquises ici. Validez seulement si elles l\'ont été ailleurs.</p>')
    +'<button type="button" class="btn wide" id="clore-non" data-action="clore" data-id="'+esc(id)+'" data-r="non">Non validé, la formation s\'arrête</button></div>'
    +'<p class="hint">L\'élève passe dans les archives avec tout son historique. Vous pourrez le remettre en formation.</p>'
    +'<div class="actions"><button type="button" class="btn" data-action="fermer-modal">Annuler</button></div>');
}
function clore(id,r){
  const e=S.eleves.get(id);if(!e)return;
  closeModal();
  patchDoc("eleves",id,{archive:true,fin:{r:r,d:todayISO(),m:S.actif||""},maj:now()});
  toast(r==="valide"?formationDe(e).nom+" validé. "+prenom(e)+" passe dans les archives.":prenom(e)+" passe dans les archives.");
}
function openSaison(){
  const act=enFormation().map(p=>[p[0],p[1],stats(p[1])]),cur=S.club.groupe||"";
  const fini=act.filter(x=>x[2].complet),hors=act.filter(x=>!x[2].complet&&x[2].alerte==="depasse");
  const reste=act.filter(x=>fini.indexOf(x)<0&&hors.indexOf(x)<0);
  const li=(x,r,t)=>'<li><label class="ck" for="sz-'+esc(x[0])+'"><input type="checkbox" id="sz-'+esc(x[0])+'" name="clore" value="'+esc(x[0])+'" data-r="'+r+'" checked><span><b>'+esc(x[1].nom)+'</b>, '+esc(t)+'</span></label></li>';
  openModal('<form data-form="saison" novalidate><h2 id="mt">Nouvelle saison</h2>'
    +'<div class="field"><label for="sz-nom">Nom de la nouvelle saison</label><input id="sz-nom" name="nom" maxlength="40" autocomplete="off" value="'+esc(saisonSuivante(cur))+'" placeholder="N1 2027-2028">'
    +'<p class="hint">Les élèves ajoutés ensuite la recevront. Ceux déjà inscrits gardent la leur.</p></div>'
    +(fini.length||hors.length?'<h3 class="sz-t">À clore et archiver</h3><ul class="sz">'
      +fini.map(x=>li(x,"valide",NC+" sur "+NC+", "+formationDe(x[1]).nom+" validé")).join("")
      +hors.map(x=>li(x,"non","délai des 15 mois dépassé, non validé")).join("")+'</ul><p class="hint">Décochez un élève pour le laisser en formation.</p>':"")
    +(reste.length?'<h3 class="sz-t">Restent en formation</h3><ul class="sz-reste" id="sz-reste">'+reste.map(x=>'<li><b>'+esc(x[1].nom)+'</b>'+(x[1].groupe?', <span class="nw">'+esc(x[1].groupe)+'</span>':"")+'</li>').join("")+'</ul>':"")
    +'<div class="actions"><button type="submit" class="btn primary" id="sz-ok">Ouvrir la saison</button><button type="button" class="btn" data-action="fermer-modal">Annuler</button></div></form>');
}
/* Un élève, sur une seule page : où il en est, ses dix compétences à modifier d'un appui, puis ses séances passées. */
function viewEleve2(id){
  const e=S.eleves.get(id);
  if(!e)return introuvable();
  const st=stats(e),ro=readOnly()||!!e.archive,js=parJour(e);
  const meta=[e.groupe||"","en formation depuis le "+fmt(e.debut),e.ref&&mon(e.ref)?"moniteur référent "+monNom(e.ref):""].filter(Boolean).join(", ");
  let h='<a class="back" href="#promo" data-go="promo">Élèves</a><div class="tete"><h1>'+esc(e.nom)+chipEx(e)+'</h1>'
    +(readOnly()?"":'<button type="button" class="btn small" id="edit-eleve" data-action="modifier-eleve">Modifier</button>')+'</div>'
    +'<p class="lead">'+st.acq+(st.acq>1?" compétences acquises":" compétence acquise")+' sur '+NC+(e.archive?", dossier archivé":"")+'</p>'+bar10(e)
    +'<p class="sub" id="fiche-meta">'+esc(cap(meta))+'</p>';
  if(e.archive)h+='<section class="box'+(e.fin&&e.fin.r==="valide"?" ok":"")+'" id="issue"><p>'+esc(issueTexte(e))+'.'
    +(peutGerer()&&!readOnly()?' <button type="button" class="link" id="remettre" data-action="archiver-eleve" data-id="'+esc(id)+'">Remettre en formation</button>':"")+'</p></section>';
  else h+=boiteComplet(st,e,id);
  // Une formation close n'a plus de délai qui court.
  if(!e.archive&&st.alerte==="depasse")h+='<section class="box bad"><p>Le délai fédéral de 15 mois est dépassé. Parlez-en au président.</p></section>';
  else if(!e.archive&&st.alerte==="delai")h+='<section class="box warn"><p>Il reste '+plur(st.reste,"jour","jours")+' pour tout acquérir, c\'est la règle fédérale des 15 mois.</p></section>';
  h+='<div class="actions">'+(ro?"":'<button type="button" class="btn primary" id="noter-eleve" data-action="noter-eleve">Noter sa séance</button>')
    +(canExport()?'<button type="button" class="btn" id="exp-fiche" data-action="export-fiche">Télécharger la fiche</button>':"")+'</div>'
    +'<h2>Les 10 compétences'+infoB("gestes")+'</h2>'
    +(ro?"":'<p class="sub">Une correction ? Un appui suffit, elle est notée au '+fmtC(S.seance)+' à votre nom.</p>')
    +'<p class="aide"><button type="button" class="link" id="aide-btn" data-action="aide" aria-pressed="'+!!S.ui.aide+'">'+(S.ui.aide?"Masquer ce qu'il faut observer":"Afficher ce qu'il faut observer")+'</button></p>'
    +(S.ui.aide?'<p class="aide"><a class="link" id="aide-mft" href="'+MFT_URL+'" target="_blank" rel="noopener">Voir le détail dans le MFT Niveau 1 de la FFESSM</a></p>':"")
    +'<ol class="comps">';
  COMPS.forEach((c,i)=>{
    const s=compOf(e,c.id),tr=traceDe(s);
    h+='<li class="comp s'+s.n+'" id="comp-'+c.id+'"><div class="ct"><span class="num">'+(i+1)+'</span><div class="cx"><h3>'+esc(c.t)+'</h3>'
      +(S.ui.aide?'<p class="desc">'+esc(c.d)+'</p>':"")+(tr?'<p class="trace">'+tr+'</p>':"")
      +'</div></div>'
      +troisReponses(id,c.id,s,c.t,ro)
      // Tous les gestes de la compétence, même jamais travaillés : on voit d'un coup d'œil où en est l'élève, prérequis compris.
      +gestesEleve(e,c,s)
      +'</li>';
  });
  h+='</ol><h2>Séances passées</h2>';
  return h+(js.length?'<ol class="journal">'+js.map(j=>'<li><h3>'+cap(jourDe(j.d))+' '+fmt(j.d)+', '+esc(j.who.map(monNom).join(" et "))+'</h3>'+mots(j)+ceJour(j.xs)+'</li>').join("")+'</ol>'
    :'<p class="empty">Aucune séance notée pour l\'instant.</p>');
}
