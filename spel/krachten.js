'use strict';
/* Dijkwacht: opgeroepen bondgenoten, de krachten van het vierde torenniveau en de mijlpalen uit de werkplaats.
   Bondgenoten te voet zijn tijdelijke soldaten (G.soldaten, veld bond); draken en valken staan in G.vliegers; lava, doorns en kruitvaatjes in G.plassen. */
const SPOORPER = {}; for (const s of alleSporen()) SPOORPER[s.id] = s.per;
const V = id => U(id) * (SPOORPER[id] || 0);      // de waarde van een spoor: aantal stappen keer de waarde per stap
const GOEDKOOP = { boog: 'boogTempo', magie: 'magTempo', mortier: 'morTempo', kazerne: 'kazOproep' };      // mijlpaal 1: goedkoper bouwen, mijlpaal 3: begin op niveau II
const bouwPrijs = soort => Math.round(TORENS[soort].kost[0] * (mijl(GOEDKOOP[soort], 0) ? .85 : 1));
const rang = (t, id) => { const l = t.spec && KRACHTEN[t.soort][t.spec]; if (!l) return 0; const i = l.findIndex(k => k.id === id); return i < 0 ? 0 : (t.kr ? t.kr[i] : 0); };
const krachtKost = (t, i) => { if (!t.spec) return null; const k = KRACHTEN[t.soort][t.spec][i], r = t.kr ? t.kr[i] : 0; return r >= 3 ? null : k.kost[r]; };
const krachtVrij = (t, i) => (t.kr ? t.kr[i] : 0) < vrijRang(t.soort, t.spec, i);
function koopKracht(plek, i) {
  const t = plek.toren; if (!t) return false;
  const kost = krachtKost(t, i); if (kost == null || !krachtVrij(t, i) || G.goud[plek.eig] < kost) return false;
  G.goud[plek.eig] -= kost; t.betaald += kost; t.kr = t.kr || [0, 0, 0]; t.kcd = t.kcd || [1, 1, 1]; t.kr[i]++; t.kcd[i] = Math.min(t.kcd[i], 1);
  const k = KRACHTEN[t.soort][t.spec][i];
  meld(k.naam + ' ' + ['I', 'II', 'III'][t.kr[i] - 1] + ': ' + k.wat.toLowerCase() + '.', 3);
  stof(plek.x, plek.y - 24, '#ffe27a', 16); piep(587, .1, 'triangle', .06); setTimeout(() => piep(880, .22, 'triangle', .06), 90);
  return true;
}
const levend = e => !e.dood && !(e.rust > 0) && !e.weggedoken;
const bijPunt = (x, y, r, ookVlieg) => G.vijanden.filter(e => levend(e) && (ookVlieg || !e.d.vlieg) && (e.x - x) ** 2 + (e.y - y) ** 2 <= r * r);
const voorste = (x, y, r, ookVlieg) => { let b = null, rest = 1e9; for (const e of G.vijanden) { if (!levend(e) || (!ookVlieg && e.d.vlieg) || (e.x - x) ** 2 + (e.y - y) ** 2 > r * r) continue; const q = e.pad.len - e.afst; if (q < rest) { rest = q; b = e; } } return b; };
function verlam(e, s) {      // na een verlamming is een vijand een tijdje ongevoelig, zodat torens hem niet eindeloos vast kunnen houden
  if (!levend(e) || (e.wakker || 0) > G.tijd) return;
  if (e.d.baas) s *= .35; e.verlamd = Math.max(e.verlamd || 0, s); e.wakker = G.tijd + s * 2.6 + .8;
}
function terug(e, afst) {      // een vijand een eind terug over zijn pad
  if (!levend(e) || (e.vast || 0) > G.tijd) return; e.vast = G.tijd + 9;      // hooguit eens per negen seconden
  if (e.blok) { e.blok.doel = null; e.blok = null; }
  e.afst = Math.max(0, e.afst - (e.d.baas ? afst * .25 : afst)); e.seg = 0; zetVijand(e);
}
const ring = (x, y, r, kleur, d) => G.deeltjes.push({ soort: 'ring', x, y, r, kleur, leven: d || .45, max: d || .45, vx: 0, vy: 0 });
const flits = (x, y, x2, y2) => G.deeltjes.push({ soort: 'bliksem', x, y, x2, y2, kleur: '#fff6a0', leven: .22, max: .22, vx: 0, vy: 0 });
function brandt(e, dps, duur) { if (e.dood || e.d.vuurvast) return; e.brand = Math.max(e.brand, (duur || 3) + (mijl('morBrand', 0) ? 2 : 0)); e.brandDps = Math.max(e.brand > 0 ? e.brandDps : 0, dps); }

/* ---------- mijlpalen bij torenschoten ---------- */
function perkVoor(p, e) {      // schade van een pijl of bol bijstellen vlak voor de treffer
  const t = p.toren, d = e.d; let s = p.schade; p.door = p.waar ? 1 : 0;
  if (!t) return s;
  if (t.soort === 'boog') {
    if (mijl('boogSchade', 0)) p.door = Math.max(p.door, .25);
    if (d.baas && mijl('boogSchade', 2)) s *= 1.5;
    if (d.vlieg && mijl('boogBereik', 0)) s *= 1.25;
    if (e.hp >= e.max && mijl('boogBereik', 1)) s *= 1.33;
  } else if (t.soort === 'magie') {
    if (mijl('magSchade', 0)) p.door = .25;
    if (d.ijl && mijl('magBereik', 0)) s *= 1.33;
    if (mijl('magSchade', 2)) { if (d.baas) s *= 1.25; else if (Math.random() < .04 && e.hp < 900) { p.door = 1; s = e.hp + 1; ring(e.x, e.y - d.r, 26, '#e79aff', .4); } }
  }
  return s;
}
function perkNa(p, e) {      // en wat er na de treffer gebeurt
  const t = p.toren; if (!t) return;
  if (t.soort === 'boog') {
    if (e.dood) { if (mijl('boogTempo', 1)) t.razend = 2; }
    else {
      if (p.crit && mijl('boogCrit', 0)) { e.brand = Math.max(e.brand, 3); e.brandDps = Math.max(e.brandDps, p.schade * .2); }
      if (p.crit && mijl('boogCrit', 1) && !e.d.koud) e.traag = Math.max(e.traag, 1.6);
      if (mijl('boogCrit', 2) && !e.d.baas && levend(e) && e.hp < e.max * .13) raak(e, e.hp + 1, 'waar');
    }
    if (!p.stuit && p.door2) { const o = bijPunt(e.x, e.y, 110, true).find(q => q !== e); if (o) G.projectielen.push({ soort: 'pijl', x: e.x, y: e.y - e.d.r, doel: o, snel: 620, schade: p.schade * .7, type: 'fys', groot: true, toren: t, stuit: true }); }
    else if (!p.stuit && mijl('boogBereik', 2)) { const o = bijPunt(e.x, e.y, 90, true).find(q => q !== e); if (o) G.projectielen.push({ soort: 'pijl', x: e.x, y: e.y - e.d.r, doel: o, snel: 430, schade: p.schade * .5, type: 'fys', toren: t, stuit: true }); }
  } else if (t.soort === 'magie') {
    if (e.dood) { if (mijl('magTempo', 1) && !t.haalUit) t.cd = Math.min(t.cd, .15); }
    else {
      if (mijl('magVloek', 0)) e.zwak = 3;
      if (mijl('magVloek', 1) && Math.random() < .08) verlam(e, 1.1);
      if (mijl('magVloek', 2) && !e.d.baas && Math.random() < .05) { terug(e, 90); ring(e.x, e.y, 24, '#d6a6ff', .4); }
    }
    if (mijl('magSchade', 1) && !p.stuit) for (const o of bijPunt(e.x, e.y, 40, true)) if (o !== e) raak(o, p.schade * .35, 'mag');
  }
}
function perkSchot(t, doel, p) {      // extra projectielen
  t.teller = (t.teller || 0) + 1;
  if (t.soort === 'boog' && mijl('boogSchade', 1) && t.teller % 4 === 0) { const o = bijPunt(t.plek.x, t.plek.y, torenStat(t).bereik, true).find(e => e !== doel); if (o) G.projectielen.push(Object.assign({}, p, { doel: o })); }
  if (t.soort === 'magie' && mijl('magBereik', 1) && t.teller % 3 === 0) G.projectielen.push(Object.assign({}, p, { x: p.x - 16, y: p.y - 6, schade: p.schade * .7, snel: 250 }));
}
function bomNa(p) {      // na de inslag van een mortierbom
  const t = p.toren, x = p.tx, y = p.ty; if (!t) return;
  if (p.verdoof) for (const e of bijPunt(x, y, p.straal)) verlam(e, p.verdoof);
  for (const e of bijPunt(x, y, p.straal)) {
    if (mijl('morStraal', 0) && !e.d.koud) e.traag = Math.max(e.traag, 1.4);
    if (mijl('morStraal', 1) && Math.random() < .16) verlam(e, .9);
  }
  const tros = rang(t, 'tros'), scherf = mijl('morStraal', 2) ? 3 : 0, n = (tros ? 2 + tros : 0) + scherf;
  if (!p.klein) for (let i = 0; i < n; i++) { const a = i * TAU / n + Math.random(), r = p.straal * .75; G.projectielen.push({ soort: 'bom', sx: x, sy: y - 6, tx: x + Math.cos(a) * r, ty: y + Math.sin(a) * r * .7, t: 0, duur: .35, straal: p.straal * .55, lo: p.lo, hi: p.hi, m: p.m * (tros ? .3 : .2), brand: 0, klein: true, toren: t }); }
  const lava = rang(t, 'lava');
  if (!p.klein && lava) plas('lava', x, y, 34 + lava * 3, 3 + lava, 12 + 10 * lava);
  else if (!p.klein && mijl('morBrand', 1)) plas('lava', x, y, 24, 2.5, 9);
}
function valNa(e) { if (e.brand > 0 && mijl('morBrand', 2)) { ring(e.x, e.y, 42, '#ff9a3a', .35); for (const o of bijPunt(e.x, e.y, 42)) if (o !== e) { raak(o, 14 + e.max * .06, 'exp'); brandt(o, 8, 2); } } }

/* ---------- plassen: lava, doorns en kruitvaatjes op de grond ---------- */
function plas(soort, x, y, r, duur, kracht) { if (G.plassen.length > 40) G.plassen.shift(); G.plassen.push({ soort, x, y, r, duur, t: 0, kracht, draai: Math.random() * TAU }); }
function stapPlassen(dt) {
  for (const q of G.plassen) {
    q.t += dt;
    if (q.soort === 'vat') { if (q.t > .6 && bijPunt(q.x, q.y, 18).length) { q.t = 1e9; ring(q.x, q.y, q.r, '#fff2c0', .35); knal(q.x, q.y, q.r); for (const e of bijPunt(q.x, q.y, q.r)) { raak(e, q.kracht, 'exp'); if (!e.dood) verlam(e, .5); } piepSoms('knal', 110, .22, 'sawtooth', .07, 45); } continue; }
    for (const e of bijPunt(q.x, q.y, q.r)) {
      if (q.soort === 'lava') { if (!e.d.vuurvast) raakStil(e, q.kracht * dt); }
      else { raakStil(e, q.kracht * dt); if (!e.dood && !e.d.koud) e.traag = Math.max(e.traag, .4); }
    }
  }
  if (G.plassen.length) G.plassen = G.plassen.filter(q => q.t < q.duur);
}

/* ---------- bondgenoten te voet ---------- */
function roepBond(type, x, y, o) {      // o: { m kracht, hp, ttl, toren, thuis: {x,y}, mars: {pad, afst, eind}, groot }
  const b = BOND[type], alg = 1 + .1 * ST('wild'), hp = Math.round(b.hp * (o.hp || 1) * alg * (o.groot ? 2 : 1));
  const s = { tijdelijk: true, bond: type, b, x, y, hx: o.thuis ? o.thuis.x : x, hy: o.thuis ? o.thuis.y : y, hp, max: hp, schade: b.schade, m: (o.m || 1) * alg * (o.groot ? 2 : 1), pantser: b.pantser, dood: false, doel: null, cd: .2, ttl: o.ttl || 25, slag: b.slag,
    sp: b.sp, zoek: b.zoek, fase: Math.random() * 6, kijk: 1, rang: 0, mars: o.mars || null, groot: !!o.groot, heer: o.toren || null, bron: o.bron || null };
  G.soldaten.push(s); stof(x, y - 6, '#cfe8ff', 9); ring(x, y, 20 + b.maat, '#9fd8ff', .4);
  return s;
}
const telBond = (t, bron) => G.soldaten.reduce((n, s) => n + (s.heer === t && s.bron === bron && !s.weg && !s.dood ? 1 : 0), 0);
function opPad(t) { if (!t.poort) { const q = dichtstOpPad(t.plek.x, t.plek.y); let best = null; for (const pad of G.paden) for (let i = 0; i < pad.pts.length; i++) { const p = pad.pts[i], d = (p.x - q.x) ** 2 + (p.y - q.y) ** 2; if (!best || d < best.d) best = { d, pad, afst: pad.cum[i], x: p.x, y: p.y }; } t.poort = best; } return t.poort; }
function marsStap(s, dt) {      // een opgeroepen dier trekt het pad op, de vijand tegemoet
  const m = s.mars; if (!m || s.doel) return;
  if (m.afst <= m.eind) { s.mars = null; return; }
  m.afst -= s.sp * .8 * dt; const q = puntOpPad(m.pad, m.afst, 0); s.hx = q.x - q.dy * (m.zij || 0); s.hy = q.y + q.dx * (m.zij || 0);
}
function bondKlap(s, e) {      // de klap van een bondgenoot, met zijn bijzondere eigenschap
  const b = s.b; let sch = ri(b.schade[0], b.schade[1]) * s.m;
  if (b.klap) { s.hp = 0; s.dood = true; ring(s.x, s.y, b.klap, '#ffb03a', .35); knal(s.x, s.y, b.klap); for (const o of bijPunt(s.x, s.y, b.klap)) { raak(o, sch, 'exp'); brandt(o, 6 * s.m, 3); } if (e.blok === s) e.blok = null; s.doel = null; return; }
  raak(e, sch, b.mag ? 'mag' : 'fys');
  if (b.rond) { ring(e.x, e.y, b.rond, '#d8c9a8', .35); for (const o of bijPunt(e.x, e.y, b.rond)) if (o !== e) raak(o, sch * .5, 'fys'); G.schud = Math.max(G.schud, .08); }
  if (b.keten) { let van = e; const gehad = [e]; for (let i = 0; i < b.keten; i++) { const o = bijPunt(van.x, van.y, 90, true).find(q => !gehad.includes(q)); if (!o) break; flits(van.x, van.y - 10, o.x, o.y - 10); raak(o, sch * .6, 'mag'); gehad.push(o); van = o; } }
  if (e.dood) return;
  if (b.koud && !e.d.koud) e.traag = Math.max(e.traag, b.koud);
  if (b.versuft && Math.random() < b.versuft) verlam(e, 1);
}

/* ---------- vliegers: draken en valken ---------- */
function maakVlieger(soort, t, bron) { const v = { soort, t, bron, x: t.plek.x, y: t.plek.y - 20, kijk: 1, cd: 1, slagT: -9, fase: Math.random() * 6, doel: null, brul: 6 }; G.vliegers.push(v); stof(v.x, v.y - 20, '#ffe27a', 10); return v; }
function stapVlieger(v, dt) {
  const t = v.t, st = torenStat(t), draak = v.soort === 'draak', R = draak ? 230 : 190; v.cd -= dt;
  if (!G.torens.includes(t)) { v.weg = true; return; }
  if (v.doel && (!levend(v.doel) || (v.doel.x - t.plek.x) ** 2 + (v.doel.y - t.plek.y) ** 2 > (R + 40) ** 2)) v.doel = null;
  if (!v.doel) {
    let b = null, bs = -1; for (const e of G.vijanden) { if (!levend(e) || (e.x - t.plek.x) ** 2 + (e.y - t.plek.y) ** 2 > R * R) continue; const s = draak ? bijPunt(e.x, e.y, 45).length * 60 + Math.min(e.hp, 600) * .1 : (e.d.vlieg ? 500 : 0) + e.afst / e.pad.len * 100; if (s > bs) { bs = s; b = e; } }
    v.doel = b;
  }
  const a = G.tijd * .7 + v.fase, tx = v.doel ? v.doel.x - v.kijk * (draak ? 38 : 4) : t.plek.x + Math.cos(a) * 58, ty = v.doel ? v.doel.y + 2 : t.plek.y + Math.sin(a) * 26, dx = tx - v.x, dy = ty - v.y, d = Math.hypot(dx, dy), sp = (draak ? 120 : 210) * dt;
  if (d > 2) { const q = Math.min(1, sp / d); v.x += dx * q; v.y += dy * q; } if (!v.doel) v.kijk = -Math.sin(a) >= 0 ? 1 : -1; else if (Math.abs(v.doel.x - v.x) > 6) v.kijk = v.doel.x >= v.x ? 1 : -1;
  const alg = 1 + .1 * ST('wild');
  if (v.doel && d < (draak ? 30 : 12) && v.cd <= 0) {
    v.slagT = G.tijd;
    if (draak) {
      const rg = rang(t, 'draak'), sch = (22 + 15 * rg) * st.m * alg, e = v.doel; v.cd = 1.7;
      G.fx.push({ soort: 'adem', x: v.x + v.kijk * 14, y: v.y - 34, x2: e.x, y2: e.y - 6, t: 0, duur: .45 });
      for (const o of bijPunt(e.x, e.y, 46, true)) { raak(o, sch * (.8 + Math.random() * .4), 'exp'); brandt(o, 9 * st.m, 3); }
      piepSoms('adem', 180, .3, 'sawtooth', .04, 70);
    } else {
      const rg = v.bron === 'valk' ? rang(t, 'valk') : 1, e = v.doel; v.cd = 1.5 - .15 * rg;
      raak(e, (16 + 16 * rg) * st.m * alg, 'fys', null, .5); stof(e.x, e.y - 14, '#f4ecd8', 4);
      if (!e.dood && rg >= 2) verlam(e, .5);
    }
  }
}
const telVlieger = (t, bron) => G.vliegers.reduce((n, v) => n + (v.t === t && v.bron === bron && !v.weg ? 1 : 0), 0);

/* ---------- krachten van het vierde torenniveau ---------- */
function stapKrachten(t, dt) {
  if (t.razend > 0) t.razend -= dt;
  if (t.moed > 0) t.moed -= dt;
  if (!t.spec || !t.kr) return;
  if (t.niv >= 4 && t.soort === 'magie' && t.spec === 'b') { t.winterCd = (t.winterCd || 0) - dt; if (t.winterCd <= 0) { t.winterCd = .5; const w = torenStat(t); for (const e of bijPunt(t.plek.x, t.plek.y, w.bereik, true)) { raak(e, 5 * w.m, 'mag'); if (!e.dood && !e.d.koud) e.traag = Math.max(e.traag, .8); } } }
  const x = t.plek.x, y = t.plek.y, st = torenStat(t), R = st.bereik; for (let i = 0; i < 3; i++) t.kcd[i] -= dt;
  KRACHTEN[t.soort][t.spec].forEach((k, i) => {
    const r = t.kr[i]; if (!r || t.kcd[i] > 0) return;
    const p = opPad(t), wacht = s => { t.kcd[i] = s; };
    if (k.id === 'valk') { if (!telVlieger(t, 'valk')) maakVlieger('valk', t, 'valk'); wacht(1); }
    else if (k.id === 'hartschot') { let e = null; for (const o of G.vijanden) if (levend(o) && (o.x - x) ** 2 + (o.y - y) ** 2 < R * R && (!e || o.hp > e.hp)) e = o; if (!e) return wacht(.4); wacht(9); G.projectielen.push({ soort: 'pijl', x, y: y - 62, doel: e, snel: 700, schade: (90 + 80 * r) * st.m / 3.2, crit: true, type: 'fys', groot: true, waar: true, toren: t, stuit: true }); }
    else if (k.id === 'salvo') { const l = bijPunt(x, y, R, true); if (!l.length) return wacht(.4); wacht(9); for (let j = 0; j < 6 + 4 * r; j++) G.projectielen.push({ soort: 'pijl', x: x + rnd(-14, 14), y: y - 62 - j * 3, doel: l[j % l.length], snel: 380 + j * 9, schade: 15 * st.m / .85, type: 'fys', toren: t, stuit: true }); piepSoms('salvo', 1000, .15, 'triangle', .04, 500); }
    else if (k.id === 'net') { const e = voorste(x, y, R); if (!e) return wacht(.4); wacht(11 - r); for (const o of bijPunt(e.x, e.y, 42 + 6 * r)) { verlam(o, 1.6 + .6 * r); } G.fx.push({ soort: 'net', x: e.x, y: e.y, r: 42 + 6 * r, t: 0, duur: 1.6 + .6 * r }); piepSoms('net', 420, .15, 'square', .03, 200); }
    else if (k.id === 'stormgeest') { if (telBond(t, 'geest') >= 1) return wacht(.5); if (G.wave === 0) return wacht(.5); wacht(13 - 2 * r); roepBond('storm', x, y + 12, { m: st.m * (.7 + .4 * r), hp: .8 + .5 * r, ttl: 30, toren: t, bron: 'geest', thuis: { x: p.x, y: p.y } }); }
    else if (k.id === 'wervel') { const e = voorste(x, y, R); if (!e) return wacht(.4); wacht(12 - r); G.fx.push({ soort: 'wervel', x: e.x, y: e.y, r: 48, t: 0, duur: .9 }); for (const o of bijPunt(e.x, e.y, 48).slice(0, 2 + 2 * r)) { raak(o, 15 * r * st.m, 'mag'); if (!o.dood) terug(o, 80 + 40 * r); } piepSoms('wervel', 300, .5, 'sine', .05, 900); }
    else if (k.id === 'golem') { if (telBond(t, 'golem') >= 1 || G.wave === 0) return wacht(.5); wacht(16 - 2 * r); roepBond('golem', x, y + 12, { m: st.m * (.7 + .4 * r), hp: .7 + .5 * r, ttl: 45, toren: t, bron: 'golem', thuis: { x: p.x, y: p.y } }); }
    else if (k.id === 'vorst') { const l = bijPunt(x, y, R, true); if (l.length < 2) return wacht(.4); wacht(15 - r); for (const o of l) { verlam(o, 1 + .6 * r); if (!o.d.koud) o.traag = Math.max(o.traag, 3 + r); } ring(x, y, R, '#cfeeff', .6); piepSoms('vorst', 1400, .5, 'sine', .04, 300); }
    else if (k.id === 'vaatjes') { const n = G.plassen.filter(q => q.soort === 'vat' && q.van === t).length; if (n >= 2 + r) return wacht(.8); wacht(5.5 - .7 * r); const a = Math.max(20, p.afst - rnd(0, 110)), q = puntOpPad(p.pad, a, 0); plas('vat', q.x + rnd(-6, 6), q.y + rnd(-5, 5), 50, 60, (45 + 35 * r) * st.m / 1.6); G.plassen[G.plassen.length - 1].van = t; }
    else if (k.id === 'vuurgeest') { if (!voorste(x, y, R + 60)) return wacht(.4); wacht(8 - r); for (let j = 0; j < r; j++) roepBond('vuurgeest', x + j * 9 - 9, y + 12, { m: st.m * (.8 + .25 * r), ttl: 9, toren: t, bron: 'vuurgeest', thuis: { x: p.x, y: p.y } }); }
    else if (k.id === 'beer' || k.id === 'wolven') { const beer = k.id === 'beer', wil = beer ? 1 : 2; if (telBond(t, k.id) >= wil) return wacht(.8); wacht(beer ? 16 - 2 * r : 9 - r); const kk = 1 + V('kazHp') / 100, ks = 1 + V('kazSchade') / 100; roepBond(beer ? 'beer' : 'wolf', x, y + 12, { m: ks * (.7 + .4 * r), hp: kk * (beer ? .7 + .4 * r : 1 + .5 * r), ttl: 1e9, toren: t, bron: k.id, thuis: { x: t.rally.x + rnd(-14, 14), y: t.rally.y + rnd(-6, 12) } }); }
    else if (k.id === 'licht') { wacht(8 - r); let iets = false; for (const s of G.soldaten) if (!s.dood && s.hp < s.max && (s.x - t.rally.x) ** 2 + (s.y - t.rally.y) ** 2 < 110 * 110) { s.hp = Math.min(s.max, s.hp + s.max * (.15 + .1 * r)); iets = true; } if (G.held && !G.held.dood && (G.held.x - t.rally.x) ** 2 + (G.held.y - t.rally.y) ** 2 < 110 * 110) G.held.hp = Math.min(G.held.max, G.held.hp + G.held.max * .08 * r); for (const e of bijPunt(t.rally.x, t.rally.y, 80)) { raak(e, 12 * r * st.m, 'mag'); iets = true; } if (iets) ring(t.rally.x, t.rally.y, 80, '#fff0a0', .5); else wacht(.6); }
    else if (k.id === 'bijl') { let weg = 0; for (const s of t.soldaten) if (!s.dood && !s.vecht) { const e = voorste(s.x, s.y, 125, true); if (e) { G.projectielen.push({ soort: 'pijl', bijl: true, x: s.x, y: s.y - 14, doel: e, snel: 330, schade: (14 + 10 * r) * st.m / 2.2 * 1.4, type: 'fys' }); weg++; } } wacht(weg ? 2.6 - .4 * r : .4); }
    else if (k.id === 'draak') { if (!telVlieger(t, 'draak')) maakVlieger('draak', t, 'draak'); wacht(1); }
    else if (k.id === 'wortels') { const e = voorste(x, y, R); if (!e) return wacht(.4); wacht(12 - r); plas('doorn', e.x, e.y, 40 + 5 * r, 2.4 + .6 * r, (8 + 8 * r) * st.m / 2); for (const o of bijPunt(e.x, e.y, 40 + 5 * r)) verlam(o, 1.4 + .5 * r); piepSoms('wortels', 200, .25, 'square', .03, 90); }
    else if (k.id === 'ever') { if (telBond(t, 'ever') >= (r >= 3 ? 2 : 1) || G.wave === 0) return wacht(.5); wacht(12 - 2 * r); roepBond('ever', x, y + 12, { m: st.m * (1 + .4 * r), hp: 1 + .5 * r, ttl: 24, toren: t, bron: 'ever', thuis: { x: p.x, y: p.y }, mars: { pad: p.pad, afst: p.afst, eind: Math.max(40, p.afst - 150), zij: rnd(-7, 7) } }); piepSoms('roep', 220, .3, 'triangle', .05, 420); }
    else if (k.id === 'onweer') { const l = bijPunt(x, y, R * 1.15, true).sort((a, b) => b.hp - a.hp).slice(0, 1 + r); if (!l.length) return wacht(.4); wacht(8 - .8 * r); for (const o of l) { flits(o.x + rnd(-26, 26), o.y - 210, o.x, o.y - o.d.r); raak(o, (40 + 30 * r) * st.m, 'mag'); verlam(o, .4); } G.schud = Math.max(G.schud, .1); piepSoms('onweer', 1500, .3, 'sawtooth', .05, 90); }
    else if (k.id === 'pegels') { const e = voorste(x, y, R); if (!e) return wacht(.4); wacht(9 - r); const q = puntOpPad(e.pad, e.afst + e.d.sp * .4, 0); for (let j = 0; j < 3 + 2 * r; j++) G.projectielen.push({ soort: 'meteoor', pegel: true, tx: q.x + rnd(-34, 34), ty: q.y + rnd(-20, 20), t: -j * .13, duur: .4, straal: 34, lo: 14, hi: 24, m: st.m * (.7 + .3 * r) }); }
    else if (k.id === 'raket') { const l = bijPunt(x, y, R * 1.3, true).sort((a, b) => b.hp - a.hp); if (!l.length) return wacht(.4); wacht(8 - .7 * r); for (let j = 0; j < 1 + r; j++) G.projectielen.push({ soort: 'raket', x: x + rnd(-10, 10), y: y - 34, doel: l[j % l.length], t: -j * .16, hoek: -Math.PI / 2 + rnd(-.35, .35), snel: 150, straal: 46, lo: 26, hi: 44, m: st.m / 1.6 * (.9 + .3 * r) }); t.flits = 1; piepSoms('raket', 300, .4, 'sawtooth', .05, 900); }
    else if (k.id === 'reus') { if (telBond(t, 'reus') >= 1 || G.wave === 0) return wacht(.8); wacht(24 - 3 * r); const kk = 1 + V('kazHp') / 100, ks = 1 + V('kazSchade') / 100; roepBond('reus', x, y + 12, { m: ks * (.35 + .25 * r), hp: kk * (.35 + .25 * r), ttl: 1e9, toren: t, bron: 'reus', thuis: { x: t.rally.x + 6, y: t.rally.y + 4 } }); G.schud = Math.max(G.schud, .1); piepSoms('reus', 90, .4, 'triangle', .06, 55); }
    else if (k.id === 'kreet') { if (!bijPunt(t.rally.x, t.rally.y, 120, true).length) return wacht(.5); wacht(16 - r); const duur = 4 + r; for (const o of G.torens) if ((o.plek.x - x) ** 2 + (o.plek.y - y) ** 2 < 190 * 190) o.moed = duur; for (const s of G.soldaten) if (!s.dood && (s.x - x) ** 2 + (s.y - y) ** 2 < 190 * 190) s.moed = duur; ring(x, y, 190, '#ffb03a', .6); piepSoms('kreet', 180, .5, 'sawtooth', .06, 320); }
    else wacht(1);      // passieve krachten (trosbom, lavaplas) werken elders
  });
}
function kazerneExtra(t, dt) {      // mijlpalen van de kazerne die een klok nodig hebben
  if (mijl('kazHp', 2)) { t.wolfCd = (t.wolfCd || 0) - dt; if (t.wolfCd <= 0) { if (telBond(t, 'maat') < 1) { roepBond('wolf', t.plek.x, t.plek.y + 12, { m: 1.5, hp: 1.6, ttl: 1e9, toren: t, bron: 'maat', thuis: { x: t.rally.x + 20, y: t.rally.y - 4 } }); t.wolfCd = 14; } else t.wolfCd = 1; } }
  if (mijl('kazSchade', 0)) { t.speerCd = (t.speerCd || 0) - dt; if (t.speerCd <= 0) { t.speerCd = .4; for (const s of t.soldaten) if (!s.dood && !s.vecht) { const e = voorste(s.x, s.y, 105, true); if (e) { t.speerCd = 2.4; G.projectielen.push({ soort: 'pijl', x: s.x, y: s.y - 14, doel: e, snel: 360, schade: ri(s.schade[0], s.schade[1]) * s.m * 1.1, type: 'fys' }); } } } }
}

/* ---------- raketten: stijgen op, zoeken hun doel en ontploffen ---------- */
function stapRaket(p, dt) {
  p.t += dt; if (p.t < 0) return;
  if (!p.doel || !levend(p.doel)) { let b = null, bd = 260 * 260; for (const e of G.vijanden) if (levend(e)) { const d = (e.x - p.x) ** 2 + (e.y - p.y) ** 2; if (d < bd) { bd = d; b = e; } } p.doel = b; }
  p.snel = Math.min(430, p.snel + 330 * dt);
  if (p.doel) {
    const ty = p.doel.y - (p.doel.d.vlieg ? 26 : p.doel.d.r * .5), wil = Math.atan2(ty - p.y, p.doel.x - p.x); let v = wil - p.hoek;
    while (v > Math.PI) v -= TAU; while (v < -Math.PI) v += TAU;
    if (p.t > .22) p.hoek += klem(v, -8 * dt * (1 + p.t), 8 * dt * (1 + p.t));
    if (Math.hypot(p.doel.x - p.x, ty - p.y) < 14) p.raak = true;
  }
  p.x += Math.cos(p.hoek) * p.snel * dt; p.y += Math.sin(p.hoek) * p.snel * dt;
  if (Math.random() < .7) G.deeltjes.push({ soort: 'rook', x: p.x - Math.cos(p.hoek) * 8, y: p.y - Math.sin(p.hoek) * 8, vx: rnd(-6, 6), vy: rnd(-10, 2), r: rnd(3, 5), kleur: '#c9c2b6', leven: .45, max: .45 });
  if (p.raak || p.t > 3.2) { p.weg = true; ontplof(p.x, p.doel ? p.doel.y : p.y, p.straal, p.lo, p.hi, p.m, 0); if (p.vuurwerk != null) vuurwerk(p); }
}
function tekenRaket(g, p, tijd) {
  if (p.t < 0) return;
  g.save(); g.translate(p.x, p.y); g.rotate(p.hoek);
  const f = 7 + Math.sin(tijd * 40 + p.x) * 3; poly(g, [-7, -2.6, -8 - f, 0, -7, 2.6]); g.fillStyle = '#ffb03a'; g.fill(); poly(g, [-7, -1.4, -7 - f * .55, 0, -7, 1.4]); g.fillStyle = '#fff6c0'; g.fill();
  poly(g, [-7, -3, -10, -6.4, -3, -3]); vul(g, '#3f6fb8', LIJN, 1); poly(g, [-7, 3, -10, 6.4, -3, 3]); vul(g, '#3f6fb8', LIJN, 1);
  rr(g, -7.5, -3.2, 13, 6.4, 2); vul(g, '#e6dcc4', LIJN, 1.4); g.fillStyle = '#ef8a17'; g.fillRect(-3, -2.5, 2.6, 5); poly(g, [5, -3.2, 11.5, 0, 5, 3.2]); vul(g, '#c9402a', LIJN, 1.3);
  g.restore();
}
function tekenPegel(g, p) {      // vallende ijspegel van de vriestoren
  if (p.t < 0) return; const q = p.t / p.duur, y = p.ty - 150 * (1 - q);
  g.globalAlpha = .3 * q; ell(g, p.tx, p.ty, 9, 4); g.fillStyle = '#24406f'; g.fill(); g.globalAlpha = 1;
  poly(g, [p.tx - 5, y - 26, p.tx + 5, y - 26, p.tx, y]); vul(g, '#cfeeff', '#3f7fb0', 1.5); poly(g, [p.tx - 2.6, y - 24, p.tx, y - 24, p.tx - .4, y - 6]); g.fillStyle = '#ffffff'; g.fill();
}

/* ---------- gevallen figuren: spelen hun val af en vervagen; ze doen niet meer mee ---------- */
function laatRest(o, vijand) {
  if (typeof spriteInfo !== 'function') return;
  const id = vijand ? vijSprite(o) : o.held ? heldSprite(o) : soldaatSprite(o), m = spriteInfo(id); if (!m) return;
  const sterf = m.anim.sterf ? spriteDuur(id, 'sterf') : 0, baas = vijand && o.d.baas;
  if (G.resten.length > 40) G.resten.shift();
  G.resten.push({ id, x: o.x, y: o.y, kijk: vijand ? (o.dx >= 0 ? 1 : -1) : o.kijk || 1, t: G.tijd, sterf, val: baas ? 1.1 : .42, duur: (sterf || (baas ? 1.1 : .42)) + (baas ? 1.4 : .8), hoog: vijand && o.d.vlieg ? 26 : 0, maat: o.groot ? 1.35 : 1, ijl: vijand && o.d.ijl, start: G.tijd % 5 });
}
function tekenRest(g, r, tijd) {
  const q = tijd - r.t; if (!spriteBeeld(r.id)) return;
  const speel = r.sterf || r.val, uit = klem((r.duur - q) / .7, 0, 1), y = r.y - r.hoog * Math.max(0, 1 - q / .35);
  g.save(); g.globalAlpha = uit;
  if (r.sterf) tekenSprite(g, r.id, 'sterf', q, r.x, y, r.kijk, r.maat);
  else if (r.ijl) { g.globalAlpha = uit * Math.max(0, 1 - q / .8); tekenSprite(g, r.id, 'loop', r.start, r.x, y - q * 40, r.kijk, r.maat * (1 + q * .5)); }
  else { const v = Math.min(1, q / speel), h = v * v * 1.45; g.translate(r.x, y); g.rotate(-h * r.kijk); g.scale(1, 1 - v * .25); tekenSprite(g, r.id, 'loop', r.start, 0, 0, r.kijk, r.maat); }      // zonder eigen sterfbeelden: achterover kantelen
  g.restore();
}

/* ---------- tekenen ---------- */
function tekenPlassen(g, tijd) {
  for (const q of G.plassen) {
    const a = Math.min(1, q.t * 4, (q.duur - q.t) * 1.5); if (a <= 0) continue; g.globalAlpha = a;
    if (q.soort === 'vat') { grondschaduw(g, q.x, q.y + 2, 7, 3); ton(g, q.x, q.y + 2, .62); g.fillStyle = Math.sin(tijd * 10 + q.x) > 0 ? '#ffe27a' : '#ff7a2a'; ell(g, q.x + 1, q.y - 10, 1.6, 1.6); g.fill(); }
    else if (q.soort === 'lava') {
      ell(g, q.x, q.y, q.r, q.r * .55); g.fillStyle = 'rgba(60,20,10,.55)'; g.fill(); ell(g, q.x, q.y, q.r * .86, q.r * .45); g.fillStyle = '#e8481a'; g.fill(); ell(g, q.x - 2, q.y - 1, q.r * .55, q.r * .27); g.fillStyle = '#ffb03a'; g.fill();
      for (let i = 0; i < 3; i++) { const b = q.draai + i * 2.1, f = (tijd * .9 + i * .33) % 1; ell(g, q.x + Math.cos(b) * q.r * .5, q.y + Math.sin(b) * q.r * .25 - f * 9, 2.4 * (1 - f) + .6, 2.4 * (1 - f) + .6); g.fillStyle = '#ffe27a'; g.fill(); }
    } else for (let i = 0; i < 7; i++) { const b = q.draai + i * .9, rr_ = q.r * (.3 + .1 * i), px = q.x + Math.cos(b) * rr_, py = q.y + Math.sin(b) * rr_ * .5, h = 8 + (i % 3) * 3; poly(g, [px - 3, py, px + Math.sin(b) * 3, py - h, px + 3, py]); vul(g, i % 2 ? '#4f7a34' : '#6b4a2a', LIJN, 1.2); }
  }
  g.globalAlpha = 1;
}
function tekenVlieger(g, v, tijd) {
  const draak = v.soort === 'draak', id = 'bond-' + v.soort, hoog = draak ? 34 : 30, y = v.y - hoog - Math.sin(tijd * 3 + v.fase) * 3, sinds = tijd - v.slagT, duur = spriteDuur(id, 'aanval');
  grondschaduw(g, v.x, v.y + 2, draak ? 14 : 6, draak ? 5 : 2.5);
  const duik = !draak && sinds >= 0 && sinds < .3 ? Math.sin(sinds / .3 * Math.PI) * 20 : 0;
  if (tekenSprite(g, id, sinds >= 0 && sinds < duur ? 'aanval' : 'loop', sinds >= 0 && sinds < duur ? sinds : tijd + v.fase, v.x, y + duik, v.kijk, 1)) return;
  const w = Math.sin(tijd * 12 + v.fase) * (draak ? 10 : 6), s = draak ? 1.5 : .8;      // eenvoudige terugval zolang het beeld laadt
  g.save(); g.translate(v.x, y + duik - 8); g.scale(v.kijk * s, s); poly(g, [-3, 0, -14, -8 - w, -6, 4]); vul(g, draak ? '#c9502a' : '#8a5a33', LIJN, 1.4); ell(g, 0, 0, 9, 5); vul(g, draak ? '#e8743a' : '#a8703c', LIJN, 1.4); ell(g, 9, -3, 4, 3.6); vul(g, draak ? '#e8743a' : '#f4ecd8', LIJN, 1.3); poly(g, [2, -2, -4, -12 - w, 8, 0]); vul(g, draak ? '#ffb07a' : '#c98a4a', LIJN, 1.4); g.restore();
}
function tekenBondTerugval(g, s) {      // zolang het beeld van een bondgenoot laadt
  const m = s.b.maat / 10 * (s.groot ? 1.4 : 1), kl = { wolf: '#8a8378', ever: '#7a5236', beer: '#8a5a33', golem: '#9fdcff', storm: '#8f9ad8', vuurgeest: '#ff8a2a', reus: '#8d937f' }[s.bond];
  grondschaduw(g, s.x, s.y + 1, 9 * m, 3.4 * m); g.save(); g.translate(s.x, s.y); g.scale((s.kijk || 1) * m, m); ell(g, 0, -8, 9, 7); vul(g, kl, LIJN, 1.6); ell(g, 7, -13, 5, 4.6); vul(g, kl, LIJN, 1.6); g.fillStyle = '#fff'; ell(g, 8.5, -14, 1.4, 1.6); g.fill(); g.restore();
}
function tekenKrachtFx(g, f) {      // effecten in G.fx van dit bestand
  const q = f.t / f.duur, a = 1 - q;
  if (f.soort === 'adem' && f.koud) { for (let i = 0; i < 14; i++) { const u = i / 13, w = 6 + u * 34, x = f.x + (f.x2 - f.x) * u, y = f.y + (f.y2 - f.y) * u; g.globalAlpha = a * (.75 - u * .3); ell(g, x + Math.sin(i * 2.7 + f.t * 26) * w * .3, y + Math.cos(i * 3.1 + f.t * 22) * w * .2, w * .62, w * .46); g.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#cfeeff' : '#8fd4ff'; g.fill(); } }
  else if (f.soort === 'adem') { for (let i = 0; i < 9; i++) { const u = i / 8, x = f.x + (f.x2 - f.x) * u, y = f.y + (f.y2 - f.y) * u, r = 3 + u * 13; g.globalAlpha = a * .8; ell(g, x + Math.sin(i * 3 + f.t * 40) * u * 4, y, r, r * .8); g.fillStyle = i % 3 === 0 ? '#fff0a0' : i % 3 === 1 ? '#ffb03a' : '#ff6a1a'; g.fill(); } }
  else if (f.soort === 'net') { g.save(); g.translate(f.x, f.y - 4); g.scale(1, .55); g.globalAlpha = Math.min(1, a * 4) * .85; g.strokeStyle = '#e6d3a0'; g.lineWidth = 1.6; const R = f.r * Math.min(1, q * 8 + .3); g.beginPath(); g.arc(0, 0, R, 0, TAU); for (let i = -2; i <= 2; i++) { const h = Math.sqrt(1 - (i / 3) ** 2) * R; g.moveTo(i / 3 * R, -h); g.lineTo(i / 3 * R, h); g.moveTo(-h, i / 3 * R); g.lineTo(h, i / 3 * R); } g.stroke(); g.restore(); }
  else if (f.soort === 'wervel') { for (let i = 0; i < 7; i++) { const u = i / 6; g.globalAlpha = a * .7; g.strokeStyle = i % 2 ? '#e8f4ff' : '#b9d4e8'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(f.x + Math.sin(f.t * 14 + i) * 5, f.y - u * 62, 7 + u * 25, 3 + u * 8, 0, f.t * 16 + i, f.t * 16 + i + 4.4); g.stroke(); } }
  else if (f.soort === 'stil') { g.globalAlpha = .22 * Math.min(1, a * 4, q * 12); g.fillStyle = '#7f9fe0'; g.fillRect(0, 0, W, H); g.globalAlpha = .8 * a; g.strokeStyle = '#e8f0ff'; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, H / 2, q * 640, 0, TAU); g.stroke(); }
  g.globalAlpha = 1;
}
function spreukIcoon(g, id, x, y, m) {
  if (id === 'vloed') { tekenVloedIcoon(g, x, y, m); return; }
  if (id === 'versterking') { icoon(g, 'boeren', x, y, m); return; }
  if (id === 'vuur') { icoon(g, 'vuur', x, y, m); return; }
  g.save(); g.translate(x, y); g.scale(m, m); g.lineJoin = 'round'; g.lineCap = 'round';
  if (id === 'reus') { poly(g, [-12, 13, -13, 1, -8, -4, -7, -12, 0, -15, 7, -12, 8, -4, 13, 1, 12, 13, 4, 13, 3, 6, -3, 6, -4, 13]); vul(g, '#8d937f', '#2f3328', 1.8); for (const d of [-3, 3]) { ell(g, d, -8, 1.6, 1.8); g.fillStyle = '#7fd0ff'; g.fill(); } lijn(g, -6, 1, 6, 1, '#7fd0ff', 1.8); ell(g, -7, -5, 3, 2); g.fillStyle = '#5a8a3a'; g.fill(); }
  else { poly(g, [-9, -13, 9, -13, 1.5, 0, 9, 13, -9, 13, -1.5, 0]); vul(g, '#dff0ff', '#24406f', 1.8); poly(g, [-5, 11, 0, 5, 5, 11]); g.fillStyle = '#e6b422'; g.fill(); poly(g, [-5, -8, 5, -8, 0, -1]); g.fill(); lijn(g, -11, -14, 11, -14, '#24406f', 3); lijn(g, -11, 14, 11, 14, '#24406f', 3); }
  g.restore();
}
function krachtIcoon(g, id, x, y, m, uit) {      // klein teken per kracht in het bouwmenu
  const groep = { valk: 'valk', stormgeest: 'geest', golem: 'geest', vuurgeest: 'vuur', beer: 'poot', wolven: 'poot', hartschot: 'boog', salvo: 'boog', net: 'net', wervel: 'wind', vorst: 'ster', tros: 'mortier', vaatjes: 'vat', lava: 'vuur', licht: 'ster', bijl: 'bijl', reus: 'steen', wortels: 'doorn', pegels: 'pegel', onweer: 'flits', raket: 'raket', draak: 'draak', ever: 'poot', kreet: 'hoorn' }[id];
  if (groep === 'vuur' || groep === 'boog' || groep === 'mortier') { icoon(g, groep, x, y, m, uit ? '#6f6a60' : INKT); return; }
  g.save(); g.translate(x, y); g.scale(m, m); g.lineJoin = 'round'; const k = uit ? '#8f8a7e' : null, L = uit ? '#6f6a60' : INKT;
  if (groep === 'poot') { ell(g, 0, 4, 6.5, 5.4); g.fillStyle = k || '#8a5a33'; g.fill(); for (const [a, b] of [[-8, -3], [-3, -8], [3, -8], [8, -3]]) { ell(g, a, b, 2.7, 3.4); g.fill(); } }
  else if (groep === 'draak') { poly(g, [-13, -3, -8, -11, -2, -4, 3, -12, 6, -4, 13, -3, 8, 1, 9, 6, 3, 4, -1, 10, -3, 3, -10, 5]); vul(g, k || '#e8743a', L, 1.6); ell(g, 7, -1.5, 1.3, 1.5); g.fillStyle = L; g.fill(); }
  else if (groep === 'raket') { g.rotate(-Math.PI / 4); poly(g, [-7, -4, -13, 0, -7, 4]); g.fillStyle = uit ? '#8f8a7e' : '#ffb03a'; g.fill(); rr(g, -7, -4, 13, 8, 2); vul(g, k || '#e6dcc4', L, 1.6); poly(g, [6, -4, 13, 0, 6, 4]); vul(g, k || '#c9402a', L, 1.5); }
  else if (groep === 'pegel') { for (const d of [-7, 0, 7]) { poly(g, [d - 3.4, -11, d + 3.4, -11, d, 10 - Math.abs(d) * .7]); vul(g, k || '#cfeeff', L, 1.5); } }
  else if (groep === 'flits') { poly(g, [2, -13, -8, 2, -1, 2, -4, 13, 8, -3, 1, -3, 5, -13]); vul(g, k || '#ffe27a', L, 1.6); }
  else if (groep === 'hoorn') { g.beginPath(); g.moveTo(-11, -3); g.quadraticCurveTo(-4, 11, 11, 3); g.lineTo(12, -9); g.quadraticCurveTo(0, 1, -11, -3); g.closePath(); vul(g, k || '#e6d3a0', L, 1.7); ell(g, 11.5, -3, 2.6, 6); vul(g, k || '#c9a25a', L, 1.4); }
  else if (groep === 'valk') { poly(g, [-13, -5, -3, -2, 0, -6, 3, -2, 13, -5, 5, 5, 0, 11, -5, 5]); vul(g, k || '#a8703c', L, 1.6); }
  else if (groep === 'geest') { g.beginPath(); g.moveTo(-8, 11); g.lineTo(-8, -3); g.arc(0, -3, 8, Math.PI, 0); g.lineTo(8, 11); g.lineTo(4, 7); g.lineTo(0, 11); g.lineTo(-4, 7); g.closePath(); vul(g, k || (id === 'golem' ? '#9fdcff' : '#b9b4ff'), L, 1.7); g.fillStyle = L; for (const d of [-3, 3]) { ell(g, d, -3, 1.5, 2); g.fill(); } }
  else if (groep === 'net') { g.strokeStyle = L; g.lineWidth = 1.7; g.beginPath(); g.arc(0, 0, 10, 0, TAU); for (const i of [-4, 4]) { g.moveTo(i, -9); g.lineTo(i, 9); g.moveTo(-9, i); g.lineTo(9, i); } g.stroke(); }
  else if (groep === 'wind') { g.strokeStyle = L; g.lineWidth = 2.6; for (const [b, w] of [[-7, 11], [0, 8], [7, 5]]) { g.beginPath(); g.ellipse(0, b, w, 3, 0, .3, 5.4); g.stroke(); } }
  else if (groep === 'vat') { ton(g, 0, 10, 1.4); }
  else if (groep === 'bijl') { lijn(g, -7, 10, 5, -8, uit ? L : '#7a4a22', 3); poly(g, [0, -11, 11, -10, 10, 1, 4, -2]); vul(g, k || '#c9ced6', L, 1.6); }
  else if (groep === 'steen') { poly(g, [-11, 9, -8, -4, 0, -9, 9, -3, 11, 9]); vul(g, k || '#a9a294', L, 1.8); lijn(g, 0, -8, -2, 0, L, 1.6); lijn(g, -2, 0, 3, 8, L, 1.6); }
  else if (groep === 'doorn') { for (const d of [-7, 0, 7]) { poly(g, [d - 4, 10, d, -10 + Math.abs(d), d + 4, 10]); vul(g, k || '#5a8a3a', L, 1.5); } }
  else { poly(g, [0, -12, 3, -3, 12, 0, 3, 3, 0, 12, -3, 3, -12, 0, -3, -3]); vul(g, k || (id === 'vorst' ? '#cfeeff' : '#ffe27a'), L, 1.6); }
  g.restore();
}
