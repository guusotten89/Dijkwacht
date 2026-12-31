const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const lijst = JSON.parse(process.argv[2]);
  const voor = process.argv[3] || 'a';
  for (const [modus, lvl, naam, zoom] of lijst) {
    const info = await page.evaluate(([modus, lvl, zoom]) => {
      begin(modus, lvl); roepWave(); G.goud = [3000, 3000];
      const s = ['boog', 'magie', 'mortier', 'kazerne']; G.plekken.slice(0, 5).forEach((p, i) => { bouw(p, s[i % 4]); if (i % 2) verbeter(p); });
      for (let i = 0; i < 300; i++) stap(.05);
      if (typeof zoom === 'string') { const w0 = G.wereld, o = w0[zoom] || w0.props.find(p => p.soort === zoom) || { x: 480, y: 270 }; zoom = [2.5, o.x - 192, o.y - 120]; } if (zoom) { G.cam.z = zoom[0]; G.cam.x = Math.max(0, Math.min(W - W / zoom[0], zoom[1])); G.cam.y = Math.max(0, Math.min(H - H / zoom[0], zoom[2])); }
      const t0 = performance.now(); for (let i = 0; i < 30; i++) teken(); const ms = (performance.now() - t0) / 30;
      const w = G.wereld; return { naam: G.L.naam, palet: G.L.palet, props: w.props.length, ms: ms.toFixed(2) };
    }, [modus, lvl, zoom]);
    await page.waitForTimeout(250);
    await page.screenshot({ path: '/home/claude/test/land/' + voor + '-' + naam + '.png' });
    console.log(naam, JSON.stringify(info));
  }
  await page.evaluate(() => { G = null; S = nieuwSave(); bewaar(); });
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
