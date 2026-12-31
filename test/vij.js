const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1100, height: 520 }, deviceScaleFactor: 1 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  await page.evaluate(() => {
    begin('veldtocht', 0);
    const c = document.createElement('canvas'); c.width = 2200; c.height = 1040; c.style.cssText = 'position:fixed;inset:0;width:1100px;height:520px;z-index:99;background:#8fbf5a';
    document.body.append(c); const g = c.getContext('2d'); g.scale(2, 2);
    const rij1 = ['k', 'r', 'v', 'kev', 'dw', 'vl', 'sj', 'tr', 'wo', 'sp', 'spk', 'ru', 'gh', 'sk', 'ak'], rij2 = ['b0', 'b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'ko'];
    const teken = (t, x, y) => tekenVijand(g, { t, d: VIJ[t], x, y, dx: 1, dy: 0, wiebel: 1, hp: 1, max: 1, blok: null, traag: 0, brand: 0, wit: 0, rust: 0 }, 1.3);
    rij1.forEach((t, i) => teken(t, 45 + i * 72, 130)); rij2.forEach((t, i) => teken(t, 70 + i * 120, 400));
  });
  await page.waitForTimeout(200); await page.screenshot({ path: '/home/claude/test/vijanden.png' });
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
