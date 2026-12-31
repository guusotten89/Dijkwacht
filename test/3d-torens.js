// Schermafdruk van de 3D-torens in het spel.  node 3d-torens.js uit.png zoom opzet level [blok]   opzet: 'mix' of '<up>' ; toont alle standen door elkaar
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const [uit, zoom = '1', up = '0', level = '0', keuze = '', blok = ''] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }), f = [];
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: +zoom > 1 ? 1.6 : 1.6 })).newPage(); p.on('pageerror', e => f.push(e.message + (e.stack || '').split('\n').slice(1, 3).join('|')));
  await p.route(/^https?:/, r => r.abort()); if (blok) await p.route('**/sprites/**', r => r.abort());
  await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(400);
  const r = await p.evaluate(async ([zoom, up, level, keuze]) => {
    S = nieuwSave(); S.sterren.fill(3); S.uitleg = 1; for (const sp of alleSporen()) if (sp.max === STAPPEN) S.up[sp.id] = +up;
    begin('veldtocht', +level); G.pauze = true; G.goud = [99999, 99999]; const lijst = keuze.split(',').filter(Boolean); const st = ['0', '1', '2', 'a', 'b', 'a5', 'b5'];
    let pl = G.plekken.slice(); if (+zoom > 1) { let best = null; for (const q of pl) { const d = pl.slice().sort((a, c) => Math.hypot((a.x - q.x) * .6, a.y - q.y) - Math.hypot((c.x - q.x) * .6, c.y - q.y)).slice(0, lijst.length || 4), sp = Math.max(...d.map(a => Math.hypot((a.x - q.x) * .6, a.y - q.y))); if (!best || sp < best.sp) best = { sp, d }; } pl = best.d; }
    pl.forEach((q, i) => { const [soort, s] = lijst.length ? (lijst[i % lijst.length]).split('-') : [TORENVOLGORDE[i % 4], st[(i * 3 + (i / 4 | 0)) % 7]]; bouw(q, soort); const t = q.toren; if (!t) return; if (s.length > 1) { t.spec = s[0]; t.niv = 4; } else if (s === 'a' || s === 'b') { t.spec = s; t.niv = 3; } else t.niv = +s; });
    for (const k in SPRITES) if (/^(gebouw|deel|toren)-/.test(k)) spriteBeeld(k); await new Promise(z => setTimeout(z, 2500));
    const oud = maakVijand; maakVijand = (a, q, h, l, af) => oud(a, q, h * 40, l, af); roepWave(); for (let i = 0; i < 1500; i++) { stap(1 / 60); if (i > 700 && G.torens.some(t => t.soort === 'mortier' ? t.flits > .6 : false) && G.torens.filter(t => t.soort !== 'mortier' && t.schotT != null && G.tijd - t.schotT < .4 && G.tijd > t.schotT).length > 1) break; } maakVijand = oud;
    if (+zoom > 1) { const xs = pl.map(q => q.x), ys = pl.map(q => q.y); G.cam.z = +zoom; G.cam.x = (Math.min(...xs) + Math.max(...xs)) / 2 - W / (2 * +zoom); G.cam.y = (Math.min(...ys) + Math.max(...ys)) / 2 - 34 - H / (2 * +zoom); klemCam(); }
    for (let i = 0; i < 12; i++) { stap(1 / 60); teken(); } const t0 = performance.now(); for (let i = 0; i < 20; i++) teken(); return { n: G.torens.length, ms: ((performance.now() - t0) / 20).toFixed(1), standen: G.torens.map(t => t.soort + '-' + gebouwStand(t)).join(' ') };
  }, [zoom, up, level, keuze]);
  await p.screenshot({ path: uit }); console.log(JSON.stringify(r)); console.log(f.length ? 'FOUTEN ' + [...new Set(f)].join('\n') : 'geen fouten'); await b.close();
})();
