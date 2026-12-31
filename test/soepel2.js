const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {   // hoe zwaar is een beeld: rekenen (stap) en tekenen apart, alle levels plus eindeloos, volle verdediging
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox','--allow-file-access-from-files','--disable-3d-apis'] }); const f = [], uit = [];
  const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 })).newPage(); p.on('pageerror', e => f.push(e.message + (e.stack || '').split('\n')[1])); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(300);
  await p.evaluate(() => { window.DL = {}; for (const n of ['tekenWereldOnder', 'tekenWereldBoven', 'tekenToren', 'tekenSoldaat', 'tekenVijand', 'tekenProjectiel', 'tekenDeeltje', 'tekenHud', 'tekenIngangTekens', 'wereldObjecten', 'tekenFx', 'tekenRest', 'tekenHeld', 'tekenHeldFx']) { const f = window[n]; if (!f) continue; window[n] = function () { const t = performance.now(), r = f.apply(this, arguments); DL[n] = (DL[n] || 0) + performance.now() - t; return r; }; } });
  for (let i = 0; i < 25; i += 4) uit.push(await p.evaluate(async i => {
    for (const t of TORENVOLGORDE) for (const w of ['a', 'b']) { S.vrij[t + '-' + w] = 1; S.vrij[t + '-' + w + '-top'] = 1; for (let k = 0; k < 3; k++) S.vrij[t + '-' + w + '-' + k] = 3; }
    S.sterren.fill(3); S.uitleg = 1; begin(i < 24 ? 'veldtocht' : 'snel', [0,8,20,31,43,46][i / 4] ?? 0); G.goud[0] = 1e6; G.plekken.forEach((q, j) => { bouw(q, TORENVOLGORDE[(j + i) % 4]); verbeter(q); verbeter(q); specialiseer(q, (j + i) % 3 ? 'a' : 'b'); if (j % 2) for (let k = 0; k < 3; k++) { koopKracht(q, k); koopKracht(q, k); } if (j % 2) naarTop(q); });
    G.levens = G.maxLevens = 1e6; G.vijanden.forEach(e => e.dood = 0); const st = [], tk = []; let mv = 0, mp = 0, ms = 0, md = 0;
    G.wave = i < 24 ? Math.max(0, G.waves.length - 3) : 24; startWave();
    await new Promise(r => setTimeout(r, 150));
    for (let k = 0; k < 1500 && !G.klaar; k++) { let t0 = performance.now(); stap(1 / 30); st.push(performance.now() - t0); if (magRoepen()) roepWave(); mv = Math.max(mv, G.vijanden.length); mp = Math.max(mp, G.projectielen.length); ms = Math.max(ms, G.soldaten.length); md = Math.max(md, G.deeltjes.length); if (k % 12 === 0) { t0 = performance.now(); teken(); tk.push(performance.now() - t0); } }
    const d2 = {}; const q = (a, x) => a.sort((m, n) => m - n)[Math.floor(a.length * x)]; return [i + 1, 'reken', q(st, .5).toFixed(2), q(st, .99).toFixed(2), 'teken', q(tk, .5).toFixed(1), q(tk, .95).toFixed(1), 'vijanden', mv, 'schoten', mp, 'troepen', ms, 'deeltjes', md].join(' ');
  }, i));
  console.log(uit.join('\n')); console.log(await p.evaluate(() => { const s = Object.values(DL).reduce((a, b) => a + b, 0); return Object.entries(DL).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + Math.round(100 * v / s) + '%').join(', '); })); console.log(f.length ? 'FOUTEN ' + [...new Set(f)].join('\n') : 'geen fouten'); await b.close();
})();
