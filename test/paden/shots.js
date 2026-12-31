// schermafdruk van levels. node shots.js uitmap '[[idx|"snel", wave, sec],...]'
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const map = process.argv[2], lijst = JSON.parse(process.argv[3]);
  const page = await b.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: +process.argv[4] || 1 });
  page.on('pageerror', e => console.log('PAGEERROR', e.message, (e.stack || '').split('\n').slice(1, 4).join('|'))); await page.route(/^https?:/, r => r.abort());
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(500);
  for (const [i, wave, sec, naam] of lijst) {
    const ms = await page.evaluate(([i, wave, sec]) => { const t0 = performance.now(); S.uitleg = 1; begin(i === 'snel' ? 'snel' : 'veldtocht', i === 'snel' ? 0 : i); G.pauze = true; const ms = Math.round(performance.now() - t0); G.uitleg = null;
      for (let n = 1; n < wave; n++) { G.wave++; for (const o of G.wereld.openingen) if (G.wave >= o.wave) { o.open = true; o.gebroken = true; o.klaar = true; o.sinds = -9; o.p.dicht = false; } }
      if (wave) { G.levens = 999; startWave(); for (let k = 0; k < sec * 20; k++) { stap(.05); G.levens = 999; } } return ms; }, [i, wave, sec]);
    await page.waitForTimeout(250); await page.screenshot({ path: map + '/' + (naam || 'l' + (i === 'snel' ? 25 : i + 1)) + '.png' }); if (ms > 900) console.log('traag', i, ms);
  }
  await b.close();
})();
