const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const log = [];
    for (const [modus, lvl] of [['veldtocht', 0], ['veldtocht', 1], ['veldtocht', 4], ['veldtocht', 5], ['veldtocht', 9], ['veldtocht', 12], ['veldtocht', 14], ['veldtocht', 17], ['veldtocht', 19], ['veldtocht', 21], ['snel', 0]]) {
      begin(modus, lvl); roepWave(); const w = G.wereld;
      const loop = s => { for (let i = 0; i < s * 20; i++) stap(.05); };
      loop(12);
      if (w.trol) { for (let i = 0; i < 3; i++) tikWereld(w, w.trol.x, w.trol.y - 16); loop(2); tikWereld(w, w.trol.x, w.trol.y - 16); }
      if (w.kanon) { tikWereld(w, w.kanon.x, w.kanon.y - 14); loop(2); tikWereld(w, w.kanon.x, w.kanon.y - 14); }
      if (w.molen) tikWereld(w, w.molen.x, w.molen.y - 30);
      if (w.vulkaan) for (let i = 0; i < 6; i++) tikWereld(w, w.vulkaan.x, w.vulkaan.y - 50);
      for (const b of w.boten) { b.x = b.pad ? b.x : 400; tikWereld(w, b.x, b.y - 10); tikWereld(w, b.x, b.y - 10); }
      for (const d of w.dieren.slice(0, 1)) for (let i = 0; i < 8; i++) tikWereld(w, d.x, d.y - 8);
      if (w.kikker) for (let i = 0; i < 6; i++) { tikWereld(w, w.kikker.x, w.kikker.y - 4); loop(1); }
      if (w.kabouter) { w.kabouter.zicht = 2; tikWereld(w, w.kabouter.x, w.kabouter.y - 12); }
      if (w.kraaien.length) tikWereld(w, w.kraaien[0].hx, w.kraaien[0].hy); for (const t of w.tikbaar) { tikWereld(w, t.x, t.y); tikWereld(w, t.x, t.y); } for (const v of w.vuren) tikWereld(w, v.x, v.y - 10); for (const b of w.beestjes) tikWereld(w, b.x, b.y - 6);
      if (w.cfg.vis) { w.visIn = 0; w.vis = null; stap(.05); if (w.vis) tikWereld(w, w.vis.x, w.vis.y - 14); }
      loop(20); teken();
      log.push(G.L.naam + ' ' + modus + ': levens ' + G.levens + ', geheimen ' + Object.keys(S.eieren).length + ', kronen ' + S.kronen);
    }
    const gevonden = Object.keys(S.eieren), mist = EIEREN.filter(e => !S.eieren[e.id]).map(e => e.id);
    G = null; S = nieuwSave(); bewaar(); naar('home');
    return { log, gevonden: gevonden.length, mist };
  });
  console.log(r.log.join('\n')); console.log('gevonden', r.gevonden, 'niet gevonden', r.mist.join(','));
  await page.screenshot({ path: '/home/claude/test/land/home-na.png' });
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
