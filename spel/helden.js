'use strict';
/* Dijkwacht: helden. Drie eigen figuren die vrij over het veld lopen, een vijand tegenhouden, ervaring verdienen en een eigen kracht hebben. */
const HELDEN = {
  wolter: { naam: 'Wolter', titel: 'Ridder van de dijk', eis: -1, hp: 280, pantser: .4, schade: [9, 15], tempo: .9, sp: 82, grijp: 62, bereik: 0, type: 'fys', hoog: 52,
    kracht: { naam: 'Schildstoot', wat: 'Schade en 2 s verlamming rondom', cd: 18 } },
  ylva: { naam: 'Ylva', titel: 'Boogschutster van het woud', eis: 4, hp: 150, pantser: .1, schade: [8, 13], tempo: .6, sp: 104, grijp: 28, bereik: 150, type: 'fys', hoog: 50,
    kracht: { naam: 'Pijlenregen', wat: 'Pijlen regenen op de voorste vijand', cd: 20 } },
  morrin: { naam: 'Morrin', titel: 'Stormtovenaar', eis: 10, hp: 130, pantser: 0, schade: [20, 34], tempo: 1.35, sp: 76, grijp: 26, bereik: 140, type: 'mag', hoog: 58,
    kracht: { naam: 'Bliksemketen', wat: 'Bliksem springt over zes vijanden', cd: 22 } }
};
const HELDXP = [0, 400, 1000, 2000, 3500, 5600, 8400, 12000, 16500, 22000];      // xp waarmee niveau 1 t/m 10 begint
const heldOpen = id => !!HELDEN[id] && (HELDEN[id].eis < 0 || S.sterren[HELDEN[id].eis] > 0);
const heldNiveau = xp => { let n = 1; while (n < HELDXP.length && xp >= HELDXP[n]) n++; return n; };
const gekozenHeld = () => heldOpen(S.held) ? S.held : 'wolter';
function heldVoortgang(xp) { const n = heldNiveau(xp); return n >= HELDXP.length ? 1 : (xp - HELDXP[n - 1]) / (HELDXP[n] - HELDXP[n - 1]); }

/* ---------- een held op het veld zetten ---------- */
function maakHeld() {
  const id = gekozenHeld(), d = HELDEN[id], p0 = G.paden[0], q = puntOpPad(p0, p0.len - 80);
  const xp = Math.min(HELDXP[HELDXP.length - 1], (S.helden && S.helden[id]) || 0);
  const h = { held: true, id, d, x: q.x, y: q.y, sx: q.x, sy: q.y, hx: q.x, hy: q.y, kijk: q.dx >= 0 ? -1 : 1, xp, niv: heldNiveau(xp), nivStart: heldNiveau(xp),
    hp: 1, max: 1, m: 1, pantser: d.pantser, dood: false, weg: false, doel: null, terugtijd: 16, terug: 0, cd: .5, krachtCd: 4, strijd: 9, vorigHp: 0,
    loopt: false, onderweg: false, vecht: false, flits: 0, stoot: 0, gloei: 0, lag: false,
    haalUit: false, slagT: -9, krachtT: -9, loopT: 0 };      // voor de gerenderde figuur: uithaal bezig, begin van de aanvals- en krachtanimatie (G.tijd), loopklok
  werkHeldBij(h, false);
  if (typeof spriteBeeld === 'function') spriteBeeld(heldSprite(h));      // beeld alvast laden
  return h;
}
function werkHeldBij(h, stijg) {
  const oud = h.max, n = h.niv - 1;
  h.km = 1 + .05 * HU(h.id, 'schade');      // heldupgrades uit de werkplaats: schade (ook van de kracht), levens, afteltijd van de kracht, terugkeertijd
  h.max = Math.round(h.d.hp * (1 + .12 * n) * (1 + .05 * HU(h.id, 'hp'))); h.m = (1 + .1 * n) * h.km; h.pantser = Math.min(.7, h.d.pantser + .012 * n);
  h.krachtMax = h.d.kracht.cd * (1 - .03 * HU(h.id, 'kracht')); h.terugtijd = 16 * (1 - .04 * HU(h.id, 'terug'));
  h.hp = stijg ? Math.min(h.max, h.hp + h.max - oud) : h.max; h.vorigHp = h.hp;
}

/* ---------- ervaring ---------- */
function heldXp(h, n) {
  if (!(n > 0)) return;
  h.xp = Math.min(HELDXP[HELDXP.length - 1], h.xp + n);
  const niv = heldNiveau(h.xp);
  if (niv > h.niv) {
    h.niv = niv; werkHeldBij(h, true); h.gloei = 1.4;
    G.teksten.push({ x: h.x, y: h.y - h.d.hoog - 16, txt: 'Niveau ' + niv + '!', kleur: '#ffe27a', leven: 1.6 });
    G.deeltjes.push({ soort: 'ring', x: h.x, y: h.y, r: 46, kleur: '#ffe27a', leven: .6, max: .6, vx: 0, vy: 0 });
    stof(h.x, h.y - 20, '#ffe27a', 14); piep(523, .12, 'triangle', .06, 784); setTimeout(() => piep(1047, .25, 'triangle', .05), 130);
  }
}
function heldTreffer(h, e, voor) {      // xp = de schade die de treffer echt deed
  const na = e.dood ? 0 : e.hp;
  heldXp(h, na > voor ? Math.max(0, voor) : voor - na);
}
function heldRaak(h, e, schade, type) { const voor = e.hp; raak(e, schade, type); heldTreffer(h, e, voor); }

/* ---------- de gerenderde figuur (sprites.js): welke trap, en de uithaal voor een klap ---------- */
const heldSprite = h => 'held-' + h.id + '-' + (h.niv >= 8 ? 3 : h.niv >= 4 ? 2 : 1);
const heldAanloop = h => typeof spriteRaak === 'function' ? Math.min(spriteRaak(heldSprite(h), 'aanval'), h.d.tempo * .6) : 0;      // tijd tussen begin van de uithaal en de klap
function heldSlag(h) {      // true op het moment dat de klap valt of het projectiel vertrekt. De uithaal begint zo dat het raakbeeld daarmee samenvalt.
  const aanloop = heldAanloop(h);
  if (!h.haalUit) { if (h.cd > aanloop) return false; h.haalUit = true; h.slagT = G.tijd; h.cd = aanloop; }
  if (h.cd > 0) return false;
  h.haalUit = false; h.slagT = G.tijd - aanloop;
  return true;
}

/* ---------- lopen, blokkeren en vechten ---------- */
function stuurHeld(h, x, y) {
  if (h.dood) return false;
  x = klem(x, 18, W - 18); y = klem(y, 78, H - 12);
  if (G.wereld && G.wereld.nat && G.wereld.nat(x, y, 4)) { const q = dichtstOpPad(x, y); x = q.x; y = q.y; }
  if (h.doel) { if (h.doel.blok === h) h.doel.blok = null; h.doel = null; }
  const r = heldRoute(h, x, y); h.route = r.route; x = r.x; y = r.y;      // recht als dat kan, anders langs het pad
  h.hx = x; h.hy = y; h.onderweg = true;
  G.heldFx.push({ soort: 'doel', x, y, t: 0, duur: .5 });
  piep(620, .06, 'triangle', .03, 820);
  return true;
}
/* De route van de held: een rechte lijn als die vrij is; anders langs het pad, om water en bouwplaatsen heen, met afsnijden waar dat kan. */
function heldVrij(x1, y1, x2, y2) {      // is de rechte lijn tussen twee punten begaanbaar?
  const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 7)), nat = G.wereld && G.wereld.nat;
  for (let i = 0; i <= n; i++) {
    const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n;
    if (nat && nat(x, y, 3) && dichtstOpPad(x, y).afstand > 17) return false;      // over de brug (op het pad) mag wel
    for (const p of G.plekken) if (((x - p.x) / 30) ** 2 + ((y - p.y - 4) / 17) ** 2 < 1) return false;
  }
  return true;
}
function heldNet() {      // knopen op alle paden, verbonden langs het pad en waar paden elkaar raken; een keer per potje gemaakt
  if (G.heldNet) return G.heldNet;
  const kn = [];
  G.paden.forEach((p, pi) => { for (const q of p.pts) kn.push({ x: q.x, y: q.y, pi, b: [] }); });
  for (let i = 1; i < kn.length; i++) if (kn[i].pi === kn[i - 1].pi) { kn[i].b.push(i - 1); kn[i - 1].b.push(i); }
  for (let i = 0; i < kn.length; i++) for (let j = i + 1; j < kn.length; j++) if (kn[i].pi !== kn[j].pi && (kn[i].x - kn[j].x) ** 2 + (kn[i].y - kn[j].y) ** 2 < 14 * 14) { kn[i].b.push(j); kn[j].b.push(i); }
  return (G.heldNet = kn);
}
function heldRoute(h, x, y) {      // geeft het (zo nodig bijgestelde) doel en de tussenpunten
  if (heldVrij(h.x, h.y, x, y)) return { x, y, route: null };
  const kn = heldNet(), n = kn.length, afst = new Array(n).fill(1e9), van = new Array(n).fill(-1), gehad = new Array(n).fill(false);
  const inVeld = k => k.x >= 18 && k.x <= W - 18 && k.y >= 78 && k.y <= H - 12;
  let start = false, dichtst = -1, dd = 1e9;
  for (let i = 0; i < n; i++) {
    const d = Math.hypot(kn[i].x - h.x, kn[i].y - h.y); if (d < dd) { dd = d; dichtst = i; }
    if (d < 170 && heldVrij(h.x, h.y, kn[i].x, kn[i].y)) { afst[i] = d; start = true; }
  }
  if (dichtst < 0) return { x, y, route: null };
  if (!start) afst[dichtst] = dd;
  for (;;) {
    let u = -1; for (let i = 0; i < n; i++) if (!gehad[i] && afst[i] < 1e9 && (u < 0 || afst[i] < afst[u])) u = i;
    if (u < 0) break; gehad[u] = true;
    for (const v of kn[u].b) { const d = afst[u] + Math.hypot(kn[u].x - kn[v].x, kn[u].y - kn[v].y); if (d < afst[v]) { afst[v] = d; van[v] = u; } }
  }
  let eind = -1, best = 1e9;
  for (let i = 0; i < n; i++) { const d = Math.hypot(kn[i].x - x, kn[i].y - y); if (afst[i] < 1e9 && d < 170 && afst[i] + d < best && heldVrij(kn[i].x, kn[i].y, x, y)) { best = afst[i] + d; eind = i; } }
  if (eind < 0) {      // het doel is niet droog te bereiken: stop op het dichtste punt van het pad
    for (let i = 0; i < n; i++) { const d = Math.hypot(kn[i].x - x, kn[i].y - y); if (afst[i] < 1e9 && d < best && inVeld(kn[i])) { best = d; eind = i; } }
    if (eind < 0) return { x, y, route: null };
    x = kn[eind].x; y = kn[eind].y;
  }
  const keten = []; for (let i = eind; i >= 0; i = van[i]) keten.push(kn[i]); keten.reverse();
  const pts = [{ x: h.x, y: h.y }]; keten.forEach((k, i) => { if (i % 3 === 0 || i === keten.length - 1) pts.push(k); }); pts.push({ x, y });
  const route = []; let i = 0;
  while (i < pts.length - 1) {      // afsnijden: steeds het verste punt nemen dat in een rechte lijn te bereiken is
    let j = Math.min(pts.length - 1, i + 14); while (j > i + 1 && !heldVrij(pts[i].x, pts[i].y, pts[j].x, pts[j].y)) j--;
    route.push(pts[j]); i = j;
  }
  route.pop();
  return { x, y, route };
}
function stapHeld(h, dt) {
  if (h.krachtCd > 0) h.krachtCd = Math.max(0, h.krachtCd - dt);
  if (h.flits > 0) h.flits -= dt * 3.5;
  if (h.stoot > 0) h.stoot -= dt * 2.4;
  if (h.gloei > 0) h.gloei -= dt;
  if (h.dood) {
    if (!h.lag) {
      h.lag = true; h.doel = null; h.onderweg = false; h.loopt = false; h.vecht = false; G.heldKies = false;
      meld(h.d.naam + ' is gevallen en staat over ' + Math.ceil(h.terug) + ' s weer op.', 3); piep(190, .4, 'sawtooth', .05, 70);
    }
    h.terug -= dt;
    if (h.terug <= 0) {
      h.dood = false; h.lag = false; h.hp = h.max; h.vorigHp = h.hp; h.x = h.hx = h.sx; h.y = h.hy = h.sy; h.strijd = 9; h.cd = .4;
      stof(h.x, h.y - 16, '#fff2c0', 14); G.deeltjes.push({ soort: 'ring', x: h.x, y: h.y, r: 40, kleur: '#fff2c0', leven: .5, max: .5, vx: 0, vy: 0 });
      G.teksten.push({ x: h.x, y: h.y - h.d.hoog - 10, txt: h.d.naam + ' is terug', kleur: '#fff', leven: 1.4 }); piep(392, .12, 'triangle', .05, 660);
    }
    return;
  }
  if (h.hp < h.vorigHp) h.strijd = 0;
  h.strijd += dt;
  if (h.doel && h.hulp && !h.doel.dood && !h.doel.weg && !h.doel.blok && !(h.doel.los > G.tijd) && !(h.doel.rust > 0)) { h.doel.blok = h; h.hulp = false; }      // de ander viel weg: de held neemt het blokkeren over
  if (h.doel && (h.doel.dood || h.doel.weg || (h.hulp ? !h.doel.blok || h.doel.blok === h : h.doel.blok !== h))) { h.doel = null; h.hulp = false; }
  if (!h.doel && !h.onderweg) {
    let best = null, bd = h.d.grijp * h.d.grijp;
    for (const e of G.vijanden) { if (e.dood || e.d.vlieg || e.d.ijl || e.los > G.tijd || e.rust > 0 || e.blok) continue; const d = (e.x - h.hx) ** 2 + (e.y - h.hy) ** 2; if (d < bd) { bd = d; best = e; } }
    if (best) { h.doel = best; best.blok = h; h.hulp = false; }
    else if (!h.d.bereik) {      // niemand vrij: help een soldaat of boer die al iemand tegenhoudt
      for (const e of G.vijanden) { if (e.dood || e.d.vlieg || e.d.ijl || e.rust > 0 || e.weggedoken || !e.blok || e.blok === h) continue; const d = (e.x - h.hx) ** 2 + (e.y - h.hy) ** 2; if (d < bd) { bd = d; best = e; } }
      if (best) { h.doel = best; h.hulp = true; }
    }
  }
  let tx = h.hx, ty = h.hy;
  if (h.route) {      // tussenpunten van de route: eerst die aflopen, dan pas naar het doel
    if (!h.onderweg || h.doel) h.route = null;
    else { while (h.route.length && Math.hypot(h.route[0].x - h.x, h.route[0].y - h.y) <= 3) h.route.shift(); if (h.route.length) { tx = h.route[0].x; ty = h.route[0].y; } else h.route = null; }
  }
  if (h.doel) { tx = h.doel.x + h.doel.dx * (h.doel.d.r + 8); ty = h.doel.y + h.doel.dy * (h.doel.d.r + 8); }
  const dx = tx - h.x, dy = ty - h.y, d = Math.hypot(dx, dy);
  h.loopt = d > 3; h.loopT = h.loopt ? h.loopT + dt : 0;
  if (h.loopt) { const v = Math.min(d, h.d.sp * dt); h.x += dx / d * v; h.y += dy / d * v; h.kijk = dx >= 0 ? 1 : -1; }
  else h.onderweg = false;
  h.vecht = false; h.cd -= dt;
  const bij = !!h.doel && d < 10;
  if (h.d.bereik) {
    let doel = bij ? h.doel : null;
    if (!doel && !h.loopt) {
      let rest = 1e9; const R2 = h.d.bereik * h.d.bereik;
      for (const e of G.vijanden) { if (e.dood || e.rust > 0 || (e.x - h.x) ** 2 + (e.y - h.y) ** 2 > R2) continue; const r = e.pad.len - e.afst; if (r < rest) { rest = r; doel = e; } }
    }
    if (doel) {
      h.vecht = true; h.kijk = doel.x >= h.x ? 1 : -1; h.strijd = 0;
      if (heldSlag(h)) {
        h.cd = h.d.tempo; h.flits = 1;
        const schade = ri(h.d.schade[0], h.d.schade[1]) * h.m;
        if (h.d.type === 'mag') { G.projectielen.push({ soort: 'bol', x: h.x + h.kijk * 11, y: h.y - 42, doel, snel: 320, schade, type: 'mag', storm: true, held: h }); piepSoms('bol', 760, .12, 'sine', .035, 1300); }
        else { G.projectielen.push({ soort: 'pijl', x: h.x + h.kijk * 9, y: h.y - 16, doel, snel: 470, schade, type: 'fys', held: h }); piepSoms('pijl', 940, .04, 'triangle', .02, 520); }
      }
    }
  } else if (bij) {
    h.vecht = true; h.kijk = h.doel.x >= h.x ? 1 : -1; h.strijd = 0;
    if (heldSlag(h)) { h.cd = h.d.tempo; heldRaak(h, h.doel, ri(h.d.schade[0], h.d.schade[1]) * h.m, 'fys'); piepSoms('zwaard', 1250, .04, 'square', .016, 800); }
  }
  if (!h.vecht && h.haalUit) { h.haalUit = false; h.slagT = -9; }      // doel kwijt tijdens de uithaal: geen klap
  if (h.strijd > 2.5 && h.hp < h.max) h.hp = Math.min(h.max, h.hp + h.max * .045 * dt);
  h.vorigHp = h.hp;
}

/* ---------- krachten ---------- */
function heldKracht(h) {
  if (!h || G.klaar) return false;
  if (h.dood) { meld(h.d.naam + ' rust nog ' + Math.ceil(h.terug) + ' s uit.', 2); return false; }
  if (h.krachtCd > 0) return false;
  const lev = G.vijanden.filter(e => !e.dood && !(e.rust > 0));
  if (h.id === 'wolter') {
    const R = 76, bij = lev.filter(e => !e.d.vlieg && (e.x - h.x) ** 2 + (e.y - h.y) ** 2 <= R * R);
    if (!bij.length) { meld('Geen vijand dicht genoeg bij Wolter.', 2); return false; }
    for (const e of bij) { heldRaak(h, e, (35 + 8 * h.niv) * h.km, 'fys'); if (!e.dood) e.verlamd = Math.max(e.verlamd || 0, e.d.baas ? 1 : 2); }
    h.stoot = 1; G.schud = Math.max(G.schud, .2);
    G.deeltjes.push({ soort: 'ring', x: h.x, y: h.y, r: R, kleur: '#ffe9a8', leven: .45, max: .45, vx: 0, vy: 0 }, { soort: 'ring', x: h.x, y: h.y, r: R * .6, kleur: '#ffffff', leven: .3, max: .3, vx: 0, vy: 0 });
    stof(h.x, h.y - 4, '#d8c9a8', 14); piep(150, .25, 'square', .07, 60);
  } else if (h.id === 'ylva') {
    let e = null, rest = 1e9; for (const o of lev) { const r = o.pad.len - o.afst; if (r < rest) { rest = r; e = o; } }
    if (!e) { meld('Er is geen vijand om op te mikken.', 2); return false; }
    const q = puntOpPad(e.pad, e.afst + (e.blok || e.verlamd > 0 ? 0 : e.d.sp * .7), 0), fx = { soort: 'regen', x: q.x - q.dy * e.zij, y: q.y + q.dx * e.zij, t: 0, duur: 1.7, tik: .3, straal: 60, schade: (10 + 2.5 * h.niv) * h.km, held: h, pijlen: [] };
    G.heldFx.push(fx); h.flits = 1; h.kijk = fx.x >= h.x ? 1 : -1; piep(880, .3, 'triangle', .04, 440);
  } else {
    let e = null, bd = 240 * 240; for (const o of lev) { const dd = (o.x - h.x) ** 2 + (o.y - h.y) ** 2; if (dd < bd) { bd = dd; e = o; } }
    if (!e) { meld('Geen vijand dicht genoeg bij Morrin.', 2); return false; }
    let schade = (55 + 13 * h.niv) * h.km, vx = h.x + h.kijk * 11, vy = h.y - 42; const gehad = [];
    h.kijk = e.x >= h.x ? 1 : -1; h.flits = 1;
    for (let i = 0; i < 6 && e; i++) {
      const ey = e.y - (e.d.vlieg ? 26 : e.d.r);
      G.deeltjes.push({ soort: 'bliksem', x: vx, y: vy, x2: e.x, y2: ey, kleur: '#fff6a0', leven: .3, max: .3, vx: 0, vy: 0 });
      stof(e.x, ey, '#fff6a0', 4); heldRaak(h, e, schade, 'mag'); gehad.push(e); vx = e.x; vy = ey; schade *= .88;
      let best = null, bd2 = 120 * 120; for (const o of lev) { if (o.dood || gehad.includes(o)) continue; const dd = (o.x - vx) ** 2 + (o.y - vy) ** 2; if (dd < bd2) { bd2 = dd; best = o; } }
      e = best;
    }
    G.schud = Math.max(G.schud, .12); piep(1700, .2, 'sawtooth', .05, 240);
  }
  h.krachtCd = h.krachtMax || h.d.kracht.cd; h.strijd = 0; h.krachtT = G.tijd;
  G.teksten.push({ x: h.x, y: h.y - h.d.hoog - 12, txt: h.d.kracht.naam + '!', kleur: '#fff', leven: 1 });
  return true;
}
function stapHeldFx(dt) {
  for (const f of G.heldFx) {
    f.t += dt;
    if (f.soort === 'regen') {
      while (f.tik <= f.t && f.tik < f.duur - .25) {
        f.tik += .28;
        for (let i = 0; i < 6; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * f.straal; f.pijlen.push({ x: f.x + Math.cos(a) * r, y: f.y + Math.sin(a) * r * .55, t0: f.t + Math.random() * .12 }); }
        for (const e of G.vijanden) if (!e.dood && (e.x - f.x) ** 2 + ((e.y - f.y) / .7) ** 2 <= (f.straal + e.d.r * .5) ** 2) heldRaak(f.held, e, f.schade, 'fys');
        piepSoms('pijl', 900, .05, 'triangle', .025, 480);
      }
    }
  }
  G.heldFx = G.heldFx.filter(f => f.t < f.duur);
}

/* ---------- besturing ---------- */
function kiesHeld() {
  const h = G.held; if (!h) return;
  if (h.dood) { meld(h.d.naam + ' rust nog ' + Math.ceil(h.terug) + ' s uit.', 2); return; }
  G.menu = null; G.rally = null; G.richt = null; G.heldKies = !G.heldKies;
}
function heldTik(x, y) {      // wereldcoordinaten; true = de tik is verwerkt
  const h = G.held; if (!h) return false;
  const opHeld = !h.dood && Math.hypot(x - h.x, y - (h.y - 20)) <= 26;
  if (G.heldKies) {
    G.heldKies = false;
    if (opHeld) return true;
    if (G.plekken.some(p => Math.hypot(p.x - x, p.y + 2 - y) <= 34)) return false;
    stuurHeld(h, x, y); return true;
  }
  if (opHeld) { G.heldKies = true; G.menu = null; return true; }
  return false;
}
function heldHudVrij() {      // de heldknoppen wijken als er een bouwmenuknop onder ligt
  if (!G.held) return false;
  if (!G.menu) return true;
  for (const k of G.menu.knoppen) {
    const sx = (k.x - G.cam.x) * G.cam.z, sy = (k.y - G.cam.y) * G.cam.z, r = (k.r + 6) * G.cam.z;
    if (sx + r > HUD.held.x && sx - r < HUD.kracht.x + HUD.kracht.w && sy + r > HUD.held.y) return false;
  }
  return true;
}

/* ---------- tekenen: de drie figuren (voeten op 0,0, kijkt naar rechts) ---------- */
function heldBeen(g, dx, z, kleur) { rr(g, dx - 1.9 + z, -3.6, 3.8, 3.8, 1.2); vul(g, kleur, LIJN, 1.1); }
const HELDKUNST = {
  wolter(g, a) {
    const rang = a.niv >= 8 ? 2 : a.niv >= 4 ? 1 : 0, goud = '#e6c230', st = a.stap;
    g.beginPath(); g.moveTo(-3.5, -12.6); g.quadraticCurveTo(-10 - st * .5, -7, -10.5 - st * .4, -.8); g.lineTo(-3, -2.6); g.closePath(); vul(g, '#ef8a17', LIJN, 1.3);      // mantel
    lijn(g, -8.6, -5.4, -4.6, -5.8, '#c9690c', 1);
    heldBeen(g, -2.5, st, '#6b7482'); heldBeen(g, 2.5, -st, '#7d8796');
    rr(g, -5.6, -13.4, 11.2, 11, 3.2); vul(g, '#b9c2ce', LIJN, 1.5);                                  // harnas
    rr(g, -4.6, -12.4, 1.8, 6.5, .9); g.fillStyle = 'rgba(255,255,255,.4)'; g.fill();
    poly(g, [-3.2, -12.8, 3.2, -12.8, 3.7, -2.8, -3.7, -2.8]); vul(g, '#2f58a8', LIJN, 1.1);          // wapenrok met golf
    g.beginPath(); g.moveTo(-2.4, -8.6); g.quadraticCurveTo(-1.2, -10.8, 0, -8.6); g.quadraticCurveTo(1.2, -6.4, 2.4, -8.6); g.strokeStyle = '#ffffff'; g.lineWidth = 1.1; g.stroke();
    lijn(g, -5, -4.8, 5, -4.8, '#7a4a22', 1.8); rr(g, -1.1, -5.8, 2.2, 2, .5); vul(g, goud, LIJN, .7);
    for (const dx of [-5.5, 5.5]) { ell(g, dx, -11.8, 2.8, 2.4); vul(g, '#d5dbe3', LIJN, 1.2); if (rang) { ell(g, dx, -11.8, 1.3, 1.1); vul(g, goud, null); } }
    ell(g, .3, -17.8, 5.5, 5.3); vul(g, '#c3cad4', LIJN, 1.5);                                         // helm met vizier
    ell(g, -2, -20, 1.6, 1.2); g.fillStyle = 'rgba(255,255,255,.5)'; g.fill();
    rr(g, .4, -19.8, 5.5, 4.8, 1.3); vul(g, '#98a2b0', LIJN, 1.1);
    lijn(g, 1.8, -18, 5.2, -18, INKT, 1.3); for (const dx of [2.6, 3.9, 5.2]) { ell(g, dx, -16.3, .35, .35); g.fillStyle = INKT; g.fill(); }
    lijn(g, -4.4, -20.4, 3.4, -22.8, rang ? goud : '#8d97a5', 1.3);
    g.beginPath(); g.moveTo(-.4, -22.8); g.quadraticCurveTo(-7 - st * .5, -31 - rang * 1.6, -9.8, -20.8); g.quadraticCurveTo(-5, -23.6, -.4, -22.8); vul(g, rang >= 2 ? '#ffd24a' : '#ef8a17', LIJN, 1.2);
    g.save(); g.translate(6.4, -9); g.rotate(.3 + a.slag * .95);                                       // zwaard
    const lang = 15 + rang;
    if (rang >= 2) { g.strokeStyle = 'rgba(255,220,120,.55)'; g.lineWidth = 6.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -lang); g.stroke(); }
    lijn(g, 0, 2.6, 0, -lang, LIJN, 4.2); lijn(g, 0, 0, 0, -lang, rang >= 2 ? '#fff3c0' : '#e8eef5', 2.5); lijn(g, 0, 2.4, 0, .4, '#7a4a22', 2);
    lijn(g, -3.6, 0, 3.6, 0, LIJN, 3.4); lijn(g, -3.4, 0, 3.4, 0, goud, 2); ell(g, 0, 3.3, 1.3, 1.3); vul(g, goud, LIJN, .8);
    g.restore();
    ell(g, 6, -8.6, 2, 2); vul(g, '#b9c2ce', LIJN, 1.1);
    g.save(); g.translate(a.stoot * 9, -a.stoot * 1.5);                                                // schild
    g.beginPath(); g.moveTo(-9.6, -13); g.lineTo(-1, -13); g.lineTo(-1, -6.6); g.quadraticCurveTo(-1.4, -2.4, -5.3, -.4); g.quadraticCurveTo(-9.2, -2.4, -9.6, -6.6); g.closePath(); vul(g, '#2f58a8', LIJN, 1.6);
    poly(g, [-9.3, -10.4, -1.3, -10.4, -1.3, -8, -9.3, -8]); g.fillStyle = '#ef8a17'; g.fill();
    g.beginPath(); g.moveTo(-8.2, -5.6); g.quadraticCurveTo(-6.7, -7.4, -5.3, -5.6); g.quadraticCurveTo(-3.9, -3.8, -2.4, -5.6); g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.stroke();
    ell(g, -5.3, -9.2, 1.5, 1.5); vul(g, goud, LIJN, .8);
    if (rang) { g.beginPath(); g.moveTo(-8.6, -12); g.lineTo(-2, -12); g.lineTo(-2, -6.6); g.quadraticCurveTo(-2.3, -3.2, -5.3, -1.6); g.quadraticCurveTo(-8.3, -3.2, -8.6, -6.6); g.closePath(); g.strokeStyle = goud; g.lineWidth = .9; g.stroke(); }
    g.restore();
  },
  ylva(g, a) {
    const rang = a.niv >= 8 ? 2 : a.niv >= 4 ? 1 : 0, st = a.stap, groen = '#2f7a44';
    g.beginPath(); g.moveTo(-3, -12.6); g.quadraticCurveTo(-9.4 - st * .6, -6.5, -7.8 - st * .5, -.6); g.lineTo(-2.4, -2.6); g.closePath(); vul(g, groen, LIJN, 1.3);      // mantel
    lijn(g, -7, -4, -3.6, -4.6, '#225a32', 1);
    g.save(); g.translate(-4.8, -10.4); g.rotate(-.45); rr(g, -1.7, -6, 3.4, 9.4, 1); vul(g, '#8a5a33', LIJN, 1.1); lijn(g, -1.6, -3, 1.6, -3, '#e6c230', .9);                // pijlkoker
    for (const d of [-1, 0, 1]) { lijn(g, d, -6, d * 1.4, -9.4, LIJN, 2.2); lijn(g, d, -6, d * 1.4, -9.4, rang >= 2 ? '#ffd24a' : '#ffffff', 1.2); }
    g.restore();
    heldBeen(g, -2.2, st, '#5a3a22'); heldBeen(g, 2.2, -st, '#6b4526');
    rr(g, -4.1, -12.8, 8.2, 9.8, 3); vul(g, '#58a862', LIJN, 1.4);                                      // tuniek
    rr(g, -3.2, -12, 1.5, 5.5, .8); g.fillStyle = 'rgba(255,255,255,.3)'; g.fill();
    lijn(g, -3.2, -12.2, 3.2, -6.6, '#8a5a33', 1.3); lijn(g, -3.6, -5.6, 3.6, -5.6, '#6b4526', 1.7); ell(g, 0, -5.6, .9, .9); vul(g, '#e6c230', null);
    if (rang) { poly(g, [-4.2, -12.6, 4.2, -12.6, 2.6, -10.2, -2.6, -10.2]); vul(g, '#c9a15a', LIJN, .9); }
    g.lineCap = 'round'; g.beginPath(); g.moveTo(-3.2, -17.4); g.quadraticCurveTo(-7.8, -14.6, -6.2, -8.6); g.strokeStyle = LIJN; g.lineWidth = 4; g.stroke();                // vlecht
    g.beginPath(); g.moveTo(-3.2, -17.4); g.quadraticCurveTo(-7.8, -14.6, -6.2, -8.6); g.strokeStyle = '#c9502a'; g.lineWidth = 2.4; g.stroke(); ell(g, -6.2, -8.3, 1.2, 1.2); vul(g, '#e6c230', LIJN, .7);
    ell(g, .3, -16.4, 4.5, 4.3); vul(g, '#f3cfa6', LIJN, 1.4);
    g.fillStyle = LIJN; ell(g, 2.4, -16.7, .8, 1.05); g.fill(); lijn(g, 1.4, -18.4, 3.6, -18.2, '#c9502a', .9); lijn(g, 2.4, -14.5, 3.6, -14.7, '#b0603a', .8);
    g.beginPath(); g.moveTo(-4.8, -14.4); g.lineTo(-8, -20.6); g.quadraticCurveTo(-2, -23.8, 3.4, -21); g.quadraticCurveTo(5.2, -19.8, 5, -17.9); g.quadraticCurveTo(.2, -19.6, -2, -15.2); g.closePath(); vul(g, groen, LIJN, 1.4);   // kap
    lijn(g, -6.4, -20.2, -1.4, -21.9, 'rgba(255,255,255,.3)', 1);
    for (let i = 0; i <= rang; i++) { g.save(); g.translate(-2.6 - i * 2.2, -21.6 - i * .2); g.rotate(-.7 - i * .28); g.beginPath(); g.ellipse(0, -4.2, 1.3, 4.6, 0, 0, TAU); vul(g, i === 2 ? '#ffd24a' : i ? '#ff9a6a' : '#ffffff', LIJN, .9); g.restore(); }
    const trek = a.trek;                                                                                // boog
    g.save(); g.translate(6.4, -10.4);
    g.beginPath(); g.arc(-4.2, 0, 10, -1.02, 1.02); g.strokeStyle = LIJN; g.lineWidth = 3.4; g.stroke();
    g.beginPath(); g.arc(-4.2, 0, 10, -1.02, 1.02); g.strokeStyle = rang >= 2 ? '#e6c230' : '#a8703c'; g.lineWidth = 1.9; g.stroke();
    lijn(g, 5.6, -1.6, 5.6, 1.6, '#f4ecd8', 2.4);
    g.beginPath(); g.moveTo(1, -8.5); g.lineTo(1 - trek * 5.5, 0); g.lineTo(1, 8.5); g.strokeStyle = '#f4ecd8'; g.lineWidth = .9; g.stroke();
    if (trek > .25) { lijn(g, 1 - trek * 5.5, 0, 8, 0, '#6b4526', 1.4); poly(g, [8, -1.6, 11, 0, 8, 1.6]); vul(g, '#dfe6ee', LIJN, .7); }
    g.restore();
    ell(g, 4.6 - trek * 3.5, -10.2, 1.6, 1.6); vul(g, '#f3cfa6', LIJN, 1);
  },
  morrin(g, a) {
    const rang = a.niv >= 8 ? 2 : a.niv >= 4 ? 1 : 0, st = a.stap, paars = '#6a3f9a', licht = a.trek;
    lijn(g, 8, 0, 8, -25.5, LIJN, 3.2); lijn(g, 8, -.4, 8, -25.5, '#8a5a33', 1.7);                      // staf met stormglas
    g.beginPath(); g.arc(8, -28, 3.8, .45, Math.PI - .45); g.strokeStyle = LIJN; g.lineWidth = 2.8; g.stroke();
    g.beginPath(); g.arc(8, -28, 3.8, .45, Math.PI - .45); g.strokeStyle = '#e6c230'; g.lineWidth = 1.4; g.stroke();
    if (typeof gloed === 'function') gloed(g, 8, -28.8, 9 + licht * 6 + rang * 1.5, 'rgba(255,240,150,A)', .45 + licht * .4);
    ell(g, 8, -28.8, 2.7, 2.7); vul(g, licht > .3 ? '#ffffff' : '#fff6a0', LIJN, 1.1); lijn(g, 7.2, -30, 8.6, -28.8, '#ffb03a', .8); lijn(g, 8.6, -28.8, 7.6, -27.6, '#ffb03a', .8);
    poly(g, [-4.5, -12.8, 4.5, -12.8, 6.8 + st * .4, 0, -6.8 - st * .4, 0]); vul(g, paars, LIJN, 1.5);   // gewaad
    poly(g, [-4, -12.2, -2.6, -12.2, -4.4, -1.6, -6, -1.6]); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill();
    lijn(g, -6.3, -1.3, 6.3, -1.3, '#e6c230', 1.3);
    for (const [sx, sy] of [[-2.8, -4.4], [2.6, -3.8], [-.4, -9.4], [3.4, -8.6]].slice(0, 2 + rang)) { poly(g, [sx, sy - 1.3, sx + .45, sy - .4, sx + 1.3, sy, sx + .45, sy + .4, sx, sy + 1.3, sx - .45, sy + .4, sx - 1.3, sy, sx - .45, sy - .4]); g.fillStyle = '#ffe27a'; g.fill(); }
    lijn(g, -5.3, -6.4, 5.3, -6.4, LIJN, 3); lijn(g, -5.1, -6.4, 5.1, -6.4, '#2a9a94', 1.8); lijn(g, -2.4, -6, -3.2, -2.6, '#2a9a94', 1.6);
    poly(g, [1.6, -11.8, 7.8, -10, 7.6, -6.6, 2.2, -7.2]); vul(g, '#7d4fb0', LIJN, 1.2); ell(g, 8, -8.4, 1.6, 1.6); vul(g, '#f3cfa6', LIJN, 1);   // mouw en hand
    ell(g, .3, -16.2, 4.6, 4.3); vul(g, '#f3cfa6', LIJN, 1.4);
    poly(g, [-2.8, -14.4, 5.5, -14.7, 5.7, -11.6, 4.5, -8.4, 2.7, -11, 1, -7.4, -1.6, -11.2]); vul(g, '#f4f0e4', LIJN, 1.1);        // gevorkte baard
    lijn(g, .4, -12.9, 4.6, -13.1, '#cfc9b8', .8);
    g.fillStyle = LIJN; ell(g, 2.5, -16.8, .8, 1); g.fill(); ell(g, 2.5, -16.8, 2, 2); vul(g, null, '#e6c230', .9); lijn(g, .5, -16.8, -3.6, -17.4, '#e6c230', .8);
    lijn(g, 1.2, -18.7, 4, -18.4, '#f4f0e4', 1.1);
    poly(g, [-5.2, -20.4, -2.4, -29.8, -8.4, -33, 1.8, -31.6, 5.2, -20.4]); vul(g, '#5a358c', LIJN, 1.5);   // scheve hoed
    lijn(g, -3.4, -27.4, -.6, -30.8, 'rgba(255,255,255,.22)', 1);
    ell(g, 0, -20.5, 8.4, 2.2); vul(g, '#4a2a78', LIJN, 1.4);
    lijn(g, -4.5, -22.6, 4.5, -22.6, '#2a9a94', 1.9); rr(g, -1.2, -23.7, 2.4, 2.2, .5); vul(g, '#e6c230', LIJN, .7);
    if (rang) { ell(g, -8.4, -33, 1.5 + rang * .3, 1.5 + rang * .3); vul(g, '#ffe27a', LIJN, .8); }
    if (rang >= 2) for (const [sx, sy] of [[-1.5, -26], [1.6, -28]]) { ell(g, sx, sy, .7, .7); g.fillStyle = '#ffe27a'; g.fill(); }
  }
};
function tekenHeldFiguur(g, id, x, y, m, o) {
  g.save(); g.translate(x, y); g.scale(m * (o.kijk || 1), m);
  HELDKUNST[id](g, { niv: o.niv || 1, stap: o.stap || 0, slag: o.slag == null ? -.6 : o.slag, trek: o.trek || 0, stoot: o.stoot || 0 });
  g.restore();
}
function tekenHeldSprite(g, h, tijd) {      // de gerenderde figuur met de animatie die bij zijn toestand hoort; false = nog niet geladen
  if (typeof tekenSprite !== 'function') return false;
  const id = heldSprite(h); let anim = 'rust', t = tijd;
  if (tijd - h.krachtT < spriteDuur(id, 'kracht')) { anim = 'kracht'; t = tijd - h.krachtT; }
  else if (h.loopt) { anim = 'loop'; t = h.loopT; }
  else if (tijd - h.slagT < spriteDuur(id, 'aanval')) { anim = 'aanval'; t = tijd - h.slagT; }
  if (h.niv === 3 || h.niv === 7) spriteBeeld('held-' + h.id + '-' + (h.niv === 3 ? 2 : 3));      // de volgende trap alvast laden
  if (tekenSprite(g, id, anim, t, h.x, h.y, h.kijk, 1)) return true;
  for (let trap = (h.niv >= 8 ? 2 : h.niv >= 4 ? 1 : 0); trap >= 1; trap--) if (tekenSprite(g, 'held-' + h.id + '-' + trap, anim, t, h.x, h.y, h.kijk, 1)) return true;      // nieuwe trap nog onderweg: toon de vorige
  return false;
}
function tekenHeldPortret(g, id, niv, x, y, maat, tijd) {      // rustbeeld voor HUD en heldkaartje; valt terug op de getekende figuur
  const sid = 'held-' + id + '-' + (niv >= 8 ? 3 : niv >= 4 ? 2 : 1);
  if (typeof tekenSprite === 'function' && tekenSprite(g, sid, 'rust', tijd || 0, x + (id === 'morrin' ? 1 : -1) * maat, y, 1, maat / 1.5)) return true;
  tekenHeldFiguur(g, id, x, y, maat, { niv, kijk: 1, trek: id === 'morrin' ? .2 : 0 });
  return false;
}
function tekenHeld(g, h, tijd) {
  const D = h.d;
  if (h.dood) {      // grafsteentje met aftelling
    grondschaduw(g, h.x, h.y + 2, 11, 3.6);
    g.beginPath(); g.moveTo(h.x - 8, h.y + 1); g.lineTo(h.x - 8, h.y - 12); g.quadraticCurveTo(h.x - 8, h.y - 21, h.x, h.y - 21); g.quadraticCurveTo(h.x + 8, h.y - 21, h.x + 8, h.y - 12); g.lineTo(h.x + 8, h.y + 1); g.closePath(); vul(g, '#aab0b8', LIJN, 1.7);
    lijn(g, h.x - 5.4, h.y - 13, h.x - 5.4, h.y - 3, 'rgba(255,255,255,.4)', 1.4);
    lijn(g, h.x, h.y - 16.5, h.x, h.y - 7, '#6f7680', 1.8); lijn(g, h.x - 3.6, h.y - 13, h.x + 3.6, h.y - 13, '#6f7680', 1.8);
    poly(g, [h.x - 12, h.y + 2, h.x - 9, h.y - 3, h.x - 6, h.y + 2]); vul(g, '#5f9a4a', LIJN, 1); poly(g, [h.x + 5, h.y + 2, h.x + 8.5, h.y - 4, h.x + 12, h.y + 2]); vul(g, '#5f9a4a', LIJN, 1);
    ell(g, h.x, h.y - 33, 10, 10); g.fillStyle = 'rgba(22,40,84,.9)'; g.fill(); g.strokeStyle = ROOM; g.lineWidth = 1.6; g.stroke();
    g.beginPath(); g.arc(h.x, h.y - 33, 10, -Math.PI / 2, -Math.PI / 2 + TAU * klem(1 - h.terug / h.terugtijd, 0, 1)); g.strokeStyle = ORANJE; g.lineWidth = 2.6; g.stroke();
    g.font = LETTER(12); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(String(Math.max(1, Math.ceil(h.terug))), h.x, h.y - 32.5);
    return;
  }
  if (G.heldKies) {
    if (D.bereik) { g.fillStyle = 'rgba(255,255,255,.08)'; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.6; g.setLineDash([7, 7]); ell(g, h.x, h.y, D.bereik, D.bereik * .92); g.fill(); g.stroke(); g.setLineDash([]); }
    g.strokeStyle = 'rgba(20,20,40,.6)'; g.lineWidth = 5; ell(g, h.x, h.y + 1, 19, 8); g.stroke();
    g.strokeStyle = ORANJE; g.lineWidth = 3; g.setLineDash([9, 5]); g.lineDashOffset = -tijd * 22; ell(g, h.x, h.y + 1, 19, 8); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
  }
  if (h.gloei > 0 && typeof gloed === 'function') gloed(g, h.x, h.y - 22, 44, 'rgba(255,226,122,A)', Math.min(.6, h.gloei * .5));
  grondschaduw(g, h.x, h.y + 1, 11, 3.8);
  const stap = h.loopt ? Math.sin(tijd * 14) * 1.5 : 0, y = h.y - Math.abs(stap) * .9 + (h.loopt || h.vecht ? 0 : Math.sin(tijd * 2.4) * .5);
  if (!tekenHeldSprite(g, h, tijd)) tekenHeldFiguur(g, h.id, h.x, y, 1.5, { kijk: h.kijk, niv: h.niv, stap, slag: h.vecht && !D.bereik ? Math.sin(tijd * 9) : -.6, trek: D.bereik ? (h.id === 'ylva' ? (h.vecht ? klem(1 - h.cd / D.tempo, 0, 1) * (h.flits > .6 ? 0 : 1) : 0) : Math.max(0, h.flits)) : 0, stoot: Math.max(0, h.stoot) });
  const top = h.y - D.hoog;
  balk(g, h.x + 6, top, 28, h.hp / h.max, h.hp / h.max > .35 ? '#58c063' : '#e2643d');
  ell(g, h.x - 15, top + 1.5, 6.8, 6.8); g.fillStyle = DELFTS; g.fill(); g.strokeStyle = h.niv >= 10 ? '#ffd24a' : ROOM; g.lineWidth = 1.5; g.stroke();
  g.font = LETTER(h.niv >= 10 ? 9.5 : 11); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = h.niv >= 10 ? '#ffd24a' : '#fff'; g.fillText(String(h.niv), h.x - 15, top + 2);
}
function tekenHeldFx(g, tijd) {
  const h = G.held;
  if (h && !h.dood && h.onderweg) {      // waar hij heen loopt
    const p = 1 + Math.sin(tijd * 8) * .12;
    g.strokeStyle = 'rgba(20,20,40,.55)'; g.lineWidth = 4; ell(g, h.hx, h.hy, 9 * p, 4 * p); g.stroke(); g.strokeStyle = '#ffe27a'; g.lineWidth = 2; ell(g, h.hx, h.hy, 9 * p, 4 * p); g.stroke();
    poly(g, [h.hx - 4, h.hy - 13, h.hx + 4, h.hy - 13, h.hx, h.hy - 5]); vul(g, ORANJE, LIJN, 1.2);
  }
  for (const f of G.heldFx) {
    if (f.soort === 'doel') { const q = f.t / f.duur; g.globalAlpha = 1 - q; g.strokeStyle = '#ffe27a'; g.lineWidth = 2.5; ell(g, f.x, f.y, 6 + q * 18, (6 + q * 18) * .45); g.stroke(); g.globalAlpha = 1; }
    else if (f.soort === 'regen') {
      g.globalAlpha = klem((f.duur - f.t) * 3, 0, .8); g.strokeStyle = '#ffe9a8'; g.lineWidth = 2; g.setLineDash([6, 6]); ell(g, f.x, f.y, f.straal, f.straal * .55); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      for (const p of f.pijlen) {
        const lt = f.t - p.t0; if (lt < 0 || lt > .75) continue;
        const q = klem(lt / .26, 0, 1), px = p.x - (1 - q) * 46, py = p.y - (1 - q) * 190;
        g.save(); g.translate(px, py); g.rotate(1.33); g.scale(1.45, 1.45); g.globalAlpha = lt > .45 ? klem((.75 - lt) / .3, 0, 1) : 1;
        lijn(g, -11, 0, 0, 0, '#6b4526', 1.8); if (q < 1) { poly(g, [0, -2.2, 5, 0, 0, 2.2]); vul(g, '#dfe6ee', LIJN, .8); }
        lijn(g, -11, 0, -13.5, -2.6, '#fff', 1.3); lijn(g, -11, 0, -13.5, 2.6, '#fff', 1.3);
        g.restore(); g.globalAlpha = 1;
      }
    }
  }
  for (const e of G.vijanden) if (e.verlamd > 0 && !e.dood) {      // sterretjes boven verlamde vijanden
    const ty = e.y - (e.d.hoog || e.d.r * 2 + 16) - 6;
    for (let i = 0; i < 3; i++) { const a = tijd * 5 + i * TAU / 3, sx = e.x + Math.cos(a) * 8, sy = ty + Math.sin(a) * 2.6; poly(g, [sx, sy - 3, sx + .9, sy - .9, sx + 3, sy, sx + .9, sy + .9, sx, sy + 3, sx - .9, sy + .9, sx - 3, sy, sx - .9, sy - .9]); vul(g, '#ffe27a', LIJN, .8); }
  }
}

/* ---------- HUD: portretknop en krachtknop ---------- */
function tekenKrachtIcoon(g, id, x, y, m) {
  g.save(); g.translate(x, y); g.scale(m, m); g.lineCap = 'round'; g.lineJoin = 'round';
  if (id === 'wolter') {
    g.beginPath(); g.moveTo(-9, -11); g.lineTo(9, -11); g.lineTo(9, 0); g.quadraticCurveTo(8, 8, 0, 12); g.quadraticCurveTo(-8, 8, -9, 0); g.closePath(); vul(g, '#2f58a8', INKT, 2.2);
    poly(g, [-8, -6, 8, -6, 8, -1.5, -8, -1.5]); g.fillStyle = ORANJE; g.fill();
    for (const d of [-1, 1]) { lijn(g, d * 12.5, -7, d * 16, -9.5, INKT, 2.2); lijn(g, d * 13, 0, d * 17, 0, INKT, 2.2); lijn(g, d * 12.5, 7, d * 16, 9.5, INKT, 2.2); }
  } else if (id === 'ylva') {
    for (const [dx, dy] of [[-8, -3], [0, 3], [8, -2]]) { g.save(); g.translate(dx, dy); g.rotate(.32); lijn(g, 0, -13, 0, 5, '#6b4526', 2.4); poly(g, [-3.4, 4, 0, 11, 3.4, 4]); vul(g, '#dfe6ee', INKT, 1.6); lijn(g, 0, -13, -3, -16, INKT, 1.8); lijn(g, 0, -13, 3, -16, INKT, 1.8); g.restore(); }
  } else {
    poly(g, [3, -15, -8, 1, -1.5, 1, -5, 15, 8, -3, 1.5, -3, 6, -15]); vul(g, '#ffd24a', INKT, 2.2);
  }
  g.restore();
}
function tekenHeldHud(g) {
  const h = G.held; if (!h || !heldHudVrij()) return;
  const r = HUD.held, k = HUD.kracht;
  knop(g, r, G.heldKies);
  g.save(); rr(g, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 9); g.clip();
  tekenHeldPortret(g, h.id, h.niv, r.x + r.w / 2 + (h.id === 'morrin' ? -1 : 3), r.y + (h.id === 'morrin' ? 72 : 66), 2, h.dood ? 0 : G.tijd);
  if (h.dood) { g.fillStyle = 'rgba(15,25,55,.74)'; g.fillRect(r.x, r.y, r.w, r.h); }
  g.restore();
  if (h.dood) { g.fillStyle = '#fff'; g.font = LETTER(20); g.textAlign = 'center'; g.fillText(String(Math.max(1, Math.ceil(h.terug))), r.x + r.w / 2, r.y + r.h / 2); }
  else { rr(g, r.x + 7, r.y + r.h - 12, r.w - 14, 6, 3); g.fillStyle = 'rgba(20,20,30,.8)'; g.fill(); rr(g, r.x + 8, r.y + r.h - 11, Math.max(2, (r.w - 16) * klem(h.hp / h.max, 0, 1)), 4, 2); g.fillStyle = h.hp / h.max > .35 ? '#58c063' : '#e2643d'; g.fill(); }
  ell(g, r.x + 11, r.y + 11, 10, 10); g.fillStyle = DELFTS; g.fill(); g.strokeStyle = h.niv >= 10 ? '#ffd24a' : ROOM; g.lineWidth = 2; g.stroke();
  g.beginPath(); g.arc(r.x + 11, r.y + 11, 10, -Math.PI / 2, -Math.PI / 2 + TAU * heldVoortgang(h.xp)); g.strokeStyle = '#ffd24a'; g.lineWidth = 2.4; g.stroke();
  g.fillStyle = '#fff'; g.font = LETTER(h.niv >= 10 ? 12 : 14); g.textAlign = 'center'; g.fillText(String(h.niv), r.x + 11, r.y + 12);
  knop(g, k, false); tekenKrachtIcoon(g, h.id, k.x + k.w / 2, k.y + k.h / 2, 1.25);
  const cd = h.krachtCd, max = h.krachtMax || h.d.kracht.cd;
  if (h.dood) { g.save(); rr(g, k.x, k.y, k.w, k.h, 12); g.clip(); g.fillStyle = 'rgba(15,25,55,.72)'; g.fillRect(k.x, k.y, k.w, k.h); g.restore(); }
  else if (cd > 0) {
    g.save(); rr(g, k.x, k.y, k.w, k.h, 12); g.clip(); g.fillStyle = 'rgba(15,25,55,.72)'; g.fillRect(k.x, k.y + k.h * (1 - cd / max), k.w, k.h * cd / max); g.restore();
    g.fillStyle = '#fff'; g.font = LETTER(20); g.textAlign = 'center'; g.fillText(String(Math.ceil(cd)), k.x + k.w / 2, k.y + k.h / 2);
  } else if (Math.sin(G.tijd * 4) > 0 && G.vijanden.length) { g.strokeStyle = 'rgba(255,226,122,.9)'; g.lineWidth = 2.5; rr(g, k.x - 2, k.y - 2, k.w + 4, k.h + 4, 14); g.stroke(); }
}

/* ---------- heldkeuze in het infopaneel van de reiskaart ---------- */
function tekenHeldkeuze() {
  const vak = $('k-helden'); if (!vak) return;
  vak.textContent = '';
  const nu = gekozenHeld();
  for (const id of HELDVOLGORDE) {
    const d = HELDEN[id], open = heldOpen(id), niv = heldNiveau((S.helden && S.helden[id]) || 0);
    const b = el('button', 'heldknop' + (id === nu ? ' gekozen' : '') + (open ? '' : ' dicht')), cv = el('canvas'), tekst = el('span', 'heldtekst');
    cv.width = 144; cv.height = 144;
    const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0);
    const teken = () => {
      g.clearRect(0, 0, 72, 72); ell(g, 36, 64, 22, 5.5); g.fillStyle = 'rgba(20,30,15,.22)'; g.fill();
      if (!tekenHeldPortret(g, id, niv, id === 'morrin' ? 31 : 34, id === 'morrin' ? 65 : 66, typeof spriteBeeld === 'function' && spriteBeeld('held-' + id + '-' + (niv >= 8 ? 3 : niv >= 4 ? 2 : 1)) ? (id === 'morrin' ? 2.05 : 2.3) : (id === 'morrin' ? 1.75 : 1.95)) && typeof spriteStraks === 'function') spriteStraks('held-' + id + '-' + (niv >= 8 ? 3 : niv >= 4 ? 2 : 1), teken);
    };
    teken();
    tekst.append(el('b', '', d.naam), el('span', '', open ? d.titel + ' · niveau ' + niv : 'Win eerst level ' + (d.eis + 1)), el('span', 'kr', d.kracht.naam + ': ' + d.kracht.wat.toLowerCase()));
    b.append(cv, tekst);
    b.setAttribute('aria-label', d.naam + ', ' + d.titel.toLowerCase() + (open ? ', niveau ' + niv + (id === nu ? ', gekozen' : '') : ', nog dicht: win eerst level ' + (d.eis + 1)));
    b.setAttribute('aria-pressed', id === nu ? 'true' : 'false');
    if (open) b.addEventListener('click', () => { if (S.held !== id) { S.held = id; bewaar(); } tekenHeldkeuze(); }); else b.disabled = true;
    vak.append(b);
  }
}
