// Ce dont les deux suites de tests ont besoin : le navigateur, un petit serveur local, la police servie en local, et une date fixe.
const fs = require('fs');
const path = require('path');
const http = require('http');

let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/npm-tools/node_modules/playwright')); }
const CHROME = process.env.CHROME_PATH || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);

const FONT = fs.readFileSync(path.join(__dirname, 'node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'));
// La page voit le samedi 28 novembre 2026, lendemain de la dernière séance des exemples. Seule la date est décalée,
// les minuteries restent celles du navigateur.
const NOW = new Date('2026-11-28T12:00:00+01:00');
const CLOCK = '(() => { const off = ' + NOW.getTime() + ' - ' + Date.now() + ', RD = Date; class D extends RD { constructor(...a) { if (a.length) super(...a); else super(RD.now() + off); } static now() { return RD.now() + off; } } window.Date = D; })();';

// Les polices Google ne sont pas joignables pendant les tests : on sert la même police depuis le disque.
async function police(page) {
  await page.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: 'text/css', body: "@font-face{font-family:'Archivo';font-style:normal;font-weight:100 900;font-stretch:62% 125%;src:url(https://fonts.gstatic.com/a.woff2) format('woff2');}" }));
  await page.route(/fonts\.gstatic\.com/, r => r.fulfill({ contentType: 'font/woff2', body: FONT }));
}
// Les pages sont servies en http, comme sur le vrai site. Ouvertes en file://, Chrome ne partageait pas toujours
// le stockage local entre deux pages, et un test sur trois ou quatre échouait pour cette seule raison.
function serveur(racine) {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };
  return new Promise(pret => {
    const s = http.createServer((req, rep) => {
      let f = path.join(racine, path.normalize(decodeURIComponent(req.url.split(/[?#]/)[0])));
      if (!f.startsWith(racine)) { rep.writeHead(403); return rep.end(); }
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
      fs.readFile(f, (e, b) => {
        if (e) { rep.writeHead(404); return rep.end('introuvable'); }
        rep.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
        rep.end(b);
      });
    });
    s.listen(0, '127.0.0.1', () => pret({ url: 'http://127.0.0.1:' + s.address().port, fermer: () => new Promise(r => s.close(r)) }));
  });
}
module.exports = { chromium, CHROME, FONT, NOW, CLOCK, police, serveur };
