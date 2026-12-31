function vulWereld(w, paden, plekken) {
  const r = w.r, cfg = w.cfg, bio = w.bio, pal = w.L.palet;
  const padVrij = (x, y, m, kruin) => {
    for (const p of paden) for (const q of p.pts) { const dx = q.x - x, dy = q.y - y; if (dx * dx + dy * dy < m * m) return false; if (kruin && Math.abs(dx) < m * .75 && dy < 0 && dy > -kruin) return false; }
    return true;
  };
  const plekVrij = (x, y, m, kruin) => {
    for (const q of plekken) { const dx = q.x - x, dy = q.y - y; if (dx * dx + dy * dy < m * m) return false; if (kruin && Math.abs(dx) < 36 && dy < 0 && dy > -kruin - 12) return false; }
    return true;
  };
  const vastVrij = (x, y, m) => !w.vast.some(v => (v.x - x) ** 2 + (v.y - y) ** 2 < (v.r + m) ** 2);
  const zoek = (test, x0, x1, y0, y1) => { for (let i = 0; i < 400; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0); if (test(x, y)) return { x, y }; } return null; };
  const droog = (x, y, pad, plek, vast) => padVrij(x, y, pad) && plekVrij(x, y, plek) && !w.nat(x, y, 16) && vastVrij(x, y, vast) && !w.opTerras(x, y, vast + 6);
  const reserveer = (o, straal) => { w.vast.push({ x: o.x, y: o.y, r: straal }); return o; };

  if (cfg.vulkaan) {
    const q = Array.isArray(cfg.vulkaan) ? { x: cfg.vulkaan[0], y: cfg.vulkaan[1] } : zoek((x, y) => padVrij(x, y - 34, 112) && plekVrij(x, y - 34, 108) && !w.nat(x, y - 20, 70), 130, W - 130, 200, H - 110);
    if (q) { w.vulkaan = { x: q.x, y: q.y, tikken: 0, cd: 0, gloed: 0 }; w.vast.push({ x: q.x, y: q.y - 34, r: 84 }); }
  }
  for (let i = 0; i < (cfg.poelen || 0); i++) {
    const q = zoek((x, y) => padVrij(x, y, 78) && plekVrij(x, y, 74) && vastVrij(x, y, 30), 70, W - 70, 110, H - 80);
    if (q) { const p = { x: q.x, y: q.y, rx: 34 + r() * 20, ry: 17 + r() * 8 }; w.poelen.push(p); w.vast.push({ x: p.x, y: p.y, r: p.rx + 4 }); }
  }
  maakTerras(w, padVrij, plekVrij, vastVrij);
  if (cfg.kanon) { const q = zoek((x, y) => droog(x, y, 64, 64, 20), 90, W - 90, 120, H - 110); if (q) w.kanon = reserveer({ x: q.x, y: q.y, cd: 0, hoek: -.5, flits: 0 }, 40); }
  if (cfg.trol) {
    uit: for (const f of [.5, .4, .62, .3, .72, .2]) for (const z of [1, -1]) {
      const p = paden[0], q = puntOpPad(p, p.len * f), x = q.x - q.dy * 76 * z, y = q.y + q.dx * 76 * z;
      if (x > 70 && x < W - 70 && y > 120 && y < H - 80 && droog(x, y, 54, 60, 16)) { w.trol = reserveer({ x, y, staat: 'slaap', tikken: 0, t: 0, cd: 0 }, 38); break uit; }
    }
  }
  if (cfg.molen) { const q = zoek((x, y) => droog(x, y, 84, 78, 24), 120, W - 120, 170, H - 150); if (q) w.molen = reserveer({ x: q.x, y: q.y, hoek: .5, snel: .5 }, 46); }
  if (cfg.zee) { const q = zoek((x, y) => padVrij(x, y, 64, 70) && plekVrij(x, y, 60, 70) && !w.opTerras(x, y, 30), 240, 720, 470, 472); if (q) { q.y = w.zeeY(q.x) - 8; w.vuurtoren = reserveer({ x: q.x, y: q.y }, 34); w.props.push({ x: q.x, y: q.y, soort: 'vuurtoren', m: 1 }); } }
  if (L_is(w, 'woud') || (L_is(w, 'grot') && cfg.trol)) { const q = zoek((x, y) => droog(x, y, 62, 70, 24) && padVrij(x, y, 62, 80), 110, W - 110, 170, H - 90); if (q) { reserveer(q, 44); w.props.push({ x: q.x, y: q.y, soort: 'zwamhuis', m: 1 }); w.lichten.push({ x: q.x, y: q.y - 24, kleur: '#ffe27a', s: 46 }); } }
  for (let i = 0; i < (cfg.ruines || 0); i++) {
    const q = zoek((x, y) => droog(x, y, 56, 58, 22) && padVrij(x, y, 56, 60) && plekVrij(x, y, 58, 56), 60, W - 60, 120, H - 60);
    if (q) { reserveer(q, 32); w.props.push({ x: q.x, y: q.y, soort: 'ruine', m: 1, k: i % 3 }); if (i < 3) w.kraaien.push({ hx: q.x + (i % 3 === 2 ? 0 : -14), hy: q.y - (i % 3 === 2 ? 38 : 50), x: 0, y: 0, vlucht: 0, fase: i * 2 }); }
  }
  if (w.poelen.length) w.props.push({ x: w.poelen[0].x + 6, y: w.poelen[0].y + 4, soort: 'wrak', m: 1 });
  for (let i = 0; i < (cfg.schapen || 0); i++) {
    const q = zoek((x, y) => droog(x, y, 46, 48, 14) && !w.opTerras(x, y, 34) && w.ruis(x, y) < bio.dicht, 50, W - 50, 110, H - 70);
    if (q) w.dieren.push(reserveer({ soort: 'schaap', x: q.x, y: q.y, hx: q.x, hy: q.y, dx: q.x, dy: q.y, t: r() * 4, tikken: 0, goud: false, sprong: 0, kijk: 1 }, 26));
  }
  const oevers = [];
  if (w.rivier) for (let i = 6; i < w.rivier.pts.length - 6; i += 3) { const a = w.rivier.pts[i], b = w.rivier.pts[i + 1], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; for (const z of [1, -1]) oevers.push({ x: a.x - (b.y - a.y) / l * 27 * z, y: a.y + (b.x - a.x) / l * 27 * z }); }
  if (cfg.zee) for (let x = 210; x < 760; x += 40) oevers.push({ x, y: w.zeeY(x) - 12 });
  for (const p of w.poelen) { oevers.push({ x: p.x + p.rx + 9, y: p.y + 2 }, { x: p.x - p.rx - 9, y: p.y + 2 }); }
  w.oevers = oevers.filter(o => o.x > 40 && o.x < W - 40 && o.y > 100 && o.y < H - 40 && padVrij(o.x, o.y, 40) && plekVrij(o.x, o.y, 44) && vastVrij(o.x, o.y, 4));
  if (cfg.kikker && w.oevers.length) { const o = w.oevers[Math.floor(r() * w.oevers.length)]; w.kikker = reserveer({ x: o.x, y: o.y, vx: o.x, vy: o.y, tikken: 0, prins: false, sprong: 0 }, 16); }
  { const q = zoek((x, y) => droog(x, y, 50, 54, 16) && padVrij(x, y, 50, 40), 60, W - 60, 120, H - 70); if (q) w.kabouter = reserveer({ x: q.x, y: q.y, t: 9 + r() * 8, zicht: 0, weg: false }, 24); }
  if (cfg.zee) { w.boten.push({ soort: 'zeil', x: -90, y: 524, v: 15, kist: true }, { soort: 'roei', x: W + 120, y: 513, v: -8, kist: true }); }
  if (cfg.boten === 'rivier' && w.rivier) w.boten.push({ soort: 'roei', pad: w.rivier.pad, afst: 0, v: 13, kist: true, x: 0, y: 0 });

  for (const p of paden) {                               // poorttorens bij de uitgang, rotsen bij de ingang
    const b = puntOpPad(p, p.len - 56), a = puntOpPad(p, 40);
    for (const z of [1, -1]) {
      const tx = b.x - b.dy * 40 * z, ty = b.y + b.dx * 40 * z;
      if (!w.props.some(o => o.soort === 'poorttoren' && Math.hypot(o.x - tx, o.y - ty) < 30)) { w.props.push({ x: tx, y: ty, soort: 'poorttoren', m: 1 }); w.vast.push({ x: tx, y: ty, r: 24 }); }
      const rx = a.x - a.dy * 40 * z, ry = a.y + a.dx * 40 * z;
      w.props.push({ x: rx, y: ry, soort: 'rots', m: 1.5, k: 0 }); w.vast.push({ x: rx, y: ry, r: 22 });
    }
  }
  strooiDecor(w, paden, plekken, { r, zoek, padVrij, plekVrij, vastVrij });
  for (let gy = 64; gy < H + 26; gy += 19) for (let gx = -8; gx < W + 12; gx += 21) {      // dicht bos, open weides
    const x = gx + (r() - .5) * 16, y = gy + (r() - .5) * 12, n = w.ruis(x, y), bos = n > bio.dicht;
    if (!bos && r() > .07) continue;
    if (bos && r() > ((L_is(w, 'as') || bio.kaal) ? .5 : .86)) continue;
    if (!padVrij(x, y, 45, 66) || !plekVrij(x, y, 48, 60) || w.nat(x, y, cfg.zee ? 26 : 13) || !vastVrij(x, y, 8)) continue;
    let py = y;
    if (w.opTerras(x, y, -4)) py = y - w.terrasH; else if (w.opTerras(x, y - w.terrasH, 3)) continue;      // op het terras staan dingen hoger; niets op de rotswand
    let soort = 'struik';
    if (bos) { let t = r(); for (const [s, kans] of bio.mix) { if (t < kans) { soort = s; break; } t -= kans; } }
    else if (r() < .35) soort = 'rots';
    w.props.push({ x, y: py, soort, m: (bos ? .82 : .7) + r() * .5, k: Math.floor(r() * bio.bos.length), v: Math.floor(r() * 3) });
  }
  for (let i = 0; i < (bio.zweef === 'sneeuw' ? 60 : 30); i++) w.zweef.push({ x: r() * W, y: 60 + r() * (H - 80), f: r() * TAU, s: .6 + r() * .8, k: Math.floor(r() * 3) });
  if (!L_is(w, 'as') && !bio.mist) for (let i = 0; i < 2; i++) w.wolk.push({ x: r() * W, y: 120 + r() * 300, rx: 150 + r() * 90, v: 7 + r() * 5 });
  strooiLeven(w, paden, { r, zoek, droog });
  w.props.sort((a, b) => a.y - b.y);
}
function L_is(w, palet) { return w.L.palet === palet; }

/* Terrassen: verhoogde stukken land met een rotswand aan de zuidkant. Nooit bij pad, bouwplaats of water. */
function maakTerras(w, padVrij, plekVrij, vastVrij) {
  const S = 13, ruis = maakRuis(w.L.zaad * 7 + 31), drempel = w.bio.terras || .6, cel = new Map(), sl = (i, j) => i * 1000 + j;
  for (let j = 7; j * S < H - 44; j++) for (let i = 1; i * S < W; i++) {
    const x = i * S, y = j * S;
    if (ruis(x, y) > drempel && padVrij(x, y, 72) && plekVrij(x, y, 70) && !w.nat(x, y, 36) && vastVrij(x, y, 22) && !(y > 425 && (x < 215 || x > 755))) cel.set(sl(i, j), { i, j, x, y });
  }
  for (let ronde = 0; ronde < 2; ronde++) {
    const weg = [];
    for (const c of cel.values()) { let n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && cel.has(sl(c.i + a, c.j + b))) n++; if (n < 5) weg.push(sl(c.i, c.j)); }
    for (const k of weg) cel.delete(k);
  }
  const gezien = new Set();
  for (const c of [...cel.values()]) {                   // te kleine eilandjes weg
    const k0 = sl(c.i, c.j); if (gezien.has(k0) || !cel.has(k0)) continue;
    const groep = [c], rij = [c]; gezien.add(k0);
    while (rij.length) { const q = rij.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = sl(q.i + a, q.j + b); if (cel.has(k) && !gezien.has(k)) { gezien.add(k); const n = cel.get(k); groep.push(n); rij.push(n); } } }
    if (groep.length < 16) for (const q of groep) cel.delete(sl(q.i, q.j));
  }
  w.terras = [...cel.values()].map(c => ({ x: c.x + (w.r() - .5) * 3, y: c.y + (w.r() - .5) * 3, r: 10.5 + w.r() * 2.5, zuid: !cel.has(sl(c.i, c.j + 1)) }));
  w.terrasH = w.bio.terrasH || 11;
  w.opTerras = (x, y, m) => { m = m || 0; for (const c of w.terras) { const d = c.r + m; if (d > 0 && (c.x - x) ** 2 + (c.y - y) ** 2 < d * d) return true; } return false; };
}

/* Blikvangers en klein decor per gebied. Alles statisch: het komt in de voorgerenderde achtergrond. */
function strooiDecor(w, paden, plekken, h) {
  const r = h.r, cfg = w.cfg, pal = w.L.palet, v6 = () => Math.floor(r() * 6);
  const hud = (x, y) => y < 98 || (y > 432 && (x < 205 || x > 765));
  const vrijVoor = (x, y, br, hg) => !hud(x, y) && h.padVrij(x, y, 29 + br, hg) && h.plekVrij(x, y, 38 + br, hg) && !w.nat(x, y, br + 8) && h.vastVrij(x, y, br + 2) && !w.opTerras(x, y, br + 6);
  const zet = (soort, br, hg, o, test) => {
    const q = h.zoek((x, y) => vrijVoor(x, y, br, hg) && (!test || test(x, y)), 50, W - 50, 104, H - 56); if (!q) return null;
    const p = Object.assign({ x: q.x, y: q.y, soort, m: 1, v: v6() }, o); w.props.push(p); w.vast.push({ x: q.x, y: q.y, r: br }); return p;
  };
  const erbij = (c, dx, dy, soort, o) => { const p = Object.assign({ x: c.x + dx, y: c.y + dy, soort, m: 1, v: v6() }, o); w.props.push(p); return p; };
  const langsPad = (soort, br, hg, o) => {
    for (let i = 0; i < 70; i++) {
      const p = paden[Math.floor(r() * paden.length)], q = puntOpPad(p, 70 + r() * Math.max(10, p.len - 150)), z = r() < .5 ? 1 : -1, off = 29 + br, x = q.x - q.dy * off * z, y = q.y + q.dx * off * z;
      if (x < 40 || x > W - 40 || y > H - 50 || hud(x, y)) continue;
      if (!h.padVrij(x, y, 26 + br, hg) || !h.plekVrij(x, y, 36 + br, hg) || w.nat(x, y, br + 8) || !h.vastVrij(x, y, br + 3) || w.opTerras(x, y, br + 4)) continue;
      const pr = Object.assign({ x, y, soort, m: 1, v: v6() }, o); w.props.push(pr); w.vast.push({ x, y, r: br + 3 }); return pr;
    }
    return null;
  };
  const licht = (x, y, kleur, s) => w.lichten.push({ x, y, kleur, s, f: r() * TAU });
  const tik = (o, soort, dy, straal) => w.tikbaar.push({ o, soort, x: o.x, y: o.y + dy, r: straal });
  const kamp = tentKleur => {
    const c = zet('kampvuur', 38, 40); if (!c) return null;
    w.vuren.push({ x: c.x, y: c.y, m: 1, fel: 0 }); erbij(c, -27, -9, 'tent', { kleur: tentKleur }); erbij(c, 25, 6, 'stam', { m: .8 }); if (r() < .6) erbij(c, 23, -17, 'ton', { m: .85 });
    return c;
  };
  const lantaarns = (n, kleur, s) => { for (let i = 0; i < n; i++) { const l = langsPad('lantaarn', 6, 30, { kleur }); if (l) licht(l.x + 8, l.y - 21, kleur, s); } };

  if (pal === 'weide' || pal === 'avond') {
    const hut = zet('hut', 38, 60, { licht: pal === 'avond' });
    if (hut) { w.rokers.push({ x: hut.x + 13, y: hut.y - 58 }); erbij(hut, 31, 6, 'hek', { n: 3 }); erbij(hut, -37, 5, 'ton', { m: .85 }); if (pal === 'avond') licht(hut.x, hut.y - 12, '#ffd27a', 54); }
    const put = zet('put', 18, 46); if (put) tik(put, 'put', -16, 20);
    for (let i = 0; i < 3; i++) zet('hooiberg', 19, 30, null, (x, y) => w.ruis(x, y) < w.bio.dicht + .05);
    langsPad('wegwijzer', 9, 32); langsPad('kar', 23, 30);
    if (!cfg.zee || r() < .5) kamp();
    for (let i = 0; i < 2; i++) { zet('stronk', 11, 14); zet('stam', 19, 12); }
    for (const d of w.dieren.slice(0, 2)) { const hx = d.hx - 26, hy = d.hy - 24; if (vrijVoor(hx + 26, hy, 26, 14)) { w.props.push({ x: hx, y: hy, soort: 'hek', m: 1, n: 5, v: 0 }); w.vast.push({ x: hx + 26, y: hy, r: 26 }); } }
    if (pal === 'avond') lantaarns(6, '#ffd27a', 44);
  }
  if (cfg.zee) {                                         // vissersgerei op het strand
    const strand = (br, soort, dy, o) => { const q = h.zoek((x, y) => h.padVrij(x, 470, 46 + br) && h.vastVrij(x, w.zeeY(x) - 10, br + 4), 225, 740, 0, 1); if (!q) return null; const p = Object.assign({ x: q.x, y: w.zeeY(q.x) + dy, soort, m: 1, v: v6() }, o); w.props.push(p); w.vast.push({ x: p.x, y: w.zeeY(q.x) - 10, r: br }); return p; };
    strand(26, 'steiger', -9, { lang: 22 });
    strand(20, 'netrek', -12); strand(18, 'sloep', -9); strand(18, 'sloep', -11); strand(14, 'ton', -13, { m: .8 });
  }
  if (pal === 'woud') {
    const c = zet('runen', 46, 40);
    if (c) { c.y -= 15; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .4; erbij(c, Math.cos(a) * 31, 15 + Math.sin(a) * 14, 'menhir', { v: i, m: .8 + (i % 2) * .15, kleur: '#9ff0ff' }); } licht(c.x, c.y + 13, '#9ff0ff', 52); tik(c, 'runen', 15, 24); }
    const u = zet('uilboom', 27, 72); if (u) tik(u, 'uil', -22, 17);
    for (let i = 0; i < 3; i++) { zet('stronk', 11, 14); zet('stam', 19, 12); }
    lantaarns(4, '#bff3d0', 46); kamp('#5f86b8'); langsPad('wegwijzer', 9, 32);
  }
  if (pal === 'sneeuw') {
    const q = h.zoek((x, y) => vrijVoor(x, y, 56, 0), 90, W - 90, 130, H - 90);
    if (q) { w.ijsmeer = { x: q.x, y: q.y, rx: 44 + r() * 12, ry: 20 + r() * 5 }; w.vast.push({ x: q.x, y: q.y, r: w.ijsmeer.rx + 5 }); }
    for (let i = 0; i < 7; i++) zet('ijskristal', 12, 28);
    const pop = zet('sneeuwpop', 13, 44); if (pop) tik(pop, 'sneeuwpop', -20, 18);
    zet('iglo', 25, 24); kamp('#c96a4a'); zet('stam', 19, 12); zet('stronk', 11, 14); langsPad('wegwijzer', 9, 32);
  }
  if (pal === 'grot') {
    const m = zet('mijningang', 46, 54, null, (x, y) => vrijVoor(x + 44, y + 16, 26, 0));
    if (m) { w.vast.push({ x: m.x + 44, y: m.y + 16, r: 30 }); erbij(m, 42, 15, 'rails', { lang: 62, dy: .26 }); const kar = erbij(m, 52, 18, 'mijnkar', { v: 1 }); tik(kar, 'mijnkar', -8, 16); licht(m.x + 9, m.y - 16, '#ffd27a', 60); }
    lantaarns(7, '#ffd27a', 66);
    for (let i = 0; i < 3; i++) zet('ertshoop', 16, 22);
    for (let i = 0; i < 2; i++) zet('ton', 15, 20);
    kamp('#8a6a4a');
  }
  if (pal === 'steppe') {
    const c = zet('kampvuur', 56, 48);
    if (c) { w.vuren.push({ x: c.x, y: c.y, m: 1, fel: 0 }); erbij(c, -35, -11, 'yurt', { v: 0 }); erbij(c, 35, -5, 'yurt', { v: 1, m: .86 }); erbij(c, 2, -30, 'vaandel', { v: 0 }); erbij(c, 14, 15, 'ton', { m: .8 }); }
    for (let i = 0; i < 4; i++) langsPad('vaandel', 6, 44, { v: i });
    zet('ribben', 28, 22); zet('totem', 12, 44); zet('totem', 12, 44); langsPad('kar', 23, 30);
    const put = zet('put', 18, 46); if (put) tik(put, 'put', -16, 20);
    for (let i = 0; i < 2; i++) zet('hooiberg', 19, 30);
  }
  if (pal === 'moeras') {
    const hut = zet('paalhut', 31, 60); if (hut) { licht(hut.x + 22, hut.y - 28, '#bfe86a', 44); w.rokers.push({ x: hut.x - 6, y: hut.y - 55 }); }
    for (let i = 0; i < 3; i++) zet('vlonder', 24, 0, { n: 6, dy: (r() - .5) * .5 });
    lantaarns(5, '#bfe86a', 48);
    for (let i = 0; i < 3; i++) zet('graf', 10, 20);
    zet('stam', 19, 12); zet('stronk', 11, 14); zet('stronk', 11, 14);
  }
  if (pal === 'herfst') {
    const c = zet('graf', 44, 26, { v: 0 });
    if (c) { for (const [dx, dy, v] of [[-24, -7, 1], [-9, -11, 2], [9, -9, 4], [25, -3, 3], [-16, 10, 5], [17, 12, 1]]) erbij(c, dx, dy, 'graf', { v }); erbij(c, -38, -20, 'hek', { n: 7, ijzer: true }); }
    for (let i = 0; i < 2; i++) { zet('beeld', 19, 48); zet('zuil', 23, 14); zet('pompoen', 14, 12); }
    const vv = zet('vogelverschrikker', 15, 46); if (vv) tik(vv, 'verschrikker', -22, 18);
    langsPad('kar', 23, 30); zet('stam', 19, 12); zet('hooiberg', 19, 30); langsPad('wegwijzer', 9, 32);
  }
  if (pal === 'as') {
    for (let i = 0; i < 3; i++) { const o = zet('obelisk', 13, 54); if (o) licht(o.x, o.y - 22, '#ff7a2a', 40); }
    const s = zet('schedel', 27, 44); if (s) tik(s, 'schedel', -12, 22);
    for (let i = 0; i < 3; i++) { const p = zet('lavapoel', 27, 0, { rx: 14 + r() * 8, ry: 6 + r() * 3 }); if (p) { licht(p.x, p.y, '#ff7a2a', 50); for (let k = 0; k < 2; k++) w.bellen.push({ x: p.x + (r() - .5) * p.rx, y: p.y + (r() - .5) * p.ry * .8, f: r(), s: .3 + r() * .3, lava: true }); } }
    for (let i = 0; i < 2; i++) zet('ribben', 28, 22);
  }
  if (w.rivier && pal !== 'as' && pal !== 'sneeuw' && pal !== 'grot') for (const o of w.oevers) {       // riet langs het water
    if (r() < .34 && !(w.kikker && Math.hypot(o.x - w.kikker.x, o.y - w.kikker.y) < 20) && !hud(o.x, o.y) && !w.nat(o.x, o.y, 3)) w.props.push({ x: o.x, y: o.y, soort: 'riet', m: .9 + r() * .3, v: v6() });
  }
}

/* Levende details: beestjes, meeuwen, eenden, glinsteringen en bellen. */
function strooiLeven(w, paden, h) {
  const r = h.r, pal = w.L.palet, cfg = w.cfg;
  const haas = { weide: 2, avond: 2, woud: 3, herfst: 2, sneeuw: 2, steppe: 2 }[pal] || 0;
  for (let i = 0; i < haas; i++) {
    const q = h.zoek((x, y) => h.droog(x, y, 52, 52, 18) && !w.opTerras(x, y, 30), 60, W - 60, 120, H - 80);
    if (q) w.beestjes.push({ soort: 'konijn', x: q.x, y: q.y, hx: q.x, hy: q.y, dx: q.x, dy: q.y, t: r() * 4, fase: 0, kijk: 1, snel: 0, wit: pal === 'sneeuw', zand: pal === 'steppe' });
  }
  if (cfg.zee) for (let i = 0; i < 3; i++) w.meeuwen.push({ cx: 260 + i * 190 + r() * 60, cy: 440 + r() * 50, rad: 34 + r() * 30, f: r() * TAU, s: (r() < .5 ? 1 : -1) * (.35 + r() * .25) });
  if (w.rivier && pal !== 'as' && pal !== 'sneeuw' && pal !== 'grot') for (let i = 0; i < 2; i++) {
    const n = w.rivier.pts.length, ix = Math.floor(n * (.25 + .4 * i + r() * .12)), q = w.rivier.pts[ix];
    if (q && q.y > 90 && q.y < H - 40 && !paden.some(p => p.pts.some(o => (o.x - q.x) ** 2 + (o.y - q.y) ** 2 < 60 * 60))) w.eenden.push({ ix, f: r() * TAU, kop: i % 2 });
  }
  if (cfg.zee) for (let i = 0; i < 12; i++) w.glinsters.push({ x: 30 + r() * (W - 60), y: 500 + r() * 34, f: r() * TAU, s: .6 + r() * .8, m: .8 + r() * .5 });
  if (w.rivier && pal !== 'as') for (let i = 0; i < 9; i++) { const q = w.rivier.pts[Math.floor(4 + r() * (w.rivier.pts.length - 8))]; if (q.y > 60 && q.y < H - 10) w.glinsters.push({ x: q.x + (r() - .5) * 18, y: q.y, f: r() * TAU, s: .6 + r() * .8, m: .6 + r() * .4 }); }
  for (const p of w.poelen) w.glinsters.push({ x: p.x + (r() - .5) * p.rx, y: p.y + (r() - .5) * p.ry * .6, f: r() * TAU, s: .5 + r() * .5, m: .6 });
  if (w.ijsmeer) for (let i = 0; i < 5; i++) w.glinsters.push({ x: w.ijsmeer.x + (r() - .5) * w.ijsmeer.rx * 1.3, y: w.ijsmeer.y + (r() - .5) * w.ijsmeer.ry, f: r() * TAU, s: .5 + r() * .6, m: .9 });
  if (pal === 'sneeuw') for (let i = 0; i < 14; i++) { const q = h.zoek((x, y) => h.droog(x, y, 34, 30, 4) && w.ruis(x, y) < w.bio.dicht, 30, W - 30, 90, H - 30); if (q) w.glinsters.push({ x: q.x, y: q.y, f: r() * TAU, s: .5 + r() * .7, m: .7 }); }
  if (pal === 'grot') { let n = 0; for (const p of w.props) if (p.soort === 'kristal' && n < 10 && r() < .6) { n++; w.glinsters.push({ x: p.x + (r() - .5) * 8, y: p.y - 14 * p.m, f: r() * TAU, s: .6 + r() * .8, m: .8 }); } }
  if (pal === 'as' && w.rivier) for (let i = 0; i < 6; i++) { const q = w.rivier.pts[Math.floor(4 + r() * (w.rivier.pts.length - 8))]; if (q.y > 70 && q.y < H - 20) w.bellen.push({ x: q.x + (r() - .5) * 16, y: q.y, f: r(), s: .25 + r() * .3, lava: true }); }
  if (pal === 'moeras') for (const p of w.poelen) for (let k = 0; k < 2; k++) w.bellen.push({ x: p.x + (r() - .5) * p.rx * 1.1, y: p.y + (r() - .5) * p.ry * .8, f: r(), s: .2 + r() * .25, lava: false });
}
