/* node proefdata.js : twee proefkaarten per thema (911, 912 = gras, 921, 922 = zee, enz.) met alle zes blikvangers, los van de echte levels */
const fs = require('fs'), path = require('path'); const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }), p = await b.newPage(); p.on('pageerror', e => console.error('FOUT', e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(300);
  const l = await p.evaluate(() => {
    const uit = [], bron = [[0, 3], [0, 1], [5, 7], [2, 10], [3, 12], [8, 15], [6, 16], [4, 23]];
    THEMAVOLGORDE.forEach((t, ti) => [0, 1].forEach(z => {
      const P = PADEN[bron[ti][z]], blik = Object.keys(THEMAS[t].blik).slice(z * 3, z * 3 + 3), L = { naam: t + ' proef ' + (z + 1), thema: t, zaad: 40 + ti * 7 + z, paden: P.paden, plekken: P.plekken, openingen: P.openingen, blikvangers: blik, wereld: {} };
      if (P.rivier) L.wereld.rivieren = [{ pts: P.rivier, breed: 42 }]; if (t === 'zee' && !z) L.wereld.zeevlak = [[-200, 470], [120, 478], [330, 500], [560, 482], [800, 496], [1000, 470], [1160, 480], [1160, 800], [-200, 800]]; if (t !== 'zee' && !P.rivier) L.wereld.meren = [[ti % 2 ? 140 : 820, ti % 2 ? 60 : 480, 70, 34]];
      const paden = L.paden.map(maakPad), w = maakWereld(L, paden), pl = maakPlekken(paden, L.plekken, w.nat, L); w.blikvangers = plaatsBlikvangers(L, paden, pl, w.nat, w.openingen); const oud = vulWereld, d = (() => { const s = window.vulWereld; const g = kaartVan; return null; })();
      const n = v => Math.round(v * 10) / 10, uitg = []; for (const q of paden) { const u = puntOpPad(q, q.len - 56); if (!uitg.some(a => Math.hypot(a.x - u.x, a.y - u.y) < 40)) uitg.push({ x: n(u.x), y: n(u.y), hoek: +Math.atan2(u.dy, u.dx).toFixed(3) }); }
      uit.push({ nr: 900 + (ti + 1) * 10 + z + 1, naam: L.naam, thema: t, zaad: L.zaad, paden: paden.map((q, i) => { const k = (L.openingen || []).findIndex(o => o.pad === i); return { pts: q.pts.map(a => [n(a.x), n(a.y)]), opening: k < 0 ? null : k }; }), plekken: pl.map(q => [q.x, q.y]), water: { rivieren: L.wereld.rivieren || [], meren: L.wereld.meren || [], zee: L.wereld.zeevlak || null }, blikvangers: w.blikvangers, openingen: w.openingen.map(o => { const q = puntOpPad(o.p, 4); let dr = 0; while (dr < o.p.len && w.nat(puntOpPad(o.p, dr).x, puntOpPad(o.p, dr).y, 0)) dr += 3; return { soort: o.soort, pad: o.pad, x: n(o.x), y: n(o.y), hoek: +Math.atan2(q.dy, q.dx).toFixed(3), droog: dr }; }), uitgangen: uitg, vrij: [] });
    })); return uit;
  });
  for (const d of l) { fs.writeFileSync(path.join(__dirname, 'data', d.nr + '.json'), JSON.stringify(d)); console.log(d.nr, d.naam, d.blikvangers.map(b => b.soort + '@' + b.x + ',' + b.y + ' r' + b.r).join('  '), d.openingen.map(o => o.soort).join(',')); } await b.close();
})();
