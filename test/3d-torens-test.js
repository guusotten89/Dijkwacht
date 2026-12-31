// Controle van de 3D-torens: elke stand toont het goede beeld, het schot valt op het raakbeeld, alle schutters schieten om de beurt, en de terugval werkt zonder map sprites.
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs'), { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  execSync('rm -rf /tmp/zonder && cp -r /home/claude/dijkwacht /tmp/zonder && rm -rf /tmp/zonder/sprites');
  for (const pad of ['/home/claude/dijkwacht', '/tmp/zonder']) {
    const p = await (await b.newContext({ viewport: { width: 960, height: 540 } })).newPage(), f = []; p.on('pageerror', e => f.push(e.message + (e.stack || '').split('\n').slice(1, 3).join('|'))); await p.route(/^https?:/, r => r.abort());
    await p.goto('file://' + pad + '/index.html'); await p.waitForTimeout(300);
    const r = await p.evaluate(async () => {
      const uit = { beelden: 0, stand: [], raak: [], schoten: {}, wie: {}, vector: 0 }, ids = Object.keys(SPRITES).filter(k => /^(gebouw|deel|toren)-/.test(k)); ids.forEach(spriteBeeld); await new Promise(z => setTimeout(z, 2000)); uit.beelden = ids.filter(k => spriteBeeld(k)).length + '/' + ids.length;
      const oudV = tekenTorenVector; tekenTorenVector = function () { uit.vector++; return oudV.apply(this, arguments); };
      const oud = maakVijand; maakVijand = (a, q, h, l, af) => oud(a, q, h * 60, l, af);
      for (const st of ['0', '1', '2', 'a', 'b', 'a5', 'b5']) {
        S = nieuwSave(); S.uitleg = 1; begin('veldtocht', 0); G.pauze = true; G.goud = [99999, 99999];
        G.plekken.forEach((q, i) => { bouw(q, TORENVOLGORDE[i % 4]); const t = q.toren; if (st.length > 1) { t.spec = st[0]; t.niv = 4; } else if (st > '9') { t.spec = st; t.niv = 3; } else t.niv = +st; });
        roepWave(); for (let i = 0; i < 2400 && !G.klaar; i++) { stap(1 / 60); if (i % 12 === 0) teken();
          for (const t of G.torens) { if (i === 1200) { const g = gebouwStand(t); if (g !== null && g !== st) uit.stand.push(t.soort + st + '->' + g); }
            if (t.soort === 'kazerne' || t.flits !== 1) continue; const id = torenvolkSprite(t), m = SPRITES[id], beeld = Math.floor((G.tijd - t.schotT) * m.anim.aanval[2] + 1e-6), k = t.soort + '-' + st; uit.schoten[k] = (uit.schoten[k] || 0) + 1; if (beeld !== Math.round(m.eens.aanval)) uit.raak.push(id + ' ' + beeld); (uit.wie[k] = uit.wie[k] || {})[t.wie || 0] = 1; } }
      }
      uit.stand = [...new Set(uit.stand)]; uit.raak = [...new Set(uit.raak)]; for (const k in uit.wie) uit.wie[k] = Object.keys(uit.wie[k]).length; return uit;
    });
    console.log(pad, JSON.stringify(r), f.length ? 'FOUTEN ' + [...new Set(f)].join('\n') : 'geen paginafouten');
  }
  await b.close();
})();
