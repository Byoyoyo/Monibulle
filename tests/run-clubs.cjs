// Tests de Monibulle à plusieurs clubs, sur le site (index.html) avec la fausse base (tests/faux-firebase.js).
// Lancer « python3 build.py » avant, puis « node tests/run-clubs.cjs ».
//
// La fausse base applique les mêmes règles que firestore.rules, lectures comprises. On vérifie ici qu'un club ne voit ni ne
// modifie le club voisin, que le LPC n'a pas bougé, et que seul l'administrateur de la plateforme ouvre un club.
// Les vraies règles, elles, ne vivent que chez Google : ces tests ne les remplacent pas.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chromium, CHROME, CLOCK, police, serveur } = require('./outils.cjs');

const RACINE = path.join(__dirname, '..');
const FAUX = fs.readFileSync(path.join(__dirname, 'faux-firebase.js'), 'utf8');
const D = '@lpc-suivi-n1.firebaseapp.com';
// Des codes inventés pour les tests : ils n'ouvrent rien de réel.
const LPC_ADMIN = 'lpc-admin-de-test', LPC_MON = 'lpc-moniteurs-de-test';
const BASE = {
  code: LPC_ADMIN, codeMon: LPC_MON, user: null,
  clubs: { abysse: { code: 'abysse-admin-1', codeMon: 'abysse-moniteurs-1' }, corail: { code: 'corail-admin-1', codeMon: 'corail-moniteurs-1' }, pirate: { code: 'pirate-admin-1', codeMon: 'pirate-moniteurs-1' } },
  docs: {
    'moniteurs/m1': { nom: 'Seb', niveau: 'E1', num: '', president: false, actif: true, cree: '2026-11-01T10:00:00.000Z' },
    'eleves/e1': { nom: 'Camille R.', groupe: 'N1 2026-2027', debut: '2026-11-06', archive: false, comp: {}, j: {}, cree: '2026-11-01T10:00:00.000Z', maj: '2026-11-01T10:00:00.000Z' },
    'club/config': { nom: 'LPC', groupe: 'N1 2026-2027', jour: null }
  }
};

let failures = 0, passed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failures++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 9).join('\n       ')); }
}
const txt = (page, sel) => page.locator(sel).first().innerText();
const noOverflow = async page => { const w = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]); assert.ok(w[0] <= w[1] + 1, 'défilement horizontal : ' + w[0] + ' > ' + w[1]); };
const toastDit = (page, re) => page.waitForFunction(s => new RegExp(s).test(document.getElementById('toast').textContent), re.source);
const base = page => page.evaluate(() => JSON.parse(localStorage.getItem('__fauxfb')));
const cles = async (page, debut) => Object.keys((await base(page)).docs).filter(k => k.indexOf(debut) === 0).sort();
async function connexion(page, code) { await page.fill('#k-code', code); await page.click('#k-go'); }
async function deconnexion(page) {
  await page.click('#tab-club');
  await page.click('#deco');
  await page.click('#modal [data-action="confirmer-deconnexion"]');
  await page.waitForSelector('#k-code', { timeout: 15000 });
}
// Un essai d'accès direct à la base, sans passer par l'écran : « ok » ou le code du refus.
const essais = (page, liste) => page.evaluate(async liste => {
  const fsb = firebase.firestore(), FP = firebase.firestore.FieldPath, out = {};
  for (const e of liste) {
    try {
      if (e[1] === 'lire') await fsb.doc(e[2]).get();
      else if (e[1] === 'lister') await new Promise((ok, ko) => { const stop = fsb.collection(e[2]).onSnapshot({}, () => { stop(); ok(); }, ko); });
      else if (e[1] === 'poser') await fsb.doc(e[2]).set(e[3]);
      else if (e[1] === 'changer') await fsb.doc(e[2]).update(new FP(e[3]), e[4]);
      else if (e[1] === 'supprimer') await fsb.doc(e[2]).delete();
      out[e[0]] = 'ok';
    } catch (x) { out[e[0]] = x.code || String(x); }
  }
  return out;
}, liste);

(async () => {
  const srv = await serveur(RACINE);
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const tel = { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, timezoneId: 'Europe/Paris', locale: 'fr-FR' };
  const REFUS = 'permission-denied';
  async function fauxSdk(c) {
    await c.route(/vendor\/firebase-[^/]+\/firebase-app-compat\.js/, r => r.fulfill({ contentType: 'text/javascript', body: FAUX }));
    await c.route(/vendor\/firebase-[^/]+\/firebase-(auth|firestore)-compat\.js/, r => r.fulfill({ contentType: 'text/javascript', body: '/* rien, tout est dans le premier fichier */' }));
  }
  const semer = (p, b) => p.addInitScript(b => { try { if (!localStorage.getItem('__fauxfb')) localStorage.setItem('__fauxfb', JSON.stringify(b)); } catch (e) {} }, b);

  console.log('Monibulle, plusieurs clubs (base simulée)');
  const ctx = await browser.newContext(tel);
  ctx.setDefaultTimeout(7000);
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await fauxSdk(ctx);
  const page = await ctx.newPage();
  await page.addInitScript({ content: CLOCK });
  await semer(page, BASE);
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push('console: ' + m.text()); });
  await police(page);
  let leo = '', nina = '';

  await step('le LPC n\'a pas bougé : son adresse, son code, ses données à la racine, et pas d\'écran des clubs pour un moniteur', async () => {
    await page.goto(srv.url + '/');
    await page.waitForSelector('#k-code');
    assert.strictEqual(await txt(page, '.connexion .sub'), 'Entrez le code du club. Cet appareil s\'en souviendra.');
    assert.strictEqual(await page.locator('#k-club, #k-autre, #k-quel').count(), 0);
    assert.strictEqual(await page.title(), 'Suivi Niveau 1 LPC');
    await connexion(page, LPC_MON);
    await page.waitForSelector('#qui-m1');
    await page.click('#qui-m1');
    await page.click('#tab-promo');
    await page.waitForSelector('#row-e1');
    assert.strictEqual((await base(page)).user.email, 'moniteurs' + D);
    await page.click('#tab-club');
    await page.waitForSelector('#deco');
    assert.strictEqual(await page.locator('#pf-t').count(), 0, 'l\'ouverture d\'un club n\'est pas pour le code moniteur');
    // Un moniteur du LPC ne lit ni le registre ni l'espace d'un autre club.
    assert.deepStrictEqual(await essais(page, [['registre', 'lister', 'clubs'], ['voisin', 'lister', 'clubs/abysse/eleves'], ['ouvrir', 'poser', 'clubs/abysse', { nom: 'Abysse' }]]),
      { registre: REFUS, voisin: REFUS, ouvrir: REFUS });
    await deconnexion(page);
  });

  await step('l\'administrateur du LPC ouvre un club : le nom, l\'identifiant, les deux comptes à créer, puis l\'ouverture', async () => {
    await connexion(page, LPC_ADMIN);
    // Se déconnecter a vidé ce que l'appareil retenait : on redit qui on est.
    await page.waitForSelector('#qui-m1', { timeout: 15000 });
    await page.click('#qui-m1');
    await page.click('#tab-club');
    await page.waitForSelector('#pf-t');
    assert.strictEqual(await txt(page, '#pf-t'), 'Monibulle, les clubs');
    assert.strictEqual(await txt(page, '#pf-vide'), 'Aucun autre club pour l\'instant.');
    await page.click('#pf-ouvrir');
    await page.waitForSelector('#oc-nom');
    await page.click('#modal button[type=submit]');
    await toastDit(page, /Écrivez le nom du club\./);
    await page.fill('#oc-nom', 'Abysse Plongée');
    await page.fill('#oc-id', 'Abysse plongée !');
    await page.click('#modal button[type=submit]');
    await toastDit(page, /L'identifiant n'accepte que des lettres minuscules, des chiffres et des tirets, deux caractères au moins\./);
    await page.fill('#oc-id', 'lpc');
    await page.click('#modal button[type=submit]');
    await toastDit(page, /Cet identifiant est déjà pris\./);
    await page.fill('#oc-id', 'abysse');
    await page.click('#modal button[type=submit]');
    await page.waitForSelector('#pf-ouverture');
    assert.strictEqual(await txt(page, '#pf-ouverture h3'), 'Ouvrir « Abysse Plongée »');
    assert.strictEqual(await txt(page, '#pf-c1'), 'moniteurs.abysse' + D);
    assert.strictEqual(await txt(page, '#pf-c2'), 'admin.abysse' + D);
    await page.click('#pf-k2');
    await toastDit(page, /Copié/);
    assert.strictEqual(await page.evaluate(() => navigator.clipboard.readText()), 'admin.abysse' + D);
    // Tant que l'ouverture n'est pas confirmée, rien n'est écrit : le club reste fermé.
    assert.deepStrictEqual(await cles(page, 'clubs/'), []);
    await noOverflow(page);
    await page.click('#pf-creer');
    await toastDit(page, /Club ouvert\. Envoyez-lui son lien et ses deux codes\./);
    await page.waitForSelector('#club-abysse');
    assert.strictEqual(await page.locator('#pf-ouverture').count(), 0);
    assert.match(await txt(page, '#club-abysse'), new RegExp('^Abysse Plongée\\s+' + srv.url.replace(/[.:/]/g, '\\$&') + '/\\?club=abysse\\s+Copier le lien$'));
    const reg = (await base(page)).docs['clubs/abysse'];
    assert.strictEqual(reg.nom, 'Abysse Plongée');
    assert.ok(/^\d{4}-\d\d-\d\dT/.test(reg.cree));
    // Un second club, dont l'identifiant est tiré du nom, accents retirés. Un identifiant déjà pris est refusé.
    await page.click('#pf-ouvrir');
    await page.fill('#oc-nom', 'Abysse bis');
    await page.fill('#oc-id', 'abysse');
    await page.click('#modal button[type=submit]');
    await toastDit(page, /Cet identifiant est déjà pris\./);
    await page.fill('#oc-nom', 'Côrail');
    await page.fill('#oc-id', '');
    await page.click('#modal button[type=submit]');
    await page.waitForSelector('#pf-ouverture');
    assert.strictEqual(await txt(page, '#pf-c1'), 'moniteurs.corail' + D);
    await page.click('#pf-creer');
    await page.waitForSelector('#club-corail');
    await page.waitForFunction(() => !!JSON.parse(localStorage.getItem('__fauxfb')).docs['clubs/corail']);
    assert.deepStrictEqual(await cles(page, 'clubs/'), ['clubs/abysse', 'clubs/corail']);
    assert.strictEqual((await base(page)).docs['clubs/corail'].nom, 'Côrail');
    // L'administrateur de la plateforme ouvre les clubs, il n'entre pas dedans.
    assert.deepStrictEqual(await essais(page, [['lire', 'lister', 'clubs/abysse/eleves'], ['ecrire', 'poser', 'clubs/abysse/eleves/x', { nom: 'X' }], ['fermer', 'supprimer', 'clubs/abysse']]),
      { lire: REFUS, ecrire: REFUS, fermer: REFUS });
    await noOverflow(page);
  });

  await step('le lien d\'un club, ouvert sur un appareil resté connecté au LPC : on quitte le LPC et on arrive à la porte du club', async () => {
    await page.evaluate(() => localStorage.setItem('suivi-n1-palanquee', '{"d":"x","m":"m1","ids":["e1"]}'));
    await page.goto(srv.url + '/?club=abysse');
    await page.waitForSelector('#k-quel', { timeout: 15000 });
    assert.strictEqual(await txt(page, '#k-quel'), 'Espace du club « abysse ». Entrez son code, cet appareil s\'en souviendra.');
    assert.strictEqual(new URL(page.url()).search, '', 'le club ne reste pas dans l\'adresse');
    assert.strictEqual(await page.title(), 'Monibulle, suivi Niveau 1');
    assert.strictEqual(await txt(page, '#club-nom'), 'Monibulle');
    assert.deepStrictEqual(await page.evaluate(() => [localStorage.getItem('monibulle-club'), localStorage.getItem('suivi-n1-palanquee'), localStorage.getItem('suivi-n1-moniteur')]), ['abysse', null, null]);
    assert.strictEqual((await base(page)).user, null);
    // Les codes du LPC n'ouvrent pas ce club, pas plus que ceux du club voisin.
    for (const code of [LPC_ADMIN, LPC_MON, 'corail-admin-1']) {
      await connexion(page, code);
      await page.waitForFunction(() => { const e = document.querySelector('#k-err'); return e && !document.querySelector('#k-go').disabled; });
      assert.strictEqual(await txt(page, '#k-err'), 'Ce code n\'est pas le bon pour ce club. Vérifiez les majuscules, et que le lien est bien celui de votre club.');
    }
    assert.strictEqual((await base(page)).user, null);
    await noOverflow(page);
  });

  await step('l\'administrateur du club installe son espace : moniteur, élève, réglages, tout reste chez lui', async () => {
    await connexion(page, 'abysse-admin-1');
    await page.waitForSelector('#add-mon', { timeout: 15000 });
    assert.strictEqual((await base(page)).user.email, 'admin.abysse' + D);
    // Le club porte le nom donné à son ouverture, tant qu'il n'a pas ses propres réglages.
    await page.waitForFunction(() => document.querySelector('#club-nom').textContent === 'Abysse Plongée');
    await page.click('#add-mon');
    await page.fill('#m-nom', 'Léo M.');
    await page.selectOption('#m-niveau', 'E2');
    await page.click('#modal button[type="submit"]');
    await page.waitForSelector('#tab-promo');
    await page.click('#tab-promo');
    await page.click('#add-eleve');
    await page.fill('#e-nom', 'Nina P.');
    await page.click('#modal button[type="submit"]');
    await page.locator('.card.el', { hasText: 'Nina P.' }).waitFor();
    assert.strictEqual(await page.locator('.card.el').count(), 1, 'les élèves du LPC ne sont pas ici');
    await page.waitForTimeout(300);
    const mons = await cles(page, 'clubs/abysse/moniteurs/'), els = await cles(page, 'clubs/abysse/eleves/');
    assert.deepStrictEqual([mons.length, els.length], [1, 1]);
    leo = mons[0].split('/').pop(); nina = els[0].split('/').pop();
    const b = await base(page);
    assert.strictEqual(b.docs[els[0]].nom, 'Nina P.');
    assert.strictEqual(b.docs[mons[0]].niveau, 'E2');
    // À la racine, celle du LPC, rien n'a changé.
    assert.deepStrictEqual(Object.keys(b.docs).filter(k => !k.startsWith('clubs/')).sort(), ['club/config', 'eleves/e1', 'moniteurs/m1']);
    assert.strictEqual(b.docs['eleves/e1'].nom, 'Camille R.');
    await page.click('#tab-club');
    await page.waitForSelector('#club-save');
    assert.strictEqual(await page.locator('#pf-t').count(), 0, 'seul l\'administrateur du LPC ouvre des clubs');
    assert.strictEqual(await page.inputValue('#c-nom'), 'Abysse Plongée');
    await page.fill('#c-groupe', 'N1 hiver');
    await page.click('#club-save');
    await toastDit(page, /Club mis à jour/);
    await page.waitForTimeout(300);
    assert.deepStrictEqual((await base(page)).docs['clubs/abysse/club/config'], { nom: 'Abysse Plongée', groupe: 'N1 hiver', jour: null });
    assert.strictEqual((await base(page)).docs['club/config'].nom, 'LPC');
    await noOverflow(page);
  });

  await step('l\'assistant d\'un autre club n\'a pas les fiches du LPC', async () => {
    await page.goto(srv.url + '/?nav=1#seance');
    await page.waitForSelector('#sea-theme');
    const options = await page.evaluate(() => [...document.querySelectorAll('#sea-theme option')].map(o => o.textContent));
    assert.ok(options.length > 30 && options.includes('Vidage de masque'));
    assert.ok(!options.some(o => /fiche du club/.test(o)), 'aucune fiche du club');
    await page.selectOption('#sea-theme', 'vdm');
    assert.strictEqual(await page.locator('#sea-fiche').count(), 0);
    await page.goto(srv.url + '/');
    await page.waitForSelector('#tab-club');
  });

  await step('étanchéité : l\'administrateur d\'un club n\'atteint ni le LPC, ni le club voisin, ni le registre', async () => {
    const r = await essais(page, [
      ['lpcEleve', 'lire', 'eleves/e1'], ['lpcListe', 'lister', 'eleves'], ['lpcMoniteurs', 'lister', 'moniteurs'], ['lpcReglages', 'lire', 'club/config'],
      ['lpcEcrire', 'changer', 'eleves/e1', 'nom', 'Pirate'], ['lpcCreer', 'poser', 'eleves/e9', { nom: 'Intrus' }], ['lpcSupprimer', 'supprimer', 'eleves/e1'],
      ['voisinListe', 'lister', 'clubs/corail/eleves'], ['voisinEcrire', 'poser', 'clubs/corail/eleves/x', { nom: 'Intrus' }], ['voisinFiche', 'lire', 'clubs/corail'],
      ['registreListe', 'lister', 'clubs'], ['registreRenommer', 'poser', 'clubs/abysse', { nom: 'Autre nom' }], ['registreOuvrir', 'poser', 'clubs/pirate', { nom: 'Pirate' }],
      ['saFiche', 'lire', 'clubs/abysse'], ['sonEleve', 'changer', 'clubs/abysse/eleves/' + nina, 'groupe', 'N1 hiver']
    ]);
    assert.deepStrictEqual(r, { lpcEleve: REFUS, lpcListe: REFUS, lpcMoniteurs: REFUS, lpcReglages: REFUS, lpcEcrire: REFUS, lpcCreer: REFUS, lpcSupprimer: REFUS,
      voisinListe: REFUS, voisinEcrire: REFUS, voisinFiche: REFUS, registreListe: REFUS, registreRenommer: REFUS, registreOuvrir: REFUS, saFiche: 'ok', sonEleve: 'ok' });
    const b = await base(page);
    assert.strictEqual(b.docs['eleves/e1'].nom, 'Camille R.');
    assert.strictEqual(b.docs['clubs/abysse'].nom, 'Abysse Plongée');
    assert.deepStrictEqual(Object.keys(b.docs).filter(k => k.startsWith('clubs/corail/') || k.startsWith('clubs/pirate')), []);
  });

  await step('le moniteur du club note ses élèves, sans pouvoir gérer, comme au LPC', async () => {
    await deconnexion(page);
    assert.strictEqual(await txt(page, '#k-quel'), 'Espace du club « abysse ». Entrez son code, cet appareil s\'en souviendra.');
    await connexion(page, 'abysse-moniteurs-1');
    await page.waitForSelector('#qui-' + leo, { timeout: 15000 });
    await page.click('#qui-' + leo);
    await page.click('#tab-promo');
    await page.waitForSelector('#row-' + nina);
    assert.strictEqual(await page.locator('#add-eleve').isHidden(), true);
    await page.click('#row-' + nina);
    await page.waitForSelector('#lv-' + nina + '-c1-1');
    await page.click('#lv-' + nina + '-c1-1');
    await toastDit(page, /Enregistré/);
    await page.waitForTimeout(300);
    const b = await base(page);
    assert.strictEqual(b.user.email, 'moniteurs.abysse' + D);
    assert.strictEqual(b.docs['clubs/abysse/eleves/' + nina].comp.c1.n, 1);
    assert.strictEqual(b.docs['clubs/abysse/eleves/' + nina].comp.c1.m, leo);
    assert.deepStrictEqual(await essais(page, [['renommer', 'changer', 'clubs/abysse/eleves/' + nina, 'nom', 'Autre'], ['ajouter', 'poser', 'clubs/abysse/eleves/x', { nom: 'X' }],
      ['moniteur', 'poser', 'clubs/abysse/moniteurs/x', { nom: 'X' }], ['reglages', 'poser', 'clubs/abysse/club/config', { nom: 'X' }], ['lpc', 'lire', 'eleves/e1']]),
      { renommer: REFUS, ajouter: REFUS, moniteur: REFUS, reglages: REFUS, lpc: REFUS });
    await noOverflow(page);
  });

  await step('des comptes sans club ouvert n\'ont accès à rien : la base refuse, et l\'écran le dit', async () => {
    await page.goto(srv.url + '/?club=pirate');
    await page.waitForSelector('#k-quel', { timeout: 15000 });
    assert.match(await txt(page, '#k-quel'), /^Espace du club « pirate »\./);
    await connexion(page, 'pirate-admin-1');
    await page.waitForFunction(() => { const h = document.querySelector('h1'); return !!h && /La base refuse l'accès/.test(h.textContent); }, null, { timeout: 15000 });
    assert.strictEqual((await base(page)).user.email, 'admin.pirate' + D);
    assert.deepStrictEqual(await essais(page, [['ecrire', 'poser', 'clubs/pirate/eleves/x', { nom: 'X' }], ['reglages', 'poser', 'clubs/pirate/club/config', { nom: 'X' }], ['souvrir', 'poser', 'clubs/pirate', { nom: 'Pirate' }],
      ['lpc', 'lister', 'eleves'], ['voisin', 'lister', 'clubs/abysse/eleves']]), { ecrire: REFUS, reglages: REFUS, souvrir: REFUS, lpc: REFUS, voisin: REFUS });
    assert.deepStrictEqual((await cles(page, 'clubs/pirate')), []);
  });

  await step('« Ce n\'est pas votre club ? » ramène au LPC, où rien n\'a changé', async () => {
    await page.click('#deco-panne');
    await page.click('#modal [data-action="confirmer-deconnexion"]');
    await page.waitForSelector('#k-autre', { timeout: 15000 });
    await page.click('#k-autre');
    await page.waitForFunction(() => { const s = document.querySelector('.connexion .sub'); return s && /^Entrez le code du club\./.test(s.textContent); }, null, { timeout: 15000 });
    assert.strictEqual(await page.locator('#k-quel, #k-autre').count(), 0);
    assert.strictEqual(await page.evaluate(() => localStorage.getItem('monibulle-club')), null);
    await connexion(page, LPC_MON);
    await page.waitForSelector('#qui-m1', { timeout: 15000 });
    await page.click('#qui-m1');
    await page.click('#tab-promo');
    await page.waitForSelector('#row-e1');
    assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.card.el .nm')].map(x => x.textContent)), ['Camille R.']);
    assert.strictEqual(await txt(page, '#club-nom'), 'LPC');
    // Le LPC garde ses fiches.
    await page.goto(srv.url + '/?nav=1#seance');
    await page.waitForSelector('#sea-theme');
    assert.ok((await page.evaluate(() => [...document.querySelectorAll('#sea-theme option')].map(o => o.textContent))).some(o => /Vidage de masque \(fiche du club\)/.test(o)));
  });
  await step('aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
  await ctx.close();

  console.log('Sur monibulle.fr, sans lien ni club retenu');
  const ctx2 = await browser.newContext(tel);
  ctx2.setDefaultTimeout(7000);
  // L'adresse monibulle.fr est servie par le serveur des tests.
  await ctx2.route('https://monibulle.fr/**', async r => { const u = new URL(r.request().url()); await r.fulfill({ response: await r.fetch({ url: srv.url + u.pathname }) }); });
  await fauxSdk(ctx2);
  const p2 = await ctx2.newPage();
  await p2.addInitScript({ content: CLOCK });
  await semer(p2, Object.assign({}, BASE, { docs: Object.assign({}, BASE.docs, { 'clubs/abysse': { nom: 'Abysse Plongée', cree: '2026-11-30T10:00:00.000Z' },
    'clubs/abysse/moniteurs/ma': { nom: 'Léo M.', niveau: 'E2', num: '', president: false, actif: true, cree: '2026-11-30T10:00:00.000Z' } }) }));
  const errors2 = [];
  p2.on('pageerror', e => errors2.push('pageerror: ' + e.message));
  await police(p2);
  await step('l\'écran demande l\'identifiant du club, puis le code, et retient le club', async () => {
    await p2.goto('https://monibulle.fr/');
    await p2.waitForSelector('#k-club');
    assert.strictEqual(await txt(p2, '.connexion .sub'), 'Entrez l\'identifiant de votre club et son code. Cet appareil s\'en souviendra.');
    assert.strictEqual(await txt(p2, '#club-nom'), 'Monibulle');
    assert.strictEqual(await p2.title(), 'Monibulle, suivi Niveau 1');
    await p2.fill('#k-code', 'abysse-moniteurs-1');
    await p2.click('#k-go');
    assert.strictEqual(await txt(p2, '#k-err'), 'Écrivez l\'identifiant de votre club, tel qu\'il figure dans le lien reçu.');
    await p2.fill('#k-club', 'Pas Un Club !');
    await p2.click('#k-go');
    assert.strictEqual(await txt(p2, '#k-err'), 'Écrivez l\'identifiant de votre club, tel qu\'il figure dans le lien reçu.');
    // Un mauvais code : on reste sur l'écran, le club tapé est gardé dans le champ et rien n'est retenu.
    await p2.fill('#k-club', 'Abysse');
    await p2.fill('#k-code', 'pas-le-bon');
    await p2.click('#k-go');
    await p2.waitForFunction(() => { const e = document.querySelector('#k-err'); return e && /pas le bon/.test(e.textContent) && !document.querySelector('#k-go').disabled; });
    assert.strictEqual(await p2.inputValue('#k-club'), 'abysse');
    assert.strictEqual(await p2.evaluate(() => localStorage.getItem('monibulle-club')), null);
    await p2.fill('#k-code', 'abysse-moniteurs-1');
    await p2.click('#k-go');
    await p2.waitForSelector('#qui-ma', { timeout: 15000 });
    assert.strictEqual(await p2.evaluate(() => localStorage.getItem('monibulle-club')), 'abysse');
    await p2.waitForFunction(() => document.querySelector('#club-nom').textContent === 'Abysse Plongée');
    await noOverflow(p2);
    assert.deepStrictEqual(errors2, []);
  });
  await ctx2.close();

  await browser.close();
  console.log('\n' + (failures ? failures + ' échec(s), ' + passed + ' réussite(s)' : 'Tout passe, ' + passed + ' contrôles'));
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('ARRÊT', e); process.exit(2); });
