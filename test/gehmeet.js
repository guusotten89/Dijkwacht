/* Meet de vrije plekken voor alle geheimen (met boommasker van de platen) en schrijft geheimplekken.json. Daarna: node geheimdata-maak.js.  node gehmeet.js [--plaatjes map] */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), sharp = require('/opt/npm-tools/node_modules/sharp');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(); p.on('pageerror', e => console.log('FOUT', e.message, (e.stack || '').split('\n').slice(1, 3).join('|'))); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(300);
  const uit = {};
  for (let i = 0; i < 50; i++) {
    const nr = String(i + 1).padStart(2, '0'), { data, info } = await sharp('/home/claude/dijkwacht/kaarten/v' + nr + '.webp').removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const kl = [], bl = [], C = info.channels; for (let y = 0; y < 740; y += 5) for (let x = 0; x < 1220; x += 5) { const X = Math.floor(x * info.width / 1220), Y = Math.floor(y * info.height / 740); kl.push(data[(Y * info.width + X) * C]); bl.push(data[(Y * info.width + X) * C + 2]); }
    const m = await p.evaluate(([i, kl, bl]) => { const B = (x, y) => bl[Math.floor((y + 100) / 5) * 244 + Math.floor((x + 130) / 5)] || 0; window.gehNatte = (x, y) => { let n = 0; for (const dx of [-18, -9, 0, 9, 18]) for (const dy of [-8, 0, 5]) if (B(x + dx, y + dy) < 100) n++; return n * 60; };
      window.gehBoom = (x, y) => { let n = 0, t = 0; for (let dy = -30; dy <= 5; dy += 5) for (let dx = -13; dx <= 13; dx += 5) { const cx = Math.floor((x + dx + 130) / 5), cy = Math.floor((y + dy + 100) / 5), v = kl[cy * 244 + cx] || 0; t++; if (v > 88) n += dy > -8 ? 3 : dy > -18 ? 1.6 : .8; } if (B(x, y) > 40 || B(x - 9, y) > 40 || B(x + 9, y) > 40) n += 8; return n / t * 620; };
      S.sterren.fill(3); S.uitleg = 1; S.eieren = {}; S.tas = {}; begin('veldtocht', i); stap(.05); return G.wereld.geh.meet || {}; }, [i, kl, bl]);
    for (const [k, v] of Object.entries(m)) uit[k] = v.map(Math.round);
  }
  fs.writeFileSync('/home/claude/test/geheimplekken.json', JSON.stringify(uit)); console.log(Object.keys(uit).length, 'plekken'); await b.close();
})();
