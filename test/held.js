// Test van de helden: kiezen, lopen, vechten, kracht, sneuvelen, terugkomen, xp bewaren, heldkeuze op de kaart.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const ok = (naam, v, extra) => console.log((v ? 'OK   ' : 'MIS  ') + naam + (extra != null ? ' ' + JSON.stringify(extra) : ''));
  const tikScherm = async (x, y) => { const r = await page.evaluate(() => { const b = canvas.getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height }; }); await page.mouse.click(r.l + x / 960 * r.w, r.t + y / 540 * r.h); await page.waitForTimeout(60); };

  for (const id of ['wolter', 'ylva', 'morrin']) {
    const uit = await page.evaluate(id => {
      const r = {};
      localStorage.clear(); S = nieuwSave(); S.sterren[4] = 3; S.sterren[10] = 2; S.held = id; S.helden = { [id]: id === 'wolter' ? 0 : 3600 };
      begin('veldtocht', 6); G.pauze = true;      // de test stapt zelf
      const h = G.held; r.id = h.id; r.niv = h.niv; r.start = [Math.round(h.x), Math.round(h.y)];
      return r;
    }, id);
    ok(id + ': held staat klaar', uit.id === id, uit);
    await page.evaluate(() => { G.pauze = false; });
    // kiezen met de portretknop, dan lopen naar een punt op het pad
    await tikScherm(195, 495);
    ok(id + ': gekozen via portretknop', await page.evaluate(() => G.heldKies === true));
    const doel = await page.evaluate(() => { const p = G.paden[0], q = puntOpPad(p, p.len * .45); return { x: q.x, y: q.y }; });
    await tikScherm(doel.x, doel.y);
    const loop = await page.evaluate(doel => {
      G.pauze = true; const h = G.held, r = { onderweg: h.onderweg, kies: G.heldKies };
      for (let i = 0; i < 400 && h.onderweg; i++) stap(.05);
      r.afstand = Math.round(Math.hypot(h.x - doel.x, h.y - doel.y)); r.tijd = Math.round(G.tijd);
      return r;
    }, doel);
    ok(id + ': loopt naar het aangetikte punt', loop.onderweg && !loop.kies && loop.afstand < 4, loop);
    // kiezen door op de held zelf te tikken, en weer loslaten
    const pos = await page.evaluate(() => { G.pauze = false; return { x: G.held.x, y: G.held.y }; });
    await tikScherm(pos.x, pos.y - 20);
    const k1 = await page.evaluate(() => G.heldKies); await tikScherm(pos.x, pos.y - 20);
    ok(id + ': tik op de held kiest en laat los', k1 === true && await page.evaluate(() => G.heldKies === false));
    // vechten
    const vecht = await page.evaluate(() => {
      G.pauze = true; const h = G.held, r = {}; roepWave();
      let blok = false, schoten = 0, hpMin = h.hp;
      for (let i = 0; i < 1200 && !(h.xp > (S.helden[h.id] || 0) + 60 && blok); i++) { stap(.05); if (h.doel && h.doel.blok === h) blok = true; schoten += G.projectielen.filter(p => p.held === h).length; hpMin = Math.min(hpMin, h.hp); }
      r.blok = blok; r.xp = Math.round(h.xp); r.schoten = schoten > 0; r.hpMin = Math.round(hpMin); r.max = h.max; r.tijd = Math.round(G.tijd);
      return r;
    });
    ok(id + ': blokkeert een vijand en verdient xp', vecht.blok && vecht.xp > 0, vecht);
    if (id !== 'wolter') ok(id + ': schiet projectielen', vecht.schoten);
    // kracht via de HUD-knop
    const voor = await page.evaluate(() => {
      const h = G.held; h.krachtCd = 0;
      if (h.id === 'wolter') for (const o of [18, 34]) maakVijand('kev', 0, 1, null, G.paden[0].len * .45 - o);
      for (let i = 0; i < 600 && G.vijanden.filter(e => !e.dood && Math.hypot(e.x - h.x, e.y - h.y) < 60).length < 2; i++) stap(.05);
      G.pauze = false; window.__hp = G.vijanden.reduce((a, e) => a + e.hp, 0); return { xp: h.xp, n: G.vijanden.length };
    });
    await tikScherm(267, 495);
    const kracht = await page.evaluate(() => {
      G.pauze = true; const h = G.held, r = { cd: h.krachtCd, fx: G.heldFx.length, verlamd: G.vijanden.filter(e => e.verlamd > 0).length };
      for (let i = 0; i < 30; i++) stap(.05);
      r.xp = h.xp; r.bliksem = G.deeltjes.filter(d => d.soort === 'bliksem').length; return r;
    });
    ok(id + ': kracht werkt en gaat op afteltijd', kracht.cd > 10 && kracht.xp > voor.xp && (id !== 'wolter' || kracht.verlamd > 0), Object.assign({ voorXp: Math.round(voor.xp) }, kracht, { xp: Math.round(kracht.xp) }));
    if (id === 'ylva') { await page.evaluate(() => { G.pauze = false; G.held.krachtCd = 0; heldKracht(G.held); for (let i = 0; i < 9; i++) stap(.05); }); await page.waitForTimeout(250); await page.screenshot({ path: '/home/claude/test/held-regen.png' }); await page.evaluate(() => { G.pauze = true; }); }
    // niveau omhoog
    const stijg = await page.evaluate(() => { const h = G.held, n = h.niv, m = h.max; heldXp(h, 6000); return { van: n, naar: h.niv, max: [m, h.max] }; });
    ok(id + ': stijgt een niveau met meer levens', stijg.naar > stijg.van && stijg.max[1] > stijg.max[0], stijg);
    // schermafdruk tijdens gevecht, held gekozen
    await page.evaluate(() => { G.pauze = false; G.heldKies = true; }); await page.waitForTimeout(300);
    await page.screenshot({ path: '/home/claude/test/held-' + id + '.png' });
    // sneuvelen en terugkomen
    const dood = await page.evaluate(() => {
      G.pauze = true; G.heldKies = false; const h = G.held, r = {};
      maakVijand('tr', 0, 3, null, puntOpPad(G.paden[0], 0).x * 0 + G.paden[0].len * .45 - 40);
      h.hp = 8; let t = 0; while (!h.dood && t++ < 2000) stap(.05);
      r.dood = h.dood; r.terug = Math.round(h.terug * 10) / 10; r.blokVrij = !G.vijanden.some(e => e.blok === h);
      return r;
    });
    ok(id + ': sneuvelt en laat de vijand los', dood.dood && dood.blokVrij && dood.terug > 14, dood);
    await page.evaluate(() => { G.pauze = false; }); await page.waitForTimeout(300);
    if (id === 'wolter') await page.screenshot({ path: '/home/claude/test/held-graf.png' });
    await tikScherm(267, 495);      // kracht mag nu niet
    const terug = await page.evaluate(() => {
      G.pauze = true; const h = G.held, r = { krachtGeweigerd: h.dood }; let t = 0;
      while (h.dood && t++ < 600) stap(.05);
      r.sec = t * .05; r.leeft = !h.dood; r.vol = h.hp === h.max; r.opStart = Math.hypot(h.x - h.sx, h.y - h.sy) < 70;
      return r;
    });
    ok(id + ': staat na ongeveer 16 s weer op bij het startpunt', terug.leeft && terug.vol && terug.opStart && terug.sec > 13 && terug.sec < 18, terug);
    // xp bewaren bij het einde
    const eind = await page.evaluate(() => { const h = G.held, xp = Math.round(h.xp); G.levens = 0; stap(.05); const b = JSON.parse(localStorage.getItem(SLEUTEL)); return { xp, bewaard: b.helden[h.id], held: b.held, regels: G.resultaat.regels }; });
    ok(id + ': xp bewaard in de savegame', eind.xp === eind.bewaard && eind.held === id, eind);
    await page.waitForTimeout(100);
  }
  // savegame: rommel overleeft schoonSave niet, oude saves krijgen Wolter
  const save = await page.evaluate(() => {
    const a = schoonSave({ v: 1, kronen: 5 }), b = schoonSave({ helden: { wolter: -5, ylva: 'x', morrin: 1e12, nep: 4 }, held: 'nep' });
    S = nieuwSave(); S.held = 'morrin'; const dicht = gekozenHeld(); S.held = undefined; const leeg = gekozenHeld();
    return { a: [a.held, a.helden], b: [b.held, b.helden], dicht, leeg };
  });
  ok('savegame veilig', save.a[0] === 'wolter' && save.b[0] === 'wolter' && !('nep' in save.b[1]) && save.b[1].morrin === 1e7 && save.dicht === 'wolter' && save.leeg === 'wolter', save);
  // heldkeuze op de reiskaart
  await page.evaluate(() => { G = null; S = nieuwSave(); S.sterren[0] = 3; S.sterren[1] = 3; S.sterren[2] = 2; S.sterren[3] = 2; S.sterren[4] = 1; S.helden = { wolter: 2500, ylva: 500 }; bewaar(); tekenKaart.gekozen = false; naar('kaart'); });
  await page.waitForTimeout(200);
  const knoppen = await page.$$('#k-helden .heldknop');
  await knoppen[1].click(); await page.waitForTimeout(100);
  const keuze = await page.evaluate(() => ({ held: S.held, n: document.querySelectorAll('#k-helden .heldknop').length, gekozen: document.querySelector('#k-helden .gekozen b').textContent, dicht: [...document.querySelectorAll('#k-helden .heldknop')].map(b => b.disabled), tekst: [...document.querySelectorAll('#k-helden .heldtekst')].map(t => t.textContent) }));
  ok('heldkeuze op de kaart', keuze.held === 'ylva' && keuze.n === 3 && keuze.gekozen === 'Ylva' && keuze.dicht.join() === 'false,false,true', keuze);
  await page.evaluate(() => { document.getElementById('k-info').scrollIntoView(); }); await page.waitForTimeout(100);
  await page.screenshot({ path: '/home/claude/test/held-kaart.png' });
  const coop = await page.evaluate(() => { begin('coop', 0); const a = G.held.id; begin('snel', 0); return [a, G.held.id]; });
  ok('keuze geldt ook voor co-op en snelle ronde', coop.join() === 'ylva,ylva', coop);
  // toast boven, hint lager
  await page.evaluate(() => { meld('Proefmelding bovenin', 5); G.heldKies = true; }); await page.waitForTimeout(250);
  await page.screenshot({ path: '/home/claude/test/held-hud.png' });
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen paginafouten');
  await browser.close();
})();
