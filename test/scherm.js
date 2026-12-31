const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }); const f = [];
  const M = { iph: [852, 393, 2], ipv: [393, 852, 2], ipad: [1180, 820, 1], ipadv: [820, 1180, 1] }, welk = (process.argv[2] || 'home,spel').split(','), uit = process.argv[3] || 'sch';
  for (const [n, [w, h, d]] of Object.entries(M)) for (const s of welk) { const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: d, hasTouch: true })).newPage(); p.on('pageerror', e => f.push(n + s + e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(500);
    if (s !== 'home') await p.evaluate(s => { S.sterren.fill(3); S.uitleg = 1; if (s === 'spel') begin('veldtocht', 0); else if (/^\d+$/.test(s)) begin('veldtocht', +s); else naar(s); }, s); await p.waitForTimeout(1800); await p.screenshot({ path: `/home/claude/test/${uit}-${n}-${s}.png` }); await p.close(); }
  console.log(f.join('\n') || 'geen fouten'); await b.close();
})();
