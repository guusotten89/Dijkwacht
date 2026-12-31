'use strict';
/* Dijkwacht: ingangen die pas later opengaan (boot, grot, poort, bres), en de tekens bij in- en uitgangen.
   Welk pad wanneer opengaat staat in paden.js (openingen). Een gesloten pad heeft p.dicht = true. De spelregels lopen via G.tijd, het tekenwerk leest alleen mee. */
const OPENSOORT = {
  boot:  { duur: 3.6, breek: 2.6, straks: 'Er nadert een schip. De volgende wave gaat het aan land.', nu: 'Een schip legt aan: vijanden op de oever!' },
  grot:  { duur: 2.6, breek: 1.4, straks: 'De rotswand kraakt. De volgende wave breekt hij open.', nu: 'De rotswand barst open: een nieuwe ingang!' },
  poort: { duur: 2.4, breek: 1.5, straks: 'Er wordt op de oude poort gebeukt. Lang houdt hij het niet.', nu: 'De oude poort bezwijkt: een nieuwe ingang!' },
  bres:  { duur: 2.2, breek: 1.2, straks: 'De palissade wankelt. De volgende wave breekt hij door.', nu: 'De palissade is doorbroken: een nieuwe ingang!' }
};
/* Ook de start van een potje: zet de openingen klaar en sluit hun paden. */
function maakOpeningen(w, L, paden) {
  w.openingen = (L.openingen || []).map(o => {
    const p = paden[o.pad], pts = p.pts, open = paden.filter((q, i) => !(L.openingen || []).some(z => z.pad === i));
    p.dicht = true;
    let u = pts.findIndex(q => open.some(a => a.pts.some(b => (a !== p) && (b.x - q.x) ** 2 + (b.y - q.y) ** 2 < 36))); if (u < 0) u = pts.length - 1;
    let v = 0; if (o.soort === 'boot') while (v < u - 4 && w.nat(pts[v].x, pts[v].y, 3)) v++;
    const stuk = (a, b) => ({ pts: pts.slice(a, b), cum: pts.slice(a, b).map((_, i) => p.cum[a + i] - p.cum[a]), len: p.cum[Math.min(b, pts.length) - 1] - p.cum[a] });
    return { pad: o.pad, wave: o.wave, soort: o.soort, p, x: pts[0].x, y: pts[0].y, droog: v, eigen: stuk(v, Math.min(pts.length, u + 3)), open: false, sinds: 0, gebroken: false, tik: 0, laag: null, vaart: null };
  });
}
/* Wordt door startWave aangeroepen. Geeft per pad hoeveel seconden zijn vijanden moeten wachten tot de ingang echt open is. */
function openIngangen(n) {
  const wacht = {};
  for (const o of G.wereld.openingen || []) {
    const s = OPENSOORT[o.soort];
    if (!o.open && n >= o.wave) { o.open = true; o.sinds = G.tijd; o.p.dicht = false; wacht[o.pad] = s.duur; meld(s.nu, 4.5, true); piep(90, .5, 'sawtooth', .07, 55); }
    else if (!o.open && n === o.wave - 1) meld(s.straks, 5, true);
  }
  return wacht;
}

/* ---------- beweging en gruis ---------- */
function stapOpeningen(w) {
  for (const o of w.openingen || []) {
    if (!o.open || o.klaar) continue;
    const s = OPENSOORT[o.soort], t = G.tijd - o.sinds;
    if (t < s.breek) {
      if (o.soort !== 'boot' && t > o.tik) {      // beuken en kraken
        o.tik += o.soort === 'grot' ? .3 : .45; G.schud = Math.max(G.schud, .14); piep(70 + Math.random() * 30, .16, 'square', .07, 40);
        for (let i = 0; i < 4; i++) stof(o.x + rnd(-24, 24), o.y - rnd(4, 34), '#b9a88a', 1);
      }
    } else if (!o.gebroken) {
      o.gebroken = true; o.tik = 0; if (typeof grondStoot === 'function') grondStoot(o.x, o.y, 1); G.schud = Math.max(G.schud, o.soort === 'boot' ? .2 : .5);
      if (o.soort === 'boot') { stof(o.x, o.y + 6, '#dff4ff', 14); piep(140, .3, 'triangle', .08, 70); }
      else {
        const hout = o.soort !== 'grot', kl = hout ? ['#8a5a33', '#b9804a', '#6b4526'] : ['#8d8f94', '#5f5a66', '#b9bcc2'];
        for (let i = 0; i < 9; i++) G.deeltjes.push({ soort: 'rook', x: o.x + rnd(-30, 30), y: o.y - rnd(0, 30), vx: rnd(-26, 26), vy: rnd(-34, -8), r: rnd(9, 16), kleur: i % 2 ? '#a89a84' : '#7d7264', leven: rnd(.7, 1.3), max: 1.3 });
        for (let i = 0; i < 16; i++) G.deeltjes.push({ x: o.x + rnd(-18, 18), y: o.y - rnd(6, 36), vx: rnd(-110, 110), vy: rnd(-150, -40), r: rnd(2.5, 5.5), kleur: kl[i % 3], leven: rnd(.6, 1.1), max: 1.1 });
        piep(60, .7, 'sawtooth', .1, 28); setTimeout(() => piep(180, .25, 'square', .05, 60), 90);
      }
    } else {
      const f = (t - s.breek) / 1, d = o.eigen.len * f;      // het stof loopt over het nieuwe pad vooruit
      if (f < 1 && t > o.tik) { o.tik = t + .06; const q = puntOpPad(o.eigen, d); stof(q.x + rnd(-16, 16), q.y + rnd(-8, 8), '#d8c49a', 2); }
      if (f >= 1 && t > s.duur + 1) o.klaar = true;
    }
  }
}

/* ---------- het pad zelf ---------- */
const volgPad = (g, p) => { g.beginPath(); p.pts.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); };
function tekenDichtPad(g, w, o) {      // nog gesloten: een vaag, overwoekerd spoor in de achtergrond
  const bio = w.bio, r = zaadRng(w.L.zaad * 5 + o.pad), p = o.eigen, pal = w.L.palet;
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [kleur, lw, alfa] of [[bio.pad[0], 44, .3], [bio.pad[1], 34, .34], [bio.pad[2], 16, .2]]) { g.globalAlpha = alfa; g.strokeStyle = kleur; g.lineWidth = lw; volgPad(g, p); g.stroke(); }
  g.globalAlpha = 1;
  for (let d = 26; d < p.len - 24; d += 5) {
    const q = puntOpPad(p, d), k = (r() - .5) * 46, x = q.x - q.dy * k, y = q.y + q.dx * k, s = r();
    if (s < .34) { g.globalAlpha = .55; g.fillStyle = bio.gras[r() < .5 ? 0 : 2]; ell(g, x, y, 5 + r() * 8, 3 + r() * 4); g.fill(); g.globalAlpha = 1; }
    else if (s < .66) {
      if (pal === 'sneeuw') { ell(g, x, y, 5 + r() * 5, 2.4 + r() * 2); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill(); }
      else if (bio.kaal || pal === 'as') { ell(g, x, y, 2 + r() * 2.6, 1.5 + r() * 1.6); vul(g, bio.bos[0][1], 'rgba(10,8,14,.7)', 1); }
      else for (const [dx, hh] of [[-3, 5], [0, 8], [3, 6]]) { lijn(g, x + dx, y, x + dx * 1.6, y - hh, 'rgba(25,45,20,.6)', 2.8); lijn(g, x + dx, y, x + dx * 1.6, y - hh, bio.gras[1], 1.4); }
    }
  }
}
function maakPadlaag(w, paden, o) {      // het geopende stuk pad als los beeld, zodat de grote achtergrond niet opnieuw hoeft
  const K = 3, p = o.eigen, xs = p.pts.map(q => q.x), ys = p.pts.map(q => q.y), x0 = Math.floor(Math.min(...xs) - 36), y0 = Math.floor(Math.min(...ys) - 36), b = Math.ceil(Math.max(...xs) + 36) - x0, h = Math.ceil(Math.max(...ys) + 36) - y0;
  const c = document.createElement('canvas'); c.width = b * K; c.height = h * K; const g = c.getContext('2d'), bio = w.bio, r = zaadRng(w.L.zaad * 11 + o.pad);
  g.scale(K, K); g.translate(-x0, -y0); g.lineCap = 'round'; g.lineJoin = 'round';
  const buren = paden.filter(q => !q.dicht && q !== o.p);
  for (const [kleur, lw, alfa] of [['#1e140a', 60, .22], [bio.pad[0], 50, 1], [bio.pad[1], 43, 1], [bio.pad[2], 27, .55]]) { g.globalAlpha = alfa; g.strokeStyle = kleur; g.lineWidth = lw; for (const q of [p, ...buren]) { volgPad(g, q); g.stroke(); } }
  g.globalAlpha = 1;
  for (let d = 6; d < p.len; d += 4) { const q = puntOpPad(p, d), k = (r() - .5) * 38; g.fillStyle = r() < .5 ? 'rgba(70,45,20,.32)' : 'rgba(255,244,214,.5)'; ell(g, q.x - q.dy * k, q.y + q.dx * k, 1 + r() * 2.4, 1 + r() * 1.5); g.fill(); }
  tekenPadDetail(g, w, [p], r);
  g.globalCompositeOperation = 'destination-in'; g.strokeStyle = '#000'; g.lineWidth = 64; volgPad(g, p); g.stroke();
  g.globalCompositeOperation = 'source-atop';
  const zon = g.createRadialGradient(120, 40, 20, 120, 40, 760); zon.addColorStop(0, bio.licht); zon.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = zon; g.fillRect(x0, y0, b, h);
  const v = g.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, W * .64); v.addColorStop(0, 'rgba(8,14,30,0)'); v.addColorStop(1, bio.donker ? 'rgba(4,6,16,.62)' : 'rgba(8,14,30,.34)'); g.fillStyle = v; g.fillRect(x0, y0, b, h);
  return { c, x: x0, y: y0, b, h };
}

/* ---------- grot, poort, palissade en schip: (0,0) is het begin van het pad ---------- */
const ROTSKLEUR = { sneeuw: ['#7d8794', '#a9b3be', '#59626f'], grot: ['#4c4858', '#6c677c', '#302d3a'], as: ['#3d3438', '#5a4c54', '#231b1f'], steppe: ['#a08a60', '#c4ab7c', '#76643f'], woud: ['#6f7a6a', '#94a08c', '#4d5649'], moeras: ['#5c6a5e', '#7f8d7c', '#3f4a42'] };
function tekenGrot(g, pal, open) {
  const K = ROTSKLEUR[pal] || ['#8d8f94', '#b9bcc2', '#64666c'];
  grondschaduw(g, 4, 3, 62, 12);
  poly(g, [-62, 4, -57, -22, -44, -40, -30, -62, -10, -80, 10, -74, 24, -82, 40, -54, 52, -36, 60, -14, 63, 4]); vul(g, K[0], LIJN, 2.4);
  poly(g, [-56, 2, -52, -20, -40, -38, -28, -58, -11, -75, -14, -52, -27, -36, -30, -14, -42, 2]); g.fillStyle = K[1]; g.fill();
  poly(g, [10, -72, 23, -79, 38, -52, 50, -34, 58, -12, 60, 3, 36, 3, 40, -24, 26, -44]); g.fillStyle = 'rgba(0,0,0,.24)'; g.fill();
  for (const [a, b, c, d] of [[-48, -26, -38, -12], [-24, -58, -18, -46], [14, -66, 20, -52], [44, -26, 48, -10], [-6, -70, -2, -60]]) lijn(g, a, b, c, d, 'rgba(0,0,0,.35)', 1.6);
  if (pal === 'sneeuw') { poly(g, [-34, -56, -30, -62, -10, -80, 10, -74, 24, -82, 34, -65, 24, -68, 14, -62, 4, -68, -8, -62, -18, -64]); vul(g, '#f7fbff', LIJN, 1.6); ell(g, -50, -23, 9, 3.4); vul(g, '#f7fbff', 'rgba(110,150,190,.8)', 1); ell(g, 49, -35, 8, 3); vul(g, '#e6eff6', 'rgba(110,150,190,.8)', 1); }
  if (pal === 'grot') for (const [x, y, kl, s] of [[-44, -34, '#5fd6ff', 1], [40, -50, '#c98fff', .9], [-20, -68, '#6affc0', .7]]) for (const [dx, hk, rot] of [[-3, 10, -.4], [3, 11, .35], [0, 15, 0]]) { g.save(); g.translate(x + dx * s, y); g.rotate(rot); poly(g, [-2.6 * s, 0, -2.2 * s, -hk * s + 3, 0, -hk * s, 2.2 * s, -hk * s + 3, 2.6 * s, 0]); vul(g, kl, LIJN, 1.2); g.restore(); }
  if (pal === 'as') for (const p of [[-40, -32, -36, -20, -42, -10], [30, -60, 36, -44, 32, -30, 40, -18]]) { g.strokeStyle = '#ff7a2a'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }
  if (open) {
    g.beginPath(); g.moveTo(-27, 5); g.lineTo(-28, -16); g.lineTo(-21, -31); g.lineTo(-8, -42); g.lineTo(6, -43); g.lineTo(20, -33); g.lineTo(28, -15); g.lineTo(27, 5); g.closePath(); vul(g, '#0d0b12', LIJN, 2.4);
    poly(g, [-27, 4, -28, -16, -21, -31, -8, -42, -5, -37, -16, -28, -21, -14, -20, 4]); g.fillStyle = K[2]; g.fill();
    const gl = g.createRadialGradient(2, -6, 2, 2, -6, 26); gl.addColorStop(0, pal === 'as' ? 'rgba(255,120,40,.75)' : 'rgba(255,190,100,.5)'); gl.addColorStop(1, 'rgba(255,150,60,0)'); g.fillStyle = gl; g.fillRect(-19, -34, 44, 38);
    for (const [x, y, s] of [[-40, 6, 8], [-52, 9, 5], [38, 7, 9], [50, 10, 5], [-33, 11, 4], [33, 13, 4]]) { poly(g, [x - s, y + 2, x - s * .6, y - s * .7, x + s * .3, y - s, x + s, y - s * .1, x + s * .8, y + 2]); vul(g, K[0], LIJN, 1.5); poly(g, [x - s * .5, y - s * .5, x + s * .2, y - s * .8, x, y - s * .2]); g.fillStyle = K[1]; g.fill(); }
  } else {      // dicht: grote keien voor een vage boog, met een barst
    g.beginPath(); g.moveTo(-27, 5); g.quadraticCurveTo(-30, -40, 0, -44); g.quadraticCurveTo(30, -40, 27, 5); g.closePath(); g.fillStyle = K[2]; g.fill();
    for (const [x, y, s] of [[-16, -2, 13], [8, 0, 14], [22, -4, 9], [-5, -18, 13], [13, -20, 11], [-17, -20, 9], [2, -33, 10]]) { poly(g, [x - s, y + s * .5, x - s * .8, y - s * .4, x - s * .1, y - s * .8, x + s * .8, y - s * .5, x + s, y + s * .4, x + s * .2, y + s * .7]); vul(g, K[0], LIJN, 1.7); poly(g, [x - s * .7, y - s * .3, x - s * .1, y - s * .65, x + s * .2, y - s * .3, x - s * .3, y]); g.fillStyle = K[1]; g.fill(); }
  }
}
function tekenPoortmuur(g, pal, open) {
  grondschaduw(g, 4, 4, 82, 11);
  const steen = pal === 'avond' ? ['#a8a0a4', '#c6bfc0', '#7f7880'] : ['#b3a68e', '#cfc4ac', '#877a64'];
  for (const z of [-1, 1]) {
    rr(g, z < 0 ? -80 : 30, -40, 50, 44, 2); vul(g, steen[0], LIJN, 2);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x = (z < 0 ? -78 : 32) + k * 12 + (r % 2 ? 4 : 0), y = -37 + r * 10; if (x > (z < 0 ? -40 : 70)) continue; rr(g, x, y, 10, 7.6, 1.5); g.fillStyle = (r + k) % 3 ? steen[1] : steen[2]; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1; }
    for (let k = 0; k < 4; k++) { rr(g, (z < 0 ? -81 : 31) + k * 13, -49, 9, 11, 1.5); vul(g, steen[1], LIJN, 1.7); }
    const px = z * 30; rr(g, px - 9, -60, 18, 65, 2); vul(g, steen[1], LIJN, 2.2); rr(g, z < 0 ? px + 2 : px + 3, -58, 6, 61, 1); g.fillStyle = 'rgba(0,0,0,.14)'; g.fill();
    rr(g, px - 12, -67, 24, 8, 2); vul(g, steen[2], LIJN, 1.8); poly(g, [px - 10, -67, px, -80, px + 10, -67]); vul(g, '#7a3a2a', LIJN, 1.8);
    poly(g, [px - 5, -50, px + 5, -50, px + 5, -30, px, -25, px - 5, -30]); vul(g, '#3f5aa8', LIJN, 1.4); ell(g, px, -40, 2.2, 2.2); g.fillStyle = '#ffe27a'; g.fill();
    ell(g, z * 66, -4, 7, 5); vul(g, '#5a8a48', 'rgba(25,45,20,.8)', 1.2); ell(g, z * 74, -10, 6, 7); vul(g, '#4b7a3f', 'rgba(25,45,20,.8)', 1.2);
  }
  if (!open) {
    rr(g, -21, -46, 42, 50, 3); vul(g, '#5a3a20', LIJN, 2);
    for (let i = 0; i < 6; i++) { rr(g, -20 + i * 6.8, -44, 6, 47, 1); vul(g, i % 2 ? '#8a5a33' : '#9a6a3e', 'rgba(40,24,12,.8)', 1); }
    for (const y of [-34, -10]) { rr(g, -21, y, 42, 5, 1); vul(g, '#4b4f58', LIJN, 1.3); for (const x of [-16, -5, 5, 16]) { ell(g, x, y + 2.5, 1.2, 1.2); g.fillStyle = '#b9bcc2'; g.fill(); } }
    lijn(g, 0, -45, 0, 3, LIJN, 1.8); lijn(g, -13, -28, -4, -16, 'rgba(20,10,5,.7)', 1.6); lijn(g, 6, -26, 14, -13, 'rgba(20,10,5,.7)', 1.6); rr(g, -23, -24, 46, 6, 2); vul(g, '#6b4526', LIJN, 1.6);
  } else {
    rr(g, -21, -46, 42, 50, 3); vul(g, '#17131c', LIJN, 2); const gl = g.createLinearGradient(0, -40, 0, 4); gl.addColorStop(0, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(255,180,90,.35)'); g.fillStyle = gl; g.fillRect(-20, -44, 40, 46);
    for (const p of [[-21, -46, -12, -44, -13, -24, -16, -30, -17, -12, -21, 2], [21, -46, 13, -45, 15, -30, 12, -34, 17, -14, 21, 2]]) { poly(g, p); vul(g, '#8a5a33', LIJN, 1.6); }
    for (const [x, y, a, l] of [[-36, 9, .3, 22], [37, 11, -.35, 20], [-46, 14, -.2, 14], [30, 6, .9, 12]]) { g.save(); g.translate(x, y); g.rotate(a); rr(g, -l / 2, -2.6, l, 5.2, 1); vul(g, '#9a6a3e', LIJN, 1.4); g.restore(); }
  }
}
function tekenPalissade(g, pal, open, dx, dy) {      // dwars op de looprichting (dx,dy)
  let nx = -dy, ny = dx; const staken = [], r = zaadRng(31);
  if (Math.abs(nx) < .62) { nx = .62 * (dx > 0 ? -1 : 1); ny = .78 * (Math.sign(ny) || 1); }      // loopt het pad opzij, dan staat de palissade schuin: recht van opzij zie je maar een paal
  for (let i = -5; i <= 5; i++) staken.push({ i, x: nx * i * 8.4 + (r() - .5) * 2, y: ny * i * 8.4 + (r() - .5) * 2, h: 30 + r() * 9, a: (r() - .5) * .14 });
  staken.sort((a, b) => a.y - b.y);
  const hout = pal === 'as' ? ['#4a3a34', '#6a544a'] : pal === 'moeras' ? ['#5f5442', '#85765c'] : ['#7a5230', '#a87840'];
  for (const s of staken) {
    const weg = open && Math.abs(s.i) < 4, h = weg ? 5 + (s.i & 1) * 4 : s.h;
    grondschaduw(g, s.x + 3, s.y + 2, 7, 3);
    g.save(); g.translate(s.x, s.y); g.rotate(weg ? 0 : s.a + (open ? Math.sign(s.i) * nx * .25 : 0));
    if (weg) { poly(g, [-4, 2, -4.4, -h + 2, -1.4, -h - 2, 1, -h + 3, 4.2, -h, 4, 2]); vul(g, hout[0], LIJN, 1.5); }
    else { poly(g, [-4.4, 3, -4.4, -h + 7, 0, -h - 3, 4.4, -h + 7, 4.4, 3]); vul(g, hout[0], LIJN, 1.8); poly(g, [-3, 1, -3, -h + 7, -.4, -h + 1, -.6, 1]); g.fillStyle = hout[1]; g.fill(); }
    g.restore();
  }
  if (!open) {
    const a = staken[0], b = staken[staken.length - 1];
    for (const k of [13, 22]) { lijn(g, a.x, a.y - k, b.x, b.y - k, LIJN, 4.4); lijn(g, a.x, a.y - k, b.x, b.y - k, '#c9a870', 2.2); }
    g.lineCap = 'round'; for (let i = 0; i < 7; i++) { const s = staken[(i * 3 + 1) % staken.length], z = i % 2 ? 1 : -1; for (const [kl, lw] of [['rgba(20,30,15,.75)', 3.6], [pal === 'as' ? '#5a3030' : '#4f7a3c', 1.9]]) { g.strokeStyle = kl; g.lineWidth = lw; g.beginPath(); g.moveTo(s.x - 9 * z, s.y + 4); g.quadraticCurveTo(s.x + 2 * z, s.y - 20, s.x + 12 * z, s.y - 3); g.stroke(); } }
  } else for (const [k, z, a] of [[36, 1, .5], [30, -1, -.4], [44, -1, 1.1]]) { g.save(); g.translate(nx * k * z + dx * 12, ny * k * z + dy * 12); g.rotate(a); rr(g, -13, -4, 24, 8, 3); vul(g, hout[0], LIJN, 1.6); poly(g, [11, -4, 18, 0, 11, 4]); vul(g, hout[1], LIJN, 1.4); rr(g, -11, -2.6, 20, 2.4, 1); g.fillStyle = hout[1]; g.fill(); g.restore(); }
}
function tekenSchip(g, t) {      // een rovershulk van voren, op de waterlijn
  const wind = Math.sin(t * 1.7) * 1.6;
  ell(g, 0, 8, 25, 8); g.fillStyle = 'rgba(8,20,34,.35)'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 1.8; for (const z of [-1, 1]) { g.beginPath(); g.moveTo(z * 5, 14); g.quadraticCurveTo(z * 20, 13, z * 27, 3 + Math.sin(t * 3 + z) * 1.5); g.stroke(); }
  lijn(g, 0, -14, 0, -84, LIJN, 5); lijn(g, 0, -14, 0, -84, '#7a5230', 2.8);
  lijn(g, -29, -74, 29, -74, LIJN, 4.6); lijn(g, -29, -74, 29, -74, '#8a5a33', 2.4);
  g.beginPath(); g.moveTo(-27, -73); g.lineTo(27, -73); g.quadraticCurveTo(31 + wind, -52, 24, -33); g.quadraticCurveTo(0, -26 + wind, -24, -33); g.quadraticCurveTo(-31 + wind, -52, -27, -73); g.closePath(); vul(g, '#8f2f2a', LIJN, 2);
  g.save(); g.clip(); g.fillStyle = '#c9a870'; for (const x of [-21, -3, 15]) g.fillRect(x, -76, 7, 52); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(8, -76, 26, 54); g.restore();
  ell(g, 0, -53, 9.5, 9.5); vul(g, '#2a2230', LIJN, 1.5); for (const a of [-.55, 0, .55]) { g.save(); g.translate(0, -53); g.rotate(a); poly(g, [-1.5, 6, 0, -7, 1.5, 6]); g.fillStyle = '#ffb03a'; g.fill(); g.restore(); }      // teken van de rovers: drie klauwen
  poly(g, [0, -84, 15, -88 + wind, 0, -92]); vul(g, '#2a2230', LIJN, 1.3);
  g.beginPath(); g.moveTo(-23, -17); g.quadraticCurveTo(-21, 7, 0, 13); g.quadraticCurveTo(21, 7, 23, -17); g.quadraticCurveTo(0, -9, -23, -17); g.closePath(); vul(g, '#7a4a2a', LIJN, 2.2);
  g.beginPath(); g.moveTo(3, -11); g.quadraticCurveTo(18, -12, 22, -16); g.quadraticCurveTo(20, 6, 2, 12); g.closePath(); g.fillStyle = 'rgba(0,0,0,.2)'; g.fill();
  g.strokeStyle = 'rgba(30,16,8,.55)'; g.lineWidth = 1.3; for (const y of [-7, 0]) { g.beginPath(); g.moveTo(-21 - y * .4, y - 4); g.quadraticCurveTo(0, y + 5, 21 + y * .4, y - 4); g.stroke(); }
  for (const z of [-1, 1]) for (const [x, y] of [[16, -13], [8, -10]]) { ell(g, z * x, y, 4.4, 4.6); vul(g, x > 10 ? '#c9a04a' : '#4a6a8a', LIJN, 1.4); ell(g, z * x, y, 1.3, 1.3); g.fillStyle = '#f4ecd8'; g.fill(); }
  lijn(g, 0, 14, 0, -20, LIJN, 5.6); lijn(g, 0, 14, 0, -20, '#a87840', 3.2);
  g.beginPath(); g.moveTo(-4, -19); g.quadraticCurveTo(-7, -31, 2, -32); g.quadraticCurveTo(11, -31, 10, -23); g.quadraticCurveTo(6, -27, 4, -19); g.closePath(); vul(g, '#a87840', LIJN, 1.7); ell(g, 2, -27, 1.2, 1.2); g.fillStyle = LIJN; g.fill();
}
/* vaste stukken een keer voorrenderen */
const openBeelden = {};
function openBeeld(o, pal) {
  const q = puntOpPad(o.p, 24), sl = o.soort + pal + (o.soort === 'bres' ? Math.round(Math.atan2(q.dy, q.dx) * 10) : '') + (o.gebroken ? 1 : 0);
  if (!openBeelden[sl]) { const c = document.createElement('canvas'); c.width = 200 * 3; c.height = 140 * 3; const g = c.getContext('2d'); g.scale(3, 3); g.translate(100, 102); (o.soort === 'grot' ? tekenGrot : o.soort === 'poort' ? tekenPoortmuur : tekenPalissade)(g, pal, o.gebroken, q.dx, q.dy); openBeelden[sl] = c; }
  return openBeelden[sl];
}
/* Waar vaart het schip? Zoekt over het water (rivier, meer of zee) een weg van de dichtstbijzijnde rand van de wereld naar het begin van het pad, liefst zonder brug. Geeft een pad van buiten naar de aanlegplek. */
function schipVaart(w, o) {
  const S = 12, x0 = -220, y0 = -190, nx = 118, ny = 78, plek = i => [x0 + (i % nx) * S, y0 + Math.floor(i / nx) * S], q0 = puntOpPad(o.p, 10);
  const nat = (x, y) => w.nat(x, y, -9), dichtbij = (x, y) => G.paden.some(p => p !== o.p && !p.dicht && p.pts.some(a => (a.x - x) ** 2 + (a.y - y) ** 2 < 900));
  let doel = null, db = 1e9; const wx = o.x - q0.dx * 14, wy = o.y - q0.dy * 14;
  const water = new Uint8Array(nx * ny); for (let i = 0; i < nx * ny; i++) { const [x, y] = plek(i); if (!nat(x, y)) continue; water[i] = dichtbij(x, y) || (w.blikvangers || []).some(b => Math.hypot(b.x - x, (b.y - y) * 1.2) < b.r) ? 2 : 1; const d = (x - wx) ** 2 + (y - wy) ** 2; if (d < db) { db = d; doel = i; } }
  if (doel == null) return { pad: maakPad([[o.x - 40, o.y], [o.x - 20, o.y], [o.x, o.y]]), kort: true };
  const van = new Int32Array(nx * ny).fill(-1), kost = new Float64Array(nx * ny).fill(1e9), rij = [[0, doel]]; kost[doel] = 0; let eind = -1, ver = doel, vk = 0;
  const rand = i => { const [x, y] = plek(i); return x < -6 || x > W + 6 || y < -6 || y > H + 6; };
  while (rij.length) {      // kortste weg over het water; onder een brug door kan, maar kost veel
    let b = 0; for (let k = 1; k < rij.length; k++) if (rij[k][0] < rij[b][0]) b = k; const [c, i] = rij[b]; rij[b] = rij[rij.length - 1]; rij.pop(); if (c > kost[i]) continue;
    if (rand(i)) { eind = i; break; } if (c > vk) { vk = c; ver = i; }
    const X = i % nx, Y = Math.floor(i / nx); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = X + dx, d = Y + dy; if (a < 0 || d < 0 || a >= nx || d >= ny) continue; const k = d * nx + a; if (!water[k]) continue; const n = c + Math.hypot(dx, dy) * (water[k] === 2 ? 14 : 1); if (n < kost[k]) { kost[k] = n; van[k] = i; rij.push([n, k]); } }
  }
  const lijst = []; for (let i = eind < 0 ? ver : eind; i >= 0; i = van[i]) lijst.push(plek(i));      // van buiten naar de aanlegplek
  const uit = lijst.filter((_, i) => i % 5 === 0 && lijst.length - i > 3); uit.push(lijst[lijst.length - 1]); if (uit.length < 2) uit.unshift([uit[0][0] - 24, uit[0][1]]);
  if (eind >= 0) { const [ax, ay] = uit[0], [bx, by] = uit[1], l = Math.hypot(ax - bx, ay - by) || 1; let x = ax, y = ay, k = 0; while (binnenKader(x, y, 90) && k++ < 40) { x += (ax - bx) / l * 14; y += (ay - by) / l * 14; } uit.unshift([x, y]); }
  return { pad: maakPad(uit), kort: eind < 0 };
}
function tekenRovershulk(g, w, o, t) {
  const v = o.vaart || (o.vaart = schipVaart(w, o)), s = OPENSOORT.boot, u = t - o.sinds, f = klem(u / s.breek, 0, 1), e = 1 - (1 - f) ** 2, q = puntOpPad(v.pad, v.pad.len * e), k = f < 1 ? .12 : 0;
  if (!o.koers) o.koers = [q.dx, q.dy]; else if (f < .92) { o.koers[0] += (q.dx - o.koers[0]) * .12; o.koers[1] += (q.dy - o.koers[1]) * .12; }
  const [dx, dy] = o.koers, kant = bootKant(dx, dy), kijk = dx < 0 ? -1 : 1, y = q.y + Math.sin(t * 1.7) * 1.1;
  if (v.kort) g.globalAlpha = klem(u / .8, 0, 1);
  g.fillStyle = 'rgba(8,26,46,.26)'; ell(g, q.x, q.y + 3, kant === 'zij' ? 48 : 30, kant === 'zij' ? 12 : 20); g.fill();
  if (!leefBeeld(g, 'hulk', kant, t, q.x, y, kijk)) { g.save(); g.translate(q.x, y - 6); g.rotate(Math.sin(t * 1.3) * .025); tekenSchip(g, t); g.restore(); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 1.8; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const h = (t * (k ? .9 : .35) + i / 4) % 1, B = kant === 'zij' ? 44 : 26; g.globalAlpha = (1 - h) * (k ? .7 : .35); g.beginPath(); g.ellipse(q.x - dx * (k ? 22 * h : 0), q.y + 5 - dy * (k ? 22 * h : 0), B * (.8 + h * .45), (kant === 'zij' ? 9 : 14) * (.8 + h * .5), 0, .25, Math.PI - .25); g.stroke(); } g.globalAlpha = 1;
}

/* ---------- laag onder de figuren ---------- */
function tekenOpeningenOnder(g, w, t) {
  if (w.plaat) {      // gerenderd landschap: de lap met de geopende toestand vloeit in op het moment dat de ingang openbreekt
    const nr = plaatNr(w.L), K = KAARTLAP[+nr] || {};
    (w.openingen || []).forEach((o, i) => {
      const lap = (K.lap || {})[i], beeld = lap && haalPlaat('k' + nr + '-o' + i); if (!beeld || !o.open) return;      // het beeld wordt al bij het begin van het level opgehaald
      const u = t - o.sinds - OPENSOORT[o.soort].breek; if (u <= 0 || G.levend && u > .75) return; g.globalAlpha = klem(u / .35, 0, 1); g.drawImage(beeld, lap[0], lap[1], lap[2], lap[3]); g.globalAlpha = 1;
    });
    return;
  }
  for (const o of w.openingen || []) {
    if (G.wave >= o.wave - 1 && !o.laag && typeof document !== 'undefined') o.laag = maakPadlaag(w, G.paden, o);
    const s = OPENSOORT[o.soort], u = o.open ? t - o.sinds : -1;
    if (o.open && o.laag) { g.globalAlpha = klem((u - s.breek + .15) / .9, 0, 1); g.drawImage(o.laag.c, o.laag.x, o.laag.y, o.laag.b, o.laag.h); g.globalAlpha = 1; }
    if (o.soort === 'boot') {
      const pts = o.p.pts, land = pts[Math.min(o.droog + 1, pts.length - 1)], hx = land.x - o.x, hy = land.y - o.y, l = Math.hypot(hx, hy) || 1, nx = -hy / l, ny = hx / l;
      for (const z of [-1, 1]) { const x = land.x + nx * 21 * z + hx / l * 3, y = land.y + ny * 21 * z + hy / l * 3; ell(g, x + 1, y + 2, 5, 2.6); g.fillStyle = 'rgba(10,10,10,.3)'; g.fill(); rr(g, x - 3.4, y - 15, 6.8, 17, 2.4); vul(g, '#8a5a33', LIJN, 1.7); ell(g, x, y - 14.5, 3.4, 2); vul(g, '#b9804a', LIJN, 1.2); lijn(g, x - 3, y - 8, x + 3, y - 8, '#e6d6a8', 2); }      // meerpalen
      const f = klem((u - s.breek) / .6, 0, 1);
      if (f > 0) {      // de loopplank
        const X = o.x + hx / l * 6, Y = o.y + hy / l * 6, ex = X + (land.x + hx / l * 8 - X) * f, ey = Y + (land.y + hy / l * 8 - Y) * f, b = 12, n = 7;
        poly(g, [X + nx * b, Y + ny * b + 5, ex + nx * b, ey + ny * b + 4, ex - nx * b, ey - ny * b + 4, X - nx * b, Y - ny * b + 5]); g.fillStyle = 'rgba(8,14,24,.35)'; g.fill();
        for (let i = 0; i < n; i++) { const a = i / n, c = (i + 1) / n, ax = X + (ex - X) * a, ay = Y + (ey - Y) * a, bx = X + (ex - X) * c, by = Y + (ey - Y) * c; poly(g, [ax + nx * b, ay + ny * b, bx + nx * b, by + ny * b, bx - nx * b, by - ny * b, ax - nx * b, ay - ny * b]); vul(g, i % 2 ? '#b9864c' : '#a87840', 'rgba(43,29,20,.85)', 1.1); }
        for (const z of [-1, 1]) { lijn(g, X + nx * b * z, Y + ny * b * z, ex + nx * b * z, ey + ny * b * z, LIJN, 3.6); lijn(g, X + nx * b * z, Y + ny * b * z, ex + nx * b * z, ey + ny * b * z, '#7a5230', 1.8); }
      }
    }
  }
}
/* staande dingen, samen met de figuren op diepte gesorteerd */
function openingObjecten(g, w, t, uit) {
  for (const o of w.openingen || []) {
    const s = OPENSOORT[o.soort], u = o.open ? t - o.sinds : -1;
    if (o.soort === 'boot') { if (o.open) uit.push({ y: (o.vaart ? puntOpPad(o.vaart.pad, o.vaart.pad.len).y : o.y) - 3, f: () => tekenRovershulk(g, w, o, t) }); continue; }
    if (w.plaat) {      // de grot, poort of palissade staat in de plaat; hier alleen het licht en de barst
      if (o.open && !o.gebroken) uit.push({ y: o.y + 30, f: () => { const k = klem(u / s.breek, 0, 1); if (o.soort === 'grot') { gloedOp(g, w.L.thema === 'vuur' ? '#ff6a2a' : '#ffc86a', o.x, o.y - 18, 20 + 22 * k, .25 + .5 * k * Math.abs(Math.sin(t * 17))); } } });
      else if (o.gebroken && o.soort === 'grot') uit.push({ y: o.y - 20, f: () => gloedOp(g, w.L.thema === 'vuur' ? '#ff6a2a' : '#ffb04a', o.x, o.y - 14, 32, .2 + .1 * Math.sin(t * 2.6)) });
      continue;
    }
    const b = o.soort === 'bres' ? puntOpPad(o.p, 24) : { x: o.x, y: o.y }, beuk = o.open && !o.gebroken ? Math.sin(t * 46) * (1 + u) : 0;
    uit.push({ y: b.y + (o.soort === 'bres' ? 1 : -4), f: () => {
      g.drawImage(openBeeld(o, w.L.palet), b.x - 100 + beuk, b.y - 102, 200, 140);
      if (o.open && !o.gebroken && o.soort === 'grot') { g.lineCap = 'round'; g.lineJoin = 'round'; for (const [kl, lw] of [['rgba(255,150,60,.5)', 7], ['#ffe27a', 2.4]]) { g.strokeStyle = kl; g.lineWidth = lw; g.globalAlpha = klem(u, 0, 1); g.beginPath(); g.moveTo(b.x - 14, b.y - 44); g.lineTo(b.x - 4, b.y - 32); g.lineTo(b.x - 10, b.y - 20); g.lineTo(b.x + 4, b.y - 10); g.lineTo(b.x, b.y + 2); g.moveTo(b.x - 4, b.y - 32); g.lineTo(b.x + 12, b.y - 36); g.stroke(); } g.globalAlpha = 1; }
      if (o.gebroken && o.soort === 'grot') gloedOp(g, w.L.palet === 'as' ? '#ff6a2a' : '#ffb04a', b.x, b.y - 10, 34, .3 + .12 * Math.sin(t * 2.6));
    } });
  }
}

/* ---------- tekens: schedel bij een ingang waar zo een wave begint, een uitroepteken bij wat straks opengaat ---------- */
function ingangPunt(p) {
  if (p.teken) return p.teken;
  const vrij = q => q.x > 30 && q.x < W - 30 && q.y > 94 && q.y < H - 34 && !(q.y > 440 && (q.x < 330 || q.x > 760));
  for (let d = 0; d < p.len; d += 6) { const q = puntOpPad(p, d); if (vrij(q)) return (p.teken = q); }
  return (p.teken = puntOpPad(p, 60));
}
function tekenSchild(g, x, y, s, kleur, rand) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const vorm = k => { g.beginPath(); g.moveTo(0, -15 * k); g.quadraticCurveTo(8 * k, -11 * k, 13 * k, -12 * k); g.quadraticCurveTo(15 * k, 6 * k, 0, 17 * k); g.quadraticCurveTo(-15 * k, 6 * k, -13 * k, -12 * k); g.quadraticCurveTo(-8 * k, -11 * k, 0, -15 * k); g.closePath(); };
  vorm(1); vul(g, rand, LIJN, 2.4); vorm(.8); g.fillStyle = kleur; g.fill(); g.save(); vorm(.8); g.clip(); g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(-14, -16, 14, 34); g.restore(); g.restore();
}
function tekenSchedel(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -4.2, 1, 8.4, 6.4, 1.6); vul(g, '#fff6e2', LIJN, 1.4); ell(g, 0, -2.6, 7.4, 6.4); vul(g, '#fff6e2', LIJN, 1.4); rr(g, -3.4, .4, 6.8, 5.4, 1); g.fillStyle = '#fff6e2'; g.fill();
  for (const z of [-1, 1]) { g.save(); g.translate(z * 3, -2); g.rotate(z * .3); ell(g, 0, 0, 2.1, 2.5); g.fillStyle = LIJN; g.fill(); g.restore(); } poly(g, [-1.1, 2.4, 0, .4, 1.1, 2.4]); g.fillStyle = LIJN; g.fill();
  for (const d of [-1.5, 1.5]) lijn(g, d, 4.4, d, 6.8, LIJN, 1); g.restore();
}
function tekenIngangTekens(g, w, t) {
  if (G.klaar) return;
  const n = G.wave + 1, kort = G.volgendeIn != null && G.volgendeIn < 5, net = G.wave > 0 && G.waveSinds != null && t - G.waveSinds < 2.2;
  const lijst = [], bij = (golf, alfa) => { for (const gr of golf || []) { const p = G.paden[gr.pad], q = p && !p.dicht && !w.openingen.some(o => o.p === p && t - o.sinds < 9) ? ingangPunt(p) : null; if (q && !lijst.some(a => Math.hypot(a.q.x - q.x, a.q.y - q.y) < 40)) lijst.push({ q, alfa }); } };
  if (net) bij(golfVan(G.wave), klem((2.2 - (t - G.waveSinds)) * 2, 0, 1));
  if (G.wave === 0 || kort) bij(golfVan(n), G.wave === 0 ? 1 : klem((5 - G.volgendeIn) * 2, 0, 1));
  for (const { q, alfa } of lijst) {
    const puls = 1 + .07 * Math.sin(t * 6), y = q.y - 6 + Math.sin(t * 3) * 1.5;
    g.globalAlpha = alfa; ell(g, q.x, q.y + 15, 13, 4.5); g.fillStyle = 'rgba(20,14,8,.3)'; g.fill();
    g.save(); g.translate(q.x, y); g.rotate(Math.atan2(q.dy, q.dx)); const a = 23 + 3 * Math.sin(t * 6); poly(g, [a, -7, a + 10, 0, a, 7]); vul(g, ORANJE, LIJN, 1.8); g.restore();
    tekenSchild(g, q.x, y, 1.12 * puls, '#d9571c', '#ffb45a'); tekenSchedel(g, q.x, y - 1, 1.15 * puls); g.globalAlpha = 1;
  }
  for (const o of w.openingen || []) if (!o.open && G.wave >= o.wave - 1 && G.wave > 0) {      // een wave van tevoren
    const x = o.x, y = Math.max(96, o.y - (o.soort === 'boot' ? 34 : o.soort === 'bres' ? 48 : 92)) + Math.sin(t * 4) * 2; const s = 1 + .08 * Math.sin(t * 7);
    tekenSchild(g, x, y, s, '#b0301c', '#ffd27a'); rr(g, x - 2.4, y - 9, 4.8, 11, 2); g.fillStyle = '#fff6e2'; g.fill(); ell(g, x, y + 6.5, 2.7, 2.7); g.fill();
  }
}
