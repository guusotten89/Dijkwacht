const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 })).newPage();
  page.on('pageerror', e => console.log('PAGEERROR ' + e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const r = await page.evaluate(() => { const uit = []; for (let i = 0; i < LEVELS.length; i++) { const t0 = performance.now(); begin('veldtocht', i); teken(); ctx.getImageData(0, 0, 1, 1); const w = G.wereld; uit.push(i + ':' + Math.round(performance.now() - t0) + 'ms t' + w.terras.length + ' p' + w.props.length + ' tik' + w.tikbaar.length + ' v' + w.vuren.length + (w.ijsmeer ? ' ijs' : '') + (w.steiger ? ' steiger' : '')); } G = null; S = nieuwSave(); bewaar(); return uit; });
  console.log(r.join('\n'));
  await browser.close();
})();
