/* ===== Actions ===== */
const A={
  "choisir-moniteur"(){S.after=null;openChooser();},
  "copier-lien"(b){copierLien(b.dataset.texte||"");},
  /* Nouvelle navigation : la soirée en trois temps, la promo en trois vues */
  "soir-etape"(b){
    const Z=soir(),e=+b.dataset.e,deb=!soirAutres();if(e>1&&!soirIds().length)return;
    if(deb&&Z.etape===3&&e!==3)soirNotes({keep:true});
    if(!deb&&e===3)soirDebrief();
    Z.etape=e;Z.plus="";soirGarder();render();try{window.scrollTo(0,0);}catch(x){}
  },
  /* En tête de la palanquée, les débutants seuls ou tous les élèves du club. */
  "soir-niveau"(b){const Z=soir();Z.niv=b.dataset.n==="T"?"T":"D";Z.etape=1;Z.plus="";soirGarder();render();},
  "soir-recopier"(){
    const Z=soir(),P=niveauS().plan;if(!P)return;
    Z.fait=((String(Z.fait||"").trim()?String(Z.fait).trim()+"\n\n":"")+texteNiveau(P)).slice(0,CN_MAX.fait);soirGarder();render();
  },
  /* Le débrief d'une palanquée où plonge un élève Niveau 1, 2 ou 3 : une ligne du carnet, avec la palanquée pour participants.
     Enregistrée deux fois le même jour, c'est la même ligne qui est mise à jour. */
  "soir-carnet"(){
    const Z=soir(),ids=soirIds();
    if(!soirAutres()||!ids.length||S.carnetKo||readOnly())return;
    if(!actifM()){S.after=()=>A["soir-carnet"]();openChooser();return;}
    const vu=Z.sortie?S.sorties.get(Z.sortie):null,avant=vu&&peutModifierSortie(vu)?vu:null;
    const fait=String(Z.fait||"").trim().slice(0,CN_MAX.fait),lieu=String(Z.lieu||"").trim().slice(0,CN_MAX.lieu);
    const id=avant?Z.sortie:newId("s"),date=S.seance>todayISO()?todayISO():S.seance;
    const data={date:date,lieu:lieu,mon:avant?String(avant.mon||""):S.actif,monNom:avant?String(avant.monNom||""):actifM().nom,
      parts:ids.map(i=>({nom:S.eleves.get(i).nom,niv:niveauDe(S.eleves.get(i))})),fait:fait,cree:avant?avant.cree||now():now(),maj:now()};
    Z.sortie=id;Z.etape=1;soirGarder();
    go("carnet");
    saved(setDoc("sorties",id,data));
  },
  "soir-geste"(b){const Z=soir(),t=b.dataset.t,i=Z.gestes.indexOf(t);if(i>=0){Z.gestes.splice(i,1);delete Z.stades[t];}else Z.gestes.push(t);soirGarder();render();},
  "soir-tout"(){const Z=soir();Z.tout=!Z.tout;render();},
  "geste"(b){poserGeste(b.dataset.id,b.dataset.t,+b.dataset.n);},
  "soir-plus"(b){const Z=soir(),id=b.dataset.id;Z.plus=Z.plus===id?"":id;render();},
  "soir-assistant"(){
    // L'assistant prépare une seule séance avec tous les gestes choisis, chacun à son étape.
    if(!soir().gestes.length&&!sea().plan){toast("Choisissez d'abord un geste.","err");return;}
    go("seance");
  },
  "sea-gestes"(){const Z=soir();Z.niv="D";Z.etape=2;soirGarder();go("soir");},
  "sea-noter"(){
    // Après la plongée : le débrief s'ouvre sur les gestes de la séance proposée.
    const Z=soir(),P=sea().plan;
    if(!Z.gestes.length&&P&&Array.isArray(P.themes))Z.gestes=P.themes.filter(t=>{const th=themeDe(t);return !!(th&&th.comp);});
    Z.etape=3;Z.plus="";soirGarder();go("soir");
  },
  "soir-termine"(){
    const ids=palIds();
    soirNotes();
    const n=ids.filter(id=>noteParMoi(S.eleves.get(id))).length,Z=soir();
    Z.etape=1;Z.comps=[];Z.gestes=[];Z.stades={};Z.plus="";soirGarder();
    S.ui.promo="eleves";go("promo");
    if(n)toast("Séance notée pour "+plur(n,"élève","élèves"));
  },
  "promo-vue"(b){S.ui.promo=b.dataset.v;render();try{window.scrollTo(0,0);}catch(x){}},
  "noter-eleve"(){
    // Un élève seul est une palanquée de un : on arrive au débrief, toutes ses compétences dépliées.
    const id=S.route.id;if(!S.eleves.get(id))return;
    palIds();const P=S.ui.pal;P.ids=[id];P.choix=false;P.mot=null;palGarder();
    const Z=soir();Z.niv="D";Z.etape=3;Z.comps=[];Z.plus=id;soirGarder();go("soir");
  },
  "etiquette"(b){
    const id=b.dataset.id,e=S.eleves.get(id);if(!e)return;
    const t=ETIQUETTES[+b.dataset.i],z=document.getElementById("note-"+id),cur=String(z?z.value:noteValue(id,e)).trim();
    if(!t||cur.indexOf(t)>=0)return;
    S.ui.drafts[draftKey(id)]=(cur?cur+(/[.!?]$/.test(cur)?" ":". "):"")+t+".";
    saveNote(id,{quiet:true,keep:true});render();
  },
  "reprendre-mot-carte"(b){const id=b.dataset.id,r=motDeCeSoir(id);if(!r)return;S.ui.drafts[draftKey(id)]=r.x.txt;saveNote(id,{quiet:true,keep:true});render();},
  "set-moniteur"(b){quitter();S.actif=b.dataset.id;lsSet(S.actif);closeModal();const f=S.after;S.after=null;render();if(f)f();},
  "ajouter-moniteur"(){if(readOnly())return;openMoniteur("");},
  "modifier-moniteur"(b){openMoniteur(b.dataset.id);},
  "retirer-moniteur"(b){const id=b.dataset.id;closeModal();if(S.actif===id){S.actif=null;lsSet(null);}patchDoc("moniteurs",id,{actif:false});toast("Moniteur retiré de la liste");},
  "ajouter-eleve"(){openEleve("");},
  "modifier-eleve"(){openEleve(S.route.id);},
  "archiver-eleve"(b){const id=b.dataset.id,e=S.eleves.get(id);if(!e)return;closeModal();const was=!!e.archive;go("eleves");patchDoc("eleves",id,was?{archive:false,fin:null,maj:now()}:{archive:true,maj:now()});toast(was?"Élève remis en formation":"Élève archivé");},
  "supprimer-eleve"(b){openConfirm("Supprimer cet élève ?","Toutes ses séances et ses compétences notées seront effacées, sans retour possible.","Supprimer l'élève","confirmer-suppression",b.dataset.id);},
  "confirmer-suppression"(b){const id=b.dataset.id;closeModal();delete S.ui.drafts[draftKey(id)];S.route={name:"eleves"};go("eleves");poserDefil();delDoc("eleves",id);toast("Élève supprimé");},
  "supprimer-exemples"(){openConfirm("Supprimer les exemples ?","Les élèves et les moniteurs marqués « exemple » seront effacés. Vos vrais élèves ne bougent pas.","Supprimer les exemples","confirmer-exemples","");},
  "confirmer-exemples"(){
    closeModal();
    Array.from(S.eleves).filter(p=>p[1].exemple).forEach(p=>delDoc("eleves",p[0]));
    Array.from(S.moniteurs).filter(p=>p[1].exemple).forEach(p=>{if(S.actif===p[0]){S.actif=null;lsSet(null);}delDoc("moniteurs",p[0]);});
    Array.from(S.sorties).filter(p=>p[1].exemple).forEach(p=>delDoc("sorties",p[0]));
    toast("Exemples supprimés");
  },
  "niveau"(b){setNiveau(b.dataset.e,b.dataset.c,Number(b.dataset.n));},
  /* Étape 1 vers étape 2 : le mot part, puis on passe aux compétences. */
  "continuer"(){const id=S.route.id;if(!S.eleves.get(id))return;if(!actifM()){S.after=()=>A.continuer();openChooser();return;}saveNote(id);go("c-"+id);},
  "termine"(){
    const id=S.route.id,e=S.eleves.get(id),fait=noteParMoi(e);
    go("eleves");
    if(fait)toast("Séance "+de(prenom(e))+" enregistrée");
  },
  "ia-mettre"(b){const c=b.getAttribute("data-cible")||"";lancerIA(c.indexOf("e:")===0?c:c==="pal"?"pal":"note");},
  "ia-annuler"(){arreterIA();render();},
  "ia-garder"(){S.ui.ia=iaVide();render();},
  "ia-revenir"(){revenirIA();},
  "reprendre-mot"(){const id=S.route.id,r=motDeCeSoir(id);if(!r)return;S.ui.drafts[draftKey(id)]=r.x.txt;render();const t=$("#note-seance");if(t){try{t.focus();}catch(e){}}},
  "aide"(){S.ui.aide=!S.ui.aide;render();},
  "info"(b){openInfo(b.dataset.k);},
  "logo-choisir"(){choisirImage(poserLogo);},
  "logo-retirer"(){poserLogo("");},
/*SITE*/
  "pf-logo"(b){logoPlateforme(b.dataset.id);},
  "oc-logo"(){
    // La fenêtre reste ouverte : on garde ce qui est déjà tapé et on ne change que l'aperçu.
    choisirImage(d=>{S.ui.ocLogo=d;const v=$("#oc-logo-v"),b=$("#oc-logo");if(v)v.innerHTML='<img class="pf-logo" src="'+esc(d)+'" alt="">';if(b)b.textContent="Changer l'image";});
  },
/*FIN-SITE*/
  "clore-eleve"(b){openClore(b.dataset.id||S.route.id);},
  "clore"(b){clore(b.dataset.id,b.dataset.r==="valide"?"valide":"non");},
  "nouvelle-saison"(){openSaison();},
  "saison-filtre"(b){S.ui.saison=b.dataset.g||"";render();},
  "form-filtre"(b){S.ui.niv=b.dataset.n||"";render();},
  "faq"(){closeModal();go("aide");},
  "geste-fiche"(b){openGesteFiche(b.dataset.e,b.dataset.t);},
  "geste-n"(b){poserGesteFiche(b.dataset.e,b.dataset.t,Number(b.dataset.n));},
  /* Ma palanquée */
  "pal-eleve"(b){
    palIds();
    const P=S.ui.pal,id=b.dataset.id,i=P.ids.indexOf(id);
    if(i>=0)P.ids.splice(i,1);else P.ids.push(id);
    P.ids=P.ids.filter(x=>{const e=S.eleves.get(x);return e&&!e.archive;});
    palGarder();render();
  },
  "pal-continuer"(){if(!palIds().length)return;S.ui.pal.choix=false;render();try{window.scrollTo(0,0);}catch(e){}},
  "pal-changer"(){S.ui.pal.choix=true;render();try{window.scrollTo(0,0);}catch(e){}},
  "pal-ouvrir"(b){const c=b.dataset.c;S.ui.pal.open=S.ui.pal.open===c?"":c;render();},
  "pal-tous"(b){niveauPourTous(b.dataset.c,Number(b.dataset.n));},
  "pal-termine"(){
    const ids=palIds();
    saveMotPalanquee();
    const n=ids.filter(id=>noteParMoi(S.eleves.get(id))).length;
    go("eleves");
    if(n)toast("Séance notée pour "+plur(n,"élève","élèves"));
  },
  /* Tableau du groupe */
  "prep-ouvrir"(b){const c=b.dataset.c;S.ui.prep=S.ui.prep===c?"":c;render();},
  "prep-seance"(b){
    // Ceux à qui il reste cette compétence deviennent la palanquée du soir, et l'assistant s'ouvre sur le thème qui va avec.
    const c=b.dataset.c,ids=enFormation().filter(p=>compOf(p[1],c).n<2).map(p=>p[0]);
    if(!ids.length)return;
    palIds();
    const P=S.ui.pal;P.ids=ids;P.choix=false;P.open=c;P.mot=null;
    palGarder();
    const Z=sea(),t=themeDeComp(c);
    Z.theme=t?t.id:"";Z.fiche=false;
    if(NAV2){const Y=soir();Y.niv="D";Y.etape=2;Y.comps=[c];soirGarder();}
    go("seance");
  },
  /* Assistant de séance */
  "sea-mft"(b){const Z=sea(),t=b.dataset.t||Z.theme;Z.fiche=Z.fiche===t?"":t;render();},
  "sea-go"(){lancerSeance();},
  /* Les programmes : la fosse, puis la séance Niveau 2 ou 3. */
  "fo-niv"(b){const Z=fosse(),g=Z.g[b.dataset.n];if(!g)return;g.on=!g.on;fosseGarder();render();},
  "fo-comp"(b){const Z=fosse(),g=Z.g[b.dataset.n],c=b.dataset.c;if(!g)return;const i=g.comps.indexOf(c);if(i>=0)g.comps.splice(i,1);else g.comps.push(c);fosseGarder();render();},
  "fo-regles"(){const Z=fosse();Z.regles=!Z.regles;render();},
  "fo-go"(){lancerFosse();},
  "fo-annuler"(){arreterProgramme(fosse());render();},
  "fo-effacer"(){const Z=fosse();Z.plan=null;fosseGarder();render();try{window.scrollTo(0,0);}catch(e){}},
  "fo-partager"(){const Z=fosse();if(Z.plan)partagerTexte("Programme fosse",texteFosse(Z.plan));},
  "nv-niv"(b){const Z=niveauS(),n=b.dataset.n,i=Z.nivs.indexOf(n);if(NIV_F.indexOf(n)<0)return;if(i>=0)Z.nivs.splice(i,1);else Z.nivs.push(n);Z.fiche="";render();},
  "nv-mode"(b){const Z=niveauS();Z.mode=b.dataset.m==="pmt"?"pmt":"scaph";Z.regles=false;render();},
  "nv-comp"(b){
    const Z=niveauS(),L=Z.comps[b.dataset.n],c=b.dataset.c;if(!L)return;
    const i=L.indexOf(c);
    if(i>=0){L.splice(i,1);if(Z.fiche===c)Z.fiche="";}
    else if(L.length>=2){toast("Deux compétences au plus par niveau.","err");return;}
    else L.push(c);
    render();
  },
  "nv-theme"(b){
    const Z=niveauS(),t=b.dataset.t,i=Z.themes.indexOf(t);
    if(i>=0)Z.themes.splice(i,1);
    else if(Z.themes.length>=3){toast("Trois thèmes au plus pour une séance.","err");return;}
    else Z.themes.push(t);
    render();
  },
  "nv-mft"(b){const Z=niveauS(),c=b.dataset.c;Z.fiche=Z.fiche===c?"":c;render();},
  "nv-regles"(){const Z=niveauS();Z.regles=!Z.regles;render();},
  "nv-go"(){lancerNiveau();},
  "nv-annuler"(){arreterProgramme(niveauS());render();},
  "nv-effacer"(){const Z=niveauS();Z.plan=null;niveauGarder();render();try{window.scrollTo(0,0);}catch(e){}},
  "nv-partager"(){const Z=niveauS();if(Z.plan)partagerTexte("Séance",texteNiveau(Z.plan));},
  /* Le carnet des séances. */
  "cn-nouveau"(){cnNouveau();go("sortie");},
  "cn-depuis-fosse"(){
    const Z=fosse(),P=Z.plan;if(!P)return;
    const der=sortiesTriees().map(p=>String(p[1].lieu||"")).find(l=>/fosse/i.test(l));
    cnNouveau({date:P.cle>todayISO()?todayISO():P.cle,lieu:der||"Fosse de "+Z.fond+" m",fait:texteFosse(P).slice(0,CN_MAX.fait)});go("sortie");
  },
  "cn-depuis-niveau"(){const P=niveauS().plan;if(!P)return;cnNouveau({fait:texteNiveau(P).slice(0,CN_MAX.fait)});go("sortie");},
  "cn-modifier"(b){if(cnReprendre(b.dataset.id))go("sortie");},
  "cn-ajouter"(){if(cnAjouter())render();const i=$("#cn-nom");if(i){try{i.focus();}catch(e){}}},
  "cn-choisir"(b){const z=S.ui.cn.b,e=S.eleves.get(b.dataset.id);if(!z||!e||z.parts.length>=CN_MAX.parts)return;if(!z.parts.some(x=>cnCle(x.nom)===cnCle(e.nom)))z.parts.push({nom:e.nom,niv:niveauDe(e)});render();},
  "cn-niveau"(b){const z=S.ui.cn.b;if(!z)return;z.fl=b.dataset.n||"";render();},
  "cn-retirer"(b){const z=S.ui.cn.b,i=Number(b.dataset.i);if(!z||!z.parts[i])return;z.parts.splice(i,1);render();},
  "cn-annuler"(){S.ui.cn.b=null;go("carnet");},
  "cn-filtre"(b){S.ui.cn.q=b.dataset.q||"";if(S.route.name==="carnet")render();else go("carnet");try{window.scrollTo(0,0);}catch(e){}},
  "cn-pour"(b){const e=S.eleves.get(b.dataset.id);if(!e)return;cnNouveau({parts:[{nom:e.nom,niv:niveauDe(e)}],fl:niveauDe(e)});go("sortie");},
  "cn-partager"(b){const s=S.sorties.get(b.dataset.id);if(s)partagerTexte("Séance du carnet",texteSortie(s));},
  "cn-supprimer"(b){if(!peutModifierSortie(S.sorties.get(b.dataset.id)))return;openConfirm("Supprimer cette séance ?","Elle disparaît du carnet pour tous les moniteurs du club, sans retour possible.","Supprimer la séance","cn-confirmer-suppression",b.dataset.id);},
  "cn-confirmer-suppression"(b){const id=b.dataset.id;closeModal();if(!peutModifierSortie(S.sorties.get(id)))return;S.ui.cn.b=null;go("carnet");delDoc("sorties",id);toast("Séance supprimée");},
  "cadre-voir"(){const Z=sea();Z.regles=!Z.regles;render();},
  "sea-annuler"(){arreterSeance();render();},
  "sea-effacer"(){const Z=sea();Z.plan=null;seaGarder();render();try{window.scrollTo(0,0);}catch(e){}},
  "sea-eleves"(){palIds();if(NAV2){const Z=soir();Z.niv="D";Z.etape=1;soirGarder();go("soir");return;}S.ui.pal.choix=true;go("palanquee");},
  "prep-palanquee"(b){
    const c=b.dataset.c,ids=enFormation().filter(p=>compOf(p[1],c).n<2).map(p=>p[0]);
    if(!ids.length)return;
    palIds();
    const P=S.ui.pal;P.ids=ids;P.choix=false;P.open=c;P.mot=null;
    palGarder();
    if(NAV2){const Y=soir();Y.niv="D";Y.etape=3;Y.comps=[c];Y.plus="";soirGarder();go("soir");return;}
    go("palanquee");
  },
  "date-ouvrir"(){S.ui.dateOpen=!S.ui.dateOpen;render();if(S.ui.dateOpen){const i=$("#seance-date");if(i){try{i.focus();}catch(e){}}}},
  "voir-archives"(){S.ui.arch=!S.ui.arch;render();try{window.scrollTo(0,0);}catch(e){}},
  "aller-archives"(){S.ui.arch=true;S.ui.defil.eleves=0;go("eleves");},
  "export-csv"(){sauver("suivi-n1-"+todayISO()+".csv",csvGroupe());},
  "export-json"(){
    const o={exporte:now(),club:S.club,moniteurs:Array.from(S.moniteurs).map(p=>Object.assign({id:p[0]},p[1])),eleves:Array.from(S.eleves).map(p=>Object.assign({id:p[0]},p[1])),sorties:Array.from(S.sorties).map(p=>Object.assign({id:p[0]},p[1]))};
    sauver("sauvegarde-suivi-n1-"+todayISO()+".json",JSON.stringify(o,null,1));
  },
  "export-fiche"(){const e=S.eleves.get(S.route.id);if(e)sauver("fiche-n1-"+slug(e.nom)+".html",ficheHTML(e));},
  "fermer-modal"(){closeModal();S.after=null;}
/*SITE*/
  ,"recharger"(){location.reload();}
  ,"deconnexion"(){
    if(S.sync.attente){closeModal();toast("Des saisies ne sont pas encore parties. Attendez le retour du réseau avant de vous déconnecter.","err");return;}
    openConfirm("Se déconnecter ?","Il faudra retaper le code du club pour utiliser l'appli sur cet appareil.","Se déconnecter","confirmer-deconnexion","");
  }
  ,"confirmer-deconnexion"(){closeModal();deconnecter();}
  ,"club-preparer"(){if(S.plateforme)openClubNouveau();}
  ,"club-creer"(){creerClub();}
  ,"club-abandon"(){S.ui.ouverture=null;render();}
  ,"club-manuel"(){if(S.ui.ouverture){S.ui.ouverture.manuel=true;render();}}
  ,"club-code"(b){openCodeClub(b.dataset.id);}
  ,"copier"(b){copierTexte(b.dataset.texte||"");}
  ,"autre-club"(){autreClub();}
/*FIN-SITE*/
};
const F={
  sortie(){cnEnregistrer();},
  eleve(f){
    const id=f.dataset.id,nom=f.elements.nom.value.trim().slice(0,60),nv=f.elements.niv&&NIVEAUX.some(x=>x[0]===f.elements.niv.value)?f.elements.niv.value:"D";
    if(!nom){f.elements.nom.focus();toast("Écrivez le prénom de l'élève.","err");return;}
    closeModal();
    if(id){
      const e=S.eleves.get(id);
      patchDoc("eleves",id,Object.assign({nom:nom,ref:f.elements.ref?f.elements.ref.value:"",maj:now()},e&&niveauDe(e)!==nv?{niv:nv==="D"?"":nv}:{}));toast("Élève mis à jour");
    }else{
      const nid=newId("e");
      // Ajouté par un moniteur, l'élève l'a pour référent. L'administrateur, lui, le choisit ensuite sur la fiche.
      setDoc("eleves",nid,Object.assign({nom:nom,groupe:S.club.groupe||"",formation:"N1",debut:S.seance,archive:false,comp:{},j:{},cree:now(),maj:now()},nv==="D"?{}:{niv:nv},!peutGerer()&&S.actif?{ref:S.actif}:{}));
      toast("Élève ajouté");
    }
  },
  moniteur(f){
    const id=f.dataset.id,nom=f.elements.nom.value.trim().slice(0,40);
    if(!nom){f.elements.nom.focus();toast("Écrivez le prénom.","err");return;}
    const data={nom:nom,niveau:f.elements.niveau.value};
    closeModal();
    const fn=S.after;S.after=null;
    if(id){patchDoc("moniteurs",id,data);toast("Moniteur mis à jour");}
    else{const nid=newId("m");if(fn||!actifM()){S.actif=nid;lsSet(nid);}setDoc("moniteurs",nid,Object.assign({num:"",president:false,actif:true,cree:now()},data));toast("Moniteur ajouté");}
    if(fn)fn();
  },
  saison(f){
    const nom=f.elements.nom.value.trim().slice(0,40);
    if(!nom){f.elements.nom.focus();toast("Donnez un nom à la nouvelle saison.","err");return;}
    const cs=Array.from(f.querySelectorAll('input[name="clore"]:checked'));
    closeModal();
    cs.forEach(c=>patchDoc("eleves",c.value,{archive:true,fin:{r:c.dataset.r==="valide"?"valide":"non",d:todayISO(),m:S.actif||""},maj:now()}));
    S.club=Object.assign({},S.club,{groupe:nom});S.ui.saison="";render();
    write("club/config","set",{nom:S.club.nom||"Club",groupe:nom,jours:S.club.jours||[]});
    toast("Saison "+nom+" ouverte"+(cs.length?", "+plur(cs.length,"élève archivé","élèves archivés"):"")+".");
  },
  club(f){
    const nom=f.elements.nom.value.trim().slice(0,40)||"Club",groupe=f.elements.groupe.value.trim().slice(0,40);
    const jours=Array.from(f.querySelectorAll('input[name="jours"]:checked')).map(i=>Number(i.value)).sort();
    const logo=S.club.logo||"";
    S.club={nom:nom,groupe:groupe,jours:jours,logo:logo};if(S.seanceAuto)S.seance=defaultSeance();
    render();write("club/config","set",{nom:nom,groupe:groupe,jours:jours,logo:logo});toast("Club mis à jour");
/*SITE*/
    majNomRegistre(nom);
/*FIN-SITE*/
  }
/*SITE*/
  ,connexion(f){connecter(f);}
  ,ouverture(f){preparerClub(f);}
  ,"ouvrir-club"(f){ouvrirClub(f);}
  ,"code-club"(f){changerCode(f);}
/*FIN-SITE*/
};

// Voir render() : pas de nouveau dessin entre le début et la fin d'un appui sur un bouton.
["pointerdown","mousedown"].forEach(n=>document.addEventListener(n,debutAppui,true));
["pointerup","mouseup","pointercancel"].forEach(n=>document.addEventListener(n,finAppui,true));
document.addEventListener("click",ev=>{
  const t=ev.target;if(!t||!t.closest)return;
  if(t.hasAttribute&&t.hasAttribute("data-overlay")){closeModal();S.after=null;return;}
  const a=t.closest("[data-go]");
  if(a){
    ev.preventDefault();
    const h=a.getAttribute("data-go"),dejaLa=same(parse(h),S.route);
    go(h);
    // Toucher l'onglet de l'écran où l'on est déjà remonte en haut, comme dans les applis du téléphone.
    if(dejaLa&&a.closest("#tabs")){try{window.scrollTo(0,0);}catch(e){}}
    return;
  }
  const b=t.closest("[data-action]");
  if(!b||b.disabled)return;
  const nom=b.getAttribute("data-action"),h=A[nom];
  if(h&&((RESERVE_ADMIN.indexOf(nom)>=0&&!peutGerer())||(nom==="ajouter-eleve"&&!peutAjouterEleve()))){ev.preventDefault();toast("Réservé à l'administrateur.","err");return;}
  if(h){ev.preventDefault();h(b,ev);}
});
document.addEventListener("submit",ev=>{
  const f=ev.target;ev.preventDefault();
  const h=f&&f.dataset?F[f.dataset.form]:null;
  // Un moniteur enregistre un nouvel élève. Tout autre formulaire de gestion reste à l'administrateur.
  const ajout=f&&f.dataset&&f.dataset.form==="eleve"&&!f.dataset.id&&peutAjouterEleve();
  if(h&&FORMS_ADMIN.indexOf(f.dataset.form)>=0&&!peutGerer()&&!ajout){toast("Réservé à l'administrateur.","err");return;}
  if(h){if(readOnly()){toast("Lecture seule, rien n'est modifié.","err");return;}h(f);}
});
document.addEventListener("input",ev=>{
  const t=ev.target;if(!t)return;
  if(t.id==="q"){S.ui.q=t.value;render();return;}
  if(t.id==="cn-q"){S.ui.cn.q=t.value;render();return;}
  // La séance du carnet en cours de saisie : chaque champ rejoint le brouillon, sans redessiner.
  if(S.ui.cn.b&&(t.id==="cn-lieu"||t.id==="cn-fait"||t.id==="cn-nom")){
    S.ui.cn.b[t.id.slice(3)]=t.value;
    // Un nom déjà connu arrive avec son niveau.
    if(t.id==="cn-nom"){
      const b=S.ui.cn.b,k=nomsConnus().get(cnCle(t.value)),s=$("#cn-niv");
      if(k){if(b.nivAvant===undefined)b.nivAvant=b.niv;b.niv=k.niv;}
      else if(b.nivAvant!==undefined){b.niv=b.nivAvant;delete b.nivAvant;}
      if(s)s.value=b.niv;
    }
    return;
  }
  // Le débrief d'une séance Niveau 1, 2 ou 3 : le lieu et ce qui a été fait restent sur l'appareil jusqu'à l'enregistrement.
  if(t.id==="soir-lieu"||t.id==="soir-fait"){const Z=soir();Z[t.id.slice(5)]=t.value;soirGarder();return;}
  if(t.id==="pal-mot"){S.ui.pal.mot=t.value;return;}
  if(t.id==="sea-libre"){S.ui.sea.libre=t.value;return;}
  if(t.dataset&&t.dataset.note){S.ui.drafts[draftKey(t.dataset.note)]=t.value;return;}
  if(t.id==="sea-info"){S.ui.sea.info=t.value;return;}
  if(t.id==="nv-info"){S.ui.nv.info=t.value;return;}
/*SITE*/
  if(t.id==="k-code"){S.login.code=t.value;return;}
  if(t.id==="k-mail"){S.login.mail=t.value;return;}
/*FIN-SITE*/
  if(t.dataset&&t.dataset.draft&&S.route.name==="eleve")S.ui.drafts[S.route.id+"|"+t.dataset.draft]=t.value;
});
document.addEventListener("change",ev=>{
  const t=ev.target;if(!t)return;
/*SITE*/
  if(t.id==="k-voir"){S.login.voir=t.checked;render();return;}
  // Afficher les codes tapés, sans redessiner l'écran : ce qui est tapé reste en place.
  if(t.id==="pf-voir"||t.id==="cc-voir"){const f=t.form||t.closest("form");if(f)f.querySelectorAll('input[name="moniteurs"],input[name="admin"],input[name="code"]').forEach(i=>{i.type=t.checked?"text":"password";});return;}
/*FIN-SITE*/
  if(t.id==="sea-theme"){const Z=sea();Z.theme=t.value;Z.fiche=false;render();if(Z.theme==="autre"){const i=$("#sea-libre");if(i){try{i.focus();}catch(e){}}}return;}
  if(t.id==="sea-stade"){S.ui.sea.stade=t.value;return;}
  if(S.ui.cn.b&&(t.id==="cn-date"||t.id==="cn-niv")){S.ui.cn.b[t.id.slice(3)]=t.value;if(t.id==="cn-niv")delete S.ui.cn.b.nivAvant;return;}
  if(t.dataset&&t.dataset.stade){const Z=soir();Z.stades[t.dataset.stade]=t.value;soirGarder();render();return;}
  // Dans une carte de débrief, le mot part dès qu'on quitte le champ.
  if(t.dataset&&t.dataset.note){saveNote(t.dataset.note,{quiet:true,keep:true});return;}
  // Le lieu, le fond de la fosse et la profondeur changent le cadre réglementaire affiché : on redessine.
  if(t.id==="sea-lieu"){S.ui.sea.lieu=t.value;render();return;}
  if(t.id==="sea-fond"){S.ui.sea.fond=t.value==="6"?"6":"plus";render();return;}
  if(t.id==="sea-prof"){S.ui.sea.prof=t.value;render();return;}
  if(t.id==="sea-duree"){S.ui.sea.duree=t.value;return;}
  // Le programme fosse : chaque réglage change les profondeurs permises et les alertes, on redessine et on garde.
  if(t.id==="fo-fond"||t.id==="fo-petit"||t.id==="fo-duree"||t.id==="fo-dp"||t.id==="fo-heure"){const Z=fosse();Z[t.id.slice(3)]=t.value;fosseGarder();render();return;}
  if(t.dataset&&t.dataset.foEnc){const g=fosse().g[t.dataset.foEnc];if(g){g.enc=t.value;fosseGarder();render();}return;}
  if(t.dataset&&t.dataset.foN){const g=fosse().g[t.dataset.foN];if(g){g.n=t.value;fosseGarder();render();}return;}
  // La séance Niveau 2 ou 3 : le lieu, la profondeur et l'effectif changent le cadre affiché.
  if(t.id==="nv-lieu"||t.id==="nv-prof"||t.id==="nv-eff"){const Z=niveauS();Z[t.id.slice(3)]=t.value;render();return;}
  if(t.id==="nv-stade"||t.id==="nv-duree"||t.id==="nv-longueur"){S.ui.nv[t.id.slice(3)]=t.value;return;}
  if(t.id==="seance-date"){
    // Sur l'écran de la palanquée, changer la date ne défait pas la palanquée : elle suit la nouvelle date.
    const pal=S.route.name==="palanquee"||S.route.name==="soir";
    if(pal)palIds();
    S.seance=validISO(t.value)?t.value:defaultSeance();S.seanceAuto=S.seance===defaultSeance();S.ui.dateOpen=false;
    if(pal){S.ui.pal.cle=palCle();palGarder();}
    render();
  }
});
document.addEventListener("visibilitychange",()=>{
  // L'appli passe à l'arrière-plan : le mot en cours est mis à l'abri sans rien changer à l'écran.
  if(document.hidden){
    if(S.route.name==="eleve")saveNote(S.route.id,{quiet:true,keep:true});
    else if(S.route.name==="palanquee")saveMotPalanquee({keep:true});
    else if(S.route.name==="soir")soirNotes({keep:true});
    return;
  }
  if(S.seanceAuto&&S.seance!==defaultSeance()){S.seance=defaultSeance();render();}
});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&S.modal){closeModal();S.after=null;}});
// Dans le carnet, la touche Entrée sur un nom l'ajoute à la liste au lieu d'enregistrer la séance.
document.addEventListener("keydown",ev=>{const t=ev.target;if(ev.key==="Enter"&&t&&t.id==="cn-nom"){ev.preventDefault();A["cn-ajouter"]();}});
window.addEventListener("hashchange",()=>{
  const r=parse(location.hash);
  if(!same(r,S.route)){changerRoute(r);render();poserDefil();}
});

