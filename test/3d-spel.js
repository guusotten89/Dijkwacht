// Schermafdrukken van de gerenderde helden in het spel. node 3d-spel.js <held> <zoom> <uit.png> [moment: aanval|kracht|loop|rust] [niveau-xp]
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const [held = 'wolter', zoom = '2.5', uit = '/home/claude/test/3d-spel.png', moment = 'aanval', xp = '0', klappen = '2'] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })).newPage();
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(500);
  const info = await page.evaluate(async ([held, zoom, moment, xp, klappen]) => {
    localStorage.clear(); S = nieuwSave(); S.sterren[4] = 3; S.sterren[10] = 2; S.held = held; S.helden = { [held]: +xp };
    begin('veldtocht', 6); G.pauze = true;
    const h = G.held, p = G.paden[0], q = puntOpPad(p, p.len * .45); h.x = h.hx = q.x; h.y = h.hy = q.y;
    for (let i = 0; i < 4; i++) tekenSprite(ctx, heldSprite(h), 'rust', 0, 0, 0, 1, 1);      // laad het beeld
    await new Promise(r => setTimeout(r, 400));
    roepWave();
    const r = { geladen: !!spriteBeeld(heldSprite(h)) };
    if (moment === 'loop') { stuurHeld(h, h.x + 160, h.y + 10); for (let i = 0; i < 12; i++) stap(1 / 60); }
    else {
      for (let i = 0; i < 4000 && !(h.vecht && G.vijanden.filter(e => !e.dood && Math.hypot(e.x - h.x, e.y - h.y) < 120).length >= 1); i++) stap(1 / 60);
      if (moment === 'kracht') { h.krachtCd = 0; r.kracht = heldKracht(h); for (let i = 0; i < 12; i++) stap(1 / 60); }
      else if (moment === 'aanval') { let n = 0; for (let i = 0; i < 2000; i++) { const voor = h.haalUit; stap(1 / 60); if (voor && !h.haalUit && ++n >= +klappen) break; } for (let i = 0; i < 2; i++) stap(1 / 60); }
    }
    G.cam.z = +zoom; G.cam.x = h.x - W / (2 * G.cam.z) + 14; G.cam.y = h.y - 24 - H / (2 * G.cam.z); klemCam();
    teken();
    r.anim = G.tijd - h.krachtT < 1 ? 'kracht' : h.loopt ? 'loop' : G.tijd - h.slagT < 1 ? 'aanval' : 'rust'; r.dt = +(G.tijd - h.slagT).toFixed(3); r.niv = h.niv; r.vijanden = G.vijanden.length; r.sx = Math.round((h.x - G.cam.x) * G.cam.z); r.sy = Math.round((h.y - G.cam.y) * G.cam.z);
    return r;
  }, [held, zoom, moment, xp, klappen]);
  console.log(JSON.stringify(info));
  await page.screenshot({ path: uit });
  await browser.close();
})();
