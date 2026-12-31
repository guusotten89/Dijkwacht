'use strict';
/* Dijkwacht: de wereld om het pad heen. Dichte, gelaagde achtergrond per bioom, levende elementen en verstopte geheimen. */
const BIOOM = {
  weide:  { gras: ['#7cb848', '#93cd5c', '#62a03b'], bos: [['#2c7434', '#48a044', '#86d062'], ['#2a6a4c', '#3f9060', '#74c486']], mix: [['loof', .68], ['den', .2], ['rots', .12]], bloem: ['#ffffff', '#ffd84a', '#ff8fb0'], pad: ['#8a6238', '#d2ab72', '#e6c994'], water: ['#3a8fc2', '#7fcbe6'], zweef: 'vlinder', dicht: .5, licht: 'rgba(255,244,190,.16)' },
  woud:   { gras: ['#3f8a4c', '#55a85e', '#2d6c3d'], bos: [['#1c5236', '#2c774a', '#5cb46e'], ['#1f5f55', '#2f8a72', '#66c7a2']], mix: [['loof', .6], ['zwam', .28], ['rots', .12]], bloem: ['#9ff0ff', '#d6a6ff', '#fff7a0'], pad: ['#6a5638', '#c2a878', '#dac695'], water: ['#2a80a6', '#6accdc'], zweef: 'vuurvlieg', dicht: .38, licht: 'rgba(190,255,220,.14)' },
  herfst: { gras: ['#b39c46', '#c9b65a', '#927e38'], bos: [['#9c431a', '#d2742a', '#f4ad52'], ['#84301f', '#c04c2c', '#ee8a52'], ['#85761f', '#b9a72e', '#e6d562']], mix: [['loof', .62], ['rots', .2], ['dood', .18]], bloem: ['#ffffff', '#e85a3a', '#ffd84a'], pad: ['#7a5632', '#c49f6c', '#dabd8c'], water: ['#4a8fb0', '#86c8de'], zweef: 'blad', dicht: .5, licht: 'rgba(255,220,150,.18)' },
  moeras: { gras: ['#567a5c', '#69906c', '#43634b'], bos: [['#1f4438', '#2f6450', '#55906f'], ['#2b4a4f', '#3c6a70', '#62989c']], mix: [['dood', .42], ['loof', .38], ['rots', .2]], bloem: ['#b9ffe9', '#d6a6ff'], pad: ['#5c4e3c', '#a8977a', '#c2b294'], water: ['#2f5f58', '#5c9c8a'], zweef: 'vuurvlieg', dicht: .45, mist: true, licht: 'rgba(170,230,255,.10)' },
  as:     { gras: ['#504b49', '#625b57', '#3c3837'], bos: [['#231e1c', '#3a302c', '#5c4d45']], mix: [['dood', .48], ['rots', .52]], bloem: ['#ff8a3a', '#ffd24a'], pad: ['#43372f', '#8a7668', '#a59282'], water: ['#d8421a', '#ffb43a'], zweef: 'vonk', dicht: .52, licht: 'rgba(255,140,70,.14)' },
  sneeuw: { gras: ['#e6edf4', '#f7fafd', '#cbd9e6'], bos: [['#28574e', '#3d7c6c', '#eef6fa'], ['#31566a', '#48798e', '#f2f8fc']], mix: [['den', .6], ['rots', .25], ['loof', .15]], bloem: [], pad: ['#78736a', '#b8b1a4', '#d2ccbe'], water: ['#8cc2e0', '#dcf0fa'], zweef: 'sneeuw', dicht: .46, licht: 'rgba(255,255,255,.2)', pol: 'sneeuw', bodem: '#b4c8da' },
  grot:   { gras: ['#4a4653', '#5b5666', '#37343f'], bos: [['#2a2833', '#3e3b4a', '#5c5873']], mix: [['rots', .5], ['kristal', .28], ['zwam', .22]], bloem: [], pad: ['#383440', '#76707e', '#908a98'], water: ['#28688a', '#5cb2d2'], zweef: 'vuurvlieg', dicht: .5, licht: 'rgba(150,170,255,.10)', pol: 'steen', kaal: true, donker: true },
  steppe: { gras: ['#c8b148', '#dcc85e', '#a79139'], bos: [['#667628', '#8a9c3a', '#bccb62'], ['#86662a', '#b08a3a', '#dabb62']], mix: [['loof', .3], ['struik', .4], ['rots', .3]], bloem: ['#ffffff', '#e85a3a', '#ff9a2a'], pad: ['#8a6a3a', '#d4b47a', '#e8cc98'], water: ['#4a98b8', '#86cce0'], zweef: 'vlinder', dicht: .64, licht: 'rgba(255,230,150,.2)' },
  avond:  { gras: ['#6d9c5a', '#82b46c', '#527e45'], bos: [['#285f42', '#3c8458', '#6dba7e'], ['#2a5560', '#3d7a86', '#6caab0']], mix: [['loof', .64], ['den', .24], ['rots', .12]], bloem: ['#ffffff', '#ffd84a', '#c9a6ff'], pad: ['#7c5c3a', '#c29c6a', '#d8b986'], water: ['#3c82b4', '#7fc0e2'], zweef: 'vlinder', dicht: .48, licht: 'rgba(255,214,160,.18)' }
};

function maakRuis(zaad) {
  const r = zaadRng(zaad), N = 11, M = 7, raster = [];
  for (let i = 0; i < (N + 1) * (M + 1); i++) raster.push(r());
  const s = t => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = klem(x / W, 0, .999) * N, fy = klem(y / H, 0, .999) * M, ix = Math.floor(fx), iy = Math.floor(fy), tx = s(fx - ix), ty = s(fy - iy);
    const a = raster[iy * (N + 1) + ix], b = raster[iy * (N + 1) + ix + 1], c = raster[(iy + 1) * (N + 1) + ix], d = raster[(iy + 1) * (N + 1) + ix + 1];
    return a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty;
  };
}

/* ---------- opbouw: eerst water (bepaalt waar bouwplaatsen mogen), daarna alles eromheen ---------- */
function maakWereld(L, paden) {
  const cfg = L.wereld || {}, w = { L, cfg, bio: BIOOM[L.palet], r: zaadRng(L.zaad * 13 + 7), ruis: maakRuis(L.zaad + 3), poelen: [], props: [], vast: [], dieren: [], boten: [], zweef: [], kraaien: [], vogels: null, vogelIn: 12, vis: null, visIn: 6, wolk: [] };
  if (cfg.rivier) { const pts = cfg.rivier === 'auto' ? kiesRivier(paden, w.r) : cfg.rivier; if (pts) { const p = maakPad(pts); w.rivier = { pad: p, pts: p.pts, breed: 34 }; } }
  w.zeeY = x => 486 + 7 * Math.sin(x / 70);
  w.nat = (x, y, m) => {
    m = m || 0;
    if (cfg.zee && y > w.zeeY(x) - m) return true;
    if (w.rivier) { const R = (w.rivier.breed / 2 + m) ** 2; for (const q of w.rivier.pts) if ((q.x - x) ** 2 + (q.y - y) ** 2 < R) return true; }
    for (const p of w.poelen) if (((x - p.x) / (p.rx + m)) ** 2 + ((y - p.y) / (p.ry + m)) ** 2 < 1) return true;
    return false;
  };
  return w;
}

function kiesRivier(paden, r) {      // een stroom die het pad zo min mogelijk kruist en er nergens langs loopt
  let best = null, laagst = 1e9;
  for (let c = 170; c <= 790; c += 31) {
    const golf = (r() - .5) * 56, pts = [[c + golf, -20], [c - golf * .6, 140], [c + golf * .8, 300], [c - golf * .5, 440], [c + golf, 560]], p = maakPad(pts);
    let dicht = 0, runs = 0, tot = 0;
    for (const pad of paden) { let vorig = false; for (const q of pad.pts) { tot++; const nat = p.pts.some(o => (o.x - q.x) ** 2 + (o.y - q.y) ** 2 < 31 * 31); if (nat) { dicht++; if (!vorig) runs++; } vorig = nat; } }
    const score = (runs === 0 ? 60 : runs * 12) + dicht / tot * 500 + r() * 4;
    if (score < laagst) { laagst = score; best = pts; }
  }
  return best;
}

function vulWereld(w, paden, plekken) {
  const r = w.r, cfg = w.cfg, bio = w.bio;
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
  const droog = (x, y, pad, plek, vast) => padVrij(x, y, pad) && plekVrij(x, y, plek) && !w.nat(x, y, 16) && vastVrij(x, y, vast);
  const reserveer = (o, straal) => { w.vast.push({ x: o.x, y: o.y, r: straal }); return o; };

  if (cfg.vulkaan) {
    const q = Array.isArray(cfg.vulkaan) ? { x: cfg.vulkaan[0], y: cfg.vulkaan[1] } : zoek((x, y) => padVrij(x, y - 34, 112) && plekVrij(x, y - 34, 108) && !w.nat(x, y - 20, 70), 130, W - 130, 200, H - 110);
    if (q) { w.vulkaan = { x: q.x, y: q.y, tikken: 0, cd: 0, gloed: 0 }; w.vast.push({ x: q.x, y: q.y - 34, r: 84 }); }
  }
  for (let i = 0; i < (cfg.poelen || 0); i++) {
    const q = zoek((x, y) => padVrij(x, y, 78) && plekVrij(x, y, 74) && vastVrij(x, y, 30), 70, W - 70, 110, H - 80);
    if (q) { const p = { x: q.x, y: q.y, rx: 34 + r() * 20, ry: 17 + r() * 8 }; w.poelen.push(p); w.vast.push({ x: p.x, y: p.y, r: p.rx + 4 }); }
  }
  if (cfg.kanon) { const q = zoek((x, y) => droog(x, y, 64, 64, 20), 90, W - 90, 120, H - 110); if (q) w.kanon = reserveer({ x: q.x, y: q.y, cd: 0, hoek: -.5, flits: 0 }, 40); }
  if (cfg.trol) {
    uit: for (const f of [.5, .4, .62, .3, .72, .2]) for (const z of [1, -1]) {
      const p = paden[0], q = puntOpPad(p, p.len * f), x = q.x - q.dy * 76 * z, y = q.y + q.dx * 76 * z;
      if (x > 70 && x < W - 70 && y > 120 && y < H - 80 && droog(x, y, 54, 60, 16)) { w.trol = reserveer({ x, y, staat: 'slaap', tikken: 0, t: 0, cd: 0 }, 38); break uit; }
    }
  }
  if (cfg.molen) { const q = zoek((x, y) => droog(x, y, 84, 78, 24), 120, W - 120, 170, H - 150); if (q) w.molen = reserveer({ x: q.x, y: q.y, hoek: .5, snel: .5 }, 46); }
  if (cfg.zee) { const q = zoek((x, y) => padVrij(x, y, 64, 70) && plekVrij(x, y, 60, 70), 240, 720, 470, 472); if (q) { q.y = w.zeeY(q.x) - 8; w.vuurtoren = reserveer({ x: q.x, y: q.y }, 34); w.props.push({ x: q.x, y: q.y, soort: 'vuurtoren', m: 1 }); } }
  if (L_is(w, 'woud') || (L_is(w, 'grot') && cfg.trol)) { const q = zoek((x, y) => droog(x, y, 62, 70, 24) && padVrij(x, y, 62, 80), 110, W - 110, 170, H - 90); if (q) { reserveer(q, 44); w.props.push({ x: q.x, y: q.y, soort: 'zwamhuis', m: 1 }); } }
  for (let i = 0; i < (cfg.ruines || 0); i++) {
    const q = zoek((x, y) => droog(x, y, 56, 58, 22) && padVrij(x, y, 56, 60) && plekVrij(x, y, 58, 56), 60, W - 60, 120, H - 60);
    if (q) { reserveer(q, 32); w.props.push({ x: q.x, y: q.y, soort: 'ruine', m: 1, k: i % 3 }); if (i < 3) w.kraaien.push({ hx: q.x + (i % 3 === 2 ? 0 : -14), hy: q.y - (i % 3 === 2 ? 38 : 50), x: 0, y: 0, vlucht: 0, fase: i * 2 }); }
  }
  if (w.poelen.length) w.props.push({ x: w.poelen[0].x + 6, y: w.poelen[0].y + 4, soort: 'wrak', m: 1 });
  for (let i = 0; i < (cfg.schapen || 0); i++) {
    const q = zoek((x, y) => droog(x, y, 46, 48, 14) && w.ruis(x, y) < bio.dicht, 50, W - 50, 110, H - 70);
    if (q) w.dieren.push(reserveer({ soort: 'schaap', x: q.x, y: q.y, hx: q.x, hy: q.y, dx: q.x, dy: q.y, t: r() * 4, tikken: 0, goud: false, sprong: 0, kijk: 1 }, 26));
  }
  const oevers = [];
  if (w.rivier) for (let i = 6; i < w.rivier.pts.length - 6; i += 3) { const a = w.rivier.pts[i], b = w.rivier.pts[i + 1], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; for (const z of [1, -1]) oevers.push({ x: a.x - (b.y - a.y) / l * 27 * z, y: a.y + (b.x - a.x) / l * 27 * z }); }
  if (cfg.zee) for (let x = 210; x < 760; x += 40) oevers.push({ x, y: w.zeeY(x) - 12 });
  for (const p of w.poelen) { oevers.push({ x: p.x + p.rx + 9, y: p.y + 2 }, { x: p.x - p.rx - 9, y: p.y + 2 }); }
  w.oevers = oevers.filter(o => o.x > 40 && o.x < W - 40 && o.y > 100 && o.y < H - 40 && padVrij(o.x, o.y, 40) && plekVrij(o.x, o.y, 44) && vastVrij(o.x, o.y, 4));
  if (cfg.kikker && w.oevers.length) { const o = w.oevers[Math.floor(r() * w.oevers.length)]; w.kikker = reserveer({ x: o.x, y: o.y, vx: o.x, vy: o.y, tikken: 0, prins: false, sprong: 0 }, 16); }
  { const q = zoek((x, y) => droog(x, y, 50, 54, 16) && padVrij(x, y, 50, 40), 60, W - 60, 120, H - 70); if (q) w.kabouter = reserveer({ x: q.x, y: q.y, t: 9 + r() * 8, zicht: 0, weg: false }, 24); }
  if (cfg.zee) { w.boten.push({ soort: 'zeil', x: -90, y: 518, v: 15, kist: true }, { soort: 'roei', x: W + 120, y: 507, v: -8, kist: true }); }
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
  for (let gy = 64; gy < H + 26; gy += 19) for (let gx = -8; gx < W + 12; gx += 21) {      // dicht bos, open weides
    const x = gx + (r() - .5) * 16, y = gy + (r() - .5) * 12, n = w.ruis(x, y), bos = n > bio.dicht;
    if (!bos && r() > .07) continue;
    if (bos && r() > ((L_is(w, 'as') || bio.kaal) ? .5 : .86)) continue;
    if (!padVrij(x, y, 45, 66) || !plekVrij(x, y, 48, 60) || w.nat(x, y, 13) || !vastVrij(x, y, 8)) continue;
    let soort = 'struik';
    if (bos) { let t = r(); for (const [s, kans] of bio.mix) { if (t < kans) { soort = s; break; } t -= kans; } }
    else if (r() < .35) soort = 'rots';
    w.props.push({ x, y, soort, m: (bos ? .82 : .7) + r() * .5, k: Math.floor(r() * bio.bos.length), v: Math.floor(r() * 3) });
  }
  for (let i = 0; i < (bio.zweef === 'sneeuw' ? 60 : 30); i++) w.zweef.push({ x: r() * W, y: 60 + r() * (H - 80), f: r() * TAU, s: .6 + r() * .8, k: Math.floor(r() * 3) });
  if (!L_is(w, 'as') && !bio.mist) for (let i = 0; i < 2; i++) w.wolk.push({ x: r() * W, y: 120 + r() * 300, rx: 150 + r() * 90, v: 7 + r() * 5 });
  w.props.sort((a, b) => a.y - b.y);
}
function L_is(w, palet) { return w.L.palet === palet; }

/* ---------- losse onderdelen van het decor ---------- */
function kruin(g, B, kl) {
  g.fillStyle = LIJN; for (const b of B) { ell(g, b[0], b[1], b[2] + 1.8, b[2] + 1.8); g.fill(); }
  g.fillStyle = kl[0]; for (const b of B) { ell(g, b[0], b[1], b[2], b[2]); g.fill(); }
  g.fillStyle = kl[1]; for (const b of B) { ell(g, b[0] - 2, b[1] - 3, b[2] * .78, b[2] * .78); g.fill(); }
  g.fillStyle = kl[2]; for (let i = 0; i < Math.min(3, B.length); i++) { const b = B[i]; ell(g, b[0] - 4, b[1] - 6, b[2] * .36, b[2] * .3); g.fill(); }
}
function tekenProp(g, p, bio) {
  const kl = bio.bos[p.k % bio.bos.length] || bio.bos[0];
  g.save(); g.translate(p.x, p.y); g.scale(p.m, p.m);
  switch (p.soort) {
    case 'loof':
      grondschaduw(g, 2, 2, 18, 6.5);
      poly(g, [-3.5, 2, -2.5, -18, 2.5, -18, 3.5, 2]); vul(g, '#6b4a2a', LIJN, 1.8);
      kruin(g, [[-11, -22, 12], [11, -23, 12], [0, -36, 14], [-6, -30, 11], [7, -31, 11]], kl); break;
    case 'kristal': {
      const kk = [['#5fd6ff', '#c8f4ff'], ['#c98fff', '#efd8ff'], ['#6affc0', '#d4fff0']][p.v % 3];
      grondschaduw(g, 1, 2, 12, 4.5);
      const gl = g.createRadialGradient(0, -10, 2, 0, -10, 26); gl.addColorStop(0, kk[0] + '88'); gl.addColorStop(1, kk[0] + '00'); g.fillStyle = gl; g.fillRect(-26, -36, 52, 52);
      for (const [cx, hh, bw, rot] of [[-6, 15, 4, -.3], [5, 18, 4.5, .25], [0, 26, 5.5, 0]]) { g.save(); g.translate(cx, 1); g.rotate(rot); poly(g, [-bw, 0, -bw, -hh + 5, 0, -hh, bw, -hh + 5, bw, 0]); vul(g, kk[0], LIJN, 1.6); poly(g, [-bw + 1, -1, -bw + 1, -hh + 5, 0, -hh + 1.5, 0, -1]); g.fillStyle = kk[1]; g.fill(); g.restore(); }
      break; }
    case 'den':
      grondschaduw(g, 2, 2, 14, 5);
      poly(g, [-2.5, 2, -2.5, -8, 2.5, -8, 2.5, 2]); vul(g, '#5d3f24', LIJN, 1.6);
      for (let i = 0; i < 3; i++) { const b = 15 - i * 3.5, y0 = -6 - i * 13; poly(g, [-b, y0, 0, y0 - 22, b, y0]); vul(g, kl[0], LIJN, 1.8); poly(g, [-b + 3, y0 - 1.5, 0, y0 - 20, 1, y0 - 1.5]); g.fillStyle = kl[1]; g.fill(); if (bio.pol === 'sneeuw') { poly(g, [-b * .5, y0 - 11, 0, y0 - 22, b * .5, y0 - 11, b * .2, y0 - 13.5, 0, y0 - 11, -b * .2, y0 - 13.5]); g.fillStyle = '#f7fbff'; g.fill(); } }
      break;
    case 'zwam': {
      const hoed = [['#b8352f', '#e2584a'], ['#7a44b4', '#a877e0'], ['#23809c', '#52bcd4']][p.v % 3];
      grondschaduw(g, 2, 2, 16, 6);
      const gl = g.createRadialGradient(0, -8, 2, 0, -8, 30); gl.addColorStop(0, 'rgba(170,255,240,.35)'); gl.addColorStop(1, 'rgba(170,255,240,0)'); g.fillStyle = gl; ell(g, 0, -8, 30, 22); g.fill();
      poly(g, [-5, 2, -3.5, -22, 3.5, -22, 5, 2]); vul(g, '#efe6cf', LIJN, 1.8);
      g.fillStyle = 'rgba(120,100,70,.25)'; poly(g, [1, 1, 1, -21, 3, -21, 4.5, 1]); g.fill();
      g.beginPath(); g.ellipse(0, -22, 19, 16, 0, Math.PI, 0); g.quadraticCurveTo(0, -17, -19, -22); g.closePath(); vul(g, hoed[0], LIJN, 1.8);
      g.beginPath(); g.ellipse(-3, -25, 13, 10, 0, Math.PI, 0); g.closePath(); g.fillStyle = hoed[1]; g.fill();
      g.fillStyle = 'rgba(255,255,255,.85)'; for (const [sx, sy, sr] of [[-9, -28, 2.6], [3, -33, 3], [10, -26, 2.2], [-2, -26, 1.6]]) { ell(g, sx, sy, sr, sr * .8); g.fill(); }
      break; }
    case 'dood':
      grondschaduw(g, 2, 2, 12, 4.5);
      for (const [kleur, dik] of [[LIJN, 7.5], [bio.bos[0][1], 4.5]]) {
        g.strokeStyle = kleur; g.lineWidth = dik; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
        g.moveTo(0, 2); g.lineTo(-1, -20); g.lineTo(-10, -34); g.moveTo(-1, -20); g.lineTo(8, -38); g.moveTo(3, -29); g.lineTo(14, -30); g.moveTo(-5, -27); g.lineTo(-15, -24); g.stroke();
      }
      break;
    case 'rots': {
      const as = bio === BIOOM.as;
      grondschaduw(g, 2, 3, 15, 5.5);
      poly(g, [-14, 2, -11, -9, -3, -15, 7, -13, 14, -4, 13, 3]); vul(g, as ? '#2e2630' : '#8d8f94', LIJN, 1.8);
      poly(g, [-10, -8, -3, -14, 6, -12, 4, -6, -5, -4]); g.fillStyle = as ? '#4a3d52' : '#b4b7bc'; g.fill();
      if (as) { g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-8, 0); g.lineTo(-3, -5); g.lineTo(2, -2); g.lineTo(8, -7); g.stroke(); }
      else { g.fillStyle = bio.gras[1]; ell(g, -6, -9, 4.5, 2.2); g.fill(); }
      break; }
    case 'struik':
      grondschaduw(g, 1, 2, 12, 4.5);
      kruin(g, [[-7, -5, 7], [7, -6, 7.5], [0, -10, 8]], kl);
      g.fillStyle = bio.bloem[p.v % bio.bloem.length]; for (let k = 0; k < 4; k++) { ell(g, -8 + k * 5, -6 - (k % 2) * 4, 1.5, 1.5); g.fill(); }
      break;
    case 'ruine': {
      const st = '#b9b2a2', sd = '#8f8878', blok = (x, y, bw, bh) => { rr(g, x, y, bw, bh, 2); vul(g, st, LIJN, 1.8); g.fillStyle = 'rgba(60,50,40,.22)'; rr(g, x + bw * .55, y + 1, bw * .42, bh - 2, 1.5); g.fill(); };
      grondschaduw(g, 2, 3, 30, 9);
      if (p.k === 0) {
        blok(-24, -44, 12, 46); blok(12, -30, 12, 32);
        g.beginPath(); g.moveTo(-24, -44); g.quadraticCurveTo(-4, -70, 14, -52); g.lineTo(8, -46); g.quadraticCurveTo(-4, -58, -14, -42); g.closePath(); vul(g, st, LIJN, 1.8);
        blok(18, -4, 14, 8); g.fillStyle = bio.gras[1]; ell(g, -18, -46, 7, 3); g.fill();
      } else if (p.k === 1) {
        blok(-22, -52, 11, 54); blok(-3, -24, 11, 26); blok(15, -38, 11, 40);
        rr(g, -25, -56, 17, 6, 2); vul(g, sd, LIJN, 1.6); rr(g, 12, -42, 17, 6, 2); vul(g, sd, LIJN, 1.6);
        blok(-12, -2, 12, 7);
      } else {
        g.beginPath(); g.moveTo(-20, 2); g.lineTo(-22, -22); g.quadraticCurveTo(-18, -44, 0, -44); g.quadraticCurveTo(20, -44, 22, -20); g.lineTo(19, 2); g.closePath(); vul(g, st, LIJN, 2);
        g.fillStyle = 'rgba(60,50,40,.2)'; g.beginPath(); g.moveTo(6, 1); g.lineTo(8, -42); g.quadraticCurveTo(20, -40, 21, -20); g.lineTo(18, 1); g.closePath(); g.fill();
        for (const sx of [-9, 7]) { rr(g, sx - 4, -27, 9, 5, 2.5); vul(g, '#3a342c', LIJN, 1.4); }
        poly(g, [-2, -22, 3, -22, 4, -10, -4, -10]); vul(g, sd, LIJN, 1.5); lijn(g, -7, -4, 7, -4, LIJN, 2);
        g.fillStyle = bio.gras[1]; ell(g, -8, -41, 9, 3.5); g.fill();
      }
      break; }
    case 'poorttoren':
      grondschaduw(g, 2, 3, 17, 6);
      poly(g, [-13, 3, -11, -34, 11, -34, 13, 3]); vul(g, '#cfc6b4');
      poly(g, [3, 2, 3, -33, 10, -33, 12, 2]); g.fillStyle = 'rgba(90,70,50,.22)'; g.fill();
      rr(g, -15, -40, 30, 8, 2); vul(g, '#b7ae9c');
      poly(g, [-16, -40, 0, -64, 16, -40]); vul(g, '#3f5aa8'); poly(g, [2, -41, 1, -61, 14, -41]); g.fillStyle = 'rgba(0,0,0,.16)'; g.fill();
      rr(g, -3, -24, 6, 9, 3); vul(g, '#2b2f3a', LIJN, 1.4);
      lijn(g, 0, -64, 0, -76, LIJN, 2); poly(g, [0, -76, 12, -72, 0, -68]); vul(g, ORANJE, LIJN, 1.4);
      break;
    case 'vuurtoren':
      grondschaduw(g, 3, 3, 20, 7);
      ell(g, 0, 0, 19, 7); vul(g, '#9a9488');
      poly(g, [-12, 0, -8, -62, 8, -62, 12, 0]); vul(g, '#f3ead8');
      for (const [y0, y1] of [[-14, -26], [-40, -52]]) { const b0 = 12 - (-y0) * 4 / 62, b1 = 12 - (-y1) * 4 / 62; poly(g, [-b0, y0, -b1, y1, b1, y1, b0, y0]); vul(g, '#cf4034', LIJN, 1.6); }
      poly(g, [3, -1, 3, -61, 7.5, -61, 11, -1]); g.fillStyle = 'rgba(60,50,40,.18)'; g.fill();
      rr(g, -11, -68, 22, 6, 2); vul(g, '#3a3f48'); rr(g, -7, -80, 14, 12, 2); vul(g, '#ffe27a'); poly(g, [-10, -80, 0, -92, 10, -80]); vul(g, '#cf4034');
      rr(g, -3.5, -9, 7, 9, 3.5); vul(g, '#6b4526', LIJN, 1.5);
      break;
    case 'zwamhuis': {
      grondschaduw(g, 3, 4, 34, 10);
      const gl = g.createRadialGradient(0, -20, 4, 0, -20, 70); gl.addColorStop(0, 'rgba(255,236,150,.35)'); gl.addColorStop(1, 'rgba(255,236,150,0)'); g.fillStyle = gl; ell(g, 0, -20, 70, 50); g.fill();
      poly(g, [-17, 4, -13, -40, 13, -40, 17, 4]); vul(g, '#f2e8cf', LIJN, 2.2);
      g.fillStyle = 'rgba(120,100,70,.22)'; poly(g, [5, 3, 5, -39, 12, -39, 16, 3]); g.fill();
      g.beginPath(); g.ellipse(0, -40, 44, 34, 0, Math.PI, 0); g.quadraticCurveTo(0, -30, -44, -40); g.closePath(); vul(g, '#b8352f', LIJN, 2.2);
      g.beginPath(); g.ellipse(-6, -46, 32, 22, 0, Math.PI, 0); g.closePath(); g.fillStyle = '#e2584a'; g.fill();
      g.fillStyle = '#fff6e0'; for (const [sx, sy, sr] of [[-24, -50, 6], [2, -62, 7], [24, -48, 5], [-6, -46, 3.5], [14, -60, 3]]) { ell(g, sx, sy, sr, sr * .8); g.fill(); }
      rr(g, -6, -13, 12, 17, 6); vul(g, '#7a4a22', LIJN, 1.8); ell(g, 3, -4, 1.2, 1.2); vul(g, '#ffd24a', null);
      for (const sx of [-10, 9]) { ell(g, sx, -27, 4.2, 4.2); vul(g, '#ffe27a', LIJN, 1.6); lijn(g, sx - 4, -27, sx + 4, -27, LIJN, 1.1); lijn(g, sx, -31, sx, -23, LIJN, 1.1); }
      poly(g, [8, -62, 8, -78, 14, -78, 14, -58]); vul(g, '#8a5a33', LIJN, 1.6);
      break; }
    case 'wrak':
      g.strokeStyle = LIJN; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-22, 2); g.quadraticCurveTo(-4, -8, 20, -14); g.stroke();
      g.strokeStyle = '#6b4a2a'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-22, 2); g.quadraticCurveTo(-4, -8, 20, -14); g.stroke();
      for (let i = 0; i < 5; i++) { const x = -16 + i * 8, y = -1 - i * 2.6; lijn(g, x, y, x + 2, y - 13 - (i % 2) * 4, LIJN, 4.5); lijn(g, x, y, x + 2, y - 13 - (i % 2) * 4, '#7a5632', 2.2); }
      lijn(g, 4, -8, 9, -40, LIJN, 4.5); lijn(g, 4, -8, 9, -40, '#6b4a2a', 2.2); poly(g, [9, -40, 22, -33, 10, -28]); vul(g, '#3a3f48', LIJN, 1.4);
      break;
  }
  g.restore();
}

/* ---------- achtergrond schilderen ---------- */
function maakAchtergrond(L, paden, plekken, w) {
  const K = 3, c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
  const g = c.getContext('2d'); g.scale(K, K);
  const bio = w.bio, r = zaadRng(L.zaad), lava = L.palet === 'as';
  const bijPad = (x, y, m) => { for (const p of paden) for (let i = 0; i < p.pts.length; i += 2) { const q = p.pts[i]; if ((q.x - x) ** 2 + (q.y - y) ** 2 < m * m) return true; } return false; };
  const zacht = (x, y, s, kleur, alfa) => { const gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, kleur); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = alfa; g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; };

  g.fillStyle = bio.gras[0]; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 170; i++) zacht(r() * W, r() * H, 40 + r() * 110, bio.gras[1 + (i % 2)], .22 + r() * .2);
  for (let y = 10; y < H; y += 26) for (let x = 10; x < W; x += 26) if (w.ruis(x, y) > bio.dicht) zacht(x, y, 44, bio.bodem || bio.bos[0][0], .3);   // donkere bosbodem

  if (w.cfg.zee) {                                        // zee met strand
    const kust = dy => { g.beginPath(); g.moveTo(-10, w.zeeY(-10) + dy); for (let x = 0; x <= W + 10; x += 10) g.lineTo(x, w.zeeY(x) + dy); g.lineTo(W + 10, H + 10); g.lineTo(-10, H + 10); g.closePath(); };
    kust(-17); g.fillStyle = '#b89a5a'; g.fill(); kust(-14); g.fillStyle = '#ecd9a0'; g.fill();
    kust(0); const zg = g.createLinearGradient(0, 480, 0, H); zg.addColorStop(0, bio.water[1]); zg.addColorStop(.35, bio.water[0]); zg.addColorStop(1, '#245f96'); g.fillStyle = zg; g.fill();
    for (let i = 0; i < 40; i++) { g.fillStyle = r() < .5 ? '#d9c48a' : '#fff4d0'; ell(g, r() * W, w.zeeY(0) - 4 - r() * 9, 1.4, 1); g.fill(); }
  }
  if (w.rivier) {                                         // rivier of lava
    const baan = (kleur, lw, alfa) => { g.globalAlpha = alfa == null ? 1 : alfa; g.strokeStyle = kleur; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); w.rivier.pts.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); g.globalAlpha = 1; };
    if (lava) { g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 34; baan('#ff5a1a', w.rivier.breed + 4, .8); g.restore(); baan('#3a1410', w.rivier.breed + 12); baan(bio.water[0], w.rivier.breed); baan(bio.water[1], w.rivier.breed * .5, .85); baan('#fff0a0', w.rivier.breed * .18, .7); }
    else { baan('rgba(40,30,15,.4)', w.rivier.breed + 14); baan('#b9a070', w.rivier.breed + 8); baan(bio.water[0], w.rivier.breed); baan(bio.water[1], w.rivier.breed * .55, .55); }
  }
  for (const p of w.poelen) {                             // moeraspoelen
    ell(g, p.x, p.y, p.rx + 6, p.ry + 4); g.fillStyle = 'rgba(30,40,25,.5)'; g.fill();
    ell(g, p.x, p.y, p.rx, p.ry); vul(g, bio.water[0], 'rgba(20,35,25,.8)', 2);
    ell(g, p.x - p.rx * .2, p.y - p.ry * .25, p.rx * .55, p.ry * .4); g.fillStyle = bio.water[1]; g.globalAlpha = .45; g.fill(); g.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const a = r() * TAU, lx = p.x + Math.cos(a) * p.rx * .6, ly = p.y + Math.sin(a) * p.ry * .6; ell(g, lx, ly, 5.5, 3.2); vul(g, '#5fa85a', '#2f5a34', 1.2); if (i % 2) { ell(g, lx + 1, ly - 1, 1.8, 1.8); g.fillStyle = '#ffb0d0'; g.fill(); } }
    for (let i = 0; i < 9; i++) { const a = r() * TAU, lx = p.x + Math.cos(a) * (p.rx + 3), ly = p.y + Math.sin(a) * (p.ry + 2); lijn(g, lx, ly, lx + (r() - .5) * 4, ly - 12 - r() * 8, '#4d6a3a', 2); g.fillStyle = '#6b4a2a'; ell(g, lx, ly - 15, 1.7, 4); g.fill(); }
  }
  for (let i = 0; i < 620; i++) {                         // graspollen
    const x = r() * W, y = r() * H; if (bijPad(x, y, 25) || w.nat(x, y, 4)) continue;
    if (bio.pol === 'sneeuw') { g.strokeStyle = r() < .5 ? 'rgba(130,165,200,.4)' : 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 4 + r() * 4, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    if (bio.pol === 'steen') { g.fillStyle = r() < .5 ? 'rgba(20,18,26,.4)' : 'rgba(170,165,190,.3)'; ell(g, x, y, 1.5 + r() * 3, 1 + r() * 1.8); g.fill(); continue; }
    g.strokeStyle = r() < .5 ? 'rgba(20,50,20,.32)' : 'rgba(225,250,170,.3)'; g.lineWidth = 1.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - 1, y - 5); g.moveTo(x, y); g.lineTo(x, y - 6); g.moveTo(x + 3, y); g.lineTo(x + 1, y - 5); g.stroke();
  }
  for (let i = 0; i < (bio.bloem.length ? 46 : 0); i++) {      // bloemen in de open weides
    const x = r() * W, y = 70 + r() * (H - 90); if (w.ruis(x, y) > bio.dicht || bijPad(x, y, 34) || w.nat(x, y, 8)) continue;
    const kleur = bio.bloem[i % bio.bloem.length];
    for (let k = 0; k < 7; k++) { const fx = x + (r() - .5) * 36, fy = y + (r() - .5) * 22; g.fillStyle = 'rgba(30,70,30,.5)'; g.fillRect(fx - .6, fy, 1.2, 4); g.fillStyle = kleur; ell(g, fx, fy, 2.3, 2.3); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, fx - .6, fy - .6, .8, .8); g.fill(); }
  }
  for (const [kleur, lw, alfa] of [['#1e140a', 60, .22], [bio.pad[0], 50, 1], [bio.pad[1], 43, 1], [bio.pad[2], 27, .55]]) {   // paden
    g.globalAlpha = alfa; g.strokeStyle = kleur; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const p of paden) { g.beginPath(); p.pts.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); }
  }
  g.globalAlpha = 1;
  for (const p of paden) for (let i = 3; i < p.pts.length - 3; i++) {
    const q = p.pts[i], a = Math.atan2(p.pts[i + 1].y - q.y, p.pts[i + 1].x - q.x) + Math.PI / 2;
    for (let k = 0; k < 2; k++) { const o = (r() - .5) * 36; g.fillStyle = r() < .5 ? 'rgba(70,45,20,.32)' : 'rgba(255,244,214,.5)'; ell(g, q.x + Math.cos(a) * o, q.y + Math.sin(a) * o, 1 + r() * 2.4, 1 + r() * 1.5); g.fill(); }
    if (r() < .5) { const o = (r() < .5 ? -1 : 1) * (24 + r() * 3), x = q.x + Math.cos(a) * o, y = q.y + Math.sin(a) * o; g.fillStyle = bio.gras[r() < .5 ? 0 : 2]; ell(g, x, y, 4 + r() * 4, 2.5 + r() * 2); g.fill(); }
  }
  if (w.rivier) for (const p of paden) {                  // bruggen waar het pad het water kruist
    let van = -1;
    for (let i = 0; i <= p.pts.length; i++) {
      const q = p.pts[i], nat = q && w.rivier.pts.some(o => (o.x - q.x) ** 2 + (o.y - q.y) ** 2 < (w.rivier.breed / 2 + 9) ** 2);
      if (nat && van < 0) van = i;
      if (!nat && van >= 0) {
        const a = Math.max(0, van - 1), b = Math.min(p.pts.length - 1, i);
        const trek = (kleur, lw) => { g.strokeStyle = kleur; g.lineWidth = lw; g.lineCap = 'butt'; g.beginPath(); for (let k = a; k <= b; k++) k === a ? g.moveTo(p.pts[k].x, p.pts[k].y) : g.lineTo(p.pts[k].x, p.pts[k].y); g.stroke(); };
        trek(LIJN, 54); trek(lava ? '#6f6a72' : '#9a6c3c', 49); trek(lava ? '#8d8892' : '#b9864c', 40);
        g.setLineDash([2, 6]); trek('rgba(40,25,10,.55)', 40); g.setLineDash([]);
        van = -1;
      }
    }
  }
  for (const p of paden) { const a = puntOpPad(p, 26); zacht(a.x, a.y, 70, '#1a1410', .7); }
  if (w.vulkaan) {                                        // vulkaan
    const v = w.vulkaan, x = v.x, y = v.y;
    grondschaduw(g, x + 6, y + 6, 92, 20);
    poly(g, [x - 86, y + 6, x - 44, y - 44, x - 20, y - 92, x + 18, y - 92, x + 46, y - 40, x + 88, y + 6]); vul(g, '#3d3438', LIJN, 2.4);
    poly(g, [x - 70, y + 4, x - 36, y - 42, x - 16, y - 86, x - 2, y - 86, x - 12, y - 40, x - 30, y + 4]); g.fillStyle = '#564a50'; g.fill();
    poly(g, [x + 20, y + 4, x + 14, y - 44, x + 12, y - 88, x + 20, y - 86, x + 44, y - 38, x + 80, y + 4]); g.fillStyle = 'rgba(0,0,0,.25)'; g.fill();
    g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 20; ell(g, x - 1, y - 91, 19, 5.5); vul(g, '#ff8a2a', '#7a1a08', 2); g.restore();
    for (const [dx, lang] of [[-8, 46], [6, 62], [14, 30]]) { g.strokeStyle = '#ff7a2a'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + dx, y - 88); g.quadraticCurveTo(x + dx * 2.4, y - 88 + lang * .5, x + dx * 2.2, y - 88 + lang); g.stroke(); g.strokeStyle = '#ffd24a'; g.lineWidth = 1.2; g.stroke(); }
  }
  for (const p of w.props) tekenProp(g, p, bio);
  for (const q of plekken) {                              // bouwplaatsen
    grondschaduw(g, q.x, q.y + 12, 28, 10.5);
    ell(g, q.x, q.y + 8, 25, 11); vul(g, '#b9b0a0');
    ell(g, q.x, q.y + 7, 19, 7.5); vul(g, '#a98a5e', 'rgba(60,40,20,.5)', 1.5);
    for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; ell(g, q.x + Math.cos(a) * 22, q.y + 8 + Math.sin(a) * 9.5, 4, 2.6); vul(g, k % 2 ? '#d4ccbc' : '#c2b9a8', 'rgba(60,50,40,.55)', 1); }
  }
  const zon = g.createRadialGradient(120, 40, 20, 120, 40, 760); zon.addColorStop(0, bio.licht); zon.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = zon; g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, W * .64); v.addColorStop(0, 'rgba(8,14,30,0)'); v.addColorStop(1, bio.donker ? 'rgba(4,6,16,.62)' : 'rgba(8,14,30,.34)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c;
}

/* ---------- geheimen ---------- */
function geheim(id) {
  const e = EIEREN.find(x => x.id === id); if (!e) return;
  if (S.eieren[id]) return;
  S.eieren[id] = 1; S.kronen += 15; bewaar();
  meld('Geheim gevonden: ' + e.naam + ' (+15 kronen)', 4.5); piep(784, .12, 'triangle', .06); setTimeout(() => piep(1175, .3, 'triangle', .06), 120);
}
function zegIets(x, y, txt, kleur) { G.teksten.push({ x, y, txt, kleur: kleur || '#fff', leven: 1.1 }); }

/* ---------- leven in de wereld ---------- */
function stapWereld(w, dt) {
  const t = G.tijd;
  for (const b of w.boten) {
    if (b.pad) { b.afst += b.v * dt; if (b.afst > b.pad.len) { b.afst = 0; b.kist = true; } const q = puntOpPad(b.pad, b.afst); b.x = q.x; b.y = q.y; b.hoek = Math.atan2(q.dy, q.dx); }
    else { b.x += b.v * dt; if (b.v > 0 && b.x > W + 120) { b.x = -120; b.kist = true; } if (b.v < 0 && b.x < -120) { b.x = W + 120; b.kist = true; } }
  }
  for (const d of w.dieren) {
    d.t -= dt; if (d.sprong > 0) d.sprong -= dt * 2.4;
    if (d.t <= 0) { d.t = 2 + Math.random() * 5; d.dx = d.hx + rnd(-20, 20); d.dy = d.hy + rnd(-10, 10); }
    const dx = d.dx - d.x, dy = d.dy - d.y, l = Math.hypot(dx, dy);
    d.loopt = l > 1.5; if (d.loopt) { d.x += dx / l * 11 * dt; d.y += dy / l * 11 * dt; d.kijk = dx >= 0 ? 1 : -1; }
  }
  if (w.kikker) { const k = w.kikker; if (k.sprong > 0) { k.sprong -= dt * 2.2; const f = 1 - Math.max(0, k.sprong); k.x = k.vx + (k.nx - k.vx) * f; k.y = k.vy + (k.ny - k.vy) * f; if (k.sprong <= 0) { k.vx = k.nx; k.vy = k.ny; } } }
  if (w.kabouter && !w.kabouter.weg) { const k = w.kabouter; k.t -= dt; if (k.zicht > 0) { k.zicht -= dt; if (k.zicht <= 0) k.t = 16 + Math.random() * 16; } else if (k.t <= 0) k.zicht = 4; }
  if (w.molen) { w.molen.hoek += w.molen.snel * dt; if (w.molen.snel > .5) w.molen.snel = Math.max(.5, w.molen.snel - dt * 1.4); }
  if (w.kanon) { const k = w.kanon; if (k.cd > 0) k.cd -= dt; if (k.flits > 0) k.flits -= dt * 3; }
  if (w.vulkaan) { const v = w.vulkaan; if (v.cd > 0) v.cd -= dt; if (v.gloed > 0) v.gloed -= dt; }
  if (w.trol) {
    const tr = w.trol; tr.t += dt;
    if (tr.staat === 'stamp' && tr.t > .45 && !tr.geraakt) {
      tr.geraakt = true; knal(tr.x, tr.y + 6, 110); G.schud = .35; piep(70, .4, 'sawtooth', .09, 35);
      for (const e of G.vijanden) if (!e.dood && Math.hypot(e.x - tr.x, e.y - tr.y) < 118) { raak(e, 40 + 8 * G.wave, 'waar'); if (!e.dood && !e.d.koud) e.traag = Math.max(e.traag, 2.5); }
    }
    if (tr.staat === 'stamp' && tr.t > 1.3) { tr.staat = 'moe'; tr.t = 0; tr.cd = 70; }
    if (tr.staat === 'moe') { tr.cd -= dt; if (tr.cd <= 0) { tr.staat = 'slaap'; tr.tikken = 0; } }
  }
  for (const k of w.kraaien) if (k.vlucht > 0) k.vlucht -= dt;
  w.visIn -= dt;
  if (w.vis) { w.vis.t += dt; if (w.vis.t > 1.1) w.vis = null; }
  else if (w.visIn <= 0 && w.cfg.vis) {
    w.visIn = 7 + Math.random() * 9; let x = 0, y = 0, ok = false;
    if (w.cfg.zee) { x = rnd(220, 760); y = rnd(504, 530); ok = true; }
    else if (w.rivier) { const q = w.rivier.pts[ri(4, w.rivier.pts.length - 5)]; x = q.x; y = q.y; ok = y > 70 && y < H - 30; }
    else if (w.poelen.length) { const p = w.poelen[ri(0, w.poelen.length - 1)]; x = p.x + rnd(-10, 10); y = p.y; ok = true; }
    if (ok) w.vis = { x, y, t: 0, gepakt: false };
  }
  w.vogelIn -= dt;
  if (w.vogels) { w.vogels.x += w.vogels.v * dt; if (w.vogels.x < -80 || w.vogels.x > W + 80) w.vogels = null; }
  else if (w.vogelIn <= 0) { w.vogelIn = 22 + Math.random() * 20; const links = Math.random() < .5; w.vogels = { x: links ? -60 : W + 60, y: rnd(90, 300), v: links ? 46 : -46 }; }
  for (const c of w.wolk) { c.x += c.v * dt; if (c.x - c.rx > W) c.x = -c.rx; }
  for (const z of w.zweef) {
    const soort = w.bio.zweef;
    if (soort === 'blad') { z.x += (14 + Math.sin(t + z.f) * 10) * dt * z.s; z.y += 16 * dt * z.s; }
    else if (soort === 'sneeuw') { z.x += Math.sin(t * .9 + z.f) * 9 * dt; z.y += 20 * dt * z.s; }
    else if (soort === 'vonk') { z.y -= 22 * dt * z.s; z.x += Math.sin(t * 2 + z.f) * 8 * dt; }
    else { z.x += Math.cos(t * .6 * z.s + z.f) * 12 * dt; z.y += Math.sin(t * .8 * z.s + z.f * 2) * 9 * dt; }
    if (z.y > H + 8) { z.y = 50; z.x = Math.random() * W; } if (z.y < 44) { z.y = H; z.x = Math.random() * W; } if (z.x > W + 8) z.x = -6; if (z.x < -8) z.x = W + 6;
  }
}

function tikWereld(w, x, y) {
  const bij = (o, m, dy) => o && Math.hypot(o.x - x, o.y + (dy || 0) - y) <= m;
  if (w.kabouter && !w.kabouter.weg && w.kabouter.zicht > 0 && bij(w.kabouter, 22, -12)) {
    w.kabouter.weg = true; geefGoud(25); zegIets(w.kabouter.x, w.kabouter.y - 30, '+25', '#ffd24a'); stof(w.kabouter.x, w.kabouter.y - 12, '#ffe27a', 10); geheim(G.modus === 'veldtocht' ? 'kabR' + G.L.regio : 'kabE'); return true;
  }
  if (w.vis && !w.vis.gepakt && bij(w.vis, 24, -14)) { w.vis.gepakt = true; geefGoud(5); zegIets(w.vis.x, w.vis.y - 26, '+5', '#ffd24a'); geheim('vis'); return true; }
  if (w.kikker && bij(w.kikker, 18, -4)) {
    const k = w.kikker, o = w.oevers[ri(0, w.oevers.length - 1)];
    if (k.sprong <= 0) { k.nx = o.x; k.ny = o.y; k.sprong = 1; k.tikken++; piep(300, .1, 'sine', .05, 600); }
    if (k.tikken >= 5 && !k.prins) { k.prins = true; G.levens = Math.min(G.maxLevens + 1, G.levens + 1); zegIets(k.x, k.y - 22, '+1 leven', '#ff9aa8'); geheim('kikker'); }
    return true;
  }
  for (const d of w.dieren) if (bij(d, 17, -8)) {
    d.sprong = 1; d.tikken++; zegIets(d.x, d.y - 26, 'Bèèh'); piep(420, .18, 'sawtooth', .03, 380);
    if (d.tikken >= 7 && !d.goud) { d.goud = true; geefGoud(40); zegIets(d.x, d.y - 40, '+40', '#ffd24a'); stof(d.x, d.y - 8, '#ffe27a', 14); geheim('schaap'); }
    return true;
  }
  for (const k of w.kraaien) if (k.vlucht <= 0 && Math.hypot(k.hx - x, k.hy - y) < 18) { for (const o of w.kraaien) o.vlucht = 9 + Math.random() * 3; piep(520, .2, 'sawtooth', .04, 300); geheim('kraai'); return true; }
  if (w.trol && bij(w.trol, 30, -16)) {
    const tr = w.trol;
    if (tr.staat === 'slaap') {
      tr.tikken++; zegIets(tr.x + 14, tr.y - 50, ['Hmm?', 'Grmbl...', 'WAT?!'][Math.min(2, tr.tikken - 1)]); piep(110, .2, 'sawtooth', .05, 80);
      if (tr.tikken >= 3) { tr.staat = 'stamp'; tr.t = 0; tr.geraakt = false; geheim('trol'); }
    } else if (tr.staat === 'moe') zegIets(tr.x + 14, tr.y - 50, 'Even rusten (' + Math.ceil(tr.cd) + ' s)');
    return true;
  }
  if (w.kanon && bij(w.kanon, 32, -14)) {
    const k = w.kanon;
    if (k.cd > 0) { zegIets(k.x, k.y - 48, 'Laden: ' + Math.ceil(k.cd) + ' s'); return true; }
    const doelen = G.vijanden.filter(e => !e.dood).sort((a, b) => (a.pad.len - a.afst) - (b.pad.len - b.afst)), d = doelen[0];
    let tx, ty; if (d) { tx = d.x; ty = d.y; } else { const q = puntOpPad(G.paden[0], G.paden[0].len * .5); tx = q.x; ty = q.y; }
    k.hoek = Math.atan2(ty - k.y, tx - k.x); k.flits = 1; k.cd = 40;
    G.projectielen.push({ soort: 'bom', sx: k.x + Math.cos(k.hoek) * 22, sy: k.y - 16, tx, ty, t: 0, duur: 1, straal: 62, lo: 50 + 9 * G.wave, hi: 70 + 11 * G.wave, m: 1, brand: 0 });
    stof(k.x + Math.cos(k.hoek) * 24, k.y - 26, '#d9d2c8', 10); piep(120, .3, 'square', .08, 50); geheim('kanon'); return true;
  }
  if (w.molen && bij(w.molen, 30, -30)) { w.molen.snel = 7; piep(260, .3, 'triangle', .04, 520); geheim('molen'); return true; }
  if (w.vulkaan && Math.hypot(w.vulkaan.x - x, w.vulkaan.y - 50 - y) < 52) {
    const v = w.vulkaan;
    if (v.cd > 0) { zegIets(v.x, v.y - 110, 'De berg rust (' + Math.ceil(v.cd) + ' s)'); return true; }
    v.tikken++; v.gloed = .6; stof(v.x, v.y - 94, '#ff8a2a', 8); piep(90, .25, 'sawtooth', .06, 60);
    if (v.tikken >= 5) {
      v.tikken = 0; v.cd = 120; v.gloed = 3; G.schud = .5;
      for (let i = 0; i < 7; i++) { const e = G.vijanden[ri(0, Math.max(0, G.vijanden.length - 1))], q = e || puntOpPad(G.paden[0], G.paden[0].len * rnd(.2, .8)); G.projectielen.push({ soort: 'meteoor', tx: q.x + rnd(-20, 20), ty: q.y + rnd(-14, 14), t: -i * .3, duur: .5, straal: 54, lo: 50 + 8 * G.wave, hi: 80 + 10 * G.wave, m: 1 }); }
      geheim('vulkaan');
    }
    return true;
  }
  for (const b of w.boten) if (Math.hypot(b.x - x, b.y - 10 - y) < 30) {
    if (b.kist) { b.kist = false; geefGoud(15); zegIets(b.x, b.y - 44, '+15', '#ffd24a'); piep(660, .12, 'triangle', .05, 880); geheim('boot'); }
    else zegIets(b.x, b.y - 44, 'Ahoy!');
    return true;
  }
  return false;
}

/* ---------- tekenen van de levende laag ---------- */
function tekenWereldOnder(g, w, t) {
  const bio = w.bio, lava = w.L.palet === 'as';
  if (w.cfg.zee) {
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath();
    for (let x = -10; x <= W + 10; x += 12) { const y = w.zeeY(x) + 1.5 + Math.sin(t * 1.8 + x / 46) * 2.2; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.8;
    for (let i = 0; i < 16; i++) { const x = ((i * 97 + t * (i % 2 ? 9 : -7)) % (W + 60) + W + 60) % (W + 60) - 30, y = 500 + (i % 4) * 10 + Math.sin(t + i) * 1.5; g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x, y - 3.5, x + 9, y); g.stroke(); }
  }
  if (w.rivier) {
    g.save(); g.strokeStyle = lava ? 'rgba(255,240,170,.75)' : 'rgba(255,255,255,.5)'; g.lineWidth = lava ? 3 : 2; g.lineCap = 'round'; g.setLineDash(lava ? [6, 30] : [12, 22]); g.lineDashOffset = -t * (lava ? 7 : 24);
    for (const o of [-7, 6]) { g.beginPath(); w.rivier.pts.forEach((q, i) => i ? g.lineTo(q.x + o, q.y) : g.moveTo(q.x + o, q.y)); g.stroke(); g.lineDashOffset -= 17; }
    g.restore();
    if (lava) for (let i = 0; i < 7; i++) { const q = w.rivier.pts[(i * 13 + 5) % w.rivier.pts.length], f = (t * .5 + i * .37) % 1; if (q.y < 60) continue; g.globalAlpha = 1 - f; ell(g, q.x + Math.sin(i * 9) * 8, q.y, 2 + f * 5, 1.5 + f * 3); g.strokeStyle = '#ffe27a'; g.lineWidth = 1.6; g.stroke(); g.globalAlpha = 1; }
  }
  for (const p of w.poelen) { const f = (t * .4 + p.x) % 1; g.globalAlpha = (1 - f) * .5; g.strokeStyle = '#d6fff0'; g.lineWidth = 1.4; ell(g, p.x + Math.sin(p.y) * p.rx * .4, p.y, 3 + f * 12, 1.5 + f * 5); g.stroke(); g.globalAlpha = 1; }
  if (w.vis) {
    const v = w.vis, f = v.t / 1.1, hoog = Math.sin(f * Math.PI) * 26;
    g.globalAlpha = .7 * (1 - f); g.strokeStyle = '#fff'; g.lineWidth = 1.6; ell(g, v.x, v.y, 5 + f * 16, 2 + f * 6); g.stroke(); g.globalAlpha = 1;
    if (!v.gepakt) { g.save(); g.translate(v.x + (f - .5) * 16, v.y - hoog); g.rotate((f - .5) * 2.4); g.beginPath(); g.ellipse(0, 0, 8, 4, 0, 0, TAU); vul(g, lava ? '#ff9a3a' : '#ffb04a', LIJN, 1.5); poly(g, [-7, 0, -13, -5, -13, 5]); vul(g, lava ? '#ffd24a' : '#ff8a3a', LIJN, 1.3); ell(g, 4, -1, 1, 1); vul(g, LIJN, null); g.restore(); }
  }
  for (const b of w.boten) tekenBoot(g, b, t);
  for (const c of w.wolk) { g.fillStyle = 'rgba(10,25,40,.075)'; ell(g, c.x, c.y, c.rx, c.rx * .42); g.fill(); }
}
function tekenBoot(g, b, t) {
  const dob = Math.sin(t * 2 + b.y) * 1.6;
  g.save(); g.translate(b.x, b.y + dob);
  if (!b.pad) g.scale(b.v >= 0 ? 1 : -1, 1);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-26, 3); g.quadraticCurveTo(-36, 6, -46 - Math.sin(t * 3) * 3, 4); g.stroke();
  if (b.soort === 'zeil') {
    g.beginPath(); g.moveTo(-26, -8); g.lineTo(28, -8); g.quadraticCurveTo(24, 6, 12, 6); g.lineTo(-16, 6); g.quadraticCurveTo(-24, 4, -26, -8); g.closePath(); vul(g, '#8a5a33', LIJN, 2);
    lijn(g, -22, -3, 24, -3, '#b9804a', 2.4);
    lijn(g, 0, -8, 0, -52, LIJN, 3); lijn(g, 0, -8, 0, -52, '#6b4526', 1.6);
    g.beginPath(); g.moveTo(3, -48); g.quadraticCurveTo(26 + Math.sin(t * 1.5) * 2, -32, 3, -14); g.closePath(); vul(g, '#f4ecd8', LIJN, 1.8);
    g.beginPath(); g.moveTo(3, -36); g.quadraticCurveTo(17, -31, 3, -26); g.closePath(); g.fillStyle = ORANJE; g.fill();
    poly(g, [-3, -44, -18, -14, -3, -14]); vul(g, '#e9dfc6', LIJN, 1.6);
    poly(g, [0, -52, 10, -55 + Math.sin(t * 5) * 1.5, 0, -59]); vul(g, '#cf4034', LIJN, 1.3);
    poppetje(g, -12, -8, { lijf: '#2f6fd6', hoed: 'muts', hoedkleur: '#cf4034', s: .8 });
    if (b.kist) { rr(g, 12, -16, 9, 8, 1.5); vul(g, '#c9a04a', LIJN, 1.4); }
  } else {
    g.beginPath(); g.moveTo(-15, -4); g.lineTo(16, -4); g.quadraticCurveTo(13, 5, 6, 5); g.lineTo(-8, 5); g.quadraticCurveTo(-13, 4, -15, -4); g.closePath(); vul(g, '#9a6c3c', LIJN, 1.8);
    const slag = Math.sin(t * 3); lijn(g, 0, -4, 8 * slag, 8, '#6b4526', 2);
    poppetje(g, -1, -3, { lijf: '#4b8f3f', hoed: 'stro', s: .8 });
    if (b.kist) { rr(g, 6, -10, 7, 6, 1.5); vul(g, '#c9a04a', LIJN, 1.3); }
  }
  g.restore();
}
function wereldObjecten(g, w, t) {
  const uit = [];
  if (w.molen) uit.push({ y: w.molen.y + 6, f: () => {
    const m = w.molen; g.save(); g.translate(m.x, m.y);
    grondschaduw(g, 2, 5, 27, 9);
    poly(g, [-15, 4, -9, -40, 9, -40, 15, 4]); vul(g, '#eee4cc');
    poly(g, [4, 3, 3, -39, 8, -39, 14, 3]); g.fillStyle = 'rgba(90,70,50,.2)'; g.fill();
    poly(g, [-12, -40, 0, -55, 12, -40]); vul(g, '#8a4a2f'); rr(g, -4, -8, 8, 12, 4); vul(g, '#6b4526');
    g.translate(0, -43); g.rotate(m.hoek);
    for (let k = 0; k < 4; k++) { g.rotate(TAU / 4); lijn(g, 0, 0, 0, -36, LIJN, 3.2); rr(g, 1.5, -36, 10, 25, 2); vul(g, '#f6eedc', LIJN, 1.6); lijn(g, 6.5, -34, 6.5, -13, 'rgba(60,40,20,.35)', 1); }
    ell(g, 0, 0, 3.4, 3.4); vul(g, '#6b4526'); g.restore();
  } });
  if (w.kanon) uit.push({ y: w.kanon.y + 8, f: () => {
    const k = w.kanon, klaar = k.cd <= 0; g.save(); g.translate(k.x, k.y);
    grondschaduw(g, 2, 9, 32, 11);
    poly(g, [-26, 6, -23, -12, 23, -12, 26, 6]); vul(g, '#c9c0ae'); g.fillStyle = 'rgba(90,70,50,.22)'; poly(g, [6, 5, 6, -11, 22, -11, 25, 5]); g.fill();
    ell(g, 0, -12, 23, 8); vul(g, '#b3aa98');
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; rr(g, Math.cos(a) * 21 - 4, -12 + Math.sin(a) * 7 - 7, 8, 8, 1.5); vul(g, '#d6cebc', LIJN, 1.5); }
    g.save(); g.translate(0, -17); const links = Math.cos(k.hoek) < 0; if (links) g.scale(-1, 1); g.rotate(-.35 - Math.max(0, k.flits) * .2); g.translate(-Math.max(0, k.flits) * 6, 0);
    rr(g, -8, -6, 34, 12, 5); vul(g, '#3a3f48'); rr(g, 22, -7.5, 6, 15, 2); vul(g, '#2a2e36'); rr(g, -6, -3.5, 24, 3, 1.5); g.fillStyle = 'rgba(255,255,255,.22)'; g.fill();
    g.restore();
    for (const d of [-9, 9]) { ell(g, d, -8, 6, 6); vul(g, '#7a4a22'); ell(g, d, -8, 2, 2); vul(g, '#3a2a18', null); }
    for (const [bx, by] of [[18, 0], [24, 0], [21, -5]]) { ell(g, bx, by, 3.6, 3.6); vul(g, '#2f3138', LIJN, 1.3); }
    if (klaar) { const f = Math.sin(t * 6) * 1.5; poly(g, [-4, -40, 0, -52 - f, 4, -40]); vul(g, '#ffb03a', '#c9401a', 1.4); }
    else { g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); g.arc(0, -44, 7, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - k.cd / 40)); g.stroke(); }
    g.restore();
  } });
  if (w.trol) uit.push({ y: w.trol.y + 6, f: () => {
    const tr = w.trol, slaap = tr.staat === 'slaap', stamp = tr.staat === 'stamp', adem = Math.sin(t * (slaap ? 1.6 : 3)) * 1.2;
    const sprong = stamp ? Math.sin(Math.min(1, tr.t / .45) * Math.PI) * 26 : 0;
    g.save(); g.translate(tr.x, tr.y); grondschaduw(g, 2, 8, 30 - sprong * .3, 10);
    g.translate(0, -sprong);
    for (const d of [-13, 13]) { rr(g, d - 8, -6, 16, 14, 6); vul(g, '#5f7f58', LIJN, 2); }
    ell(g, 0, -20 - adem * .5, 25, 21 + adem); vul(g, '#6f9666', LIJN, 2.2);
    ell(g, -4, -17, 15, 12); g.fillStyle = '#9fbf8a'; g.fill();
    for (const [mx, my, mr] of [[-17, -30, 6], [14, -32, 5], [19, -18, 4]]) { ell(g, mx, my, mr, mr * .7); g.fillStyle = '#3f7a3a'; g.fill(); }
    for (const d of [-1, 1]) { g.save(); g.translate(d * 22, -24); g.rotate(d * (stamp ? -2.2 : .25)); rr(g, -6, 0, 12, 24, 6); vul(g, '#6f9666', LIJN, 2); ell(g, 0, 24, 7, 6); vul(g, '#7fa878', LIJN, 2); g.restore(); }
    const hy = -44 - adem + (slaap ? 4 : 0);
    ell(g, 0, hy, 17, 14); vul(g, '#7fa878', LIJN, 2.2);
    for (const d of [-1, 1]) { poly(g, [d * 14, hy - 4, d * 25, hy - 9, d * 16, hy + 4]); vul(g, '#7fa878', LIJN, 1.8); }
    ell(g, 0, hy + 3, 6, 5); vul(g, '#5f8a58', LIJN, 1.6);
    for (const d of [-5, 5]) { poly(g, [d - 2, hy + 9, d, hy + 3, d + 2, hy + 9]); vul(g, '#fff8e0', LIJN, 1.2); }
    if (slaap) { for (const d of [-7, 7]) { g.beginPath(); g.arc(d, hy - 3, 3.4, .2, Math.PI - .2); vul(g, null, LIJN, 1.8); } }
    else { for (const d of [-7, 7]) { ell(g, d, hy - 4, 3.6, stamp ? 4 : 2.4); vul(g, stamp ? '#ffd24a' : '#fff', LIJN, 1.5); ell(g, d, hy - 4, 1.4, 1.4); vul(g, LIJN, null); } }
    poly(g, [-9, hy - 12, 0, hy - 30, 9, hy - 12]); vul(g, '#8a5fc0', LIJN, 1.8); ell(g, 0, hy - 30, 3, 3); vul(g, '#fff', LIJN, 1.3);
    g.restore();
    if (slaap) { g.font = LETTER(15); g.textAlign = 'center'; for (let i = 0; i < 3; i++) { const f = (t * .5 + i / 3) % 1; g.globalAlpha = 1 - f; g.fillStyle = '#fff'; g.fillText('z', tr.x + 22 + f * 14, tr.y - 62 - f * 24); } g.globalAlpha = 1; }
  } });
  for (const d of w.dieren) uit.push({ y: d.y, f: () => {
    const hop = d.sprong > 0 ? Math.sin((1 - d.sprong) * Math.PI) * 14 : 0, stap = d.loopt ? Math.sin(t * 12 + d.hx) * 1.5 : 0;
    grondschaduw(g, d.x, d.y + 1, 11, 3.6);
    g.save(); g.translate(d.x, d.y - hop); g.scale(d.kijk, 1);
    lijn(g, -5, -2, -5 + stap, 2, LIJN, 2.6); lijn(g, 5, -2, 5 - stap, 2, LIJN, 2.6);
    const wol = d.goud ? ['#b8901c', '#f1c232', '#fff0a0'] : ['#cfc8ba', '#f6f1e6', '#ffffff'];
    kruin(g, [[-5, -9, 6.5], [4, -9, 6.5], [0, -13, 6.5]], wol);
    ell(g, 10, -11, 4.6, 4); vul(g, '#3a3430', LIJN, 1.5); ell(g, 11.4, -11.6, .9, .9); vul(g, '#fff', null);
    g.restore();
    if (d.goud) { const f = (t * 2) % 1; g.globalAlpha = 1 - f; g.fillStyle = '#fff6b0'; ell(g, d.x - 8 + f * 16, d.y - 20 - f * 8, 1.8, 1.8); g.fill(); g.globalAlpha = 1; }
  } });
  if (w.kikker) uit.push({ y: w.kikker.y, f: () => {
    const k = w.kikker, hop = k.sprong > 0 ? Math.sin((1 - k.sprong) * Math.PI) * 20 : 0;
    grondschaduw(g, k.x, k.y + 1, 7, 2.6); g.save(); g.translate(k.x, k.y - hop);
    ell(g, 0, -4, 7.5, 5.5); vul(g, '#5fb04a', LIJN, 1.6); ell(g, -2, -5, 4, 2.5); g.fillStyle = '#8fd66a'; g.fill();
    for (const d of [-4, 4]) { ell(g, d, -9, 2.8, 2.8); vul(g, '#8fd66a', LIJN, 1.3); ell(g, d, -9, 1, 1.2); vul(g, LIJN, null); }
    if (k.prins) { poly(g, [-5, -12, -5.5, -18, -2.5, -15, 0, -19, 2.5, -15, 5.5, -18, 5, -12]); vul(g, '#f1c232', LIJN, 1.2); }
    g.restore();
  } });
  if (w.kabouter && !w.kabouter.weg) uit.push({ y: w.kabouter.y + 2, f: () => {
    const k = w.kabouter, op = k.zicht > 0 ? Math.min(1, (4 - k.zicht) * 4, k.zicht * 4) : 0;
    g.save(); g.translate(k.x, k.y);
    if (op > 0) { g.save(); g.beginPath(); g.rect(-20, -44, 40, 40); g.clip(); g.translate(0, (1 - op) * 22 - 6);
      rr(g, -5, -10, 10, 12, 4); vul(g, '#2f6fd6', LIJN, 1.6); ell(g, 0, -13, 5, 4.6); vul(g, '#f3cfa6', LIJN, 1.6);
      g.beginPath(); g.moveTo(-5, -11); g.quadraticCurveTo(0, -1, 5, -11); g.closePath(); vul(g, '#ffffff', LIJN, 1.3);
      poly(g, [-6, -15, 0, -30, 6, -15]); vul(g, '#cf4034', LIJN, 1.6); ell(g, -1.8, -13.6, .8, 1); vul(g, LIJN, null); ell(g, 1.8, -13.6, .8, 1); vul(g, LIJN, null);
      g.restore(); }
    kruin(g, [[-8, -3, 8], [8, -4, 8.5], [0, -8, 9]], w.bio.bos[0]);
    g.restore();
  } });
  for (const k of w.kraaien) if (k.vlucht <= 0) uit.push({ y: k.hy + 60, f: () => {
    g.save(); g.translate(k.hx, k.hy + Math.sin(t * 2 + k.fase) * .6);
    ell(g, 0, 0, 6, 4.2); vul(g, '#23202a', LIJN, 1.4); ell(g, 5, -3, 3.4, 3); vul(g, '#23202a', LIJN, 1.4); poly(g, [7.5, -3.5, 12, -2.5, 7.5, -1.5]); vul(g, '#e6a020', LIJN, 1); ell(g, 5.6, -3.6, .8, .8); vul(g, '#fff', null); poly(g, [-5, 0, -11, 2, -5, 3]); vul(g, '#23202a', LIJN, 1.2);
    g.restore();
  } });
  return uit;
}
function tekenWereldBoven(g, w, t) {
  const soort = w.bio.zweef;
  for (const z of w.zweef) {
    if (soort === 'vuurvlieg') { const a = .35 + .65 * Math.abs(Math.sin(t * 1.7 * z.s + z.f)); const gl = g.createRadialGradient(z.x, z.y, 0, z.x, z.y, 8); gl.addColorStop(0, 'rgba(230,255,160,' + a + ')'); gl.addColorStop(1, 'rgba(230,255,160,0)'); g.fillStyle = gl; g.fillRect(z.x - 8, z.y - 8, 16, 16); }
    else if (soort === 'vonk') { g.globalAlpha = .5 + .5 * Math.sin(t * 5 + z.f); g.fillStyle = z.k ? '#ff9a3a' : '#ffe27a'; ell(g, z.x, z.y, 1.7, 1.7); g.fill(); g.globalAlpha = 1; }
    else if (soort === 'sneeuw') { g.fillStyle = 'rgba(255,255,255,.9)'; ell(g, z.x, z.y, 1.4 + z.s, 1.4 + z.s); g.fill(); }
    else if (soort === 'blad') { g.save(); g.translate(z.x, z.y); g.rotate(t * 2 * z.s + z.f); g.beginPath(); g.ellipse(0, 0, 4.2, 2, 0, 0, TAU); g.fillStyle = ['#e2742a', '#c8402a', '#e6c63a'][z.k]; g.fill(); g.restore(); }
    else { const kl = ['#ffffff', '#ffd84a', '#ff9ac0'][z.k], f = Math.abs(Math.sin(t * 10 + z.f)) * 3.4 + .6; g.fillStyle = kl; poly(g, [z.x, z.y, z.x - f, z.y - 3, z.x - f, z.y + 3]); g.fill(); poly(g, [z.x, z.y, z.x + f, z.y - 3, z.x + f, z.y + 3]); g.fill(); }
  }
  for (const k of w.kraaien) if (k.vlucht > 0) {
    const f = klem(Math.min(12 - k.vlucht, k.vlucht) / 1.5, 0, 1), x = k.hx + Math.sin(t * 1.3 + k.fase) * 70 * f, y = k.hy - 70 * f + Math.cos(t * 1.7 + k.fase) * 20 * f, fl = Math.sin(t * 16 + k.fase) * 7;
    g.strokeStyle = '#23202a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9, y - fl); g.lineTo(x, y); g.lineTo(x + 9, y - fl); g.stroke(); ell(g, x, y, 3.4, 2.6); g.fillStyle = '#23202a'; g.fill();
  }
  if (w.vogels) for (let i = 0; i < 5; i++) {
    const rij = Math.ceil(i / 2), kant = i % 2 ? 1 : -1, x = w.vogels.x - Math.sign(w.vogels.v) * rij * 14, y = w.vogels.y + kant * rij * 9, fl = Math.sin(t * 9 + i) * 3.2;
    g.strokeStyle = 'rgba(30,35,50,.8)'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 6, y - fl); g.lineTo(x, y); g.lineTo(x + 6, y - fl); g.stroke();
  }
  if (w.vuurtoren) { const v = w.vuurtoren, a = t * .9; g.save(); g.translate(v.x, v.y - 74); g.rotate(a); const gr = g.createLinearGradient(0, 0, 150, 0); gr.addColorStop(0, 'rgba(255,240,170,.42)'); gr.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = gr; poly(g, [0, -3, 150, -26, 150, 26, 0, 3]); g.fill(); g.restore(); }
  if (w.vulkaan) {
    const v = w.vulkaan;
    for (let i = 0; i < 6; i++) { const f = (t * .16 + i / 6) % 1; g.globalAlpha = (1 - f) * .5; ell(g, v.x + Math.sin(i * 5 + t * .3) * 10 + f * 26, v.y - 96 - f * 80, 8 + f * 18, 7 + f * 14); g.fillStyle = v.gloed > 0 ? '#ff9a4a' : '#6a6068'; g.fill(); }
    g.globalAlpha = 1;
    if (v.gloed > 0) { const gl = g.createRadialGradient(v.x, v.y - 92, 2, v.x, v.y - 92, 70); gl.addColorStop(0, 'rgba(255,170,60,' + Math.min(.8, v.gloed) + ')'); gl.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = gl; g.fillRect(v.x - 70, v.y - 162, 140, 140); }
  }
  if (w.bio.mist) for (let i = 0; i < 5; i++) { const x = ((i * 260 + t * (8 + i * 2)) % (W + 400)) - 200, y = 130 + i * 78; g.save(); g.translate(x, y); g.scale(1, .36); const gr = g.createRadialGradient(0, 0, 10, 0, 0, 190); gr.addColorStop(0, 'rgba(220,240,235,.15)'); gr.addColorStop(1, 'rgba(220,240,235,0)'); g.fillStyle = gr; g.fillRect(-190, -190, 380, 380); g.restore(); }
}
