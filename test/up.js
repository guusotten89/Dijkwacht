const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1.25 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const schot = async (up, naam, niveaus) => {
    await page.evaluate(([up, niveaus]) => {
      S.up = {}; for (const s of alleSporen()) if (up) S.up[s.id] = Math.min(s.max, up);
      begin('veldtocht', 0); roepWave(); G.goud = [9000, 0];
      const soorten = ['boog', 'magie', 'mortier', 'kazerne'];
      G.plekken.slice(0, 4).forEach((p, i) => { bouw(p, soorten[i % 4]); for (let k = 0; k < niveaus; k++) verbeter(p); });
      for (let i = 0; i < 260; i++) stap(.05);
      G.cam.z = 2.7; G.cam.x = 20; G.cam.y = 120; klemCam();
    }, [up, niveaus]);
    await page.waitForTimeout(300); await page.screenshot({ path: '/home/claude/test/' + naam + '.png' });
  };
  await schot(0, 'u0', 0); await schot(25, 'u25', 2);
  await page.evaluate(() => { S.kronen = 900; S.up = { boogSchade: 12, boogBereik: 15, boogTempo: 20, boogCrit: 25 }; G = null; naar('werkplaats'); });
  await page.waitForTimeout(300); await page.screenshot({ path: '/home/claude/test/werk2.png' });
  await page.evaluate(() => { S = nieuwSave(); bewaar(); });
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
