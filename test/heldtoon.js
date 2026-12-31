const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 })).newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  await page.evaluate(() => {
    const cv = document.createElement('canvas'); cv.width = 960; cv.height = 540; cv.id = 'toon'; cv.style.cssText = 'position:fixed;left:0;top:0;z-index:99';
    document.body.append(cv); const g = cv.getContext('2d'); g.fillStyle = '#7fae5a'; g.fillRect(0, 0, 960, 540);
    let x = 70;
    for (const id of ['wolter', 'ylva', 'morrin']) for (const [niv, o] of [[1, {}], [5, { slag: .5, trek: .8, stap: 1.5 }], [10, { stoot: .8, trek: 1 }]]) {
      tekenHeldFiguur(g, id, x, 250, 5, Object.assign({ niv, kijk: 1 }, o)); x += 102;
    }
    x = 60; for (const id of ['wolter', 'ylva', 'morrin']) { tekenHeldFiguur(g, id, x, 420, 1.5, { niv: 1, kijk: 1 }); tekenSoldaat(g, { x: x + 34, y: 420, rang: 1, hp: 1, max: 1, kijk: 1, fase: 0 }, 0); tekenHeldFiguur(g, id, x + 80, 420, 1.5, { niv: 10, kijk: -1 }); tekenKrachtIcoon(g, id, x + 130, 400, 1.25); x += 200; }
    G = { held: { id: 'x', dood: true, x: 700, y: 420, terug: 7.4, terugtijd: 16, d: HELDEN.wolter }, heldKies: false }; tekenHeld(g, G.held, 0); G = null;
  });
  await page.screenshot({ path: '/home/claude/test/held-toon.png' });
  await browser.close();
})();
