/* Alle geheimen zichtbaar gemaakt op hun kaart, met nummers. node gehkijk.js uitmap 1 5 9 ... */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const kaal = process.argv.includes('--kaal'), [map, ...nrs] = process.argv.slice(2).filter(a => a !== '--kaal'); fs.mkdirSync(map, { recursive: true });
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })).newPage(); p.on('pageerror', e => console.log('FOUT', e.message, (e.stack || '').split('\n').slice(1, 3).join('|'))); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(300);
  await p.evaluate(k => { window.kaal = k; }, kaal); await p.evaluate(m => { Object.assign(SPRITES, m); lus = () => {}; }, JSON.parse(fs.readFileSync('/home/claude/render/boek/m-geheim.json', 'utf8')));
  for (const n of nrs.length ? nrs : Array.from({ length: 50 }, (_, i) => i + 1)) {
    await p.evaluate(n => { S.sterren.fill(3); S.uitleg = 1; S.eieren = {}; S.sporen = {}; S.tas = {}; begin('veldtocht', n - 1); G.pauze = true; stap(.05); teken(); }, +n); await p.waitForTimeout(900);
    await p.evaluate(() => { const H = G.wereld.geh; H.stil = 0; G.toast = null; for (const k of H.lijst) { k.van = H.t - 1; if (k.par.duur) { k.van = H.t - k.par.duur / 2; k.tot = H.t + k.par.duur / 2; } else k.tot = H.t + 5; if (k.s === 'zoom') { k.par.vanaf = .5; } if (k.id === 'g32') { k.loopVan = { x: k.x - 170, y: k.y + 26 }; k.loopNaar = { x: k.x, y: k.y }; } }
      teken(); }); await p.waitForTimeout(350);
    await p.evaluate(() => { teken(); const g = ctx; g.save(); g.setTransform(schaal, 0, 0, schaal, -ZICHT.l * schaal, -ZICHT.t * schaal); const H = G.wereld.geh; g.font = 'bold 8px sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; const pt = (x, y, t, kl) => { g.strokeStyle = kl; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x + 3, y); g.moveTo(x, y - 3); g.lineTo(x, y + 3); g.stroke(); g.strokeStyle = '#000'; g.lineWidth = 2.4; g.textAlign = 'center'; g.strokeText(t, x, y + 9); g.fillStyle = kl; g.fillText(t, x, y + 9); }; if (window.kaal) { g.restore(); return; }
      for (const k of H.lijst) { if (k.punt) k.punt.forEach((q, i) => pt(q.x, q.y, (k.punt.length > 1 ? (i ? '' : k.id + '.') : k.id) + i, '#ff0')); else pt(k.x, k.y, k.sleutel, '#ff0'); if (k.stappen) k.stappen.forEach((q, i) => pt(q.x, q.y, 's' + i, '#0ff')); if (k.dx != null) pt(k.dx, k.dy, 'dier', '#0ff'); const R = k.par.straal || k.par.binnen; if (R && k.s !== 'lokken') { g.strokeStyle = '#f0f'; g.lineWidth = 1; g.beginPath(); g.arc(k.x, k.y, R, 0, 7); g.stroke(); } if (k.plekken) pt(k.plekken.x, k.plekken.y, 'v', '#0ff'); }
      g.fillStyle = '#000'; g.fillRect(300, 0, 200, 16); g.fillStyle = '#fff'; g.fillText((G.levelIdx + 1) + ' ' + G.L.naam, 304, 8); g.restore(); });
    await p.screenshot({ path: map + '/' + String(n).padStart(2, '0') + '.png' });
  }
  await b.close();
})();
