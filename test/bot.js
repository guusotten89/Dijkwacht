// Speelt Dijkwacht automatisch in headless Chrome: fouten vangen, balans meten, schermafdrukken maken.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const pad = 'file:///home/claude/dijkwacht/index.html';
const uit = process.argv[2] || '/home/claude/test';
const alleen = process.argv[3] || 'alles';

(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
  page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load resource/.test(m.text())) fouten.push('CONSOLE ' + m.text()); });
  await page.goto(pad); await page.waitForTimeout(500);

  await page.evaluate(() => {
    window.bot = function (modus, lvl, upNiv, maxWaves) {
      const oud = JSON.stringify(S);
      S.up = {}; for (const s of alleSporen()) if (upNiv) S.up[s.id] = Math.min(s.max, upNiv);
      startSpel(modus, lvl);
      const volg = ['boog', 'kazerne', 'magie', 'boog', 'mortier', 'magie', 'boog', 'kazerne', 'mortier', 'magie', 'boog', 'boog'];
      let bi = 0, t = 0;
      while (!G.klaar && t < 5000) {
        if (G.wave === 0) roepWave();
        for (const p of (G.coop ? [0, 1] : [0])) {
          let weer = true, n = 0;
          while (weer && n++ < 8) {
            weer = false;
            const vrij = G.plekken.filter(q => !q.toren && q.eig === p), torens = G.torens.filter(q => q.plek.eig === p);
            const laag = torens.filter(q => q.niv < 2).sort((a, b) => a.niv - b.niv)[0];
            if (vrij.length) {
              const s = volg[bi % volg.length];
              if (G.goud[p] >= TORENS[s].kost[0]) { bouw(vrij[Math.floor(vrij.length / 2)], s); bi++; weer = true; }
            } else if (laag && G.goud[p] >= TORENS[laag.soort].kost[laag.niv + 1]) { verbeter(laag.plek); weer = true; }
          }
        }
        const voorste = G.vijanden.filter(e => !e.dood).sort((a, b) => (a.pad.len - a.afst) - (b.pad.len - b.afst))[0];
        if (voorste) {
          if (G.spreuk.vuur <= 0 && G.vijanden.length >= 6) spreekUit('vuur', voorste.x, voorste.y);
          if (G.spreuk.versterking <= 0) spreekUit('versterking', voorste.x + voorste.dx * 30, voorste.y + voorste.dy * 30);
        }
        for (let i = 0; i < 10; i++) stap(0.05);
        t += 0.5;
        if (maxWaves && G.wave > maxWaves) break;
      }
      const r = { modus, lvl, upNiv, klaar: G.klaar, gewonnen: G.resultaat && G.resultaat.gewonnen, sterren: G.resultaat && G.resultaat.sterren, levens: G.levens + '/' + G.maxLevens,
        wave: G.wave, tijd: Math.round(G.tijd), torens: G.torens.length, kronen: G.resultaat ? G.resultaat.kronen : G.gebankt, kisten: (G.resultaat ? G.resultaat.kisten : G.kisten).join(','), plekken: G.plekken.length };
      S = schoonSave(JSON.parse(oud)); G = null;
      return r;
    };
  });

  if (alleen === 'alles' || alleen === 'balans') {
    for (const [m, l, u] of [['veldtocht', 0, 0], ['veldtocht', 1, 0], ['veldtocht', 2, 0], ['veldtocht', 3, 0], ['veldtocht', 4, 0], ['veldtocht', 2, 5], ['veldtocht', 3, 5], ['veldtocht', 4, 5], ['veldtocht', 4, 12],
      ['snel', 0, 0], ['snel', 0, 8], ['snel', 0, 25], ['coop', 0, 0], ['coop', 0, 8]]) {
      const r = await page.evaluate(([m, l, u]) => window.bot(m, l, u), [m, l, u]);
      console.log(JSON.stringify(r));
    }
  }

  if (alleen === 'alles' || alleen === 'beeld') {
    await page.screenshot({ path: uit + '/home.png' });
    await page.evaluate(() => { S.kronen = 437; S.sterren = [3, 2, 0, 0, 0]; S.kisten = { hout: 2, zilver: 1, goud: 0 }; S.up = { boogSchade: 7, boogBereik: 3, boogTempo: 5, boogCrit: 2, kazHp: 4, magSchade: 6 }; naar('werkplaats'); });
    await page.screenshot({ path: uit + '/werkplaats.png' });
    await page.evaluate(() => naar('kaart')); await page.screenshot({ path: uit + '/kaart.png' });
    const speel = async (modus, lvl, sec, naam, vp) => {
      if (vp) await page.setViewportSize(vp);
      await page.evaluate(([modus, lvl, sec]) => {
        begin(modus, lvl); roepWave();
        const volg = ['boog', 'kazerne', 'magie', 'mortier', 'boog', 'magie', 'kazerne', 'boog', 'mortier', 'magie', 'boog', 'kazerne'];
        let bi = 0; G.goud = [1500, 1500];
        for (const p of G.plekken) { if (bi >= 9) break; bouw(p, volg[bi % volg.length]); if (bi % 3 === 0) verbeter(p); if (bi % 4 === 1) { verbeter(p); verbeter(p); } bi++; }
        G.goud = G.coop ? [214, 187] : [214, 0];
        for (let i = 0; i < sec * 20; i++) { stap(0.05); if (G.volgendeIn != null && G.volgendeIn < 4 && G.wave < 6) roepWave(); }
      }, [modus, lvl, sec]);
      await page.waitForTimeout(350);
      await page.screenshot({ path: uit + '/' + naam + '.png' });
    };
    await speel('veldtocht', 0, 46, 'spel1', { width: 1180, height: 820 });
    await page.evaluate(() => { const p = G.plekken.find(q => !q.toren) || G.plekken[0]; openMenu(p); });
    await page.waitForTimeout(200); await page.screenshot({ path: uit + '/menu.png' });
    await speel('veldtocht', 4, 70, 'spel5');
    await speel('coop', 0, 60, 'coop', { width: 844, height: 390 });
    await page.evaluate(() => { einde(false); }); await page.waitForTimeout(1200);
    await page.screenshot({ path: uit + '/uitslag.png' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { G = null; naar('home'); }); await page.waitForTimeout(200);
    await page.screenshot({ path: uit + '/home-staand.png' });
    await page.evaluate(() => naar('kisten')); await page.screenshot({ path: uit + '/kisten.png' });
  }
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
