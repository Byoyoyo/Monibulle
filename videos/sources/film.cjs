// Usage : node film.cjs <scene.html> essais 1 4.2 ...   ou   node film.cjs <scene.html> scene <nom> <debut> <fin>
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const FPS = 30, DIR = path.join(__dirname, 'out');
(async () => {
  const [scene, mode, ...a] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  const err = []; page.on('pageerror', e => err.push(String(e)));
  await page.goto('file://' + path.join(__dirname, scene));
  await page.evaluate(() => document.fonts.ready); await page.evaluate(() => document.fonts.load('760 48px Archivo')); await page.waitForTimeout(120);
  if (mode === 'essais') {
    for (const t of a) { await page.evaluate(x => render(x), +t); await page.screenshot({ path: path.join(DIR, 'essai-' + t + '.png') }); }
  } else {
    const [nom, t0, t1] = a, n = Math.round((+t1 - +t0) * FPS), tmp = path.join(DIR, nom + '.tmp.mp4'), fin = path.join(DIR, nom + '.mp4');
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', String(FPS), tmp], { stdio: ['pipe', 'inherit', 'inherit'] });
    const fini = new Promise(r => ff.on('exit', r));
    for (let i = 0; i < n; i++) {
      await page.evaluate(x => render(x), +t0 + i / FPS);
      const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); const code = await fini;
    if (code === 0) { fs.renameSync(tmp, fin); console.log(nom, n, 'images'); } else { console.log(nom, 'échec', code); process.exitCode = 1; }
  }
  if (err.length) console.log(err.join('\n'));
  await browser.close(); process.exit(process.exitCode || 0);
})();
