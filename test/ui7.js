const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }); const f = [];
  const doe = async (naam, l, w, h, wave) => { const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 })).newPage(); p.on('pageerror', e => f.push(naam + ' ' + e.message + (e.stack || '').split('\n')[1])); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(300);
    await p.evaluate(([l, wave]) => { S.sterren.fill(3); S.uitleg = 1; for (const t of TORENVOLGORDE) for (const w of ['a', 'b']) { S.vrij[t + '-' + w] = 1; S.vrij[t + '-' + w + '-top'] = 1; for (let k = 0; k < 3; k++) S.vrij[t + '-' + w + '-' + k] = 3; } begin('veldtocht', l); G.goud[0] = 90000; }, [l, wave]); await p.waitForTimeout(1500);
    await p.evaluate(wave => { G.plekken.forEach((q, j) => { if (j % 5 === 4) return; bouw(q, TORENVOLGORDE[j % 4]); if (j % 5) verbeter(q); if (j % 5 > 1) verbeter(q); if (j % 5 > 2) { specialiseer(q, j % 2 ? 'a' : 'b'); for (let k = 0; k < 3; k++) koopKracht(q, k); if (j % 3 === 0) naarTop(q); } }); G.wave = wave; startWave(); for (let i = 0; i < 200; i++) stap(.05); G.toast = null; }, wave); await p.waitForTimeout(2200); await p.screenshot({ path: '/home/claude/test/u7-' + naam + '.png' }); await p.close(); };
  await doe('a', 7, 852, 393, 5); await doe('b', 42, 1180, 820, 7); await doe('c', 49, 852, 393, 9); await doe('d', 25, 1180, 820, 6);
  console.log(f.length ? f.join('\n') : 'geen fouten'); await b.close();
})();
