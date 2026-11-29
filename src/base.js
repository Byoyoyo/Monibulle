/*SITE*/
/* ===== La base du club : Firebase (connexion par code, données dans Firestore) =====
   Ces valeurs ne sont pas un secret. Firebase les prévoit publiques : ce qui protège les données,
   c'est le code du club et les règles d'accès de la base (fichier firestore.rules). */
const FB={apiKey:"AIzaSyDcg6lSwZHmk-SgX09mVN-PIwQfWDXxYUk",authDomain:"lpc-suivi-n1.firebaseapp.com",projectId:"lpc-suivi-n1",storageBucket:"lpc-suivi-n1.firebasestorage.app",messagingSenderId:"933811616574",appId:"1:933811616574:web:bbaaf57a6311e19893ca6f"};
/* Le compte unique du club. Les moniteurs ne tapent que son mot de passe, le « code du club ».
   Ce n'est pas une vraie boîte mail, seulement un identifiant. Vide, l'écran de connexion demanderait aussi l'adresse. */
const IDENTIFIANT="moniteurs@lpc-suivi-n1.firebaseapp.com";
/* Le compte de l'administrateur : même principe, un identifiant fixe et son propre code.
   L'écran de connexion n'a qu'un champ. Le code tapé est essayé comme code moniteur, puis comme code administrateur. */
const IDENT_ADMIN="admin@lpc-suivi-n1.firebaseapp.com";
const LS_VU="suivi-n1-vu";
const SS_RELANCE="suivi-n1-relance";
let auth=null,store=null,arrets=[],enCours=0,tSync=0;
const metas={e:null,m:null,c:null};
S.sync={hors:false,attente:false,persist:true};
S.login={code:"",mail:"",voir:false,busy:false,err:""};

/* ===== La mise au propre par l'IA passe par un petit relais Cloudflare (cloudflare/relais-ia.js) =====
   Le relais garde la consigne et n'accepte que les appareils connectés avec le code du club.
   Tant que l'adresse est vide, le bouton « Corriger avec l'IA » n'apparaît pas. */
const IA_URL="https://lpc-ia.seb-pham.workers.dev/";
async function iaRelais(tache,c,signal){
  const u=auth&&auth.currentUser;if(!u)throw {code:"refuse"};
  let tok;
  try{tok=await u.getIdToken();}catch(e){throw {code:"reseau"};}
  /* L'appel n'a pas abouti. Trois cas à ne pas confondre : l'appareil est hors ligne ; le relais est injoignable
     (adresse bloquée par le réseau, relais en panne) ; ou la liaison est tombée pendant que le modèle travaillait. */
  const t0=Date.now(),echec=()=>({code:navigator.onLine===false||S.sync.hors?"reseau":Date.now()-t0<4000?"injoignable":"coupe"});
  let r;
  try{r=await fetch(IA_URL,{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+tok},body:JSON.stringify(tache==="seance"?{tache:"seance",demande:c.demande,fiche:c.fiche}:{texte:c.texte}),signal:signal});}
  catch(e){throw (e&&e.name==="AbortError")?{code:"annule"}:echec();}
  let j=null;try{j=await r.json();}catch(e){}
  if(r.ok&&j&&typeof j.texte==="string")return j.texte;
  // Un relais resté à l'ancienne version ne connaît pas encore la tâche « seance » : il répond 400.
  throw {code:r.status===429?"quota":r.status===401||r.status===403?"refuse":r.status===400&&tache==="seance"?"indispo":"panne"};
}
if(IA_URL){iaFn=iaRelais;S.ia=true;}

/* Cet appareil a-t-il déjà reçu la liste du club au moins une fois ? */
function dejaVu(oui){try{if(oui)localStorage.setItem(LS_VU,"1");return localStorage.getItem(LS_VU)==="1";}catch(e){return false;}}

/* Où en est l'envoi. Un court délai évite d'annoncer une coupure à chaque appui : une écriture normale part en moins d'une seconde. */
function majSync(){
  const ms=[metas.e,metas.m,metas.c].filter(Boolean);
  const cache=ms.some(x=>x.fromCache),att=enCours>0||ms.some(x=>x.hasPendingWrites);
  const avant=S.sync.attente;S.sync.attente=att;
  if(!cache&&!att){
    clearTimeout(tSync);tSync=0;
    if(S.sync.hors){S.sync.hors=false;render();}
    return;
  }
  if(S.sync.hors){if(avant!==att)chrome();return;}
  if(!tSync)tSync=setTimeout(()=>{tSync=0;S.sync.hors=true;render();},4000);
}

function ecouter(){
  const opt={includeMetadataChanges:true};
  const carte=snap=>{const m=new Map();snap.forEach(d=>{m.set(d.id,d.data());});return m;};
  const panne=err=>{S.loaded={e:true,m:true};S.fatal=(err&&err.code)||"unavailable";render();};
  arrets=[
    store.collection("eleves").onSnapshot(opt,snap=>{try{sessionStorage.removeItem(SS_RELANCE);}catch(x){}S.eleves=carte(snap);S.loaded.e=true;metas.e=snap.metadata;majSync();render();},panne),
    store.collection("moniteurs").onSnapshot(opt,snap=>{
      S.moniteurs=carte(snap);
      if(!snap.metadata.fromCache)dejaVu(true);
      // Un appareil qui n'a encore jamais reçu la liste ne doit pas croire le club vide parce que le réseau manque.
      S.loaded.m=!snap.metadata.fromCache||snap.size>0||dejaVu();
      metas.m=snap.metadata;majSync();render();
    },panne),
    store.doc("club/config").onSnapshot(opt,snap=>{
      if(snap.exists){const v=snap.data()||{};S.club={nom:v.nom||"Club",groupe:v.groupe||"",jour:typeof v.jour==="number"?v.jour:null};if(S.seanceAuto)S.seance=defaultSeance();}
      metas.c=snap.metadata;majSync();render();
    },()=>{})
  ];
}

/* Une mise à jour partielle. Donné tel quel, un objet remplacerait tout un tiroir (toutes les séances d'un élève) :
   on donne donc à Firestore le chemin de chaque valeur. Et si le dossier a été supprimé ailleurs, l'écriture échoue au lieu de le recréer. */
function chemins(obj,pre,out){
  Object.keys(obj).forEach(k=>{
    const v=obj[k],p=pre.concat(k);
    if(isObj(v)){if(Object.keys(v).length)chemins(v,p,out);}
    else if(v!==undefined)out.push(new firebase.firestore.FieldPath(...p),v);
  });
  return out;
}
/* Toutes les écritures passent ici. Firestore les garde sur l'appareil et les envoie dans l'ordre, même après une coupure :
   on n'attend donc pas sa réponse pour rendre la main. Le résultat dit seulement quoi afficher :
   true, la base a confirmé ; "tard", c'est gardé sur l'appareil en attendant le réseau ; false, c'est refusé. */
function ecrireBase(path,kind,data){
  const ref=store.doc(path);
  let p;
  try{
    if(kind==="set")p=ref.set(data);
    else if(kind==="update"){const a=chemins(data,[],[]);p=a.length?ref.update.apply(ref,a):Promise.resolve();}
    else p=ref.delete();
  }catch(e){p=Promise.reject(e);}
  let etat="";
  enCours++;majSync();
  const fin=()=>{enCours--;majSync();};
  p.then(()=>{etat="ok";fin();},e=>{etat="ko";fin();echecBase(path,kind,e);});
  const delai=S.sync.hors||navigator.onLine===false?0:1500;
  return Promise.race([
    p.then(()=>true,()=>false),
    new Promise(r=>setTimeout(()=>{if(!etat)etat="tard";r(etat==="tard"?"tard":etat==="ok");},delai))
  ]);
}
function echecBase(path,kind,e){
  const seg=path.split("/");
  if(e&&e.code==="not-found"&&kind==="update")toast("Ce dossier a été supprimé depuis un autre appareil.","err");
  else fail(e);
  // L'écran avait pris de l'avance : on le remet d'accord avec la base.
  store.doc(path).get().then(s=>{
    if(seg[0]==="eleves"||seg[0]==="moniteurs"){if(s.exists)S[seg[0]].set(seg[1],s.data());else S[seg[0]].delete(seg[1]);}
    render();
  }).catch(()=>render());
}

/* Connexion */
function ouvrir(u){
  S.uid=u.uid;S.admin=String(u.email||"").toLowerCase()===IDENT_ADMIN;
  if(S.mode==="live")return;
  S.login={code:"",mail:"",voir:false,busy:false,err:""};
  S.mode="live";S.fatal="";S.eleves=new Map();S.moniteurs=new Map();S.loaded={e:false,m:false};
  // Une base déjà fermée (déconnexion restée en plan) refuse toute écoute : on repart d'une page neuve, une seule fois.
  try{ecouter();}
  catch(e){
    let deja=false;try{deja=sessionStorage.getItem(SS_RELANCE)==="1";sessionStorage.setItem(SS_RELANCE,"1");}catch(x){deja=true;}
    if(!deja){location.reload();return;}
    S.loaded={e:true,m:true};S.fatal="init";
  }
  render();
}
function fermer(){
  arrets.forEach(f=>{try{f();}catch(e){}});arrets=[];
  metas.e=metas.m=metas.c=null;clearTimeout(tSync);tSync=0;
  S.sync.hors=false;S.sync.attente=false;
  if(S.modal){closeModal();S.after=null;}
  S.mode="login";S.fatal="";S.uid="";S.eleves=new Map();S.moniteurs=new Map();S.loaded={e:false,m:false};
  S.login.busy=false;
  render();
}
function demarrerBase(){
  if(!window.firebase||typeof firebase.auth!=="function"||typeof firebase.firestore!=="function"){S.fatal="charge";render();return;}
  try{
    firebase.initializeApp(FB);
    auth=firebase.auth();store=firebase.firestore();
    store.settings({ignoreUndefinedProperties:true});
    // Les données restent sur l'appareil : l'appli garde ce qu'on saisit quand le réseau tombe, au bord du bassin par exemple.
    store.enablePersistence({synchronizeTabs:true}).catch(()=>{S.sync.persist=false;});
  }catch(e){S.fatal="init";render();return;}
  auth.onAuthStateChanged(u=>{if(u)ouvrir(u);else fermer();},()=>{S.mode="login";render();});
}
function messageConnexion(e){
  const c=String((e&&e.code)||"");
  if(c==="auth/invalid-credential"||c==="auth/wrong-password"||c==="auth/user-not-found"||c==="auth/invalid-login-credentials"||c==="auth/invalid-email")
    return IDENTIFIANT?"Ce code n'est pas le bon. Vérifiez les majuscules.":"L'adresse ou le code n'est pas le bon.";
  if(c==="auth/too-many-requests")return "Trop d'essais. Patientez quelques minutes avant de recommencer.";
  if(c==="auth/network-request-failed")return "Pas de réseau. Réessayez quand la connexion revient.";
  if(c==="auth/user-disabled")return "Le compte du club est désactivé. Prévenez le responsable de la formation.";
  if(c==="auth/operation-not-allowed")return "La connexion par mot de passe n'est pas encore activée dans Firebase.";
  return "Connexion impossible pour l'instant"+(c?" ("+c+")":"")+". Réessayez dans un instant.";
}
function connecter(f){
  const L=S.login;if(L.busy||!auth)return;
  const mail=IDENTIFIANT||String(f.elements.identifiant.value||"").trim(),code=f.elements.code.value;
  L.code=code;L.mail=IDENTIFIANT?"":mail;
  const viser=id=>{const i=document.getElementById(id);if(i){try{i.focus();}catch(e){}}};
  if(!mail){L.err="Écrivez l'adresse du compte du club.";render();viser("k-mail");return;}
  if(!code){L.err="Écrivez le code du club.";render();viser("k-code");return;}
  L.busy=true;L.err="";render();
  // En cas de succès, c'est onAuthStateChanged qui prend la suite.
  const refuse=e=>/^auth\/(invalid-credential|wrong-password|user-not-found|invalid-login-credentials)$/.test(String((e&&e.code)||""));
  auth.signInWithEmailAndPassword(mail,code)
    .catch(e=>IDENTIFIANT&&refuse(e)?auth.signInWithEmailAndPassword(IDENT_ADMIN,code):Promise.reject(e))
    .catch(e=>{L.busy=false;L.err=messageConnexion(e);render();viser("k-code");});
}
function viewConnexion(){
  const L=S.login;
  return '<form data-form="connexion" class="inline connexion" novalidate><h1>Connexion</h1>'
    +'<p class="sub">Entrez le code du club. Cet appareil s\'en souviendra.</p>'
    +(IDENTIFIANT
      // Invisible, mais c'est ce qui permet au téléphone d'enregistrer le code et de le reproposer.
      ?'<input class="sr" type="text" name="identifiant" autocomplete="username" value="'+esc(IDENTIFIANT)+'" readonly tabindex="-1" aria-hidden="true">'
      :'<div class="field"><label for="k-mail">Adresse du compte du club</label><input id="k-mail" name="identifiant" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" value="'+esc(L.mail)+'"></div>')
    +'<div class="field"><label for="k-code">Code du club</label><input id="k-code" name="code" type="'+(L.voir?"text":"password")+'" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" value="'+esc(L.code)+'"'+(L.err?' aria-invalid="true" aria-describedby="k-err"':"")+'></div>'
    +(L.err?'<p class="err" id="k-err" role="alert">'+esc(L.err)+'</p>':"")
    +'<label class="check" for="k-voir"><input type="checkbox" id="k-voir"'+(L.voir?" checked":"")+'>Afficher le code</label>'
    +'<button type="submit" class="btn primary wide" id="k-go"'+(L.busy?" disabled":"")+'>'+(L.busy?"Connexion…":"Se connecter")+'</button>'
    +'<p class="hint center mt16">Pas de code ? Demandez-le au responsable de la formation Niveau 1.</p></form>';
}
/* Quand la base ou l'appli elle-même ne répond pas : on dit quoi faire, sans laisser un écran vide. */
function viewPanne(){
  const c=S.fatal;
  const t=c==="charge"||c==="init"?["L'appli n'a pas pu se charger","Vérifiez la connexion, puis réessayez."]
    :c==="permission-denied"?["La base refuse l'accès","Les règles d'accès de la base ne laissent pas passer ce compte. Si le club vient d'être installé, elles ne sont peut-être pas encore en place."]
    :["La base du club ne répond pas","Réessayez dans un instant."];
  return '<h1>'+t[0]+'</h1><p class="sub">'+t[1]+'</p><div class="actions"><button type="button" class="btn primary" id="recharger" data-action="recharger">Réessayer</button>'
    +(S.mode==="live"?'<button type="button" class="btn" id="deco-panne" data-action="deconnexion">Se déconnecter</button>':"")+'</div>'
    +'<p class="hint mt16">Détail technique, '+esc(c)+'.</p>';
}
/* Se déconnecter efface aussi les données gardées sur l'appareil : il ne reste rien du club sur un téléphone prêté ou partagé. */
function deconnecter(){
  const fin=()=>{try{localStorage.removeItem(LS_VU);}catch(e){}lsSet(null);location.reload();};
  // Si le site est ouvert dans un autre onglet, effacer les données gardées peut attendre sans fin : on ne patiente pas plus de deux secondes
  // avant de recharger la page. Sans ce rechargement, la base resterait fermée et la connexion suivante tournerait dans le vide.
  const patience=()=>new Promise(r=>setTimeout(r,2000));
  // En attendant, on n'affiche pas l'écran du code : ce qu'on y taperait serait perdu au rechargement.
  S.depart=true;render();
  auth.signOut().then(()=>Promise.race([store.terminate().then(()=>store.clearPersistence()),patience()])).then(fin,fin);
}
/*FIN-SITE*/
