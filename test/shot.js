const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1.25 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const lijst = JSON.parse(process.argv[2]);
  for (const [modus, lvl, sec, naam, extra] of lijst) {
    await page.evaluate(([modus, lvl, sec, extra]) => {
      begin(modus, lvl); roepWave();
      const volg = ['boog', 'kazerne', 'magie', 'mortier', 'boog', 'magie', 'kazerne', 'boog', 'mortier', 'magie', 'boog', 'kazerne'];
      let bi = 0; G.goud = [3000, 3000];
      for (const p of G.plekken) { if (bi >= 8) break; bouw(p, volg[bi % volg.length]); if (bi % 3 === 0) verbeter(p); if (bi % 4 === 1) { verbeter(p); verbeter(p); } bi++; }
      G.goud = G.coop ? [214, 187] : [214, 0];
      for (let i = 0; i < sec * 20; i++) { stap(0.05); if (G.volgendeIn != null && G.volgendeIn < 4 && G.wave < 5) roepWave(); }
      const w = G.wereld;
      if (extra === 'wek') { if (w.trol) { w.trol.staat = 'stamp'; w.trol.t = .2; } if (w.kabouter) w.kabouter.zicht = 2; if (w.vis == null && w.cfg.vis) { w.visIn = 0; stap(.05); if (w.vis) w.vis.t = .5; } }
      window.__info = { plekken: G.plekken.length, trol: !!w.trol, kanon: !!w.kanon, molen: !!w.molen, kikker: !!w.kikker, kab: !!w.kabouter, dieren: w.dieren.length, boten: w.boten.length, props: w.props.length, poelen: w.poelen.length, kraaien: w.kraaien.length };
    }, [modus, lvl, sec, extra]);
    await page.waitForTimeout(300);
    await page.screenshot({ path: '/home/claude/test/' + naam + '.png' });
    console.log(naam, JSON.stringify(await page.evaluate(() => window.__info)));
  }
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
