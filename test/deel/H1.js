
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
      for (let i = 0; i < n; i++) { g.save(); g.translate(i * 6.6 - n * 3.3, (i - n / 2) * 6.6 * (p.dy || 0) + Math.sin(i * 2.3) * .8); g.rotate(Math.sin(i * 1.7) * .09); rr(g, -3.3, -1, 6.6, 3, 1); g.fillStyle = 'rgba(10,20,15,.3)'; g.fill(); rr(g, -2.9, -9, 5.8, 16, 1); vul(g, i % 2 ? hout : houtL, LIJN, 1.2); lijn(g, -1.4, -7, -1.4, 5, 'rgba(40,25,10,.35)', .9); g.restore(); }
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
