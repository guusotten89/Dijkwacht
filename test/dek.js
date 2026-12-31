const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 })).newPage();
  page.on('pageerror', e => console.log('PAGEERROR ' + e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const r = await page.evaluate(() => {
    const M = { kampvuur: [14, 24], tent: [23, 38], wegwijzer: [17, 32], hooiberg: [21, 29], put: [17, 43], kar: [29, 31], ton: [14, 20], stronk: [12, 21], stam: [19, 12], lantaarn: [12, 30], hut: [31, 58], netrek: [17, 23], sloep: [19, 15], ijskristal: [11, 27], sneeuwpop: [16, 42], iglo: [20, 20], stalagmiet: [11, 28], mijnkar: [13, 23], ertshoop: [27, 25], mijningang: [39, 51], yurt: [24, 36], vaandel: [13, 42], ribben: [30, 20], totem: [18, 45], paalhut: [25, 57], riet: [10, 22], vlonder: [22, 9], graf: [7, 20], beeld: [23, 52], zuil: [25, 11], pompoen: [14, 15], vogelverschrikker: [18, 45], obelisk: [11, 50], schedel: [27, 41], spies: [11, 25], menhir: [8, 31], uilboom: [35, 86], loof: [22, 50], den: [15, 62], dood: [15, 38], zwam: [19, 38], kristal: [10, 27], rots: [15, 15], struik: [14, 18], ruine: [26, 56], poorttoren: [16, 76], vuurtoren: [19, 92], zwamhuis: [44, 78] };
    const uit = {}, tel = { pad: 0, plek: 0, lvl: 0 };
    const doe = (modus, i) => {
      begin(modus, i); tel.lvl++; const w = G.wereld;
      for (const p of w.props) {
        let box; const m = p.m || 1;
        if (p.soort === 'hek') box = [p.x - 3, p.x + (p.n || 4) * 12, p.y - 15, p.y + 1];
        else if (p.soort === 'rails') box = [p.x - 34, p.x + 36, p.y - 16, p.y + 16];
        else if (p.soort === 'lavapoel') box = [p.x - p.rx - 4, p.x + p.rx + 4, p.y - p.ry - 3, p.y + p.ry + 3];
        else if (p.soort === 'runen') box = [p.x - 30, p.x + 30, p.y, p.y + 30];
        else if (p.soort === 'steiger') continue;
        else if (M[p.soort]) box = [p.x - M[p.soort][0] * m, p.x + M[p.soort][0] * m, p.y - M[p.soort][1] * m, p.y + 2];
        else { uit['onbekend ' + p.soort] = 1; continue; }
        let raakPad = false; for (const pad of G.paden) for (const q of pad.pts) if (q.x > box[0] - 21 && q.x < box[1] + 21 && q.y > box[2] - 21 && q.y < box[3] + 21) raakPad = true;
        let raakPlek = false; for (const q of G.plekken) if (q.x + 23 > box[0] && q.x - 23 < box[1] && q.y + 17 > box[2] && q.y - 1 < box[3]) raakPlek = true;
        if (raakPad) { tel.pad++; uit[p.soort + ' pad'] = (uit[p.soort + ' pad'] || 0) + 1; }
        if (raakPlek) { tel.plek++; uit[p.soort + ' plek'] = (uit[p.soort + ' plek'] || 0) + 1; }
      }
      for (const c of w.terras) { for (const pad of G.paden) for (const q of pad.pts) if (Math.hypot(q.x - c.x, q.y - c.y - 6) < c.r + 6 + 25) uit['terras pad'] = (uit['terras pad'] || 0) + 1; for (const q of G.plekken) if (Math.hypot(q.x - c.x, q.y + 8 - c.y - 6) < c.r + 8 + 25) uit['terras plek'] = (uit['terras plek'] || 0) + 1; }
      for (const o of [w.kanon, w.trol, w.molen, w.kabouter, w.kikker, ...w.dieren, ...w.beestjes].filter(Boolean)) if (w.opTerras(o.x, o.y, 4)) uit['op terras: ' + (o.soort || 'ding')] = (uit['op terras: ' + (o.soort || 'ding')] || 0) + 1;
    };
    for (let i = 0; i < LEVELS.length; i++) doe('veldtocht', i); doe('snel', 0); doe('coop', 0);
    G = null; S = nieuwSave(); bewaar(); return { uit, tel };
  });
  console.log(JSON.stringify(r, null, 1));
  await browser.close();
})();
