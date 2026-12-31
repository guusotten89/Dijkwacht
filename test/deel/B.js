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
  const top = w.bio.kaal ? mengKleur(bio.gras[1], '#ffffff', .08) : mengKleur(bio.gras[1], '#ffffff', .06);
  blobs(0, 0, 1.7, LIJN); blobs(0, 0, 0, mengKleur(bio.gras[1], '#ffffff', .32)); blobs(0, -2.2, -2.2, top);       // lichte rand, dan het bovenvlak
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
    strooi(70, (x, y) => { g.save(); g.shadowColor = '#ff6a1a'; g.shadowBlur = 5; g.strokeStyle = r() < .5 ? '#ff7a2a' : '#c8401a'; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9, y - 2); g.lineTo(x - 3, y + 1); g.lineTo(x + 2, y - 3); g.lineTo(x + 9, y + 1); if (r() < .5) { g.moveTo(x + 2, y - 3); g.lineTo(x + 4, y - 9); } g.stroke(); g.restore(); });       // gloeiende barsten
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
    const q = puntOpPad(p, d);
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

