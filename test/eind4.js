const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {   // echte pagina met tekenen: elk level even spelen, menu's openen, oude save, snelheid per beeld
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }); const f = []; const uit = [];
  const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 })).newPage(); p.on('pageerror', e => f.push(e.message + (e.stack || '').split('\n').slice(1, 3).join('|'))); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(300);
  uit.push('oude save: ' + JSON.stringify(await p.evaluate(() => { const s = schoonSave({ v: 1, kronen: 100, up: { boogSchade: 9, kriMacht: 5, kriRoep: 2 }, sterren: [3, 2], held: 'wolter', t: 5 }); return { kronen: s.kronen, up: s.up, graad: s.graad }; })));
  for (let i = 0; i < 51; i++) {
    const r = await p.evaluate(i => { S.sterren.fill(3); for (const t of TORENVOLGORDE) for (const w of ['a', 'b']) { S.vrij[t + '-' + w] = 1; S.vrij[t + '-' + w + '-top'] = 1; for (let i = 0; i < 3; i++) S.vrij[t + '-' + w + '-' + i] = 3; } S.uitleg = 1; begin(i < 50 ? 'veldtocht' : 'coop', i % 50); G.goud = [90000, 90000]; roepWave(); G.plekken.forEach((q, j) => { bouw(q, TORENVOLGORDE[(j + i) % 4]); verbeter(q); verbeter(q); specialiseer(q, (j + i) % 3 ? 'a' : 'b'); for (let k = 0; k < 3; k++) { koopKracht(q, k); koopKracht(q, k); } if (j % 2) naarTop(q); }); let ms = 0, n = 0, mx = 0;
      for (let k = 0; k < 1500 && !G.klaar; k++) { stap(.05); if (magRoepen()) roepWave(); if (k % 40 === 0) { const t0 = performance.now(); teken(); const d = performance.now() - t0; ms += d; n++; mx = Math.max(mx, d); if (k % 400 === 0) { openMenu(G.plekken[k / 400 % G.plekken.length | 0]); teken(); G.menu.gekozen = G.menu.knoppen[0]; teken(); G.menu = null; } } }
      return (i + 1) + ': wave ' + G.wave + ' ' + (ms / n).toFixed(1) + '/' + mx.toFixed(0) + 'ms'; }, i); uit.push(r);
  }
  for (const s of ['werkplaats', 'kaart', 'boek', 'prestaties', 'kisten', 'klaar', 'home']) { await p.evaluate(s => { G = null; naar(s); if (s === 'werkplaats') for (const [t] of WERKTABS()) { werkTab = t; tekenWerkplaats(); } }, s); await p.waitForTimeout(150); }
  console.log(uit.join(' | ')); console.log(f.length ? 'FOUTEN ' + [...new Set(f)].join('\n') : 'geen fouten'); await b.close();
})();
