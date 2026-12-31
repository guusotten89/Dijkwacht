const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const fouten = [];
  for (const [w, h, n] of [[844, 390, 'l'], [390, 844, 'p'], [1180, 820, 'i']]) {
    const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
    page.on('pageerror', e => fouten.push(n + ' ' + e.message));
    await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(700);
    await page.screenshot({ path: '/home/claude/test/home-' + n + '.png' });
  }
  console.log(fouten.length ? fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
