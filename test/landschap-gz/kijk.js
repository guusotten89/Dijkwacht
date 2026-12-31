// eigen kijkhulp: node kijk.js 911:0 912:3 [--groot] [--uit naam] [--snij x,y,b,h (veldpunten)] [--open]
const fs = require('fs'), path = require('path'); const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const sharp = require('/opt/npm-tools/node_modules/sharp');
const HIER = '/home/claude/render/landschap', a = process.argv.slice(2), K = { x0: -130, y0: -100, b: 1220, h: 740 };
const opt = n => { const i = a.indexOf(n); return i < 0 ? null : a[i + 1]; }, groot = a.includes('--groot'), snij = opt('--snij'), maat = groot || snij ? 2 : 1, sup = maat === 2 ? 1.6 : 1.5;
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage(); p.setDefaultTimeout(0); p.on('pageerror', e => console.error('FOUT', e.message, (e.stack || '').split('\n').slice(1, 5).join(' '))); p.on('console', m => { const t = m.text(); if (!/GPU stall|swiftshader|Automatic fallback|deprecated/i.test(t)) console.error('  [pagina] ' + t.slice(0, 600)); });
  await p.goto('file://' + HIER + '/kaart.html'); await p.waitForFunction(() => window.klaar, null, { timeout: 60000 });
  for (const q of a.filter(s => /^\d+(:\d+)?$/.test(s))) { const [nr, sf] = q.split(':'), d = JSON.parse(fs.readFileSync(`${HIER}/data/${nr}.json`)); if (sf != null) d.sfeer = +sf;
    try { const r = await p.evaluate(([d, o, m, s]) => DL(d, o, m, s), [d, a.includes('--open') ? d.openingen.map((_, i) => i) : [], maat, sup]); let s = sharp(await sharp(Buffer.from(r.url.split(',')[1], 'base64')).resize(K.b * maat, K.h * maat, { kernel: 'lanczos3' }).removeAlpha().png().toBuffer()); if (snij) { const [x, y, w, h] = snij.split(',').map(Number); s = s.extract({ left: (x + 130) * 2, top: (y + 100) * 2, width: w * 2, height: h * 2 }); }
      const f = `${__dirname}/${opt('--uit') || nr + (sf != null ? '-' + sf : '')}.png`; await s.png().toFile(f); console.log(f, d.naam, r.info); } catch (e) { console.log(q, 'MISLUKT', e.message.split('\n').slice(0, 6).join(' | ')); } }
  await b.close();
})();
