// Tests de Monibulle à plusieurs clubs, sur le site (index.html) avec la fausse base (tests/faux-firebase.js).
// Lancer « python3 build.py » avant, puis « node tests/run-clubs.cjs ».
//
// La fausse base applique les mêmes règles que firestore.rules, lectures comprises. On vérifie ici qu'un club ne voit ni ne
// modifie le club voisin, que le LPC est un club comme les autres, et que seul le compte de la plateforme ouvre un club,
// sans rien voir de ce qu'il contient. Les vraies règles, elles, ne vivent que chez Google : ces tests ne les remplacent pas.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chromium, CHROME, CLOCK, police, serveur } = require('./outils.cjs');

const RACINE = path.join(__dirname, '..');
const FAUX = fs.readFileSync(path.join(__dirname, 'faux-firebase.js'), 'utf8');
const D = '@monibulle-app.firebaseapp.com';
// Des codes inventés pour les tests : ils n'ouvrent rien de réel.
const PF_CODE = 'plateforme-de-test', LPC_ADMIN = 'lpc-admin-de-test', LPC_MON = 'lpc-moniteurs-de-test', LPC_ELEVES = 'lpc-eleves-de-test';
const BASE = {
  codePf: PF_CODE, user: null,
  clubs: { lpc: { code: LPC_ADMIN, codeMon: LPC_MON, codeEl: LPC_ELEVES }, abysse: { code: 'abysse-admin-1', codeMon: 'abysse-moniteurs-1', codeEl: 'abysse-eleves-1' }, corail: { code: 'corail-admin-1', codeMon: 'corail-moniteurs-1' }, pirate: { code: 'pirate-admin-1', codeMon: 'pirate-moniteurs-1' } },
  docs: {
    'clubs/lpc': { nom: 'LPC', cree: '2026-11-01T10:00:00.000Z' },
    'clubs/lpc/moniteurs/m1': { nom: 'Seb', niveau: 'E1', num: '', president: false, actif: true, cree: '2026-11-01T10:00:00.000Z' },
    'clubs/lpc/eleves/e1': { nom: 'Camille R.', groupe: 'N1 2026-2027', debut: '2026-11-06', archive: false, comp: {}, j: {}, cree: '2026-11-01T10:00:00.000Z', maj: '2026-11-01T10:00:00.000Z' },
    'clubs/lpc/club/config': { nom: 'LPC', groupe: 'N1 2026-2027', jour: null }
  }
};
const CHEZ_LPC = ['clubs/lpc/club/config', 'clubs/lpc/eleves/e1', 'clubs/lpc/moniteurs/m1'];
// La porte d'un club porte son nom, lu dans le registre. Pour un identifiant sous lequel aucun club n'est ouvert, elle le dit.
const PORTE = nom => 'Espace du club « ' + nom + ' ». Entrez son code, cet appareil s\'en souviendra.';
const INCONNU = c => 'Aucun club n\'est ouvert sous l\'identifiant « ' + c + ' ». Vérifiez le lien que votre club vous a envoyé.';
const porte = (page, texte) => page.waitForFunction(t => { const q = document.querySelector('#k-quel'); return !!q && q.textContent === t; }, texte, { timeout: 15000 });
const MAUVAIS = 'Ce code n\'est pas le bon pour ce club. Vérifiez les majuscules, et que le lien est bien celui de votre club.';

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
  await page.click('#btn-moniteur');
  await page.click('#pk-deco');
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
  // Le relais imité : il garde les demandes reçues et répond ce que le test lui dit de répondre.
  const relais = { recu: [], repondre: () => ({ status: 200, body: { ok: true } }) };
  await ctx.route('https://monibulle-ia.seb-pham.workers.dev/', r => {
    const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    const b = r.request().postDataJSON(); relais.recu.push(b);
    const x = relais.repondre(b);
    return r.fulfill({ status: x.status, headers: Object.assign({ 'content-type': 'application/json' }, cors), body: JSON.stringify(x.body) });
  });
  const page = await ctx.newPage();
  await page.addInitScript({ content: CLOCK });
  await semer(page, BASE);
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push('console: ' + m.text()); });
  await police(page);
  let leo = '', nina = '';

  await step('le LPC est un club comme les autres : à son ancienne adresse il arrive chez lui, son moniteur note, sans voir ni le registre ni les voisins', async () => {
    await page.goto(srv.url + '/');
    await page.waitForSelector('#k-code');
    // Avant même le code, la porte et l'en-tête portent le nom du club, lu dans le registre.
    await porte(page, PORTE('LPC'));
    assert.strictEqual(await page.locator('#k-club').count(), 0);
    assert.strictEqual(await page.title(), 'Monibulle, suivi Niveau 1');
    assert.deepStrictEqual([await txt(page, '#club-nom'), await txt(page, '.brand .app')], ['LPC', 'Monibulle']);
    assert.strictEqual((await base(page)).user, null);
    assert.strictEqual(await page.inputValue('input[autocomplete="username"]'), 'moniteurs.lpc' + D);
    await connexion(page, LPC_MON);
    await page.waitForSelector('#qui-m1');
    await page.click('#qui-m1');
    await page.click('#tab-promo');
    await page.waitForSelector('#row-e1');
    assert.strictEqual((await base(page)).user.email, 'moniteurs.lpc' + D);
    assert.strictEqual(await txt(page, '#club-nom'), 'LPC');
    await page.click('#tab-club');
    await page.waitForSelector('#go-mon');
    assert.strictEqual(await page.locator('#deco').count(), 0, 'plus de déconnexion dans l\'onglet Club');
    assert.strictEqual(await page.locator('#pf-t').count(), 0, 'ouvrir un club n\'est pas l\'affaire d\'un club');
    // Un moniteur du LPC lit la fiche de son club, mais ni le registre ni l'espace d'un autre club. Et plus rien ne vit à la racine.
    assert.deepStrictEqual(await essais(page, [['saFiche', 'lire', 'clubs/lpc'], ['registre', 'lister', 'clubs'], ['voisin', 'lister', 'clubs/abysse/eleves'], ['ouvrir', 'poser', 'clubs/abysse', { nom: 'Abysse' }],
      ['renommer', 'poser', 'clubs/lpc', { nom: 'Autre' }], ['sonNom', 'changer', 'clubs/lpc', 'nom', 'Autre'], ['racine', 'lister', 'eleves'], ['racineEcrire', 'poser', 'eleves/x', { nom: 'X' }]]),
      { saFiche: 'ok', registre: REFUS, voisin: REFUS, ouvrir: REFUS, renommer: REFUS, sonNom: REFUS, racine: REFUS, racineEcrire: REFUS });
    await deconnexion(page);
  });

  await step('le carnet des séances : un moniteur du LPC y écrit, la base tient ses limites, et sans les nouvelles règles le reste continue', async () => {
    const entrer = async () => { await connexion(page, LPC_MON); await page.waitForSelector('#qui-m1, #tab-prog:not([hidden])'); if (await page.locator('#qui-m1').count()) await page.click('#qui-m1'); await page.click('#tab-prog'); await page.waitForSelector('#go-carnet'); };
    const bonne = { date: '2026-11-28', lieu: 'Fosse', mon: '', monNom: '', parts: [], fait: 'x', cree: 'a', maj: 'a' };
    await entrer();
    await page.click('#go-carnet');
    await page.waitForSelector('#cn-vide');
    await page.click('#cn-add');
    await page.waitForSelector('#cn-form');
    await page.fill('#cn-lieu', 'Fosse de Villeneuve');
    await page.fill('#cn-nom', 'Léo M.');
    await page.press('#cn-nom', 'Enter');
    await page.waitForSelector('#cn-p-0');
    await page.fill('#cn-nom', 'Sarah K.');
    await page.click('#cn-ok');
    await page.waitForSelector('.sortie');
    await page.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem('__fauxfb')).docs).some(k => k.indexOf('clubs/lpc/sorties/') === 0));
    const ks = await cles(page, 'clubs/lpc/sorties/');
    assert.strictEqual(ks.length, 1);
    const d = (await base(page)).docs[ks[0]];
    assert.deepStrictEqual([d.lieu, d.parts], ['Fosse de Villeneuve', [{ nom: 'Léo M.', niv: 'N2' }, { nom: 'Sarah K.', niv: 'N2' }]]);
    assert.deepStrictEqual(await page.locator('.sortie .cn-parts .etq').allInnerTexts().then(a => a.map(x => x.replace(/\s+/g, ''))), ['LéoM.N2', 'SarahK.N2']);
    // La base elle-même tient les limites du carnet, et le carnet d'un autre club reste fermé.
    assert.deepStrictEqual(await essais(page, [['lire', 'lister', 'clubs/lpc/sorties'], ['poser', 'poser', 'clubs/lpc/sorties/a', bonne],
      ['lieuTropLong', 'poser', 'clubs/lpc/sorties/b', Object.assign({}, bonne, { lieu: 'x'.repeat(81) })], ['champEnTrop', 'poser', 'clubs/lpc/sorties/c', Object.assign({}, bonne, { autre: 1 })],
      ['sansDate', 'poser', 'clubs/lpc/sorties/d', Object.assign({}, bonne, { date: 'hier' })], ['texte', 'changer', 'clubs/lpc/sorties/a', 'fait', 'y'], ['auteur', 'changer', 'clubs/lpc/sorties/a', 'mon', 'm2'],
      ['supprimer', 'supprimer', 'clubs/lpc/sorties/a'], ['voisin', 'lister', 'clubs/abysse/sorties']]),
      { lire: 'ok', poser: 'ok', lieuTropLong: REFUS, champEnTrop: REFUS, sansDate: REFUS, texte: 'ok', auteur: REFUS, supprimer: 'ok', voisin: REFUS });
    await noOverflow(page);
    await page.screenshot({ path: path.join(__dirname, 'shots', 'clubs-carnet.png'), fullPage: true });
    // La séance se supprime, et le carnet du club redevient vide.
    await page.click('.sortie [data-action="cn-modifier"]');
    await page.waitForSelector('#cn-suppr');
    await page.click('#cn-suppr');
    await page.click('#modal [data-action="cn-confirmer-suppression"]');
    await page.waitForSelector('#cn-vide');
    await page.waitForFunction(() => !Object.keys(JSON.parse(localStorage.getItem('__fauxfb')).docs).some(k => k.indexOf('clubs/lpc/sorties/') === 0));
    await deconnexion(page);
    // Tant que les règles publiées ne connaissent pas le carnet, la base refuse de le lire : l'appli le dit, et tout le reste marche.
    await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('__fauxfb')); st.sansCarnet = true; localStorage.setItem('__fauxfb', JSON.stringify(st)); });
    await entrer();
    await page.click('#go-carnet');
    await page.waitForSelector('#cn-ko');
    assert.match(await txt(page, '#cn-ko'), /^Le carnet n'est pas encore ouvert pour ce club\. Il le sera dès que les règles de la base auront été mises à jour\.$/);
    assert.strictEqual(await page.locator('#cn-add').count(), 0);
    await page.click('#tab-promo');
    await page.waitForSelector('#row-e1');
    assert.strictEqual(await page.locator('#recharger').count(), 0, 'pas d\'écran de panne');
    await deconnexion(page);
    await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('__fauxfb')); st.sansCarnet = false; localStorage.setItem('__fauxfb', JSON.stringify(st)); });
  });

  await step('un élève du LPC entre avec le code des élèves : il ne voit que sa section, et la base lui reste fermée', async () => {
    assert.match(await txt(page, '#k-eleves'), /Entrez ici le code des élèves/);
    await connexion(page, LPC_ELEVES);
    await page.waitForSelector('#videos-titre', { timeout: 15000 });
    assert.strictEqual((await base(page)).user.email, 'eleves.lpc' + D);
    assert.strictEqual(await txt(page, 'h1'), 'Leçons du Niveau 1');
    assert.strictEqual(await page.locator('.vid').count(), 10);
    assert.strictEqual(await txt(page, '#club-nom'), 'LPC');
    assert.strictEqual(await page.locator('#tabs').isHidden(), true);
    assert.strictEqual(await page.locator('#btn-moniteur').isHidden(), true);
    assert.strictEqual(await page.locator('#videos-partage, #videos-moniteur, .back, .card.el, .pick').count(), 0);
    assert.strictEqual(await page.locator('#banner').innerText(), '');
    await page.waitForFunction(() => { const i = document.querySelector('#vid-tuba img'); return i && i.complete && i.naturalWidth > 0; });
    await page.screenshot({ path: path.join(__dirname, 'shots', 'clubs-eleve.png') });
    // Quelle que soit l'adresse, il reste dans sa section.
    for (const h of ['#soir', '#promo', '#club', '#e-e1', '#programmes']) {
      await page.evaluate(h => { location.hash = h; }, h);
      await page.waitForTimeout(200);
      assert.strictEqual(await txt(page, 'h1'), 'Leçons du Niveau 1', h);
      assert.strictEqual(await page.locator('#tabs').isHidden(), true, h);
      assert.strictEqual(await page.locator('.card.el, .pick, #go-mon').count(), 0, h);
    }
    await page.click('#vid-vidage');
    await page.waitForSelector('#film');
    assert.strictEqual(await txt(page, '#video-titre'), 'Vidage de masque');
    assert.strictEqual(await page.locator('#video-temps li').count(), 4);
    await page.click('.back');
    await page.waitForSelector('#videos-titre');
    // Il lit la fiche de son club, comme tout le monde, et rien d'autre : ni les élèves, ni les moniteurs, ni les réglages.
    assert.deepStrictEqual(await essais(page, [['saFiche', 'lire', 'clubs/lpc'], ['eleves', 'lister', 'clubs/lpc/eleves'], ['unEleve', 'lire', 'clubs/lpc/eleves/e1'], ['moniteurs', 'lister', 'clubs/lpc/moniteurs'],
      ['reglages', 'lire', 'clubs/lpc/club/config'], ['noter', 'changer', 'clubs/lpc/eleves/e1', 'maj', 'x'], ['registre', 'lister', 'clubs'], ['voisin', 'lister', 'clubs/abysse/eleves'],
      ['carnet', 'lister', 'clubs/lpc/sorties'], ['ecrireCarnet', 'poser', 'clubs/lpc/sorties/x', { date: '2026-11-28', lieu: '', mon: '', monNom: '', parts: [], fait: 'x', cree: 'a', maj: 'a' }]]),
      { saFiche: 'ok', eleves: REFUS, unEleve: REFUS, moniteurs: REFUS, reglages: REFUS, noter: REFUS, registre: REFUS, voisin: REFUS, carnet: REFUS, ecrireCarnet: REFUS });
    await noOverflow(page);
    // La page rechargée, il est toujours dans sa section. Puis il se déconnecte.
    await page.reload();
    await page.waitForSelector('#videos-titre', { timeout: 15000 });
    assert.strictEqual(await page.locator('#tabs').isHidden(), true);
    await page.click('#videos-deco');
    await page.click('#modal [data-action="confirmer-deconnexion"]');
    await page.waitForSelector('#k-code', { timeout: 15000 });
    assert.strictEqual((await base(page)).user, null);
  });

  await step('l\'administrateur du LPC gère son club, mais n\'ouvre pas de club : ce n\'est pas son rôle', async () => {
    await connexion(page, LPC_ADMIN);
    // Se déconnecter a vidé ce que l'appareil retenait : on redit qui on est.
    await page.waitForSelector('#qui-m1', { timeout: 15000 });
    await page.click('#qui-m1');
    await page.click('#tab-club');
    await page.waitForSelector('#mode-admin');
    assert.strictEqual((await base(page)).user.email, 'admin.lpc' + D);
    assert.strictEqual(await page.locator('#club-save').isVisible(), true);
    assert.strictEqual(await page.locator('#pf-t, #pf-ouvrir').count(), 0);
    assert.deepStrictEqual(await essais(page, [['registre', 'lister', 'clubs'], ['ouvrir', 'poser', 'clubs/abysse', { nom: 'Abysse' }], ['renommer', 'poser', 'clubs/lpc', { nom: 'Autre' }], ['voisin', 'lister', 'clubs/abysse/eleves']]),
      { registre: REFUS, ouvrir: REFUS, renommer: REFUS, voisin: REFUS });
    // Le code de la plateforme n'ouvre pas la porte d'un club.
    await deconnexion(page);
    await connexion(page, PF_CODE);
    await page.waitForFunction(() => { const e = document.querySelector('#k-err'); return e && !document.querySelector('#k-go').disabled; });
    assert.strictEqual(await txt(page, '#k-err'), MAUVAIS);
    assert.strictEqual((await base(page)).user, null);
  });

  await step('la plateforme a sa propre porte : le lien …/?club=monibulle, un seul compte, et les codes des clubs n\'y ouvrent rien', async () => {
    await page.goto(srv.url + '/?club=monibulle');
    await page.waitForSelector('#k-quel', { timeout: 15000 });
    assert.strictEqual(await txt(page, '#k-quel'), 'Espace Monibulle, d\'où l\'on ouvre les clubs. Entrez son code.');
    assert.strictEqual(await txt(page, 'label[for="k-code"]'), 'Code');
    assert.strictEqual(await page.inputValue('input[autocomplete="username"]'), 'plateforme' + D);
    assert.strictEqual(new URL(page.url()).search, '', 'l\'identifiant ne reste pas dans l\'adresse');
    assert.ok(!/Pas de code/.test(await txt(page, '.connexion')));
    for (const code of [LPC_ADMIN, LPC_MON, 'abysse-admin-1']) {
      await connexion(page, code);
      await page.waitForFunction(() => { const e = document.querySelector('#k-err'); return e && !document.querySelector('#k-go').disabled; });
      assert.strictEqual(await txt(page, '#k-err'), 'Ce code n\'est pas le bon. Vérifiez les majuscules.');
    }
    assert.strictEqual((await base(page)).user, null);
    await connexion(page, PF_CODE);
    await page.waitForSelector('#pf-t', { timeout: 15000 });
    assert.strictEqual((await base(page)).user.email, 'plateforme' + D);
    assert.strictEqual(await txt(page, '#pf-t'), 'Monibulle, les clubs');
    // Ni onglets, ni « Qui êtes-vous ? », ni élèves : seulement la liste des clubs. Le LPC y figure, c'est un club comme les autres.
    assert.strictEqual(await page.locator('#tabs').isHidden(), true);
    assert.strictEqual(await page.locator('#btn-moniteur').isHidden(), true);
    assert.strictEqual(await txt(page, '.brand'), 'Monibulle');
    assert.strictEqual(await page.locator('.card.el, .pick, #add-mon, #add-eleve').count(), 0);
    await page.waitForSelector('#club-lpc');
    assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#pf-clubs .nm')].map(x => x.textContent)), ['LPC']);
    await noOverflow(page);
  });

  await step('la plateforme ouvre un club : le nom, l\'identifiant, les trois comptes à créer, puis l\'ouverture', async () => {
    await page.click('#pf-ouvrir');
    await page.waitForSelector('#oc-nom');
    await page.click('#modal button[type=submit]');
    await toastDit(page, /Écrivez le nom du club\./);
    await page.fill('#oc-nom', 'Abysse Plongée');
    await page.fill('#oc-id', 'Abysse plongée !');
    await page.click('#modal button[type=submit]');
    await toastDit(page, /L'identifiant n'accepte que des lettres minuscules, des chiffres et des tirets, deux caractères au moins\./);
    // L'identifiant d'un club déjà ouvert est pris, celui de l'espace de la plateforme est réservé.
    for (const pris of ['lpc', 'monibulle', 'plateforme', 'eleves']) {
      await page.evaluate(() => { document.getElementById('toast').textContent = ''; });
      await page.fill('#oc-id', pris);
      await page.click('#modal button[type=submit]');
      await toastDit(page, /Cet identifiant est déjà pris\./);
    }
    await page.fill('#oc-id', 'abysse');
    await page.click('#modal button[type=submit]');
    await page.waitForSelector('#pf-ouverture');
    assert.strictEqual(await txt(page, '#pf-ouverture h3'), 'Ouvrir « Abysse Plongée »');
    // On choisit les trois codes ici. L'écran vérifie leur forme avant de rien envoyer.
    assert.deepStrictEqual([await page.getAttribute('#pf-m', 'type'), await page.getAttribute('#pf-a', 'type'), await page.getAttribute('#pf-e', 'type')], ['password', 'password', 'password']);
    const essai = async (m, a, e, re) => { await page.evaluate(() => { document.getElementById('toast').textContent = ''; }); await page.fill('#pf-m', m); await page.fill('#pf-a', a); await page.fill('#pf-e', e); await page.click('#pf-creer'); await toastDit(page, re); };
    await essai('court', 'abysse-admin-1', 'abysse-eleves-1', /Un code fait six caractères au moins/);
    await essai('abysse-moniteurs-1', 'abysse-admin-1', 'abc', /Un code fait six caractères au moins/);
    await essai('abysse-admin-1', 'abysse-admin-1', 'abysse-eleves-1', /Les comptes d'un club doivent avoir des codes différents\./);
    await essai('abysse-moniteurs-1', 'abysse-admin-1', 'abysse-moniteurs-1', /Les comptes d'un club doivent avoir des codes différents\./);
    await essai('abysse-moniteurs-1', 'abysse-admin-1', 'abysse-admin-1', /Les comptes d'un club doivent avoir des codes différents\./);
    assert.strictEqual(relais.recu.length, 0);
    // Le relais n'a pas encore sa clé : l'écran le dit et propose la voie de la console, sans rien écrire.
    relais.repondre = () => ({ status: 503, body: { erreur: 'cle' } });
    await essai('abysse-moniteurs-1', 'abysse-admin-1', 'abysse-eleves-1', /La création des comptes n'est pas encore branchée dans Cloudflare\./);
    await page.waitForSelector('#pf-c1');
    assert.strictEqual(await txt(page, '#pf-c1'), 'moniteurs.abysse' + D);
    assert.strictEqual(await txt(page, '#pf-c2'), 'admin.abysse' + D);
    assert.strictEqual(await txt(page, '#pf-c3'), 'eleves.abysse' + D);
    await page.click('#pf-k2');
    await toastDit(page, /Copié/);
    assert.strictEqual(await page.evaluate(() => navigator.clipboard.readText()), 'admin.abysse' + D);
    assert.deepStrictEqual(await cles(page, 'clubs/abysse'), []);
    // On recommence, cette fois avec un relais qui a sa clé.
    await page.click('#pf-abandon');
    relais.repondre = () => ({ status: 200, body: { ok: true } }); relais.recu.length = 0;
    await page.click('#pf-ouvrir');
    await page.fill('#oc-nom', 'Abysse Plongée');
    await page.fill('#oc-id', 'abysse');
    await page.click('#modal button[type=submit]');
    await page.waitForSelector('#pf-m');
    await page.fill('#pf-m', 'abysse-moniteurs-1');
    await page.fill('#pf-a', 'abysse-admin-1');
    await page.fill('#pf-e', 'abysse-eleves-1');
    await page.check('#pf-voir');
    assert.deepStrictEqual([await page.getAttribute('#pf-m', 'type'), await page.inputValue('#pf-m')], ['text', 'abysse-moniteurs-1']);
    await noOverflow(page);
    await page.click('#pf-creer');
    await toastDit(page, /Club ouvert\. Envoyez-lui son lien et ses trois codes\./);
    assert.deepStrictEqual(relais.recu, [{ tache: 'ouvrir', club: 'abysse', moniteurs: 'abysse-moniteurs-1', admin: 'abysse-admin-1', eleves: 'abysse-eleves-1' }]);
    await page.waitForSelector('#club-abysse');
    assert.strictEqual(await page.locator('#pf-ouverture').count(), 0);
    assert.match(await txt(page, '#club-abysse'), new RegExp('^Abysse Plongée\\s+' + srv.url.replace(/[.:/]/g, '\\$&') + '/\\?club=abysse\\s+Copier le lien\\s+Changer un code\\s+Ajouter un logo$'));
    // La plateforme pose un logo au club qu'elle vient d'ouvrir : il va dans la fiche du registre, lisible depuis la porte.
    const [choixPf] = await Promise.all([page.waitForEvent('filechooser'), page.click('#plogo-abysse')]);
    await choixPf.setFiles(path.join(__dirname, 'fixtures', 'logo.png'));
    await page.waitForSelector('#club-abysse .pf-logo');
    await page.waitForFunction(() => { try { const d = JSON.parse(localStorage.getItem('__fauxfb')).docs['clubs/abysse']; return d && /^data:image\//.test(d.logo || ''); } catch (e) { return false; } });
    assert.match(await txt(page, '#plogo-abysse'), /^Changer le logo$/);
    // Les codes ne restent nulle part sur l'appareil (la fausse base, elle, garde les codes de ses comptes pour les tests).
    assert.ok(!(await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(e => e[0] !== '__fauxfb'))) + JSON.stringify(sessionStorage))).includes('abysse-moniteurs-1'));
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
    // Ce club-là a ses comptes créés à la main dans la console : on passe par le lien prévu pour ça.
    await page.waitForSelector('#pf-manuel');
    await page.click('#pf-manuel');
    assert.strictEqual(await txt(page, '#pf-c1'), 'moniteurs.corail' + D);
    await page.click('#pf-ouvrir-manuel');
    await page.waitForSelector('#club-corail');
    assert.strictEqual(relais.recu.length, 1, 'rien n\'est demandé au relais');
    await page.waitForFunction(() => !!JSON.parse(localStorage.getItem('__fauxfb')).docs['clubs/corail']);
    assert.deepStrictEqual((await cles(page, 'clubs/')).filter(k => k.split('/').length === 2), ['clubs/abysse', 'clubs/corail', 'clubs/lpc']);
    assert.strictEqual((await base(page)).docs['clubs/corail'].nom, 'Côrail');
    // Changer un code : le relais reçoit le club, le compte visé et le nouveau code. Ses refus sont dits clairement.
    await page.click('#code-abysse');
    await page.waitForSelector('#cc-code');
    assert.strictEqual(await txt(page, '#mt'), 'Changer un code de « Abysse Plongée »');
    await page.fill('#cc-code', 'abc');
    await page.click('#cc-go');
    await toastDit(page, /Un code fait six caractères au moins/);
    relais.repondre = () => ({ status: 400, body: { erreur: 'meme' } });
    await page.selectOption('#cc-role', 'admin');
    await page.fill('#cc-code', 'abysse-moniteurs-1');
    await page.click('#cc-go');
    await toastDit(page, /Les comptes d'un club doivent avoir des codes différents\./);
    assert.strictEqual(await page.inputValue('#cc-code'), 'abysse-moniteurs-1', 'le code tapé reste dans le champ');
    relais.repondre = () => ({ status: 200, body: { ok: true } });
    await page.fill('#cc-code', 'abysse-admin-1');
    await page.click('#cc-go');
    await toastDit(page, /Code de l'administrateur changé\. Prévenez le club\./);
    assert.strictEqual(await page.locator('#cc-code').count(), 0);
    assert.deepStrictEqual(relais.recu.slice(-2), [{ tache: 'code', club: 'abysse', role: 'admin', nouveau: 'abysse-moniteurs-1' }, { tache: 'code', club: 'abysse', role: 'admin', nouveau: 'abysse-admin-1' }]);
    // Le code des élèves se pose de la même façon, y compris pour un club ouvert avant son arrivée.
    await page.click('#code-abysse');
    await page.waitForSelector('#cc-code');
    assert.deepStrictEqual(await page.$$eval('#cc-role option', o => o.map(x => x.value)), ['moniteurs', 'admin', 'eleves']);
    await page.selectOption('#cc-role', 'eleves');
    await page.fill('#cc-code', 'abysse-eleves-1');
    await page.click('#cc-go');
    await toastDit(page, /Code des élèves posé\. Donnez-le au club\./);
    assert.strictEqual(await page.locator('#cc-code').count(), 0);
    assert.deepStrictEqual(relais.recu.slice(-1), [{ tache: 'code', club: 'abysse', role: 'eleves', nouveau: 'abysse-eleves-1' }]);
    // La plateforme ouvre les clubs, elle n'entre pas dedans, pas même au LPC, et ne ferme rien d'ici.
    assert.deepStrictEqual(await essais(page, [['lire', 'lister', 'clubs/abysse/eleves'], ['ecrire', 'poser', 'clubs/abysse/eleves/x', { nom: 'X' }], ['fermer', 'supprimer', 'clubs/abysse'],
      ['lpcListe', 'lister', 'clubs/lpc/eleves'], ['lpcEleve', 'lire', 'clubs/lpc/eleves/e1'], ['lpcReglages', 'poser', 'clubs/lpc/club/config', { nom: 'X' }]]),
      { lire: REFUS, ecrire: REFUS, fermer: REFUS, lpcListe: REFUS, lpcEleve: REFUS, lpcReglages: REFUS });
    // La page rechargée, l'appareil est toujours dans l'espace de la plateforme.
    await page.reload();
    await page.waitForSelector('#club-corail', { timeout: 15000 });
    assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#pf-clubs .nm')].map(x => x.textContent)), ['Abysse Plongée', 'Côrail', 'LPC']);
    await noOverflow(page);
  });

  await step('le lien d\'un club, ouvert sur un appareil resté connecté ailleurs : on quitte l\'autre espace et on arrive à la porte du club', async () => {
    await page.evaluate(() => localStorage.setItem('suivi-n1-palanquee', '{"d":"x","m":"m1","ids":["e1"]}'));
    await page.goto(srv.url + '/?club=abysse');
    await porte(page, PORTE('Abysse Plongée'));
    // La porte du club montre son logo, posé par la plateforme à l'ouverture.
    assert.strictEqual(await page.locator('#k-logo').count(), 1);
    assert.match(await page.getAttribute('#k-logo', 'src'), /^data:image\//);
    assert.strictEqual(new URL(page.url()).search, '', 'le club ne reste pas dans l\'adresse');
    assert.strictEqual(await txt(page, '#club-nom'), 'Abysse Plongée');
    assert.deepStrictEqual(await page.evaluate(() => [localStorage.getItem('monibulle-club'), localStorage.getItem('suivi-n1-palanquee'), localStorage.getItem('suivi-n1-moniteur')]), ['abysse', null, null]);
    assert.strictEqual((await base(page)).user, null);
    // Les codes du LPC n'ouvrent pas ce club, pas plus que ceux du club voisin ou celui de la plateforme.
    for (const code of [LPC_ADMIN, LPC_MON, 'corail-admin-1', PF_CODE]) {
      await connexion(page, code);
      await page.waitForFunction(() => { const e = document.querySelector('#k-err'); return e && !document.querySelector('#k-go').disabled; });
      assert.strictEqual(await txt(page, '#k-err'), MAUVAIS);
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
    // Chez le LPC, rien n'a changé. Et rien ne s'est écrit hors des espaces des clubs.
    assert.deepStrictEqual(await cles(page, 'clubs/lpc/'), CHEZ_LPC);
    assert.strictEqual(b.docs['clubs/lpc/eleves/e1'].nom, 'Camille R.');
    assert.deepStrictEqual(Object.keys(b.docs).filter(k => !k.startsWith('clubs/')), []);
    await page.click('#tab-club');
    await page.waitForSelector('#club-save');
    assert.strictEqual(await page.locator('#pf-t').count(), 0, 'seule la plateforme ouvre des clubs');
    assert.strictEqual(await page.inputValue('#c-nom'), 'Abysse Plongée');
    await page.fill('#c-groupe', 'N1 hiver');
    await page.click('#club-save');
    await toastDit(page, /Club mis à jour/);
    await page.waitForTimeout(300);
    assert.deepStrictEqual((await base(page)).docs['clubs/abysse/club/config'], { nom: 'Abysse Plongée', groupe: 'N1 hiver', jours: [], logo: '' });
    assert.strictEqual((await base(page)).docs['clubs/lpc/club/config'].nom, 'LPC');
    // Le nom donné dans les réglages devient celui de la fiche du club, celle que la porte affiche. La date d'ouverture ne bouge pas.
    const ouvertLe = (await base(page)).docs['clubs/abysse'].cree;
    for (const nom of ['Les Plongeurs de Cezembres et Saint-Malo', 'Abysse Plongée']) {
      await page.fill('#c-nom', nom);
      await page.click('#club-save');
      await page.waitForFunction(n => JSON.parse(localStorage.getItem('__fauxfb')).docs['clubs/abysse'].nom === n, nom);
      assert.strictEqual(await txt(page, '#club-nom'), nom);
      // Même un nom long laisse le nom du moniteur entier, à droite, sans déborder de l'écran ni le chevaucher.
      const g = await page.evaluate(() => { const b = document.querySelector('.brand').getBoundingClientRect(), w = document.querySelector('#btn-moniteur').getBoundingClientRect(), c = document.querySelector('#club-nom').getBoundingClientRect();
        return { droite: w.right, large: innerWidth, chevauche: b.right > w.left, lignes: Math.round(c.height / parseFloat(getComputedStyle(document.querySelector('#club-nom')).lineHeight)) }; });
      assert.ok(g.droite <= g.large - 4 && !g.chevauche && g.lignes <= 2, JSON.stringify(g));
      await noOverflow(page);
    }
    const fiche = (await base(page)).docs['clubs/abysse'];
    assert.deepStrictEqual(Object.keys(fiche).sort(), ['cree', 'logo', 'nom']);
    assert.deepStrictEqual([fiche.nom, fiche.cree], ['Abysse Plongée', ouvertLe]);
    assert.match(fiche.logo, /^data:image\//, 'le logo posé par la plateforme reste');
    assert.strictEqual((await base(page)).docs['clubs/lpc'].nom, 'LPC');
    await noOverflow(page);
  });

  await step('l\'assistant d\'un autre club s\'appuie lui aussi sur le MFT, la référence de tous les clubs', async () => {
    await page.goto(srv.url + '/?nav=1#seance');
    await page.waitForSelector('#sea-theme');
    const options = await page.evaluate(() => [...document.querySelectorAll('#sea-theme option')].map(o => o.textContent));
    assert.ok(options.length > 30 && options.includes('Vidage de masque'));
    assert.ok(!options.some(o => /fiche/.test(o)), 'aucune fiche maison');
    await page.selectOption('#sea-theme', 'vdm');
    assert.strictEqual(await page.locator('#sea-mft').count(), 1);
    await page.goto(srv.url + '/');
    await page.waitForSelector('#tab-club');
  });

  await step('étanchéité : l\'administrateur d\'un club n\'atteint ni le LPC, ni le club voisin, ni le registre', async () => {
    const r = await essais(page, [
      ['lpcEleve', 'lire', 'clubs/lpc/eleves/e1'], ['lpcListe', 'lister', 'clubs/lpc/eleves'], ['lpcMoniteurs', 'lister', 'clubs/lpc/moniteurs'], ['lpcReglages', 'lire', 'clubs/lpc/club/config'],
      ['lpcEcrire', 'changer', 'clubs/lpc/eleves/e1', 'nom', 'Pirate'], ['lpcCreer', 'poser', 'clubs/lpc/eleves/e9', { nom: 'Intrus' }], ['lpcSupprimer', 'supprimer', 'clubs/lpc/eleves/e1'], ['lpcNom', 'changer', 'clubs/lpc', 'nom', 'Pirate'],
      ['voisinListe', 'lister', 'clubs/corail/eleves'], ['voisinEcrire', 'poser', 'clubs/corail/eleves/x', { nom: 'Intrus' }], ['voisinNom', 'changer', 'clubs/corail', 'nom', 'Pirate'],
      ['registreListe', 'lister', 'clubs'], ['registreRemplacer', 'poser', 'clubs/abysse', { nom: 'Autre nom' }], ['registreDate', 'changer', 'clubs/abysse', 'cree', '2020-01-01'], ['registreOuvrir', 'poser', 'clubs/pirate', { nom: 'Pirate' }],
      // Le nom d'un club se lit sans être de ce club : il est écrit sur sa porte. Rien d'autre ne se lit.
      ['nomVoisin', 'lire', 'clubs/corail'], ['nomLpc', 'lire', 'clubs/lpc'],
      ['racine', 'lister', 'eleves'], ['racineEcrire', 'poser', 'eleves/x', { nom: 'X' }],
      ['saFiche', 'lire', 'clubs/abysse'], ['sonEleve', 'changer', 'clubs/abysse/eleves/' + nina, 'groupe', 'N1 hiver'],
      // Le logo : une vraie image pour son club, rien d'autre et jamais chez le voisin.
      ['sonLogo', 'changer', 'clubs/abysse', 'logo', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='],
      ['logoPirate', 'changer', 'clubs/abysse', 'logo', 'javascript:alert(1)'], ['voisinLogo', 'changer', 'clubs/corail', 'logo', 'data:image/png;base64,AAAA']
    ]);
    assert.deepStrictEqual(r, { lpcEleve: REFUS, lpcListe: REFUS, lpcMoniteurs: REFUS, lpcReglages: REFUS, lpcEcrire: REFUS, lpcCreer: REFUS, lpcSupprimer: REFUS, lpcNom: REFUS,
      voisinListe: REFUS, voisinEcrire: REFUS, voisinNom: REFUS, registreListe: REFUS, registreRemplacer: REFUS, registreDate: REFUS, registreOuvrir: REFUS,
      nomVoisin: 'ok', nomLpc: 'ok', racine: REFUS, racineEcrire: REFUS, saFiche: 'ok', sonEleve: 'ok', sonLogo: 'ok', logoPirate: REFUS, voisinLogo: REFUS });
    const b = await base(page);
    assert.strictEqual(b.docs['clubs/lpc/eleves/e1'].nom, 'Camille R.');
    assert.strictEqual(b.docs['clubs/lpc'].nom, 'LPC');
    assert.deepStrictEqual(await cles(page, 'clubs/lpc/'), CHEZ_LPC);
    assert.strictEqual(b.docs['clubs/abysse'].nom, 'Abysse Plongée');
    assert.deepStrictEqual(Object.keys(b.docs).filter(k => k.startsWith('clubs/corail/') || k.startsWith('clubs/pirate') || !k.startsWith('clubs/')), []);
  });

  await step('le moniteur du club note ses élèves, sans pouvoir gérer, comme au LPC', async () => {
    await deconnexion(page);
    await porte(page, PORTE('Abysse Plongée'));
    await connexion(page, 'abysse-moniteurs-1');
    await page.waitForSelector('#qui-' + leo, { timeout: 15000 });
    await page.click('#qui-' + leo);
    await page.click('#tab-promo');
    await page.waitForSelector('#row-' + nina);
    assert.strictEqual(await page.locator('#add-eleve').isVisible(), true, 'un moniteur ajoute un élève');
    await page.click('#row-' + nina);
    await page.waitForSelector('#lv-' + nina + '-c1-1');
    await page.click('#lv-' + nina + '-c1-2');
    await toastDit(page, /Enregistré/);
    await page.waitForTimeout(300);
    const b = await base(page);
    assert.strictEqual(b.user.email, 'moniteurs.abysse' + D);
    assert.strictEqual(b.docs['clubs/abysse/eleves/' + nina].comp.c1.n, 2);
    assert.strictEqual(b.docs['clubs/abysse/eleves/' + nina].comp.c1.m, leo);
    assert.deepStrictEqual(await essais(page, [['renommer', 'changer', 'clubs/abysse/eleves/' + nina, 'nom', 'Autre'], ['ajouter', 'poser', 'clubs/abysse/eleves/x', { nom: 'X' }],
      ['moniteur', 'poser', 'clubs/abysse/moniteurs/x', { nom: 'X' }], ['reglages', 'poser', 'clubs/abysse/club/config', { nom: 'X' }], ['nomDuClub', 'changer', 'clubs/abysse', 'nom', 'X'], ['lpc', 'lire', 'clubs/lpc/eleves/e1']]),
      { renommer: REFUS, ajouter: REFUS, moniteur: REFUS, reglages: REFUS, nomDuClub: REFUS, lpc: REFUS });
    await noOverflow(page);
    // Se déconnecter depuis la pastille du moniteur, en haut à droite.
    await page.click('#btn-moniteur');
    await page.waitForSelector('#pk-deco');
    assert.strictEqual(await txt(page, '#pk-deco'), 'Se déconnecter de cet appareil');
    await noOverflow(page);
    await page.click('#pk-deco');
    await page.click('#modal [data-action="confirmer-deconnexion"]');
    await porte(page, PORTE('Abysse Plongée'));
    assert.strictEqual((await base(page)).user, null);
  });

  await step('dans un club tout neuf, le code moniteur ne mène pas à une impasse : l\'écran dit quoi faire et laisse se déconnecter', async () => {
    await page.goto(srv.url + '/?club=corail');
    await porte(page, PORTE('Côrail'));
    await connexion(page, 'corail-moniteurs-1');
    await page.waitForSelector('#deco-porte', { timeout: 15000 });
    assert.strictEqual(await txt(page, 'h1'), 'Qui êtes-vous ?');
    assert.strictEqual(await txt(page, '.sub'), 'Aucun moniteur n\'est encore enregistré. La liste se crée avec le code administrateur du club.');
    assert.strictEqual(await page.locator('#add-mon').isHidden(), true);
    assert.strictEqual(await page.locator('#tabs').isHidden(), true);
    await noOverflow(page);
    await page.click('#deco-porte');
    await page.click('#modal [data-action="confirmer-deconnexion"]');
    await page.waitForSelector('#k-code', { timeout: 15000 });
    await porte(page, PORTE('Côrail'));
    // Avec le code administrateur, on peut s'ajouter. La sortie reste là.
    await connexion(page, 'corail-admin-1');
    await page.waitForSelector('#add-mon', { timeout: 15000 });
    assert.strictEqual(await page.locator('#add-mon').isVisible(), true);
    assert.match(await txt(page, '.sub'), /Commencez par vous ajouter\./);
    assert.strictEqual(await page.locator('#deco-porte').count(), 1);
  });

  await step('une base qui ne répond pas : au bout de dix secondes, l\'écran le dit et laisse recharger ou se déconnecter', async () => {
    await page.goto(srv.url + '/?club=abysse');
    await porte(page, PORTE('Abysse Plongée'));
    await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('__fauxfb')); st.muet = true; localStorage.setItem('__fauxfb', JSON.stringify(st)); });
    await connexion(page, 'abysse-moniteurs-1');
    await page.waitForSelector('.empty', { timeout: 15000 });
    assert.strictEqual(await txt(page, '.empty'), 'Chargement…');
    await page.waitForSelector('#lent', { timeout: 15000 });
    assert.strictEqual(await txt(page, '#lent'), 'Le chargement est long');
    await noOverflow(page);
    await page.evaluate(() => { const st = JSON.parse(localStorage.getItem('__fauxfb')); delete st.muet; localStorage.setItem('__fauxfb', JSON.stringify(st)); });
    await page.click('#lent-deco');
    await page.click('#modal [data-action="confirmer-deconnexion"]');
    await porte(page, PORTE('Abysse Plongée'));
  });

  await step('des comptes sans club ouvert n\'ont accès à rien : la base refuse, et l\'écran le dit', async () => {
    await page.goto(srv.url + '/?club=pirate');
    await porte(page, INCONNU('pirate'));
    assert.strictEqual(await page.locator('#club-nom').isHidden(), true);
    await connexion(page, 'pirate-admin-1');
    await page.waitForFunction(() => { const h = document.querySelector('h1'); return !!h && /La base refuse l'accès/.test(h.textContent); }, null, { timeout: 15000 });
    assert.strictEqual((await base(page)).user.email, 'admin.pirate' + D);
    assert.deepStrictEqual(await essais(page, [['ecrire', 'poser', 'clubs/pirate/eleves/x', { nom: 'X' }], ['reglages', 'poser', 'clubs/pirate/club/config', { nom: 'X' }], ['souvrir', 'poser', 'clubs/pirate', { nom: 'Pirate' }],
      ['lpc', 'lister', 'clubs/lpc/eleves'], ['voisin', 'lister', 'clubs/abysse/eleves']]), { ecrire: REFUS, reglages: REFUS, souvrir: REFUS, lpc: REFUS, voisin: REFUS });
    assert.deepStrictEqual((await cles(page, 'clubs/pirate')), []);
  });

  await step('« Ce n\'est pas votre club ? » oublie le club du lien : à l\'ancienne adresse du LPC on revient chez lui, où rien n\'a changé', async () => {
    await page.click('#deco-panne');
    await page.click('#modal [data-action="confirmer-deconnexion"]');
    await page.waitForSelector('#k-autre', { timeout: 15000 });
    await page.click('#k-autre');
    await porte(page, PORTE('LPC'));
    assert.strictEqual(await page.evaluate(() => localStorage.getItem('monibulle-club')), null);
    await connexion(page, LPC_MON);
    await page.waitForSelector('#qui-m1', { timeout: 15000 });
    await page.click('#qui-m1');
    await page.click('#tab-promo');
    await page.waitForSelector('#row-e1');
    assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.card.el .nm')].map(x => x.textContent)), ['Camille R.']);
    assert.deepStrictEqual([await txt(page, '#club-nom'), await txt(page, '.brand .app')], ['LPC', 'Monibulle']);
    // Le LPC a le même assistant, appuyé sur le MFT.
    await page.goto(srv.url + '/?nav=1#seance');
    await page.waitForSelector('#sea-theme');
    await page.selectOption('#sea-theme', 'vdm');
    assert.strictEqual(await page.locator('#sea-mft').count(), 1);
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
    assert.strictEqual(await txt(p2, '.brand'), 'Monibulle');
    assert.strictEqual(await p2.title(), 'Monibulle, suivi Niveau 1');
    assert.strictEqual(await p2.locator('#k-autre, #k-quel').count(), 0);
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
  });
  await step('sur monibulle.fr, le LPC arrive par son lien, et l\'identifiant « monibulle » mène à l\'espace de la plateforme', async () => {
    // Le lien que suivra l'ancienne adresse du LPC.
    await p2.goto('https://monibulle.fr/?club=lpc');
    await porte(p2, PORTE('LPC'));
    await connexion(p2, LPC_MON);
    await p2.waitForSelector('#qui-m1', { timeout: 15000 });
    await p2.waitForFunction(() => document.querySelector('#club-nom').textContent === 'LPC');
    // La page rouverte sans lien : l'appareil se souvient du LPC.
    await p2.goto('https://monibulle.fr/');
    await p2.waitForSelector('#qui-m1', { timeout: 15000 });
    assert.strictEqual(await p2.evaluate(() => localStorage.getItem('monibulle-club')), 'lpc');
    // On oublie ce club, et l'on tape l'identifiant de l'espace de la plateforme.
    await p2.click('#qui-m1');
    await deconnexion(p2);
    await p2.click('#k-autre');
    await p2.waitForSelector('#k-club', { timeout: 15000 });
    await p2.fill('#k-club', 'monibulle');
    await p2.fill('#k-code', LPC_ADMIN);
    await p2.click('#k-go');
    await p2.waitForFunction(() => { const e = document.querySelector('#k-err'); return e && /pas le bon/.test(e.textContent) && !document.querySelector('#k-go').disabled; });
    assert.strictEqual(await txt(p2, '#k-err'), 'Ce code n\'est pas le bon. Vérifiez les majuscules.');
    assert.strictEqual(await p2.inputValue('#k-club'), 'monibulle');
    await p2.fill('#k-code', PF_CODE);
    await p2.click('#k-go');
    await p2.waitForSelector('#pf-t', { timeout: 15000 });
    assert.strictEqual((await base(p2)).user.email, 'plateforme' + D);
    assert.deepStrictEqual(await p2.evaluate(() => [...document.querySelectorAll('#pf-clubs .nm')].map(x => x.textContent)), ['Abysse Plongée', 'LPC']);
    assert.match(await txt(p2, '#club-abysse'), /https:\/\/monibulle\.fr\/\?club=abysse/);
    // La plateforme se déconnecte depuis sa page.
    await p2.click('#deco');
    await p2.click('#modal [data-action="confirmer-deconnexion"]');
    await p2.waitForSelector('#k-code', { timeout: 15000 });
    assert.strictEqual((await base(p2)).user, null);
    await noOverflow(p2);
    assert.deepStrictEqual(errors2, []);
  });
  await ctx2.close();

  await browser.close();
  console.log('\n' + (failures ? failures + ' échec(s), ' + passed + ' réussite(s)' : 'Tout passe, ' + passed + ' contrôles'));
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('ARRÊT', e); process.exit(2); });
