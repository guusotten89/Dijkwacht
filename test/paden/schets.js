// schets van alle padindelingen, met de echte maakPad/maakPlekken uit spel.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await b.newPage({ viewport: { width: 1960, height: 1420 } });
  page.on('pageerror', e => console.log('PAGEERROR', e.message)); await page.route(/^https?:/, r => r.abort());
  await page.goto('file:///home/claude/dijkwacht/index.html');
  if (!await page.evaluate(() => typeof PADEN !== 'undefined')) await page.addScriptTag({ path: '/home/claude/dijkwacht/paden.js' });
  if (process.argv[2]) await page.addScriptTag({ path: process.argv[2] });
  const uit = await page.evaluate(() => {
    document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;background:#222;display:flex;flex-wrap:wrap;gap:6px;overflow:auto;position:static;height:auto';
    const kl = ['#ffe27a', '#ff9a6a', '#8ad0ff', '#c8a0ff'], uit = [];
    [...PADEN, KONINGSBRUG].forEach((P, i) => {
      const L = { paden: P.paden, plekken: P.plekken, plekkenXY: P.plekkenXY, openingen: P.openingen || [], zaad: 5, palet: 'weide', wereld: { zee: i === 0, rivier: P.rivier, vulkaan: P.vulkaan } };
      const pd = L.paden.map(maakPad), w = maakWereld(L, pd), pl = maakPlekken(pd, L.plekken, w.nat, L);
      const c = document.createElement('canvas'); c.width = 384; c.height = 216; document.body.append(c); const g = c.getContext('2d'); g.scale(.4, .4);
      g.fillStyle = '#4c7a3a'; g.fillRect(0, 0, W, H); if (i === 0) { g.fillStyle = '#3a8fc2'; g.fillRect(0, 486, W, 60); }
      if (w.rivier) { g.strokeStyle = '#3a8fc2'; g.lineWidth = 34; g.beginPath(); w.rivier.pts.forEach((q, k) => k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); }
      if (P.vulkaan) { g.fillStyle = '#833'; g.beginPath(); g.ellipse(P.vulkaan[0], P.vulkaan[1] - 34, 84, 60, 0, 0, 7); g.fill(); }
      g.lineCap = 'round'; g.strokeStyle = '#c9a46a'; g.lineWidth = 50; for (const p of pd) { g.beginPath(); p.pts.forEach((q, k) => k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); }
      pd.forEach((p, pi) => { g.strokeStyle = kl[pi]; g.lineWidth = 5; g.beginPath(); p.pts.forEach((q, k) => k ? g.lineTo(q.x + pi * 5 - 7, q.y + pi * 5 - 7) : g.moveTo(q.x + pi * 5 - 7, q.y + pi * 5 - 7)); g.stroke(); });
      for (const o of L.openingen) { const q = pd[o.pad].pts[0]; g.fillStyle = '#f33'; g.fillRect(q.x - 12, q.y - 12, 24, 24); }
      pl.forEach(q => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(q.x, q.y + 6, 25, 14, 0, 0, 7); g.fill(); g.fillStyle = '#000'; });
      g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; g.strokeRect(0, 464, 312, 76); g.strokeRect(780, 464, 180, 76); g.strokeRect(0, 0, 300, 55); g.strokeRect(750, 0, 210, 55);
      g.fillStyle = '#fff'; g.font = 'bold 34px sans-serif'; g.fillText((i + 1) + '  ' + pl.length + '/' + P.plekken, 320, 38);
      uit.push((i + 1) + ': ' + pl.length + '/' + P.plekken + ' len ' + pd.map(p => Math.round(p.len)).join(' '));
    });
    return uit;
  });
  console.log(uit.join('\n')); await page.screenshot({ path: '/home/claude/test/paden/schets.png' }); await b.close();
})();
