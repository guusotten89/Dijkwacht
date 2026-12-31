'use strict';
/* Dijkwacht: vijanden vol detail. Elke tekening staat met de voeten op (0,0) en kijkt naar rechts. b = loopbeweging (-1..1). */
function oog(g, x, y, r, kleur) { ell(g, x, y, r, r * 1.1); vul(g, kleur || '#fff', LIJN, 1.1); ell(g, x + r * .3, y, r * .45, r * .5); vul(g, LIJN, null); }
function poot(g, x, y, lang, zwaai, dik, kleur) { lijn(g, x, y, x + zwaai, y + lang, LIJN, dik + 1.8); lijn(g, x, y, x + zwaai, y + lang, kleur, dik); }
const VIJKUNST = {
  k(g, e, t, b) {
    const sq = 1 + b * .09;
    g.fillStyle = 'rgba(110,140,40,.35)'; ell(g, -9, 0, 9, 2.2); g.fill();
    g.beginPath(); g.ellipse(0, -1, 12 * sq, 11 / sq, 0, Math.PI, 0); g.quadraticCurveTo(12 * sq, 1, 6, 0); g.quadraticCurveTo(3, 3, 0, 0); g.quadraticCurveTo(-4, 3.5, -7, 0); g.quadraticCurveTo(-12 * sq, 1, -12 * sq, -1); g.closePath(); vul(g, '#8fa23c', LIJN, 2);
    g.beginPath(); g.ellipse(-1, -3, 8.5 * sq, 6.5 / sq, 0, Math.PI, 0); g.closePath(); g.fillStyle = '#a9bd4e'; g.fill();
    ell(g, -4, -8, 4, 2.2); g.fillStyle = 'rgba(255,255,255,.45)'; g.fill();
    for (const [bx, by, br] of [[-6, -3, 1.4], [3, -2, 1], [-1, -5.5, .8]]) { ell(g, bx, by, br, br); g.fillStyle = 'rgba(60,90,20,.4)'; g.fill(); }
    for (const o of [2, 7]) { lijn(g, o, -8, o + .6, -12.5 - b, LIJN, 2.4); lijn(g, o, -8, o + .6, -12.5 - b, '#8fa23c', 1.2); oog(g, o + .8, -13.5 - b, 2.5); }
    g.beginPath(); g.arc(5.5, -4.5, 2.6, .1, Math.PI - .1); vul(g, '#3a4a14', LIJN, 1);
  },
  r(g, e, t, b) {
    g.beginPath(); g.moveTo(-8, -4); g.bezierCurveTo(-15, -4, -16, -12 + b * 3, -22, -9 + b * 2); vul(g, null, LIJN, 3.4); g.beginPath(); g.moveTo(-8, -4); g.bezierCurveTo(-15, -4, -16, -12 + b * 3, -22, -9 + b * 2); vul(g, null, '#e0a0a0', 1.8);
    for (const [x, s] of [[-5, 1], [4, -1]]) poot(g, x, -2, 3, b * 3 * s, 1.8, '#6d6a73');
    ell(g, 0, -6, 10, 6); vul(g, '#8d8a93', LIJN, 1.8); ell(g, -1, -7.5, 7, 3.4); g.fillStyle = '#a5a2ab'; g.fill();
    g.strokeStyle = 'rgba(40,40,50,.5)'; g.lineWidth = 1; for (const x of [-6, -3, 0]) { g.beginPath(); g.moveTo(x, -11); g.lineTo(x - 2, -13.5); g.stroke(); }
    ell(g, 8, -8, 5, 4.2); vul(g, '#8d8a93', LIJN, 1.8); ell(g, 5, -12.5, 2.6, 3); vul(g, '#d4a8a8', LIJN, 1.3); ell(g, 8.5, -12.6, 2.2, 2.6); vul(g, '#d4a8a8', LIJN, 1.3);
    oog(g, 9.5, -9, 1.5, '#ff5a3a'); ell(g, 13.2, -7, 1.5, 1.2); vul(g, '#ee8888', LIJN, 1);
    lijn(g, 12, -6.4, 16, -7.5, LIJN, .7); lijn(g, 12, -6, 16, -5, LIJN, .7); poly(g, [10.5, -5, 11.3, -2.6, 12.1, -5]); vul(g, '#fff8e0', LIJN, .8);
  },
  v(g, e, t, b) {
    poot(g, -4, -7, 7, b * 2.5, 3.4, '#6f8a48'); poot(g, 4, -7, 7, -b * 2.5, 3.4, '#6f8a48');
    rr(g, -9, -21, 18, 16, 6); vul(g, '#7a5a3a', LIJN, 2); rr(g, -7, -20, 8, 13, 4); g.fillStyle = '#93704a'; g.fill();
    lijn(g, -8, -19, 8, -9, '#4a321c', 2.2); rr(g, -9, -11, 18, 4.5, 2); vul(g, '#4f6b3a', LIJN, 1.4); ell(g, 0, -8.8, 2, 2); vul(g, '#e6c230', LIJN, 1);
    for (const [mx, my] of [[-8, -20], [7, -21]]) { ell(g, mx, my, 4.5, 3); vul(g, '#4f7a3a', LIJN, 1.3); }
    ell(g, 1, -26, 8, 7); vul(g, '#8fae5a', LIJN, 2); ell(g, -1, -28, 5, 3.4); g.fillStyle = '#a6c46e'; g.fill();
    poly(g, [-6, -27, -13, -31, -7, -23]); vul(g, '#8fae5a', LIJN, 1.5);
    lijn(g, 1, -29.5, 8, -28, LIJN, 2); oog(g, 4.6, -26.5, 2, '#ffe27a'); lijn(g, 0, -21.5, 7, -21.5, LIJN, 1.6);
    for (const x of [1.5, 5.5]) { poly(g, [x - 1, -21.5, x, -24.5, x + 1, -21.5]); vul(g, '#fff8e0', LIJN, .8); }
    g.save(); g.translate(10, -15); g.rotate(.3 + (e.blok ? Math.sin(t * 9) * .8 : b * .15)); lijn(g, 0, 3, 0, -15, LIJN, 5); lijn(g, 0, 3, 0, -15, '#6b4526', 3); ell(g, 0, -17, 5, 6.5); vul(g, '#7a5230', LIJN, 1.8); for (const [px, py] of [[-4, -19], [4, -16], [0, -23]]) { poly(g, [px - 1.2, py, px, py - 3, px + 1.2, py]); vul(g, '#c9ced6', LIJN, .8); } g.restore();
  },
  kev(g, e, t, b) {
    for (const [x, s] of [[-9, 1], [-1, -1], [7, 1]]) { poot(g, x, -4, 5, b * 3 * s - 2, 1.8, '#1f3247'); poot(g, x, -4, 5, b * 3 * s + 3, 1.8, '#1f3247'); }
    ell(g, 0, -10, 15, 11); vul(g, '#2f4a66', LIJN, 2);
    g.save(); ell(g, 0, -10, 15, 11); g.clip(); for (let i = -2; i <= 2; i++) { g.strokeStyle = 'rgba(10,20,35,.55)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(i * 6 - 16, -10, 14, 16, 0, -1, 1); g.stroke(); } const gr = g.createLinearGradient(-12, -20, 10, 0); gr.addColorStop(0, 'rgba(160,230,255,.5)'); gr.addColorStop(.5, 'rgba(120,90,200,.15)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); g.fillStyle = gr; g.fillRect(-16, -22, 32, 24); g.restore();
    lijn(g, -1, -21, -1, 1, LIJN, 1.5); ell(g, -6, -15, 4.5, 2.4); g.fillStyle = 'rgba(220,245,255,.55)'; g.fill();
    ell(g, 13, -8, 5.5, 5); vul(g, '#1f3247', LIJN, 1.8); poly(g, [16, -11, 23, -17, 19, -8]); vul(g, '#3a5a7a', LIJN, 1.4);
    lijn(g, 13, -12, 16, -19 + b, LIJN, 1.4); lijn(g, 11, -12, 11, -19.5 - b, LIJN, 1.4); oog(g, 14.6, -8.4, 1.6, '#ff7a5a');
  },
  dw(g, e, t, b) {
    const p = 1 + b * .12; gloed(g, 0, -13, 22 * p, 'rgba(150,255,235,A)', .85);
    for (let i = 0; i < 3; i++) { const f = (t * 1.6 + i / 3) % 1; g.globalAlpha = 1 - f; ell(g, -8 - f * 12, -8 + Math.sin(t * 5 + i) * 3, 2.2 * (1 - f), 2.2 * (1 - f)); g.fillStyle = '#bfffee'; g.fill(); } g.globalAlpha = 1;
    g.beginPath(); g.moveTo(0, -27 - b * 2); g.bezierCurveTo(5, -21, 11, -15, 9, -8); g.bezierCurveTo(8, -3, 3, -1, 0, -3); g.bezierCurveTo(-3, -1, -9, -3, -9, -9); g.bezierCurveTo(-11, -16, -4, -20, 0, -27 - b * 2); vul(g, '#dffff6', '#3aa893', 2);
    g.beginPath(); g.moveTo(0, -20); g.bezierCurveTo(4, -15, 5, -9, 0, -7); g.bezierCurveTo(-5, -9, -4, -15, 0, -20); g.fillStyle = '#ffffff'; g.fill();
    ell(g, -3, -12, 1.6, 2.4); vul(g, '#1f6b5e', null); ell(g, 3, -12, 1.6, 2.4); vul(g, '#1f6b5e', null); g.beginPath(); g.arc(0, -8, 2.2, .2, Math.PI - .2); vul(g, null, '#1f6b5e', 1.2);
  },
  vl(g, e, t, b) {
    const f = Math.sin(t * 18 + e.wiebel) * 9;
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(s * 3, -5); g.quadraticCurveTo(s * 12, -16 - f, s * 23, -6 - f * .6); g.quadraticCurveTo(s * 19, -2 - f * .4, s * 16, 1 - f * .2); g.quadraticCurveTo(s * 13, -3, s * 10, 2); g.quadraticCurveTo(s * 7, -2, s * 3, 2); g.closePath(); vul(g, '#7b4f9c', LIJN, 1.8);
      lijn(g, s * 3, -5, s * 16, 1 - f * .2, 'rgba(40,20,60,.6)', 1); lijn(g, s * 3, -5, s * 10, 2, 'rgba(40,20,60,.6)', 1); poly(g, [s * 23, -6 - f * .6, s * 24, -10 - f * .6, s * 21, -8 - f * .6]); vul(g, '#fff8e0', LIJN, .8);
    }
    ell(g, 0, -2, 7, 8); vul(g, '#5b3878', LIJN, 1.8); ell(g, 0, 0, 4.4, 4.6); g.fillStyle = '#7a559a'; g.fill();
    for (const s of [-1, 1]) { poly(g, [s * 5.5, -8, s * 4, -16, s * 1, -8.5]); vul(g, '#5b3878', LIJN, 1.5); poly(g, [s * 4.4, -9.5, s * 3.8, -13.5, s * 2.2, -9.5]); g.fillStyle = '#c98ab8'; g.fill(); oog(g, s * 2.6, -4, 1.7, '#ffe27a'); }
    for (const x of [-1.6, 1.6]) { poly(g, [x - .9, 1, x, 4.2, x + .9, 1]); vul(g, '#fff', LIJN, .7); }
  },
  sj(g, e, t, b) {
    poly(g, [-10, 0, -7, -19, 7, -19, 10, 0]); vul(g, '#4a3f6b', LIJN, 2); poly(g, [2, -1, 2, -18, 6, -18, 9, -1]); g.fillStyle = 'rgba(0,0,0,.2)'; g.fill();
    for (let x = -8; x <= 8; x += 4) { poly(g, [x - 2, 0, x, 3 + (x % 8 ? 0 : 1), x + 2, 0]); g.fillStyle = '#4a3f6b'; g.fill(); }
    lijn(g, -7, -8, 7, -8, '#8a5a33', 2); for (const x of [-4, 0, 4]) { ell(g, x, -6, 1.4, 1.7); vul(g, '#fff8e0', LIJN, .8); }
    poly(g, [-8, -16, 0, -33, 8, -16]); vul(g, '#3a3058', LIJN, 2);
    ell(g, 1, -18.5, 4.6, 4); vul(g, '#e9e0c8', LIJN, 1.4); ell(g, -.4, -19, 1.1, 1.4); vul(g, LIJN, null); ell(g, 3, -19, 1.1, 1.4); vul(g, LIJN, null); lijn(g, 0, -16.2, 3.4, -16.2, LIJN, .9);
    lijn(g, 12, 1, 12, -28, LIJN, 4); lijn(g, 12, 1, 12, -28, '#6b4526', 2.2);
    ell(g, 12, -31, 4, 3.6); vul(g, '#f4ecd8', LIJN, 1.3); ell(g, 10.8, -31.4, .9, 1.1); vul(g, LIJN, null); ell(g, 13.2, -31.4, .9, 1.1); vul(g, LIJN, null);
    const p = 5 + Math.sin(t * 5 + e.wiebel) * 1.2; gloed(g, 12, -37, 12, 'rgba(120,255,150,A)', .7); poly(g, [12 - p * .5, -35, 12, -35 - p * 1.5, 12 + p * .5, -35]); vul(g, '#7dff8f', '#2f8a45', 1.3);
  },
  tr(g, e, t, b) {
    poot(g, -8, -9, 9, b * 2.5, 6, '#5f7f58'); poot(g, 8, -9, 9, -b * 2.5, 6, '#5f7f58');
    rr(g, -16, -36, 32, 31, 12); vul(g, '#6f8f6a', LIJN, 2.2); ell(g, -3, -20, 10, 9); g.fillStyle = '#93b08a'; g.fill();
    rr(g, -16, -18, 32, 9, 3); vul(g, '#6b4526', LIJN, 1.6); for (let x = -13; x <= 11; x += 6) poly(g, [x, -9, x + 3, -4, x + 6, -9]), vul(g, '#6b4526', LIJN, 1.2); ell(g, 0, -13.5, 3, 3); vul(g, '#c9ced6', LIJN, 1.2);
    for (const [mx, my, mr] of [[-13, -33, 5], [12, -34, 4.5], [-15, -24, 3]]) { ell(g, mx, my, mr, mr * .7); vul(g, '#3f7a3a', LIJN, 1.2); }
    g.save(); g.translate(-17, -30); g.rotate(-.3 - b * .1); rr(g, -5, 0, 10, 20, 5); vul(g, '#6f8f6a', LIJN, 2); ell(g, 0, 21, 6.5, 5.5); vul(g, '#7fa078', LIJN, 2); g.restore();
    ell(g, 3, -43, 12, 10.5); vul(g, '#7fa078', LIJN, 2.2); ell(g, 0, -46, 7, 4); g.fillStyle = '#96b58e'; g.fill();
    for (const s of [-1, 1]) { poly(g, [3 + s * 10, -45, 3 + s * 18, -50, 3 + s * 12, -39]); vul(g, '#7fa078', LIJN, 1.6); }
    lijn(g, 2, -47.5, 11, -45.5, LIJN, 2.4); oog(g, 7.4, -44.2, 2.4, '#ffd24a'); ell(g, 9, -39.5, 3.4, 2.6); vul(g, '#6a8a62', LIJN, 1.4);
    for (const x of [4, 11]) { poly(g, [x - 1.5, -36.5, x, -41, x + 1.5, -36.5]); vul(g, '#fff8e0', LIJN, 1.1); }
    g.save(); g.translate(18, -24); g.rotate(.35 + (e.blok ? Math.sin(t * 7) * .9 : b * .12)); lijn(g, 0, 5, 0, -24, LIJN, 7.5); lijn(g, 0, 5, 0, -24, '#6b4526', 5); ell(g, 0, -27, 8, 9.5); vul(g, '#7a5230', LIJN, 2); ell(g, -2, -29, 3.4, 4); g.fillStyle = '#94683e'; g.fill(); for (const [px, py] of [[-6, -29], [6, -25], [0, -35], [5, -33]]) { poly(g, [px - 1.6, py, px, py - 4, px + 1.6, py]); vul(g, '#c9ced6', LIJN, 1); } g.restore();
  },
  ko(g, e, t, b) {
    gloed(g, 0, -34, 46, 'rgba(120,40,160,A)', .35);
    poly(g, [-20, -6, -27, -44, -12, -50, -8, -8]); vul(g, '#4a1f5a', LIJN, 2); poly(g, [-27, -44, -31, -2, -22, 2, -20, -6]); vul(g, '#3a1648', LIJN, 2);
    poot(g, -9, -10, 10, b * 2, 8, '#2a2630'); poot(g, 9, -10, 10, -b * 2, 8, '#2a2630');
    poly(g, [-20, -8, -17, -48, 17, -48, 20, -8]); vul(g, '#3a3640', LIJN, 2.4); poly(g, [-12, -10, -10, -46, 0, -46, 0, -10]); g.fillStyle = '#504a5a'; g.fill();
    for (const y of [-40, -30, -20]) lijn(g, -17, y, 17, y + 2, 'rgba(0,0,0,.4)', 1.3);
    rr(g, -19, -26, 38, 8, 3); vul(g, '#8a6a2a', LIJN, 1.8); poly(g, [0, -27, 5, -22, 0, -17, -5, -22]); vul(g, '#c04ad8', LIJN, 1.4); gloed(g, 0, -22, 10, 'rgba(210,90,255,A)', .7);
    for (const s of [-1, 1]) { poly(g, [s * 15, -50, s * 27, -44, s * 26, -34, s * 14, -40]); vul(g, '#504a5a', LIJN, 2); poly(g, [s * 22, -47, s * 30, -58, s * 26, -44]); vul(g, '#8a6a2a', LIJN, 1.5); }
    rr(g, -11, -66, 24, 20, 7); vul(g, '#2a2630', LIJN, 2.2); rr(g, -6, -60, 16, 6, 2); vul(g, '#0c0a10', LIJN, 1.3);
    for (const x of [-1, 6]) { ell(g, x, -57, 2, 1.6); g.fillStyle = '#ff4a3a'; g.fill(); gloed(g, x, -57, 6, 'rgba(255,80,60,A)', .8); }
    for (let i = 0; i < 5; i++) { const cx = -9 + i * 5; poly(g, [cx - 2.6, -65, cx, -76 - (i === 2 ? 7 : i % 2 ? 0 : 4), cx + 2.6, -65]); vul(g, '#e6c230', LIJN, 1.4); }
    g.save(); g.translate(27, -30); g.rotate(.25 + (e.blok ? Math.sin(t * 6) * .8 : b * .08)); lijn(g, 0, 12, 0, 0, LIJN, 6); lijn(g, 0, 12, 0, 0, '#3a2a18', 3.6); rr(g, -7, -3, 14, 4, 1.5); vul(g, '#8a6a2a', LIJN, 1.5); gloed(g, 0, -30, 16, 'rgba(210,90,255,A)', .55); poly(g, [-4.5, -3, -3.5, -48, 0, -56, 3.5, -48, 4.5, -3]); vul(g, '#d8c8ee', LIJN, 1.8); lijn(g, 0, -6, 0, -50, '#a04ad0', 1.4); g.restore();
  },
  wo(g, e, t, b) {
    for (const [x, s] of [[-8, 1], [-4, -1], [6, 1], [10, -1]]) poot(g, x, -7, 7, b * 4 * s, 2.6, '#c9dcec');
    g.beginPath(); g.moveTo(-11, -10); g.quadraticCurveTo(-20, -16, -24, -8 + b * 2); g.quadraticCurveTo(-18, -8, -11, -6); g.closePath(); vul(g, '#e6f0f8', LIJN, 1.8);
    g.beginPath(); g.ellipse(0, -11, 13, 7, 0, 0, TAU); vul(g, '#dbe8f2', LIJN, 2); ell(g, -1, -13, 9, 3.6); g.fillStyle = '#f4fafe'; g.fill();
    for (const x of [-8, -3, 2]) { poly(g, [x - 2, -16.5, x, -23, x + 2, -16.5]); vul(g, '#9fd0f0', LIJN, 1.2); }
    g.beginPath(); g.moveTo(8, -16); g.lineTo(11, -24); g.lineTo(14, -18); g.lineTo(17, -24); g.lineTo(19, -16); g.quadraticCurveTo(27, -13, 26, -9); g.lineTo(19, -7); g.quadraticCurveTo(12, -6, 8, -10); g.closePath(); vul(g, '#dbe8f2', LIJN, 2);
    oog(g, 17, -14, 1.7, '#6fd0ff'); ell(g, 25.5, -10.6, 1.6, 1.3); vul(g, '#2a3a4a', null); poly(g, [20, -7.4, 21, -4.6, 22, -7.4]); vul(g, '#fff', LIJN, .8);
    for (let i = 0; i < 2; i++) { const f = (t * 1.2 + i / 2) % 1; g.globalAlpha = (1 - f) * .6; ell(g, 28 + f * 8, -9 - f * 4, 2 + f * 3, 1.6 + f * 2); g.fillStyle = '#eaf6ff'; g.fill(); } g.globalAlpha = 1;
  },
  sp(g, e, t, b) {
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const z = Math.sin(t * 12 + i * 1.6 + (s > 0 ? 0 : Math.PI)) * 2.5, kx = s * (10 + i * 2) + (i - 1.5) * 4, ky = -14 - i; lijn(g, (i - 1.5) * 3, -8, kx, ky, LIJN, 3.4); lijn(g, kx, ky, kx + s * 5 + z, 0, LIJN, 3.4); lijn(g, (i - 1.5) * 3, -8, kx, ky, '#3a2f4a', 1.8); lijn(g, kx, ky, kx + s * 5 + z, 0, '#3a2f4a', 1.8); }
    ell(g, -7, -11, 10, 9); vul(g, '#2f2640', LIJN, 2); gloed(g, -7, -12, 9, 'rgba(190,110,255,A)', .5);
    poly(g, [-7, -17, -3, -12, -7, -6, -11, -12]); vul(g, '#c06aff', LIJN, 1.2); ell(g, -11, -15, 3, 2); g.fillStyle = 'rgba(255,255,255,.2)'; g.fill();
    ell(g, 6, -8, 6.5, 6); vul(g, '#3a2f4a', LIJN, 2);
    for (const [ex, ey, er] of [[8, -10, 1.6], [10.5, -7.5, 1.3], [5.5, -11.5, 1.1], [11, -10.4, .9]]) { ell(g, ex, ey, er, er); g.fillStyle = '#ff5a8a'; g.fill(); }
    for (const s of [-1, 1]) { poly(g, [10, -5 + s, 14, -3 + s * 2.4, 10.5, -3 + s]); vul(g, '#fff8e0', LIJN, .8); }
  },
  spk(g, e, t, b) {
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const z = Math.sin(t * 16 + i * 2 + (s > 0 ? 0 : Math.PI)) * 1.5; lijn(g, 0, -4, s * (5 + i) + (i - 1) * 2, -7, LIJN, 1.6); lijn(g, s * (5 + i) + (i - 1) * 2, -7, s * (7 + i) + (i - 1) * 3 + z, 0, LIJN, 1.6); }
    ell(g, -2, -5, 4.6, 4.2); vul(g, '#2f2640', LIJN, 1.4); ell(g, 3, -4, 3, 2.8); vul(g, '#3a2f4a', LIJN, 1.4); ell(g, 4.4, -4.6, .9, .9); g.fillStyle = '#ff5a8a'; g.fill();
  },
  ru(g, e, t, b) {
    for (const [x, s] of [[-9, 1], [-5, -1], [5, 1], [9, -1]]) poot(g, x, -7, 7, b * 4.5 * s, 3, '#5a4030');
    g.beginPath(); g.ellipse(0, -12, 15, 9, 0, 0, TAU); vul(g, '#7a5a40', LIJN, 2); ell(g, -2, -15, 10, 4); g.fillStyle = '#8f6c4e'; g.fill();
    for (let x = -11; x <= 5; x += 4) { poly(g, [x - 1.6, -20, x, -25, x + 1.6, -20]); vul(g, '#3a2a1c', LIJN, 1); }
    lijn(g, -15, -13, -19, -17 + b * 2, LIJN, 2.4);
    g.beginPath(); g.moveTo(10, -19); g.quadraticCurveTo(22, -19, 24, -11); g.lineTo(26, -8); g.lineTo(22, -6); g.quadraticCurveTo(14, -4, 10, -8); g.closePath(); vul(g, '#7a5a40', LIJN, 2);
    poly(g, [11, -19, 13, -25, 16, -19]); vul(g, '#7a5a40', LIJN, 1.5); oog(g, 18, -14, 1.7, '#ff5a3a'); ell(g, 25, -8.6, 2.2, 1.9); vul(g, '#c08a7a', LIJN, 1.2);
    g.beginPath(); g.moveTo(20, -7.5); g.quadraticCurveTo(24, -11, 23, -15); vul(g, null, LIJN, 3.4); g.beginPath(); g.moveTo(20, -7.5); g.quadraticCurveTo(24, -11, 23, -15); vul(g, null, '#fff8e0', 1.8);
    rr(g, -6, -22, 11, 5, 2); vul(g, '#9a3f33', LIJN, 1.4);
    poppetje(g, -1, -19 - Math.abs(b), { lijf: '#5a6a3a', hoed: 'helm', helmkleur: '#6f6a60', s: .95 });
    lijn(g, 5, -24, 17, -42, LIJN, 3); lijn(g, 5, -24, 17, -42, '#8a5a33', 1.6); poly(g, [15.5, -40, 19, -48, 19.5, -41]); vul(g, '#c9ced6', LIJN, 1); poly(g, [12, -36, 4, -37 + b, 10, -31]); vul(g, '#cf4034', LIJN, 1.2);
  },
  gh(g, e, t, b) {
    g.globalAlpha = .8; gloed(g, 0, -16, 26, 'rgba(190,230,255,A)', .5);
    g.beginPath(); g.moveTo(-10, -14); g.bezierCurveTo(-11, -34, 11, -34, 10, -14); g.lineTo(11, -2 + b * 2); g.lineTo(6, -6); g.lineTo(3, 0 - b * 2); g.lineTo(-1, -5); g.lineTo(-5, 1 + b * 2); g.lineTo(-8, -5); g.lineTo(-12, -1); g.closePath(); vul(g, '#e6f2fa', '#6f8aa8', 2);
    g.beginPath(); g.moveTo(-6, -15); g.bezierCurveTo(-7, -29, 5, -30, 5, -16); g.fillStyle = '#ffffff'; g.fill();
    for (const x of [-3.6, 4]) { g.beginPath(); g.ellipse(x, -19, 2.4, 3.6, 0, 0, TAU); vul(g, '#2a3a52', null); }
    g.beginPath(); g.ellipse(.4, -12, 2.6, 3.4, 0, 0, TAU); vul(g, '#2a3a52', null);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 9, -17); g.quadraticCurveTo(s * 17, -18 + b * 3, s * 16, -10 + b * 3); vul(g, null, '#6f8aa8', 4.4); g.beginPath(); g.moveTo(s * 9, -17); g.quadraticCurveTo(s * 17, -18 + b * 3, s * 16, -10 + b * 3); vul(g, null, '#e6f2fa', 2.6); }
    g.strokeStyle = '#7a8894'; g.lineWidth = 1.4; for (let i = 0; i < 3; i++) { ell(g, -13 - i * 3.4, -6 + i * 2.6 + b, 2, 1.5); g.stroke(); }
    g.globalAlpha = 1;
  },
  sk(g, e, t, b) {
    if (e.rust > 0) { for (const [x, y, a] of [[-7, -1, .3], [3, -2, -.5], [8, 0, 1.2], [-2, -4, 0]]) { g.save(); g.translate(x, y); g.rotate(a); rr(g, -5, -1.4, 10, 2.8, 1.4); vul(g, '#efe8d4', LIJN, 1.2); g.restore(); } ell(g, 0, -7, 5, 4.6); vul(g, '#efe8d4', LIJN, 1.5); ell(g, -1.6, -7.4, 1.2, 1.5); vul(g, LIJN, null); ell(g, 1.8, -7.4, 1.2, 1.5); vul(g, LIJN, null); gloed(g, 0, -6, 14, 'rgba(140,255,200,A)', .4 + Math.sin(t * 8) * .2); return; }
    poot(g, -3, -9, 9, b * 2.5, 2, '#efe8d4'); poot(g, 3, -9, 9, -b * 2.5, 2, '#efe8d4');
    rr(g, -6, -22, 12, 14, 3); vul(g, '#6a5a4a', LIJN, 1.8); for (const y of [-19, -15.5, -12]) lijn(g, -4.5, y, 4.5, y, '#efe8d4', 1.8); lijn(g, 0, -21, 0, -10, '#efe8d4', 1.6);
    g.save(); g.translate(-8, -14); ell(g, 0, 0, 6.5, 8); vul(g, '#7a6a4a', LIJN, 1.8); ell(g, 0, 0, 2.4, 2.8); vul(g, '#b98a3a', LIJN, 1); lijn(g, -4, -5, 4, 5, 'rgba(0,0,0,.35)', 1); g.restore();
    ell(g, 1, -27, 6, 5.5); vul(g, '#efe8d4', LIJN, 1.8); ell(g, -.6, -27.5, 1.5, 1.9); vul(g, LIJN, null); ell(g, 3.6, -27.5, 1.5, 1.9); vul(g, LIJN, null); gloed(g, 1.5, -27.5, 6, 'rgba(140,255,200,A)', .6);
    lijn(g, -1, -23.4, 4.4, -23.4, LIJN, 1); for (const x of [0, 1.7, 3.4]) lijn(g, x, -24.4, x, -22.4, LIJN, .8);
    g.beginPath(); g.arc(1, -29, 6.4, Math.PI, 0); g.closePath(); vul(g, '#7a6a5a', LIJN, 1.6); poly(g, [-1, -35, 1, -41, 3, -35]); vul(g, '#7a6a5a', LIJN, 1.3);
    g.save(); g.translate(8, -16); g.rotate(.3 + (e.blok ? Math.sin(t * 9) * .8 : b * .15)); lijn(g, 0, 3, 0, -17, LIJN, 3.8); lijn(g, 0, 3, 0, -17, '#a8a290', 2.2); lijn(g, -3.4, 0, 3.4, 0, '#6b4526', 2.4); g.restore();
  },
  ak(g, e, t, b) {
    const gl = .5 + Math.sin(t * 6 + e.wiebel) * .25; gloed(g, 0, -20, 30, 'rgba(255,110,40,A)', .3 + gl * .2);
    poot(g, -5, -9, 9, b * 2.2, 5, '#2a2422'); poot(g, 5, -9, 9, -b * 2.2, 5, '#2a2422');
    rr(g, -13, -30, 26, 24, 8); vul(g, '#3a302c', LIJN, 2.2);
    g.strokeStyle = 'rgba(255,' + Math.round(110 + gl * 90) + ',40,.95)'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-9, -26); g.lineTo(-4, -20); g.lineTo(-8, -14); g.moveTo(-4, -20); g.lineTo(3, -18); g.lineTo(7, -24); g.moveTo(3, -18); g.lineTo(5, -10); g.stroke();
    for (const s of [-1, 1]) { poly(g, [s * 9, -31, s * 19, -28, s * 17, -20, s * 9, -24]); vul(g, '#4a3d38', LIJN, 1.8); poly(g, [s * 13, -30, s * 16, -38, s * 18, -29]); vul(g, '#2a2422', LIJN, 1.3); }
    { const f = Math.sin(t * 15) * 1.6; poly(g, [-18, -30, -15, -42 - f, -11, -31]); vul(g, '#ff9a2a', '#c9401a', 1.2); poly(g, [-16.4, -31, -15, -37 - f * .5, -13.4, -31]); g.fillStyle = '#ffe27a'; g.fill(); }
    rr(g, -8, -44, 17, 15, 5); vul(g, '#2a2422', LIJN, 2); rr(g, -4, -39, 12, 4, 1.5); vul(g, '#ffb03a', LIJN, 1); gloed(g, 2, -37, 8, 'rgba(255,170,60,A)', .7);
    poly(g, [-7, -43, -11, -52, -3, -44]); vul(g, '#2a2422', LIJN, 1.4); poly(g, [8, -43, 12, -52, 4, -44]); vul(g, '#2a2422', LIJN, 1.4);
    g.save(); g.translate(16, -20); g.rotate(.35 + (e.blok ? Math.sin(t * 7) * .9 : b * .12)); lijn(g, 0, 8, 0, -24, LIJN, 4.6); lijn(g, 0, 8, 0, -24, '#4a3020', 2.6); g.beginPath(); g.moveTo(0, -27); g.quadraticCurveTo(13, -30, 12, -16); g.quadraticCurveTo(5, -18, 0, -15); g.closePath(); vul(g, '#5d6470', LIJN, 1.8); g.strokeStyle = '#ff8a2a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(11.5, -27); g.quadraticCurveTo(13.5, -22, 11.5, -17); g.stroke(); g.restore();
  },
  b0(g, e, t, b) {       // Krabbenkoning
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const z = Math.sin(t * 9 + i * 2 + (s > 0 ? 0 : Math.PI)) * 3; lijn(g, s * 14, -12, s * (26 + i * 3), -16 + i * 4, LIJN, 5); lijn(g, s * (26 + i * 3), -16 + i * 4, s * (30 + i * 4) + z, 0, LIJN, 5); lijn(g, s * 14, -12, s * (26 + i * 3), -16 + i * 4, '#c8502a', 3); lijn(g, s * (26 + i * 3), -16 + i * 4, s * (30 + i * 4) + z, 0, '#c8502a', 3); }
    g.beginPath(); g.ellipse(0, -18, 26, 17, 0, 0, TAU); vul(g, '#d85a2e', LIJN, 2.4); ell(g, -4, -24, 17, 8); g.fillStyle = '#ee7a48'; g.fill();
    for (const [sx, sy] of [[-14, -20], [-4, -28], [8, -24], [16, -16], [-8, -12]]) { ell(g, sx, sy, 2.6, 2); g.fillStyle = '#b84220'; g.fill(); }
    for (const s of [-1, 1]) { const kn = Math.abs(Math.sin(t * 4 + s)) * .5; g.save(); g.translate(s * 24, -26); g.scale(s, 1); lijn(g, 0, 0, 12, -12, LIJN, 7); lijn(g, 0, 0, 12, -12, '#c8502a', 4.4); g.translate(14, -16); g.save(); g.rotate(-kn); g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-2, -16, 14, -12); g.quadraticCurveTo(6, -6, 4, 2); g.closePath(); vul(g, '#ee7a48', LIJN, 2); g.restore(); g.save(); g.rotate(kn); g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(4, 8, 14, 0); g.quadraticCurveTo(6, -1, 2, -4); g.closePath(); vul(g, '#d85a2e', LIJN, 2); g.restore(); g.restore(); }
    for (const s of [-1, 1]) { lijn(g, s * 7, -33, s * 9, -42, LIJN, 3.4); lijn(g, s * 7, -33, s * 9, -42, '#d85a2e', 1.8); oog(g, s * 9, -44, 3.4); }
    for (let i = 0; i < 5; i++) { const cx = -10 + i * 5; poly(g, [cx - 2.4, -34, cx, -42 - (i % 2 ? 0 : 4), cx + 2.4, -34]); vul(g, '#ff9ac0', LIJN, 1.2); }
  },
  b1(g, e, t, b) {       // Reuzenram
    for (const [x, s] of [[-16, 1], [-9, -1], [9, 1], [16, -1]]) poot(g, x, -12, 12, b * 4 * s, 5, '#3a3430');
    kruin(g, [[-14, -26, 13], [0, -30, 15], [14, -26, 13], [-7, -20, 12], [8, -19, 12]], ['#cfc8ba', '#f6f1e6', '#ffffff']);
    g.beginPath(); g.moveTo(18, -34); g.quadraticCurveTo(34, -34, 36, -22); g.lineTo(34, -14); g.quadraticCurveTo(26, -12, 20, -18); g.closePath(); vul(g, '#3a3430', LIJN, 2.2);
    for (const s of [0, 1]) { g.beginPath(); g.arc(22 + s * 2, -34, 9 - s * 3, .4, Math.PI * 1.7); vul(g, null, LIJN, 6.5); g.beginPath(); g.arc(22 + s * 2, -34, 9 - s * 3, .4, Math.PI * 1.7); vul(g, null, '#c9a86a', 4); }
    oog(g, 29, -26, 2.4, '#ffd24a'); ell(g, 35, -17, 2.2, 1.6); vul(g, '#7a5a5a', null); lijn(g, 27, -29.5, 33, -27.5, LIJN, 2);
    rr(g, -8, -44, 16, 5, 2); vul(g, '#3f5aa8', LIJN, 1.5); for (let i = 0; i < 3; i++) { const cx = -5 + i * 5; poly(g, [cx - 2, -44, cx, -50, cx + 2, -44]); vul(g, '#e6c230', LIJN, 1.1); }
  },
  b2(g, e, t, b) {       // Zwammenvorst
    poot(g, -8, -8, 8, b * 2.5, 7, '#e2d8bc'); poot(g, 8, -8, 8, -b * 2.5, 7, '#e2d8bc');
    poly(g, [-15, -6, -11, -36, 11, -36, 15, -6]); vul(g, '#f2e8cf', LIJN, 2.4); poly(g, [3, -7, 3, -35, 10, -35, 14, -7]); g.fillStyle = 'rgba(120,100,70,.22)'; g.fill();
    for (const s of [-1, 1]) { g.save(); g.translate(s * 13, -28); g.rotate(s * (.5 + b * .15)); rr(g, -4, 0, 8, 18, 4); vul(g, '#f2e8cf', LIJN, 2); ell(g, 0, 19, 5.5, 4.6); vul(g, '#e2d8bc', LIJN, 1.8); g.restore(); }
    oog(g, -5, -24, 3); oog(g, 6, -24, 3); g.beginPath(); g.arc(.5, -16, 6, .15, Math.PI - .15); vul(g, '#5a2a2a', LIJN, 1.5); for (const x of [-2.5, 1, 4]) { poly(g, [x - 1.2, -15.6, x, -12.4, x + 1.2, -15.6]); vul(g, '#fff', LIJN, .7); }
    g.beginPath(); g.ellipse(0, -36, 34, 26, 0, Math.PI, 0); g.quadraticCurveTo(0, -27, -34, -36); g.closePath(); vul(g, '#8a44b4', LIJN, 2.4);
    g.beginPath(); g.ellipse(-5, -41, 24, 16, 0, Math.PI, 0); g.closePath(); g.fillStyle = '#b077e0'; g.fill();
    for (const [sx, sy, sr] of [[-18, -44, 5], [2, -54, 6], [20, -42, 4.5], [-4, -42, 3], [12, -52, 2.6]]) { ell(g, sx, sy, sr, sr * .8); g.fillStyle = '#fff6e0'; g.fill(); }
    gloed(g, 0, -50, 30, 'rgba(210,150,255,A)', .3);
  },
  b3(g, e, t, b) {       // IJsreus
    gloed(g, 0, -34, 44, 'rgba(160,220,255,A)', .3);
    poot(g, -9, -10, 10, b * 2.2, 8, '#8fbfe0'); poot(g, 9, -10, 10, -b * 2.2, 8, '#8fbfe0');
    poly(g, [-18, -8, -22, -34, -10, -50, 10, -50, 22, -34, 18, -8]); vul(g, '#a8d8f4', LIJN, 2.4); poly(g, [-18, -8, -22, -34, -10, -50, -4, -30, -8, -8]); g.fillStyle = '#d4eefc'; g.fill(); poly(g, [8, -8, 6, -30, 10, -50, 22, -34, 18, -8]); g.fillStyle = 'rgba(40,90,150,.25)'; g.fill();
    for (const [x, y, hh] of [[-16, -42, 14], [-6, -52, 18], [6, -52, 14], [16, -42, 12]]) { poly(g, [x - 4, y, x, y - hh, x + 4, y]); vul(g, '#e6f6ff', LIJN, 1.5); }
    for (const s of [-1, 1]) { g.save(); g.translate(s * 21, -38); g.rotate(s * (.35 + b * .1)); poly(g, [-6, 0, 6, 0, 5, 24, -5, 24]); vul(g, '#a8d8f4', LIJN, 2); poly(g, [-7, 24, 0, 34, 7, 24]); vul(g, '#d4eefc', LIJN, 1.8); g.restore(); }
    rr(g, -9, -40, 18, 7, 3); vul(g, '#1f3a5a', LIJN, 1.5); for (const x of [-4, 4]) { ell(g, x, -36.5, 2.2, 1.7); g.fillStyle = '#9ff0ff'; g.fill(); gloed(g, x, -36.5, 6, 'rgba(160,240,255,A)', .8); }
    lijn(g, -6, -28, 6, -28, LIJN, 2); for (const x of [-4, 0, 4]) { poly(g, [x - 1.6, -28, x, -23, x + 1.6, -28]); vul(g, '#fff', LIJN, .8); }
  }
};
const VIJMAAT = { b4: ['sp', 2.1], b5: ['ru', 1.8], b6: ['sj', 1.9], b7: ['sk', 1.9] };

/* ---------- gerenderde vijanden (sprites.js, gemaakt door render/) ----------
   Heeft het manifest een figuur 'vij-<type>' en is het beeld geladen, dan tekent tekenVijand die; anders de vectortekening hierboven.
   Animaties in een vijandsheet: loop (verplicht, lus), aanval (een keer, met raakbeeld; het eerste beeld is de vechthouding), rust (lus: stilstaan;
   bij een herrijzer het neerliggen bij e.rust > 0), herrijs (een keer: opstaan aan het eind daarvan), sta (lus: stilstaan, voor herrijzers) en extra
   (een keer, met raakbeeld: roepen of helen).
   Zie render/LEESMIJ.md onder Vijanden. */
const VIJZWEEF = { dw: 1, vl: 1, gh: 1 };      // zwevers en vliegers: hun lus loopt op tijd door, ook als ze stilstaan
const VIJRUST = 2.2;                           // zo lang ligt een herrijzer (zie raak in spel.js)
const vijSprite = e => 'vij-' + e.t;
function vijHoogte(e) {      // hoogte van de figuur boven zijn voeten in veldpunten (voor levensbalk en effecten)
  const m = typeof spriteInfo === 'function' && spriteInfo(vijSprite(e));
  return m && spriteBeeld(vijSprite(e)) ? m.hoog * m.schaal : (e.d.hoog || e.d.r * 2 + 16) - 4;
}
/* laadVijandBeelden(types): beelden alvast laden zodat een vijand niet eerst als tekening verschijnt. Zonder lijst: wie er in de wachtrij staat
   en wie er in de volgende golf komt, met hun kroost en opgeroepen hulp. */
function laadVijandBeelden(types) {
  if (typeof spriteBeeld !== 'function' || typeof SPRITES === 'undefined') return;
  const gehad = {}, doe = t => { const d = VIJ[t]; if (!d || gehad[t]) return; gehad[t] = 1; spriteBeeld('vij-' + t); if (d.kroost) doe(d.kroost.t); if (d.roept) doe(d.roept.t); };
  if (types) { for (const t of types) doe(t); return; }
  if (typeof G === 'undefined' || !G) return;
  for (const w of G.wachtrij || []) doe(w.t);
  for (const n of [G.wave - 1, G.wave]) for (const gr of (G.waves && G.waves[n]) || []) doe(gr.t);
}
let vijLaadKlok = -9;
/* vijAnimatie: welke animatie bij de toestand van de vijand hoort en het moment daarin (s). Het derde getal is 1 als hij een stilstaand beeld vasthoudt. */
function vijAnimatie(e, tijd, id, m) {
  const A = m.anim, d = e.d, eens = m.eens || {}, wiebel = e.wiebel || 0;
  if (e.rust > 0 && (A.rust || A.herrijs)) {      // een herrijzer ligt neer; het opstaan eindigt precies als hij weer meedoet
    const op = A.herrijs ? spriteDuur(id, 'herrijs') : 0;
    if (op && e.rust <= op) return ['herrijs', op - e.rust, 0];
    if (A.rust) return ['rust', 'rust' in eens ? VIJRUST - e.rust : tijd + wiebel, 0];
  }
  if (A.extra && (d.roept || d.heelt)) {      // roepen of helen: het raakbeeld valt op het moment zelf
    const raak = spriteRaak(id, 'extra'), teller = d.roept ? e.roep : e.heel;
    if (e.daadT != null && tijd >= e.daadT && tijd - e.daadT < spriteDuur(id, 'extra') - raak) return ['extra', raak + tijd - e.daadT, 0];
    if (teller <= raak && !(e.rust > 0)) return ['extra', raak - teller, 0];
  }
  if (A.extra && !d.roept && !d.heelt && e.daadT != null) {      // schieten, werpen, betoveren of trekken: eerst richten, dan het schot
    const raak = spriteRaak(id, 'extra'), na = tijd - e.daadT, voor = d.spuug && na < 4 ? (e.spuugIn || 0) - tijd : 9;
    if (na >= 0 && na < spriteDuur(id, 'extra') - raak) return ['extra', raak + na, 0];
    if (voor >= 0 && voor <= raak && e.blok == null) return ['extra', raak - voor, 0];
  }
  const zweeft = VIJZWEEF[e.t], lus = zweeft ? tijd + wiebel : (e.afst || 0) / d.sp + wiebel;      // lopen: de pas volgt de afgelegde weg, dus traag = langzamer en stilstaan = stil
  if (e.blok && A.aanval && !(e.verlamd > 0)) {
    const raak = spriteRaak(id, 'aanval'), s = e.blok;
    if (e.slagT != null && tijd >= e.slagT && tijd - e.slagT < spriteDuur(id, 'aanval') - raak) return ['aanval', raak + tijd - e.slagT, 0];      // doorzwaai na de klap
    if (e.aanval <= raak && Math.hypot(s.x - e.x, s.y - e.y) < d.r + 16) return ['aanval', Math.max(0, raak - e.aanval), 0];                      // uithaal: het raakbeeld valt op de klap
  }
  if (e.blok || e.verlamd > 0) {      // staat stil
    if (zweeft) return ['loop', lus, 0];
    if (A.sta) return ['sta', tijd + wiebel, 0];
    if (A.rust && !d.herrijs && !('rust' in eens)) return ['rust', tijd + wiebel, 0];
    return A.aanval ? ['aanval', 0, 1] : ['loop', lus, 1];
  }
  return ['loop', lus, 0];
}
const vijFlitsDoek = {};
function vijFlits(g, id, m, anim, t, x, y, kijk, sy, sterkte) {      // witte flits bij een treffer in de vorm van het beeld zelf
  const c = m.cel; let doek = vijFlitsDoek[c];
  if (!doek) { doek = vijFlitsDoek[c] = document.createElement('canvas'); doek.width = doek.height = c; }
  const o = doek.getContext('2d'); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, c, c);
  if (!tekenSprite(o, id, anim, t, m.anker[0], m.anker[1], 1, 1 / m.schaal)) return;
  o.globalCompositeOperation = 'source-atop'; o.fillStyle = '#fff'; o.fillRect(0, 0, c, c);
  g.save(); g.translate(x, y); g.scale(kijk * m.schaal, m.schaal * sy); g.globalAlpha = sterkte; g.drawImage(doek, -m.anker[0], -m.anker[1]); g.restore();
}
function tekenVijandSprite(g, e, tijd, x, y, kijk) {      // false = geen beeld (nog niet geladen of niet gemaakt): teken dan de vectorfiguur
  if (typeof tekenSprite !== 'function') return false;
  const id = vijSprite(e), m = spriteInfo(id); if (!m || !spriteBeeld(id)) return false;
  const [anim, t, stil] = vijAnimatie(e, tijd, id, m), sy = stil ? 1 + .012 * Math.sin(tijd * 4 + (e.wiebel || 0)) : 1;      // een vastgehouden beeld ademt licht
  g.save(); g.translate(x, y); g.scale(1, sy);
  const ok = tekenSprite(g, id, anim, t, 0, 0, kijk, e.maat || 1);
  g.restore();
  if (ok && e.wit > 0) vijFlits(g, id, m, anim, t, x, y, kijk, sy, .6);
  return ok;
}

function tekenVijand(g, e, tijd) {
  const d = e.d, bob = Math.sin(tijd * 9 + e.wiebel), kijk = e.dx >= 0 ? 1 : -1;
  let x = e.x, y = e.y;
  if (tijd - vijLaadKlok > 1 || tijd < vijLaadKlok) { vijLaadKlok = tijd; laadVijandBeelden(); }
  if (e.graaft) { ell(g, x, y + 2, d.r * 1.15, d.r * .5); g.fillStyle = 'rgba(60,40,24,.55)'; g.fill(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + tijd * 5; ell(g, x + Math.cos(a) * d.r * .7, y - 2 + Math.sin(a) * d.r * .26 - Math.abs(Math.sin(tijd * 11 + i)) * 4, d.r * .32, d.r * .26); g.fillStyle = i % 2 ? '#8a6a45' : '#a5835a'; g.fill(); } return; }
  const vaag = e.weggedoken; if (vaag) { g.save(); g.globalAlpha = .13 + .07 * Math.sin(tijd * 5 + e.wiebel); }
  tekenVijandHeel(g, e, tijd, d, bob, kijk, x, y); if (vaag) g.restore();
}
function tekenVijandHeel(g, e, tijd, d, bob, kijk, x, y) {
  if (e.lucht) y -= e.lucht;
  if (e.a_snel && e.a_snel > G.tijd) { g.save(); g.globalAlpha = .5; ell(g, x, e.y + 1, d.r * 1.1, d.r * .45); g.strokeStyle = '#ffd76a'; g.lineWidth = 1.6; g.stroke(); g.restore(); }
  if (e.a_pantser && e.a_pantser > G.tijd) { g.save(); g.globalAlpha = .55; ell(g, x, e.y + 1, d.r * 1.2, d.r * .5); g.strokeStyle = '#9fc4ff'; g.lineWidth = 2; g.stroke(); g.restore(); }
  if (d.vlieg) { grondschaduw(g, x, y + 2, 9, 3.4); y -= 26 + bob * 3; }
  else grondschaduw(g, x, y + 2, d.r * .95, d.r * .36);
  let hoog = (d.hoog || d.r * 2 + 16) - 4, vlam = d.r;      // bovenkant van de figuur en de plek van het vlammetje, boven de voeten
  if (tekenVijandSprite(g, e, tijd, x, y, kijk)) { const m = spriteInfo(vijSprite(e)); hoog = m.hoog * m.schaal + 3; vlam = Math.max(d.r * .8, hoog * .62); }
  else {
    const alias = VIJMAAT[e.t], maat = alias ? alias[1] : 1, stil = e.blok ? Math.sin(tijd * 10 + e.wiebel) * 1.5 : 0;
    g.save(); g.translate(x + stil * kijk, y); g.scale(kijk * maat, maat);
    const kunst = VIJKUNST[alias ? alias[0] : e.t]; if (kunst) kunst(g, e, tijd, e.blok ? 0 : bob);
    else { const h = (d.hoog || 30) * (e.maat || 1), k = d.kleuren || ['#5a6a7a']; ell(g, 0, -h * .45, d.r * .8, h * .45); vul(g, k[0], LIJN, 2); for (const z of [-1, 1]) { ell(g, d.r * .25 + z * 3, -h * .6, 1.7, 2); g.fillStyle = '#fff'; g.fill(); } }      // het beeld van dit monster is nog onderweg
    if (alias) {      // veldheren op basis van een gewone vijand krijgen een kroon
      const ky = { sp: -22, ru: -46, sj: -34, sk: -40 }[alias[0]], kx = alias[0] === 'sp' ? -7 : 0;
      for (let i = 0; i < 3; i++) { const cx = kx - 4 + i * 4; poly(g, [cx - 2, ky, cx, ky - 5 - (i === 1 ? 2 : 0), cx + 2, ky]); vul(g, '#e6c230', LIJN, 1); }
    }
    g.restore();
    if (e.wit > 0) { g.save(); g.globalAlpha = .42; g.globalCompositeOperation = 'lighter'; ell(g, x, y - d.r * .7, d.r * .95 * maat, d.r * 1.15 * maat); g.fillStyle = '#fff'; g.fill(); g.restore(); }
  }
  if (e.schild > 0) { g.save(); g.globalAlpha = .28 + .2 * e.schild / e.schildMax; ell(g, x, y - hoog * .5, d.r * 1.35, hoog * .62); g.fillStyle = '#9fd0ff'; g.fill(); g.globalAlpha = .8; g.strokeStyle = '#dff0ff'; g.lineWidth = 1.5; g.stroke(); g.restore(); }
  if (e.traag > 0) { g.strokeStyle = 'rgba(150,220,255,.9)'; g.lineWidth = 2; ell(g, x, e.y + 1, d.r, d.r * .4); g.stroke(); }
  if (e.brand > 0) { const f = Math.sin(tijd * 20 + e.wiebel) * 2; poly(g, [x - 4, y - vlam, x, y - vlam - 11 - f, x + 4, y - vlam]); vul(g, '#ff9a2a', '#c9401a', 1.2); }
  if (e.hp < e.max && !(e.rust > 0)) balk(g, x, y - hoog - 4, d.baas ? 54 : Math.max(18, d.r * 2), e.hp / e.max, d.baas ? '#e2473d' : '#e2643d');
}
