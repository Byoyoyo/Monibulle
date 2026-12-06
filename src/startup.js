/* ===== Démarrage ===== */
function startDemo(hors){
  const ex=exemples();
  S.mode="demo";S.hors=!!hors;S.eleves=new Map(ex.eleves);S.moniteurs=new Map(ex.moniteurs);S.sorties=new Map(ex.sorties);S.carnetKo=false;S.club=ex.club;S.loaded={e:true,m:true};
  if(S.seanceAuto)S.seance=defaultSeance();
  if(!actifM())S.actif=null;
  autoActif();render();
}
function subscribe(){
  const timer=setTimeout(()=>{S.slow=true;render();},10000);
  const fresh=meta=>{if(!meta||!meta.fromCache){clearTimeout(timer);S.slow=false;}};
  const toMap=snap=>{const m=new Map();snap.docs.forEach(d=>{const v=d.data();if(v)m.set(d.id,v);});return m;};
  db.collection("eleves").onSnapshot(snap=>{S.eleves=toMap(snap);S.loaded.e=true;fresh(snap.metadata);render();},
    err=>{clearTimeout(timer);S.slow=false;S.loaded.e=true;S.fatal=(err&&err.code)||"unavailable";render();});
  db.collection("moniteurs").onSnapshot(snap=>{S.moniteurs=toMap(snap);S.loaded.m=true;autoActif();render();},()=>{S.loaded.m=true;render();});
  db.doc("club/config").onSnapshot(snap=>{if(snap.exists){const v=snap.data()||{};S.club=lireClub(v);if(S.seanceAuto)S.seance=defaultSeance();render();}},()=>{});
  // Le carnet des séances. S'il ne se lit pas, le reste de l'appli continue.
  db.collection("sorties").onSnapshot(snap=>{S.sorties=toMap(snap);S.carnetKo=false;render();},()=>{S.carnetKo=true;render();});
}
function waitClaude(ms){
  return new Promise(res=>{const t0=Date.now();(function tick(){const c=window.claude;if(c&&typeof c.use==="function")return res(c);if(Date.now()-t0>ms)return res(null);setTimeout(tick,60);})();});
}
/* Dans la maquette, la mise au propre passe par Claude, avec la même consigne que le relais du site. */
const iaErr=e=>(e&&e.code==="not_granted")?{code:"refuse"}:(e&&e.code==="rate_limited")?{code:"occupe"}:(e&&e.name==="AbortError")?{code:"annule"}:{code:"panne"};
function connect(c){
  Promise.resolve(c.use("downloads")).then(d=>{downloads=d||null;S.dl=!!d;render();}).catch(()=>{});
  Promise.resolve(c.use("sample")).then(s=>{
    if(!s)return;
    const consignes={seance:CONSIGNE_SEANCE,fosse:CONSIGNE_FOSSE,niveau:CONSIGNE_NIVEAU,pmt:CONSIGNE_PMT};
    iaFn=(tache,c,signal)=>Promise.resolve(consignes[tache]
        ?s(consignes[tache]+"\n\n"+contenuSeance(c),{cache:false,signal:signal})
        :s(CONSIGNE_IA+"\n\n<note>\n"+c.texte+"\n</note>",{modelTier:"quick",cache:false,signal:signal})).then(r=>r&&r.text,e=>{throw iaErr(e);});
    S.ia=true;render();
  }).catch(()=>{});
  return Promise.resolve(c.use("db")).catch(()=>null).then(ns=>{
    if(!ns){startDemo(false);return;}
    db=ns;S.mode="live";S.hors=false;S.eleves=new Map();S.moniteurs=new Map();S.sorties=new Map();S.loaded={e:false,m:false};
    Promise.resolve(c.use("user")).then(async u=>{
      if(!u)return;
      try{S.uid=(await u.id())||"";const cw=await u.can("data.write");if(cw===false)S.canWrite=false;}catch(e){}
      render();
    }).catch(()=>{});
    subscribe();render();
  });
}
async function init(){
  S.actif=lsGet();S.route=parse(location.hash);render();
/*SITE*/
  // Sur le site du club, pas de plateforme à attendre : on demande le code, puis on ouvre la base.
  S.dl=true;demarrerBase();return;
/*FIN-SITE*/
  const c=await waitClaude(4000);
  if(c){connect(c);return;}
  startDemo(true);
  // La plateforme peut arriver plus tard : on bascule alors sur la vraie base.
  waitClaude(20000).then(c2=>{if(c2&&S.mode==="demo")connect(c2);});
}
init();
})();
</script>
</body>
</html>
