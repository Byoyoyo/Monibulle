/* La même page sert deux fois : publiée dans Claude (l'artefact) et posée sur le site public du club.
   Le script d'assemblage met ici true pour le site. */
const SITE=/*@SITE*/false;
/* La navigation en trois onglets (Séance, Promo, Club) est celle du site et de la maquette.
   L'ancienne reste dans le code le temps de s'assurer de la nouvelle : « ?nav=1 » dans l'adresse la rappelle. */
const NAV2=!/[?&]nav=1(&|$)/.test(location.search);

/* ===== Référentiel : la grille de la fiche de suivi et d'évaluation du club =====
   s = nom court, t = intitulé courant, g = intitulé exact de la grille quand il diffère, d = ce qu'il faut observer.
   Les identifiants ne changent jamais, les données déjà saisies en dépendent. */
const COMPS=[
  {id:"c1",s:"S'équiper",t:"S'équiper et se déséquiper",d:"Savoir mettre son matériel, vérifier son fonctionnement et signaler une anomalie."},
  {id:"c2",s:"Mise à l'eau",t:"Se mettre à l'eau et en sortir",d:"Réaliser une entrée et une sortie adaptées aux conditions et aux consignes."},
  {id:"c3",s:"S'immerger",t:"S'immerger",g:"Évoluer dans l'eau – s'immerger",d:"Descendre correctement, sans précipitation, en maîtrisant sa ventilation et son équilibrage."},
  {id:"c4",s:"Se propulser",t:"Se propulser",g:"Évoluer dans l'eau – se propulser",d:"Maîtriser son palmage et se déplacer sans effort excessif."},
  {id:"c5",s:"Se ventiler",t:"Se ventiler",g:"Évoluer dans l'eau – se ventiler",d:"Respirer normalement au détendeur, maîtriser les exercices de ventilation et ne jamais bloquer sa respiration à la remontée."},
  {id:"c6",s:"S'équilibrer",t:"S'équilibrer",g:"Évoluer dans l'eau – s'équilibrer",d:"Maîtriser sa flottabilité à l'aide du gilet et de la ventilation pour rester stable sans effort."},
  {id:"c8",s:"Communiquer",t:"Communiquer",d:"Connaître et utiliser les signes conventionnels, comprendre les consignes du guide de palanquée."},
  {id:"c10",s:"Sécurité",t:"Appliquer les conduites de sécurité",d:"Surveiller son autonomie en air, rester auprès de la palanquée et savoir réagir face à une difficulté."},
  {id:"c7",s:"Milieu",t:"Respecter le milieu",g:"Respecter le milieu et l'environnement",d:"Maîtriser son palmage et sa flottabilité pour éviter les contacts avec le fond et la faune."},
  {id:"c9",s:"Retour en surface",t:"Retourner en surface",d:"Savoir effectuer une remontée contrôlée, notamment en cas de perte de palanquée, et assurer sa sécurité en surface."}
];
/* Les trois réponses, avec les mots du moniteur : non acquise, partiellement acquise, acquise.
   « Non acquise » est aussi l'état de départ. Sur la fiche imprimée du club, « Partiellement » coche la case « À travailler ». */
const NIV=["Non acquise","Partiellement acquise","Acquise"];
const ETATS={formation:"En formation",pret:"Tout est acquis"};
const MFT_URL="https://api.ffessm.fr/V1/Commissions/ManuelFormationList/Download/b3a9c9a2-63d1-455b-9ea1-e1f451cd639b";
/* Le club de cet appareil. Chaque club a son espace dans la base (clubs/<identifiant>/…), ses deux comptes et son lien.
   Le LPC, club d'origine, est un club comme les autres. La maquette n'a qu'un club. */
let CLUB="lpc";
/*SITE*/
const LS_CLUB="monibulle-club";
const formeClub=s=>/^[a-z0-9][a-z0-9-]{0,28}[a-z0-9]$/.test(s||"");
/* L'espace de la plateforme, d'où l'on ouvre les clubs, se présente comme un club de plus : son identifiant est réservé. */
const PF="monibulle";
/* Le club vient du lien (…/?club=identifiant), sinon de ce que l'appareil a retenu. Sur monibulle.fr, sans lien ni souvenir,
   l'écran de connexion demande l'identifiant du club. Ailleurs (l'ancienne adresse du LPC), c'est le LPC. */
const CLUB_LIEN=(()=>{const m=/[?&]club=([^&#]*)/.exec(location.search);let s="";try{s=m?decodeURIComponent(m[1]).trim().toLowerCase():"";}catch(e){}return formeClub(s)?s:"";})();
const CLUB_GARDE=(()=>{try{const s=localStorage.getItem(LS_CLUB)||"";return formeClub(s)?s:"";}catch(e){return "";}})();
CLUB=CLUB_LIEN||CLUB_GARDE||(/(^|\.)monibulle\.fr$/.test(location.hostname)?"":"lpc");
/*FIN-SITE*/
const LS_KEY="suivi-n1-moniteur";
const LS_PAL="suivi-n1-palanquee";
const NC=COMPS.length;
const compById=id=>COMPS.find(c=>c.id===id)||null;

/* ===== Outils ===== */
const $=(s,r)=>(r||document).querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const toISO=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const todayISO=()=>toISO(new Date());
const now=()=>new Date().toISOString();
function parseISO(s){const p=String(s).slice(0,10).split("-").map(Number);return new Date(p[0],(p[1]||1)-1,p[2]||1);}
function fmt(s){if(!s)return"";const p=String(s).slice(0,10).split("-");return p[2]+"/"+p[1]+"/"+p[0];}
function fmtC(s){if(!s)return"";const p=String(s).slice(0,10).split("-");return p[2]+"/"+p[1];}
function addMonths(s,n){const d=parseISO(s),day=d.getDate();const r=new Date(d.getFullYear(),d.getMonth()+n,1);const last=new Date(r.getFullYear(),r.getMonth()+1,0).getDate();r.setDate(Math.min(day,last));return toISO(r);}
function daysBetween(a,b){const A=parseISO(a),B=parseISO(b);return Math.round((Date.UTC(B.getFullYear(),B.getMonth(),B.getDate())-Date.UTC(A.getFullYear(),A.getMonth(),A.getDate()))/86400000);}
const validISO=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||""));
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const isObj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
function merge(t,p){Object.keys(p).forEach(k=>{const v=p[k];if(isObj(v)&&isObj(t[k]))merge(t[k],v);else t[k]=clone(v);});return t;}
function lsGet(){try{return localStorage.getItem(LS_KEY)||null;}catch(e){return null;}}
function lsSet(v){try{if(v)localStorage.setItem(LS_KEY,v);else localStorage.removeItem(LS_KEY);}catch(e){}}
const plur=(n,s,p)=>n+" "+(n>1?p:s);
const JOURS=["dimanche","lundi","mardi","mercredi","jeudi","vendredi","samedi"];
const jourDe=s=>JOURS[parseISO(s).getDay()];
/* Les réglages du club tels qu'on les lit dans la base. Les jours de séance (0 dimanche … 6 samedi) sont une liste ;
   les réglages d'avant n'en avaient qu'un, sous « jour ». */
function lireClub(v){
  v=v||{};
  const js=Array.isArray(v.jours)?v.jours:typeof v.jour==="number"?[v.jour]:[];
  return {nom:v.nom||"Club",groupe:v.groupe||"",jours:Array.from(new Set(js.filter(j=>Number.isInteger(j)&&j>=0&&j<=6))).sort(),logo:logoOk(v.logo)?v.logo:""};
}
/* ===== Le logo du club =====
   Une petite image carrée, rangée avec le nom du club : pas de stockage de fichiers à ouvrir, l'image tient dans sa fiche.
   L'appli la réduit d'elle-même avant de l'enregistrer, quelle que soit la taille de l'image choisie. */
const LOGO_MAX=70000;
const logoOk=l=>typeof l==="string"&&l.length>30&&l.length<=LOGO_MAX&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(l);
const logoClub=()=>S.club.logo||S.regLogo||"";
function reduireLogo(file){
  return new Promise((ok,ko)=>{
    if(!file||!/^image\//.test(file.type||"")){ko({code:"type"});return;}
    const img=new Image(),lecteur=new FileReader();
    const fin=()=>{};
    img.onload=()=>{
      try{
        for(const t of [192,160,128,96]){
          const c=document.createElement("canvas");c.width=c.height=t;
          const g=c.getContext("2d"),r=Math.min(t/img.naturalWidth,t/img.naturalHeight),w=img.naturalWidth*r,h=img.naturalHeight*r;
          g.drawImage(img,(t-w)/2,(t-h)/2,w,h);
          let d=c.toDataURL("image/webp",.85);
          if(!/^data:image\/webp/.test(d))d=c.toDataURL("image/png");
          if(logoOk(d)){fin();ok(d);return;}
        }
        fin();ko({code:"lourd"});
      }catch(e){fin();ko({code:"type"});}
    };
    img.onerror=()=>ko({code:"type"});
    lecteur.onload=()=>{img.src=String(lecteur.result||"");};
    lecteur.onerror=()=>ko({code:"type"});
    lecteur.readAsDataURL(file);
  });
}
function choisirImage(cb){
  const i=document.createElement("input");i.type="file";i.accept="image/*";
  i.addEventListener("change",()=>{
    const f=i.files&&i.files[0];if(!f)return;
    reduireLogo(f).then(cb,e=>toast(e&&e.code==="lourd"?"Cette image est trop chargée. Essayez un logo plus simple.":"Ce fichier n'est pas une image lisible. Essayez un PNG ou un JPEG.","err"));
  });
  i.click();
}
function poserLogo(d){
  S.club=Object.assign({},S.club,{logo:d});render();
  write("club/config","set",{nom:S.club.nom,groupe:S.club.groupe||"",jours:S.club.jours||[],logo:d});
  if(SITE&&typeof majLogoRegistre==="function")majLogoRegistre(d);
  toast(d?"Logo enregistré.":"Logo retiré.");
}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const uniq=a=>Array.from(new Set(a));

/*EX-BEGIN*/
function jkey(d,ref,mid){return String(d).replace(/-/g,"")+"_"+ref+"_"+mid;}
function exemples(){
  const P="mpaul",C="mclaire";
  const GESTE_EX={c1:"entretien",c2:"sortie",c3:"oreilles",c4:"dorsal",c5:"apnee2",c6:"stab",c7:"especes",c8:"signes",c9:"perte",c10:"essoufflement"};
  function mk(nom,groupe,debut,plan){
    const e={nom:nom,groupe:groupe,debut:debut,exemple:true,archive:false,comp:{},j:{},cree:debut+"T18:00:00.000Z",maj:debut+"T18:00:00.000Z"};
    plan.forEach(function(p){
      const d=p[0],ref=p[1],n=p[2],txt=p[3]||"",m=p[4]||P,k=ref==="note"?"note":"comp";
      const x={k:k,n:n,d:d,m:m};
      if(k==="comp")x.ref=ref;
      if(txt)x.txt=txt;
      e.j[jkey(d,ref,m)]=x;
      if(k==="comp")e.comp[ref]={n:n,d:d,m:m};
      // Une compétence « Partiellement » suppose un geste travaillé : l'exemple en note un, le dernier de la compétence.
      if(k==="comp"&&n===1&&GESTE_EX[ref]){const g=jkey(d,"g-"+GESTE_EX[ref],m);if(!e.j[g])e.j[g]={k:"geste",ref:GESTE_EX[ref],n:1,e:0,d:d,m:m};}
      e.maj=d+"T21:30:00.000Z";
    });
    return e;
  }
  const G="N1 2026-2027";
  const eleves=[
    ["ex1",mk("Camille R.",G,"2026-09-25",[
      ["2026-09-25","c1",1],["2026-09-25","c2",1],["2026-09-25","note",0,"Première séance. À l'aise dans l'eau, gréage du bloc à revoir."],
      ["2026-10-02","c1",2],["2026-10-02","c2",2],["2026-10-02","c3",1],
      ["2026-10-09","c3",2,"",C],["2026-10-09","c4",2,"",C],["2026-10-09","c5",1,"",C],["2026-10-09","note",0,"Vidage de masque à reprendre, souffle encore par la bouche.",C],
      ["2026-10-16","c5",2],["2026-10-16","c8",2],
      ["2026-11-06","c6",1],["2026-11-06","c7",2],
      ["2026-11-13","c6",2,"",C],["2026-11-13","note",0,"Stabilisation au gilet tenue trois minutes en grand bain.",C],
      ["2026-11-20","c9",1],["2026-11-20","note",0,"Remontée un peu rapide sur les deux derniers mètres."],
      ["2026-11-27","c10",1],["2026-11-27","note",0,"Bonne aisance en grand bain. Reprendre la remontée contrôlée avant de valider."]
    ])],
    ["ex2",mk("Noa B.",G,"2026-09-25",[
      ["2026-09-25","c1",2],["2026-09-25","c2",1],
      ["2026-10-02","c2",2],["2026-10-02","c3",2],
      ["2026-10-09","c4",2,"",C],["2026-10-09","c5",1,"",C],
      ["2026-10-16","c5",2],["2026-10-16","c8",2],
      ["2026-11-06","c6",2],["2026-11-06","c7",2],
      ["2026-11-13","c9",1,"",C],
      ["2026-11-20","c9",2],["2026-11-20","c10",2],
      ["2026-11-27","note",0,"Très à l'aise, prêt pour la sortie en milieu naturel."]
    ])],
    ["ex3",mk("Inès M.",G,"2026-10-09",[
      ["2026-10-09","c1",1],["2026-10-09","c2",1],
      ["2026-10-16","c1",2],["2026-10-16","c2",2],["2026-10-16","c3",1],
      ["2026-11-06","c3",2,"",C],["2026-11-06","c4",1,"",C],
      ["2026-11-13","c4",2],["2026-11-13","c5",1],["2026-11-13","note",0,"Appréhension au vidage de masque."],
      ["2026-11-27","c5",1,"",C],["2026-11-27","c6",1,"",C],
      ["2026-11-27","note",0,"Absente le 20. Refaire le vidage de masque en petit bain avant le grand bain.",C]
    ])],
    ["ex4",mk("Hugo T.","N1 2025-2026","2025-09-26",[
      ["2025-10-03","c1",2],
      ["2025-10-10","c2",2],["2025-10-10","c3",1],
      ["2025-10-17","c3",2],["2025-10-17","c4",2],
      ["2025-11-07","c5",1],["2025-11-07","note",0,"Bon début, puis longue absence."],
      ["2026-10-09","c5",2,"",C],["2026-10-09","c8",2,"",C],
      ["2026-11-13","c6",1],
      ["2026-11-27","c6",2],["2026-11-27","c7",1],["2026-11-27","note",0,"A repris en octobre après une saison interrompue. Priorité au retour en surface et à la sécurité."]
    ])]
  ];
  const moniteurs=[
    ["mseb",{nom:"Seb",niveau:"E1",num:"",president:false,actif:true,cree:"2026-11-28T12:00:00.000Z"}],
    ["mclaire",{nom:"Claire D.",niveau:"E2",num:"",president:false,actif:true,exemple:true,cree:"2026-11-28T12:00:00.000Z"}],
    ["mpaul",{nom:"Paul T.",niveau:"E3",num:"",president:false,actif:true,exemple:true,cree:"2026-11-28T12:00:00.000Z"}]
  ];
  /* Deux séances d'exemple dans le carnet, avec des prénoms inventés. */
  const sorties=[
    ["sex1",{date:"2026-11-21",lieu:"Fosse de 20 m",mon:"mpaul",monNom:"Paul T.",parts:[{nom:"Léo M.",niv:"N2"},{nom:"Sarah K.",niv:"N2"}],fait:"Descente le long du bout jusqu'à 15 m, vidage de masque à 10 m, remontée à deux sur un détendeur de secours depuis 10 m.\nÀ reprendre, la vitesse de remontée.",cree:"2026-11-28T12:00:00.000Z",maj:"2026-11-28T12:00:00.000Z",exemple:true}],
    ["sex2",{date:"2026-11-07",lieu:"Fosse de 20 m",mon:"mpaul",monNom:"Paul T.",parts:[{nom:"Léo M.",niv:"N2"},{nom:"Hugo P.",niv:"N3"}],fait:"Stabilisation à 6 m puis à 12 m, lâcher et reprise d'embout à 12 m.",cree:"2026-11-14T12:00:00.000Z",maj:"2026-11-14T12:00:00.000Z",exemple:true}]
  ];
  return {eleves:eleves,moniteurs:moniteurs,sorties:sorties,club:{nom:"LPC",groupe:G,jours:[5]}};
}
/*EX-END*/

/* ===== État ===== */
const S={
  mode:"loading",hors:false,loaded:{e:false,m:false},slow:false,fatal:"",
  eleves:new Map(),moniteurs:new Map(),club:{nom:"LPC",groupe:"N1 2026-2027",jours:[],logo:""},regLogo:"",
  /* Le carnet des séances, commun aux moniteurs du club. « carnetKo » : la base ne le laisse pas encore lire. */
  sorties:new Map(),carnetKo:false,
  canWrite:true,uid:"",actif:null,seance:todayISO(),seanceAuto:true,inflight:0,
  route:{name:"eleves"},after:null,dl:false,modal:false,
  ui:{q:"",arch:false,saison:"",niv:"",drafts:{},dateOpen:false,aide:false,ouverture:null,
    /* La palanquée du soir : qui en fait partie, quelle compétence est dépliée, et le mot commun en cours d'écriture. */
    pal:{cle:"",ids:[],choix:false,open:"",mot:null},
    /* Dans le tableau du groupe, la compétence dépliée pour préparer la séance. */
    prep:"",
    /* Là où l'on en était dans la liste des élèves et dans le tableau, pour y revenir au même endroit. */
    defil:{eleves:0,tableau:0},
    /* La mise au propre par l'IA du mot en cours : sur quel champ, où elle en est, et le texte d'avant pour y revenir. */
    ia:{cible:"",etat:"",avant:"",n:0,ctl:null,delai:false},
    /* L'assistant de séance : le thème et les conditions choisis, la fiche dépliée ou non, et la séance proposée. */
    sea:{cle:"",theme:"",libre:"",stade:"1",lieu:"grand",fond:"plus",prof:"2",duree:"60",info:"",fiche:false,regles:false,etat:"",n:0,ctl:null,delai:false,plan:null},
    /* La soirée du moniteur dans la nouvelle navigation : l'étape (palanquée, préparer, débrief), les compétences prévues, la carte dépliée. */
    soir:{cle:"",etape:1,comps:[],plus:"",gestes:[],stades:{},tout:false,niv:"D",lieu:"",fait:"",sortie:"",pret:""},
    /* Le carnet des séances : ce que l'on cherche, et la séance en cours de saisie. */
    cn:{q:"",b:null},
    /* La vue ouverte dans l'onglet Promo. */
    promo:"eleves",
    /* Le programme d'une séance en fosse : les bassins, l'horaire, les groupes présents avec leur encadrant, et le programme proposé. */
    fo:{lu:false,fond:"20",petit:"5",heure:"",duree:"60",dp:"",regles:false,etat:"",seq:0,ctl:null,delai:false,plan:null,
      g:{N1:{on:false,enc:"",n:"4",comps:[]},N2:{on:false,enc:"",n:"4",comps:[]},N3:{on:false,enc:"",n:"2",comps:[]}}},
    /* La séance tous niveaux : les niveaux présents, avec ou sans scaphandre, les compétences ou les thèmes, les conditions, et la séance proposée. */
    nv:{cle:"",nivs:["N2"],mode:"scaph",comps:{N1:[],N2:[],N3:[]},themes:[],stade:"1",lieu:"bassin",prof:"2",longueur:"25",eff:"4",duree:"45",info:"",fiche:"",regles:false,etat:"",seq:0,ctl:null,delai:false,plan:null}},
  /* La mise au propre est-elle possible ici ? La maquette passe par Claude, le site par le relais Cloudflare. */
  ia:false,
  /* Sur le site, l'appareil est-il connecté avec le code administrateur ? */
  admin:false,
  /* L'appareil est-il connecté avec le compte de la plateforme ? Ce compte ouvre les espaces des clubs et ne voit pas leurs données. */
  plateforme:false,clubs:new Map()
};
/* Gérer les élèves, les moniteurs et les réglages du club est réservé à l'administrateur. Un moniteur prépare et note les séances.
   La règle est appliquée par la base elle-même (firestore.rules) : l'écran ne fait que la suivre. La maquette, sans code, laisse tout faire. */
const peutGerer=()=>!SITE||S.admin;
/* Ajouter un élève est ouvert aux moniteurs (demande de Seb, le 6 décembre 2026). Modifier sa fiche, l'archiver ou le supprimer
   reste à l'administrateur. Le compte des élèves et celui de la plateforme n'ajoutent personne. */
const peutAjouterEleve=()=>peutGerer()||(!S.eleve&&!S.plateforme);
const RESERVE_ADMIN=["logo-choisir","logo-retirer","clore-eleve","clore","nouvelle-saison","modifier-eleve","archiver-eleve","supprimer-eleve","confirmer-suppression","ajouter-moniteur","modifier-moniteur","retirer-moniteur","supprimer-exemples"];
const FORMS_ADMIN=["eleve","moniteur","club","saison"];
let db=null,downloads=null;

/* ===== Mise au propre par l'IA =====
   La même consigne sert à la maquette (Claude) et au relais Cloudflare du site (cloudflare/relais-ia.js) :
   les tests vérifient que les deux restent identiques. */
/*CONSIGNE-IA*/const CONSIGNE_IA=`Tu mets au propre la note qu'un moniteur de plongée a écrite ou dictée après une séance de formation Niveau 1 (FFESSM). La note est entre les balises <note> et </note>.
- Corrige l'orthographe, la grammaire et la ponctuation.
- Corrige les mots que la dictée vocale a mal compris quand le bon mot est évident, surtout le vocabulaire de la plongée (palmage, poumon-ballast, gilet, stab, détendeur, embout, vidage de masque, lâcher et reprise d'embout, remontée contrôlée, tour d'horizon, signes, palier, bloc, lestage, canard, flottabilité).
- Garde le sens, les faits, le ton et la personne grammaticale du moniteur. Fais des phrases courtes.
- N'ajoute aucune information, aucune appréciation et aucun conseil absents de la note. Ne retire aucun fait.
- Si la note est longue ou se répète, resserre-la sans perdre de fait.
- Les repères entre crochets comme [E1] remplacent des prénoms d'élèves. Recopie-les tels quels.
- Réponds uniquement par la note mise au propre, en français, sans titre, sans liste, sans guillemets, sans balises et sans commentaire, en 800 caractères au plus.`;/*FIN-CONSIGNE-IA*/
/* La consigne de l'assistant de séance, partagée elle aussi avec le relais. Elle reprend la méthode de la formation initiateur. */
/*CONSIGNE-SEANCE*/const CONSIGNE_SEANCE=`Tu aides un moniteur de plongée, initiateur FFESSM, à préparer une séance pratique pour des élèves en formation Niveau 1. Tu proposes un plan de séance qu'il relira et adaptera. Il reste seul responsable de sa séance.

Méthode à suivre, celle de la formation des initiateurs :
- Un objectif opérationnel, « à la fin de la séance, l'élève sera capable de… », avec des critères de réussite observables.
- Une justification qui relie l'exercice à la réalité de la plongée.
- Les prérequis à vérifier avant de commencer.
- Une progression du plus simple au plus complet (avec appui puis sans, peu profond puis plus profond, à l'arrêt puis en déplacement), et un retour à l'étape précédente pour l'élève en difficulté.
- Pour chaque exercice, une démonstration lente et décomposée, l'exécution par l'élève, puis la correction.
- Peu de consignes nouvelles à la fois, et une séance qui se termine sur une réussite.
- Un geste se maîtrise rarement en une séance. Respecte l'étape de la progression indiquée dans la demande. En initiation, l'élève découvre le geste avec des aides, sans chercher la réussite complète. En perfectionnement, il reprend là où il s'était arrêté et les aides sont retirées peu à peu. En maîtrise, les situations varient et le geste est évalué selon les critères. Ne cherche pas à tout faire, et dis dans le débriefing ce qui restera pour la séance suivante.
- Quand la demande compte plusieurs thèmes, construis une seule séance qui les enchaîne dans l'ordre le plus logique. Répartis le temps demandé entre eux, annonce cette répartition dans « Dans l'eau », et traite chaque thème dans « Objectif », « Sécurité » et « Fautes fréquentes ». La limite passe alors à 520 mots.

Règles de sécurité :
- Entre <fiche> et </fiche> se trouvent le cadre réglementaire et le MFT Niveau 1 de la FFESSM, la référence fédérale. Appuie-toi d'abord sur eux et n'en contredis aucun point.
- N'invente aucun chiffre de sécurité (profondeur, durée, nombre d'élèves, encadrement) absent de la fiche ou de la demande. Ne dépasse jamais la profondeur maximale de la demande.
- Pour l'encadrement, l'effectif et l'organisation du bassin, renvoie aux consignes du directeur de plongée.
- Rappelle les consignes de base. À la descente, équilibrer les oreilles et le masque. À la remontée, ne jamais bloquer sa respiration et remonter lentement. Le moniteur reste à portée de main de l'élève qui réalise l'exercice.
- Tiens compte de ce qui est dit de chaque élève. Un élève qui appréhende reprend à l'étape la plus simple, un élève qui a déjà acquis le geste le consolide ou aide à la démonstration.
- Si le thème demandé n'a rien à voir avec une séance de plongée, réponds seulement « Ce thème ne correspond pas à une séance de plongée. ».

Les repères entre crochets comme [E1] remplacent les prénoms des élèves. Recopie-les tels quels.

Réponds en français, sans introduction ni conclusion, avec exactement ces huit parties dans cet ordre, chacune précédée de son titre sur une ligne qui commence par « ## » :
## Objectif
## Pourquoi
## Avant de commencer
## Sécurité
## Briefing
## Dans l'eau
## Fautes fréquentes
## Débriefing
Dans chaque partie, des lignes courtes qui commencent par « - ». Dans « Dans l'eau », une ligne par exercice, dans l'ordre, avec une durée indicative entre parenthèses, le tout tenant dans le temps demandé. Pas de gras, pas de tableau, 380 mots au plus.`;/*FIN-CONSIGNE-SEANCE*/
const PARTIES_SEANCE=["Objectif","Pourquoi","Avant de commencer","Sécurité","Briefing","Dans l'eau","Fautes fréquentes","Débriefing"];
/* Ce que l'IA reçoit pour une séance : la demande du moniteur, puis le cadre réglementaire et le MFT. */
const contenuSeance=c=>"<demande>\n"+c.demande+"\n</demande>"+(c.fiche?"\n<fiche>\n"+c.fiche+"\n</fiche>":"");
/* Branchée par la plateforme : iaFn(tâche, contenu, signal). La tâche « corriger » reçoit {texte}, la tâche « seance » {demande, fiche}. */
let iaFn=null,iaSeq=0;
const iaVide=()=>({cible:"",etat:"",avant:"",n:0,ctl:null,delai:false});
const regEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
/* Les prénoms des élèves ne partent pas : chacun devient un repère [E1], [E2]… remis à sa place au retour. */
function anonymiser(txt){
  const vus=new Set();
  S.eleves.forEach(e=>{const nom=String(e.nom||"").trim();if(!nom)return;vus.add(nom);const p=nom.split(/\s+/)[0];if(p.length>1)vus.add(p);});
  const noms=Array.from(vus).sort((a,b)=>b.length-a.length);
  if(!noms.length)return {t:txt,trouves:[]};
  const trouves=[];
  let re;
  try{re=new RegExp("(^|[^\\p{L}\\p{N}])("+noms.map(regEsc).join("|")+")(?![\\p{L}\\p{N}])","giu");}catch(e){return {t:txt,trouves:[]};}
  const t=String(txt).replace(re,(m,av,nom)=>{let i=trouves.findIndex(x=>x.toLowerCase()===nom.toLowerCase());if(i<0){trouves.push(nom);i=trouves.length-1;}return av+"[E"+(i+1)+"]";});
  return {t:t,trouves:trouves};
}
const restaurer=(txt,trouves)=>String(txt).replace(/\[\s*E(\d+)\s*\]/g,(m,i)=>trouves[+i-1]||m);
/* Ce que renvoie l'IA, débarrassé de ce qui ne fait pas partie de la note. */
function nettoyerIA(r){
  let t=String(r==null?"":r);
  t=t.replace(/<think>[\s\S]*?<\/think>/gi,"").replace(/<\/?note>/gi,"").trim();
  if(/^(["«“])[\s\S]*(["»”])$/.test(t))t=t.slice(1,-1).trim();
  return t.replace(/[ \t]+\n/g,"\n").replace(/\n{3,}/g,"\n\n");
}
async function iaMettreAuPropre(txt,signal){
  if(!iaFn)throw {code:"refuse"};
  const a=anonymiser(txt);
  let brut;
  try{brut=await iaFn("corriger",{texte:a.t},signal);}
  catch(e){throw (e&&typeof e==="object"&&e.code)?e:(e&&e.name==="AbortError")?{code:"annule"}:{code:"panne"};}
  const net=nettoyerIA(brut);
  if(!net)throw {code:"vide"};
  return restaurer(net,a.trouves).slice(0,800);
}
/* Pour une séance, les élèves du soir deviennent [E1], [E2]… dans l'ordre donné, et les autres élèves du club prennent les numéros suivants.
   Au retour, chaque repère redevient un prénom. */
function masqueNoms(ids){
  const liste=[];
  const ajoute=e=>{const nom=String((e&&e.nom)||"").trim();if(nom)liste.push({nom:nom,p:nom.split(/\s+/)[0]});};
  ids.forEach(id=>ajoute(S.eleves.get(id)));
  S.eleves.forEach((e,id)=>{if(ids.indexOf(id)<0)ajoute(e);});
  const mots=[];
  liste.forEach((x,i)=>{mots.push([x.nom,i]);if(x.p.length>1&&x.p!==x.nom)mots.push([x.p,i]);});
  mots.sort((a,b)=>b[0].length-a[0].length);
  const rang=new Map();
  mots.forEach(m=>{const k=m[0].toLowerCase();if(!rang.has(k))rang.set(k,m[1]);});
  let re=null;
  try{if(mots.length)re=new RegExp("(^|[^\\p{L}\\p{N}])("+mots.map(m=>regEsc(m[0])).join("|")+")(?![\\p{L}\\p{N}])","giu");}catch(e){}
  return {
    cacher:t=>re?String(t).replace(re,(m,av,nom)=>av+"[E"+(rang.get(nom.toLowerCase())+1)+"]"):String(t),
    montrer:t=>String(t).replace(/\[\s*E(\d+)\s*\]/g,(m,i)=>liste[+i-1]?liste[+i-1].p:m)
  };
}
/* La réponse de l'IA découpée en parties : un titre « ## … », puis des lignes. Sans titres reconnus, tout va dans une seule partie. */
function planSections(txt){
  const out=[];let cur=null;
  String(txt||"").split(/\r?\n/).forEach(l=>{
    const t=l.trim();if(!t)return;
    const m=/^#{1,4}\s*(.+?)\s*:?$/.exec(t)||/^\*\*(.+?)\*\*\s*:?$/.exec(t);
    if(m){cur={titre:m[1].replace(/\*+/g,"").trim(),lignes:[]};out.push(cur);return;}
    if(!cur){cur={titre:"",lignes:[]};out.push(cur);}
    cur.lignes.push(t.replace(/^([-*•–]|\d+[.)])\s+/,"").replace(/\*\*/g,""));
  });
  return out.filter(s=>s.lignes.length);
}
function messageSeance(e){
  const c=e&&e.code;
  if(c==="quota")return "L'IA a assez travaillé pour aujourd'hui. Réessayez demain, ou appuyez-vous sur le MFT.";
  if(c==="occupe"||c==="rate_limited")return "Trop de demandes d'un coup. Réessayez dans une minute.";
  if(c==="reseau")return "Ce téléphone n'est pas connecté à internet. Activez le wifi ou les données mobiles, puis touchez à nouveau « Proposer une séance ».";
  if(c==="injoignable")return "L'assistant ne répond pas depuis ce réseau. Passez en 4G ou sur un autre wifi, puis réessayez.";
  if(c==="coupe")return "La connexion s'est coupée pendant que l'assistant préparait la séance. Vérifiez votre réseau et réessayez.";
  if(c==="delai")return "L'assistant met trop de temps à répondre. Réessayez.";
  if(c==="refuse"||c==="not_granted")return "L'assistant n'est pas autorisé ici.";
  if(c==="indispo")return "L'assistant de séance n'est pas encore branché sur ce site.";
  if(c==="horsSujet")return "Ce thème ne ressemble pas à une séance de plongée. Reformulez-le.";
  return "L'assistant n'a pas pu préparer la séance. Réessayez.";
}
function messageIA(e){
  const c=e&&e.code;
  if(c==="quota")return "L'IA a assez travaillé pour aujourd'hui. Réessayez demain, votre texte n'a pas bougé.";
  if(c==="occupe"||c==="rate_limited")return "Trop de demandes d'un coup. Réessayez dans une minute.";
  if(c==="reseau")return "Ce téléphone n'est pas connecté à internet. Activez le wifi ou les données mobiles, puis réessayez. Votre texte n'a pas bougé.";
  if(c==="injoignable")return "L'IA ne répond pas depuis ce réseau. Passez en 4G ou sur un autre wifi, puis réessayez. Votre texte n'a pas bougé.";
  if(c==="coupe")return "La connexion s'est coupée pendant que l'IA travaillait. Vérifiez votre réseau et réessayez. Votre texte n'a pas bougé.";
  if(c==="delai")return "L'IA met trop de temps à répondre. Votre texte n'a pas bougé.";
  if(c==="refuse"||c==="not_granted")return "La correction par l'IA n'est pas autorisée ici.";
  return "La correction par l'IA n'a pas marché. Votre texte n'a pas bougé.";
}

const compOf=(e,c)=>(e.comp&&e.comp[c])||{n:0,d:"",m:""};
const mon=id=>S.moniteurs.get(id)||null;
const monNom=id=>{const m=mon(id);return m?m.nom:"Encadrant retiré";};
const monLabel=id=>{const m=mon(id);return m?m.nom+(m.niveau?" ("+m.niveau+")":""):"Encadrant retiré";};
const initiales=n=>String(n||"").trim().split(/\s+/).map(w=>w.replace(/[^0-9A-Za-z\u00C0-\u024F]/g,"").charAt(0)).join("").slice(0,3).toUpperCase()||"?";
const court=n=>{n=String(n||"").trim();return n.length<=10?n:n.split(/\s+/)[0].slice(0,10);};
function actifM(){const m=S.actif&&mon(S.actif);return m&&m.actif!==false?m:null;}
/* La date de séance proposée : le dernier jour de séance du club, aujourd'hui compris. Sans jour réglé, aujourd'hui. */
function defaultSeance(){
  const js=(S.club.jours||[]).filter(j=>j>=0&&j<=6);
  if(!js.length)return todayISO();
  const d=new Date(),ecart=Math.min.apply(null,js.map(j=>(d.getDay()-j+7)%7));
  d.setDate(d.getDate()-ecart);return toISO(d);
}
function autoActif(){if(actifM())return;const ms=Array.from(S.moniteurs).filter(p=>p[1].actif!==false);if(ms.length===1)S.actif=ms[0][0];}
function roleText(m){return [m.niveau?"Moniteur "+m.niveau:"Pas moniteur",m.president?"préside le club":""].filter(Boolean).join(", ");}
const readOnly=()=>S.mode==="live"&&!S.canWrite;
const byNom=(a,b)=>String(a[1].nom||"").localeCompare(String(b[1].nom||""),"fr",{sensitivity:"base"});

/* Où en est un élève : seules les 10 compétences de la fiche comptent. */
function stats(e){
  let acq=0,enc=0,first="",last="";
  COMPS.forEach(c=>{const s=compOf(e,c.id);if(s.n===2){acq++;if(s.d){if(!first||s.d<first)first=s.d;if(!last||s.d>last)last=s.d;}}else if(s.n===1)enc++;});
  const limite=first?addMonths(first,15):"";
  const complet=acq===NC;
  const reste=limite?daysBetween(todayISO(),limite):null;
  const horsDelai=!!(complet&&limite&&last>limite);
  const alerte=horsDelai?"depasse":(!complet&&limite)?(reste<0?"depasse":reste<=60?"delai":""):"";
  return {acq:acq,enc:enc,first:first,last:last,limite:limite,reste:reste,complet:complet,etat:complet?"pret":"formation",alerte:alerte,horsDelai:horsDelai};
}
function journal(e){
  // Par jour, puis par heure d'écriture. Les entrées sans heure (les exemples) passent avant celles du même jour qui en ont une.
  const t=x=>String(x.ts||"");
  return Object.keys(e.j||{}).map(k=>Object.assign({key:k},e.j[k])).filter(x=>x&&x.d)
    .sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:t(a)<t(b)?-1:t(a)>t(b)?1:0);
}
/* Ce qui compte comme une séance : une compétence notée ou un mot laissé. */
function seances(e){return journal(e).filter(x=>x.k==="geste"||((x.k==="comp"||x.k==="note")&&(x.n>0||x.txt)));}
function jour(xs,d){const day=xs.filter(x=>x.d===d);return {d:d,xs:day,who:uniq(day.map(x=>x.m))};}
function derniere(e){const xs=seances(e);return xs.length?jour(xs,xs[xs.length-1].d):null;}
/* La séance d'avant : tout ce qui précède la séance en cours de saisie, ou ce qu'un autre moniteur a noté le même jour. */
function precedente(e){const xs=seances(e).filter(x=>x.d<S.seance||(x.d===S.seance&&x.m!==S.actif));return xs.length?jour(xs,xs[xs.length-1].d):null;}
function parJour(e){const xs=seances(e);return uniq(xs.map(x=>x.d)).sort().reverse().map(d=>jour(xs,d));}
function myEntry(e,ref){return S.actif&&e.j?e.j[jkey(S.seance,ref,S.actif)]||null:null;}
/* La palanquée est gardée sur l'appareil pour la séance en cours. Elle s'oublie d'elle-même dès que la séance ou le moniteur change. */
const palCle=()=>S.seance+"|"+(S.actif||"");
function palGarder(){try{localStorage.setItem(LS_PAL,JSON.stringify({d:S.seance,m:S.actif||"",ids:S.ui.pal.ids}));}catch(e){}}
function palIds(){
  const P=S.ui.pal;
  if(P.cle!==palCle()){
    let ids=[];
    try{const o=JSON.parse(localStorage.getItem(LS_PAL)||"null");if(o&&o.d===S.seance&&o.m===(S.actif||"")&&Array.isArray(o.ids))ids=o.ids.filter(x=>typeof x==="string");}catch(e){}
    P.cle=palCle();P.ids=ids;P.choix=false;P.open="";P.mot=null;
  }
  return P.ids.filter(id=>{const e=S.eleves.get(id);return e&&!e.archive&&estDebutant(e);}).sort((a,b)=>byNom([0,S.eleves.get(a)],[0,S.eleves.get(b)]));
}
/* Le niveau d'un élève, celui qu'il a déjà : débutant quand rien n'est dit, sinon Niveau 1, Niveau 2 ou Niveau 3.
   Un débutant prépare le Niveau 1 : c'est pour lui que vaut tout le suivi, les dix compétences, la palanquée, le tableau.
   Un plongeur Niveau 1, 2 ou 3 est dans la liste du club sans grille : l'appli suit ses cours par les séances du carnet.
   (Un premier essai rangeait le niveau dans « formation » : on le lit encore, pour ne rien perdre.) */
const NIVEAUX=[["D","Débutant","Débutants"],["N1","Niveau 1","Niveau 1"],["N2","Niveau 2","Niveau 2"],["N3","Niveau 3","Niveau 3"]];
const niveauDe=e=>{const n=e&&e.niv;if(n==="N1"||n==="N2"||n==="N3")return n;const f=e&&e.formation;return n!==""&&(f==="N2"||f==="N3")?f:"D";};
const estDebutant=e=>niveauDe(e)==="D";
const niveauNom=n=>(NIVEAUX.find(x=>x[0]===n)||NIVEAUX[0])[1];
/* Les débutants en formation, ceux que l'on note. Puis tous les inscrits, quel que soit leur niveau. */
const enFormation=()=>Array.from(S.eleves).filter(p=>!p[1].archive&&estDebutant(p[1])).sort(byNom);
const inscrits=()=>Array.from(S.eleves).filter(p=>!p[1].archive).sort(byNom);
/* ===== Écritures ===== */
function toast(msg,kind){
  const box=$("#toast"),el=document.createElement("div");
  el.className="toast"+(kind?" "+kind:"");el.textContent=msg;box.textContent="";box.appendChild(el);
  setTimeout(()=>el.remove(),kind==="err"?6500:2600);
}
function fail(e){
  const c=e&&e.code;
/*SITE*/
  if(c==="permission-denied"){toast("Enregistrement refusé par la base. Ses règles d'accès ne laissent pas passer ce compte.","err");return;}
  if(c==="unauthenticated"){toast("Connexion expirée. Rechargez la page, puis reconnectez-vous.","err");return;}
  if(c==="resource-exhausted"){toast("La base a atteint sa limite gratuite du jour. Les saisies repartiront demain.","err");return;}
/*FIN-SITE*/
  if(c==="invalid_argument"){S.canWrite=false;toast("Enregistrement refusé. Vous consultez cette page en lecture seule.","err");}
  else if(c==="quota_exceeded")toast("La base est pleine. Archivez ou supprimez d'anciens dossiers.","err");
  else if(c==="resource_exhausted")toast("Trop d'opérations d'un coup. Réessayez dans quelques secondes.","err");
  else if(c==="revoked"){S.canWrite=false;toast("Votre accès à cette page a changé. Rechargez-la.","err");}
  else toast("Enregistrement impossible pour l'instant. Vérifiez la connexion puis réessayez.","err");
}
const run=(ref,kind,data)=>kind==="set"?ref.set(data):kind==="update"?ref.update(data):ref.delete();
const queues=new Map();
function write(path,kind,data){
  if(S.mode!=="live")return Promise.resolve(true);
/*SITE*/
  return ecrireBase(path,kind,data);
/*FIN-SITE*/
  S.inflight++;chrome();
  const prev=queues.get(path)||Promise.resolve();
  const job=prev.then(async()=>{
    const ref=db.doc(path);
    let err=null;
    try{await run(ref,kind,data);}catch(e){err=e||{};}
    if(err&&(err.code==="unavailable"||!err.code)){
      await new Promise(r=>setTimeout(r,500+Math.random()*700));
      try{await run(ref,kind,data);err=null;}catch(e2){err=e2||{};}
    }
    if(err){
      const seg=path.split("/");let snap=null;
      try{snap=await ref.get();}catch(x){}
      if(snap&&(seg[0]==="eleves"||seg[0]==="moniteurs"||seg[0]==="sorties")){if(snap.exists)S[seg[0]].set(seg[1],snap.data());else S[seg[0]].delete(seg[1]);}
      if(kind==="update"&&snap&&!snap.exists)toast("Ce dossier a été supprimé depuis un autre appareil.","err");
      else fail(err);
    }
    S.inflight--;
    if(err)render();else chrome();
    return !err;
  });
  queues.set(path,job.catch(()=>{}));
  return job;
}
function setDoc(coll,id,data){S[coll].set(id,clone(data));render();return write(coll+"/"+id,"set",data);}
function patchDoc(coll,id,patch){const cur=S[coll].get(id);if(!cur)return Promise.resolve(false);S[coll].set(id,merge(clone(cur),patch));render();return write(coll+"/"+id,"update",patch);}
function delDoc(coll,id){S[coll].delete(id);render();return write(coll+"/"+id,"delete");}

