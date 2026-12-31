const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await b.newPage(); page.on('pageerror', e => console.log('PAGEERROR', e.message, e.stack.split('\n')[1])); await page.route(/^https?:/, r => r.abort());
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const uit = await page.evaluate(() => {
    maakAchtergrond = () => null; const R = [], geh = {}; let fout = 0;
    const doe = (modus, i, naam) => {
      S.uitleg = 1; startSpel(modus, i); const L = G.L, w = G.wereld, F = [], P = G.paden;
      const d = (x, y, p) => Math.min(...p.pts.map(q => Math.hypot(q.x - x, q.y - y)));
      const wil = L.plekken + (modus === 'coop' ? 2 : 0); if (G.plekken.length !== wil) F.push('plekken ' + G.plekken.length + '/' + wil);
      G.plekken.forEach((q, k) => { for (const p of P) if (d(q.x, q.y, p) < 46) F.push('plek op pad ' + q.x + ',' + q.y); if (w.nat(q.x, q.y, 16)) F.push('plek in water ' + q.x + ',' + q.y);
        if (q.y > 430 && (q.x < 330 || q.x > 764) || q.y < 100) F.push('plek onder knop ' + q.x + ',' + q.y); G.plekken.slice(k + 1).forEach(z => { if (Math.hypot(z.x - q.x, z.y - q.y) < 61) F.push('te dicht ' + q.x + ',' + q.y); });
        if (w.vulkaan && Math.hypot(w.vulkaan.x - q.x, w.vulkaan.y - 34 - q.y) < 80) F.push('plek in vulkaan'); });
      P.forEach((p, k) => { const op = w.openingen.find(o => o.pad === k), min = op || i >= 14 || modus !== 'veldtocht' ? 900 : 1100; if (p.len < min) F.push('pad ' + k + ' kort ' + Math.round(p.len));
        let run = 0; p.pts.forEach((q, j) => { if (w.nat(q.x, q.y, 0)) run += j ? p.cum[j] - p.cum[j - 1] : 0; else { if (run > 75) F.push('lang door water ' + Math.round(run)); run = 0; } });
        const e = puntOpPad(p, p.len), a = p.pts[0]; if (e.x > 0 && e.x < 960 && e.y > 0 && e.y < 540) F.push('eind in beeld'); if (!op && a.x > 0 && a.x < 960 && a.y > 0 && a.y < 540) F.push('begin in beeld');
        const dek = (van, tot) => { const s = new Set(); for (let t = van; t < tot; t += 10) { const q = puntOpPad(p, t); G.plekken.forEach((z, n) => { if (Math.hypot(z.x - q.x, z.y - q.y) < 115) s.add(n); }); } return s.size; };
        const di = dek(30, 420), du = dek(p.len - 340, p.len - 30); if (di < 2) F.push('ingang ' + k + ' dek ' + di); if (du < 2) F.push('uitgang ' + k + ' dek ' + du);
        for (const q of p.pts) for (const v of [w.kanon, w.molen, w.trol, w.vulkaan && { x: w.vulkaan.x, y: w.vulkaan.y - 30 }]) if (v && Math.hypot(q.x - v.x, q.y - v.y) < 40) { F.push('ding op pad ' + k); break; } });
      const c = w.cfg; for (const k of ['kanon', 'trol', 'molen', 'kikker', 'vulkaan']) if (c[k]) { if (w[k]) geh[k] = (geh[k] || '') + ' ' + naam; else F.push('(mist ' + k + ')'); } if (w.kabouter) geh['kab' + (modus === 'veldtocht' ? 'R' + L.regio : 'E')] = 1; else F.push('(mist kabouter)');
      if (c.schapen && !w.dieren.length) F.push('(mist schapen)'); if (c.ruines && !w.kraaien.length) F.push('(mist kraaien)'); if (w.kraaien.length) geh.kraai = 1; if (w.boten.length) geh.boot = 1;
      const g = new Set(), tel = P.map(() => 0); if (modus === 'veldtocht') G.waves.forEach((wv, n) => wv.forEach(gr => { tel[gr.pad] += gr.n; const o = w.openingen.find(z => z.pad === gr.pad); if (o && n + 1 < o.wave) F.push('golf ' + (n + 1) + ' op dicht pad'); }));
      if (tel.some(x => !x) && modus === 'veldtocht') F.push('pad ongebruikt ' + tel);
      const uniek = f => { const s = []; P.forEach(p => { const q = f(p); if (!s.some(z => Math.hypot(z.x - q.x, z.y - q.y) < 30)) s.push(q); }); return s.length; };
      R.push(naam + ' in ' + uniek(p => p.pts[0]) + ' uit ' + uniek(p => p.pts[p.pts.length - 1]) + ' plekken ' + G.plekken.length + ' len ' + P.map(p => Math.round(p.len)).join('/') + ' groepen ' + tel.join('/') + ' open ' + w.openingen.map(o => o.soort + '@' + o.wave + '/' + (L.waves || '∞')).join(' ') + (F.length ? '\n     !! ' + [...new Set(F)].join('; ') : ''));
    };
    for (let i = 0; i < 24; i++) doe('veldtocht', i, (i + 1) + ' ' + LEVELS[i].naam); doe('snel', 0, 'Koningsbrug'); doe('coop', 0, 'Samen');
    return R.join('\n') + '\n' + JSON.stringify(geh);
  }); console.log(uit); await b.close();
})();
