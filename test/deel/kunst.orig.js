'use strict';
/* Dijkwacht: al het tekenwerk. Stijl: donkere omlijning, vlakke kleur, een schaduwtoon en een lichtje. */
const TAU = 6.2832;
function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); }
function poly(g, p) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); }
function vul(g, f, s, lw) {
  if (f) { g.fillStyle = f; g.fill(); }
  if (s !== null) { g.strokeStyle = s || LIJN; g.lineWidth = lw || 2; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
}
function grondschaduw(g, x, y, rx, ry) { g.fillStyle = 'rgba(20,30,15,.28)'; ell(g, x, y, rx, ry); g.fill(); }
function lijn(g, x1, y1, x2, y2, kleur, lw) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = kleur; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); }

/* ---------- poppetjes ---------- */
function poppetje(g, x, y, o) {
  /* o: {lijf, hoed:'kap'|'punt'|'muts'|'helm'|'pluim'|'stro', hoedkleur, s} ; (x,y) = voeten */
  const s = o.s || 1;
  g.save(); g.translate(x, y); g.scale(s * (o.kijk || 1), s);
  if (o.cape) { poly(g, [-3.5, -10.5, -9.5, .5, -2, -1.5]); vul(g, o.cape, LIJN, 1.4); }
  rr(g, -4.5, -11, 9, 11, 3.5); vul(g, o.lijf, LIJN, 1.6);
  if (o.rand) { lijn(g, -4, -3.4, 4, -3.4, o.rand, 1.5); lijn(g, 0, -10, 0, -4, o.rand, 1.1); }
  ell(g, 0, -15, 5, 4.6); vul(g, '#f3cfa6', LIJN, 1.6);
  g.fillStyle = LIJN; ell(g, 2, -15.4, .9, 1.1); g.fill();
  if (o.baard) { g.beginPath(); g.moveTo(-1.5, -13.2); g.quadraticCurveTo(2.5, -13 + o.baard * 3.4, 5.6, -13.4); g.closePath(); vul(g, '#ffffff', LIJN, 1.1); }
  const hk = o.hoedkleur || o.lijf;
  if (o.hoed === 'kap') { poly(g, [-5.5, -16, 0, -25, 5.5, -16]); vul(g, hk, LIJN, 1.6); }
  else if (o.hoed === 'punt') { poly(g, [-7, -17.5, 1, -31, 7, -17.5]); vul(g, hk, LIJN, 1.6); ell(g, 1, -31, 1.8, 1.8); vul(g, '#ffe27a', LIJN, 1); }
  else if (o.hoed === 'muts') { g.beginPath(); g.arc(0, -17, 5.4, Math.PI, 0); g.closePath(); vul(g, hk, LIJN, 1.6); }
  else if (o.hoed === 'helm' || o.hoed === 'pluim') {
    g.beginPath(); g.arc(0, -16.5, 5.6, Math.PI, 0); g.closePath(); vul(g, o.helmkleur || '#aeb7c4', LIJN, 1.6);
    lijn(g, -5.6, -16.5, 5.6, -16.5, LIJN, 1.6);
    if (o.hoed === 'pluim') { g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(-7, -30, -9, -22); vul(g, '#e2473d', LIJN, 1.4); }
  } else if (o.hoed === 'stro') { ell(g, 0, -18.5, 8, 2.6); vul(g, '#e6c66a', LIJN, 1.4); g.beginPath(); g.arc(0, -19, 4.2, Math.PI, 0); g.closePath(); vul(g, '#e6c66a', LIJN, 1.4); }
  for (let i = 0; i < (o.veren || 0); i++) { g.save(); g.translate(-3 - i * 2.2, -20 - i * .6); g.rotate(-.5 - i * .25); g.beginPath(); g.ellipse(0, -5, 1.5, 5.4, 0, 0, TAU); vul(g, i ? '#ffd24a' : '#ffffff', LIJN, .9); g.restore(); }
  if (o.ster) { ell(g, 1.4, -23.5, 1.5, 1.5); vul(g, '#ffe27a', LIJN, .7); }
  g.restore();
}

function tekenSoldaat(g, s, tijd) {
  if (s.dood) return;
  const stap = s.loopt ? Math.sin(tijd * 16 + s.fase) * 1.6 : 0, x = s.x, y = s.y + Math.abs(stap) * -.8;
  grondschaduw(g, s.x, s.y + 1, 7, 2.6);
  const kijk = s.kijk || 1, slag = s.vecht ? Math.sin(tijd * 9 + s.fase) : -.6;
  const harnas = s.tijdelijk ? 0 : trap('kazHarnas'), taai = s.tijdelijk ? 0 : trap('kazHp'), scherp = s.tijdelijk ? 0 : trap('kazSchade'), m = 1 + taai * .035;
  g.save(); g.translate(x, y); g.scale(kijk * m, m);
  if (s.tijdelijk) { g.save(); g.translate(5, -8); g.rotate(.5 + slag * .5); lijn(g, 0, 4, 0, -15, '#7a5230', 2); for (const d of [-3, 0, 3]) lijn(g, d, -15, d, -20, '#8d97a5', 1.6); g.restore(); }
  else {
    const lang = 12 + scherp * 1.3, staal = scherp >= 5 ? '#ffe27a' : scherp >= 3 ? '#9fd0ff' : '#dfe6ee';
    g.save(); g.translate(5, -8); g.rotate(.3 + slag * .9);
    if (scherp >= 4) { g.strokeStyle = scherp >= 5 ? 'rgba(255,220,120,.55)' : 'rgba(150,210,255,.5)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -lang); g.stroke(); }
    lijn(g, 0, 2, 0, -lang, LIJN, 3.6 + scherp * .2); lijn(g, 0, 2, 0, -lang, staal, 2.2 + scherp * .2); lijn(g, -3 - scherp * .2, 0, 3 + scherp * .2, 0, scherp >= 2 ? '#e6c230' : '#8a5a33', 2.2); g.restore();
  }
  g.restore();
  const rang = s.tijdelijk ? 0 : Math.min(2, Math.max(s.rang, taai >= 4 ? 2 : taai >= 2 ? 1 : 0));
  const kleur = s.tijdelijk ? '#b98a4a' : s.spec === 'a' ? '#f4f0e4' : s.spec === 'b' ? '#b0301f' : harnas >= 5 ? '#e6c230' : harnas >= 3 ? '#aeb7c4' : ['#5f7fb8', '#3f63b0', '#27489a'][s.rang];
  poppetje(g, x, y, { lijf: kleur, hoed: s.tijdelijk ? 'stro' : ['muts', 'helm', 'pluim'][rang], hoedkleur: '#8a5a33', helmkleur: s.spec === 'a' ? '#e6c230' : s.spec === 'b' ? '#5a3a2a' : taai >= 5 ? '#e6c230' : null, rand: s.spec === 'a' || (harnas >= 4 && harnas < 5) ? '#e6c230' : null, cape: s.spec === 'a' ? '#3f5aa8' : null, kijk, s: m });
  if (s.spec === 'b') { for (const d of [-1, 1]) { g.save(); g.translate(x + d * 4.5 * m, y - 20 * m); g.rotate(d * .5); poly(g, [-1.4, 0, 0, -6 * m, 1.4, 0]); vul(g, '#fff8e0', LIJN, 1); g.restore(); } }
  if (!s.tijdelijk && (s.rang > 0 || harnas >= 1)) {
    const sk = harnas >= 5 ? '#f1c232' : harnas >= 3 ? '#3f5aa8' : harnas >= 2 ? '#c9ced6' : harnas >= 1 && s.rang === 0 ? '#9a6c3c' : s.rang > 1 ? '#e6c230' : '#c9ced6', sr = 4 + harnas * .35;
    g.save(); g.translate(x - 4 * kijk * m, y - 6 * m); ell(g, 0, 0, sr, sr * 1.25); vul(g, sk, LIJN, 1.4); if (harnas >= 3) { ell(g, 0, 0, 1.5, 1.5); vul(g, '#e6c230', null); } if (harnas >= 4) { g.strokeStyle = '#e6c230'; g.lineWidth = 1; ell(g, 0, 0, sr - 1.3, sr * 1.25 - 1.5); g.stroke(); } g.restore();
  }
  if (s.hp < s.max) balk(g, x, y - 30, 16, s.hp / s.max, '#58c063');
}

function balk(g, x, y, w, f, kleur) {
  rr(g, x - w / 2 - 1, y - 1, w + 2, 5, 2.5); g.fillStyle = 'rgba(20,20,30,.75)'; g.fill();
  rr(g, x - w / 2, y, Math.max(1.5, w * klem(f, 0, 1)), 3, 1.5); g.fillStyle = kleur; g.fill();
}

/* ---------- projectielen en effecten ---------- */
function tekenProjectiel(g, p, tijd) {
  if (p.soort === 'pijl') {
    g.save(); g.translate(p.x, p.y); g.rotate(p.hoek || 0);
    const ps = trap('boogSchade'); if (p.groot) { g.scale(1.5, 1.5); lijn(g, -16, 0, -9, 0, 'rgba(255,255,255,.6)', 1.4); } lijn(g, -9, 0, 5, 0, '#6b4526', 2); poly(g, [5, -2.6 - ps * .25, 10 + ps * .5, 0, 5, 2.6 + ps * .25]); vul(g, ps >= 4 ? '#ffd24a' : ps >= 2 ? '#ffb07a' : '#dfe6ee', LIJN, 1);
    lijn(g, -9, 0, -12, -3, '#fff', 1.4); lijn(g, -9, 0, -12, 3, '#fff', 1.4); g.restore();
  } else if (p.soort === 'bol') {
    const gl = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 13); gl.addColorStop(0, p.storm ? 'rgba(255,250,190,1)' : 'rgba(190,245,255,1)'); gl.addColorStop(.4, p.storm ? 'rgba(255,220,90,.7)' : p.ijs ? 'rgba(200,230,255,.8)' : 'rgba(120,200,255,.7)'); gl.addColorStop(1, 'rgba(120,160,255,0)');
    g.fillStyle = gl; ell(g, p.x, p.y, 13, 13); g.fill(); ell(g, p.x, p.y, 3.6, 3.6); vul(g, '#fff', null);
  } else if (p.soort === 'bom') {
    const f = klem(p.t / p.duur, 0, 1), gx = p.sx + (p.tx - p.sx) * f, gy = p.sy + (p.ty - p.sy) * f, hoog = Math.sin(f * Math.PI) * 90;
    grondschaduw(g, gx, gy + 2, 6 - hoog * .03, 2.4);
    ell(g, gx, gy - hoog - 8, 6, 6); vul(g, '#2f3138'); ell(g, gx - 2, gy - hoog - 10, 1.8, 1.4); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill();
    ell(g, gx + 4, gy - hoog - 14, 2.2 + Math.sin(tijd * 40) * 1, 2.2); vul(g, '#ffd24a', '#ff7a2a', 1);
  } else if (p.soort === 'meteoor' && p.t >= 0) {
    const f = klem(p.t / p.duur, 0, 1), x = p.tx - (1 - f) * 120, y = p.ty - (1 - f) * 330;
    for (let i = 5; i >= 0; i--) { g.globalAlpha = .16 * (6 - i); ell(g, x - i * 7, y - i * 19, 11 - i * 1.4, 11 - i * 1.4); g.fillStyle = i < 2 ? '#ffe27a' : '#ff7a2a'; g.fill(); }
    g.globalAlpha = 1; ell(g, x, y, 9, 9); vul(g, '#ffb03a', '#a8401a', 2);
    g.strokeStyle = 'rgba(255,90,40,.55)'; g.lineWidth = 2; ell(g, p.tx, p.ty, p.straal * (1 - f * .3), p.straal * .42 * (1 - f * .3)); g.stroke();
  }
}
function tekenDeeltje(g, d) {
  const f = klem(d.leven / d.max, 0, 1);
  if (d.soort === 'bliksem') { g.globalAlpha = f; for (const [kleur, lw] of [['rgba(255,240,150,.5)', 7], [d.kleur, 2.6], ['#ffffff', 1.1]]) { g.strokeStyle = kleur; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(d.x, d.y); for (let i = 1; i < 5; i++) { const q = i / 5; g.lineTo(d.x + (d.x2 - d.x) * q + Math.sin(i * 7.3 + d.x) * 7, d.y + (d.y2 - d.y) * q + Math.cos(i * 5.1 + d.y) * 7); } g.lineTo(d.x2, d.y2); g.stroke(); } }
  else if (d.soort === 'ring') { g.globalAlpha = f; g.strokeStyle = d.kleur; g.lineWidth = 3 * f + 1; ell(g, d.x, d.y, d.r * (1.15 - f), d.r * (1.15 - f) * .5); g.stroke(); }
  else if (d.soort === 'rook') { g.globalAlpha = f * .6; ell(g, d.x, d.y, d.r * (1.6 - f), d.r * (1.6 - f)); g.fillStyle = d.kleur; g.fill(); }
  else { g.globalAlpha = Math.min(1, f * 1.6); ell(g, d.x, d.y, d.r * (.4 + f * .6), d.r * (.4 + f * .6)); g.fillStyle = d.kleur; g.fill(); }
  g.globalAlpha = 1;
}

/* ---------- pictogrammen ---------- */
function icoon(g, soort, x, y, m, kleur) {
  g.save(); g.translate(x, y); g.scale(m || 1, m || 1);
  const k = kleur || INKT; g.strokeStyle = k; g.fillStyle = k; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round';
  if (soort === 'boog') { g.beginPath(); g.arc(-4, 0, 11, -1.2, 1.2); g.stroke(); lijn(g, -9, 0, 9, 0, k, 2.4); poly(g, [9, -4, 14, 0, 9, 4]); g.fillStyle = k; g.fill(); }
  else if (soort === 'magie') { poly(g, [0, -13, 4, -4, 13, 0, 4, 4, 0, 13, -4, 4, -13, 0, -4, -4]); g.fill(); }
  else if (soort === 'mortier') { ell(g, -1, 3, 9, 9); g.fill(); lijn(g, 5, -5, 9, -10, k, 2.4); ell(g, 10, -12, 2.4, 2.4); g.fillStyle = ORANJE; g.fill(); }
  else if (soort === 'kazerne') { g.beginPath(); g.moveTo(-10, -11); g.lineTo(10, -11); g.lineTo(10, 1); g.quadraticCurveTo(10, 10, 0, 14); g.quadraticCurveTo(-10, 10, -10, 1); g.closePath(); g.fill(); lijn(g, 0, -7, 0, 9, ROOM, 2.4); lijn(g, -6, -1, 6, -1, ROOM, 2.4); }
  else if (soort === 'op') { poly(g, [0, -13, 12, 1, 5, 1, 5, 12, -5, 12, -5, 1, -12, 1]); g.fill(); }
  else if (soort === 'verkoop') { ell(g, 0, 0, 12, 12); g.fillStyle = '#e6b422'; g.fill(); g.strokeStyle = '#8a6a12'; g.stroke(); lijn(g, -5, 0, 5, 0, '#8a6a12', 3); }
  else if (soort === 'vlag') { lijn(g, -7, 13, -7, -13, k, 2.6); poly(g, [-7, -13, 11, -8, -7, -2]); g.fillStyle = ORANJE; g.fill(); g.strokeStyle = k; g.lineWidth = 1.6; g.stroke(); }
  else if (soort === 'hart') { g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-16, -3, -8, -14, 0, -6); g.bezierCurveTo(8, -14, 16, -3, 0, 9); g.fillStyle = '#e2473d'; g.fill(); g.strokeStyle = '#7a1f1a'; g.lineWidth = 1.8; g.stroke(); }
  else if (soort === 'munt') { ell(g, 0, 0, 9, 9); g.fillStyle = '#f1c232'; g.fill(); g.strokeStyle = '#8a6a12'; g.lineWidth = 1.8; g.stroke(); ell(g, 0, 0, 4.6, 4.6); g.strokeStyle = '#b8901c'; g.lineWidth = 1.4; g.stroke(); }
  else if (soort === 'kroon') { poly(g, [-10, 7, -11, -6, -5, 0, 0, -9, 5, 0, 11, -6, 10, 7]); g.fillStyle = ORANJE; g.fill(); g.strokeStyle = '#8a4a08'; g.lineWidth = 1.8; g.stroke(); }
  else if (soort === 'boeren') { for (const d of [-6, 6]) { ell(g, d, -6, 4.4, 4.4); g.fill(); rr(g, d - 5, -1, 10, 12, 4); g.fill(); } }
  else if (soort === 'vuur') { g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(12, -3, 11, 13, 0, 13); g.bezierCurveTo(-11, 13, -10, 2, -4, -3); g.bezierCurveTo(-3, 2, 1, 1, 0, -14); g.fillStyle = '#ff7a2a'; g.fill(); g.strokeStyle = '#8a2a0a'; g.lineWidth = 1.8; g.stroke(); ell(g, 0, 6, 3.6, 5); g.fillStyle = '#ffe27a'; g.fill(); }
  else if (soort === 'pauze') { rr(g, -8, -9, 5.5, 18, 2); g.fill(); rr(g, 2.5, -9, 5.5, 18, 2); g.fill(); }
  g.restore();
}
