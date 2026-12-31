const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 })).newPage();
  page.on('pageerror', e => console.log('PAGEERROR ' + e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    begin('veldtocht', 5); roepWave(); for (let i = 0; i < 100; i++) stap(.05);
    const g = ctx, uit = {}, seen = {};
    for (const e of G.vijanden) { if (seen[e.t]) continue; seen[e.t] = 1; tekenVijand(g, e, G.tijd); g.getImageData(0, 0, 1, 1); const t0 = performance.now(); for (let i = 0; i < 10; i++) tekenVijand(g, e, G.tijd); g.getImageData(0, 0, 1, 1); uit[e.t] = +((performance.now() - t0) / 10).toFixed(2); }
    return uit;
  });
  console.log(JSON.stringify(r));
  await page.evaluate(() => { G = null; S = nieuwSave(); bewaar(); });
  await browser.close();
})();
