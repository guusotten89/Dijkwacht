'use strict';
/* Dijkwacht: sporen in de grond. Een bom slaat een krater in het pad die een paar seconden blijft liggen, een skelet laat een open graf achter. De vormen worden een keer getekend en daarna als plaatje neergelegd. */
const GRONDKLEUR = { gras: ['#7a5a38', '#b08a5a', '#3a2616'], zee: ['#b08a58', '#e2c48c', '#5a4026'], bos: ['#5a4630', '#8a7050', '#261c12'], dorp: ['#7a6248', '#ab9270', '#382a1c'], jungle: ['#8a6238', '#c09456', '#3c2816'], ijs: ['#8aa2ba', '#e6f0f8', '#3a4c62'], stad: ['#6a645e', '#a09a90', '#2a2624'], vuur: ['#4a3a38', '#7a6460', '#180e0c'] };
const kraterBeeld = {};
function maakKrater(soort, thema, k) {      // 160 bij 100 beeldpunten, het gat is ongeveer 88 bij 46
  const c = document.createElement('canvas'); c.width = 176; c.height = 112; const g = c.getContext('2d'), [aarde, licht, diep] = GRONDKLEUR[thema] || GRONDKLEUR.gras, r = zaadRng(k * 71 + soort.length * 13 + thema.length), cx = 88, cy = 56, graf = soort === 'graf';
  const rand = (s, ruw, dy) => { g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, q = 1 + ruw[i % 26]; const x = cx + Math.cos(a) * 44 * s * q, y = cy + (dy || 0) + Math.sin(a) * 23 * s * q; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); }, ruis = m => Array.from({ length: 26 }, () => (r() - .5) * m);
  if (!graf) { const roet = g.createRadialGradient(0, 0, 10, 0, 0, 84); roet.addColorStop(0, 'rgba(20,14,10,.75)'); roet.addColorStop(.55, 'rgba(24,17,12,.38)'); roet.addColorStop(1, 'rgba(24,17,12,0)'); g.save(); g.translate(cx, cy); g.scale(1, .58); g.fillStyle = roet; g.fillRect(-90, -96, 180, 192); g.restore();
    g.strokeStyle = 'rgba(22,15,10,.45)'; g.lineCap = 'round'; for (let i = 0; i < 15; i++) { const a = r() * TAU, l = 52 + r() * 28; g.lineWidth = 1.5 + r() * 3; g.beginPath(); g.moveTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 24); g.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l * .55); g.stroke(); } }      // roet en de stralen van de klap
  const r1 = ruis(.2), r2 = ruis(.14); rand(1.2, r1, 2); g.fillStyle = diep; g.globalAlpha = .55; g.fill(); g.globalAlpha = 1;
  rand(1.16, r1); let v = g.createLinearGradient(0, cy - 28, 0, cy + 28); v.addColorStop(0, aarde); v.addColorStop(1, licht); g.fillStyle = v; g.fill();      // de opgeworpen wal vangt licht aan de voorkant
  rand(.94, r2, -1); v = g.createLinearGradient(0, cy - 22, 0, cy + 22); v.addColorStop(0, '#0c0806'); v.addColorStop(.45, diep); v.addColorStop(1, aarde); g.fillStyle = v; g.fill();
  g.save(); rand(.94, r2, -1); g.clip(); g.fillStyle = 'rgba(0,0,0,.5)'; ell(g, cx - 3, cy - 13, 40, 13); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, cx, cy - 1, 25, 11); g.fill(); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? aarde : licht; g.globalAlpha = .55; ell(g, cx + (r() - .5) * 66, cy + 9 + r() * 10, 1.5 + r() * 3, 1 + r() * 1.8); g.fill(); } g.restore();
  for (let i = 0; i < (graf ? 16 : 26); i++) { const a = r() * TAU, l = 46 + r() * (graf ? 14 : 34), x = cx + Math.cos(a) * l, y = cy + Math.sin(a) * l * .55, s = 1.4 + r() * 3.4; g.fillStyle = 'rgba(0,0,0,.35)'; ell(g, x + .6, y + s * .55, s, s * .55); g.fill(); g.fillStyle = r() < .5 ? aarde : licht; ell(g, x, y, s, s * .72); g.fill(); g.fillStyle = 'rgba(255,255,255,.22)'; ell(g, x - s * .25, y - s * .25, s * .45, s * .3); g.fill(); }      // kluiten
  return c;
}
function maakSchroeiplek(k) {      // op een brug: roet en een paar gespleten planken, geen gat
  const c = document.createElement('canvas'); c.width = 176; c.height = 112; const g = c.getContext('2d'), r = zaadRng(k * 53 + 7), v = g.createRadialGradient(0, 0, 4, 0, 0, 62); v.addColorStop(0, 'rgba(14,9,6,.88)'); v.addColorStop(.5, 'rgba(20,13,9,.55)'); v.addColorStop(1, 'rgba(20,13,9,0)');
  g.save(); g.translate(88, 56); g.scale(1, .56); g.fillStyle = v; g.fillRect(-88, -100, 176, 200); g.restore();
  for (let i = 0; i < 9; i++) { const a = r() * TAU, l = 14 + r() * 40; g.save(); g.translate(88 + Math.cos(a) * l, 56 + Math.sin(a) * l * .52); g.rotate(r() * 3.1); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(-8, 0, 17, 5); g.fillStyle = i % 2 ? '#a8804e' : '#6a4a2c'; poly(g, [-8, -2, 5, -3, 9, 0, 4, 2, -7, 2]); g.fill(); g.restore(); }
  return c;
}
function opBrug(x, y) {      // waar het pad een rivier kruist ligt een brug
  for (const v of (G.wereld && G.wereld.rivieren) || []) for (let i = 1; i < v.pts.length; i++) { const p = v.pts[i - 1], q = v.pts[i], ax = p.x ?? p[0], ay = p.y ?? p[1], dx = (q.x ?? q[0]) - ax, dy = (q.y ?? q[1]) - ay, u = klem(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); if (Math.hypot(ax + dx * u - x, ay + dy * u - y) < v.breed / 2 + 10) return true; }
  return false;
}
function kraterPlaat(soort, thema, k) { const s = soort + thema + k; return kraterBeeld[s] || (kraterBeeld[s] = soort === 'brug' ? maakSchroeiplek(k) : maakKrater(soort, thema, k)); }
function krater(x, y, straal) {
  if (!G.kraters) return; const s = klem(straal * .3, 9, 21); if (G.kraters.length > 24) G.kraters.shift();
  if (G.kraters.some(k => k.soort !== 'graf' && G.tijd - k.t < .5 && Math.hypot(k.x - x, k.y - y) < s)) return;      // een regen van bommetjes op een plek is een gat
  G.kraters.push({ soort: opBrug(x, y) ? 'brug' : 'bom', x, y: y + 2, s, k: ri(0, 3), kijk: Math.random() < .5 ? -1 : 1, t: G.tijd, duur: 5.5 });
  for (let i = 0; i < 7; i++) G.deeltjes.push({ x: x + rnd(-s, s) * .5, y, vx: rnd(-70, 70), vy: rnd(-120, -50), r: rnd(1.4, 3), leven: rnd(.4, .75), max: .75, kleur: (GRONDKLEUR[G.L.thema] || GRONDKLEUR.gras)[i % 3] });
}
function grafgat(x, y) { if (!G.kraters || opBrug(x, y)) return; if (G.kraters.length > 24) G.kraters.shift(); G.kraters.push({ soort: 'graf', x, y: y + 1, s: 9.5, k: ri(0, 1), kijk: 1, t: G.tijd, duur: 3.4 }); }
function tekenKraters(g, tijd) {
  for (const q of G.kraters) {
    const oud = tijd - q.t, a = klem((q.duur - oud) / 1.6, 0, 1); if (a <= 0 || oud < 0) continue; const u = Math.min(1, .55 + oud * 6), b = q.s * 4 * u, h = b * 112 / 176;
    g.save(); g.translate(q.x, q.y); g.globalAlpha = a; g.scale(q.kijk, 1); g.drawImage(kraterPlaat(q.soort, G.L.thema || 'gras', q.k), -b / 2, -h / 2, b, h);
    const heet = q.soort === 'graf' ? klem(1 - oud / 2.4, 0, 1) : klem(1 - oud / 1.7, 0, 1);
    if (heet > 0) { g.globalCompositeOperation = 'lighter'; const v = g.createRadialGradient(0, 0, 0, 0, 0, q.s); v.addColorStop(0, q.soort === 'graf' ? 'rgba(110,255,90,.75)' : 'rgba(255,150,50,.8)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = a * heet; g.scale(1, .52); g.fillStyle = v; ell(g, 0, 0, q.s, q.s); g.fill(); }
    g.restore();
    if (q.soort !== 'graf' && oud < 3.2) for (let i = 0; i < 3; i++) { const f = (oud * .55 + i / 3) % 1; g.globalAlpha = .2 * (1 - f) * klem((3.2 - oud), 0, 1) * Math.min(1, f * 5); g.fillStyle = '#4a4440'; ell(g, q.x + Math.sin(i * 2.4 + oud * 1.3) * 4 + f * 5, q.y - 3 - f * 26, 3 + f * 7, 3 + f * 6); g.fill(); }      // nasmeulen
  }
  g.globalAlpha = 1;
}
