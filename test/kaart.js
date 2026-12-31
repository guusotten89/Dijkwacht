const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1100, height: 700 }, deviceScaleFactor: 1 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  await page.evaluate(() => { S.sterren = S.sterren.map((_, i) => i < 9 ? 1 + (i % 3) : 0); naar('kaart'); });
  await page.waitForTimeout(300); await page.screenshot({ path: '/home/claude/test/kaart1.png' });
  await page.evaluate(() => { $('k-rol').scrollLeft = 1100; }); await page.waitForTimeout(200);
  await page.screenshot({ path: '/home/claude/test/kaart2.png', clip: { x: 0, y: 150, width: 1100, height: 480 } });
  await page.setViewportSize({ width: 960, height: 540 });
  for (const [lvl, naam] of [[8, 'b-sneeuw'], [11, 'b-grot'], [14, 'b-steppe']]) {
    await page.evaluate(lvl => { begin('veldtocht', lvl); roepWave(); G.goud = [3000, 0]; const s = ['boog', 'magie', 'mortier', 'kazerne']; G.plekken.slice(0, 6).forEach((p, i) => { bouw(p, s[i % 4]); if (i % 2) verbeter(p); }); for (let i = 0; i < 500; i++) stap(.05); window.__w = { rivier: !!G.wereld.rivier, vulkaan: !!G.wereld.vulkaan, plekken: G.plekken.length }; }, lvl);
    await page.waitForTimeout(300); await page.screenshot({ path: '/home/claude/test/' + naam + '.png' });
    console.log(naam, JSON.stringify(await page.evaluate(() => window.__w)));
  }
  const info = await page.evaluate(() => LEVELS.map((L, i) => { begin('veldtocht', i); const w = G.wereld; return i + ':' + G.plekken.length + (w.rivier ? 'R' : '') + (w.vulkaan ? 'V' : '') + (w.trol ? 'T' : '') + (w.kanon ? 'K' : '') + (w.kabouter ? 'g' : ''); }).join(' '));
  console.log(info);
  await page.evaluate(() => { G = null; S = nieuwSave(); bewaar(); });
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
