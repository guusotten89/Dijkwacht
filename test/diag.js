const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const src = require('fs').readFileSync('/home/claude/test/bot.js', 'utf8');
  const fn = src.slice(src.indexOf('window.bot = function'), src.indexOf('  });\n\n  if (alleen'));
  await page.evaluate(fn + `
    window.lek = {}; const oudStap = stapVijand;
    stapVijand = function (e, dt) { oudStap(e, dt); if (e.weg) { const k = G.wave + ':' + e.t; window.lek[k] = (window.lek[k] || 0) + 1; } };
  `);
  const runs = JSON.parse(process.argv[2]);
  for (const [m, l, u] of runs) {
    const r = await page.evaluate(([m, l, u]) => { window.lek = {}; const r = window.bot(m, l, u); r.lek = window.lek; return r; }, [m, l, u]);
    console.log(m, l, 'up' + u, r.gewonnen ? 'WIN' : 'verlies', 'sterren', r.sterren, 'levens', r.levens, 'wave', r.wave, 'torens', r.torens, 'kr', r.kronen, r.kisten, JSON.stringify(r.lek));
  }
  await browser.close();
})();
