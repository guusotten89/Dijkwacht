const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 } })).newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const src = require('fs').readFileSync('/home/claude/test/bot.js', 'utf8');
  const fn = src.slice(src.indexOf('window.bot = function'), src.indexOf('  });\n\n  if (alleen'));
  await page.evaluate(fn + `; const oS = stap; stap = function (dt) { window.LG = G; return oS(dt); };`);
  for (let k = 0; k < 12; k++) {
    const r = await page.evaluate(() => { const r = window.bot('veldtocht', 6, 7); const G = window.LG; return { r: r.gewonnen, st: r.sterren, lev: G.levens, wave: G.wave, klaar: G.klaar, tijd: Math.round(G.tijd), wacht: G.wachtrij ? G.wachtrij.length : null, volg: G.volgendeIn, vij: G.vijanden.map(e => ({ t: e.t, hp: Math.round(e.hp), x: Math.round(e.x), y: Math.round(e.y), afst: Math.round(e.afst), len: Math.round(e.pad.len), rust: e.rust, blok: e.blok ? { held: !!e.blok.held, dood: e.blok.dood, weg: e.blok.weg, doelIsE: e.blok.doel === e, doelT: e.blok.doel && e.blok.doel.t, x: Math.round(e.blok.x), y: Math.round(e.blok.y), hp: Math.round(e.blok.hp), tijdelijk: e.blok.tijdelijk, ttl: e.blok.ttl, inLijst: G.soldaten.includes(e.blok), cd: e.blok.cd, haalUit: e.blok.haalUit, loopt: e.blok.loopt, onderweg: e.blok.onderweg } : null, aanval: e.aanval, verl: e.verlamd, traag: e.traag })).slice(0, 8), held: G.held && { hp: Math.round(G.held.hp), dood: G.held.dood, x: Math.round(G.held.x), y: Math.round(G.held.y) } }; });
    console.log(JSON.stringify(r));
  }
  await browser.close();
})();
