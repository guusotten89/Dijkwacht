'use strict';
/* Dijkwacht: torens vol detail. Elk bouwniveau heeft een vaste achterlaag en voorlaag (een keer scherp getekend en bewaard)
   met daartussen en erbovenop de levende delen: poppetjes, vlaggen, vuur, rook en kristallen. Oorsprong = midden van de bouwplaats. */

function muur(g, xl, xr, yt, yb, inzet, kleur, zaad) {
  const P = [xl, yb, xl + inzet, yt, xr - inzet, yt, xr, yb], r = zaadRng(zaad);
  poly(g, P); vul(g, kleur, LIJN, 2);
  g.save(); poly(g, P); g.clip();
  g.lineWidth = .9;
  for (let y = yb - 5.5, rij = 0; y > yt - 6; y -= 5.5, rij++) {
    g.strokeStyle = 'rgba(70,50,30,.42)'; g.beginPath(); g.moveTo(xl, y); g.lineTo(xr, y); g.stroke();
    for (let x = xl + (rij % 2 ? 3 : 8); x < xr; x += 10) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 5.5); g.stroke();
      const k = r(); if (k < .3) { g.fillStyle = k < .15 ? 'rgba(255,255,255,.17)' : 'rgba(60,40,20,.17)'; g.fillRect(x + .5, y + .5, 9, 4.5); }
    }
  }
  const gr = g.createLinearGradient(xl, 0, xr, 0); gr.addColorStop(0, 'rgba(255,255,255,.2)'); gr.addColorStop(.42, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(40,25,10,.38)');
  g.fillStyle = gr; g.fillRect(xl, yt, xr - xl, yb - yt);
  g.restore(); poly(g, P); vul(g, null, LIJN, 2);
}
function dak(g, P, kleur) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < P.length; i += 2) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); y0 = Math.min(y0, P[i + 1]); y1 = Math.max(y1, P[i + 1]); }
  poly(g, P); vul(g, kleur, LIJN, 2);
  g.save(); poly(g, P); g.clip();
  g.strokeStyle = 'rgba(20,10,5,.34)'; g.lineWidth = 1;
  for (let y = y1 - 1, rij = 0; y > y0; y -= 4.6, rij++) for (let x = x0 - 6 + (rij % 2) * 3; x < x1 + 6; x += 6) { g.beginPath(); g.arc(x, y - 4.6, 3, 0, Math.PI); g.stroke(); }
  const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.restore(); poly(g, P); vul(g, null, LIJN, 2);
}
function hout(g, x, y, w, h, kleur, staand) {
  rr(g, x, y, w, h, 1.5); vul(g, kleur || '#a8703c', LIJN, 1.7);
  g.strokeStyle = 'rgba(50,30,10,.45)'; g.lineWidth = .9; g.beginPath();
  if (staand) for (let i = x + 5; i < x + w - 1; i += 5) { g.moveTo(i, y + 1); g.lineTo(i, y + h - 1); }
  else for (let i = y + 4; i < y + h - 1; i += 4) { g.moveTo(x + 1, i); g.lineTo(x + w - 1, i); }
  g.stroke();
  g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 1, y + 1, w - 2, 1.2);
}
function raam(g, x, y, w, h, uit) {
  g.beginPath(); g.moveTo(x - w / 2, y + h / 2); g.lineTo(x - w / 2, y - h / 2 + w / 2); g.arc(x, y - h / 2 + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, y + h / 2); g.closePath();
  vul(g, uit ? '#2b2f3a' : '#ffd866', LIJN, 1.5);
  if (!uit) { g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x - w / 2 + 1, y - h / 2 + w / 2, w / 2 - 1.2, h / 2); lijn(g, x, y - h / 2, x, y + h / 2, LIJN, .9); lijn(g, x - w / 2, y, x + w / 2, y, LIJN, .9); }
  rr(g, x - w / 2 - 1.5, y + h / 2 - .5, w + 3, 2.4, 1); vul(g, '#8d877a', LIJN, 1);
}
function deur(g, x, yb, w, h, kleur) {
  g.beginPath(); g.moveTo(x - w / 2, yb); g.lineTo(x - w / 2, yb - h + w / 2); g.arc(x, yb - h + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w / 2, yb); g.closePath(); vul(g, kleur || '#6b4526', LIJN, 1.8);
  g.strokeStyle = 'rgba(30,15,5,.5)'; g.lineWidth = .9; g.beginPath(); for (let i = x - w / 2 + 3; i < x + w / 2 - 1; i += 3) { g.moveTo(i, yb - 1); g.lineTo(i, yb - h + 3); } g.stroke();
  for (const d of [.3, .7]) { rr(g, x - w / 2, yb - h * d - 1, w, 2, 1); g.fillStyle = '#3a3f48'; g.fill(); }
  ell(g, x + w / 4, yb - h * .45, 1.3, 1.3); vul(g, '#e6c230', LIJN, .8);
}
function klimop(g, x, yb, h, zaad) {
  const r = zaadRng(zaad);
  g.strokeStyle = '#2f5a2c'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, yb); for (let i = 1; i <= 6; i++) g.lineTo(x + Math.sin(i * 1.7 + zaad) * 3.5, yb - h * i / 6); g.stroke();
  for (let i = 0; i < h / 2.6; i++) { const y = yb - r() * h, xx = x + (r() - .5) * 9; g.fillStyle = ['#3f8a3a', '#5aa646', '#2f6e2f'][i % 3]; g.beginPath(); g.ellipse(xx, y, 2.6, 1.7, r() * 3, 0, TAU); g.fill(); }
}
function ton(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s);
  g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(-7.5, -6.5, -5, -13); g.lineTo(5, -13); g.quadraticCurveTo(7.5, -6.5, 5, 0); g.closePath(); vul(g, '#9a6c3c', LIJN, 1.6);
  for (const d of [-10, -3.5]) lijn(g, -6, d, 6, d, '#3a3f48', 1.6);
  lijn(g, -1.5, -12, -1.5, -1, 'rgba(50,30,10,.45)', .8); lijn(g, 2, -12, 2, -1, 'rgba(50,30,10,.45)', .8);
  ell(g, 0, -13, 5, 1.8); vul(g, '#b9864c', LIJN, 1.3); g.restore();
}
function schildje(g, x, y, r, kleur, teken) {
  ell(g, x, y, r, r * 1.08); vul(g, kleur, LIJN, 1.5); ell(g, x, y, r * .62, r * .67); vul(g, null, 'rgba(255,255,255,.55)', 1);
  if (teken) { lijn(g, x, y - r * .5, x, y + r * .5, '#fff', 1.3); lijn(g, x - r * .5, y, x + r * .5, y, '#fff', 1.3); } else { ell(g, x, y, 1.4, 1.4); vul(g, '#e6c230', null); }
}
function lantaarn(g, x, y) { lijn(g, x, y - 7, x, y - 3, LIJN, 1.3); rr(g, x - 2.6, y - 3.5, 5.2, 7, 1.2); vul(g, '#ffd866', LIJN, 1.3); poly(g, [x - 3.6, y - 3.5, x, y - 6.5, x + 3.6, y - 3.5]); vul(g, '#3a3f48', LIJN, 1); }
function gloed(g, x, y, s, kleur, alfa) { const gl = g.createRadialGradient(x, y, 0, x, y, s); gl.addColorStop(0, kleur.replace('A', String(alfa))); gl.addColorStop(1, kleur.replace('A', '0')); g.fillStyle = gl; g.fillRect(x - s, y - s, s * 2, s * 2); }
function vaandel(g, x, y, w, h, kleur, rand, golf) {
  g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(x + w / 2 + (golf || 0), y + h - 4); g.lineTo(x + (golf || 0) * .6, y + h); g.lineTo(x - w / 2 + (golf || 0), y + h - 4); g.closePath(); vul(g, kleur, LIJN, 1.5);
  if (rand) { g.strokeStyle = rand; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x - w / 2 + 1.6, y + 1.5); g.lineTo(x - w / 2 + 1.6 + (golf || 0) * .8, y + h - 5); g.moveTo(x + w / 2 - 1.6, y + 1.5); g.lineTo(x + w / 2 - 1.6 + (golf || 0) * .8, y + h - 5); g.stroke(); }
}

const TORENKUNST = {
  /* ---------------- boogtoren ---------------- */
  boog(g, n, laag) {
    const h = 34 + n * 10, top = 12 - h, steen = ['#d9d0bc', '#dcd6c8', '#cdd2d8'][n];
    if (laag === 0) {
      ton(g, -27, 13, .9); for (const [dx, dy] of [[-3, -22], [0, -24], [3, -21]]) { lijn(g, -27 + dx * .4, 2, -27 + dx, dy + 12, '#7a4a22', 1.1); poly(g, [-27 + dx - 1.6, dy + 14, -27 + dx, dy + 10, -27 + dx + 1.6, dy + 14]); vul(g, '#e2473d', LIJN, .7); }
      if (n >= 1) { lijn(g, 27, 13, 27, -1, '#7a4a22', 2); ell(g, 27, -3, 7, 7.6); vul(g, '#f4ecd8', LIJN, 1.5); ell(g, 27, -3, 4.6, 5); vul(g, '#e2473d', null); ell(g, 27, -3, 2.2, 2.4); vul(g, '#f4ecd8', null); lijn(g, 22, -6, 27, -3, '#7a4a22', 1.2); }
      rr(g, -22, 6, 44, 8, 2.5); vul(g, '#a9a294', LIJN, 2); for (let i = -18; i < 20; i += 9) lijn(g, i, 7, i, 13, 'rgba(60,45,30,.5)', 1);
      muur(g, -19, 19, top, 8, 4, steen, 11 + n);
      for (const [x, y] of n >= 1 ? [[-9, top + 16], [9, top + 24]] : [[-8, top + 14]]) { rr(g, x - 1.4, y - 5, 2.8, 10, 1.2); vul(g, '#2b2f3a', LIJN, 1); }
      if (n >= 1) raam(g, 6, top + 10, 6, 9);
      if (n >= 2) { raam(g, -7, top + 30, 6, 9); rr(g, -17, top + 40, 34, 3, 1); vul(g, '#b9864c', LIJN, 1.2); }
      deur(g, 0, 12, 11, 15);
      rr(g, -8, 11, 16, 3, 1); vul(g, '#bdb6a8', LIJN, 1.3);
      klimop(g, -15, 9, h * .7, 5 + n); if (n >= 1) klimop(g, 16, 9, h * .45, 9);
      for (const d of [-13, 0, 13]) { lijn(g, d, top + 10, d * 1.55, top, LIJN, 3.4); lijn(g, d, top + 10, d * 1.55, top, '#8a5a33', 1.8); }
      hout(g, -26, top - 4, 52, 6, '#8a5a33');
      for (const d of [-24, -8, 8, 24]) lijn(g, d, top - 4, d, top - 13, '#7a4a22', 2.4);
    } else {
      hout(g, -27, top - 13, 54, 11, '#b07a44', true);
      for (const d of [-22, -11, 0, 11, 22]) { ell(g, d, top - 10.5, .8, .8); vul(g, '#3a2a18', null); ell(g, d, top - 4.5, .8, .8); vul(g, '#3a2a18', null); }
      rr(g, -28.5, top - 15, 57, 3.4, 1.5); vul(g, '#c48a50', LIJN, 1.5);
      if (n >= 2) { schildje(g, -17, top - 7, 4.6, '#3f5aa8'); schildje(g, 17, top - 7, 4.6, '#cf4034', true); }
      if (n >= 1) {
        vaandel(g, 0, top - 2, 12, 20 + n * 4, n >= 2 ? '#3f5aa8' : ORANJE, n >= 2 ? '#e6c230' : null);
        g.save(); g.translate(0, top + 7 + n * 2); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.beginPath(); g.arc(-1.2, 0, 3.6, -1.2, 1.2); g.stroke(); lijn(g, -3, 0, 3.4, 0, '#fff', 1); g.restore();
        for (const d of [-23, 23]) { lijn(g, d, top - 14, d, top - 32, LIJN, 3.4); lijn(g, d, top - 14, d, top - 32, '#8a5a33', 1.8); }
        const yb = top - 30, yt = top - 56 - n * 5;
        dak(g, [-31, yb, -3, yt, 3, yt, 31, yb], n >= 2 ? '#3f5aa8' : '#b5443a');
        rr(g, -32, yb - 1.5, 64, 3.6, 1.6); vul(g, n >= 2 ? '#2c4486' : '#8a2f28', LIJN, 1.4);
        if (n >= 2) { dak(g, [-8, yb - 5, 0, yb - 16, 8, yb - 5], '#34509c'); raam(g, 0, yb - 6.5, 5, 6); lijn(g, 0, yt, 0, yt - 9, LIJN, 2); ell(g, 0, yt - 10, 2.6, 2.6); vul(g, '#e6c230', LIJN, 1.2); }
        lantaarn(g, 27, yb + 9);
      }
    }
  },
  /* ---------------- magiërstoren ---------------- */
  magie(g, n, laag) {
    const h = 46 + n * 10, top = 12 - h, steen = ['#a59adb', '#9a90d6', '#8f88d8'][n], goud = '#e6c230';
    if (laag === 0) {
      if (n >= 2) { g.strokeStyle = 'rgba(150,230,255,.55)'; g.lineWidth = 1.6; ell(g, 0, 12, 31, 12); g.stroke(); ell(g, 0, 12, 25, 9.5); g.stroke(); }
      for (const [bx, by, bw, kl] of [[20, 12, 12, '#cf4034'], [21, 8.5, 10, '#3f8a5a'], [20, 5.5, 11, '#e6c230']]) { rr(g, bx - bw / 2, by - 3, bw, 3.4, .8); vul(g, kl, LIJN, 1.2); g.fillStyle = '#f4ecd8'; g.fillRect(bx - bw / 2 + 1, by - 2.2, 1.5, 1.8); }
      g.beginPath(); g.moveTo(-23, 13); g.lineTo(-25, 6); g.quadraticCurveTo(-22, 2, -22, -1); g.lineTo(-20, -1); g.quadraticCurveTo(-20, 2, -17, 6); g.lineTo(-19, 13); g.closePath(); vul(g, '#7ad6a0', LIJN, 1.3); rr(g, -22.6, -3.4, 3.2, 2.6, .8); vul(g, '#b9864c', LIJN, 1);
      rr(g, -17, 6, 34, 8, 2.5); vul(g, '#7c72b8', LIJN, 2);
      muur(g, -14, 14, top, 8, 4, steen, 31 + n);
      g.save(); poly(g, [-14, 8, -10, top, 10, top, 14, 8]); g.clip(); g.strokeStyle = 'rgba(60,40,120,.3)'; g.lineWidth = 5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-16, 2 - i * 20); g.lineTo(16, -10 - i * 20); g.stroke(); } g.restore();
      for (let i = 0; i < 2 + n; i++) raam(g, i % 2 ? 4 : -4, 2 - 8 - i * 15, 5.4, 8.5);
      if (n >= 1) for (const f of [.34, .68]) { rr(g, -13.5 + f * 3, 8 - h * f, 27 - f * 6, 2.6, 1); vul(g, goud, LIJN, 1.1); }
      deur(g, 0, 12, 9, 13, '#5a3f8a'); poly(g, [0, 2.4, .9, 4.6, 3.2, 4.6, 1.4, 6, 2, 8.2, 0, 6.9, -2, 8.2, -1.4, 6, -3.2, 4.6, -.9, 4.6]); g.fillStyle = goud; g.fill();
      for (const z of n >= 2 ? [1, -1] : n >= 1 ? [1] : []) {
        const tx = z * 15, ty = 8 - h * (z > 0 ? .55 : .36);
        poly(g, [tx - 5, ty + 9, tx - 5, ty - 5, tx + 5, ty - 5, tx + 5, ty + 9, tx, ty + 14]); vul(g, steen, LIJN, 1.7);
        dak(g, [tx - 7, ty - 5, tx, ty - 19, tx + 7, ty - 5], '#3d4fa3'); raam(g, tx, ty + 2, 4.2, 6.5);
      }
      const kt = top - 20 - n * 5;
      muur(g, -8, 8, kt, top + 1, 1, steen, 41 + n); raam(g, 0, top - 9, 4.6, 7, n < 1);
      dak(g, [-12, kt, 0, kt - 26 - n * 7, 12, kt], '#3d4fa3');
      rr(g, -13, kt - 1.4, 26, 3.4, 1.5); vul(g, n >= 1 ? goud : '#2f3f8a', LIJN, 1.3);
      for (const [sx, sy] of [[-4, kt - 6], [3, kt - 12], [-1, kt - 17]]) { ell(g, sx, sy, 1, 1); g.fillStyle = '#fff6b0'; g.fill(); }
      const fy = kt - 26 - n * 7; lijn(g, 0, fy, 0, fy - 7, LIJN, 1.8); g.beginPath(); g.arc(0, fy - 11, 4, .6, TAU - .6); vul(g, null, goud, 2.2);
      hout(g, -19, top - 1, 38, 5, '#7468b4');
      vaandel(g, -11, top + 4, 8, 16, '#33429a', n >= 1 ? goud : null); ell(g, -11, top + 11, 1.6, 1.6); vul(g, '#fff6b0', null);
    } else {
      rr(g, -20, top - 9, 40, 3, 1.4); vul(g, n >= 2 ? goud : '#b7aee8', LIJN, 1.4);
      for (let d = -17; d <= 17; d += 6.8) { rr(g, d - 1.7, top - 6.5, 3.4, 7, 1.2); vul(g, '#9a90d6', LIJN, 1.2); }
      rr(g, -20.5, top, 41, 4, 1.6); vul(g, '#857bc8', LIJN, 1.5);
      for (const d of [-20, 20]) { rr(g, d - 2.4, top - 12, 4.8, 15, 1.4); vul(g, '#857bc8', LIJN, 1.4); ell(g, d, top - 13.5, 2.6, 2.6); vul(g, n >= 1 ? '#8fe9ff' : '#b7aee8', LIJN, 1.2); }
    }
  },
  /* ---------------- mortier ---------------- */
  mortier(g, n, laag) {
    const zak = (x, y, w, rot) => { g.save(); g.translate(x, y); g.rotate(rot || 0); rr(g, -w / 2, -3.6, w, 7.2, 3.4); vul(g, '#d8c49a', LIJN, 1.6); lijn(g, -w / 2 + 2.5, 0, w / 2 - 2.5, 0, 'rgba(90,70,40,.5)', .9); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-w / 2 + 2, -2.8, w - 4, 1.3); g.restore(); };
    if (laag === 0) {
      ell(g, 0, 7, 29, 12.5); vul(g, '#a79f90', LIJN, 2);
      for (let k = 0; k < 11; k++) { const a = k / 11 * TAU; ell(g, Math.cos(a) * 25.5, 7 + Math.sin(a) * 10.5, 5.2, 3.4); vul(g, ['#c9c1b2', '#b5ad9d', '#d6cfc0'][k % 3], LIJN, 1.3); }
      ell(g, 0, 6.5, 20, 8); vul(g, '#9a6c3c', LIJN, 1.6); g.save(); ell(g, 0, 6.5, 20, 8); g.clip(); for (let i = -18; i < 20; i += 5) lijn(g, i, -3, i, 16, 'rgba(50,30,10,.4)', .9); g.restore();
      if (n >= 1) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + .2; ell(g, Math.cos(a) * 19, 6.5 + Math.sin(a) * 7.4, 1.1, 1.1); vul(g, '#3a3f48', null); }
      zak(-17, -4, 14, -.25); zak(-4, -8, 14, .05); zak(10, -7, 14, .2); zak(21, -2, 12, .5); zak(-10, -11.5, 13, -.1); if (n >= 1) { zak(4, -13.5, 13, .12); zak(-22, 1, 11, -.7); }
      ton(g, -25, 4, .95); if (n >= 1) ton(g, -31, 9, .8); ell(g, -25, -8.4, 2, .8); vul(g, '#2f3138', null);
      const ballen = n === 0 ? [[24, 12], [30, 12], [27, 7.5]] : n === 1 ? [[22, 12], [28, 12], [34, 12], [25, 7.5], [31, 7.5], [28, 3]] : [[20, 13], [26, 13], [32, 13], [38, 13], [23, 8.5], [29, 8.5], [35, 8.5], [26, 4], [32, 4], [29, -.5]];
      for (const [bx, by] of ballen) { ell(g, bx, by, 3.3, 3.3); vul(g, '#2f3138', LIJN, 1.2); ell(g, bx - 1, by - 1.1, 1, .8); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill(); }
      poly(g, [14, 15, 13, 9, 20, 9, 19, 15]); vul(g, '#7a8894', LIJN, 1.3); g.beginPath(); g.arc(16.5, 9, 3.6, Math.PI, 0); vul(g, null, LIJN, 1.1); ell(g, 16.5, 9.6, 3, 1); vul(g, '#5aa9c9', null);
      if (n >= 2) { lijn(g, 24, -4, 24, -34, LIJN, 2.4); lijn(g, 24, -4, 24, -34, '#8a5a33', 1.2); lantaarn(g, 31, -18); lijn(g, 24, -24, 31, -24, LIJN, 1.6); }
    } else {
      zak(-12, 16, 14, .08); zak(3, 17.5, 14, -.05); zak(17, 15, 13, -.3);
      if (n >= 2) { g.beginPath(); g.moveTo(-9, 12); g.lineTo(-9, 1); g.quadraticCurveTo(0, -4, 9, 1); g.lineTo(9, 12); g.quadraticCurveTo(0, 16, -9, 12); g.closePath(); vul(g, '#5d6470', LIJN, 1.8); g.strokeStyle = '#e6c230'; g.lineWidth = 1.3; g.stroke(); for (const [rx, ry] of [[-6, 3], [6, 3], [-6, 10], [6, 10]]) { ell(g, rx, ry, 1, 1); vul(g, '#e6c230', null); } poly(g, [0, 3, 3, 7, 0, 11, -3, 7]); vul(g, '#e6c230', LIJN, .8); }
    }
  },
  /* ---------------- kazerne ---------------- */
  kazerne(g, n, laag) {
    const b = 21 + n * 2, h = 26 + n * 7, top = 12 - h;
    if (laag === 1) {
      lijn(g, b + 4, 13, b + 4, -9, LIJN, 2.6); lijn(g, b + 4, 13, b + 4, -9, '#8a5a33', 1.3); lijn(g, b + 9, 13, b + 9, -6, LIJN, 2.6); lijn(g, b + 9, 13, b + 9, -6, '#8a5a33', 1.3);
      for (const [sx, sy] of [[b + 4, -9], [b + 9, -6]]) { poly(g, [sx - 2.2, sy, sx, sy - 6.5, sx + 2.2, sy]); vul(g, '#dfe6ee', LIJN, 1.1); }
      hout(g, b + 1, 6, 12, 2.6, '#8a5a33'); schildje(g, b + 6.5, 10.5, 4.4, n >= 2 ? '#e6c230' : n >= 1 ? '#3f5aa8' : '#cf4034', true);
      return;
    }
    lijn(g, -b - 8, 13, -b - 8, -6, LIJN, 2.6); lijn(g, -b - 8, 13, -b - 8, -6, '#8a5a33', 1.3); lijn(g, -b - 14, -2, -b - 2, -2, LIJN, 2.6); lijn(g, -b - 14, -2, -b - 2, -2, '#8a5a33', 1.3);
    rr(g, -b - 12, -3, 8, 11, 3); vul(g, '#e6c66a', LIJN, 1.5); ell(g, -b - 8, -8, 4, 4); vul(g, '#e6c66a', LIJN, 1.5); for (const d of [-1, 2.5, 6]) lijn(g, -b - 12, d, -b - 4, d, 'rgba(120,90,30,.55)', .8); ell(g, -b - 8, 2, 2.2, 2.2); vul(g, '#e2473d', LIJN, .8);
    if (n >= 2) {
      muur(g, -b, b, top + 4, 12, 0, '#d0c8b6', 71);
      for (let d = -b; d < b; d += 9) { rr(g, d, top - 3, 6, 8, 1); vul(g, '#dbd4c4', LIJN, 1.6); }
      rr(g, -b - 1.5, top + 3, b * 2 + 3, 3.6, 1.2); vul(g, '#b8b0a0', LIJN, 1.5);
      muur(g, b - 9, b + 9, top - 12, 12, 0, '#d6cfc0', 77); dak(g, [b - 12, top - 12, b, top - 36, b + 12, top - 12], '#3f5aa8'); rr(g, b - 2, top + 4, 4, 9, 2); vul(g, '#2b2f3a', LIJN, 1); raam(g, b, top + 24, 5, 7);
      g.beginPath(); g.moveTo(-8, 12); g.lineTo(-8, -6); g.arc(0, -6, 8, Math.PI, 0); g.lineTo(8, 12); g.closePath(); vul(g, '#2b2f3a', LIJN, 2);
      g.strokeStyle = '#7a8894'; g.lineWidth = 1.3; g.beginPath(); for (let d = -5; d <= 5; d += 3.4) { g.moveTo(d, 12); g.lineTo(d, -12); } for (let d = -8; d < 12; d += 5) { g.moveTo(-7, d); g.lineTo(7, d); } g.stroke();
      for (const d of [-15, -b + 5]) raam(g, d, -8, 5.4, 8);
      vaandel(g, -12, top + 9, 9, 17, '#e6c230', '#8a6a12'); lijn(g, -12, top + 13, -12, top + 21, '#8a6a12', 1.2); lijn(g, -15, top + 16, -9, top + 16, '#8a6a12', 1.2);
      for (const d of [-12, 12]) { lijn(g, d, 2, d, -4, LIJN, 2.4); lijn(g, d, 2, d, -4, '#8a5a33', 1.1); }
      klimop(g, -b + 3, 11, 24, 21);
    } else {
      rr(g, -b - 1, 5, b * 2 + 2, 9, 2); vul(g, '#a9a294', LIJN, 2); for (let d = -b + 6; d < b; d += 8) lijn(g, d, 6, d, 13, 'rgba(60,45,30,.5)', 1);
      rr(g, -b, top + (n ? 13 : 0), b * 2, h - 7 - (n ? 13 : 0), 2); vul(g, '#f2e8cf', LIJN, 2);
      if (n >= 1) { rr(g, -b - 3, top, b * 2 + 6, 15, 2); vul(g, '#f6eeda', LIJN, 2); for (let d = -b; d <= b; d += 7) { rr(g, d - 1.5, top + 13.5, 3, 3.6, .8); vul(g, '#7a4a22', LIJN, 1); } }
      g.fillStyle = 'rgba(90,70,50,.16)'; g.fillRect(4, top + 1, b - 5, h - 9);
      const balk = (x1, y1, x2, y2) => { lijn(g, x1, y1, x2, y2, LIJN, 3.6); lijn(g, x1, y1, x2, y2, '#8a5a33', 2); };
      const y0 = n ? top + 15 : top + 1;
      for (const d of [-b + 1.5, b - 1.5, -b / 2.6, b / 2.6]) balk(d, y0, d, 5);
      balk(-b + 2, (y0 + 5) / 2, b - 2, (y0 + 5) / 2); balk(-b + 2, 5, -b / 2.6, (y0 + 5) / 2); balk(b - 2, 5, b / 2.6, (y0 + 5) / 2);
      if (n >= 1) { for (const d of [-b - 1.5, b + 1.5, 0]) balk(d, top + 1, d, top + 14); balk(-b - 2, top + 1, 0, top + 14); balk(b + 2, top + 1, 0, top + 14); raam(g, -b / 2 - 2, top + 9, 5.4, 7.5); raam(g, b / 2 + 2, top + 9, 5.4, 7.5); }
      deur(g, 0, 12, 12, 17);
      poly(g, [-9, -6, 0, -11, 9, -6]); vul(g, n ? '#34509c' : '#9c3a30', LIJN, 1.5);
      for (const d of [-b + 8.5, b - 8.5]) { raam(g, d, 0, 6, 8.5); rr(g, d - 5, 5, 10, 2.8, 1); vul(g, '#8a5a33', LIJN, 1); for (let k = -3; k <= 3; k += 3) { ell(g, d + k, 4.2, 1.4, 1.4); g.fillStyle = ['#e2473d', '#ffd84a', '#ff8fb0'][(k + 3) / 3]; g.fill(); } }
      if (n >= 1) { schildje(g, -b + 3, top + 21, 3.6, '#3f5aa8'); lantaarn(g, 10, -3); }
      klimop(g, b - 3, 11, 18 + n * 6, 15);
    }
    if (n < 2) {
      const yt = top - 19 - n * 3, kl = n ? '#3f5aa8' : '#b5443a', bb = b + (n ? 3 : 0);
      rr(g, bb - 13, yt + 2, 7, 15, 1); vul(g, '#b9b0a0', LIJN, 1.6); rr(g, bb - 14.5, yt, 10, 3.6, 1); vul(g, '#8d877a', LIJN, 1.3);
      dak(g, [-bb - 6, top + 3, -bb + 8, yt, bb - 8, yt, bb + 6, top + 3], kl);
      rr(g, -bb - 7, top + 1.5, bb * 2 + 14, 3.6, 1.6); vul(g, n ? '#2c4486' : '#8a2f28', LIJN, 1.4);
      rr(g, -bb + 7, yt - 1.6, bb * 2 - 14, 3.2, 1.5); vul(g, n ? '#2c4486' : '#8a2f28', LIJN, 1.3);
      if (n >= 1) { dak(g, [-7, top - 2, 0, top - 12, 7, top - 2], '#34509c'); raam(g, 0, top - 3.5, 4.6, 5.5); }
    }
  }
};

/* ---------- lagen bewaren en samen met de levende delen tekenen ---------- */
const torenCache = {};
function torenLaag(soort, niv, laag) {
  const sleutel = soort + niv + laag;
  if (!torenCache[sleutel]) {
    const M = 4, c = document.createElement('canvas'); c.width = 160 * M; c.height = 190 * M;
    const g = c.getContext('2d'); g.scale(M, M); g.translate(80, 150);
    TORENKUNST[soort](g, niv, laag); torenCache[sleutel] = c;
  }
  return torenCache[sleutel];
}
const KRISTAL = ['#8fe9ff', '#7fd0ff', '#8fa8ff', '#b08fff', '#e79aff', '#fff0a0'];

/* ---------- bemanning als gerenderde figuur (sprites.js); de getekende poppetjes blijven de terugval ---------- */
const VOLK_SPOREN = { boog: ['boogTempo', 'boogCrit'], magie: ['magTempo', 'magVloek'], mortier: ['morTempo', 'morBrand'] };
const VOLK_OP = { boog: 5, magie: 5 };      // zoveel veldpunten hoger staat de gerenderde figuur, zodat hij boven de borstwering uitkomt
/* plek van het kristal boven de staf van de magiër per beeld, in veldpunten vanaf de voeten bij kijkrichting rechts (gemeten met render/staftop.mjs) */
const STAFTOP = {rust:[[9,-26.4],[9.1,-26.5],[9,-26.4],[8.9,-26.3]],aanval:[[9,-26.4],[5.6,-26.7],[1.5,-32.1],[1,-32.8],[17,-22.1],[15.3,-23.2],[15,-23.5],[11.4,-25.6],[9,-26.4]]};
function torenvolkTrap(t, niv) {      // uiterlijke trap 0, 1 of 2: de twee sporen van de bemanning plus het bouwniveau van de toren
  const sp = VOLK_SPOREN[t.soort], p = trap(sp[0]) + trap(sp[1]) + Math.min(2, niv == null ? t.niv : niv);
  return p >= 6 ? 2 : p >= 2 ? 1 : 0;
}
function torenvolkSprite(t, niv, spec) {      // het sheet van de hoofdfiguur op de toren; de specialisatie heeft een eigen figuur
  const s = spec === undefined ? t.spec : spec, soort = t.soort === 'boog' ? 'schutter-' : t.soort === 'magie' ? 'magier-' : 'kanonnier-';
  const eigen = { boog: { a: 'scherp', b: 'kruis' }, magie: { a: 'storm', b: 'vries' }, mortier: { a: 'bombarde', b: 'vuurpot' } }[t.soort];
  return 'toren-' + soort + (s ? eigen[s] : torenvolkTrap(t, niv));
}
function torenvolkVoorladen(t) {      // de sheets van het volgende bouwniveau alvast laden, zodat een upgrade niet even de getekende poppetjes toont
  spriteBeeld('soldaat-boer');
  if (t.spec) return;
  if (t.soort === 'kazerne') { if (t.niv >= 2) { spriteBeeld(soldaatSprite({ spec: 'a' })); spriteBeeld(soldaatSprite({ spec: 'b' })); } return; }
  if (t.niv < 2) spriteBeeld(torenvolkSprite(t, t.niv + 1)); else { spriteBeeld(torenvolkSprite(t, 2, 'a')); spriteBeeld(torenvolkSprite(t, 2, 'b')); }
}
/* torenHaalUit: door stapToren (spel.js) aangeroepen zodra er een doel is en het schot bijna valt. Start de animatie van de bemanning zo dat het raakbeeld
   op het schot valt (zoals heldSlag). Geeft false als er geen gerenderde figuren zijn: dan valt het schot meteen, zoals vroeger. */
function torenHaalUit(t, doel, tempo, nu) {
  if (typeof spriteRaak !== 'function') return false;
  const raak = spriteRaak(torenvolkSprite(t), 'aanval'); if (!raak) return false;
  t.aanloop = Math.min(raak, tempo * .6);
  if (t.cd <= 0) t.cd = t.aanloop;      // eerste schot op een nieuw doel: ook dan eerst uithalen
  t.haalUit = true; t.hoek = Math.atan2(doel.y - (t.plek.y - 40), doel.x - t.plek.x);
  const n = t.soort === 'boog' ? (TORENVOLK.boog[torenStand(t)] || [0]).length : 1;      // de schutters schieten om de beurt
  if (n > 1) { t.schotVorig = t.schotT; t.wie = ((t.wie || 0) + 1) % n; }
  t.schotT = nu + t.cd - raak; (t.volkT = t.volkT || [])[(t.wie || 0) % n] = t.schotT;
  return true;
}
function torenvolkBeeld(id, start, tijd, fase) {      // welke animatie speelt en hoe ver die is
  const sinds = start == null ? -1 : tijd - start;
  return sinds >= 0 && sinds < spriteDuur(id, 'aanval') + .45 ? ['aanval', sinds] : ['rust', tijd + (fase || 0)];
}
function tekenTorenvolk(g, id, x, y, kijk, start, tijd) {      // false = beeld nog niet geladen
  if (typeof tekenSprite !== 'function') return false;
  const b = torenvolkBeeld(id, start, tijd, x * .17);
  return tekenSprite(g, id, b[0], b[1], x, y, kijk, 1);
}
function stafTop(id, start, tijd, kijk) {      // waar het kristal hoort als de gerenderde magiër getekend is (ten opzichte van zijn voeten), anders null
  if (typeof spriteBeeld !== 'function' || !spriteBeeld(id)) return null;
  const b = torenvolkBeeld(id, start, tijd, 0), a = spriteInfo(id).anim[b[0]], rij = STAFTOP[b[0]];
  let i = Math.floor(b[1] * a[2] + 1e-6); i = b[0] === 'aanval' ? Math.max(0, Math.min(a[1] - 1, i)) : ((i % a[1]) + a[1]) % a[1];
  const p = rij[Math.min(i, rij.length - 1)];
  return [kijk * p[0], p[1]];
}

/* ---------- gerenderde gebouwen (render/figuren/torens3d.js) ----------
   Elk sheet gebouw-<soort>-<stand> heeft een beeld 'achter' en een beeld 'voor' (borstwering); de bemanning staat daartussen. Het anker is het midden van de voet,
   GEBOUWVOET veldpunten onder t.plek.y. Het manifest geeft ankerpunten (punt: vlag, vlam, rook, gloei, loop) in veldpunten vanaf dat anker.
   Is een stand nog niet geladen, dan toont het spel de vorige stand; is er niets geladen, dan de getekende toren. */
const GEBOUWVOET = 0;      // het midden van de voet staat op het midden van de bouwplaats
/* voeten van de bemanning per gebouw, in veldpunten vanaf het anker. De eerste is de hoofdfiguur; bij de mortier is dat de kanonnier en de tweede de lader. */
const TORENVOLK = {
  boog: { 0: [[0, -31]], 1: [[0, -38]], 2: [[10, -45.5], [-10, -45]], a: [[10, -51], [-10, -50.5]], b: [[8, -52.5], [-8, -52]], a5: [[0, -53], [-13.2, -56.5], [13.2, -56.5]], b5: [[0, -53], [-10.5, -57.5], [10.5, -57.5]] },
  magie: { 0: [[0, -33]], 1: [[-1.5, -39.5]], 2: [[-3.3, -46.3]], a: [[-3, -48]], b: [[-3, -48]], a5: [[-2.7, -50.5]], b5: [[-2.7, -50.5]] },
  mortier: { 0: [[-22.8, 9], [22.4, 9.5]], 1: [[-22.8, 9], [22.4, 9.5]], 2: [[-22.8, 9], [22.4, 9.5]], a: [[-22.8, 9], [22.4, 9.5]], b: [[-22.8, 9], [22.4, 9.5]], a5: [[-22.8, 9], [22.4, 9.5]], b5: [[-22.8, 9], [22.4, 9.5]] },
  kazerne: {}
};
const LOOPLENGTE = { 0: 20, 1: 23, 2: 25, a: 28, b: 30, a5: 31, b5: 33 }, LOOPRICHTING = [.46, -.58];      // van het draaipunt tot de mond van de mortier, en de richting ervan op het veld
/* kleuren per soort en pad: vlag, ademende gloed */
const GEBOUWSTIJL = {
  boog: { vlag: 'groen', a: ['zilver', '#ffe9a0'], a5: ['groen', '#ffe9a0'], b: ['blauw', '#aee6ff'], b5: ['blauw', '#aee6ff'] }, magie: { vlag: 'paars', a: ['paars', '#ffe27a'], a5: ['paars', '#9fc8ff'], b: ['blauw', '#bfefff'], b5: ['blauw', '#bfefff'] },
  mortier: { vlag: 'rood', b: ['rood', '#ff9a3a'], b5: ['rood', '#ff8a2a'] }, kazerne: { vlag: 'oranje', a: ['wit', '#ffe9a0'], a5: ['wit', '#ffe9a0'], b: ['rood', '#ff9a3a'], b5: ['rood', '#ff9a3a'] }
};
/* waar de gekochte upgrades staan: [onderdeel in het sheet deel-<soort>, spoor, x, y, achter het volk?] */
const DEELPLEK = {
  boog: [['bereik', 'boogBereik', 28, -5, 1], ['schade', 'boogSchade', -23, 9], ['crit', 'boogCrit', 23, 10]],
  magie: [['tempo', 'magTempo', -22, 10], ['bereik', 'magBereik', 22, 10], ['vloek', 'magVloek', -11, 14]],
  mortier: [['brand', 'morBrand', -31, -3, 1], ['schade', 'morSchade', -7, 13], ['straal', 'morStraal', 8, 13]],
  kazerne: [['oproep', 'kazOproep', -31, -3, 1], ['schade', 'kazSchade', 31, -2, 1], ['hp', 'kazHp', -9, 14], ['harnas', 'kazHarnas', 24, 11]]
};
function torenStand(t, niv, spec) { const s = spec === undefined ? t.spec : spec, n = niv == null ? t.niv : niv; return s ? (n >= 4 ? s + '5' : s) : String(Math.max(0, Math.min(2, n))); }
function gebouwStand(t) {      // de stand die nu getoond kan worden, of null als er geen gerenderd gebouw is
  if (typeof spriteBeeld !== 'function' || typeof tekenSprite !== 'function') return null;
  const stand = torenStand(t), rij = [stand]; if (stand.length > 1) rij.push(stand[0]); if (t.spec) rij.push('2');
  for (let n = Math.min(2, t.niv); n >= 0; n--) if (!rij.includes(String(n))) rij.push(String(n));
  return rij.find((s, i) => { const m = spriteInfo('gebouw-' + t.soort + '-' + s); return m && (i === 0 ? spriteBeeld('gebouw-' + t.soort + '-' + s) : SPRITEBEELD['gebouw-' + t.soort + '-' + s] && spriteBeeld('gebouw-' + t.soort + '-' + s)); }) || null;
}
function gebouwVoorladen(t) {      // de volgende stand alvast laden
  const laad = s => { spriteBeeld('gebouw-' + t.soort + '-' + s); if (t.soort === 'mortier') spriteBeeld('deel-loop-' + s); };
  if (t.cd == null) return; if (t.spec) { if (t.niv < 4) laad(t.spec + '5'); } else if (t.niv < 2) laad(String(t.niv + 1)); else { laad('a'); laad('b'); }
}
/* torenMond(t): waar het schot de toren verlaat, in veldpunten ten opzichte van t.plek (voor spel.js, optioneel) */
function torenMond(t) {
  const st = torenStand(t), kijk = Math.cos(t.hoek || 0) >= 0 ? 1 : -1, v = (TORENVOLK[t.soort][st] || [[0, -40]]), p = v[(t.wie || 0) % v.length];
  if (t.soort === 'mortier') { const m = spriteInfo('gebouw-mortier-' + st), l = (m && m.punt && m.punt.loop[0]) || [2.4, -14]; return [l[0] + kijk * LOOPRICHTING[0] * LOOPLENGTE[st], GEBOUWVOET + l[1] + LOOPRICHTING[1] * LOOPLENGTE[st]]; }
  return t.soort === 'magie' ? [p[0] + kijk * 15, GEBOUWVOET + p[1] - 24] : [p[0] + kijk * 8, GEBOUWVOET + p[1] - 13];
}
function tekenGebouw(g, t, tijd, st) {
  const soort = t.soort, id = 'gebouw-' + soort + '-' + st, punt = spriteInfo(id).punt || {}, ex = t.plek.x, klap = Math.max(0, t.flits || 0), kijk = Math.cos(t.hoek || 0) >= 0 ? 1 : -1, sp = st.length > 1 || st === 'a' || st === 'b' ? st[0] : null, top = st.length > 1;
  const stijl = GEBOUWSTIJL[soort], eigen = stijl[st] || [stijl.vlag], adem = .5 + .5 * Math.sin(tijd * 2.2 + ex), volk = TORENVOLK[soort][st] || [], info = spriteInfo(id), dak = -info.hoog * info.schaal;
  const delen = achter => { for (const [deel, spoor, dx, dy, a] of DEELPLEK[soort]) { const tr = trap(spoor); if (tr < 1 || !!a !== achter) continue; if (!a) { g.fillStyle = 'rgba(20,24,40,.22)'; ell(g, dx + 1, dy, 6.5, 2.6); g.fill(); } tekenSprite(g, 'deel-' + soort, deel, tr >= 5 ? 2 : tr >= 3 ? 1 : 0, dx, dy, 1, .9);
    if (deel === 'brand') { const s = tr >= 5 ? 1.15 : tr >= 3 ? 1 : .85; gloedOp(g, '#ff9a3a', dx, dy - 13 * s, 15 * s, .38 + .1 * Math.sin(tijd * 9)); tekenSprite(g, 'deel-vlam', 'rust', tijd + ex, dx, dy - 9 * s, 1, .72 * s); } } };
  g.save(); g.translate(ex, t.plek.y + (t.cd == null ? 3 : GEBOUWVOET));      // zonder cd: het voorbeeld in de werkplaats, daar moet de voet binnen het kader blijven
  g.fillStyle = 'rgba(16,24,20,.3)'; ell(g, 5, 2, 33, 13.5); g.fill();
  delen(true);
  tekenSprite(g, id, 'achter', 0, 0, 0, 1);
  // rook uit de schoorstenen, vuur en ademende gloed
  (punt.rook || []).forEach(([rx, ry], k) => { for (let i = 0; i < 3; i++) { const f = (tijd * .3 + i / 3 + k * .17) % 1; g.globalAlpha = Math.sin(Math.PI * f) * .38; g.fillStyle = sp === 'b' ? '#6a5a62' : '#d8d4d0'; ell(g, rx + Math.sin(tijd * .9 + i * 2 + k) * 2 + f * 8, ry - f * 24, 2.4 + f * 5.5, 2 + f * 4.6); g.fill(); } g.globalAlpha = 1; });
  if (eigen[1]) for (const [px, py] of punt.gloei || []) gloedOp(g, eigen[1], px, py, (top ? 26 : 17) * (.9 + .2 * adem), .2 + .28 * adem + klap * .3);
  for (const [vx, vy] of punt.vlam || []) { gloedOp(g, '#ff9a3a', vx, vy - 5, 17, .32 + .1 * Math.sin(tijd * 11 + vx)); tekenSprite(g, 'deel-vlam', 'rust', tijd + vx * .1, vx, vy + 1, 1, .85); }
  if (soort === 'boog' || soort === 'magie') {
    const vid = torenvolkSprite(t), wie = (t.wie || 0) % (volk.length || 1), op = volk.map((p, i) => [p, i]).sort((a, b) => a[0][1] - b[0][1]);
    for (const [[px, py], i] of op) {
      const start = t.volkT ? t.volkT[i] : i === wie ? t.schotT : null; g.fillStyle = 'rgba(16,20,40,.3)'; ell(g, px, py + .5, 6, 2.3); g.fill();
      if (!tekenTorenvolk(g, vid, px, py, kijk, start, tijd + i * .37)) poppetje(g, px, py, soort === 'boog' ? { lijf: '#4b8f3f', hoed: 'kap', hoedkleur: '#2f6330', kijk } : { lijf: '#4b5fc2', hoed: 'punt', hoedkleur: '#33429a', kijk, baard: 2 });
    }
  }
  if (soort === 'mortier') {
    const [lx, ly] = punt.loop[0], len = LOOPLENGTE[st], stoot = klap * klap * 7; let k = kijk;
    if (t.cd != null) { const dt = t.loopTijd == null ? 9 : Math.min(.1, Math.max(0, tijd - t.loopTijd)); t.loopTijd = tijd; t.loopKijk = Math.max(-1, Math.min(1, (t.loopKijk == null ? kijk : t.loopKijk) + kijk * dt * 14)); k = t.loopKijk; }      // de loop zwenkt vlot naar de kant van het doel
    if (Math.abs(k) < .4) k = .4 * (k < 0 ? -1 : 1);      // nooit helemaal plat tijdens het zwenken
    g.save(); g.translate(lx, ly); g.scale(k, 1); tekenSprite(g, 'deel-loop-' + st, 'rust', 0, -LOOPRICHTING[0] * stoot, -LOOPRICHTING[1] * stoot, 1);
    const mx = LOOPRICHTING[0] * len, my = LOOPRICHTING[1] * len; if (sp === 'b') gloedOp(g, '#ff8a2a', mx, my, 14, .25 + .2 * adem);
    if (klap > .55) { gloedOp(g, '#ffd070', mx + 3, my - 4, 24 * klap, (klap - .4) * 1.5); }
    g.restore();
  }
  tekenSprite(g, id, 'voor', 0, 0, 0, 1);
  delen(false);
  if (soort === 'mortier') {
    const kid = torenvolkSprite(t), lid = 'toren-lader-' + (torenvolkTrap(t) >= 2 ? 2 : 1), [a, b] = volk, pop = { lijf: '#9a3f33', hoed: 'muts', hoedkleur: '#3a3f48' };
    for (const [w, p, kk] of [[kid, a, 1], [lid, b, -1]]) { g.fillStyle = 'rgba(16,20,40,.3)'; ell(g, p[0], p[1] + .5, 7, 2.6); g.fill(); if (!tekenTorenvolk(g, w, p[0], p[1], kk, t.schotT, tijd)) poppetje(g, p[0], p[1], Object.assign({ kijk: kk }, pop)); }
    if (klap > 0) { const [mx, my] = torenMond(t); for (let i = 0; i < 4; i++) { const u = 1 - klap; g.globalAlpha = klap * .6; g.fillStyle = i % 2 ? '#efe9e0' : '#cfc8c0'; ell(g, mx + kijk * (i * 4 + u * 12), my - GEBOUWVOET - i * 5 - u * 15, 4 + i * 1.6 + u * 7, 3.4 + i * 1.4 + u * 6); g.fill(); } g.globalAlpha = 1; }
  }
  if (soort === 'magie' && volk.length) {      // het kristal boven de staf; kleur en maat volgen Sterkere bezwering, sterretjes de vloek
    const p = stafTop(torenvolkSprite(t), t.schotT, tijd, kijk) || [kijk * 9, -26], cx = volk[0][0] + p[0], cy = volk[0][1] + p[1], kracht = trap('magSchade'), ijs = Math.min(3, trap('magVloek')), kk = sp === 'a' ? '#ffe27a' : sp === 'b' ? '#bfefff' : KRISTAL[kracht];
    gloedOp(g, kk, cx, cy, (13 + kracht * 1.6) * (1 + .1 * Math.sin(tijd * 4 + ex) + klap * 1.3), .6);
    if (!tekenSprite(g, 'deel-kristal', 'k' + kracht, tijd, cx, cy, 1, 1)) { poly(g, [cx, cy - 7, cx + 4.6, cy, cx, cy + 7, cx - 4.6, cy]); vul(g, KRISTAL[kracht], LIJN, 1.4); }
    g.fillStyle = '#fff'; for (let i = 0; i < ijs; i++) { const a = tijd * 2 + i * TAU / ijs, sx = cx + Math.cos(a) * 11, sy = cy + Math.sin(a) * 4.2; poly(g, [sx, sy - 2.6, sx + .8, sy - .8, sx + 2.6, sy, sx + .8, sy + .8, sx, sy + 2.6, sx - .8, sy + .8, sx - 2.6, sy, sx - .8, sy - .8]); g.fill(); }
    if (sp === 'a' && punt.gloei) {      // onweer: korte schichten rond de wolk
      const f = (tijd * (top ? 1.5 : 1) + ex * .13) % 1; if (f < .16) { const [wx, wy] = punt.gloei[0], z = Math.floor(tijd * (top ? 1.5 : 1) + ex * .13) % 2 ? 1 : -1; gloedOp(g, '#fff3a0', wx + z * 8, wy + 8, 20, .7); poly(g, [wx + z * 7, wy + 4, wx + z * 12, wy + 11, wx + z * 9, wy + 12, wx + z * 15, wy + 22, wx + z * 11, wy + 14, wx + z * 13, wy + 13, wx + z * 9, wy + 5]); vul(g, '#fff6a0', '#7a6ab8', .7); }
    }
    if (sp === 'b') { g.fillStyle = '#fff'; for (let i = 0; i < (top ? 9 : 5); i++) { const f = (tijd * .22 + i * .37) % 1, sx = Math.sin(i * 5.1 + tijd * .5) * 27, sy = dak * (1 - f * 1.05); g.globalAlpha = Math.sin(Math.PI * f) * .9; ell(g, sx, sy, 1.1, 1.1); g.fill(); } g.globalAlpha = 1; }
  }
  for (const [vx, vy] of punt.vlag || []) tekenSprite(g, 'deel-vlag-' + eigen[0], 'rust', tijd + ex * .07, vx, vy + 3, 1, soort === 'kazerne' || top ? 1 : .9);
  if (top) for (let i = 0; i < 4; i++) {      // niveau 5: een paar vonkjes die langs het gebouw opstijgen
    const f = (tijd * .28 + i / 4 + ex * .01) % 1, sx = Math.sin(i * 2.6 + ex) * 25 + Math.sin(tijd + i) * 2, sy = dak * (.25 + .7 * f), s = 1.7 * Math.sin(Math.PI * f); if (s < .2) continue; g.fillStyle = eigen[1] || '#ffe27a'; poly(g, [sx, sy - s * 1.9, sx + s * .6, sy - s * .6, sx + s * 1.9, sy, sx + s * .6, sy + s * .6, sx, sy + s * 1.9, sx - s * .6, sy + s * .6, sx - s * 1.9, sy, sx - s * .6, sy - s * .6]); g.fill();
  }
  g.restore();
}

function tekenToren(g, t, tijd) {
  if (typeof spriteBeeld === 'function') {
    const st = gebouwStand(t);
    if (st && (t.soort !== 'mortier' || spriteBeeld('deel-loop-' + st))) { if (t.cd != null) { torenvolkVoorladen(t); gebouwVoorladen(t); } return tekenGebouw(g, t, tijd, st); }
  }
  return tekenTorenVector(g, t, tijd);
}

/* ---------- de getekende toren: terugval als de beelden er (nog) niet zijn ---------- */
function tekenTorenVector(g, t, tijd) {
  const x = t.plek.x, y = t.plek.y, n = Math.min(2, t.niv), sp = t.spec, klap = Math.max(0, t.flits || 0), hoek = t.hoek || 0, kijk = Math.cos(hoek) >= 0 ? 1 : -1;
  const wap = Math.sin(tijd * 5 + x) * 2.4;
  const vlam = (fx, fy, s) => { const f = Math.sin(tijd * 17 + fx) * 1.4; gloed(g, fx, fy - 4, 13 * s, 'rgba(255,190,90,A)', .5); poly(g, [fx - 3 * s, fy, fx, fy - (9 + f) * s, fx + 3 * s, fy]); vul(g, '#ff9a2a', '#c9401a', 1.1); poly(g, [fx - 1.4 * s, fy, fx, fy - (5 + f * .5) * s, fx + 1.4 * s, fy]); g.fillStyle = '#ffe27a'; g.fill(); };
  const licht = (lx, ly) => gloed(g, lx, ly, 11, 'rgba(255,220,120,A)', .32 + Math.sin(tijd * 9 + lx) * .08);
  grondschaduw(g, x, y + 14, 31, 11.5);
  g.drawImage(torenLaag(t.soort, n, 0), x - 80, y - 150, 160, 190);
  const volk = typeof spriteBeeld === 'function'; let kristalPlek = null;
  if (volk) { if (t.cd != null) torenvolkVoorladen(t); else if (t.soort !== 'kazerne') spriteBeeld(torenvolkSprite(t, 0)); }      // het voorbeeld in het bouwmenu laadt alvast de bemanning van een nieuwe toren
  g.save(); g.translate(x, y);
  if (t.soort === 'boog') {
    const top = 12 - (34 + n * 10), scherp = trap('boogSchade'), vlug = trap('boogTempo'), raak_ = trap('boogCrit'), sid = torenvolkSprite(t), wie = t.wie || 0;
    const punt = scherp >= 4 ? '#ffd24a' : scherp >= 2 ? '#ffb07a' : '#dfe6ee';
    for (let i = 0; i < scherp; i++) { const dx = -6 + i * 2.4; lijn(g, -27 + dx * .3, 3, -27 + dx, -13 - (i % 2) * 2, '#7a4a22', 1.1); poly(g, [-27 + dx - 1.7, -12 - (i % 2) * 2, -27 + dx, -17 - (i % 2) * 2, -27 + dx + 1.7, -12 - (i % 2) * 2]); vul(g, punt, LIJN, .7); }
    const boogkleur = ['#7a4a22', '#7a4a22', '#4f3018', '#b9c2cc', '#e6c230', '#ffe27a'][raak_];
    const schutter = (px, kl, nr) => {
      if (tekenTorenvolk(g, sid, px, top - 1 - VOLK_OP.boog, kijk, nr === wie ? t.schotT : t.schotVorig, tijd)) return;
      poppetje(g, px, top - 1, { lijf: kl, hoed: 'kap', hoedkleur: vlug >= 5 ? '#e6c230' : vlug >= 2 ? '#3f9a48' : '#2f6330', kijk, veren: vlug >= 3 ? 2 : vlug >= 1 ? 1 : 0, cape: vlug >= 3 ? ORANJE : null, rand: vlug >= 4 ? '#e6c230' : null });
      g.save(); g.translate(px + kijk * 5, top - 12); g.rotate(hoek);
      if (raak_ >= 5) gloed(g, -2, 0, 14, 'rgba(255,225,120,A)', .55);
      g.beginPath(); g.arc(-2 - klap * 7, 0, 8 + raak_ * .5, -1.25, 1.25); vul(g, null, LIJN, 4); g.beginPath(); g.arc(-2 - klap * 7, 0, 8 + raak_ * .5, -1.25, 1.25); vul(g, null, boogkleur, 2.4);
      if (raak_ >= 1) { g.beginPath(); g.arc(-2 - klap * 7, 0, 8 + raak_ * .5, -.28, .28); vul(g, null, '#cf4034', 2.6); }
      lijn(g, .6 - klap * 7, -7.6 - raak_ * .4, .6 - klap * 7, 7.6 + raak_ * .4, '#efe7d4', .9);
      if (klap < .4) { lijn(g, -3, 0, 7, 0, '#6b4526', 1.2); poly(g, [7, -1.6 - scherp * .2, 10 + scherp * .5, 0, 7, 1.6 + scherp * .2]); vul(g, punt, LIJN, .7); }
      g.restore();
    };
    if (n >= 2) schutter(-10, '#3f7d3a', 1);
    schutter(n >= 2 ? 9 : 0, '#4b8f3f', 0);
  } else if (t.soort === 'magie') {
    const top = 12 - (46 + n * 10), wijs = trap('magTempo');
    if (!tekenTorenvolk(g, torenvolkSprite(t), 0, top + 1 - VOLK_OP.magie, kijk, t.schotT, tijd)) {
      poppetje(g, 0, top + 1, { lijf: wijs >= 4 ? '#6a3fb0' : '#4b5fc2', hoed: 'punt', hoedkleur: wijs >= 5 ? '#e6c230' : '#33429a', kijk, ster: wijs >= 1, baard: wijs >= 2 ? Math.min(3, wijs - 1) : 0, cape: wijs >= 3 ? '#8a3fb0' : null, rand: wijs >= 4 ? '#e6c230' : null });
      lijn(g, kijk * 9, top + 1, kijk * 9, top - 23, LIJN, 3); lijn(g, kijk * 9, top + 1, kijk * 9, top - 23, trap('magVloek') >= 3 ? '#cfe8ff' : '#8a5a33', 1.5);
    }
  } else if (t.soort === 'mortier') {
    const zwaar = trap('morSchade'), breed = trap('morStraal'), vlot = trap('morTempo'), vuur = trap('morBrand');
    if (vuur >= 1) { lijn(g, -34, 13, -34, -8, LIJN, 3); lijn(g, -34, 13, -34, -8, '#6b4526', 1.5); rr(g, -37.5, -11, 7, 4, 1.2); vul(g, '#3a3f48', LIJN, 1.2); vlam(-34, -11, .55 + vuur * .16); }
    const pet = vlot >= 4 ? '#e6c230' : vlot >= 1 ? '#cf4034' : '#3a3f48';
    const kid = torenvolkSprite(t), lid = 'toren-lader-' + (torenvolkTrap(t) >= 2 ? 2 : 1), kKlaar = volk && !!spriteBeeld(kid), lKlaar = volk && !!spriteBeeld(lid);
    if (!kKlaar) {      // terugval: de getekende kanonnier, achter de loop zoals vroeger
      poppetje(g, -19, 12, { lijf: '#9a3f33', hoed: 'muts', hoedkleur: pet, kijk: 1, rand: vlot >= 2 ? '#e6c230' : null, veren: vlot >= 5 ? 1 : 0 });
      lijn(g, -13, 12, -9, -16, LIJN, 3); lijn(g, -13, 12, -9, -16, '#8a5a33', 1.5); ell(g, -8.8, -17.5, 2.8, 3.4); vul(g, '#d8c49a', LIJN, 1.2);
    }
    if (vlot >= 3 && !lKlaar) { poppetje(g, 17, 13, { lijf: '#7a5a8a', hoed: 'muts', hoedkleur: pet, kijk: -1 }); ell(g, 12, 6 + Math.sin(tijd * 3) * .6, 3.2, 3.2); vul(g, '#2f3138', LIJN, 1.2); }
    g.save(); g.translate(2, -1); g.rotate(-.5 + klap * .22); g.translate(0, klap * 6); if (sp === 'a') g.scale(1.28, 1.2);
    const br = 9 + n * 1.6 + zwaar * .55, len = 23 + n * 4 + breed * 1.3, metaal = n >= 1 ? '#5d6470' : '#b98a3a', rand = n >= 1 ? '#444a55' : '#8f6a2a', kelk = 3 + breed * .9;
    rr(g, -br, -len, br * 2, len, 5); vul(g, sp === 'a' ? '#2b2e36' : sp === 'b' ? '#8a3222' : metaal, LIJN, 2);
    if (sp === 'b') gloed(g, 0, -len * .5, br + 12, 'rgba(255,120,40,A)', .45);
    g.beginPath(); g.moveTo(-br - kelk, -len - 4); g.lineTo(br + kelk, -len - 4); g.lineTo(br + 1, -len + 3); g.lineTo(-br - 1, -len + 3); g.closePath(); vul(g, breed >= 4 ? '#e6c230' : rand, LIJN, 1.6);
    ell(g, 0, -len - 4, br + kelk - .4, 3 + breed * .15); vul(g, vuur >= 3 ? '#7a2408' : '#1d1f24', LIJN, 1.5); if (vuur >= 3) gloed(g, 0, -len - 4, 9 + vuur, 'rgba(255,130,40,A)', .5);
    for (let i = 0; i < n + 2 + Math.min(2, zwaar >> 1); i++) { rr(g, -br - 1, -len + 9 + i * 6, br * 2 + 2, 3, 1.4); vul(g, (n >= 2 || zwaar >= 4) ? '#e6c230' : '#3a3f48', LIJN, 1); }
    for (let i = 0; i < 3; i++) { ell(g, -br + 3 + i * (br - 3), -4, 1, 1); vul(g, '#22252b', null); }
    rr(g, -br + 2.5, -len + 4, 3, len - 9, 1.5); g.fillStyle = 'rgba(255,255,255,.26)'; g.fill();
    if (n >= 2 || zwaar >= 5) for (const d of [-1, 1]) { poly(g, [d * (br - 1), -len - 4, d * (br + 5), -len - 9, d * (br + 1), -len]); vul(g, '#e6c230', LIJN, 1.1); }
    g.restore();
    rr(g, -14, 0, 28, 9, 3); vul(g, '#8a5a33', LIJN, 1.8); lijn(g, -12, 4.5, 12, 4.5, 'rgba(50,30,10,.45)', .9);
    for (const d of [-13, 13]) { ell(g, d, 8, 6.5, 6.5); vul(g, '#7a4a22', LIJN, 1.8); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 4; lijn(g, d - Math.cos(a) * 5.4, 8 - Math.sin(a) * 5.4, d + Math.cos(a) * 5.4, 8 + Math.sin(a) * 5.4, '#4a2e14', 1); } ell(g, d, 8, 2, 2); vul(g, '#3a3f48', LIJN, 1); }
    if (kKlaar) { grondschaduw(g, -23, 13.5, 6.5, 2.4); tekenTorenvolk(g, kid, -23, 12.5, 1, t.schotT, tijd); }      // de gerenderde bemanning staat voor het affuit
    if (vlot >= 3 && lKlaar) { grondschaduw(g, 22, 14.5, 6.5, 2.4); tekenTorenvolk(g, lid, 22, 13.5, -1, t.schotT, tijd); }
    if (klap > 0) for (let i = 0; i < 3; i++) { g.globalAlpha = klap * .7; ell(g, 14 + i * 5 + (1 - klap) * 10, -30 - i * 7 - (1 - klap) * 16, 5 + i * 2 + (1 - klap) * 6, 4 + i * 2 + (1 - klap) * 5); g.fillStyle = '#d9d2c8'; g.fill(); g.globalAlpha = 1; }
  }
  g.restore();
  g.drawImage(torenLaag(t.soort, n, 1), x - 80, y - 150, 160, 190);
  g.save(); g.translate(x, y);
  if (t.soort === 'boog') {
    const top = 12 - (34 + n * 10), ver = trap('boogBereik'), mh = 17 + ver * 6, my = top - 13;
    lijn(g, -24, my, -24, my - mh, LIJN, 3); lijn(g, -24, my, -24, my - mh, '#8a5a33', 1.5);
    if (ver >= 3) { poly(g, [-29, my - mh * .62, -19, my - mh * .62, -20.5, my - mh * .62 + 6, -27.5, my - mh * .62 + 6]); vul(g, '#a8703c', LIJN, 1.4); if (ver >= 4) { lijn(g, -24, my - mh * .62 - 2, -17, my - mh * .62 - 6, LIJN, 3); lijn(g, -24, my - mh * .62 - 2, -17, my - mh * .62 - 6, '#e6c230', 1.6); } }
    poly(g, [-24, my - mh, -11, my - mh + 4 + wap, -24, my - mh + 8]); vul(g, n === 0 ? ORANJE : '#3f8fd6', LIJN, 1.4);
    if (ver >= 5) { ell(g, -24, my - mh - 2.5, 2.8, 2.8); vul(g, '#ffe27a', LIJN, 1.1); gloed(g, -24, my - mh - 2.5, 9, 'rgba(255,225,120,A)', .5); }
    else if (ver >= 1) { ell(g, -24, my - mh - 1.5, 1.8, 1.8); vul(g, '#c9ced6', LIJN, 1); }
    if (n >= 1) { const yt = top - 56 - n * 5 - (n >= 2 ? 11 : 0); lijn(g, 0, yt, 0, yt - 14, LIJN, 2); poly(g, [0, yt - 14, 15, yt - 10 + wap, 0, yt - 5]); vul(g, n >= 2 ? '#e6c230' : ORANJE, LIJN, 1.4); licht(27, top - 21); }
  } else if (t.soort === 'magie') {
    const top = 12 - (46 + n * 10), kracht = trap('magSchade'), spits = trap('magBereik'), ijs = trap('magVloek');
    kristalPlek = volk ? stafTop(torenvolkSprite(t), t.schotT, tijd, kijk) : null;      // de gerenderde magiër beweegt zijn staf: het kristal gaat mee
    const cx = kristalPlek ? kristalPlek[0] : kijk * 9, cy = kristalPlek ? top + 1 - VOLK_OP.magie + kristalPlek[1] : top - 27, km = 1 + kracht * .13, puls = 1 + Math.sin(tijd * 4 + x) * .12 + klap * 1.6, kk = KRISTAL[kracht];
    gloed(g, cx, cy, (15 + kracht * 2) * puls, ijs >= 2 ? 'rgba(200,235,255,A)' : 'rgba(160,240,255,A)', .9);
    if (n >= 1 || ijs >= 1) { g.save(); g.translate(cx, cy); g.strokeStyle = ijs >= 1 ? 'rgba(225,245,255,.95)' : 'rgba(190,245,255,.8)'; g.lineWidth = 1.1 + ijs * .12; g.setLineDash([3, 4]); g.lineDashOffset = -tijd * 9; ell(g, 0, 0, 10 + ijs, 4 + ijs * .4); g.stroke(); g.setLineDash([]); g.restore(); }
    poly(g, [cx, cy - 7 * km, cx + 4.6 * km, cy, cx, cy + 7 * km, cx - 4.6 * km, cy]); vul(g, kk, LIJN, 1.4); poly(g, [cx, cy - 5 * km, cx + 2 * km, cy, cx, cy + 1, cx - 2.4 * km, cy - 1]); g.fillStyle = 'rgba(255,255,255,.7)'; g.fill();
    for (let i = 0; i < ijs; i++) { const a = tijd * 2.2 + i * TAU / ijs, sx = cx + Math.cos(a) * (13 + ijs), sy = cy + Math.sin(a) * 5; g.strokeStyle = '#ffffff'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(sx - 2.4, sy); g.lineTo(sx + 2.4, sy); g.moveTo(sx, sy - 2.4); g.lineTo(sx, sy + 2.4); g.moveTo(sx - 1.7, sy - 1.7); g.lineTo(sx + 1.7, sy + 1.7); g.moveTo(sx - 1.7, sy + 1.7); g.lineTo(sx + 1.7, sy - 1.7); g.stroke(); }
    const ty = top - 57 - n * 12;
    for (let i = 0; i < spits; i++) { const a = -Math.PI / 2 + (i - (spits - 1) / 2) * .62, px = Math.cos(a) * 11, py = ty + Math.sin(a) * 11 + Math.sin(tijd * 2 + i) * .8; gloed(g, px, py, 6, 'rgba(160,240,255,A)', .55); poly(g, [px, py - 4.4, px + 2.4, py, px, py + 4.4, px - 2.4, py]); vul(g, '#bff3ff', LIJN, 1); }
    for (let i = 0; i < n + 1; i++) { const a = tijd * 1.5 + i * TAU / (n + 1), ox = Math.cos(a) * 24, oy = top - 12 + Math.sin(a) * 7; gloed(g, ox, oy, 7, 'rgba(210,170,255,A)', .5); poly(g, [ox, oy - 5, ox + 3, oy, ox, oy + 5, ox - 3, oy]); vul(g, '#c9a6ff', LIJN, 1.1); }
    for (let i = 0; i < 2 + n; i++) gloed(g, i % 2 ? 4 : -4, -6 - i * 15, 8, 'rgba(255,225,130,A)', .22 + Math.sin(tijd * 3 + i) * .08);
    if (n >= 2) { g.save(); g.translate(0, 12); g.scale(1, .38); g.rotate(tijd * .7); g.strokeStyle = 'rgba(160,240,255,.85)'; g.lineWidth = 1.6; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); poly(g, [26, -3.5, 30, 0, 26, 3.5, 22, 0]); g.stroke(); } g.restore(); }
  } else if (t.soort === 'mortier') {
    if (n >= 2) { licht(31, -17); poly(g, [24, -34, 37, -30 + wap, 24, -25]); vul(g, '#e6c230', LIJN, 1.3); }
    const zwaar = trap('morSchade'); for (let i = 0; i < zwaar; i++) { const bx = 24 + (i % 3) * 5.4 - (i > 2 ? -2.7 : 0), by = 16.5 + (i > 2 ? -4 : 0); ell(g, bx, by, 3, 3); vul(g, zwaar >= 4 ? '#5a2a20' : '#2f3138', LIJN, 1.1); if (zwaar >= 4) gloed(g, bx, by, 5, 'rgba(255,120,40,A)', .5); }
  } else {
    const b = 21 + n * 2, top = 12 - (26 + n * 7), roep = trap('kazOproep'), harnas = trap('kazHarnas');
    if (n < 2) {
      const bb = b + (n ? 3 : 0), sy = top - 19 - n * 3;
      for (let i = 0; i < 4; i++) { const f = (tijd * .35 + i / 4) % 1; g.globalAlpha = (1 - f) * .55; ell(g, bb - 9.5 + Math.sin(tijd + i * 2) * 3 + f * 7, sy - 3 - f * 26, 3 + f * 6, 2.6 + f * 5); g.fillStyle = '#e9e4da'; g.fill(); } g.globalAlpha = 1;
      lijn(g, -bb + 9, sy, -bb + 9, sy - 22, LIJN, 2.2); poly(g, [-bb + 9, sy - 22, -bb + 26, sy - 18 + wap, -bb + 9, sy - 12]); vul(g, ORANJE, LIJN, 1.5);
      gloed(g, -b + 8.5, 0, 9, 'rgba(255,225,130,A)', .22); gloed(g, b - 8.5, 0, 9, 'rgba(255,225,130,A)', .22); if (n >= 1) licht(10, -1);
    } else {
      vlam(-12, -4, 1); vlam(12, -4, 1);
      lijn(g, b, top - 36, b, top - 50, LIJN, 2); poly(g, [b, top - 50, b + 15, top - 46 + wap, b, top - 41]); vul(g, '#e6c230', LIJN, 1.4);
    }
    if (roep >= 1) {                                     // alarmbel: groeit en wordt goud
      const bx = n < 2 ? 1 : -b + 6, by = n < 2 ? top - 19 - n * 3 - 3 : top - 6, bs = 1 + roep * .14, zwaai = Math.sin(tijd * 3.2) * (.12 + roep * .03);
      lijn(g, bx - 5 * bs, by, bx - 5 * bs, by - 12 * bs, LIJN, 2.6); lijn(g, bx + 5 * bs, by, bx + 5 * bs, by - 12 * bs, LIJN, 2.6); lijn(g, bx - 6.5 * bs, by - 12 * bs, bx + 6.5 * bs, by - 12 * bs, LIJN, 3); lijn(g, bx - 6.5 * bs, by - 12 * bs, bx + 6.5 * bs, by - 12 * bs, '#8a5a33', 1.5);
      g.save(); g.translate(bx, by - 11 * bs); g.rotate(zwaai); g.beginPath(); g.moveTo(-3.6 * bs, 8 * bs); g.quadraticCurveTo(-3.4 * bs, 1, 0, 1); g.quadraticCurveTo(3.4 * bs, 1, 3.6 * bs, 8 * bs); g.closePath(); vul(g, roep >= 5 ? '#ffe27a' : roep >= 3 ? '#e6c230' : '#b98a3a', LIJN, 1.3); ell(g, 0, 8.6 * bs, 1.2, 1.2); vul(g, '#3a2a18', null); g.restore();
    }
    if (harnas >= 1) { const sk = harnas >= 5 ? '#f1c232' : harnas >= 3 ? '#3f5aa8' : harnas >= 2 ? '#c9ced6' : '#9a6c3c'; g.beginPath(); g.moveTo(b + 1, 5); g.lineTo(b + 12, 5); g.lineTo(b + 12, 11); g.quadraticCurveTo(b + 12, 16, b + 6.5, 18); g.quadraticCurveTo(b + 1, 16, b + 1, 11); g.closePath(); vul(g, sk, LIJN, 1.6); if (harnas >= 3) { lijn(g, b + 6.5, 7, b + 6.5, 15.5, '#e6c230', 1.4); lijn(g, b + 3, 10, b + 10, 10, '#e6c230', 1.4); } if (harnas >= 4) { g.strokeStyle = '#e6c230'; g.lineWidth = 1; g.stroke(); } }
  }
  if (sp) {                                              // vierde niveau: de gekozen specialisatie
    if (t.soort === 'boog') {
      const top = 12 - 54, yt = top - 77;
      if (sp === 'a') {
        rr(g, -9, yt - 16, 18, 12, 2); vul(g, '#8a5a33', LIJN, 1.6); dak(g, [-12, yt - 16, 0, yt - 30, 12, yt - 16], '#2f6b3a');
        g.save(); g.translate(0, yt - 11); g.rotate(hoek); rr(g, 0, -1.6, 24, 3.2, 1.4); vul(g, '#3a3f48', LIJN, 1.2); ell(g, 24, 0, 2.6, 2.6); vul(g, '#9fe0ff', LIJN, 1); g.restore();
        vaandel(g, -20, top + 2, 9, 20, '#2f6b3a', '#e6c230'); ell(g, -20, top + 11, 2.6, 2.6); vul(g, null, '#fff', 1); lijn(g, -23, top + 11, -17, top + 11, '#fff', 1); lijn(g, -20, top + 8, -20, top + 14, '#fff', 1);
      } else {
        for (const d of [-17, 17]) { g.save(); g.translate(d, top - 16); g.rotate(hoek); lijn(g, -6, 0, 12, 0, LIJN, 4.4); lijn(g, -6, 0, 12, 0, '#7a4a22', 2.6); g.beginPath(); g.arc(4 - klap * 4, 0, 8, -1.3, 1.3); vul(g, null, LIJN, 4); g.beginPath(); g.arc(4 - klap * 4, 0, 8, -1.3, 1.3); vul(g, null, '#cf4034', 2.2); poly(g, [12, -2, 16, 0, 12, 2]); vul(g, '#dfe6ee', LIJN, .9); g.restore(); }
        vaandel(g, -20, top + 2, 9, 20, '#cf4034', '#e6c230');
      }
    } else if (t.soort === 'magie') {
      const top = 12 - 66, ty = top - 81;
      if (sp === 'a') {
        for (const [cx, cy, cr] of [[-12, ty - 8, 9], [0, ty - 13, 11], [12, ty - 8, 9], [-4, ty - 4, 8], [6, ty - 4, 8]]) { ell(g, cx + Math.sin(tijd + cx) * 1.5, cy, cr, cr * .7); g.fillStyle = 'rgba(70,74,96,.92)'; g.fill(); }
        if ((tijd * 2.2 + x * .1) % 1 < .35) { g.strokeStyle = '#fff6a0'; g.lineWidth = 2.2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-2, ty - 2); g.lineTo(3, ty + 8); g.lineTo(-3, ty + 12); g.lineTo(4, ty + 24); g.stroke(); gloed(g, 0, ty + 10, 22, 'rgba(255,240,150,A)', .5); }
        gloed(g, kristalPlek ? kristalPlek[0] : kijk * 9, kristalPlek ? top + 1 - VOLK_OP.magie + kristalPlek[1] : top - 27, 20, 'rgba(255,235,120,A)', .6);
      } else {
        for (const [ix, ih, rot] of [[-22, 20, -.35], [-15, 14, -.1], [20, 22, .3], [14, 13, .05]]) { g.save(); g.translate(ix, 14); g.rotate(rot); poly(g, [-4, 0, -3, -ih + 5, 0, -ih, 3, -ih + 5, 4, 0]); vul(g, '#bfe8ff', LIJN, 1.5); poly(g, [-3, -1, -2.4, -ih + 5, 0, -ih + 2, 0, -1]); g.fillStyle = '#eefaff'; g.fill(); g.restore(); }
        gloed(g, 0, top - 20, 44, 'rgba(170,225,255,A)', .32);
        g.save(); g.translate(0, ty - 4); g.rotate(tijd * .6); g.strokeStyle = '#eefaff'; g.lineWidth = 1.8; for (let i = 0; i < 3; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.moveTo(6, 0); g.lineTo(8.5, -2.5); g.moveTo(6, 0); g.lineTo(8.5, 2.5); g.moveTo(-6, 0); g.lineTo(-8.5, -2.5); g.moveTo(-6, 0); g.lineTo(-8.5, 2.5); g.stroke(); } g.restore();
      }
    } else if (t.soort === 'mortier') {
      if (sp === 'a') { lijn(g, -30, 13, -30, -30, LIJN, 2.6); lijn(g, -30, 13, -30, -30, '#8a5a33', 1.3); poly(g, [-30, -30, -11, -27 + wap, -30, -15]); vul(g, '#22252b', LIJN, 1.4); ell(g, -23, -23, 3, 2.8); vul(g, '#f4ecd8', null); lijn(g, -27, -19.5, -19, -18.5, '#f4ecd8', 1.3); }
      else { vlam(-33, 6, 1.1); vlam(34, 4, 1); rr(g, -38, 6, 10, 5, 1.5); vul(g, '#3a3f48', LIJN, 1.2); rr(g, 29, 4, 10, 5, 1.5); vul(g, '#3a3f48', LIJN, 1.2); }
    } else {
      const b = 25, top = 12 - 40;
      if (sp === 'a') { gloed(g, 0, top - 4, 34, 'rgba(255,240,170,A)', .4); vaandel(g, 12, top + 9, 9, 17, '#f4f0e4', '#e6c230'); lijn(g, 12, top + 12, 12, top + 21, '#e6c230', 1.6); lijn(g, 8.6, top + 15, 15.4, top + 15, '#e6c230', 1.6); ell(g, 0, top - 12, 5, 5); vul(g, '#ffe27a', LIJN, 1.3); lijn(g, 0, top - 16, 0, top - 8, '#fff', 1.3); lijn(g, -4, top - 12, 4, top - 12, '#fff', 1.3); }
      else { vaandel(g, 12, top + 9, 9, 17, '#b0301f', '#22252b'); for (const d of [-3, 3]) { poly(g, [12 + d - 1.2, top + 17, 12 + d, top + 12, 12 + d + 1.2, top + 17]); vul(g, '#f4ecd8', LIJN, .8); } for (const d of [-b - 5, -b - 11]) { lijn(g, d, 13, d, -10, LIJN, 2.6); lijn(g, d, 13, d, -10, '#8a5a33', 1.3); g.beginPath(); g.moveTo(d, -12); g.quadraticCurveTo(d + 8, -13, d + 7, -4); g.quadraticCurveTo(d + 3, -5, d, -3); g.closePath(); vul(g, '#c9ced6', LIJN, 1.2); } }
    }
  }
  g.restore();
}
