// Controle van de 50 padindelingen en de overzichtsplaat. Gebruik: node controle.js [bestand met PADEN]
const { chromium } = require('/opt/npm-tools/node_modules/playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await b.newPage({ viewport: { width: 1000, height: 700 } }); page.on('pageerror', e => console.log('PAGEERROR', e.message, e.stack.split('\n')[1])); await page.route(/^https?:/, r => r.abort());
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  const eigen = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : null;
  const { tekst, plaat, delen } = await page.evaluate(bron => {
    const PP = bron ? new Function(bron + ';return PADEN')() : PADEN, R = [], telBlik = {}, kaarten = []; let goed = 0;
    const WATER = { gras: '#4a9fd0', zee: '#3a8fc2', bos: '#3a8ea0', dorp: '#4a8fb0', jungle: '#3c8a78', ijs: '#a8d8f0', stad: '#4a88b8', vuur: '#ee5a1c' }, GROND = { gras: '#8cc458', zee: '#a6cc74', bos: '#4d9056', dorp: '#c4a850', jungle: '#4f8a5a', ijs: '#e4edf5', stad: '#b8a888', vuur: '#5a4f4c' };
    const monster = p => { const u = []; for (let d = 0; d <= p.len; d += 8) { const q = puntOpPad(p, d); q.d = d; u.push(q); } return u; };
    PP.forEach((P, i) => {
      const F = [], L = { naam: P.naam, thema: P.thema, palet: THEMAS[P.thema].palet, zaad: 101 + i * 17, wereld: { rivieren: P.rivieren, meren: P.meren, zeevlak: P.zeevlak }, paden: P.paden, openingen: P.openingen || [], plekken: P.plekken, blikvangers: P.blikvangers, plekkenXY: P.plekkenXY };
      if (P.vulkaan) L.wereld.vulkaan = P.vulkaan;
      const paden = P.paden.map(maakPad), w = maakWereld(L, paden), plekken = maakPlekken(paden, L.plekken, w.nat, L), blik = plaatsBlikvangers(L, paden, plekken, w.nat, w.openingen), S = paden.map(monster), op = k => L.openingen.find(o => o.pad === k);
      if (/[-~–—_]/.test(P.naam)) F.push('teken in naam');
      if (op(0)) F.push('pad 0 dicht');
      if (plekken.length !== P.plekken) F.push('plekken ' + plekken.length + '/' + P.plekken);
      plekken.forEach((q, k) => { if (!plekVrij(paden, w.nat, q.x, q.y)) F.push('plek fout ' + q.x + ',' + q.y); plekken.slice(k + 1).forEach(z => { if (Math.hypot(z.x - q.x, z.y - q.y) < 69) F.push('plekken te dicht ' + q.x + ',' + q.y); }); });
      const straal = [];
      paden.forEach((p, k) => {
        const o = op(k), s = S[k], len = Math.round(p.len); if (len < (o ? 500 : 1000) || len > 1700) F.push('pad ' + k + ' lengte ' + len);
        const a = p.pts[0], e = p.pts[p.pts.length - 1], buiten = q => q.x <= -25 || q.x >= 985 || q.y <= -25 || q.y >= 565; if (!buiten(e)) F.push('eind ' + k + ' in beeld'); if (!o && !buiten(a)) F.push('begin ' + k + ' in beeld'); if (o && (a.x < 30 || a.x > 930 || a.y < 75 || a.y > 510)) F.push('opening buiten beeld ' + a.x + ',' + a.y);
        let rm = 1e9, rx; for (let j = 3; j < s.length - 3; j++) { const A = s[j - 3], B = s[j], C = s[j + 3], ab = Math.hypot(A.x - B.x, A.y - B.y), bc = Math.hypot(B.x - C.x, B.y - C.y), ca = Math.hypot(A.x - C.x, A.y - C.y), op2 = Math.abs((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x)) * 2; const r = op2 < 1e-6 ? 1e9 : ab * bc * ca / op2; if (r < rm) { rm = r; rx = B; } } straal.push(Math.round(rm)); if (rm < 44) F.push('bocht pad ' + k + ' r ' + Math.round(rm) + ' bij ' + Math.round(rx.x) + ',' + Math.round(rx.y));
        for (const q of s) { const rand = q.d < 170 && !o || q.d > p.len - 170; if (q.y > 440 && q.x > -20 && q.x < 980 && (q.x < 330 || q.x > 760)) { F.push('pad ' + k + ' onder knop ' + Math.round(q.x) + ',' + Math.round(q.y)); break; } if (q.y < 60 && !rand) { F.push('pad ' + k + ' te hoog ' + Math.round(q.x) + ',' + Math.round(q.y)); break; } if (!rand && (q.x < 35 || q.x > 925)) { F.push('pad ' + k + ' te dicht op de rand'); break; } }
        // water
        w.rivieren && w.rivieren.forEach((v, vi) => { let binnen = null, n = 0; const uit = q => { n++; const l = q.d - binnen.d; let best = 1e9, ri = 0; v.pts.forEach((z, zi) => { const mx = (q.x + binnen.x) / 2, my = (q.y + binnen.y) / 2, dd = Math.hypot(z.x - mx, z.y - my); if (dd < best) { best = dd; ri = zi; } }); const A = v.pts[Math.max(0, ri - 2)], B = v.pts[Math.min(v.pts.length - 1, ri + 2)], h = Math.abs(((Math.atan2(B.y - A.y, B.x - A.x) - Math.atan2(q.y - binnen.y, q.x - binnen.x)) * 180 / Math.PI + 720) % 180), hk = Math.min(h, 180 - h); if (!(o && binnen.d < 9) && (hk < 55 || l > v.breed * 1.6)) F.push('pad ' + k + ' schuin over rivier ' + vi + ' hoek ' + Math.round(hk) + ' over ' + Math.round(l)); };
          let laatste; for (const q of s) { const nat = v.pts.some(z => Math.hypot(z.x - q.x, z.y - q.y) < v.breed / 2); if (nat && !binnen) binnen = q; if (!nat && binnen) { uit(q); binnen = null; } laatste = q; } if (n > 2) F.push('pad ' + k + ' kruist rivier ' + n + 'x');
          let langs = 0; for (const q of s) { const d = Math.min(...v.pts.map(z => Math.hypot(z.x - q.x, z.y - q.y))); langs = d < v.breed / 2 + 26 ? langs + 8 : 0; if (langs > 200) { F.push('pad ' + k + ' loopt langs rivier bij ' + Math.round(q.x) + ',' + Math.round(q.y)); break; } } });
        const w2 = { nat: (x, y, m) => (P.meren || []).some(([mx, my, rx, ry]) => ((x - mx) / (rx + m)) ** 2 + ((y - my) / (ry + m)) ** 2 < 1) }, zee = P.zeevlak ? new Path2D() : null; if (zee) { P.zeevlak.forEach((z, j) => j ? zee.lineTo(...z) : zee.moveTo(...z)); zee.closePath(); }
        const cx = document.createElement('canvas').getContext('2d'), inZee = (x, y, m) => zee && (cx.isPointInPath(zee, x, y) || (cx.lineWidth = 2 * m, cx.isPointInStroke(zee, x, y)));
        let droog = o && o.soort === 'boot' ? null : 0; for (const q of s) { const nat = inZee(q.x, q.y, 27) || w2.nat(q.x, q.y, 27); if (droog === null) { if (!nat) droog = q.d; continue; } if (nat) { F.push('pad ' + k + ' raakt water bij ' + Math.round(q.x) + ',' + Math.round(q.y)); break; } }
        if (o) { if (o.wave < 4) F.push('opening te vroeg'); const z = w.openingen.find(x => x.pad === k); if (z.eigen.len < 90) F.push('eigen stuk kort'); if (o.soort === 'boot') { if (!w.nat(a.x, a.y, 0)) F.push('boot ligt droog'); let d0 = 0; while (d0 < p.len && w.nat(puntOpPad(p, d0).x, puntOpPad(p, d0).y, 0)) d0 += 3; if (d0 > 60) F.push('boot ver uit de kant ' + d0); } else if (w.nat(a.x, a.y, 40)) F.push(o.soort + ' in het water');
          if (o.soort === 'grot' || o.soort === 'poort') { const q = puntOpPad(p, 30); if (q.dy < .7) F.push(o.soort + ' kijkt niet naar voren'); }
          paden.forEach((z, j) => { if (j === k) return; const af = Math.min(...S[j].map(q => Math.hypot(q.x - a.x, (q.y - (a.y - (o.soort === 'boot' ? 0 : 25)))))); if (af < 75) F.push(o.soort + ' te dicht op pad ' + j + ' (' + Math.round(af) + ')'); }); }
        const dek = (van, tot) => { const u = new Set(); for (let t = van; t < tot; t += 10) { const q = puntOpPad(p, t); plekken.forEach((z, n) => { if (Math.hypot(z.x - q.x, z.y - q.y) < 115) u.add(n); }); } return u.size; };
        const di = dek(30, 420), du = dek(p.len - 340, p.len - 30); if (di < 2) F.push('ingang ' + k + ' dek ' + di); if (du < 2) F.push('uitgang ' + k + ' dek ' + du);
      });
      // afstand: dichterbij dan 90 mag alleen vlak bij een samenloop of kruising
      let min = 1e9; const gem = new Set();
      for (let a = 0; a < S.length; a++) for (let c = a; c < S.length; c++) {
        const A = S[a], C = S[c], zelf = a === c, samenA = [], samenC = [];
        for (const q of A) for (const z of C) { if (zelf && Math.abs(q.d - z.d) < 260) continue; if (Math.hypot(q.x - z.x, q.y - z.y) < 6) { samenA.push(q.d); samenC.push(z.d); } }
        for (const q of A) { if (samenA.some(d => Math.abs(d - q.d) < 190)) continue; for (const z of C) { if (zelf && Math.abs(q.d - z.d) < 260 || samenC.some(d => Math.abs(d - z.d) < 190)) continue; const af = Math.hypot(q.x - z.x, q.y - z.y); if (q.x < 0 || q.x > 960 || q.y < 0 || q.y > 540) continue; if (af < min) min = af; if (af < 88) { const sl = a + '/' + c + '@' + Math.round(q.x / 80); if (!gem.has(sl)) { gem.add(sl); F.push('paden ' + a + '/' + c + ' ' + Math.round(af) + ' uiteen bij ' + Math.round(q.x) + ',' + Math.round(q.y)); } } } }
      }
      for (const bl of P.blikvangers) { const s = Array.isArray(bl) ? bl[0] : bl; telBlik[P.thema + ' ' + s] = (telBlik[P.thema + ' ' + s] || 0) + 1; const g = blik.find(z => z.soort === s), wil = THEMAS[P.thema].blik[s]; if (!wil) { F.push('onbekende blikvanger ' + s); continue; } if (!g) { F.push('GEEN PLEK ' + s); continue; }
        let m = 1e9; for (const p of paden) for (const q of p.pts) m = Math.min(m, Math.hypot(q.x - g.x, (q.y - g.y) * 1.35) - 24 - (q.y < g.y && Math.abs(q.x - g.x) < wil * .8 ? 22 : 0)); for (const q of plekken) m = Math.min(m, Math.hypot(q.x - g.x, (q.y - g.y) * 1.35) - 28); for (const o of w.openingen) m = Math.min(m, Math.hypot(o.x - g.x, o.y - 25 - g.y) - 62); for (const z of blik) if (z !== g) m = Math.min(m, Math.hypot(z.x - g.x, (z.y - g.y) * 1.35) - z.r); if (g.y > 425 && g.x < 325 || g.y > 425 && g.x > 770) F.push(s + ' achter de knoppen'); if (Array.isArray(bl)) g.r = Math.round(Math.min(wil, m)); if (m < wil * .7) F.push(s + ' krap ' + Math.round(m) + '/' + wil); if (w.nat(g.x, g.y, 0)) g.nat = 1; }
      const uniek = f => { const s = []; paden.forEach(p => { const q = f(p); if (!s.some(z => Math.hypot(z.x - q.x, z.y - q.y) < 30)) s.push(q); }); return s.length; };
      const water = [P.zeevlak && 'zee', P.rivieren && 'rivier' + (P.rivieren.length > 1 ? ' x' + P.rivieren.length : ''), P.meren && 'meer' + (P.meren.length > 1 ? ' x' + P.meren.length : '')].filter(Boolean).join('+') || 'geen';
      if (!F.length) goed++;
      R.push((i + 1) + ' ' + P.naam + ' [' + P.thema + '] in ' + uniek(p => p.pts[0]) + ' uit ' + uniek(p => p.pts[p.pts.length - 1]) + ' plekken ' + plekken.length + ' len ' + paden.map(p => Math.round(p.len)).join('/') + ' r ' + Math.min(...straal) + ' afstand ' + (min > 900 ? 'nvt' : Math.round(min)) + ' water ' + water + ' open ' + (L.openingen.map(o => o.soort + '@' + o.wave).join(' ') || 'geen') + ' blik ' + blik.map(z => z.soort + ' ' + z.x + ',' + z.y + ' r' + z.r + (z.nat ? ' (in water)' : '')).join('; ') + (F.length ? '\n     !! ' + [...new Set(F)].join('; ') : ''));
      kaarten.push({ P, paden, plekken, blik, w, fout: F.length, S });
    });
    // lijken er twee op elkaar? gemiddelde afstand tussen de padnetten, ook gespiegeld
    const net = kaarten.map(k => { const u = []; k.S.forEach(s => s.forEach((q, j) => { if (j % 3 === 0 && q.x > 0 && q.x < 960 && q.y > 0 && q.y < 540 && !u.some(z => Math.hypot(z[0] - q.x, z[1] - q.y) < 16)) u.push([q.x, q.y]); })); return u; }), lijk = [];
    const af = (A, B) => { const e = (X, Y) => X.reduce((t, q) => t + Math.min(80, Math.min(...Y.map(z => Math.hypot(z[0] - q[0], z[1] - q[1])))), 0) / X.length; return (e(A, B) + e(B, A)) / 2; };
    for (let a = 0; a < net.length; a++) for (let c = a + 1; c < net.length; c++) for (const [nm, f] of [['', q => q], ['gespiegeld lr', q => [960 - q[0], q[1]]], ['gespiegeld ob', q => [q[0], 500 - q[1]]], ['gedraaid', q => [960 - q[0], 500 - q[1]]]]) lijk.push([af(net[a], net[c].map(f)), a + 1, c + 1, nm]);
    lijk.sort((x, y) => x[0] - y[0]);
    // overzicht
    const teken = (lijst, kol, s) => { const c = document.createElement('canvas'), bb = 1220 * s, hh = 740 * s, m = 8, kop = 24; c.width = kol * (bb + m) + m; c.height = Math.ceil(lijst.length / kol) * (hh + m + kop) + m; const g = c.getContext('2d'); g.fillStyle = '#20242c'; g.fillRect(0, 0, c.width, c.height);
      lijst.forEach((k, i) => { const X = m + (i % kol) * (bb + m), Y = m + Math.floor(i / kol) * (hh + m + kop), nr = kaarten.indexOf(k) + 1; g.save(); g.fillStyle = k.fout ? '#ff9a8a' : '#fff'; g.font = '600 15px sans-serif'; g.fillText(nr + ' ' + k.P.naam, X + 2, Y + 17); g.beginPath(); g.rect(X, Y + kop, bb, hh); g.clip(); g.translate(X, Y + kop); g.scale(s, s); g.translate(130, 100); g.fillStyle = GROND[k.P.thema]; g.fillRect(-130, -100, 1220, 740); const wk = WATER[k.P.thema]; g.lineCap = g.lineJoin = 'round';
        if (k.P.zeevlak) { g.fillStyle = wk; g.strokeStyle = '#ecdca8'; g.lineWidth = 34; g.beginPath(); k.P.zeevlak.forEach((z, j) => j ? g.lineTo(...z) : g.moveTo(...z)); g.closePath(); g.stroke(); g.fill(); }
        for (const [x, y, rx, ry] of k.P.meren || []) { g.fillStyle = wk; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); }
        const lijn = pts => { g.beginPath(); pts.forEach((q, j) => j ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); };
        (k.w.rivieren || []).forEach(v => { g.strokeStyle = wk; g.lineWidth = v.breed; lijn(v.pts); });
        k.paden.forEach(p => { g.strokeStyle = 'rgba(70,45,20,.7)'; g.lineWidth = 52; lijn(p.pts); }); k.paden.forEach((p, j) => { g.strokeStyle = p.dicht ? '#d6a878' : '#ecd2a0'; g.lineWidth = 42; lijn(p.pts); });
        k.paden.forEach(p => { g.fillStyle = '#7a4a20'; for (let d = 60; d < p.len; d += 120) { const q = puntOpPad(p, d); g.save(); g.translate(q.x, q.y); g.rotate(Math.atan2(q.dy, q.dx)); g.beginPath(); g.moveTo(12, 0); g.lineTo(-8, 9); g.lineTo(-8, -9); g.fill(); g.restore(); } });
        for (const q of k.plekken) { g.fillStyle = '#777'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(q.x, q.y, 25, 18, 0, 0, 7); g.fill(); g.stroke(); }
        for (const z of k.blik) { g.fillStyle = 'rgba(190,60,200,.45)'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r / 1.35, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '700 26px sans-serif'; g.textAlign = 'center'; g.fillText(z.soort, z.x, z.y + 8); g.textAlign = 'left'; }
        for (const o of k.w.openingen) { g.fillStyle = '#e02828'; g.beginPath(); g.arc(o.x, o.y, 20, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 28px sans-serif'; g.fillText(o.soort + ' ' + o.wave, o.x + 24, o.y + 8); }
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.setLineDash([12, 10]); g.strokeRect(0, 0, 960, 540); g.fillStyle = 'rgba(20,30,70,.28)'; g.fillRect(0, 455, 325, 85); g.fillRect(765, 455, 195, 85); g.restore(); });
      return c.toDataURL('image/png'); };
    const delen = []; for (let i = 0; i < kaarten.length; i += 9) delen.push(teken(kaarten.slice(i, i + 9), 3, .5));
    return { tekst: R.join('\n') + '\nzonder opmerking: ' + goed + ' van ' + PP.length + '\nblikvangers: ' + JSON.stringify(telBlik) + '\nmeest op elkaar lijkend: ' + lijk.slice(0, 14).map(l => l[1] + '~' + l[2] + ' ' + Math.round(l[0]) + ' ' + l[3]).join(', '), plaat: teken(kaarten, 8, .24), delen };
  }, eigen);
  console.log(tekst); const zet = (n, d) => fs.writeFileSync(__dirname + '/' + n, Buffer.from(d.split(',')[1], 'base64')); zet('overzicht.png', plaat); delen.forEach((d, i) => zet('deel' + (i + 1) + '.png', d)); await b.close();
})();
