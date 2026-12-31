// beeldenreeks van een opening: node reeks.js uit idx "t1,t2,..."  (seconden na begin van de openingswave; -1 = een wave ervoor)
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await b.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 }); page.on('pageerror', e => console.log('PAGEERROR', e.message)); await page.route(/^https?:/, r => r.abort());
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  for (const [uit, i, pi, tijden] of JSON.parse(process.argv[2])) {
    await page.evaluate(([i, pi]) => { S.uitleg = 1; begin(i === 'snel' ? 'snel' : 'veldtocht', i === 'snel' ? 0 : i); G.pauze = true; G.uitleg = null; const o = G.wereld.openingen[pi]; window.O = o;
      while (G.wave < o.wave - 1) { G.wave++; if (G.wave === o.wave - 1) openIngangen(G.wave); for (const z of G.wereld.openingen) if (z !== o && G.wave >= z.wave) { z.open = z.gebroken = z.klaar = true; z.sinds = -9; z.p.dicht = false; } } G.volgendeIn = 9; }, [i, pi]);
    let k = 0;
    for (const t of tijden) {
      await page.evaluate(t => { if (t < 0) { stap(.05); return; } if (!O.open) { G.levens = 999; startWave(); } while (G.tijd - O.sinds < t) { stap(.05); G.levens = 999; } }, t);
      await page.waitForTimeout(150);
      const c = await page.evaluate(() => ({ x: Math.max(0, Math.min(640, O.x - 160)), y: Math.max(0, Math.min(300, O.y - 130)) }));
      await page.screenshot({ path: `v/${uit}-${k++}.png`, clip: { x: c.x, y: c.y, width: 320, height: 240 } });
    }
  }
  await b.close();
})();
