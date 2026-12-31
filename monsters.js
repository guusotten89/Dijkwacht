'use strict';
/* Dijkwacht: de krachten van de monsters uit het bestiarium (bestiarium.js). Elk monster heeft hooguit een paar vlaggen in zijn gegevens (d.graaf, d.storm, ...); hier staat wat ze doen.
   spel.js roept aan: monsterBegin (geboren), monsterTempo (elke stap, geeft de snelheidsfactor), monsterSchade (treffer bijstellen), monsterDood (gesneuveld), monsterDoor (haalde het einde), torenStil (mag deze toren schieten?). */
const grondDoel = (e, r) => { let b = null, bd = r * r; for (const s of G.soldaten) { if (s.dood || s.weg) continue; const d = (s.x - e.x) ** 2 + (s.y - e.y) ** 2; if (d < bd) { bd = d; b = s; } } if (G.held && !G.held.dood) { const d = (G.held.x - e.x) ** 2 + (G.held.y - e.y) ** 2; if (d < bd) b = G.held; } return b; };
const naasteToren = (e, r, f) => { let b = null, bd = r * r; for (const t of G.torens) { if (f && !f(t)) continue; const d = (t.plek.x - e.x) ** 2 + (t.plek.y - e.y) ** 2; if (d < bd) { bd = d; b = t; } } return b; };
const maten = (e, r) => G.vijanden.filter(o => o !== e && !o.dood && !(o.rust > 0) && (o.x - e.x) ** 2 + (o.y - e.y) ** 2 < r * r);
const straal = (x, y, x2, y2, kleur, dik) => G.deeltjes.push({ soort: 'bliksem', x, y, x2, y2, kleur, leven: .26, max: .26, vx: 0, vy: 0 });
const kring = (x, y, r, kleur, t) => G.deeltjes.push({ soort: 'ring', x, y, r, kleur, leven: t || .5, max: t || .5, vx: 0, vy: 0 });
function monsterBegin(e) {
  const d = e.d; e.klok = Math.random() * 1.5; e.oud = 0;
  if (d.graaf) e.graafIn = 1.5 + Math.random() * 3; if (d.onzichtbaar) e.weggedoken = true; if (d.schild) e.schild = e.schildMax = d.schild; if (d.klimt) e.klimIn = 2 + Math.random() * 3;
}
function monsterTempo(e, dt) {
  const d = e.d; let v = 1; e.oud += dt; e.klok -= dt;
  if (d.aura) { e.auraT = (e.auraT || 0) - dt; if (e.auraT <= 0) { e.auraT = .5; for (const o of maten(e, 95)) o['a_' + d.aura] = G.tijd + .7; if ((e.auraN = (e.auraN || 0) + 1) % 5 === 1) kring(e.x, e.y, 95, d.aura === 'snel' ? '#ffd76a' : '#9fc4ff', .6); } }
  if ((e.a_snel || 0) > G.tijd && !d.aura) v *= 1.3;
  if (d.woede && e.hp < e.max * .5) { v *= 1.65; if (!e.boos) { e.boos = true; stof(e.x, e.y - d.r * 2, '#ff6a3a', 8); } }
  if (d.storm && !e.gestormd && e.oud > d.storm) { if (!e.stormt) { e.stormt = true; stof(e.x, e.y, '#d8c9a8', 10); } v *= 2.1; }
  if (e.stormt && !e.gestormd && e.blok) { const s = e.blok; e.gestormd = true; e.blok = null; s.doel = null; s.hp -= e.d.schade[1] * 1.6; kring(e.x, e.y, 40, '#fff2c0', .3); stof(s.x, s.y - 8, '#e6c66a', 8); G.schud = Math.max(G.schud, .1); if (s.hp <= 0) { s.dood = true; s.terug = s.terugtijd || 10; laatRest(s, false); } e.verlamd = .5; }
  if (d.splitst && !e.deel && e.hp < e.max * .4) { e.deel = true; e.hp *= .5; e.maat = .7; maakVijand(e.t, e.pad, e.hpM, 1, Math.max(0, e.afst - 14), e.golf); const n = G.vijanden[G.vijanden.length - 1]; n.deel = true; n.max = e.max; n.hp = e.hp; n.maat = .7; n.zij = -e.zij; stof(e.x, e.y - d.r, (d.kleuren || ['#fff'])[0], 14); }
  if (d.wissel) { const w = Math.floor((G.tijd + e.wiebel) / 4) % 2; if (w !== e.wisselt) { e.wisselt = w; kring(e.x, e.y - d.r, d.r * 1.8, w ? '#d6a6ff' : '#dfe6ee', .4); } }
  if (d.dut && !e.blok) { e.dutIn = (e.dutIn == null ? 4 + Math.random() * 3 : e.dutIn) - dt; if (e.dut > 0) { e.dut -= dt; return 0; } if (e.dutIn <= 0) { e.dut = 2; e.dutIn = 9; } } else e.dut = 0;
  if (d.regenereert && e.hp < e.max && (e.geraakt || 0) < G.tijd - 1.6) { e.hp = Math.min(e.max, e.hp + e.max * .04 * dt); if (Math.random() < dt * 3) G.deeltjes.push({ x: e.x + rnd(-6, 6), y: e.y - rnd(4, d.r * 2), vx: 0, vy: -18, r: 2.2, kleur: '#8dff9a', leven: .6, max: .6 }); }
  if (d.onzichtbaar) {      // zichtbaar vlak bij een toren of soldaat, en daarna nog even
    if (e.blok || naasteToren(e, 92) || (e.verraden || 0) > G.tijd) { if (e.weggedoken) { e.weggedoken = false; stof(e.x, e.y - d.r, '#cfd6ff', 6); } if (e.blok || naasteToren(e, 92)) e.verraden = G.tijd + 2.4; } else e.weggedoken = true;
  }
  if (d.graaf && !e.blok) {
    e.graafIn -= dt;
    if (e.graaft) { v *= 1.5; if (Math.random() < dt * 14) G.deeltjes.push({ x: e.x + rnd(-7, 7), y: e.y + rnd(-2, 3), vx: rnd(-16, 16), vy: rnd(-44, -14), r: rnd(1.6, 3.2), kleur: d.graafKleur || '#8a6a45', leven: .45, max: .45 }); if (e.graafIn <= 0) { e.graaft = e.weggedoken = false; e.graafIn = 7 + Math.random() * 3; stof(e.x, e.y, d.graafKleur || '#8a6a45', 12); } }
    else if (e.graafIn <= 0 && e.pad.len - e.afst > 190) { e.graaft = e.weggedoken = true; e.graafIn = 2.4; stof(e.x, e.y, d.graafKleur || '#8a6a45', 12); }
  }
  if (d.klimt && !e.blok && e.afst < e.pad.len - 220) {      // slaat een bocht over als het pad vlakbij langs zichzelf loopt
    e.klimIn -= dt; if (e.klimIn <= 0) { e.klimIn = 1.2; const nu = puntOpPad(e.pad, e.afst); for (let a = 320; a >= 110; a -= 14) { const q = puntOpPad(e.pad, Math.min(e.pad.len - 60, e.afst + a)); if (Math.hypot(q.x - nu.x, q.y - nu.y) < Math.min(92, a * .55)) { e.sprong = { x: e.x, y: e.y, t: 0, naar: Math.min(e.pad.len - 60, e.afst + a) }; e.klimIn = 11; break; } } }
  }
  if (e.sprong) { const s = e.sprong, q = puntOpPad(e.pad, s.naar); s.t += dt / .75; if (s.t >= 1) { e.afst = s.naar; e.seg = 0; e.sprong = null; stof(e.x, e.y, '#d8c9a8', 6); } else { e.x = s.x + (q.x - s.x) * s.t; e.y = s.y + (q.y - s.y) * s.t; e.lucht = Math.sin(s.t * Math.PI) * 34; return -1; } } e.lucht = 0;
  if (e.weggedoken && !d.onzichtbaar) return v;
  if (e.klok <= 0) {
    e.klok = .35;
    if (d.spuug && (e.spuugIn || 0) < G.tijd) { const s = grondDoel(e, 118); if (s) { e.spuugIn = G.tijd + 2.1; e.daadT = G.tijd; G.projectielen.push({ soort: 'spuug', x: e.x, y: e.y - d.r * 1.6, doel: s, snel: d.schot === 'kogel' ? 420 : d.schot ? 300 : 250, van: e, kleur: d.spuug, schot: d.schot }); } }
    if ((d.verdoof || d.bevries) && (e.toverIn || G.tijd + 1.2) < G.tijd) { const t = naasteToren(e, 125, q => !(q.stil > 0) && (q.stilVrij || 0) < G.tijd); if (t) { e.toverIn = G.tijd + 8.5; e.daadT = G.tijd; t.stil = d.verdoof ? 2.4 : 3.4; t.stilSoort = d.verdoof ? 'slaap' : 'ijs'; t.stilVrij = G.tijd + 9; straal(e.x, e.y - d.r * 2, t.plek.x, t.plek.y - 34, d.verdoof ? '#ffd76a' : '#bfeaff'); stof(t.plek.x, t.plek.y - 26, d.verdoof ? '#ffe9a0' : '#dff6ff', 10); piepSoms('stil', 700, .2, 'triangle', .04, 240); } else e.toverIn = G.tijd + .7; }
    if ((d.verdoof || d.bevries) && !e.toverIn) e.toverIn = G.tijd + 2.5;
    if (d.trek && (e.trekIn || 0) < G.tijd) { const s = grondDoel(e, 96); if (s && s !== G.held && !s.bond && !(s.mars)) { e.trekIn = G.tijd + 9; e.daadT = G.tijd; s.hp = 0; s.dood = true; if (s.doel) { s.doel.blok = null; s.doel = null; } s.terug = s.terugtijd || 10; straal(e.x, e.y - d.r, s.x, s.y - 8, '#b48aff'); stof(s.x, s.y - 8, '#cdb6ff', 10); } }
    if (d.steelt && e.blok && (e.steelIn || 0) < G.tijd) { const s = e.blok; e.steelIn = G.tijd + 9; e.a_pantser = G.tijd + 6; s.cd = Math.max(s.cd || 0, 1.8); s.moed = 0; straal(s.x, s.y - 12, e.x, e.y - d.r, '#ffd76a'); G.teksten.push({ x: s.x, y: s.y - 30, txt: 'Gestolen!', kleur: '#ffd24a', leven: .8 }); }
  }
  return v;
}
function monsterSchade(e, schade, soort) {
  const d = e.d; e.geraakt = G.tijd; if (soort === 'waar') return schade;
  if (d.schildmuur && soort === 'fys' && !e.blok) schade *= .5;
  if ((e.a_pantser || 0) > G.tijd && !d.aura) schade *= .72;
  if (e.dut > 0) schade *= .5;
  if (e.schild > 0) { e.schild--; if (e.schild <= 0) { stof(e.x, e.y - d.r, '#bfe0ff', 10); kring(e.x, e.y - d.r, d.r * 2.2, '#cfe6ff', .35); } return 0; }      // elke treffer kost een laag van het schild, hoe hard hij ook is
  return schade;
}
function monsterDood(e) {
  const d = e.d;
  if (d.ontplof) { kring(e.x, e.y, 58, '#ffb060', .4); stof(e.x, e.y - 6, '#ff9a3a', 14); G.schud = Math.max(G.schud, .1); if (typeof grondStoot === 'function') grondStoot(e.x, e.y, .5); for (const s of G.soldaten) if (!s.dood && Math.hypot(s.x - e.x, s.y - e.y) < 58) { s.hp -= 18 + 10 * Math.sqrt(e.hpM); if (s.hp <= 0) { s.dood = true; if (s.doel) { s.doel.blok = null; s.doel = null; } s.terug = s.terugtijd || 10; laatRest(s, false); } } }
}
function monsterDoor(e) { if (e.d.dief) { const w = Math.min(Math.round(25 + 10 * G.wave), Math.floor(G.goud[0] || 0)); if (w > 0) { G.goud[0] -= w; meld(e.d.naam + ' ging ervandoor met ' + w + ' goud!', 3); } } }
function torenStil(t, dt) { if (!(t.stil > 0)) return false; t.stil -= dt; return true; }
function tekenTorenStil(g, t, tijd) {      // sterretjes of ijs op een toren die niet kan schieten
  if (!(t.stil > 0)) return; const x = t.plek.x, y = t.plek.y;
  if (t.stilSoort === 'ijs') { g.save(); g.globalAlpha = Math.min(.75, t.stil); g.fillStyle = '#c9efff'; g.strokeStyle = '#ffffff'; g.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, px = x + Math.cos(a) * 24, py = y + Math.sin(a) * 11, h = 20 + (i % 3) * 9; poly(g, [px - 6, py, px + (i % 2 ? 2 : -2), py - h, px + 6, py]); g.fill(); g.stroke(); } g.restore(); return; }
  for (let i = 0; i < 3; i++) { const a = tijd * 3.4 + i / 3 * TAU; g.font = LETTER(13); g.textAlign = 'center'; g.fillStyle = '#ffe27a'; g.strokeStyle = '#1b2440'; g.lineWidth = 3; const px = x + Math.cos(a) * 19, py = y - 72 + Math.sin(a) * 6; g.strokeText('z', px, py); g.fillText('z', px, py); }
}
function stapSpuug(p, dt) { const s = p.doel; if (!s || s.dood || s.weg) { p.weg = true; return; } const dx = s.x - p.x, dy = s.y - 10 - p.y, d = Math.hypot(dx, dy), v = p.snel * dt; p.hoek = Math.atan2(dy, dx); if (d <= v + 5) { p.weg = true; stof(s.x, s.y - 10, p.kleur, 5); if (p.van && !p.van.weg) { { vijandKlap(p.van, s); if (s.hp <= 0 && !s.dood) { s.dood = true; if (s.doel) { s.doel.blok = null; s.doel = null; } s.terug = s.terugtijd || 10; laatRest(s, false); } } } } else { p.x += dx / d * v; p.y += dy / d * v; } }
