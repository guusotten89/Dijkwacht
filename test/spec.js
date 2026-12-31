const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1.25 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    begin('veldtocht', 6); roepWave(); G.goud = [20000, 0];
    const s = ['boog', 'magie', 'mortier', 'kazerne'];
    G.plekken.slice(0, 8).forEach((p, i) => { bouw(p, s[i % 4]); verbeter(p); verbeter(p); specialiseer(p, i < 4 ? 'a' : 'b'); });
    for (let i = 0; i < 2400; i++) { stap(.05); if (G.volgendeIn != null && G.volgendeIn < 3) roepWave(); if (G.klaar) break; }
    const p0 = G.plekken[0]; G.cam.z = 2.2; G.cam.x = p0.x - 200; G.cam.y = p0.y - 160; klemCam();
    return { wave: G.wave, levens: G.levens, klaar: G.klaar, specs: G.torens.map(t => t.soort + t.niv + t.spec).join(' '), pos: G.plekken.slice(0, 8).map(p => Math.round(p.x) + ',' + Math.round(p.y)).join(' ') };
  });
  console.log(JSON.stringify(r));
  await page.evaluate(() => { G.klaar = false; G.cam.z = 1; G.cam.x = 0; G.cam.y = 0; openMenu(G.plekken.find(p => !p.toren) || G.plekken[8]); $('uitslag').hidden = true; });
  await page.waitForTimeout(1300); await page.evaluate(() => { $('uitslag').hidden = true; }); await page.waitForTimeout(100);
  await page.screenshot({ path: '/home/claude/test/spec.png' });
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
