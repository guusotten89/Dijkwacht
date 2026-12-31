const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3 })).newPage(); p.on('pageerror', e => console.log(e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(300);
  console.log(await p.evaluate(() => { S.uitleg = 1; begin('veldtocht', 0); const u = []; const f = (n, ms) => { for (let i = 0; i < n; i++) bewaakTempo(ms); u.push(fijn + ':' + canvas.width); }; f(90, 16); f(90, 33); f(90, 33); f(200, 33); tempoVast = false; vorigGem = 0; f(90, 40); f(90, 30); f(90, 20); f(300, 17); return u.join(' '); }));
  await b.close(); })();
