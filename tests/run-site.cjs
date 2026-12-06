// Tests du site du club (index.html à la racine du dépôt), tel qu'un moniteur le voit sur son téléphone.
// Lancer « python3 build.py » avant, puis « node tests/run-site.cjs ».
//
// Deux parties, parce que les serveurs de Google ne sont pas joignables pendant les tests :
//   A. le vrai SDK Firebase, réseau coupé. La connexion reçoit des réponses imitées, la base travaille sur l'appareil.
//      C'est ce qui vérifie nos appels au SDK et la tenue des saisies sans réseau.
//   B. une fausse base qui confirme tout de suite (tests/faux-firebase.js), pour les écrans « en ligne » et les pannes.
// Ni l'une ni l'autre ne vérifie les règles d'accès (firestore.rules) : elles ne vivent que chez Google.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chromium, CHROME, NOW, CLOCK, police, serveur } = require('./outils.cjs');

const RACINE = path.join(__dirname, '..');
const SHOTS = path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });
const IDENT = 'moniteurs.lpc@monibulle-app.firebaseapp.com', UID = 'uid-club-test';
const IDENT_ADMIN = 'admin.lpc@monibulle-app.firebaseapp.com';
// Dans la base, le LPC est un club comme les autres : son espace est clubs/lpc/…, et sa fiche clubs/lpc dit qu'il est ouvert.
const LPC = 'clubs/lpc/', FICHE_LPC = { nom: 'LPC', cree: '2026-11-01T10:00:00.000Z' };
const CODE_MON = 'moniteurs-de-test-17';   // le code des moniteurs, inventé lui aussi
const CODE = 'palanquee-de-test-42';   // un code inventé pour les tests, il n'ouvre rien de réel
const VENDOR = 'vendor/firebase-13.4.0/';
const MFT = 'https://api.ffessm.fr/V1/Commissions/ManuelFormationList/Download/b3a9c9a2-63d1-455b-9ea1-e1f451cd639b';

let failures = 0, passed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failures++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 9).join('\n       ')); }
}
const txt = (page, sel) => page.locator(sel).first().innerText();
const settle = page => page.waitForTimeout(190);
const noOverflow = async page => { const w = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]); assert.ok(w[0] <= w[1] + 1, 'défilement horizontal : ' + w[0] + ' > ' + w[1]); };
const lire = async dl => fs.readFileSync(await dl.path(), 'utf8');
const taillePNG = f => { const b = fs.readFileSync(path.join(RACINE, f)); assert.strictEqual(b.toString('ascii', 1, 4), 'PNG'); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const toastDit = (page, re) => page.waitForFunction(s => new RegExp(s).test(document.getElementById('toast').textContent), re.source);
const carte = (page, nom) => page.locator('.card.el', { hasText: nom });

// Les réponses du service de comptes de Google, imitées : le bon code ouvre, tout le reste est refusé.
async function fauxComptes(ctx, essais) {
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const t = Math.floor(NOW.getTime() / 1000);
  const jeton = () => b64({ alg: 'RS256', kid: 'test', typ: 'JWT' }) + '.' + b64({ iss: 'https://securetoken.google.com/monibulle-app', aud: 'monibulle-app', auth_time: t, user_id: UID, sub: UID, iat: t, exp: t + 3600, email: IDENT_ADMIN, email_verified: false, firebase: { identities: { email: [IDENT] }, sign_in_provider: 'password' } }) + '.c2lnbmF0dXJl';
  const json = (r, status, body) => r.fulfill({ status, headers: Object.assign({ 'content-type': 'application/json; charset=UTF-8' }, cors), body: JSON.stringify(body) });
  await ctx.route(/identitytoolkit\.googleapis\.com/, r => {
    const req = r.request(), u = req.url();
    if (req.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    let b = {}; try { b = req.postDataJSON() || {}; } catch (e) {}
    if (/accounts:signInWithPassword/.test(u)) {
      // Le code des tests est celui de l'administrateur : l'appli l'essaie d'abord comme code moniteur, puis comme code administrateur.
      const bon = b.email === IDENT_ADMIN && b.password === CODE;
      essais.push({ email: b.email, bon });
      if (bon) return json(r, 200, { kind: 'identitytoolkit#VerifyPasswordResponse', localId: UID, email: IDENT_ADMIN, displayName: '', idToken: jeton(), registered: true, refreshToken: 'rafraichir-1', expiresIn: '3600' });
      return json(r, 400, { error: { code: 400, message: 'INVALID_LOGIN_CREDENTIALS', errors: [{ message: 'INVALID_LOGIN_CREDENTIALS', domain: 'global', reason: 'invalid' }] } });
    }
    if (/accounts:lookup/.test(u)) return json(r, 200, { kind: 'identitytoolkit#GetAccountInfoResponse', users: [{ localId: UID, email: IDENT_ADMIN, passwordHash: 'x', emailVerified: false, passwordUpdatedAt: NOW.getTime(), providerUserInfo: [{ providerId: 'password', federatedId: IDENT, email: IDENT, rawId: IDENT }], validSince: String(t - 60), lastLoginAt: String(NOW.getTime()), createdAt: String(NOW.getTime() - 86400000), lastRefreshAt: NOW.toISOString() }] });
    return json(r, 404, { error: { code: 404, message: 'NOT_FOUND' } });
  });
  await ctx.route(/securetoken\.googleapis\.com/, r => r.request().method() === 'OPTIONS' ? r.fulfill({ status: 204, headers: cors })
    : json(r, 200, { access_token: jeton(), expires_in: '3600', token_type: 'Bearer', refresh_token: 'rafraichir-1', id_token: jeton(), user_id: UID, project_id: '933811616574' }));
  // La base, elle, est injoignable : c'est le téléphone sans réseau.
  await ctx.route(/firestore\.googleapis\.com|firebaseapp\.com|firebaseinstallations/, r => r.abort());
}
// Le SDK signale lui-même, dans la console, que le réseau manque : c'est attendu ici, ce n'est pas une erreur de l'appli.
const ATTENDU = /Failed to load resource|net::ERR|Could not reach Cloud Firestore backend|WebChannelConnection RPC|@firebase\/firestore:.*(offline|transport errored)/;
function surveiller(page, errors) {
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !ATTENDU.test(m.text())) errors.push('console: ' + m.text()); });
}
async function connexion(page, code) {
  await page.fill('#k-code', code);
  await page.click('#k-go');
}
async function ajouterMoniteur(page, nom, niveau) {
  await page.click('#add-mon');
  await page.fill('#m-nom', nom);
  await page.selectOption('#m-niveau', niveau);
  await page.click('#modal button[type="submit"]');
}
async function ajouterEleve(page, nom) {
  await page.click('#add-eleve');
  await page.fill('#e-nom', nom);
  await page.click('#modal button[type="submit"]');
  await carte(page, nom).waitFor();
}
const idDe = async (page, nom) => (await carte(page, nom).getAttribute('id')).replace(/^row-/, '');

(async () => {
  const srv = await serveur(RACINE);
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const tel = { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, timezoneId: 'Europe/Paris', locale: 'fr-FR', acceptDownloads: true };

  /* ===================== A. Le vrai SDK, réseau coupé ===================== */
  console.log('A. Vrai SDK Firebase, sans réseau');
  const ctx = await browser.newContext(tel);
  ctx.setDefaultTimeout(9000);
  const essais = [];
  await fauxComptes(ctx, essais);
  const page = await ctx.newPage();
  await page.addInitScript({ content: CLOCK });
  // Ce téléphone a déjà reçu la liste du club une fois : sans réseau, il peut donc travailler sur ce qu'il a gardé.
  await page.addInitScript(() => { try { localStorage.setItem('suivi-n1-vu', '1'); } catch (e) {} });
  const errors = [];
  surveiller(page, errors);
  await police(page);
  let seb = '', camille = '';

  await step('le site demande le code du club et ne montre rien d\'autre', async () => {
    await page.goto(srv.url + '/?nav=1');
    await page.waitForSelector('#k-code');
    assert.strictEqual(await txt(page, 'h1'), 'Connexion');
    assert.strictEqual(await page.locator('#tabs').isHidden(), true);
    assert.strictEqual(await page.locator('#btn-moniteur').isHidden(), true);
    assert.strictEqual(await page.locator('#banner').innerText(), '');
    assert.strictEqual(await page.getAttribute('#k-code', 'type'), 'password');
    assert.strictEqual(await page.getAttribute('#k-code', 'autocomplete'), 'current-password');
    assert.strictEqual(await page.inputValue('input[autocomplete="username"]'), IDENT);
    assert.strictEqual(await page.locator('.card.el, .pick').count(), 0);
    await noOverflow(page);
    await page.screenshot({ path: path.join(SHOTS, 'site-0-connexion.png') });
  });
  await step('élèves : sans code, la section des vidéos reste fermée, et l\'écran dit par où entrer', async () => {
    assert.strictEqual((await txt(page, '#k-eleves')).trim(), 'Élève du Niveau 1 ? Entrez ici le code des élèves, donné par votre moniteur.');
    for (const h of ['#lecons', '#videos', '#v-vidage']) {
      await page.evaluate(h => { location.hash = h; }, h);
      await settle(page);
      assert.strictEqual(await txt(page, 'h1'), 'Connexion', h);
      assert.strictEqual(await page.locator('.vid, #film').count(), 0, h);
    }
    await page.evaluate(() => { location.hash = ''; });
    await settle(page);
    await noOverflow(page);
  });
  await step('l\'en-tête porte ce qu\'il faut pour l\'écran d\'accueil, et les fichiers du site répondent', async () => {
    const m0 = JSON.parse(fs.readFileSync(path.join(RACINE, 'manifest.webmanifest'), 'utf8'));
    assert.strictEqual(await page.getAttribute('link[rel="manifest"]', 'href'), 'manifest.webmanifest?v=2');
    assert.strictEqual(await page.getAttribute('link[rel="apple-touch-icon"]', 'href'), 'apple-touch-icon.png?v=2');
    assert.deepStrictEqual(await page.$$eval('link[rel="icon"]', l => l.map(x => x.getAttribute('href'))), ['favicon.svg?v=2', 'icon-192.png?v=2']);
    assert.match(fs.readFileSync(path.join(RACINE, 'favicon.svg'), 'utf8'), /^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" viewBox="0 0 100 100">/);
    assert.strictEqual(await page.getAttribute('meta[name="robots"]', 'content'), 'noindex');
    assert.strictEqual(await page.title(), 'Monibulle, suivi Niveau 1');
    assert.strictEqual(m0.name, 'Monibulle');
    const m = m0;
    assert.strictEqual(m.display, 'standalone');
    assert.strictEqual(m.start_url, './');
    assert.deepStrictEqual(m.icons.map(i => i.sizes), ['192x192', '512x512']);
    assert.deepStrictEqual(taillePNG('icon-192.png'), [192, 192]);
    assert.deepStrictEqual(taillePNG('icon-512.png'), [512, 512]);
    assert.deepStrictEqual(taillePNG('apple-touch-icon.png'), [180, 180]);
    assert.ok(fs.existsSync(path.join(RACINE, '.nojekyll')));
    const fichiers = ['manifest.webmanifest', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', VENDOR + 'firebase-app-compat.js', VENDOR + 'firebase-auth-compat.js', VENDOR + 'firebase-firestore-compat.js'];
    assert.deepStrictEqual(await page.evaluate(fs => Promise.all(fs.map(f => fetch(f).then(r => r.status))), fichiers), fichiers.map(() => 200));
    assert.strictEqual(await page.evaluate(() => firebase.SDK_VERSION), '13.4.0');
  });
  await step('un mauvais code est refusé, avec un message clair, et le code tapé reste là', async () => {
    await connexion(page, 'pas-le-bon');
    await page.waitForSelector('#k-err');
    assert.strictEqual(await txt(page, '#k-err'), 'Ce code n\'est pas le bon pour ce club. Vérifiez les majuscules, et que le lien est bien celui de votre club.');
    assert.strictEqual(await page.inputValue('#k-code'), 'pas-le-bon');
    assert.strictEqual(await page.locator('#k-go').isEnabled(), true);
    assert.strictEqual((await txt(page, '#k-go')).trim(), 'Se connecter');
    assert.deepStrictEqual(essais, [{ email: IDENT, bon: false }, { email: IDENT_ADMIN, bon: false }, { email: IDENT.replace(/^moniteurs\./, 'eleves.'), bon: false }], 'un code est essayé comme code moniteur, puis administrateur, puis élèves');
    await page.check('#k-voir');
    assert.strictEqual(await page.getAttribute('#k-code', 'type'), 'text');
    assert.strictEqual(await page.inputValue('#k-code'), 'pas-le-bon');
    await page.uncheck('#k-voir');
    await page.fill('#k-code', '');
    await page.click('#k-go');
    await page.waitForFunction(() => /Écrivez le code du club\./.test((document.getElementById('k-err') || {}).textContent || ''));
    assert.strictEqual(essais.length, 3, 'un code vide ne part pas chez Google');
  });
  await step('le bon code ouvre l\'appli, qui propose de s\'ajouter comme premier moniteur', async () => {
    await connexion(page, CODE);
    await page.waitForSelector('#add-mon', { timeout: 20000 });
    assert.strictEqual(await txt(page, 'h1'), 'Qui êtes-vous ?');
    assert.match(await txt(page, '.sub'), /Aucun moniteur n'est encore enregistré\. Commencez par vous ajouter\./);
    assert.deepStrictEqual(essais[essais.length - 1], { email: IDENT_ADMIN, bon: true });
    assert.strictEqual(await page.locator('#tabs').isHidden(), true);
  });
  await step('sans réseau, un bandeau le dit', async () => {
    await page.waitForSelector('#hors-ligne', { timeout: 9000 });
    assert.strictEqual(await txt(page, '#hors-ligne'), 'Pas de réseau. Ce qui s\'affiche date de votre dernière connexion.');
  });
  await step('premier lancement : un moniteur, le jour des séances, deux élèves', async () => {
    await ajouterMoniteur(page, 'Seb', 'E1');
    await page.waitForSelector('#add-eleve');
    assert.strictEqual(await txt(page, '#who-label'), 'Seb');
    assert.match(await txt(page, '#main'), /Aucun élève pour l'instant\. Ajoutez le premier\./);
    assert.strictEqual(await page.locator('#tabs').isHidden(), false);
    await page.click('#tab-club');
    await page.waitForSelector('#club-save');
    // Un club tout neuf n'a encore ni nom ni groupe : son administrateur les donne ici.
    assert.deepStrictEqual([await page.inputValue('#c-nom'), await page.inputValue('#c-groupe')], ['', '']);
    await page.fill('#c-nom', 'LPC');
    await page.fill('#c-groupe', 'N1 2026-2027');
    await page.check('#c-j5');
    await page.click('#club-save');
    await toastDit(page, /Club mis à jour/);
    assert.strictEqual(await txt(page, '#club-nom'), 'LPC');
    await page.click('#tab-eleves');
    await ajouterEleve(page, 'Camille R.');
    await ajouterEleve(page, 'Noa B.');
    assert.strictEqual(await page.locator('.card.el').count(), 2);
    assert.strictEqual(await page.locator('.chip-ex').count(), 0, 'aucun exemple dans la vraie base');
    camille = await idDe(page, 'Camille R.');
    await page.waitForFunction(() => /Vos saisies sont gardées sur cet appareil/.test((document.getElementById('hors-ligne') || {}).textContent || ''));
    assert.strictEqual(await txt(page, '#hors-ligne'), 'Pas de réseau. Vos saisies sont gardées sur cet appareil et partiront toutes seules au retour de la connexion.');
    await noOverflow(page);
    await page.screenshot({ path: path.join(SHOTS, 'site-1-eleves.png') });
  });
  await step('une séance complète sans réseau : mot, compétences, terminé', async () => {
    await carte(page, 'Camille R.').click();
    await page.waitForSelector('#continuer');
    assert.match(await txt(page, '.seance h2'), /^Séance du vendredi 27 novembre$/);
    await page.fill('#note-seance', 'Vidage de masque et palmage.');
    await page.click('#continuer');
    await page.waitForSelector('.seg');
    await toastDit(page, /Gardé sur cet appareil\. L'envoi se fera au retour du réseau\./);
    // Le MFT est à portée de main quand on demande de l'aide, et seulement à ce moment-là.
    assert.strictEqual(await page.locator('#aide-mft').count(), 0);
    await page.click('#aide-btn');
    assert.deepStrictEqual(await page.$eval('#aide-mft', a => [a.textContent, a.getAttribute('href'), a.target, a.rel]), ['Voir le détail dans le MFT Niveau 1 de la FFESSM', MFT, '_blank', 'noopener']);
    await noOverflow(page);
    await page.screenshot({ path: path.join(SHOTS, 'site-3-aide-mft.png') });
    await page.click('#aide-btn');
    assert.strictEqual(await page.locator('#aide-mft').count(), 0);
    await page.click('#lv-' + camille + '-c1-1'); await settle(page);
    await page.click('#lv-' + camille + '-c1-2'); await settle(page);
    await page.click('#lv-' + camille + '-c3-1'); await settle(page);
    assert.match(await txt(page, '.lead'), /^1 compétence acquise sur 10$/);
    assert.match(await txt(page, '#comp-c1 .trace'), /^Acquise le 27\/11 avec Seb$/);
    await noOverflow(page);
    await page.click('#termine');
    await carte(page, 'Camille R.').waitFor();
    await toastDit(page, /Séance de Camille enregistrée/);
    assert.match(await carte(page, 'Camille R.').innerText(), /1\/10[\s\S]*Vous avez noté la séance du 27\/11\./);
    // Le mot se corrige : seule la phrase change, le reste de la ligne du journal ne bouge pas.
    await carte(page, 'Camille R.').click();
    await page.waitForSelector('#note-seance');
    assert.strictEqual(await page.inputValue('#note-seance'), 'Vidage de masque et palmage.');
    await page.fill('#note-seance', 'Vidage de masque, palmage, remontée à deux.');
    await page.click('#continuer');
    await page.waitForSelector('.seg');
    await page.click('#termine');
    await carte(page, 'Camille R.').waitFor();
  });
  await step('ce que le SDK a réellement gardé a la bonne forme', async () => {
    const d = await page.evaluate(async () => {
      const db = firebase.firestore(), src = { source: 'cache' };
      const [e, m, c] = await Promise.all([db.collection('clubs/lpc/eleves').get(src), db.collection('clubs/lpc/moniteurs').get(src), db.doc('clubs/lpc/club/config').get(src)]);
      return { eleves: e.docs.map(x => Object.assign({ id: x.id }, x.data())), moniteurs: m.docs.map(x => Object.assign({ id: x.id }, x.data())), club: c.data(), attente: e.metadata.hasPendingWrites };
    });
    assert.strictEqual(d.attente, true, 'les écritures attendent le réseau');
    assert.deepStrictEqual(d.club, { nom: 'LPC', groupe: 'N1 2026-2027', jours: [5], logo: '' });
    assert.strictEqual(d.moniteurs.length, 1);
    seb = d.moniteurs[0].id;
    assert.deepStrictEqual([d.moniteurs[0].nom, d.moniteurs[0].niveau, d.moniteurs[0].actif], ['Seb', 'E1', true]);
    const e = d.eleves.find(x => x.id === camille);
    assert.deepStrictEqual([e.nom, e.groupe, e.debut, e.archive], ['Camille R.', 'N1 2026-2027', '2026-11-27', false]);
    assert.deepStrictEqual(e.comp, { c1: { n: 2, d: '2026-11-27', m: seb }, c3: { n: 1, d: '2026-11-27', m: seb } });
    assert.deepStrictEqual(Object.keys(e.j).sort(), ['20261127_c1_' + seb, '20261127_c3_' + seb, '20261127_note_' + seb]);
    const n = e.j['20261127_note_' + seb];
    assert.deepStrictEqual([n.k, n.d, n.m, n.n, n.uid, n.txt], ['note', '2026-11-27', seb, 0, UID, 'Vidage de masque, palmage, remontée à deux.']);
    const c1 = e.j['20261127_c1_' + seb];
    assert.deepStrictEqual([c1.k, c1.ref, c1.n, c1.d, c1.m], ['comp', 'c1', 2, '2026-11-27', seb]);
    assert.strictEqual(d.eleves.find(x => x.nom === 'Noa B.').j && Object.keys(d.eleves.find(x => x.nom === 'Noa B.').j).length, 0);
  });
  await step('modifier, archiver puis supprimer un élève', async () => {
    await ajouterEleve(page, 'Zoé T.');
    await carte(page, 'Zoé T.').click();
    await page.waitForSelector('#edit-eleve');
    await page.click('#edit-eleve');
    await page.fill('#e-nom', 'Zoé Tr.');
    await page.selectOption('#e-ref', seb);
    await page.click('#modal button[type="submit"]');
    await page.waitForFunction(() => /Zoé Tr\./.test(document.querySelector('h1').textContent));
    await page.click('#edit-eleve');
    await page.click('#modal [data-action="supprimer-eleve"]');
    await page.click('#modal [data-action="confirmer-suppression"]');
    await carte(page, 'Camille R.').waitFor();
    assert.strictEqual(await page.locator('.card.el').count(), 2);
    assert.strictEqual(await page.evaluate(async () => (await firebase.firestore().collection('clubs/lpc/eleves').get({ source: 'cache' })).size), 2);
  });
  await step('la fiche et l\'export se téléchargent comme des fichiers ordinaires', async () => {
    await carte(page, 'Camille R.').click();
    await page.waitForSelector('#go-fiche');
    await page.click('#go-fiche');
    await page.waitForSelector('#exp-fiche');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#exp-fiche')]);
    assert.strictEqual(dl.suggestedFilename(), 'fiche-n1-camille-r.html');
    const d = await lire(dl);
    assert.ok(d.includes("FICHE DE SUIVI ET D'ÉVALUATION N1") && d.includes('Vidage de masque, palmage, remontée à deux.') && d.includes('Compétence à valider'));
    // La barre du bas reste là sur la fiche : on passe au Club sans revenir à la liste.
    assert.strictEqual(await page.locator('#tabs').isVisible(), true);
    assert.strictEqual(await page.getAttribute('#go-fiche', 'aria-current'), 'page');
    await page.click('#tab-club');
    await page.waitForSelector('#exp-csv');
    const [csv] = await Promise.all([page.waitForEvent('download'), page.click('#exp-csv')]);
    assert.match(csv.suggestedFilename(), /^suivi-n1-2026-11-28\.csv$/);
    const lignes = (await lire(csv)).replace(/^﻿/, '').split('\r\n');
    assert.strictEqual(lignes.length, 3);
    assert.match(lignes[1], /^Camille R\.;N1 2026-2027;27\/11\/2026;;Acquise 27\/11\/2026;.*;1\/10;En formation;/);
  });
  await step('club : pas d\'exemples à supprimer, et on ne se déconnecte pas avec des saisies en attente', async () => {
    const t = await txt(page, '#main');
    assert.ok(!/personnes invitées/.test(t) && !/exemples/i.test(t));
    assert.strictEqual(await page.locator('#del-ex').count(), 0);
    assert.deepStrictEqual(await page.$eval('#go-mft', a => [a.textContent, a.getAttribute('href'), a.target, a.rel]), ['Le MFT Niveau 1 de la FFESSM', MFT, '_blank', 'noopener']);
    await page.click('#btn-moniteur');
    await page.click('#pk-deco');
    await toastDit(page, /Des saisies ne sont pas encore parties\. Attendez le retour du réseau avant de vous déconnecter\./);
    assert.strictEqual(await page.locator('#modal .sheet').count(), 0);
    await noOverflow(page);
    await page.screenshot({ path: path.join(SHOTS, 'site-2-club.png'), fullPage: true });
  });
  await step('on ferme, on rouvre : toujours connecté, et rien n\'est perdu', async () => {
    await page.reload();
    await page.waitForSelector('#club-save', { timeout: 20000 });
    assert.strictEqual(await page.evaluate(() => location.hash), '#club', 'on retrouve l\'écran où l\'on était');
    assert.deepStrictEqual([await page.isChecked('#c-j5'), await page.isChecked('#c-j2')], [true, false]);
    await page.click('#tab-eleves');
    await carte(page, 'Camille R.').waitFor();
    assert.strictEqual(await txt(page, '#who-label'), 'Seb');
    assert.strictEqual(await page.locator('.card.el').count(), 2);
    assert.match(await carte(page, 'Camille R.').innerText(), /1\/10[\s\S]*Vous avez noté la séance du 27\/11\./);
    await carte(page, 'Camille R.').click();
    await page.waitForSelector('#note-seance');
    assert.strictEqual(await page.inputValue('#note-seance'), 'Vidage de masque, palmage, remontée à deux.');
    assert.strictEqual(essais.filter(x => x.bon).length, 1, 'le code n\'a été demandé qu\'une fois');
  });
  await step('la palanquée et le tableau avec le vrai SDK : un appui pour deux élèves, un mot commun', async () => {
    const noa = await page.evaluate(async () => (await firebase.firestore().collection('clubs/lpc/eleves').get({ source: 'cache' })).docs.find(d => d.data().nom === 'Noa B.').id);
    assert.strictEqual(await page.locator('#tabs').isVisible(), true, 'la barre reste là dans un élève');
    await page.click('#tab-palanquee');
    await page.waitForSelector('.pal-choix');
    await page.click('#pal-' + camille); await page.click('#pal-' + noa);
    await page.click('#pal-continuer');
    await page.waitForSelector('.pal-comps');
    await page.click('#palt-c2');
    await page.waitForSelector('#palc-c2 .pal-in');
    assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#palc-c2 .seg')[0].querySelectorAll('button')].map(b => b.textContent)), ['Non acquise', 'Partiellement', 'Acquise']);
    await page.click('#tous-c2-2');
    await toastDit(page, /Gardé sur cet appareil\. L'envoi se fera au retour du réseau\./);
    await page.fill('#pal-mot', 'Bon groupe.');
    await page.click('#pal-termine');
    await carte(page, 'Camille R.').waitFor();
    await toastDit(page, /Séance notée pour 2 élèves/);
    const d = await page.evaluate(async () => Object.fromEntries((await firebase.firestore().collection('clubs/lpc/eleves').get({ source: 'cache' })).docs.map(x => [x.id, x.data()])));
    for (const id of [camille, noa]) assert.deepStrictEqual(d[id].comp.c2, { n: 2, d: '2026-11-27', m: seb }, id);
    assert.deepStrictEqual(d[camille].comp.c1, { n: 2, d: '2026-11-27', m: seb }, 'ce qui était acquis ne bouge pas');
    assert.strictEqual(d[camille].j['20261127_note_' + seb].txt, 'Vidage de masque, palmage, remontée à deux.\nBon groupe.');
    assert.strictEqual(d[noa].j['20261127_note_' + seb].txt, 'Bon groupe.');
    assert.deepStrictEqual([d[noa].j['20261127_c2_' + seb].k, d[noa].j['20261127_c2_' + seb].n], ['comp', 2]);
    await page.click('#tab-tableau');
    await page.waitForSelector('.tableau');
    assert.strictEqual(await page.locator('.tableau tbody tr').count(), 2);
    assert.strictEqual((await page.evaluate(() => [...document.querySelectorAll('.tableau tfoot td')].map(x => x.textContent))).join(' '), '1 2 0 0 0 0 0 0 0 0');
    assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.legende li')].map(x => x.textContent.replace(/[✓•]/g, '').trim())), ['Acquise', 'Partiellement', 'Non acquise']);
    await noOverflow(page);
    await page.screenshot({ path: path.join(SHOTS, 'site-4-tableau.png'), fullPage: true });
  });
  await step('se déconnecter efface vraiment ce que le SDK gardait sur l\'appareil', async () => {
    // L'appli refuse de se déconnecter tant que des saisies attendent (voir plus haut). Ici on passe outre, exprès,
    // pour vérifier que la déconnexion du vrai SDK vide bien l'appareil.
    await page.evaluate(() => { const b = document.createElement('button'); b.id = 'test-deco'; b.textContent = 'test'; b.setAttribute('data-action', 'confirmer-deconnexion'); document.querySelector('header .wrap').appendChild(b); });
    await page.click('#test-deco');
    await page.waitForSelector('#k-code', { timeout: 20000 });
    await page.waitForFunction(() => localStorage.getItem('suivi-n1-moniteur') === null);
    await connexion(page, CODE);
    await page.waitForSelector('#add-mon', { timeout: 20000 });
    assert.match(await txt(page, '.sub'), /Aucun moniteur n'est encore enregistré/);
    assert.strictEqual(await page.evaluate(async () => (await firebase.firestore().collection('clubs/lpc/eleves').get({ source: 'cache' })).size), 0);
    assert.strictEqual(essais.filter(x => x.bon).length, 2);
  });
  await step('aucune erreur JavaScript (A)', async () => assert.deepStrictEqual(errors, []));
  await ctx.close();

  // Un téléphone qui n'a encore jamais reçu la liste : sans réseau, il attend, il n'invente pas un club vide.
  const ctx2 = await browser.newContext(tel);
  ctx2.setDefaultTimeout(9000);
  await fauxComptes(ctx2, []);
  const neuf = await ctx2.newPage();
  await neuf.addInitScript({ content: CLOCK });
  const errors2 = [];
  surveiller(neuf, errors2);
  await police(neuf);
  await step('un appareil jamais synchronisé attend le réseau au lieu de proposer un club vide', async () => {
    await neuf.goto(srv.url + '/?nav=1');
    await neuf.waitForSelector('#k-code');
    await connexion(neuf, CODE);
    await neuf.waitForSelector('#attente-reseau', { timeout: 25000 });
    assert.strictEqual(await txt(neuf, '#attente-reseau'), 'Pas de réseau pour l\'instant. La liste arrivera dès que la connexion revient.');
    assert.strictEqual(await neuf.locator('#add-mon').count(), 0);
    assert.strictEqual(await neuf.locator('#tabs').isHidden(), true);
    assert.deepStrictEqual(errors2, []);
  });
  await ctx2.close();

  /* ===================== B. Une base simulée, en ligne ===================== */
  console.log('B. Base simulée, en ligne');
  const FAUX = fs.readFileSync(path.join(__dirname, 'faux-firebase.js'), 'utf8');
  async function fauxSdk(c) {
    await c.route(/vendor\/firebase-[^/]+\/firebase-app-compat\.js/, r => r.fulfill({ contentType: 'text/javascript', body: FAUX }));
    await c.route(/vendor\/firebase-[^/]+\/firebase-(auth|firestore)-compat\.js/, r => r.fulfill({ contentType: 'text/javascript', body: '/* rien, tout est dans le premier fichier */' }));
  }
  const ctx3 = await browser.newContext(tel);
  ctx3.setDefaultTimeout(6000);
  await fauxSdk(ctx3);
  const p = await ctx3.newPage();
  await p.addInitScript({ content: CLOCK });
  await p.addInitScript(code => { try { if (!localStorage.getItem('__fauxfb')) localStorage.setItem('__fauxfb', JSON.stringify({ code: code, user: null, docs: { 'clubs/lpc': { nom: 'LPC', cree: '2026-11-01T10:00:00.000Z' } } })); } catch (e) {} }, CODE);
  const errors3 = [];
  surveiller(p, errors3);
  await police(p);
  const base = () => p.evaluate(() => JSON.parse(localStorage.getItem('__fauxfb')));
  const forcer = fn => p.evaluate(src => { const st = JSON.parse(localStorage.getItem('__fauxfb')); (new Function('st', src))(st); localStorage.setItem('__fauxfb', JSON.stringify(st)); }, fn);
  let noa = '';

  await step('en ligne : connexion, premier moniteur, élève, et chaque saisie est confirmée « Enregistré »', async () => {
    await p.goto(srv.url + '/?nav=1');
    await p.waitForSelector('#k-code');
    await connexion(p, 'faux');
    await p.waitForSelector('#k-err');
    await connexion(p, CODE);
    await p.waitForSelector('#add-mon');
    await ajouterMoniteur(p, 'Claire D.', 'E2');
    await p.waitForSelector('#add-eleve');
    await ajouterEleve(p, 'Noa B.');
    noa = await idDe(p, 'Noa B.');
    await carte(p, 'Noa B.').click();
    await p.waitForSelector('#continuer');
    assert.strictEqual(await p.locator('#ia-note').count(), 1, 'le bouton IA est là, le relais est branché');
    await p.fill('#note-seance', 'Première séance.');
    await p.click('#continuer');
    await p.waitForSelector('.seg');
    await toastDit(p, /^Enregistré$/);
    await p.click('#lv-' + noa + '-c2-2');
    await toastDit(p, /^Enregistré$/);
    await p.waitForTimeout(4600);
    assert.strictEqual(await p.locator('#hors-ligne').count(), 0, 'pas de bandeau quand tout part bien');
    const st = await base();
    const e = st.docs[LPC + 'eleves/' + noa], mid = Object.keys(st.docs).find(k => k.indexOf('clubs/lpc/moniteurs/') === 0).split('/').pop();
    assert.deepStrictEqual(e.comp, { c2: { n: 2, d: '2026-11-28', m: mid } });
    assert.strictEqual(e.j['20261128_note_' + mid].txt, 'Première séance.');
    assert.strictEqual(e.j['20261128_note_' + mid].uid, 'uid-club');
  });
  await step('un seul moniteur dans le club : le deuxième appareil demande quand même qui on est', async () => {
    const q = await ctx3.newPage();
    await q.addInitScript({ content: CLOCK });
    await police(q);
    await q.addInitScript(() => { try { if (!sessionStorage.getItem('une-fois')) { sessionStorage.setItem('une-fois', '1'); localStorage.removeItem('suivi-n1-moniteur'); } } catch (e) {} });
    await q.goto(srv.url + '/?nav=1');
    await q.waitForSelector('.pick');
    assert.strictEqual(await txt(q, 'h1'), 'Qui êtes-vous ?');
    assert.strictEqual(await q.locator('.pick').count(), 1);
    await q.close();
    // L'essai ci-dessus a effacé le choix sur cet appareil : on le refait, comme un moniteur le ferait.
    await p.reload();
    await p.waitForSelector('.pick');
    await p.click('.pick');
    await p.waitForSelector('.seg');   // on retrouve l'écran des compétences de Noa, là où l'on était
  });
  await step('un dossier supprimé depuis un autre appareil : on le dit, sans le recréer', async () => {
    await forcer('delete st.docs["clubs/lpc/eleves/' + noa + '"];');
    await p.click('#lv-' + noa + '-c1-1');
    await toastDit(p, /Ce dossier a été supprimé depuis un autre appareil\./);
    await p.waitForFunction(() => /n'existe pas ou a été supprimé/.test(document.getElementById('main').textContent));
    assert.strictEqual((await base()).docs[LPC + 'eleves/' + noa], undefined);
  });
  await step('se déconnecter : une confirmation, puis retour à l\'écran du code, sans rien garder sur l\'appareil', async () => {
    await p.click('a.back');
    await p.click('#tab-club');
    // La déconnexion n'est plus dans l'onglet Club : elle est derrière le nom du moniteur, en haut à droite.
    await p.waitForSelector('#club-save, #go-mon');
    assert.strictEqual(await p.locator('#deco').count(), 0);
    await p.click('#btn-moniteur');
    await p.click('#pk-deco');
    await p.waitForSelector('#modal [data-action="confirmer-deconnexion"]');
    assert.match(await txt(p, '#modal .sheet'), /Se déconnecter \?[\s\S]*Il faudra retaper le code du club/);
    await p.click('#modal [data-action="confirmer-deconnexion"]');
    await p.waitForSelector('#k-code');
    await p.waitForFunction(() => localStorage.getItem('suivi-n1-moniteur') === null && localStorage.getItem('suivi-n1-vu') === null);
    assert.strictEqual((await base()).user, null);
    assert.strictEqual(await p.inputValue('#k-code'), '');
  });
  await step('la base refuse l\'accès : un écran qui l\'explique, avec de quoi réessayer ou se déconnecter', async () => {
    await forcer('st.refus=true;');
    await connexion(p, CODE);
    await p.waitForSelector('#recharger');
    assert.strictEqual(await txt(p, 'h1'), 'La base refuse l\'accès');
    assert.match(await txt(p, '#main'), /Les règles d'accès de la base ne laissent pas passer ce compte\.[\s\S]*Détail technique, permission-denied\./);
    assert.strictEqual(await p.locator('#tabs').isHidden(), true);
    assert.strictEqual(await p.locator('#deco-panne').count(), 1);
    await forcer('st.refus=false;');
    await p.click('#recharger');
    await p.waitForSelector('#add-mon, .pick');
    await noOverflow(p);
  });
  await step('aucune erreur JavaScript (B)', async () => assert.deepStrictEqual(errors3, []));
  await ctx3.close();

  console.log('C. Mise au propre par le relais Cloudflare (relais imité)');
  // Le vrai relais est remplacé par une imitation : on change son adresse dans la page servie.
  // Deux adresses, comme en vrai : la nouvelle (ia.monibulle.fr) puis l'ancienne en workers.dev, que certains réseaux bloquent.
  const RELAIS = 'https://ia.exemple.test/', RELAIS2 = 'https://relais-ia.exemple.workers.dev/';
  const ctx5 = await browser.newContext(tel);
  ctx5.setDefaultTimeout(6000);
  await fauxSdk(ctx5);
  await ctx5.route(u => { const h = u.href.split('?')[0]; return h === srv.url + '/' || h === srv.url + '/index.html'; }, async r => {
    const corps = fs.readFileSync(path.join(RACINE, 'index.html'), 'utf8');
    assert.ok(corps.includes('const IA_URL="https://ia.monibulle.fr/";'));
    assert.ok(corps.includes('"https://monibulle-ia.seb-pham.workers.dev/"'));
    await r.fulfill({ contentType: 'text/html; charset=utf-8', body: corps.replace(/const IA_URL="[^"]*";/, 'const IA_URL=' + JSON.stringify(RELAIS) + ';').split('"https://monibulle-ia.seb-pham.workers.dev/"').join(JSON.stringify(RELAIS2)) });
  });
  const recus = [];
  let reponse = { status: 200, body: { texte: '[E1] a bien travaillé le poumon-ballast.' } };
  const relais = via => async r => {
    const q = r.request();
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': srv.url, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' } });
    // « bloque » : l'appel n'aboutit pas, comme derrière un filtre réseau. « coupe » : la liaison tombe pendant l'attente.
    if (reponse.bloque === true || reponse.bloque === via) return r.abort();
    if (reponse.coupe) { await new Promise(f => setTimeout(f, 4300)); return r.abort(); }
    recus.push({ via, auth: q.headers()['authorization'], corps: q.postDataJSON() });
    await r.fulfill({ status: reponse.status, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': srv.url }, body: JSON.stringify(reponse.body) });
  };
  await ctx5.route(RELAIS, relais('neuf'));
  await ctx5.route(RELAIS2, relais('ancien'));
  const pi = await ctx5.newPage();
  await pi.addInitScript({ content: CLOCK });
  await pi.addInitScript(code => { try { if (!localStorage.getItem('__fauxfb')) localStorage.setItem('__fauxfb', JSON.stringify({ code: code, user: null, docs: { 'clubs/lpc': { nom: 'LPC', cree: '2026-11-01T10:00:00.000Z' } } })); } catch (e) {} }, CODE);
  const errors5 = [];
  surveiller(pi, errors5);
  await police(pi);
  await step('le bouton envoie la note sans prénom, avec le jeton du club, et pose la réponse', async () => {
    await pi.goto(srv.url + '/?nav=1');
    await pi.waitForSelector('#k-code');
    await connexion(pi, CODE);
    await pi.waitForSelector('#add-mon');
    await ajouterMoniteur(pi, 'Seb', 'E1');
    await pi.waitForSelector('#add-eleve');
    await ajouterEleve(pi, 'Camille R.');
    await carte(pi, 'Camille R.').click();
    await pi.waitForSelector('#ia-note');
    await pi.fill('#note-seance', 'Camille a bien travaillé le poumon balast');
    await pi.click('#ia-note');
    await pi.waitForSelector('#ia-fait');
    assert.strictEqual(await pi.inputValue('#note-seance'), 'Camille a bien travaillé le poumon-ballast.');
    assert.deepStrictEqual(recus, [{ via: 'neuf', auth: 'Bearer jeton-faux-uid-club', corps: { texte: '[E1] a bien travaillé le poumon balast' } }]);
    await pi.click('#ia-garder');
  });
  await step('la part gratuite épuisée, la connexion refusée : on le dit, le texte ne bouge pas', async () => {
    reponse = { status: 429, body: { erreur: 'quota' } };
    await pi.fill('#note-seance', 'palmage a revoir en surface');
    await pi.click('#ia-note');
    await toastDit(pi, /L'IA a assez travaillé pour aujourd'hui\. Réessayez demain, votre texte n'a pas bougé\./);
    assert.strictEqual(await pi.inputValue('#note-seance'), 'palmage a revoir en surface');
    assert.strictEqual(await pi.locator('#ia-note').count(), 1);
    reponse = { status: 502, body: { erreur: 'ia' } };
    await pi.click('#ia-note');
    await toastDit(pi, /La correction par l'IA n'a pas marché\. Votre texte n'a pas bougé\./);
    // Le relais injoignable n'est pas une panne de réseau : le message le dit, pour qu'on cherche au bon endroit.
    reponse = { bloque: true };
    await pi.click('#ia-note');
    await toastDit(pi, /^L'IA ne répond pas depuis ce réseau\. Passez en 4G ou sur un autre wifi, puis réessayez\. Votre texte n'a pas bougé\.$/);
    reponse = { coupe: true };
    await pi.click('#ia-note');
    await toastDit(pi, /^La connexion s'est coupée pendant que l'IA travaillait\. Vérifiez votre réseau et réessayez\. Votre texte n'a pas bougé\.$/);
    await ctx5.setOffline(true);
    await pi.click('#ia-note');
    await toastDit(pi, /^Ce téléphone n'est pas connecté à internet\. Activez le wifi ou les données mobiles, puis réessayez\. Votre texte n'a pas bougé\.$/);
    await ctx5.setOffline(false);
    assert.strictEqual(await pi.inputValue('#note-seance'), 'palmage a revoir en surface');
    reponse = { status: 401, body: { erreur: 'connexion' } };
    await pi.click('#ia-note');
    await toastDit(pi, /La correction par l'IA n'est pas autorisée ici\./);
    assert.strictEqual(await pi.locator('#ia-note').count(), 0, 'le bouton s\'efface');
    assert.strictEqual(await pi.inputValue('#note-seance'), 'palmage a revoir en surface');
  });
  await step('l\'assistant de séance passe par le même relais, et dit quand le relais n\'est pas à jour', async () => {
    recus.length = 0;
    reponse = { status: 200, body: { texte: '## Objectif\n- [E1] vide son masque.\n## Dans l\'eau\n- Masque à moitié rempli (5 min)' } };
    // L'étape d'avant a fini sur une connexion refusée, qui retire l'IA : on rouvre l'appli.
    await pi.reload();
    await pi.waitForSelector('#tab-palanquee');
    await pi.click('#tab-palanquee');
    await pi.waitForSelector('.pal-choix');
    await pi.locator('.pal-el').first().click();
    await pi.click('#pal-continuer');
    await pi.click('#go-seance');
    await pi.waitForSelector('#sea-go');
    await pi.selectOption('#sea-theme', 'vdm');
    await pi.click('#sea-go');
    await pi.waitForSelector('#sea-plan');
    assert.strictEqual(recus.length, 1);
    assert.strictEqual(recus[0].auth, 'Bearer jeton-faux-uid-club');
    assert.deepStrictEqual(Object.keys(recus[0].corps).sort(), ['demande', 'fiche', 'tache']);
    assert.strictEqual(recus[0].corps.tache, 'seance');
    assert.match(recus[0].corps.demande, /^Thème : Vidage de masque \(compétence « Se ventiler » du Niveau 1\)\nBut de la séance : [^\n]+\nLieu : Grand bain, profondeur maximale 2 m\nTemps dans l'eau : 60 minutes\nNiveau du moniteur : E1\nÉlèves : 1\n- \[E1\] : /);
    assert.ok(!/Camille/.test(JSON.stringify(recus[0].corps)));
    // Le cadre réglementaire part en tête de la fiche, que le relais déjà en place transmet telle quelle : pas besoin de le recoller.
    assert.match(recus[0].corps.fiche, /^Cadre réglementaire de cette séance \(Code du sport et manuel fédéral\)\.[^\n]+\n- En piscine ou en fosse de 6 m au plus, le directeur de plongée est au moins E1\./);
    assert.match(recus[0].corps.fiche, /\n\nMFT Niveau 1 de la FFESSM, version de décembre 2025\.[\s\S]*\n\nCompétence « Se ventiler » :\n- Technique : /);
    assert.ok(recus[0].corps.fiche.length <= 6000 && recus[0].corps.demande.length <= 3000, 'dans les limites du relais');
    assert.deepStrictEqual(await pi.evaluate(() => [...document.querySelectorAll('#sea-plan li')].slice(0, 2).map(x => x.textContent)), ['Camille vide son masque.', 'Masque à moitié rempli (5 min)']);
    // Le relais déployé avant l'assistant ne connaît pas cette tâche : il répond 400.
    reponse = { status: 400, body: { erreur: 'texte' } };
    await pi.click('#sea-go');
    await toastDit(pi, /L'assistant de séance n'est pas encore branché sur ce site\./);
    reponse = { bloque: true };
    await pi.click('#sea-go');
    await toastDit(pi, /^L'assistant ne répond pas depuis ce réseau\. Passez en 4G ou sur un autre wifi, puis réessayez\.$/);
    assert.strictEqual(await pi.locator('#sea-plan').count(), 1, 'la proposition d\'avant reste');
    // La nouvelle adresse ne répond pas (le domaine n'est pas encore branché, ou un réseau la refuse) : l'appli passe par l'ancienne.
    const avant = recus.length;
    reponse = { status: 200, body: { texte: 'Échauffement\n- Camille passe par l\'ancienne adresse.\n- Masque à moitié rempli (5 min)' }, bloque: 'neuf' };
    await pi.click('#sea-go');
    await pi.waitForFunction(() => /ancienne adresse/.test((document.querySelector('#sea-plan') || {}).textContent || ''));
    assert.strictEqual(recus.length, avant + 1);
    assert.strictEqual(recus[recus.length - 1].via, 'ancien');
    // Et quand elle répond, c'est elle qui sert.
    reponse = { status: 200, body: { texte: 'Échauffement\n- Inès vide son masque.' } };
    await pi.click('#sea-go');
    await pi.waitForFunction(() => /Inès vide son masque/.test((document.querySelector('#sea-plan') || {}).textContent || ''));
    assert.strictEqual(recus[recus.length - 1].via, 'neuf');
  });
  await step('aucune erreur JavaScript (C)', async () => assert.deepStrictEqual(errors5, []));
  await ctx5.close();

  console.log('D. Nouvelle navigation sur le site (base simulée)');
  const ctx6 = await browser.newContext(tel);
  ctx6.setDefaultTimeout(6000);
  await fauxSdk(ctx6);
  const pn = await ctx6.newPage();
  await pn.addInitScript({ content: CLOCK });
  await pn.addInitScript(code => { try { if (!localStorage.getItem('__fauxfb')) localStorage.setItem('__fauxfb', JSON.stringify({ code: code, user: null, docs: { 'clubs/lpc': { nom: 'LPC', cree: '2026-11-01T10:00:00.000Z' } } })); } catch (e) {} }, CODE);
  const errors6 = [];
  surveiller(pn, errors6);
  await police(pn);
  let cam = '', noa2 = '';
  await step('le site ouvre sur la séance, avec quatre onglets', async () => {
    await pn.goto(srv.url + '/');
    await pn.waitForSelector('#k-code');
    await connexion(pn, CODE);
    await pn.waitForSelector('#add-mon');
    await ajouterMoniteur(pn, 'Seb', 'E1');
    await pn.waitForSelector('#tab-promo');
    assert.deepStrictEqual(await pn.evaluate(() => [...document.querySelectorAll('#tabs .tab')].filter(a => !a.hidden).map(a => a.textContent.trim())), ['Séance', 'Élèves', 'Programmes', 'Leçons', 'Club']);
    assert.strictEqual(await txt(pn, 'h1'), 'Séance');
    assert.match(await txt(pn, '.empty'), /Aucun élève en formation pour l'instant\. Ajoutez-les dans l'onglet Élèves\./);
    await pn.click('#tab-promo');
    await pn.waitForSelector('#add-eleve');
    await ajouterEleve(pn, 'Camille R.');
    await ajouterEleve(pn, 'Noa B.');
    cam = await idDe(pn, 'Camille R.'); noa2 = await idDe(pn, 'Noa B.');
  });
  await step('une soirée complète : palanquée, préparation, débrief, et tout est dans la base', async () => {
    await pn.click('#tab-soir');
    await pn.click('#pal-' + cam); await pn.click('#pal-' + noa2);
    await pn.click('#soir-suite');
    await pn.waitForSelector('.gr-comp');
    await pn.click('#ge-greer');
    await pn.click('#soir-3');
    await pn.waitForSelector('#carte-' + cam);
    await pn.click('#gv-' + cam + '-greer-1');
    await toastDit(pn, /Enregistré/);
    await pn.click('#lv-' + cam + '-c1-2');
    await pn.waitForFunction(id => { const st = JSON.parse(localStorage.getItem('__fauxfb')), e = st.docs['clubs/lpc/eleves/' + id]; return !!(e && e.comp && e.comp.c1); }, cam);
    assert.strictEqual(await pn.locator('#ia-e-' + cam).count(), 1, 'la correction par l\'IA est sur chaque carte');
    await pn.locator('#carte-' + noa2 + ' .etq').nth(1).click();
    await pn.waitForFunction(id => { const e = JSON.parse(localStorage.getItem('__fauxfb')).docs['clubs/lpc/eleves/' + id]; return Object.keys(e.j || {}).some(k => /_note_/.test(k)); }, noa2);
    await pn.waitForTimeout(300);
    // On écrit un mot et on appuie aussitôt sur « Terminer » : quitter le champ enregistre le mot, et l'appui ne doit pas se perdre.
    await pn.fill('#note-' + cam, 'Très bonne séance.');
    await pn.click('#soir-termine');
    await pn.waitForSelector('#row-' + cam);
    await toastDit(pn, /Séance notée pour 2 élèves/);
    await pn.waitForTimeout(400);
    const st = await pn.evaluate(() => JSON.parse(localStorage.getItem('__fauxfb')));
    const mid = Object.keys(st.docs).find(k => k.indexOf('clubs/lpc/moniteurs/') === 0).split('/').pop();
    assert.deepStrictEqual(st.docs[LPC + 'eleves/' + cam].comp, { c1: { n: 2, d: '2026-11-28', m: mid } });
    assert.strictEqual(st.docs[LPC + 'eleves/' + cam].j['20261128_note_' + mid].txt, 'Très bonne séance.');
    const g = st.docs[LPC + 'eleves/' + cam].j['20261128_g-greer_' + mid];
    assert.deepStrictEqual([g.k, g.ref, g.n, g.e, g.d, g.m], ['geste', 'greer', 1, 1, '2026-11-28', mid]);
    assert.strictEqual(st.docs[LPC + 'eleves/' + noa2].j['20261128_note_' + mid].txt, 'Appréhension.');
  });
  await step('un élève sur une page, l\'assistant à portée, le club dans son onglet', async () => {
    await pn.click('#row-' + cam);
    await pn.waitForSelector('#comp-c1');
    assert.strictEqual(await pn.locator('.comps .comp').count(), 10);
    assert.strictEqual(await pn.locator('#noter-eleve').count(), 1);
    assert.strictEqual(await pn.locator('#exp-fiche').count(), 1);
    await pn.click('#tab-soir');
    await pn.click('#soir-2');
    await pn.click('#ge-saut-droit');
    await pn.click('#go-seance');
    await pn.waitForSelector('#sea-go');
    assert.deepStrictEqual(await pn.evaluate(() => [...document.querySelectorAll('.sea-themes b')].map(x => x.textContent)), ['Saut droit']);
    assert.strictEqual(await pn.locator('#sea-theme').count(), 0);
    await pn.click('#tab-club');
    await pn.waitForSelector('#go-mon');
    assert.strictEqual(await pn.locator('#go-mon').count(), 1);
    await noOverflow(pn);
  });
  await step('aucune erreur JavaScript (D)', async () => assert.deepStrictEqual(errors6, []));
  await ctx6.close();

  console.log('E. Deux codes : le moniteur note, l\'administrateur gère (base simulée)');
  const ctx7 = await browser.newContext(tel);
  ctx7.setDefaultTimeout(6000);
  await fauxSdk(ctx7);
  const pm = await ctx7.newPage();
  await pm.addInitScript({ content: CLOCK });
  await pm.addInitScript(a => {
    try {
      if (!localStorage.getItem('__fauxfb')) localStorage.setItem('__fauxfb', JSON.stringify({ code: a[0], codeMon: a[1], user: null, docs: {
        'clubs/lpc': { nom: 'LPC', cree: '2026-11-01T10:00:00.000Z' },
        'clubs/lpc/moniteurs/m1': { nom: 'Seb', niveau: 'E1', num: '', president: false, actif: true, cree: '2026-11-01T10:00:00.000Z' },
        'clubs/lpc/eleves/e1': { nom: 'Camille R.', groupe: 'N1 2026-2027', debut: '2026-11-06', archive: false, comp: {}, j: {}, cree: '2026-11-01T10:00:00.000Z', maj: '2026-11-01T10:00:00.000Z' },
        'clubs/lpc/club/config': { nom: 'LPC', groupe: 'N1 2026-2027', jour: null } } }));
    } catch (e) {}
  }, [CODE, CODE_MON]);
  const errors7 = [];
  surveiller(pm, errors7);
  await police(pm);
  await step('avec le code moniteur : on note les séances et on peut ajouter un élève, mais on ne gère ni les fiches, ni les moniteurs, ni le club', async () => {
    await pm.goto(srv.url + '/');
    await pm.waitForSelector('#k-code');
    await connexion(pm, CODE_MON);
    await pm.waitForSelector('#qui-m1');
    await pm.click('#qui-m1');
    await pm.waitForSelector('#tab-promo');
    assert.strictEqual(await pm.evaluate(() => document.body.classList.contains('pas-admin')), true);
    await pm.click('#tab-promo');
    await pm.waitForSelector('#row-e1');
    assert.strictEqual(await pm.locator('#add-eleve').isVisible(), true, 'un moniteur ajoute un élève');
    await pm.click('#row-e1');
    await pm.waitForSelector('#comp-c1');
    assert.strictEqual(await pm.locator('#edit-eleve').isHidden(), true, 'pas de modification du dossier');
    // Noter reste possible.
    await pm.click('#lv-e1-c10-2');
    await toastDit(pm, /Enregistré/);
    assert.strictEqual(await pm.locator('#noter-eleve').isVisible(), true);
    await pm.click('#tab-club');
    await pm.waitForSelector('#go-mon');
    assert.match(await txt(pm, '#note-admin'), /^Un moniteur ajoute des élèves\. Pour modifier ou retirer un élève, et pour gérer les moniteurs et les réglages du club, il faut le code administrateur\. Pour l'utiliser, déconnectez-vous puis entrez ce code\.$/);
    assert.strictEqual(await pm.locator('#club-save').isHidden(), true, 'les réglages du club ne se modifient pas');
    assert.strictEqual(await pm.locator('#mode-admin').count(), 0);
    await pm.click('#go-mon');
    await pm.waitForSelector('.team');
    assert.strictEqual(await pm.locator('#add-mon').isHidden(), true);
    assert.strictEqual(await pm.locator('.team button:visible').count(), 0);
    // Même en forçant l'appui sur un bouton caché, rien ne s'ouvre.
    await pm.evaluate(() => document.getElementById('add-mon').click());
    await toastDit(pm, /Réservé à l'administrateur\./);
    assert.strictEqual(await pm.locator('#modal .sheet').count(), 0);
    const st = await pm.evaluate(() => JSON.parse(localStorage.getItem('__fauxfb')));
    assert.strictEqual(st.user.email, IDENT);
    assert.strictEqual(st.docs[LPC + 'eleves/e1'].comp.c10.n, 2);
    await noOverflow(pm);
  });
  await step('une soirée complète avec le code moniteur : la base, qui applique les règles, laisse tout passer', async () => {
    await pm.click('#tab-soir');
    await pm.waitForSelector('#pal-e1');
    await pm.click('#pal-e1');
    await pm.click('#soir-suite');
    await pm.waitForSelector('.gr-comp');
    await pm.click('#ge-greer');
    await pm.click('#soir-3');
    await pm.waitForSelector('#carte-e1');
    await pm.click('#gv-e1-greer-1');
    await toastDit(pm, /Enregistré/);
    await pm.click('#lv-e1-c1-2');
    await pm.waitForFunction(() => { const e = JSON.parse(localStorage.getItem('__fauxfb')).docs['clubs/lpc/eleves/e1']; return !!(e.comp && e.comp.c1 && e.comp.c1.n === 2); });
    await pm.fill('#note-e1', 'Bonne séance.');
    await pm.click('#soir-termine');
    await pm.waitForSelector('#row-e1');
    await toastDit(pm, /Séance notée pour 1 élève/);
    await pm.waitForTimeout(400);
    const e = (await pm.evaluate(() => JSON.parse(localStorage.getItem('__fauxfb')))).docs[LPC + 'eleves/e1'];
    assert.strictEqual(e.j['20261128_g-greer_m1'].n, 1);
    assert.strictEqual(e.j['20261128_note_m1'].txt, 'Bonne séance.');
    assert.strictEqual(e.nom, 'Camille R.');
    assert.strictEqual(await pm.locator('.toast.err').count(), 0, 'aucun refus');
  });
  await step('la base refuse au compte moniteur tout ce qui est réservé, même demandé sans passer par l\'écran', async () => {
    const r = await pm.evaluate(async () => {
      const fs = firebase.firestore(), FP = firebase.firestore.FieldPath, out = {};
      const essai = async (nom, f) => { try { await f(); out[nom] = 'ok'; } catch (e) { out[nom] = e.code; } };
      await essai('renommer', () => fs.doc('clubs/lpc/eleves/e1').update(new FP('nom'), 'Autre nom'));
      await essai('archiver', () => fs.doc('clubs/lpc/eleves/e1').update(new FP('archive'), true, new FP('maj'), 'x'));
      // Un moniteur n'ajoute qu'une fiche neuve : ni incomplète, ni déjà archivée, ni avec des compétences ou un journal remplis d'avance.
      const neuve = { nom: 'Nouveau', groupe: '', formation: 'N1', debut: '2026-11-28', archive: false, comp: {}, j: {}, cree: 'a', maj: 'a' };
      await essai('creer', () => fs.doc('clubs/lpc/eleves/e9').set({ nom: 'Nouveau', comp: {}, j: {} }));
      await essai('creerRempli', () => fs.doc('clubs/lpc/eleves/e9').set(Object.assign({}, neuve, { comp: { c1: { n: 2 } } })));
      await essai('creerArchive', () => fs.doc('clubs/lpc/eleves/e9').set(Object.assign({}, neuve, { archive: true })));
      await essai('creerSansNom', () => fs.doc('clubs/lpc/eleves/e9').set(Object.assign({}, neuve, { nom: '' })));
      await essai('creerAutreChamp', () => fs.doc('clubs/lpc/eleves/e9').set(Object.assign({}, neuve, { admin: true })));
      await essai('supprimer', () => fs.doc('clubs/lpc/eleves/e1').delete());
      await essai('moniteur', () => fs.doc('clubs/lpc/moniteurs/m1').update(new FP('niveau'), 'E4'));
      await essai('ajouterMoniteur', () => fs.doc('clubs/lpc/moniteurs/m9').set({ nom: 'Autre', actif: true }));
      await essai('club', () => fs.doc('clubs/lpc/club/config').set({ nom: 'Autre', groupe: '', jour: null }));
      await essai('noter', () => fs.doc('clubs/lpc/eleves/e1').update(new FP('j', 'essai'), { k: 'note', txt: 'ok' }, new FP('maj'), 'x'));
      return out;
    });
    const refus = 'permission-denied';
    assert.deepStrictEqual(r, { renommer: refus, archiver: refus, creer: refus, creerRempli: refus, creerArchive: refus, creerSansNom: refus, creerAutreChamp: refus, supprimer: refus, moniteur: refus, ajouterMoniteur: refus, club: refus, noter: 'ok' });
    const st = await pm.evaluate(() => JSON.parse(localStorage.getItem('__fauxfb')));
    assert.deepStrictEqual([st.docs[LPC + 'eleves/e1'].nom, st.docs[LPC + 'eleves/e1'].archive, st.docs[LPC + 'moniteurs/m1'].niveau, st.docs[LPC + 'club/config'].nom, Object.keys(st.docs).length], ['Camille R.', false, 'E1', 'LPC', 4]);
  });
  await step('avec le code moniteur, un élève s\'ajoute avec son niveau : la base l\'accepte, et sa fiche reste à l\'administrateur', async () => {
    await pm.click('#tab-promo');
    await pm.waitForSelector('#add-eleve');
    await pm.click('#add-eleve');
    await pm.waitForSelector('#e-niv');
    await pm.fill('#e-nom', 'Léo M.');
    await pm.selectOption('#e-niv', 'N2');
    await pm.click('#modal button[type="submit"]');
    await toastDit(pm, /Élève ajouté/);
    await carte(pm, 'Léo M.').waitFor();
    const leo = await idDe(pm, 'Léo M.');
    await pm.waitForFunction(id => !!JSON.parse(localStorage.getItem('__fauxfb')).docs['clubs/lpc/eleves/' + id], leo);
    const st = await pm.evaluate(() => JSON.parse(localStorage.getItem('__fauxfb')));
    const d = st.docs[LPC + 'eleves/' + leo];
    assert.deepStrictEqual([d.nom, d.niv, d.ref, d.archive, d.formation, Object.keys(d.comp).length, Object.keys(d.j).length], ['Léo M.', 'N2', 'm1', false, 'N1', 0, 0]);
    assert.strictEqual(Object.keys(st.docs).length, 5);
    assert.strictEqual(await pm.locator('.toast.err').count(), 0, 'aucun refus');
    // Sa fiche, elle, ne se modifie pas avec le code moniteur.
    await pm.click('#row-' + leo);
    await pm.waitForSelector('#pl-niv');
    assert.strictEqual(await pm.locator('#edit-eleve').isHidden(), true);
    await noOverflow(pm);
  });
  await step('avec le code administrateur, sur le même appareil : tout est ouvert', async () => {
    await pm.waitForTimeout(700);
    // Le site est ouvert dans un autre onglet : effacer les données gardées n'aboutit jamais. La déconnexion ne doit pas rester en plan.
    await pm.evaluate(() => { const st = JSON.parse(localStorage.getItem('__fauxfb')); st.efface = 'bloque'; localStorage.setItem('__fauxfb', JSON.stringify(st)); });
    await pm.click('#btn-moniteur');
    await pm.click('#pk-deco');
    await pm.waitForSelector('#modal [data-action="confirmer-deconnexion"]');
    await pm.click('#modal [data-action="confirmer-deconnexion"]');
    await pm.waitForSelector('#depart');
    assert.strictEqual(await pm.locator('#k-code').count(), 0, 'pas d\'écran du code avant le rechargement');
    await pm.waitForSelector('#k-code', { timeout: 15000 });
    assert.strictEqual(await pm.evaluate(() => { try { firebase.firestore().collection('eleves').onSnapshot({}, () => {}, () => {}); return 'ouverte'; } catch (e) { return 'fermée'; } }), 'ouverte', 'la page a été rechargée, la base est neuve');
    await connexion(pm, CODE);
    await pm.waitForSelector('#qui-m1, #tab-promo', { timeout: 15000 });
    if (await pm.locator('#qui-m1').count()) await pm.click('#qui-m1');
    await pm.waitForSelector('#tab-promo');
    assert.strictEqual(await pm.evaluate(() => document.body.classList.contains('pas-admin')), false);
    await pm.click('#tab-club');
    await pm.waitForSelector('#mode-admin');
    assert.strictEqual(await pm.locator('#note-admin').isHidden(), true);
    assert.strictEqual(await pm.locator('#club-save').isVisible(), true);
    await pm.click('#tab-promo');
    await ajouterEleve(pm, 'Noa B.');
    assert.strictEqual(await pm.locator('.card.el').count(), 3);
    assert.strictEqual((await pm.evaluate(() => JSON.parse(localStorage.getItem('__fauxfb')))).user.email, IDENT_ADMIN);
  });
  await step('une base restée fermée sur la page : après le code, la page se relance toute seule et s\'ouvre', async () => {
    await pm.waitForTimeout(500);
    await pm.click('#btn-moniteur');
    await pm.click('#pk-deco');
    await pm.click('#modal [data-action="confirmer-deconnexion"]');
    await pm.waitForSelector('#k-code', { timeout: 15000 });
    await pm.evaluate(() => firebase.firestore().terminate());
    await connexion(pm, CODE);
    await pm.waitForSelector('#qui-m1, #tab-promo', { timeout: 15000 });
    if (await pm.locator('#qui-m1').count()) await pm.click('#qui-m1');
    await pm.click('#tab-promo');
    await pm.waitForSelector('#row-e1');
    assert.strictEqual(await pm.locator('.card.el').count(), 3);
  });
  await step('aucune erreur JavaScript (E)', async () => assert.deepStrictEqual(errors7, []));
  await ctx7.close();

  console.log('F. Le site ouvert en http bascule en https');
  const ctx8 = await browser.newContext(tel);
  const ph = await ctx8.newPage();
  const page8 = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  await ctx8.route('http://lpc-moniteurs.fr/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: page8 }));
  await ctx8.route('https://lpc-moniteurs.fr/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: '<!DOCTYPE html><title>https</title><p id="arrive">ok</p>' }));
  await step('ouvert en http, le site repart tout seul en https, à la même page', async () => {
    await ph.goto('http://lpc-moniteurs.fr/?nav=1#seance', { waitUntil: 'commit' });
    await ph.waitForSelector('#arrive');
    assert.strictEqual(ph.url(), 'https://lpc-moniteurs.fr/?nav=1#seance');
  });
  await ctx8.close();

  const ctx4 = await browser.newContext(tel);
  ctx4.setDefaultTimeout(6000);
  await ctx4.route(/vendor\/firebase-/, r => r.abort());
  const sans = await ctx4.newPage();
  await police(sans);
  await step('si les fichiers de l\'appli n\'arrivent pas, on le dit et on propose de réessayer', async () => {
    await sans.goto(srv.url + '/');
    await sans.waitForSelector('#recharger');
    assert.strictEqual(await txt(sans, 'h1'), 'L\'appli n\'a pas pu se charger');
    assert.strictEqual(await sans.locator('#tabs').isHidden(), true);
  });
  await ctx4.close();

  await browser.close();
  await srv.fermer();
  console.log('\n' + (failures ? failures + ' échec(s), ' + passed + ' réussite(s)' : 'Tout passe, ' + passed + ' contrôles'));
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('ARRÊT', e); process.exit(2); });
