// node run.js '<js-expressie per taak als JSON-lijst>'  -> elke taak op een eigen pagina, parallel
const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const fs = require('fs');
(async () => {
  const taken = JSON.parse(process.argv[2]), n = Math.min(taken.length, +process.argv[3] || 6);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
  const src = fs.readFileSync(__dirname + '/speler.js', 'utf8'); let i = 0;
  const werk = async () => { while (i < taken.length) { const t = taken[i++];
    const ctx = await browser.newContext(), page = await ctx.newPage(); page.setDefaultTimeout(0); page.on('pageerror', e => console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 3).join('|')));
    await page.route(/^https?:/, r => r.abort()); await page.goto('file:///home/claude/dijkwacht/index.html');
    try { await page.addScriptTag({ content: src }); const r = await page.evaluate(t); console.log(t, '=>', typeof r === 'string' ? r : JSON.stringify(r)); } catch (e) { console.log(t, 'FOUT', e.message.slice(0, 500)); }
    await ctx.close(); } };
  await Promise.all(Array.from({ length: n }, werk)); await browser.close();
})();
