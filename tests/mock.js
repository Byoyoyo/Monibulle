// Fausse plateforme pour les tests : window.claude.use("db" | "user" | "downloads").
(() => {
  const OPT = window.__OPT || {};
  const SEED = window.__SEED || {};
  const KEY = '__mockdb';
  // La base survit à un rechargement de page, comme la vraie. Chaque test ouvre son propre contexte, donc son propre stockage.
  // (sessionStorage se vidait parfois au rechargement d'une page file://, localStorage tient.)
  let stored = null;
  try { stored = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  const docs = new Map(Object.entries(stored || SEED));
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(docs))); } catch (e) {} };
  const listeners = [];
  const clone = o => JSON.parse(JSON.stringify(o));
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const freeze = o => { if (o && typeof o === 'object') { Object.values(o).forEach(freeze); Object.freeze(o); } return o; };
  const merge = (t, p) => { for (const k of Object.keys(p)) { if (isObj(p[k]) && isObj(t[k])) merge(t[k], p[k]); else t[k] = clone(p[k]); } return t; };
  const collOf = p => p.split('/').slice(0, -1).join('/');
  const meta = { fromCache: false, hasPendingWrites: false };
  const snapDoc = p => { const d = docs.get(p); const fr = d ? freeze(clone(d)) : undefined; return { id: p.split('/').pop(), exists: !!d, data: () => fr, metadata: meta }; };
  const snapColl = p => { const ds = [...docs.keys()].filter(k => collOf(k) === p).sort().map(snapDoc); return { docs: ds, size: ds.length, empty: !ds.length, docChanges: () => [], metadata: meta }; };
  const notify = p => {
    persist();
    const c = collOf(p);
    listeners.forEach(l => {
      if (l.type === 'coll' && l.path === c) setTimeout(() => l.next(snapColl(c)), 0);
      if (l.type === 'doc' && l.path === p) setTimeout(() => l.next(snapDoc(p)), 0);
    });
  };
  const cfg = window.__MOCK = { docs, log: [], saved: [], canWrite: OPT.canWrite !== false, noDb: !!OPT.noDb, failAll: null, failOnce: null, delay: 8,
    remote(p, patch) { docs.set(p, merge(clone(docs.get(p) || {}), patch)); notify(p); } };
  const wait = () => new Promise(r => setTimeout(r, cfg.delay));
  const gate = () => {
    if (cfg.failOnce) { const c = cfg.failOnce; cfg.failOnce = null; throw { code: c, message: 'mock once' }; }
    if (cfg.failAll) throw { code: cfg.failAll, message: 'mock' };
  };
  const SEG = /^[A-Za-z0-9_\-.~:@+]+$/;
  const check = (p, even) => {
    const s = p.split('/');
    if ((s.length % 2 === 0) !== even) throw new TypeError('parité du chemin : ' + p);
    s.forEach(x => { if (!SEG.test(x) || x === '.' || x === '..') throw new TypeError('segment invalide : ' + x); });
  };
  const body = d => { if (!isObj(d)) throw { code: 'invalid_argument', message: 'body' }; const s = JSON.stringify(d); if (s.length > 256 * 1024) throw { code: 'invalid_argument', message: 'too large' }; if (s.includes('undefined')) {} };
  let active = new Map();
  const single = async (p, fn) => {
    // Signale deux écritures simultanées sur un même document (la page doit les mettre en file).
    if (active.get(p)) cfg.log.push(['OVERLAP', p]);
    active.set(p, true);
    try { await wait(); return fn(); } finally { active.set(p, false); }
  };
  const docRef = p => {
    check(p, true);
    return {
      id: p.split('/').pop(), path: p,
      async get() { await wait(); return snapDoc(p); },
      set(d) { return single(p, () => { gate(); body(d); docs.set(p, clone(d)); cfg.log.push(['set', p]); notify(p); }); },
      update(d) { return single(p, () => { gate(); body(d); if (!docs.has(p)) throw { code: 'invalid_argument', message: 'missing' }; docs.set(p, merge(clone(docs.get(p)), d)); cfg.log.push(['update', p]); notify(p); }); },
      delete() { return single(p, () => { gate(); docs.delete(p); cfg.log.push(['delete', p]); notify(p); }); },
      onSnapshot(next) { const l = { type: 'doc', path: p, next }; listeners.push(l); setTimeout(() => next(snapDoc(p)), 25); return () => { const i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); }; },
      collection(q) { return collRef(p + '/' + q); }
    };
  };
  const collRef = p => {
    check(p, false);
    const self = {
      path: p,
      doc(id) { return docRef(p + '/' + (id || 'auto' + Math.random().toString(36).slice(2))); },
      async add(d) { const r = self.doc(); await r.set(d); return r; },
      async get() { await wait(); return snapColl(p); },
      onSnapshot(next) { const l = { type: 'coll', path: p, next }; listeners.push(l); setTimeout(() => next(snapColl(p)), 25); return () => { const i = listeners.indexOf(l); if (i >= 0) listeners.splice(i, 1); }; },
      where() { return self; }, orderBy() { return self; }, limit() { return self; }
    };
    return self;
  };
  const db = Object.freeze({ doc: docRef, collection: collRef });
  const user = Object.freeze({
    id: async () => 'u_test', isOwner: async () => true, canEdit: async () => true,
    can: async n => (n === 'data.write' ? cfg.canWrite : false),
    me: async () => ({ id: 'u_test', name: '' }), profiles: async () => ({})
  });
  const downloads = Object.freeze({ save: async r => { cfg.saved.push({ filename: r.filename, data: typeof r.data === 'string' ? r.data : '[binaire]' }); return { status: 'saved' }; } });
  // Claude imité pour la mise au propre : il corrige deux ou trois choses, sans toucher aux repères [E1].
  // OPT.sample : 'absent' (pas de capacité), 'refuse' (accord refusé), 'occupe' (trop de demandes), 'lent' (répond en 2 s).
  cfg.sampleCalls = [];
  cfg.sampleMode = OPT.sample || 'ok';
  cfg.sampleReply = t => {
    let r = t.replace(/poumon[ -]?bal+ast/gi, 'poumon-ballast').replace(/\s+/g, ' ').trim();
    r = r.charAt(0).toUpperCase() + r.slice(1);
    return /[.!?]$/.test(r) ? r : r + '.';
  };
  // La séance que « propose » le faux Claude : les huit parties attendues, avec des repères d'élèves.
  cfg.sampleSeance = ['## Objectif', "- À la fin de la séance, l'élève sera capable de vider son masque à moitié rempli.", '## Pourquoi', '- Une entrée d\'eau ne doit pas provoquer de remontée.',
    '## Avant de commencer', '- Vérifier le lâcher et la reprise d\'embout de [E1].', '## Sécurité', '- À la remontée, ne jamais bloquer sa respiration.', '## Briefing', '- Présenter le geste et le faire répéter à sec.',
    '## Dans l\'eau', '- Masque à moitié rempli, à l\'arrêt (5 min)', '- [E2] reprend à l\'étape la plus simple (5 min)', '- [E3] aide à la démonstration (5 min)', '## Fautes fréquentes', '- Souffler par la bouche.', '## Débriefing', '- Terminer sur une réussite.'].join('\n');
  // Le programme fosse du faux Claude : des étapes correctes, et d'autres que l'appli doit écarter (trop profondes, hors MFT).
  cfg.sampleFosse = ['## Avant la mise à l\'eau', "- Régler l'ordinateur sur l'air, vérifier la date et l'heure.", '- Gréer et être prêt au bord du bassin à l\'heure dite.',
    '## Niveau 1', '- [0 m | Fosse] Saut droit et signe OK', '- [5 m | Petit bassin] Canard, toucher le fond, deux fois', '- [6 m | Fosse] Vidage de masque à genoux',
    '- [12 m | Fosse] Vidage de masque en pleine eau', "- [15 m | Fosse] Évolution le long de la paroi pour s'accoutumer à la profondeur",
    '## Niveau 2', '- [5 m | Fosse] Saut droit, descente à 5 m et stabilisation', "- [18 m | Fosse] Lâcher et reprise d'embout sur signe du moniteur",
    '- [18 m | Fosse] Remontée sans embout de 18 m à 10 m', "- [20 m | Fosse] Assistance d'un équipier de 20 m à 5 m, arrêt marqué entre 5 et 3 m",
    '- [25 m | Fosse] Descente au fond', '- [6 m | Petit bassin] Deux tours de bassin', '- [5 m | Fosse] Lancer le parachute, puis nage de 50 m en surface',
    '## Fin de séance', '- Ranger et rincer le matériel.', '- Débriefing par groupe.'].join('\n');
  cfg.samplePmt = ['## Objectif', '- Entretenir le palmage et réussir un canard propre.', '## Sécurité', '- Par deux, celui qui reste en surface surveille son binôme.', '## Échauffement', '- Niveau 1, 4 longueurs en palmage ventral. Niveau 2, 8 longueurs (8 min)',
    '## Ateliers', '- Canard au milieu du bassin, toucher le fond, retour calme. Les Niveau 2 montrent le geste (10 min)', '- Nage en palmes, masque et tuba. Niveau 1, 4 longueurs. Niveau 2, 10 longueurs (12 min)',
    '## Retour au calme', '- 2 longueurs en palmage dorsal.', '## Débriefing', '- Dire à chacun ce qu\'il a réussi.'].join('\n');
  cfg.sampleNiveau = ['## Objectif', "- À la fin de la séance, le plongeur sera capable d'assister un équipier jusqu'à la surface.", '## Pourquoi', "- En autonomie, l'équipier est le premier secours.",
    '## Avant de commencer', '- Vérifier la stabilisation au gilet.', '## Sécurité', '- À la remontée, ne jamais bloquer sa respiration.', '- Le MFT évalue cette assistance à 40 m en milieu naturel.',
    '## Briefing', '- Présenter la prise et les signes.', "## Dans l'eau", '- Prise en charge à 10 m, à l\'arrêt (10 min)', '- Remontée assistée de 20 m à 5 m, arrêt marqué entre 5 et 3 m (15 min)',
    '## Fautes fréquentes', '- Remonter trop vite.', '## Débriefing', "- Séance d'entraînement, la compétence se valide en milieu naturel.", "- Restera l'arrêt marqué entre 5 et 3 m, en fosse."].join('\n');
  const sample = Object.freeze(Object.assign(async (input, opts) => {
    cfg.sampleCalls.push({ input, opts: { modelTier: opts && opts.modelTier, cache: opts && opts.cache } });
    if (cfg.sampleMode === 'refuse') throw { code: 'not_granted', message: 'refusé' };
    if (cfg.sampleMode === 'occupe') throw { code: 'rate_limited', message: 'trop' };
    await new Promise((res, rej) => {
      const t = setTimeout(res, cfg.sampleMode === 'lent' ? 2000 : 60);
      const sig = opts && opts.signal;
      if (sig) sig.addEventListener('abort', () => { clearTimeout(t); const e = new Error('abandon'); e.name = 'AbortError'; rej(e); });
    });
    if (String(input).includes("programme d'une séance en fosse")) return { text: cfg.sampleFosse, truncated: false };
    if (String(input).includes('une séance pratique en scaphandre pour des plongeurs en formation')) return { text: cfg.sampleNiveau, truncated: false };
    if (String(input).includes('une séance en piscine sans scaphandre')) return { text: cfg.samplePmt, truncated: false };
    if (String(input).includes('<demande>')) return { text: cfg.sampleSeance, truncated: false };
    const m = /<note>\n([\s\S]*)\n<\/note>/.exec(String(input));
    return { text: cfg.sampleReply(m ? m[1] : ''), truncated: false };
  }, { limits: async () => ({ images: false }) }));
  window.claude = Object.freeze({
    use: name => new Promise(res => setTimeout(() => res(name === 'db' ? (cfg.noDb ? null : db) : name === 'user' ? user : name === 'downloads' ? downloads : name === 'sample' ? (cfg.sampleMode === 'absent' ? null : sample) : null), 30))
  });
})();
