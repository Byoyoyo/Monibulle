/* Une fausse base pour les tests « en ligne » : elle répond comme Firebase (la partie dont l'appli se sert),
   garde tout dans le stockage local de la page, et confirme chaque écriture en quelques millisecondes.
   Le vrai SDK, lui, est testé à part, réseau coupé (voir run-site.cjs). */
(function () {
  const LS = '__fauxfb';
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
    // « muet » : la base ne répond jamais, comme quand un autre onglet la tient.
    const f = () => { const st = lire(); if (st.muet) return; if (st.refus || !lisible(st, chemin)) { ecoutes.delete(f); ko(err('permission-denied')); } else cb(lecture()); };
    ecoutes.add(f); setTimeout(f, 30);
    return () => ecoutes.delete(f);
  }
  /* Les mêmes règles que firestore.rules.
     Chaque club a son espace clubs/<identifiant>/… et ses deux comptes, le LPC comme les autres.
     Dans un club, l'administrateur peut tout ; un moniteur lit tout et ne peut, sur un élève qui existe, changer que les compétences
     (comp), le journal (j) et la date de mise à jour (maj). Le registre (clubs/<identifiant>) est tenu par le compte de la
     plateforme, qui ne voit rien d'autre, et l'espace d'un club reste fermé tant que sa fiche n'y est pas. La fiche d'un club se lit
     sans être connecté, la liste des clubs seulement par la plateforme, et l'administrateur d'un club ne peut changer que son nom et son logo. */
  const D = '@monibulle-app.firebaseapp.com', NOTE = ['comp', 'j', 'maj'];
  const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function droit(st, path, lecture, avant, apres) {
    const mail = (st.user && st.user.email) || '', seg = path.split('/');
    const note = () => avant !== undefined && apres !== undefined && Object.keys(Object.assign({}, avant, apres)).filter(k => !egal(avant[k], apres[k])).every(k => NOTE.indexOf(k) >= 0);
    // Le carnet des séances : les moniteurs et l'administrateur le lisent et le tiennent, dans les limites de sortieValide().
    const sortieOk = d => d === undefined || (Object.keys(d).every(k => ['date', 'lieu', 'mon', 'monNom', 'parts', 'fait', 'cree', 'maj'].indexOf(k) >= 0)
      && typeof d.date === 'string' && /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(d.date) && typeof d.lieu === 'string' && d.lieu.length <= 80
      && typeof d.mon === 'string' && d.mon.length <= 40 && typeof d.monNom === 'string' && d.monNom.length <= 60
      && Array.isArray(d.parts) && d.parts.length <= 40 && typeof d.fait === 'string' && d.fait.length <= 6000);
    // Un moniteur ajoute un élève : une fiche neuve, dans les limites de eleveNeuf().
    const vide = o => !!o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length === 0;
    const neuf = () => avant === undefined && apres !== undefined && Object.keys(apres).every(k => ['nom', 'groupe', 'formation', 'debut', 'archive', 'comp', 'j', 'cree', 'maj', 'niv', 'ref'].indexOf(k) >= 0)
      && typeof apres.nom === 'string' && apres.nom.length > 0 && apres.nom.length <= 60 && apres.archive === false && vide(apres.comp) && vide(apres.j);
    const dans = (a, m, t) => t[0] === 'eleves' ? (lecture ? a || m : a || (m && (note() || neuf()))) : t[0] === 'moniteurs' || t[0] === 'club' ? (lecture ? a || m : a)
      : t[0] === 'sorties' ? st.sansCarnet !== true && (a || m) && (lecture || (sortieOk(apres) && (avant === undefined || apres === undefined || avant.mon === apres.mon))) : false;
    if (seg[0] !== 'clubs') return false;
    const pf = mail === 'plateforme' + D, c = seg[1], a = mail === 'admin.' + c + D, m = mail === 'moniteurs.' + c + D;
    if (seg.length <= 2) {
      // « ? » tient la place de l'identifiant quand on demande la liste.
      if (lecture) return c === '?' ? pf : true;
      if (pf) return apres !== undefined;
      const logoOk = l => l === undefined || (typeof l === 'string' && (l === '' || (l.length <= 70000 && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(l))));
      return a && avant !== undefined && apres !== undefined && typeof apres.nom === 'string' && apres.nom.length <= 60 && logoOk(apres.logo)
        && Object.keys(Object.assign({}, avant, apres)).filter(k => !egal(avant[k], apres[k])).every(k => k === 'nom' || k === 'logo');
    }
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
        // Deux comptes par club, rangés dans « clubs » : { identifiant: { code, codeMon } }, « code » pour l'administrateur et « codeMon »
        // pour les moniteurs. Par commodité, « code » et « codeMon » posés tout en haut sont ceux du LPC. « codePf » est celui de la plateforme.
        const m = /^(?:(plateforme)|(admin|moniteurs|eleves)\.([a-z0-9-]+))@monibulle-app\.firebaseapp\.com$/.exec(mail);
        const k = m && (m[1] ? { code: st.codePf } : (st.clubs || {})[m[3]] || (m[3] === 'lpc' ? st : null));
        // « codeEl » est le code des élèves du club.
        const bon = k && (m[1] || m[2] === 'admin' ? !!k.code && code === k.code : m[2] === 'eleves' ? !!k.codeEl && code === k.codeEl : !!k.codeMon && code === k.codeMon);
        if (!bon) return ko(err('auth/invalid-credential'));
        st.user = { uid: 'uid-club', email: mail }; ecrire(st); comptes.forEach(cb => cb(st.user)); ok({ user: st.user });
      }, 60));
    },
    signOut() { const st = lire(); st.user = null; ecrire(st); comptes.forEach(cb => cb(null)); return Promise.resolve(); }
  };
  window.firebase = { initializeApp() { return {}; }, auth: () => auth, firestore: firestore };
})();
