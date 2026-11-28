// Tests du site public (index.html à la racine du dépôt) : la démonstration telle qu'un visiteur la voit sur son téléphone.
// Lancer « python3 build.py » avant, puis « node tests/run-site.cjs ».
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chromium, CHROME, CLOCK, police, serveur } = require('./outils.cjs');

const RACINE = path.join(__dirname, '..');
const SHOTS = path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });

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

(async () => {
  const srv = await serveur(RACINE);
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, timezoneId: 'Europe/Paris', locale: 'fr-FR' });
  ctx.setDefaultTimeout(6000);
  const page = await ctx.newPage();
  await page.addInitScript({ content: CLOCK });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push('console: ' + m.text()); });
  await police(page);

  console.log('Site public, sur téléphone');
  await step('la démonstration démarre tout de suite, sans attendre de plateforme', async () => {
    const t0 = Date.now();
    await page.goto(srv.url + '/');
    await page.waitForSelector('#qui-mseb', { timeout: 2500 });
    assert.ok(Date.now() - t0 < 2500, 'trop long : ' + (Date.now() - t0) + ' ms');
    assert.match(await txt(page, '#banner'), /^Démonstration\. Les élèves sont des exemples et rien n'est enregistré\.$/);
    assert.strictEqual(await page.locator('.big .pick').count(), 3);
    await noOverflow(page);
  });
  await step('l\'en-tête porte ce qu\'il faut pour l\'écran d\'accueil, et reste hors des moteurs de recherche', async () => {
    assert.strictEqual(await page.getAttribute('link[rel="manifest"]', 'href'), 'manifest.webmanifest');
    assert.strictEqual(await page.getAttribute('link[rel="apple-touch-icon"]', 'href'), 'apple-touch-icon.png');
    assert.strictEqual(await page.getAttribute('meta[name="robots"]', 'content'), 'noindex');
    assert.strictEqual(await page.title(), 'Suivi Niveau 1 LPC');
    const m = JSON.parse(fs.readFileSync(path.join(RACINE, 'manifest.webmanifest'), 'utf8'));
    assert.strictEqual(m.display, 'standalone');
    assert.strictEqual(m.start_url, './');
    assert.deepStrictEqual(m.icons.map(i => i.sizes), ['192x192', '512x512']);
    assert.deepStrictEqual(taillePNG('icon-192.png'), [192, 192]);
    assert.deepStrictEqual(taillePNG('icon-512.png'), [512, 512]);
    assert.deepStrictEqual(taillePNG('apple-touch-icon.png'), [180, 180]);
    assert.ok(fs.existsSync(path.join(RACINE, '.nojekyll')));
    // Les fichiers qu'un téléphone va chercher pour l'écran d'accueil répondent bien depuis la page.
    assert.deepStrictEqual(await page.evaluate(() => Promise.all(['manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'].map(f => fetch(f).then(r => r.status)))), [200, 200, 200, 200]);
  });
  await step('une séance complète : nom, élève, mot, compétence, terminé', async () => {
    await page.click('#qui-mseb');
    await page.waitForSelector('#row-ex1');
    assert.strictEqual(await page.locator('.card.el').count(), 4);
    const bAjout = await page.locator('#add-eleve').boundingBox(), bCarte = await page.locator('.card.el').first().boundingBox();
    assert.ok(bAjout.y + bAjout.height <= bCarte.y && bAjout.y < 400, 'le bouton d\'ajout se voit en arrivant');
    await page.screenshot({ path: path.join(SHOTS, 'site-1-eleves.png') });
    await page.click('#row-ex1');
    await page.waitForSelector('#continuer');
    assert.strictEqual((await txt(page, '#edit-eleve')).trim(), 'Modifier');
    await page.screenshot({ path: path.join(SHOTS, 'site-1b-eleve.png') });
    assert.match(await txt(page, '.mot'), /Vendredi 27\/11 avec Paul T\./);
    await page.fill('#note-seance', 'Remontée contrôlée à deux, bien tenue.');
    await page.click('#continuer');
    await page.waitForSelector('.seg');
    assert.match(await txt(page, '#toast'), /Noté \(démonstration, rien n'est enregistré\)/);
    await page.click('#lv-ex1-c9-2'); await settle(page);
    assert.match(await txt(page, '.lead'), /^9 compétences acquises sur 10$/);
    await noOverflow(page);
    await page.click('#termine');
    await page.waitForSelector('#row-ex1');
    assert.match(await txt(page, '#toast'), /Séance de Camille enregistrée/);
    assert.match(await txt(page, '#row-ex1'), /9\/10[\s\S]*Vous avez noté la séance du 27\/11\./);
  });
  await step('la fiche se télécharge comme un fichier ordinaire', async () => {
    await page.click('#row-ex1');
    await page.waitForSelector('#go-fiche');
    await page.click('#go-fiche');
    await page.waitForSelector('#exp-fiche');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#exp-fiche')]);
    assert.strictEqual(dl.suggestedFilename(), 'fiche-n1-camille-r.html');
    const d = await lire(dl);
    assert.ok(d.includes("FICHE DE SUIVI ET D'ÉVALUATION N1") && d.includes('Remontée contrôlée à deux, bien tenue.') && d.includes('Compétence à valider'));
    assert.match(await txt(page, '#toast'), /Fichier prêt/);
  });
  await step('club : les exports marchent, le texte ne parle plus d\'invités', async () => {
    await page.click('a.back'); await page.waitForSelector('#continuer');
    await page.click('a.back'); await page.waitForSelector('#row-ex1');
    await page.click('#tab-club');
    await page.waitForSelector('#exp-csv');
    const t = await txt(page, '#main');
    assert.ok(!/personnes invitées/.test(t));
    assert.match(t, /Un prénom et une initiale suffisent\. Ne notez ni date de naissance ni information médicale\./);
    const [csv] = await Promise.all([page.waitForEvent('download'), page.click('#exp-csv')]);
    assert.match(csv.suggestedFilename(), /^suivi-n1-2026-11-28\.csv$/);
    const lignes = (await lire(csv)).replace(/^﻿/, '').split('\r\n');
    assert.strictEqual(lignes.length, 5);
    assert.match(lignes[1], /^Camille R\..*;9\/10;En formation;/);
    await noOverflow(page);
    await page.screenshot({ path: path.join(SHOTS, 'site-2-club.png'), fullPage: true });
  });
  await step('en rechargeant, la démonstration repart des exemples mais se souvient de qui on est', async () => {
    await page.reload();
    await page.waitForSelector('#club-save', { timeout: 4000 });
    assert.strictEqual(await page.evaluate(() => location.hash), '#club', 'on retrouve l\'écran où l\'on était');
    await page.click('#tab-eleves');
    await page.waitForSelector('#row-ex1');
    assert.strictEqual(await txt(page, '#who-label'), 'Seb');
    assert.match(await txt(page, '#row-ex1'), /8\/10/);
  });
  await step('aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));

  await browser.close();
  await srv.fermer();
  console.log('\n' + (failures ? failures + ' échec(s), ' + passed + ' réussite(s)' : 'Tout passe, ' + passed + ' contrôles'));
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('ARRÊT', e); process.exit(2); });
