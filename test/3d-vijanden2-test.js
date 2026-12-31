/* Controle: laadt het spel via file://, wacht tot de sheets van de tweede groep vijanden binnen zijn en tekent ze met tekenSprite (ook gespiegeld en op veldmaat).
     node 3d-vijanden2-test.js [uit.png] [zoom] */
const path = require('path'), { chromium } = require('/opt/npm-tools/node_modules/playwright');
const IDS = ['vij-sj', 'vij-sp', 'vij-spk', 'vij-ru', 'vij-gh', 'vij-sk', 'vij-ak', 'vij-b4', 'vij-b5', 'vij-b6', 'vij-b7'];
(async () => {
  const uit = process.argv[2] || path.join(__dirname, '3d-vijanden2-veld.png'), zoom = +(process.argv[3] || 3);
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1500, height: 1040 } }), fouten = [];
  page.on('pageerror', e => fouten.push(e.message)); page.on('console', m => { if (m.type() === 'error') fouten.push('console: ' + m.text()); });
  await page.goto('file://' + path.join(__dirname, '..', 'dijkwacht', 'index.html')); await page.waitForTimeout(800);
  const mist = await page.evaluate(ids => ids.filter(id => !spriteInfo(id)), IDS);
  if (mist.length) { console.log('NIET IN MANIFEST:', mist.join(' ')); await browser.close(); process.exit(1); }
  await page.evaluate(ids => Promise.all(ids.concat(['held-wolter-1']).map(id => new Promise((ok, mis) => { if (spriteBeeld(id)) return ok(); spriteStraks(id, ok); setTimeout(() => mis(new Error('sheet laadt niet: ' + id)), 8000); }))), IDS);
  const uitslag = await page.evaluate(([ids, zoom]) => {
    const c = document.createElement('canvas'); c.id = 'proefdoek'; c.width = 1500; c.height = 1040; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; document.body.append(c);
    const g = c.getContext('2d'), r = {};
    g.fillStyle = '#6fa04e'; g.fillRect(0, 0, 1500, 176 * zoom); g.fillStyle = '#e8eef4'; g.fillRect(0, 176 * zoom, 1500, 86 * zoom); g.fillStyle = '#4a4458'; g.fillRect(0, 262 * zoom, 1500, 1040);
    g.scale(zoom, zoom);
    const rij = (y0, lijst, welke, kijk = 1) => { let x = 30; for (const id of lijst) { const m = SPRITES[id], b = Math.max(24, m.cel * m.schaal * .56), namen = Object.keys(m.anim).filter(a => !welke || welke.includes(a)); r[id] = r[id] || {};
      for (const a of namen) { const n = m.anim[a][1], t = (a in (m.eens || {}) ? m.eens[a] : Math.floor(n / 3)) / m.anim[a][2] + 1e-3;
        g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(x + b / 2, y0 + 1, b * .2, b * .07, 0, 0, 7); g.fill();
        r[id][a] = tekenSprite(g, id, a, t, x + b / 2, y0, kijk, 1); x += b; } } };
    tekenSprite(g, 'held-wolter-1', 'rust', 0, 14, 62, 1, 1);
    rij(62, ['vij-sj', 'vij-sp', 'vij-spk', 'vij-ru', 'vij-gh', 'vij-sk', 'vij-ak'], ['loop', 'aanval']);
    rij(158, ['vij-b4', 'vij-b5', 'vij-b6', 'vij-b7'], ['loop', 'aanval']);
    rij(250, ['vij-sj', 'vij-sk', 'vij-b4', 'vij-b6', 'vij-b7'], ['extra', 'rust', 'herrijs']);
    rij(335, ['vij-gh', 'vij-sj', 'vij-sp', 'vij-spk', 'vij-ru', 'vij-sk', 'vij-ak', 'vij-b6'], ['loop'], -1);
    for (const id of ids) for (const a of Object.keys(SPRITES[id].anim)) { r[id] = r[id] || {}; if (r[id][a] === undefined) r[id][a] = tekenSprite(g, id, a, .1, -500, -500, 1, 1); r[id].lus = tekenSprite(g, id, 'loop', 1.234, -500, -500, 1, 1); }
    return r;
  }, [IDS, zoom]);
  await page.waitForTimeout(200);
  await (await page.$('#proefdoek')).screenshot({ path: uit });
  let goed = true; for (const id of IDS) { const mis = Object.entries(uitslag[id]).filter(([, v]) => v !== true).map(([k]) => k); if (mis.length) { goed = false; console.log(id, 'NIET GETEKEND:', mis.join(',')); } }
  console.log(goed ? 'alle ' + IDS.length + ' sheets geladen en getekend (' + IDS.map(id => id + ':' + Object.keys(uitslag[id]).filter(k => k !== 'lus').join('/')).join(' ') + ')' : 'FOUT');
  console.log(fouten.length ? 'PAGINAFOUTEN:\n' + fouten.join('\n') : 'geen paginafouten'); console.log(uit);
  await browser.close(); process.exit(goed && !fouten.length ? 0 : 1);
})();
