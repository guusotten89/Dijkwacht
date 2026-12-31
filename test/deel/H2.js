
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
