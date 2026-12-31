// Test van de gerenderde helden: laden via file://, terugval als een beeld ontbreekt, en of het raakbeeld samenvalt met de klap.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })).newPage();
  const fouten = []; page.on('pageerror', e => fouten.push(e.message));
  const ok = (naam, v, extra) => console.log((v ? 'OK   ' : 'MIS  ') + naam + (extra != null ? ' ' + JSON.stringify(extra) : ''));
  const open = async () => { await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400); };

  // 1. manifest en laden via file://
  await open();
  const m = await page.evaluate(() => ({ n: Object.keys(SPRITES).length, ids: Object.keys(SPRITES).filter(k => k.startsWith('held-')).length, fn: typeof tekenSprite, voorbeeld: SPRITES['held-wolter-1'] }));
  ok('manifest met negen heldensheets', m.ids === 9 && m.fn === 'function', { n: m.n, cel: m.voorbeeld.cel, anker: m.voorbeeld.anker, schaal: m.voorbeeld.schaal });
  const laad = await page.evaluate(async () => {
    const r = {}, cv = document.createElement('canvas'); cv.width = cv.height = 200; const g = cv.getContext('2d');
    for (const id of Object.keys(SPRITES)) { r[id] = [tekenSprite(g, id, 'rust', 0, 100, 180, 1, 1)]; }
    await new Promise(k => setTimeout(k, 800));
    for (const id of Object.keys(SPRITES)) r[id].push(tekenSprite(g, id, 'aanval', .2, 100, 180, -1, 1), SPRITEBEELD[id].img.naturalWidth);
    return r;
  });
  ok('alle sheets laden via file:// en tekenen', Object.values(laad).every(v => v[0] === false && v[1] === true && v[2] > 0), Object.fromEntries(Object.entries(laad).map(([k, v]) => [k, v[2]])));
  {   // pixels teruglezen kan bij file:// alleen als Chrome bestanden als dezelfde herkomst ziet (anders is het canvas 'tainted'; het spel leest nooit pixels terug)
    const b2 = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--allow-file-access-from-files'] });
    const p2 = await b2.newPage(); await p2.goto('file:///home/claude/dijkwacht/index.html'); await p2.waitForTimeout(300);
    const px = await p2.evaluate(async () => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 200; const g = cv.getContext('2d'), id = 'held-wolter-1';
      tekenSprite(g, id, 'rust', 0, 100, 180, 1, 1); await new Promise(k => setTimeout(k, 500));
      const tel = kijk => { g.clearRect(0, 0, 200, 200); tekenSprite(g, id, 'rust', 0, 100, 180, kijk, 1); const d = g.getImageData(0, 0, 200, 200).data; let n = 0, sx = 0, top = 200; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) { n++; sx += (i >> 2) % 200; top = Math.min(top, Math.floor((i >> 2) / 200)); } return [n, Math.round(sx / n), 180 - top]; };
      return { rechts: tel(1), links: tel(-1) };
    });
    ok('beeld staat op het anker, juiste hoogte, en spiegelt', px.rechts[0] > 500 && px.rechts[0] === px.links[0] && Math.abs((px.rechts[1] - 100) + (px.links[1] - 100)) <= 1 && px.rechts[2] > 40 && px.rechts[2] < 56, px);
    await b2.close();
  }

  // 2. in het spel: sprite in gebruik, raakmoment valt samen met de klap of het schot
  for (const id of ['wolter', 'ylva', 'morrin']) {
    const r = await page.evaluate(async id => {
      localStorage.clear(); S = nieuwSave(); S.sterren[4] = 3; S.sterren[10] = 2; S.held = id; S.helden = { [id]: 0 };
      begin('veldtocht', 6); G.pauze = true; const h = G.held, sid = heldSprite(h);
      await new Promise(k => setTimeout(k, 300));
      const p = G.paden[0], q = puntOpPad(p, p.len * .3); h.x = h.hx = q.x; h.y = h.hy = q.y; roepWave();
      const uit = { sprite: tekenHeldSprite(ctx, h, G.tijd), raak: +spriteRaak(sid, 'aanval').toFixed(3), duur: +spriteDuur(sid, 'aanval').toFixed(3), tempo: h.d.tempo, klappen: [] };
      let vorigXp = h.xp, vorigSchot = 0, tUit = null;
      for (let i = 0; i < 6000 && uit.klappen.length < 4; i++) {
        const haalde = h.haalUit; stap(1 / 60); if (!haalde && h.haalUit) tUit = G.tijd;
        const schoten = G.projectielen.filter(p => p.held === h && !p.gezien); for (const s of schoten) s.gezien = true;
        const klap = id === 'wolter' ? (haalde && !h.haalUit && h.vecht) : schoten.length > 0;
        if (klap) { const i0 = SPRITES[sid].anim.aanval, beeld = Math.floor((G.tijd - h.slagT) * i0[2] + 1e-6); uit.klappen.push({ sindsBegin: +(G.tijd - h.slagT).toFixed(3), beeld, aanloop: tUit == null ? null : +(G.tijd - tUit).toFixed(3) }); }
      }
      uit.anim = tekenHeldSprite(ctx, h, G.tijd);
      return uit;
    }, id);
    const raakbeeld = 4;
    ok(id + ': gerenderde figuur in gebruik', r.sprite === true && r.anim === true);
    ok(id + ': klap valt op het raakbeeld (beeld ' + raakbeeld + ')', r.klappen.length === 4 && r.klappen.every(k => k.beeld === raakbeeld && Math.abs(k.sindsBegin - r.raak) < .02), r);
  }

  // 3. kracht, lopen en rust kiezen de goede animatie
  const kies = await page.evaluate(() => {
    const h = G.held, oud = tekenSprite, gezien = []; tekenSprite = function (g, id, anim, t) { gezien.push(anim); return oud.apply(this, arguments); };
    h.krachtT = -9; h.slagT = -9; h.loopt = false; tekenHeldSprite(ctx, h, G.tijd);
    h.loopt = true; tekenHeldSprite(ctx, h, G.tijd); h.loopt = false;
    h.slagT = G.tijd - .1; tekenHeldSprite(ctx, h, G.tijd);
    h.krachtT = G.tijd - .1; tekenHeldSprite(ctx, h, G.tijd);
    tekenSprite = oud; return gezien;
  });
  ok('animatiekeuze rust, loop, aanval, kracht', kies.join() === 'rust,loop,aanval,kracht', kies);

  // 4. terugval: een beeld dat ontbreekt, en een manifest dat ontbreekt
  await open();
  const val = await page.evaluate(async () => {
    SPRITES['held-wolter-1'].src = 'sprites/bestaat-niet.webp';
    localStorage.clear(); S = nieuwSave(); S.held = 'wolter'; begin('veldtocht', 0); G.pauze = true;
    await new Promise(k => setTimeout(k, 500));
    const h = G.held, r = { mis: SPRITEBEELD['held-wolter-1'].mis, sprite: tekenHeldSprite(ctx, h, G.tijd) };
    const voor = ctx.getImageData(0, 0, 10, 10); teken(); roepWave(); for (let i = 0; i < 600; i++) stap(1 / 30); teken(); tekenHeldHud(ctx);
    r.portret = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 100; const g = cv.getContext('2d'); const s = tekenHeldPortret(g, 'wolter', 1, 50, 90, 2); return [s, g.getImageData(0, 0, 100, 100).data.some((v, i) => i % 4 === 3 && v > 200)]; })();
    r.xp = h.xp > 0 || G.vijanden.length > 0;
    return r;
  });
  ok('ontbrekend beeld: terugval op de getekende figuur', val.mis === true && val.sprite === false && val.portret[0] === false && val.portret[1] === true, val);
  await open();
  const zonder = await page.evaluate(async () => {
    for (const k of Object.keys(SPRITES)) delete SPRITES[k];
    localStorage.clear(); S = nieuwSave(); S.held = 'wolter'; begin('veldtocht', 0); G.pauze = true;
    const h = G.held; roepWave(); for (let i = 0; i < 900; i++) stap(1 / 30); teken();
    return { aanloop: heldAanloop(h), sprite: tekenHeldSprite(ctx, h, G.tijd), tijd: Math.round(G.tijd) };
  });
  ok('zonder manifest: oude gedrag (geen aanloop, getekende figuur)', zonder.aanloop === 0 && zonder.sprite === false, zonder);
  console.log(fouten.length ? 'PAGINAFOUTEN: ' + fouten.join(' | ') : 'geen paginafouten');
  await browser.close();
})();
