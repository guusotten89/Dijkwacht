const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push(e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  for (const lv of [0, 9, 15, 22]) {
    await page.evaluate((lv) => {
      begin('veldtocht', lv); G.goud = [20000, 0]; roepWave();
      const s = ['boog', 'magie', 'mortier', 'kazerne'];
      G.plekken.forEach((p, i) => { bouw(p, s[i % 4]); verbeter(p); if (i % 2) { verbeter(p); specialiseer(p, i % 4 < 2 ? 'a' : 'b'); } });
      for (let i = 0; i < 500; i++) { stap(.05); if (G.klaar) break; }
    }, lv);
    await page.waitForTimeout(500);
    await page.screenshot({ path: '/home/claude/test/eind-' + lv + '.png' });
  }
  console.log(fouten.length ? fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
