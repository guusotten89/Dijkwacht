'use strict';
/* Dijkwacht: de levende onderdelen van een kaart. Per level staat in vergezicht.js een lijst `leven: [{ s: 'rook', x, y, ... }]` (in het spel G.L.leven); hier staat hoe elke soort beweegt.
   Alles wat duur is (doekgolven, vlammen, rookpluimen, lijnwerk) wordt een keer op kleine doeken getekend (vel, een strook beelden) en daarna alleen nog geplakt.
   Elke soort is een functie (o, r, w, nr) die teruggeeft wat hij per laag tekent: onder (water en licht op de grond), lijst [{ y, f }] (telt mee in de y-sortering), boven (nevel, blad, lucht),
   stap (beweging met geheugen) en licht (lampen voor grond.js, die het landschap zelf laten oplichten). Een onbekende soort of een fout in een regel wordt stil overgeslagen.
   Los daarvan drijven er op elke rivier strepen schuim en blaadjes met de stroom mee (van het eerste naar het laatste punt van de lijn); onder een brug verdwijnen ze. */
const LEVEND = (() => {
  const INK = '#1f2a4d', PI2 = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs, vloer = Math.floor;
  const grof = () => typeof fijn !== 'undefined' && fijn > 1, helft = n => grof() ? Math.max(1, Math.ceil(n / 2)) : n;
  const mod = (a, b) => ((a % b) + b) % b, breuk = v => v - vloer(v), zacht = (a, b, v) => { v = klem((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

  /* ---------- kleur ---------- */
  const NAAM = { wit: '#f7f3e6', rood: '#cf3b33', blauw: '#2f62c0', delfts: '#1f3f7a', oranje: '#ef8a17', geel: '#f6c93c', goud: '#f1bf3a', groen: '#4c9a4a', paars: '#7d4fc0', roze: '#f08fb8', turkoois: '#2fb8b4', bruin: '#8a5a33', grijs: '#9a9aa6', zwart: '#2b2a38', lava: '#ff6a1c', vuur: '#ff8a2a', water: '#58b6e4', ijs: '#bfe9fb', room: '#f4ecd8', magie: '#9a6cff', maan: '#cfe0ff', gif: '#9ad84a', moeras: '#7f9a4a' };
  let proefdoek = null;
  function kleur(v, std) {
    if (typeof v !== 'string') return std; if (NAAM[v]) return NAAM[v]; if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
    const g = proefdoek ||= document.createElement('canvas').getContext('2d'); g.fillStyle = '#010203'; g.fillStyle = v; const u = g.fillStyle; if (u[0] === '#' && u !== '#010203') return u; const m = /rgba?\((\d+), (\d+), (\d+)/.exec(u); return m ? '#' + [1, 2, 3].map(i => (+m[i]).toString(16).padStart(2, '0')).join('') : std;
  }
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], meng = (a, b, f) => mengKleur(a, b, klem(f, 0, 1)), wit1 = h => rgb(h).map(v => v / 255);
  const heet = h => { const [r, g, b] = rgb(h); return r > 170 && b < 110 && g < 200 && r > g * 1.18; };

  /* ---------- ruis en toeval ---------- */
  const TAB = (() => { const r = zaadRng(4711), a = new Float32Array(1024); for (let i = 0; i < 1024; i++) a[i] = r(); return a; })();
  const hs = (a, b = 0) => TAB[(Math.imul(a, 73) + Math.imul(b, 379) + 5011 & 0x7fffffff) & 1023];
  const n1 = x => { const i = vloer(x), f = x - i; return hs(i) + (hs(i + 1) - hs(i)) * f * f * (3 - 2 * f); };
  const n2 = (x, y, px = 0, py = 0) => { const i = vloer(x), j = vloer(y), f = x - i, h = y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), X = k => px ? mod(k, px) : k, Y = k => py ? mod(k, py) : k, a = hs(X(i), Y(j)), b = hs(X(i + 1), Y(j)), c = hs(X(i), Y(j + 1)), d = hs(X(i + 1), Y(j + 1)); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const flik = (t, s) => .8 + .1 * sin(t * 7.3 + s) + .07 * sin(t * 12.9 + s * 2.3) + .05 * sin(t * 21.7 + s * .7);
  function strooi(n, rx, ry, r) {      // punten in een ovaal, zo ver mogelijk uit elkaar
    const uit = []; for (let i = 0; i < n; i++) { let best = null, bd = -1; for (let k = 0; k < 14; k++) { const a = r() * PI2, l = Math.sqrt(r()), q = [cos(a) * l * rx, sin(a) * l * ry]; let d = 1e9; for (const p of uit) d = Math.min(d, Math.hypot((p[0] - q[0]) / rx, (p[1] - q[1]) / ry)); if (d > bd) { bd = d; best = q; } } uit.push(best); } return uit;
  }

  /* ---------- doeken die een keer getekend worden ---------- */
  let kas = {}, watertint = null, waas = null;      // waas = de lichtkleur van deze kaart [kleur, sterkte]: een vlag in de nacht hoort niet fel te zijn
  const doek = (b, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(b)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const inWaas = (c, k = 1) => { if (!waas) return c; const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = waas[1] * k; g.globalCompositeOperation = 'source-atop'; g.fillStyle = waas[0]; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; return c; };
  /* vel: n beelden van b bij h veldpunten, met het anker op ax, ay; f(g, i / n, i) tekent met het anker als oorsprong */
  function vel(sl, b, h, ax, ay, n, f, q = 3, w = 1) {
    if (kas[sl]) return kas[sl]; const B = Math.ceil(b * q), HH = Math.ceil(h * q), kol = Math.max(1, Math.min(n, vloer(2040 / B))), c = doek(B * kol, HH * Math.ceil(n / kol)), g = c.getContext('2d');
    for (let i = 0; i < n; i++) { g.save(); g.beginPath(); g.rect((i % kol) * B, vloer(i / kol) * HH, B, HH); g.clip(); g.translate((i % kol) * B + ax * q, vloer(i / kol) * HH + ay * q); g.scale(q, q); g.lineJoin = g.lineCap = 'round'; f(g, i / n, i); g.restore(); }
    if (w) inWaas(c, w); return (kas[sl] = { c, B, H: HH, kol, n, b: B / q, h: HH / q, ax, ay });
  }
  function toon(g, V, i, x, y, m = 1, mx = m) {      // m = maat, mx < 0 spiegelt
    i = mod(vloer(i), V.n); const sx = (i % V.kol) * V.B, sy = vloer(i / V.kol) * V.H;
    if (mx > 0 && m > 0) { g.drawImage(V.c, sx, sy, V.B, V.H, x - V.ax * mx, y - V.ay * m, V.b * mx, V.h * m); return; }
    g.save(); g.translate(x, y); g.scale(mx, m); g.drawImage(V.c, sx, sy, V.B, V.H, -V.ax, -V.ay, V.b, V.h); g.restore();
  }
  function puntjes(sl, b, h, n, f) {      // hetzelfde, maar per beeldpunt uitgerekend; f(u, v, i, uit) met u, v van 0 tot 1 vult uit = [r, g, b, a]
    if (kas[sl]) return kas[sl]; const kol = Math.max(1, Math.min(n, vloer(2040 / b))), c = doek(b * kol, h * Math.ceil(n / kol)), g = c.getContext('2d'), uit = [0, 0, 0, 0];
    for (let i = 0; i < n; i++) { const d = g.createImageData(b, h), D = d.data; for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < b; x++, k += 4) { f((x + .5) / b, (y + .5) / h, i, uit); D[k] = uit[0]; D[k + 1] = uit[1]; D[k + 2] = uit[2]; D[k + 3] = uit[3]; } g.putImageData(d, (i % kol) * b, vloer(i / kol) * h); }
    return (kas[sl] = { c, B: b, H: h, kol, n, b, h, ax: b / 2, ay: h / 2 });
  }
  const omlijn = (g, vul_, dikte = 1.5, kl = INK) => { if (vul_) { g.fillStyle = vul_; g.fill(); } g.strokeStyle = kl; g.lineWidth = dikte; g.stroke(); };

  /* een pluim met volume: bollen die in elkaar overlopen, licht van linksboven, onderkant in de schaduw; drie vormen en drie leeftijden (dicht, los, rafelig) */
  function pluim(kl) {
    const sl = 'pluim' + kl; if (kas[sl]) return kas[sl]; const N = 72, licht = rgb(meng(kl, '#ffffff', .55)), mid = rgb(kl), don = rgb(meng(kl, '#26305a', .42)), velden = [];
    for (let v = 0; v < 3; v++) {
      const r = zaadRng(31 + v * 7), B = [[0, .04, .46]]; for (let i = 0; i < 8; i++) { const a = i / 8 * PI2 + r() * .5, l = .34 + r() * .16; B.push([cos(a) * l, sin(a) * l * .84, .22 + r() * .17]); }
      const hg = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (x + .5) / N * 2 - 1, Y = (y + .5) / N * 2 - 1; let s = 0; for (const [a, b, c] of B) { const d = 1 - ((X - a) ** 2 + (Y - b) ** 2) / (c * c * 1.9); if (d > 0) s += d * d * c * 1.5; } hg[y * N + x] = Math.sqrt(s); }
      velden.push(hg);
    }
    return puntjes(sl, N, N, 9, (u, v, i, uit) => {
      const h = velden[i % 3], oud = vloer(i / 3), x = Math.min(N - 2, Math.max(1, vloer(u * N))), y = Math.min(N - 2, Math.max(1, vloer(v * N))), H0 = h[y * N + x], dx = h[y * N + x + 1] - h[y * N + x - 1], dy = h[(y + 1) * N + x] - h[(y - 1) * N + x], ru = n2(u * 5.3 + i * 3.7, v * 5.3 + i * 1.3) * .4 + n2(u * 11 + 3.3, v * 11 + i * 5) * .35 + n2(u * 23, v * 23 + i) * .25;
      const l = klem(.56 + (dx * 3.2 + dy * 5) * 1.25 + (.5 - v) * .42 + (ru - .5) * .22, 0, 1), a = zacht(.14 + oud * .1, .5 + oud * .22, H0 - oud * (ru - .4) * .3), k = zacht(.08, .95, l);
      for (let c = 0; c < 3; c++) uit[c] = k < .5 ? don[c] + (mid[c] - don[c]) * k * 2 : mid[c] + (licht[c] - mid[c]) * (k - .5) * 2; uit[3] = a * 255 * (1 - oud * .12);
    });
  }
  const pluimOp = (g, V, id, f, x, y, s, a) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); const i = mod(id * 7, 3) + 3 * Math.min(2, vloer(f * 3)), sx = (i % V.kol) * V.B, sy = vloer(i / V.kol) * V.H; g.drawImage(V.c, sx, sy, V.B, V.H, x - s, y - s, s * 2, s * 2); };
  const schuim = sl => vel('schuim' + sl.join(),  26, 22, 13, 13, 4, (g, f, i) => {      // een toef schuim: witte bollen met een koele onderkant
    const r = zaadRng(60 + i * 5), B = []; for (let k = 0; k < 6; k++) { const a = k / 6 * PI2 + r(); B.push([cos(a) * (3.6 + r() * 2.4), sin(a) * (2.4 + r() * 1.4), 2.8 + r() * 1.9]); } B.push([0, -1.4, 4.8]);
    g.globalAlpha = .4; g.fillStyle = sl[2]; for (const [x, y, s] of B) { ell(g, x, y + .8, s + .7, s * .9 + .7); g.fill(); } g.globalAlpha = 1; g.fillStyle = sl[1]; for (const [x, y, s] of B) { ell(g, x, y + .5, s, s * .9); g.fill(); }
    g.fillStyle = sl[0]; for (const [x, y, s] of B) { ell(g, x - s * .12, y - s * .24, s * .8, s * .68); g.fill(); }
  }, 3, sl === WATERTOON.lava.toef ? 0 : 1);
  /* vlam: per beeldpunt een druppelvorm met opstijgende ruis, in vier geschilderde banden; de reeks sluit naadloos op zichzelf aan */
  function vlam(sl = 'vuur') {
    const K = (sl === 'vuur' ? ['#9c241c', '#f4681c', '#ffb22e', '#fff2b4'] : ['#2c3a9a', '#3f86f0', '#8fd8ff', '#f2fdff']).map(rgb), P = 5;
    return puntjes('vlam' + sl, 60, 90, 28, (u, v, i, uit) => {
      const h = 1 - v, x = u * 2 - 1, s = i / 28 * P, w = sin(h * 4 - i / 28 * PI2) * .16 * h + sin(h * 7 - i / 14 * PI2) * .06 * h;
      const br = .8 * Math.pow(Math.max(0, 1 - h * 1.06), .8) * (.62 + .5 * Math.min(1, h * 4)), d = br - abs(x - w) + (n2(x * 3.1 + 9, h * 2.6 + (P - s), 0, P) - .5) * 1.05 * Math.pow(h, .55) * (1 - h * .35) + (n2(x * 6.5 + 40, h * 5 + (P - s) * 2, 0, P * 2) - .5) * .34 * h - zacht(.06, 0, h) * .4 - zacht(.72, 1, h) * .55 - zacht(.72, 1, abs(x)) * .5;
      const a = zacht(0, .045, d), k = d < .1 ? 0 : d < .26 - h * .05 ? 1 : d < .46 - h * .06 ? 2 : 3, g0 = [.1, .26 - h * .05, .46 - h * .06], C = K[k]; let f = 1; if (k) f = zacht(0, .035, d - g0[k - 1]); const C0 = K[Math.max(0, k - 1)];
      for (let c = 0; c < 3; c++) uit[c] = C0[c] + (C[c] - C0[c]) * f; uit[3] = a * 255;
    });
  }
  const gloed = (g, kl, x, y, sx, sy, a) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(gloedBeeld(kl), x - sx, y - sy, sx * 2, sy * 2); };
  const kringen = (g, x, y, n, tempo, van, tot, plat, a, kl, t, dik = 1.4) => { g.strokeStyle = kl; for (let i = 0; i < n; i++) { const f = breuk(t * tempo + i / n), s = van + (tot - van) * f; g.globalAlpha = a * (1 - f) * Math.min(1, f * 6); g.lineWidth = dik * (1 - f * .5); g.beginPath(); g.ellipse(x, y, s, s * plat, 0, 0, PI2); g.stroke(); } g.globalAlpha = 1; };

  const S = {};      // de soorten
  /* ---------- rook en stoom ---------- */
  S.rook = (o, r, w, s) => {
    const m = o.maat, V = pluim(kleur(o.kleur, w.L.thema === 'vuur' ? '#5d525c' : w.L.thema === 'stad' ? '#a9a3a8' : '#cfc9c6')), n = helft(14);
    return { doos: [o.x - 24 * m, o.y - 110 * m, o.x + 90 * m, o.y + 14 * m], lijst: [{ y: o.y + 40, f(g, t) {
      const p = t * .115 * n + s * 3, k0 = vloer(p), wind = 1 + .35 * sin(t * .31 + s);
      for (let j = n - 1; j >= 0; j--) { const f = (j + p - k0) / n, id = k0 - j; pluimOp(g, V, id, f * .95, o.x + m * (44 * wind * Math.pow(f, 1.45) + sin(t * .8 + id * 1.9) * 4 * f + (hs(id, 3) - .5) * 3), o.y - m * (80 * Math.pow(f, .82)) - 1, m * (5 + 19 * Math.pow(f, .75)) * (.85 + hs(id, 7) * .35), Math.min(1, f * 9) * Math.pow(1 - f, 1.1) * .8); } g.globalAlpha = 1;
    } }] };
  };
  S.stoom = (o, r, w, s) => {
    const m = o.maat, V = pluim(kleur(o.kleur, '#eef5fa')), n = helft(14);
    return { doos: [o.x - 40 * m, o.y - 100 * m, o.x + 60 * m, o.y + 20 * m], onder(g, t) { kringen(g, o.x, o.y, 2, .4, 3 * m, 17 * m, .5, .5, '#f2fbff', t + s); }, lijst: [{ y: o.y + 3, f(g, t) {
      const p = t * .24 * n + s * 3, k0 = vloer(p), stoot = .62 + .38 * zacht(.35, .75, n1(t * .35 + s * 5));
      for (let j = n - 1; j >= 0; j--) { const f = (j + p - k0) / n, id = k0 - j, h = m * 66 * stoot * (1 - Math.pow(1 - f, 1.7)); pluimOp(g, V, id, .15 + f * .85, o.x + m * ((hs(id, 5) - .5) * (7 + 20 * f) + 22 * f * f + sin(t * 1.1 + id * 2.1) * 3 * f), o.y - h, m * (4.5 + 17 * Math.pow(f, .7)) * (.8 + hs(id, 7) * .4), Math.min(1, f * 10) * Math.pow(1 - f, 1.15) * .82 * stoot); } g.globalAlpha = 1;
    } }] };
  };
  /* ---------- vuur ---------- */
  S.vuur = (o, r, w, s) => {
    const m = o.maat, blauw = o.kleur === 'blauw' || o.kleur === 'magie', V = vlam(blauw ? 'koud' : 'vuur'), kl = blauw ? '#6ab4ff' : '#ff9a3a', R = pluim('#6a5f66'), lamp = { x: o.x, y: o.y - 6 * m, r: 74 * m, k: wit1(blauw ? '#5a9cff' : '#ff8a30'), a: 0 }, nv = helft(5), sterk = (+o.gloed || 1) * .62;
    return { doos: [o.x - 60 * m, o.y - 80 * m, o.x + 60 * m, o.y + 40 * m], licht(t) { lamp.a = sterk * flik(t, s * 9); return lamp; },
      onder(g, t) { g.globalCompositeOperation = 'lighter'; gloed(g, kl, o.x, o.y + 1, 34 * m, 18 * m, .34 * flik(t, s * 9)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; },
      lijst: [{ y: o.y + 2, f(g, t) {
        for (let i = 1; i >= 0; i--) { const f = breuk(t * .3 + i / 2 + s), id = vloer(t * .3 + i / 2 + s) * 2 + i; pluimOp(g, R, id, .3 + f * .7, o.x + m * (4 + 16 * f), o.y - m * (24 + 34 * f), m * (4 + 9 * f), .3 * sin(f * 3.14)); }
        const a = flik(t, s * 9), h = 33 * m * (.9 + a * .12), b = 26 * m, k = mod(vloer(t * 21 + s * 13), V.n); g.globalAlpha = 1; g.drawImage(V.c, (k % V.kol) * V.B, vloer(k / V.kol) * V.H, V.B, V.H, o.x - b / 2, o.y - h + 2 * m, b, h);
        g.globalCompositeOperation = 'lighter'; gloed(g, kl, o.x, o.y - 10 * m, 21 * m, 24 * m, .3 * a);
        g.fillStyle = blauw ? '#d8f2ff' : '#ffd66a'; for (let i = 0; i < nv; i++) { const p = t * (.5 + i * .07) + i * .37 + s, f = breuk(p), id = vloer(p) + i * 17; g.globalAlpha = (1 - f) * .95; const z = m * (1.15 - f * .6); g.fillRect(o.x + m * ((hs(id) - .5) * 12 + sin(f * 7 + i) * 3 + 8 * f * f) - z / 2, o.y - m * (14 + 34 * f) - z / 2, z, z); }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      } }] };
  };
  /* ---------- water dat valt ---------- */
  const WATERTOON = { water: { diep: '#2a73b4', mid: '#58b6e4', licht: '#b9ebfa', top: '#ffffff', rand: '#1f3f7a', toef: ['#ffffff', '#c6e8f5', '#6fb2d6'] }, lava: { diep: '#a3230f', mid: '#f4591a', licht: '#ffb02e', top: '#fff0a6', rand: '#3a1018', toef: ['#ffe27a', '#ff9a2c', '#c03a14'], lava: true } };
  const waterToon = (o, w) => { const kl = o.kleur == null && watertint && !w.L.lava ? meng(NAAM.water, watertint, .5) : kleur(o.kleur, w.L.lava ? NAAM.lava : NAAM.water); if (kl === NAAM.water) return WATERTOON.water; if (heet(kl)) return WATERTOON.lava; return { diep: meng(kl, '#1c3f86', .55), mid: kl, licht: meng(kl, '#ffffff', .6), top: '#ffffff', rand: meng(kl, INK, .75), toef: ['#ffffff', meng(kl, '#ffffff', .7), meng(kl, '#2a4a86', .35)] }; };
  S.waterval = (o, r, w, s) => {
    const b = klem(+o.b || 40, 6, 700), h = klem(+o.h || 90, 10, 600), K = waterToon(o, w), M = 10, B = b + M * 2, HH = h + 8, q = klem(Math.sqrt(170000 / (B * HH)), .7, 2.6), TH = 170, cw = Math.ceil(B * q), ch = Math.ceil(HH * q), V0 = K.lava ? 16 : 42, A = K.lava ? 34 : 175, C = K.lava ? 34 : 96;
    const rz = zaadRng(900 + s * 13), tex = [], valt = y => (Math.sqrt(V0 * V0 + 2 * A * Math.max(0, y)) - V0) / A;
    const lagen = [[K.diep, .5, b * .32, 4, 11, 40, 100, 1.4], [K.licht, .62, b * .55, 2.4, 7.5, 34, 96, 1], [K.top, .88, b * .62, .7, 2.3, 18, 78, 1.16]];
    for (const [kl, al, n, d0, d1, l0, l1] of lagen) {      // drie lagen stroomstrepen op eigen snelheid, met taps toelopende uiteinden
      const c = doek(cw, TH * 2 * q), g = c.getContext('2d'); g.scale(q, q); g.fillStyle = kl;
      for (let i = 0; i < Math.min(130, Math.max(5, n)); i++) { const x = M - 2 + rz() * (b + 4), y = rz() * TH, d = (d0 + rz() * (d1 - d0)) * .5 * (b < 26 ? .7 : 1), l = l0 + rz() * (l1 - l0), z = (rz() - .5) * 3; g.globalAlpha = al * (.45 + rz() * .55); for (const k of [-TH, 0, TH]) { g.beginPath(); g.moveTo(x, y + k); g.bezierCurveTo(x + d, y + k + l * .25, x + d + z, y + k + l * .75, x + z, y + k + l); g.bezierCurveTo(x - d + z, y + k + l * .75, x - d, y + k + l * .25, x, y + k); g.fill(); } }
      tex.push(c);
    }
    const zij = (kant, y) => { const u = y / h; return M + (kant < 0 ? 0 : b) + kant * (u * 5 * Math.min(1, b / 50) + (n2(y * .05 + s * 7 + kant * 3, 2) - .5) * Math.min(8, b * .16) * Math.min(1, u * 6)); };
    const vorm = g => { g.beginPath(); g.moveTo(M, 5); g.quadraticCurveTo(M + b * .5, 1.5 - Math.min(3, b * .02), M + b, 5); for (let y = 6; y <= h; y += 5) g.lineTo(zij(1, y), y); g.quadraticCurveTo(M + b * .5, h + klem(b * .09, 3, 7), zij(-1, h), h); for (let y = h; y >= 6; y -= 5) g.lineTo(zij(-1, y), y); g.closePath(); };
    const basis = doek(cw, ch); { const g = basis.getContext('2d'); g.scale(q, q); vorm(g); const v = g.createLinearGradient(0, 0, 0, h + 6); v.addColorStop(0, K.licht); v.addColorStop(.08, K.mid); v.addColorStop(.45, meng(K.mid, K.diep, .55)); v.addColorStop(.82, K.mid); v.addColorStop(1, K.licht); g.fillStyle = v; g.fill();
      g.clip(); for (let i = 0; i < Math.max(2, b / 15); i++) { const x = M + (i + .2 + rz() * .6) * 15, d = 2 + rz() * 4; g.globalAlpha = .24; g.fillStyle = K.diep; g.beginPath(); g.moveTo(x, 8); g.quadraticCurveTo(x + d * 2, h * .5, x + (rz() - .5) * 8, h); g.lineTo(x - d, h); g.quadraticCurveTo(x - d, h * .5, x, 8); g.fill(); } }
    const boven = doek(cw, ch); { const g = boven.getContext('2d'); g.scale(q, q); g.save(); vorm(g); g.clip();      // stilstaand licht: de lip waar het water omkrult, zijkanten in de schaduw, wit aan de voet
      let v = g.createLinearGradient(0, 0, 0, 20); v.addColorStop(0, K.diep + '99'); v.addColorStop(.22, K.top + 'ee'); v.addColorStop(.42, K.top + '55'); v.addColorStop(1, K.top + '00'); g.fillStyle = v; g.fillRect(0, 0, B, 20);
      v = g.createLinearGradient(M, 0, M + b, 0); const e = klem(7 / b, .06, .3); v.addColorStop(0, K.rand + '88'); v.addColorStop(e, K.rand + '00'); v.addColorStop(1 - e, K.rand + '00'); v.addColorStop(1, K.rand + '99'); g.fillStyle = v; g.fillRect(0, 0, B, HH);
      v = g.createLinearGradient(0, h - Math.min(34, h * .4), 0, h + 4); v.addColorStop(0, K.top + '00'); v.addColorStop(1, K.top + (K.lava ? '88' : 'dd')); g.fillStyle = v; g.fillRect(0, 0, B, HH); if (waas && !K.lava) { g.globalAlpha = waas[1] * .4; g.fillStyle = waas[0]; g.fillRect(0, 0, B, HH); g.globalAlpha = 1; } g.restore();
      g.strokeStyle = K.rand; g.globalAlpha = .75; g.lineWidth = 1.3; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); for (let y = 5; y <= h + 1; y += 5) g.lineTo(zij(k, y) - k * .5, y); g.stroke(); } }
    const werk = doek(cw, ch), wg = werk.getContext('2d'), sn = Math.round(klem(h / 20, 4, 9)), T = schuim(K.toef), D = pluim(K.lava ? '#6a5058' : '#dcecf4'), voet = o.y + h, nt = helft(Math.round(klem(b / (K.lava ? 5 : 3.6), 7, 40))), nd = helft(Math.round(klem(b / 14, 3, 9))), np = helft(Math.round(klem(b / 7, 5, 16))); let beurt = 0;
    for (const d of [basis, boven]) { const g = d.getContext('2d'), v = g.createLinearGradient(0, h - klem(h * .12, 5, 16), 0, h + 5); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; v.addColorStop(0, '#0000'); v.addColorStop(1, '#000c'); g.fillStyle = v; g.fillRect(0, 0, B, HH); g.globalCompositeOperation = 'source-over'; }
    const mt = klem(Math.sqrt(b * h) / 62, .5, 1.7), lamp = K.lava && { x: o.x, y: o.y + h * .7, r: Math.max(b, h) * .9 + 40, k: wit1('#ff6a20'), a: .5 };
    const stroom = t => {
      wg.globalCompositeOperation = 'copy'; wg.globalAlpha = 1; wg.drawImage(basis, 0, 0); wg.globalCompositeOperation = 'source-atop';
      for (let k = 0; k < 3; k++) { const v = C * lagen[k][7]; for (let i = 0; i < sn; i++) { const y0 = Math.round((h + 8) * q * Math.pow(i / sn, 1.2)), y1 = Math.round((h + 8) * q * Math.pow((i + 1) / sn, 1.2)), a = valt(y0 / q - 3), e = valt(y1 / q - 3); if (y1 > y0) wg.drawImage(tex[k], 0, mod(v * (a - t), TH) * q, cw, Math.max(1, v * (e - a) * q), 0, y0, cw, y1 - y0); } }
      wg.drawImage(boven, 0, 0);
    };
    return { doos: [o.x - b * .8 - 30, o.y - 20, o.x + b * .8 + 30, voet + 40 + b * .2], licht: lamp ? t => { lamp.a = .5 + .06 * sin(t * 1.7 + s); return lamp; } : null,
      onder(g, t) {      // kringen en drijvend schuim die van de voet wegtrekken
        const R = b * .5 + 6, H2 = klem(b * .16, 7, 26); if (K.lava) { g.globalCompositeOperation = 'lighter'; gloed(g, '#ff7a2a', o.x, voet, R * 1.7, H2 * 2.6, .5 + .08 * sin(t * 2)); g.globalCompositeOperation = 'source-over'; }
        g.strokeStyle = K.toef[0]; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const p = t * .27 + i / 4 + s * .3, f = breuk(p), rx = R * (.96 + f * .5) + f * 10, ry = H2 * (.55 + f * 1.25), id = vloer(p) * 5 + i; let a = .06 + hs(id) * .3; g.globalAlpha = .7 * (1 - f) * Math.min(1, f * 7); g.lineWidth = (2.3 - f * 1.4) * Math.min(1, mt + .2); while (a < 2.95) { const e = Math.min(3.08, a + .35 + hs(id + vloer(a * 9), 5) * .95); g.beginPath(); g.ellipse(o.x, voet, rx, ry, 0, a, e); g.stroke(); a = e + .1 + hs(id + vloer(a * 7), 6) * .22; } }
        for (let i = 0; i < nt >> 1; i++) { const p = t * .34 + i * .618 + s, f = breuk(p), id = vloer(p) * 31 + i * 7, a = .25 + hs(id) * 2.65, l = .85 + f * .8; g.globalAlpha = .7 * (1 - f) * Math.min(1, f * 5); toon(g, T, id, o.x + cos(a) * R * l, voet + sin(a) * H2 * (.4 + f * 1.5), .42 * (1 - f * .35), .62); } g.globalAlpha = 1;
      },
      lijst: [{ y: voet, f(g, t) {
        if (!grof() || beurt++ % 2 === 0) stroom(t + s * 7); g.globalAlpha = 1; g.drawImage(werk, o.x - B / 2, o.y - 3, cw / q, ch / q);
        for (let i = 0; i < nd; i++) { const p = t * .2 + i / nd + s, f = breuk(p), id = vloer(p) * 13 + i; pluimOp(g, D, id, .35 + f * .65, o.x + (hs(id, 2) - .5) * b * 1.05 + f * 12, voet - 4 - f * klem(h * .34, 14, 60), klem(b * .16, 9, 30) * (.6 + f * .75), (K.lava ? .34 : .4) * sin(Math.min(1, f * 1.05) * 3.14)); }
        for (let i = 0; i < nt; i++) { const v = .95 + hs(i, s) * .5, p = t * v + hs(i, 9 + s), f = breuk(p), id = vloer(p) * 17 + i * 5, x = o.x + ((i + .5) / nt - .5) * (b + 9) + (hs(id) - .5) * 7, kr = Math.sqrt(Math.max(0, 1 - ((x - o.x) / (b * .5 + 8)) ** 2)); g.globalAlpha = Math.min(1, f * 5) * (1 - f * f) * .97; toon(g, T, id, x, voet - 1 + kr * 4 - sin(f * 3.14) * (3 + hs(id, 4) * 5) * mt, (.45 + .55 * Math.sqrt(f)) * (.7 + hs(id, 6) * .5) * mt * (K.lava ? .62 * (1.25 - f * .7) : 1)); }
        g.fillStyle = K.toef[0]; for (let i = 0; i < np; i++) { const p = t * 1.25 + i * .618, f = breuk(p), id = vloer(p) * 11 + i, z = 1.1 + hs(id, 3) * .9; g.globalAlpha = (1 - f) * .9; ell(g, o.x + (hs(id) - .5) * b + (hs(id, 1) - .5) * 34 * f, voet - 2 - (13 + 20 * hs(id, 2)) * 4 * f * (1 - f), z * .8, z); g.fill(); } g.globalAlpha = 1;
      } }] };
  };
  S.fontein = (o, r, w, s) => {      // waaiers van druppels in een kring; de reeks loopt rond
    const m = o.maat, K = waterToon(o, w), N = 26, V = vel('fontein' + K.mid, 80, 82, 40, 60, N, (g, f) => {
      const Z = zaadRng(77), str = [], st = 13; for (let ring = 0; ring < 2; ring++) for (let i = 0; i < st; i++) str.push({ a: (i + ring * .5) / st * PI2, R: ring ? 14 : 29, H: ring ? 47 : 33, u: Z() });
      str.sort((a, b) => sin(a.a) * a.R - sin(b.a) * b.R); const P = (q, v) => [cos(q.a) * q.R * v, sin(q.a) * q.R * v * .5 - q.H * 4 * v * (1 - v)];
      if (K.lava) { for (const q of str.filter((_, i) => i % 3 === 0)) { for (const [dik, kl] of [[5.4, K.rand], [3.9, K.mid], [1.8, K.licht]]) for (let v = 0; v < .5; v += .05) { g.strokeStyle = kl; g.lineWidth = dik * (1 - v * 1.7) + .3; g.beginPath(); g.moveTo(...P(q, v)); g.lineTo(...P(q, v + .06)); g.stroke(); }
        for (let k = 0; k < 3; k++) { const v = breuk(f + k / 3 + q.u), [x, y] = P(q, v), [x1, y1] = P(q, Math.min(1, v + .03)), z = (1.3 + hs(k, 40 + vloer(q.u * 99)) * 1.9) * Math.min(1, v * 3.4) * (1.15 - v * .4), d = Math.atan2(y1 - y, x1 - x); g.beginPath(); g.ellipse(x, y, z * 1.25, z, d, 0, PI2); omlijn(g, meng(K.mid, K.licht, 1 - v), 1.1, K.rand); g.fillStyle = K.top; g.beginPath(); g.ellipse(x - z * .3, y - z * .3, z * .45, z * .32, d, 0, PI2); g.fill(); }
        const v = breuk(f * 2 + q.u), [x, y] = P(q, 1); g.globalAlpha = 1 - v; g.strokeStyle = K.licht; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 1.5 + v * 5, .7 + v * 2.3, 0, 0, PI2); g.stroke(); g.globalAlpha = 1; }
      } else for (const q of str) {
        g.strokeStyle = K.mid; g.globalAlpha = K.lava ? .5 : .26; g.lineWidth = K.lava ? 3 : 4.4; g.beginPath(); for (let v = 0; v <= 1; v += .08) g.lineTo(...P(q, v)); g.stroke(); g.globalAlpha = .55; g.strokeStyle = K.licht; g.lineWidth = K.lava ? 1.1 : 1.5; g.stroke();
        for (let k = 0; k < 5; k++) { const v = breuk(f + k / 5 + q.u), e = Math.min(1, v + .075), [x0, y0] = P(q, v), [x1, y1] = P(q, e); g.globalAlpha = .95; if (K.lava) { g.strokeStyle = K.rand; g.lineWidth = 4.6 - v * 1.4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } g.strokeStyle = k % 2 ? K.top : K.licht; g.lineWidth = (K.lava ? 3 : 2) - v * .7; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
        { const v = breuk(f * 2 + q.u), [x, y] = P(q, 1); g.globalAlpha = (1 - v) * .8; g.strokeStyle = K.toef[0]; g.lineWidth = .9; g.beginPath(); g.ellipse(x, y, 1.5 + v * 5, .7 + v * 2.3, 0, 0, PI2); g.stroke(); }
      }
      g.globalAlpha = .9; for (let k = 0; k < 7; k++) { const v = breuk(f + k / 7), y = -54 * 4 * v * (1 - v) * .98, x = (hs(k, 4) - .5) * 8 * v; g.fillStyle = k % 2 ? K.top : K.licht; ell(g, x, y, 1.9 - v * .6, 2.6 - v); g.fill(); } g.globalAlpha = 1;
    }, 3, K.lava ? 0 : 1), D = pluim(K.lava ? '#6a5058' : '#dcecf4'), lamp = K.lava && { x: o.x, y: o.y - 10 * m, r: 80 * m, k: wit1('#ff6a20'), a: .55 };
    return { doos: [o.x - 50 * m, o.y - 64 * m, o.x + 50 * m, o.y + 24 * m], licht: lamp ? t => { lamp.a = .5 * flik(t, s); return lamp; } : null, onder(g, t) { kringen(g, o.x, o.y, 3, .5, 8 * m, 35 * m, .5, .6, K.toef[0], t + s); },
      lijst: [{ y: o.y + 15 * m, f(g, t) { g.globalAlpha = 1; toon(g, V, t * 21 + s * 7, o.x, o.y, m); for (let i = 0; i < 2; i++) { const p = t * .4 + i / 2, f = breuk(p); pluimOp(g, D, vloer(p) + i, .4 + f * .6, o.x + (i - .5) * 20 * m + f * 12 * m, o.y - m * (6 + f * 16), m * (8 + 9 * f), .26 * sin(f * 3.14)); } g.globalAlpha = 1; } }] };
  };
  /* ---------- doek en hout ---------- */
  function vlagVel(kl, vorm) {      // het doek golft in schuine plooien: elk vakje krijgt zijn eigen licht of schaduw
    const L = 33, HH = 18, tweede = { [NAAM.wit]: '#cf3b33', [NAAM.room]: '#1f3f7a' }[kl] || '#f7efd8', lichter = {}, tint = (k, d) => { const sl = k + Math.round(d * 12); return lichter[sl] ||= d > 0 ? meng(k, '#fffbe8', d * .34) : meng(k, '#1b2350', -d * .5); };
    return vel('vlag' + kl + vorm, 44, 38, 5, 9, 28, (g, f) => {
      const N = 30, th = f * PI2, X = [0], Y = [], ph = u => 7.4 * u - th; for (let i = 0; i <= N; i++) { const u = i / N; Y.push(3.5 * Math.pow(u, .75) * sin(ph(u)) + 1 * u * sin(13.5 * u - 2 * th + 1) + 2.6 * u * u); if (i) { const d = (Y[i] - Y[i - 1]); X.push(X[i - 1] + Math.sqrt(Math.max(.2, (L / N) ** 2 - d * d * .62))); } }
      const M = 6, vk = (i, v) => { const u = i / N, a = vorm === 1 ? .46 * u : 0; return [X[i], Y[i] + (a + (1 - 2 * a) * v) * HH]; };
      const band = (u, v) => vorm === 0 ? (v > .33 && v < .67 ? tweede : kl) : vorm === 1 ? (u < .3 ? tweede : kl) : (v < .17 || v > .83 || u > .9 || abs(u - .46) * 1.9 + abs(v - .5) < .3 ? tweede : kl);
      const eind = v => vorm === 0 ? 1 - .3 * (1 - abs(v - .5) * 2) : 1;
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const u = (i + .5) / N, v = (j + .5) / M; if (u > eind(v) + .02) continue; const d = cos(ph(u) + v * 1.1) * Math.min(1, u * 3 + .25) - .12 * (v > .8 ? 1 : 0), p = [vk(i, j / M), vk(i + 1, j / M), vk(i + 1, (j + 1) / M), vk(i, (j + 1) / M)]; g.fillStyle = tint(band(u, v), klem(d, -1, 1)); g.strokeStyle = g.fillStyle; g.lineWidth = .35; g.beginPath(); for (const q of p) g.lineTo(q[0], q[1]); g.closePath(); g.fill(); g.stroke(); }
      g.beginPath(); for (let i = 0; i <= N; i++) g.lineTo(...vk(i, 0)); if (vorm === 0) g.lineTo(...vk(Math.round(N * .7), .5)); for (let i = N; i >= 0; i--) g.lineTo(...vk(i, 1)); g.closePath(); g.strokeStyle = INK; g.lineWidth = 1.35; g.stroke();
      g.lineWidth = 2; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, HH + 1); g.stroke();
    });
  }
  S.vlag = (o, r, w, s) => {
    const m = o.maat, vorm = Number.isInteger(o.vorm) ? mod(o.vorm, 3) : s % 3 === 1 ? 2 : s % 3 === 2 ? 1 : 0, V = vlagVel(kleur(o.kleur, '#cf3b33'), vorm);
    return { doos: [o.x - 40 * m, o.y - 10 * m, o.x + 40 * m, o.y + 30 * m], lijst: [{ y: +o.voet || o.y + 46 * m, f(g, t) { g.globalAlpha = 1; toon(g, V, (t + s * .37) * 19 + 5 * sin(t * .43 + s) + 3 * sin(t * 1.1 + s * 2), o.x, o.y + 1, m, o.links ? -m : m); } }] };
  };
  S.wieken = (o, r, w, s) => {      // vier wieken met latwerk en een opgespannen zeil; de lichte kant wisselt met de stand
    const R = klem(+o.r || 40, 8, 160), q = klem(330 / R, 1.4, 5), kl = kleur(o.kleur, '#f4ead2'), n = klem(Math.round(o.n) || 4, 3, 8);
    const wiek = donker => vel('wiek' + kl + R + donker, R * .5, R * 1.08, R * .16, R * 1.02, 1, g => {
      const u = R / 40, hout = donker ? '#6d4a34' : '#9a6b42', lt = donker ? '#a08268' : '#d3ab7c', x0 = 1.2 * u, x1 = 10.5 * u, y0 = -9 * u, y1 = -R; const lat = (a, b, c, d, dik, k) => { g.strokeStyle = k; g.lineWidth = dik; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
      lat(0, 0, 0, y1, 4.4 * u, INK); g.beginPath(); g.rect(x0 - 3.6 * u, y1 + 3 * u, 3 * u, y0 - y1 - 5 * u); omlijn(g, hout, 1 * u);
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1 + .8 * u, y1 + 1 * u); g.lineTo(x0, y1 + 1 * u); g.closePath(); g.fillStyle = donker ? '#3c3140' : '#59483f'; g.fill();
      for (let i = 0; i <= 8; i++) { const y = y0 + (y1 - y0 + u) * i / 8; lat(x0, y, x1 + .8 * u * i / 8, y, 1.1 * u, lt); } lat((x0 + x1) / 2, y0, (x0 + x1) / 2, y1 + u, 1 * u, lt);
      const z = donker ? meng(kl, '#3b3f70', .34) : kl; g.beginPath(); g.moveTo(x0, y0 - 5 * u); g.quadraticCurveTo(x0 + 5 * u, y0 - 3 * u, x1 - .4 * u, y0 - 6 * u); g.quadraticCurveTo(x1 - 2.4 * u, (y0 + y1) / 2, x1 + .2 * u, y1 + 5 * u); g.quadraticCurveTo(x0 + 5 * u, y1 + 2.4 * u, x0, y1 + 4 * u); g.closePath(); omlijn(g, z, 1.1 * u);
      g.save(); g.clip(); const v = g.createLinearGradient(x0, 0, x1, 0); v.addColorStop(0, '#2a2f6055'); v.addColorStop(.35, '#ffffff00'); v.addColorStop(.7, donker ? '#ffffff11' : '#ffffff77'); v.addColorStop(1, '#2a2f6033'); g.fillStyle = v; g.fillRect(x0, y1, x1, -y1); for (let i = 1; i < 5; i++) { const y = y0 - 5 * u + (y1 - y0 + 9 * u) * i / 5; g.strokeStyle = 'rgba(60,50,80,.28)'; g.lineWidth = .9 * u; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(x0 + 5 * u, y + 2.4 * u, x1, y - u); g.stroke(); } g.restore();
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(x1 + .8 * u, y1 + u); g.lineTo(x0, y1 + u); g.closePath(); omlijn(g, null, 1.2 * u); lat(0, -2 * u, 0, y1, 2.5 * u, hout); lat(-.6 * u, -2 * u, -.6 * u, y1, .8 * u, donker ? '#8d6648' : '#c99a66');
    }, q), A = wiek(0), D = wiek(1), as = vel('wiekas' + R, R * .3, R * .3, R * .15, R * .15, 1, g => { const u = R / 40; ell(g, 0, 0, 4.4 * u, 4.4 * u); omlijn(g, '#7a4e30', 1.5 * u); ell(g, -.9 * u, -1 * u, 2 * u, 2 * u); g.fillStyle = '#d9a566'; g.fill(); }, q);
    const sch = vel('wieksch' + R + n, R * 2.1, R * 2.1, R * 1.05, R * 1.05, 1, g => { for (let i = 0; i < n; i++) { g.rotate(PI2 / n); g.fillStyle = '#141c40'; g.fillRect(R * .02, -R, R * .25, R * .78); g.fillRect(-R * .05, -R, R * .07, R); } }, Math.min(1.6, 130 / R), 0);
    let hoek = r() * PI2, v = .5; const plat = +o.plat || .96, voet = +o.voet || o.y + R * 1.35;
    return { doos: [o.x - R * 1.4, o.y - R * 1.1, o.x + R * 2.6, voet + R], stap(dt, t) { const wind = w.molen && w.molen.wind > 0 && Math.hypot(w.molen.x - o.x, w.molen.y - o.y) < 160 ? 3.4 : 0, doel = (.62 + .26 * sin(t * .23 + s) + wind) * (+o.snel || 1); v += (doel - v) * Math.min(1, dt * 1.5); hoek = mod(hoek + v * dt, PI2); },
      onder(g) { g.save(); g.globalAlpha = .17; g.transform(.86, .1, -.36, .4, o.x + R * .85, voet - R * .02); g.rotate(hoek); toon(g, sch, 0, 0, 0); g.restore(); },
      lijst: [{ y: voet, f(g) {
        g.save(); g.translate(o.x + R * .1, o.y + R * .15); g.scale(.94, plat); g.rotate(hoek); g.globalAlpha = .2; toon(g, sch, 0, 0, 0, .93); g.restore();
        g.save(); g.translate(o.x, o.y); g.scale(1, plat); g.rotate(hoek); for (let i = 0; i < n; i++) { const a = hoek + PI2 * i / n, l = .5 + .5 * cos(a + 2.3); g.globalAlpha = 1; toon(g, A, 0, 0, 0); if (l > .06) { g.globalAlpha = l * .85; toon(g, D, 0, 0, 0); } g.rotate(PI2 / n); } g.restore(); g.globalAlpha = 1; toon(g, as, 0, o.x, o.y);
      } }] };
  };
  S.rad = (o, r, w, s) => {      // waterrad in driekwart: achterste velg, schoepen, voorste velg; twaalf schoepen, dus een twaalfde slag is een hele reeks
    const R = klem(+o.r || 24, 8, 90), N = 12, F = 14, d = R * .22, pl = .94, V = vel('rad' + R, R * 2.8, R * 2.5, R * 1.4, R * 1.25, F, (g, f) => {
      const u = R / 24, a0 = f * PI2 / N, P = (a, l, z) => [cos(a) * l * R + z * d, sin(a) * l * R * pl - z * d * .35]; const velg = (z, l, dik, k) => { const [x, y] = P(0, 0, z); g.beginPath(); g.ellipse(x, y, l * R, l * R * pl, 0, 0, PI2); g.strokeStyle = INK; g.lineWidth = dik + 1.8 * u; g.stroke(); g.strokeStyle = k; g.lineWidth = dik; g.stroke(); };
      const spaak = (z, k) => { for (let i = 0; i < 6; i++) { const a = a0 + i * PI2 / 6; g.beginPath(); g.moveTo(...P(a, .08, z)); g.lineTo(...P(a, .9, z)); g.strokeStyle = INK; g.lineWidth = 3.2 * u; g.stroke(); g.strokeStyle = k; g.lineWidth = 1.7 * u; g.stroke(); } };
      velg(.5, .9, 2.4 * u, '#5f412f'); spaak(.5, '#5f412f');
      for (let i = 0; i < N; i++) { const a = a0 + i * PI2 / N, q = [P(a, .76, .5), P(a, 1.06, .5), P(a, 1.06, -.5), P(a, .76, -.5)], l = .5 - .5 * sin(a); g.beginPath(); for (const p of q) g.lineTo(...p); g.closePath(); omlijn(g, meng('#5c3d2c', '#c08a56', l), 1.1 * u); if (sin(a) > .1) { g.fillStyle = 'rgba(120,205,240,.55)'; g.fill(); } }
      velg(-.5, .9, 3 * u, '#a06f45'); velg(-.5, .72, 1.6 * u, '#8a5d3a'); spaak(-.5, '#a97a4c'); g.beginPath(); g.ellipse(...P(0, 0, -.5), 3.6 * u, 3.6 * u, 0, 0, PI2); omlijn(g, '#6b4526', 1.4 * u); g.beginPath(); g.ellipse(...P(0, 0, -.5).map(v => v - .8 * u), 1.4 * u, 1.4 * u, 0, 0, PI2); g.fillStyle = '#d9a566'; g.fill();
    }, klem(90 / R, 1.4, 4)), T = schuim(waterToon(o, w).toef), kant = o.links ? -1 : 1, nt = helft(7), voet = o.y + R * .92;
    return { doos: [o.x - R * 1.6, o.y - R * 1.3, o.x + R * 1.6, o.y + R * 1.5], onder(g, t) { kringen(g, o.x, voet, 3, .55, R * .5, R * 1.25, .3, .6, '#ffffff', t + s); },
      lijst: [{ y: +o.voet || o.y + R, f(g, t) { g.globalAlpha = 1; toon(g, V, t * 13 * (+o.snel || 1), o.x, o.y, 1, kant); g.fillStyle = '#d9f4ff'; for (let i = 0; i < nt * 2; i++) { const p = t * 1.1 + i * .618, f = breuk(p), id = vloer(p) + i * 9, a = 2.2 + hs(id) * 2; g.globalAlpha = .85 * (1 - f); ell(g, o.x + kant * (cos(a) * R * 1.02 - f * 5), o.y + sin(a) * R + f * f * R * 1.1, .8, 1.7); g.fill(); }
        for (let i = 0; i < nt; i++) { const p = t * 1.2 + i * .37, f = breuk(p), id = vloer(p) * 7 + i; g.globalAlpha = (1 - f * f) * .95; toon(g, T, id, o.x + (hs(id) - .5) * R * 1.2, voet + 1 - sin(f * 3.14) * 4, (.3 + f * .35) * R / 24); } g.globalAlpha = 1; } }] };
  };
  /* ---------- licht ---------- */
  const lampje = kl => vel('lampje' + kl, 9, 9, 4.5, 4.5, 1, g => { const v = g.createRadialGradient(0, 0, 0, 0, 0, 4.2); v.addColorStop(0, '#ffffff'); v.addColorStop(.24, meng(kl, '#ffffff', .75)); v.addColorStop(.46, kl + 'dd'); v.addColorStop(1, kl + '00'); g.fillStyle = v; g.fillRect(-4.5, -4.5, 9, 9); }, 4, 0);
  S.lichtjes = (o, r, w, s) => {      // elk raam zijn eigen ritme: meestal rustig, af en toe zakt een vlam even weg
    const kl = kleur(o.kleur, '#ffc35a'), P = (Array.isArray(o.pts) ? o.pts : strooi(klem(Math.round(o.n) || 8, 1, 60), o.rx, o.ry, r).map(q => [o.x + q[0], o.y + q[1]])).map(q => ({ x: +q[0], y: +q[1], v: 1.1 + r() * 1.5, f: r() * 60, m: .75 + r() * .5, a: 1 })), V = lampje(kl), m = o.maat; if (!P.length) return null;
    const mx = P.reduce((a, q) => a + q.x, 0) / P.length, my = P.reduce((a, q) => a + q.y, 0) / P.length, lamp = { x: mx, y: my, r: Math.max(46, ...P.map(q => Math.hypot(q.x - mx, q.y - my) + 34)), k: wit1(kl), a: 0 };
    return { doos: [mx - lamp.r - 10, my - lamp.r - 10, mx + lamp.r + 10, my + lamp.r + 10], licht(t) { lamp.a = .26 * (.86 + .14 * sin(t * 1.3 + s)); return lamp; },
      lijst: [{ y: +o.voet || my + 24, f(g, t) { g.globalCompositeOperation = 'lighter'; for (const q of P) { const u = n1(t * q.v * 2.1 + q.f), dip = zacht(.8, .93, n1(t * .55 + q.f * 3)), a = (.66 + .34 * u) * (1 - .62 * dip); q.a = a; gloed(g, kl, q.x, q.y, 10.5 * m * q.m, 10.5 * m * q.m, a * .55); } g.globalCompositeOperation = 'source-over'; for (const q of P) { g.globalAlpha = .45 + .55 * q.a; toon(g, V, 0, q.x, q.y, m * q.m * (.62 + .22 * q.a)); } g.globalAlpha = 1; } }] };
  };
  S.vuurvlieg = (o, r, w, s) => {
    const kl = kleur(o.kleur, '#d8ff7a'), n = helft(klem(Math.round(o.n) || 10, 1, 50)), P = strooi(n, o.rx, o.ry, r).map(q => ({ x: o.x + q[0], y: o.y + q[1], f: r() * 60, v: .5 + r() * .5 })), V = lampje(kl);
    return { doos: [o.x - o.rx - 30, o.y - o.ry - 30, o.x + o.rx + 30, o.y + o.ry + 30], boven(g, t) { for (const q of P) { const T = t * q.v + q.f, x = q.x + sin(T * .9) * 13 + sin(T * 2.3 + 1) * 5, y = q.y + sin(T * 1.17 + 2) * 8 + cos(T * 2.9) * 3, a = zacht(.32, .8, .5 + .5 * sin(T * 2.4 + sin(T * .7) * 2)); if (a < .02) continue; g.globalCompositeOperation = 'lighter'; gloed(g, kl, x, y, 9, 9, a * .7); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; toon(g, V, 0, x, y, .52); } g.globalAlpha = 1; } };
  };
  S.gloed = (o, r, w, s) => {      // kloppend licht met trage stralen en een paar stofjes die opstijgen
    const R = klem(+o.r || 40, 6, 300), kl = kleur(o.kleur, w.L.lava ? '#ff7a2a' : '#8fd8ff'), v = +o.tempo || 1, lamp = { x: o.x, y: o.y, r: R * 1.7, k: wit1(kl), a: 0 }, V = lampje(kl), n = helft(5);
    const straal = vel('straal' + kl, 80, 80, 40, 40, 1, g => { for (let i = 0; i < 9; i++) { const a = i / 9 * PI2 + hs(i) * .4, l = 24 + hs(i, 2) * 15, d = .07 + hs(i, 3) * .1, gr = g.createRadialGradient(0, 0, 3, 0, 0, l); gr.addColorStop(0, kl + '00'); gr.addColorStop(.3, kl + '66'); gr.addColorStop(1, kl + '00'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a - d) * l, sin(a - d) * l); g.lineTo(cos(a + d) * l, sin(a + d) * l); g.fill(); } }, 2, 0);
    const puls = t => { const f = .5 + .5 * sin(t * 1.9 * v + s); return f * f * (3 - 2 * f); };
    return { doos: [o.x - R * 1.4, o.y - R * 1.6, o.x + R * 1.4, o.y + R * 1.4], licht(t) { lamp.a = .3 + .34 * puls(t); return lamp; }, boven(g, t) {
      const p = puls(t); g.globalCompositeOperation = 'lighter'; gloed(g, kl, o.x, o.y, R * (.92 + .1 * p), R * (.92 + .1 * p), .16 + .2 * p); gloed(g, kl, o.x, o.y, R * .5, R * .5, .12 + .2 * p);
      for (const k of [1, -1]) { g.save(); g.translate(o.x, o.y); g.rotate(k * t * .09 + s); g.globalAlpha = .13 + .13 * p; g.scale(R / 40, R / 40); toon(g, straal, 0, 0, 0); g.restore(); }
      g.globalCompositeOperation = 'source-over'; for (let i = 0; i < n; i++) { const q = t * .22 * v + i / n, f = breuk(q), id = vloer(q) * 9 + i; g.globalAlpha = abs(sin(f * 3.14)) * .9; toon(g, V, 0, o.x + (hs(id) - .5) * R * 1.1 + sin(f * 6 + i) * 3, o.y + R * .3 - f * R * .95, .36 + hs(id, 2) * .16); } g.globalAlpha = 1; } };
  };
  S.vonken = (o, r, w, s) => {
    const kl = kleur(o.kleur, '#ff9a3a'), kern = meng(kl, '#fff6c8', .65), n = helft(klem(Math.round(o.n) || 14, 1, 60)), hoog = 46 + o.ry;
    return { doos: [o.x - o.rx - 30, o.y - o.ry - hoog - 10, o.x + o.rx + 50, o.y + o.ry + 10], boven(g, t) { g.lineCap = 'round'; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const p = t * (.22 + hs(i, 6) * .22) + hs(i, s), f = breuk(p), id = vloer(p) * 23 + i, bx = o.x + (hs(id) * 2 - 1) * o.rx, by = o.y + (hs(id, 1) * 2 - 1) * o.ry * .8, e = Math.max(0, f - .03), x = bx + sin(f * 9 + i) * 5 * f + 24 * f * f, y = by - hoog * f, a = Math.min(1, f * 8) * (1 - f) * (.65 + .35 * sin(t * 17 + i * 3)), z = .8 + hs(id, 4) * .9; if (i % 2 === 0) gloed(g, kl, x, y, 8 * z, 8 * z, a * .6); g.globalAlpha = Math.max(0, a); g.strokeStyle = kern; g.lineWidth = 1.2 * z * (1 - f * .4); g.beginPath(); g.moveTo(x, y); g.lineTo(bx + sin(e * 9 + i) * 5 * e + 24 * e * e, by - hoog * e); g.stroke(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } };
  };
  S.stralen = (o, r, w, s) => {      // zonnebanen tussen de bomen of door een raam: schuin, langzaam schuivend, met stof erin
    const b = +o.b || 160, h = +o.h || 200, kl = kleur(o.kleur, '#ffeeb0'), sch = isFinite(o.schuin) ? +o.schuin : .32, n = helft(6), V = vel('bundel' + kl, 32, 64, 16, 0, 1, g => { const v = g.createLinearGradient(-16, 0, 16, 0); for (let i = 0; i <= 8; i++) { const u = i / 8 * 2 - 1; v.addColorStop(i / 8, kl + Math.round(255 * Math.pow(Math.max(0, 1 - u * u), 1.6)).toString(16).padStart(2, '0')); } g.fillStyle = v; g.fillRect(-16, 0, 32, 64); g.globalCompositeOperation = 'destination-in'; const y = g.createLinearGradient(0, 0, 0, 64); y.addColorStop(0, '#0000'); y.addColorStop(.14, '#000e'); y.addColorStop(.55, '#0008'); y.addColorStop(1, '#0000'); g.fillStyle = y; g.fillRect(-16, 0, 32, 64); }, 2, 0), L = lampje(kl), ns = helft(10);
    return { doos: [o.x - b - h * abs(sch), o.y, o.x + b + h * abs(sch), o.y + h], boven(g, t) { g.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5, d = b / n * (.55 + hs(i, s) * .9); g.save(); g.transform(d / 16, 0, sch * h / 64, h / 64, o.x + u * b + sin(t * .13 + i * 2 + s) * b * .06, o.y); g.globalAlpha = .1 + .3 * zacht(.2, .85, n1(t * .22 + i * 7.3 + s)); toon(g, V, 0, 0, 0); g.restore(); }
      for (let i = 0; i < ns; i++) { const f = breuk(t * .05 + hs(i, 8)), y = h * (.1 + .75 * breuk(hs(i, 9) + t * .018)), x = o.x + (hs(i, 7) - .5) * b * .9 + y * sch + sin(t * .5 + i) * 6; g.globalAlpha = .75 * abs(sin(f * 3.14)) * (.5 + .5 * sin(t * .9 + i * 2)); toon(g, L, 0, x, o.y + y, .32); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } };
  };
  /* noorderlicht: gordijnen die over zichzelf heen vouwen; op een klein doek uitgerekend (waar de plooi omslaat stapelt het licht vanzelf op) en vergroot getekend */
  S.noorderlicht = (o, r, w, s) => {
    const BB = 176, HB = 52, c = doek(BB, HB), cg = c.getContext('2d'), beeld = cg.createImageData(BB, HB), D = beeld.data, I = new Float32Array(BB * HB), kl = kleur(o.kleur, '#58f0b0'), k0 = rgb(meng(kl, '#eafff4', .35)), k1 = rgb(kl), k2 = rgb(kleur(o.kleur2, meng(kl, '#8a4cff', .72))), y0 = isFinite(o.y) ? +o.y : 90, hoog = 210, LUT = new Float32Array(64); let beurt = 0;
    for (let i = 0; i < 64; i++) { const u = i / 63; LUT[i] = zacht(0, .07, u) * Math.pow(1 - u, 1.7); }
    const reken = t => { I.fill(0); for (let k = 0; k < 3; k++) { const M = 230, tt = t * (.11 + k * .03) + k * 9 + s; for (let i = 0; i < M; i++) { const u = i / M, x = (u * 1.16 - .08 + .035 * sin(u * 17 + tt * 2.1 + k * 2) + .016 * sin(u * 41 - tt * 3.3)) * BB, X = vloer(x); if (X < 0 || X >= BB - 1) continue; const fx = x - X, v = HB * (.9 - k * .13) - HB * (.1 * sin(u * 7 + tt * 1.6 + k) + .07 * sin(u * 16 - tt * 2.2)), L = HB * (.42 + .36 * n1(u * 9 + tt * 1.4 + k * 30)), st = (.12 + .88 * Math.pow(n1(u * 46 + tt * 3 + k * 50), 1.6)) * (.25 + .75 * zacht(.25, .75, n1(u * 4 - tt * .9 + k * 20))) * [.5, .36, .24][k]; for (let j = 0; j < L; j++) { const y = vloer(v - j); if (y < 0 || y >= HB) continue; const a = st * LUT[vloer(j / L * 63)], p = y * BB + X; I[p] += a * (1 - fx); I[p + 1] += a * fx; } } }
      for (let y = 0, p = 0; y < HB; y++) { const h = 1 - y / HB; for (let x = 0; x < BB; x++, p++) { const a = 1 - Math.exp(-I[p] * 2.3), m = klem((h - .12) * 1.5, 0, 1), rn = Math.min(1, x / 12, (BB - x) / 12) * Math.min(1, y / 7); for (let q = 0; q < 3; q++) D[p * 4 + q] = m < .3 ? k0[q] + (k1[q] - k0[q]) * m / .3 : k1[q] + (k2[q] - k1[q]) * (m - .3) / .7; D[p * 4 + 3] = a * 250 * rn; } } cg.putImageData(beeld, 0, 0); };
    const lamp = { x: 480, y: y0, r: 620, k: wit1(kl), a: 0 };
    return { licht(t) { lamp.a = .13 + .05 * sin(t * .5 + s); return lamp; }, boven(g, t) { if (beurt++ % (grof() ? 4 : 2) === 0) reken(t); g.globalCompositeOperation = 'screen'; g.globalAlpha = .82; g.drawImage(c, KADER.x0 - 30, y0 - hoog + 24, KADER.b + 60, hoog); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } };
  };
  /* ---------- nevel en blad ---------- */
  S.mist = (o, r, w, s) => {
    const h = klem(+o.h || 110, 20, 700), kl = rgb(kleur(o.kleur, '#e8f2f4')), y = isFinite(o.y) ? +o.y : 400, V = puntjes('mist' + kl, 384, 96, 1, (u, v, i, uit) => { const n = n2(u * 6, v * 2.4, 6) * .55 + n2(u * 12, v * 5 + 7, 12) * .28 + n2(u * 24, v * 10 + 3, 24) * .17, rand = Math.pow(sin(v * 3.14159), 1.1), a = zacht(.3, .78, n * .8 + rand * .28); uit[0] = kl[0]; uit[1] = kl[1]; uit[2] = kl[2]; uit[3] = 255 * a * zacht(0, .55, rand); });
    return { doos: [-1e4, y - h * .7, 1e4, y + h * .7], boven(g, t) { for (let k = 0; k < (grof() ? 1 : 2); k++) { const B = 720 + k * 260, H2 = h * (1 + k * .16), x0 = KADER.x0 - 60 - B + mod(t * (9 + k * 7) + s * 200 + k * 330, B); g.save(); g.globalAlpha = (k ? .26 : .4) * (+o.dicht || 1); g.translate(x0, y - H2 / 2 + sin(t * .3 + k * 2) * 4); g.scale(B / V.B, H2 / V.H); g.fillStyle = V.p ||= g.createPattern(V.c, 'repeat-x'); g.fillRect(0, 0, (KADER.x0 + KADER.b + 60 - x0) / B * V.B, V.H); g.restore(); } g.globalAlpha = 1; } };
  };
  const bladVel = (kl, bloesem) => { const K = [kl, meng(kl, '#fff2b8', .35), meng(kl, bloesem ? '#ffffff' : '#7a2a1a', bloesem ? .45 : .32)];
    return vel('blad' + kl + bloesem, 13, 13, 6.5, 6.5, 24, (g, f, i) => { const k = K[vloer(i / 8)], q = cos(i % 8 / 8 * PI2), pl = Math.max(.2, abs(q)); g.rotate(.5); g.scale(1, pl); g.beginPath(); if (bloesem) { g.moveTo(-3.6, 0); g.bezierCurveTo(-2.4, -3.8, 2.6, -3.6, 3.7, -1); g.lineTo(2.9, 0); g.lineTo(3.7, 1); g.bezierCurveTo(2.6, 3.6, -2.4, 3.8, -3.6, 0); } else { g.moveTo(-4.8, 0); g.quadraticCurveTo(-.6, -4.3, 5, 0); g.quadraticCurveTo(-.6, 4.3, -4.8, 0); } g.closePath(); g.fillStyle = q < 0 ? meng(k, '#3a2a50', .25) : k; g.fill(); g.strokeStyle = bloesem ? 'rgba(150,60,110,.55)' : 'rgba(60,28,30,.62)'; g.lineWidth = .8; g.stroke(); g.globalAlpha = .5; g.strokeStyle = bloesem ? '#ffffff' : 'rgba(60,28,30,.8)'; g.lineWidth = .6; g.beginPath(); g.moveTo(bloesem ? -2.6 : -6, 0); g.lineTo(bloesem ? .5 : 3, 0); g.stroke(); }); };
  const BLADTINT = { bos: '#8fc24a', jungle: '#6fbf5a', dorp: '#e07a2e', stad: '#d9b04a', ijs: '#e8f4ff', vuur: '#8a6a62', gras: '#a8c850', zee: '#9cc060' };
  S.blad = (o, r, w, s) => {
    const kl = kleur(o.kleur, BLADTINT[w.L.thema] || '#e8903a'), [R, , B] = rgb(kl), V = bladVel(kl, o.vorm === 'bloesem' || (o.vorm == null && B > 150 && R > 200)), n = helft(klem(Math.round(o.n) || 30, 1, 80)), BB = KADER.b + 40, HB = KADER.h + 40;
    return { boven(g, t) { g.globalAlpha = .95; for (let i = 0; i < n; i++) { const v = .7 + hs(i, 1) * .7, T = t * v + hs(i, 2) * 90, x = KADER.x0 - 20 + mod(hs(i, 3) * BB + T * 23 + sin(T * 1.1) * 26, BB), y = KADER.y0 - 20 + mod(hs(i, 4) * HB + T * 19 + sin(T * 1.1 + 1.2) * 7, HB), m = .72 + hs(i, 5) * .42; if (x < beeld.l - 9 || x > beeld.r + 9 || y < beeld.t - 9 || y > beeld.b + 9) continue; toon(g, V, (i % 3) * 8 + mod(vloer(T * 6.5), 8), x, y, m, sin(T * 1.1) > 0 ? m : -m); } g.globalAlpha = 1; } };
  };
  /* ---------- op het water ---------- */
  /* vlot en sloep: vanuit een klein ruimtelijk model in 24 richtingen getekend, zodat ze elke bocht goed volgen */
  const RICHT = 24;
  function schip(soort) {
    return vel('schip' + soort, 64, 62, 32, 44, RICHT, (g, f) => {
      const h = f * PI2, C = cos(h), Z = sin(h), P = (a, c, u = 0) => [a * C - c * Z, (a * Z + c * C) * .56 - u * .86], pad = p => { g.beginPath(); for (const q of p) g.lineTo(q[0], q[1]); g.closePath(); }, lat = (a, b, d, k, r1 = 1.5) => { g.strokeStyle = INK; g.lineWidth = d + r1; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.strokeStyle = k; g.lineWidth = d; g.stroke(); }, delen = [];
      const diep = (a, c, fn) => delen.push([(a * Z + c * C), fn]);
      if (soort === 'vlot') {
        const st = []; for (let i = -3; i <= 3; i++) st.push(i); st.sort((a, b) => a * C - b * C); for (const i of st) { const l = 16 + (i % 2 ? 1.6 : -.6); lat(P(-l, i * 3.5, .6), P(l, i * 3.5, .6), 3.5, i % 2 ? '#b07a48' : '#9a683c'); g.strokeStyle = 'rgba(255,226,170,.5)'; g.lineWidth = .9; g.beginPath(); g.moveTo(...P(-l + 1, i * 3.5, 1.9)); g.lineTo(...P(l - 1, i * 3.5, 1.9)); g.stroke(); const e = P(Z > 0 ? l : -l, i * 3.5, .6); ell(g, e[0], e[1], 1.7, 1.6); g.fillStyle = '#e6c08a'; g.fill(); }
        for (const a of [-10, 10]) lat(P(a, -12, 2.6), P(a, 12, 2.6), 2, '#7a5030');
        diep(-9, 5, () => { const q = P(-9, 5, 3); g.beginPath(); g.rect(q[0] - 3.6, q[1] - 7.5, 7.2, 8); omlijn(g, '#c98f4e', 1.2); g.strokeStyle = '#6b4526'; g.lineWidth = 1; g.beginPath(); g.moveTo(q[0] - 3.4, q[1] - 5.2); g.lineTo(q[0] + 3.4, q[1] - 5.2); g.moveTo(q[0] - 3.4, q[1] - 1.8); g.lineTo(q[0] + 3.4, q[1] - 1.8); g.stroke(); });
        diep(-8, -5, () => { const q = P(-8, -5, 3); g.beginPath(); g.moveTo(q[0] - 4.4, q[1]); g.quadraticCurveTo(q[0] - 4, q[1] - 7, q[0] - .4, q[1] - 6.6); g.quadraticCurveTo(q[0] + 4.4, q[1] - 6, q[0] + 4.4, q[1]); g.closePath(); omlijn(g, '#e2c793', 1.2); });
        diep(1, 0, () => { lat(P(1, 0, 2), P(1, 0, 34), 2, '#8a5a33'); const n = 9, bol = v => sin(v * 3.14) * 4.5, q = [], Q = []; for (let i = 0; i <= n; i++) { const c = (i / n * 2 - 1) * 10.5; q.push(P(2 + sin(i / n * 3.14) * 3, c, 31)); Q.push(P(2 + sin(i / n * 3.14) * 5, c, 12)); } const achter = Z < -.1, v0 = P(2 + bol(.5), -11, 21), v1 = P(2 + bol(.5), 11, 21), zeil = () => pad(q.concat([v1], Q.slice().reverse(), [v0])); zeil(); omlijn(g, achter ? '#d9c39c' : '#f4e6c4', 1.4); g.save(); g.clip(); g.fillStyle = achter ? '#b8543f' : '#d2563f'; for (const k of [-1, 1]) { pad([P(5, k * 3.2 - 1.7, 33), P(5, k * 3.2 + 1.7, 33), P(8, k * 3.2 + 1.7, 10), P(8, k * 3.2 - 1.7, 10)]); g.fill(); } const s = g.createLinearGradient(-12, 0, 12, 0); s.addColorStop(0, '#ffffff33'); s.addColorStop(.5, '#ffffff00'); s.addColorStop(1, '#2a2f6055'); g.fillStyle = s; g.fillRect(-20, -40, 40, 50); g.restore(); zeil(); omlijn(g, null, 1.4); lat(P(1.6, -11, 32), P(1.6, 11, 32), 1.6, '#8a5a33', 1.3); });
      } else {
        const wd = s => 7.4 * Math.pow(Math.max(0, 1 - Math.pow(abs(s), s > 0 ? 2 : 3.6)), .62), kant = u => { const a = [], n = 13; for (const k of [1, -1]) for (let i = 0; i <= n; i++) { const s = (k > 0 ? i / n : 1 - i / n) * 2 - 1; a.push([s * 17 * (u ? 1 : .84), k * wd(s) * (u ? 1 : .72), u ? 5.4 + 3.2 * s * s * (s > 0 ? 1.25 : .7) : -.6]); } return a; }, on = kant(0), bo = kant(1), n = on.length;
        const vl = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n; vl.push([(bo[i][0] + bo[j][0]) * Z + (bo[i][1] + bo[j][1]) * C, i, j]); } vl.sort((a, b) => a[0] - b[0]);
        g.lineWidth = 3; pad(on.map(p => P(...p))); omlijn(g, '#2f5f9a', 2.6); for (const [, i, j] of vl) { pad([P(...bo[i]), P(...bo[j]), P(...on[j]), P(...on[i])]); omlijn(g, '#2f5f9a', 2.6); }
        for (const [d, i, j] of vl) if (d >= 0) { pad([P(...bo[i]), P(...bo[j]), P(...on[j]), P(...on[i])]); g.fillStyle = '#2f5f9a'; g.strokeStyle = '#2f5f9a'; g.lineWidth = .6; g.fill(); g.stroke(); }
        for (const [d, i, j] of vl) if (d >= 0) { pad([P(...bo[i]), P(...bo[j]), P(bo[j][0] * .97, bo[j][1] * .95, bo[j][2] * .6), P(bo[i][0] * .97, bo[i][1] * .95, bo[i][2] * .6)]); g.fillStyle = g.strokeStyle = '#f2e6c8'; g.lineWidth = .5; g.fill(); g.stroke(); }
        pad(bo.map(p => P(...p))); omlijn(g, '#54372a', 3); g.save(); g.clip(); for (const [d, i, j] of vl) if (d < 0) { pad([P(...bo[i]), P(...bo[j]), P(bo[j][0] * .92, bo[j][1] * .8, 2), P(bo[i][0] * .92, bo[i][1] * .8, 2)]); g.fillStyle = '#8a5f3e'; g.fill(); } g.restore();
        for (const a of [-7, 1, 8]) lat(P(a, -wd(a / 17) + .8, 4.4), P(a, wd(a / 17) - .8, 4.4), 2, '#d0a06a', 1.2); pad(bo.map(p => P(...p))); g.strokeStyle = '#c98f5a'; g.lineWidth = 1.5; g.stroke();
        diep(-14, 0, () => { lat(P(-14, 0, 5), P(-14, 0, 17), 1.4, '#6b4526', 1.3); const q = P(-14, 0, 18); g.beginPath(); g.rect(q[0] - 2, q[1] - 3, 4, 5); omlijn(g, '#ffd76a', 1.1); g.globalAlpha = .55; const gl = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], 10); gl.addColorStop(0, '#ffdf8a'); gl.addColorStop(1, '#ffdf8a00'); g.fillStyle = gl; g.fillRect(q[0] - 10, q[1] - 10, 20, 20); g.globalAlpha = 1; });
        diep(4.5, 0, () => { const q = P(4.5, 0, 4); g.beginPath(); g.moveTo(q[0] - 4.4, q[1] + 1); g.quadraticCurveTo(q[0] - 3.8, q[1] - 6, q[0], q[1] - 5.8); g.quadraticCurveTo(q[0] + 4.4, q[1] - 5.4, q[0] + 4.4, q[1] + 1); g.closePath(); omlijn(g, '#4f8a8a', 1.2); });
      }
      delen.sort((a, b) => a[0] - b[0]); for (const d of delen) d[1]();
    });
  }
  const opWater = (w, x, y) => { const V = w.watervlak; if (!V) return true; const i = vloer((x - KADER.x0) / 4), j = vloer((y - KADER.y0) / 4); return i < 0 || j < 0 || i >= 305 || j >= 185 || V[j * 305 + i] > 0; };
  const ruimWater = (w, x, y) => { let n = 0; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (opWater(w, x + i * 4, y + j * 4)) n++; return n > 13; };      // een lelieblad of steentje telt niet
  /* een vaarweg houdt op voor een brug: het langste stuk van de lijn dat van elk pad wegblijft (null als er niets overblijft); rond = de lijn is een kring zonder brug */
  function vaarweg(pts, m = 50, paden = typeof G !== 'undefined' && G ? G.paden : [], ring = false, w = typeof G !== 'undefined' && G ? G.wereld : null) {
    const heel = maakPad(pts); if (!(heel.len > 10)) return null; const n = Math.ceil(heel.len / 6), Q = []; for (let i = 0; i <= n; i++) Q.push(puntOpPad(heel, heel.len * i / n)); const P = []; for (const p of paden) for (let i = 0; i < p.pts.length; i += 2) P.push(p.pts[i]);
    const vrij = Q.map(q => !P.some(p => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 < m * m) && !(w && w.watervlak && binnenKader(q.x, q.y, -16) && [[0, 1], [-13, -2], [13, -2], [0, -9]].filter(d => ruimWater(w, q.x + d[0], q.y + d[1])).length < 3)), e = pts[pts.length - 1], rond = ring || Math.hypot(pts[0][0] - e[0], pts[0][1] - e[1]) < 14; if (vrij.every(v => v)) return { route: heel, rond };
    let best = null, a = -1; for (let i = 0; i <= Q.length; i++) if (vrij[i]) { if (a < 0) a = i; } else if (a >= 0) { if (!best || i - a > best[1] - best[0]) best = [a, i]; a = -1; }
    if (!best || (best[1] - best[0]) * 6 < 40) return null; const uit = []; for (let i = best[0]; i < best[1]; i += 4) uit.push([Q[i].x, Q[i].y]); uit.push([Q[best[1] - 1].x, Q[best[1] - 1].y]); return { route: maakPad(uit), rond: false };
  }
  S.boot = (o, r, w, s) => {
    const pts = (Array.isArray(o.pts) ? o.pts : []).filter(p => p && isFinite(p[0]) && isFinite(p[1])); if (pts.length < 2) return null; const weg = vaarweg(pts, 52); if (!weg) return null;
    const soort = ['zeil', 'roei', 'vlot', 'sloep'].includes(o.soort) ? o.soort : 'roei', eigen = soort === 'vlot' || soort === 'sloep', V = eigen ? schip(soort) : null, { route, rond } = weg;
    const b = { soort, route, afst: route.len * r(), v: +o.v || { zeil: 15, roei: 11, vlot: 7, sloep: 10 }[soort], heen: rond || r() < .5 ? 1 : -1, rond, kist: false, x: route.pts[0].x, y: route.pts[0].y, dx: 1, dy: 0, f: r() * 9 }, it = { y: b.y, f(g, t) {
      if (!eigen) { tekenVaart(g, b, t); return; } const L = Math.hypot(b.dx, b.dy) || 1, dx = b.dx / L, dy = b.dy / L, dob = sin(t * 1.7 + b.f) * .7;
      g.fillStyle = '#0c2a4a'; g.globalAlpha = .24; ell(g, b.x + 2, b.y + 2, 13 + 6 * abs(dx), 7 + 5 * abs(dy)); g.fill(); g.strokeStyle = '#ffffff'; g.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const f = breuk(t * .45 + i / 4 + b.f), l = 15 + f * 19, z = 4 + f * 7; g.globalAlpha = (1 - f) * .6; g.lineWidth = 1.5 - f * .7; for (const k of [-1, 1]) { const x = b.x - dx * l - dy * k * z, y = b.y - dy * l * .8 + dx * k * z * .56 + 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x - dx * 6 - dy * k * 2.4, y - dy * 5 + dx * k * 1.4); g.stroke(); } }
      g.globalAlpha = 1; toon(g, V, Math.round(Math.atan2(dy / .8, dx) / PI2 * RICHT), b.x, b.y + dob);
    } };
    return { stap(dt) { stapVaart(b, dt); b.kist = false; it.y = b.y; }, lijst: [it], boot: b };
  };
  const zwaan = (jong, duik) => vel('zwaan' + jong + duik, 44, 32, 21, 26, 1, g => {
    const wit = jong ? '#b9b0b4' : '#ffffff', sch = jong ? '#8f8790' : '#c9d9ea', bek = jong ? '#7a7480' : '#f0902a', nek = () => { g.beginPath(); if (duik) { g.moveTo(6, -5); g.bezierCurveTo(10, -10.5, 15.5, -8, 15.5, 1.5); } else { g.moveTo(6.4, -4); g.bezierCurveTo(14.5, -7, 5.4, -13.5, 9.2, -18.6); } };
    g.save(); g.beginPath(); g.rect(-24, -30, 50, 31.2); g.clip(); if (duik) g.rotate(.1);
    nek(); g.strokeStyle = INK; g.lineWidth = 5.4; g.stroke();
    g.beginPath(); g.moveTo(-15, -8.6); g.bezierCurveTo(-10, -8.6, -6, -11.6, 0, -10.8); g.bezierCurveTo(7, -10, 10.4, -6, 9.8, -2); g.bezierCurveTo(9, 2.4, 5, 3, 0, 3); g.bezierCurveTo(-7, 3, -12, -1.4, -15, -8.6); g.closePath(); omlijn(g, wit, 1.5); g.save(); g.clip(); g.fillStyle = sch; ell(g, -1, 2.4, 13, 4.4); g.fill(); g.restore();
    nek(); g.strokeStyle = wit; g.lineWidth = 3.2; g.stroke(); g.save(); g.translate(1, .4); nek(); g.strokeStyle = sch; g.lineWidth = .9; g.stroke(); g.restore();
    g.beginPath(); g.moveTo(-13.4, -10); g.bezierCurveTo(-8, -14.6, 2, -14, 5.4, -8.4); g.bezierCurveTo(4, -3.6, -4, -2.8, -8, -5.2); g.quadraticCurveTo(-11.6, -7, -13.4, -10); g.closePath(); omlijn(g, wit, 1.2, jong ? INK : '#5a6a94'); g.strokeStyle = sch; g.lineWidth = 1.1; for (const [a, b, c, d] of [[-9, -9, 2, -6.4], [-7.4, -6.8, .4, -4.8], [-10, -11, 2.6, -9]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2, b + 1.6, c, d); g.stroke(); }
    if (!duik) { g.beginPath(); g.moveTo(11.4, -20.8); g.quadraticCurveTo(15.4, -20.4, 17.2, -17.9); g.lineTo(11.6, -17.4); g.closePath(); omlijn(g, bek, 1.1); g.beginPath(); g.ellipse(9.9, -19.6, 3.1, 2.6, .15, 0, PI2); omlijn(g, wit, 1.3); g.beginPath(); g.moveTo(11.7, -21.4); g.lineTo(13.6, -20.4); g.lineTo(12.4, -18.4); g.closePath(); g.fillStyle = INK; g.fill(); ell(g, 10.6, -20.2, .55, .6); g.fill(); g.strokeStyle = wit; g.lineWidth = 2.4; g.beginPath(); g.moveTo(8.7, -17.4); g.lineTo(9.3, -19); g.stroke(); }
    g.restore();
  }, 4);
  S.zwanen = (o, r, w, s) => {
    const n = klem(Math.round(o.n) || 2, 1, 7), W4 = [zwaan(false, false), zwaan(false, true), zwaan(true, false), zwaan(true, true)], L = [];
    const f0 = r() * 60, v0 = .1 + r() * .04; for (let i = 0; i < n; i++) { const jong = i > 1, q = { jong, ouder: jong ? L[i % 2] : null, i, f: jong ? r() * 60 : f0 + i * 2.6, v: v0, kijk: 1, x: o.x, y: o.y, vx: 0 }; q.item = { y: 0, f(g, t) { const m = (jong ? .56 : .92) * o.maat, dk = n1(t * .22 + q.f) > .84, V = W4[(jong ? 2 : 0) + (dk ? 1 : 0)], dob = sin(t * 1.6 + q.f) * .5, kx = (q.kijk < 0 ? -1 : 1) * Math.max(.34, abs(q.kijk)) * m; g.globalAlpha = .26; toon(g, V, 0, q.x, q.y + 1, -m * .55, kx); g.globalAlpha = 1; toon(g, V, 0, q.x, q.y + dob, m, kx); } }; L.push(q); }
    const plaats = (q, t) => { if (q.ouder) { const p = q.ouder, k = 1 + (q.i >> 1) * .8; q.x += (p.x - p.kijk * 21 * k - q.x) * .02; q.y += (p.y + (q.i % 2 ? 6 : 4) - q.y) * .02; q.vx = p.vx; return; } const a = t * q.v + q.f, X = o.x + cos(a) * o.rx * .82 + sin(a * 2.3 + q.i) * o.rx * .12, Y = o.y + sin(a + q.i * .5) * o.ry * .8; if (X !== q.x) q.vx = X - q.x; q.x = X; q.y = Y; }; for (const q of L) { plaats(q, 0); if (q.ouder) { q.x = q.ouder.x - 20; q.y = q.ouder.y + 5; } q.item.y = q.y; }
    return { doos: [o.x - o.rx - 50, o.y - o.ry - 40, o.x + o.rx + 50, o.y + o.ry + 20], stap(dt, t) { for (const q of L) { plaats(q, t); q.kijk += ((q.vx < 0 ? -1 : 1) - q.kijk) * Math.min(1, dt * 2.2); q.item.y = q.y; } }, lijst: L.map(q => q.item),
      onder(g, t) { g.lineCap = 'round'; for (const q of L) { const m = (q.jong ? .56 : .92) * o.maat, k = q.kijk < 0 ? -1 : 1; g.fillStyle = '#0c2a4a'; g.globalAlpha = .2; ell(g, q.x, q.y + 1.5, 13 * m, 4 * m); g.fill(); g.strokeStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const f = breuk(t * .36 + i / 3 + q.f); g.globalAlpha = (1 - f) * .62; g.lineWidth = 1.3 - f * .5; g.beginPath(); g.ellipse(q.x - k * f * 13 * m, q.y + 1.5, (12 + f * 12) * m, (3.4 + f * 5) * m, 0, k > 0 ? .9 : -.55, k > 0 ? 3.7 : 2.25); g.stroke(); } } g.globalAlpha = 1; } };
  };
  S.vissen = (o, r, w, s) => {
    const lava = w.L.lava, naam = lava ? 'vuurvis' : 'vis', wit = lava ? '#ffd86a' : '#ffffff', duur = 1.05, per = Math.max(1.8, +o.tempo || 3.6), n = helft(klem(Math.round(o.n) || 4, 1, 9)), V = vel('visschim' + lava, 20, 10, 10, 5, 8, (g, f) => { const z = sin(f * PI2) * 1.7; g.fillStyle = lava ? '#7a1c10' : '#123a5c'; g.beginPath(); g.moveTo(8, 0); g.quadraticCurveTo(3, -3.4, -4, z * .5 - .5); g.lineTo(-8.6, z - 2.3); g.quadraticCurveTo(-7.4, z, -8.6, z + 2.3); g.lineTo(-4, z * .5 + .5); g.quadraticCurveTo(3, 3.4, 8, 0); g.fill(); }, 3, 0);
    const Q = { k: 0, x: 0, y: 0, kant: 1 }, nu = t => { const p = t / per + hs(s, 5), id = vloer(p), a = hs(id, 11 + s) * PI2, l = Math.sqrt(hs(id, 12 + s)) * .8; Q.k = (p - id) * per; Q.x = o.x + cos(a) * l * o.rx; Q.y = o.y + sin(a) * l * o.ry; Q.kant = hs(id, 13) < .5 ? -1 : 1; return Q; }, HO = 31 * o.maat, SP = 28 * o.maat, it = { y: o.y, f(g, t) {
      const q = nu(t); if (q.k > duur + .5) return; const f = q.k / duur;
      g.fillStyle = wit; for (let e = 0; e < 2; e++) { const x = q.x + q.kant * SP * (e - .5), u = (q.k - e * duur * .94) / .55; if (u > 0 && u < 1) for (let i = 0; i < 7; i++) { const a = -2.7 + i * .375; g.globalAlpha = (1 - u) * .95; ell(g, x + cos(a) * 17 * u, q.y + sin(a) * 26 * u + 30 * u * u, 1.3, 1.7); g.fill(); } } g.globalAlpha = 1; if (f >= 1) return;
      g.save(); g.beginPath(); g.rect(q.x - 60, q.y - 90, 120, 91); g.clip(); leefBeeld(g, naam, 'rust', f * spriteDuur('leven-' + naam, 'rust'), q.x + q.kant * (f - .5) * SP, q.y - sin(f * 3.1416) * HO + 6, q.kant, 1.25 * o.maat); g.restore();
    } };
    return { doos: [o.x - o.rx - 40, o.y - o.ry - 50, o.x + o.rx + 40, o.y + o.ry + 20], stap(dt, t) { it.y = nu(t).y; }, lijst: [it], onder(g, t) {
      const PX = (i, u) => o.x + cos(u) * o.rx * (.5 + .3 * hs(i, 23)) + sin(u * 2.7) * o.rx * .14, PY = (i, u) => o.y + sin(u * 1.3 + i) * o.ry * .7;
      for (let i = 0; i < n; i++) { const T = t * (.2 + hs(i, 21) * .12) + hs(i, 22) * 40, x = PX(i, T), y = PY(i, T); g.save(); g.translate(x, y); g.rotate(Math.atan2(PY(i, T + .05) - y, PX(i, T + .05) - x)); g.globalAlpha = .3; toon(g, V, t * 9 + i * 3, 0, 0, .8 + hs(i, 24) * .4); g.restore(); }
      const q = nu(t); g.strokeStyle = wit; for (let e = 0; e < 2; e++) for (let i = 0; i < 3; i++) { const u = (q.k - e * duur * .94 - i * .2) / 1.3; if (u > 0 && u < 1) { g.globalAlpha = (1 - u) * .75; g.lineWidth = 1.7 - u; ell(g, q.x + q.kant * SP * (e - .5), q.y, 3 + u * 21, 1.4 + u * 9.5); g.stroke(); } } g.globalAlpha = 1; } };
  };
  S.schotsen = (o, r, w, s) => {
    const V = vel('schots', 58, 40, 29, 17, 5, (g, f, k) => {
      const z = zaadRng(210 + k * 9), n = 8, P = []; for (let i = 0; i < n; i++) { const a = i / n * PI2 + (z() - .5) * .5, l = .78 + z() * .3; P.push([cos(a) * 24 * l, sin(a) * 12.5 * l]); } const weg = d => { g.beginPath(); for (const [x, y] of P) g.lineTo(x, y + d); g.closePath(); }, dik = 6;
      g.globalAlpha = .5; g.save(); g.translate(0, dik); g.scale(1.1, 1.14); weg(0); g.fillStyle = '#8fdcf2'; g.fill(); g.restore(); g.globalAlpha = 1; weg(dik); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke(); g.fillStyle = '#4f93c8'; for (let d = dik; d >= 0; d -= .5) { weg(d); g.fill(); }
      g.fillStyle = '#82c3e8'; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; if (a[1] + b[1] > 0 && i % 2) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(b[0], b[1] + dik - .6); g.lineTo(a[0], a[1] + dik - .6); g.fill(); } }
      weg(0); omlijn(g, '#e9f6fd', 1.2); g.save(); g.clip(); g.fillStyle = '#c3e2f4'; g.beginPath(); g.moveTo(-30, 14); g.quadraticCurveTo(0, 3, 30, 9); g.lineTo(30, 20); g.lineTo(-30, 20); g.fill(); g.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { ell(g, (z() - .6) * 24, -6 + z() * 7, 7 + z() * 5, 2.6 + z() * 2); g.fill(); } g.strokeStyle = 'rgba(80,140,190,.6)'; g.lineWidth = .9; g.beginPath(); g.moveTo(P[1][0], P[1][1]); g.lineTo(4 - z() * 6, 1); g.lineTo(P[5][0] * .5, P[5][1] * .5); g.stroke(); g.restore();
    }), n = klem(Math.round(o.n) || 7, 1, 30), P = strooi(n, o.rx, o.ry, r).map((q, i) => ({ x: o.x + q[0], y: o.y + q[1], f: r() * 60, m: (.5 + r() * .55) * o.maat, k: i })).sort((a, b) => a.y - b.y);
    return { doos: [o.x - o.rx - 40, o.y - o.ry - 30, o.x + o.rx + 40, o.y + o.ry + 30], onder(g, t) { g.strokeStyle = '#ffffff'; for (const q of P) { const x = q.x + sin(t * .09 + q.f) * 11 * o.maat, y = q.y + sin(t * .07 + q.f * 2) * 4, dob = sin(t * 1.1 + q.f) * .9, f = breuk(t * .22 + q.f); g.globalAlpha = (1 - f) * .55; g.lineWidth = 1.2; ell(g, x, y + 4 * q.m, 25 * q.m * (1 + f * .25), 13.5 * q.m * (1 + f * .3)); g.stroke(); g.globalAlpha = 1; g.save(); g.translate(x, y + dob); g.rotate(sin(t * .8 + q.f) * .022); toon(g, V, q.k, 0, 0, q.m); g.restore(); } } };
  };
  S.lelies = (o, r, w, s) => {
    const bl = kleur(o.kleur, '#ff9ac8'), V = vel('lelie' + bl, 30, 26, 15, 17, 6, (g, f, k) => {
      const z = zaadRng(400 + k), n = k % 3 ? 1 : 2; for (let i = 0; i < n; i++) { const x = i ? 6 : k % 3 ? 0 : -3, y = i ? 3 : 0, R = i ? 5 : 9, a = z() * PI2, vorm = () => { g.beginPath(); g.moveTo(x + cos(a) * 1.5, y + sin(a) * .8); g.ellipse(x, y, R, R * .56, 0, a + .25, a + PI2 - .25); g.closePath(); }; g.save(); g.translate(0, 1.4); vorm(); g.fillStyle = 'rgba(12,42,74,.35)'; g.fill(); g.restore(); vorm(); omlijn(g, ['#5fae4c', '#4f9e4a', '#74ba52'][k % 3], 1.1, '#1d4438'); g.save(); g.clip(); g.fillStyle = 'rgba(214,244,150,.5)'; ell(g, x - R * .3, y - R * .24, R * .72, R * .32); g.fill(); g.strokeStyle = 'rgba(30,84,56,.55)'; g.lineWidth = .7; for (let j = 0; j < 7; j++) { const b = a + .25 + j * .85; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(b) * R, y + sin(b) * R * .56); g.stroke(); } g.restore(); }
      if (k % 2 === 0) { g.translate(k % 3 ? 1 : -3, -2); for (const [m, kl] of [[1, meng(bl, '#a03a80', .18)], [.68, bl], [.4, meng(bl, '#ffffff', .65)]]) for (let i = 0; i < 7; i++) { const a = i / 7 * PI2 + m, x = cos(a) * 4.4 * m, y = sin(a) * 2.6 * m - (1 - m) * 4.4; g.beginPath(); g.ellipse(x, y - 1.2, 2.3 * m + .5, 1.5 * m + .9, a * .5, 0, PI2); omlijn(g, kl, .7, '#7a3a70'); } ell(g, 0, -4, 1.4, 1.1); g.fillStyle = '#ffd84a'; g.fill(); }
    }, 4), n = klem(Math.round(o.n) || 9, 1, 40), P = strooi(n, o.rx, o.ry, r).map((q, i) => ({ x: o.x + q[0], y: o.y + q[1], f: r() * 60, m: (.75 + r() * .45) * o.maat, k: i })).sort((a, b) => a.y - b.y);
    return { doos: [o.x - o.rx - 20, o.y - o.ry - 20, o.x + o.rx + 20, o.y + o.ry + 20], onder(g, t) { g.strokeStyle = '#e8fbff'; for (const q of P) { const x = q.x + sin(t * .4 + q.f) * 1.8, y = q.y + sin(t * .9 + q.f) * .8, f = breuk(t * .17 + q.f); if (f < .55) { g.globalAlpha = (.55 - f) * .9; g.lineWidth = 1; ell(g, x, y + 1, 9 * q.m + f * 15, 5 * q.m + f * 8); g.stroke(); } g.globalAlpha = 1; g.save(); g.translate(x, y); g.rotate(sin(t * .5 + q.f) * .05); toon(g, V, q.k, 0, 0, q.m); g.restore(); } } };
  };
  S.bellen = (o, r, w, s) => {      // een bel zwelt, glanst, knapt en laat een kring en spatten achter
    const kl = kleur(o.kleur, w.L.lava ? '#ff6a1c' : '#7f9a4a'), lava = heet(kl), don = meng(kl, lava ? '#5a1010' : '#1c2c3a', .55), li = meng(kl, lava ? '#ffe27a' : '#e8ffb0', .6), top = lava ? '#fff6c0' : '#ffffff', N = 26, V = vel('bel' + kl, 40, 34, 20, 24, N, (g, f) => {
      if (f < .72) { const u = f / .72, R = 1.5 + 8.5 * Math.pow(u, .7), hg = R * (.62 + .5 * u) * (1 + sin(u * 22) * .03); g.globalAlpha = .8; g.strokeStyle = li; g.lineWidth = 1.1; ell(g, 0, .8, R * 1.28, R * .58); g.stroke(); g.globalAlpha = 1; g.beginPath(); g.moveTo(-R, 0); g.bezierCurveTo(-R * 1.05, -hg * 1.32, R * 1.05, -hg * 1.32, R, 0); g.bezierCurveTo(R * .8, R * .55, -R * .8, R * .55, -R, 0); g.closePath(); const v = g.createRadialGradient(-R * .3, -hg * .6, R * .1, 0, -hg * .2, R * 1.25); v.addColorStop(0, li); v.addColorStop(.45, kl); v.addColorStop(1, don); omlijn(g, v, 1.1, lava ? '#5a1410' : INK); g.globalAlpha = .95; g.fillStyle = top; g.beginPath(); g.ellipse(-R * .36, -hg * .66, R * .24, R * .15, -.6, 0, PI2); g.fill(); g.globalAlpha = .5; g.strokeStyle = li; g.lineWidth = 1; g.beginPath(); g.ellipse(0, -hg * .1, R * .74, R * .5, 0, .5, 1.9); g.stroke(); }
      else { const u = (f - .72) / .28; g.globalAlpha = 1 - u; g.strokeStyle = li; g.lineWidth = 2.4 * (1 - u) + .5; ell(g, 0, .5, 9 + u * 9, 4 + u * 4.4); g.stroke(); if (u < .4) { g.fillStyle = top; ell(g, 0, 0, 7 * (1 - u), 3 * (1 - u)); g.fill(); } for (let i = 0; i < 9; i++) { const a = i / 9 * PI2 + hs(i, 31), h = 5 + hs(i, 32) * 11, R = 5 + (6 + hs(i, 33) * 9) * u, z = (1 + hs(i, 34)) * (1 - u * .7); g.fillStyle = i % 2 ? li : kl; ell(g, cos(a) * R, sin(a) * R * .45 - h * 4 * u * (1 - u) - 3 * (1 - u), z, z * 1.15); g.fill(); } }
    }, 3, lava ? 0 : 1), n = helft(klem(Math.round(o.n) || 7, 1, 40)), P = strooi(n, o.rx, o.ry, r).map(q => [q[0], q[1], r(), .24 + r() * .2]).sort((a, b) => a[1] - b[1]), lamp = lava && { x: o.x, y: o.y, r: Math.max(o.rx, o.ry) + 50, k: wit1(kl), a: .3 };
    return { doos: [o.x - o.rx - 24, o.y - o.ry - 30, o.x + o.rx + 24, o.y + o.ry + 20], licht: lamp ? t => { lamp.a = .28 + .06 * sin(t * 1.4 + s); return lamp; } : null, onder(g, t) { for (let i = 0; i < n; i++) { const q = P[i], p = t * q[3] + q[2], f = breuk(p), id = vloer(p) * 5 + i, wacht = f / .8; if (wacht >= 1) continue; const x = o.x + q[0] + (hs(id, 2) - .5) * 16, y = o.y + q[1] + (hs(id, 3) - .5) * 8, m = (.62 + hs(id) * .6) * o.maat; if (lava) { g.globalCompositeOperation = 'lighter'; gloed(g, '#ff8a2a', x, y, 19 * m, 12 * m, .45 * (wacht < .72 ? wacht : (1 - wacht) * 3)); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = 1; toon(g, V, wacht * N, x, y, m); } g.globalAlpha = 1; } };
  };
  /* ---------- in de lucht ---------- */
  S.ballon = (o, r, w, s) => {
    const kl = kleur(o.kleur, '#d8493a'), licht2 = kl === NAAM.wit || kl === NAAM.room ? '#ef8a17' : '#f7efd8', m = .95 * o.maat, V = vel('ballon' + kl, 52, 82, 26, 74, 1, g => {
      const vorm = k => { g.beginPath(); g.moveTo(0, -70); g.bezierCurveTo(15 * k, -70, 24 * k, -58, 24 * k, -46); g.bezierCurveTo(24 * k, -33, 10 * k, -25, 5.4 * k, -18.5); g.lineTo(-5.4 * k, -18.5); g.bezierCurveTo(-10 * k, -25, -24 * k, -33, -24 * k, -46); g.bezierCurveTo(-24 * k, -58, -15 * k, -70, 0, -70); g.closePath(); };
      for (const x of [-4.6, 4.6]) { g.strokeStyle = INK; g.lineWidth = 1; g.beginPath(); g.moveTo(x * 1.1, -18.5); g.lineTo(x * .95, -8); g.stroke(); }
      g.beginPath(); g.moveTo(-5.4, -9); g.lineTo(5.4, -9); g.lineTo(4.4, 0); g.quadraticCurveTo(0, 1.4, -4.4, 0); g.closePath(); omlijn(g, '#b07a44', 1.4); g.strokeStyle = 'rgba(80,44,24,.6)'; g.lineWidth = .7; for (const y of [-6.4, -4, -1.8]) { g.beginPath(); g.moveTo(-4.8, y); g.lineTo(4.8, y); g.stroke(); } g.fillStyle = '#e0b070'; g.fillRect(-5.6, -9.8, 11.2, 1.9); g.strokeStyle = INK; g.lineWidth = .9; g.strokeRect(-5.6, -9.8, 11.2, 1.9);
      vorm(1); g.fillStyle = kl; g.fill(); vorm(.78); g.fillStyle = licht2; g.fill(); vorm(.44); g.fillStyle = kl; g.fill(); vorm(.14); g.fillStyle = licht2; g.fill();
      g.save(); vorm(1); g.clip(); const d = meng(kl, '#1b2350', .35); g.beginPath(); g.moveTo(-25, -47); g.quadraticCurveTo(0, -38, 25, -47); g.lineTo(25, -41); g.quadraticCurveTo(0, -31, -25, -41); g.closePath(); g.fillStyle = d; g.fill(); g.fillStyle = '#ffd86a'; for (let i = -4; i <= 4; i++) { const x = 24 * sin(i * .33), y = -39.4 - 4.4 * (x / 24) ** 2; g.beginPath(); g.moveTo(x, y - 2.3); g.lineTo(x + 1.7 * cos(i * .33), y); g.lineTo(x, y + 2.3); g.lineTo(x - 1.7 * cos(i * .33), y); g.fill(); }
      const v = g.createRadialGradient(-9, -56, 2, -2, -46, 32); v.addColorStop(0, 'rgba(255,255,255,.62)'); v.addColorStop(.3, 'rgba(255,255,255,.12)'); v.addColorStop(.6, 'rgba(30,36,90,.06)'); v.addColorStop(1, 'rgba(30,36,90,.55)'); g.fillStyle = v; g.fillRect(-26, -72, 52, 56); g.restore();
      g.strokeStyle = 'rgba(31,42,77,.35)'; g.lineWidth = .8; for (const k of [.78, .44, .14]) { vorm(k); g.stroke(); } vorm(1); omlijn(g, null, 1.7); g.beginPath(); g.moveTo(-5.4, -18.5); g.quadraticCurveTo(0, -16.6, 5.4, -18.5); g.stroke();
    }, 4), schim = gloedBeeld('#101c38'), BB = KADER.b + 180, X0 = KADER.x0 - 90; let dek = 1, x = o.x, y = o.y;
    return { stap(dt, t) { x = X0 + mod(o.x - X0 + t * (+o.v || 6.5), BB); y = o.y + sin(t * .16 + s) * 16 + sin(t * .7) * 2; let bij = false; for (const e of G.vijanden) if (!e.dood && abs(e.x - x) < 34 * m && e.y > y - 78 * m && e.y - 20 < y + 6) { bij = true; break; } if (!bij && G.menu && G.menu.plek && abs(G.menu.plek.x - x) < 90 && abs(G.menu.plek.y - y + 30 * m) < 110) bij = true; dek += ((bij ? .32 : 1) - dek) * Math.min(1, dt * 3); },
      onder(g) { g.globalAlpha = .34; const sx = x + 46 * m, sy = y + 84 * m; g.drawImage(schim, sx - 34 * m, sy - 15 * m, 68 * m, 30 * m); g.drawImage(schim, sx - 24 * m, sy - 10 * m, 48 * m, 20 * m); g.globalAlpha = 1; },
      boven(g, t) { const vl = zacht(.55, .7, n1(t * .4 + s)); g.save(); g.translate(x, y); g.rotate(sin(t * .8 + s) * .028); g.globalAlpha = dek; toon(g, V, 0, 0, 0, m); if (vl > .05) { g.globalAlpha = dek * vl; const F = vlam(), k = mod(vloer(t * 24), F.n); g.drawImage(F.c, (k % F.kol) * F.B, vloer(k / F.kol) * F.H, F.B, F.H, -3 * m, -20 * m, 6 * m, 9 * m); g.globalCompositeOperation = 'lighter'; gloed(g, '#ffb03a', 0, -28 * m, 19 * m, 19 * m, dek * vl * .5 * flik(t, s)); } g.restore(); g.globalAlpha = 1; } };
  };
  S.vliegers = (o, r, w, s) => {
    const n = klem(Math.round(o.n) || 3, 1, 9), K = ['#cf3b33', '#2f62c0', '#f1bf3a', '#4c9a4a', '#7d4fc0', '#ef8a17'], V = vel('vlieger', 22, 30, 11, 13, 6, (g, f, i) => { const k = K[i], z = i % 2 ? '#f7efd8' : '#ffd86a', p = [[0, -12], [8.4, -3], [0, 13], [-8.4, -3]]; const vl = (a, b, c) => { g.beginPath(); g.moveTo(0, -3); g.lineTo(...p[a]); g.lineTo(...p[b]); g.closePath(); g.fillStyle = c; g.fill(); }; vl(0, 1, meng(k, '#1b2350', .12)); vl(1, 2, meng(z, '#1b2350', .16)); vl(2, 3, k); vl(3, 0, z); g.strokeStyle = 'rgba(31,42,77,.55)'; g.lineWidth = .9; g.beginPath(); g.moveTo(0, -12); g.lineTo(0, 13); g.moveTo(-8.4, -3); g.quadraticCurveTo(0, -5, 8.4, -3); g.stroke(); g.beginPath(); for (const q of p) g.lineTo(...q); g.closePath(); omlijn(g, null, 1.4); }, 4), L = []; for (let i = 0; i < n; i++) L.push({ x: o.x + (i - (n - 1) / 2) * 26 + (r() - .5) * 12, y: o.y + (r() - .5) * 14, h: 74 + r() * 46, d: 26 + r() * 40, f: r() * 60, k: i + s });
    return { doos: [o.x - n * 16 - 60, o.y - 160, o.x + n * 16 + 110, o.y + 20], boven(g, t) { g.lineCap = g.lineJoin = 'round'; for (const q of L) {
      const T = t * .9 + q.f, x = q.x + (q.d + sin(T * .7) * 15 + sin(T * 1.9) * 4) * o.maat, y = q.y - (q.h + sin(T * .9 + 1) * 10) * o.maat, hk = .32 + sin(T * 1.3) * .22; g.globalAlpha = .75; g.strokeStyle = '#f6f0de'; g.lineWidth = .8; g.beginPath(); g.moveTo(q.x, q.y); g.quadraticCurveTo(q.x + (x - q.x) * .25, q.y - (q.y - y) * .38 + 9, x, y); g.stroke(); g.globalAlpha = 1;
      const sx = x - sin(hk) * 12 * o.maat, sy = y + cos(hk) * 12 * o.maat, SX = u => sx - u * 6 + sin(T * 5 - u * 6.65) * 3.4 * u + 18 * u * u; g.beginPath(); g.moveTo(sx, sy); for (let i = 1; i <= 7; i++) g.lineTo(SX(i / 7), sy + i / 7 * 25); g.strokeStyle = INK; g.lineWidth = 1.7; g.stroke(); g.strokeStyle = K[mod(q.k + 2, 6)]; g.lineWidth = .9; g.stroke(); g.fillStyle = K[mod(q.k + 1, 6)]; g.beginPath(); for (let i = 3; i <= 7; i += 2) { const X = SX(i / 7), Y = sy + i / 7 * 25; g.moveTo(X, Y); g.lineTo(X - 3.4, Y - 2); g.lineTo(X - 3.2, Y + 2); g.lineTo(X + 3.4, Y - 2); g.lineTo(X + 3.2, Y + 2); g.closePath(); } g.fill();
      g.save(); g.translate(x, y); g.rotate(hk); toon(g, V, q.k, 0, 0, o.maat); g.restore(); } } };
  };
  const kring = soort => (o, r, w, s) => {      // een zwerm die om een punt cirkelt: verder weg kleiner, in de bocht hellend, met af en toe een glijvlucht
    const kl = kleur(o.kleur, null), donker = kl && rgb(kl).reduce((a, b) => a + b) < 300, naam = soort || (o.soort && spriteInfo('leven-' + o.soort) ? o.soort : kl ? donker ? 'kraai' : 'meeuw' : { zee: 'meeuw', ijs: 'meeuw', gras: 'zwaluw', dorp: 'zwaluw', stad: 'duif', bos: 'kraai', jungle: 'papegaai', vuur: 'vleermuis' }[w.L.thema] || 'meeuw'), n = helft(klem(Math.round(o.n) || 5, 1, 24)), snel = { zwaluw: .95, vleermuis: 1.05 }[naam] || .5, L = [];
    for (let i = 0; i < n; i++) L.push({ f: i / n * PI2 + r() * .7, v: snel * (.85 + r() * .3), r: .72 + r() * .4, z: r() * 9, m: .72 + r() * .2, y: 0, X: 0, Y: 0, M: 0 });
    return { doos: [o.x - o.rx * 1.3 - 20, o.y - o.ry * 1.3 - 40, o.x + o.rx * 1.3 + 20, o.y + o.ry * 1.3 + 60], onder(g) { g.fillStyle = 'rgba(12,22,46,.16)'; for (const q of L) if (q.M) { ell(g, q.X + 18, q.Y + 58, 5 * q.M, 2.1 * q.M); g.fill(); } },
      boven(g, t) { for (const q of L) { const a = t * q.v + q.f, wb = 1 + .13 * sin(t * .31 + q.z); q.X = o.x + cos(a) * o.rx * q.r * wb; q.Y = o.y + sin(a) * o.ry * q.r * wb + sin(t * .9 + q.z) * 4; q.y = sin(a); } if (n > 1) L.sort((a, b) => a.y - b.y); for (const q of L) { const a = t * q.v + q.f, dx = -sin(a), M = q.M = q.m * o.maat * (1 + .16 * q.y); g.save(); g.translate(q.X, q.Y); g.rotate(cos(a) * .16 * (dx < 0 ? -1 : 1)); const glijd = naam !== 'vleermuis' && naam !== 'zwaluw' && n1(t * .4 + q.z * 5) > .62; leefBeeld(g, naam, 'vlieg', glijd ? .12 : t * (.95 + q.z * .02) + q.z, 0, 0, dx, M); g.restore(); } } };
  };
  S.vogels = kring(null); S.vleermuizen = kring('vleermuis');

  /* ---------- de stroom: rivieren als doorlopende lijnen (stukken die op elkaar aansluiten zijn een rivier), ook voor grond.js ---------- */
  function lijnen(w) {      // [{ q: [{ x, y, b, s, dx, dy }], len }] met een punt om de 6
    if (w.stroomlijnen) return w.stroomlijnen; const uit = []; let vorig = null;
    for (const v of w.rivieren || []) {
      const p = v.pad || maakPad(v.pts.map(a => [a.x, a.y])); if (!(p.len > 4)) continue; const a = p.pts[0]; let L = vorig && Math.hypot(vorig.x - a.x, vorig.y - a.y) < 7 && uit[uit.length - 1]; if (!L) { L = { q: [], len: 0 }; uit.push(L); }
      const n = Math.max(1, Math.round(p.len / 6)); for (let i = L.q.length ? 1 : 0; i <= n; i++) { const d = p.len * i / n, o = puntOpPad(p, d); L.q.push({ x: o.x, y: o.y, b: v.breed, s: L.len + d, dx: o.dx, dy: o.dy, vrij: 1 }); } L.len += p.len; vorig = L.q[L.q.length - 1];
    }
    for (const L of uit) for (let k = 0; k < 2; k++) L.q.forEach((q, i) => { const a = L.q[Math.max(0, i - 2)], b = L.q[Math.min(L.q.length - 1, i + 2)]; q.b = (a.b + q.b * 2 + b.b) / 4; const l = Math.hypot(b.x - a.x, b.y - a.y) || 1; q.dx = (b.x - a.x) / l; q.dy = (b.y - a.y) / l; });
    return (w.stroomlijnen = uit);
  }
  function maakStroom(w) {      // wat er drijft: strepen schuim, blaadjes, schotsjes of korsten; onder bruggen en bouwwerken even weg
    if (!w.plaat || w.L.wolk || !(w.rivieren || []).length) return null; const P = []; for (const p of G.paden) for (let i = 0; i < p.pts.length; i += 2) P.push(p.pts[i]); const th = w.L.thema, lava = !!w.L.lava, ijs = th === 'ijs', L = lijnen(w).filter(l => l.len > 50);
    for (const l of L) { for (const q of l.q) { let d = 1e9; for (const p of P) d = Math.min(d, (p.x - q.x) ** 2 + (p.y - q.y) ** 2); q.vrij = zacht(27, 40, Math.sqrt(d)); for (const b of w.blikvangers || []) q.vrij *= zacht(.5, .75, Math.hypot(b.x - q.x, (b.y - q.y) * 1.3) / b.r); q.vrij *= Math.min(1, q.s / 24, (l.len - q.s) / 24); if (!opWater(w, q.x, q.y)) q.vrij = 0; } l.q.map((q, i) => { let v = 0; for (let k = -2; k <= 2; k++) v += (l.q[i + k] || q).vrij; return Math.min(q.vrij, v / 5); }).forEach((v, i) => { l.q[i].vrij = v; }); }
    const D = [], tot = L.reduce((a, l) => a + l.len, 0), n = Math.min(64, tot / 34), rz = zaadRng(w.L.zaad + 5); for (const l of L) { const k = Math.max(2, Math.round(n * l.len / tot)); for (let i = 0; i < k; i++) D.push({ l, s: (i + rz()) / k * l.len, c: (rz() * 2 - 1) * .74, f: rz() * 60, v: .82 + rz() * .36, m: .7 + rz() * .6, soort: rz() < (lava ? .45 : .24) ? 1 : 0, k: i }); }
    const kl = BLADTINT[th] || '#a8c850', V = lava ? vel('korst', 30, 18, 15, 9, 5, (g, f, k) => { const z = zaadRng(50 + k), n = 7; const vorm = m => { const y = zaadRng(50 + k); g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * PI2, l = (.68 + y() * .36) * m; g.lineTo(cos(a) * 12 * l, sin(a) * 6 * l); } g.closePath(); }; vorm(1.16); g.fillStyle = '#ffc04a'; g.fill(); vorm(1); g.fillStyle = '#5a1f1c'; g.fill(); vorm(.74); g.fillStyle = '#3a1a22'; g.fill(); g.strokeStyle = '#ff8a2a'; g.lineWidth = .9; g.beginPath(); g.moveTo(-7, -1); g.lineTo(-1, 1 + z()); g.lineTo(5, -2); g.stroke(); }, 3, 0) : ijs ? vel('schotsje', 20, 14, 10, 7, 4, (g, f, k) => { const y = zaadRng(70 + k), P = []; for (let i = 0; i < 6; i++) { const a = i / 6 * PI2, l = .7 + y() * .34; P.push([cos(a) * 7.4 * l, sin(a) * 3.8 * l]); } const vorm = d => { g.beginPath(); for (const p of P) g.lineTo(p[0], p[1] + d); g.closePath(); }; vorm(2); omlijn(g, '#5fa3d4', .9); vorm(0); omlijn(g, '#f0faff', .8, '#41608f'); }) : bladVel(kl, th === 'gras' && w.L.zaad % 2 === 1);
    const streep = vel('streep', 44, 12, 22, 6, 5, (g, f, k) => { const z = zaadRng(610 + k); g.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const l = (i ? 9 : 17) * (.7 + z() * .5), x = i ? (z() - .5) * 22 : 0, y = i ? (i === 1 ? -2.6 : 2.6) * (.7 + z() * .6) : 0, d = i ? .75 : 1.25, w = (z() - .5) * 5; g.globalAlpha = i ? .7 : 1; g.beginPath(); g.moveTo(x - l, y + w * .3); g.bezierCurveTo(x - l * .4, y - w - d, x + l * .3, y + w - d, x + l, y); g.bezierCurveTo(x + l * .3, y + w + d, x - l * .4, y - w + d, x - l, y + w * .3); g.fill(); } g.globalAlpha = .9; for (let i = 0; i < 5; i++) { ell(g, (z() - .5) * 36, (z() - .5) * 8, .5 + z() * .5, .4 + z() * .3); g.fill(); } }, 3, 0);      // een sliert schuim met losse belletjes
    return { L, D, V, streep, lava, ijs, v: lava ? 7 : 25 };
  }
  const bij = (l, s) => l.q[Math.max(0, Math.min(l.q.length - 1, Math.round(s / l.len * (l.q.length - 1))))];
  function tekenStroom(g, w, t) {
    if (w.stroom === undefined) w.stroom = maakStroom(w); const T = w.stroom; if (!T) return; const stap = grof() ? 2 : 1; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < T.D.length; i += stap) {
      const d = T.D[i], s = mod(d.s + t * T.v * d.v, d.l.len), q = bij(d.l, s); if (q.x < beeld.l - 20 || q.x > beeld.r + 20 || q.y < beeld.t - 20 || q.y > beeld.b + 20 || q.vrij < .03) continue;
      const c = d.c + sin(t * .3 + d.f) * .07, R = q.b * .5 - 6, rest = s - q.s, x = q.x + q.dx * rest - q.dy * c * R, y = q.y + q.dy * rest + q.dx * c * R; if (!opWater(w, x, y)) continue;
      if (d.soort) { g.save(); g.translate(x, y + sin(t * 1.7 + d.f) * .5); g.globalAlpha = q.vrij * (T.lava ? .9 : 1); if (T.lava || T.ijs) { g.rotate(sin(t * .2 + d.f) * .2); toon(g, T.V, d.k, 0, 0, d.m * (T.lava ? .8 : 1)); } else { g.save(); g.globalAlpha = q.vrij * .3; g.fillStyle = '#0c2a4a'; ell(g, 1, 1.6, 4 * d.m, 1.9 * d.m); g.fill(); g.restore(); g.scale(1, .68); g.rotate(d.f + sin(t * .5 + d.f) * .8); toon(g, T.V, (d.k % 3) * 8, 0, 0, .78 * d.m); } g.restore(); continue; }
      if (T.lava) continue; const h = Math.atan2(q.dy, q.dx) + sin(t * .4 + d.f) * .1, m = d.m * .85; g.save(); g.translate(x, y); g.rotate(h); g.globalAlpha = q.vrij * (.2 + .6 * abs(sin(t * .37 + d.f))) * .8; toon(g, T.streep, d.k, 0, 0, m, m * (1 + .12 * sin(t * .8 + d.f))); g.restore();      // schuim dat de bocht van de rivier volgt
    } g.globalAlpha = 1;
  }

  /* ---------- een level klaarzetten en de lagen ---------- */
  function sfeerVan(w) {      // gemiddelde kleur van de plaat: donkere of warme kaarten geven alles een tikje van hun eigen licht mee
    watertint = null; if (!w.plaat) return null; const nr = plaatNr(w.L); try { const p = haalPlaat('k' + nr), M = haalPlaat('v' + nr); if (!p || !M && !(PLATEN['v' + nr] || {}).weg) return undefined;
      if (M) { const c = doek(305, 185), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(M, 0, 0, 305, 185); const A = g.getImageData(0, 0, 305, 185).data; g.drawImage(p, 0, 0, 305, 185); const B = g.getImageData(0, 0, 305, 185).data, m = [0, 0, 0]; let n = 0; w.watervlak = new Uint8Array(305 * 185); for (let i = 0; i < A.length; i += 4) { w.watervlak[i >> 2] = A[i + 2] > 128 ? 1 : 0; if (A[i + 2] > 240) { n++; for (let k = 0; k < 3; k++) m[k] += B[i + k]; } } if (n > 400) watertint = '#' + m.map(v => Math.round(Math.min(255, v / n * 1.12)).toString(16).padStart(2, '0')).join(''); }      // vallend water krijgt de tint van het water op deze kaart
      const c = doek(24, 15), g = c.getContext('2d'); g.drawImage(p, 0, 0, 24, 15); const D = g.getImageData(0, 0, 24, 15).data, m = [0, 0, 0]; for (let i = 0; i < D.length; i += 4) for (let k = 0; k < 3; k++) m[k] += D[i + k] / 360; const lum = (m[0] * .3 + m[1] * .59 + m[2] * .11) / 255, sat = (Math.max(...m) - Math.min(...m)) / 255, a = klem((.43 - lum) * 1.5 + sat * .16, 0, .42); return a < .04 ? null : ['#' + m.map(v => Math.round(klem(v * .8, 0, 255)).toString(16).padStart(2, '0')).join(''), a]; } catch (e) { return null; }
  }
  const NIETS = [];
  function lijstVan(w) {
    if (w.levend) return w.levend; if (typeof document === 'undefined') return (w.levend = NIETS); const sf = sfeerVan(w); if (sf === undefined && !(PLATEN['k' + plaatNr(w.L)] || {}).weg) return NIETS;      // de plaat laadt nog
    if (w.watervlak && G && w === G.wereld) w.boten = w.boten.filter(b => { if (!b.route) return true; const v = vaarweg(b.route.pts.map(q => [q.x, q.y]), 50, G.paden, b.rond, w); if (!v || v.route.len < 60) return false; if (v.route.len < b.route.len - 12) { b.route = v.route; b.rond = false; b.afst = klem(b.afst, 0, b.route.len); } return true; });      // op de plaat staan soms bomen of rotsen over het water: daar vaart niemand
    kas = {}; waas = sf || null; const bron = w.L && w.L.leven, uit = []; if (Array.isArray(bron)) bron.forEach((q, i) => {
      if (!q || !Object.prototype.hasOwnProperty.call(S, q.s)) return; const o = { ...q }; o.maat = klem(+o.maat || 1, .2, 5); if (!['noorderlicht', 'mist', 'blad', 'boot'].includes(q.s) && !Array.isArray(o.pts) && !(isFinite(o.x) && isFinite(o.y))) return; o.x = +o.x || 0; if (o.y != null) o.y = +o.y; o.rx = Math.max(2, +o.rx || 40); o.ry = Math.max(2, +o.ry || o.rx * .5);
      try { const e = S[q.s](o, zaadRng((w.L.zaad || 1) * 57 + i * 101 + 3), w, i + 1); if (e) { e.s = q.s; uit.push(e); } } catch (x) { if (typeof console !== 'undefined') console.warn('levend: ' + q.s + ' overgeslagen, ' + x.message); }
    });
    return (w.levend = uit);
  }
  const beeld = { l: -1e4, r: 1e4, t: -1e4, b: 1e4 }, inBeeld = e => { const d = e.doos; return !d || d[2] > beeld.l && d[0] < beeld.r && d[3] > beeld.t && d[1] < beeld.b; };
  const kijk = () => { const Z = ZICHT, c = G.cam; beeld.l = c.x + Z.l / c.z; beeld.r = c.x + Z.r / c.z; beeld.t = c.y + Z.t / c.z; beeld.b = c.y + Z.b / c.z; };
  const lampen_ = []; let doekNu = null;
  return {
    soorten: S, lijnen, vaarweg,
    stap(w, dt) { for (const e of lijstVan(w)) if (e.stap) e.stap(dt, G.tijd); },
    onder(g, w, t) { kijk(); const E = lijstVan(w); if (w.levend) tekenStroom(g, w, t); for (const e of E) if (e.onder && inBeeld(e)) { g.globalAlpha = 1; e.onder(g, t); } g.globalAlpha = 1; },
    objecten(g, w, t, uit) { doekNu = g; for (const e of lijstVan(w)) if (e.lijst && inBeeld(e)) for (const i of e.lijst) uit.push(i.teken ||= { get y() { return i.y; }, f() { i.f(doekNu, G.tijd); } }); },
    boven(g, w, t) { for (const e of lijstVan(w)) if (e.boven && inBeeld(e)) { g.globalAlpha = 1; e.boven(g, t); } g.globalAlpha = 1; },
    /** lampen voor grond.js: [{ x, y, r, k: [r, g, b], a }], hooguit max; de grootste en sterkste gaan voor */
    lampen(w, t, max) { lampen_.length = 0; for (const e of lijstVan(w)) if (e.licht) { const l = e.licht(t); if (l) lampen_.push(l); } if (lampen_.length > max) { lampen_.sort((a, b) => b.a * b.r - a.a * a.r); lampen_.length = max; } return lampen_; }
  };
})();
