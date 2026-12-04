// Tour des écrans sur petit téléphone : captures, chevauchements et débordements. Pas d'assertion, un rapport.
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


const W = Number(process.env.W || 360);
const OUT = path.join(__dirname, 'tour'); fs.mkdirSync(OUT, { recursive: true });
// Deux éléments touchables qui se chevauchent ou se collent à moins de 4 px, et les textes coupés.
const AUDIT = () => {
  const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('[hidden]') && !(e.closest('details:not([open])') && !e.matches('summary')); };
  const sel = 'button, a, input, select, textarea, summary, label.jr, .pas, .chip-s';
  const els = [...document.querySelectorAll(sel)].filter(vis).filter(e => !e.closest('#tabs'));
  const nom = e => (e.id ? '#' + e.id : e.tagName.toLowerCase() + (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : '')) + ' «' + (e.innerText || e.value || '').trim().slice(0, 24) + '»';
  const out = [];
  const modal = document.querySelector('#modal .sheet');
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = els[i], b = els[j];
    if (a.contains(b) || b.contains(a)) continue;
    if (modal && (!!a.closest('#modal') !== !!b.closest('#modal'))) continue;
    const r = a.getBoundingClientRect(), q = b.getBoundingClientRect();
    const gx = Math.max(q.left - r.right, r.left - q.right), gy = Math.max(q.top - r.bottom, r.top - q.bottom);
    if (gx < 0 && gy < 0) out.push('CHEVAUCHE ' + nom(a) + ' / ' + nom(b));
    else if ((gx < 0 && gy >= 0 && gy < 4) || (gy < 0 && gx >= 0 && gx < 4)) out.push('COLLE (' + Math.round(Math.max(gx, gy)) + 'px) ' + nom(a) + ' / ' + nom(b));
  }
  els.forEach(e => { if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible') out.push('COUPÉ ' + nom(e)); });
  const de = document.documentElement; if (de.scrollWidth > innerWidth + 1) out.push('DÉFILEMENT HORIZONTAL ' + de.scrollWidth);
  return out;
};
(async () => {
  const srv = await serveur(RACINE);
  URL_PAGE = srv.url + '/build/artefact.html';
  const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  let ctx, page;
  if (process.env.SITE) {
    // Le vrai site, connecté avec le code administrateur, sur la fausse base : les mêmes exemples que la maquette.
    ctx = await browser.newContext({ viewport: { width: W, height: 740 }, deviceScaleFactor: 1, timezoneId: 'Europe/Paris', locale: 'fr-FR' });
    ctx.setDefaultTimeout(6000);
    const FAUX = fs.readFileSync(path.join(__dirname, 'faux-firebase.js'), 'utf8');
    await ctx.route(/vendor\/firebase-[^/]+\/firebase-app-compat\.js/, r => r.fulfill({ contentType: 'text/javascript', body: FAUX }));
    await ctx.route(/vendor\/firebase-[^/]+\/firebase-(auth|firestore)-compat\.js/, r => r.fulfill({ contentType: 'text/javascript', body: '' }));
    page = await ctx.newPage();
    await page.addInitScript({ content: CLOCK });
    const docs = { 'clubs/lpc': { nom: 'LPC', cree: '2026-11-01T10:00:00.000Z' } };
    Object.keys(SEED).forEach(k => { docs['clubs/lpc/' + k] = SEED[k]; });
    await page.addInitScript(d => { try { if (!localStorage.getItem('__fauxfb')) localStorage.setItem('__fauxfb', JSON.stringify({ code: 'code-admin-1', codeMon: 'code-mon-1', user: null, docs: d })); } catch (e) {} }, docs);
    await page.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: '' }));
    await page.goto(srv.url + '/');
    await page.waitForSelector('#k-code');
    await page.fill('#k-code', 'code-admin-1'); await page.click('#k-go');
  } else {
    ({ ctx, page } = await open(browser, { viewport: { width: W, height: 740 }, nav2: true, dsf: 1 }));
  }
  async function ecranQui() { const r = await page.evaluate(AUDIT); console.log('== qui' + (r.length ? '\n   ' + r.join('\n   ') : ' : rien')); await page.screenshot({ path: path.join(OUT, W + '-qui.png'), fullPage: true }); }
  const ecran = async (n, prep) => {
    try { if (prep) await prep(); await settle(page); } catch (e) { console.log('== ' + n + ' : impossible, ' + e.message.split('\n')[0]); return; }
    const r = await page.evaluate(AUDIT);
    console.log('== ' + n + (r.length ? '\n   ' + [...new Set(r)].join('\n   ') : ' : rien'));
    await page.screenshot({ path: path.join(OUT, (process.env.SITE ? 'site-' : '') + W + '-' + n + '.png'), fullPage: true });
  };
  setTimeout(() => { console.log('trop long, arrêt'); process.exit(1); }, 240000);
  await page.waitForSelector('#qui-mseb', LONGWAIT);
  await ecranQui();
  await page.click('#qui-mseb');
  await page.waitForSelector('#soir-suite');
  const fermer = async () => { if (await page.locator('#modal .sheet').count()) { await page.keyboard.press('Escape'); await settle(page); if (await page.locator('#modal .sheet').count()) await page.evaluate(() => closeModal()); } };
  await ecran('seance-palanquee', async () => { await page.click('#pal-ex1'); await page.click('#pal-ex3'); });
  await ecran('seance-preparer', async () => { await page.click('#soir-suite'); await page.waitForSelector('.ce-soir, #cs-vdm, .gestes, .chips', { timeout: 4000 }).catch(() => {}); const g = page.locator('[data-action="geste"], .geste').first(); if (await g.count()) await g.click(); });
  await ecran('seance-debrief', async () => { if (await page.locator('#soir-3').count()) await page.click('#soir-3'); });
  await ecran('promo-eleves', async () => { await page.click('#tab-promo'); await page.waitForSelector('#row-ex1'); });
  await ecran('promo-competences', async () => { await page.click('#promo-comps'); });
  await ecran('promo-tableau', async () => { await page.click('#promo-tableau'); });
  await ecran('eleve', async () => { await page.click('#promo-eleves'); await page.click('#row-ex4'); await page.waitForSelector('#comp-c1'); await page.click('#gpl-c5 summary'); });
  await ecran('eleve-modifier', async () => { await page.click('#edit-eleve'); });
  await fermer();
  await ecran('eleve-geste', async () => { await page.click('#gpl-c5 summary').catch(() => {}); await page.locator('#gpl-c5 button.g-l').first().click(); });
  await fermer();
  await ecran('info', async () => { await page.click('h2 .info-b'); });
  await fermer();
  await ecran('ajouter-eleve', async () => { await page.click('#tab-promo'); await page.waitForSelector('#add-eleve'); await page.click('#add-eleve'); });
  await fermer();
  await ecran('club', async () => { await page.click('#tab-club'); await page.waitForSelector('#go-mon'); });
  await ecran('saison', async () => { await page.click('#sz-btn'); });
  await fermer();
  await ecran('moniteurs', async () => { await page.click('#go-mon'); });
  await ecran('aide', async () => { await page.click('#tab-club'); await page.click('#go-aide'); await page.click('#faq-0 summary'); });
  await ecran('archives', async () => { await page.click('#tab-club'); await page.waitForSelector('#go-mon'); if (await page.locator('#tog-arch2').count()) await page.click('#tog-arch2'); });
  await ecran('pastille-moniteur', async () => { await page.click('#who, .who, #moniteur-btn').catch(async () => { await page.locator('header button').first().click(); }); });
  if (await page.locator('[data-action="fermer-modal"]').count()) await page.locator('[data-action="fermer-modal"]').first().click();
  // Les programmes, à part du suivi : l'accueil, la fosse avec trois groupes, la séance Niveau 2 avec son MFT déplié.
  await ecran('programmes', async () => { await page.click('#tab-prog'); await page.waitForSelector('#go-fosse'); });
  await ecran('fosse', async () => { await page.click('#go-fosse'); await page.waitForSelector('#fo-fond'); for (const n of ['N1', 'N2', 'N3']) await page.click('#fo-on-' + n);
    await page.selectOption('#fo-enc-N1', 'E1'); await page.selectOption('#fo-enc-N2', 'E1'); await page.selectOption('#fo-enc-N3', 'E2'); await page.selectOption('#fo-n-N2', '6'); await page.selectOption('#fo-dp', 'E2'); await page.click('#fo-regles'); });
  if (!process.env.SITE) await ecran('fosse-programme', async () => { await page.click('#fo-go'); await page.waitForSelector('#fo-plan'); await page.click('#fo-plan-cadre summary'); });
  await ecran('seance-tous', async () => { await page.click('#tab-prog'); await page.click('#go-niveau'); await page.waitForSelector('#nv-niv-N2'); await page.click('#nv-niv-N1'); await page.click('#nv-niv-N3'); await page.click('#nv-c-n2a4'); await page.click('#nv-c-n2a2'); await page.click('#nv-c-c5'); await page.click('#nv-mft-n2a4'); await page.click('#nv-regles'); });
  if (!process.env.SITE) await ecran('seance-tous-plan', async () => { await page.click('#nv-go'); await page.waitForSelector('#nv-plan'); });
  await ecran('seance-sans-scaphandre', async () => { await page.click('#nv-mode-pmt'); await page.click('#nv-t-nage'); await page.click('#nv-t-apnee'); });
  if (!process.env.SITE) await ecran('seance-sans-scaphandre-plan', async () => { await page.click('#nv-go'); await page.waitForFunction(() => /^Sans scaphandre/.test(document.querySelector('#nv-plan .by').textContent)); await page.click('#nv-plan-cadre summary'); });
  await ctx.close(); await browser.close(); srv.close && srv.close();
  process.exit(0);
})();
