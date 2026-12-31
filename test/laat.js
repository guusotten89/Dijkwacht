const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }); const f = [];
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1.4 })).newPage(); p.on('pageerror', e => f.push(e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(300);
  for (const [k, lv, n] of [[1, 23, 1900], [2, 3, 1600]]) {
    await p.evaluate(([lv, n]) => { S.sterren.fill(3); S.uitleg = 1; begin('veldtocht', lv); G.goud[0] = 9000; roepWave(); G.plekken.forEach((q, j) => { if (j % 5 === 4) return; bouw(q, TORENVOLGORDE[j % 4]); verbeter(q); verbeter(q); specialiseer(q, j % 2 ? 'a' : 'b'); koopKracht(q, 0); koopKracht(q, 1); }); for (let i = 0; i < n && !G.klaar; i++) stap(.05); }, [lv, n]);
    await p.waitForTimeout(2200); await p.screenshot({ path: 'laat-' + k + '.png' });
  }
  console.log(f.length ? f.join() : 'geen fouten'); await b.close();
})();
