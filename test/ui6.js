const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }); const f = [];
  const doe = async (naam, l, extra) => { const p = await (await b.newContext({ viewport: { width: 1180, height: 664 }, deviceScaleFactor: 1.4 })).newPage(); p.on('pageerror', e => f.push(naam + ' ' + e.message + (e.stack || '').split('\n')[1])); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(300);
    await p.evaluate(([l, extra]) => { S.sterren.fill(3); S.uitleg = 1; for (const t of TORENVOLGORDE) for (const w of ['a', 'b']) { S.vrij[t + '-' + w] = 1; S.vrij[t + '-' + w + '-top'] = 1; for (let k = 0; k < 3; k++) S.vrij[t + '-' + w + '-' + k] = 3; } begin('veldtocht', l); G.goud[0] = 90000; eval(extra); }, [l, extra]); await p.waitForTimeout(2500); await p.screenshot({ path: '/home/claude/test/u6-' + naam + '.png' }); await p.close(); };
  const vol = "G.plekken.forEach((q, j) => { bouw(q, TORENVOLGORDE[j % 4]); if (j % 5) verbeter(q); if (j % 5 > 1) verbeter(q); if (j % 5 > 2) { specialiseer(q, j % 2 ? 'a' : 'b'); for (let k = 0; k < 3; k++) koopKracht(q, k); if (j % 5 > 3) naarTop(q); } }); G.wave = 4; startWave(); for (let i = 0; i < 260; i++) stap(.05);";
  await doe('a', 0, vol); await doe('b', 23, vol); await doe('c', 3, vol + "openMenu(G.plekken[3]); G.menu.gekozen = null;"); await doe('d', 3, vol + "openMenu(G.plekken[2]);");
  console.log(f.length ? f.join('\n') : 'geen fouten'); await b.close();
})();
