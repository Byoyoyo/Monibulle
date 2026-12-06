/*SITE*/
/* ===== La base du club : Firebase (connexion par code, données dans Firestore) =====
   Ces valeurs ne sont pas un secret. Firebase les prévoit publiques : ce qui protège les données,
   c'est le code du club et les règles d'accès de la base (fichier firestore.rules). */
const FB={apiKey:"AIzaSyBK8tdFYmp5GQKdOib6FJjYJ1ytXKG27oU",authDomain:"monibulle-app.firebaseapp.com",projectId:"monibulle-app",storageBucket:"monibulle-app.firebasestorage.app",messagingSenderId:"152522749330",appId:"1:152522749330:web:5ea1cd1e2233f40489fd4b"};
/* Deux comptes par club, celui des moniteurs et celui de l'administrateur : moniteurs.<identifiant>@… et admin.<identifiant>@…
   Ce ne sont pas de vraies boîtes mail, seulement des identifiants : les moniteurs ne tapent que le mot de passe, le « code du club ».
   L'écran de connexion n'a qu'un champ, et le code tapé est essayé comme code moniteur, puis administrateur, puis élèves.
   Un troisième compte, eleves.<identifiant>@…, n'ouvre que la section des élèves : il ne lit rien dans la base du club.
   La plateforme a son propre compte, plateforme@…, qui ouvre les clubs et ne voit pas leurs données. */
const DOMAINE="monibulle-app.firebaseapp.com";
const compte=(admin,club)=>club===PF?"plateforme@"+DOMAINE:(admin?"admin":"moniteurs")+"."+club+"@"+DOMAINE;
const compteEleves=club=>"eleves."+club+"@"+DOMAINE;
function compteDe(mail){
  const s=String(mail||"").toLowerCase(),fin="@"+DOMAINE;
  if(s==="plateforme"+fin)return {admin:false,club:PF,plateforme:true};
  const m=/^(admin|moniteurs|eleves)\.([a-z0-9-]+)@/.exec(s);
  return m&&s.slice(m[0].length-1)===fin&&formeClub(m[2])&&m[2]!==PF?{admin:m[1]==="admin",eleve:m[1]==="eleves",club:m[2],plateforme:false}:null;
}
/* Où sont les données du club dans la base : chacun a son espace, clubs/<identifiant>/… */
const base=p=>"clubs/"+CLUB+"/"+p;
const lienClub=c=>location.origin+location.pathname+"?club="+c;
/* Le club tel qu'il était au chargement de la page : s'il change en route, on recharge, pour que tout l'écran suive. */
const CLUB0=CLUB;
const LS_VU="suivi-n1-vu";
/* Ce que l'appareil retient d'un club (qui je suis, la palanquée, la soirée, la séance proposée) ne passe pas d'un club à l'autre. */
function viderAppareil(){[LS_KEY,LS_PAL,LS_SOIR,LS_SEA,LS_VU].forEach(k=>{try{localStorage.removeItem(k);}catch(e){}});}
if(CLUB_LIEN){
  if(CLUB_GARDE&&CLUB_GARDE!==CLUB_LIEN)viderAppareil();
  try{localStorage.setItem(LS_CLUB,CLUB_LIEN);}catch(e){}
  // Le lien a fait son office : on retire le club de l'adresse, qui redevient celle de tous les jours.
  try{const u=new URL(location.href);u.searchParams.delete("club");history.replaceState(null,"",u.pathname+u.search+u.hash);}catch(e){}
}
// Le nom du club arrive avec ses réglages, ou avec sa fiche du registre : d'ici là, l'en-tête ne montre que le nom de l'appli.
S.club={nom:"",groupe:"",jours:[]};
const SS_RELANCE="suivi-n1-relance";
/* Le nom du club, lu dans le registre avant même la connexion : la porte l'affiche à la place de l'identifiant.
   Les règles laissent lire la fiche d'un club (son nom, rien d'autre) à qui connaît son identifiant, mais pas la liste des clubs.
   « etat » dit où l'on en est : "attente", "connu", "inconnu" (aucun club sous cet identifiant) ou "muet" (pas de réponse). */
const LS_NOM="monibulle-club-nom";
S.porte={etat:"",nom:""};
function gardeClub(){try{const o=JSON.parse(localStorage.getItem(LS_NOM)||"null");return o&&o.id===CLUB&&typeof o.nom==="string"?o:null;}catch(e){return null;}}
function nomGarde(){const o=gardeClub();return o?o.nom:"";}
// Le nom et le logo du club restent sur l'appareil : l'écran du code les affiche avant même que la base réponde.
function garderNom(nom,logo){
  const o=gardeClub(),l=logo===undefined?(o&&logoOk(o.logo)?o.logo:""):logo;
  try{localStorage.setItem(LS_NOM,JSON.stringify({id:CLUB,nom:nom,logo:l}));}catch(e){}
}
function chercherClub(){
  if(!CLUB||CLUB===PF||!store||S.porte.etat)return;
  const g=nomGarde(),go=gardeClub();
  S.porte={etat:g?"connu":"attente",nom:g,logo:go&&logoOk(go.logo)?go.logo:""};
  if(g){S.club.nom=g;S.regLogo=S.porte.logo;}
  store.doc("clubs/"+CLUB).get().then(d=>{
    if(S.mode!=="login")return;
    if(d.exists){
      const v=d.data()||{},n=String(v.nom||"").trim().slice(0,60),l=logoOk(v.logo)?v.logo:"";
      S.porte={etat:n?"connu":"muet",nom:n,logo:l};S.regLogo=l;
      if(n){S.club.nom=n;garderNom(n,l);}
    }else{S.porte={etat:"inconnu",nom:"",logo:""};S.club.nom="";S.regLogo="";}
    render();
  },()=>{if(S.mode==="login"&&S.porte.etat==="attente"){S.porte={etat:"muet",nom:""};render();}});
}
function porteClub(){
  const P=S.porte;
  const t=P.etat==="connu"?"Espace du club « "+P.nom+" ». Entrez son code, cet appareil s'en souviendra."
    :P.etat==="attente"?"Entrez le code de votre club. Cet appareil s'en souviendra."
    :P.etat==="inconnu"?"Aucun club n'est ouvert sous l'identifiant « "+CLUB+" ». Vérifiez le lien que votre club vous a envoyé."
    :"Espace du club « "+CLUB+" ». Entrez son code, cet appareil s'en souviendra.";
  return (P.logo&&P.etat==="connu"?'<img class="porte-logo" id="k-logo" src="'+esc(P.logo)+'" alt="Logo du club">':"")+'<p class="sub" id="k-quel">'+esc(t)+'</p>';
}
/* Le nom donné dans les réglages du club est aussi celui de sa fiche du registre : c'est lui que la porte affiche.
   Les règles ne laissent l'administrateur du club changer que ce nom-là. */
function majNomRegistre(nom){
  if(!S.admin||!store)return;
  store.doc("clubs/"+CLUB).update(new firebase.firestore.FieldPath("nom"),nom).then(()=>garderNom(nom),()=>{});
}
// Le logo va aussi dans la fiche du registre, pour l'écran du code. Une chaîne vide le retire.
function majLogoRegistre(logo){
  if(!S.admin||!store)return;
  store.doc("clubs/"+CLUB).update(new firebase.firestore.FieldPath("logo"),logo).then(()=>{S.regLogo=logo;garderNom(S.club.nom,logo);},e=>fail(e));
}
let auth=null,store=null,arrets=[],enCours=0,tSync=0;
const metas={e:null,m:null,c:null};
S.sync={hors:false,attente:false,persist:true};
S.login={code:"",mail:"",voir:false,busy:false,err:""};

/* ===== La mise au propre par l'IA passe par un petit relais Cloudflare (cloudflare/relais-ia.js) =====
   Le relais garde la consigne et n'accepte que les appareils connectés avec le code du club.
   Tant que l'adresse est vide, le bouton « Corriger avec l'IA » n'apparaît pas. */
const IA_URL="https://ia.monibulle.fr/";
/* L'adresse en workers.dev est bloquée par certains filtres et bloqueurs de publicités. Le relais répond donc aussi sur ia.monibulle.fr,
   essayée en premier. Si elle est refusée tout de suite, l'appli passe à l'adresse d'origine. */
const IA_URLS=[IA_URL,"https://monibulle-ia.seb-pham.workers.dev/"];
async function versRelais(opts){
  let err=null;
  for(const u of IA_URLS){
    const t=Date.now();
    try{return await fetch(u,opts);}
    catch(e){
      if(e&&e.name==="AbortError")throw e;
      // Une adresse bloquée échoue tout de suite. Une liaison tombée pendant que l'IA travaillait, non : inutile de tout refaire ailleurs.
      if(Date.now()-t>4000)throw e;
      err=e;
    }
  }
  throw err;
}
async function iaRelais(tache,c,signal){
  const u=auth&&auth.currentUser;if(!u)throw {code:"refuse"};
  let tok;
  try{tok=await u.getIdToken();}catch(e){throw {code:navigator.onLine===false?"reseau":"injoignable"};}
  /* L'appel n'a pas abouti. Trois cas à ne pas confondre : l'appareil est hors ligne ; le relais est injoignable
     (adresse bloquée par le réseau, relais en panne) ; ou la liaison est tombée pendant que le modèle travaillait. */
  // « Pas connecté » seulement si le téléphone le dit. La base qui lit sa copie locale ne prouve pas l'absence de réseau.
  const plan=tache==="seance"||tache==="fosse"||tache==="niveau"||tache==="pmt";
  const t0=Date.now(),echec=()=>({code:navigator.onLine===false?"reseau":Date.now()-t0<4000?"injoignable":"coupe"});
  let r;
  try{r=await versRelais({method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+tok},body:JSON.stringify(plan?{tache:tache,demande:c.demande,fiche:c.fiche}:{texte:c.texte}),signal:signal});}
  catch(e){throw (e&&e.name==="AbortError")?{code:"annule"}:echec();}
  let j=null;try{j=await r.json();}catch(e){}
  if(r.ok&&j&&typeof j.texte==="string")return j.texte;
  // Un relais resté à une ancienne version ne connaît pas encore la tâche demandée : il répond 400.
  throw {code:r.status===429?"quota":r.status===401||r.status===403?"refuse":r.status===400&&plan?"indispo":"panne"};
}
if(IA_URL){iaFn=iaRelais;S.ia=true;}
/* Les comptes des clubs passent par le même relais, qui seul a le droit de les créer (voir cloudflare/relais-ia.js).
   Les codes partent dans la demande et ne sont gardés nulle part, ni ici ni là-bas. */
async function relaisComptes(corps){
  const u=auth&&auth.currentUser;if(!u)throw {code:"connexion"};
  let tok;try{tok=await u.getIdToken();}catch(e){throw {code:navigator.onLine===false?"reseau":"injoignable"};}
  let r;
  try{r=await versRelais({method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+tok},body:JSON.stringify(corps)});}
  catch(e){throw {code:navigator.onLine===false?"reseau":"injoignable"};}
  let j=null;try{j=await r.json();}catch(e){}
  if(r.ok&&j&&j.ok)return true;
  throw {code:(j&&j.erreur)||"panne"};
}
function messageComptes(e){
  const c=e&&e.code;
  return c==="cle"?"La création des comptes n'est pas encore branchée dans Cloudflare. Créez les comptes dans la console Firebase."
    :c==="deja"?"Ce club est déjà ouvert."
    :c==="ferme"?"Ce club n'est pas ouvert."
    :c==="meme"?"Les comptes d'un club doivent avoir des codes différents."
    :c==="code"?"Un code fait six caractères au moins, sans espace au début ni à la fin."
    :c==="club"?"Cet identifiant n'est pas valable."
    :c==="google"?"Google n'a pas répondu. Réessayez dans un instant."
    :c==="connexion"?"Le relais refuse cette demande. Reconnectez-vous à l'espace Monibulle."
    :c==="reseau"?"Pas de réseau. Réessayez quand la connexion revient."
    :c==="injoignable"?"Le relais ne répond pas. Réessayez dans un instant."
    :"La demande n'a pas abouti. Réessayez dans un instant.";
}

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
  // Le compte de la plateforme n'est dans aucun club : il ne suit que le registre, la liste des clubs ouverts.
  if(S.plateforme){
    S.loaded.m=true;
    arrets=[store.collection("clubs").onSnapshot(opt,snap=>{try{sessionStorage.removeItem(SS_RELANCE);}catch(x){}S.clubs=carte(snap);S.loaded.e=true;metas.e=snap.metadata;majSync();render();},panne)];
    return;
  }
  arrets=[
    store.collection(base("eleves")).onSnapshot(opt,snap=>{try{sessionStorage.removeItem(SS_RELANCE);}catch(x){}S.eleves=carte(snap);S.loaded.e=true;metas.e=snap.metadata;majSync();render();},panne),
    store.collection(base("moniteurs")).onSnapshot(opt,snap=>{
      S.moniteurs=carte(snap);
      if(!snap.metadata.fromCache)dejaVu(true);
      // Un appareil qui n'a encore jamais reçu la liste ne doit pas croire le club vide parce que le réseau manque.
      S.loaded.m=!snap.metadata.fromCache||snap.size>0||dejaVu();
      metas.m=snap.metadata;majSync();render();
    },panne),
    store.doc(base("club/config")).onSnapshot(opt,snap=>{
      if(snap.exists){regle=true;const v=snap.data()||{};S.club=lireClub(v);if(S.seanceAuto)S.seance=defaultSeance();}
      metas.c=snap.metadata;majSync();render();
    },()=>{}),
    // Le carnet des séances. Tant que les règles de la base ne le connaissent pas, la lecture est refusée : le carnet reste
    // fermé et le reste de l'appli continue comme avant.
    store.collection(base("sorties")).onSnapshot(opt,snap=>{S.sorties=carte(snap);S.carnetKo=false;render();},()=>{S.carnetKo=true;render();})
  ];
  // Un club tout juste ouvert n'a pas encore ses réglages : il porte le nom donné à l'ouverture.
  let regle=false;
  // Le logo posé à l'ouverture du club par la plateforme est dans le registre : il sert tant que le club n'a pas choisi le sien.
  store.doc("clubs/"+CLUB).get().then(d=>{if(d.exists){const v=d.data()||{},n=v.nom||"Club",l=logoOk(v.logo)?v.logo:"";S.regLogo=l;garderNom(n,l);if(!regle)S.club.nom=n;render();}}).catch(()=>{});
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
  const ref=store.doc(base(path));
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
  store.doc(base(path)).get().then(s=>{
    if(seg[0]==="eleves"||seg[0]==="moniteurs"||seg[0]==="sorties"){if(s.exists)S[seg[0]].set(seg[1],s.data());else S[seg[0]].delete(seg[1]);}
    render();
  }).catch(()=>render());
}

/* Le nom et le logo du club pour la section des élèves : ils viennent de sa fiche du registre, lisible sans droit particulier. */
function nomClubEleve(){
  const g=gardeClub();
  if(g){S.club.nom=g.nom;S.regLogo=logoOk(g.logo)?g.logo:"";}
  store.doc("clubs/"+CLUB).get().then(d=>{
    if(!d.exists||!S.eleve)return;
    const v=d.data()||{},n=String(v.nom||"").trim().slice(0,60)||"Club",l=logoOk(v.logo)?v.logo:"";
    S.club.nom=n;S.regLogo=l;garderNom(n,l);render();
  }).catch(()=>{});
}
/* Connexion */
function ouvrir(u){
  const c=compteDe(u.email);
  if(!c){auth.signOut();return;}
  if(c.club!==CLUB){
    // Un lien vers un autre club que celui du compte resté connecté : on quitte l'ancien, proprement.
    if(CLUB_LIEN){deconnecter();return;}
    CLUB=c.club;try{localStorage.setItem(LS_CLUB,CLUB);}catch(e){}
  }
  if(CLUB!==CLUB0){location.reload();return;}
  S.uid=u.uid;S.admin=c.admin;S.plateforme=c.plateforme;S.eleve=!!c.eleve;
  if(S.mode==="live")return;
  S.login={code:"",mail:"",voir:false,busy:false,err:""};
  S.mode="live";S.fatal="";S.eleves=new Map();S.moniteurs=new Map();S.loaded={e:false,m:false};
  // Entré avec le code des élèves, on n'ouvre que leur section : aucune écoute de la base, seulement le nom et le logo du club.
  if(S.eleve){S.loaded={e:true,m:true};nomClubEleve();render();return;}
  // Si la base tarde à répondre, l'écran le dit au bout de dix secondes et laisse recharger ou se déconnecter.
  S.debutCharge=Date.now();setTimeout(()=>{if(S.mode==="live"&&!(S.loaded.e&&S.loaded.m))render();},10100);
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
  // On ne reste pas sur la section des élèves une fois sorti : le prochain code tapé arrive à l'accueil de son espace.
  if(S.route.name==="videos"||S.route.name==="video"){S.route=parse("");try{history.replaceState(null,"",location.pathname+location.search);}catch(e){}}
  S.mode="login";S.fatal="";S.uid="";S.eleve=false;S.eleves=new Map();S.moniteurs=new Map();S.sorties=new Map();S.carnetKo=false;S.ui.cn={q:"",b:null};S.loaded={e:false,m:false};
  S.login.busy=false;
  chercherClub();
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
function messageConnexion(e,club){
  const c=String((e&&e.code)||"");
  if(c==="auth/invalid-credential"||c==="auth/wrong-password"||c==="auth/user-not-found"||c==="auth/invalid-login-credentials"||c==="auth/invalid-email")
    return (club||CLUB)===PF?"Ce code n'est pas le bon. Vérifiez les majuscules.":"Ce code n'est pas le bon pour ce club. Vérifiez les majuscules, et que le lien est bien celui de votre club.";
  if(c==="auth/too-many-requests")return "Trop d'essais. Patientez quelques minutes avant de recommencer.";
  if(c==="auth/network-request-failed")return "Pas de réseau. Réessayez quand la connexion revient.";
  if(c==="auth/user-disabled")return "Le compte du club est désactivé. Prévenez le responsable de la formation.";
  if(c==="club")return "Écrivez l'identifiant de votre club, tel qu'il figure dans le lien reçu.";
  if(c==="auth/operation-not-allowed")return "La connexion par mot de passe n'est pas encore activée dans Firebase.";
  return "Connexion impossible pour l'instant"+(c?" ("+c+")":"")+". Réessayez dans un instant.";
}
function connecter(f){
  const L=S.login;if(L.busy||!auth)return;
  const code=f.elements.code.value;
  L.code=code;
  const viser=id=>{const i=document.getElementById(id);if(i){try{i.focus();}catch(e){}}};
  // Sans lien ni souvenir du club, l'écran a demandé son identifiant.
  let club=CLUB;
  if(!club){
    club=String(f.elements.club.value||"").trim().toLowerCase();L.club=club;
    if(!formeClub(club)){L.err=messageConnexion({code:"club"});render();viser("k-club");return;}
  }
  if(!code){L.err=club===PF?"Écrivez le code.":"Écrivez le code du club.";render();viser("k-code");return;}
  L.busy=true;L.err="";render();
  if(!CLUB){CLUB=club;try{localStorage.setItem(LS_CLUB,club);}catch(e){}}
  // En cas de succès, c'est onAuthStateChanged qui prend la suite.
  const refuse=e=>/^auth\/(invalid-credential|wrong-password|user-not-found|invalid-login-credentials)$/.test(String((e&&e.code)||""));
  // L'espace de la plateforme n'a qu'un compte. Un club en a trois : le code est essayé comme code moniteur, puis administrateur, puis élèves.
  const essai=auth.signInWithEmailAndPassword(compte(false,club),code),puis=mail=>e=>refuse(e)?auth.signInWithEmailAndPassword(mail,code):Promise.reject(e);
  (club===PF?essai:essai.catch(puis(compte(true,club))).catch(puis(compteEleves(club))))
    .catch(e=>{
      if(!CLUB0){CLUB="";try{localStorage.removeItem(LS_CLUB);}catch(x){}}
      L.busy=false;L.err=messageConnexion(e,club);render();viser("k-code");
    });
}
function viewConnexion(){
  const L=S.login;
  return '<form data-form="connexion" class="inline connexion" novalidate><h1>Connexion</h1>'
    +(CLUB===PF?'<p class="sub" id="k-quel">Espace Monibulle, d\'où l\'on ouvre les clubs. Entrez son code.</p>'
      :CLUB?porteClub()
      :'<p class="sub">Entrez l\'identifiant de votre club et son code. Cet appareil s\'en souviendra.</p>')
    +(CLUB
      // Invisible, mais c'est ce qui permet au téléphone d'enregistrer le code et de le reproposer.
      ?'<input class="sr" type="text" name="identifiant" autocomplete="username" value="'+esc(compte(false,CLUB))+'" readonly tabindex="-1" aria-hidden="true">'
      :'<div class="field"><label for="k-club">Identifiant du club</label><input id="k-club" name="club" autocomplete="organization" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="30" value="'+esc(L.club||"")+'"><p class="hint">Il figure dans le lien que votre club vous a envoyé.</p></div>')
    +'<div class="field"><label for="k-code">'+(CLUB===PF?"Code":"Code du club")+'</label><input id="k-code" name="code" type="'+(L.voir?"text":"password")+'" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" value="'+esc(L.code)+'"'+(L.err?' aria-invalid="true" aria-describedby="k-err"':"")+'></div>'
    +(L.err?'<p class="err" id="k-err" role="alert">'+esc(L.err)+'</p>':"")
    +'<label class="check" for="k-voir"><input type="checkbox" id="k-voir"'+(L.voir?" checked":"")+'>Afficher le code</label>'
    +'<button type="submit" class="btn primary wide" id="k-go"'+(L.busy?" disabled":"")+'>'+(L.busy?"Connexion…":"Se connecter")+'</button>'
    +(CLUB===PF?"":'<p class="hint center mt16">Pas de code ? Demandez-le au responsable de la formation Niveau 1.</p>')
    +(CLUB?'<p class="center mt8"><button type="button" class="link" id="k-autre" data-action="autre-club">Ce n\'est pas votre club ?</button></p>':"")
    +(CLUB===PF?"":'<p class="hint center mt8" id="k-eleves">Élève du Niveau 1 ? Entrez ici le code des élèves, donné par votre moniteur.</p>')+'</form>';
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
/* ===== La plateforme : ouvrir l'espace d'un nouveau club =====
   Réservé au compte de la plateforme, qui se connecte à l'espace « monibulle » (…/?club=monibulle). Un club existe quand sa fiche est
   dans le registre (clubs/<identifiant>) : tant qu'elle n'y est pas, les règles de la base ne laissent rien passer, même à qui aurait
   déjà ses comptes. On crée donc les deux comptes d'abord, dans la console Firebase, puis on ouvre le club ici. */
function identifiantDe(nom){
  let s=String(nom||"").toLowerCase();
  try{s=s.normalize("NFD").replace(/[\u0300-\u036f]/g,"");}catch(e){}
  return s.replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,30).replace(/-+$/,"");
}
function viewPlateforme(){
  const O=S.ui.ouverture,cl=Array.from(S.clubs).sort((a,b)=>String(a[1].nom||a[0]).localeCompare(String(b[1].nom||b[0]),"fr"));
  const copier=(t,libelle,id)=>'<button type="button" class="link" id="'+id+'" data-action="copier" data-texte="'+esc(t)+'">'+libelle+'</button>';
  let h='<h1 id="pf-t">Monibulle, les clubs</h1><p class="sub">Chaque club a son espace, ses codes et son lien. Vous seul pouvez en ouvrir un, et vous ne voyez pas ce qu\'il contient.</p>';
  h+=cl.length?'<ul class="clubs" id="pf-clubs">'+cl.map(p=>'<li id="club-'+esc(p[0])+'"><span class="nm">'+(logoOk(p[1].logo)?'<img class="pf-logo" src="'+esc(p[1].logo)+'" alt="">':"")+esc(p[1].nom||p[0])+'</span><span class="info">'+esc(lienClub(p[0]))+'</span>'
      +'<span class="liens">'+copier(lienClub(p[0]),"Copier le lien","lien-"+esc(p[0]))
      +'<button type="button" class="link" id="code-'+esc(p[0])+'" data-action="club-code" data-id="'+esc(p[0])+'">Changer un code</button>'
      +'<button type="button" class="link" id="plogo-'+esc(p[0])+'" data-action="pf-logo" data-id="'+esc(p[0])+'">'+(logoOk(p[1].logo)?"Changer le logo":"Ajouter un logo")+'</button></span></li>').join("")+'</ul>'
    :'<p class="hint" id="pf-vide">Aucun club pour l\'instant.</p>';
  if(O&&!O.manuel){
    const champ=(id,nom,lib)=>'<div class="field"><label for="'+id+'">'+lib+'</label><input id="'+id+'" name="'+nom+'" type="password" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="64"></div>';
    h+='<form data-form="ouvrir-club" class="card ouverture" id="pf-ouverture" novalidate><h3>Ouvrir « '+esc(O.nom)+' »</h3>'
      +'<p class="sub">Choisissez les trois codes du club. Ses trois comptes sont créés avec, puis le club est ouvert. Notez les codes, vous les enverrez au club avec son lien.</p>'
      +champ("pf-m","moniteurs","Code des moniteurs")+champ("pf-a","admin","Code de l\'administrateur du club")+champ("pf-e","eleves","Code des élèves")
      +'<p class="hint">Six caractères au moins, et trois codes différents. Le code des élèves n\'ouvre que leur section.</p>'
      +'<label class="check" for="pf-voir"><input type="checkbox" id="pf-voir">Afficher les codes</label>'
      +'<div class="actions"><button type="submit" class="btn primary" id="pf-creer">Ouvrir le club</button>'
      +'<button type="button" class="btn" id="pf-abandon" data-action="club-abandon">Abandonner</button></div>'
      +'<p class="mt8"><button type="button" class="link" id="pf-manuel" data-action="club-manuel">Les comptes sont déjà créés dans la console Firebase ?</button></p></form>';
  }else if(O){
    const c1=compte(false,O.id),c2=compte(true,O.id),c3=compteEleves(O.id);
    h+='<div class="card ouverture" id="pf-ouverture"><h3>Ouvrir « '+esc(O.nom)+' »</h3>'
      +'<p class="sub">Créez d\'abord ses trois comptes dans la console Firebase, rubrique Authentication, « Ajouter un utilisateur ». Le mot de passe de chacun est un code que vous choisissez pour ce club.</p>'
      +'<ul class="comptes"><li>Le compte des moniteurs<code id="pf-c1">'+esc(c1)+'</code>'+copier(c1,"Copier l\'adresse","pf-k1")+'</li>'
      +'<li>Le compte de l\'administrateur du club<code id="pf-c2">'+esc(c2)+'</code>'+copier(c2,"Copier l\'adresse","pf-k2")+'</li>'
      +'<li>Le compte des élèves<code id="pf-c3">'+esc(c3)+'</code>'+copier(c3,"Copier l\'adresse","pf-k3")+'</li></ul>'
      +'<div class="actions"><button type="button" class="btn primary" id="pf-ouvrir-manuel" data-action="club-creer">Les trois comptes sont créés, ouvrir le club</button>'
      +'<button type="button" class="btn" id="pf-abandon" data-action="club-abandon">Abandonner</button></div></div>';
  }else h+='<div class="actions"><button type="button" class="btn" id="pf-ouvrir" data-action="club-preparer">Ouvrir un club</button></div>';
  return h;
}
/* Ce que voit le compte de la plateforme : la liste des clubs, et de quoi se déconnecter. Rien d'autre. */
function viewEspacePlateforme(){
  return viewPlateforme()
    +'<h2>Connexion</h2><p class="sub">Cet appareil reste connecté à l\'espace Monibulle. Déconnectez-le s\'il ne doit plus servir à ouvrir des clubs.</p>'
    +'<div class="actions"><button type="button" class="btn" id="deco" data-action="deconnexion">Se déconnecter</button></div>';
}
function logoPlateforme(id){
  if(!S.plateforme||!S.clubs.has(id))return;
  choisirImage(d=>{
    const avant=S.clubs.get(id);S.clubs.set(id,Object.assign({},avant,{logo:d}));render();
    store.doc("clubs/"+id).update(new firebase.firestore.FieldPath("logo"),d).then(()=>toast("Logo enregistré."),e=>{S.clubs.set(id,avant);render();fail(e);});
  });
}
function openClubNouveau(){
  openModal('<form data-form="ouverture" novalidate><h2 id="mt">Ouvrir un club</h2>'
    +'<div class="field"><label for="oc-nom">Nom du club</label><input id="oc-nom" name="nom" required maxlength="40" autocomplete="off"></div>'
    +'<div class="field"><label for="oc-id">Identifiant</label><input id="oc-id" name="id" maxlength="30" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">'
    +'<p class="hint">Lettres minuscules, chiffres et tirets. Il figure dans le lien du club et ne se change plus. Laissez vide pour le tirer du nom.</p></div>'
    +'<div class="field"><span class="lbl">Logo, facultatif</span><div class="oc-logo"><span id="oc-logo-v">'+(S.ui.ocLogo?'<img class="pf-logo" src="'+esc(S.ui.ocLogo)+'" alt="">':'')+'</span>'
    +'<button type="button" class="btn" id="oc-logo" data-action="oc-logo">'+(S.ui.ocLogo?"Changer l\'image":"Choisir une image")+'</button></div>'
    +'<p class="hint">Le club pourra le changer lui-même dans ses réglages.</p></div>'
    +'<div class="actions"><button type="submit" class="btn primary">Continuer</button><button type="button" class="btn" data-action="fermer-modal">Annuler</button></div></form>');
}
function preparerClub(f){
  if(!S.plateforme)return;
  const nom=f.elements.nom.value.trim().slice(0,40),id=(f.elements.id.value.trim().toLowerCase()||identifiantDe(nom));
  if(!nom){f.elements.nom.focus();toast("Écrivez le nom du club.","err");return;}
  if(!formeClub(id)){f.elements.id.focus();toast("L'identifiant n'accepte que des lettres minuscules, des chiffres et des tirets, deux caractères au moins.","err");return;}
  if([PF,"plateforme","admin","moniteurs","eleves"].indexOf(id)>=0||S.clubs.has(id)){f.elements.id.focus();toast("Cet identifiant est déjà pris.","err");return;}
  S.ui.ouverture={nom:nom,id:id,logo:S.ui.ocLogo||""};S.ui.ocLogo="";closeModal();render();
  const c=$("#pf-ouverture");if(c){try{c.scrollIntoView({block:"start"});}catch(e){}}
}
/* Les comptes existent : on écrit la fiche du club dans le registre, ce qui ouvre son espace. */
function creerClub(){
  const O=S.ui.ouverture;if(!S.plateforme||!O)return;
  S.ui.ouverture=null;S.clubs.set(O.id,{nom:O.nom,logo:O.logo||""});render();
  store.doc("clubs/"+O.id).set(Object.assign({nom:O.nom,cree:now()},O.logo?{logo:O.logo}:{})).then(()=>toast("Club ouvert. Envoyez-lui son lien et ses trois codes."),e=>{S.clubs.delete(O.id);S.ui.ouverture=O;render();fail(e);});
}
/* Ouvrir un club d'ici : le relais crée ses deux comptes avec les codes choisis, puis on écrit sa fiche.
   En cas d'échec, l'écran n'est pas redessiné : les codes tapés restent dans les champs. */
function ouvrirClub(f){
  const O=S.ui.ouverture;if(!S.plateforme||!O||O.busy)return;
  const m=f.elements.moniteurs.value,a=f.elements.admin.value,el=f.elements.eleves.value,b=f.querySelector("#pf-creer");
  const bon=v=>v.length>=6&&v.length<=64&&v===v.trim();
  if(!bon(m)){f.elements.moniteurs.focus();toast(messageComptes({code:"code"}),"err");return;}
  if(!bon(a)){f.elements.admin.focus();toast(messageComptes({code:"code"}),"err");return;}
  if(!bon(el)){f.elements.eleves.focus();toast(messageComptes({code:"code"}),"err");return;}
  if(m===a){f.elements.admin.focus();toast(messageComptes({code:"meme"}),"err");return;}
  if(el===m||el===a){f.elements.eleves.focus();toast(messageComptes({code:"meme"}),"err");return;}
  O.busy=true;if(b){b.disabled=true;b.textContent="Ouverture…";}
  relaisComptes({tache:"ouvrir",club:O.id,moniteurs:m,admin:a,eleves:el}).then(()=>{O.busy=false;creerClub();},e=>{
    O.busy=false;if(b){b.disabled=false;b.textContent="Ouvrir le club";}
    toast(messageComptes(e),"err");
    // Sans la clé dans Cloudflare, on propose la voie de la console.
    if(e&&e.code==="cle"){O.manuel=true;render();}
  });
}
/* Changer le code des moniteurs, de l'administrateur ou des élèves d'un club. Pour un club ouvert avant l'arrivée du code des élèves,
   c'est aussi ce qui crée son compte des élèves. */
function openCodeClub(id){
  if(!S.plateforme||!S.clubs.has(id))return;
  const nom=(S.clubs.get(id)||{}).nom||id;
  openModal('<form data-form="code-club" data-id="'+esc(id)+'" novalidate><h2 id="mt">Changer un code de « '+esc(nom)+' »</h2>'
    +'<div class="field"><label for="cc-role">Quel code</label><select id="cc-role" name="role"><option value="moniteurs">Le code des moniteurs</option><option value="admin">Le code de l\'administrateur</option><option value="eleves">Le code des élèves</option></select></div>'
    +'<div class="field"><label for="cc-code">Nouveau code</label><input id="cc-code" name="code" type="password" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="64"><p class="hint">Six caractères au moins, différent des autres codes du club. Les appareils déjà connectés le restent.</p></div>'
    +'<label class="check" for="cc-voir"><input type="checkbox" id="cc-voir">Afficher le code</label>'
    +'<div class="actions"><button type="submit" class="btn primary" id="cc-go">Changer le code</button><button type="button" class="btn" data-action="fermer-modal">Annuler</button></div></form>');
}
function changerCode(f){
  if(!S.plateforme)return;
  const id=f.dataset.id,role=f.elements.role.value,code=f.elements.code.value,b=f.querySelector("#cc-go");
  if(!(code.length>=6&&code.length<=64&&code===code.trim())){f.elements.code.focus();toast(messageComptes({code:"code"}),"err");return;}
  if(b){if(b.disabled)return;b.disabled=true;b.textContent="Changement…";}
  relaisComptes({tache:"code",club:id,role:role,nouveau:code}).then(()=>{closeModal();toast(role==="admin"?"Code de l'administrateur changé. Prévenez le club.":role==="eleves"?"Code des élèves posé. Donnez-le au club.":"Code des moniteurs changé. Prévenez le club.");},
    e=>{if(b){b.disabled=false;b.textContent="Changer le code";}toast(messageComptes(e),"err");});
}
function copierTexte(t){
  const non=()=>toast("Copie impossible ici. Sélectionnez le texte à la main.","err");
  try{navigator.clipboard.writeText(t).then(()=>toast("Copié"),non);}catch(e){non();}
}
/* Quitter l'espace d'un club dont on a reçu le lien par erreur. */
function autreClub(){try{localStorage.removeItem(LS_CLUB);}catch(e){}viderAppareil();location.replace(location.pathname);}

/* Se déconnecter efface aussi les données gardées sur l'appareil : il ne reste rien du club sur un téléphone prêté ou partagé. */
function deconnecter(){
  const fin=()=>{viderAppareil();location.reload();};
  // Si le site est ouvert dans un autre onglet, effacer les données gardées peut attendre sans fin : on ne patiente pas plus de deux secondes
  // avant de recharger la page. Sans ce rechargement, la base resterait fermée et la connexion suivante tournerait dans le vide.
  const patience=()=>new Promise(r=>setTimeout(r,2000));
  // En attendant, on n'affiche pas l'écran du code : ce qu'on y taperait serait perdu au rechargement.
  S.depart=true;render();
  auth.signOut().then(()=>Promise.race([store.terminate().then(()=>store.clearPersistence()),patience()])).then(fin,fin);
}
/*FIN-SITE*/
