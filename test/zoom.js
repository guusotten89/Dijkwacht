const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1.25 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const maak = async (niveaus, naam, z, cx, cy) => {
    await page.evaluate(([niveaus, z, cx, cy]) => {
      begin('veldtocht', 0); roepWave(); G.goud = [9000, 0];
      const soorten = ['boog', 'magie', 'mortier', 'kazerne'];
      G.plekken.slice(0, 8).forEach((p, i) => { bouw(p, soorten[i % 4]); for (let k = 0; k < niveaus[Math.floor(i / 4) % niveaus.length]; k++) verbeter(p); });
      for (let i = 0; i < 300; i++) stap(.05);
      if (z) { G.cam.z = z; G.cam.x = cx; G.cam.y = cy; klemCam(); }
      window.__pl = G.plekken.slice(0, 8).map(p => [Math.round(p.x), Math.round(p.y), p.toren.soort, p.toren.niv]);
    }, [niveaus, z, cx, cy]);
    await page.waitForTimeout(300); await page.screenshot({ path: '/home/claude/test/' + naam + '.png' });
    return page.evaluate(() => window.__pl);
  };
  console.log(JSON.stringify(await maak([0, 1], 't-ver', 0)));
  await maak([0, 1], 't-a', 2.6, 60, 60);
  await maak([2, 2], 't-b', 2.6, 60, 60);
  // tik via echte muisgebeurtenissen: zoomknop en bouwmenu
  await page.mouse.click(960 - 158 + 22, 32); await page.waitForTimeout(100);
  const z = await page.evaluate(() => G.cam.z); await page.mouse.wheel(0, -300); await page.waitForTimeout(100);
  const z2 = await page.evaluate(() => G.cam.z);
  const muz = await page.evaluate(() => { geluidKlaar(); return new Promise(r => setTimeout(() => r({ ac: !!ac, staat: ac && ac.state, timer: !!muz.timer, stap: muz.stap }), 900)); });
  console.log('zoom na knop', z, 'na wiel', z2, 'muziek', JSON.stringify(muz));
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
