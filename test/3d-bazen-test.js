// Test van de gerenderde bazen: elke sheet laadt via file:// en tekenSprite tekent hem zonder paginafouten. Maakt ook een beeld op veldmaat.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 })).newPage();
  const fouten = []; page.on('pageerror', e => fouten.push(e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(500);
  const ids = ['vij-b0', 'vij-b1', 'vij-b2', 'vij-b3', 'vij-ko'];
  const r = await page.evaluate(async ids => {
    const uit = {}, cv = document.createElement('canvas'); cv.width = 1920; cv.height = 1080; cv.style.cssText = 'position:fixed;left:0;top:0;width:960px;height:540px;z-index:99999'; document.body.append(cv);
    const g = cv.getContext('2d'); g.scale(2, 2); g.fillStyle = '#6fa04e'; g.fillRect(0, 0, 960, 540);
    for (const id of ids) uit[id] = { manifest: !!SPRITES[id], eerst: tekenSprite(g, id, 'loop', 0, 100, 100, 1, 1) };
    for (let i = 0; i < 60; i++) { await new Promise(k => setTimeout(k, 100)); if (ids.every(id => spriteBeeld(id))) break; }
    g.fillRect(0, 0, 960, 540);
    ids.forEach((id, i) => {
      const u = uit[id], m = SPRITES[id]; u.geladen = !!spriteBeeld(id); u.breed = SPRITEBEELD[id] && SPRITEBEELD[id].img.naturalWidth;
      u.anim = {}; for (const a of Object.keys(m.anim)) u.anim[a] = tekenSprite(g, id, a, .3, -500, -500, i % 2 ? -1 : 1, 1);
      u.duur = +spriteDuur(id, 'aanval').toFixed(3); u.raak = +spriteRaak(id, 'aanval').toFixed(3);
      // veldmaat: boven op ware grootte (zoom 1), onder op zoom 3
      u.loop = tekenSprite(g, id, 'loop', .25, 70 + i * 95, 120, 1, 1); tekenSprite(g, id, 'aanval', spriteRaak(id, 'aanval'), 70 + i * 95, 230, -1, 1);
      g.save(); g.translate(0, 520); g.scale(3, 3); tekenSprite(g, id, i % 2 ? 'aanval' : 'loop', i % 2 ? spriteRaak(id, 'aanval') : .25, 35 + i * 62, 0, 1, 1); g.restore();
    });
    if (SPRITES['held-wolter-1']) { tekenSprite(g, 'held-wolter-1', 'rust', 0, 560, 120, 1, 1); await new Promise(k => setTimeout(k, 600)); tekenSprite(g, 'held-wolter-1', 'rust', 0, 560, 120, 1, 1); tekenSprite(g, 'held-wolter-1', 'rust', 0, 560, 230, -1, 1); }
    return uit;
  }, ids);
  let goed = fouten.length === 0;
  for (const id of ids) { const u = r[id], ok = u.manifest && u.geladen && u.loop === true && Object.values(u.anim).every(v => v === true) && u.breed > 0; goed = goed && ok; console.log((ok ? 'OK   ' : 'MIS  ') + id, JSON.stringify(u)); }
  console.log(fouten.length ? 'PAGINAFOUTEN: ' + fouten.join(' | ') : 'geen paginafouten');
  await page.screenshot({ path: '/home/claude/test/3d-bazen-veld.png' });
  await browser.close(); process.exit(goed ? 0 : 1);
})();
