// Ce dont les deux suites de tests ont besoin : le navigateur, la police servie en local, et une date fixe.
const fs = require('fs');
const path = require('path');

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
module.exports = { chromium, CHROME, FONT, NOW, CLOCK, police };
