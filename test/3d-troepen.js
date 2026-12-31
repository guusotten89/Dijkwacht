// Schermafdruk van de gerenderde troepen in het spel.
//   node 3d-troepen.js <uit.png> <zoom> <stappen per spoor 0-25> <bouwniveau 0-2 of a/b voor een specialisatie> [level] [boeren 0/1] [blok: 1 = geen sprites (terugval)] [taai: factor op de levenspunten van vijanden]
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const [uit = '/home/claude/test/3d-troepen-spel.png', zoom = '2.5', up = '0', niv = '0', level = '0', boeren = '0', blok = '0', taai = '1'] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })).newPage();
  const fouten = []; page.on('pageerror', e => fouten.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' | ')));
  if (blok === '1') await page.route('**/sprites/**', r => r.abort());
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(500);
  const info = await page.evaluate(async ([zoom, up, niv, level, boeren, taai]) => {
    const oudMaak = maakVijand; maakVijand = (t, p, hpM, l, af) => oudMaak(t, p, hpM * +taai, l, af);
    localStorage.clear(); S = nieuwSave(); S.sterren[4] = 3; S.sterren[10] = 2;
    for (const sp of alleSporen()) if (sp.max === STAPPEN) S.up[sp.id] = +up;
    begin('veldtocht', +level); G.pauze = true; G.goud = [50000, 50000];
    // een kazerne midden in het veld en de drie andere torens op de plekken er het dichtst bij
    let groep = null;      // vier bouwplekken die het dichtst bij elkaar liggen; de kazerne op de plek het dichtst bij het pad
    for (const p of G.plekken) {
      const b = [p, ...G.plekken.filter(q => q !== p).sort((a, c) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(c.x - p.x, c.y - p.y)).slice(0, 3)], xs = b.map(q => q.x), ys = b.map(q => q.y);
      const sc = Math.max((Math.max(...xs) - Math.min(...xs)) / 330, (Math.max(...ys) - Math.min(...ys)) / 150);
      if (!groep || sc < groep.sc) groep = { sc, b };
    }
    groep.b.sort((a, c) => dichtstOpPad(a.x, a.y).afstand - dichtstOpPad(c.x, c.y).afstand);
    const mid = groep.b[0], lijst = [[mid, 'kazerne'], [groep.b[1], 'boog'], [groep.b[2], 'magie'], [groep.b[3], 'mortier']];
    for (const [p, soort] of lijst) { bouw(p, soort); if (niv === 'a' || niv === 'b') { verbeter(p); verbeter(p); specialiseer(p, niv); } else for (let i = 0; i < +niv; i++) verbeter(p); }
    teken(); await new Promise(r => setTimeout(r, 700)); teken(); await new Promise(r => setTimeout(r, 500));
    roepWave();
    const kaz = mid.toren; let klaar = false, n = 0;
    const boog = groep.b[1].toren;
    for (let i = 0; i < 20000 && !klaar; i++) {
      stap(1 / 60); if (i % 20 === 0) teken();
      if (G.volgendeIn != null && G.vijanden.length < 6) roepWave(); if (G.klaar) break;
      if (+boeren && !window.geroepen && n >= 1) { window.geroepen = spreekUit('versterking', kaz.rally.x + 26, kaz.rally.y + 2); }
      const s = kaz.soldaten.find(s => !s.dood && s.vecht && s.slagT != null && G.tijd - s.slagT > spriteRaak(soldaatSprite(s), 'aanval') - .02 && G.tijd - s.slagT < spriteRaak(soldaatSprite(s), 'aanval') + .06);
      if (s && kaz.soldaten.filter(z => z.vecht).length >= 2) { n++; if (n >= 3 && boog.schotT != null && G.tijd - boog.schotT > .12 && G.tijd - boog.schotT < .4 && (!+boeren || G.soldaten.some(z => z.tijdelijk && !z.weg && !z.dood))) klaar = true; if (n >= 3 && +boeren && !G.soldaten.some(z => z.tijdelijk && !z.weg)) { G.spreuk.versterking = 0; spreekUit('versterking', kaz.rally.x + 26, kaz.rally.y + 2); } }
    }
    await new Promise(r => setTimeout(r, 300));
    const xs = lijst.map(l => l[0].x).concat(kaz.rally.x), ys = lijst.map(l => l[0].y).concat(kaz.rally.y);
    G.cam.z = +zoom; G.cam.x = (Math.min(...xs) + Math.max(...xs)) / 2 - W / (2 * G.cam.z); G.cam.y = (Math.min(...ys) + Math.max(...ys)) / 2 - 22 - H / (2 * G.cam.z); klemCam();
    teken();
    const ids = new Set(); for (const s of G.soldaten) ids.add(soldaatSprite(s)); for (const t of G.torens) if (t.soort !== 'kazerne') ids.add(torenvolkSprite(t));
    return { klaar, tijd: +G.tijd.toFixed(1), geladen: [...ids].map(id => id + ':' + (spriteBeeld(id) ? 'ja' : 'NEE')).join(' '), torens: G.torens.map(t => t.soort + t.niv + (t.spec || '') + ' cd' + t.cd.toFixed(2) + ' schot' + (t.schotT == null ? '-' : (G.tijd - t.schotT).toFixed(2))).join(' | '),
      soldaten: G.soldaten.map(s => (s.dood ? 'dood' : s.vecht ? 'vecht' : s.loopt ? 'loopt' : 'rust') + (s.slagT == null ? '' : ' ' + (G.tijd - s.slagT).toFixed(2))).join(' | '), spreiding: [Math.round(Math.max(...xs) - Math.min(...xs)), Math.round(Math.max(...ys) - Math.min(...ys))] };
  }, [zoom, up, niv, level, boeren, taai]);
  console.log(JSON.stringify(info));
  await page.screenshot({ path: uit });
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen paginafouten');
  await browser.close();
})();
