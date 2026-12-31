// Balansmeting: speelt levels meerdere keren met de bot uit bot.js (of een ander botbestand) en telt winst en verlies.
// node balans.js <runs> [botbestand] [levels als JSON, standaard alle 24 met up = levelnummer] [extra opties als JSON voor window.bot]
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const runs = +process.argv[2] || 3, botbestand = process.argv[3] || '/home/claude/test/bot.js';
  let lijst = process.argv[4] ? JSON.parse(process.argv[4]) : null;
  const opt = process.argv[5] ? JSON.parse(process.argv[5]) : null;
  if (!lijst) { lijst = []; for (let i = 0; i < 24; i++) lijst.push(['veldtocht', i, Math.min(25, i + 1)]); lijst.push(['snel', 0, 12], ['coop', 0, 12]); }
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const src = require('fs').readFileSync(botbestand, 'utf8');
  const fn = src.slice(src.indexOf('window.bot = function'), src.indexOf('  });\n\n  if (alleen'));
  await page.evaluate(fn);
  let hang = 0;
  for (const [m, l, u] of lijst) {
    const rs = [];
    for (let k = 0; k < runs; k++) rs.push(await page.evaluate(([m, l, u, opt]) => window.bot(m, l, u, opt && opt.maxWaves, opt), [m, l, u, opt]));
    const w = rs.filter(r => r.gewonnen).length;
    if (m === 'veldtocht') { hang += rs.filter(r => r.sterren == null).length; console.log(('L' + (l + 1)).padEnd(4), 'up' + String(u).padEnd(3), 'winst ' + w + '/' + runs, ' sterren ' + rs.map(r => r.sterren == null ? 'null' : r.sterren).join(''), ' levens ' + rs.map(r => r.levens.split('/')[0]).join(','), ' wave ' + rs.map(r => r.wave).join(','), ' tijd ' + rs.map(r => r.tijd).join(',')); }
    else console.log(m.padEnd(5), 'up' + u, 'waves ' + rs.map(r => r.wave).join(','), 'klaar ' + rs.map(r => r.klaar ? 1 : 0).join(''), 'kr ' + rs.map(r => r.kronen).join(','));
  }
  console.log(hang ? 'HANGT: ' + hang + ' runs liepen niet af' : 'alle veldtochtruns liepen af');
  console.log(fouten.length ? 'FOUTEN:\n' + [...new Set(fouten)].join('\n') : 'geen paginafouten');
  await browser.close();
})();
