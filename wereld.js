'use strict';
/* Dijkwacht: de wereld om het pad heen. Dichte, gelaagde achtergrond per bioom, levende elementen en verstopte geheimen. */
const BIOOM = {
  weide:  { gras: ['#7cb848', '#93cd5c', '#62a03b'], bos: [['#2c7434', '#48a044', '#86d062'], ['#2a6a4c', '#3f9060', '#74c486']], mix: [['loof', .68], ['den', .2], ['rots', .12]], bloem: ['#ffffff', '#ffd84a', '#ff8fb0'], pad: ['#8a6238', '#d2ab72', '#e6c994'], water: ['#3a8fc2', '#7fcbe6'], zweef: 'vlinder', dicht: .5, licht: 'rgba(255,244,190,.16)' },
  woud:   { gras: ['#3f8a4c', '#55a85e', '#2d6c3d'], bos: [['#1c5236', '#2c774a', '#5cb46e'], ['#1f5f55', '#2f8a72', '#66c7a2']], mix: [['loof', .6], ['zwam', .28], ['rots', .12]], bloem: ['#9ff0ff', '#d6a6ff', '#fff7a0'], pad: ['#6a5638', '#c2a878', '#dac695'], water: ['#2a80a6', '#6accdc'], zweef: 'vuurvlieg', dicht: .38, licht: 'rgba(190,255,220,.14)' },
  herfst: { gras: ['#b39c46', '#c9b65a', '#927e38'], bos: [['#9c431a', '#d2742a', '#f4ad52'], ['#84301f', '#c04c2c', '#ee8a52'], ['#85761f', '#b9a72e', '#e6d562']], mix: [['loof', .62], ['rots', .2], ['dood', .18]], bloem: ['#ffffff', '#e85a3a', '#ffd84a'], pad: ['#7a5632', '#c49f6c', '#dabd8c'], water: ['#4a8fb0', '#86c8de'], zweef: 'blad', dicht: .5, licht: 'rgba(255,220,150,.18)' },
  moeras: { gras: ['#567a5c', '#69906c', '#43634b'], bos: [['#1f4438', '#2f6450', '#55906f'], ['#2b4a4f', '#3c6a70', '#62989c']], mix: [['dood', .42], ['loof', .38], ['rots', .2]], bloem: ['#b9ffe9', '#d6a6ff'], pad: ['#5c4e3c', '#a8977a', '#c2b294'], water: ['#2f5f58', '#5c9c8a'], zweef: 'vuurvlieg', dicht: .45, mist: true, licht: 'rgba(170,230,255,.10)' },
  as:     { gras: ['#504b49', '#625b57', '#3c3837'], bos: [['#231e1c', '#3a302c', '#5c4d45']], mix: [['dood', .38], ['rots', .37], ['spies', .25]], bloem: ['#ff8a3a', '#ffd24a'], pad: ['#43372f', '#8a7668', '#a59282'], water: ['#d8421a', '#ffb43a'], zweef: 'vonk', dicht: .52, licht: 'rgba(255,140,70,.14)' },
  sneeuw: { gras: ['#e6edf4', '#f7fafd', '#cbd9e6'], bos: [['#28574e', '#3d7c6c', '#eef6fa'], ['#31566a', '#48798e', '#f2f8fc']], mix: [['den', .6], ['rots', .22], ['loof', .12], ['ijskristal', .06]], bloem: [], pad: ['#78736a', '#b8b1a4', '#d2ccbe'], water: ['#8cc2e0', '#dcf0fa'], zweef: 'sneeuw', dicht: .46, licht: 'rgba(255,255,255,.2)', pol: 'sneeuw', bodem: '#b4c8da' },
  grot:   { gras: ['#4a4653', '#5b5666', '#37343f'], bos: [['#2a2833', '#3e3b4a', '#5c5873']], mix: [['rots', .34], ['kristal', .24], ['zwam', .2], ['stalagmiet', .22]], bloem: [], pad: ['#383440', '#76707e', '#908a98'], water: ['#28688a', '#5cb2d2'], zweef: 'vuurvlieg', dicht: .5, licht: 'rgba(150,170,255,.10)', pol: 'steen', kaal: true, donker: true },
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
  const cfg = L.wereld || {}, w = { L, cfg, bio: BIOOM[L.palet], r: zaadRng(L.zaad * 13 + 7), ruis: maakRuis(L.zaad + 3), poelen: [], props: [], vast: [], dieren: [], boten: [], zweef: [], kraaien: [], vogels: null, vogelIn: 12, vis: null, visIn: 6, wolk: [],
    vuren: [], rokers: [], lichten: [], tikbaar: [], beestjes: [], meeuwen: [], eenden: [], glinsters: [], bellen: [], schuim: [], terras: [], terrasH: 11, opTerras: () => false, ijsmeer: null, steiger: null };
  if (cfg.rivieren) { w.rivieren = cfg.rivieren.map(v => { const p = maakPad(v.pts); return { pad: p, pts: p.pts, breed: v.breed || 38 }; }); w.rivier = w.rivieren[0]; }
  else if (cfg.rivier) { const pts = cfg.rivier === 'auto' ? kiesRivier(paden, w.r) : cfg.rivier; if (pts) { const p = maakPad(pts); w.rivier = { pad: p, pts: p.pts, breed: 34 }; } }
  w.zeeY = x => 486 + 7 * Math.sin(x / 70);
  w.nat = (x, y, m) => {
    m = m || 0;
    if (cfg.zee && y > w.zeeY(x) - m) return true;
    for (const v of w.rivieren || (w.rivier ? [w.rivier] : [])) { const R = (v.breed / 2 + m) ** 2; for (const q of v.pts) if ((q.x - x) ** 2 + (q.y - y) ** 2 < R) return true; }
    for (const [mx, my, rx, ry] of cfg.meren || []) if (((x - mx) / (rx + m)) ** 2 + ((y - my) / (ry + m)) ** 2 < 1) return true;
    if (cfg.zeevlak) { const Z = cfg.zeevlak; let in_ = false, d = 1e9; for (let i = 0, j = Z.length - 1; i < Z.length; j = i++) { const [xi, yi] = Z[i], [xj, yj] = Z[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) in_ = !in_; if (m) { const dx = xj - xi, dy = yj - yi, t = klem(((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1); d = Math.min(d, Math.hypot(x - xi - dx * t, y - yi - dy * t)); } } if (in_ || d < m) return true; }
    for (const p of w.poelen) if (((x - p.x) / (p.rx + m)) ** 2 + ((y - p.y) / (p.ry + m)) ** 2 < 1) return true;
    return false;
  };
  w.plaat = !!L.thema && typeof KAARTLAP !== 'undefined' && !!KAARTLAP[+plaatNr(L)];      // er is een gerenderd landschap
  maakOpeningen(w, L, paden);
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
  if (w.L.thema) return vulLandschap(w, paden, plekken);      // gerenderd landschap: leven.js zet alleen neer wat beweegt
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
  const raaktPad = (x0, x1, y0, y1) => { for (const p of paden) for (const q of p.pts) if (q.x > x0 - 22 && q.x < x1 + 22 && q.y > y0 - 22 && q.y < y1 + 22) return true; return false; };
  const raaktPlek = (x0, x1, y0, y1) => { for (const q of plekken) if (q.x + 24 > x0 && q.x - 24 < x1 && q.y + 18 > y0 && q.y - 2 < y1) return true; return false; };
  const past = (soort, x, y, m) => { const mt = MAAT[soort]; return !mt || !(raaktPad(x - mt[0] * m, x + mt[0] * m, y - mt[1] * m, y + 2) || raaktPlek(x - mt[0] * m, x + mt[0] * m, y - mt[1] * m, y + 2)); };

  for (const o of w.openingen) if (o.soort !== 'bres') w.vast.push({ x: o.x, y: o.y - (o.soort === 'boot' ? 0 : 30), r: o.soort === 'boot' ? 34 : o.soort === 'poort' ? 84 : 66 });      // ruimte voor schip, grot en poort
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
    uit: for (const af of [76, 90, 104, 64]) for (const p of paden) for (const f of [.5, .4, .62, .3, .72, .2, .56, .35, .67, .8, .14]) for (const z of [1, -1]) {
      if (p.dicht) continue;
      const q = puntOpPad(p, p.len * f), x = q.x - q.dy * af * z, y = q.y + q.dx * af * z;
      if (x > 70 && x < W - 70 && y > 120 && y < H - 80 && droog(x, y, 54, 60, 16)) { w.trol = reserveer({ x, y, staat: 'slaap', tikken: 0, t: 0, cd: 0 }, 38); break uit; }
    }
  }
  if (cfg.molen) { const q = zoek((x, y) => droog(x, y, 84, 78, 24), 120, W - 120, 170, H - 150); if (q) w.molen = reserveer({ x: q.x, y: q.y, hoek: .5, snel: .5 }, 46); }
  if (cfg.zee) { const q = zoek((x, y) => padVrij(x, y, 64, 70) && plekVrij(x, y, 60, 70) && !w.opTerras(x, y, 30) && past('vuurtoren', x, y, 1), 240, 720, 470, 472); if (q) { q.y = w.zeeY(q.x) - 8; w.vuurtoren = reserveer({ x: q.x, y: q.y }, 34); w.props.push({ x: q.x, y: q.y, soort: 'vuurtoren', m: 1 }); } }
  if (L_is(w, 'woud') || (L_is(w, 'grot') && cfg.trol)) { const q = zoek((x, y) => droog(x, y, 62, 70, 24) && padVrij(x, y, 62, 80) && past('zwamhuis', x, y, 1), 110, W - 110, 170, H - 90); if (q) { reserveer(q, 44); w.props.push({ x: q.x, y: q.y, soort: 'zwamhuis', m: 1 }); w.lichten.push({ x: q.x, y: q.y - 24, kleur: '#ffe27a', s: 46 }); } }
  for (let i = 0; i < (cfg.ruines || 0); i++) {
    const q = zoek((x, y) => droog(x, y, 56, 58, 22) && padVrij(x, y, 56, 60) && plekVrij(x, y, 58, 56) && past('ruine', x, y, 1), 60, W - 60, 120, H - 60);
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
      if (!w.props.some(o => o.soort === 'poorttoren' && Math.hypot(o.x - tx, o.y - ty) < 30) && padVrij(tx, ty, 34)) { w.props.push({ x: tx, y: ty, soort: 'poorttoren', m: 1, uitgang: true }); w.vast.push({ x: tx, y: ty, r: 24 }); }
      const rx = a.x - a.dy * 40 * z, ry = a.y + a.dx * 40 * z; if (p.dicht || w.props.some(o => o.soort === 'rots' && Math.hypot(o.x - rx, o.y - ry) < 20)) continue;
      w.props.push({ x: rx, y: ry, soort: 'rots', m: 1.5, k: 0 }); w.vast.push({ x: rx, y: ry, r: 22 });
    }
  }
  strooiDecor(w, paden, plekken, { r, zoek, padVrij, plekVrij, vastVrij, past });
  for (let gy = 64; gy < H + 26; gy += 19) for (let gx = -8; gx < W + 12; gx += 21) {      // dicht bos, open weides
    const x = gx + (r() - .5) * 16, y = gy + (r() - .5) * 12, n = w.ruis(x, y), bos = n > bio.dicht;
    if (!bos && r() > .07) continue;
    if (bos && r() > ((L_is(w, 'as') || bio.kaal) ? .5 : .86)) continue;
    if (!padVrij(x, y, 40) || !plekVrij(x, y, 46) || w.nat(x, y, cfg.zee ? 26 : 13) || !vastVrij(x, y, 8)) continue;
    let py = y;
    if (w.opTerras(x, y, -4)) py = y - w.terrasH; else if (w.opTerras(x, y - w.terrasH, 3)) continue;      // op het terras staan dingen hoger; niets op de rotswand
    let soort = 'struik';
    if (bos) { let t = r(); for (const [s, kans] of bio.mix) { if (t < kans) { soort = s; break; } t -= kans; } }
    else if (r() < .35) soort = 'rots';
    const m = (bos ? .82 : .7) + r() * .5;
    if (!past(soort, x, py, m)) { if (!bos || r() < .5 || !past('struik', x, py, .9)) continue; soort = r() < .3 ? 'rots' : 'struik'; }      // te hoog voor deze plek: hooguit een struik
    w.props.push({ x, y: py, soort, m: soort === 'struik' || soort === 'rots' ? Math.min(m, .9) : m, k: Math.floor(r() * bio.bos.length), v: Math.floor(r() * 3) });
  }
  for (let i = 0; i < (bio.zweef === 'sneeuw' ? 60 : 30); i++) w.zweef.push({ x: r() * W, y: 60 + r() * (H - 80), f: r() * TAU, s: .6 + r() * .8, k: Math.floor(r() * 3) });
  if (!L_is(w, 'as') && !bio.mist) for (let i = 0; i < 2; i++) w.wolk.push({ x: r() * W, y: 120 + r() * 300, rx: 150 + r() * 90, v: 7 + r() * 5 });
  strooiLeven(w, paden, { r, zoek, droog });
  w.props.sort((a, b) => a.y - b.y);
}
function L_is(w, palet) { return w.L.palet === palet; }
/* Halve breedte en hoogte per soort decor: daarmee blijft alles van pad en bouwplaats af. */
const MAAT = { kampvuur: [14, 24], tent: [23, 38], wegwijzer: [17, 32], hooiberg: [21, 29], put: [17, 43], kar: [29, 31], ton: [14, 20], stronk: [12, 21], stam: [19, 12], lantaarn: [12, 30], hut: [31, 58], ijskristal: [11, 27], sneeuwpop: [16, 42], iglo: [20, 20],
  stalagmiet: [11, 28], mijnkar: [13, 23], ertshoop: [27, 25], mijningang: [39, 51], yurt: [24, 36], vaandel: [13, 42], ribben: [30, 20], totem: [18, 45], paalhut: [25, 57], riet: [10, 22], vlonder: [22, 9], graf: [7, 20], beeld: [23, 52], zuil: [25, 11], pompoen: [14, 15],
  vogelverschrikker: [18, 45], obelisk: [11, 50], schedel: [27, 41], spies: [11, 25], menhir: [8, 31], uilboom: [35, 86], loof: [22, 50], den: [15, 62], dood: [15, 38], zwam: [19, 38], kristal: [10, 27], rots: [15, 15], struik: [14, 18], ruine: [26, 56], vuurtoren: [19, 92], zwamhuis: [44, 78],
  kamp: [51, 48], yurtkamp: [61, 73], kerkhof: [42, 37], hutgroep: [56, 58], steenkring: [41, 47] };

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
    const q = h.zoek((x, y) => vrijVoor(x, y, br, hg) && h.past(soort, x, y, (o && o.m) || 1) && (!test || test(x, y)), 50, W - 50, 104, H - 56); if (!q) return null;
    const p = Object.assign({ x: q.x, y: q.y, soort, m: 1, v: v6() }, o); w.props.push(p); w.vast.push({ x: q.x, y: q.y, r: br }); return p;
  };
  const erbij = (c, dx, dy, soort, o) => { const p = Object.assign({ x: c.x + dx, y: c.y + dy, soort, m: 1, v: v6() }, o); w.props.push(p); return p; };
  const langsPad = (soort, br, hg, o) => {
    for (let i = 0; i < 70; i++) {
      const p = paden[Math.floor(r() * paden.length)], q = puntOpPad(p, 70 + r() * Math.max(10, p.len - 150)), z = r() < .5 ? 1 : -1, off = 29 + br, x = q.x - q.dy * off * z, y = q.y + q.dx * off * z;
      if (x < 40 || x > W - 40 || y > H - 50 || hud(x, y)) continue;
      if (!h.padVrij(x, y, 26 + br, hg) || !h.plekVrij(x, y, 36 + br, hg) || w.nat(x, y, br + 8) || !h.vastVrij(x, y, br + 3) || w.opTerras(x, y, br + 4) || !h.past(soort, x, y, 1)) continue;
      const pr = Object.assign({ x, y, soort, m: 1, v: v6() }, o); w.props.push(pr); w.vast.push({ x, y, r: br + 3 }); return pr;
    }
    return null;
  };
  const licht = (x, y, kleur, s) => w.lichten.push({ x, y, kleur, s, f: r() * TAU });
  const tik = (o, soort, dy, straal) => w.tikbaar.push({ o, soort, x: o.x, y: o.y + dy, r: straal });
  const kamp = tentKleur => {
    const c = zet('kampvuur', 38, 40, null, (x, y) => h.past('kamp', x, y, 1)); if (!c) return null;
    w.vuren.push({ x: c.x, y: c.y, m: 1, fel: 0 }); erbij(c, -27, -9, 'tent', { kleur: tentKleur }); erbij(c, 25, 6, 'stam', { m: .8 }); if (r() < .6) erbij(c, 23, -17, 'ton', { m: .85 });
    return c;
  };
  const lantaarns = (n, kleur, s) => { for (let i = 0; i < n; i++) { const l = langsPad('lantaarn', 6, 30, { kleur }); if (l) licht(l.x + 8, l.y - 21, kleur, s); } };

  if (pal === 'weide' || pal === 'avond') {
    const hut = zet('hut', 38, 60, { licht: pal === 'avond' }, (x, y) => h.past('hutgroep', x, y, 1));
    if (hut) { w.rokers.push({ x: hut.x + 13, y: hut.y - 58 }); erbij(hut, 31, 6, 'hek', { n: 3 }); erbij(hut, -37, 5, 'ton', { m: .85 }); if (pal === 'avond') licht(hut.x, hut.y - 12, '#ffd27a', 54); }
    const put = zet('put', 18, 46); if (put) tik(put, 'put', -16, 20);
    for (let i = 0; i < 3; i++) zet('hooiberg', 19, 30, null, (x, y) => w.ruis(x, y) < w.bio.dicht + .05);
    langsPad('wegwijzer', 11, 32); langsPad('kar', 23, 30);
    if (!cfg.zee || r() < .5) kamp();
    for (let i = 0; i < 2; i++) { zet('stronk', 11, 14); zet('stam', 19, 12); }
    for (const d of w.dieren.slice(0, 2)) { const hx = d.hx - 26, hy = d.hy - 24; if (vrijVoor(hx + 26, hy, 26, 14)) { w.props.push({ x: hx, y: hy, soort: 'hek', m: 1, n: 5, v: 0 }); w.vast.push({ x: hx + 26, y: hy, r: 26 }); } }
    if (pal === 'avond') lantaarns(6, '#ffd27a', 44);
  }
  if (cfg.zee) {                                         // vissersgerei op het strand
    const strand = (br, soort, dy, o) => { const q = h.zoek((x, y) => h.padVrij(x, 470, 46 + br) && h.vastVrij(x, w.zeeY(x) - 10, br + 4), 225, 740, 0, 1); if (!q) return null; const p = Object.assign({ x: q.x, y: w.zeeY(q.x) + dy, soort, m: 1, v: v6() }, o); w.props.push(p); w.vast.push({ x: p.x, y: w.zeeY(q.x) - 10, r: br }); return p; };
    w.steiger = strand(26, 'steiger', -9, { lang: 22 });
    strand(20, 'netrek', -12); strand(18, 'sloep', -9); strand(18, 'sloep', -11); strand(14, 'ton', -13, { m: .8 });
  }
  if (pal === 'woud') {
    const c = zet('runen', 46, 40, null, (x, y) => h.past('steenkring', x, y, 1));
    if (c) { c.y -= 15; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .4; erbij(c, Math.cos(a) * 31, 15 + Math.sin(a) * 14, 'menhir', { v: i, m: .8 + (i % 2) * .15, kleur: '#9ff0ff' }); } licht(c.x, c.y + 13, '#9ff0ff', 52); tik(c, 'runen', 15, 24); }
    const u = zet('uilboom', 27, 72); if (u) tik(u, 'uil', -22, 17);
    for (let i = 0; i < 3; i++) { zet('stronk', 11, 14); zet('stam', 19, 12); }
    lantaarns(4, '#bff3d0', 46); kamp('#5f86b8'); langsPad('wegwijzer', 11, 32);
  }
  if (pal === 'sneeuw') {
    const q = h.zoek((x, y) => !hud(x, y) && h.padVrij(x, y, 76) && h.plekVrij(x, y, 72) && !w.nat(x, y, 50) && h.vastVrij(x, y, 48) && !w.opTerras(x, y, 52), 80, W - 80, 120, H - 80);
    if (q) { w.ijsmeer = { x: q.x, y: q.y, rx: 37 + r() * 9, ry: 17 + r() * 4 }; w.vast.push({ x: q.x, y: q.y, r: w.ijsmeer.rx + 5 }); }
    for (let i = 0; i < 7; i++) zet('ijskristal', 12, 28);
    const pop = zet('sneeuwpop', 13, 44); if (pop) tik(pop, 'sneeuwpop', -20, 18);
    zet('iglo', 25, 24); kamp('#c96a4a'); zet('stam', 19, 12); zet('stronk', 11, 14); langsPad('wegwijzer', 11, 32);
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
    const c = zet('kampvuur', 56, 48, null, (x, y) => h.past('yurtkamp', x, y, 1));
    if (c) { w.vuren.push({ x: c.x, y: c.y, m: 1, fel: 0 }); erbij(c, -35, -11, 'yurt', { v: 0 }); erbij(c, 35, -5, 'yurt', { v: 1, m: .86 }); erbij(c, 2, -30, 'vaandel', { v: 0 }); erbij(c, 14, 15, 'ton', { m: .8 }); }
    else { const k = zet('kampvuur', 40, 44, null, (x, y) => h.past('kamp', x, y, 1)); if (k) { w.vuren.push({ x: k.x, y: k.y, m: 1, fel: 0 }); erbij(k, -27, -8, 'yurt', { v: 0, m: .9 }); erbij(k, 24, 7, 'ton', { m: .8 }); } }
    for (let i = 0; i < 4; i++) langsPad('vaandel', 6, 44, { v: i });
    zet('ribben', 28, 22); zet('totem', 12, 44); zet('totem', 12, 44); langsPad('kar', 23, 30);
    const put = zet('put', 18, 46); if (put) tik(put, 'put', -16, 20);
    for (let i = 0; i < 2; i++) zet('hooiberg', 19, 30);
  }
  if (pal === 'moeras') {
    const hut = zet('paalhut', 31, 60); if (hut) { tik(hut, 'paalhut', -28, 20); licht(hut.x + 22, hut.y - 28, '#bfe86a', 44); w.rokers.push({ x: hut.x - 6, y: hut.y - 55 }); }
    for (let i = 0; i < 3; i++) zet('vlonder', 24, 0, { n: 6, dy: (r() - .5) * .5 });
    lantaarns(5, '#bfe86a', 48);
    for (let i = 0; i < 3; i++) zet('graf', 10, 20);
    zet('stam', 19, 12); zet('stronk', 11, 14); zet('stronk', 11, 14);
  }
  if (pal === 'herfst') {
    const c = zet('graf', 44, 26, { v: 0 }, (x, y) => h.past('kerkhof', x, y, 1));
    if (c) { for (const [dx, dy, v] of [[-24, -7, 1], [-9, -11, 2], [9, -9, 4], [25, -3, 3], [-16, 10, 5], [17, 12, 1]]) erbij(c, dx, dy, 'graf', { v }); erbij(c, -38, -20, 'hek', { n: 7, ijzer: true }); }
    for (let i = 0; i < 2; i++) { zet('beeld', 19, 48); zet('zuil', 23, 14); zet('pompoen', 14, 12); }
    const vv = zet('vogelverschrikker', 15, 46); if (vv) tik(vv, 'verschrikker', -22, 18);
    langsPad('kar', 23, 30); zet('stam', 19, 12); zet('hooiberg', 19, 30); langsPad('wegwijzer', 11, 32);
  }
  if (pal === 'as') {
    for (let i = 0; i < 3; i++) { const o = zet('obelisk', 13, 54); if (o) licht(o.x, o.y - 22, '#ff7a2a', 40); }
    const s = zet('schedel', 27, 44); if (s) tik(s, 'schedel', -12, 22);
    for (let i = 0; i < 3; i++) { const p = zet('lavapoel', 27, 0, { rx: 14 + r() * 8, ry: 6 + r() * 3 }); if (p) { licht(p.x, p.y, '#ff7a2a', 50); for (let k = 0; k < 2; k++) w.bellen.push({ x: p.x + (r() - .5) * p.rx, y: p.y + (r() - .5) * p.ry * .8, f: r(), s: .3 + r() * .3, lava: true }); } }
    for (let i = 0; i < 2; i++) zet('ribben', 28, 22);
  }
  if (pal !== 'grot') for (const p of w.poelen) for (let i = 0; i < 5; i++) {
    const a = Math.PI * (1.1 + r() * .8) + (r() < .3 ? Math.PI : 0), x = p.x + Math.cos(a) * (p.rx + 5), y = p.y + Math.sin(a) * (p.ry + 4);
    if (h.padVrij(x, y, 34) && h.plekVrij(x, y, 40) && h.past('riet', x, y, 1.2) && !(w.kikker && Math.hypot(x - w.kikker.x, y - w.kikker.y) < 18)) w.props.push({ x, y, soort: 'riet', m: .9 + r() * .35, v: v6() });
  }
  if (w.rivier && pal !== 'as' && pal !== 'sneeuw' && pal !== 'grot') for (const o of w.oevers) {       // riet langs het water
    if (r() < .34 && !(w.kikker && Math.hypot(o.x - w.kikker.x, o.y - w.kikker.y) < 20) && !hud(o.x, o.y) && !w.nat(o.x, o.y, 3) && h.past('riet', o.x, o.y, 1.2)) w.props.push({ x: o.x, y: o.y, soort: 'riet', m: .9 + r() * .3, v: v6() });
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

/* ---------- losse onderdelen van het decor ---------- */
function kruin(g, B, kl) {
  g.fillStyle = LIJN; for (const b of B) { ell(g, b[0], b[1], b[2] + 1.8, b[2] + 1.8); g.fill(); }
  g.fillStyle = kl[0]; for (const b of B) { ell(g, b[0], b[1], b[2], b[2]); g.fill(); }
  g.fillStyle = kl[1]; for (const b of B) { ell(g, b[0] - 2, b[1] - 3, b[2] * .78, b[2] * .78); g.fill(); }
  g.fillStyle = kl[2]; for (let i = 0; i < Math.min(3, B.length); i++) { const b = B[i]; ell(g, b[0] - 4, b[1] - 6, b[2] * .36, b[2] * .3); g.fill(); }
  g.strokeStyle = kl[0]; g.lineWidth = 1.1; g.lineCap = 'round'; for (let i = 0; i < Math.min(4, B.length); i++) { const b = B[i]; g.beginPath(); g.arc(b[0] + b[2] * .12, b[1] + b[2] * .1, b[2] * .5, .25, 1.35); g.stroke(); }
}
function tekenProp(g, p, bio) {
  const kl = bio.bos[p.k % bio.bos.length] || bio.bos[0];
  g.save(); g.translate(p.x, p.y); g.scale(p.m, p.m);
  switch (p.soort) {
    case 'loof':
      grondschaduw(g, 2, 2, 18, 6.5);
      poly(g, [-6, 3, -3, -2, -2.5, -18, 2.5, -18, 3, -2, 6, 3, 2, 1.4, 0, 3, -2, 1.4]); vul(g, '#6b4a2a', LIJN, 1.8);
      lijn(g, 1.2, -16, 1.6, 0, 'rgba(30,18,8,.35)', 1.6);
      kruin(g, p.v === 1 ? [[-8, -24, 10], [8, -25, 10], [0, -43, 12], [-4, -33, 10.5], [5, -34, 10.5]] : p.v === 2 ? [[-14, -21, 11], [13, -22, 11], [0, -34, 14], [-7, -29, 11], [8, -30, 11], [0, -21, 10]] : [[-11, -22, 12], [11, -23, 12], [0, -36, 14], [-6, -30, 11], [7, -31, 11]], kl);
      if (bio.bloem.length > 2 && p.v === 0 && p.k === 0 && Math.floor(p.x * 3 + p.y) % 3 === 0) for (const [fx, fy] of [[-8, -24], [5, -30], [10, -20], [-2, -38]]) { ell(g, fx, fy, 1.8, 1.8); vul(g, '#e2473d', LIJN, .8); }
      break;
    case 'kristal': {
      const kk = [['#5fd6ff', '#c8f4ff'], ['#c98fff', '#efd8ff'], ['#6affc0', '#d4fff0']][p.v % 3];
      grondschaduw(g, 1, 2, 12, 4.5);
      const gl = g.createRadialGradient(0, -10, 2, 0, -10, 26); gl.addColorStop(0, kk[0] + '88'); gl.addColorStop(1, kk[0] + '00'); g.fillStyle = gl; g.fillRect(-26, -36, 52, 52);
      for (const [cx, hh, bw, rot] of [[-6, 15, 4, -.3], [5, 18, 4.5, .25], [0, 26, 5.5, 0]]) { g.save(); g.translate(cx, 1); g.rotate(rot); poly(g, [-bw, 0, -bw, -hh + 5, 0, -hh, bw, -hh + 5, bw, 0]); vul(g, kk[0], LIJN, 1.6); poly(g, [-bw + 1, -1, -bw + 1, -hh + 5, 0, -hh + 1.5, 0, -1]); g.fillStyle = kk[1]; g.fill(); g.restore(); }
      break; }
    case 'den':
      grondschaduw(g, 2, 2, 14, 5);
      poly(g, [-2.5, 2, -2.5, -8, 2.5, -8, 2.5, 2]); vul(g, '#5d3f24', LIJN, 1.6);
      for (let i = 0; i < 3; i++) { const b = 15 - i * 3.5, y0 = -6 - i * 13; poly(g, [-b, y0, 0, y0 - 22, b, y0]); vul(g, kl[0], LIJN, 1.8); poly(g, [-b + 3, y0 - 1.5, 0, y0 - 20, 1, y0 - 1.5]); g.fillStyle = kl[1]; g.fill(); lijn(g, -b + 5, y0 - 3, -b * .3, y0 - 3, kl[2], 1.1); if (bio.pol === 'sneeuw') { poly(g, [-b * .5, y0 - 11, 0, y0 - 22, b * .5, y0 - 11, b * .2, y0 - 13.5, 0, y0 - 11, -b * .2, y0 - 13.5]); g.fillStyle = '#f7fbff'; g.fill(); } }
      break;
    case 'zwam': {
      const hoed = [['#b8352f', '#e2584a'], ['#7a44b4', '#a877e0'], ['#23809c', '#52bcd4']][p.v % 3];
      grondschaduw(g, 2, 2, 16, 6);
      const gl = g.createRadialGradient(0, -8, 2, 0, -8, 30); gl.addColorStop(0, 'rgba(170,255,240,.35)'); gl.addColorStop(1, 'rgba(170,255,240,0)'); g.fillStyle = gl; ell(g, 0, -8, 30, 22); g.fill();
      poly(g, [-5, 2, -3.5, -22, 3.5, -22, 5, 2]); vul(g, '#efe6cf', LIJN, 1.8);
      g.fillStyle = 'rgba(120,100,70,.25)'; poly(g, [1, 1, 1, -21, 3, -21, 4.5, 1]); g.fill();
      g.beginPath(); g.ellipse(0, -22, 19, 16, 0, Math.PI, 0); g.quadraticCurveTo(0, -17, -19, -22); g.closePath(); vul(g, hoed[0], LIJN, 1.8);
      g.beginPath(); g.ellipse(-3, -25, 13, 10, 0, Math.PI, 0); g.closePath(); g.fillStyle = hoed[1]; g.fill();
      for (const d of [-12, -6, 0, 6, 12]) lijn(g, d, -21.4, d * .8, -19.6, 'rgba(60,20,20,.45)', 1); rr(g, -4.6, -15, 9.2, 2.6, 1.3); vul(g, '#fff8e6', LIJN, 1);
      g.fillStyle = 'rgba(255,255,255,.85)'; for (const [sx, sy, sr] of [[-9, -28, 2.6], [3, -33, 3], [10, -26, 2.2], [-2, -26, 1.6]]) { ell(g, sx, sy, sr, sr * .8); g.fill(); }
      break; }
    case 'dood':
      grondschaduw(g, 2, 2, 12, 4.5);
      for (const [kleur, dik] of [[LIJN, 7.5], [bio.bos[0][1], 4.5]]) {
        g.strokeStyle = kleur; g.lineWidth = dik; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
        g.moveTo(0, 2); g.lineTo(-1, -20); g.lineTo(-10, -34); g.moveTo(-1, -20); g.lineTo(8, -38); g.moveTo(3, -29); g.lineTo(14, -30); g.moveTo(-5, -27); g.lineTo(-15, -24); g.stroke();
      }
      lijn(g, -1.2, 0, -2, -19, bio.bos[0][2], 1.2); ell(g, .4, -10, 1.3, 1.9); g.fillStyle = LIJN; g.fill();
      for (const d of [-5, 5]) lijn(g, 0, 1, d, 3, LIJN, 3);
      if (bio.mist) for (const [mx, my, ml] of [[-8, -31, 9], [6, -34, 11], [11, -30, 7], [-13, -24, 6]]) { g.strokeStyle = '#7fa85a'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(mx, my); g.quadraticCurveTo(mx + 1.5, my + ml * .6, mx - .5, my + ml); g.stroke(); }
      break;
    case 'rots': {
      const as = bio === BIOOM.as;
      grondschaduw(g, 2, 3, 15, 5.5);
      poly(g, [-14, 2, -11, -9, -3, -15, 7, -13, 14, -4, 13, 3]); vul(g, as ? '#2e2630' : '#8d8f94', LIJN, 1.8);
      poly(g, [-10, -8, -3, -14, 6, -12, 4, -6, -5, -4]); g.fillStyle = as ? '#4a3d52' : '#b4b7bc'; g.fill();
      if (as) { g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-8, 0); g.lineTo(-3, -5); g.lineTo(2, -2); g.lineTo(8, -7); g.stroke(); }
      else { g.fillStyle = bio.gras[1]; ell(g, -6, -9, 4.5, 2.2); g.fill(); }
      lijn(g, 4, -12, 6, -6, 'rgba(20,14,10,.4)', 1.1); lijn(g, 6, -6, 10, -3, 'rgba(20,14,10,.4)', 1.1);
      if (p.v) { poly(g, [10, 3, 11, -3, 16, -4, 19, 0, 18, 3]); vul(g, as ? '#3a3040' : '#a3a5aa', LIJN, 1.5); }
      break; }
    case 'struik':
      grondschaduw(g, 1, 2, 12, 4.5);
      kruin(g, [[-7, -5, 7], [7, -6, 7.5], [0, -10, 8]], kl);
      if (bio.bloem.length) { g.fillStyle = bio.bloem[p.v % bio.bloem.length]; for (let k = 0; k < 4; k++) { ell(g, -8 + k * 5, -6 - (k % 2) * 4, 1.5, 1.5); g.fill(); } }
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
      if (p.uitgang) { tekenSchild(g, 0, -17, .82, '#2f6fd6', '#dfe9f7'); lijn(g, 0, -24, 0, -10, '#f4ecd8', 2); lijn(g, -5, -19, 5, -19, '#f4ecd8', 2); }      // blauw schild: hier moeten ze niet door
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
    default: tekenDecor(g, p, bio, kl);
  }
  g.restore();
}

/* ---------- achtergrond schilderen ---------- */
const WAND = {
  weide: ['#5f4e3a', '#8a7556', '#b59c76'], avond: ['#5a4a3c', '#84705a', '#ae9878'], woud: ['#34443a', '#4f6650', '#74906e'], herfst: ['#5e4a34', '#8a6e4c', '#b3966a'],
  moeras: ['#2a3a30', '#3f5646', '#5c7862'], as: ['#1a1516', '#2c2426', '#463a3a'], sneeuw: ['#5f7e9c', '#93b6d2', '#d6eaf8'], grot: ['#201e28', '#322f3d', '#4a4658'], steppe: ['#855630', '#b47c46', '#dcae70']
};
const SCHADUW = { loof: 1, den: .85, dood: .6, zwam: .8, kristal: .45, rots: .5, struik: .4, ruine: 1.3, poorttoren: 1.2, vuurtoren: 1.6, zwamhuis: 1.8, menhir: .7, uilboom: 1.5, hut: 1.9, tent: 1, yurt: 1.5, hooiberg: .9, put: .9, obelisk: .9, beeld: .9, totem: .7, paalhut: 1.6, mijningang: 2, stalagmiet: .5, spies: .5, ijskristal: .5, iglo: 1.1, sneeuwpop: .6, vogelverschrikker: .6, schedel: 1.1, kar: .9 };
function mengKleur(a, b, t) {
  const p = k => [parseInt(k.slice(1, 3), 16), parseInt(k.slice(3, 5), 16), parseInt(k.slice(5, 7), 16)], A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
function maakAchtergrond(L, paden, plekken, w) {
  const K = 3, c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
  const g = c.getContext('2d'); g.scale(K, K);
  const bio = w.bio, r = zaadRng(L.zaad), pal = L.palet, lava = pal === 'as', h = w.terrasH;
  const bijPad = (x, y, m) => { for (const p of paden) for (let i = 0; i < p.pts.length; i += 2) { const q = p.pts[i]; if ((q.x - x) ** 2 + (q.y - y) ** 2 < m * m) return true; } return false; };
  const zacht = (x, y, s, kleur, alfa) => { const gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, kleur); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = alfa; g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; };
  const opWand = (x, y) => w.terras.length && w.opTerras(x, y - h, 2) && !w.opTerras(x, y, -1);
  const vrijeGrond = (x, y, m) => !bijPad(x, y, m || 27) && !w.nat(x, y, 5) && !opWand(x, y) && !(w.ijsmeer && ((x - w.ijsmeer.x) / (w.ijsmeer.rx + 6)) ** 2 + ((y - w.ijsmeer.y) / (w.ijsmeer.ry + 5)) ** 2 < 1);
  const strooi = (n, f, m) => { for (let i = 0; i < n; i++) { const x = r() * W, y = 30 + r() * (H - 30); if (vrijeGrond(x, y, m)) f(x, y, i); } };

  g.fillStyle = bio.gras[0]; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 170; i++) zacht(r() * W, r() * H, 40 + r() * 110, bio.gras[1 + (i % 2)], .22 + r() * .2);
  for (let y = 10; y < H; y += 26) for (let x = 10; x < W; x += 26) if (w.ruis(x, y) > bio.dicht) zacht(x, y, 44, bio.bodem || bio.bos[0][0], .3);   // donkere bosbodem

  if (w.terras.length) tekenTerras(g, w, r, zacht);
  if (w.cfg.zee) tekenZee(g, w, r);
  if (w.rivier) tekenRivier(g, w, r, paden);
  if (w.ijsmeer) tekenIjsmeer(g, w, r);
  for (const p of w.poelen) {                             // poelen
    ell(g, p.x + 1, p.y + 2, p.rx + 8, p.ry + 6); g.fillStyle = 'rgba(20,30,20,.35)'; g.fill();
    ell(g, p.x, p.y, p.rx + 5, p.ry + 3.5); g.fillStyle = pal === 'grot' ? '#4c4858' : '#4a5238'; g.fill();
    ell(g, p.x, p.y, p.rx, p.ry); vul(g, bio.water[0], 'rgba(20,35,25,.8)', 2);
    ell(g, p.x, p.y + 1.5, p.rx - 3, p.ry - 2.5); g.fillStyle = mengKleur(bio.water[0], '#06202a', .3); g.fill();
    ell(g, p.x - p.rx * .2, p.y - p.ry * .25, p.rx * .55, p.ry * .4); g.fillStyle = bio.water[1]; g.globalAlpha = .45; g.fill(); g.globalAlpha = 1;
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(p.x, p.y, p.rx - 3, p.ry - 2.4, 0, Math.PI * 1.08, Math.PI * 1.6); g.stroke();
    for (let i = 0; i < 5; i++) {
      const a = r() * TAU, lx = p.x + Math.cos(a) * p.rx * .6, ly = p.y + Math.sin(a) * p.ry * .6;
      ell(g, lx, ly, 5.5, 3.2); vul(g, '#5fa85a', '#2f5a34', 1.2); poly(g, [lx, ly, lx + 5.5, ly - 1.2, lx + 5.5, ly + 1.4]); g.fillStyle = bio.water[0]; g.fill();
      if (i % 2) { for (let k = 0; k < 5; k++) { const b = k / 5 * TAU; ell(g, lx - 1 + Math.cos(b) * 1.6, ly - 1 + Math.sin(b) * 1.1, 1.3, 1); g.fillStyle = k % 2 ? '#ffb0d0' : '#ffd8e8'; g.fill(); } ell(g, lx - 1, ly - 1, .9, .7); g.fillStyle = '#ffe27a'; g.fill(); }
    }
    for (let i = 0; i < 6; i++) { const a = r() * TAU, sx = p.x + Math.cos(a) * (p.rx + 2), sy = p.y + Math.sin(a) * (p.ry + 1.5), s = 1.6 + r() * 2.4; ell(g, sx, sy, s, s * .7); vul(g, r() < .5 ? '#8d8f94' : '#a8a49c', 'rgba(30,25,20,.7)', .9); }
    for (let i = 0; i < 9; i++) { const a = r() * TAU, lx = p.x + Math.cos(a) * (p.rx + 3), ly = p.y + Math.sin(a) * (p.ry + 2); lijn(g, lx, ly, lx + (r() - .5) * 4, ly - 12 - r() * 8, '#4d6a3a', 2); g.fillStyle = '#6b4a2a'; ell(g, lx, ly - 15, 1.7, 4); g.fill(); }
  }
  for (let i = 0; i < 620; i++) {                         // graspollen
    const x = r() * W, y = r() * H; if (bijPad(x, y, 25) || w.nat(x, y, 4) || opWand(x, y)) continue;
    if (bio.pol === 'sneeuw') { g.strokeStyle = r() < .5 ? 'rgba(130,165,200,.4)' : 'rgba(255,255,255,.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 4 + r() * 4, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); continue; }
    if (bio.pol === 'steen') { g.fillStyle = r() < .5 ? 'rgba(20,18,26,.4)' : 'rgba(170,165,190,.3)'; ell(g, x, y, 1.5 + r() * 3, 1 + r() * 1.8); g.fill(); continue; }
    g.strokeStyle = r() < .5 ? 'rgba(20,50,20,.32)' : 'rgba(225,250,170,.3)'; g.lineWidth = 1.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - 1, y - 5); g.moveTo(x, y); g.lineTo(x, y - 6); g.moveTo(x + 3, y); g.lineTo(x + 1, y - 5); g.stroke();
  }
  tekenGrondDetail(g, w, r, strooi);
  for (let i = 0; i < (bio.bloem.length ? 46 : 0); i++) {      // bloemen in de open weides
    const x = r() * W, y = 70 + r() * (H - 90); if (w.ruis(x, y) > bio.dicht || bijPad(x, y, 34) || w.nat(x, y, 8) || opWand(x, y)) continue;
    const kleur = bio.bloem[i % bio.bloem.length];
    for (let k = 0; k < 7; k++) { const fx = x + (r() - .5) * 36, fy = y + (r() - .5) * 22; g.fillStyle = 'rgba(30,70,30,.5)'; g.fillRect(fx - .6, fy, 1.2, 4); g.fillStyle = 'rgba(20,40,20,.35)'; ell(g, fx, fy, 3, 3); g.fill(); g.fillStyle = kleur; ell(g, fx, fy, 2.3, 2.3); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, fx - .6, fy - .6, .8, .8); g.fill(); }
  }
  for (const o of w.openingen) tekenDichtPad(g, w, o);
  const alle = paden; paden = paden.filter(p => !p.dicht);      // wat nog dicht is krijgt zijn echte pad pas bij het opengaan (openingen.js)
  for (const [kleur, lw, alfa] of [['#1e140a', 60, .22], [bio.pad[0], 50, 1], [bio.pad[1], 43, 1], [bio.pad[2], 27, .55]]) {   // paden
    g.globalAlpha = alfa; g.strokeStyle = kleur; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const p of paden) { g.beginPath(); p.pts.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); }
  }
  g.globalAlpha = 1;
  for (const p of paden) for (let i = 3; i < p.pts.length - 3; i++) {
    if (padDubbel(paden, p, p.pts[i].x, p.pts[i].y)) continue;
    const q = p.pts[i], a = Math.atan2(p.pts[i + 1].y - q.y, p.pts[i + 1].x - q.x) + Math.PI / 2;
    for (let k = 0; k < 2; k++) { const o = (r() - .5) * 36; g.fillStyle = r() < .5 ? 'rgba(70,45,20,.32)' : 'rgba(255,244,214,.5)'; ell(g, q.x + Math.cos(a) * o, q.y + Math.sin(a) * o, 1 + r() * 2.4, 1 + r() * 1.5); g.fill(); }
    if (r() < .5) { const o = (r() < .5 ? -1 : 1) * (24 + r() * 3), x = q.x + Math.cos(a) * o, y = q.y + Math.sin(a) * o; if (paden.some(z => z.pts.some(b => (b.x - x) ** 2 + (b.y - y) ** 2 < 441))) continue; g.fillStyle = bio.gras[r() < .5 ? 0 : 2]; ell(g, x, y, 4 + r() * 4, 2.5 + r() * 2); g.fill(); }
  }
  tekenPadDetail(g, w, paden, r);
  if (w.rivier) for (const p of paden) {                  // bruggen waar het pad het water kruist
    let van = -1;
    for (let i = 0; i <= p.pts.length; i++) {
      const q = p.pts[i], nat = q && w.rivier.pts.some(o => (o.x - q.x) ** 2 + (o.y - q.y) ** 2 < (w.rivier.breed / 2 + 9) ** 2);
      if (nat && van < 0) van = i;
      if (!nat && van >= 0) { tekenBrug(g, p, Math.max(0, van - 1), Math.min(p.pts.length - 1, i), lava || pal === 'grot'); van = -1; }
    }
  }
  for (const p of paden) { const a = puntOpPad(p, 26); zacht(a.x, a.y, 70, '#1a1410', .7); }
  paden = alle;
  tekenBergrand(g, w, paden, r);
  if (w.vulkaan) {                                        // vulkaan
    const v = w.vulkaan, x = v.x, y = v.y;
    grondschaduw(g, x + 6, y + 6, 92, 20);
    poly(g, [x - 86, y + 6, x - 44, y - 44, x - 20, y - 92, x + 18, y - 92, x + 46, y - 40, x + 88, y + 6]); vul(g, '#3d3438', LIJN, 2.4);
    poly(g, [x - 70, y + 4, x - 36, y - 42, x - 16, y - 86, x - 2, y - 86, x - 12, y - 40, x - 30, y + 4]); g.fillStyle = '#564a50'; g.fill();
    poly(g, [x + 20, y + 4, x + 14, y - 44, x + 12, y - 88, x + 20, y - 86, x + 44, y - 38, x + 80, y + 4]); g.fillStyle = 'rgba(0,0,0,.25)'; g.fill();
    for (const [ax, ay, bx, by] of [[-52, -20, -40, 2], [-30, -52, -22, -30], [34, -34, 44, -8], [56, -12, 62, 2], [-10, -60, -4, -44]]) lijn(g, x + ax, y + ay, x + bx, y + by, 'rgba(0,0,0,.3)', 1.6);
    for (const [bx, by, s] of [[-66, 4, 7], [-44, 8, 5], [58, 6, 8], [30, 9, 5]]) { poly(g, [x + bx - s, y + by, x + bx - s * .5, y + by - s, x + bx + s * .6, y + by - s * .8, x + bx + s, y + by]); vul(g, '#2e2630', LIJN, 1.5); }
    g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 20; ell(g, x - 1, y - 91, 19, 5.5); vul(g, '#ff8a2a', '#7a1a08', 2); g.restore();
    ell(g, x - 3, y - 91.5, 10, 2.6); g.fillStyle = '#ffd24a'; g.fill();
    for (const [dx, lang] of [[-8, 46], [6, 62], [14, 30]]) { g.strokeStyle = '#ff7a2a'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + dx, y - 88); g.quadraticCurveTo(x + dx * 2.4, y - 88 + lang * .5, x + dx * 2.2, y - 88 + lang); g.stroke(); g.strokeStyle = '#ffd24a'; g.lineWidth = 1.2; g.stroke(); }
  }
  const lang = pal === 'avond' ? 1.7 : 1;                 // slagschaduwen, het licht komt van linksboven
  g.fillStyle = bio.donker || lava ? 'rgba(0,0,0,.2)' : 'rgba(10,22,14,.15)';
  for (const p of w.props) { const s = SCHADUW[p.soort]; if (!s) continue; const m = s * p.m; g.save(); g.translate(p.x + 9 * m * lang, p.y + 2 + m * lang); g.rotate(.3); g.beginPath(); g.ellipse(0, 0, 15 * m * lang, 5.5 * m, 0, 0, TAU); g.fill(); g.restore(); }
  for (const p of w.props) tekenProp(g, p, bio);
  for (const q of plekken) {                              // bouwplaatsen
    grondschaduw(g, q.x, q.y + 12, 28, 10.5);
    ell(g, q.x, q.y + 8, 25, 11); vul(g, '#b9b0a0');
    ell(g, q.x, q.y + 7, 19, 7.5); vul(g, '#a98a5e', 'rgba(60,40,20,.5)', 1.5);
    ell(g, q.x - 3, q.y + 6, 11, 3.6); g.fillStyle = 'rgba(255,240,200,.18)'; g.fill();
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + .2; ell(g, q.x + Math.cos(a) * 22, q.y + 8 + Math.sin(a) * 9.5, 4.2, 2.8); vul(g, k % 2 ? '#d4ccbc' : '#c2b9a8', 'rgba(60,50,40,.6)', 1); g.fillStyle = 'rgba(255,255,255,.3)'; ell(g, q.x + Math.cos(a) * 22 - 1, q.y + 7.2 + Math.sin(a) * 9.5, 1.8, .9); g.fill(); }
  }
  tekenLichtval(g, w, r);
  const zon = g.createRadialGradient(120, 40, 20, 120, 40, 760); zon.addColorStop(0, bio.licht); zon.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = zon; g.fillRect(0, 0, W, H);
  const v = g.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, W * .64); v.addColorStop(0, 'rgba(8,14,30,0)'); v.addColorStop(1, bio.donker ? 'rgba(4,6,16,.62)' : 'rgba(8,14,30,.34)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c;
}

function tekenTerras(g, w, r, zacht) {
  const T = w.terras, h = w.terrasH, K = WAND[w.L.palet] || WAND.weide, bio = w.bio;
  const baan = (dy, dr) => { g.beginPath(); for (const c of T) { const s = c.r + dr; if (s <= 0) continue; g.moveTo(c.x + s, c.y + dy); g.arc(c.x, c.y + dy, s, 0, TAU); } };
  const blobs = (dx, dy, dr, kleur) => { g.save(); g.translate(dx, 0); baan(dy, dr); g.fillStyle = kleur; g.fill(); g.restore(); };
  blobs(7, h + 6, 3, 'rgba(10,18,12,.2)');                // slagschaduw
  blobs(0, h, 1.9, LIJN); blobs(0, h, 0, K[0]); blobs(0, h - 3.5, 0, K[1]);       // wand met donkere voet
  g.save(); baan(h - 3.5, 0); g.clip();
  for (const c of T) if (c.zuid) {                        // lichte vlakken en scheuren op de wand
    const y0 = c.y + c.r - 2;
    g.fillStyle = K[2]; g.globalAlpha = .6; rr(g, c.x - 6 + r() * 4, y0 + r() * 2, 4 + r() * 5, 3 + r() * 3, 1); g.fill(); g.globalAlpha = 1;
    if (r() < .7) lijn(g, c.x + 5 - r() * 3, y0 - 2, c.x + 4 + r() * 2, y0 + h, 'rgba(20,14,10,.5)', 1.1);
    if (w.L.palet === 'as' && r() < .3) lijn(g, c.x - 4, y0, c.x - 2 + r() * 3, y0 + h - 2, '#ff7a2a', 1.3);
  }
  g.restore();
  const top = bio.kaal ? mengKleur(bio.gras[0], bio.gras[1], .6) : mengKleur(bio.gras[1], '#ffffff', .06);
  blobs(0, 0, 1.7, LIJN); blobs(0, 0, 0, mengKleur(bio.gras[1], '#ffffff', bio.kaal ? .16 : .32)); blobs(0, -2.2, -2.2, top);       // lichte rand, dan het bovenvlak
  g.save(); baan(-2.2, -2.2); g.clip();
  for (let i = 0; i < T.length; i += 3) { const c = T[i]; zacht(c.x + (r() - .5) * 20, c.y + (r() - .5) * 20, 24 + r() * 22, bio.gras[i % 2 ? 0 : 1], .3); }
  g.restore();
}

function tekenZee(g, w, r) {
  const bio = w.bio, kust = dy => { g.beginPath(); g.moveTo(-10, w.zeeY(-10) + dy); for (let x = 0; x <= W + 10; x += 10) g.lineTo(x, w.zeeY(x) + dy); g.lineTo(W + 10, H + 10); g.lineTo(-10, H + 10); g.closePath(); };
  kust(-27); g.fillStyle = 'rgba(40,50,20,.22)'; g.fill();
  kust(-24); g.fillStyle = '#b89a5a'; g.fill(); kust(-21); g.fillStyle = '#efdca6'; g.fill();
  for (let i = 0; i < 90; i++) { const x = r() * W, y = w.zeeY(x) - 8 - r() * 12; g.fillStyle = r() < .5 ? 'rgba(170,140,80,.5)' : 'rgba(255,250,226,.75)'; ell(g, x, y, 1 + r() * 2.4, .7 + r()); g.fill(); }
  kust(-7); g.fillStyle = '#d4ba7e'; g.fill();           // nat zand
  kust(-2.5); g.fillStyle = '#f6fcff'; g.fill();         // schuimrand
  kust(.5); const zg = g.createLinearGradient(0, 478, 0, H); zg.addColorStop(0, '#aee6f0'); zg.addColorStop(.16, bio.water[1]); zg.addColorStop(.5, bio.water[0]); zg.addColorStop(1, '#1f5890'); g.fillStyle = zg; g.fill();
  g.strokeStyle = 'rgba(20,70,120,.2)'; g.lineWidth = 2; g.lineCap = 'round';
  for (let i = 0; i < 30; i++) { const x = r() * W, y = 502 + r() * 36; g.beginPath(); g.moveTo(x - 14, y); g.quadraticCurveTo(x, y + 3, x + 14, y); g.stroke(); }
  for (let i = 0; i < 18; i++) {                          // schelpen, zeesterren en kiezels
    const x = 20 + r() * (W - 40), y = w.zeeY(x) - 9 - r() * 10, k = Math.floor(r() * 3);
    if (k === 0) { g.save(); g.translate(x, y); g.rotate(r() * TAU); for (let a = 0; a < 5; a++) { g.rotate(TAU / 5); poly(g, [-1.3, 0, 0, -4.6, 1.3, 0]); vul(g, '#f08a5a', 'rgba(90,40,20,.7)', .8); } g.restore(); }
    else if (k === 1) { g.beginPath(); g.arc(x, y, 3.2, Math.PI, 0); g.closePath(); vul(g, '#fff4e6', 'rgba(110,80,50,.8)', .9); for (const d of [-1.5, 0, 1.5]) lijn(g, x, y, x + d, y - 2.8, 'rgba(160,110,80,.7)', .6); }
    else { ell(g, x, y, 2.8, 1.9); vul(g, '#a8a49c', 'rgba(50,40,30,.6)', .8); }
  }
  for (let i = 0; i < 5; i++) {                           // rotsen in de branding
    const x = 40 + r() * (W - 80), y = w.zeeY(x) + 8 + r() * 5, s = .8 + r() * .5;
    if (w.vast.some(v => Math.abs(v.x - x) < v.r + 18 && v.y > 440)) continue;
    ell(g, x, y + 2, 12 * s, 4.4 * s); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill();
    poly(g, [x - 9 * s, y + 1, x - 6 * s, y - 6 * s, x + 1 * s, y - 9 * s, x + 7 * s, y - 5 * s, x + 9 * s, y + 1]); vul(g, '#7d848c', LIJN, 1.6);
    poly(g, [x - 5.5 * s, y - 5 * s, x + .6 * s, y - 7.6 * s, x + 2.4 * s, y - 3.4 * s, x - 3.6 * s, y - 2 * s]); g.fillStyle = '#aab2ba'; g.fill();
    g.fillStyle = '#3f6a4a'; ell(g, x + 3 * s, y - 1, 4 * s, 1.6 * s); g.fill();
    w.schuim.push({ x, y: y + 2, rx: 12 * s });
  }
}

function tekenRivier(g, w, r, paden) {
  const R = w.rivier, B = R.breed, bio = w.bio, pal = w.L.palet, lava = pal === 'as';
  const baan = (kleur, lw, alfa, dx, dy) => { g.globalAlpha = alfa == null ? 1 : alfa; g.strokeStyle = kleur; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); R.pts.forEach((q, i) => i ? g.lineTo(q.x + (dx || 0), q.y + (dy || 0)) : g.moveTo(q.x + (dx || 0), q.y + (dy || 0))); g.stroke(); g.globalAlpha = 1; };
  const bijPad = q => paden.some(p => p.pts.some(o => (o.x - q.x) ** 2 + (o.y - q.y) ** 2 < 52 * 52));
  if (lava) {
    g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 34; baan('#ff5a1a', B + 4, .8); g.restore();
    baan('#1c0c0e', B + 15); baan('#4a2018', B + 9); baan(bio.water[0], B); baan('#ff7a2a', B * .72, .8); baan(bio.water[1], B * .46, .85); baan('#fff0a0', B * .16, .7);
    for (let i = 5; i < R.pts.length - 5; i++) {
      const q = R.pts[i], q2 = R.pts[i + 1], l = Math.hypot(q2.x - q.x, q2.y - q.y) || 1, nx = -(q2.y - q.y) / l, ny = (q2.x - q.x) / l;
      if (r() < .5 && !bijPad(q)) {                       // drijvende korsten
        const x = q.x + (r() - .5) * (B - 14), y = q.y + (r() - .5) * 6, s = 3 + r() * 4.5;
        g.save(); g.translate(x, y); g.rotate(r() * TAU); poly(g, [-s, -s * .3, -s * .3, -s * .7, s * .8, -s * .4, s, s * .3, 0, s * .7, -s * .8, s * .4]); vul(g, '#2a1614', '#120808', 1); g.restore();
      }
      for (const z of [1, -1]) if (r() < .3) {            // gloeiende scheuren in de oever
        const o = (B / 2 + 3) * z, x = q.x + nx * o, y = q.y + ny * o, lg = 6 + r() * 9;
        g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + nx * z * lg * .5 + (r() - .5) * 4, y + ny * z * lg * .5 + (r() - .5) * 4); g.lineTo(x + nx * z * lg, y + ny * z * lg); g.stroke();
      }
    }
    return;
  }
  const oever = { sneeuw: ['#b9cfe2', '#f7fbff'], grot: ['#2a2733', '#4c4858'], moeras: ['#3a4a34', '#6a7450'], woud: ['#5a5236', '#a89868'] }[pal] || ['#9a8050', '#dcc890'];
  baan('rgba(20,25,15,.28)', B + 20, 1, 2, 3);
  baan(oever[0], B + 14); baan(oever[1], B + 9);
  baan(mengKleur(bio.water[0], '#0a2a4a', .4), B + 2);    // donkere waterrand
  baan(bio.water[1], B - 1.5);                            // ondiep
  baan(bio.water[0], B - 9);                              // diep
  baan(mengKleur(bio.water[0], '#0a2a4a', .5), B * .3, .3);
  g.setLineDash([18, 26]); baan('rgba(255,255,255,.25)', 1.4, 1, -5, 0); g.lineDashOffset = 21; baan('rgba(255,255,255,.2)', 1.2, 1, 6, 0); g.setLineDash([]); g.lineDashOffset = 0;
  const lelies = pal === 'weide' || pal === 'woud' || pal === 'avond' || pal === 'moeras' || pal === 'herfst';
  for (let i = 4; i < R.pts.length - 4; i++) {
    const q = R.pts[i], q2 = R.pts[i + 1], l = Math.hypot(q2.x - q.x, q2.y - q.y) || 1, nx = -(q2.y - q.y) / l, ny = (q2.x - q.x) / l;
    for (const z of [1, -1]) {
      if (r() < .55) { const o = (B / 2 + 3 + r() * 3.5) * z, x = q.x + nx * o, y = q.y + ny * o; ell(g, x, y, 1.6 + r() * 2.2, 1.2 + r() * 1.2); vul(g, pal === 'sneeuw' ? '#ffffff' : r() < .5 ? '#a8a49c' : '#c8c2b4', pal === 'sneeuw' ? 'rgba(110,150,190,.7)' : 'rgba(40,30,20,.6)', .8); }
      if (pal === 'sneeuw' && r() < .6) { const o = (B / 2 - 2.5) * z, x = q.x + nx * o, y = q.y + ny * o; ell(g, x, y, 5 + r() * 5, 2.4 + r() * 2); vul(g, '#f2f8fc', 'rgba(110,150,190,.75)', 1); }
    }
    if (bijPad(q) || q.y < 80 || q.y > H - 26) continue;
    const t = r();
    if (t < .07) {                                        // steen in de stroom
      const x = q.x + (r() - .5) * (B - 20), y = q.y;
      ell(g, x, y + 2, 9.5, 3.8); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill();
      poly(g, [x - 7, y + 1, x - 5, y - 5, x + 1, y - 8, x + 6, y - 4, x + 7, y + 1]); vul(g, '#8d8f94', LIJN, 1.5);
      poly(g, [x - 4.5, y - 4.4, x + .6, y - 6.8, x + 2, y - 3, x - 3, y - 2]); g.fillStyle = '#b9bcc2'; g.fill();
      if (pal === 'sneeuw') { ell(g, x - 1, y - 6.6, 4, 1.8); g.fillStyle = '#fff'; g.fill(); }
      w.schuim.push({ x, y: y + 2, rx: 9.5 });
    } else if (t < .17 && pal === 'sneeuw') {             // ijsschots
      const x = q.x + (r() - .5) * (B - 18), y = q.y, s = 4 + r() * 4;
      g.save(); g.translate(x, y); g.rotate(r() * TAU); poly(g, [-s, -s * .2, -s * .4, -s * .6, s * .7, -s * .5, s, s * .2, s * .2, s * .6, -s * .7, s * .4]); vul(g, '#f4fafe', '#7fa8c8', 1.1); g.restore();
    } else if (t < .16 && lelies) {                       // waterlelie
      const x = q.x + nx * (B / 2 - 7) * (r() < .5 ? 1 : -1), y = q.y + ny * (B / 2 - 7) * (r() < .5 ? 1 : -1);
      ell(g, x, y, 4.8, 3); vul(g, '#5fa85a', '#2f5a34', 1); poly(g, [x, y, x + 4.8, y - 1.2, x + 4.8, y + 1.4]); g.fillStyle = bio.water[1]; g.fill();
      if (r() < .5) { ell(g, x - 1, y - 1, 1.9, 1.5); g.fillStyle = '#ffd8e8'; g.fill(); ell(g, x - 1, y - 1, .9, .7); g.fillStyle = '#ffe27a'; g.fill(); }
    }
  }
}

function tekenIjsmeer(g, w, r) {
  const m = w.ijsmeer;
  ell(g, m.x + 2, m.y + 3, m.rx + 9, m.ry + 7); g.fillStyle = 'rgba(60,90,120,.3)'; g.fill();
  ell(g, m.x, m.y, m.rx + 5, m.ry + 4); vul(g, '#f7fbff', 'rgba(110,150,190,.8)', 1.5);
  ell(g, m.x, m.y, m.rx, m.ry); vul(g, '#a9d6ee', '#5f8eb4', 1.6);
  g.save(); ell(g, m.x, m.y, m.rx, m.ry); g.clip();
  ell(g, m.x, m.y + 3, m.rx, m.ry); g.fillStyle = '#8cc4e2'; g.fill();
  ell(g, m.x - m.rx * .25, m.y - m.ry * .3, m.rx * .7, m.ry * .55); g.fillStyle = 'rgba(230,246,255,.6)'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 1; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const x = m.x + (r() - .5) * m.rx * 1.5, y = m.y + (r() - .5) * m.ry * 1.3; g.beginPath(); g.moveTo(x - 12, y - 2); g.quadraticCurveTo(x, y + (r() - .5) * 9, x + 12, y + 1); g.stroke(); }
  g.strokeStyle = 'rgba(70,110,150,.65)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(m.x - m.rx * .7, m.y + m.ry * .5); g.lineTo(m.x - m.rx * .45, m.y + m.ry * .2); g.lineTo(m.x - m.rx * .5, m.y - m.ry * .05); g.lineTo(m.x - m.rx * .25, m.y - m.ry * .3); g.moveTo(m.x - m.rx * .45, m.y + m.ry * .2); g.lineTo(m.x - m.rx * .2, m.y + m.ry * .3); g.stroke();
  g.restore();
  const hx = m.x + m.rx * .35, hy = m.y + m.ry * .15;    // wak met hengel
  ell(g, hx, hy, 6.5, 3.2); vul(g, '#1f4a6a', '#5f8eb4', 1.3); ell(g, hx - 1, hy - .6, 3, 1.2); g.fillStyle = 'rgba(160,210,240,.5)'; g.fill();
  rr(g, hx + 9, hy - 3, 8, 7, 1.5); vul(g, '#8a5a33', LIJN, 1.3); lijn(g, hx + 9.5, hy - .5, hx + 16.5, hy - .5, '#4a4f58', 1.2);
  lijn(g, hx + 13, hy - 2, hx + 3, hy - 19, LIJN, 2.4); lijn(g, hx + 13, hy - 2, hx + 3, hy - 19, '#b9804a', 1.1); lijn(g, hx + 3, hy - 19, hx, hy - 1, 'rgba(250,250,250,.9)', .7);
  for (let i = 0; i < 9; i++) { const a = r() * TAU; ell(g, m.x + Math.cos(a) * (m.rx + 3), m.y + Math.sin(a) * (m.ry + 2.5), 5 + r() * 4, 2.4 + r() * 1.6); vul(g, '#ffffff', 'rgba(120,160,200,.6)', 1); }
}

function tekenGrondDetail(g, w, r, strooi) {
  const bio = w.bio, pal = w.L.palet;
  const kiezel = (x, y, kl) => { const s = 1.4 + r() * 2.2; ell(g, x, y, s, s * .7); vul(g, kl, 'rgba(30,24,18,.55)', .8); };
  if (pal === 'weide' || pal === 'avond' || pal === 'woud') {
    strooi(70, (x, y) => { g.fillStyle = 'rgba(20,60,25,.22)'; for (let k = 0; k < 4; k++) { ell(g, x + (r() - .5) * 14, y + (r() - .5) * 8, 3 + r() * 3, 2 + r() * 1.5); g.fill(); } });       // klaverplekken
    strooi(46, (x, y) => kiezel(x, y, r() < .5 ? '#a8a49c' : '#c2bcae'));
    if (pal === 'woud') strooi(46, (x, y, i) => { const kl = ['#e2584a', '#a877e0', '#52bcd4', '#f0e2b0'][i % 4]; lijn(g, x, y, x, y - 3, '#efe6cf', 1.4); g.beginPath(); g.arc(x, y - 3, 2.6, Math.PI, 0); g.closePath(); vul(g, kl, 'rgba(40,20,20,.7)', .8); });
  }
  if (pal === 'herfst') strooi(260, (x, y, i) => { g.save(); g.translate(x, y); g.rotate(r() * TAU); g.beginPath(); g.ellipse(0, 0, 3 + r() * 1.4, 1.5, 0, 0, TAU); g.fillStyle = ['#e2742a', '#c8402a', '#e6c63a', '#a8501e'][i % 4]; g.globalAlpha = .8; g.fill(); g.globalAlpha = 1; lijn(g, -3, 0, 3, 0, 'rgba(90,40,10,.5)', .6); g.restore(); }, 22);
  if (pal === 'steppe') {
    strooi(150, (x, y) => { g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const dx = (k - 1.5) * 2.2; g.strokeStyle = k % 2 ? '#f0e08a' : '#a8862e'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + dx, y); g.quadraticCurveTo(x + dx * 1.6, y - 6, x + dx * 2.2 + 2, y - 9 - r() * 3); g.stroke(); } });
    strooi(40, (x, y) => kiezel(x, y, r() < .5 ? '#c8a878' : '#a8865a'));
    strooi(30, (x, y) => { g.strokeStyle = 'rgba(110,80,30,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x - 2, y + 2); g.lineTo(x + 3, y - 1); g.lineTo(x + 8, y + 1); g.moveTo(x - 2, y + 2); g.lineTo(x - 3, y + 6); g.stroke(); });
  }
  if (pal === 'sneeuw') {
    strooi(40, (x, y) => { ell(g, x, y, 8 + r() * 10, 3 + r() * 3); g.fillStyle = 'rgba(255,255,255,.75)'; g.fill(); g.strokeStyle = 'rgba(120,155,195,.45)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, 9 + r() * 8, 3.5, 0, .15, Math.PI - .15); g.stroke(); });      // sneeuwduinen
    strooi(34, (x, y) => { g.lineCap = 'round'; for (const d of [-2.5, 0, 2.5]) lijn(g, x + d, y, x + d * 1.7, y - 5 - r() * 3, 'rgba(110,100,70,.7)', 1.1); });       // sprieten door de sneeuw
    strooi(8, (x, y) => { for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(110,145,185,.5)'; ell(g, x + k * 7, y + (k % 2) * 3 - k * 1.5, 1.6, 1.1); g.fill(); } });      // pootafdrukken
  }
  if (pal === 'grot') {
    strooi(60, (x, y) => { g.strokeStyle = 'rgba(10,8,16,.5)'; g.lineWidth = 1.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9, y - 2); g.lineTo(x - 3, y + 1); g.lineTo(x + 2, y - 2); g.lineTo(x + 9, y + 2); g.moveTo(x - 3, y + 1); g.lineTo(x - 5, y + 6); g.stroke(); });
    strooi(60, (x, y) => kiezel(x, y, r() < .5 ? '#6a6678' : '#4a4658'));
    strooi(26, (x, y, i) => { const kl = ['#5fd6ff', '#c98fff', '#6affc0'][i % 3]; poly(g, [x - 2, y, x, y - 5, x + 2, y]); vul(g, kl, 'rgba(20,20,40,.8)', .8); g.fillStyle = kl + '33'; ell(g, x, y - 2, 7, 5); g.fill(); });      // kristalsplinters
    strooi(14, (x, y) => { ell(g, x, y, 7 + r() * 6, 2.6 + r() * 2); g.fillStyle = 'rgba(60,130,170,.35)'; g.fill(); g.strokeStyle = 'rgba(180,220,255,.3)'; g.lineWidth = 1; g.stroke(); });       // plasjes
  }
  if (pal === 'as') {
    strooi(44, (x, y) => { g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 5; g.strokeStyle = r() < .5 ? '#ff7a2a' : '#c8401a'; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9, y - 2); g.lineTo(x - 3, y + 1); g.lineTo(x + 2, y - 3); g.lineTo(x + 9, y + 1); if (r() < .5) { g.moveTo(x + 2, y - 3); g.lineTo(x + 4, y - 9); } g.stroke(); g.restore(); });       // gloeiende barsten
    strooi(50, (x, y) => kiezel(x, y, r() < .5 ? '#2e2630' : '#4a3d44'));
    strooi(40, (x, y) => { ell(g, x, y, 6 + r() * 9, 2.4 + r() * 2.4); g.fillStyle = 'rgba(190,180,175,.16)'; g.fill(); });      // ashoopjes
    strooi(12, (x, y) => { lijn(g, x - 5, y, x + 5, y - 2, LIJN, 2.6); lijn(g, x - 5, y, x + 5, y - 2, '#d9d0bc', 1.3); for (const d of [-5, 5]) { ell(g, x + d, y - (d > 0 ? 2 : 0), 1.6, 1.4); vul(g, '#d9d0bc', LIJN, .8); } });      // botten
  }
  if (pal === 'moeras') {
    strooi(46, (x, y) => { ell(g, x, y, 7 + r() * 8, 2.6 + r() * 2.4); g.fillStyle = 'rgba(25,45,40,.4)'; g.fill(); g.strokeStyle = 'rgba(170,220,200,.25)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 6 + r() * 5, 2.2, 0, Math.PI, Math.PI * 1.7); g.stroke(); });       // modderplassen
    strooi(60, (x, y) => { g.fillStyle = 'rgba(120,170,90,.3)'; ell(g, x, y, 4 + r() * 5, 2 + r() * 2); g.fill(); });      // mos
    strooi(30, (x, y) => kiezel(x, y, '#6a7868'));
  }
  if (pal === 'herfst') strooi(40, (x, y) => kiezel(x, y, r() < .5 ? '#a8a49c' : '#8f8878'));
}

/* Ligt dit punt op een eerder pad in de lijst? Gedeelde stukken krijgen hun details maar een keer. */
function padDubbel(paden, p, x, y) { for (const a of paden) { if (a === p) return false; for (const b of a.pts) if ((b.x - x) ** 2 + (b.y - y) ** 2 < 64) return true; } return false; }
function tekenPadDetail(g, w, paden, r) {
  const bio = w.bio, pal = w.L.palet;
  const dichtbij = (x, y, m) => { for (const p of paden) for (const q of p.pts) if ((q.x - x) ** 2 + (q.y - y) ** 2 < m * m) return true; return false; };
  const steenKl = pal === 'grot' ? ['#6a6678', '#8a8698'] : pal === 'as' ? ['#3a3038', '#5a4c54'] : pal === 'sneeuw' ? ['#9aa4ae', '#c4ccd4'] : ['#a8a49c', '#c8c2b4'];
  g.setLineDash([20, 13]);                                // karrensporen
  for (const p of paden) for (const o of [-7.5, 7.5]) {
    g.strokeStyle = pal === 'sneeuw' ? 'rgba(90,110,130,.16)' : 'rgba(50,30,12,.13)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineDashOffset = o * 3;
    g.beginPath(); for (let d = 24; d < p.len - 24; d += 8) { const q = puntOpPad(p, d), x = q.x - q.dy * o, y = q.y + q.dx * o; d === 24 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  }
  g.setLineDash([]); g.lineDashOffset = 0;
  for (const p of paden) for (let d = 28; d < p.len - 28; d += 6) {
    const q = puntOpPad(p, d); if (padDubbel(paden, p, q.x, q.y)) continue;
    for (const z of [1, -1]) {
      const t = r();
      if (t < .22) {                                      // randsteen
        const o = (22.5 + r() * 3.5) * z, x = q.x - q.dy * o, y = q.y + q.dx * o, s = 1.8 + r() * 2.8; if (dichtbij(x, y, 21) || w.nat(x, y, 6)) continue;
        ell(g, x, y + .8, s + .6, s * .75); g.fillStyle = 'rgba(20,14,8,.3)'; g.fill();
        ell(g, x, y, s, s * .72); vul(g, steenKl[r() < .5 ? 0 : 1], 'rgba(40,28,18,.75)', 1); g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, x - s * .25, y - s * .25, s * .4, s * .25); g.fill();
      } else if (t < .46) {                               // begroeiing die over de rand hangt
        const o = (24.5 + r() * 4) * z, x = q.x - q.dy * o, y = q.y + q.dx * o; if (dichtbij(x, y, 22.5) || w.nat(x, y, 6)) continue;
        if (pal === 'sneeuw') { ell(g, x, y, 5 + r() * 5, 2.6 + r() * 2); vul(g, '#ffffff', 'rgba(120,155,195,.6)', 1); }
        else if (pal === 'grot') { poly(g, [x - 3, y + 1, x - 1, y - 4 - r() * 3, x + 2.5, y + 1]); vul(g, '#4a4658', 'rgba(15,12,22,.8)', 1); }
        else if (pal === 'as') { g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x - q.dy * z * 6 + (r() - .5) * 3, y + q.dx * z * 6 + (r() - .5) * 3); g.stroke(); }
        else { g.lineCap = 'round'; for (const [dx, hh] of [[-2.6, 4.5], [0, 6.5], [2.6, 5]]) { g.strokeStyle = 'rgba(25,45,20,.6)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x + dx, y); g.lineTo(x + dx * 1.6, y - hh); g.stroke(); g.strokeStyle = bio.gras[1]; g.lineWidth = 1.3; g.stroke(); } }
      }
    }
    const t = r();                                         // op het pad zelf
    if (t < .035 && pal !== 'as' && pal !== 'grot' && pal !== 'sneeuw') { const o = (r() - .5) * 26, x = q.x - q.dy * o, y = q.y + q.dx * o; ell(g, x, y, 5 + r() * 4, 2.2 + r() * 1.6); g.fillStyle = 'rgba(70,45,22,.22)'; g.fill(); g.strokeStyle = 'rgba(255,250,230,.3)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 4, 1.6, 0, Math.PI, Math.PI * 1.7); g.stroke(); }
    else if (t < .08 && pal === 'grot') { const o = (r() - .5) * 28, x = q.x - q.dy * o, y = q.y + q.dx * o, a = Math.atan2(q.dy, q.dx); g.save(); g.translate(x, y); g.rotate(a); rr(g, -5, -3.5, 10, 7, 1.5); g.fillStyle = 'rgba(160,155,180,.16)'; g.fill(); g.strokeStyle = 'rgba(15,12,22,.35)'; g.lineWidth = 1; g.stroke(); g.restore(); }
    else if (t < .06 && pal === 'as') { const o = (r() - .5) * 24, x = q.x - q.dy * o, y = q.y + q.dx * o; g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 4; g.strokeStyle = '#e8601a'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 6, y - 1); g.lineTo(x - 1, y + 2); g.lineTo(x + 3, y - 2); g.lineTo(x + 7, y + 1); g.stroke(); g.restore(); }
    else if (t < .07 && pal === 'sneeuw') { const o = (r() - .5) * 28, x = q.x - q.dy * o, y = q.y + q.dx * o; ell(g, x, y, 5 + r() * 6, 2 + r() * 2); g.fillStyle = 'rgba(255,255,255,.6)'; g.fill(); }
    else if (t < .06 && (pal === 'herfst' || pal === 'woud')) { const o = (r() - .5) * 30, x = q.x - q.dy * o, y = q.y + q.dx * o; g.save(); g.translate(x, y); g.rotate(r() * TAU); g.beginPath(); g.ellipse(0, 0, 3.4, 1.6, 0, 0, TAU); g.fillStyle = pal === 'herfst' ? ['#e2742a', '#c8402a', '#e6c63a'][Math.floor(r() * 3)] : '#5c9a52'; g.fill(); g.restore(); }
  }
}

function tekenBrug(g, p, a, b, steen) {
  const S = [];
  for (let k = a; k < b; k++) { const q = p.pts[k], q2 = p.pts[k + 1], l = Math.hypot(q2.x - q.x, q2.y - q.y) || 1, n = Math.max(1, Math.round(l / 5.5)); for (let s = 0; s < n; s++) S.push({ x: q.x + (q2.x - q.x) * s / n, y: q.y + (q2.y - q.y) * s / n, nx: -(q2.y - q.y) / l, ny: (q2.x - q.x) / l }); }
  if (S.length < 3) return;
  const langs = (o, kleur, lw, dy) => { g.strokeStyle = kleur; g.lineWidth = lw; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); S.forEach((q, i) => { const x = q.x + q.nx * o, y = q.y + q.ny * o + (dy || 0); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); };
  langs(0, 'rgba(8,14,24,.3)', 62, 5);                   // schaduw op het water
  const tint = steen ? ['#8d8892', '#7c7782', '#9a95a0'] : ['#b9864c', '#a87840', '#c4935a'];
  for (let i = 0; i < S.length - 1; i++) {
    const q = S[i], n = S[i + 1];
    poly(g, [q.x + q.nx * 26, q.y + q.ny * 26, n.x + n.nx * 26, n.y + n.ny * 26, n.x - n.nx * 26, n.y - n.ny * 26, q.x - q.nx * 26, q.y - q.ny * 26]); vul(g, tint[(i * 7) % 3], 'rgba(43,29,20,.8)', 1);
    if (!steen) for (const z of [1, -1]) { g.fillStyle = 'rgba(40,25,10,.55)'; ell(g, (q.x + n.x) / 2 + q.nx * 20 * z, (q.y + n.y) / 2 + q.ny * 20 * z, .8, .8); g.fill(); }
  }
  langs(-9, 'rgba(255,240,210,.12)', 10);
  for (const z of [1, -1]) {
    langs(26 * z, LIJN, 6.6); langs(26 * z, steen ? '#5f5a66' : '#7a5230', 3.8); langs(26 * z, steen ? '#aaa5b0' : '#c4935a', 1.2, -1);
    for (const f of [0, .34, .67, 1]) { const q = S[Math.round(f * (S.length - 1))], x = q.x + q.nx * 26 * z, y = q.y + q.ny * 26 * z; ell(g, x, y + 1.5, 4.4, 3); g.fillStyle = 'rgba(10,10,10,.3)'; g.fill(); ell(g, x, y - 1.5, 4, 3.4); vul(g, steen ? '#8d8892' : '#9a6c3c', LIJN, 1.5); ell(g, x - .9, y - 2.5, 1.7, 1.2); g.fillStyle = 'rgba(255,255,255,.32)'; g.fill(); }
  }
}

function tekenBergrand(g, w, paden, r) {
  const pal = w.L.palet, K = { sneeuw: ['#7d8794', '#a9b3be'], grot: ['#2a2733', '#454152'], as: ['#2a2226', '#4a3c40'] }[pal]; if (!K) return;
  const toppen = [];
  for (let x = -40; x < W + 30;) { const bw = 60 + r() * 56; toppen.push({ cx: x + bw / 2, bw, hh: 44 + r() * 34, y0: 58 + r() * 10 }); x += bw * .58; }
  toppen.sort((a, b) => a.y0 - b.y0);
  for (const { cx, bw, hh, y0 } of toppen) {
    if (paden.some(p => p.pts.some(q => q.y < y0 + 46 && Math.abs(q.x - cx) < bw / 2 + 30))) continue;
    if (w.rivier && w.rivier.pts.some(q => q.y < y0 + 30 && Math.abs(q.x - cx) < bw / 2 + 24)) continue;
    grondschaduw(g, cx + 6, y0 + 2, bw * .55, 7);
    poly(g, [cx - bw / 2, y0, cx - bw * .32, y0 - hh * .5, cx - bw * .1, y0 - hh, cx + bw * .06, y0 - hh * .78, cx + bw * .2, y0 - hh * .92, cx + bw * .36, y0 - hh * .4, cx + bw / 2, y0]); vul(g, K[0], LIJN, 2.2);
    poly(g, [cx - bw / 2 + 4, y0 - 1, cx - bw * .32 + 2, y0 - hh * .5, cx - bw * .1, y0 - hh + 3, cx - bw * .04, y0 - hh * .5, cx - bw * .16, y0 - 1]); g.fillStyle = K[1]; g.fill();
    lijn(g, cx + bw * .06, y0 - hh * .78, cx + bw * .13, y0 - 4, 'rgba(0,0,0,.28)', 1.4); lijn(g, cx + bw * .3, y0 - hh * .5, cx + bw * .34, y0 - 3, 'rgba(0,0,0,.2)', 1.2);
    if (pal === 'sneeuw') {
      poly(g, [cx - bw * .21, y0 - hh * .74, cx - bw * .1, y0 - hh, cx, y0 - hh * .86, cx - bw * .04, y0 - hh * .68, cx - bw * .1, y0 - hh * .77, cx - bw * .15, y0 - hh * .66]); vul(g, '#f7fbff', LIJN, 1.4);
      poly(g, [cx + bw * .1, y0 - hh * .82, cx + bw * .2, y0 - hh * .92, cx + bw * .28, y0 - hh * .66, cx + bw * .2, y0 - hh * .75, cx + bw * .15, y0 - hh * .66]); vul(g, '#e6eff6', LIJN, 1.4);
      g.fillStyle = '#f7fbff'; ell(g, cx - bw * .2, y0 - 1, bw * .22, 3); g.fill();
    } else if (pal === 'as') {
      g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 6; g.strokeStyle = '#ff7a2a'; g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - bw * .05, y0 - hh * .7); g.lineTo(cx + bw * .02, y0 - hh * .45); g.lineTo(cx - bw * .06, y0 - hh * .25); g.lineTo(cx + bw * .04, y0 - 3); g.stroke(); g.restore();
    } else {
      const kl = ['#5fd6ff', '#c98fff', '#6affc0'][Math.floor(r() * 3)], kx = cx - bw * .2, ky = y0 - hh * .3;
      g.fillStyle = kl + '44'; ell(g, kx, ky - 4, 12, 10); g.fill();
      for (const [dx, hk, rot] of [[-3, 9, -.4], [3, 11, .3], [0, 14, 0]]) { g.save(); g.translate(kx + dx, ky); g.rotate(rot); poly(g, [-2.4, 0, -2, -hk + 3, 0, -hk, 2, -hk + 3, 2.4, 0]); vul(g, kl, LIJN, 1.2); g.restore(); }
    }
  }
}

function tekenLichtval(g, w, r) {
  const pal = w.L.palet, donker = w.bio.donker;
  g.save(); g.globalCompositeOperation = 'screen';
  const poel = (x, y, s, kleur, alfa) => { const gr = g.createRadialGradient(x, y, 2, x, y, s); gr.addColorStop(0, kleur + alfa); gr.addColorStop(1, kleur + '00'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); };
  for (const l of w.lichten) poel(l.x, l.y + 8, l.s * (donker ? 1.6 : 1.2), l.kleur, donker ? '78' : '4c');
  for (const v of w.vuren) poel(v.x, v.y - 4, donker ? 96 : 70, '#ffb04a', donker ? '80' : '55');
  const st = { weide: ['#fff6c8', .06, 5], woud: ['#e8ffd0', .1, 7], herfst: ['#ffe6b0', .08, 5], moeras: ['#d0f0e0', .05, 4], avond: ['#ffc890', .09, 6], steppe: ['#fff0c0', .06, 4], sneeuw: ['#ffffff', .06, 4] }[pal];
  if (st) for (let i = 0; i < st[2]; i++) {               // zonnestralen van linksboven
    const x0 = -160 + r() * (W - 40), bw = 28 + r() * 64, gr = g.createLinearGradient(x0, 0, x0 + 150, H);
    gr.addColorStop(0, st[0]); gr.addColorStop(1, st[0] + '00');
    g.globalAlpha = st[1] * (.6 + r() * .8); g.fillStyle = gr; poly(g, [x0, -10, x0 + bw, -10, x0 + bw * 1.7 + 290, H + 10, x0 + 290 - bw * .2, H + 10]); g.fill();
  }
  g.restore(); g.globalAlpha = 1;
  if (pal === 'avond') { const a = g.createLinearGradient(0, 0, W, H); a.addColorStop(0, 'rgba(255,150,70,.2)'); a.addColorStop(.55, 'rgba(255,120,110,.07)'); a.addColorStop(1, 'rgba(50,40,130,.26)'); g.fillStyle = a; g.fillRect(0, 0, W, H); }
}

/* ---------- geheimen ---------- */
function geheim(id) {
  const e = EIEREN.find(x => x.id === id); if (!e) return;
  if (S.eieren[id]) return;
  S.eieren[id] = 1; S.kronen += 15; bewaar(); if (typeof gehNaOud === 'function') gehNaOud(id);
  meld('Oude bekende: ' + e.naam + ' (+15 kronen)', 3.5); piep(784, .12, 'triangle', .06); setTimeout(() => piep(1175, .3, 'triangle', .06), 120);
}
function zegIets(x, y, txt, kleur) { G.teksten.push({ x, y, txt, kleur: kleur || '#fff', leven: 1.1 }); }

/* ---------- leven in de wereld ---------- */
function stapWereld(w, dt) {
  const t = G.tijd;
  if (w.L.thema) stapLandschap(w, dt); else stapLeven(w, dt);
  stapOpeningen(w);
  for (const b of w.boten) {
    if (b.route) { stapVaart(b, dt); continue; }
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
  if (w.kabouter && !w.kabouter.weg) { const k = w.kabouter; if (k.zicht > 0) { k.zicht -= dt; if (k.zicht <= 0) k.weg = true; } else if (G.wave >= 10 && (k.t -= dt) <= 0) k.zicht = 2; }      // Koningsbrug: vanaf wave 10, een keer per spel, twee tellen
  if (w.molen) { w.molen.hoek += w.molen.snel * dt; if (w.molen.snel > .5) w.molen.snel = Math.max(.5, w.molen.snel - dt * 1.4); }
  if (w.kanon) { const k = w.kanon; if (k.cd > 0) k.cd -= dt; if (k.flits > 0) k.flits -= dt * 3; const b = k.bom; if (b && b.t + dt * 1.5 >= b.duur) { k.bom = null; if (G.vijanden.filter(e => !e.dood && !(e.rust > 0) && Math.hypot(e.x - b.tx, e.y - b.ty) <= b.straal + e.d.r * .5).length >= 3) geheim('kanon'); } }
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
  else if (w.visIn <= 0 && (w.cfg.vis || w.viswater)) {
    w.visIn = 7 + Math.random() * 9; let x = 0, y = 0, ok = false;
    if (w.viswater) { const q = w.viswater[ri(0, w.viswater.length - 1)]; x = q.x; y = q.y; ok = true; }
    else if (w.cfg.zee) { x = rnd(220, 760); y = rnd(504, 530); ok = true; }
    else if (w.rivier) { const q = w.rivier.pts[ri(4, w.rivier.pts.length - 5)]; x = q.x; y = q.y; ok = y > 70 && y < H - 30; }
    else if (w.poelen.length) { const p = w.poelen[ri(0, w.poelen.length - 1)]; x = p.x + rnd(-10, 10); y = p.y; ok = true; }
    if (ok) w.vis = { x, y, t: 0, gepakt: false, goud: Math.random() < 1 / 12 };
  }
  if (w.L.thema) return;      // vogels, wolken en zwevende deeltjes van de gerenderde landschappen staan in leven.js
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
  if (typeof geheimTik === 'function' && geheimTik(x, y)) return true;
  const bij = (o, m, dy) => o && Math.hypot(o.x - x, o.y + (dy || 0) - y) <= m;
  if (w.kabouter && !w.kabouter.weg && w.kabouter.zicht > 0 && bij(w.kabouter, 22, -12)) {
    w.kabouter.weg = true; geefGoud(25); zegIets(w.kabouter.x, w.kabouter.y - 30, '+25', '#ffd24a'); muntjes(w.kabouter.x, w.kabouter.y - 14, 8); stof(w.kabouter.x, w.kabouter.y - 12, '#ffe27a', 10); geheim(G.modus === 'veldtocht' ? 'kabR' + (G.L.thema ? THEMAVOLGORDE.indexOf(G.L.thema) : G.L.regio) : 'kabE'); return true;
  }
  if (w.vis && !w.vis.gepakt && bij(w.vis, 24, -14)) { w.vis.gepakt = true; geefGoud(5); muntjes(w.vis.x, w.vis.y - 14, 3); for (let i = 0; i < 7; i++) G.deeltjes.push({ soort: 'plons', x: w.vis.x + rnd(-5, 5), y: w.vis.y, vx: rnd(-30, 30), vy: rnd(-95, -50), r: 1.8, kleur: w.L.palet === 'as' ? '#ffb03a' : '#d6f0ff', leven: rnd(.4, .6), max: .6 }); zegIets(w.vis.x, w.vis.y - 26, '+5', '#ffd24a'); if (w.vis.goud) geheim('vis'); return true; }
  if (w.kikker && bij(w.kikker, 18, -4)) {
    const k = w.kikker, o = w.oevers[ri(0, w.oevers.length - 1)];
    if (k.sprong <= 0) { k.nx = o.x; k.ny = o.y; k.sprong = 1; if (G.tijd - (k.tikT ?? -9) > 2) k.tikken = 0; k.tikT = G.tijd; k.tikken++; piep(300, .1, 'sine', .05, 600); }
    if (k.tikken >= 5 && !k.prins) { k.prins = true; G.levens = Math.min(G.maxLevens + 1, G.levens + 1); zegIets(k.x, k.y - 22, '+1 leven', '#ff9aa8'); geheim('kikker'); }
    return true;
  }
  for (const d of w.dieren) if (bij(d, 17, -8)) {
    d.sprong = 1; d.tikken++; zegIets(d.x, d.y - 26, 'Bèèh'); piep(420, .18, 'sawtooth', .03, 380);
    if (d.tikken >= 7 && !d.goud) { d.goud = true; geefGoud(40); zegIets(d.x, d.y - 40, '+40', '#ffd24a'); muntjes(d.x, d.y - 12, 10); stof(d.x, d.y - 8, '#ffe27a', 14); geheim('schaap'); }
    return true;
  }
  for (const k of w.kraaien) if (k.vlucht <= 0 && Math.hypot(k.hx - x, k.hy - y) < 18) { for (const o of w.kraaien) o.vlucht = 9 + Math.random() * 3; piep(520, .2, 'sawtooth', .04, 300); geheim('kraai'); return true; }
  if (w.trol && bij(w.trol, 30, -16)) {
    const tr = w.trol;
    if (tr.staat === 'slaap') {
      tr.tikken++; zegIets(tr.x + 14, tr.y - 50, ['Hmm?', 'Grmbl...', 'WAT?!'][Math.min(2, tr.tikken - 1)]); piep(110, .2, 'sawtooth', .05, 80);
      if (tr.tikken >= 3) { tr.staat = 'stamp'; tr.t = 0; tr.geraakt = false; if (G.vijanden.filter(e => !e.dood && Math.hypot(e.x - tr.x, e.y - tr.y) < 118).length >= 5) geheim('trol'); }
    } else if (tr.staat === 'moe') zegIets(tr.x + 14, tr.y - 50, 'Even rusten (' + Math.ceil(tr.cd) + ' s)');
    return true;
  }
  if (w.kanon && bij(w.kanon, 32, -14)) {
    const k = w.kanon;
    if (k.cd > 0) { zegIets(k.x, k.y - 48, 'Laden: ' + Math.ceil(k.cd) + ' s'); return true; }
    const doelen = G.vijanden.filter(e => !e.dood).sort((a, b) => (a.pad.len - a.afst) - (b.pad.len - b.afst)), d = doelen[0];
    let tx, ty; if (d) { tx = d.x; ty = d.y; } else { const q = puntOpPad(G.paden[0], G.paden[0].len * .5); tx = q.x; ty = q.y; }
    k.hoek = Math.atan2(ty - k.y, tx - k.x); k.flits = 1; k.cd = 40; k.schot = G.tijd;
    k.bom = { soort: 'bom', sx: k.x + Math.cos(k.hoek) * 22, sy: k.y - 16, tx, ty, t: 0, duur: 1, straal: 62, lo: 50 + 9 * G.wave, hi: 70 + 11 * G.wave, m: 1, brand: 0 }; G.projectielen.push(k.bom);
    stof(k.x + Math.cos(k.hoek) * 24, k.y - 26, '#d9d2c8', 10); piep(120, .3, 'square', .08, 50); return true;
  }
  if (w.molen && (w.molen.plaat ? Math.abs(w.molen.x - x) < w.molen.r * .6 && y < w.molen.y + 14 && y > w.molen.y - w.molen.r * 1.7 : bij(w.molen, 30, -30))) { const m = w.molen, wind = m.wind > .1 && m.wind < 1.1; m.rij = wind ? (m.rij || 1) + 1 : 1; if (m.plaat) windvlaag(m); m.snel = 7; piep(260 * (1 + .25 * Math.min(2, m.rij - 1)), .3, 'triangle', .04, 520); if (m.rij >= 3) geheim('molen'); return true; }      // drie keer op het ritme: weer tikken als de vlaag afneemt
  if (w.vulkaan && Math.hypot(w.vulkaan.x - x, w.vulkaan.y - (w.vulkaan.r || 100) * .5 - y) < (w.vulkaan.r || 87) * .6) {
    const v = w.vulkaan, top = v.top ?? v.y - 94;
    if (v.cd > 0) { zegIets(v.x, top - 16, 'De berg rust (' + Math.ceil(v.cd) + ' s)'); return true; }
    v.tikken++; v.gloed = .6; stof(v.x, top, '#ff8a2a', 8); piep(90, .25, 'sawtooth', .06, 60);
    if (v.tikken >= 5) {
      v.tikken = 0; v.cd = 120; v.gloed = 3; G.schud = .5;
      for (let i = 0; i < 7; i++) { const e = G.vijanden[ri(0, Math.max(0, G.vijanden.length - 1))], q = e || puntOpPad(G.paden[0], G.paden[0].len * rnd(.2, .8)); G.projectielen.push({ soort: 'meteoor', tx: q.x + rnd(-20, 20), ty: q.y + rnd(-14, 14), t: -i * .3, duur: .5, straal: 54, lo: 50 + 8 * G.wave, hi: 80 + 10 * G.wave, m: 1 }); }
      if (G.waves && G.wave >= G.waves.length) geheim('vulkaan');
    }
    return true;
  }
  for (const b of w.boten) if (Math.hypot(b.x - x, b.y - 10 - y) < 30) {
    if (b.kist) { b.kist = false; b.leeg = (b.leeg || 0) + 1; geefGoud(5); zegIets(b.x, b.y - 44, '+5', '#ffd24a'); muntjes(b.x, b.y - 16, 4); piep(660, .12, 'triangle', .05, 880); if (b.leeg >= 3) geheim('boot'); }
    else zegIets(b.x, b.y - 44, 'Ahoy!');
    return true;
  }
  if (w.L.thema) return tikDier(w, x, y) || tikBlikvanger(w, x, y);
  return tikDecor(w, x, y);
}

/* ---------- tekenen van de levende laag ---------- */
function tekenWereldOnder(g, w, t) {
  if (w.L.thema) return tekenLandschapOnder(g, w, t);
  const bio = w.bio, lava = w.L.palet === 'as';
  if (w.cfg.zee) {
    const eb = Math.sin(t * .7) * 2.2, los = x => x < 0 || (w.steiger && Math.abs(x - w.steiger.x) < 25);                     // de branding rolt aan en trekt terug
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath();
    for (let x = -10; x <= W + 10; x += 12) { const y = w.zeeY(x) + .5 - eb + Math.sin(t * 1.8 + x / 46) * 1.8; los(x) ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.6; g.beginPath();
    for (let x = -10; x <= W + 10; x += 12) { const y = w.zeeY(x) + 7 - eb * .5 + Math.sin(t * 1.4 + x / 38 + 2) * 2; los(x) ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.8;
    for (let i = 0; i < 16; i++) { const x = ((i * 97 + t * (i % 2 ? 9 : -7)) % (W + 60) + W + 60) % (W + 60) - 30, y = 504 + (i % 4) * 9 + Math.sin(t + i) * 1.5; g.beginPath(); g.moveTo(x - 9, y); g.quadraticCurveTo(x, y - 3.5, x + 9, y); g.stroke(); }
  }
  if (w.rivier) {
    g.save(); g.strokeStyle = lava ? 'rgba(255,240,170,.75)' : 'rgba(255,255,255,.5)'; g.lineWidth = lava ? 3 : 2; g.lineCap = 'round'; g.setLineDash(lava ? [6, 30] : [12, 22]); g.lineDashOffset = -t * (lava ? 7 : 24);
    for (const o of [-7, 6]) { g.beginPath(); w.rivier.pts.forEach((q, i) => i ? g.lineTo(q.x + o, q.y) : g.moveTo(q.x + o, q.y)); g.stroke(); g.lineDashOffset -= 17; }
    g.restore();
    if (lava) for (let i = 0; i < 7; i++) { const q = w.rivier.pts[(i * 13 + 5) % w.rivier.pts.length], f = (t * .5 + i * .37) % 1; if (q.y < 60) continue; g.globalAlpha = 1 - f; ell(g, q.x + Math.sin(i * 9) * 8, q.y, 2 + f * 5, 1.5 + f * 3); g.strokeStyle = '#ffe27a'; g.lineWidth = 1.6; g.stroke(); g.globalAlpha = 1; }
  }
  for (const p of w.poelen) { const f = (t * .4 + p.x) % 1; g.globalAlpha = (1 - f) * .5; g.strokeStyle = '#d6fff0'; g.lineWidth = 1.4; ell(g, p.x + Math.sin(p.y) * p.rx * .4, p.y, 3 + f * 12, 1.5 + f * 5); g.stroke(); g.globalAlpha = 1; }
  tekenLevenOnder(g, w, t);
  if (w.vis) {
    const v = w.vis, f = v.t / 1.1, hoog = Math.sin(f * Math.PI) * 26;
    g.globalAlpha = .7 * (1 - f); g.strokeStyle = '#fff'; g.lineWidth = 1.6; ell(g, v.x, v.y, 5 + f * 16, 2 + f * 6); g.stroke(); g.globalAlpha = 1;
    if (!v.gepakt) { g.save(); g.translate(v.x + (f - .5) * 16, v.y - hoog); g.rotate((f - .5) * 2.4); g.beginPath(); g.ellipse(0, 0, 8, 4, 0, 0, TAU); vul(g, lava ? '#ff9a3a' : '#ffb04a', LIJN, 1.5); poly(g, [-7, 0, -13, -5, -13, 5]); vul(g, lava ? '#ffd24a' : '#ff8a3a', LIJN, 1.3); ell(g, 4, -1, 1, 1); vul(g, LIJN, null); g.restore(); }
  }
  tekenOpeningenOnder(g, w, t);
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
  if (w.L.thema) landschapObjecten(g, w, t, uit);
  if (w.molen && !w.molen.plaat) uit.push({ y: w.molen.y + 6, f: () => {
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
    if (beeldKanon(g, w.kanon, t)) return;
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
    if (beeldTrol(g, w.trol, t)) return;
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
    if (beeldKikker(g, w.kikker, t)) return;
    const k = w.kikker, hop = k.sprong > 0 ? Math.sin((1 - k.sprong) * Math.PI) * 20 : 0;
    grondschaduw(g, k.x, k.y + 1, 7, 2.6); g.save(); g.translate(k.x, k.y - hop);
    ell(g, 0, -4, 7.5, 5.5); vul(g, '#5fb04a', LIJN, 1.6); ell(g, -2, -5, 4, 2.5); g.fillStyle = '#8fd66a'; g.fill();
    for (const d of [-4, 4]) { ell(g, d, -9, 2.8, 2.8); vul(g, '#8fd66a', LIJN, 1.3); ell(g, d, -9, 1, 1.2); vul(g, LIJN, null); }
    if (k.prins) { poly(g, [-5, -12, -5.5, -18, -2.5, -15, 0, -19, 2.5, -15, 5.5, -18, 5, -12]); vul(g, '#f1c232', LIJN, 1.2); }
    g.restore();
  } });
  if (w.kabouter && (w.L.thema || !w.kabouter.weg)) uit.push({ y: w.kabouter.y + 2, f: () => {
    if (beeldKabouter(g, w.kabouter, t)) return;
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
  if (!w.L.thema) levenObjecten(g, w, t, uit);
  openingObjecten(g, w, t, uit);
  return uit;
}
function tekenWereldBoven(g, w, t) {
  if (w.L.thema) return tekenLandschapBoven(g, w, t);
  const soort = w.bio.zweef;
  tekenLevenBoven(g, w, t);
  for (const z of w.zweef) {
    if (soort === 'vuurvlieg') { const a = .35 + .65 * Math.abs(Math.sin(t * 1.7 * z.s + z.f)); gloedOp(g, '#e6ffa0', z.x, z.y, 8, a); g.fillStyle = '#fbffe0'; g.globalAlpha = a; ell(g, z.x, z.y, 1.1, 1.1); g.fill(); g.globalAlpha = 1; }
    else if (soort === 'vonk') { const a = .5 + .5 * Math.sin(t * 5 + z.f); if (z.k === 0) gloedOp(g, '#ff8a2a', z.x, z.y, 7, a * .6); g.globalAlpha = a; g.fillStyle = z.k ? '#ff9a3a' : '#ffe27a'; ell(g, z.x, z.y, 1.7, 1.7); g.fill(); g.globalAlpha = 1; }
    else if (soort === 'sneeuw') { g.fillStyle = 'rgba(255,255,255,.9)'; ell(g, z.x, z.y, 1.4 + z.s, 1.4 + z.s); g.fill(); }
    else if (soort === 'blad') { g.save(); g.translate(z.x, z.y); g.rotate(t * 2 * z.s + z.f); g.scale(1, .5 + .5 * Math.abs(Math.sin(t * 3 * z.s + z.f))); g.beginPath(); g.ellipse(0, 0, 4.4, 2.2, 0, 0, TAU); g.fillStyle = ['#e2742a', '#c8402a', '#e6c63a'][z.k]; g.fill(); g.strokeStyle = 'rgba(90,30,10,.6)'; g.lineWidth = .8; g.stroke(); lijn(g, -4, 0, 4, 0, 'rgba(90,30,10,.5)', .7); g.restore(); }
    else { const kl = ['#ffffff', '#ffd84a', '#ff9ac0'][z.k], f = Math.abs(Math.sin(t * 10 + z.f)) * 3.4 + .6; g.fillStyle = kl; poly(g, [z.x, z.y, z.x - f, z.y - 3, z.x - f, z.y + 3]); g.fill(); poly(g, [z.x, z.y, z.x + f, z.y - 3, z.x + f, z.y + 3]); g.fill(); }
  }
  for (const k of w.kraaien) if (k.vlucht > 0) {
    const f = klem(Math.min(12 - k.vlucht, k.vlucht) / 1.5, 0, 1), x = k.hx + Math.sin(t * 1.3 + k.fase) * 70 * f, y = k.hy - 70 * f + Math.cos(t * 1.7 + k.fase) * 20 * f, fl = Math.sin(t * 16 + k.fase) * 7;
    g.strokeStyle = '#23202a'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9, y - fl); g.lineTo(x, y); g.lineTo(x + 9, y - fl); g.stroke(); ell(g, x, y, 3.4, 2.6); g.fillStyle = '#23202a'; g.fill();
  }
  if (w.vogels) for (let i = 0; i < 5; i++) {
    const rij = Math.ceil(i / 2), kant = i % 2 ? 1 : -1, x = w.vogels.x - Math.sign(w.vogels.v) * rij * 14, y = w.vogels.y + kant * rij * 9, fl = Math.sin(t * 9 + i) * 3.2;
    if (w.bio.donker) { g.fillStyle = '#17141f'; poly(g, [x, y - 2, x - 4, y - 3 - fl, x - 9, y - fl * 1.4, x - 6, y + 1 - fl * .4, x - 3, y + 1, x, y + 2.4, x + 3, y + 1, x + 6, y + 1 - fl * .4, x + 9, y - fl * 1.4, x + 4, y - 3 - fl]); g.fill(); continue; }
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

/* ---------- decor: blikvangers en kleine dingen ---------- */
function tekenDecor(g, p, bio, kl) {
  const hout = '#8a5a33', houtD = '#6b4526', houtL = '#b9804a', steen = '#9a9488', steenL = '#c2bcae', steenD = '#6f6a62';
  const balk2 = (x1, y1, x2, y2, kleur, dik) => { lijn(g, x1, y1, x2, y2, LIJN, dik + 1.8); lijn(g, x1, y1, x2, y2, kleur, dik); };
  switch (p.soort) {
    case 'kampvuur':
      grondschaduw(g, 0, 2, 18, 6.5);
      ell(g, 0, 1, 13, 5.5); g.fillStyle = '#3a2f28'; g.fill(); ell(g, 0, 1, 8, 3.2); g.fillStyle = '#5a3a28'; g.fill();
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; ell(g, Math.cos(a) * 13, 1 + Math.sin(a) * 5.5, 3.6, 2.7); vul(g, i % 2 ? '#a8a49c' : '#8d8f94', LIJN, 1.3); g.fillStyle = 'rgba(255,255,255,.3)'; ell(g, Math.cos(a) * 13 - 1, .2 + Math.sin(a) * 5.5, 1.5, .9); g.fill(); }
      for (const rot of [-.45, .5, .05]) { g.save(); g.translate(0, -1); g.rotate(rot); rr(g, -9, -2, 18, 4, 2); vul(g, houtD, LIJN, 1.3); ell(g, 9, 0, 1.4, 2); vul(g, '#d9b98a', LIJN, .9); g.restore(); }
      break;
    case 'tent': {
      const doek = p.kleur || ['#d9c9a0', '#c96a4a', '#5f86b8'][p.v % 3];
      grondschaduw(g, 2, 3, 25, 7);
      lijn(g, -22, 2, -29, 5, LIJN, 1.3); lijn(g, 22, 2, 29, 5, LIJN, 1.3);
      poly(g, [-22, 2, 0, -30, 22, 2]); vul(g, doek, LIJN, 2);
      poly(g, [0, -30, 22, 2, 5, 2]); g.fillStyle = 'rgba(40,25,10,.22)'; g.fill();
      for (const d of [-14, -8]) lijn(g, d, 1, d * .42, -17 - d * .2, 'rgba(255,255,255,.28)', 1.6);
      poly(g, [-8, 2, 0, -18, 8, 2]); vul(g, '#2a1f18', LIJN, 1.6);
      poly(g, [-8, 2, 0, -18, -3, 2]); vul(g, mengKleur(doek, '#ffffff', .2), LIJN, 1.3);
      lijn(g, -13, -4, 13, -4, 'rgba(60,35,15,.35)', 1.2);
      lijn(g, 0, -30, 0, -38, LIJN, 2); poly(g, [0, -38, 9, -35.5, 0, -33]); vul(g, ORANJE, LIJN, 1.2);
      break; }
    case 'hek': {
      const n = p.n || 4, dx = 12, dy = p.dy || 0, ijzer = p.ijzer;
      for (let i = 0; i < n - 1; i++) for (const hy of ijzer ? [-11, -3] : [-9.5, -4.5]) balk2(i * dx, i * dy + hy, (i + 1) * dx, (i + 1) * dy + hy, ijzer ? '#4a4f58' : houtL, ijzer ? 1.2 : 1.8);
      for (let i = 0; i < n; i++) {
        if (ijzer) { for (const d of [0, 4, 8]) if (i < n - 1 || d === 0) { lijn(g, i * dx + d, i * dy, i * dx + d, i * dy - 14, '#2f333a', 1.6); poly(g, [i * dx + d - 1.4, i * dy - 14, i * dx + d, i * dy - 17.5, i * dx + d + 1.4, i * dy - 14]); g.fillStyle = '#2f333a'; g.fill(); } }
        else { rr(g, i * dx - 2, i * dy - 13.5, 4, 14.5, 1.2); vul(g, hout, LIJN, 1.3); lijn(g, i * dx - .8, i * dy - 12, i * dx - .8, i * dy - 2, 'rgba(255,230,180,.3)', 1); }
      }
      break; }
    case 'wegwijzer':
      grondschaduw(g, 1, 2, 8, 3);
      rr(g, -1.8, -30, 3.6, 31, 1); vul(g, houtD, LIJN, 1.4);
      poly(g, [-2, -29, 13, -29, 17, -25.5, 13, -22, -2, -22]); vul(g, houtL, LIJN, 1.4);
      poly(g, [2, -19, -12, -19, -16, -15.5, -12, -12, 2, -12]); vul(g, hout, LIJN, 1.4);
      lijn(g, 2, -25.5, 10, -25.5, 'rgba(60,35,15,.6)', 1.1); lijn(g, -9, -15.5, -2, -15.5, 'rgba(60,35,15,.6)', 1.1);
      ell(g, 0, -31, 2.4, 1.4); vul(g, '#d9b98a', LIJN, 1);
      for (const d of [-4, 4]) lijn(g, d, 1, d * 1.6, -4, bio.gras[2], 1.6);
      break;
    case 'hooiberg':
      grondschaduw(g, 2, 3, 20, 6);
      g.beginPath(); g.moveTo(-16, 2); g.quadraticCurveTo(-19, -14, -8, -22); g.quadraticCurveTo(0, -28, 8, -22); g.quadraticCurveTo(19, -14, 16, 2); g.closePath(); vul(g, '#d9b44a', LIJN, 2);
      g.beginPath(); g.moveTo(-12, 0); g.quadraticCurveTo(-15, -13, -6, -20); g.quadraticCurveTo(0, -25, 4, -21); g.quadraticCurveTo(-4, -12, -3, 0); g.closePath(); g.fillStyle = '#f0d272'; g.fill();
      for (const [a, b, c, d] of [[-9, -4, -8, -12], [-2, -8, -1, -17], [5, -3, 6, -12], [10, -9, 9, -15], [-5, -1, -4, -6], [2, -18, 3, -23], [12, -2, 12, -7]]) lijn(g, a, b, c, d, 'rgba(120,80,20,.55)', 1.1);
      for (const d of [-17, -12, 13, 18]) lijn(g, d, 2, d + (d < 0 ? -3 : 3), -1, '#d9b44a', 1.4);
      balk2(13, 3, 20, -22, houtL, 1.3); for (const d of [-2.5, 0, 2.5]) lijn(g, 20 + d, -22, 20.8 + d, -28, '#8d97a5', 1.3);
      break;
    case 'put':
      grondschaduw(g, 2, 3, 18, 6);
      rr(g, -12, -11, 24, 13, 4); vul(g, steen, LIJN, 1.8);
      lijn(g, -12, -5, 12, -5, 'rgba(50,40,30,.4)', 1); for (const x of [-6, 2, 8]) lijn(g, x, -11, x, -5, 'rgba(50,40,30,.4)', 1); for (const x of [-9, -2, 5]) lijn(g, x, -5, x, 1, 'rgba(50,40,30,.4)', 1);
      rr(g, 3, -10, 8, 11, 2); g.fillStyle = 'rgba(40,30,20,.2)'; g.fill();
      ell(g, 0, -11, 12, 4.2); vul(g, steenL, LIJN, 1.6); ell(g, 0, -11, 8, 2.6); vul(g, '#1f3a52', LIJN, 1.2); ell(g, -2, -11.6, 3, .8); g.fillStyle = 'rgba(160,210,240,.6)'; g.fill();
      for (const d of [-10, 10]) { rr(g, d - 1.6, -33, 3.2, 23, 1); vul(g, houtD, LIJN, 1.3); }
      lijn(g, -10, -27, 10, -27, LIJN, 3); lijn(g, -10, -27, 10, -27, hout, 1.4); lijn(g, 0, -27, 0, -18, '#e6dcc0', 1); rr(g, -3, -19, 6, 6, 1.2); vul(g, hout, LIJN, 1.2);
      poly(g, [-17, -30, 0, -43, 17, -30]); vul(g, '#a8452f', LIJN, 1.8); poly(g, [0, -43, 17, -30, 4, -30]); g.fillStyle = 'rgba(0,0,0,.18)'; g.fill();
      lijn(g, 10, -27, 15, -24, LIJN, 2);
      break;
    case 'kar': {
      grondschaduw(g, 2, 4, 25, 6);
      const la = p.v % 3;
      if (la === 0) { g.beginPath(); g.moveTo(-16, -13); g.quadraticCurveTo(-2, -31, 14, -13); g.closePath(); vul(g, '#d9b44a', LIJN, 1.6); for (const [a, b] of [[-8, -17], [0, -22], [7, -16]]) lijn(g, a, b, a + 1, b + 5, 'rgba(120,80,20,.5)', 1); }
      else if (la === 1) for (const bx of [-9, 4]) { rr(g, bx - 5.5, -25, 11, 12, 3); vul(g, hout, LIJN, 1.4); lijn(g, bx - 5.5, -21, bx + 5.5, -21, '#4a4f58', 1.4); lijn(g, bx - 5.5, -16.5, bx + 5.5, -16.5, '#4a4f58', 1.4); }
      else { rr(g, -13, -24, 12, 11, 1); vul(g, houtL, LIJN, 1.4); lijn(g, -13, -24, -1, -13, 'rgba(60,35,15,.45)', 1); rr(g, 1, -21, 10, 8, 1); vul(g, hout, LIJN, 1.4); ell(g, 6, -23, 3, 2.4); vul(g, '#c8402a', LIJN, 1); }
      poly(g, [-19, -14, 17, -14, 15, -5, -17, -5]); vul(g, hout, LIJN, 1.8);
      lijn(g, -17, -9.5, 15.5, -9.5, 'rgba(50,30,10,.45)', 1.1); for (const x of [-9, 0, 9]) lijn(g, x, -13, x, -6, 'rgba(50,30,10,.3)', 1);
      balk2(16, -8, 29, -2, houtL, 1.5);
      for (const wx of [-10, 9]) { ell(g, wx, -3, 6.6, 6.6); vul(g, houtD, LIJN, 1.8); ell(g, wx, -3, 4.2, 4.2); vul(g, '#c9a878', LIJN, 1); for (let k = 0; k < 4; k++) { const a = k * TAU / 8; lijn(g, wx - Math.cos(a) * 4, -3 - Math.sin(a) * 4, wx + Math.cos(a) * 4, -3 + Math.sin(a) * 4, LIJN, .9); } ell(g, wx, -3, 1.4, 1.4); g.fillStyle = LIJN; g.fill(); }
      break; }
    case 'ton':
      grondschaduw(g, 1, 3, 16, 5);
      rr(g, -13, -11, 12, 12, 1.5); vul(g, houtL, LIJN, 1.5); lijn(g, -12, -10, -2, 0, 'rgba(60,35,15,.5)', 1.1); lijn(g, -2, -10, -12, 0, 'rgba(60,35,15,.5)', 1.1);
      rr(g, 1, -15, 11, 16, 4); vul(g, hout, LIJN, 1.5); for (const yy of [-11, -3]) lijn(g, 1.5, yy, 11.5, yy, '#4a4f58', 1.5); lijn(g, 4, -13, 4, 0, 'rgba(255,230,180,.25)', 1.4); ell(g, 6.5, -15, 5.5, 2); vul(g, houtL, LIJN, 1.2);
      rr(g, -7, -19, 9, 8, 1.2); vul(g, hout, LIJN, 1.4); lijn(g, -7, -15, 2, -15, 'rgba(60,35,15,.5)', 1);
      break;
    case 'stronk':
      grondschaduw(g, 1, 2, 12, 4);
      poly(g, [-12, 3, -8, -1, -7, -8, 7, -8, 8, -1, 12, 3, 5, 1.5, 0, 3, -5, 1.5]); vul(g, '#6b4a2a', LIJN, 1.7);
      lijn(g, -3, -6, -3.5, 0, 'rgba(30,18,8,.4)', 1); lijn(g, 3, -6, 3.5, -1, 'rgba(30,18,8,.4)', 1);
      ell(g, 0, -8, 7, 2.9); vul(g, '#d9b98a', LIJN, 1.4); g.strokeStyle = 'rgba(120,80,40,.6)'; g.lineWidth = .9; ell(g, 0, -8, 4.2, 1.6); g.stroke(); ell(g, 0, -8, 1.8, .7); g.stroke();
      if (p.v % 2) { balk2(3, -9, 12, -21, houtL, 1.2); poly(g, [0, -13, 6, -9.5, 3.5, -5.5]); vul(g, '#c9ced6', LIJN, 1.1); }
      else { g.fillStyle = bio.gras[1]; ell(g, -4, -9, 4, 1.6); g.fill(); ell(g, 8, 1, 3.4, 1.4); g.fill(); }
      break;
    case 'stam':
      grondschaduw(g, 0, 3, 21, 4.5);
      lijn(g, -3, -6, 0, -12, LIJN, 3); lijn(g, -3, -6, 0, -12, '#6b4a2a', 1.4);
      rr(g, -18, -7, 34, 9.5, 4.7); vul(g, '#6b4a2a', LIJN, 1.7);
      lijn(g, -13, -2.5, 8, -2.5, 'rgba(30,18,8,.35)', 1); lijn(g, -9, 0, 4, 0, 'rgba(30,18,8,.25)', 1);
      ell(g, 16, -2.2, 3.5, 4.7); vul(g, '#d9b98a', LIJN, 1.4); g.strokeStyle = 'rgba(120,80,40,.6)'; g.lineWidth = .9; ell(g, 16, -2.2, 1.6, 2.3); g.stroke();
      g.fillStyle = bio.gras[1]; ell(g, -8, -7, 7, 2); g.fill(); ell(g, 4, -7.3, 4, 1.5); g.fill();
      for (const [mx, kleur] of [[-14, '#e2584a'], [-11, '#f0e2b0']]) { lijn(g, mx, -7, mx, -9.5, '#efe6cf', 1.2); g.beginPath(); g.arc(mx, -9.5, 2.2, Math.PI, 0); g.closePath(); vul(g, kleur, LIJN, .9); }
      break;
    case 'lantaarn': {
      const gloedKl = p.kleur || '#ffd27a';
      grondschaduw(g, 1, 2, 6, 2.4);
      rr(g, -1.7, -27, 3.4, 28, 1); vul(g, '#4a3a2c', LIJN, 1.3); rr(g, -3, -2, 6, 3.5, 1); vul(g, '#5a4a3c', LIJN, 1.1);
      lijn(g, 0, -26, 8, -30, LIJN, 2.8); lijn(g, 0, -26, 8, -30, '#4a3a2c', 1.3); lijn(g, 8, -30, 8, -26, LIJN, 1.2);
      g.fillStyle = gloedKl + '55'; ell(g, 8, -21, 8, 8); g.fill();
      rr(g, 4.8, -25.5, 6.4, 8.5, 1.5); vul(g, gloedKl, LIJN, 1.3); poly(g, [3.6, -25.5, 8, -28.6, 12.4, -25.5]); vul(g, '#3a3f48', LIJN, 1.1); ell(g, 8, -21, 1.5, 2.2); g.fillStyle = '#fffbe0'; g.fill(); lijn(g, 4.8, -17, 11.2, -17, LIJN, 1.6);
      break; }
    case 'hut': {
      const raam = p.licht ? '#ffe27a' : '#8cc4dc';
      grondschaduw(g, 4, 4, 35, 9);
      poly(g, [-24, 3, -24, -22, 24, -22, 24, 3]); vul(g, '#efe4c8', LIJN, 2);
      poly(g, [9, 2, 9, -21, 23, -21, 23, 2]); g.fillStyle = 'rgba(90,70,50,.2)'; g.fill();
      for (const x of [-24, -9, 9, 24]) lijn(g, x, -22, x, 2, houtD, 2.2);
      lijn(g, -24, -11, 24, -11, houtD, 2); lijn(g, -24, -11, -9, -22, houtD, 1.8); lijn(g, 24, -11, 9, -22, houtD, 1.8);
      rr(g, -26, -2, 52, 6, 2); vul(g, steen, LIJN, 1.5); for (const x of [-16, -5, 7, 17]) lijn(g, x, -2, x, 4, 'rgba(50,40,30,.4)', 1);
      rr(g, -4.5, -15, 9, 17, 3); vul(g, '#7a4a22', LIJN, 1.6); lijn(g, 0, -14, 0, 1, 'rgba(40,20,5,.4)', 1); ell(g, 2.6, -6, 1, 1); g.fillStyle = '#ffd24a'; g.fill();
      for (const x of [-20, 13]) { rr(g, x, -20, 8, 7, 1); vul(g, raam, LIJN, 1.4); lijn(g, x + 4, -20, x + 4, -13, LIJN, 1); lijn(g, x, -16.5, x + 8, -16.5, LIJN, 1); rr(g, x - 1.5, -13, 11, 2.4, 1); vul(g, '#c8402a', LIJN, .9); }
      poly(g, [-31, -20, -18, -45, 18, -45, 31, -20]); vul(g, '#c9a04a', LIJN, 2.2);
      poly(g, [4, -45, 18, -45, 31, -20, 12, -20]); g.fillStyle = 'rgba(80,50,10,.22)'; g.fill();
      for (let i = 0; i < 9; i++) lijn(g, -27 + i * 6.6, -21.5, -22 + i * 5.4, -29 - (i % 2) * 6, 'rgba(110,75,20,.5)', 1.1);
      for (let i = 0; i < 7; i++) lijn(g, -18 + i * 6, -35, -16 + i * 5.5, -42, 'rgba(110,75,20,.4)', 1);
      lijn(g, -18, -45, 18, -45, LIJN, 3.6); lijn(g, -18, -45, 18, -45, '#a8452f', 1.9);
      rr(g, 9, -56, 8, 15, 1); vul(g, '#b0705a', LIJN, 1.6); lijn(g, 9, -50, 17, -50, 'rgba(60,30,20,.4)', 1); rr(g, 7.6, -58, 10.8, 3.6, 1); vul(g, steenD, LIJN, 1.2);
      break; }
    case 'steiger': {
      const lg = p.lang || 22;
      for (const px of [-9, 9]) for (const py of [8, lg - 2]) { ell(g, px, py + 5, 4.5, 1.8); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill(); rr(g, px - 2, py - 3, 4, 9, 1.5); vul(g, houtD, LIJN, 1.3); }
      poly(g, [-9, -8, 9, -8, 9, lg, -9, lg]); vul(g, hout, LIJN, 1.8);
      for (let y = -4; y < lg; y += 4.6) lijn(g, -8.4, y, 8.4, y, 'rgba(50,30,10,.5)', 1);
      lijn(g, -6, -7, -6, lg - 1, 'rgba(255,230,180,.22)', 2.4);
      poly(g, [-21, lg - 7, 21, lg - 7, 21, lg + 3, -21, lg + 3]); vul(g, houtL, LIJN, 1.8); for (let x = -16; x < 20; x += 6) lijn(g, x, lg - 6.4, x, lg + 2.4, 'rgba(50,30,10,.45)', 1);
      for (const px of [-21, 21]) { rr(g, px - 2.6, lg - 16, 5.2, 14, 2); vul(g, houtD, LIJN, 1.4); ell(g, px, lg - 16, 2.6, 1.3); vul(g, '#d9b98a', LIJN, 1); lijn(g, px - 2.6, lg - 10, px + 2.6, lg - 10, '#e6dcc0', 1.4); }
      rr(g, 10, lg - 17, 7.5, 9.5, 2.6); vul(g, hout, LIJN, 1.3); lijn(g, 10, lg - 13, 17.5, lg - 13, '#4a4f58', 1.2);
      rr(g, -18, lg - 14, 9, 7, 1); vul(g, '#c9b27a', LIJN, 1.2); for (const x of [-15, -12]) lijn(g, x, lg - 14, x, lg - 7, 'rgba(60,40,20,.6)', .8);
      break; }
    case 'netrek': {
      grondschaduw(g, 0, 2, 21, 4);
      for (const d of [-16, 16]) { rr(g, d - 1.5, -23, 3, 24, 1); vul(g, houtD, LIJN, 1.3); }
      lijn(g, -17, -21, 17, -21, LIJN, 2.6); lijn(g, -17, -21, 17, -21, houtL, 1.1);
      const net = () => { g.beginPath(); g.moveTo(-15, -20); g.lineTo(15, -20); g.quadraticCurveTo(12, -4, 0, -3); g.quadraticCurveTo(-12, -4, -15, -20); g.closePath(); };
      net(); g.fillStyle = 'rgba(215,228,222,.4)'; g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(60,80,90,.75)'; g.lineWidth = .8; for (let k = -40; k < 40; k += 4) { g.beginPath(); g.moveTo(k, -23); g.lineTo(k + 21, 0); g.moveTo(k, -23); g.lineTo(k - 21, 0); g.stroke(); } g.restore();
      net(); g.strokeStyle = 'rgba(40,60,70,.85)'; g.lineWidth = 1.2; g.stroke();
      for (const x of [-10, -3, 4, 11]) { ell(g, x, -20, 2, 2); vul(g, x % 2 ? '#e2584a' : '#f4ecd8', LIJN, 1); }
      break; }
    case 'sloep':
      grondschaduw(g, 1, 3, 21, 5);
      g.save(); g.rotate(p.v % 2 ? -.14 : .18);
      g.beginPath(); g.moveTo(-18, -5); g.quadraticCurveTo(0, -10, 19, -6); g.quadraticCurveTo(14, 4, 0, 4); g.quadraticCurveTo(-13, 4, -18, -5); g.closePath(); vul(g, ['#3f7fb0', '#b0463a', '#4f9a6a'][p.v % 3], LIJN, 1.8);
      lijn(g, -12, 1.5, 12, 1.5, 'rgba(255,255,255,.4)', 1.4);
      g.beginPath(); g.moveTo(-14, -5); g.quadraticCurveTo(0, -8.5, 15, -5.5); g.quadraticCurveTo(0, -2, -14, -5); g.closePath(); vul(g, houtD, LIJN, 1.2);
      lijn(g, -4, -6.6, -4, -3.6, houtL, 2.2); lijn(g, 6, -6.6, 6, -3.6, houtL, 2.2);
      balk2(-11, -6, 13, -14, houtL, 1.1); ell(g, 14.5, -14.5, 3, 1.6); vul(g, houtL, LIJN, 1);
      g.restore();
      break;
    case 'ijskristal':
      grondschaduw(g, 1, 2, 12, 4);
      g.fillStyle = 'rgba(180,230,255,.3)'; ell(g, 0, -10, 18, 16); g.fill();
      for (const [cx, hh, bw, rot] of [[-7, 14, 4, -.35], [6, 17, 4.5, .3], [0, 27, 6, 0]]) { g.save(); g.translate(cx, 1); g.rotate(rot); poly(g, [-bw, 0, -bw * .8, -hh + 6, 0, -hh, bw * .8, -hh + 6, bw, 0]); vul(g, '#9fd4f0', LIJN, 1.6); poly(g, [-bw + 1, -1, -bw * .8 + 1, -hh + 6, 0, -hh + 1.5, 0, -1]); g.fillStyle = '#e6f6ff'; g.fill(); lijn(g, bw * .4, -3, bw * .4, -hh + 8, 'rgba(255,255,255,.7)', 1); g.restore(); }
      g.fillStyle = '#f7fbff'; ell(g, -2, 1.5, 10, 2.6); g.fill();
      break;
    case 'sneeuwpop':
      grondschaduw(g, 2, 2, 13, 4);
      ell(g, 0, -7, 10, 9); vul(g, '#f7fbff', LIJN, 1.8); g.fillStyle = 'rgba(140,175,210,.3)'; ell(g, 3, -5, 6, 6); g.fill();
      balk2(-7, -21, -16, -27, '#6b4a2a', 1); lijn(g, -13, -25, -15, -21, '#6b4a2a', 1); balk2(7, -21, 15, -29, '#6b4a2a', 1);
      ell(g, 0, -20, 7.5, 7); vul(g, '#f7fbff', LIJN, 1.8); g.fillStyle = 'rgba(140,175,210,.3)'; ell(g, 2.4, -19, 4.4, 4.6); g.fill();
      for (const yy of [-22, -18]) { ell(g, 0, yy, 1, 1); g.fillStyle = LIJN; g.fill(); }
      ell(g, 0, -30.5, 5.6, 5.3); vul(g, '#f7fbff', LIJN, 1.8);
      rr(g, -6.4, -27.4, 12.8, 3.4, 1.5); vul(g, '#cf4034', LIJN, 1.2); poly(g, [3, -25, 8.5, -17.5, 4.6, -17.5]); vul(g, '#cf4034', LIJN, 1.2);
      poly(g, [.5, -31, 8.5, -29.6, .5, -28.8]); vul(g, ORANJE, LIJN, 1);
      for (const d of [-2.2, 2.4]) { ell(g, d, -32.4, .9, 1); g.fillStyle = LIJN; g.fill(); }
      lijn(g, -7.4, -35, 7.4, -35, LIJN, 2.8); rr(g, -4.6, -42, 9.2, 7, 1); vul(g, '#2f3138', LIJN, 1.3); lijn(g, -4.6, -37, 4.6, -37, '#cf4034', 1.6);
      break;
    case 'iglo': {
      grondschaduw(g, 2, 3, 25, 7);
      const koepel = () => { g.beginPath(); g.arc(0, 0, 20, Math.PI, 0); g.lineTo(20, 2); g.lineTo(-20, 2); g.closePath(); };
      koepel(); vul(g, '#eef6fc', LIJN, 2);
      g.save(); koepel(); g.clip(); g.fillStyle = 'rgba(120,160,200,.22)'; g.fillRect(6, -22, 16, 26);
      g.strokeStyle = 'rgba(110,150,190,.6)'; g.lineWidth = 1; for (const rad of [8, 14]) { g.beginPath(); g.arc(0, 0, rad, Math.PI, 0); g.stroke(); }
      for (let k = 1; k < 8; k++) { const a = Math.PI + k * Math.PI / 8; lijn(g, Math.cos(a) * (k % 2 ? 8 : 14), Math.sin(a) * (k % 2 ? 8 : 14), Math.cos(a) * (k % 2 ? 14 : 20), Math.sin(a) * (k % 2 ? 14 : 20), 'rgba(110,150,190,.6)', 1); }
      g.restore();
      g.beginPath(); g.arc(0, 2, 8, Math.PI, 0); g.closePath(); vul(g, '#dfeaf4', LIJN, 1.8); g.beginPath(); g.arc(0, 2, 4.8, Math.PI, 0); g.closePath(); vul(g, '#22303e', LIJN, 1.3);
      g.fillStyle = '#ffffff'; ell(g, -11, 2.5, 8, 2); g.fill(); ell(g, 13, 2.5, 7, 1.8); g.fill();
      break; }
    case 'stalagmiet':
      grondschaduw(g, 1, 2, 10, 3.6);
      for (const [cx, hh, bw] of p.v % 2 ? [[-5, 13, 4], [4, 22, 5.5]] : [[-6, 18, 5], [5, 11, 4], [0, 28, 6]]) {
        poly(g, [cx - bw, 2, cx - bw * .45, -hh * .55, cx, -hh, cx + bw * .5, -hh * .5, cx + bw, 2]); vul(g, kl[1], LIJN, 1.6);
        poly(g, [cx - bw + 1.2, 1, cx - bw * .45 + .8, -hh * .55, cx, -hh + 2, cx - .5, 1]); g.fillStyle = kl[2]; g.fill();
        lijn(g, cx - bw * .4, -hh * .3, cx + bw * .5, -hh * .3, 'rgba(10,8,16,.3)', 1);
      }
      break;
    case 'rails': {
      const lg = p.lang || 70, dy = p.dy || 0;
      for (let x = -lg / 2; x <= lg / 2; x += 6.5) { g.save(); g.translate(x, x * dy); rr(g, -1.7, -6.5, 3.4, 13, 1); vul(g, '#5a4028', LIJN, 1); g.restore(); }
      for (const o of [-3.8, 3.8]) { lijn(g, -lg / 2 - 3, -lg / 2 * dy + o, lg / 2 + 3, lg / 2 * dy + o, LIJN, 2.8); lijn(g, -lg / 2 - 3, -lg / 2 * dy + o, lg / 2 + 3, lg / 2 * dy + o, '#aab2bd', 1.2); }
      g.save(); g.translate(lg / 2 + 4, lg / 2 * dy); rr(g, -2, -8, 4.5, 16, 1); vul(g, hout, LIJN, 1.3); g.restore();
      break; }
    case 'mijnkar':
      grondschaduw(g, 1, 3, 15, 4.5);
      for (const [nx, ny, s] of [[-6, -17, 4], [1, -19, 4.6], [7, -16, 3.6], [-1, -15, 3.4]]) { poly(g, [nx - s, ny, nx - s * .2, ny - s, nx + s, ny - s * .2, nx + s * .4, ny + s * .7]); vul(g, p.v % 2 ? '#f1c232' : '#7fd0e8', LIJN, 1.1); poly(g, [nx - s + 1, ny - .4, nx - s * .2, ny - s + 1, nx, ny - s * .2]); g.fillStyle = p.v % 2 ? '#fff0a0' : '#d8f4ff'; g.fill(); }
      poly(g, [-13, -15, 13, -15, 10, -4, -10, -4]); vul(g, '#6a707c', LIJN, 1.8);
      poly(g, [2, -14, 12, -14, 9.4, -5, 2, -5]); g.fillStyle = 'rgba(0,0,0,.2)'; g.fill();
      lijn(g, -12.4, -12, 12.4, -12, '#3a3f48', 1.6); for (const x of [-9, -3, 3, 9]) { ell(g, x, -12, .8, .8); g.fillStyle = '#c9ced6'; g.fill(); }
      rr(g, -11, -5, 22, 3, 1); vul(g, '#4a4038', LIJN, 1.2);
      for (const wx of [-7, 7]) { ell(g, wx, -.5, 3.7, 3.7); vul(g, '#3a3f48', LIJN, 1.4); ell(g, wx, -.5, 1.3, 1.3); g.fillStyle = '#aab2bd'; g.fill(); }
      break;
    case 'ertshoop':
      grondschaduw(g, 1, 2, 15, 4.5);
      poly(g, [-13, 2, -9, -8, -1, -13, 8, -8, 13, 2]); vul(g, '#5a5666', LIJN, 1.7); poly(g, [-10, 0, -7, -7, -1, -11, -3, -3]); g.fillStyle = '#767288'; g.fill();
      for (const [nx, ny, s] of [[-5, -5, 3], [3, -8, 3.4], [6, -2, 2.6], [-1, -1, 2.4]]) { poly(g, [nx - s, ny, nx, ny - s, nx + s, ny, nx, ny + s * .7]); vul(g, '#f1c232', LIJN, 1.1); poly(g, [nx - s + .8, ny, nx, ny - s + .8, nx, ny]); g.fillStyle = '#fff0a0'; g.fill(); }
      balk2(10, 2, 18, -18, houtL, 1.3); g.beginPath(); g.moveTo(10, -19); g.quadraticCurveTo(19, -25, 27, -15); g.strokeStyle = LIJN; g.lineWidth = 3.6; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#aab2bd'; g.lineWidth = 1.8; g.stroke();
      break;
    case 'mijningang':
      grondschaduw(g, 3, 5, 41, 10);
      poly(g, [-38, 4, -35, -22, -21, -42, 2, -51, 23, -42, 36, -20, 39, 4]); vul(g, kl[1], LIJN, 2.2);
      poly(g, [-31, -20, -19, -39, 0, -47, -6, -30, -22, -8]); g.fillStyle = kl[2]; g.fill();
      poly(g, [10, -45, 23, -42, 36, -20, 39, 4, 22, 4]); g.fillStyle = 'rgba(0,0,0,.25)'; g.fill();
      for (const [a, b, c, d] of [[-30, -10, -24, 0], [26, -28, 30, -12], [-8, -44, -4, -36]]) lijn(g, a, b, c, d, 'rgba(0,0,0,.35)', 1.4);
      g.beginPath(); g.moveTo(-14, 4); g.lineTo(-14, -18); g.quadraticCurveTo(0, -32, 14, -18); g.lineTo(14, 4); g.closePath(); vul(g, '#0d0b12', LIJN, 2);
      g.fillStyle = 'rgba(255,200,110,.16)'; poly(g, [-10, 4, -6, -10, 8, -10, 12, 4]); g.fill();
      for (const d of [-15, 15]) { rr(g, d - 2.6, -25, 5.2, 29, 1); vul(g, hout, LIJN, 1.5); lijn(g, d - .8, -23, d - .8, 2, 'rgba(255,230,180,.25)', 1); }
      rr(g, -20, -30, 40, 6.5, 1.5); vul(g, houtL, LIJN, 1.6); for (const d of [-15, 15]) { ell(g, d, -26.8, 1, 1); g.fillStyle = '#3a3f48'; g.fill(); }
      lijn(g, 9, -23.5, 9, -19, LIJN, 1.1); g.fillStyle = '#ffd27a55'; ell(g, 9, -15, 8, 8); g.fill(); rr(g, 6.5, -19, 5, 6.5, 1.2); vul(g, '#ffd27a', LIJN, 1.1);
      g.fillStyle = bio.bos[0][2]; ell(g, -24, -34, 6, 2.4); g.fill(); ell(g, 14, -45, 7, 2.4); g.fill();
      break;
    case 'yurt': {
      const band = ['#c8402a', '#2f6fa8', '#d9902a'][p.v % 3];
      grondschaduw(g, 3, 4, 29, 8);
      g.beginPath(); g.moveTo(-21, -14); g.lineTo(-21, 0); g.quadraticCurveTo(0, 8, 21, 0); g.lineTo(21, -14); g.closePath(); vul(g, '#efe6d0', LIJN, 2);
      g.beginPath(); g.moveTo(6, 3.6); g.quadraticCurveTo(15, 3, 21, 0); g.lineTo(21, -14); g.lineTo(6, -14); g.closePath(); g.fillStyle = 'rgba(90,70,40,.2)'; g.fill();
      g.beginPath(); g.moveTo(-21, -9); g.quadraticCurveTo(0, -2, 21, -9); g.lineTo(21, -5); g.quadraticCurveTo(0, 2, -21, -5); g.closePath(); vul(g, band, LIJN, 1.2);
      for (let i = -3; i <= 3; i++) { const x = i * 5.6, y = -5.4 + (1 - (i / 3.6) ** 2) * 3.4; poly(g, [x - 1.6, y, x, y - 1.6, x + 1.6, y, x, y + 1.6]); g.fillStyle = '#ffe27a'; g.fill(); }
      g.beginPath(); g.moveTo(-24, -13); g.quadraticCurveTo(-12, -30, -4, -35); g.lineTo(4, -35); g.quadraticCurveTo(12, -30, 24, -13); g.quadraticCurveTo(0, -6, -24, -13); g.closePath(); vul(g, '#d9c9a0', LIJN, 2);
      g.beginPath(); g.moveTo(2, -35); g.lineTo(4, -35); g.quadraticCurveTo(12, -30, 24, -13); g.quadraticCurveTo(14, -9.6, 5, -9); g.closePath(); g.fillStyle = 'rgba(90,60,20,.2)'; g.fill();
      for (const dx of [-17, -9, 0, 9, 17]) lijn(g, dx * .2, -34, dx, -11.5 + Math.abs(dx) * .12, 'rgba(110,80,40,.5)', 1.1);
      ell(g, 0, -35, 4.6, 1.9); vul(g, '#3a2a1e', LIJN, 1.3);
      rr(g, -4.6, -11, 9.2, 15, 2); vul(g, '#7a3a22', LIJN, 1.5); lijn(g, 0, -10, 0, 3, 'rgba(30,10,0,.4)', 1); rr(g, -5.6, -12.4, 11.2, 2.6, 1); vul(g, band, LIJN, 1);
      break; }
    case 'vaandel': {
      const doek = ['#c8402a', '#2f6fa8', '#d9902a', '#5a8a3a'][p.v % 4];
      grondschaduw(g, 1, 2, 5, 2);
      rr(g, -1.4, -41, 2.8, 42, 1); vul(g, houtD, LIJN, 1.3); ell(g, 0, -42, 2.5, 2.5); vul(g, '#f1c232', LIJN, 1.1);
      lijn(g, 0, -38, 13, -38, LIJN, 2.2);
      poly(g, [1.6, -37.5, 12.6, -37.5, 12.6, -15, 7.1, -19.5, 1.6, -15]); vul(g, doek, LIJN, 1.4);
      poly(g, [8.5, -37, 12.2, -37, 12.2, -16.4, 8.5, -19]); g.fillStyle = 'rgba(0,0,0,.16)'; g.fill();
      ell(g, 7.1, -30, 2.8, 2.8); vul(g, '#ffe27a', LIJN, .9); lijn(g, 3, -24, 11.2, -24, '#ffe27a', 1.2);
      for (const d of [-3, 3]) lijn(g, d, 1, d * 1.5, -3, bio.gras[2], 1.5);
      break; }
    case 'ribben':
      grondschaduw(g, 0, 3, 26, 5);
      lijn(g, -20, -2, 18, -4, LIJN, 4.6); lijn(g, -20, -2, 18, -4, '#e8e0cc', 2.6);
      for (let i = 0; i < 5; i++) { const x = -14 + i * 7, hh = 16 - Math.abs(i - 2) * 2.6; for (const [k2, lw] of [[LIJN, 4.2], ['#f2ecdc', 2.3]]) { g.strokeStyle = k2; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, -3); g.quadraticCurveTo(x - 6, -hh - 3, x + 4, -hh); g.stroke(); } }
      poly(g, [20, -9, 17, -18, 24, -11]); vul(g, '#d9d0bc', LIJN, 1.2);
      ell(g, 24, -5, 6.6, 5); vul(g, '#f2ecdc', LIJN, 1.6); ell(g, 25.6, -6, 1.7, 1.9); g.fillStyle = LIJN; g.fill(); lijn(g, 27, -2, 30, -2.6, LIJN, 1.1);
      break;
    case 'totem':
      grondschaduw(g, 1, 2, 10, 3.4);
      for (const d of [-1, 1]) { poly(g, [d * 6, -30, d * 18, -37, d * 15, -28, d * 6, -24]); vul(g, '#c8402a', LIJN, 1.3); lijn(g, d * 8, -28.5, d * 14, -31, '#ffe27a', 1); }
      rr(g, -6, -39, 12, 41, 2); vul(g, hout, LIJN, 1.8); rr(g, 1.5, -38, 4, 39, 1.5); g.fillStyle = 'rgba(40,20,5,.22)'; g.fill();
      for (let i = 0; i < 3; i++) { const y0 = -37 + i * 12.6; if (i) lijn(g, -6, y0, 6, y0, LIJN, 1.3); for (const d of [-2.7, 2.7]) { ell(g, d, y0 + 4.4, 1.6, 1.6); vul(g, ['#ffe27a', '#ffffff', '#9ff0ff'][i], LIJN, .9); } lijn(g, -2.6, y0 + 9, 2.6, y0 + 9, LIJN, 1.4); if (i === 1) for (const d of [-1.6, 1.6]) lijn(g, d, y0 + 9, d, y0 + 10.6, '#fff8e0', 1.2); }
      poly(g, [-4, -39, 0, -45, 4, -39]); vul(g, '#d9902a', LIJN, 1.2);
      break;
    case 'paalhut':
      grondschaduw(g, 3, 4, 29, 7);
      for (const d of [-16, -5, 6, 17]) { lijn(g, d, 3, d, -16, LIJN, 4.2); lijn(g, d, 3, d, -16, houtD, 2.2); }
      lijn(g, -16, -3, -5, -13, LIJN, 2.4); lijn(g, 17, -3, 6, -13, LIJN, 2.4);
      balk2(-13, 4, -9, -19, hout, 1.2); balk2(-8, 4, -4, -19, hout, 1.2); for (const yy of [-1, -6, -11, -16]) lijn(g, -12.2 - yy * .17, yy, -7.4 - yy * .17, yy, hout, 1.4);
      poly(g, [-21, -14, 22, -14, 22, -19, -21, -19]); vul(g, hout, LIJN, 1.6);
      poly(g, [-17, -19, -17, -38, 18, -38, 18, -19]); vul(g, '#7a6a4a', LIJN, 1.9);
      for (let x = -12; x < 18; x += 5) lijn(g, x, -37, x, -20, 'rgba(30,22,10,.35)', 1); poly(g, [8, -19.6, 8, -37.4, 17.4, -37.4, 17.4, -19.6]); g.fillStyle = 'rgba(20,15,5,.2)'; g.fill();
      rr(g, -4, -33, 8, 14, 1.5); vul(g, '#1f1a16', LIJN, 1.4); g.fillStyle = '#bfe86a66'; ell(g, 11, -30, 7, 7); g.fill(); rr(g, 8, -33, 6, 6, 1); vul(g, '#bfe86a', LIJN, 1.2); lijn(g, 11, -33, 11, -27, LIJN, .9);
      poly(g, [-24, -36, -11, -55, 12, -55, 25, -36]); vul(g, '#4f6a4a', LIJN, 2); poly(g, [2, -55, 12, -55, 25, -36, 8, -36]); g.fillStyle = 'rgba(0,0,0,.2)'; g.fill();
      for (const [mx, my, mr] of [[-14, -42, 5], [-2, -50, 5], [8, -40, 4]]) { ell(g, mx, my, mr, mr * .5); g.fillStyle = '#7fa85a'; g.fill(); }
      lijn(g, 23, -37, 23, -31, LIJN, 1.1); rr(g, 20.5, -31, 5, 6.5, 1.2); vul(g, '#bfe86a', LIJN, 1.1);
      rr(g, -8, -57, 5, 9, 1); vul(g, '#5a5048', LIJN, 1.3);
      break;
    case 'riet':
      for (let i = 0; i < 6; i++) { const x = -8 + i * 3.2 + (i % 2), hh = 13 + ((i * 7 + p.v * 3) % 9), b = (i - 2.5) * .9; lijn(g, x, 2, x + b, -hh, '#34502c', 2.4); lijn(g, x, 2, x + b, -hh, '#7a9a4a', 1.1); if (i % 2 === 0) { g.save(); g.translate(x + b, -hh - 2); g.rotate(b * .06); rr(g, -1.7, -5, 3.4, 8, 1.7); vul(g, '#6b4526', LIJN, .9); g.restore(); } }
      break;
    case 'vlonder': {
      const n = p.n || 6;
      for (let i = 0; i < n; i++) { g.save(); g.translate(i * 6.6 - n * 3.3, (i - n / 2) * 6.6 * (p.dy || 0) + Math.sin(i * 2.3) * .8); g.rotate(Math.sin(i * 1.7) * .09); rr(g, -3.3, -1, 6.6, 3, 1); g.fillStyle = 'rgba(10,20,15,.3)'; g.fill(); rr(g, -2.9, -9, 5.8, 16, 1); vul(g, i % 2 ? '#6e5a40' : '#85704e', LIJN, 1.2); lijn(g, -1.4, -7, -1.4, 5, 'rgba(40,25,10,.35)', .9); g.restore(); }
      break; }
    case 'graf':
      grondschaduw(g, 1, 2, 9, 3);
      g.save(); g.rotate([-.1, .08, 0, .16, -.05, .1][p.v % 6]);
      if (p.v % 3 === 0) { g.beginPath(); g.moveTo(-6, 2); g.lineTo(-6, -11); g.arc(0, -11, 6, Math.PI, 0); g.lineTo(6, 2); g.closePath(); vul(g, steenL, LIJN, 1.6); poly(g, [2, 1, 2, -16, 5, -12, 5, 1]); g.fillStyle = 'rgba(50,40,30,.2)'; g.fill(); lijn(g, -2.6, -10, 2.6, -10, steenD, 1.2); lijn(g, -2.6, -6.5, 2.6, -6.5, steenD, 1.2); }
      else if (p.v % 3 === 1) { poly(g, [-2.3, 2, -2.3, -9, -7, -9, -7, -13.5, -2.3, -13.5, -2.3, -19.5, 2.3, -19.5, 2.3, -13.5, 7, -13.5, 7, -9, 2.3, -9, 2.3, 2]); vul(g, steen, LIJN, 1.6); lijn(g, 1, -18, 1, 1, 'rgba(50,40,30,.25)', 1.4); }
      else { poly(g, [-6, 2, -5, -14, 0, -18.5, 5, -14, 6, 2]); vul(g, steenL, LIJN, 1.6); lijn(g, 1, -17, -1, -10, steenD, 1); lijn(g, -1, -10, 2, -5, steenD, 1); }
      g.restore();
      g.fillStyle = bio.gras[1]; ell(g, -4, 1.6, 4.4, 1.7); g.fill(); ell(g, 5, 2, 3, 1.3); g.fill();
      break;
    case 'beeld':
      grondschaduw(g, 2, 3, 17, 5);
      rr(g, -12, -9, 24, 11, 1.5); vul(g, steen, LIJN, 1.8); rr(g, 3, -8, 8, 9, 1); g.fillStyle = 'rgba(40,30,20,.2)'; g.fill(); rr(g, -14, -12.5, 28, 4.8, 1.5); vul(g, steenL, LIJN, 1.5);
      poly(g, [-7, -12.5, -6, -30, 6, -30, 7, -12.5]); vul(g, steenL, LIJN, 1.7); lijn(g, 0, -13, 0, -22, steenD, 1.2);
      ell(g, -9, -27, 5, 7.4); vul(g, steen, LIJN, 1.5); lijn(g, -9, -33, -9, -21, steenD, 1); lijn(g, -12.6, -27, -5.4, -27, steenD, 1);
      poly(g, [-8, -30, -7, -42, 3, -44.5, 9, -38, 8, -30]); vul(g, steenL, LIJN, 1.7);
      poly(g, [2, -30.6, 2, -43.6, 8.4, -37.6, 7.4, -30.6]); g.fillStyle = 'rgba(50,40,30,.22)'; g.fill();
      lijn(g, 3, -44.5, 5, -41, steenD, 1); lijn(g, 5, -41, 9, -38, steenD, 1);
      balk2(8, -36, 14, -52, '#b9bcc2', 1.4);
      ell(g, 18, -1, 5.2, 4.8); vul(g, steenL, LIJN, 1.5); lijn(g, 14.4, -1.6, 21.6, -1.6, steenD, 1.3); poly(g, [16, -5, 18, -9, 20, -5]); vul(g, steen, LIJN, 1);
      g.fillStyle = bio.bos[0][1]; for (const [ix, iy] of [[-10, -6], [-8, -14], [-9, -20], [5, -10], [10, -6], [-4, -10]]) { ell(g, ix, iy, 2.7, 2); g.fill(); }
      break;
    case 'zuil':
      grondschaduw(g, 0, 3, 23, 4.5);
      g.save(); g.rotate(p.v % 2 ? .12 : -.1);
      for (const [x0, bw] of [[-20, 12], [-6, 13], [9, 11]]) { rr(g, x0, -8, bw, 10, 2); vul(g, steenL, LIJN, 1.6); for (const yy of [-5.6, -3, -.4]) lijn(g, x0 + 1.5, yy, x0 + bw - 1.5, yy, 'rgba(60,50,40,.3)', .9); rr(g, x0 + 1, -1.4, bw - 2, 2.4, 1); g.fillStyle = 'rgba(50,40,30,.2)'; g.fill(); }
      rr(g, 20, -10.5, 4.6, 15, 1); vul(g, steen, LIJN, 1.5);
      g.restore();
      g.fillStyle = bio.gras[1]; ell(g, -12, -8, 6, 1.8); g.fill(); ell(g, 2, 2, 5, 1.6); g.fill();
      break;
    case 'pompoen':
      grondschaduw(g, 1, 2, 14, 4);
      g.strokeStyle = '#4f7a34'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-12, 1); g.quadraticCurveTo(-2, -4, 3, 2); g.quadraticCurveTo(8, 5, 13, 0); g.stroke();
      for (const [px, py, s] of [[-7, 0, 1], [7, 1.4, .8], [0, -3.6, .62]]) {
        g.save(); g.translate(px, py); g.scale(s, s);
        ell(g, 0, -5, 7.6, 6); vul(g, '#e8862a', LIJN, 1.6); g.strokeStyle = 'rgba(150,70,10,.6)'; g.lineWidth = 1; ell(g, -3, -5, 3.4, 5.6); g.stroke(); ell(g, 3, -5, 3.4, 5.6); g.stroke();
        ell(g, -2.6, -7.6, 2, 1.4); g.fillStyle = '#ffb85a'; g.fill(); lijn(g, 0, -11, 1.5, -14, LIJN, 3); lijn(g, 0, -11, 1.5, -14, '#4f7a34', 1.6);
        g.restore();
      }
      ell(g, 11, -1, 3.4, 2); vul(g, '#5c9a3a', LIJN, .9);
      break;
    case 'vogelverschrikker':
      grondschaduw(g, 1, 2, 9, 3);
      balk2(0, 2, 0, -30, houtD, 1.8); balk2(-14, -22, 14, -22, houtD, 1.8);
      for (const d of [-1, 1]) for (const k of [-2.4, 0, 2.4]) lijn(g, d * 13, -22, d * 18, -22 + k, '#e6c66a', 1.2);
      poly(g, [-8, -25.5, 8, -25.5, 10, -9, 4.6, -11.4, 0, -8, -4.6, -11.4, -10, -9]); vul(g, '#8a5a8a', LIJN, 1.6);
      rr(g, -5, -19, 4.6, 4.6, .8); vul(g, '#d9902a', 'rgba(40,20,10,.8)', .9); lijn(g, 3, -24, 3, -12, 'rgba(40,20,40,.4)', 1);
      ell(g, 0, -30.5, 5.6, 5.3); vul(g, '#e6cf9a', LIJN, 1.5);
      for (const d of [-2.2, 2.2]) { lijn(g, d - 1, -32.4, d + 1, -30.4, LIJN, 1); lijn(g, d + 1, -32.4, d - 1, -30.4, LIJN, 1); }
      lijn(g, -2.4, -28, 2.4, -28, LIJN, 1); for (const d of [-1.4, 0, 1.4]) lijn(g, d, -28.8, d, -27.2, LIJN, .8);
      ell(g, 0, -34.4, 9.4, 2.5); vul(g, houtD, LIJN, 1.3); poly(g, [-5, -35, -2.6, -44.5, 3.6, -43.5, 5, -35]); vul(g, houtD, LIJN, 1.3); lijn(g, -4.4, -37, 4.4, -37, '#c8402a', 1.6);
      break;
    case 'obelisk':
      grondschaduw(g, 2, 3, 13, 4);
      g.fillStyle = 'rgba(255,120,40,.22)'; ell(g, 0, -22, 22, 30); g.fill();
      rr(g, -11, -3, 22, 6, 1.5); vul(g, '#3a3036', LIJN, 1.6);
      poly(g, [-8, -2, -6, -40, 0, -50, 6, -40, 8, -2]); vul(g, '#2a2228', LIJN, 2);
      poly(g, [0, -50, 6, -40, 8, -2, 1, -2]); g.fillStyle = 'rgba(0,0,0,.3)'; g.fill(); poly(g, [-7, -3, -5.2, -39.6, -3, -43, -3.6, -3]); g.fillStyle = '#4a3d48'; g.fill();
      g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 5; g.strokeStyle = '#ff8a3a'; g.lineWidth = 1.5; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(-2.4, -36); g.lineTo(2.4, -33); g.lineTo(-2.4, -30); g.lineTo(2.4, -27); g.stroke(); ell(g, 0, -20, 2.6, 2.6); g.stroke();
      g.beginPath(); g.moveTo(0, -14); g.lineTo(0, -6); g.moveTo(-2.6, -11); g.lineTo(0, -14); g.lineTo(2.6, -11); g.stroke(); g.restore();
      break;
    case 'schedel':
      grondschaduw(g, 2, 3, 23, 6);
      g.beginPath(); g.moveTo(-14, -20); g.quadraticCurveTo(-27, -28, -24, -41); g.quadraticCurveTo(-17, -30, -8, -25); g.closePath(); vul(g, '#b9ae98', LIJN, 1.6);
      poly(g, [11, -22, 19, -30, 15, -19]); vul(g, '#b9ae98', LIJN, 1.5);
      g.beginPath(); g.moveTo(-17, 2); g.quadraticCurveTo(-21, -24, 0, -26); g.quadraticCurveTo(20, -25, 18, -6); g.lineTo(14, 2); g.closePath(); vul(g, '#d9d0bc', LIJN, 2);
      g.beginPath(); g.moveTo(6, 1.4); g.lineTo(8, -24.4); g.quadraticCurveTo(19, -22, 17.4, -6); g.lineTo(13.6, 1.4); g.closePath(); g.fillStyle = 'rgba(60,45,30,.2)'; g.fill();
      ell(g, -7, -11, 5, 6); vul(g, '#231c1a', LIJN, 1.5); ell(g, 7, -11, 4.4, 5.4); vul(g, '#231c1a', LIJN, 1.5);
      for (const d of [-7, 7]) { ell(g, d, -10, 1.6, 1.8); g.fillStyle = '#ff7a2a'; g.fill(); }
      poly(g, [-1.6, -3, 1, -8, 3, -3]); vul(g, '#231c1a', LIJN, 1.2);
      for (let x = -9; x < 9; x += 3.6) { rr(g, x, -1, 3.2, 4.6, 1); vul(g, '#efe8d6', LIJN, 1); }
      lijn(g, -3, -25, -5, -19, 'rgba(60,45,30,.6)', 1); lijn(g, -5, -19, -2, -16, 'rgba(60,45,30,.6)', 1);
      break;
    case 'spies':
      grondschaduw(g, 1, 2, 11, 4);
      g.fillStyle = 'rgba(255,120,40,.4)'; ell(g, 0, 1, 9, 2.6); g.fill();
      for (const [cx, hh, bw, rot] of [[-6, 15, 4.5, -.3], [6, 12, 4, .35], [0, 24, 5.5, .05]]) { g.save(); g.translate(cx, 2); g.rotate(rot); poly(g, [-bw, 0, -1, -hh, bw, 0]); vul(g, '#1f1a22', LIJN, 1.6); poly(g, [-bw + 1.2, -1, -1, -hh + 2, -.5, -1]); g.fillStyle = '#5a4a66'; g.fill(); lijn(g, bw * .35, -2, .6, -hh * .6, 'rgba(255,255,255,.25)', .9); g.restore(); }
      break;
    case 'lavapoel': {
      const rx = p.rx || 16, ry = p.ry || 7;
      g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 16; ell(g, 0, 0, rx, ry); g.fillStyle = '#ff7a2a'; g.fill(); g.restore();
      ell(g, 0, 0, rx + 3.4, ry + 2.6); vul(g, '#2a1a16', LIJN, 1.6); ell(g, 0, 0, rx, ry); vul(g, '#e8521a', '#7a1a08', 1.5);
      ell(g, -rx * .12, -ry * .12, rx * .62, ry * .58); g.fillStyle = '#ffa63a'; g.fill(); ell(g, -rx * .2, -ry * .2, rx * .26, ry * .24); g.fillStyle = '#ffe27a'; g.fill();
      for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + p.v; ell(g, Math.cos(a) * (rx + 2.4), Math.sin(a) * (ry + 1.8), 3.2, 2.2); vul(g, i % 2 ? '#3a2a2a' : '#2e2630', LIJN, 1.1); }
      break; }
    case 'runen':
      g.save(); g.scale(1, .45);
      g.fillStyle = 'rgba(159,240,255,.16)'; g.beginPath(); g.arc(0, 33, 34, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(190,248,255,.8)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 33, 22, 0, TAU); g.stroke(); g.lineWidth = 1; g.beginPath(); g.arc(0, 33, 16, 0, TAU); g.stroke();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; lijn(g, Math.cos(a) * 16, 33 + Math.sin(a) * 16, Math.cos(a + 2.1) * 16, 33 + Math.sin(a + 2.1) * 16, 'rgba(190,248,255,.55)', 1); }
      g.restore();
      ell(g, 0, 15, 5, 2.6); vul(g, '#8d9498', LIJN, 1.4); ell(g, 0, 14, 2.4, 1.2); g.fillStyle = '#c8f8ff'; g.fill();
      break;
    case 'menhir':
      grondschaduw(g, 2, 3, 10, 3.6);
      g.save(); g.rotate([-.08, .06, 0][p.v % 3]);
      g.beginPath(); g.moveTo(-7, 2); g.lineTo(-8, -18); g.quadraticCurveTo(-6, -30, 1, -31); g.quadraticCurveTo(8, -29, 8, -16); g.lineTo(7, 2); g.closePath(); vul(g, '#8d9498', LIJN, 1.8);
      g.beginPath(); g.moveTo(-5, 0); g.lineTo(-6, -18); g.quadraticCurveTo(-4, -28, 0, -29); g.lineTo(-1, 0); g.closePath(); g.fillStyle = '#b4bcc0'; g.fill();
      g.save(); g.shadowColor = p.kleur || '#9ff0ff'; g.shadowBlur = 4; g.strokeStyle = p.kleur || '#9ff0ff'; g.lineWidth = 1.5; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
      if (p.v % 3 === 0) { g.moveTo(-2.6, -22); g.lineTo(2.6, -19); g.lineTo(-2.6, -16); g.lineTo(2.6, -13); }
      else if (p.v % 3 === 1) { g.arc(0, -18, 3, 0, TAU); g.moveTo(0, -13); g.lineTo(0, -8); }
      else { g.moveTo(0, -24); g.lineTo(0, -10); g.moveTo(-3, -20); g.lineTo(0, -24); g.lineTo(3, -20); g.moveTo(-3, -13); g.lineTo(3, -13); }
      g.stroke(); g.restore(); g.restore();
      g.fillStyle = bio.gras[1]; ell(g, -1, -29.4, 6, 2.4); g.fill(); ell(g, -5, 1.4, 5, 1.8); g.fill();
      break;
    case 'uilboom':
      grondschaduw(g, 3, 4, 27, 8);
      balk2(-6, -34, -22, -44, '#5d4630', 3);
      poly(g, [-15, 4, -9, -6, -8, -42, 8, -42, 10, -6, 17, 4, 7, 1, 0, 4, -7, 1]); vul(g, '#5d4630', LIJN, 2);
      poly(g, [2.4, -41, 7.4, -41, 9.4, -6, 16, 3.4, 7, .4, 3.4, -6]); g.fillStyle = 'rgba(20,10,0,.25)'; g.fill();
      for (const [a, b, c, d] of [[-5, -36, -4, -30], [-6, -12, -5, -4], [4, -14, 5, -8], [5, -38, 5, -31]]) lijn(g, a, b, c, d, 'rgba(25,14,6,.5)', 1.1);
      ell(g, -1, -22, 5.6, 7.2); vul(g, '#1a130e', LIJN, 1.6);
      ell(g, -1, -20, 3.8, 4.6); vul(g, '#8a6a4a', LIJN, 1); poly(g, [-4.4, -23.4, -3.4, -26, -2, -23.6]); vul(g, '#8a6a4a', LIJN, .8); poly(g, [.2, -23.6, 1.6, -26, 2.6, -23.4]); vul(g, '#8a6a4a', LIJN, .8);
      for (const d of [-2.6, .8]) { ell(g, d, -21.4, 1.5, 1.5); vul(g, '#ffe27a', LIJN, .8); ell(g, d, -21.4, .6, .6); g.fillStyle = LIJN; g.fill(); }
      poly(g, [-1.6, -20.2, -.9, -18.6, -.2, -20.2]); g.fillStyle = '#e6a020'; g.fill();
      kruin(g, [[-22, -50, 15], [20, -51, 15], [0, -68, 18], [-11, -60, 14], [13, -61, 14], [0, -50, 13]], kl);
      g.fillStyle = bio.gras[1]; ell(g, -9, 2, 6, 2); g.fill(); ell(g, 10, 2.4, 5, 1.8); g.fill();
      break;
  }
}

/* ---------- extra leven: vuur, rook, beestjes, vogels, glinsteringen ---------- */
function stapLeven(w, dt) {
  for (const b of w.beestjes) {
    b.t -= dt;
    if (b.t <= 0) { b.t = 1.5 + Math.random() * 4.5; b.dx = b.hx + rnd(-22, 22); b.dy = b.hy + rnd(-12, 12); b.snel = 0; }
    const dx = b.dx - b.x, dy = b.dy - b.y, l = Math.hypot(dx, dy);
    b.loopt = l > 1.5;
    if (b.loopt) { const v = Math.min(l, (b.snel ? 74 : 30) * dt); b.x += dx / l * v; b.y += dy / l * v; b.kijk = dx >= 0 ? 1 : -1; b.fase += dt * (b.snel ? 16 : 10); } else b.fase = 0;
  }
  for (const v of w.vuren) if (v.fel > 0) v.fel -= dt;
  for (const t of w.tikbaar) if (t.wip > 0) t.wip -= dt * 2;
}
function muntjes(x, y, n) { for (let i = 0; i < n; i++) G.deeltjes.push({ soort: 'munt', x: x + rnd(-4, 4), y, vx: rnd(-34, 34), vy: rnd(-125, -75), r: 3.6, leven: rnd(.6, .9), max: .9 }); }
function tikDecor(w, x, y) {
  for (const v of w.vuren) if (Math.hypot(v.x - x, v.y - 10 - y) < 17) {
    v.fel = 1.4; for (let i = 0; i < 12; i++) G.deeltjes.push({ soort: 'vonk', x: v.x + rnd(-4, 4), y: v.y - 10, vx: rnd(-40, 40), vy: rnd(-110, -40), r: 1.6, kleur: i % 2 ? '#ffd24a' : '#ff8a2a', leven: rnd(.4, .8), max: .8 });
    piep(180, .2, 'sawtooth', .04, 90); return true;
  }
  for (const t of w.tikbaar) if (Math.hypot(t.x - x, t.y - y) < t.r) {
    t.wip = 1; t.n = (t.n || 0) + 1;
    if (t.soort === 'put') {
      if (t.n === 1) { geefGoud(10); zegIets(t.x, t.y - 34, 'Wensput: +10', '#ffd24a'); muntjes(t.x, t.y - 6, 5); piep(660, .12, 'triangle', .05, 990); }
      else { zegIets(t.x, t.y - 34, 'Plons!'); piep(240, .15, 'sine', .05, 120); }
      for (let i = 0; i < 6; i++) G.deeltjes.push({ soort: 'plons', x: t.x + rnd(-4, 4), y: t.y + 4, vx: rnd(-26, 26), vy: rnd(-90, -50), r: 1.8, kleur: '#bfe6ff', leven: rnd(.4, .6), max: .6 });
    }
    else if (t.soort === 'uil') { zegIets(t.x + 14, t.y - 12, 'Oehoe!'); piep(330, .25, 'sine', .05, 260); }
    else if (t.soort === 'sneeuwpop') { zegIets(t.x, t.y - 30, ['Brr!', 'Koud hè?', 'Hatsjoe!'][t.n % 3]); stof(t.x, t.y - 8, '#ffffff', 8); piep(700, .1, 'triangle', .04, 900); }
    else if (t.soort === 'mijnkar') { if (t.n === 1) { geefGoud(8); zegIets(t.x, t.y - 22, '+8', '#ffd24a'); muntjes(t.x, t.y - 8, 4); } else zegIets(t.x, t.y - 22, 'Rammel!'); piep(200, .12, 'square', .04, 140); }
    else if (t.soort === 'verschrikker') { zegIets(t.x, t.y - 30, ['Boe!', 'Ksst!', 'Weg jullie!'][t.n % 3]); for (const k of w.kraaien) if (k.vlucht <= 0) k.vlucht = 9 + Math.random() * 3; piep(160, .2, 'sawtooth', .04, 110); }
    else if (t.soort === 'schedel') { zegIets(t.x, t.y - 34, ['...', 'Grrr...', 'Laat me rusten.'][t.n % 3]); stof(t.x, t.y - 2, '#ff8a2a', 6); piep(80, .3, 'sawtooth', .05, 50); }
    else if (t.soort === 'paalhut') { zegIets(t.x, t.y - 34, ['Wie is daar?', 'Niemand thuis!', 'Ga weg, ik slaap.'][t.n % 3], '#d8ffb0'); piep(140, .2, 'triangle', .05, 200); }
    else if (t.soort === 'runen') { zegIets(t.x, t.y - 34, 'De stenen zoemen...', '#c8f8ff'); G.deeltjes.push({ soort: 'ring', x: t.x, y: t.y, r: 46, kleur: '#9ff0ff', leven: .6, max: .6, vx: 0, vy: 0 }); piep(523, .4, 'sine', .04, 784); }
    return true;
  }
  for (const b of w.beestjes) if (Math.hypot(b.x - x, b.y - 6 - y) < 14) {
    const a = Math.atan2(b.y - y, b.x - x) + rnd(-.5, .5);
    b.snel = 1; b.t = 2.5; b.dx = klem(b.hx + Math.cos(a) * 26, 30, W - 30); b.dy = b.hy + Math.sin(a) * 14; zegIets(b.x, b.y - 20, '!'); piep(900, .06, 'sine', .03, 1200); return true;
  }
  return false;
}

function tekenLevenOnder(g, w, t) {
  for (const s of w.schuim) { const f = (t * .5 + s.x * .013) % 1; g.globalAlpha = (1 - f) * .6; g.strokeStyle = '#ffffff'; g.lineWidth = 1.3; ell(g, s.x, s.y, s.rx + f * 6, (s.rx + f * 6) * .38); g.stroke(); }
  g.globalAlpha = 1;
  for (const b of w.bellen) {
    const q = (t * b.s + b.f) % 1;
    if (b.lava) {
      if (q < .7) { const s = 1 + q * 4.5; ell(g, b.x, b.y - s * .4, s, s * .8); vul(g, '#ffb03a', '#a8401a', 1); ell(g, b.x - s * .3, b.y - s * .7, s * .3, s * .22); g.fillStyle = '#fff0a0'; g.fill(); }
      else { const k = (q - .7) / .3; g.globalAlpha = 1 - k; g.strokeStyle = '#ffe27a'; g.lineWidth = 1.4; ell(g, b.x, b.y, 4 + k * 7, 2 + k * 3); g.stroke(); g.globalAlpha = 1; }
    } else if (q < .6) { const s = .8 + q * 3; g.strokeStyle = 'rgba(210,255,235,.7)'; g.lineWidth = 1; ell(g, b.x, b.y - q * 3, s, s); g.stroke(); }
  }
  for (const e of w.eenden) {
    const P = w.rivier.pts, u = e.ix + Math.sin(t * .13 + e.f) * 5, i = klem(Math.floor(u), 1, P.length - 3), f = u - i;
    const x = P[i].x + (P[i + 1].x - P[i].x) * f + Math.sin(e.f) * 5, y = P[i].y + (P[i + 1].y - P[i].y) * f + Math.sin(t * 2.4 + e.f) * .7, kijk = Math.cos(t * .13 + e.f) >= 0 ? 1 : -1, kl = e.kop ? '#b9906a' : '#f6f1e6';
    g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.1; ell(g, x, y + 1.5, 7 + Math.sin(t * 3 + e.f), 2.6); g.stroke();
    g.save(); g.translate(x, y); g.scale(kijk, 1);
    ell(g, 0, 0, 5.4, 3.4); vul(g, kl, LIJN, 1.3); poly(g, [-4.6, -1, -8, -3, -5, 1.4]); vul(g, kl, LIJN, 1.1);
    ell(g, 4.4, -3.6, 2.7, 2.6); vul(g, e.kop ? '#2f7a4a' : kl, LIJN, 1.3); poly(g, [6.6, -4, 9.6, -3.2, 6.6, -2.4]); vul(g, '#e6a020', LIJN, .9); ell(g, 5, -4.2, .6, .6); g.fillStyle = LIJN; g.fill();
    g.restore();
  }
  for (const s of w.glinsters) {
    const a = Math.sin(t * 2.2 * s.s + s.f); if (a < .6) continue;
    const k = (a - .6) / .4 * s.m; g.fillStyle = 'rgba(255,255,255,' + (.85 * Math.min(1, k)).toFixed(2) + ')';
    poly(g, [s.x - 5 * k, s.y, s.x, s.y - 1.1 * k, s.x + 5 * k, s.y, s.x, s.y + 1.1 * k]); g.fill(); poly(g, [s.x - 1.1 * k, s.y, s.x, s.y - 4 * k, s.x + 1.1 * k, s.y, s.x, s.y + 4 * k]); g.fill();
  }
  if (w.L.palet === 'steppe') {                           // wind over het gras
    g.strokeStyle = '#fffad2'; g.lineWidth = 1.6; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) { const f = (t * .11 + i * .23) % 1, x = -80 + f * (W + 160), y = 110 + i * 83 + Math.sin(t * .5 + i) * 10; g.globalAlpha = Math.sin(f * Math.PI) * .3; g.beginPath(); g.moveTo(x - 46, y); g.bezierCurveTo(x - 20, y - 7, x + 10, y + 6, x + 46, y - 2); g.stroke(); }
    g.globalAlpha = 1;
  }
  for (const l of w.lichten) gloedOp(g, l.kleur, l.x, l.y, l.s * .5, .15 + .06 * Math.sin(t * 5 + l.f) + .03 * Math.sin(t * 13 + l.f * 2));
}

function tekenVlam(g, v, t) {
  const x = v.x, y = v.y, m = (v.m || 1) * (v.fel > 0 ? 1 + v.fel * .35 : 1), f = Math.sin(t * 11 + x) * .5 + Math.sin(t * 17 + y) * .5, zw = Math.sin(t * 7 + x) * 1.6;
  gloedOp(g, '#ffb04a', x, y - 8, 30 * m, .42 + f * .07);
  g.save(); g.translate(x, y - 1); g.scale(m, m);
  g.beginPath(); g.moveTo(-7, 0); g.quadraticCurveTo(-9.5, -8, -3 + zw * .4, -12); g.quadraticCurveTo(-2 + zw, -18, 1 + zw, -23 - f * 2); g.quadraticCurveTo(3.5, -16, 5.5 + zw * .3, -11); g.quadraticCurveTo(9.5, -7, 7, 0); g.closePath(); vul(g, '#ff7a2a', '#8a2a0a', 1.4);
  g.beginPath(); g.moveTo(-4, 0); g.quadraticCurveTo(-5.5, -7, -1 + zw * .5, -14 - f); g.quadraticCurveTo(4.5, -7, 4, 0); g.closePath(); g.fillStyle = '#ffd24a'; g.fill();
  ell(g, 0, -3, 2, 3); g.fillStyle = '#fff6c0'; g.fill();
  g.restore();
  for (let i = 0; i < 3; i++) { const q = (t * .33 + i / 3 + x * .01) % 1; g.globalAlpha = (1 - q) * .28; ell(g, x + Math.sin(q * 5 + i) * 5 + q * 9, y - 24 * m - q * 42, 3 + q * 8, 3 + q * 7); g.fillStyle = '#d6cfc6'; g.fill(); }
  for (let i = 0; i < 3; i++) { const q = (t * .9 + i * .37 + y * .01) % 1; g.globalAlpha = 1 - q; g.fillStyle = '#ffd24a'; ell(g, x + Math.sin(i * 4 + q * 6) * 7, y - 12 - q * 28, 1.1, 1.1); g.fill(); }
  g.globalAlpha = 1;
}
function tekenKonijn(g, b, t) {
  const hop = b.loopt ? Math.abs(Math.sin(b.fase)) * (b.snel ? 7 : 4.5) : 0, kl = b.wit ? ['#eef3f8', '#ffffff'] : b.zand ? ['#c9a878', '#e6cfa0'] : ['#a8825e', '#c9a888'];
  grondschaduw(g, b.x, b.y + 1, 6 - hop * .2, 2.2);
  g.save(); g.translate(b.x, b.y - hop); g.scale(b.kijk, 1);
  const oor = b.loopt ? -.5 : Math.sin(t * 1.3 + b.hx) > .7 ? .15 : -.1;
  ell(g, -4.6, -4, 2.2, 2.2); vul(g, '#ffffff', LIJN, 1);
  ell(g, 0, -4.4, 5.4, 4.2); vul(g, kl[0], LIJN, 1.4); ell(g, -.6, -5.4, 3, 2); g.fillStyle = kl[1]; g.fill();
  for (const d of [0, 1.8]) { g.save(); g.translate(3.2 + d, -9.6); g.rotate(oor + d * .12); g.beginPath(); g.ellipse(0, -3.6, 1.3, 4, 0, 0, TAU); vul(g, kl[0], LIJN, 1.1); g.restore(); }
  ell(g, 4.4, -7.4, 3.3, 3); vul(g, kl[0], LIJN, 1.4); ell(g, 5.4, -8, .8, .9); g.fillStyle = LIJN; g.fill(); ell(g, 7.4, -6.8, .7, .6); g.fillStyle = '#e88a9a'; g.fill();
  g.restore();
}
function levenObjecten(g, w, t, uit) {
  for (const v of w.vuren) uit.push({ y: v.y + 2, f: () => tekenVlam(g, v, t) });
  for (const b of w.beestjes) uit.push({ y: b.y, f: () => tekenKonijn(g, b, t) });
  for (const k of w.tikbaar) if (k.soort === 'uil' && ((t + k.x) % 4.4 < .16 || k.wip > 0)) uit.push({ y: k.o.y + 1, f: () => { for (const d of [-2.6, .8]) { ell(g, k.o.x + d, k.o.y - 21.4, 1.7, 1.7); vul(g, '#8a6a4a', LIJN, .8); } } });
}
function tekenLevenBoven(g, w, t) {
  for (const s of w.rokers) for (let i = 0; i < 4; i++) { const q = (t * .22 + i / 4) % 1; g.globalAlpha = (1 - q) * .42; ell(g, s.x + Math.sin(q * 4 + i) * 4 + q * 16, s.y - q * 46, 3 + q * 9, 3 + q * 8); g.fillStyle = '#e8e2d8'; g.fill(); }
  g.globalAlpha = 1;
  for (const m of w.meeuwen) {
    const a = t * m.s + m.f, x = m.cx + Math.cos(a) * m.rad * 1.6, y = m.cy + Math.sin(a) * m.rad * .6 - 46, fl = Math.sin(t * 7 + m.f) * 4, kx = -Math.sin(a) * m.s >= 0 ? 1 : -1;
    g.fillStyle = 'rgba(10,20,30,.14)'; ell(g, x + 8, y + 46, 7, 2.4); g.fill();
    g.strokeStyle = LIJN; g.lineWidth = 3.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - 10, y - fl); g.quadraticCurveTo(x - 5, y - 3 - fl * .4, x, y); g.quadraticCurveTo(x + 5, y - 3 - fl * .4, x + 10, y - fl); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.9; g.stroke();
    ell(g, x, y + .6, 3.6, 2.2); vul(g, '#ffffff', LIJN, 1.1); poly(g, [x + 3 * kx, y, x + 6.4 * kx, y + .8, x + 3 * kx, y + 1.6]); g.fillStyle = '#e6a020'; g.fill();
  }
}
