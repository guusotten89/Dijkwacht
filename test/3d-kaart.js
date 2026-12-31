// Schermafdruk van de heldkaartjes op de reiskaart met de gerenderde rustbeelden.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  await page.evaluate(() => { G = null; S = nieuwSave(); for (let i = 0; i < 12; i++) S.sterren[i] = 3; S.helden = { wolter: 2500, ylva: 500, morrin: 20000 }; bewaar(); tekenKaart.gekozen = false; naar('kaart'); });
  await page.waitForTimeout(600);
  const vak = await page.evaluate(() => { const v = document.getElementById('k-helden'); if (!v) return null; v.scrollIntoView({ block: 'center' }); const b = v.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, n: v.children.length }; });
  console.log(JSON.stringify(vak));
  await page.waitForTimeout(300);
  await page.screenshot({ path: '/home/claude/test/3d/kaart.png' });
  await browser.close();
})();
