// Controle van de gerenderde troepen: laden via file://, raakbeeld op het moment van klap of schot, en de terugval op de getekende poppetjes.
//   node 3d-troepen-test.js
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
async function ronde(browser, blok) {
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 } })).newPage();
  const fouten = []; page.on('pageerror', e => fouten.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  if (blok) await page.route('**/sprites/**', r => r.abort());
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const uit = await page.evaluate(async blok => {
    const r = { poppetjes: 0, soldaatfout: [], torenfout: [], klappen: 0, schoten: {} };
    const eigen = Object.keys(SPRITES).filter(id => id.startsWith('soldaat-') || id.startsWith('toren-'));
    r.sheets = eigen.length; for (const id of eigen) spriteBeeld(id);
    await new Promise(z => setTimeout(z, 1500));
    r.geladen = eigen.filter(id => { const b = spriteBeeld(id), m = SPRITES[id]; return b && b.naturalWidth >= m.cel * Math.max(...Object.values(m.anim).map(a => a[1])) && b.naturalHeight === m.cel * Object.keys(m.anim).length; }).length;
    let binnen = 0; const oudPop = poppetje; poppetje = function () { if (binnen) r.poppetjes++; return oudPop.apply(this, arguments); };      // telt alleen de poppetjes van torens en soldaten
    const oudT = tekenToren; tekenToren = function () { binnen++; try { return oudT.apply(this, arguments); } finally { binnen--; } };
    const oudS = tekenSoldaat; tekenSoldaat = function () { binnen++; try { return oudS.apply(this, arguments); } finally { binnen--; } };
    const oudSlag = soldaatSlag; soldaatSlag = function (s, nu) {
      const raak = oudSlag(s, nu);
      if (raak) { r.klappen++; const id = soldaatSprite(s), m = SPRITES[id], beeld = Math.floor((G.tijd - s.slagT) * m.anim.aanval[2] + 1e-6); if (beeld !== Math.round(m.eens.aanval)) r.soldaatfout.push(id + ' beeld ' + beeld + ' in plaats van ' + m.eens.aanval); }
      return raak;
    };
    for (const [up, niv] of [[0, 0], [12, 2], [25, 'a'], [25, 'b']]) {
      localStorage.clear(); S = nieuwSave(); for (const sp of alleSporen()) if (sp.max === STAPPEN) S.up[sp.id] = up;
      begin('veldtocht', 0); G.pauze = true; G.goud = [90000, 90000];
      const oudMaak = maakVijand; maakVijand = (t, p, hpM, l, af) => oudMaak(t, p, hpM * (up ? 30 : 1.5), l, af);
      const soorten = ['kazerne', 'boog', 'magie', 'mortier'];
      G.plekken.slice(0, 8).forEach((p, i) => { bouw(p, soorten[i % 4]); if (niv === 'a' || niv === 'b') { verbeter(p); verbeter(p); specialiseer(p, niv); } else for (let k = 0; k < niv; k++) verbeter(p); });
      roepWave(); let boeren = false;
      for (let i = 0; i < 3600; i++) {
                stap(1 / 60); if (i % 6 === 0) teken();
        if (G.volgendeIn != null && G.vijanden.length < 8) roepWave();
        if (!boeren && i > 300 && G.vijanden.length) { const e = G.vijanden[0]; G.spreuk.versterking = 0; boeren = spreekUit('versterking', e.x, e.y); }
        G.torens.forEach((t, k) => {
          if (t.soort === 'kazerne' || t.flits !== 1) return;      // flits staat alleen in de stap van het schot op 1
          const id = torenvolkSprite(t), m = SPRITES[id], beeld = Math.floor((G.tijd - t.schotT) * m.anim.aanval[2] + 1e-6); r.schoten[id] = (r.schoten[id] || 0) + 1;
          if (beeld !== Math.round(m.eens.aanval)) r.torenfout.push(id + ' beeld ' + beeld + ' in plaats van ' + m.eens.aanval);
        });
        if (G.klaar) break;
      }
      maakVijand = oudMaak;
    }
    r.soldaatfout = [...new Set(r.soldaatfout)]; r.torenfout = [...new Set(r.torenfout)];
    return r;
  }, blok);
  console.log(blok ? 'ZONDER sprites (terugval):' : 'MET sprites:', JSON.stringify(uit));
  console.log(fouten.length ? 'PAGINAFOUTEN:\n' + [...new Set(fouten)].join('\n') : 'geen paginafouten');
  await page.close();
}
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  await ronde(browser, false); await ronde(browser, true);
  await browser.close();
})();
