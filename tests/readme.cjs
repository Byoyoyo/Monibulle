// Les images et les animations du README : « python3 build.py », puis « node tests/readme.cjs ».
// Tout vient de la maquette (build/artefact.html) et de ses élèves d'exemple, sur la fausse plateforme des tests.
// Aucune donnée d'un vrai club. Le script écrit dans docs/images : des GIF (un parcours filmé au format téléphone,
// avec un rond là où le doigt appuie) et des images fixes de trois écrans côte à côte.
// Il faut Chrome et Playwright comme pour les autres tests, et ffmpeg pour assembler les GIF.
// « node tests/readme.cjs seance eleves » ne refait que ces deux-là. Sans nom, tout est refait.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { chromium, CHROME, CLOCK, police, serveur } = require('./outils.cjs');

const RACINE = path.join(__dirname, '..');
const SORTIE = path.join(RACINE, 'docs', 'images');
fs.mkdirSync(SORTIE, { recursive: true });
const html = fs.readFileSync(path.join(RACINE, 'build', 'artefact.html'), 'utf8');
const ex = new Function(html.split('/*EX-BEGIN*/')[1].split('/*EX-END*/')[0] + '\nreturn exemples();')();
const SEED = {};
ex.eleves.forEach(([id, d]) => { SEED['eleves/' + id] = d; });
ex.moniteurs.forEach(([id, d]) => { SEED['moniteurs/' + id] = d; });
SEED['club/config'] = ex.club;
const MOCK = fs.readFileSync(path.join(__dirname, 'mock.js'), 'utf8');
const TEL = { width: 390, height: 780 };
const LARGEUR_GIF = 320;   // les GIF sont un peu réduits, pour rester légers
const pause = ms => new Promise(r => setTimeout(r, ms));

// Le rond qui montre où le doigt appuie. Il est posé sur la page elle-même, hors de ce que l'appli redessine.
const DOIGT = `(() => { const d = document.createElement('div'); d.id = '__doigt';
  d.style.cssText = 'position:fixed;left:0;top:0;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(66,56,170,.26);border:2px solid rgba(66,56,170,.8);pointer-events:none;z-index:2147483647;opacity:0;transform:scale(1.35);transition:opacity .14s,transform .14s';
  document.documentElement.appendChild(d);
  window.__doigt = (x, y, on) => { if (on) { d.style.left = x + 'px'; d.style.top = y + 'px'; } d.style.opacity = on ? 1 : 0; d.style.transform = on ? 'scale(1)' : 'scale(1.35)'; }; })()`;

let navigateur, srv;
async function ouvrir(dsf) {
  const ctx = await navigateur.newContext({ viewport: TEL, deviceScaleFactor: dsf || 1, timezoneId: 'Europe/Paris', locale: 'fr-FR' });
  ctx.setDefaultTimeout(8000);
  const page = await ctx.newPage();
  await page.addInitScript({ content: CLOCK });
  await police(page);
  page.on('pageerror', e => console.log('   erreur de page : ' + e.message));
  // La maquette cherche ses vidéos à côté d'elle : on lui sert celles du dépôt.
  await page.route(/\/build\/videos\//, r => {
    const f = path.join(RACINE, 'videos', decodeURIComponent(r.request().url().split('/build/videos/')[1].split(/[?#]/)[0]));
    return fs.existsSync(f) ? r.fulfill({ path: f }) : r.fulfill({ status: 404, body: '' });
  });
  await page.addInitScript({ content: 'window.__SEED=' + JSON.stringify(SEED) + ';window.__OPT={};' });
  await page.addInitScript({ content: MOCK });
  await page.goto(srv.url + '/build/artefact.html');
  await page.waitForSelector('#qui-mseb', { timeout: 12000 });
  await page.evaluate(DOIGT);
  return { ctx, page };
}

// Les gestes d'un parcours filmé.
function gestes(page) {
  const glisser = (y, ms = 800) => page.evaluate(([y, ms]) => new Promise(r => {
    const y0 = scrollY, max = document.documentElement.scrollHeight - innerHeight, y1 = Math.max(0, Math.min(max, y)), t0 = performance.now();
    (function f(t) { const k = Math.min(1, (t - t0) / ms), e = k * k * (3 - 2 * k); scrollTo(0, y0 + (y1 - y0) * e); k < 1 ? requestAnimationFrame(f) : r(); })(t0);
  }), [y, ms]);
  // Amène un élément à « haut » pixels du haut de l'écran, s'il n'est pas déjà dans la zone confortable.
  const vers = async (sel, haut = 300, ms = 800, force = false) => {
    const b = await page.locator(sel).first().boundingBox();
    if (!b) return;
    if (!force && b.y > 110 && b.y + b.height < TEL.height - 110) return;
    const y = await page.evaluate(() => scrollY);
    await glisser(y + b.y - haut, ms);
    await pause(150);
  };
  const toucher = async (sel, apres = 550, haut = 300) => {
    await vers(sel, haut);
    const el = page.locator(sel).first();
    const b = await el.boundingBox();
    await page.evaluate(([x, y]) => window.__doigt(x, y, true), [b.x + b.width / 2, b.y + b.height / 2]);
    await pause(380);
    await el.click();
    await page.evaluate(() => window.__doigt(0, 0, false));
    await pause(apres);
  };
  return { glisser, vers, toucher };
}

// Filme l'écran pendant que le parcours se déroule, puis assemble un GIF.
async function filmer(page, nom, parcours, opt = {}) {
  const images = [];
  let enCours = true;
  const boucle = (async () => {
    while (enCours) {
      const t = Date.now();
      images.push({ t, b: await page.screenshot({ type: 'jpeg', quality: 92 }) });
      const d = Date.now() - t;
      if (d < 95) await pause(95 - d);
    }
  })();
  await parcours();
  await pause(opt.fin || 1800);
  enCours = false;
  await boucle;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'readme-'));
  let liste = '';
  images.forEach((im, i) => {
    const f = path.join(tmp, String(i).padStart(5, '0') + '.jpg');
    fs.writeFileSync(f, im.b);
    const d = i + 1 < images.length ? (images[i + 1].t - im.t) / 1000 : 0.1;
    liste += "file '" + f + "'\nduration " + d.toFixed(3) + '\n';
  });
  liste += "file '" + path.join(tmp, String(images.length - 1).padStart(5, '0') + '.jpg') + "'\n";
  fs.writeFileSync(path.join(tmp, 'liste.txt'), liste);
  const gif = path.join(SORTIE, nom + '.gif');
  const filtre = 'fps=' + (opt.fps || 8) + ',scale=' + LARGEUR_GIF + ':-1:flags=lanczos,drawbox=x=0:y=0:w=iw:h=ih:color=0x8b949e:t=1,split[a][b];[a]palettegen=max_colors=' + (opt.couleurs || 96) + ':stats_mode=diff[p];[b][p]paletteuse=dither=' + (opt.trame || 'none') + ':diff_mode=rectangle';
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'liste.txt'), '-filter_complex', filtre, '-loop', '0', gif + '.tmp.gif'], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  if (r.status !== 0) throw new Error('ffmpeg a échoué pour ' + nom);
  fs.renameSync(gif + '.tmp.gif', gif);
  const duree = (images[images.length - 1].t - images[0].t) / 1000;
  console.log('   ' + nom + '.gif, ' + duree.toFixed(1) + ' s, ' + (fs.statSync(gif).size / 1048576).toFixed(2) + ' Mo');
}

// Trois écrans côte à côte, coins arrondis, fond transparent (l'image passe en thème clair comme en thème sombre).
async function triptyque(nom, ecrans) {
  const vues = [];
  for (const prepare of ecrans) {
    const { ctx, page } = await ouvrir(1.5);
    await prepare(page, gestes(page));
    await pause(450);
    vues.push((await page.screenshot({ type: 'png' })).toString('base64'));
    await ctx.close();
  }
  const ctx = await navigateur.newContext({ viewport: { width: 3 * TEL.width + 2 * 28 + 16, height: TEL.height + 16 }, deviceScaleFactor: 1.5 });
  const page = await ctx.newPage();
  await page.setContent('<body style="margin:0;background:transparent"><div style="display:flex;gap:28px;padding:8px">'
    + vues.map(v => '<img src="data:image/png;base64,' + v + '" style="width:' + TEL.width + 'px;height:' + TEL.height + 'px;border-radius:30px;box-shadow:0 0 0 1.5px #8b949e">').join('') + '</div></body>');
  await pause(200);
  const f = path.join(SORTIE, nom + '.png');
  await page.screenshot({ path: f, omitBackground: true });
  await ctx.close();
  console.log('   ' + nom + '.png, ' + (fs.statSync(f).size / 1024).toFixed(0) + ' ko');
}

// Les états de départ, sans filmer.
const moniteur = async page => { await page.click('#qui-mseb'); await page.waitForSelector('#soir-suite'); };
const palanquee = async page => { await moniteur(page); await page.click('#pal-ex1'); await page.click('#pal-ex3'); };
const gestesChoisis = async page => { await palanquee(page); await page.click('#soir-suite'); await page.waitForSelector('#ge-vdm'); await page.click('#ge-vdm'); await page.click('#ge-lre'); };
const NOTE = "À l'aise au vidage de masque. Embout repris sans stress.";

const ANIMATIONS = {
  // Qui êtes-vous, la palanquée, les gestes du soir, puis la séance proposée par l'assistant.
  async seance() {
    const { ctx, page } = await ouvrir();
    const g = gestes(page);
    await filmer(page, 'seance', async () => {
      await pause(1100);
      await g.toucher('#qui-mseb', 700);
      await page.waitForSelector('#soir-suite');
      await pause(500);
      await g.toucher('#pal-ex1', 350);
      await g.toucher('#pal-ex3', 900);
      await g.toucher('#soir-suite', 900);
      await page.waitForSelector('#ge-vdm');
      await g.vers('#ge-vdm', 380, 800, true);
      await g.toucher('#ge-vdm', 450);
      await g.toucher('#ge-lre', 700);
      await g.vers('#cs-vdm', 110, 900, true);
      await pause(1500);
      await g.vers('#go-seance', 470, 900, true);
      await g.toucher('#go-seance', 900, 470);
      await page.waitForSelector('#sea-go');
      await pause(900);
      await g.vers('#sea-go', 520, 1100, true);
      await g.toucher('#sea-go', 400, 520);
      await page.waitForSelector('#sea-plan');
      await g.vers('#sea-plan', 60, 800, true);
      await pause(1700);
      const y = await page.evaluate(() => scrollY);
      await g.glisser(y + 420, 1500);
    }, { fin: 2000 });
    await ctx.close();
  },
  // Le débrief : où en est chacun sur le geste du soir, un mot dicté, puis la fiche de l'élève.
  async debrief() {
    const { ctx, page } = await ouvrir();
    const g = gestes(page);
    await gestesChoisis(page);
    await page.evaluate(() => scrollTo(0, 0));
    await filmer(page, 'debrief', async () => {
      await pause(900);
      await g.toucher('#soir-3', 900);
      await page.waitForSelector('#gv-ex1-vdm-1');
      await g.toucher('#gv-ex1-vdm-1', 500, 330);
      await g.toucher('#gv-ex1-lre-2', 700, 330);
      await g.vers('#note-ex1', 250, 1000, true);
      const el = page.locator('#note-ex1');
      const b = await el.boundingBox();
      await page.evaluate(([x, y]) => window.__doigt(x, y, true), [b.x + 60, b.y + 30]);
      await pause(350);
      await el.click();
      await page.evaluate(() => window.__doigt(0, 0, false));
      await page.keyboard.type(NOTE, { delay: 38 });
      await pause(900);
      await g.vers('#carte-ex3', 90, 1100, true);
      await g.toucher('#gv-ex3-vdm-0', 500, 330);
      await g.toucher('#gv-ex3-lre-1', 800, 330);
      await g.vers('#soir-termine', 520, 1300, true);
      await g.toucher('#soir-termine', 1200, 520);
    }, { fin: 2200 });
    await ctx.close();
  },
  // Les élèves : la liste, la fiche d'un élève et ses dix compétences, puis le tableau du groupe.
  async eleves() {
    const { ctx, page } = await ouvrir();
    const g = gestes(page);
    await moniteur(page);
    await filmer(page, 'eleves', async () => {
      await pause(700);
      await g.toucher('#tab-promo', 900);
      await page.waitForSelector('#row-ex1');
      await pause(500);
      await g.toucher('#row-ex4', 900);
      await page.waitForSelector('#comp-c1');
      await pause(900);
      await g.vers('#comp-c1', 100, 1200, true);
      await pause(900);
      await g.vers('#comp-c5', 100, 2000, true);
      await pause(500);
      await g.toucher('#gpl-c5 summary', 1500, 330);
      await g.glisser(0, 900);
      await g.toucher('main a, main button', 800, 120);
      await page.waitForSelector('#promo-tableau');
      await g.toucher('#promo-comps', 1500);
      await g.toucher('#promo-tableau', 1200);
    }, { fin: 2400 });
    await ctx.close();
  },
  // Le programme d'une sortie en fosse, avec trois groupes et le cadre réglementaire.
  async programmes() {
    const { ctx, page } = await ouvrir();
    const g = gestes(page);
    await moniteur(page);
    await filmer(page, 'programmes', async () => {
      await pause(700);
      await g.toucher('#tab-prog', 1000);
      await page.waitForSelector('#go-fosse');
      await g.toucher('#go-fosse', 900);
      await page.waitForSelector('#fo-fond');
      await g.vers('#fo-nivs', 330, 1000, true);
      await g.toucher('#fo-on-N1', 400, 330);
      await g.toucher('#fo-on-N2', 400, 330);
      await g.toucher('#fo-on-N3', 800, 330);
      await page.selectOption('#fo-enc-N1', 'E1');
      await page.selectOption('#fo-enc-N2', 'E1');
      await page.selectOption('#fo-enc-N3', 'E2');
      await page.selectOption('#fo-dp', 'E2');
      await g.vers('#fo-g-N1', 100, 800, true);
      await pause(900);
      await g.vers('#fo-go', 520, 1300, true);
      await g.toucher('#fo-go', 500, 520);
      await page.waitForSelector('#fo-plan');
      await g.vers('#fo-plan', 60, 800, true);
      await pause(1600);
      const y = await page.evaluate(() => scrollY);
      await g.glisser(y + 560, 1700);
    }, { fin: 2200 });
    await ctx.close();
  },
  // Les leçons : la liste des gestes en vidéo, puis une leçon qui joue.
  async lecons() {
    const { ctx, page } = await ouvrir();
    const g = gestes(page);
    await moniteur(page);
    await filmer(page, 'lecons', async () => {
      await pause(600);
      await g.toucher('#tab-lecons', 1000);
      await page.waitForSelector('#vid-lre-souffle');
      await g.vers('#fam-masque', 100, 1300, true);
      await pause(700);
      await g.vers('#fam-detendeur', 100, 1300, true);
      await pause(500);
      await g.toucher('#vid-lre-souffle', 1000, 330);
      await page.waitForSelector('#film');
      const b = await page.locator('#film').boundingBox();
      await page.evaluate(([x, y]) => window.__doigt(x, y, true), [b.x + b.width / 2, b.y + b.height / 2]);
      await pause(380);
      await page.evaluate(() => { const v = document.getElementById('film'); v.muted = true; v.controls = false; return v.play(); });
      await page.evaluate(() => window.__doigt(0, 0, false));
      await pause(6500);
      await page.evaluate(() => document.getElementById('film').pause());
      await g.vers('#video-temps', 110, 1300, true);
      await pause(900);
    }, { fin: 2200, couleurs: 200, trame: 'bayer:bayer_scale=5' });
    await ctx.close();
  },
};

const IMAGES = {
  'ecrans-seance': [
    async page => { await palanquee(page); },
    async (page, g) => { await gestesChoisis(page); await g.vers('#cs-vdm', 60, 10, true); },
    async (page, g) => { await gestesChoisis(page); await page.click('#soir-3'); await page.waitForSelector('#gv-ex1-vdm-1'); await page.click('#gv-ex1-vdm-1'); await page.click('#gv-ex1-lre-2'); await page.fill('#note-ex1', NOTE); await page.locator('#note-ex1').blur(); await g.vers('#carte-ex1', 40, 10, true); await pause(3200); },
  ],
  'ecrans-assistant': [
    async (page, g) => { await gestesChoisis(page); await page.click('#go-seance'); await page.waitForSelector('#sea-go'); },
    async (page, g) => { await gestesChoisis(page); await page.click('#go-seance'); await page.waitForSelector('#sea-go'); await page.click('#cadre-voir'); await pause(400); await g.vers('#sea-cadre', 24, 10, true); },
    async (page, g) => { await gestesChoisis(page); await page.click('#go-seance'); await page.waitForSelector('#sea-go'); await page.click('#sea-go'); await page.waitForSelector('#sea-plan'); await g.vers('#sea-plan', 24, 10, true); },
  ],
  'ecrans-eleves': [
    async page => { await moniteur(page); await page.click('#tab-promo'); await page.waitForSelector('#row-ex1'); },
    async (page, g) => { await moniteur(page); await page.click('#tab-promo'); await page.click('#row-ex4'); await page.waitForSelector('#comp-c1'); },
    async page => { await moniteur(page); await page.click('#tab-promo'); await page.waitForSelector('#row-ex1'); await page.click('#promo-tableau'); },
  ],
  'ecrans-programmes': [
    async page => { await moniteur(page); await page.click('#tab-prog'); await page.waitForSelector('#go-fosse'); },
    async (page, g) => { await moniteur(page); await page.click('#tab-prog'); await page.click('#go-fosse'); await page.waitForSelector('#fo-fond'); for (const n of ['N1', 'N2', 'N3']) await page.click('#fo-on-' + n); await page.selectOption('#fo-enc-N1', 'E1'); await page.selectOption('#fo-enc-N2', 'E1'); await page.selectOption('#fo-enc-N3', 'E2'); await page.selectOption('#fo-dp', 'E2'); await page.click('#fo-go'); await page.waitForSelector('#fo-plan'); await g.vers('#fo-plan', 24, 10, true); },
    async (page, g) => { await moniteur(page); await page.click('#tab-prog'); await page.click('#go-carnet'); await page.click('#cn-add'); await page.waitForSelector('#cn-lieu'); await page.fill('#cn-lieu', 'Fosse de 20 m'); await page.click('#cn-e-ex1'); await page.click('#cn-e-ex3'); await page.fill('#cn-fait', 'Descente le long du bout, vidage de masque à 6 m, remontée en expirant.'); await page.click('#cn-ok'); await pause(3200); await page.evaluate(() => scrollTo(0, 0)); },
  ],
  'ecrans-lecons': [
    async page => { await moniteur(page); await page.click('#tab-lecons'); await page.waitForSelector('#vid-lre-souffle'); },
    async (page, g) => { await moniteur(page); await page.click('#tab-lecons'); await page.waitForSelector('#vid-lre-souffle'); await g.vers('#fam-detendeur', 84, 10, true); await pause(600); },
    async (page, g) => { await moniteur(page); await page.click('#tab-lecons'); await page.click('#vid-lre-souffle'); await page.waitForSelector('#film'); await page.evaluate(async () => { const v = document.getElementById('film'); v.muted = true; v.controls = false; await v.play(); await new Promise(r => setTimeout(r, 2600)); v.pause(); }); },
  ],
};

(async () => {
  const voulus = process.argv.slice(2);
  srv = await serveur(RACINE);
  navigateur = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  let rates = 0;
  for (const nom of Object.keys(ANIMATIONS)) {
    if (voulus.length && !voulus.includes(nom)) continue;
    console.log('== animation ' + nom);
    try { await ANIMATIONS[nom](); } catch (e) { rates++; console.log('   raté : ' + e.message.split('\n')[0]); }
  }
  for (const nom of Object.keys(IMAGES)) {
    if (voulus.length && !voulus.includes(nom)) continue;
    console.log('== image ' + nom);
    try { await triptyque(nom, IMAGES[nom]); } catch (e) { rates++; console.log('   raté : ' + e.message.split('\n')[0]); }
  }
  await navigateur.close();
  await srv.fermer();
  process.exit(rates ? 1 : 0);
})();
