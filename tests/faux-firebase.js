/* Une fausse base pour les tests « en ligne » : elle répond comme Firebase (la partie dont l'appli se sert),
   garde tout dans le stockage local de la page, et confirme chaque écriture en quelques millisecondes.
   Le vrai SDK, lui, est testé à part, réseau coupé (voir run-site.cjs). */
(function () {
  const LS = '__fauxfb', IDENT = 'moniteurs@lpc-suivi-n1.firebaseapp.com';
  const lire = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch (e) { return {}; } };
  const ecrire = o => localStorage.setItem(LS, JSON.stringify(o));
  const copie = v => JSON.parse(JSON.stringify(v));
  const err = code => Object.assign(new Error(code), { code: code });
  const meta = { fromCache: false, hasPendingWrites: false };
  const ecoutes = new Set(), comptes = new Set();
  const prevenir = () => ecoutes.forEach(f => f());
  class FieldPath { constructor(...s) { this.s = s; } }
  const docSnap = path => { const v = (lire().docs || {})[path]; return { id: path.split('/').pop(), exists: v !== undefined, data: () => v === undefined ? undefined : copie(v), metadata: meta }; };
  function ecoute(lecture, cb, ko, chemin) {
    const f = () => { const st = lire(); if (st.refus || !lisible(st, chemin)) { ecoutes.delete(f); ko(err('permission-denied')); } else cb(lecture()); };
    ecoutes.add(f); setTimeout(f, 30);
    return () => ecoutes.delete(f);
  }
  /* Les mêmes règles que firestore.rules.
     Le LPC est à la racine, avec ses deux comptes d'origine. Chaque autre club a son espace clubs/<identifiant>/… et ses deux comptes.
     Dans un club, l'administrateur peut tout ; un moniteur lit tout et ne peut, sur un élève qui existe, changer que les compétences
     (comp), le journal (j) et la date de mise à jour (maj). Le registre (clubs/<identifiant>) n'est écrit que par l'administrateur du
     LPC, et l'espace d'un club reste fermé tant que sa fiche n'y est pas. */
  const D = '@lpc-suivi-n1.firebaseapp.com', NOTE = ['comp', 'j', 'maj'];
  const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function droit(st, path, lecture, avant, apres) {
    const mail = (st.user && st.user.email) || '', seg = path.split('/');
    const note = () => avant !== undefined && apres !== undefined && Object.keys(Object.assign({}, avant, apres)).filter(k => !egal(avant[k], apres[k])).every(k => NOTE.indexOf(k) >= 0);
    const dans = (a, m, t) => t[0] === 'eleves' ? (lecture ? a || m : a || (m && note())) : t[0] === 'moniteurs' || t[0] === 'club' ? (lecture ? a || m : a) : false;
    const admin = mail === 'admin' + D, moniteur = mail === 'moniteurs' + D;
    if (seg[0] !== 'clubs') return dans(admin, moniteur, seg);
    const c = seg[1], a = mail === 'admin.' + c + D, m = mail === 'moniteurs.' + c + D;
    if (seg.length <= 2) return lecture ? admin || a || m : admin && apres !== undefined;
    return (st.docs || {})['clubs/' + c] !== undefined && dans(a, m, seg.slice(2));
  }
  // Une collection se lit comme n'importe lequel de ses dossiers : « ? » tient la place de l'identifiant.
  const lisible = (st, chemin) => droit(st, chemin.split('/').length % 2 ? chemin + '/?' : chemin, true);
  const permis = (st, path, avant, apres) => droit(st, path, false, avant, apres);
  const op = (path, fn) => new Promise((ok, ko) => setTimeout(() => {
    const st = lire(); st.docs = st.docs || {};
    if (st.refus) return ko(err('permission-denied'));
    const avant = st.docs[path] === undefined ? undefined : copie(st.docs[path]);
    try { fn(st); } catch (e) { return ko(e); }
    if (!permis(st, path, avant, st.docs[path])) return ko(err('permission-denied'));
    ecrire(st); prevenir(); ok();
  }, 40));
  let fermee = false;
  const ouverte = () => { if (fermee) throw err('failed-precondition'); };
  const store = {
    settings() {}, enablePersistence() { return Promise.resolve(); }, terminate() { fermee = true; return Promise.resolve(); },
    // « efface: 'bloque' » imite un autre onglet qui garde la base ouverte : l'effacement ne finit jamais.
    clearPersistence() { return lire().efface === 'bloque' ? new Promise(() => {}) : Promise.resolve(); },
    collection(nom) {
      // Les dossiers directement dans la collection, sans ceux des collections rangées plus bas.
      const dedans = p => p.indexOf(nom + '/') === 0 && p.indexOf('/', nom.length + 1) < 0;
      return { onSnapshot(opt, cb, ko) { ouverte(); return ecoute(() => { const docs = Object.keys(lire().docs || {}).filter(dedans).map(docSnap); return { size: docs.length, docs: docs, forEach: g => docs.forEach(g), metadata: meta }; }, cb, ko, nom); } };
    },
    doc(path) {
      return {
        onSnapshot(opt, cb, ko) { ouverte(); return ecoute(() => docSnap(path), cb, ko, path); },
        get() { return lisible(lire(), path) ? Promise.resolve(docSnap(path)) : Promise.reject(err('permission-denied')); },
        set(data) { return op(path, st => { st.docs[path] = copie(data); }); },
        update(...a) {
          return op(path, st => {
            if (st.docs[path] === undefined) throw err('not-found');
            for (let i = 0; i < a.length; i += 2) {
              if (!(a[i] instanceof FieldPath)) throw err('invalid-argument');
              const s = a[i].s; let o = st.docs[path];
              for (let k = 0; k < s.length - 1; k++) { if (o[s[k]] === null || typeof o[s[k]] !== 'object') o[s[k]] = {}; o = o[s[k]]; }
              o[s[s.length - 1]] = copie(a[i + 1]);
            }
          });
        },
        delete() { return op(path, st => { delete st.docs[path]; }); }
      };
    }
  };
  const firestore = () => store;
  firestore.FieldPath = FieldPath;
  const auth = {
    get currentUser() { const u = lire().user; return u ? { ...u, getIdToken: async () => 'jeton-faux-' + u.uid } : null; },
    onAuthStateChanged(cb) { comptes.add(cb); setTimeout(() => cb(lire().user || null), 20); return () => comptes.delete(cb); },
    signInWithEmailAndPassword(mail, code) {
      return new Promise((ok, ko) => setTimeout(() => {
        const st = lire();
        // Deux comptes par club. Pour le LPC, le code de la base simulée est celui de l'administrateur, « codeMon » celui des moniteurs.
        // Les autres clubs sont dans « clubs » : { identifiant: { code, codeMon } }.
        const m = /^(admin|moniteurs)(?:\.([a-z0-9-]+))?@lpc-suivi-n1\.firebaseapp\.com$/.exec(mail);
        const k = m && (m[2] ? (st.clubs || {})[m[2]] : st), bon = k && (m[1] === 'admin' ? !!k.code && code === k.code : !!k.codeMon && code === k.codeMon);
        if (!bon) return ko(err('auth/invalid-credential'));
        st.user = { uid: 'uid-club', email: mail }; ecrire(st); comptes.forEach(cb => cb(st.user)); ok({ user: st.user });
      }, 60));
    },
    signOut() { const st = lire(); st.user = null; ecrire(st); comptes.forEach(cb => cb(null)); return Promise.resolve(); }
  };
  window.firebase = { initializeApp() { return {}; }, auth: () => auth, firestore: firestore };
})();
