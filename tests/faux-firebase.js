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
  function ecoute(lecture, cb, ko) {
    const f = () => { if (lire().refus) { ecoutes.delete(f); ko(err('permission-denied')); } else cb(lecture()); };
    ecoutes.add(f); setTimeout(f, 30);
    return () => ecoutes.delete(f);
  }
  /* Les mêmes règles que firestore.rules : l'administrateur peut tout ; un moniteur ne peut, sur un élève qui existe,
     changer que les compétences (comp), le journal (j) et la date de mise à jour (maj). Il ne touche ni aux moniteurs ni au club. */
  const ADMIN = 'admin@lpc-suivi-n1.firebaseapp.com', NOTE = ['comp', 'j', 'maj'];
  const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function permis(st, path, avant, apres) {
    const mail = st.user && st.user.email;
    if (mail === ADMIN) return true;
    if (mail !== IDENT || path.indexOf('eleves/') !== 0 || avant === undefined || apres === undefined) return false;
    const cles = Object.keys(Object.assign({}, avant, apres)).filter(k => !egal(avant[k], apres[k]));
    return cles.every(k => NOTE.indexOf(k) >= 0);
  }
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
      return { onSnapshot(opt, cb, ko) { ouverte(); return ecoute(() => { const docs = Object.keys(lire().docs || {}).filter(p => p.indexOf(nom + '/') === 0).map(docSnap); return { size: docs.length, docs: docs, forEach: g => docs.forEach(g), metadata: meta }; }, cb, ko); } };
    },
    doc(path) {
      return {
        onSnapshot(opt, cb, ko) { ouverte(); return ecoute(() => docSnap(path), cb, ko); },
        get() { return Promise.resolve(docSnap(path)); },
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
        // Deux comptes : le code de la base simulée est celui de l'administrateur, « codeMon » celui des moniteurs.
        const admin = mail === 'admin@lpc-suivi-n1.firebaseapp.com' && code === st.code, moniteur = mail === IDENT && !!st.codeMon && code === st.codeMon;
        if (!admin && !moniteur) return ko(err('auth/invalid-credential'));
        st.user = { uid: 'uid-club', email: mail }; ecrire(st); comptes.forEach(cb => cb(st.user)); ok({ user: st.user });
      }, 60));
    },
    signOut() { const st = lire(); st.user = null; ecrire(st); comptes.forEach(cb => cb(null)); return Promise.resolve(); }
  };
  window.firebase = { initializeApp() { return {}; }, auth: () => auth, firestore: firestore };
})();
