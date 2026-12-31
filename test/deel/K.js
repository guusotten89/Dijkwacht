/* ---------- projectielen en effecten ---------- */
const gloedCache = {};
function gloedBeeld(kleur) {      // zachte lichtvlek, een keer getekend en daarna hergebruikt
  let c = gloedCache[kleur]; if (c) return c;
  c = gloedCache[kleur] = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, kleur); gr.addColorStop(.3, kleur + 'aa'); gr.addColorStop(1, kleur + '00'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return c;
}
function gloedOp(g, kleur, x, y, s, alfa) { if (alfa <= 0 || s <= 0) return; g.globalAlpha = Math.min(1, alfa); g.drawImage(gloedBeeld(kleur), x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; }

function tekenProjectiel(g, p, tijd) {
  if (p.soort === 'pijl') {
    g.save(); g.translate(p.x, p.y); g.rotate(p.hoek || 0);
    const ps = trap('boogSchade'), veer = p.crit ? '#ff9a7a' : '#ffffff'; if (p.groot) g.scale(1.5, 1.5);
    lijn(g, -25, 0, -12, 0, 'rgba(255,255,255,' + (p.groot ? .55 : .3) + ')', p.groot ? 1.8 : 1.2);
    lijn(g, -9, 0, 5, 0, LIJN, 3.2); lijn(g, -9, 0, 5, 0, '#8a5a33', 1.6);
    poly(g, [5, -2.6 - ps * .25, 10 + ps * .5, 0, 5, 2.6 + ps * .25]); vul(g, ps >= 4 ? '#ffd24a' : ps >= 2 ? '#ffb07a' : '#dfe6ee', LIJN, 1);
    poly(g, [-6.5, 0, -10, -3.4, -13, -3.4, -9.5, 0]); vul(g, veer, LIJN, .8); poly(g, [-6.5, 0, -10, 3.4, -13, 3.4, -9.5, 0]); vul(g, veer, LIJN, .8);
    g.restore();
  } else if (p.soort === 'bol') {
    const kern = p.storm ? '#ffe27a' : p.ijs ? '#d8f0ff' : '#8fdcff', dl = p.doel, a = dl ? Math.atan2(dl.y - p.y, dl.x - p.x) : 0;
    for (let i = 3; i >= 1; i--) gloedOp(g, kern, p.x - Math.cos(a) * i * 7, p.y - Math.sin(a) * i * 7, 10 - i * 1.8, .5 - i * .11);
    gloedOp(g, kern, p.x, p.y, 15, .95);
    g.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const b = tijd * 9 + i * TAU / 3; ell(g, p.x + Math.cos(b) * 7.5, p.y + Math.sin(b) * 4.6, 1.2, 1.2); g.fill(); }
    g.save(); g.translate(p.x, p.y); g.rotate(tijd * 6); poly(g, [-5.6, 0, -1.3, -1.3, 0, -5.6, 1.3, -1.3, 5.6, 0, 1.3, 1.3, 0, 5.6, -1.3, 1.3]); g.fill(); g.restore();
  } else if (p.soort === 'bom') {
    const f = klem(p.t / p.duur, 0, 1), plek = q => [p.sx + (p.tx - p.sx) * q, p.sy + (p.ty - p.sy) * q, Math.sin(q * Math.PI) * 90];
    const [gx, gy, hoog] = plek(f);
    grondschaduw(g, gx, gy + 2, 6 - hoog * .03, 2.4);
    for (let i = 4; i >= 1; i--) { const q = f - i * .045; if (q < 0) continue; const [rx, ry, rh] = plek(q); g.globalAlpha = .36 - i * .07; ell(g, rx, ry - rh - 8, 2.6 + i * 1.2, 2.6 + i * 1.2); g.fillStyle = '#e2dcd2'; g.fill(); }
    g.globalAlpha = 1;
    const by = gy - hoog - 8;
    ell(g, gx, by, 6.2, 6.2); vul(g, '#2f3138'); g.strokeStyle = '#4a4f58'; g.lineWidth = 1.4; g.beginPath(); g.arc(gx, by, 4, .5, 2.2); g.stroke();
    ell(g, gx - 2.2, by - 2.4, 1.9, 1.4); g.fillStyle = 'rgba(255,255,255,.45)'; g.fill();
    rr(g, gx + 1.6, by - 8, 3.4, 3, 1); vul(g, '#5a5048', LIJN, 1); lijn(g, gx + 3.3, by - 8, gx + 5, by - 11, '#c9a878', 1.2);
    gloedOp(g, '#ffb03a', gx + 5, by - 11.5, 7, .7);
    g.save(); g.translate(gx + 5, by - 11.5); g.rotate(tijd * 20); const s = 2.4 + Math.sin(tijd * 40); poly(g, [-s, 0, -.7, -.7, 0, -s, .7, -.7, s, 0, .7, .7, 0, s, -.7, .7]); g.fillStyle = '#fff6c0'; g.fill(); g.restore();
  } else if (p.soort === 'meteoor' && p.t >= 0) {
    const f = klem(p.t / p.duur, 0, 1), x = p.tx - (1 - f) * 120, y = p.ty - (1 - f) * 330, R = p.straal * (1 - f * .3);
    g.fillStyle = 'rgba(255,90,40,' + (.08 + f * .14).toFixed(2) + ')'; ell(g, p.tx, p.ty, R, R * .42); g.fill();
    g.strokeStyle = 'rgba(255,90,40,.6)'; g.lineWidth = 2; g.setLineDash([7, 5]); g.lineDashOffset = -tijd * 30; ell(g, p.tx, p.ty, R, R * .42); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
    gloedOp(g, '#ff8a2a', x, y, 26, .8);
    for (let i = 6; i >= 0; i--) { g.globalAlpha = .15 * (7 - i); const wb = Math.sin(tijd * 30 + i) * 1.4; ell(g, x - i * 6.6 + wb, y - i * 18, 11.5 - i * 1.4, 11.5 - i * 1.4); g.fillStyle = i < 2 ? '#ffe27a' : i < 4 ? '#ff9a3a' : '#e8521a'; g.fill(); }
    g.globalAlpha = 1; ell(g, x, y, 9, 9); vul(g, '#ffb03a', '#a8401a', 2);
    ell(g, x - 2.4, y - 2.6, 2.6, 2); g.fillStyle = '#fff0a0'; g.fill(); ell(g, x + 3, y + 2.4, 2, 1.6); g.fillStyle = '#c8501a'; g.fill();
  }
}
function tekenDeeltje(g, d) {
  const f = klem(d.leven / d.max, 0, 1);
  if (d.soort === 'bliksem') {
    g.globalAlpha = f;
    for (const [kleur, lw] of [['rgba(255,240,150,.5)', 7], [d.kleur, 2.6], ['#ffffff', 1.1]]) { g.strokeStyle = kleur; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(d.x, d.y); for (let i = 1; i < 5; i++) { const q = i / 5; g.lineTo(d.x + (d.x2 - d.x) * q + Math.sin(i * 7.3 + d.x) * 7, d.y + (d.y2 - d.y) * q + Math.cos(i * 5.1 + d.y) * 7); } g.lineTo(d.x2, d.y2); g.stroke(); }
    gloedOp(g, '#fff6a0', d.x2, d.y2, 16, f * .9);
  } else if (d.soort === 'ring') {
    const R = d.r * (1.15 - f), boem = d.kleur === '#fff2c0';
    if (boem) {                                           // ontploffing: vuurbal, stralen en een schokgolf
      const u = 1 - f, s = d.r * (.2 + u * .34);
      gloedOp(g, '#ffb03a', d.x, d.y - 4, d.r * (.5 + u * .5), f * .9);
      g.globalAlpha = Math.min(1, f * 1.5); ell(g, d.x, d.y - s * .35, s, s * .82); g.fillStyle = '#ff7a2a'; g.fill();
      for (let i = 0; i < 5; i++) { const a = i * 1.256 + d.x; ell(g, d.x + Math.cos(a) * s * .7, d.y - s * .35 + Math.sin(a) * s * .5, s * .42, s * .36); g.fill(); }
      ell(g, d.x, d.y - s * .4, s * .66, s * .54); g.fillStyle = '#ffd24a'; g.fill();
      if (f > .45) { ell(g, d.x, d.y - s * .45, s * .34, s * .28); g.fillStyle = '#fffbe0'; g.fill(); }
      g.strokeStyle = '#fff2c0'; g.lineWidth = 2.2; g.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const a = i * .898 + d.y, r0 = d.r * (.25 + u * .5), r1 = r0 + d.r * .22 * f; g.beginPath(); g.moveTo(d.x + Math.cos(a) * r0, d.y - 3 + Math.sin(a) * r0 * .6); g.lineTo(d.x + Math.cos(a) * r1, d.y - 3 + Math.sin(a) * r1 * .6); g.stroke(); }
    }
    g.globalAlpha = f * f * .2; g.fillStyle = d.kleur; ell(g, d.x, d.y, R, R * .5); g.fill();
    g.globalAlpha = f; g.strokeStyle = d.kleur; g.lineWidth = 3.2 * f + 1; ell(g, d.x, d.y, R, R * .5); g.stroke();
    g.globalAlpha = f * .4; g.lineWidth = 1.4; ell(g, d.x, d.y, R * .74, R * .37); g.stroke();
  } else if (d.soort === 'rook') {
    const R = d.r * (1.6 - f);
    g.globalAlpha = f * .5; g.fillStyle = '#231c18'; ell(g, d.x + 1, d.y + 1.6, R, R * .94); g.fill();
    g.globalAlpha = f * .62; g.fillStyle = d.kleur; ell(g, d.x, d.y, R * .95, R * .88); g.fill(); ell(g, d.x + R * .5, d.y + R * .2, R * .5, R * .46); g.fill(); ell(g, d.x - R * .55, d.y + R * .25, R * .44, R * .4); g.fill();
    g.globalAlpha = f * .28; g.fillStyle = '#ffffff'; ell(g, d.x - R * .3, d.y - R * .34, R * .42, R * .32); g.fill();
  } else if (d.soort === 'munt') {
    const oud = d.max - d.leven, y = d.y + 190 * oud * oud, b = Math.abs(Math.cos(d.leven * 13 + d.x));
    g.globalAlpha = Math.min(1, f * 4); ell(g, d.x, y, d.r * b + .7, d.r); vul(g, '#f1c232', '#8a6a12', 1.1); ell(g, d.x - b, y - 1, 1.2 * b + .2, 1.4); g.fillStyle = '#fff0a0'; g.fill();
  } else if (d.soort === 'vonk') {
    const oud = d.max - d.leven, y = d.y + 120 * oud * oud, l = .045;
    g.globalAlpha = f; g.strokeStyle = d.kleur; g.lineWidth = d.r; g.lineCap = 'round'; g.beginPath(); g.moveTo(d.x, y); g.lineTo(d.x - d.vx * l, y - (d.vy + 240 * oud) * l); g.stroke();
  } else if (d.soort === 'plons') {
    const oud = d.max - d.leven, y = d.y + 210 * oud * oud;
    g.globalAlpha = Math.min(1, f * 2.5); ell(g, d.x, y, d.r, d.r * 1.3); vul(g, d.kleur, 'rgba(40,80,120,.7)', .8);
  } else {
    const R = d.r * (.4 + f * .6), snel = Math.hypot(d.vx || 0, d.vy || 0);
    g.globalAlpha = Math.min(1, f * 1.6);
    if (snel > 55 && R < 4.2) { g.strokeStyle = d.kleur; g.lineWidth = R * 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - d.vx * .035, d.y - d.vy * .035); g.stroke(); }
    ell(g, d.x, d.y, R, R); g.fillStyle = d.kleur; g.fill();
    if (R > 2.2) { g.strokeStyle = 'rgba(43,29,20,.35)'; g.lineWidth = .9; g.stroke(); g.globalAlpha *= .6; g.fillStyle = '#ffffff'; ell(g, d.x - R * .3, d.y - R * .3, R * .36, R * .3); g.fill(); }
  }
  g.globalAlpha = 1;
}

