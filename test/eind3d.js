const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push(e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  let k = 0;
  for (const [lv, n] of [[3, 420], [9, 700], [20, 900]]) {
    await page.evaluate(([lv, n]) => {
      begin('veldtocht', lv); G.goud = [9000, 0]; roepWave();
      const s = ['kazerne', 'boog', 'magie', 'mortier'];
      G.plekken.forEach((p, i) => { bouw(p, s[i % 4]); verbeter(p); if (i % 2) { verbeter(p); specialiseer(p, i % 4 < 2 ? 'a' : 'b'); } });
      for (let i = 0; i < n; i++) { stap(.05); if (G.volgendeIn != null && G.volgendeIn < 3) roepWave(); if (G.klaar) break; }
      const e = G.vijanden.filter(e => e.blok)[0] || G.vijanden[Math.floor(G.vijanden.length / 2)] || G.held;
      G.cam.z = 2.2; G.cam.x = e.x - 218; G.cam.y = e.y - 123; klemCam();
    }, [lv, n]);
    await page.waitForTimeout(1500);
    for (let i = 0; i < 6; i++) { await page.evaluate(() => { for (let j = 0; j < 4; j++) stap(.05); }); await page.waitForTimeout(120); }
    await page.screenshot({ path: '/home/claude/test/eind3d-' + (k++) + '.png' });
  }
  console.log(fouten.length ? fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
