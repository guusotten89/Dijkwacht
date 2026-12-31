const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }); const f = [];
  const p = await (await b.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1.5 })).newPage(); p.on('pageerror', e => f.push(e.message + (e.stack || '').split('\n')[1])); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(300);
  const opzet = async (keuze, soort, extra, naam) => {
    await p.evaluate(([keuze, soort]) => { S.sterren.fill(3); S.uitleg = 1; begin('veldtocht', 5); G.goud[0] = 1e5; roepWave(); const pl = G.plekken.slice().sort((a, b) => Math.abs(a.x - 480) - Math.abs(b.x - 480)); pl.slice(0, 4).forEach((q, i) => { const s = soort[i % soort.length]; bouw(q, s); verbeter(q); verbeter(q); specialiseer(q, keuze); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) koopKracht(q, k); }); window.P0 = pl[0]; for (const e of ['k', 'v', 'r', 'kev', 'v', 'k', 'v', 'tr']) for (let j = 0; j < 2; j++) maakVijand(e, 0, 3, null, 200 + Math.random() * 500); }, [keuze, soort]);
    await p.waitForTimeout(2500); await p.evaluate(extra); await p.waitForTimeout(150); await p.screenshot({ path: '/home/claude/test/kr-' + naam + '.png' });
  };
  await opzet('a', ['mortier', 'mortier', 'magie', 'kazerne'], 'void 0', '1'); await opzet('b', ['mortier', 'magie', 'boog', 'kazerne'], 'void 0', '2');
  await opzet('a', ['mortier', 'kazerne'], "P0.toren.kr = [1, 0, 3]; G.goud[0] = 155; openMenu(P0); G.menu.gekozen = G.menu.knoppen[0]", '3');
  console.log(f.length ? f.join('\n') : 'geen fouten'); await b.close();
})();
