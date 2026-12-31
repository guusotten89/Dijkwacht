const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }); const f = [];
  const doe = async (w, h, naam, js, wacht) => { const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1.5 })).newPage(); p.on('pageerror', e => f.push(naam + ' ' + e.message + (e.stack || '').split('\n')[1])); await p.route(/^https?:/, r => r.abort()); await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(300);
    await p.evaluate(() => { S.kronen = 300; S.sterren = [3, 3, 2, 3, 2, 1].concat(new Array(18).fill(0)); S.up = { boogSchade: 7, boogBereik: 3 }; S.uitleg = 1; S.vrij = { 'boog-a': 1, 'boog-a-0': 2, 'boog-a-1': 1 }; }); await p.evaluate(js); await p.waitForTimeout(wacht || 900); await p.screenshot({ path: '/home/claude/test/u5-' + naam + '.png' }); await p.close(); };
  await doe(390, 844, 'w1', "naar('werkplaats'); document.querySelector('.wegen').scrollIntoView()"); await doe(1180, 820, 'w2', "naar('werkplaats'); document.querySelector('.wegen').scrollIntoView({block:'end'})");
  const spel = (l, extra) => "S.sterren.fill(3); begin('veldtocht', " + l + "); G.goud[0] = 9000; G.uitleg = null;" + extra;
  await doe(960, 540, 'p1', spel(0, ''), 1500); await doe(960, 540, 'p2', spel(11, ''), 1500); await doe(960, 540, 'p3', spel(23, ''), 1500);
  await doe(960, 540, 'm1', spel(3, "const p = G.plekken[4]; bouw(p, 'boog'); verbeter(p); verbeter(p); openMenu(p);"), 1500);
  await doe(960, 540, 'm2', spel(3, "const p = G.plekken[4]; bouw(p, 'boog'); verbeter(p); verbeter(p); specialiseer(p, 'a'); koopKracht(p, 0); openMenu(p); G.menu.gekozen = G.menu.knoppen[2];"), 1500);
  await doe(960, 540, 'm3', spel(3, "const p = G.plekken[4]; bouw(p, 'boog'); verbeter(p); verbeter(p); S.vrij['boog-a-2'] = 1; S.vrij['boog-a-top'] = 1; specialiseer(p, 'a'); for (const i of [0, 1, 2]) koopKracht(p, i); openMenu(p); G.menu.gekozen = G.menu.knoppen[3];"), 1500);
  console.log(f.length ? f.join('\n') : 'geen fouten'); await b.close();
})();
