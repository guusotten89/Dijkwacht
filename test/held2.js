const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })).newPage();
  const fouten = []; page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const tikScherm = async (x, y) => { const r = await page.evaluate(() => { const b = canvas.getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height }; }); await page.mouse.click(r.l + x / 960 * r.w, r.t + y / 540 * r.h); await page.waitForTimeout(60); };
  // bouwmenu boven de heldknoppen: de knoppen wijken en de menuknop werkt
  const plek = await page.evaluate(() => { let p = null; for (const y of [400, 380, 360]) for (let i = 0; i < 24 && !p; i++) { startSpel('veldtocht', i); if (G.plekken.some(q => q.x < 300 && q.y > y)) { begin('veldtocht', i); p = G.plekken.find(q => q.x < 300 && q.y > y); } } G.goud[0] = 999; return p && { x: p.x, y: p.y, level: G.levelIdx + 1 }; });
  console.log('plek bij de knoppen', JSON.stringify(plek));
  await tikScherm(plek.x, plek.y);
  const m = await page.evaluate(() => ({ menu: !!G.menu, vrij: heldHudVrij(), kn: G.menu && G.menu.knoppen.map(k => [Math.round(k.x), Math.round(k.y), k.soort]) }));
  console.log('menu open', JSON.stringify(m));
  await page.waitForTimeout(200); await page.screenshot({ path: '/home/claude/test/held-menu.png' });
  const onder = m.kn.filter(k => k[1] > 450).sort((a, b) => b[0] - a[0])[0];
  await tikScherm(onder[0], onder[1]);
  console.log((await page.evaluate(() => G.torens.length === 1 && !G.heldKies) ? 'OK   ' : 'MIS  ') + 'menuknop boven de heldknop bouwt een toren');
  // gekozen held + tik op bouwplek opent het menu
  await page.evaluate(() => { G.menu = null; }); await tikScherm(195, 495); const vrijPlek = await page.evaluate(() => { const p = G.plekken.find(q => !q.toren && q.y < 380); return { x: p.x, y: p.y, kies: G.heldKies }; });
  await tikScherm(vrijPlek.x, vrijPlek.y);
  console.log((await page.evaluate(() => !!G.menu && !G.heldKies && !G.held.onderweg) && vrijPlek.kies ? 'OK   ' : 'MIS  ') + 'tik op bouwplek met gekozen held opent het bouwmenu');
  // ingezoomd: tik op de held kiest hem, tik op het veld stuurt hem
  const z = await page.evaluate(() => { begin('veldtocht', 3); G.menu = null; const h = G.held; zoomNaar(2, h.x, h.y); return { x: (h.x - G.cam.x) * G.cam.z, y: (h.y - 20 - G.cam.y) * G.cam.z, z: G.cam.z }; });
  await tikScherm(z.x, z.y); const k = await page.evaluate(() => G.heldKies);
  await tikScherm(z.x - 120, z.y - 60);
  console.log((k && await page.evaluate(() => G.held.onderweg && Math.hypot(G.held.hx - G.held.sx, G.held.hy - G.held.sy) > 30 && Math.hypot(G.held.hx - G.held.sx, G.held.hy - G.held.sy) < 90) ? 'OK   ' : 'MIS  ') + 'kiezen en sturen werkt ingezoomd');
  // water: bestemming in de rivier wordt naar het pad verlegd; vliegers en spoken worden niet geblokt, afstandsheld raakt vliegers
  const w = await page.evaluate(() => {
    S.sterren[4] = 1; S.held = 'ylva'; begin('veldtocht', 5); G.pauze = true; const h = G.held, r = {};
    const riv = G.wereld.rivier && G.wereld.rivier.pts[Math.floor(G.wereld.rivier.pts.length / 2)];
    if (riv) { stuurHeld(h, riv.x, riv.y); r.opPad = dichtstOpPad(h.hx, h.hy).afstand < 2; }
    const p = G.paden[0]; const q = puntOpPad(p, p.len * .5); stuurHeld(h, q.x, q.y); for (let i = 0; i < 300 && h.onderweg; i++) stap(.05);
    maakVijand('vl', 0, 3, null, p.len * .5 - 60); maakVijand('gh', 0, 3, null, p.len * .5 - 50);
    let blok = false, raakVl = false; const vl = G.vijanden.find(e => e.t === 'vl');
    for (let i = 0; i < 200; i++) { stap(.05); if (h.doel) blok = true; if (vl.hp < vl.max) raakVl = true; }
    r.blok = blok; r.raakVl = raakVl; S = nieuwSave(); return r;
  });
  console.log((w.opPad && !w.blok && w.raakVl ? 'OK   ' : 'MIS  ') + 'water, vliegers en spoken', JSON.stringify(w));
  await page.evaluate(() => { localStorage.clear(); });
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'geen paginafouten');
  await browser.close();
})();
