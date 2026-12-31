const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const info = await page.evaluate(() => {
    begin('veldtocht', 9); const w = G.wereld; for (let i = 0; i < 20; i++) stap(.05);
    const cx = 480, cy = 300;
    // effecten in verschillende stadia, op een rij
    for (let i = 0; i < 4; i++) { knal(250 + i * 70, 250, 60); const n = G.deeltjes.length; for (let k = 0; k < i * 2; k++) for (const d of G.deeltjes) if (!d.vast) { d.leven -= .05; d.x += d.vx * .05; d.y += d.vy * .05; if (!d.soort) d.vy += 8; } for (const d of G.deeltjes) d.vast = 1; }
    stof(560, 250, '#bff3ff', 8); stof(600, 250, '#cfd8a8', 8);
    muntjes(640, 260, 8); for (const d of G.deeltjes) if (d.soort === 'munt') d.leven -= .25, d.x += d.vx * .25, d.y += d.vy * .25;
    G.deeltjes.push({ soort: 'bliksem', x: 250, y: 320, x2: 330, y2: 345, kleur: '#fff6a0', leven: .2, max: .22, vx: 0, vy: 0 });
    G.deeltjes.push({ soort: 'ring', x: 400, y: 330, r: 44, kleur: '#cfeeff', leven: .2, max: .35, vx: 0, vy: 0 }, { soort: 'ring', x: 480, y: 330, r: 50, kleur: '#d6a6ff', leven: .3, max: .5, vx: 0, vy: 0 });
    const doel = { x: 700, y: 330 };
    G.projectielen.length = 0;
    G.projectielen.push({ soort: 'pijl', x: 540, y: 320, hoek: .2, doel, snel: 0, schade: 0 }, { soort: 'pijl', x: 540, y: 340, hoek: -.2, groot: true, crit: true, doel, snel: 0, schade: 0 },
      { soort: 'bol', x: 590, y: 320, doel, snel: 0 }, { soort: 'bol', x: 590, y: 345, doel, snel: 0, storm: true }, { soort: 'bol', x: 620, y: 332, doel, snel: 0, ijs: true },
      { soort: 'bom', sx: 620, sy: 380, tx: 720, ty: 380, t: .5, duur: 1, straal: 50 }, { soort: 'meteoor', tx: 330, ty: 390, t: .3, duur: .5, straal: 54 });
    for (const t of w.tikbaar) tikWereld(w, t.x, t.y); for (const v of w.vuren) tikWereld(w, v.x, v.y - 10); for (const b of w.beestjes) tikWereld(w, b.x, b.y - 6);
    G.cam.z = 2.4; G.cam.x = 220; G.cam.y = 200; G.pauze = true; teken();
    return { tik: w.tikbaar.map(t => t.soort), vuren: w.vuren.length, beestjes: w.beestjes.length, ijsmeer: !!w.ijsmeer, glinsters: w.glinsters.length, deeltjes: G.deeltjes.length };
  });
  console.log(JSON.stringify(info));
  await page.screenshot({ path: '/home/claude/test/land/fx.png' });
  await page.evaluate(() => { G = null; S = nieuwSave(); bewaar(); });
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
