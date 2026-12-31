const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 })).newPage();
  page.on('pageerror', e => console.log('PAGEERROR ' + e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  for (const lvl of JSON.parse(process.argv[2])) {
    const r = await page.evaluate((lvl) => {
      begin(lvl < 0 ? 'snel' : 'veldtocht', Math.max(0, lvl)); roepWave(); G.goud = [3000, 3000];
      const s = ['boog', 'magie', 'mortier', 'kazerne']; G.plekken.slice(0, 5).forEach((p, i) => { bouw(p, s[i % 4]); if (i % 2) verbeter(p); });
      for (let i = 0; i < 300; i++) stap(.05);
      const g = ctx, w = G.wereld, t = G.tijd, uit = {};
      const meet = (naam, f, n) => { n = n || 20; f(); g.getImageData(0, 0, 1, 1); const t0 = performance.now(); for (let i = 0; i < n; i++) f(); g.getImageData(0, 0, 1, 1); uit[naam] = +((performance.now() - t0) / n).toFixed(2); };
      meet('alles', () => teken());
      meet('achtergrond', () => g.drawImage(achtergrond, 0, 0, W, H));
      meet('onder', () => tekenWereldOnder(g, w, t));
      meet('objecten', () => { for (const o of wereldObjecten(g, w, t)) o.f(); });
      meet('boven', () => tekenWereldBoven(g, w, t));
      meet('torens', () => { for (const tt of G.torens) tekenToren(g, tt, t); });
      meet('vijanden', () => { for (const e of G.vijanden) tekenVijand(g, e, t); });
      uit.vij = G.vijanden.length; uit.naam = G.L.naam;
      return uit;
    }, lvl);
    console.log(JSON.stringify(r));
  }
  await page.evaluate(() => { G = null; S = nieuwSave(); bewaar(); });
  await browser.close();
})();
