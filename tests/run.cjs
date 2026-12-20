// Tests de la page publiée dans Claude (build/artefact.html) : le parcours du moniteur dans Chrome sans écran,
// avec une fausse plateforme (db, user, downloads). Lancer « python3 build.py » avant, puis « node tests/run.cjs ».
// La date vue par la page est décalée pour tomber le samedi 28 novembre 2026, lendemain de la dernière séance des exemples :
// les dates attendues ne dépendent donc pas du jour où les tests tournent. Seule la date est décalée, les minuteries restent
// celles du navigateur (l'horloge simulée de Playwright laissait parfois une page rouverte sans minuteries).
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { chromium, CHROME, serveur } = require('./outils.cjs');

const RACINE = path.join(__dirname, '..');
const PAGE = path.join(RACINE, 'build', 'artefact.html');
let URL_PAGE = '';
const SHOTS = path.join(__dirname, 'shots');
fs.mkdirSync(SHOTS, { recursive: true });
const html = fs.readFileSync(PAGE, 'utf8');
const FONT = fs.readFileSync(path.join(__dirname, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'));

// Exemples : même générateur que la page
const exSrc = html.split('/*EX-BEGIN*/')[1].split('/*EX-END*/')[0];
const ex = new Function(exSrc + '\nreturn exemples();')();
const SEED = {};
ex.eleves.forEach(([id, d]) => { SEED['eleves/' + id] = d; });
ex.moniteurs.forEach(([id, d]) => { SEED['moniteurs/' + id] = d; });
SEED['club/config'] = ex.club;
fs.writeFileSync(path.join(__dirname, 'seed.json'), JSON.stringify(SEED, null, 1));

const MOCK = fs.readFileSync(path.join(__dirname, 'mock.js'), 'utf8');
const NOW = new Date('2026-11-28T12:00:00+01:00');
const CLOCK = '(() => { const off = ' + NOW.getTime() + ' - ' + Date.now() + ', RD = Date; class D extends RD { constructor(...a) { if (a.length) super(...a); else super(RD.now() + off); } static now() { return RD.now() + off; } } window.Date = D; })();';
const TODAY = '2026-11-28', SEANCE = '2026-11-27', S8 = '20261127';
const GRILLE = ["S'équiper et se déséquiper", "Se mettre à l'eau et en sortir", "S'immerger", "Se propulser", "Se ventiler", "S'équilibrer", 'Communiquer', 'Appliquer les conduites de sécurité', 'Respecter le milieu', 'Retourner en surface'];
const GRILLE_FICHE = ["S'équiper et se déséquiper", "Se mettre à l'eau et en sortir", "Évoluer dans l'eau – s'immerger", "Évoluer dans l'eau – se propulser", "Évoluer dans l'eau – se ventiler", "Évoluer dans l'eau – s'équilibrer", 'Communiquer', 'Appliquer les conduites de sécurité', "Respecter le milieu et l'environnement", 'Retourner en surface'];

let failures = 0, passed = 0;
async function step(name, fn) {
  try { await fn(); passed++; console.log('  ok   ' + name); }
  catch (e) { failures++; console.log('  FAIL ' + name + '\n       ' + String(e && e.message || e).split('\n').slice(0, 9).join('\n       ')); }
}
async function open(browser, opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport || { width: 820, height: 1100 }, colorScheme: opts.dark ? 'dark' : 'light', deviceScaleFactor: opts.dsf || 1, timezoneId: 'Europe/Paris', locale: 'fr-FR' });
  ctx.setDefaultTimeout(6000);
  const { page, errors } = await pageIn(ctx, opts);
  return { ctx, page, errors };
}
async function pageIn(ctx, opts = {}) {
  const page = await ctx.newPage();
  await page.addInitScript({ content: CLOCK });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push('console: ' + m.text()); });
  await page.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: "@font-face{font-family:'Archivo';font-style:normal;font-weight:100 900;font-stretch:62% 125%;src:url(https://fonts.gstatic.com/a.woff2) format('woff2');}" }));
  await page.route(/fonts\.gstatic\.com/, r => r.fulfill({ contentType: 'font/woff2', body: FONT }));
  if (opts.mock !== false) {
    await page.addInitScript({ content: 'window.__SEED=' + JSON.stringify(opts.seed === undefined ? SEED : opts.seed) + ';window.__OPT=' + JSON.stringify(opts.opt || {}) + ';' });
    await page.addInitScript({ content: MOCK });
  }
  await page.goto(URL_PAGE + (opts.nav2 ? '' : '?nav=1') + (opts.hash || ''));
  return { page, errors };
}
const docOf = (page, p) => page.evaluate(p => { const v = window.__MOCK.docs.get(p); return v ? JSON.parse(JSON.stringify(v)) : null; }, p);
const keys = (page, pre) => page.evaluate(pre => [...window.__MOCK.docs.keys()].filter(k => k.startsWith(pre)).sort(), pre);
const writes = (page, p) => page.evaluate(p => window.__MOCK.log.filter(l => l[1] === p && l[0] !== 'OVERLAP').length, p);
const settle = page => page.waitForTimeout(190);
const noOverflow = async page => { const w = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]); assert.ok(w[0] <= w[1] + 1, 'défilement horizontal : ' + w[0] + ' > ' + w[1]); };
const txt = (page, sel) => page.locator(sel).first().innerText();
const hash = page => page.evaluate(() => location.hash);
const aller = async (page, h, sel) => { await page.evaluate(h => { location.hash = h; }, h); await page.waitForSelector(sel); };
const shot = (page, n, full) => page.screenshot({ path: path.join(SHOTS, n + '.png'), fullPage: full !== false });
const pick = (o, ks) => { const r = {}; ks.forEach(k => { r[k] = o ? o[k] : undefined; }); return r; };
const LONGWAIT = { timeout: 12000 };

(async () => {
  const srv = await serveur(RACINE);
  URL_PAGE = srv.url + '/build/artefact.html';
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });

  console.log('Démonstration hors plateforme, sur téléphone');
  {
    const { ctx, page, errors } = await open(browser, { mock: false, viewport: { width: 390, height: 780 }, dsf: 2 });
    await step('connexion : on choisit son nom, rien d\'autre à l\'écran', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      assert.strictEqual(await txt(page, 'h1'), 'Qui êtes-vous ?');
      assert.strictEqual(await page.locator('.big .pick').count(), 3);
      assert.match(await txt(page, '#qui-mpaul'), /Paul T\.\s*exemple\s*Moniteur E3/);
      assert.strictEqual(await page.locator('#tabs').isHidden(), true);
      assert.strictEqual(await page.locator('#btn-moniteur').isHidden(), true);
      assert.match(await txt(page, '#banner'), /Démonstration\. Rien n'est enregistré hors de la page publiée\./);
      await noOverflow(page);
      await shot(page, 'phone-1-connexion', false);
      await page.click('#qui-mseb');
      await page.waitForSelector('#row-ex1');
    });
    await step('la liste : une carte par élève, quatre onglets en bas', async () => {
      assert.strictEqual(await txt(page, 'h1'), 'Élèves');
      assert.match(await txt(page, '.sub'), /^Touchez un élève pour noter sa séance\.$/);
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#tabs .tab')].filter(a => !a.hidden).map(a => a.textContent.trim())), ['Élèves', 'Palanquée', 'Tableau', 'Club']);
      assert.strictEqual(await page.locator('#tab-pal-n').isHidden(), true, 'pas de pastille tant qu\'aucune palanquée n\'est choisie');
      assert.strictEqual(await page.locator('.card.el').first().evaluate(c => c.previousElementSibling === null && c.closest('ul').previousElementSibling.className), 'sub', 'la liste suit directement la consigne');
      assert.strictEqual(await page.locator('.card.el').count(), 4);
      assert.match(await txt(page, '#row-ex1'), /Camille R\.\s*exemple\s*8\/10\s*compétences acquises\s*Dernière séance le 27\/11 avec Paul T\./);
      assert.match(await txt(page, '#row-ex2'), /10\/10[\s\S]*Tout est acquis\. Dernière séance le 27\/11 avec Paul T\./);
      assert.match(await txt(page, '#row-ex3'), /4\/10[\s\S]*Dernière séance le 27\/11 avec Claire D\./);
      assert.strictEqual(await page.locator('#tabs').isVisible(), true);
      assert.strictEqual(await page.getAttribute('#tab-eleves', 'aria-current'), 'page');
      assert.strictEqual(await page.getAttribute('#tab-club', 'aria-current'), null);
      assert.strictEqual((await txt(page, '#add-eleve')).trim(), 'Ajouter un élève');
      const bAjout = await page.locator('#add-eleve').boundingBox(), bCarte = await page.locator('.card.el').first().boundingBox();
      assert.ok(bAjout.y + bAjout.height <= bCarte.y, 'le bouton d\'ajout est au-dessus de la liste, visible sans faire défiler');
      assert.match(await txt(page, '#note-ex'), /Les élèves marqués «\u00A0exemple\u00A0» servent à essayer\. Ils se suppriment dans l'onglet Club\./);
      assert.strictEqual(await txt(page, '#who-label'), 'Seb');
      await noOverflow(page);
      await shot(page, 'phone-2-eleves', false);
    });
    await step('étape 1 : ce qu\'a laissé le moniteur d\'avant, puis la séance à noter', async () => {
      await page.click('#row-ex1');
      await page.waitForSelector('#continuer');
      assert.strictEqual(await hash(page), '#e-ex1');
      assert.match(await txt(page, 'h1'), /Camille R\./);
      assert.match(await txt(page, '.lead'), /^8 compétences acquises sur 10$/);
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.steps .step')].map(a => a.textContent + ':' + a.getAttribute('aria-current'))), ['Séance:page', 'Compétences:null', 'Fiche:null']);
      assert.match(await txt(page, '.mot'), /La dernière fois\s*Vendredi 27\/11 avec Paul T\.\s*Bonne aisance en grand bain\. Reprendre la remontée contrôlée avant de valider\.\s*Réagir à un essoufflement partiellement acquis, Sécurité partiellement acquise\./);
      assert.match(await txt(page, '.reste'), /Reste à valider\s*Sécurité\s*, partiellement acquise\s*Retour en surface\s*, partiellement acquise/);
      assert.match(await txt(page, '.seance'), /Séance du vendredi 27 novembre\s*Changer la date/);
      assert.match(await txt(page, '.lbl'), /Qu'avez-vous fait pendant cette séance \?/);
      assert.strictEqual(await page.inputValue('#note-seance'), '');
      assert.match(await txt(page, '.dictee'), /Pour dicter, touchez le micro de votre clavier\./);
      assert.strictEqual(await page.locator('#seance-date').count(), 0, 'la date reste cachée tant qu\'on ne la demande pas');
      assert.strictEqual(await page.locator('#reprendre').count(), 0);
      // La barre du bas reste là dans un élève, l'onglet Élèves allumé, y compris pendant qu'on écrit.
      assert.strictEqual(await page.locator('#tabs').isVisible(), true);
      assert.strictEqual(await page.getAttribute('#tab-eleves', 'aria-current'), 'page');
      await page.focus('#note-seance');
      assert.strictEqual(await page.locator('#tabs').isVisible(), true);
      // En bas de page, le bouton « Continuer » passe au-dessus de la barre, jamais dessous.
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const bBarre = await page.locator('#tabs').boundingBox(), bSuite = await page.locator('#continuer').boundingBox();
      assert.ok(bSuite.y + bSuite.height <= bBarre.y, 'le bouton reste visible au-dessus de la barre : ' + Math.round(bSuite.y + bSuite.height) + ' > ' + Math.round(bBarre.y));
      await page.evaluate(() => window.scrollTo(0, 0));
      assert.strictEqual((await txt(page, '#edit-eleve')).trim(), 'Modifier');
      assert.ok((await page.locator('#edit-eleve').boundingBox()).y < 330, '« Modifier » est en haut, à côté du nom');
      assert.strictEqual(await page.locator('.foot #edit-eleve').count(), 0);
      await noOverflow(page);
      await shot(page, 'phone-3-seance');
    });
    await step('« Continuer » garde le mot et ouvre les compétences', async () => {
      await page.fill('#note-seance', 'Palmage et remontée contrôlée à deux.');
      await page.click('#continuer');
      await page.waitForSelector('.seg');
      assert.strictEqual(await hash(page), '#c-ex1');
      assert.match(await txt(page, '#toast'), /Noté \(démonstration, rien n'est enregistré\)/);
      assert.strictEqual(await page.getAttribute('#step-2', 'aria-current'), 'page');
      assert.strictEqual(await page.locator('#tabs').isVisible(), true);
      assert.strictEqual(await txt(page, 'main h2'), 'Où en est Camille ?');
      assert.match(await txt(page, 'main h2 + .sub'), /Séance du vendredi 27 novembre\. Touchez seulement ce que vous avez travaillé\./);
      assert.strictEqual(await page.locator('.comp').count(), 10);
      assert.strictEqual(await page.locator('.seg button').count(), 30);
      assert.strictEqual(await page.locator('.seg button[aria-pressed="true"]').count(), 10, 'une seule réponse allumée par ligne');
      assert.strictEqual(await page.locator('.desc').count(), 0);
      assert.strictEqual(await page.evaluate(() => window.scrollY), 0);
      await noOverflow(page);
      await shot(page, 'phone-4-competences');
    });
    await step('un appui suffit : la compétence passe à Acquise et le compteur suit', async () => {
      assert.strictEqual(await page.getAttribute('#lv-ex1-c10-1', 'aria-pressed'), 'true');
      await page.click('#lv-ex1-c10-2'); await settle(page);
      assert.strictEqual(await page.getAttribute('#lv-ex1-c10-2', 'aria-pressed'), 'true');
      assert.strictEqual(await page.getAttribute('#lv-ex1-c10-1', 'aria-pressed'), 'false');
      assert.match(await txt(page, '.lead'), /^9 compétences acquises sur 10$/);
      assert.match(await page.getAttribute('#comp-c10', 'class'), /\bs2\b/);
      assert.match(await txt(page, '#comp-c10 .trace'), /Acquise le 27\/11 avec Seb/);
    });
    await step('« Terminé » ramène à la liste et le dit', async () => {
      await page.click('#termine');
      await page.waitForSelector('#row-ex1');
      assert.strictEqual(await hash(page), '#eleves');
      assert.match(await txt(page, '#toast'), /Séance de Camille enregistrée/);
      assert.match(await txt(page, '#row-ex1'), /9\/10[\s\S]*Vous avez noté la séance du 27\/11\.$/);
      assert.match(await page.getAttribute('#row-ex1 .info', 'class'), /\bmoi\b/);
      assert.match(await txt(page, '#row-ex3'), /Dernière séance le 27\/11 avec Claire D\.$/);
      assert.strictEqual(await page.locator('#tabs').isVisible(), true);
    });
    await step('en rouvrant l\'élève, son mot est là et la séance d\'avant reste celle de Paul', async () => {
      await page.click('#row-ex1');
      await page.waitForSelector('#continuer');
      assert.strictEqual(await page.inputValue('#note-seance'), 'Palmage et remontée contrôlée à deux.');
      assert.match(await txt(page, '.mot'), /Vendredi 27\/11 avec Paul T\./);
      assert.match(await txt(page, '.reste'), /Reste à valider\s*Retour en surface\s*, partiellement acquise$/);
    });
    await step('la fiche : la grille du club, puis les séances passées', async () => {
      await page.click('#go-fiche');
      await page.waitForSelector('.grille');
      assert.strictEqual(await hash(page), '#d-ex1');
      assert.match(await txt(page, 'h1'), /^Camille R\./);
      assert.strictEqual(await page.getAttribute('#go-fiche', 'aria-current'), 'page');
      assert.strictEqual(await page.getAttribute('#step-1', 'aria-current'), null);
      assert.match(await txt(page, '#fiche-meta'), /^N1 2026-2027, en formation depuis le 25\/09\/2026$/);
      assert.strictEqual(await page.locator('#tabs').isVisible(), true);
      assert.strictEqual(await page.locator('.grille li').count(), 10);
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.grille b')].map(b => b.textContent)), GRILLE_FICHE);
      assert.match(await txt(page, '.grille li:nth-child(1)'), /Acquise le 02\/10\/2026 avec Paul T\. \(E3\)/);
      assert.match(await txt(page, '.grille li:nth-child(8)'), /Appliquer les conduites de sécurité\s*Acquise le 27\/11\/2026 avec Seb \(E1\)/);
      assert.match(await txt(page, '.grille li:nth-child(10)'), /Retourner en surface\s*Partiellement acquise, vue le 20\/11\/2026 avec Paul T\. \(E3\)/);
      assert.match(await txt(page, 'main'), /Tout doit être acquis avant le 02\/01\/2028, c'est la règle fédérale des 15 mois\./);
      const j1 = await txt(page, '.journal > li:nth-child(1)');
      assert.match(j1, /^Vendredi 27\/11\/2026, Paul T\. et Seb/);
      assert.match(j1, /Bonne aisance en grand bain\. Reprendre la remontée contrôlée avant de valider\. Paul T\./);
      assert.match(j1, /Palmage et remontée contrôlée à deux\. Seb/);
      assert.match(j1, /Sécurité partiellement acquise, Sécurité acquise\./);
      assert.match(await txt(page, '.journal > li:nth-child(2)'), /^Vendredi 20\/11\/2026, Paul T\.\s*Remontée un peu rapide sur les deux derniers mètres\.\s*Perte de palanquée partiellement acquis, Retour en surface partiellement acquise\./);
      assert.strictEqual(await page.locator('#exp-fiche').count(), 0, 'pas de téléchargement hors plateforme');
      await noOverflow(page);
      await shot(page, 'phone-5-fiche');
      await page.click('#step-1');
      await page.waitForSelector('#continuer');
      assert.strictEqual(await hash(page), '#e-ex1');
    });
    await step('depuis un élève, la barre du bas mène partout, et l\'onglet Élèves ramène à la liste', async () => {
      await page.click('#tab-tableau');
      await page.waitForSelector('.tableau');
      await page.click('#tr-ex1 th a');
      await page.waitForSelector('#continuer');
      assert.strictEqual(await hash(page), '#e-ex1');
      await page.click('#tab-eleves');
      await page.waitForSelector('#row-ex1');
      assert.strictEqual(await hash(page), '#eleves');
    });
    await step('moniteurs : dans le Club, la liste et l\'ajout', async () => {
      await page.click('#row-ex1');
      await page.waitForSelector('#continuer');
      await page.click('#tab-club');
      await page.waitForSelector('#go-mon');
      assert.match(await txt(page, '#go-mon'), /^Moniteurs\s*3 moniteurs\. Ajouter, modifier, retirer\.$/);
      await page.click('#go-mon');
      await page.waitForSelector('.team');
      assert.strictEqual(await hash(page), '#moniteurs');
      assert.strictEqual(await page.getAttribute('#tab-club', 'aria-current'), 'page');
      assert.strictEqual((await txt(page, 'a.back')).trim(), 'Club');
      assert.strictEqual(await page.locator('.team li').count(), 3);
      assert.match(await txt(page, '#mon-mseb'), /Seb\s*Moniteur E1, c'est vous\s*Modifier/);
      assert.strictEqual((await txt(page, '#add-mon')).trim(), 'Ajouter un moniteur');
      assert.ok((await page.locator('#add-mon').boundingBox()).y < (await page.locator('.team').boundingBox()).y, 'le bouton d\'ajout est au-dessus de la liste');
      await noOverflow(page);
      await shot(page, 'phone-6-moniteurs', false);
      await page.click('#add-mon');
      await page.waitForSelector('#m-nom');
      await shot(page, 'phone-6b-ajout-moniteur', false);
      await page.fill('#m-nom', 'Léa V.');
      await page.selectOption('#m-niveau', 'E2');
      await page.click('#modal button[type=submit]'); await settle(page);
      assert.strictEqual(await page.locator('.team li').count(), 4);
      assert.match(await txt(page, '.team'), /Léa V\.\s*Moniteur E2/);
      assert.strictEqual(await txt(page, '#who-label'), 'Seb', 'ajouter quelqu\'un ne change pas qui tient l\'appareil');
    });
    await step('club : les réglages, puis l\'aide sur les compétences', async () => {
      await page.click('#tab-club');
      await page.waitForSelector('#club-save');
      assert.strictEqual(await page.getAttribute('#tab-club', 'aria-current'), 'page');
      assert.strictEqual(await page.inputValue('#c-nom'), 'LPC');
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('input[name="jours"]:checked')].map(i => i.id)), ['c-j5']);
      await noOverflow(page);
      await shot(page, 'phone-7-club');
      await page.click('#go-ref');
      await page.waitForSelector('ol.ref');
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('ol.ref h3')].map(h => h.textContent)), GRILLE_FICHE);
      const t = await txt(page, '#main');
      assert.match(t, /Savoir mettre son matériel, vérifier son fonctionnement et signaler une anomalie\./);
      assert.match(t, /Les dix lignes et leur ordre sont ceux de la fiche de suivi que la FFESSM propose à la fin du MFT Niveau 1, version de décembre 2025\./);
      assert.deepStrictEqual(await page.$eval('#ref-mft', a => [a.textContent, /^https:\/\/api\.ffessm\.fr\//.test(a.getAttribute('href')), a.target, a.rel]), ['Ouvrir le MFT Niveau 1 de la FFESSM', true, '_blank', 'noopener']);
      assert.strictEqual(await page.locator('#main a[target="_blank"]').count(), 1, 'un seul lien vers le MFT sur cette page');
      assert.strictEqual(await page.getAttribute('#tab-club', 'aria-current'), 'page');
      await noOverflow(page);
      await page.click('a.back');
      await page.waitForSelector('#club-save');
    });
    await step('aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }

  console.log('Base partagée (fausse plateforme), sur tablette');
  {
    const { ctx, page, errors } = await open(browser, {});
    let zid = '';
    await step('connexion puis liste, sans bandeau', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      assert.strictEqual(await page.locator('.big .pick').count(), 3);
      await page.click('#qui-mseb');
      await page.waitForSelector('#row-ex3');
      assert.strictEqual((await txt(page, '#banner')).trim(), '');
      assert.strictEqual(await txt(page, '#who-label'), 'Seb');
      assert.strictEqual(await page.locator('.card.el').count(), 4);
    });
    await step('étape 1 pour Inès : le mot de Claire, et pas de liste « reste à valider » quand il reste beaucoup', async () => {
      await page.click('#row-ex3');
      await page.waitForSelector('#continuer');
      assert.match(await txt(page, '.mot'), /La dernière fois\s*Vendredi 27\/11 avec Claire D\.\s*Absente le 20\. Refaire le vidage de masque en petit bain avant le grand bain\.\s*Perfectionnement à l'apnée partiellement acquis, Stabilisation au gilet partiellement acquis, Se ventiler partiellement acquise, S'équilibrer partiellement acquise\./);
      assert.strictEqual(await page.locator('.reste').count(), 0);
      assert.strictEqual(await page.locator('.box').count(), 0);
    });
    await step('le mot part avec « Continuer », en une seule écriture', async () => {
      await page.fill('#note-seance', '  Vidage de masque en petit bain.  ');
      await page.click('#continuer');
      await page.waitForSelector('.seg'); await settle(page);
      const e = await docOf(page, 'eleves/ex3');
      assert.deepStrictEqual(pick(e.j[S8 + '_note_mseb'], ['k', 'ref', 'n', 'd', 'm', 'uid', 'txt']), { k: 'note', ref: '', n: 0, d: SEANCE, m: 'mseb', uid: 'u_test', txt: 'Vidage de masque en petit bain.' });
      assert.match(await txt(page, '#toast'), /Enregistré/);
      assert.strictEqual(await writes(page, 'eleves/ex3'), 1);
      assert.strictEqual(await hash(page), '#c-ex3');
    });
    await step('la grille est celle de la fiche du président, dans son ordre et avec ses mots', async () => {
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.comp h3')].map(h => h.textContent)), GRILLE);
      assert.strictEqual(await page.evaluate(() => [...document.querySelectorAll('.comp .num')].map(n => n.textContent).join(' ')), '1 2 3 4 5 6 7 8 9 10');
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#comp-c5 .seg button')].map(b => b.textContent)), ['Non acquise', 'Partiellement', 'Acquise']);
      assert.match(await txt(page, '#comp-c1 .trace'), /Acquise le 16\/10 avec Paul T\./);
      assert.match(await txt(page, '#comp-c5 .trace'), /Vue le 27\/11 avec Claire D\./);
      assert.strictEqual(await page.locator('#comp-c8 .trace').count(), 0);
      assert.strictEqual(await page.getAttribute('#lv-ex3-c8-0', 'aria-pressed'), 'true', 'jamais notée, elle est non acquise');
      await noOverflow(page);
    });
    await step('Acquise : l\'état, la date, le moniteur et l\'historique', async () => {
      await page.click('#lv-ex3-c5-2'); await settle(page);
      const e = await docOf(page, 'eleves/ex3');
      assert.deepStrictEqual(e.comp.c5, { n: 2, d: SEANCE, m: 'mseb' });
      assert.deepStrictEqual(pick(e.j[S8 + '_c5_mseb'], ['k', 'ref', 'n', 'd', 'm']), { k: 'comp', ref: 'c5', n: 2, d: SEANCE, m: 'mseb' });
      assert.strictEqual(e.j[S8 + '_c5_mclaire'].n, 1, 'la note de Claire reste dans l\'historique');
      assert.strictEqual(await page.getAttribute('#lv-ex3-c5-2', 'aria-pressed'), 'true');
      assert.match(await txt(page, '#toast'), /Enregistré/);
      assert.match(await txt(page, '.lead'), /^5 compétences acquises sur 10$/);
      assert.strictEqual(await writes(page, 'eleves/ex3'), 2);
    });
    await step('une compétence déjà acquise garde sa date et son moniteur', async () => {
      await page.click('#lv-ex3-c1-2'); await settle(page);
      assert.match(await txt(page, '#toast'), /Déjà acquise depuis le 16\/10\./);
      const e = await docOf(page, 'eleves/ex3');
      assert.deepStrictEqual(e.comp.c1, { n: 2, d: '2026-10-16', m: 'mpaul' });
      assert.strictEqual(e.j[S8 + '_c1_mseb'], undefined);
      assert.strictEqual(await writes(page, 'eleves/ex3'), 2);
    });
    await step('En cours, revue ce soir : la trace passe au moniteur du soir', async () => {
      assert.deepStrictEqual((await docOf(page, 'eleves/ex3')).comp.c6, { n: 1, d: SEANCE, m: 'mclaire' });
      await page.click('#lv-ex3-c6-1'); await settle(page);
      const e = await docOf(page, 'eleves/ex3');
      assert.deepStrictEqual(e.comp.c6, { n: 1, d: SEANCE, m: 'mseb' });
      assert.match(await txt(page, '#comp-c6 .trace'), /Vue le 27\/11 avec Seb/);
      await page.click('#lv-ex3-c6-1'); await settle(page);
      assert.strictEqual(await writes(page, 'eleves/ex3'), 3, 'retoucher le même bouton n\'écrit rien de plus');
    });
    await step('Non acquise se note, l\'historique en garde la trace', async () => {
      await page.click('#lv-ex3-c6-0'); await settle(page);
      let e = await docOf(page, 'eleves/ex3');
      assert.deepStrictEqual(e.comp.c6, { n: 0, d: SEANCE, m: 'mseb' });
      assert.strictEqual(e.j[S8 + '_c6_mseb'].n, 0);
      assert.strictEqual(await page.getAttribute('#lv-ex3-c6-0', 'aria-pressed'), 'true');
      assert.strictEqual(await page.locator('#comp-c6 .trace').count(), 0);
      await page.click('#lv-ex3-c6-1'); await settle(page);
      e = await docOf(page, 'eleves/ex3');
      assert.deepStrictEqual(e.comp.c6, { n: 1, d: SEANCE, m: 'mseb' });
    });
    await step('« Afficher ce qu\'il faut observer » déplie les précisions du président', async () => {
      assert.strictEqual(await page.locator('.desc').count(), 0);
      await page.click('#aide-btn');
      assert.strictEqual(await page.locator('.desc').count(), 10);
      assert.match(await txt(page, '#comp-c5 .desc'), /Respirer normalement au détendeur, maîtriser les exercices de ventilation et ne jamais bloquer sa respiration à la remontée\./);
      assert.strictEqual((await txt(page, '#aide-btn')).trim(), "Masquer ce qu'il faut observer");
      await noOverflow(page);
      await page.click('#aide-btn');
      assert.strictEqual(await page.locator('.desc').count(), 0);
    });
    await step('séance antidatée : l\'historique se complète, l\'état actuel ne recule pas', async () => {
      await page.click('#step-1');
      await page.waitForSelector('#date-btn');
      await page.click('#date-btn');
      await page.fill('#seance-date', '2026-10-02');
      await page.waitForSelector('#seance-date', { state: 'detached' });
      assert.match(await txt(page, '.seance'), /Séance du vendredi 2 octobre/);
      assert.match(await txt(page, '.last'), /Aucune séance notée avant celle-ci\./);
      assert.strictEqual(await page.inputValue('#note-seance'), '');
      await page.click('#step-2');
      await page.waitForSelector('.seg');
      await page.click('#lv-ex3-c5-1'); await settle(page);
      assert.match(await txt(page, '#toast'), /Une note plus récente existe, du 27\/11\. L'historique est complété, l'état actuel ne change pas\./);
      const e = await docOf(page, 'eleves/ex3');
      assert.deepStrictEqual(e.comp.c5, { n: 2, d: SEANCE, m: 'mseb' });
      assert.strictEqual(e.j['20261002_c5_mseb'].n, 1);
      await page.click('#step-1');
      await page.waitForSelector('#date-btn');
      await page.click('#date-btn');
      await page.fill('#seance-date', SEANCE);
      await page.waitForSelector('#seance-date', { state: 'detached' });
      assert.match(await txt(page, '.seance'), /Séance du vendredi 27 novembre/);
      assert.strictEqual(await page.inputValue('#note-seance'), 'Vidage de masque en petit bain.');
    });
    await step('« Terminé » : retour à la liste, avec l\'élision du prénom', async () => {
      await page.click('#step-2');
      await page.waitForSelector('#termine');
      await page.click('#termine');
      await page.waitForSelector('#row-ex3');
      assert.match(await txt(page, '#toast'), /Séance d'Inès enregistrée/);
      assert.match(await txt(page, '#row-ex3'), /5\/10[\s\S]*Vous avez noté la séance du 27\/11\.$/);
      assert.match(await txt(page, '#row-ex1'), /Dernière séance le 27\/11 avec Paul T\.$/);
    });
    await step('quitter l\'étape 1 sans « Continuer » met quand même le mot à l\'abri', async () => {
      await page.click('#row-ex4');
      await page.waitForSelector('#continuer');
      assert.match(await txt(page, '.box.warn'), /Il reste 36 jours pour tout acquérir, c'est la règle fédérale des 15 mois\./);
      await page.fill('#note-seance', 'Travail du poumon-ballast.');
      // On part par la barre du bas, le chemin le plus courant maintenant qu'elle reste là : le mot part avec.
      await page.click('#tab-tableau');
      await page.waitForSelector('.tableau'); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/ex4')).j[S8 + '_note_mseb'].txt, 'Travail du poumon-ballast.');
      assert.strictEqual(await writes(page, 'eleves/ex4'), 1);
      await page.click('#tab-eleves');
      await page.waitForSelector('#row-ex4');
    });
    await step('l\'appli passe à l\'arrière-plan : le mot est sauvé sans toucher à ce qui s\'écrit', async () => {
      await page.click('#row-ex4');
      await page.waitForSelector('#continuer');
      await page.fill('#note-seance', 'Travail du poumon-ballast. Stabilisation à revoir ');
      await page.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
      await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/ex4')).j[S8 + '_note_mseb'].txt, 'Travail du poumon-ballast. Stabilisation à revoir');
      assert.strictEqual(await page.inputValue('#note-seance'), 'Travail du poumon-ballast. Stabilisation à revoir ', 'le texte en cours ne bouge pas');
      assert.strictEqual(await page.evaluate(() => document.activeElement && document.activeElement.id), 'note-seance');
      await page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
      await page.click('a.back');
      await page.waitForSelector('#row-ex4'); await settle(page);
      assert.strictEqual(await writes(page, 'eleves/ex4'), 2);
    });
    await step('« Reprendre mon mot » propose celui déjà écrit ce soir pour un autre élève', async () => {
      await page.click('#row-ex2');
      await page.waitForSelector('#continuer');
      assert.match(await txt(page, '.box.ok'), /Les 10 compétences sont acquises\. Le président peut valider le Niveau 1\./);
      assert.strictEqual(await page.locator('.reste').count(), 0);
      assert.strictEqual((await txt(page, '#reprendre')).trim(), 'Reprendre mon mot écrit pour Hugo');
      await page.click('#reprendre');
      assert.strictEqual(await page.inputValue('#note-seance'), 'Travail du poumon-ballast. Stabilisation à revoir');
      assert.strictEqual(await page.evaluate(() => document.activeElement && document.activeElement.id), 'note-seance');
      assert.strictEqual(await page.locator('#reprendre').count(), 0);
      await page.click('#continuer');
      await page.waitForSelector('.seg'); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/ex2')).j[S8 + '_note_mseb'].txt, 'Travail du poumon-ballast. Stabilisation à revoir');
      assert.strictEqual(await page.locator('.seg .g2[aria-pressed="true"]').count(), 10);
      await page.click('#termine');
      await page.waitForSelector('#row-ex2');
    });
    await step('ajouter un élève : un prénom, et on reste sur la liste', async () => {
      await page.click('#add-eleve');
      await page.waitForSelector('#e-nom');
      await page.click('#modal button[type=submit]');
      assert.match(await txt(page, '#toast'), /Écrivez le prénom de l'élève\./);
      await page.fill('#e-nom', 'Zoé P.');
      await page.click('#modal button[type=submit]'); await settle(page);
      const ids = (await keys(page, 'eleves/e')).filter(k => !k.startsWith('eleves/ex'));
      assert.strictEqual(ids.length, 1);
      zid = ids[0].split('/')[1];
      const e = await docOf(page, ids[0]);
      assert.deepStrictEqual(pick(e, ['nom', 'groupe', 'debut', 'archive', 'comp', 'j']), { nom: 'Zoé P.', groupe: 'N1 2026-2027', debut: SEANCE, archive: false, comp: {}, j: {} });
      assert.match(await txt(page, '#toast'), /Élève ajouté/);
      assert.strictEqual(await page.locator('#modal .sheet').count(), 0);
      assert.strictEqual(await page.locator('.card.el').count(), 5);
      assert.match(await txt(page, '#row-' + zid), /Zoé P\.\s*0\/10\s*compétences acquises\s*Pas encore de séance notée/);
    });
    await step('nouvel élève : rien avant, et la première séance se note comme les autres', async () => {
      await page.click('#row-' + zid);
      await page.waitForSelector('#continuer');
      assert.match(await txt(page, '.lead'), /^0 compétence acquise sur 10$/);
      assert.match(await txt(page, '.last'), /Aucune séance notée avant celle-ci\./);
      assert.strictEqual(await page.locator('.mot').count(), 0);
      assert.strictEqual(await page.locator('.reste').count(), 0);
      await page.click('#continuer');
      await page.waitForSelector('.seg');
      assert.strictEqual(await writes(page, 'eleves/' + zid), 1, 'sans mot, « Continuer » n\'écrit rien');
      await page.click('#lv-' + zid + '-c1-1'); await settle(page);
      assert.deepStrictEqual((await docOf(page, 'eleves/' + zid)).comp.c1, { n: 1, d: SEANCE, m: 'mseb' });
      await page.click('#step-1');
      await page.waitForSelector('#continuer');
    });
    await step('moniteur référent, comme sur la fiche du président', async () => {
      await page.click('#edit-eleve');
      await page.waitForSelector('#e-ref');
      assert.strictEqual(await page.locator('#e-groupe').count(), 0);
      await page.selectOption('#e-ref', 'mclaire');
      await page.click('#modal button[type=submit]'); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/' + zid)).ref, 'mclaire');
      await page.click('#go-fiche');
      await page.waitForSelector('.grille');
      assert.match(await txt(page, 'h1'), /^Zoé P\./);
      assert.match(await txt(page, '#fiche-meta'), /^N1 2026-2027, en formation depuis le 27\/11\/2026, moniteur référent Claire D\.$/);
      assert.match(await txt(page, '.journal > li:nth-child(1)'), /^Vendredi 27\/11\/2026, Seb\s*S'équiper partiellement acquise\.$/);
    });
    await step('la fiche se télécharge au format de celle du président', async () => {
      await aller(page, '#d-ex1', '.grille li:nth-child(10)');
      assert.match(await txt(page, 'h1'), /^Camille R\./);
      await page.click('#exp-fiche'); await settle(page);
      const saved = await page.evaluate(() => window.__MOCK.saved);
      assert.strictEqual(saved.length, 1);
      assert.strictEqual(saved[0].filename, 'fiche-n1-camille-r.html');
      const d = saved[0].data;
      assert.ok(d.startsWith('<!DOCTYPE html>'));
      ['Club LPC • Formation plongeur Niveau 1', "FICHE DE SUIVI ET D'ÉVALUATION N1", 'Candidat', 'Moniteur référent', 'Compétence à valider', '<th>Acquise</th><th>À travailler</th>', 'Évoluer dans l\'eau – s\'immerger'.replace(/'/g, '&#39;'), 'Suivi par séance', 'Mots des moniteurs', 'Validé le', 'Nom et signature du moniteur', 'Vérification du président', 'tout doit être acquis avant le 02/01/2028']
        .forEach(s => assert.ok(d.includes(s), 'la fiche devrait contenir : ' + s));
      assert.ok(!/Théorie|Pièces|Avis du moniteur/.test(d));
      assert.strictEqual((d.match(/<span class="cb">X<\/span>/g) || []).length, 10, 'huit acquises et deux à travailler, une croix par ligne');
      fs.writeFileSync(path.join(SHOTS, 'fiche-export.html'), d);
      assert.match(await txt(page, '#toast'), /Fichier prêt/);
    });
    await step('archiver puis remettre en formation', async () => {
      await aller(page, '#e-' + zid, '#edit-eleve');
      await page.click('#edit-eleve');
      // Clore la formation : on dit si le Niveau 1 est validé ou non, puis l'élève passe dans les archives.
      await page.click('#clore-btn');
      await page.waitForSelector('#clore-non');
      assert.match(await txt(page, '.clore .hint'), /Validez seulement si elles l'ont été ailleurs/);
      await page.click('#clore-non'); await settle(page);
      const fin = (await docOf(page, 'eleves/' + zid));
      assert.strictEqual(fin.archive, true);
      assert.strictEqual(fin.fin.r, 'non');
      assert.match(await txt(page, '#toast'), /passe dans les archives\.$/);
      await page.click('#tab-eleves'); await page.waitForSelector('#row-ex1'); await settle(page);
      assert.strictEqual(await page.locator('.card.el').count(), 4);
      await page.click('#tab-club');
      await page.waitForSelector('#tog-arch2');
      assert.strictEqual((await txt(page, '#tog-arch2')).trim(), 'Élèves archivés (1)');
      await page.click('#tog-arch2');
      await page.waitForSelector('#row-' + zid);
      assert.strictEqual(await txt(page, 'h1'), 'Élèves archivés');
      assert.strictEqual(await page.locator('#add-eleve').count(), 0);
      await page.click('#row-' + zid);
      await page.waitForSelector('#edit-eleve');
      assert.match(await txt(page, '.lead'), /dossier archivé$/);
      assert.strictEqual(await page.locator('#continuer').count(), 0);
      assert.strictEqual(await page.locator('#note-seance').count(), 0);
      await page.click('#step-2');
      await page.waitForSelector('.seg');
      assert.strictEqual(await page.locator('.seg button[disabled]').count(), 30);
      assert.strictEqual(await page.locator('#termine').count(), 0);
      await page.click('#edit-eleve');
      assert.strictEqual((await txt(page, '[data-action="archiver-eleve"]')).trim(), 'Remettre en formation');
      await page.click('[data-action="archiver-eleve"]');
      await page.waitForSelector('#row-' + zid); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/' + zid)).archive, false);
      assert.strictEqual(await txt(page, 'h1'), 'Élèves');
      assert.strictEqual(await page.locator('.card.el').count(), 5);
    });
    await step('supprimer un élève demande confirmation', async () => {
      await page.click('#row-' + zid);
      await page.waitForSelector('#continuer');
      await page.fill('#note-seance', 'Ce mot ne doit pas recréer la fiche.');
      await page.click('#edit-eleve');
      await page.click('[data-action="supprimer-eleve"]');
      assert.match(await txt(page, '#modal .sheet'), /Supprimer cet élève \?[\s\S]*sans retour possible/);
      assert.ok(await docOf(page, 'eleves/' + zid));
      await page.click('[data-action="confirmer-suppression"]');
      await page.waitForSelector('#row-ex1'); await settle(page);
      assert.strictEqual(await docOf(page, 'eleves/' + zid), null);
      assert.strictEqual(await page.locator('.card.el').count(), 4);
      assert.match(await txt(page, '#toast'), /Élève supprimé/);
      await page.waitForTimeout(700);
      assert.strictEqual(await docOf(page, 'eleves/' + zid), null, 'aucune écriture tardive ne recrée la fiche');
    });
    let lea = '', alain = '';
    await step('moniteurs : ajouter, modifier, retirer', async () => {
      await page.click('#tab-club');
      await page.click('#go-mon');
      await page.waitForSelector('.team');
      await page.click('#add-mon');
      await page.click('#modal button[type=submit]');
      assert.match(await txt(page, '#toast'), /Écrivez le prénom\./);
      await page.fill('#m-nom', 'Léa V.');
      assert.strictEqual(await page.inputValue('#m-niveau'), 'E1');
      await page.selectOption('#m-niveau', 'E2');
      await page.click('#modal button[type=submit]'); await settle(page);
      lea = (await keys(page, 'moniteurs/m')).map(k => k.split('/')[1]).filter(k => !['mseb', 'mclaire', 'mpaul'].includes(k))[0];
      assert.deepStrictEqual(pick(await docOf(page, 'moniteurs/' + lea), ['nom', 'niveau', 'actif', 'president']), { nom: 'Léa V.', niveau: 'E2', actif: true, president: false });
      assert.strictEqual(await page.locator('.team li').count(), 4);
      assert.strictEqual(await txt(page, '#who-label'), 'Seb');
      await page.click('#mon-' + lea + ' button');
      assert.strictEqual(await page.inputValue('#m-nom'), 'Léa V.');
      await page.selectOption('#m-niveau', 'E3');
      await page.click('#modal button[type=submit]'); await settle(page);
      assert.strictEqual((await docOf(page, 'moniteurs/' + lea)).niveau, 'E3');
      assert.match(await txt(page, '#mon-' + lea), /Léa V\.\s*Moniteur E3/);
      await page.click('#mon-' + lea + ' button');
      await page.click('[data-action="retirer-moniteur"]'); await settle(page);
      assert.strictEqual((await docOf(page, 'moniteurs/' + lea)).actif, false);
      assert.strictEqual(await page.locator('.team li').count(), 3);
    });
    await step('quelqu\'un qui n\'est pas moniteur laisse un mot mais ne note pas les compétences', async () => {
      await page.click('#add-mon');
      await page.fill('#m-nom', 'Alain P.');
      await page.selectOption('#m-niveau', '');
      await page.click('#modal button[type=submit]'); await settle(page);
      alain = (await keys(page, 'moniteurs/m')).map(k => k.split('/')[1]).filter(k => !['mseb', 'mclaire', 'mpaul', lea].includes(k))[0];
      assert.match(await txt(page, '#mon-' + alain), /Alain P\.\s*Pas moniteur/);
      await page.click('#btn-moniteur');
      assert.match(await txt(page, '#modal .sheet'), /Qui êtes-vous \?/);
      assert.strictEqual(await page.locator('#modal .pick').count(), 4);
      await page.click('#pk-' + alain);
      assert.strictEqual(await txt(page, '#who-label'), 'Alain P.');
      await aller(page, '#e-ex1', '#continuer');
      assert.strictEqual(await page.inputValue('#note-seance'), '');
      await page.fill('#note-seance', 'Vu avec Camille pour sa licence.');
      await page.click('#continuer');
      await page.waitForSelector('.seg'); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/ex1')).j[S8 + '_note_' + alain].txt, 'Vu avec Camille pour sa licence.');
      await page.click('#lv-ex1-c9-2'); await settle(page);
      assert.match(await txt(page, '#toast'), /Seul un moniteur, E1 ou plus, peut noter une compétence\./);
      assert.strictEqual((await docOf(page, 'eleves/ex1')).comp.c9.n, 1);
      await page.click('#btn-moniteur');
      await page.click('#pk-mseb');
      assert.strictEqual(await txt(page, '#who-label'), 'Seb');
    });
    await step('club : les jours des séances, un ou plusieurs, calent la date proposée sur le dernier d\'entre eux', async () => {
      await aller(page, '#club', '#club-save');
      // Un club qui plonge le mardi et le vendredi : la dernière séance est celle du vendredi.
      await page.check('#c-j2');
      await page.click('#club-save'); await settle(page);
      assert.deepStrictEqual(await docOf(page, 'club/config'), { nom: 'LPC', groupe: 'N1 2026-2027', jours: [2, 5], logo: '' });
      assert.match(await txt(page, '#toast'), /Club mis à jour/);
      // Le logo : une image choisie est réduite à une vignette, enregistrée avec le club, et s'affiche dans l'en-tête.
      assert.strictEqual(await page.isHidden('#club-logo'), true);
      const [choix] = await Promise.all([page.waitForEvent('filechooser'), page.click('#logo-choisir')]);
      await choix.setFiles(path.join(__dirname, 'fixtures', 'logo.png'));
      await page.waitForFunction(() => !document.querySelector('#club-logo').hidden); await settle(page);
      const logo = (await docOf(page, 'club/config')).logo;
      assert.match(logo, /^data:image\/(webp|png);base64,/);
      assert.ok(logo.length < 70000, 'une vignette légère : ' + logo.length);
      const dim = await page.evaluate(() => new Promise(r => { const i = new Image(); i.onload = () => r([i.width, i.height]); i.src = document.querySelector('#club-logo').src; }));
      assert.deepStrictEqual(dim, [192, 192]);
      assert.match(await txt(page, '#toast'), /^Logo enregistré\.$/);
      assert.strictEqual(await page.getAttribute('#c-logo-img', 'src'), logo);
      await page.locator('header').screenshot({ path: path.join(SHOTS, 'logo-entete.png') });
      await page.locator('#logo-club').screenshot({ path: path.join(SHOTS, 'logo-reglage.png') });
      // Le nom changé ensuite ne fait pas perdre le logo.
      await page.click('#club-save'); await settle(page);
      assert.strictEqual((await docOf(page, 'club/config')).logo, logo);
      // Un fichier qui n'est pas une image est refusé avec un mot clair.
      const [choix2] = await Promise.all([page.waitForEvent('filechooser'), page.click('#logo-choisir')]);
      await choix2.setFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('pas une image') });
      await page.waitForFunction(() => /n'est pas une image lisible/.test((document.querySelector('#toast') || {}).textContent || ''));
      assert.strictEqual((await docOf(page, 'club/config')).logo, logo);
      await page.click('#logo-retirer'); await settle(page);
      assert.strictEqual((await docOf(page, 'club/config')).logo, '');
      assert.strictEqual(await page.isHidden('#club-logo'), true);
      assert.match(await txt(page, '#toast'), /^Logo retiré\.$/);
      await aller(page, '#e-ex1', '#continuer');
      assert.match(await txt(page, '.seance'), /Séance du vendredi 27 novembre/);
      // Le mardi seul.
      await aller(page, '#club', '#club-save');
      await page.uncheck('#c-j5');
      await page.click('#club-save'); await settle(page);
      await aller(page, '#e-ex1', '#continuer');
      assert.match(await txt(page, '.seance'), /Séance du mardi 24 novembre/);
      // Le vendredi et le samedi.
      await aller(page, '#club', '#club-save');
      await page.uncheck('#c-j2'); await page.check('#c-j5'); await page.check('#c-j6');
      await noOverflow(page);
      await page.click('#club-save'); await settle(page);
      assert.deepStrictEqual((await docOf(page, 'club/config')).jours, [5, 6]);
      await aller(page, '#e-ex1', '#continuer');
      assert.match(await txt(page, '.seance'), /Séance du samedi 28 novembre/);
      assert.match(await txt(page, '.mot'), /Vendredi 27\/11 avec Paul T\. et Alain P\./);
      await aller(page, '#club', '#club-save');
      await page.uncheck('#c-j6');
      await page.click('#club-save'); await settle(page);
      assert.deepStrictEqual((await docOf(page, 'club/config')).jours, [5]);
      await aller(page, '#e-ex1', '#continuer');
      assert.match(await txt(page, '.seance'), /Séance du vendredi 27 novembre/);
    });
    await step('exports : le suivi en CSV et la sauvegarde complète', async () => {
      await aller(page, '#club', '#exp-csv');
      await page.click('#exp-csv'); await settle(page);
      await page.click('#exp-json'); await settle(page);
      const saved = await page.evaluate(() => window.__MOCK.saved);
      const csv = saved[saved.length - 2], js = saved[saved.length - 1];
      assert.strictEqual(csv.filename, 'suivi-n1-' + TODAY + '.csv');
      assert.strictEqual(csv.data.charCodeAt(0), 0xFEFF);
      const lines = csv.data.slice(1).split('\r\n');
      assert.strictEqual(lines.length, 5);
      lines.forEach(l => assert.strictEqual(l.split(';').length, 17, l));
      assert.match(lines[0], /^Élève;Groupe;Entrée en formation;Moniteur référent;1\. S'équiper et se déséquiper;.*;7\. Communiquer;8\. Appliquer les conduites de sécurité;9\. Respecter le milieu;10\. Retourner en surface;Compétences acquises;État;Échéance des 15 mois$/);
      assert.match(lines[1], /^Camille R\.;N1 2026-2027;25\/09\/2026;;Acquise 02\/10\/2026;.*;Partiellement acquise 20\/11\/2026;8\/10;En formation;02\/01\/2028$/);
      assert.match(lines[4], /^Noa B\..*;10\/10;Tout est acquis;/);
      assert.strictEqual(js.filename, 'sauvegarde-suivi-n1-' + TODAY + '.json');
      const o = JSON.parse(js.data);
      assert.strictEqual(o.eleves.length, 4);
      assert.strictEqual(o.moniteurs.length, 5);
      assert.strictEqual(o.club.nom, 'LPC');
    });
    await step('une autre tablette note en même temps : l\'écran suit', async () => {
      await aller(page, '#c-ex1', '.seg');
      assert.strictEqual(await page.getAttribute('#lv-ex1-c9-1', 'aria-pressed'), 'true');
      await page.evaluate(d => window.__MOCK.remote('eleves/ex1', { comp: { c9: { n: 2, d: d, m: 'mclaire' } } }), SEANCE);
      await settle(page);
      assert.strictEqual(await page.getAttribute('#lv-ex1-c9-2', 'aria-pressed'), 'true');
      assert.match(await txt(page, '#comp-c9 .trace'), /Acquise le 27\/11 avec Claire D\./);
      assert.match(await txt(page, '.lead'), /^9 compétences acquises sur 10$/);
    });
    await step('supprimer les exemples laisse les vrais élèves et les vrais moniteurs', async () => {
      await aller(page, '#eleves', '#add-eleve');
      await page.click('#add-eleve');
      await page.fill('#e-nom', 'Tom A.');
      await page.click('#modal button[type=submit]'); await settle(page);
      await page.click('#tab-club');
      await page.waitForSelector('#del-ex');
      await page.click('#del-ex');
      assert.match(await txt(page, '#modal .sheet'), /Supprimer les exemples \?/);
      await page.click('[data-action="confirmer-exemples"]');
      await page.waitForTimeout(500);
      const es = await keys(page, 'eleves/');
      assert.strictEqual(es.length, 1);
      assert.strictEqual((await docOf(page, es[0])).nom, 'Tom A.');
      assert.deepStrictEqual((await keys(page, 'moniteurs/')).sort(), ['moniteurs/' + alain, 'moniteurs/' + lea, 'moniteurs/mseb'].sort());
      assert.strictEqual(await page.locator('#del-ex').count(), 0);
      await page.click('#tab-eleves');
      await page.waitForSelector('.card.el');
      assert.strictEqual(await page.locator('.card.el').count(), 1);
      assert.strictEqual(await page.locator('.chip-ex').count(), 0);
      assert.strictEqual(await page.locator('#note-ex').count(), 0);
    });
    await step('en rouvrant l\'appli sur le même appareil, tout est encore là', async () => {
      const again = await pageIn(ctx, {});
      await again.page.waitForSelector('.card.el', LONGWAIT);
      assert.strictEqual(await txt(again.page, '#who-label'), 'Seb', 'l\'appareil se souvient du moniteur');
      assert.strictEqual(await again.page.locator('.card.el').count(), 1);
      assert.match(await txt(again.page, '.card.el'), /Tom A\./);
      assert.deepStrictEqual(again.errors, []);
      await again.page.close();
    });
    await step('jamais deux écritures en même temps sur une même fiche', async () => {
      assert.deepStrictEqual(await page.evaluate(() => window.__MOCK.log.filter(l => l[0] === 'OVERLAP')), []);
    });
    await step('aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }

  console.log('Ma palanquée et le tableau du groupe (fausse plateforme), sur téléphone');
  {
    const { ctx, page, errors } = await open(browser, { viewport: { width: 390, height: 780 }, dsf: 2 });
    const palLS = () => page.evaluate(() => JSON.parse(localStorage.getItem('suivi-n1-palanquee')));
    const tags = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].map(x => x.textContent), sel);
    const mini = c => page.evaluate(c => [...document.querySelectorAll('#palt-' + c + ' .mini i')].map(i => i.className), c);
    const toastDit = re => page.waitForFunction(s => new RegExp(s).test(document.getElementById('toast').textContent), re.source);
    const MOT = 'Remontée contrôlée à deux, à reprendre.';
    // Le mot de Seb pour la séance, une fois arrivé dans la base (les écritures partent en parallèle, une par fiche).
    const motEcrit = (id, t) => page.waitForFunction(a => { const d = window.__MOCK.docs.get('eleves/' + a[0]), x = d && d.j && d.j[a[1]]; return !!x && x.txt === a[2]; }, [id, S8 + '_note_mseb', t]);
    await step('la palanquée a son onglet dans la barre du bas', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      await page.click('#qui-mseb');
      await page.waitForSelector('#row-ex1');
      assert.strictEqual(await page.locator('#go-pal').count(), 0, 'plus de carte en tête de liste');
      assert.strictEqual((await txt(page, '#tab-palanquee')).trim(), 'Palanquée');
      await noOverflow(page);
      await shot(page, 'pal-0-liste', false);
    });
    await step('on touche ses élèves, puis on continue', async () => {
      await page.click('#tab-palanquee');
      await page.waitForSelector('.pal-choix');
      assert.strictEqual(await hash(page), '#palanquee');
      assert.strictEqual(await txt(page, 'h1'), 'Ma palanquée');
      assert.strictEqual(await page.locator('#main a.back').count(), 0, 'la palanquée est un endroit de la barre, pas un écran dont on revient');
      assert.strictEqual(await txt(page, '.pal-date .lead'), 'Séance du vendredi 27 novembre');
      assert.strictEqual(await page.locator('#tabs').isVisible(), true);
      assert.strictEqual(await page.getAttribute('#tab-palanquee', 'aria-current'), 'page');
      assert.strictEqual(await page.getAttribute('#tab-eleves', 'aria-current'), null);
      assert.deepStrictEqual(await tags('.pal-el .nm'), ['Camille R.', 'Hugo T.', 'Inès M.', 'Noa B.']);
      assert.match(await txt(page, '#pal-ex1'), /Camille R\.\s*8\/10 acquises/);
      assert.strictEqual(await page.locator('#pal-continuer').isDisabled(), true);
      assert.strictEqual((await txt(page, '#pal-continuer')).trim(), 'Continuer');
      await page.click('#pal-ex1'); await page.click('#pal-ex4'); await page.click('#pal-ex3');
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.pal-el')].map(b => b.getAttribute('aria-pressed'))), ['true', 'true', 'true', 'false']);
      assert.strictEqual((await txt(page, '#pal-continuer')).trim(), 'Continuer avec 3 élèves');
      await page.click('#pal-ex2');
      assert.strictEqual((await txt(page, '#pal-continuer')).trim(), 'Continuer avec 4 élèves');
      await page.click('#pal-ex2');
      assert.strictEqual((await txt(page, '#pal-continuer')).trim(), 'Continuer avec 3 élèves');
      assert.deepStrictEqual(await palLS(), { d: SEANCE, m: 'mseb', ids: ['ex1', 'ex4', 'ex3'] });
      // La pastille de l'onglet rappelle combien d'élèves sont choisis ce soir.
      assert.strictEqual(await txt(page, '#tab-pal-n'), '3');
      assert.strictEqual(await page.locator('#tab-pal-sr').textContent(), ', 3 élèves choisis');
      await noOverflow(page);
      await shot(page, 'pal-1-choix');
      await page.click('#pal-continuer');
      await page.waitForSelector('.pal-comps');
      assert.deepStrictEqual(await tags('.pal-qui .tags li'), ['Camille R.', 'Hugo T.', 'Inès M.']);
      assert.deepStrictEqual(await page.evaluate(() => window.__MOCK.log), [], 'choisir ses élèves n\'écrit rien');
    });
    await step('une compétence dépliée : où en est chacun, un appui par élève', async () => {
      assert.deepStrictEqual(await tags('.pal-t .tt'), GRILLE);
      assert.strictEqual(await page.locator('.pal-in').count(), 0, 'tout est replié au départ');
      assert.deepStrictEqual(await mini('c5'), ['s2', 's2', 's1']);
      await page.click('#palt-c5');
      await page.waitForSelector('#palc-c5 .pal-in');
      assert.strictEqual(await page.getAttribute('#palt-c5', 'aria-expanded'), 'true');
      assert.match(await txt(page, '#palc-c5 .desc'), /^Respirer normalement au détendeur/);
      assert.deepStrictEqual(await tags('#palc-c5 .pal-l h3'), ['Camille R.', 'Hugo T.', 'Inès M.']);
      assert.deepStrictEqual((await tags('#palc-c5 .pal-l .trace')).map(t => t.replace(/ /g, ' ')), ['Acquise le 16/10 avec Paul T.', 'Acquise le 09/10 avec Claire D.', 'Vue le 27/11 avec Claire D.']);
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#pall-ex3 .seg button')].map(b => b.textContent)), ['Non acquise', 'Partiellement', 'Acquise']);
      await page.click('#lv-ex3-c5-2'); await settle(page);
      assert.deepStrictEqual((await docOf(page, 'eleves/ex3')).comp.c5, { n: 2, d: SEANCE, m: 'mseb' });
      assert.match(await txt(page, '#toast'), /Enregistré/);
      assert.deepStrictEqual(await mini('c5'), ['s2', 's2', 's2']);
      assert.strictEqual(await page.getAttribute('#lv-ex3-c5-2', 'aria-pressed'), 'true');
      await page.click('#lv-ex1-c5-2');
      await toastDit(/Déjà acquise depuis le 16\/10\./);
      assert.strictEqual(await writes(page, 'eleves/ex1'), 0);
      await noOverflow(page);
      await shot(page, 'pal-2-competence');
    });
    await step('« Pour toute la palanquée » : un appui pour tous, sans toucher à ce qui est déjà acquis', async () => {
      await page.click('#palt-c9');
      await page.waitForSelector('#palc-c9 .pal-in');
      assert.strictEqual(await page.locator('.pal-in').count(), 1, 'une seule compétence dépliée à la fois');
      assert.deepStrictEqual(await mini('c9'), ['s1', 's0', 's0']);
      await page.click('#tous-c9-1');
      await toastDit(/^Retour en surface, partiellement acquise pour 3 élèves\.$/);
      for (const id of ['ex1', 'ex4', 'ex3']) {
        const e = await docOf(page, 'eleves/' + id);
        assert.deepStrictEqual(e.comp.c9, { n: 1, d: SEANCE, m: 'mseb' }, id);
        assert.deepStrictEqual(pick(e.j[S8 + '_c9_mseb'], ['k', 'ref', 'n', 'd', 'm']), { k: 'comp', ref: 'c9', n: 1, d: SEANCE, m: 'mseb' }, id);
      }
      assert.strictEqual((await docOf(page, 'eleves/ex1')).j['20261120_c9_mpaul'].n, 1, 'la note de Paul du 20 reste dans l\'historique');
      assert.deepStrictEqual(await mini('c9'), ['s1', 's1', 's1']);
      const avant = await page.evaluate(() => window.__MOCK.log.length);
      await page.click('#tous-c9-1');
      await toastDit(/^C'est déjà noté pour ce soir\.$/);
      assert.strictEqual(await page.evaluate(() => window.__MOCK.log.length), avant);
      // Deux l'ont déjà, la troisième la valide ce soir.
      await page.click('#palt-c6');
      await page.waitForSelector('#palc-c6 .pal-in');
      await page.click('#tous-c6-2');
      await toastDit(/^S'équilibrer, acquise pour 1 élève\. 2 élèves l'avaient déjà acquise\.$/);
      assert.deepStrictEqual((await docOf(page, 'eleves/ex3')).comp.c6, { n: 2, d: SEANCE, m: 'mseb' });
      assert.deepStrictEqual((await docOf(page, 'eleves/ex1')).comp.c6, { n: 2, d: '2026-11-13', m: 'mclaire' }, 'Camille garde sa date et son moniteur');
      // Tout le monde l'a déjà : ni seconde validation, ni retour en arrière.
      await page.click('#palt-c1');
      await page.waitForSelector('#palc-c1 .pal-in');
      const avant2 = await page.evaluate(() => window.__MOCK.log.length);
      await page.click('#tous-c1-2');
      await toastDit(/^Toute la palanquée l'a déjà acquise\.$/);
      await page.click('#tous-c1-1');
      await settle(page);
      assert.strictEqual(await page.evaluate(() => window.__MOCK.log.length), avant2);
      assert.strictEqual((await docOf(page, 'eleves/ex1')).comp.c1.n, 2);
      await noOverflow(page);
    });
    await step('le mot commun va sur la fiche de chacun, et « Terminé » le dit', async () => {
      assert.strictEqual(await page.inputValue('#pal-mot'), '');
      await page.fill('#pal-mot', '  ' + MOT + ' ');
      await shot(page, 'pal-3-mot');
      await page.click('#pal-termine');
      await page.waitForSelector('#row-ex1');
      await toastDit(/^Séance notée pour 3 élèves$/);
      for (const id of ['ex1', 'ex4', 'ex3']) {
        await motEcrit(id, MOT);
        const e = await docOf(page, 'eleves/' + id);
        assert.deepStrictEqual(pick(e.j[S8 + '_note_mseb'], ['k', 'ref', 'n', 'd', 'm', 'uid', 'txt']), { k: 'note', ref: '', n: 0, d: SEANCE, m: 'mseb', uid: 'u_test', txt: MOT }, id);
        assert.match(await txt(page, '#row-' + id), /Vous avez noté la séance du 27\/11\./);
      }
      assert.strictEqual((await docOf(page, 'eleves/ex2')).j[S8 + '_note_mseb'], undefined);
      assert.match(await txt(page, '#row-ex2'), /Dernière séance le 27\/11 avec Paul T\./);
      assert.match(await txt(page, '#row-ex3'), /6\/10/);
    });
    await step('on rouvre : la palanquée et son mot sont là, et le mot écrit pour un seul élève n\'est pas écrasé', async () => {
      await page.click('#tab-palanquee');
      await page.waitForSelector('.pal-comps');
      assert.deepStrictEqual(await tags('.pal-qui .tags li'), ['Camille R.', 'Hugo T.', 'Inès M.']);
      assert.strictEqual(await page.inputValue('#pal-mot'), MOT);
      // Le mot commun se corrige : il change sur les trois fiches, sans doublon.
      await page.fill('#pal-mot', MOT + ' Bonne séance.');
      await page.click('#tab-eleves');
      await page.waitForSelector('#row-ex1');
      for (const id of ['ex1', 'ex4', 'ex3']) await motEcrit(id, MOT + ' Bonne séance.');
      // Un mot propre à Camille, écrit sur sa fiche.
      await page.click('#row-ex1');
      await page.waitForSelector('#note-seance');
      assert.strictEqual(await page.inputValue('#note-seance'), MOT + ' Bonne séance.');
      await page.fill('#note-seance', 'Camille bloque encore à trois mètres.');
      await page.click('#continuer');
      await page.waitForSelector('.seg');
      await page.click('#tab-palanquee');
      await page.waitForSelector('#pal-mot');
      assert.strictEqual(await page.inputValue('#pal-mot'), '', 'les mots diffèrent, rien n\'est proposé');
      await page.fill('#pal-mot', 'Prochaine fois, grand bain.');
      await page.click('#pal-termine');
      await page.waitForSelector('#row-ex1');
      await motEcrit('ex1', 'Camille bloque encore à trois mètres.\nProchaine fois, grand bain.');
      await motEcrit('ex3', MOT + ' Bonne séance.\nProchaine fois, grand bain.');
      await motEcrit('ex4', MOT + ' Bonne séance.\nProchaine fois, grand bain.');
    });
    await step('changer les élèves, changer la date : la palanquée suit', async () => {
      await page.reload();
      await page.waitForSelector('#row-ex1', LONGWAIT);
      assert.strictEqual(await txt(page, '#tab-pal-n'), '3', 'la pastille revient avec la palanquée gardée sur l\'appareil');
      await page.click('#tab-palanquee');
      await page.waitForSelector('.pal-comps');
      assert.deepStrictEqual(await tags('.pal-qui .tags li'), ['Camille R.', 'Hugo T.', 'Inès M.'], 'après avoir fermé puis rouvert l\'appli');
      await page.click('#pal-changer');
      await page.waitForSelector('.pal-choix');
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.pal-el')].map(b => b.getAttribute('aria-pressed'))), ['true', 'true', 'true', 'false']);
      await page.click('#pal-ex4'); await page.click('#pal-ex3');
      assert.strictEqual((await txt(page, '#pal-continuer')).trim(), 'Continuer avec 1 élève');
      await page.click('#pal-continuer');
      await page.waitForSelector('.pal-comps');
      await page.click('#palt-c10');
      await page.waitForSelector('#palc-c10 .pal-in');
      assert.strictEqual(await page.locator('.pal-tous').count(), 0, 'seul, pas de bouton « pour toute la palanquée »');
      assert.strictEqual(await page.locator('#palc-c10 .pal-l').count(), 1);
      await page.click('#date-btn');
      await page.fill('#seance-date', '2026-11-20');
      await page.waitForSelector('#seance-date', { state: 'detached' });
      assert.strictEqual(await txt(page, '.pal-date .lead'), 'Séance du vendredi 20 novembre');
      assert.deepStrictEqual(await tags('.pal-qui .tags li'), ['Camille R.']);
      assert.deepStrictEqual(await palLS(), { d: '2026-11-20', m: 'mseb', ids: ['ex1'] });
      await page.click('#date-btn');
      await page.fill('#seance-date', SEANCE);
      await page.waitForSelector('#seance-date', { state: 'detached' });
      assert.deepStrictEqual(await palLS(), { d: SEANCE, m: 'mseb', ids: ['ex1'] });
      assert.strictEqual(await txt(page, '#tab-pal-n'), '1');
      await page.click('#tab-eleves');
      await page.waitForSelector('#row-ex1');
    });
    await step('le tableau du groupe : tous les élèves, les dix compétences', async () => {
      await page.click('#tab-tableau');
      await page.waitForSelector('.tableau');
      assert.strictEqual(await hash(page), '#tableau');
      assert.strictEqual(await txt(page, 'h1'), 'Tableau du groupe');
      assert.match(await txt(page, '.sub'), /^4 élèves en formation, les dix compétences de la fiche\.$/);
      assert.strictEqual(await page.locator('#tabs').isVisible(), true);
      assert.strictEqual(await page.getAttribute('#tab-tableau', 'aria-current'), 'page');
      assert.strictEqual(await page.getAttribute('#tab-eleves', 'aria-current'), null);
      assert.strictEqual((await tags('.tableau thead th')).join(' '), 'Élève 1 2 3 4 5 6 7 8 9 10');
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.tableau thead abbr')].map(a => a.title)), GRILLE);
      assert.deepStrictEqual((await tags('.tableau tbody th a')).map(t => t.replace(/\s+/g, ' ')), ['Camille R.8/10', 'Hugo T.7/10', 'Inès M.6/10', 'Noa B.10/10']);
      const ligne = id => page.evaluate(id => [...document.querySelectorAll('#tr-' + id + ' td')].map(td => td.className + ':' + td.querySelector('.sr').textContent).join(' '), id);
      assert.strictEqual(await ligne('ex3'), 's2:Acquise s2:Acquise s2:Acquise s2:Acquise s2:Acquise s2:Acquise s0:Non acquise s0:Non acquise s0:Non acquise s1:Partiellement acquise');
      assert.strictEqual(await ligne('ex1'), 's2:Acquise s2:Acquise s2:Acquise s2:Acquise s2:Acquise s2:Acquise s2:Acquise s1:Partiellement acquise s2:Acquise s1:Partiellement acquise');
      assert.strictEqual((await tags('.tableau tfoot td')).join(' '), '4 4 4 4 4 4 3 1 2 1');
      assert.strictEqual(await page.getAttribute('#tr-ex3 th a', 'href'), '#e-ex3');
      assert.deepStrictEqual((await tags('.legende li')).map(t => t.replace(/[✓•]/g, '').trim()), ['Acquise', 'Partiellement', 'Non acquise']);
      await noOverflow(page);
      const dims = await page.evaluate(() => { const w = document.querySelector('.tabwrap'); return [w.scrollWidth, w.clientWidth]; });
      assert.ok(dims[0] <= dims[1] + 1, 'le tableau tient dans la largeur d\'un téléphone : ' + dims.join(' > '));
      await shot(page, 'pal-4-tableau');
    });
    await step('préparer la séance : qui doit encore travailler quoi, puis les noter ensemble', async () => {
      assert.deepStrictEqual(await tags('.prep .tt'), GRILLE);
      assert.deepStrictEqual(await tags('.prep .cpt'), ['Acquise par tous', 'Acquise par tous', 'Acquise par tous', 'Acquise par tous', 'Acquise par tous', 'Acquise par tous', '1 à faire', '3 à faire', '2 à faire', '3 à faire']);
      assert.strictEqual(await page.locator('.prep .pal-in').count(), 0);
      await page.click('#prept-c10');
      await page.waitForSelector('#prep-c10 .pal-in');
      assert.match(await txt(page, '#prep-c10 .pal-in'), /^Partiellement acquise\s*Camille R\.\s*Non acquise\s*Hugo T\.\s*Inès M\.\s*1 sur 4 l'ont déjà acquise\.\s*Préparer leur séance\s*Noter ces 3 élèves ensemble$/);
      await shot(page, 'pal-5-preparer');
      await page.click('#prept-c1');
      await page.waitForSelector('#prep-c1 .pal-in');
      assert.strictEqual(await page.locator('.prep .pal-in').count(), 1);
      assert.match(await txt(page, '#prep-c1 .pal-in'), /^Tous les élèves l'ont acquise\.$/);
      await page.click('#prept-c8');
      await page.waitForSelector('#prep-c8 .pal-in');
      assert.match(await txt(page, '#prep-c8 .pal-in'), /Non acquise\s*Inès M\.\s*3 sur 4 l'ont déjà acquise\.\s*Préparer sa séance\s*Noter cet élève$/);
      await page.click('#prept-c10');
      await page.click('#prep-pal-c10');
      await page.waitForSelector('#palc-c10 .pal-in');
      assert.strictEqual(await hash(page), '#palanquee');
      assert.deepStrictEqual(await tags('.pal-qui .tags li'), ['Camille R.', 'Hugo T.', 'Inès M.']);
      assert.deepStrictEqual(await tags('#palc-c10 .pal-l h3'), ['Camille R.', 'Hugo T.', 'Inès M.']);
      assert.deepStrictEqual((await palLS()).ids.slice().sort(), ['ex1', 'ex3', 'ex4']);
      await page.click('#tous-c10-2');
      await toastDit(/^Sécurité, acquise pour 3 élèves\.$/);
      await page.click('#tab-tableau');
      await page.waitForSelector('.tableau');
      assert.strictEqual((await tags('.tableau tfoot td')).join(' '), '4 4 4 4 4 4 3 4 2 1');
      assert.strictEqual((await tags('.prep .cpt'))[7], 'Acquise par tous');
    });
    await step('quelqu\'un qui n\'est pas moniteur ne valide pas pour la palanquée', async () => {
      // Seb devient simple consultant, le temps de vérifier. Changer de rôle ne défait pas sa palanquée du soir.
      await page.click('#tab-club');
      await page.click('#go-mon');
      await page.waitForSelector('#mon-mseb');
      await page.click('#mon-mseb button');
      await page.selectOption('#m-niveau', '');
      await page.click('#modal button[type=submit]'); await settle(page);
      assert.match(await txt(page, '#mon-mseb'), /Seb\s*Pas moniteur, c'est vous/);
      await page.click('#tab-palanquee');
      await page.waitForSelector('.pal-comps');
      assert.deepStrictEqual(await tags('.pal-qui .tags li'), ['Camille R.', 'Hugo T.', 'Inès M.']);
      await page.click('#palt-c9');
      await page.waitForSelector('#palc-c9 .pal-in');
      const avant = await page.evaluate(() => window.__MOCK.log.length);
      await page.click('#tous-c9-2');
      await toastDit(/Seul un moniteur, E1 ou plus, peut noter une compétence\./);
      assert.strictEqual(await page.evaluate(() => window.__MOCK.log.length), avant);
    });
    await step('aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }

  console.log('Mettre au propre avec l\'IA (fausse plateforme), sur téléphone');
  {
    const { ctx, page, errors } = await open(browser, { viewport: { width: 390, height: 780 }, dsf: 2 });
    const M = () => page.evaluate(() => window.__MOCK);
    const mode = m => page.evaluate(m => { window.__MOCK.sampleMode = m; }, m);
    const appels = () => page.evaluate(() => window.__MOCK.sampleCalls.length);
    const toastDit = async re => { await page.waitForFunction(src => [...document.querySelectorAll('#toast .toast')].some(t => new RegExp(src).test(t.textContent)), re.source); };
    const DICTE = 'camille a bien travaillé le poumon balast avec Noa';
    const PROPRE = 'camille a bien travaillé le poumon-ballast avec Noa.';
    await step('le bouton est sous le mot de la séance, et ne part pas sans quelques mots', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      await page.click('#qui-mseb');
      await page.click('#row-ex1');
      await page.waitForSelector('#ia-note');
      assert.strictEqual((await txt(page, '#ia-note')).trim(), 'Corriger avec l\'IA');
      const bChamp = await page.locator('#note-seance').boundingBox(), bBouton = await page.locator('#ia-note').boundingBox(), bSuite = await page.locator('#continuer').boundingBox();
      assert.ok(bChamp.y + bChamp.height < bBouton.y && bBouton.y + bBouton.height < bSuite.y, 'entre le champ et « Continuer »');
      await page.click('#ia-note');
      await toastDit(/^Écrivez ou dictez d'abord quelques mots\.$/);
      await page.fill('#note-seance', 'Bien.');
      await page.click('#ia-note');
      assert.strictEqual(await appels(), 0);
      await noOverflow(page);
      await shot(page, 'ia-1-bouton', false);
    });
    await step('un appui : le texte est mis au propre, et les prénoms ne partent pas', async () => {
      await page.fill('#note-seance', DICTE);
      await page.click('#ia-note');
      await page.waitForSelector('#ia-fait');
      assert.strictEqual(await page.inputValue('#note-seance'), PROPRE, 'les prénoms reviennent à leur place');
      const m = await M();
      assert.strictEqual(m.sampleCalls.length, 1);
      const envoi = m.sampleCalls[0].input;
      assert.match(envoi, /^Tu mets au propre la note qu'un moniteur de plongée/);
      assert.ok(envoi.endsWith('<note>\n[E1] a bien travaillé le poumon balast avec [E2]\n</note>'), envoi.slice(-90));
      assert.ok(!/amille|Noa/.test(envoi), 'aucun prénom dans ce qui part');
      assert.deepStrictEqual(m.sampleCalls[0].opts, { modelTier: 'quick', cache: false });
      assert.match(await txt(page, '#ia-fait'), /^Texte corrigé par l'IA\. Relisez-le, vous pouvez encore le modifier\.\s*Garder\s*Revenir à mon texte$/);
      assert.strictEqual(await page.locator('#ia-note').count(), 0, 'le bouton laisse la place au choix');
      await noOverflow(page);
      await shot(page, 'ia-2-propose', false);
    });
    await step('« Revenir à mon texte » remet le texte dicté, « Garder » garde la mise au propre', async () => {
      await page.click('#ia-revenir');
      assert.strictEqual(await page.inputValue('#note-seance'), DICTE);
      assert.strictEqual(await page.locator('#ia-fait').count(), 0);
      await page.click('#ia-note');
      await page.waitForSelector('#ia-garder');
      await page.click('#ia-garder');
      assert.strictEqual(await page.locator('#ia-fait').count(), 0);
      assert.strictEqual(await page.inputValue('#note-seance'), PROPRE);
      assert.strictEqual(await page.locator('#ia-note').count(), 1, 'on peut recommencer');
      // On retouche à la main, puis on continue : c'est ce qui est à l'écran qui est enregistré.
      await page.fill('#note-seance', PROPRE + ' À revoir.');
      await page.click('#continuer');
      await page.waitForSelector('.seg'); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/ex1')).j[S8 + '_note_mseb'].txt, PROPRE + ' À revoir.');
    });
    await step('pendant la mise au propre : le champ attend, et « Annuler » rend la main sans rien changer', async () => {
      await mode('lent');
      await page.click('#tab-eleves');
      await page.click('#row-ex4');
      await page.waitForSelector('#ia-note');
      await page.fill('#note-seance', 'vidage de masque et palmage en surface');
      await page.click('#ia-note');
      await page.waitForSelector('#ia-annuler');
      assert.strictEqual((await txt(page, '#ia-note')).trim(), 'Correction par l\'IA…');
      assert.strictEqual(await page.locator('#ia-note').isDisabled(), true);
      assert.strictEqual(await page.getAttribute('#note-seance', 'readonly'), '');
      await shot(page, 'ia-3-attente', false);
      await page.click('#ia-annuler');
      assert.strictEqual(await page.getAttribute('#note-seance', 'readonly'), null);
      assert.strictEqual((await txt(page, '#ia-note')).trim(), 'Corriger avec l\'IA');
      await page.waitForTimeout(2300);
      assert.strictEqual(await page.locator('#ia-fait').count(), 0, 'la réponse arrivée après coup est ignorée');
      assert.strictEqual(await page.inputValue('#note-seance'), 'vidage de masque et palmage en surface');
    });
    await step('quitter l\'écran pendant la mise au propre : le mot part tel quel, la réponse tardive est ignorée', async () => {
      await page.click('#ia-note');
      await page.waitForSelector('#ia-annuler');
      await page.click('#tab-tableau');
      await page.waitForSelector('.tableau'); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/ex4')).j[S8 + '_note_mseb'].txt, 'vidage de masque et palmage en surface');
      await page.waitForTimeout(2300);
      await page.click('#tab-eleves');
      await page.click('#row-ex4');
      await page.waitForSelector('#ia-note');
      assert.strictEqual(await page.inputValue('#note-seance'), 'vidage de masque et palmage en surface');
      assert.strictEqual(await page.locator('#ia-fait').count(), 0);
      assert.strictEqual((await txt(page, '#ia-note')).trim(), 'Corriger avec l\'IA');
    });
    await step('rien à corriger, trop de demandes : on le dit, le texte ne bouge pas', async () => {
      await mode('ok');
      await page.fill('#note-seance', 'Bonne séance en grand bain.');
      await page.click('#ia-note');
      await toastDit(/^Rien à corriger, votre texte est déjà propre\.$/);
      assert.strictEqual(await page.locator('#ia-fait').count(), 0);
      await mode('occupe');
      await page.fill('#note-seance', 'palmage a revoir en surface');
      await page.click('#ia-note');
      await toastDit(/^Trop de demandes d'un coup\. Réessayez dans une minute\.$/);
      assert.strictEqual(await page.inputValue('#note-seance'), 'palmage a revoir en surface');
      assert.strictEqual(await page.locator('#ia-note').count(), 1);
    });
    await step('le mot de la palanquée se met au propre aussi', async () => {
      await mode('ok');
      await page.click('#tab-palanquee');
      await page.waitForSelector('.pal-choix');
      await page.click('#pal-ex3'); await page.click('#pal-ex2');
      await page.click('#pal-continuer');
      await page.waitForSelector('#ia-pal');
      await page.fill('#pal-mot', 'tour d horizon et poumon balast pour Inès et Hugo');
      await page.click('#ia-pal');
      await page.waitForSelector('#ia-fait');
      assert.strictEqual(await page.inputValue('#pal-mot'), 'Tour d horizon et poumon-ballast pour Inès et Hugo.');
      assert.ok((await M()).sampleCalls.pop().input.endsWith('<note>\ntour d horizon et poumon balast pour [E1] et [E2]\n</note>'));
      await page.click('#pal-termine');
      await page.waitForSelector('#row-ex1'); await settle(page);
      for (const id of ['ex3', 'ex2']) assert.strictEqual((await docOf(page, 'eleves/' + id)).j[S8 + '_note_mseb'].txt, 'Tour d horizon et poumon-ballast pour Inès et Hugo.', id);
    });
    await step('l\'accord refusé dans Claude : le bouton s\'efface', async () => {
      await mode('refuse');
      await page.click('#row-ex1');
      await page.waitForSelector('#ia-note');
      await page.fill('#note-seance', 'remontée controlée à revoir');
      await page.click('#ia-note');
      await toastDit(/^La correction par l'IA n'est pas autorisée ici\.$/);
      assert.strictEqual(await page.locator('#ia-note').count(), 0);
      assert.strictEqual(await page.inputValue('#note-seance'), 'remontée controlée à revoir');
      assert.deepStrictEqual(errors, []);
    });
    await ctx.close();
    const sans = await open(browser, { viewport: { width: 390, height: 780 }, opt: { sample: 'absent' } });
    await step('sans IA disponible, pas de bouton', async () => {
      await sans.page.waitForSelector('#qui-mseb', LONGWAIT);
      await sans.page.click('#qui-mseb');
      await sans.page.click('#row-ex1');
      await sans.page.waitForSelector('#continuer');
      assert.strictEqual(await sans.page.locator('#ia-note').count(), 0);
      assert.strictEqual(await sans.page.locator('.dictee').count(), 1);
    });
    await sans.ctx.close();
  }

  console.log('L\'assistant de séance (fausse plateforme), sur téléphone');
  {
    const { ctx, page, errors } = await open(browser, { viewport: { width: 390, height: 780 }, dsf: 2 });
    const M = () => page.evaluate(() => window.__MOCK);
    const dernierEnvoi = async () => (await M()).sampleCalls.slice(-1)[0].input;
    const toastDit = async re => { await page.waitForFunction(src => [...document.querySelectorAll('#toast .toast')].some(t => new RegExp(src).test(t.textContent)), re.source); };
    const textes = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].map(x => x.textContent.trim()), sel);
    await step('depuis la palanquée, une carte ouvre l\'assistant avec les élèves du soir', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      await page.click('#qui-mseb');
      await page.click('#tab-palanquee');
      await page.waitForSelector('.pal-choix');
      assert.match(await txt(page, '.sub'), /^Touchez les élèves que vous avez avec vous ce soir\. Vous préparez leur séance, puis vous les notez tous sur un seul écran\.$/);
      await page.click('#pal-ex1'); await page.click('#pal-ex4'); await page.click('#pal-ex3');
      await page.click('#pal-continuer');
      await page.waitForSelector('#go-seance');
      assert.match(await txt(page, '#go-seance'), /^Préparer la séance\s*L'assistant propose un déroulé adapté à ces élèves\.$/);
      await page.click('#go-seance');
      await page.waitForSelector('#sea-go');
      assert.strictEqual(await hash(page), '#seance');
      assert.strictEqual(await txt(page, 'h1'), 'Préparer une séance');
      assert.strictEqual(await page.getAttribute('#tab-palanquee', 'aria-current'), 'page');
      assert.deepStrictEqual(await textes('.pal-qui .tags li'), ['Camille R.', 'Hugo T.', 'Inès M.']);
      // Tous les thèmes du Niveau 1, rangés par compétence dans l'ordre de la fiche de suivi, puis les séances particulières.
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#sea-theme optgroup')].map(g => g.label + ' ' + g.children.length)),
        ["S'équiper et se déséquiper 5", "Se mettre à l'eau et en sortir 4", "S'immerger 3", 'Se propulser 3', 'Se ventiler 8', "S'équilibrer 4", 'Communiquer 1', 'Appliquer les conduites de sécurité 4', 'Respecter le milieu 2', 'Retourner en surface 3', 'Séances particulières 3']);
      const options = await textes('#sea-theme option');
      assert.strictEqual(options.length, 42);
      assert.strictEqual(options[0], 'Choisir un thème');
      assert.strictEqual(options[41], 'Autre thème, à écrire');
      assert.ok(['Saut droit', 'Bascule arrière', 'Canard', 'Phoque'].every(t => options.includes(t)), 'un geste par thème');
      assert.ok(options.every(o => !/fiche/.test(o)), 'plus aucune « fiche du club »');
      assert.strictEqual(await page.inputValue('#sea-theme'), '');
      // Seb est E1 : pas de profondeur au-delà de 6 mètres.
      assert.deepStrictEqual(await textes('#sea-prof option'), ['1,5 m', '2 m', '3 m', '5 m', '6 m']);
      assert.strictEqual(await page.locator('#sea-plan').count(), 0);
      await page.click('#sea-go');
      await toastDit(/^Choisissez d'abord un thème\.$/);
      assert.strictEqual((await M()).sampleCalls.length, 0);
      await noOverflow(page);
    });
    await step('le MFT de la compétence se lit avant de demander quoi que ce soit', async () => {
      await page.selectOption('#sea-theme', 'vdm');
      assert.strictEqual(await txt(page, '#sea-but'), 'Vider son masque sous l\'eau calmement, sans remonter, dans la zone de 0 à 6 m.');
      assert.strictEqual((await txt(page, '#sea-mft')).trim(), 'Lire le MFT de la compétence');
      await page.click('#sea-mft');
      await page.waitForSelector('#mft-theme');
      assert.strictEqual(await txt(page, '#mft-theme h3'), 'Se ventiler');
      assert.deepStrictEqual(await textes('#mft-theme h4'), ['Technique', 'Comportement', 'Théorie', 'Évaluation', 'Cadre du Niveau 1']);
      assert.match(await txt(page, '#mft-theme'), /Vidage de masque dans la zone de 0 à 6 m/);
      assert.match(await txt(page, '#mft-theme .hint'), /^Reformulé d'après le MFT Niveau 1 de la FFESSM, version de décembre 2025\. Ouvrir le document officiel$/);
      assert.match(await page.getAttribute('#mft-theme .hint a', 'href'), /^https:\/\/api\.ffessm\.fr\//);
      await noOverflow(page);
      await shot(page, 'sea-1-mft');
      await page.click('#sea-mft');
      assert.strictEqual(await page.locator('#mft-theme').count(), 0);
    });
    await step('Sécurité : le cadre réglementaire suit le lieu, le fond de la fosse et le moniteur', async () => {
      // En grand bain, rien à signaler : ce sont les règles du bassin de 6 m au plus, repliées.
      assert.strictEqual(await txt(page, '#sea-cadre h2'), 'Sécurité');
      assert.strictEqual(await txt(page, '#cadre-ok'), 'Cette séance se déroule dans un bassin de 6 m au plus.');
      assert.strictEqual(await page.locator('#sea-cadre .box.warn').count(), 0);
      assert.strictEqual(await page.locator('#sea-fond').count(), 0);
      assert.strictEqual((await txt(page, '#cadre-voir')).trim(), 'Lire les 7 règles qui s\'appliquent');
      await page.click('#cadre-voir');
      const bassin = await textes('#cadre-regles li');
      assert.strictEqual(bassin.length, 7);
      assert.match(bassin[0], /^En piscine ou en fosse de 6 m au plus, le directeur de plongée est au moins E1\. Il est présent sur le lieu de mise à l'eau\.\s*Art\. A322-72 et A322-98$/);
      assert.match(bassin[1], /^En tant qu'E1, vous pouvez diriger la plongée dans ce bassin si vous êtes majeur, et vous enseignez du débutant au Niveau 2 entre 0 et 6 m\.\s*Manuel de l'initiateur FFESSM$/);
      assert.match(bassin[2], /^La fiche de sécurité n'y est pas obligatoire\.\s*Art\. A322-98$/);
      assert.match(bassin[3], /^Le plafond de 4 élèves par palanquée vaut pour le milieu naturel et les fosses de plus de 6 m\. Ici, suivez l'effectif fixé par votre directeur de plongée\.\s*Annexe III-16 a$/);
      assert.match(bassin[4], /^Chaque bloc porte un manomètre\.\s*Art\. A322-80$/);
      assert.match(bassin[6], /^Détendeurs et tubas sont désinfectés à chaque changement d'utilisateur\.\s*Art\. A322-81$/);
      assert.match(await txt(page, '#sea-cadre .hint'), /^Règles tirées du Code du sport \(articles A322-71 à A322-101 et annexes\) et du manuel de formation de l'initiateur FFESSM, relues en novembre 2026\./);
      await noOverflow(page);
      // En fosse, on dit si le fond dépasse 6 m. L'appli part du cas le plus strict.
      await page.selectOption('#sea-lieu', 'fosse');
      await page.waitForSelector('#sea-fond');
      assert.strictEqual(await page.inputValue('#sea-fond'), 'plus');
      assert.deepStrictEqual(await textes('#sea-fond option'), ['6 m ou moins', 'Plus de 6 m']);
      assert.match(await txt(page, '#cadre-a0'), /^Vous êtes E1\. Ici vous ne pouvez pas diriger la plongée, un directeur de plongée E3 \(MF1\) doit être sur place\. Votre palanquée reste entre 0 et 6 m\.\s*Art\. A322-98 et annexe III-15 a$/);
      assert.strictEqual(await page.locator('#cadre-ok').count(), 0);
      const fosse = await textes('#cadre-regles li');
      assert.strictEqual(fosse.length, 9);
      assert.match(fosse[0], /^Une fosse de plus de 6 m suit les règles du milieu naturel\.\s*Art\. A322-98$/);
      assert.match(fosse[1], /^Le directeur de plongée est au moins moniteur 1er degré \(MF1, enseignant E3\)\. Il est présent sur le lieu de mise à l'eau\.\s*Art\. A322-72 et annexe III-15 a$/);
      assert.match(fosse[3], /^Des débutants évoluent entre 0 et 6 m, avec un encadrant E1 au moins et 4 élèves au plus par palanquée\. Un plongeur guide de palanquée ou Niveau 4 peut s'y ajouter\.\s*Art\. A322-83 et annexe III-16 a$/);
      assert.match(fosse[6], /^L'encadrant a deux sorties indépendantes avec deux détendeurs complets, un gilet, et de quoi contrôler la plongée et la remontée de sa palanquée\. La palanquée emporte un parachute de palier\.\s*Art\. A322-80$/);
      // Un E1 ne se voit jamais proposer plus de 6 m, même en fosse profonde.
      assert.deepStrictEqual(await textes('#sea-prof option'), ['1,5 m', '2 m', '3 m', '5 m', '6 m']);
      await noOverflow(page);
      await shot(page, 'sea-cadre-fosse');
      // Une fosse de 6 m au plus revient au régime du bassin.
      await page.selectOption('#sea-fond', '6');
      assert.strictEqual(await page.locator('#sea-cadre .box.warn').count(), 0);
      assert.strictEqual((await textes('#cadre-regles li')).length, 7);
      await page.selectOption('#sea-fond', 'plus');
      await page.click('#cadre-voir');
      assert.strictEqual(await page.locator('#cadre-regles').count(), 0);
      assert.strictEqual((await txt(page, '#cadre-voir')).trim(), 'Lire les 9 règles qui s\'appliquent');
      await page.selectOption('#sea-lieu', 'grand');
      assert.strictEqual(await page.locator('#sea-fond').count(), 0);
    });
    await step('« Proposer une séance » : la demande part sans prénoms, avec le MFT et ce que l\'appli sait des élèves', async () => {
      await page.selectOption('#sea-lieu', 'fosse');
      await page.selectOption('#sea-prof', '5');
      await page.selectOption('#sea-duree', '30');
      assert.deepStrictEqual(await textes('#sea-stade option'), ['Initiation, première séance', 'Perfectionnement, déjà travaillé', 'Maîtrise, à consolider']);
      await page.selectOption('#sea-stade', '2');
      await page.fill('#sea-info', 'Hugo appréhende d\'enlever son masque.');
      await page.click('#sea-go');
      await page.waitForSelector('#sea-plan');
      const envoi = await dernierEnvoi();
      assert.match(envoi, /^Tu aides un moniteur de plongée, initiateur FFESSM/);
      const demande = /<demande>\n([\s\S]*?)\n<\/demande>/.exec(envoi)[1].split('\n');
      assert.strictEqual(demande[0], 'Thème : Vidage de masque (compétence « Se ventiler » du Niveau 1)');
      assert.strictEqual(demande[1], 'But de la séance : Vider son masque sous l\'eau calmement, sans remonter, dans la zone de 0 à 6 m.');
      assert.strictEqual(demande[2], 'Lieu : Fosse (fond à plus de 6 m), profondeur maximale 5 m');
      assert.strictEqual(demande[3], 'Temps dans l\'eau : 30 minutes');
      assert.strictEqual(demande[4], 'Niveau du moniteur : E1');
      // Le fond est plus bas que la profondeur de la séance : l'IA doit dire comment la limite est tenue.
      assert.strictEqual(demande[5], 'Contrainte : la profondeur maximale est de 5 m alors que le fond est plus bas. Dans « Sécurité », dis comment cette limite est matérialisée et surveillée.');
      assert.strictEqual(demande[6], 'Élèves : 3');
      assert.match(demande[7], /^- \[E1\] : 8 compétences acquises sur 10, « Se ventiler » acquise\. Sur ce geste, jamais travaillé\. Dernière note d'un moniteur : /);
      assert.match(demande[8], /^- \[E2\] : 7 compétences acquises sur 10, « Se ventiler » acquise/);
      assert.match(demande[9], /^- \[E3\] : 4 compétences acquises sur 10, « Se ventiler » partiellement acquise/);
      assert.strictEqual(demande[10], 'Étape de la progression : perfectionnement, déjà travaillé');
      assert.strictEqual(demande[demande.length - 1], 'À savoir sur le groupe : [E2] appréhende d\'enlever son masque.');
      // Les prérequis qui manquent partent aussi, prénoms masqués, avec la consigne de commencer par un rappel.
      const iP = demande.indexOf('Prérequis non acquis :');
      assert.deepStrictEqual(demande.slice(iP, iP + 5), ['Prérequis non acquis :', '- pour « Vidage de masque », « Dissociation bucco-nasale » : [E3] non acquis',
        '- pour « Vidage de masque », « Lâcher et reprise d\'embout » : [E3] non acquis',
        '- pour « Vidage de masque », « Remontée en expirant » : [E1] non acquis, [E2] non acquis, [E3] non acquis',
        'Contrainte : commence la séance par un court rappel de ces prérequis, ou dis s\'il vaut mieux les travailler à une autre séance.']);
      assert.ok(!/Camille|Hugo|Inès|Noa/.test(envoi), 'aucun prénom dans ce qui part');
      // Entre <fiche> et </fiche>, le cadre réglementaire d'abord, puis le MFT Niveau 1 : son cadre et la compétence travaillée.
      const jointe = envoi.slice(envoi.lastIndexOf('<fiche>\n') + 8, envoi.lastIndexOf('\n</fiche>'));
      assert.match(jointe, /^Cadre réglementaire de cette séance \(Code du sport et manuel fédéral\)\. Respecte-le à la lettre, reprends dans « Sécurité » les points qui concernent la séance et n'ajoute aucune autre règle chiffrée\.\n- Vous êtes E1\. Ici vous ne pouvez pas diriger la plongée, un directeur de plongée E3 \(MF1\) doit être sur place\. Votre palanquée reste entre 0 et 6 m\. \(art\. A322-98 et annexe III-15 a\)\n- Une fosse de plus de 6 m suit les règles du milieu naturel\. \(art\. A322-98\)\n/);
      assert.ok(jointe.includes('\n- Des débutants évoluent entre 0 et 6 m, avec un encadrant E1 au moins et 4 élèves au plus par palanquée. Un plongeur guide de palanquée ou Niveau 4 peut s\'y ajouter. (art. A322-83 et annexe III-16 a)\n'));
      assert.ok(!/Sont sur place|désinfectés|fiche de sécurité/.test(jointe), 'le matériel de secours, l\'hygiène et la fiche de sécurité restent à l\'écran');
      assert.match(jointe, /\n\nMFT Niveau 1 de la FFESSM, version de décembre 2025\. C'est la référence fédérale, ne la contredis jamais\.\nCadre du Niveau 1 :\n- Le plongeur Niveau 1 plonge jusqu'à 20 m/);
      assert.match(jointe, /\n\nCompétence « Se ventiler » :\n- Technique : Ventilation en immersion, ventilation sur tuba et vidage du tuba, vidage du masque, /);
      assert.match(jointe, /\n- Évaluation : [^\n]+Vidage de masque dans la zone de 0 à 6 m\.[^\n]*$/, 'la compétence est entière');
      assert.strictEqual((jointe.match(/\n\nCompétence « /g) || []).length, 1);
      assert.ok(jointe.length < 6000);
    });
    await step('la séance proposée s\'affiche en huit parties, avec les prénoms et les rappels fixes', async () => {
      assert.deepStrictEqual(await textes('#sea-plan h3'), ['Objectif', 'Pourquoi', 'Avant de commencer', 'Sécurité', 'Briefing', 'Dans l\'eau', 'Fautes fréquentes', 'Débriefing', 'Le cadre réglementaire', 'Avant chaque séance']);
      assert.strictEqual(await txt(page, '#sea-plan .by'), 'Vidage de masque, perfectionnement, fosse, 5 m au plus, 30 minutes dans l\'eau');
      // Sous la proposition, le cadre réglementaire tel qu'il était au moment de la demande, en entier.
      assert.match(await txt(page, '#plan-a0'), /^Vous êtes E1\. Ici vous ne pouvez pas diriger la plongée/);
      const cadre = await textes('#plan-regles li');
      assert.strictEqual(cadre.length, 9);
      assert.ok(cadre.some(x => /^Sont sur place avant la mise à l'eau le plan de secours, un moyen d'appeler les secours, de l'eau douce potable, l'oxygène avec son ballon insufflateur, ses masques et un masque à haute concentration, une couverture isothermique, les fiches d'évacuation, un bloc d'air de secours avec son détendeur et une tablette de notation\.\s*Art\. A322-78$/.test(x)));
      assert.match(await txt(page, '#plan-cadre .hint'), /relues en novembre 2026\. Les règles propres aux plongeurs de moins de 14 ans n'y figurent pas\. En cas de doute, le texte officiel et votre directeur de plongée font foi\.$/);
      assert.match(await txt(page, '#sea-plan .box.warn'), /^Proposition de l'IA à partir du MFT Niveau 1 de la FFESSM\. Relisez-la et adaptez-la, vous restez responsable de votre séance\.$/);
      const lignes = await textes('#sea-plan li');
      assert.ok(lignes.includes('Vérifier le lâcher et la reprise d\'embout de Camille.'));
      assert.ok(lignes.includes('Hugo reprend à l\'étape la plus simple (5 min)'));
      assert.ok(lignes.includes('Inès aide à la démonstration (5 min)'));
      assert.ok(lignes.includes('Le moniteur se met à l\'eau en premier et sort en dernier.'));
      assert.strictEqual((await txt(page, '#sea-go')).trim(), 'Proposer une autre séance');
      await noOverflow(page);
      await shot(page, 'sea-2-plan');
    });
    await step('la proposition reste sur l\'appareil : on la retrouve après avoir fermé l\'appli', async () => {
      await page.reload();
      await page.waitForSelector('#sea-plan', LONGWAIT);
      assert.strictEqual(await page.inputValue('#sea-theme'), 'vdm');
      assert.strictEqual(await page.inputValue('#sea-prof'), '5');
      await page.click('a.back');
      await page.waitForSelector('#go-seance');
      assert.match(await txt(page, '#go-seance'), /^Séance préparée\s*Vidage de masque\. Touchez pour la relire\.$/);
      await page.click('#go-seance');
      await page.waitForSelector('#sea-effacer');
      await page.click('#sea-effacer');
      assert.strictEqual(await page.locator('#sea-plan').count(), 0);
      await page.reload();
      await page.waitForSelector('#sea-go', LONGWAIT);
      assert.strictEqual(await page.locator('#sea-plan').count(), 0);
    });
    await step('un autre thème de la liste : son but part, avec le MFT de sa compétence', async () => {
      await page.selectOption('#sea-theme', 'lre');
      assert.strictEqual(await txt(page, '#sea-but'), 'Retirer son détendeur, le retrouver et le remettre en bouche, sans jamais bloquer sa respiration.');
      assert.strictEqual(await page.locator('#sea-mft').count(), 1);
      await page.click('#sea-go');
      await page.waitForSelector('#sea-plan');
      const envoi = await dernierEnvoi();
      assert.match(envoi, /<demande>\nThème : Lâcher et reprise d'embout \(compétence « Se ventiler » du Niveau 1\)\nBut de la séance : Retirer son détendeur, le retrouver et le remettre en bouche, sans jamais bloquer sa respiration\.\nLieu : /);
      assert.ok(envoi.includes('<fiche>\nCadre réglementaire de cette séance') && envoi.includes('\n\nCompétence « Se ventiler » :\n'), 'le cadre réglementaire et le MFT de la compétence partent');
      assert.match(await txt(page, '#sea-plan .box.warn'), /^Proposition de l'IA à partir du MFT Niveau 1 de la FFESSM\./);
      assert.match(await txt(page, '#sea-plan .by'), /^Lâcher et reprise d'embout, /);
      // Une séance entière, sans compétence attitrée.
      await page.selectOption('#sea-theme', 'evaluation');
      await page.click('#sea-go');
      await page.waitForFunction(() => /^Évaluation de fin de Niveau 1, /.test(document.querySelector('#sea-plan .by').textContent));
      assert.match(await dernierEnvoi(), /<demande>\nThème : Évaluation de fin de Niveau 1\nBut de la séance : Faire le point sur les dix compétences avant la validation\.\nLieu : [^\n]+\nTemps dans l'eau : [^\n]+\nNiveau du moniteur : E1\n(?:Contrainte : [^\n]+\n)?Élèves : 3\n- \[E1\] : 8 compétences acquises sur 10\./);
    });
    await step('un thème libre : il faut l\'écrire, et la proposition le dit', async () => {
      await page.selectOption('#sea-theme', 'autre');
      await page.waitForSelector('#sea-libre');
      assert.strictEqual(await page.locator('#sea-mft').count(), 0);
      await page.click('#sea-go');
      await toastDit(/^Écrivez le thème de la séance\.$/);
      await page.fill('#sea-libre', 'Lâcher et reprise d\'embout avec Inès');
      await page.click('#sea-go');
      await page.waitForFunction(() => /^Lâcher et reprise d'embout avec Inès, /.test(document.querySelector('#sea-plan .by').textContent));
      const envoi = await dernierEnvoi();
      assert.match(envoi, /<demande>\nThème : Lâcher et reprise d'embout avec \[E3\]\nLieu : /);
      // Un thème libre n'a pas de compétence : le cadre du Niveau 1 part, sans passage de compétence.
      const jointe = envoi.slice(envoi.lastIndexOf('<fiche>\n'));
      assert.ok(jointe.startsWith('<fiche>\nCadre réglementaire de cette séance') && jointe.includes('Cadre du Niveau 1 :') && !jointe.includes('Compétence « '));
      assert.match(await txt(page, '#sea-plan .box.warn'), /^Proposition de l'IA à partir du MFT Niveau 1 de la FFESSM\./);
    });
    await step('thème hors sujet, IA débordée, annulation : on le dit et la proposition d\'avant reste', async () => {
      await page.evaluate(() => { window.__MOCK.sampleSeance = 'Ce thème ne correspond pas à une séance de plongée.'; });
      await page.fill('#sea-libre', 'Recette de la tarte aux pommes');
      await page.click('#sea-go');
      await toastDit(/^Ce thème ne ressemble pas à une séance de plongée\. Reformulez-le\.$/);
      assert.match(await txt(page, '#sea-plan .by'), /^Lâcher et reprise d'embout avec Inès, /);
      await page.evaluate(() => { window.__MOCK.sampleMode = 'occupe'; });
      await page.click('#sea-go');
      await toastDit(/^Trop de demandes d'un coup\. Réessayez dans une minute\.$/);
      await page.evaluate(() => { window.__MOCK.sampleMode = 'lent'; });
      await page.click('#sea-go');
      await page.waitForSelector('#sea-annuler');
      assert.strictEqual((await txt(page, '#sea-go')).trim(), 'L\'assistant prépare la séance…');
      assert.strictEqual(await page.locator('#sea-go').isDisabled(), true);
      await page.click('#sea-annuler');
      assert.strictEqual(await page.locator('#sea-go').isDisabled(), false);
      await page.waitForTimeout(2300);
      assert.match(await txt(page, '#sea-plan .by'), /^Lâcher et reprise d'embout avec Inès, /);
    });
    await step('depuis le tableau : « Préparer leur séance » ouvre l\'assistant sur le bon thème, pour ceux à qui il reste la compétence', async () => {
      await page.evaluate(() => { window.__MOCK.sampleMode = 'ok'; });
      await page.click('#tab-tableau');
      await page.waitForSelector('.tableau');
      await page.click('#prept-c6');
      await page.click('#prep-sea-c6');
      await page.waitForSelector('#sea-go');
      assert.strictEqual(await hash(page), '#seance');
      assert.strictEqual(await page.inputValue('#sea-theme'), 'ballast', 'le premier thème de la compétence');
      assert.deepStrictEqual(await textes('.pal-qui .tags li'), ['Inès M.']);
      // Une autre compétence : son premier thème est proposé, on en change en un geste.
      await page.click('#tab-tableau');
      await page.click('#prept-c9');
      await page.click('#prep-sea-c9');
      await page.waitForSelector('#sea-mft');
      assert.strictEqual(await page.inputValue('#sea-theme'), 'rec');
      assert.strictEqual(await txt(page, '#sea-but'), 'Remonter en soufflant en continu, pour ne jamais bloquer sa respiration.');
      assert.deepStrictEqual(errors, []);
    });
    await ctx.close();
    const e2 = await open(browser, { viewport: { width: 390, height: 780 } });
    await step('un moniteur E2 : plus de 6 m seulement là où le bassin le permet, sous la direction d\'un E3', async () => {
      const p = e2.page, lus = sel => p.evaluate(sel => [...document.querySelectorAll(sel)].map(x => x.textContent.trim()), sel);
      await p.waitForSelector('#qui-mclaire', LONGWAIT);
      await p.click('#qui-mclaire');
      await aller(p, '#seance', '#sea-theme');
      // En grand bain, pas plus de 6 m, même pour un E2.
      assert.deepStrictEqual(await lus('#sea-prof option'), ['1,5 m', '2 m', '3 m', '5 m', '6 m']);
      assert.strictEqual(await p.locator('#sea-cadre .box.warn').count(), 0);
      await p.click('#cadre-voir');
      assert.match((await lus('#cadre-regles li'))[1], /^En tant qu'E2, vous pouvez diriger la plongée dans ce bassin si vous êtes majeur\.\s*Manuel de l'initiateur FFESSM$/);
      await p.click('#cadre-voir');
      await p.selectOption('#sea-lieu', 'fosse');
      await p.waitForSelector('#sea-fond');
      assert.deepStrictEqual(await lus('#sea-prof option'), ['1,5 m', '2 m', '3 m', '5 m', '6 m', '10 m', '20 m']);
      assert.match(await txt(p, '#cadre-a0'), /^Vous êtes E2\. Ici la plongée est dirigée par un moniteur E3 \(MF1\) au moins\.\s*Art\. A322-98 et annexe III-15 a$/);
      await p.selectOption('#sea-prof', '20');
      await p.click('#cadre-voir');
      const r = await lus('#cadre-regles li');
      assert.ok(r.some(x => /^Entre 6 et 20 m, des élèves en formation Niveau 1 évoluent avec un encadrant E2 au moins et 4 élèves au plus par palanquée\. Un plongeur guide de palanquée ou Niveau 4 peut s'y ajouter\.\s*Art\. A322-83 et annexe III-16 a$/.test(x)));
      assert.ok(r.some(x => /^En tant qu'E2, vous enseignez jusqu'à 20 m sous la direction d'un moniteur E3 au moins\.\s*Manuel de l'initiateur FFESSM$/.test(x)));
      assert.ok(r.some(x => /et une tablette de notation, ainsi qu'un jeu de tables de décompression\.\s*Art\. A322-78$/.test(x)));
      // En mer, mêmes règles, sans la ligne sur la fosse, et avec le rappel des plongeurs depuis un bateau.
      await p.selectOption('#sea-lieu', 'naturel');
      assert.ok((await lus('#cadre-regles li')).some(x => /ainsi qu'un jeu de tables de décompression\. Au départ d'un bateau, il faut aussi un moyen de rappeler les plongeurs depuis la surface\.\s*Art\. A322-78$/.test(x)));
      assert.strictEqual(await p.locator('#sea-fond').count(), 0);
      assert.match(await txt(p, '#cadre-a0'), /^Vous êtes E2\. Ici la plongée est dirigée par un moniteur E3 \(MF1\) au moins\.\s*Annexe III-15 a$/);
      assert.ok(!(await lus('#cadre-regles li')).some(x => /^Une fosse/.test(x)));
      // De retour en grand bain, la profondeur redescend d'elle-même à 6 m.
      await p.selectOption('#sea-lieu', 'grand');
      assert.strictEqual(await p.inputValue('#sea-prof'), '6');
      assert.deepStrictEqual(await lus('#sea-prof option'), ['1,5 m', '2 m', '3 m', '5 m', '6 m']);
      await noOverflow(p);
    });
    await step('plus de quatre élèves : en fosse profonde ou en mer, l\'appli demande de scinder la palanquée', async () => {
      const p = e2.page;
      await p.click('#tab-eleves');
      await p.click('#add-eleve');
      await p.waitForSelector('#e-nom');
      await p.fill('#e-nom', 'Zoé P.');
      await p.click('#modal button[type=submit]');
      await p.waitForFunction(() => document.querySelectorAll('.card.el').length === 5);
      await p.click('#tab-palanquee');
      await p.waitForSelector('.pal-choix');
      for (const b of await p.locator('.pal-choix [id^="pal-"]').all()) await b.click();
      await p.click('#pal-continuer');
      await p.waitForSelector('#go-seance');
      await p.click('#go-seance');
      await p.waitForSelector('#sea-cadre');
      assert.strictEqual(await p.locator('.pal-qui .tags li').count(), 5);
      // En grand bain, pas de plafond dans le texte : c'est le directeur de plongée qui fixe l'effectif.
      assert.strictEqual(await p.locator('#sea-cadre .box.warn').count(), 0);
      await p.selectOption('#sea-lieu', 'fosse');
      await p.waitForSelector('#cadre-a1');
      assert.match(await txt(p, '#cadre-a1'), /^Vous avez 5 élèves\. Ici une palanquée compte 4 élèves au plus\. Répartissez-les en plusieurs palanquées, chacune avec son encadrant\.\s*Annexe III-16 a$/);
      await p.selectOption('#sea-theme', 'vdm');
      await p.click('#sea-go');
      await p.waitForSelector('#sea-plan');
      const envoi = (await p.evaluate(() => window.__MOCK)).sampleCalls.slice(-1)[0].input;
      assert.ok(envoi.includes('\nContrainte : 4 élèves au plus par palanquée. Dis comment les élèves sont répartis.\nÉlèves : 5\n'));
      assert.ok(envoi.includes('\n- Vous avez 5 élèves. Ici une palanquée compte 4 élèves au plus.'));
      assert.match(await txt(p, '#plan-a1'), /^Vous avez 5 élèves\./);
      await p.selectOption('#sea-fond', '6');
      assert.strictEqual(await p.locator('#sea-cadre .box.warn').count(), 0);
      await noOverflow(p);
      assert.deepStrictEqual(e2.errors, []);
    });
    await e2.ctx.close();
    const sans = await open(browser, { viewport: { width: 390, height: 780 }, opt: { sample: 'absent' } });
    await step('sans IA disponible : pas de bouton, mais le MFT reste consultable', async () => {
      await sans.page.waitForSelector('#qui-mseb', LONGWAIT);
      await sans.page.click('#qui-mseb');
      await aller(sans.page, '#seance', '#sea-theme');
      assert.strictEqual(await sans.page.locator('#sea-go').count(), 0);
      assert.match(await txt(sans.page, '.box'), /^L'assistant n'est pas disponible ici\. Le MFT reste consultable\.$/);
      await sans.page.selectOption('#sea-theme', 'gilet');
      await sans.page.click('#sea-mft');
      await sans.page.waitForSelector('#mft-theme');
      assert.strictEqual(await txt(sans.page, '#mft-theme h3'), "S'équilibrer");
    });
    await sans.ctx.close();
  }

  console.log('Nouvelle navigation, Séance et Élèves (fausse plateforme), sur téléphone');
  {
    const { ctx, page, errors } = await open(browser, { viewport: { width: 390, height: 780 }, dsf: 2, nav2: true });
    const textes = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].map(x => x.textContent.trim()), sel);
    const toastDit = async re => { await page.waitForFunction(src => [...document.querySelectorAll('#toast .toast')].some(t => new RegExp(src).test(t.textContent)), re.source); };
    const etape = () => page.evaluate(() => { const a = document.querySelector('.steps [aria-current="step"]'); return a ? a.textContent : ''; });
    const noteDe = async id => { const e = await docOf(page, 'eleves/' + id), x = e.j[S8 + '_note_mseb']; return x ? x.txt : null; };
    const noteEcrite = (id, t) => page.waitForFunction(a => { const d = window.__MOCK.docs.get('eleves/' + a[0]), x = d && d.j && d.j[a[1]]; return !!x && x.txt === a[2]; }, [id, S8 + '_note_mseb', t]);
    await step('deux onglets, et la séance en page d\'accueil', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      await page.click('#qui-mseb');
      await page.waitForSelector('#soir-suite');
      assert.strictEqual(await txt(page, 'h1'), 'Séance');
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#tabs .tab')].filter(a => !a.hidden).map(a => a.textContent.trim())), ['Séance', 'Élèves', 'Programmes', 'Leçons', 'Club']);
      assert.strictEqual(await page.getAttribute('#tab-soir', 'aria-current'), 'page');
      assert.deepStrictEqual(await textes('.steps .step'), ['Palanquée', 'Préparer', 'Débrief']);
      assert.strictEqual(await etape(), 'Palanquée');
      assert.deepStrictEqual([await page.locator('#soir-2').isDisabled(), await page.locator('#soir-3').isDisabled(), await page.locator('#soir-suite').isDisabled()], [true, true, true]);
      assert.strictEqual(await txt(page, '#who-sub'), 'Changer');
      await noOverflow(page);
    });
    await step('temps 1 : on touche ses élèves, et la dernière note de chacun apparaît', async () => {
      await page.click('#pal-ex1'); await page.click('#pal-ex3');
      assert.strictEqual(await txt(page, '#tab-soir-n'), '2');
      assert.match(await txt(page, '#dern-ex1'), /^Camille R\.\s*Vendredi 27\/11 avec Paul T\.\s*Bonne aisance en grand bain\./);
      assert.match(await txt(page, '#dern-ex3'), /^Inès M\.\s*Vendredi 27\/11 avec Claire D\./);
      await noOverflow(page);
      await shot(page, 'nav2-1-palanquee');
      await page.click('#soir-suite');
      await page.waitForSelector('.gr-comp');
      assert.strictEqual(await etape(), 'Préparer');
    });
    await step('temps 2 : on choisit le geste du soir, rangé par compétence, et le cursus de chacun s\'affiche', async () => {
      assert.deepStrictEqual(await textes('.gr-comp h3'), ['Appliquer les conduites de sécurité', 'Retourner en surface', 'Se ventiler', "S'équilibrer", 'Communiquer', 'Respecter le milieu']);
      assert.deepStrictEqual((await textes('.gr-comp .by')).slice(0, 3), ['À travailler par tous', 'À travailler par tous', 'À travailler par Inès']);
      // Le nom du geste, sans la mention des prérequis qui le suit.
      assert.deepStrictEqual(await page.$$eval('#gr-c10 .geste', l => l.map(b => b.firstChild.textContent)), ['Surveiller son air', "Réagir à une panne d'air", 'Évoluer en palanquée', 'Réagir à un essoufflement']);
      assert.strictEqual(await page.locator('#cs-panne').count(), 0);
      await page.click('#go-seance');
      await toastDit(/^Choisissez d'abord un geste\.$/);
      await page.click('#ge-panne'); await page.click('#ge-vdm');
      assert.deepStrictEqual([await page.getAttribute('#ge-panne', 'aria-pressed'), await page.getAttribute('#ge-vdm', 'aria-pressed'), await page.getAttribute('#ge-air', 'aria-pressed')], ['true', 'true', 'false']);
      // Personne ne l'a encore travaillé : le cursus le dit, et l'étape proposée est l'initiation.
      assert.deepStrictEqual(await textes('#cs-vdm .cursus li'), ['Camille, jamais travaillé', 'Inès, jamais travaillé']);
      // Les prérequis de chaque geste, élève par élève, avec leur source. Une compétence acquise vaut prérequis prêt.
      assert.deepStrictEqual(await textes('#prq-a-vdm li'), ['Camille, remontée en expirant', 'Inès, dissociation bucco-nasale, lâcher et reprise d\'embout, remontée en expirant']);
      assert.strictEqual(await txt(page, '#prq-vdm .prq-verif'), 'À vérifier aussi dans l\'eau, savoir se poser capelé sur petit fond.');
      assert.strictEqual(await page.locator('#prq-d-vdm[open]').count(), 0, 'le détail est replié');
      await page.click('#prq-d-vdm summary');
      assert.deepStrictEqual(await page.$$eval('#prq-vdm .prq-l li', l => l.map(x => x.className + ' | ' + x.querySelector('b').textContent + ' | ' + [...x.querySelectorAll('.etat .pas')].map(p => p.className.split(' ')[1] + ':' + p.textContent).join(' / ') + (x.querySelector('.pas') ? '' : x.querySelector('.etat').textContent))), [
        'ok | Palmes, masque et tuba | pas-ok:Camille, acquis / pas-ok:Inès, acquis',
        'ko | Dissociation bucco-nasale | pas-ok:Camille, acquis / pas-ko:Inès, non acquis',
        'ko | Lâcher et reprise d\'embout | pas-ok:Camille, acquis / pas-ko:Inès, non acquis',
        'ko | Remontée en expirant | pas-ko:Camille, non acquis / pas-ko:Inès, non acquis',
        'info | Savoir se poser capelé sur petit fond | À vérifier par le moniteur']);
      assert.strictEqual(await txt(page, '#prq-vdm .prq-src'), 'Supports de formation initiateur E1. CODEP 01, stage initiateur');
      assert.strictEqual((await page.textContent('#prq-panne .prq-src')).trim(), 'Supports de formation initiateur E1');
      // Un geste sans prérequis le dit simplement, et son étiquette n'est pas signalée.
      await page.click('#ge-tuba');
      assert.strictEqual(await txt(page, '#prq-tuba .prq-vide'), 'Aucun prérequis.');
      assert.strictEqual(await page.locator('#ge-tuba .etq-prq').count(), 0);
      assert.strictEqual(await txt(page, '#ge-vdm .etq-prq'), 'Prérequis à revoir');
      await page.locator('#cs-vdm').screenshot({ path: path.join(SHOTS, 'nav2-2b-prerequis.png') });
      await page.click('#ge-tuba');
      assert.strictEqual(await page.locator('#cs-tuba').count(), 0);
      assert.strictEqual(await page.inputValue('#stade-vdm'), '1');
      assert.deepStrictEqual(await textes('#stade-vdm option'), ['Initiation', 'Perfectionnement', 'Maîtrise']);
      assert.match(await txt(page, '#cs-vdm .hint'), /^Étape proposée d'après le cursus\. Vous pouvez la changer\.$/);
      await page.click('#soir-tout');
      assert.strictEqual(await page.locator('.gr-comp').count(), 10);
      await page.click('#soir-tout');
      assert.strictEqual(await page.locator('.gr-comp').count(), 6);
      await noOverflow(page);
      await shot(page, 'nav2-2-preparer');
      // L'assistant prépare une seule séance avec les deux gestes, chacun à son étape : plus rien à choisir une seconde fois.
      await page.selectOption('#stade-panne', '2');
      assert.strictEqual(await page.locator('#soir-debrief').count(), 0);
      assert.match(await txt(page, '#soir-apres'), /^Après la plongée, touchez « Débrief » en haut de l'écran pour noter la séance\.$/);
      assert.match(await txt(page, '#go-seance'), /^Proposer un déroulé avec l'IA\s*L'assistant prépare la séance « Réagir à une panne d'air et Vidage de masque » pour ces élèves\.$/);
      // L'entrée vers l'assistant a la couleur des boutons de l'IA.
      assert.deepStrictEqual(await page.evaluate(() => { const b = document.createElement('button'); b.className = 'btn primary'; document.body.appendChild(b); const c = getComputedStyle(document.querySelector('#go-seance')), p = getComputedStyle(b), r = [c.backgroundColor === p.backgroundColor, c.color === p.color]; b.remove(); return r; }), [true, true]);
      await page.click('#go-seance');
      await page.waitForSelector('#sea-go');
      assert.deepStrictEqual(await textes('.sea-themes b'), ["Réagir à une panne d'air", 'Vidage de masque']);
      assert.deepStrictEqual(await textes('.sea-themes .by'), ['Perfectionnement', 'Initiation']);
      assert.strictEqual(await page.locator('#sea-theme').count(), 0);
      assert.strictEqual(await page.inputValue('#sea-duree'), '60');
      assert.deepStrictEqual(await textes('#sea-duree option'), ['15 minutes', '20 minutes', '30 minutes', '45 minutes', '60 minutes', '75 minutes']);
      assert.strictEqual((await txt(page, 'a.back')).trim(), 'Séance');
      assert.strictEqual(await page.getAttribute('#tab-soir', 'aria-current'), 'page');
      await page.click('#sea-mft-vdm');
      await page.waitForSelector('#mft-vdm');
      await page.click('#sea-go');
      await page.waitForSelector('#sea-plan');
      const envoi = await page.evaluate(() => window.__MOCK.sampleCalls.slice(-1)[0].input);
      assert.match(envoi, /<demande>\nThèmes de la séance, à enchaîner dans la même séance :\n1\. Réagir à une panne d'air \(compétence « Appliquer les conduites de sécurité » du Niveau 1\), étape perfectionnement\. But : Signaler la panne d'air et respirer sur l'octopus du guide de palanquée, sans précipitation\.\n2\. Vidage de masque \(compétence « Se ventiler » du Niveau 1\), étape initiation\. But : Vider son masque sous l'eau calmement, sans remonter, dans la zone de 0 à 6 m\.\nLieu : Grand bain, profondeur maximale 2 m\nTemps dans l'eau : 60 minutes\n/);
      assert.match(envoi, /- \[E1\] : 8 compétences acquises sur 10\. Réagir à une panne d'air, jamais travaillé\. Vidage de masque, jamais travaillé\./);
      assert.ok(envoi.includes('<fiche>\nCadre réglementaire de cette séance') && envoi.includes("\n\nCompétence « Appliquer les conduites de sécurité » :\n") && envoi.includes('\n\nCompétence « Se ventiler » :\n'), 'le cadre réglementaire et les deux fiches du club sont joints');
      assert.ok(!/Étape de la progression/.test(envoi.split('<demande>')[2] || envoi.split('<demande>')[1]), 'les étapes sont données thème par thème');
      assert.match(await txt(page, '#sea-plan .by'), /^Réagir à une panne d'air et Vidage de masque, grand bain, 2 m au plus, 60 minutes dans l'eau$/);
      // Sous la proposition, un gros bouton mène au débrief, pour noter après la plongée.
      assert.deepStrictEqual(await page.evaluate(() => { const e = document.querySelector('#sea-effacer'), n = document.querySelector('#sea-noter'); return [n.textContent, !!(e.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING)]; }), ['Noter la séance', true]);
      assert.match(await txt(page, '#sea-noter-aide'), /^Après la plongée\. Vous arrivez au débrief, pour dire où en est chaque élève\.$/);
      await noOverflow(page);
      await page.click('#sea-noter');
      await page.waitForSelector('.carte-el');
      assert.strictEqual(await etape(), 'Débrief');
      assert.strictEqual(await hash(page), '#soir');
      assert.deepStrictEqual(await textes('#carte-ex3 h4'), ["Réagir à une panne d'air", 'Vidage de masque', 'Se ventiler', 'Appliquer les conduites de sécurité']);
      // La séance proposée se relit depuis l'étape « Préparer ».
      await page.click('#soir-2');
      await page.waitForSelector('#go-seance');
      await page.click('#go-seance');
      await page.waitForSelector('#sea-plan');
      await page.click('a.back');
      await page.waitForSelector('#cs-vdm');
      assert.strictEqual(await page.getAttribute('#ge-vdm', 'aria-pressed'), 'true');
      assert.strictEqual(await page.inputValue('#stade-panne'), '2');
      assert.match(await txt(page, '#go-seance'), /^Séance préparée\s*Réagir à une panne d'air et Vidage de masque\. Touchez pour la relire\.$/);
    });
    await step('temps 3 : sur chaque carte, le geste du soir d\'abord, puis la compétence de la fiche', async () => {
      await page.click('#soir-3');
      await page.waitForSelector('.carte-el');
      assert.strictEqual(await etape(), 'Débrief');
      assert.deepStrictEqual(await textes('.carte-t h3'), ['Camille R.', 'Inès M.']);
      assert.deepStrictEqual(await textes('#carte-ex3 h4'), ["Réagir à une panne d'air", 'Vidage de masque', 'Se ventiler', 'Appliquer les conduites de sécurité']);
      // Chaque suivi a son bloc, avec son titre et sa phrase : les exercices de ce soir d'abord, les compétences officielles ensuite.
      assert.deepStrictEqual(await textes('#carte-ex3 .bloc-t'), ['Ce soir dans l\'eau', 'Compétences du Niveau 1']);
      assert.deepStrictEqual(await textes('#carte-ex3 .bloc-s'), ['Comment chaque exercice s\'est passé.', 'Les compétences officielles liées à cette séance. Changez-les seulement si ce soir fait avancer l\'élève.']);
      assert.deepStrictEqual(await textes('#bg-ex3 h4'), ["Réagir à une panne d'air", 'Vidage de masque']);
      assert.deepStrictEqual(await textes('#bc-ex3 h4'), ['Se ventiler', 'Appliquer les conduites de sécurité']);
      // Un exercice jamais noté le dit simplement.
      assert.deepStrictEqual(await textes('#bg-ex3 .trace'), ['Pas encore noté', 'Pas encore noté']);
      // Les deux blocs ne se confondent pas : chacun son fond.
      assert.notStrictEqual(await page.$eval('#bg-ex3', b => getComputedStyle(b).backgroundColor), await page.$eval('#bc-ex3', b => getComputedStyle(b).backgroundColor));
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#dg-ex3-vdm .seg button')].map(b => b.textContent)), ['Non acquis', 'Partiellement', 'Acquis']);
      await page.click('#gv-ex3-vdm-1'); await settle(page);
      const g = (await docOf(page, 'eleves/ex3')).j[S8 + '_g-vdm_mseb'];
      assert.deepStrictEqual(pick(g, ['k', 'ref', 'n', 'e', 'd', 'm']), { k: 'geste', ref: 'vdm', n: 1, e: 1, d: SEANCE, m: 'mseb' });
      assert.strictEqual(await page.getAttribute('#gv-ex3-vdm-1', 'aria-pressed'), 'true');
      await page.click('#gv-ex3-panne-0'); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/ex3')).j[S8 + '_g-panne_mseb'].e, 2, 'l\'étape choisie à la préparation est gardée');
      // La compétence officielle se valide à part, quand le moniteur la juge acquise.
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#deb-ex3-c5 .seg button')].map(b => b.textContent)), ['Non acquise', 'Partiellement', 'Acquise']);
      await page.click('#lv-ex3-c5-2'); await settle(page);
      assert.deepStrictEqual((await docOf(page, 'eleves/ex3')).comp.c5, { n: 2, d: SEANCE, m: 'mseb' });
      assert.match(await txt(page, '#carte-ex3 .carte-t'), /5\/10/);
      await page.click('#plus-ex1');
      assert.strictEqual(await page.locator('#carte-ex1 .pal-l').count(), 12);
      assert.match(await txt(page, '#bc-ex1 .bloc-s'), /^Les dix compétences officielles\./);
      assert.strictEqual(await page.locator('#carte-ex3 .pal-l').count(), 4, 'les autres cartes ne bougent pas');
      await page.click('#plus-ex1');
      assert.strictEqual(await page.locator('#carte-ex1 .pal-l').count(), 4);
      await noOverflow(page);
      await shot(page, 'nav2-3-debrief');
    });
    await step('le mot de chacun : une étiquette, la dictée au clavier, la correction par l\'IA', async () => {
      assert.deepStrictEqual(await textes('#carte-ex1 .etq'), ["À l'aise", 'Appréhension', 'Lestage à revoir', 'Prêt pour la validation']);
      await page.locator('#carte-ex1 .etq').nth(0).click();
      await noteEcrite('ex1', "À l'aise.");
      assert.strictEqual(await page.inputValue('#note-ex1'), "À l'aise.");
      await page.locator('#carte-ex1 .etq').nth(2).click();
      await noteEcrite('ex1', "À l'aise. Lestage à revoir.");
      await page.locator('#carte-ex1 .etq').nth(2).click();
      assert.strictEqual(await page.inputValue('#note-ex1'), "À l'aise. Lestage à revoir.", 'une étiquette déjà posée ne se répète pas');
      // Un mot tapé ou dicté part dès qu'on quitte le champ.
      await page.fill('#note-ex3', 'remontée a revoir avec Inès');
      await page.locator('#note-ex3').evaluate(t => t.blur());
      await noteEcrite('ex3', 'remontée a revoir avec Inès');
      await page.evaluate(() => { window.__MOCK.sampleReply = () => 'Remontée à revoir avec [E1].'; });
      await page.click('#ia-e-ex3');
      await page.waitForSelector('#ia-fait');
      assert.strictEqual(await page.inputValue('#note-ex3'), 'Remontée à revoir avec Inès.');
      assert.ok((await page.evaluate(() => window.__MOCK.sampleCalls.slice(-1)[0].input)).endsWith('<note>\nremontée a revoir avec [E1]\n</note>'));
      await page.click('#ia-garder');
    });
    await step('« Terminer la séance » : tout est enregistré, on arrive sur les élèves', async () => {
      // On complète un mot et on appuie aussitôt : quitter le champ enregistre le mot, et l'appui ne doit pas se perdre.
      await page.waitForTimeout(300);
      await page.fill('#note-ex1', "À l'aise. Lestage à revoir. Bonne séance.");
      await page.click('#soir-termine');
      await page.waitForSelector('#row-ex1');
      await toastDit(/^Séance notée pour 2 élèves$/);
      assert.strictEqual(await hash(page), '#promo');
      assert.strictEqual(await page.getAttribute('#tab-promo', 'aria-current'), 'page');
      await noteEcrite('ex3', 'Remontée à revoir avec Inès.');
      assert.strictEqual(await noteDe('ex1'), "À l'aise. Lestage à revoir. Bonne séance.");
      assert.match(await txt(page, '#row-ex3'), /5\/10[\s\S]*Vous avez noté la séance du 27\/11\./);
      // La palanquée reste pour la soirée, la séance repart du premier temps.
      await page.click('#tab-soir');
      await page.waitForSelector('#soir-suite');
      assert.strictEqual(await etape(), 'Palanquée');
      assert.strictEqual(await page.getAttribute('#pal-ex1', 'aria-pressed'), 'true');
    });
    await step('Élèves : trois vues sans changer d\'onglet', async () => {
      await page.click('#tab-promo');
      await page.waitForSelector('#promo-comps');
      assert.deepStrictEqual(await textes('.steps .step'), ['Liste', 'Compétences', 'Tableau']);
      assert.strictEqual(await txt(page, 'h1'), 'Élèves');
      await page.click('#promo-comps');
      await page.waitForSelector('.prep');
      assert.strictEqual(await txt(page, 'h1'), 'Compétences');
      const restes = (await textes('.prep .cpt')).map(t => parseInt(t, 10) || 0);
      assert.deepStrictEqual(restes, restes.slice().sort((a, b) => b - a), 'celles qui restent au plus grand nombre en premier : ' + restes.join(' '));
      assert.strictEqual(await page.locator('.tableau').count(), 0);
      await page.click('#promo-tableau');
      await page.waitForSelector('.tableau');
      assert.strictEqual(await page.locator('.prep').count(), 0);
      await noOverflow(page);
      // Depuis une compétence, on part noter ceux à qui elle reste : ils deviennent la palanquée, la compétence est prévue.
      await page.click('#promo-comps');
      await page.click('#prept-c6');
      await page.click('#prep-pal-c6');
      await page.waitForSelector('.carte-el');
      assert.strictEqual(await hash(page), '#soir');
      assert.deepStrictEqual(await textes('.carte-t h3'), ['Inès M.']);
      assert.deepStrictEqual(await textes('#carte-ex3 h4'), ["S'équilibrer"]);
    });
    await step('un élève sur une seule page : ses compétences à corriger d\'un appui, puis ses séances', async () => {
      await page.click('#tab-promo');
      await page.click('#promo-eleves');
      await page.click('#row-ex4');
      await page.waitForSelector('#comp-c1');
      assert.match(await txt(page, 'h1'), /^Hugo T\./);
      assert.strictEqual((await txt(page, 'a.back')).trim(), 'Élèves');
      assert.strictEqual(await page.locator('.steps').count(), 0, 'plus de sous-onglets');
      assert.strictEqual(await page.locator('.comps .comp').count(), 10);
      assert.ok(await page.locator('.journal > li').count() >= 1);
      assert.strictEqual(await page.getAttribute('#tab-promo', 'aria-current'), 'page');
      // La compétence suit ses gestes : un geste « Non acquis » ne la fait pas bouger, un geste « Partiellement » la fait passer
      // en « Partiellement », et si ce geste redescend, elle revient à « Non acquise ».
      const c0 = await page.evaluate(() => [...document.querySelectorAll('.gestes-pli')].map(d => d.id.slice(4)).find(id => document.querySelector('#lv-ex4-' + id + '-0').getAttribute('aria-pressed') === 'true'));
      assert.ok(c0, 'une compétence encore non acquise');
      // « Partiellement » suppose un geste partiellement acquis : sans lui, l'appli refuse et dit quoi faire.
      await page.click('#lv-ex4-' + c0 + '-1'); await settle(page);
      await toastDit(/^Aucun geste de cette compétence n'est encore partiellement acquis\. Notez un geste « Partiellement » ou « Acquis », la compétence suivra d'elle-même\.$/);
      assert.strictEqual(await page.getAttribute('#lv-ex4-' + c0 + '-0', 'aria-pressed'), 'true');
      await page.click('#gpl-' + c0 + ' summary');
      const g0 = await page.getAttribute('#gpl-' + c0 + ' button.g-l', 'data-t');
      const noter = async n => { if (!(await page.locator('#gpl-' + c0 + '[open]').count())) await page.click('#gpl-' + c0 + ' summary'); await page.click('#gb-' + g0); await page.waitForSelector('#gf-' + n); await page.click('#gf-' + n); await settle(page); };
      await noter(0);
      assert.strictEqual(await page.getAttribute('#lv-ex4-' + c0 + '-0', 'aria-pressed'), 'true', 'un geste non acquis ne suffit pas');
      await noter(1);
      assert.deepStrictEqual((await docOf(page, 'eleves/ex4')).comp[c0], { n: 1, d: SEANCE, m: 'mseb' });
      assert.strictEqual(await page.getAttribute('#lv-ex4-' + c0 + '-1', 'aria-pressed'), 'true');
      await noter(0);
      assert.strictEqual((await docOf(page, 'eleves/ex4')).comp[c0].n, 0);
      await noter(1);
      await noOverflow(page);
      await shot(page, 'nav2-4-eleve');
      // Les gestes de la compétence se déplient, et chacun se note d'un appui, même hors séance.
      await page.click('#gpl-c7 summary');
      await page.locator('#comp-c7').screenshot({ path: path.join(SHOTS, 'nav2-4b-gestes.png') });
      const gb = await page.getAttribute('#gpl-c7 button.g-l', 'data-t');
      await page.click('#gb-' + gb); await settle(page);
      assert.strictEqual(await page.locator('#modal .g-seg button').count(), 3);
      await page.screenshot({ path: path.join(SHOTS, 'nav2-4c-geste-fiche.png') });
      await page.click('#gf-2'); await settle(page);
      assert.strictEqual(await page.locator('#modal .sheet').count(), 0, 'la fenêtre se ferme');
      const jg = Object.values((await docOf(page, 'eleves/ex4')).j).find(x => x.k === 'geste' && x.ref === gb && x.d === SEANCE);
      assert.ok(jg && jg.n === 2 && jg.m === 'mseb' && jg.fiche === true, 'le geste est noté à mon nom');
      if (!(await page.locator('#gpl-c7[open]').count())) await page.click('#gpl-c7 summary');
      assert.match(await txt(page, '#gst-' + gb + ' .pas'), /^Acquis$/);
      // Tous les gestes d'une compétence acquis : la fiche propose de valider la compétence, sans le faire toute seule.
      const cid = await page.evaluate(() => [...document.querySelectorAll('.gestes-pli')].map(d => d.id.slice(4)).find(id => document.querySelector('#lv-ex4-' + id + '-2').getAttribute('aria-pressed') !== 'true'));
      assert.ok(cid, 'une compétence pas encore acquise');
      assert.strictEqual(await page.locator('#gt-' + cid).count(), 0);
      for (const t of await page.$$eval('#gpl-' + cid + ' button.g-l', l => l.map(b => b.dataset.t))) {
        if (!(await page.locator('#gpl-' + cid + '[open]').count())) await page.click('#gpl-' + cid + ' summary');
        await page.click('#gb-' + t); await page.waitForSelector('#gf-2');
        await page.click('#gf-2'); await settle(page);
      }
      assert.match(await txt(page, '#gt-' + cid), /^Tous les gestes de cette compétence sont acquis\.\s*Valider la compétence$/);
      assert.notStrictEqual((await docOf(page, 'eleves/ex4')).comp[cid] && (await docOf(page, 'eleves/ex4')).comp[cid].n, 2, 'la compétence n\'a pas bougé toute seule');
      await page.locator('#comp-' + cid).screenshot({ path: path.join(SHOTS, 'nav2-4e-tous-gestes.png') });
      await page.click('#gtv-' + cid); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/ex4')).comp[cid].n, 2);
      assert.strictEqual(await page.locator('#gt-' + cid).count(), 0);
      assert.strictEqual(await page.getAttribute('#lv-ex4-' + cid + '-2', 'aria-pressed'), 'true');
      // L'inverse : un geste noté non acquis sur une compétence acquise. Elle reste acquise, mais la fiche le signale et propose de la repasser en Partiellement.
      if (!(await page.locator('#gpl-c1[open]').count())) await page.click('#gpl-c1 summary');
      await page.locator('#gpl-c1 button.g-l').first().click(); await page.waitForSelector('#gf-0');
      await page.click('#gf-0'); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/ex4')).comp.c1.n, 2, 'la compétence ne redescend pas toute seule');
      assert.match(await txt(page, '#gr-c1'), /^Un geste n'est plus noté acquis\. La compétence reste acquise tant que vous ne la changez pas\.\s*Repasser en Partiellement$/);
      await page.locator('#comp-c1').screenshot({ path: path.join(SHOTS, 'nav2-4f-recul.png') });
      const acquisAvant = await page.evaluate(() => [...document.querySelectorAll('#gpl-c1 .pas')].filter(p => p.textContent === 'Acquis').length);
      await page.click('#grv-c1'); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/ex4')).comp.c1.n, 1);
      assert.strictEqual(await page.locator('#gr-c1').count(), 0);
      // Les autres gestes restent acquis : repasser la compétence en Partiellement n'efface rien.
      assert.strictEqual(await page.evaluate(() => [...document.querySelectorAll('#gpl-c1 .pas')].filter(p => p.textContent === 'Acquis').length), acquisAvant);
      assert.ok(acquisAvant >= 1);
      // Un geste mis par erreur en Partiellement se corrige en Non acquis, et la compétence suit.
      const ouvrir = async () => { if (!(await page.locator('#gpl-c1[open]').count())) await page.click('#gpl-c1 summary'); };
      await ouvrir(); await page.locator('#gpl-c1 button.g-l').first().click(); await page.waitForSelector('#gf-1');
      await page.click('#gf-1'); await settle(page);
      await ouvrir(); await page.locator('#gpl-c1 button.g-l').first().click(); await page.waitForSelector('#gf-0');
      await page.click('#gf-0'); await settle(page);
      assert.strictEqual(await page.$eval('#gpl-c1 li:first-child .pas', x => x.textContent), 'Non acquis');
      // La bulle d'aide, puis toutes les questions.
      await page.click('h2 .info-b'); await settle(page);
      assert.strictEqual(await txt(page, '#mt'), 'Gestes et compétences');
      await page.click('#info-faq'); await settle(page);
      assert.strictEqual(await page.locator('#faq details').count(), 19);
      await page.click('#faq-2 summary');
      assert.match(await txt(page, '#faq-2 p'), /choisissez «\u00a0Acquis\u00a0»/);
      await page.screenshot({ path: path.join(SHOTS, 'nav2-4d-faq.png') });
      await page.goBack(); await settle(page);
      await page.waitForSelector('#comp-c1');
      assert.strictEqual((await txt(page, '#gpl-c5 summary')).replace(/\s+/g, ' '), 'Les gestes 8 sur 8 acquis');
      // « Noter sa séance » : une palanquée de un, toutes ses compétences dépliées.
      await page.click('#noter-eleve');
      await page.waitForSelector('#carte-ex4');
      assert.strictEqual(await etape(), 'Débrief');
      assert.deepStrictEqual(await textes('.carte-t h3'), ['Hugo T.']);
      assert.strictEqual(await page.locator('#carte-ex4 .pal-l').count(), 10);
      assert.strictEqual(await txt(page, '#tab-soir-n'), '1');
    });
    await step('l\'onglet Club garde les moniteurs et les réglages, la pastille change de moniteur', async () => {
      await page.click('#tab-club');
      await page.waitForSelector('#go-mon');
      assert.strictEqual(await hash(page), '#club');
      assert.strictEqual(await page.getAttribute('#tab-club', 'aria-current'), 'page');
      assert.match(await txt(page, '#go-mon'), /^Moniteurs\s*3 moniteurs\. Ajouter, modifier, retirer\.$/);
      await page.click('#go-mon');
      await page.waitForSelector('#add-mon');
      assert.strictEqual(await page.getAttribute('#tab-club', 'aria-current'), 'page');
      await page.click('#btn-moniteur');
      await page.waitForSelector('#modal .pick');
      assert.ok(await page.locator('#modal .pick').count() >= 3, 'la pastille propose de changer de moniteur');
      await noOverflow(page);
      assert.deepStrictEqual(errors, []);
    });
    await step('le cursus suit : à la séance suivante, l\'appli sait ce qui a été fait et propose l\'étape', async () => {
      await page.keyboard.press('Escape');
      await page.waitForSelector('#modal .pick', { state: 'detached' });
      await page.click('#tab-promo');
      await page.click('#promo-eleves');
      await page.click('#row-ex3');
      await page.waitForSelector('#comp-c5');
      if (await page.locator('#gpl-c5').count()) await page.click('#gpl-c5 summary');
      const gst = await page.$$eval('#comp-c5 .gestes-el li', l => l.map(x => x.id + ' | ' + x.innerText.replace(/\n/g, ' / ')));
      assert.strictEqual(gst.length, 8);
      assert.strictEqual(gst[0], 'gst-dbn | Dissociation bucco-nasale / Acquis / Pas noté à part, la compétence est acquise');
      assert.strictEqual(gst[1], 'gst-vdm | Vidage de masque / Partiellement / 1 séance, dernière le 27/11 avec Seb');
      assert.match(await txt(page, '.journal > li:nth-child(1) .vus'), /Vidage de masque partiellement acquis/);
      // Une semaine plus tard, avec Inès seule.
      await page.click('#tab-soir');
      await page.waitForSelector('#date-btn');
      await page.click('#date-btn');
      await page.fill('#seance-date', '2026-12-04');
      await page.waitForSelector('#seance-date', { state: 'detached' });
      await page.click('#soir-1');
      for (const id of await page.evaluate(() => [...document.querySelectorAll('.pal-el[aria-pressed="true"]')].map(b => b.id))) await page.click('#' + id);
      await page.click('#pal-ex3');
      await page.click('#soir-suite');
      await page.waitForSelector('.gr-comp');
      await page.click('#soir-tout');
      await page.click('#ge-vdm');
      assert.deepStrictEqual(await textes('#cs-vdm .cursus li'), ['Inès, 1 séance, partiellement acquis le 27/11 avec Seb']);
      assert.strictEqual(await page.inputValue('#stade-vdm'), '2', 'déjà travaillé sans être maîtrisé : perfectionnement');
      await page.click('#soir-3');
      await page.waitForSelector('#dg-ex3-vdm');
      assert.match(await txt(page, '#dg-ex3-vdm .trace'), /^1 séance, partiellement acquis le 27\/11 avec Seb$/);
      await page.click('#gv-ex3-vdm-2'); await settle(page);
      assert.strictEqual((await docOf(page, 'eleves/ex3')).j['20261204_g-vdm_mseb'].e, 2);
      assert.deepStrictEqual(errors, []);
    });
    await step('les saisons : deux saisons en cours se trient, le Niveau 1 se valide, la nouvelle saison archive ceux qui ont fini', async () => {
      const ids = async () => page.$$eval('.card.el', l => l.map(a => a.id));
      await page.click('#tab-promo'); await page.waitForSelector('#row-ex1');
      // Hugo vient de la saison d'avant : on peut n'afficher qu'une saison.
      assert.deepStrictEqual(await textes('.saisons .chip-s'), ['Toutes', '2026-2027', '2025-2026']);
      await page.click('#sais-2'); await settle(page);
      assert.deepStrictEqual(await ids(), ['row-ex4']);
      await page.click('#sais-0'); await settle(page);
      assert.strictEqual((await ids()).length, 4);
      await page.screenshot({ path: path.join(SHOTS, 'nav2-6-saisons.png') });
      // Noa a tout acquis : sa fiche propose de valider le Niveau 1.
      await page.click('#row-ex2'); await page.waitForSelector('#valider-n1');
      await page.click('#valider-n1'); await page.waitForSelector('#clore-ok');
      assert.strictEqual(await page.locator('.clore .hint').count(), 0, 'tout est acquis, pas d\'avertissement');
      await page.click('#clore-ok'); await settle(page);
      const noa = await docOf(page, 'eleves/ex2');
      assert.strictEqual(noa.archive, true);
      assert.deepStrictEqual(noa.fin, { r: 'valide', d: noa.fin.d, m: 'mseb' });
      assert.match(await txt(page, '#issue'), /^Niveau 1 validé le \d\d\/\d\d\/\d{4} avec Seb\. Remettre en formation$/);
      assert.strictEqual(await page.locator('#noter-eleve').count(), 0);
      // La nouvelle saison, depuis l'onglet Club.
      await page.click('#tab-club'); await page.waitForSelector('#sz-btn');
      await page.click('#sz-btn'); await page.waitForSelector('#sz-nom');
      assert.strictEqual(await page.inputValue('#sz-nom'), 'N1 2027-2028');
      assert.match(await txt(page, '#sz-reste'), /Hugo T\., N1 2025-2026/);
      await page.screenshot({ path: path.join(SHOTS, 'nav2-6b-nouvelle-saison.png') });
      await page.click('#sz-ok'); await settle(page);
      assert.strictEqual((await docOf(page, 'club/config')).groupe, 'N1 2027-2028');
      assert.match(await txt(page, '#toast'), /^Saison N1 2027-2028 ouverte/);
      assert.strictEqual(await page.inputValue('#c-groupe'), 'N1 2027-2028');
      // Les archives, rangées par saison, avec leur issue.
      await page.click('#tog-arch2'); await page.waitForSelector('#row-ex2');
      assert.deepStrictEqual(await textes('.grp-s h2'), ['N1 2026-2027']);
      assert.match(await txt(page, '#row-ex2 .issue'), /^Niveau 1 validé le /);
      await page.screenshot({ path: path.join(SHOTS, 'nav2-6c-archives.png') });
      assert.deepStrictEqual(errors, []);
    });
    await ctx.close();
    const ro = await open(browser, { viewport: { width: 390, height: 780 }, nav2: true, opt: { canWrite: false } });
    await step('en lecture seule : les élèves se lisent, la séance ne se note pas', async () => {
      await ro.page.waitForFunction(() => /lecture seule/.test(document.getElementById('main').textContent), null, LONGWAIT);
      assert.match(await txt(ro.page, '.empty'), /^En lecture seule, on ne note pas de séance\. Le suivi se lit dans l'onglet Élèves\.$/);
      await ro.page.click('#tab-promo');
      await ro.page.waitForSelector('#row-ex1');
      await ro.page.click('#row-ex1');
      await ro.page.waitForSelector('#comp-c1');
      assert.strictEqual(await ro.page.locator('#noter-eleve').count(), 0);
      assert.strictEqual(await ro.page.locator('.seg button[disabled]').count(), 30);
    });
    await ro.ctx.close();
  }

  console.log('Les programmes, à part du suivi du Niveau 1 (fausse plateforme), sur téléphone');
  {
    const { ctx, page, errors } = await open(browser, { viewport: { width: 390, height: 780 }, dsf: 2, nav2: true });
    const textes = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].map(x => x.textContent.trim()), sel);
    const toastDit = async re => { await page.waitForFunction(src => [...document.querySelectorAll('#toast .toast')].some(t => new RegExp(src).test(t.textContent)), re.source); };
    const dernier = () => page.evaluate(() => { const c = window.__MOCK.sampleCalls; return c[c.length - 1].input; });
    const eleves = () => page.evaluate(() => JSON.stringify([...window.__MOCK.docs.entries()].filter(e => e[0].startsWith('eleves/'))));
    const choisir = async (sel, v) => { await page.selectOption(sel, v); await settle(page); };
    const etapes = niv => page.evaluate(niv => { const h = document.getElementById('fo-p-' + niv); let e = h.nextElementSibling; while (e && !e.matches('ol.fo-etapes') && e.tagName !== 'H3') e = e.nextElementSibling;
      return e && e.matches('ol.fo-etapes') ? [...e.querySelectorAll('li')].map(li => (li.querySelector('.fo-prof') ? li.querySelector('.fo-prof').textContent : '-') + ' | ' + li.querySelector('.fo-tx').firstChild.textContent) : []; }, niv);
    let avant = '';
    await step('un onglet « Programmes », deux déroulés, rien du suivi des élèves', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      await page.click('#qui-mseb');
      await page.waitForSelector('#soir-suite');
      avant = await eleves();
      await page.click('#tab-prog');
      await page.waitForSelector('#go-fosse');
      assert.strictEqual(await txt(page, 'h1'), 'Programmes');
      assert.strictEqual(await page.getAttribute('#tab-prog', 'aria-current'), 'page');
      assert.strictEqual(await page.getAttribute('#tab-soir', 'aria-current'), null);
      assert.match(await txt(page, '#prog-sub'), /^Des déroulés à préparer et à partager, à part du suivi du Niveau 1\. Rien n'est noté sur les élèves\.$/);
      assert.match(await txt(page, '#go-niveau'), /^Séance tous niveaux\s*Niveau 1, 2 ou 3, seuls ou ensemble, avec ou sans scaphandre\. En piscine de 2 m comme en fosse\.$/);
      assert.match(await txt(page, '#go-fosse'), /^Programme fosse\s*Une sortie en fosse avec plusieurs groupes, chacun avec son encadrant et sa profondeur\.$/);
      assert.strictEqual(await page.locator('#main .card.lien').count(), 3, 'deux déroulés et le carnet');
      await noOverflow(page);
      await shot(page, 'prog-1-accueil', false);
    });
    await step('programme fosse : la profondeur de chaque groupe vient du fond, du niveau et de l\'encadrant', async () => {
      await page.click('#go-fosse');
      await page.waitForSelector('#fo-fond');
      assert.strictEqual(await txt(page, 'h1'), 'Programme fosse');
      assert.strictEqual(await page.getAttribute('#tab-prog', 'aria-current'), 'page');
      assert.deepStrictEqual([await page.inputValue('#fo-fond'), await page.inputValue('#fo-petit'), await page.inputValue('#fo-duree')], ['20', '5', '60']);
      assert.deepStrictEqual(await textes('#fo-nivs button'), ['Niveau 1', 'Niveau 2', 'Niveau 3']);
      assert.strictEqual(await page.locator('.fo-g').count(), 0);
      await page.click('#fo-go');
      await toastDit(/^Touchez d'abord les niveaux présents\.$/);
      for (const n of ['N1', 'N2', 'N3']) { await page.click('#fo-on-' + n); await settle(page); }
      assert.deepStrictEqual(await textes('.fo-g h3'), ['Niveau 1', 'Niveau 2', 'Niveau 3']);
      assert.match(await txt(page, '#fo-max-N1'), /^Choisissez l'encadrant pour connaître la profondeur maximale du groupe\.$/);
      await page.click('#fo-go');
      await toastDit(/^Choisissez l'encadrant du groupe Niveau 1\.$/);
      // Les moniteurs du club sont proposés avec leur niveau, puis un niveau sans nom.
      assert.deepStrictEqual(await textes('#fo-enc-N1 option'), ['Choisir', 'Claire D. (E2)', 'Paul T. (E3)', 'Seb (E1)', 'Moniteur E1', 'Moniteur E2', 'Moniteur E3', 'Moniteur E4']);
      // Un E1 garde son groupe entre 0 et 6 m, même dans une fosse de 20 m.
      await choisir('#fo-enc-N1', 'm:mseb');
      assert.strictEqual(await txt(page, '#fo-max-N1'), 'Jusqu\'à 6 m, c\'est la limite d\'un encadrant E1.');
      assert.strictEqual(await page.locator('#fo-zone-N1').count(), 0);
      // Avec un E2, le Niveau 1 descend jusqu'au fond, mais le MFT garde l'enseignement entre 0 et 6 m.
      await choisir('#fo-enc-N1', 'm:mclaire');
      assert.strictEqual(await txt(page, '#fo-max-N1'), 'Jusqu\'à 20 m, c\'est le fond de la fosse.');
      assert.strictEqual(await txt(page, '#fo-zone-N1'), 'Le MFT Niveau 1 place l\'enseignement et la validation entre 0 et 6 m. Au-delà, le plongeur s\'accoutume à la profondeur, progressivement.');
      // Niveau 2 avec un E1 : 6 m. Le manuel de l'initiateur lui confie le Niveau 2 entre 0 et 6 m, il n'y a rien à signaler.
      await choisir('#fo-enc-N2', 'E1');
      assert.strictEqual(await txt(page, '#fo-max-N2'), 'Jusqu\'à 6 m, c\'est la limite d\'un encadrant E1.');
      assert.strictEqual(await page.locator('#fo-ga-N2-0').count(), 0);
      await choisir('#fo-enc-N2', 'm:mpaul');
      assert.strictEqual(await txt(page, '#fo-max-N2'), 'Jusqu\'à 20 m, c\'est le fond de la fosse.');
      assert.strictEqual(await page.locator('#fo-ga-N2-0').count(), 0);
      // Niveau 3 : il faut un E2 au moins. Avec un E2, rien à signaler.
      await choisir('#fo-enc-N3', 'E1');
      assert.match(await txt(page, '#fo-ga-N3-0'), /^Le Niveau 3 demande un encadrant E2 au moins\.\s*Manuel de l'initiateur FFESSM$/);
      await choisir('#fo-enc-N3', 'E2');
      assert.strictEqual(await page.locator('#fo-ga-N3-0').count(), 0);
      // Une fosse de 40 m : chacun s'arrête à sa propre limite.
      await choisir('#fo-fond', '40');
      assert.strictEqual(await txt(page, '#fo-max-N1'), 'Jusqu\'à 20 m, c\'est la limite d\'un encadrant E2.');
      assert.strictEqual(await txt(page, '#fo-max-N2'), 'Jusqu\'à 40 m, c\'est le fond de la fosse.');
      assert.match(await txt(page, '#fo-zone-N2'), /^Le MFT Niveau 2 place l'enseignement et la validation entre 0 et 20 m\./);
      assert.strictEqual(await txt(page, '#fo-max-N3'), 'Jusqu\'à 20 m, c\'est la limite d\'un encadrant E2.');
      await choisir('#fo-enc-N1', 'E4');
      assert.strictEqual(await txt(page, '#fo-max-N1'), 'Jusqu\'à 20 m, c\'est la limite d\'un plongeur en formation Niveau 1.');
      await choisir('#fo-enc-N1', 'm:mclaire');
      await choisir('#fo-fond', '20');
      // Plus de 4 plongeurs dans un groupe, au-delà de 6 m de fond.
      await choisir('#fo-n-N2', '6');
      assert.match(await txt(page, '#fo-ga-N2-0'), /^Ce groupe compte 6 plongeurs\. Dans une fosse de plus de 6 m, une palanquée en enseignement compte 4 élèves au plus\. Répartissez-les en plusieurs palanquées, chacune avec son encadrant\.\s*Annexe III-16 a$/);
      await choisir('#fo-n-N2', '4');
      // Le directeur de plongée d'une fosse de plus de 6 m est au moins E3.
      assert.match(await txt(page, '#fo-cadre-ok'), /^Cette fosse suit les règles du milieu naturel\. L'appli plafonne la profondeur de chaque groupe et écarte toute étape qui la dépasse\.$/);
      await choisir('#fo-dp', 'm:mclaire');
      assert.match(await txt(page, '#fo-cadre-a0'), /^Dans une fosse de plus de 6 m, le directeur de plongée est au moins E3 \(MF1\)\.\s*Art\. A322-98 et annexe III-15 a$/);
      await choisir('#fo-dp', 'm:mpaul');
      assert.strictEqual(await page.locator('#fo-cadre-a0').count(), 0);
      // Une fosse de 6 m est un bassin : tout le monde s'arrête au fond.
      await choisir('#fo-fond', '6');
      assert.match(await txt(page, '#fo-cadre-ok'), /^Cette fosse est un bassin de 6 m au plus\.$/);
      assert.strictEqual(await txt(page, '#fo-max-N2'), 'Jusqu\'à 6 m, c\'est le fond de la fosse.');
      await choisir('#fo-fond', '20');
      await page.click('#fo-on-N3'); await settle(page);
      assert.deepStrictEqual(await textes('.fo-g h3'), ['Niveau 1', 'Niveau 2']);
      // Les compétences proposées : celles du MFT de chaque niveau qui se travaillent en fosse.
      assert.strictEqual(await page.locator('#fo-g-N1 .etq').count(), 9);
      assert.strictEqual(await page.locator('#fo-c-N1-c7').count(), 0, 'Respecter le milieu se travaille en milieu naturel');
      assert.strictEqual(await page.locator('#fo-g-N2 .etq').count(), 10);
      assert.match(await page.getAttribute('#fo-mft-N2', 'href'), /ManuelFormationList\/Download\/d7c761c8/);
      await page.click('#fo-regles'); await settle(page);
      const regles = await textes('#fo-cadre-regles li');
      assert.ok(regles.some(r => /^Une fosse de plus de 6 m suit les règles du milieu naturel\.\s*Art\. A322-98$/.test(r)));
      assert.ok(regles.some(r => /^Des plongeurs en formation Niveau 2 évoluent jusqu'à 20 m avec un encadrant E2 au moins, et jusqu'à 40 m avec un E3 au moins\.\s*Art\. A322-85 et annexe III-16 a$/.test(r)));
      assert.ok(regles.some(r => /^Un E1 enseigne du débutant au Niveau 2 entre 0 et 6 m, en piscine comme en milieu naturel\. Un E2 enseigne jusqu'à 20 m, jusqu'au Niveau 4, sous la direction d'un E3 au moins\.\s*Manuel de l'initiateur FFESSM$/.test(r)));
      assert.ok(regles.some(r => /^En piscine ou en fosse, on s'entraîne\. Le MFT demande que les compétences du Niveau 2 soient acquises en milieu naturel, piscines et fosses exclues\.\s*MFT Niveau 2$/.test(r)));
      assert.match(await txt(page, '#fo-cadre .hint'), /relues en décembre 2026/);
      await page.click('#fo-regles'); await settle(page);
      await noOverflow(page);
      await shot(page, 'prog-2-fosse');
    });
    await step('« Proposer le programme » : la demande part sans aucun nom, avec le cadre et le MFT de chaque niveau', async () => {
      await page.fill('#fo-heure', '10:05'); await page.dispatchEvent('#fo-heure', 'change'); await settle(page);
      await page.click('#fo-c-N2-n2e1'); await settle(page);
      await page.click('#fo-c-N2-n2a4'); await settle(page);
      assert.strictEqual(await page.getAttribute('#fo-c-N2-n2a4', 'aria-pressed'), 'true');
      const n0 = await page.evaluate(() => window.__MOCK.sampleCalls.length);
      await page.click('#fo-go');
      await page.waitForSelector('#fo-plan');
      assert.strictEqual(await page.evaluate(() => window.__MOCK.sampleCalls.length), n0 + 1);
      const envoi = await dernier();
      assert.ok(envoi.startsWith('Tu aides le directeur de plongée d\'un club FFESSM à préparer le programme d\'une séance en fosse'));
      const demande = envoi.slice(envoi.lastIndexOf('<demande>\n') + 10, envoi.lastIndexOf('\n</demande>')).split('\n');
      assert.deepStrictEqual(demande, ['Séance en fosse du vendredi 27 novembre.', 'Bassins : Fosse, fond à 20 m. Petit bassin, fond à 5 m.', 'Mise à l\'eau : 10 h 05. Temps dans l\'eau : 60 minutes.', 'Groupes :',
        '1. « Niveau 1 » : 4 plongeurs en formation Niveau 1, encadrés par un E2. Profondeur maximale 20 m. Zone d\'enseignement du MFT : 0 à 6 m. Au-delà, ne propose aucun exercice, seulement une évolution pour s\'accoutumer à la profondeur. À travailler : au choix parmi les compétences de son niveau dans la fiche, en variant.',
        '2. « Niveau 2 » : 4 plongeurs en formation Niveau 2, encadrés par un E3. Profondeur maximale 20 m. À travailler : « Intervenir et porter assistance à un plongeur en difficulté », « Ventiler et s\'équilibrer ».']);
      for (const nom of ['Claire', 'Paul', 'Seb', 'Camille', 'Inès', 'Hugo', 'Noa']) assert.ok(!envoi.includes(nom), 'aucun nom ne part : ' + nom);
      const fiche = envoi.slice(envoi.lastIndexOf('<fiche>\n') + 8, envoi.lastIndexOf('\n</fiche>'));
      assert.ok(fiche.startsWith('Cadre réglementaire de cette séance (Code du sport et MFT de la FFESSM). Respecte-le à la lettre et n\'ajoute aucune autre règle chiffrée.\n- Une fosse de plus de 6 m suit les règles du milieu naturel. (art. A322-98)'));
      assert.ok(fiche.includes('MFT Niveau 1 de la FFESSM, version de décembre 2025.'));
      assert.ok(fiche.includes('MFT Niveau 2 de la FFESSM, version de mai 2026.'));
      assert.ok(fiche.includes('Compétence « Ventiler et s\'équilibrer » :\n- Technique : Passage d\'embout à tuba'));
      assert.ok(fiche.includes('embout en bouche, sur un trajet vertical n\'excédant pas 10 m') === false, 'seules les compétences choisies du Niveau 2 partent');
      assert.ok(!fiche.includes('Compétence « Communiquer avec le GP »'));
      assert.ok(!fiche.includes('- Comportement :') && !fiche.includes('- Théorie :'), 'pour un programme, la technique et l\'évaluation suffisent');
      assert.ok(!fiche.includes('fiche de sécurité'), 'les règles d\'organisation restent à l\'écran');
    });
    await step('le programme : des étapes numérotées par groupe, celles qui dépassent sont écartées', async () => {
      assert.strictEqual(await txt(page, '#fo-plan h2'), 'Programme proposé');
      assert.strictEqual(await txt(page, '#fo-plan .by'), 'Fosse de 20 m, petit bassin de 5 m, mise à l\'eau à 10 h 05, 60 minutes dans l\'eau');
      assert.match(await txt(page, '#fo-plan .box.warn'), /^Proposition de l'IA à partir du MFT de la FFESSM\. Le directeur de plongée la relit et l'adapte, il reste responsable de la plongée\.$/);
      assert.deepStrictEqual(await textes('#fo-plan > h3'), ['Avant la mise à l\'eau', 'Niveau 1', 'Niveau 2', 'Fin de séance']);
      assert.strictEqual(await txt(page, '#fo-p-N1 + .by'), 'Avec Claire D. (E2), 4 plongeurs, jusqu\'à 20 m');
      assert.strictEqual(await txt(page, '#fo-p-N2 + .by'), 'Avec Paul T. (E3), 4 plongeurs, jusqu\'à 20 m');
      // Niveau 1 : le vidage de masque à 12 m sort, le MFT place les exercices entre 0 et 6 m. L'accoutumance à 15 m reste.
      assert.deepStrictEqual(await etapes('N1'), ['Surface | Saut droit et signe OK', '5 m | Canard, toucher le fond, deux fois', '6 m | Vidage de masque à genoux', '15 m | Évolution le long de la paroi pour s\'accoutumer à la profondeur']);
      assert.match(await txt(page, '#fo-ec-N1'), /^1 étape écartée par l'appli\.\s*Vidage de masque en pleine eau\s*Le MFT Niveau 1 place les exercices entre 0 et 6 m\.$/);
      // Niveau 2 : trop profond, plus profond que le petit bassin, ou remontée sans embout, l'étape sort. Une distance de nage n'est pas une profondeur.
      assert.deepStrictEqual(await etapes('N2'), ['5 m | Saut droit, descente à 5 m et stabilisation', '18 m | Lâcher et reprise d\'embout sur signe du moniteur',
        '20 m | Assistance d\'un équipier de 20 m à 5 m, arrêt marqué entre 5 et 3 m', '5 m | Lancer le parachute, puis nage de 50 m en surface']);
      assert.match(await txt(page, '#fo-ec-N2'), /^3 étapes écartées par l'appli\.\s*Remontée sans embout de 18 m à 10 m\s*Le MFT Niveau 2 décrit la remontée en expiration embout en bouche\.\s*Descente au fond\s*Elle dépassait la limite de 20 m de ce groupe\.\s*Deux tours de bassin\s*Elle dépassait le fond du petit bassin, 5 m\.$/);
      assert.deepStrictEqual(await textes('#fo-p-N2 ~ ol.fo-etapes small'), ['Fosse', 'Fosse', 'Fosse', 'Fosse']);
      // Le cadre réglementaire du moment se déplie.
      assert.strictEqual(await page.getAttribute('#fo-plan-cadre', 'open'), null);
      await page.click('#fo-plan-cadre summary');
      assert.ok((await page.locator('#fo-plan-cadre li').count()) >= 9);
      await page.click('#fo-plan-cadre summary');
      await noOverflow(page);
      await page.locator('#fo-plan').screenshot({ path: path.join(SHOTS, 'prog-3-programme.png') });
    });
    await step('programme fosse : la sortie se garde dans le carnet, avec le programme comme point de départ', async () => {
      assert.match(await txt(page, '#fo-carnet'), /^Garder cette sortie dans le carnet$/);
      await page.click('#fo-carnet');
      await page.waitForSelector('#cn-form');
      assert.strictEqual(await txt(page, 'h1'), 'Enregistrer une séance');
      assert.strictEqual(await page.getAttribute('#tab-prog', 'aria-current'), 'page');
      assert.strictEqual(await page.inputValue('#cn-lieu'), 'Fosse de 20 m');
      assert.strictEqual(await page.inputValue('#cn-date'), SEANCE);
      assert.match(await page.inputValue('#cn-fait'), /^Programme fosse/);
      assert.match(await page.inputValue('#cn-fait'), /Vidage de masque à genoux/);
      assert.deepStrictEqual(await keys(page, 'sorties/'), [], 'rien n\'est écrit avant d\'enregistrer');
      await page.click('#cn-annuler');
      await page.waitForSelector('#cn-vide');
      await page.click('.back');
      await page.waitForSelector('#go-fosse');
      await page.click('#go-fosse');
      await page.waitForSelector('#fo-plan');
    });
    await step('les garde-fous lisent les profondeurs écrites dans le texte, pas seulement l\'étiquette', async () => {
      await choisir('#fo-enc-N1', 'm:mseb');
      await page.evaluate(() => { window.__MOCK.sampleFosse = ['## Avant la mise à l\'eau', '- Gréer.', '## Niveau 1',
        '- [3 m | Fosse] Palmage sur 25 m le long du bord', '- [5 m | Fosse] Nage de 50 m en capelé puis descente à 5 m', '- [4 m | Fosse] Descente jusqu\'à 8 mètres',
        '- [6 m | Fosse] Stabilisation entre 7 et 5 m', '- Remontée lente, arrêt de 3 minutes à 3 m', '- [6,5 m | Fosse] Poumon ballast',
        '- [Surface | Fosse] Signe OK', '- [Petit bassin | 2 à 4 m] Palmage', '- [Fosse | 5 à 9 m] Descente',
        '## Niveau 2', '- [18 m | Fosse] Remontée en expiration contrôlée de 18 m à 5 m, embout en bouche', '- [15 m | Fosse] Remontée en expiration contrôlée de 15 m à 6 m, embout en bouche',
        '## Fin de séance', '- Ranger.'].join('\n'); });
      await page.click('#fo-go');
      await page.waitForFunction(() => /Palmage sur 25/.test(document.getElementById('fo-plan').textContent));
      assert.strictEqual(await txt(page, '#fo-p-N1 + .by'), 'Avec Seb (E1), 4 plongeurs, jusqu\'à 6 m');
      assert.deepStrictEqual(await etapes('N1'), ['3 m | Palmage sur 25 m le long du bord', '5 m | Nage de 50 m en capelé puis descente à 5 m', '- | Remontée lente, arrêt de 3 minutes à 3 m', 'Surface | Signe OK', '4 m | Palmage']);
      assert.match(await txt(page, '#fo-ec-N1'), /^4 étapes écartées par l'appli\.\s*Descente jusqu'à 8 mètres\s*Elle dépassait la limite de 6 m de ce groupe\.\s*Stabilisation entre 7 et 5 m\s*Elle dépassait la limite de 6 m de ce groupe\.\s*Poumon ballast\s*Elle dépassait la limite de 6 m de ce groupe\.\s*Descente\s*Elle dépassait la limite de 6 m de ce groupe\.$/);
      assert.deepStrictEqual(await etapes('N2'), ['15 m | Remontée en expiration contrôlée de 15 m à 6 m, embout en bouche']);
      assert.match(await txt(page, '#fo-ec-N2'), /^1 étape écartée par l'appli\.\s*Remontée en expiration contrôlée de 18 m à 5 m, embout en bouche\s*Le MFT Niveau 2 limite la remontée en expiration à un trajet de 10 m\.$/);
    });
    await step('« Partager le programme » : un texte simple, sans les étapes écartées', async () => {
      await page.evaluate(() => { window.__copie = ''; Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: t => { window.__copie = t; return Promise.resolve(); } }, configurable: true }); });
      await page.click('#fo-partager');
      await toastDit(/^Copié\. Collez-le dans votre messagerie\.$/);
      const t = (await page.evaluate(() => window.__copie)).split('\n');
      assert.deepStrictEqual(t, ['Programme fosse du vendredi 27 novembre', 'Fosse de 20 m, petit bassin de 5 m, mise à l\'eau à 10 h 05, 60 minutes dans l\'eau.', '', 'Avant la mise à l\'eau', '- Gréer.', '',
        'Niveau 1. Avec Seb (E1), 4 plongeurs, jusqu\'à 6 m.', '1. Fosse, 3 m. Palmage sur 25 m le long du bord', '2. Fosse, 5 m. Nage de 50 m en capelé puis descente à 5 m', '3. Remontée lente, arrêt de 3 minutes à 3 m', '4. Fosse, surface. Signe OK', '5. Petit bassin, 4 m. Palmage', '',
        'Niveau 2. Avec Paul T. (E3), 4 plongeurs, jusqu\'à 20 m.', '1. Fosse, 15 m. Remontée en expiration contrôlée de 15 m à 6 m, embout en bouche', '', 'Fin de séance', '- Ranger.', '',
        'Proposition préparée avec Monibulle à partir du MFT de la FFESSM. Le directeur de plongée l\'adapte et reste responsable de la plongée.']);
      // Sans presse-papiers, le texte s'affiche pour être copié à la main.
      await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('non')) }, configurable: true }); });
      await page.click('#fo-partager');
      await page.waitForSelector('#partage-txt');
      assert.ok((await page.inputValue('#partage-txt')).startsWith('Programme fosse du vendredi 27 novembre\n'));
      await noOverflow(page);
      await page.click('[data-action="fermer-modal"]');
    });
    await step('le programme reste sur l\'appareil pour sa date, et s\'efface d\'un appui', async () => {
      await page.click('#tab-prog');
      await page.waitForSelector('#go-fosse');
      assert.match(await txt(page, '#go-fosse'), /^Programme fosse\s*Dernier programme\. Vendredi 27 novembre\. Touchez pour le relire\.$/);
      await page.reload();
      await page.waitForSelector('#go-fosse', LONGWAIT);
      await page.click('#go-fosse');
      await page.waitForSelector('#fo-plan');
      assert.deepStrictEqual([await page.inputValue('#fo-enc-N1'), await page.inputValue('#fo-enc-N2'), await page.inputValue('#fo-heure'), await page.inputValue('#fo-dp')], ['m:mseb', 'm:mpaul', '10:05', 'm:mpaul']);
      assert.strictEqual(await page.getAttribute('#fo-c-N2-n2a4', 'aria-pressed'), 'true');
      // Une autre date : les réglages restent, le programme d'un autre jour ne s'affiche pas.
      await page.click('#date-btn');
      await page.fill('#seance-date', '2026-12-04'); await settle(page);
      assert.strictEqual(await page.locator('#fo-plan').count(), 0);
      assert.strictEqual(await page.inputValue('#fo-enc-N2'), 'm:mpaul');
      await page.click('#date-btn');
      await page.fill('#seance-date', SEANCE); await settle(page);
      await page.waitForSelector('#fo-plan');
      await page.click('#fo-effacer'); await settle(page);
      assert.strictEqual(await page.locator('#fo-plan').count(), 0);
      assert.strictEqual(await txt(page, '#fo-go'), 'Proposer le programme');
    });
    const presses = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].map(b => b.textContent + ' ' + b.getAttribute('aria-pressed')), sel);
    const copie = () => page.evaluate(() => { window.__copie = ''; Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); Object.defineProperty(navigator, 'clipboard', { value: { writeText: t => { window.__copie = t; return Promise.resolve(); } }, configurable: true }); });
    await step('séance tous niveaux : un, deux ou trois niveaux, la profondeur et les alertes suivent le groupe et le moniteur', async () => {
      await page.click('#tab-prog');
      await page.click('#go-niveau');
      await page.waitForSelector('#nv-niv-N2');
      assert.strictEqual(await txt(page, 'h1'), 'Séance tous niveaux');
      assert.match(await txt(page, '.sub'), /Cette séance ne touche pas au suivi des élèves\.$/);
      assert.deepStrictEqual(await presses('#nv-nivs button'), ['Niveau 1 false', 'Niveau 2 true', 'Niveau 3 false']);
      assert.deepStrictEqual(await presses('.nv-mode button'), ['Avec scaphandre true', 'Sans scaphandre false']);
      // On ouvre sur la réalité des clubs : la piscine, 2 m de fond. L'écran dit en clair qui encadre : un E1 suffit pour des Niveau 2.
      assert.deepStrictEqual([await page.inputValue('#nv-lieu'), await page.inputValue('#nv-prof')], ['bassin', '2']);
      assert.strictEqual(await txt(page, 'label[for="nv-prof"]'), 'Fond du bassin');
      assert.deepStrictEqual(await textes('#nv-prof option'), ['1,5 m', '2 m', '3 m', '4 m', '5 m', '6 m']);
      assert.match(await txt(page, '#nv-prof-aide'), /^En petit bassin, l'assistant prépare les gestes de base de la compétence et dit ce qui restera pour la fosse ou le milieu naturel\.$/);
      assert.strictEqual(await txt(page, '#nv-requis'), 'Cette séance demande un encadrant E1 au moins.');
      assert.strictEqual(await txt(page, '#nv-dp'), 'Le directeur de plongée est au moins E1.');
      assert.strictEqual(await page.locator('#nv-cadre-a0').count(), 0);
      // Avec des Niveau 3 dans le groupe, il faut un E2. Seb est E1 : une seule alerte le lui dit.
      await page.click('#nv-niv-N3'); await settle(page);
      assert.deepStrictEqual(await textes('.fo-g h3'), ['Niveau 2', 'Niveau 3']);
      assert.strictEqual(await txt(page, '#nv-requis'), 'Cette séance demande un encadrant E2 au moins.');
      assert.match(await txt(page, '#nv-cadre-a0'), /^Vous êtes E1\. Cette séance demande un E2 au moins\.\s*Manuel de l'initiateur FFESSM$/);
      assert.strictEqual(await page.locator('#nv-cadre-a1').count(), 0);
      await page.click('#nv-niv-N3'); await settle(page);
      // Le lieu et la profondeur disent qui encadre. La profondeur n'est plus bridée par le moniteur qui tient l'appareil.
      await choisir('#nv-lieu', 'fosse');
      assert.strictEqual(await txt(page, 'label[for="nv-prof"]'), 'Profondeur maximale');
      assert.deepStrictEqual(await textes('#nv-prof option'), ['3 m', '5 m', '6 m', '10 m', '15 m', '20 m', '25 m', '30 m', '35 m', '40 m']);
      assert.strictEqual(await page.inputValue('#nv-prof'), '20');
      assert.strictEqual(await page.locator('#nv-prof-aide').count(), 0);
      assert.strictEqual(await txt(page, '#nv-requis'), 'Cette séance demande un encadrant E2 au moins.');
      assert.strictEqual(await txt(page, '#nv-dp'), 'Le directeur de plongée est au moins E3 (MF1), présent sur place.');
      assert.match(await txt(page, '#nv-cadre-a0'), /^Vous êtes E1\. Cette séance demande un E2 au moins\.\s*Annexe III-16 a$/);
      await choisir('#nv-prof', '6');
      assert.strictEqual(await txt(page, '#nv-requis'), 'Cette séance demande un encadrant E1 au moins.');
      assert.strictEqual(await page.locator('#nv-cadre-a0').count(), 0);
      await choisir('#nv-prof', '40');
      assert.strictEqual(await txt(page, '#nv-requis'), 'Cette séance demande un encadrant E3 (MF1) au moins.');
      assert.match(await txt(page, '#nv-cadre-a0'), /^Vous êtes E1\. Cette séance demande un E3 \(MF1\) au moins\.\s*Annexe III-16 a$/);
      // Paul est E3 : plus rien à signaler. Avec des Niveau 1 dans le groupe, c'est le niveau le plus limité qui fixe la profondeur.
      await page.click('#btn-moniteur');
      await page.click('#pk-mpaul');
      await page.waitForFunction(() => !document.getElementById('modal').innerHTML && !document.getElementById('nv-cadre-a0'));
      await page.click('#nv-niv-N1'); await settle(page);
      assert.deepStrictEqual(await textes('#nv-prof option'), ['3 m', '5 m', '6 m', '10 m', '15 m', '20 m']);
      assert.strictEqual(await page.inputValue('#nv-prof'), '20');
      assert.match(await txt(page, '#nv-prof-aide'), /^Avec des Niveau 1 dans le groupe, la limite est de 20 m\.$/);
      assert.strictEqual(await txt(page, '#nv-requis'), 'Cette séance demande un encadrant E2 au moins.');
      await page.click('#nv-regles'); await settle(page);
      let regles = await textes('#nv-cadre-regles li');
      assert.match(regles[0], /^Cette séance demande un encadrant E2 au moins\.\s*Annexe III-16 a$/);
      assert.ok(regles.some(r => /^Dans une palanquée de niveaux différents, ce sont les conditions du niveau le plus limité qui s'appliquent\.\s*Art\. A322-73$/.test(r)));
      assert.ok(regles.some(r => /^Le MFT Niveau 1 place l'enseignement et la validation entre 0 et 6 m\. Au-delà, l'élève s'accoutume à la profondeur, progressivement\.\s*MFT Niveau 1$/.test(r)));
      await page.click('#nv-regles'); await settle(page);
      await choisir('#nv-lieu', 'bassin');
      assert.deepStrictEqual([await page.inputValue('#nv-prof'), (await textes('#nv-prof option')).join(' ')], ['2', '1,5 m 2 m 3 m 4 m 5 m 6 m']);
      assert.strictEqual(await txt(page, '#nv-dp'), 'Le directeur de plongée est au moins E1.');
      // Chaque niveau a ses compétences, celles de son MFT, rangées comme dans le MFT.
      await page.click('#nv-niv-N3'); await settle(page);
      assert.deepStrictEqual(await textes('.fo-g h3'), ['Niveau 1', 'Niveau 2', 'Niveau 3']);
      assert.strictEqual(await page.locator('#nv-g-N1 .etq').count(), 10);
      assert.strictEqual(await page.locator('#nv-g-N1 .fo-t').count(), 0);
      assert.deepStrictEqual(await textes('#nv-g-N2 .fo-t'), ['Compétences communes', 'Compétences spécifiques PA20', 'Compétences spécifiques PE40']);
      assert.strictEqual(await page.locator('#nv-g-N2 .etq').count(), 11);
      assert.match(await txt(page, '#nv-c-n2c3'), /^Respecter le milieu et l'environnement\s*En milieu naturel$/);
      assert.deepStrictEqual(await textes('#nv-g-N3 .fo-t'), ['Compétence commune', 'Compétences spécifiques PA40', 'Compétence spécifique PE60', 'Compétences complémentaires N3']);
      assert.strictEqual(await page.locator('#nv-g-N3 .etq').count(), 7);
      assert.match(await txt(page, '#nv-c-n3a2'), /^Évoluer en autonomie\s*de 0 à 40 m$/);
      await page.click('#nv-go');
      await toastDit(/^Choisissez d'abord une compétence\.$/);
      await page.click('#nv-c-n2a4'); await settle(page);
      await page.click('#nv-c-n2e1'); await settle(page);
      await page.click('#nv-c-n2e2');
      await toastDit(/^Deux compétences au plus par niveau\.$/);
      await page.click('#nv-c-n2e1'); await settle(page);
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('.fo-g .etq[aria-pressed="true"]')].map(b => b.id)), ['nv-c-n2a4']);
      // Le passage du MFT se lit avant de demander.
      await page.click('#nv-mft-n2a4'); await settle(page);
      assert.match(await txt(page, '#mft-n2a4'), /un arrêt marqué dans la zone de 5 à 3 m[\s\S]*Cadre du Niveau 2[\s\S]*Reformulé d'après le MFT Niveau 2 de la FFESSM, version de mai 2026\./);
      assert.match(await page.getAttribute('#mft-n2a4 a', 'href'), /ManuelFormationList\/Download\/d7c761c8/);
      await page.click('#nv-mft-n2a4'); await settle(page);
      await choisir('#nv-eff', '6');
      assert.strictEqual(await page.locator('#nv-cadre-a0').count(), 0, 'en bassin, l\'effectif suit le directeur de plongée');
      await choisir('#nv-lieu', 'fosse');
      assert.match(await txt(page, '#nv-cadre-a0'), /^Vous avez 6 plongeurs\. Ici une palanquée en enseignement compte 4 élèves au plus\./);
      await choisir('#nv-lieu', 'bassin');
      await choisir('#nv-eff', '4');
      await noOverflow(page);
      await shot(page, 'prog-4-seance');
      await page.click('#nv-niv-N1'); await settle(page);
      await page.click('#nv-niv-N3'); await settle(page);
    });
    await step('un seul niveau dans un bassin de 2 m : l\'assistant reçoit la contrainte, ce qui dépasse le fond est écarté', async () => {
      await page.click('#nv-go');
      await page.waitForSelector('#nv-plan');
      const envoi = await dernier();
      assert.ok(envoi.startsWith('Tu aides un moniteur de plongée de la FFESSM à préparer une séance pratique en scaphandre pour des plongeurs en formation Niveau 1, Niveau 2 ou Niveau 3.'));
      const demande = envoi.slice(envoi.lastIndexOf('<demande>\n') + 10, envoi.lastIndexOf('\n</demande>')).split('\n');
      assert.deepStrictEqual(demande, ['Niveau en formation : Niveau 2', 'Compétence travaillée : « Intervenir et porter assistance à un plongeur en difficulté » (compétences spécifiques PA20)',
        'Étape de la progression : initiation, première séance', 'Lieu : Piscine, 6 m au plus, fond du bassin à 2 m', 'Plongeurs : 4', 'Temps dans l\'eau : 45 minutes',
        'Contrainte : le bassin fait 2 m de fond. Ne propose que ce qui se réalise à cette profondeur, au fond, à l\'horizontale ou en surface. Ce que le MFT place plus profond ou sur un trajet vertical se prépare ici par ses gestes de base (prise, communication, stabilisation fine, enchaînement des actions), sans le simuler et sans citer de profondeur plus grande ailleurs que dans « Débriefing ». Dis dans « Débriefing » ce qui restera à travailler en fosse ou en milieu naturel.']);
      const fiche = envoi.slice(envoi.lastIndexOf('<fiche>\n') + 8, envoi.lastIndexOf('\n</fiche>'));
      assert.ok(fiche.includes('- Cette séance demande un encadrant E1 au moins. (annexe III-16 a)'));
      assert.ok(fiche.includes('- En piscine ou en fosse de 6 m au plus, le directeur de plongée est au moins E1.'));
      assert.ok(fiche.includes('- Un E1 enseigne du débutant au Niveau 2 entre 0 et 6 m, en piscine comme en milieu naturel.'));
      assert.ok(fiche.includes('- Comportement : Réagit vite et sans brutalité') && !fiche.includes('MFT Niveau 1'));
      assert.deepStrictEqual(await textes('#nv-plan > .by'), ['Niveau 2, Intervenir et porter assistance à un plongeur en difficulté', 'Initiation, piscine, 6 m au plus, bassin de 2 m, 4 plongeurs, 45 minutes dans l\'eau', 'Encadrant E1 au moins, directeur de plongée E1 au moins']);
      assert.match(await txt(page, '#nv-plan .box.warn'), /^Proposition de l'IA à partir du MFT Niveau 2 de la FFESSM\. Relisez-la et adaptez-la, vous restez responsable de votre séance\.$/);
      // Le faux Claude n'a pas adapté sa séance : tout ce qui cite plus de 2 m sort, sauf dans le débriefing, qui dit ce qui restera à faire.
      assert.match(await txt(page, '#nv-ecart'), /^3 lignes écartées par l'appli\. Elles citaient une profondeur au-delà de 2 m\.\s*Le MFT évalue cette assistance à 40 m en milieu naturel\.\s*Prise en charge à 10 m, à l'arrêt \(10 min\)\s*Remontée assistée de 20 m à 5 m, arrêt marqué entre 5 et 3 m \(15 min\)$/);
      assert.deepStrictEqual(await textes('#nv-plan > h3'), ['Objectif', 'Pourquoi', 'Avant de commencer', 'Sécurité', 'Briefing', 'Fautes fréquentes', 'Débriefing', 'Avant chaque séance']);
      assert.match(await page.evaluate(() => [...document.querySelectorAll('#nv-plan > h3')].find(h => h.textContent === 'Débriefing').nextElementSibling.textContent), /Restera l'arrêt marqué entre 5 et 3 m, en fosse\./);
      await page.locator('#nv-plan').screenshot({ path: path.join(SHOTS, 'prog-5a-seance-n2-bassin.png') });
    });
    await step('un seul niveau en fosse de 20 m : le MFT part en entier, une ligne trop profonde est écartée, la séance se partage', async () => {
      await choisir('#nv-lieu', 'fosse');
      assert.strictEqual(await page.inputValue('#nv-prof'), '20');
      await page.fill('#nv-info', 'Inès a peur du noir, première fosse à 20 m.');
      await page.click('#nv-go');
      await page.waitForFunction(() => /fosse de plus de 6/.test(document.querySelector('#nv-plan').textContent));
      const envoi = await dernier();
      const demande = envoi.slice(envoi.lastIndexOf('<demande>\n') + 10, envoi.lastIndexOf('\n</demande>')).split('\n');
      assert.deepStrictEqual(demande, ['Niveau en formation : Niveau 2', 'Compétence travaillée : « Intervenir et porter assistance à un plongeur en difficulté » (compétences spécifiques PA20)',
        'Étape de la progression : initiation, première séance', 'Lieu : Fosse de plus de 6 m, profondeur maximale 20 m', 'Plongeurs : 4', 'Temps dans l\'eau : 45 minutes',
        'À savoir sur le groupe : [E1] a peur du noir, première fosse à 20 m.']);
      const fiche = envoi.slice(envoi.lastIndexOf('<fiche>\n') + 8, envoi.lastIndexOf('\n</fiche>'));
      assert.ok(fiche.includes('MFT Niveau 2 de la FFESSM, version de mai 2026.'));
      assert.ok(fiche.includes('En piscine ou en fosse, on s\'entraîne. Le MFT demande que les compétences du Niveau 2 soient acquises en milieu naturel'));
      assert.deepStrictEqual(await textes('#nv-plan > .by'), ['Niveau 2, Intervenir et porter assistance à un plongeur en difficulté', 'Initiation, fosse de plus de 6 m, 20 m au plus, 4 plongeurs, 45 minutes dans l\'eau', 'Encadrant E2 au moins, directeur de plongée E3 (MF1) au moins']);
      assert.match(await txt(page, '#nv-ecart'), /^1 ligne écartée par l'appli\. Elle citait une profondeur au-delà de 20 m\.\s*Le MFT évalue cette assistance à 40 m en milieu naturel\.$/);
      assert.deepStrictEqual(await textes('#nv-plan > h3'), ['Objectif', 'Pourquoi', 'Avant de commencer', 'Sécurité', 'Briefing', 'Dans l\'eau', 'Fautes fréquentes', 'Débriefing', 'Avant chaque séance']);
      await copie();
      await page.click('#nv-partager');
      await toastDit(/^Copié\. Collez-le dans votre messagerie\.$/);
      const t = await page.evaluate(() => window.__copie);
      assert.ok(t.startsWith('Séance. Niveau 2, Intervenir et porter assistance à un plongeur en difficulté\nInitiation, fosse de plus de 6 m, 20 m au plus, 4 plongeurs, 45 minutes dans l\'eau.\nEncadrant E2 au moins, directeur de plongée E3 (MF1) au moins.\n\nObjectif\n- '));
      assert.ok(!t.includes('40 m en milieu naturel'));
      assert.ok(t.endsWith('Proposition préparée avec Monibulle à partir du MFT Niveau 2 de la FFESSM. Le moniteur l\'adapte et reste responsable de sa séance.'));
      await page.click('#tab-prog');
      await page.waitForSelector('#go-niveau');
      assert.match(await txt(page, '#go-niveau'), /^Séance tous niveaux\s*Dernière proposition\. Niveau 2, Intervenir et porter assistance à un plongeur en difficulté\. Touchez pour la relire\.$/);
    });
    await step('trois niveaux ensemble, avec scaphandre : une compétence par niveau, ou le choix laissé à l\'assistant', async () => {
      await page.click('#go-niveau');
      await page.waitForSelector('#nv-niv-N2');
      await choisir('#nv-lieu', 'bassin');
      await page.fill('#nv-info', '');
      await page.click('#nv-niv-N3'); await settle(page);
      await page.click('#nv-niv-N1'); await settle(page);
      await page.click('#nv-c-c5'); await settle(page);
      assert.match(await txt(page, '#nv-go'), /^Proposer une autre séance$/);
      await page.click('#nv-go');
      await page.waitForFunction(() => /ensemble/.test(document.querySelector('#nv-plan').textContent));
      const envoi = await dernier();
      const demande = envoi.slice(envoi.lastIndexOf('<demande>\n') + 10, envoi.lastIndexOf('\n</demande>')).split('\n');
      assert.deepStrictEqual(demande, ['Niveaux présents, ensemble dans le même groupe : Niveau 1, Niveau 2, Niveau 3', 'Compétences travaillées :', '- Niveau 1 : « Se ventiler »',
        '- Niveau 2 : « Intervenir et porter assistance à un plongeur en difficulté » (compétences spécifiques PA20)', '- Niveau 3 : à choisir dans son MFT, en accord avec le travail des autres',
        'Étape de la progression : initiation, première séance', 'Lieu : Piscine, 6 m au plus, fond du bassin à 2 m', 'Plongeurs : 4', 'Temps dans l\'eau : 45 minutes',
        'Contrainte : le bassin fait 2 m de fond. Ne propose que ce qui se réalise à cette profondeur, au fond, à l\'horizontale ou en surface. Ce que le MFT place plus profond ou sur un trajet vertical se prépare ici par ses gestes de base (prise, communication, stabilisation fine, enchaînement des actions), sans le simuler et sans citer de profondeur plus grande ailleurs que dans « Débriefing ». Dis dans « Débriefing » ce qui restera à travailler en fosse ou en milieu naturel.']);
      const fiche = envoi.slice(envoi.lastIndexOf('<fiche>\n') + 8, envoi.lastIndexOf('\n</fiche>'));
      for (const v of ['MFT Niveau 1 de la FFESSM, version de décembre 2025.', 'MFT Niveau 2 de la FFESSM, version de mai 2026.', 'MFT Niveau 3 de la FFESSM, version de décembre 2025.']) assert.ok(fiche.includes(v), v);
      assert.ok(fiche.includes('Compétence « Se ventiler » :\n- Technique : Ventilation en immersion') && fiche.includes('- Comportement : Reste dans sa zone de confort'));
      // Pour le Niveau 3, sans choix, la technique de chaque compétence suffit à l'assistant.
      assert.ok(fiche.includes('Compétence « Planifier la plongée » :\n- Technique : Intégrer les consignes') && !fiche.includes('- Évaluation : Présente et argumente'));
      assert.deepStrictEqual(await textes('#nv-plan > .by'), ['Niveau 1, Se ventiler. Niveau 2, Intervenir et porter assistance à un plongeur en difficulté',
        'Niveau 1, Niveau 2 et Niveau 3 ensemble, initiation, piscine, 6 m au plus, bassin de 2 m, 4 plongeurs, 45 minutes dans l\'eau', 'Encadrant E2 au moins, directeur de plongée E1 au moins']);
      assert.match(await txt(page, '#nv-plan .box.warn'), /^Proposition de l'IA à partir des MFT de la FFESSM\./);
    });
    await step('sans scaphandre : les mêmes niveaux, des thèmes tirés des MFT, des apnées courtes et par deux', async () => {
      await page.click('#nv-mode-pmt'); await settle(page);
      assert.deepStrictEqual(await presses('.nv-mode button'), ['Avec scaphandre false', 'Sans scaphandre true']);
      assert.strictEqual(await page.locator('.fo-g').count(), 0);
      assert.strictEqual(await page.locator('#nv-lieu').count(), 0);
      assert.strictEqual(await page.locator('#nv-stade').count(), 0);
      assert.deepStrictEqual(await textes('#nv-themes button'), ['Nage PMT', 'Palmages', 'Canard et phoque', 'Tuba', 'Déplacements courts en apnée', 'Mises à l\'eau']);
      assert.deepStrictEqual(await textes('.duo .field label'), ['Fond du bassin', 'Longueur', 'Nageurs', 'Temps dans l\'eau']);
      assert.deepStrictEqual([await page.inputValue('#nv-prof'), await page.inputValue('#nv-longueur')], ['2', '25']);
      await page.click('#nv-go');
      await toastDit(/^Choisissez d'abord un thème\.$/);
      await page.click('#nv-t-canard'); await settle(page);
      await page.click('#nv-t-nage'); await settle(page);
      // Sans scaphandre, les textes ne fixent pas le niveau de l'encadrant : l'écran le dit et n'exige rien, même avec des Niveau 3.
      assert.strictEqual(await txt(page, '#nv-requis'), 'Sans scaphandre, ni les MFT ni le Code du sport ne fixent le niveau de l\'encadrant.');
      assert.strictEqual(await txt(page, '#nv-dp'), 'Votre club désigne qui mène la séance, quel que soit le niveau des plongeurs.');
      assert.strictEqual(await page.locator('#nv-cadre-a0').count(), 0);
      assert.strictEqual(await page.locator('#nv-apnee').count(), 0);
      await page.click('#nv-regles'); await settle(page);
      assert.strictEqual(await page.locator('#nv-cadre-regles li').count(), 3);
      // Avec l'apnée, le cadre se resserre : courtes, par deux, sans hyperventilation.
      await page.click('#nv-t-apnee'); await settle(page);
      assert.match(await txt(page, '#nv-apnee'), /^Les apnées restent courtes, par deux, sans hyperventilation et sans recherche de performance\.$/);
      const regles = await textes('#nv-cadre-regles li');
      assert.strictEqual(regles.length, 6);
      assert.match(regles[0], /^Sans scaphandre, ni les MFT ni le Code du sport ne fixent le niveau de l'encadrant\. Les niveaux E1 à E4 et les prérogatives de l'initiateur portent sur la plongée en scaphandre\.\s*Manuel de l'initiateur FFESSM et Code du sport, art\. A322-71 à A322-101$/);
      assert.match(regles[1], /^Cette séance se déroule sous l'organisation de votre directeur de plongée et selon le règlement de la piscine/);
      assert.ok(!regles.some(r => /demande un encadrant/.test(r)));
      assert.ok(regles.some(r => /^Avant une apnée, on ne s'hyperventile pas, et chacun travaille avec un binôme qui le surveille\.\s*Manuel de formation apnée FFESSM, apnéiste piscine$/.test(r)));
      assert.ok(regles.some(r => /^L'apnée suit l'article A322-101 du Code du sport\. Entre 0 et 6 m, un moyen d'appeler les secours et les fiches d'évacuation sont sur place\.\s*Art\. A322-101$/.test(r)));
      await page.click('#nv-regles'); await settle(page);
      await page.click('#nv-t-tuba');
      await toastDit(/^Trois thèmes au plus pour une séance\.$/);
      for (const n of ['N1', 'N2', 'N3']) { await page.click('#nv-niv-' + n); await settle(page); }
      await page.click('#nv-go');
      await toastDit(/^Touchez d'abord les niveaux présents\.$/);
      for (const n of ['N3', 'N1', 'N2']) { await page.click('#nv-niv-' + n); await settle(page); }
      await choisir('#nv-eff', '12');
      await page.fill('#nv-info', 'Camille débute, deux lignes d\'eau.');
      await noOverflow(page);
      await shot(page, 'prog-6-sans-scaphandre');
      await page.click('#nv-go');
      await page.waitForFunction(() => /^Sans scaphandre/.test(document.querySelector('#nv-plan .by').textContent));
      const envoi = await dernier();
      assert.ok(envoi.startsWith('Tu aides un moniteur de plongée de la FFESSM à préparer une séance en piscine sans scaphandre, en palmes, masque et tuba,'));
      const demande = envoi.slice(envoi.lastIndexOf('<demande>\n') + 10, envoi.lastIndexOf('\n</demande>')).split('\n');
      assert.deepStrictEqual(demande, ['Séance en piscine sans scaphandre, en palmes, masque et tuba.', 'Niveaux présents, ensemble dans le bassin : Niveau 1, Niveau 2, Niveau 3', 'Nageurs : 12',
        'Thèmes : « Nage en palmes, masque et tuba », « Canard et phoque », « Déplacements courts en apnée »', 'Bassin : 25 m de long, fond à 2 m', 'Temps dans l\'eau : 45 minutes', 'À savoir sur le groupe : [E1] débute, deux lignes d\'eau.']);
      const fiche = envoi.slice(envoi.lastIndexOf('<fiche>\n') + 8, envoi.lastIndexOf('\n</fiche>'));
      assert.ok(fiche.includes('Thème « Nage en palmes, masque et tuba » :\n- Niveau 1 : Environ 100 m en surface.'));
      assert.ok(fiche.includes('- Niveau 2 : Environ 250 m en surface, sans épreuve chronométrée.'));
      assert.ok(fiche.includes('- Niveau 3 : Le MFT Niveau 3 ne prévoit pas de nage sans scaphandre.'));
      assert.ok(fiche.includes('Thème « Canard et phoque » :\n- Niveau 1 : Canard et phoque en plongée libre.'));
      assert.ok(fiche.includes('Thème « Déplacements courts en apnée » :\n- Niveau 1 : Apnée modérée. Déplacements de quelques mètres'));
      assert.ok(fiche.includes('(art. A322-101)') && !fiche.includes('Thème « Palmages »'));
      assert.deepStrictEqual(await textes('#nv-plan > .by'), ['Sans scaphandre, Nage PMT, Canard et phoque, Déplacements courts en apnée', 'Niveau 1, Niveau 2 et Niveau 3 ensemble, 12 nageurs, bassin de 25 m, fond à 2 m, 45 minutes dans l\'eau']);
      assert.strictEqual(await page.locator('#nv-plan-enc').count(), 0);
      assert.match(await txt(page, '#nv-plan .box.warn'), /^Proposition de l'IA à partir des MFT de la FFESSM\. Relisez-la et adaptez-la, vous restez responsable de votre séance\.$/);
      assert.deepStrictEqual(await textes('#nv-plan > h3'), ['Objectif', 'Sécurité', 'Échauffement', 'Ateliers', 'Retour au calme', 'Débriefing']);
      assert.strictEqual(await page.locator('#nv-ecart').count(), 0);
      await copie();
      await page.click('#nv-partager');
      await page.waitForFunction(() => /^Séance\. Sans scaphandre/.test(window.__copie));
      const t = await page.evaluate(() => window.__copie);
      assert.ok(t.startsWith('Séance. Sans scaphandre, Nage PMT, Canard et phoque, Déplacements courts en apnée\nNiveau 1, Niveau 2 et Niveau 3 ensemble, 12 nageurs, bassin de 25 m, fond à 2 m, 45 minutes dans l\'eau.\n\nObjectif\n- '));
      assert.ok(!/Encadrant E\d/.test(t));
      assert.ok(t.endsWith('Proposition préparée avec Monibulle à partir des MFT de la FFESSM. Le moniteur l\'adapte et reste responsable de sa séance.'));
      await page.locator('#nv-plan').screenshot({ path: path.join(SHOTS, 'prog-7-sans-scaphandre-seance.png') });
      // Revenir « Avec scaphandre » retrouve les compétences déjà choisies.
      await page.click('#nv-mode-scaph'); await settle(page);
      assert.strictEqual(await page.getAttribute('#nv-c-n2a4', 'aria-pressed'), 'true');
      assert.strictEqual(await page.getAttribute('#nv-c-c5', 'aria-pressed'), 'true');
      await page.click('#tab-prog');
      await page.waitForSelector('#go-niveau');
      assert.match(await txt(page, '#go-niveau'), /^Séance tous niveaux\s*Dernière proposition\. Sans scaphandre, Nage PMT, Canard et phoque, Déplacements courts en apnée\. Touchez pour la relire\.$/);
    });
    await step('rien n\'a été écrit sur les élèves, et aucune erreur', async () => {
      assert.strictEqual(await eleves(), avant);
      assert.deepStrictEqual(errors, []);
    });
    await ctx.close();
    const ro = await open(browser, { viewport: { width: 390, height: 780 }, nav2: true, opt: { canWrite: false }, hash: '#fosse' });
    await step('en lecture seule, pas de programmes. Dans l\'ancienne navigation, pas d\'onglet', async () => {
      await ro.page.waitForFunction(() => /lecture seule/.test(document.getElementById('main').textContent), null, LONGWAIT);
      assert.match(await txt(ro.page, '.empty'), /^En lecture seule, on ne prépare pas de programme\.$/);
      assert.strictEqual(await ro.page.locator('#tab-prog').isHidden(), true);
      const vieux = await open(browser, { viewport: { width: 390, height: 780 } });
      await vieux.page.waitForSelector('#qui-mseb', LONGWAIT);
      await vieux.page.click('#qui-mseb');
      await vieux.page.waitForSelector('#row-ex1');
      assert.strictEqual(await vieux.page.locator('#tab-prog').isHidden(), true);
      await vieux.ctx.close();
    });
    await ro.ctx.close();
  }

  console.log('La navigation garde sa place (fausse plateforme), sur petit téléphone');
  {
    const { ctx, page, errors } = await open(browser, { viewport: { width: 360, height: 480 }, dsf: 2 });
    const y = () => page.evaluate(() => Math.round(window.scrollY));
    const descendre = async v => { await page.evaluate(v => window.scrollTo(0, v), v); return y(); };
    // Chrome peut faire défiler d'un cran pour amener sous le doigt ce qu'on touche : la place qui compte est celle du moment de l'appui.
    await page.addInitScript(() => { window.addEventListener('click', () => { window.__yAppui = Math.round(window.scrollY); }, true); });
    await page.reload();
    const yAppui = () => page.evaluate(() => window.__yAppui);
    let place = 0;
    await step('en revenant d\'un élève, la liste est là où on l\'avait laissée', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      await page.click('#qui-mseb');
      await page.waitForSelector('#row-ex1');
      assert.ok(await descendre(190) >= 150, 'la liste dépasse de l\'écran');
      await page.locator('.card.el').last().click();
      await page.waitForSelector('#continuer');
      place = await yAppui();
      assert.ok(place >= 150, 'on a quitté la liste en bas : ' + place);
      assert.strictEqual(await y(), 0, 'un élève s\'ouvre en haut de l\'écran');
      // Les trois sous-onglets s'ouvrent en haut : le nom et les onglets restent au même endroit sous le doigt.
      await descendre(160);
      await page.click('#step-2');
      await page.waitForSelector('.seg');
      assert.strictEqual(await y(), 0);
      await descendre(400);
      await page.click('#tab-eleves');
      await page.waitForSelector('#row-ex1');
      assert.strictEqual(await y(), place, 'la liste retrouve sa place');
      assert.strictEqual(await hash(page), '#eleves');
    });
    await step('toucher l\'onglet où l\'on est déjà remonte en haut', async () => {
      await page.click('#tab-eleves');
      assert.strictEqual(await y(), 0);
      assert.strictEqual(await page.locator('#row-ex1').count(), 1);
    });
    await step('le bouton retour du téléphone ramène aussi à la bonne place', async () => {
      await descendre(120);
      await page.locator('.card.el').nth(2).click();
      await page.waitForSelector('#continuer');
      place = await yAppui();
      assert.ok(place >= 100, 'on a quitté la liste au milieu : ' + place);
      await page.click('#go-fiche');
      await page.waitForSelector('.grille');
      assert.strictEqual(await y(), 0);
      await page.goBack();
      await page.waitForSelector('#continuer');
      await page.goBack();
      await page.waitForSelector('#row-ex1');
      assert.strictEqual(await y(), place);
    });
    await step('le tableau garde aussi sa place, les autres écrans s\'ouvrent en haut', async () => {
      await page.click('#tab-tableau');
      await page.waitForSelector('.tableau');
      assert.strictEqual(await y(), 0, 'première visite du tableau, en haut');
      assert.ok(await descendre(260) >= 200);
      await page.click('#tab-club');
      await page.waitForSelector('#go-mon');
      const t = await yAppui();
      assert.ok(t >= 200, 'la barre du bas se touche sans faire défiler : ' + t);
      assert.strictEqual(await y(), 0);
      await descendre(300);
      await page.click('#go-mon');
      await page.waitForSelector('.team');
      assert.strictEqual(await y(), 0);
      await page.click('#tab-tableau');
      await page.waitForSelector('.tableau');
      assert.strictEqual(await y(), t, 'le tableau retrouve sa place');
      await page.click('#tab-palanquee');
      await page.waitForSelector('.pal-choix');
      assert.strictEqual(await y(), 0);
      await page.click('#tab-eleves');
      await page.waitForSelector('#row-ex1');
      assert.strictEqual(await y(), place, 'et la liste aussi, en revenant d\'un autre onglet');
      await noOverflow(page);
      assert.deepStrictEqual(errors, []);
    });
    await ctx.close();
  }

  console.log('Base vide');
  {
    const { ctx, page, errors } = await open(browser, { seed: {}, viewport: { width: 390, height: 780 } });
    await step('premier lancement : on s\'ajoute, puis on ajoute le premier élève', async () => {
      await page.waitForSelector('#add-mon', LONGWAIT);
      assert.strictEqual(await txt(page, 'h1'), 'Qui êtes-vous ?');
      assert.match(await txt(page, '.sub'), /Aucun moniteur n'est encore enregistré\. Commencez par vous ajouter\./);
      assert.strictEqual((await txt(page, '#add-mon')).trim(), "M'ajouter à la liste");
      assert.strictEqual(await page.locator('#tabs').isHidden(), true);
      await page.click('#add-mon');
      await page.fill('#m-nom', 'Seb');
      await page.click('#modal button[type=submit]'); await settle(page);
      assert.strictEqual(await txt(page, '#who-label'), 'Seb');
      assert.strictEqual(await txt(page, 'h1'), 'Élèves');
      assert.match(await txt(page, '.empty'), /Aucun élève pour l'instant\. Ajoutez le premier\./);
      assert.strictEqual(await page.locator('#tabs').isVisible(), true);
      await noOverflow(page);
      await shot(page, 'phone-8-vide', false);
      await page.click('#add-eleve');
      await page.fill('#e-nom', 'Tom A.');
      await page.click('#modal button[type=submit]'); await settle(page);
      assert.strictEqual(await page.locator('.card.el').count(), 1);
      await page.click('.card.el');
      await page.waitForSelector('#continuer');
      await page.fill('#note-seance', 'Baptême réussi.');
      await page.click('#continuer');
      await page.waitForSelector('.seg');
      await page.click('.comp:nth-child(1) .g2'); await settle(page);
      const es = await keys(page, 'eleves/');
      const e = await docOf(page, es[0]);
      assert.strictEqual(e.comp.c1.n, 2);
      assert.strictEqual(e.debut, TODAY, 'sans jour de séance réglé, la date proposée est celle du jour');
      assert.strictEqual(Object.values(e.j).filter(x => x.k === 'note')[0].txt, 'Baptême réussi.');
    });
    await step('aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }

  console.log('Un seul moniteur');
  {
    const seed = { 'moniteurs/mseb': SEED['moniteurs/mseb'], 'eleves/ex1': SEED['eleves/ex1'], 'club/config': SEED['club/config'] };
    const { ctx, page, errors } = await open(browser, { seed });
    await step('pas de question inutile : la liste s\'ouvre tout de suite', async () => {
      await page.waitForSelector('#row-ex1', LONGWAIT);
      assert.strictEqual(await txt(page, '#who-label'), 'Seb');
      assert.strictEqual(await page.locator('#qui-mseb').count(), 0);
      assert.match(await txt(page, '#row-ex1'), /avec Encadrant retiré/, 'les séances d\'un moniteur disparu restent lisibles');
    });
    await step('aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }

  console.log('Lecture seule');
  {
    const { ctx, page, errors } = await open(browser, { opt: { canWrite: false } });
    await step('on consulte tout, on ne modifie rien', async () => {
      await page.waitForSelector('#row-ex1', LONGWAIT);
      assert.match(await txt(page, '#banner'), /Lecture seule\. Vous pouvez consulter les élèves, pas modifier\./);
      assert.strictEqual(await page.locator('#qui-mseb').count(), 0);
      assert.strictEqual(await page.locator('#btn-moniteur').isHidden(), true);
      assert.strictEqual(await page.locator('#add-eleve').count(), 0);
      assert.match(await txt(page, '.sub'), /Touchez un élève pour voir où il en est\./);
      assert.strictEqual(await page.locator('#tab-palanquee').isHidden(), true, 'pas de palanquée à noter en lecture seule');
      assert.deepStrictEqual(await page.evaluate(() => [...document.querySelectorAll('#tabs .tab')].filter(a => !a.hidden).map(a => a.textContent.trim())), ['Élèves', 'Tableau', 'Club']);
      await aller(page, '#palanquee', '.empty');
      assert.match(await txt(page, '.empty'), /En lecture seule, on ne note pas de séance\./);
      await aller(page, '#tableau', '.tableau');
      assert.strictEqual(await page.locator('.tableau tbody tr').count(), 4);
      await page.click('#prept-c10');
      await page.waitForSelector('#prep-c10 .pal-in');
      assert.strictEqual(await page.locator('#prep-c10 .btn').count(), 0);
      await aller(page, '#eleves', '#row-ex1');
      await page.click('#row-ex1');
      await page.waitForSelector('.mot');
      assert.strictEqual(await page.locator('#continuer').count(), 0);
      assert.strictEqual(await page.locator('#note-seance').count(), 0);
      assert.strictEqual(await page.locator('#edit-eleve').count(), 0);
      assert.match(await txt(page, '.mot'), /Vendredi 27\/11 avec Paul T\./);
      await page.click('#step-2');
      await page.waitForSelector('.seg');
      assert.strictEqual(await page.locator('.seg button[disabled]').count(), 30);
      assert.strictEqual(await page.locator('#termine').count(), 0);
      await page.click('#go-fiche');
      await page.waitForSelector('.grille');
      assert.strictEqual(await page.locator('#exp-fiche').count(), 1);
      await aller(page, '#moniteurs', '.team');
      assert.strictEqual(await page.locator('.team button').count(), 0);
      assert.strictEqual(await page.locator('#add-mon').count(), 0);
      await page.click('#tab-club');
      await page.waitForSelector('#go-ref');
      assert.strictEqual(await page.locator('#club-save').count(), 0);
      assert.strictEqual(await page.locator('#del-ex').count(), 0);
      assert.deepStrictEqual(await page.evaluate(() => window.__MOCK.log), []);
    });
    await step('aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }

  console.log('Écriture refusée ou coupée');
  {
    const { ctx, page, errors } = await open(browser, {});
    await step('une coupure passagère : la page réessaie toute seule', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      await page.click('#qui-mseb');
      await aller(page, '#c-ex1', '.seg');
      await page.evaluate(() => { window.__MOCK.failOnce = 'unavailable'; });
      await page.click('#lv-ex1-c9-2');
      await page.waitForTimeout(1700);
      assert.strictEqual((await docOf(page, 'eleves/ex1')).comp.c9.n, 2);
      assert.match(await txt(page, '.lead'), /^9 compétences acquises sur 10$/);
    });
    await step('un refus de la plateforme : message clair, et l\'écran revient à ce qui est vraiment enregistré', async () => {
      await page.evaluate(() => { window.__MOCK.failAll = 'invalid_argument'; });
      await page.click('#lv-ex1-c10-2');
      await page.waitForTimeout(400);
      assert.match(await txt(page, '#toast'), /Enregistrement refusé\. Vous consultez cette page en lecture seule\./);
      assert.match(await txt(page, '#banner'), /Lecture seule/);
      assert.strictEqual(await page.getAttribute('#lv-ex1-c10-1', 'aria-pressed'), 'true');
      assert.strictEqual(await page.locator('.seg button[disabled]').count(), 30);
      assert.strictEqual((await docOf(page, 'eleves/ex1')).comp.c10.n, 1);
    });
    await step('aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }

  console.log('Plateforme sans base (déconnecté)');
  {
    const { ctx, page, errors } = await open(browser, { opt: { noDb: true } });
    await step('démonstration annoncée, avec la marche à suivre', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      assert.match(await txt(page, '#banner'), /Démonstration\. Pour enregistrer, ouvrez cette page en étant connecté à Claude\./);
      await page.click('#qui-mseb');
      await page.waitForSelector('#row-ex1');
      assert.strictEqual(await page.locator('.card.el').count(), 4);
    });
    await step('aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }

  console.log('Plateforme qui arrive en retard');
  {
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1100 }, timezoneId: 'Europe/Paris', locale: 'fr-FR' });
    const page = await ctx.newPage();
    await page.addInitScript({ content: CLOCK });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.route(/fonts\./, r => r.abort());
    await page.addInitScript({ content: 'window.__SEED=' + JSON.stringify({ 'eleves/z1': SEED['eleves/ex2'], 'moniteurs/mseb': SEED['moniteurs/mseb'] }) + ';window.__OPT={};window.__LATE=function(){' + MOCK + '};setTimeout(window.__LATE,5500);' });
    await page.goto(URL_PAGE + '?nav=1');
    await step('démonstration, puis bascule sur la vraie base', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      assert.match(await txt(page, '#banner'), /Démonstration/);
      await page.waitForSelector('#row-z1', LONGWAIT);
      assert.strictEqual(await page.locator('.card.el').count(), 1);
      assert.strictEqual((await txt(page, '#banner')).trim(), '');
      assert.strictEqual(await txt(page, '#who-label'), 'Seb');
    });
    await step('aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }

  console.log('Captures complémentaires');
  {
    const { ctx, page } = await open(browser, { viewport: { width: 820, height: 1100 } });
    await step('tablette : liste, séance, compétences', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      await page.click('#qui-mseb');
      await page.waitForSelector('#row-ex1');
      await shot(page, 'tab-1-eleves', false);
      await page.click('#row-ex1');
      await page.waitForSelector('#continuer');
      await noOverflow(page);
      await shot(page, 'tab-2-seance');
      await page.click('#step-2');
      await page.waitForSelector('.seg');
      await noOverflow(page);
      await shot(page, 'tab-3-competences');
      const box = await page.locator('#comp-c1 .seg').boundingBox(), ttl = await page.locator('#comp-c1 h3').boundingBox();
      assert.ok(box.x > ttl.x + ttl.width - 1, 'sur tablette, les trois réponses sont à droite du titre');
    });
    await ctx.close();
    const d = await open(browser, { viewport: { width: 390, height: 780 }, dark: true, dsf: 2 });
    await step('téléphone en thème sombre', async () => {
      await d.page.waitForSelector('#qui-mseb', LONGWAIT);
      await d.page.click('#qui-mseb');
      await d.page.waitForSelector('#row-ex3');
      await shot(d.page, 'sombre-1-eleves', false);
      await d.page.click('#row-ex3');
      await d.page.waitForSelector('#continuer');
      await shot(d.page, 'sombre-2-seance');
      await d.page.click('#step-2');
      await d.page.waitForSelector('.seg');
      await noOverflow(d.page);
      await shot(d.page, 'sombre-3-competences');
      await aller(d.page, '#tableau', '.tableau');
      await d.page.click('#prept-c10');
      await noOverflow(d.page);
      await shot(d.page, 'sombre-4-tableau');
    });
    await d.ctx.close();
  }

  console.log('Les gestes en vidéo, pour les élèves');
  {
    const d = await open(browser, { viewport: { width: 390, height: 844 }, nav2: true, hash: '#videos' });
    await d.ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
    await step('élèves : la page des vidéos s\'ouvre sans choisir de moniteur et ne montre aucun élève', async () => {
      await d.page.waitForSelector('#videos-titre');
      assert.strictEqual(await txt(d.page, 'h1'), 'Leçons du Niveau 1');
      assert.strictEqual(await d.page.locator('.vid').count(), 57);
      assert.deepStrictEqual(await d.page.locator('#main h2').allInnerTexts(), ["Le tuba","Le masque","Le détendeur","Descendre et remonter","Se mettre à l’eau et sortir","S’immerger","Se déplacer avec les palmes","Équilibre et stabilisation","S’équiper et se déséquiper","Communiquer par signes","Sécurité en palanquée","Remontée et fin de plongée","Plongée libre","Découvrir le milieu","Comprendre la plongée"]);
      assert.strictEqual(await d.page.locator('#videos-partage').count(), 0, 'le lien à copier est réservé aux moniteurs');
      assert.strictEqual(await d.page.locator('.card.el, .pick').count(), 0);
      assert.strictEqual(await d.page.locator('#tabs').isHidden(), true);
      assert.strictEqual(await d.page.locator('#banner').innerText(), '');
      assert.strictEqual(await d.page.getAttribute('#vid-tuba img', 'src'), 'videos/tuba.jpg');
      await noOverflow(d.page);
      await shot(d.page, 'videos-1-liste');
      await d.page.fill('#lecons-recherche', 'decapelage');
      assert.strictEqual(await d.page.locator('.vid:visible').count(), 1);
      await d.page.selectOption('#lecons-theme','signes');
      assert.strictEqual(await d.page.locator('.vid:visible').count(), 0);
      await d.page.fill('#lecons-recherche', '');
      assert.strictEqual(await d.page.locator('.vid:visible').count(), 3);
      await d.page.selectOption('#lecons-theme','');
      assert.strictEqual(await d.page.locator('.vid:visible').count(), 57);
    });
    await step('élèves : une vidéo, ses temps, sa conclusion et le geste suivant', async () => {
      await d.page.click('#vid-vidage');
      await d.page.waitForSelector('#film');
      assert.strictEqual(await hash(d.page), '#v-vidage');
      assert.strictEqual(await txt(d.page, '#video-titre'), 'Vidage de masque');
      assert.strictEqual(await d.page.getAttribute('#film', 'src'), 'videos/vidage-de-masque.mp4');
      assert.strictEqual(await d.page.getAttribute('#film', 'poster'), 'videos/vidage-de-masque.jpg');
      assert.strictEqual(await d.page.locator('#video-temps li').count(), 4);
      assert.strictEqual(await txt(d.page, '#video-sub'), '33 secondes, avec son.');
      assert.deepStrictEqual(await d.page.locator('#video-temps h3').allInnerTexts(), [
        'Appuyer en haut du masque', 'Relever légèrement la tête', 'Inspirer uniquement par la bouche', 'Souffler uniquement par le nez'
      ]);
      assert.match(await txt(d.page, '#video-fin'), /^Masque vide\. /);
      // La vidéo n'est pas redessinée quand la page reçoit des données : on garde le même élément.
      await d.page.evaluate(() => { document.getElementById('film').dataset.temoin = '1'; });
      await settle(d.page);
      assert.strictEqual(await d.page.getAttribute('#film', 'data-temoin'), '1');
      await noOverflow(d.page);
      await shot(d.page, 'videos-2-video');
      const ancienFilm = await d.page.locator('#film').elementHandle();
      await d.page.click('.vids.un .vid');
      await d.page.waitForSelector('#video-titre');
      assert.strictEqual(await txt(d.page, '#video-titre'), 'Lâcher et reprise d’embout');
      assert.strictEqual(await txt(d.page, '#video-sub'), 'En soufflant. 34 secondes, avec son.');
      assert.strictEqual(await ancienFilm.getAttribute('src'), null, 'le flux du geste précédent est libéré');
      await ancienFilm.dispose();
      await d.page.click('.back');
      await d.page.waitForSelector('#videos-titre');
    });
    await step('élèves : un lien de vidéo inconnu ne casse rien', async () => {
      await aller(d.page, 'v-inconnue', '#video-absente');
      assert.match(await txt(d.page, '#video-absente'), /n'existe pas/);
    });
    await step('moniteur : l\'onglet Leçons mène aux vidéos, avec le lien du club à donner aux élèves', async () => {
      await d.page.click('.back');
      await d.page.click('#videos-moniteur');
      await d.page.waitForSelector('#qui-mseb');
      await d.page.click('#qui-mseb');
      await d.page.waitForSelector('#tab-lecons');
      assert.deepStrictEqual(await d.page.$$eval('#tabs .tab:not([hidden])', a => a.map(x => x.textContent.trim())), ['Séance', 'Élèves', 'Programmes', 'Leçons', 'Club']);
      await noOverflow(d.page);
      await d.page.click('#tab-lecons');
      await d.page.waitForSelector('#videos-partage');
      assert.strictEqual(await hash(d.page), '#lecons');
      assert.strictEqual(await txt(d.page, '#videos-lien'), 'monibulle.fr/?club=lpc');
      assert.match(await txt(d.page, '#videos-partage'), /avec le code des élèves\. Ce code n'ouvre que cette section/);
      assert.strictEqual(await d.page.getAttribute('#tab-lecons', 'aria-current'), 'page');
      assert.strictEqual(await d.page.getAttribute('#tab-club', 'aria-current'), null);
      assert.strictEqual(await d.page.locator('#videos-moniteur').count(), 0);
      await d.page.click('#tab-club');
      await d.page.waitForSelector('#go-mon');
      assert.strictEqual(await d.page.locator('#go-videos').count(), 0, 'les leçons ont leur onglet, plus de carte dans Club');
      await d.page.click('#tab-lecons');
      await d.page.waitForSelector('#videos-partage');
      await d.page.click('#videos-copier');
      await d.page.waitForFunction(() => /Lien copié/.test(document.body.innerText));
      assert.strictEqual(await d.page.evaluate(() => navigator.clipboard.readText()), 'https://monibulle.fr/?club=lpc');
      await noOverflow(d.page);
      await shot(d.page, 'videos-3-moniteur');
    });
    await step('vidéos : aucune erreur JavaScript', async () => assert.deepStrictEqual(d.errors, []));
    await d.ctx.close();
  }

  console.log('Le carnet des séances (fausse plateforme), sur téléphone');
  {
    const { ctx, page, errors } = await open(browser, { viewport: { width: 390, height: 780 }, dsf: 2, nav2: true });
    const eleves = () => page.evaluate(() => JSON.stringify([...window.__MOCK.docs.entries()].filter(e => e[0].startsWith('eleves/'))));
    const noms = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].map(x => x.textContent.trim()), sel);
    const toastDit = async re => { await page.waitForFunction(src => [...document.querySelectorAll('#toast .toast')].some(t => new RegExp(src).test(t.textContent)), re.source); };
    let avant = '', id1 = '';
    await step('carnet : annoncé dans les programmes, vide au départ', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      await page.click('#qui-mseb');
      await page.waitForSelector('#soir-suite');
      avant = await eleves();
      await page.click('#tab-prog');
      await page.waitForSelector('#go-carnet');
      assert.match(await txt(page, '#go-carnet'), /^Carnet des séances\s*Après une sortie, gardez la trace du lieu, des participants et de ce qui a été fait\.$/);
      await page.click('#go-carnet');
      await page.waitForSelector('#cn-vide');
      assert.strictEqual(await txt(page, 'h1'), 'Carnet des séances');
      assert.strictEqual(await page.getAttribute('#tab-prog', 'aria-current'), 'page');
      assert.strictEqual(await page.locator('#cn-q').count(), 0);
      await noOverflow(page);
    });
    await step('carnet : une séance s\'enregistre avec des noms tapés à la main et leur niveau', async () => {
      await page.click('#cn-add');
      await page.waitForSelector('#cn-form');
      assert.strictEqual(await page.inputValue('#cn-date'), TODAY);
      assert.match(await txt(page, '#cn-par'), /^Enregistrée par Seb\. Une trace de la séance pour le club, elle ne note aucune compétence\.$/);
      assert.strictEqual(await page.locator('#cn-mon').count(), 0, 'la séance porte le nom de celui qui l\'enregistre');
      assert.strictEqual(await page.inputValue('#cn-niv'), 'N2');
      assert.match(await txt(page, '#cn-aucun'), /^Personne pour l'instant\.$/);
      // Rien à enregistrer tant qu'il n'y a ni participant ni texte.
      await page.click('#cn-ok');
      await toastDit(/Ajoutez au moins un participant, ou ce qui a été fait\./);
      await page.fill('#cn-lieu', 'Fosse de Villeneuve');
      // La touche Entrée ajoute le nom, elle n'enregistre pas la séance.
      await page.fill('#cn-nom', '  Léo   M. ');
      await page.press('#cn-nom', 'Enter');
      await page.waitForSelector('#cn-p-0');
      assert.strictEqual(await page.inputValue('#cn-nom'), '');
      assert.strictEqual(await page.evaluate(() => document.activeElement && document.activeElement.id), 'cn-nom');
      await page.fill('#cn-nom', 'Sarah K.');
      await page.selectOption('#cn-niv', 'N3');
      await page.click('#cn-plus');
      await page.waitForSelector('#cn-p-1');
      // Un nom déjà dans la liste n'entre pas deux fois.
      await page.fill('#cn-nom', 'léo m.');
      await page.click('#cn-plus');
      await toastDit(/Ce participant est déjà dans la liste\./);
      assert.deepStrictEqual(await noms('#cn-parts .etq'), ['Léo M.N2', 'Sarah K.N3']);
      // Les élèves créés dans le club se choisissent d'un appui, avec leur niveau.
      assert.deepStrictEqual(await noms('#cn-form h3'), ['Les élèves du club', 'Quelqu\'un d\'autre']);
      assert.strictEqual(await page.locator('#cn-choix .etq').count(), 4);
      assert.match(await txt(page, '#cn-e-ex1'), /^Camille R\.\s*Déb\.$/);
      assert.strictEqual(await page.locator('#cn-noms option[value="Camille R."]').count(), 0, 'un élève du club se choisit dans la liste, pas à la main');
      await page.click('#cn-e-ex1');
      await page.waitForSelector('#cn-p-2');
      assert.deepStrictEqual(await noms('#cn-parts .etq'), ['Léo M.N2', 'Sarah K.N3', 'Camille R.Déb.']);
      assert.strictEqual(await page.locator('#cn-e-ex1').count(), 0, 'un élève choisi quitte la liste à choisir');
      assert.strictEqual(await page.inputValue('#cn-niv'), 'N3', 'choisir un élève ne touche pas au niveau en cours de saisie');
      // Toucher un nom le retire.
      await page.click('#cn-p-2');
      await page.waitForFunction(() => document.querySelectorAll('#cn-parts .etq').length === 2);
      assert.strictEqual(await page.locator('#cn-e-ex1').count(), 1, 'retiré, il revient dans la liste à choisir');
      // Tapé à la main, le nom d'un élève du club arrive quand même avec son niveau.
      await page.fill('#cn-nom', 'Camille R.');
      assert.strictEqual(await page.inputValue('#cn-niv'), 'D');
      await page.fill('#cn-nom', '');
      assert.strictEqual(await page.inputValue('#cn-niv'), 'N3');
      await page.fill('#cn-fait', 'Descente à 15 m le long du bout.\nVidage de masque à 10 m.');
      // Un nom resté dans le champ part avec la séance.
      await page.fill('#cn-nom', 'Yanis T.');
      await noOverflow(page);
      await shot(page, 'carnet-1-saisie');
      await page.click('#cn-ok');
      await page.waitForSelector('.sortie');
      await page.waitForFunction(() => [...window.__MOCK.docs.keys()].some(k => k.startsWith('sorties/')));
      const ks = await keys(page, 'sorties/');
      assert.strictEqual(ks.length, 1);
      id1 = ks[0].split('/')[1];
      const d = await docOf(page, ks[0]);
      assert.deepStrictEqual(Object.keys(d).sort(), ['cree', 'date', 'fait', 'lieu', 'maj', 'mon', 'monNom', 'parts']);
      assert.deepStrictEqual([d.date, d.lieu, d.mon, d.monNom, d.fait], [TODAY, 'Fosse de Villeneuve', 'mseb', 'Seb', 'Descente à 15 m le long du bout.\nVidage de masque à 10 m.']);
      assert.deepStrictEqual(d.parts, [{ nom: 'Léo M.', niv: 'N2' }, { nom: 'Sarah K.', niv: 'N3' }, { nom: 'Yanis T.', niv: 'N3' }]);
      assert.strictEqual(await eleves(), avant, 'le carnet ne touche à aucun élève');
    });
    await step('carnet : la liste montre la date, le lieu, le moniteur et les participants', async () => {
      assert.strictEqual(await txt(page, '#cn-' + id1 + ' h2'), 'Samedi 28 novembre');
      assert.strictEqual(await txt(page, '#cn-' + id1 + ' .by'), 'Fosse de Villeneuve, avec Seb');
      assert.deepStrictEqual(await noms('#cn-' + id1 + ' .cn-parts .etq'), ['Léo M.N2', 'Sarah K.N3', 'Yanis T.N3']);
      assert.strictEqual(await page.getAttribute('#cn-' + id1 + ' .cn-fait', 'open'), null);
      await page.click('#cn-' + id1 + ' .cn-fait summary');
      assert.match(await txt(page, '#cn-' + id1 + ' .cn-fait p'), /^Descente à 15 m le long du bout\.\s*Vidage de masque à 10 m\.$/);
      await page.click('.back');
      await page.waitForSelector('#go-carnet');
      assert.match(await txt(page, '#go-carnet'), /^Carnet des séances\s*1 séance enregistrée\. Dernière, samedi 28 novembre\.$/);
      await page.click('#go-carnet');
      await page.waitForSelector('.sortie');
      await noOverflow(page);
    });
    await step('carnet : la séance suivante reprend le lieu et les noms déjà vus', async () => {
      await page.click('#cn-add');
      await page.waitForSelector('#cn-form');
      assert.strictEqual(await page.inputValue('#cn-lieu'), 'Fosse de Villeneuve');
      assert.strictEqual(await page.locator('#cn-noms option[value="Sarah K."]').count(), 1);
      await page.fill('#cn-date', '2026-11-21');
      await page.dispatchEvent('#cn-date', 'change');
      await page.fill('#cn-nom', 'Sarah K.');
      assert.strictEqual(await page.inputValue('#cn-niv'), 'N3');
      await page.press('#cn-nom', 'Enter');
      await page.waitForSelector('#cn-p-0');
      assert.strictEqual(await page.locator('#cn-noms option[value="Sarah K."]').count(), 0, 'un nom déjà pris n\'est plus proposé');
      await page.click('#cn-ok');
      await page.waitForFunction(() => document.querySelectorAll('.sortie').length === 2);
      assert.deepStrictEqual(await noms('.sortie h2'), ['Samedi 28 novembre', 'Samedi 21 novembre']);
      // Toucher un prénom ne montre que ses séances.
      await page.click('#cn-' + id1 + ' .cn-parts .etq >> nth=0');
      await page.waitForSelector('#cn-compte');
      assert.match(await txt(page, '#cn-compte'), /^1 séance pour « Léo M\. »\. Tout afficher$/);
      assert.strictEqual(await page.locator('.sortie').count(), 1);
      await page.click('#cn-tout');
      await page.waitForFunction(() => document.querySelectorAll('.sortie').length === 2);
      await shot(page, 'carnet-2-liste');
    });
    await step('carnet : un moniteur ne modifie pas les séances d\'un autre', async () => {
      // Paul lit les séances de Seb et peut les partager, sans pouvoir les modifier.
      await page.click('#btn-moniteur');
      await page.click('#pk-mpaul');
      await page.waitForFunction(() => /Paul T\./.test(document.getElementById('btn-moniteur').textContent));
      await page.waitForFunction(() => document.querySelectorAll('.sortie').length === 2);
      assert.strictEqual(await page.locator('[data-action="cn-modifier"]').count(), 0);
      assert.strictEqual(await page.locator('#cn-part-' + id1).count(), 1);
      // Même en forçant la porte, la séance d'un autre reste fermée.
      await page.evaluate(id => { const b = document.createElement('button'); b.dataset.action = 'cn-modifier'; b.dataset.id = id; b.hidden = true; document.getElementById('main').appendChild(b); b.click(); }, id1);
      await toastDit(/Cette séance a été enregistrée par Seb\. Lui seul la modifie\./);
      assert.strictEqual(await page.locator('#cn-form').count(), 0);
      // Paul enregistre la sienne : elle porte son nom, et lui seul la modifie.
      await page.click('#cn-add');
      await page.waitForSelector('#cn-form');
      assert.match(await txt(page, '#cn-par'), /^Enregistrée par Paul T\. Une trace de la séance/);
      await page.fill('#cn-date', '2026-11-14');
      await page.dispatchEvent('#cn-date', 'change');
      await page.click('#cn-e-ex2');
      await page.waitForSelector('#cn-p-0');
      await page.click('#cn-ok');
      await page.waitForFunction(() => document.querySelectorAll('.sortie').length === 3);
      const idPaul = await page.evaluate(() => [...window.__MOCK.docs.entries()].find(e => e[0].startsWith('sorties/') && e[1].mon === 'mpaul')[0].split('/')[1]);
      assert.strictEqual(await txt(page, '#cn-' + idPaul + ' .by'), 'Fosse de Villeneuve, avec Paul T.');
      assert.strictEqual(await page.locator('[data-action="cn-modifier"]').count(), 1);
      assert.strictEqual(await page.locator('#cn-mod-' + idPaul).count(), 1);
      // De retour, Seb retrouve les siennes, et celle de Paul lui est fermée.
      await page.click('#btn-moniteur');
      await page.click('#pk-mseb');
      await page.waitForFunction(id => !document.getElementById('cn-mod-' + id), idPaul);
      assert.strictEqual(await page.locator('[data-action="cn-modifier"]').count(), 2);
      assert.strictEqual(await page.locator('#cn-mod-' + id1).count(), 1);
    });
    await step('carnet : une séance se modifie, se partage et se supprime', async () => {
      await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
      await page.click('#cn-part-' + id1);
      await toastDit(/Copié/);
      const copie = await page.evaluate(() => navigator.clipboard.readText());
      assert.strictEqual(copie, 'Carnet des séances, LPC\nSamedi 28 novembre, Fosse de Villeneuve\nAvec Seb\nParticipants. Léo M. (N2), Sarah K. (N3), Yanis T. (N3)\n\nCe qui a été fait\nDescente à 15 m le long du bout.\nVidage de masque à 10 m.');
      assert.ok(copie.indexOf(':') < 0, 'pas de deux-points dans le texte partagé');
      await page.click('#cn-mod-' + id1);
      await page.waitForSelector('#cn-form');
      assert.strictEqual(await txt(page, 'h1'), 'Modifier la séance');
      assert.deepStrictEqual(await noms('#cn-parts .etq'), ['Léo M.N2', 'Sarah K.N3', 'Yanis T.N3']);
      await page.click('#cn-p-2');
      await page.waitForFunction(() => document.querySelectorAll('#cn-parts .etq').length === 2);
      await page.fill('#cn-lieu', 'Fosse de Conflans');
      await page.click('#cn-ok');
      await page.waitForFunction(id => { const d = window.__MOCK.docs.get('sorties/' + id); return !!d && d.lieu === 'Fosse de Conflans' && d.parts.length === 2; }, id1);
      const d = await docOf(page, 'sorties/' + id1);
      assert.ok(d.maj >= d.cree);
      await page.click('#cn-mod-' + id1);
      await page.waitForSelector('#cn-suppr');
      await page.click('#cn-suppr');
      await page.waitForSelector('#modal .sheet');
      assert.match(await txt(page, '#modal .sheet'), /Supprimer cette séance \?/);
      await page.click('[data-action="cn-confirmer-suppression"]');
      await page.waitForFunction(() => document.querySelectorAll('.sortie').length === 2);
      // L'écran se met à jour avant que la base ait fini d'effacer : on attend la base, sans la presser.
      await page.waitForFunction(() => [...window.__MOCK.docs.keys()].filter(k => k.startsWith('sorties/')).length === 2);
      assert.strictEqual((await keys(page, 'sorties/')).length, 2);
      assert.strictEqual(await eleves(), avant);
    });
    await step('carnet : aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }
  {
    const d = await open(browser, { viewport: { width: 390, height: 780 }, nav2: true, opt: { canWrite: false } });
    await step('carnet : en lecture seule, on lit sans rien enregistrer', async () => {
      await d.page.evaluate(() => { location.hash = '#carnet'; });
      await d.page.waitForSelector('#cn-vide, #qui-mseb', LONGWAIT);
      if (await d.page.locator('#qui-mseb').count()) { await d.page.click('#qui-mseb'); await d.page.evaluate(() => { location.hash = '#carnet'; }); }
      await d.page.waitForSelector('#cn-vide');
      await d.page.waitForFunction(() => !document.getElementById('cn-add'));
      await d.page.evaluate(() => { location.hash = '#sortie'; });
      await d.page.waitForFunction(() => /En lecture seule, on n'enregistre pas de séance\./.test(document.getElementById('main').textContent));
      assert.strictEqual(await d.page.locator('#cn-form').count(), 0);
    });
    await d.ctx.close();
  }

  console.log('Le niveau d\'un élève, débutant, N1, N2 ou N3 (fausse plateforme), sur téléphone');
  {
    const { ctx, page, errors } = await open(browser, { viewport: { width: 390, height: 780 }, dsf: 2, nav2: true });
    const textes = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].map(x => x.textContent.trim()), sel);
    const main = () => page.evaluate(() => document.getElementById('main').textContent);
    let idLeo = '', n1 = 0;
    await step('niveau : à l\'ajout d\'un élève, on choisit Débutant, Niveau 1, Niveau 2 ou Niveau 3, débutant par défaut', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      await page.click('#qui-mseb');
      await page.waitForSelector('#soir-suite');
      await page.click('#tab-promo');
      await page.waitForSelector('#add-eleve');
      n1 = await page.locator('.card.el').count();
      assert.strictEqual(await page.locator('#nivs-f').count(), 0, 'un seul niveau au club, pas de filtre');
      await page.click('#add-eleve');
      await page.waitForSelector('#e-niv');
      assert.strictEqual(await page.inputValue('#e-niv'), 'D');
      assert.deepStrictEqual(await textes('#e-niv option'), ['Débutant', 'Niveau 1', 'Niveau 2', 'Niveau 3']);
      assert.match(await txt(page, '#modal .hint'), /^Un débutant prépare le Niveau 1, avec tout le suivi des compétences\. Pour un plongeur Niveau 1, 2 ou 3, l'appli garde les séances du carnet\.$/);
      await page.fill('#e-nom', 'Léo M.');
      await page.selectOption('#e-niv', 'N2');
      await page.click('form[data-form="eleve"] button[type="submit"]');
      await page.waitForFunction(() => [...window.__MOCK.docs.entries()].some(e => e[0].startsWith('eleves/') && e[1].nom === 'Léo M.' && e[1].niv === 'N2' && e[1].formation === 'N1'));
      idLeo = await page.evaluate(() => [...window.__MOCK.docs.entries()].find(e => e[1].nom === 'Léo M.')[0].split('/')[1]);
      await page.waitForSelector('#row-' + idLeo);
      assert.match(await txt(page, '#row-' + idLeo), /^Léo M\.\s*N2\s*Pas encore de séance au carnet$/);
      assert.strictEqual(await page.locator('#row-' + idLeo + ' .bar10').count(), 0, 'pas de grille pour un plongeur Niveau 2');
      assert.strictEqual(await page.locator('.card.el').count(), n1 + 1);
      assert.deepStrictEqual(await textes('#nivs-f .chip-s'), ['Tous', 'Débutants', 'Niveau 2']);
      await noOverflow(page);
      await shot(page, 'niveau-1-liste');
    });
    await step('niveau : le filtre ne garde qu\'un niveau, et l\'ajout reprend le niveau affiché', async () => {
      await page.click('#nivf-N2'); await settle(page);
      assert.strictEqual(await page.locator('.card.el').count(), 1);
      await page.click('#add-eleve');
      await page.waitForSelector('#e-niv');
      assert.strictEqual(await page.inputValue('#e-niv'), 'N2');
      await page.click('#modal [data-action="fermer-modal"]');
      await page.click('#nivf-D'); await settle(page);
      assert.strictEqual(await page.locator('.card.el').count(), n1);
      await page.click('#nivf-tous'); await settle(page);
      assert.strictEqual(await page.locator('.card.el').count(), n1 + 1);
    });
    await step('niveau : un plongeur Niveau 2 reste hors de la palanquée, du tableau et des compétences à noter', async () => {
      await page.click('#promo-tableau'); await settle(page);
      assert.ok(!/Léo M\./.test(await main()), 'le tableau du groupe ne suit que les débutants');
      assert.ok(/Camille R\./.test(await main()));
      await page.click('#promo-comps'); await settle(page);
      assert.ok(!/Léo M\./.test(await main()));
      await page.click('#tab-soir'); await settle(page);
      assert.ok(!/Léo M\./.test(await main()), 'la palanquée du soir ne propose que les débutants');
      await page.click('#tab-promo');
      await page.click('#promo-eleves'); await settle(page);
      await page.waitForSelector('#row-' + idLeo);
    });
    await step('niveau : sa page montre le niveau et ses séances du carnet, sans grille', async () => {
      await page.click('#row-' + idLeo);
      await page.waitForSelector('#pl-niv');
      assert.strictEqual(await txt(page, 'h1'), 'Léo M.');
      assert.strictEqual(await txt(page, '#pl-niv'), 'Niveau 2');
      assert.match(await txt(page, '#fiche-meta'), /^Saison 2026-2027, inscrit depuis le \d\d\/11\/2026$/);
      assert.match(await txt(page, '#pl-note'), /^Le suivi des dix compétences vaut pour les débutants, qui préparent le Niveau 1\. Pour un plongeur Niveau 2, l'appli garde les séances du carnet\.$/);
      assert.strictEqual(await page.locator('ol.comps, #noter-eleve, #exp-fiche').count(), 0);
      assert.strictEqual(await page.getAttribute('#tab-promo', 'aria-current'), 'page');
      await page.waitForSelector('#pl-vide');
      // Les anciennes adresses de la fiche et des compétences mènent à la même page.
      await page.evaluate(id => { location.hash = '#c-' + id; }, idLeo);
      await page.waitForSelector('#pl-niv');
      await page.evaluate(id => { location.hash = '#e-' + id; }, idLeo);
      await page.waitForSelector('#pl-seance');
      // Une séance s'enregistre depuis sa page : il y est déjà inscrit, avec son niveau.
      await page.click('#pl-seance');
      await page.waitForSelector('#cn-form');
      assert.deepStrictEqual(await textes('#cn-parts .etq'), ['Léo M.N2']);
      await page.fill('#cn-lieu', 'Fosse de Villeneuve');
      await page.fill('#cn-fait', 'Stabilisation à 10 m.');
      await page.click('#cn-ok');
      await page.waitForSelector('.sortie');
      await page.click('#tab-promo');
      await page.waitForSelector('#row-' + idLeo);
      assert.match(await txt(page, '#row-' + idLeo), /^Léo M\.\s*N2\s*1 séance au carnet, la dernière le 28\/11$/);
      await page.click('#row-' + idLeo);
      await page.waitForSelector('#pl-liste .sortie');
      assert.strictEqual(await txt(page, '#pl-compte'), '1 séance au carnet.');
      assert.strictEqual(await txt(page, '#pl-liste .sortie .by'), 'Fosse de Villeneuve, avec Seb');
      await noOverflow(page);
      await shot(page, 'niveau-2-page');
      // Dans le carnet, les élèves inscrits sont proposés avec leur niveau.
      await page.click('#pl-liste .cn-parts .etq');
      await page.waitForSelector('#cn-compte');
      assert.match(await txt(page, '#cn-compte'), /^1 séance pour « Léo M\. »\./);
    });
    await step('niveau : il se change sur la fiche, et redevenu débutant l\'élève retrouve sa grille', async () => {
      await page.click('#tab-promo');
      await page.waitForSelector('#row-' + idLeo);
      await page.click('#row-' + idLeo);
      await page.waitForSelector('#edit-eleve');
      await page.click('#edit-eleve');
      await page.waitForSelector('#e-niv');
      assert.strictEqual(await page.inputValue('#e-niv'), 'N2');
      assert.strictEqual(await txt(page, '#clore-btn'), 'Archiver', 'pas de Niveau 1 à valider pour un plongeur Niveau 2');
      await page.selectOption('#e-niv', 'D');
      await page.click('form[data-form="eleve"] button[type="submit"]');
      await page.waitForFunction(id => { const d = window.__MOCK.docs.get('eleves/' + id); return !!d && d.niv === '' && d.formation === 'N1'; }, idLeo);
      await page.waitForSelector('ol.comps');
      assert.strictEqual(await page.locator('#pl-niv').count(), 0);
      await page.click('.back');
      await page.waitForSelector('#row-' + idLeo);
      assert.strictEqual(await page.locator('#nivs-f').count(), 0);
      assert.strictEqual(await page.locator('#row-' + idLeo + ' .bar10').count(), 1);
    });
    await step('niveau : aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }

  console.log('La séance avec tous les élèves, de la palanquée au carnet (fausse plateforme), sur téléphone');
  {
    const { ctx, page, errors } = await open(browser, { viewport: { width: 390, height: 780 }, dsf: 2, nav2: true });
    const textes = sel => page.evaluate(sel => [...document.querySelectorAll(sel)].map(x => x.textContent.trim()), sel);
    const toastDit = async re => { await page.waitForFunction(src => [...document.querySelectorAll('#toast .toast')].some(t => new RegExp(src).test(t.textContent)), re.source); };
    const sorties = () => page.evaluate(() => [...window.__MOCK.docs.entries()].filter(e => e[0].startsWith('sorties/')).map(e => e[1]));
    const presses = sel => page.evaluate(sel => [...document.querySelectorAll(sel + '[aria-pressed="true"]')].map(b => b.id), sel);
    const ajouter = async (nom, niv) => {
      await page.click('#add-eleve'); await page.waitForSelector('#e-niv');
      await page.fill('#e-nom', nom); await page.selectOption('#e-niv', niv);
      await page.click('form[data-form="eleve"] button[type="submit"]');
      await page.waitForFunction(nom => [...window.__MOCK.docs.entries()].some(e => e[0].startsWith('eleves/') && e[1].nom === nom), nom);
      return page.evaluate(nom => [...window.__MOCK.docs.entries()].find(e => e[1].nom === nom)[0].split('/')[1], nom);
    };
    let leo = '', sarah = '', tom = '', nDeb = 0, deb1 = '';
    await step('séance pour tous : l\'onglet Élèves porte ce nom, et la palanquée s\'ouvre sur « Débutants » ou « Tous les élèves »', async () => {
      await page.waitForSelector('#qui-mseb', LONGWAIT);
      await page.click('#qui-mseb');
      await page.waitForSelector('#soir-suite');
      assert.deepStrictEqual(await textes('#soir-niv .chip-s'), ['Débutants', 'Tous les élèves']);
      assert.strictEqual(await page.getAttribute('#soir-niv-D', 'aria-pressed'), 'true', 'les débutants par défaut, rien ne change pour eux');
      nDeb = await page.locator('.pal-el').count();
      assert.ok(nDeb > 0);
      assert.strictEqual(await page.locator('.pal-niv').count(), 0);
      await page.click('#tab-promo');
      await page.waitForSelector('#add-eleve');
      assert.strictEqual((await txt(page, '#tab-promo')).trim(), 'Élèves');
      leo = await ajouter('Léo M.', 'N2'); sarah = await ajouter('Sarah K.', 'N2'); tom = await ajouter('Tom V.', 'N3');
    });
    await step('séance pour tous : tout le club rangé par niveau, les débutants à part avec leur couleur', async () => {
      await page.click('#tab-soir'); await settle(page);
      assert.strictEqual(await page.locator('#pal-' + leo).count(), 0, 'sous « Débutants », pas d\'élève d\'un autre niveau');
      await page.click('#soir-niv-T'); await settle(page);
      assert.deepStrictEqual(await textes('.pal-niv'), ['Débutants', 'Niveau 2', 'Niveau 3']);
      assert.match(await txt(page, 'main .sub'), /^Touchez vos élèves de ce soir, quel que soit leur niveau\.$/);
      assert.strictEqual(await page.locator('.pal-el.deb').count(), nDeb);
      assert.strictEqual(await page.locator('.pal-el').count(), nDeb + 3);
      assert.strictEqual(await page.locator('#pal-niv-D.deb').count(), 1);
      assert.strictEqual(await page.locator('#pal-' + leo + '.deb').count(), 0);
      assert.match(await txt(page, '.pal-el.deb'), /\d+\/10 acquises$/);
      assert.match(await txt(page, '#pal-' + leo), /^Léo M\.\s*Pas encore de séance$/);
      // La bande de couleur des débutants se voit, et elle reste quand l'élève est choisi.
      deb1 = await page.evaluate(() => document.querySelector('.pal-el.deb').id);
      assert.match(await page.evaluate(id => getComputedStyle(document.getElementById(id)).boxShadow, deb1), /inset/);
    });
    await step('séance pour tous : une palanquée mélange les Niveaux 1, 2 et 3, et un débutant parmi eux est signalé sans être refusé', async () => {
      await page.click('#pal-' + leo); await settle(page);
      await page.click('#pal-' + sarah); await settle(page);
      await page.click('#pal-' + tom); await settle(page);
      assert.strictEqual(await txt(page, '#soir-suite'), 'Continuer avec 3 élèves');
      assert.strictEqual(await txt(page, '#tab-soir-n'), '3');
      assert.strictEqual(await page.locator('#soir-mixte').count(), 0);
      assert.strictEqual(await page.locator('.dernieres').count(), 0, 'rien à rappeler tant que le carnet est vide');
      await page.click('#' + deb1); await settle(page);
      assert.match(await txt(page, '#soir-mixte'), /^Cette palanquée mélange débutants et autres niveaux\. En principe on ne le fait pas\. Si vous continuez, la séance se garde au carnet\. Les compétences des débutants se notent alors depuis leur fiche, dans l'onglet Élèves\.$/);
      assert.strictEqual(await txt(page, '#soir-suite'), 'Continuer avec 4 élèves');
      assert.match(await page.evaluate(id => getComputedStyle(document.getElementById(id)).boxShadow, deb1), /inset/);
      await noOverflow(page);
      await shot(page, 'seance-tous-1-palanquee');
      // Avec le débutant, le MFT du Niveau 1, qu'il prépare, s'ajoute aux autres.
      await page.click('#soir-suite'); await page.waitForSelector('#nv-nivs');
      assert.deepStrictEqual(await presses('#nv-nivs .etq'), ['nv-niv-N1', 'nv-niv-N2', 'nv-niv-N3']);
      await page.click('#soir-1'); await settle(page);
      await page.click('#' + deb1); await settle(page);
      assert.strictEqual(await page.locator('#soir-mixte').count(), 0);
      // Sous « Débutants », seuls les débutants comptent. Revenu à « Tous les élèves », la palanquée est intacte.
      await page.click('#soir-niv-D'); await settle(page);
      assert.strictEqual(await page.locator('.pal-el').count(), nDeb);
      assert.strictEqual(await page.locator('#tab-soir-n:not([hidden])').count(), 0);
      assert.strictEqual(await page.isDisabled('#soir-2'), true);
      await page.click('#soir-niv-T'); await settle(page);
      assert.deepStrictEqual((await presses('.pal-el')).sort(), ['pal-' + leo, 'pal-' + sarah, 'pal-' + tom].sort());
    });
    await step('séance pour tous : Préparer s\'appuie sur le MFT de chaque niveau présent, et l\'assistant propose la séance', async () => {
      await page.click('#soir-suite');
      await page.waitForSelector('#nv-nivs');
      assert.strictEqual(await txt(page, 'h1'), 'Séance');
      assert.deepStrictEqual(await textes('.pal-qui .tags li'), ['Léo M.', 'Sarah K.', 'Tom V.']);
      assert.match(await txt(page, '#nv-ref'), /^Le MFT de chaque niveau de la palanquée est déjà choisi\. Vous pouvez en changer\.$/);
      assert.deepStrictEqual(await presses('#nv-nivs .etq'), ['nv-niv-N2', 'nv-niv-N3']);
      assert.deepStrictEqual(await textes('.fo-g h3'), ['Niveau 2', 'Niveau 3']);
      assert.strictEqual(await page.inputValue('#nv-eff'), '3', 'l\'effectif est celui de la palanquée');
      // Le moniteur peut changer de MFT, et son choix tient tant que la palanquée garde les mêmes niveaux.
      await page.click('#nv-niv-N3'); await settle(page);
      assert.deepStrictEqual(await textes('.fo-g h3'), ['Niveau 2']);
      await page.click('#nv-niv-N3'); await settle(page);
      await page.click('#nv-c-n2e1'); await settle(page);
      await page.click('#nv-c-n3a2'); await settle(page);
      await page.click('#nv-go');
      await page.waitForSelector('#nv-plan');
      const envoi = await page.evaluate(() => { const c = window.__MOCK.sampleCalls; return c[c.length - 1].input; });
      assert.ok(/Niveau 2/.test(envoi) && /Niveau 3/.test(envoi) && /Plongeurs : 3/.test(envoi));
      assert.ok(!/Léo|Sarah|Tom V/.test(envoi), 'aucun prénom ne part chez l\'assistant');
      assert.match(await txt(page, '#nv-plan .box.warn'), /^Proposition de l'IA à partir d/);
      assert.strictEqual(await page.locator('#nv-carnet').count(), 0, 'ici, c\'est le débrief qui garde la trace');
      assert.match(await txt(page, '#soir-apres'), /touchez « Débrief » en haut de l'écran pour garder la trace de la séance\.$/);
      await noOverflow(page);
      await shot(page, 'seance-tous-2-preparer');
    });
    await step('séance pour tous : le débrief garde ce qui a été fait, avec les noms et le niveau de chacun, dans le carnet', async () => {
      await page.click('#soir-3');
      await page.waitForSelector('#soir-fait');
      assert.match(await txt(page, '#soir-deb'), /^Gardez la trace de la séance, avec les noms\./);
      assert.strictEqual(await page.inputValue('#soir-fait'), 'Compétences travaillées\n- Ventiler et s\'équilibrer\n- Évoluer en autonomie, de 0 à 40 m\n');
      await page.fill('#soir-lieu', 'Fosse de Villeneuve-la-Garenne');
      await page.fill('#soir-fait', 'Compétences travaillées\n- Ventiler et s\'équilibrer\nLâcher et reprise d\'embout à 10 m. Stabilisation à revoir pour Léo.');
      await noOverflow(page);
      await shot(page, 'seance-tous-3-debrief');
      // Le texte tient si l'on quitte l'écran avant d'enregistrer.
      await page.click('#soir-2'); await page.waitForSelector('#nv-nivs');
      await page.click('#soir-3'); await page.waitForSelector('#soir-fait');
      assert.match(await page.inputValue('#soir-fait'), /Stabilisation à revoir pour Léo\.$/);
      assert.strictEqual(await txt(page, '#soir-carnet'), 'Enregistrer la séance');
      await page.click('#soir-carnet');
      await toastDit(/^Enregistré$/);
      await page.waitForSelector('#cn-liste .sortie');
      const s = await sorties();
      assert.strictEqual(s.length, 1);
      assert.deepStrictEqual([s[0].lieu, s[0].mon, s[0].monNom, s[0].parts], ['Fosse de Villeneuve-la-Garenne', 'mseb', 'Seb', [{ nom: 'Léo M.', niv: 'N2' }, { nom: 'Sarah K.', niv: 'N2' }, { nom: 'Tom V.', niv: 'N3' }]]);
      assert.match(s[0].fait, /^Compétences travaillées\n- Ventiler et s'équilibrer\nLâcher et reprise d'embout à 10 m\./);
      assert.deepStrictEqual(Object.keys(s[0]).sort(), ['cree', 'date', 'fait', 'lieu', 'maj', 'mon', 'monNom', 'parts']);
      assert.match(await txt(page, '#cn-liste .sortie'), /Fosse de Villeneuve-la-Garenne, avec Seb[\s\S]*Léo M\.\s*N2[\s\S]*Sarah K\.\s*N2[\s\S]*Tom V\.\s*N3/);
    });
    await step('séance pour tous : la séance est sur la page de chaque élève, et la fois suivante elle est rappelée', async () => {
      await page.click('#tab-promo');
      await page.waitForSelector('#row-' + leo);
      assert.match(await txt(page, '#row-' + leo), /^Léo M\.\s*N2\s*1 séance au carnet, la dernière le /);
      await page.click('#row-' + leo);
      await page.waitForSelector('#pl-liste .sortie');
      assert.match(await page.evaluate(() => document.getElementById('pl-liste').textContent), /Stabilisation à revoir pour Léo\./);
      assert.strictEqual((await txt(page, 'a.back')).trim(), 'Élèves');
      await page.click('#tab-soir'); await settle(page);
      assert.strictEqual(await page.getAttribute('#soir-1', 'aria-current'), 'step');
      assert.match(await txt(page, '#pal-' + leo), /^Léo M\.\s*1 séance au carnet$/);
      assert.match(await page.evaluate(id => document.getElementById('dern-' + id).textContent, leo), /Fosse de Villeneuve-la-Garenne, avec Seb\s*Ce qui a été fait\s*Compétences travaillées[\s\S]*Stabilisation à revoir pour Léo\.$/);
      // Revenir au débrief le même jour reprend la même ligne du carnet.
      await page.click('#soir-3'); await page.waitForSelector('#soir-deja');
      assert.strictEqual(await txt(page, '#soir-carnet'), 'Mettre à jour le carnet');
      await page.fill('#soir-fait', 'Séance écourtée, eau froide.');
      await page.click('#soir-carnet');
      await page.waitForFunction(() => [...window.__MOCK.docs.entries()].some(e => e[0].startsWith('sorties/') && e[1].fait === 'Séance écourtée, eau froide.'));
      assert.strictEqual(await hash(page), '#carnet');
      const s = await sorties();
      assert.deepStrictEqual([s.length, s[0].fait, s[0].mon], [1, 'Séance écourtée, eau froide.', 'mseb']);
    });
    await step('séance pour tous : des débutants seuls gardent leur parcours, sous « Débutants » comme sous « Tous les élèves »', async () => {
      await page.click('#tab-soir'); await settle(page);
      await page.click('#soir-niv-D'); await settle(page);
      await page.click('.pal-el'); await settle(page);
      await page.click('#soir-suite');
      await page.waitForSelector('.gr-comp');
      assert.strictEqual(await page.locator('#nv-nivs').count(), 0);
      await page.click('#soir-3');
      await page.waitForSelector('.carte-el');
      assert.strictEqual(await page.locator('#soir-fait').count(), 0);
      assert.strictEqual(await page.locator('#soir-termine').count(), 1);
      // Sous « Tous les élèves », une fois les autres niveaux retirés, il ne reste que le débutant : c'est encore son parcours.
      await page.click('#soir-1'); await settle(page);
      await page.click('#soir-niv-T'); await settle(page);
      assert.strictEqual(await page.locator('#soir-mixte').count(), 1);
      for (const id of [leo, sarah, tom]) { await page.click('#pal-' + id); await settle(page); }
      assert.strictEqual(await page.locator('#soir-mixte').count(), 0);
      assert.strictEqual(await txt(page, '#soir-suite'), 'Continuer avec 1 élève');
      await page.click('#soir-suite');
      await page.waitForSelector('.gr-comp');
      assert.strictEqual(await page.locator('#nv-nivs').count(), 0);
    });
    await step('préparer : un geste coché sous « Voir tous les gestes » reste à l\'écran quand on revient à ce qui reste à travailler', async () => {
      await page.click('#soir-1'); await settle(page);
      await page.click('#soir-niv-D'); await settle(page);
      // Noa B. a tout acquis : rien ne reste à travailler pour elle.
      for (const id of await presses('.pal-el')) { await page.click('#' + id); await settle(page); }
      const noa = await page.evaluate(() => [...document.querySelectorAll('.pal-el')].find(b => b.querySelector('.nm').textContent === 'Noa B.').id);
      await page.click('#' + noa); await settle(page);
      await page.click('#soir-suite'); await page.waitForSelector('#soir-tout');
      for (const id of await presses('.geste')) { await page.click('#' + id); await settle(page); }
      assert.strictEqual(await page.locator('.gr-comp').count(), 0);
      assert.match(await txt(page, 'main .box.ok'), /^Ces élèves ont déjà tout acquis\.$/);
      await page.click('#soir-tout'); await settle(page);
      assert.strictEqual(await page.locator('.gr-comp').count(), 10);
      await page.click('#ge-greer'); await settle(page);
      await page.click('#soir-tout'); await settle(page);
      assert.strictEqual(await txt(page, '#soir-tout'), 'Voir tous les gestes');
      assert.deepStrictEqual([await page.locator('.gr-comp').count(), await page.locator('.gr-comp .geste').count()], [1, 1], 'la compétence acquise ne montre que le geste coché');
      assert.strictEqual(await page.getAttribute('#ge-greer', 'aria-pressed'), 'true');
      assert.match(await txt(page, '.gr-comp .by'), /^Acquise par tous$/);
      assert.match(await txt(page, '#go-seance .info'), /^L'assistant prépare la séance « .+ » pour ces élèves\.$/);
      await noOverflow(page);
      await shot(page, 'seance-geste-coche-garde');
      // Décoché, il s'en va, et sa compétence avec lui.
      await page.click('#ge-greer'); await settle(page);
      assert.strictEqual(await page.locator('.gr-comp').count(), 0);
      assert.match(await txt(page, '#go-seance .info'), /^Choisissez d'abord un geste\.$/);
    });
    await step('séance pour tous : aucune erreur JavaScript', async () => assert.deepStrictEqual(errors, []));
    await ctx.close();
  }

  await browser.close();
  await srv.fermer();
  console.log('\n' + (failures ? failures + ' échec(s), ' + passed + ' réussite(s)' : 'Tout passe, ' + passed + ' contrôles'));
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error('ARRÊT', e); process.exit(2); });
