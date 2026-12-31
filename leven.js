'use strict';
/* Dijkwacht: het leven in de gerenderde landschappen. Alles wat stilstaat zit in de plaat (render/landschap); hier staan dieren, boten, geheimen en andere dingen die bewegen.
   vulLandschap zet alles neer met vast toeval (L.zaad), zodat het spel en de renderpijplijn hetzelfde uitrekenen. w.vrijhouden = plekken waar geen boom mag staan.
   Een landdier loopt alleen rond binnen zijn eigen open plek: daar is de grond in de plaat vlak. De beelden (leven-*) komen uit render/figuren/leven.js. */
const THEMALEVEN = {
  gras:   { dieren: ['schaap', 'schaap', 'schaap', 'koe', 'konijn', 'konijn', 'ooievaar', 'vlinder', 'vlinder'], geheim: [], struik: 'groen', trek: 'zwaluw', sfeer: 'pluis', wolk: 3 },
  zee:    { dieren: ['krab', 'krab', 'krab', 'meeuw', 'meeuw', 'zeehond', 'zeehond'], geheim: ['kanon'], struik: 'groen', trek: 'meeuw', sfeer: 'pluis', wolk: 3 },
  bos:    { dieren: ['hert', 'hert', 'eekhoorn', 'eekhoorn', 'uil', 'vlinder'], geheim: ['trol', 'kikker'], struik: 'groen', trek: 'kraai', sfeer: 'vuurvlieg', mist: .5 },
  dorp:   { dieren: ['kip', 'kip', 'kip', 'schaap', 'schaap', 'hond', 'kat', 'zwaluw', 'zwaluw'], geheim: [], struik: 'groen', trek: 'zwaluw', sfeer: 'blad', wolk: 3 },
  jungle: { dieren: ['aap', 'aap', 'papegaai', 'papegaai', 'kaaiman', 'vlinder'], geheim: ['kikker'], struik: 'groen', trek: 'papegaai', sfeer: 'vuurvlieg', mist: 1 },
  ijs:    { dieren: ['pinguin', 'pinguin', 'pinguin', 'poolvos', 'ijsbeer'], geheim: ['trol'], struik: 'sneeuw', trek: 'meeuw', sfeer: 'sneeuw', wolk: 2 },
  stad:   { dieren: ['ezelkar', 'kraai', 'kraai', 'kraai', 'duif', 'duif', 'duif', 'kat-grijs', 'hond'], geheim: ['kanon'], struik: 'groen', trek: 'duif', sfeer: 'blad', wolk: 2 },
  vuur:   { dieren: ['salamander', 'salamander', 'lavakrab', 'lavakrab', 'vleermuis', 'vleermuis'], geheim: ['kanon'], struik: 'as', trek: 'vleermuis', sfeer: 'vonk' }
};
/* Per dier: r = straal van zijn open plek, groep = soortgenoten delen die plek, v en ren = snelheid (veldpunten per seconde), s = halve breedte van de schaduw, h = hoogte van het lijf (om op te tikken),
   rust = lussen bij het stilstaan, schuw = vlucht voor vijanden, vlieg = hangt altijd in de lucht (hoogte z), op = kan opvliegen, water = leeft in het water, zeg en toon = wat er klinkt bij een tik. */
const DIER = {
  schaap: { r: 34, groep: true, v: 10, ren: 34, s: 10, h: 16, rust: ['rust', 'rust'], schuw: true, zeg: ['Bèèh', 'Bèèh!', 'Bèh?'], toon: [420, .18, 'sawtooth', .03, 380] },
  koe: { r: 32, v: 8, ren: 20, s: 17, h: 24, rust: ['rust', 'kijk', 'rust'], zeg: ['Boe!', 'Boeoe'], toon: [150, .5, 'sawtooth', .04, 110] },
  konijn: { r: 24, v: 26, ren: 78, s: 6, h: 10, schuw: true, zeg: ['!', '?'], toon: [900, .06, 'sine', .03, 1200] },
  ooievaar: { r: 24, v: 9, ren: 24, s: 6, h: 28, rust: ['rust', 'pik'], zeg: ['Klepper'], toon: [600, .08, 'square', .03, 520] },
  hert: { r: 30, v: 16, ren: 82, s: 12, h: 32, rust: ['rust', 'kijk'], schuw: true, zeg: ['!'], toon: [500, .1, 'triangle', .03, 640] },
  eekhoorn: { r: 22, v: 34, ren: 86, s: 6, h: 11, schuw: true, zeg: ['Tsk tsk', 'Mijn noot!'], toon: [1300, .05, 'square', .02, 1600] },
  uil: { r: 14, op: true, s: 6, h: 14, zeg: ['Oehoe!'], toon: [330, .3, 'sine', .06, 260] },
  kip: { r: 30, groep: true, v: 13, ren: 50, s: 6, h: 12, schuw: true, zeg: ['Tok!', 'Tok tok!', 'Kakel!'], toon: [700, .07, 'square', .03, 480] },
  hond: { r: 28, v: 20, ren: 60, s: 9, h: 17, zeg: ['Woef!', 'Waf!'], toon: [260, .1, 'square', .05, 170] },
  kat: { r: 24, v: 15, ren: 66, s: 8, h: 15, schuw: true, zeg: ['Miauw', 'Prrr'], toon: [620, .25, 'triangle', .04, 880] },
  krab: { r: 20, v: 15, ren: 44, s: 8, h: 9, schuw: true, zeg: ['Knip!', 'Knip knip!'], toon: [1100, .04, 'square', .03, 900] },
  meeuw: { r: 16, op: true, s: 7, h: 11, schuw: true, zeg: ['Kriauw!'], toon: [900, .22, 'sawtooth', .03, 620] },
  zeehond: { water: true, s: 14, h: 12, blij: 'blij', zeg: ['Ork ork!', 'Klap klap!'], toon: [240, .2, 'sawtooth', .04, 330] },
  papegaai: { r: 14, op: true, s: 5, h: 13, schuw: true, zeg: ['Kraa!', 'Koekoek!', 'Mooi weer!'], toon: [880, .18, 'sawtooth', .03, 1200] },
  aap: { r: 24, v: 22, ren: 58, s: 8, h: 19, zeg: ['Oe oe!', 'Ie ie ie!'], toon: [540, .12, 'triangle', .05, 820] },
  kaaiman: { r: 30, water: true, s: 20, h: 12, blij: 'hap', zeg: ['Hap!'], toon: [110, .2, 'square', .06, 60] },
  pinguin: { r: 34, groep: true, v: 9, ren: 40, s: 6, h: 14, schuw: true, rensoort: 'glij', zeg: ['Kwek!', 'Glijden!'], toon: [640, .1, 'square', .03, 760] },
  poolvos: { r: 28, v: 38, ren: 80, s: 9, h: 14, schuw: true, zeg: ['Jip!', '?'], toon: [980, .1, 'triangle', .04, 1300] },
  ijsbeer: { r: 26, v: 11, ren: 24, s: 11, h: 17, zeg: ['Grauw!', 'Knuffel?'], toon: [170, .3, 'sawtooth', .04, 120] },
  ezelkar: { r: 40, v: 9, ren: 9, s: 24, h: 26, zeg: ['Iaa!', 'Verse waar!'], toon: [330, .35, 'sawtooth', .04, 190] },
  kraai: { r: 30, groep: true, op: true, s: 6, h: 10, zeg: ['Kraa!'], toon: [520, .2, 'sawtooth', .04, 300] },
  duif: { r: 28, groep: true, op: true, v: 9, ren: 9, s: 5, h: 9, schuw: true, zeg: ['Roekoe'], toon: [300, .3, 'sine', .05, 240] },
  salamander: { r: 26, v: 13, ren: 40, s: 10, h: 9, schuw: true, zeg: ['Sss!', 'Heet!'], toon: [220, .2, 'sawtooth', .03, 700] },
  lavakrab: { r: 22, v: 14, ren: 40, s: 9, h: 10, zeg: ['Knak!', 'Sis!'], toon: [180, .1, 'square', .05, 90] },
  vlinder: { r: 18, vlieg: true, z: 16, s: 2.5, h: 6, zeg: null, toon: [1500, .08, 'sine', .03, 2100] },
  zwaluw: { r: 14, vlieg: true, z: 42, wijd: 62, tempo: 1.1, s: 5, h: 8, zeg: ['Tsjirp!'], toon: [1500, .1, 'sine', .04, 2300] },
  vleermuis: { r: 14, vlieg: true, z: 34, wijd: 34, tempo: .8, s: 5, h: 8, zeg: ['Piep!'], toon: [2100, .06, 'sine', .03, 2600] }
};
DIER['kat-grijs'] = DIER.kat;
const DIERMAAT = 1.22;      // de dieren iets groter dan op ware verhouding, zodat ze op een telefoon leesbaar blijven
const KNOPZONE = (x, y) => y > 452 && (x < 334 || x > 756) || y < 58;      // hier liggen knoppen over het veld
const VERKANT = { x0: KADER.x0 - 60, x1: KADER.x0 + KADER.b + 60, y0: KADER.y0 - 60, y1: KADER.y0 + KADER.h + 60 };      // voorbij deze randen ziet niemand iets
const binnenKader = (x, y, m = 0) => x > KADER.x0 - m && x < KADER.x0 + KADER.b + m && y > KADER.y0 - m && y < KADER.y0 + KADER.h + m;

/* ---------- alles neerzetten ---------- */
function vulLandschap(w, paden, plekken) {
  const L = w.L, T = THEMALEVEN[L.thema], r = zaadRng(L.zaad * 131 + 17);
  const alle = plekken; w.blikvangers = plekken.blik || plaatsBlikvangers(L, paden, plekken, w.nat, w.openingen || []); w.vrijhouden = L.bijzonder ? [{ x: L.bijzonder.x, y: L.bijzonder.y, r: 52 }] : [];
  Object.assign(w, { beesten: [], trek: null, trekIn: 5, sfeer: [], wolken: [], oevers: [], boten: [], viswater: null, blikTik: {} });
  const P = []; for (const p of paden) for (let i = 0; i < p.pts.length; i += 2) P.push(p.pts[i]);
  const reserveer = (q, straal) => { w.vrijhouden.push({ x: Math.round(q.x), y: Math.round(q.y), r: straal }); return { x: Math.round(q.x), y: Math.round(q.y) }; };
  /* hoeveel ruimte is hier over voor een open plek met straal s en iets van h hoog? negatief = past niet */
  const ruimte = (x, y, s, h, nat) => {
    if (x < 26 + s * .5 || x > W - 26 - s * .5 || y < 84 || y > H - 26 || KNOPZONE(x, y)) return -1;
    let m = 1e9;
    for (const q of P) { const dx = q.x - x, dy = q.y - y, d = Math.hypot(dx, dy) - 27 - s * .8; if (d < 0) return -1; if (Math.abs(dx) < s * .8 + 12 && dy < 0 && dy > -h - 26) return -1; if (d < m) m = d; }
    for (const q of alle) { const d = Math.hypot(q.x - x, (q.y - y) * 1.2) - 34 - s * .75; if (d < 0 || Math.abs(q.x - x) < s * .7 + 26 && q.y < y && q.y > y - h - 22) return -1; if (d < m) m = d; }
    for (const b of w.blikvangers) if (Math.hypot(b.x - x, (b.y - y) * 1.35) < b.r + s * .8 + 4) return -1;
    for (const o of w.openingen || []) if (Math.hypot(o.x - x, o.y - 20 - y) < 66 + s * .6) return -1;
    for (const v of w.vrijhouden) if (Math.hypot(v.x - x, v.y - y) < v.r + s + 4) return -1;
    if (!nat && w.nat(x, y, s * .75 + 8)) return -1;
    return m;
  };
  const zoek = (s, h, o = {}) => {      // de beste van een vast aantal worpen: dicht bij het pad (daar kijkt de speler), maar verspreid
    for (const maat of o.kleiner === false ? [1] : [1, .8, .62]) {
      let best = null, bw = -1e9;
      for (let i = 0; i < 260; i++) {
        const x = 30 + r() * (W - 60), y = 86 + r() * (H - 116), m = ruimte(x, y, s * maat, h, false); if (m < 0) continue;
        let ver = 260; for (const v of w.vrijhouden) ver = Math.min(ver, Math.hypot(v.x - x, v.y - y));
        const w_ = ver * .5 - Math.abs(m - 14) * .35 - (y > 440 ? 30 : 0) + (o.bij ? o.bij(x, y) : 0) + r() * 24; if (w_ > bw) { bw = w_; best = { x, y, r: Math.round(s * maat) }; }
      }
      if (best) return best;
    }
    return null;
  };
  const natBij = (x, y) => { for (const m of [22, 40, 60]) if (w.nat(x, y, m)) return 70 - m; return 0; };

  /* geheimen eerst: die moeten er altijd zijn */
  { const q = zoek(15, 22); if (q) { const p = reserveer(q, q.r); w.kabPlek = p; const t = 7 + r() * 7; if (L.eindeloos) w.kabouter = { x: p.x, y: p.y, t, zicht: 0, weg: false, struik: T.struik }; } }      // de kabouter zelf zit alleen nog op de Koningsbrug; in de levels staat hier een gewone struik (geheimen.js)
  if (T.geheim.includes('trol')) { const q = zoek(34, 46); if (q) { const p = reserveer(q, q.r); w.trol = { x: p.x, y: p.y, staat: 'slaap', tikken: 0, t: 0, cd: 0 }; } }
  if (T.geheim.includes('kanon')) { const q = zoek(32, 34); if (q) { const p = reserveer(q, q.r); w.kanon = { x: p.x, y: p.y, cd: 0, hoek: r() < .5 ? -.5 : 3.6, flits: 0, schot: -9 }; } }
  if (T.geheim.includes('kikker')) { const q = zoek(22, 12, { bij: natBij }); if (q) { const p = reserveer(q, q.r); w.kikker = { x: p.x, y: p.y, vx: p.x, vy: p.y, tikken: 0, prins: false, sprong: 0, kijk: 1 }; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r(), l = q.r * (i % 2 ? .85 : .45); w.oevers.push({ x: p.x + Math.cos(a) * l, y: p.y + Math.sin(a) * l * .7 }); } } }
  for (const b of w.blikvangers) {
    if (b.soort === 'vulkaan') {      // zelfde rekensom als themas/vuur-delen.js: de berg wordt lager als er vlak achter hem een pad of bouwplek ligt
      let m = b.r / 96; for (let d = -b.r * .8; d <= b.r * .8; d += 6) { let n = 400; for (const q of P) if (Math.abs(q.x - b.x - d) < 9 && q.y < b.y) n = Math.min(n, b.y - q.y - 50); for (const q of alle) if (Math.abs(q.x - b.x - d) < 27 && q.y < b.y) n = Math.min(n, b.y - q.y - 46); m = Math.min(m, (n - 4) / 17 / (4.9 * Math.pow(1 - Math.abs(d) / b.r, 1.1) + .9)); }
      const hoog = Math.max(.55, m); w.vulkaan = { x: b.x, y: b.y, r: b.r * Math.max(.6, hoog), top: b.y - 78 * hoog, tikken: 0, cd: 0, gloed: 0 };
    }
    if (b.soort === 'molen' || b.soort === 'watermolen') w.molen = { x: b.x, y: b.y, r: b.r, plaat: true, hoek: 0, snel: .5, wind: 0, water: b.soort === 'watermolen' };
  }

  maakVaarwegen(w, P, r);

  /* dieren: soortgenoten in een groep delen een open plek */
  const teller = {}; for (const s of T.dieren) teller[s] = (teller[s] || 0) + 1;
  const beest = (s, x, y, hx, hy, rr, extra) => w.beesten.push({ s, x, y, hx, hy, r: rr, dx: x, dy: y, t: r() * 5, f: r() * 40, kijk: r() < .5 ? 1 : -1, afst: 0, anim: 0, hup: 0, blij: -9, tikken: 0, vlucht: 0, snel: false, ...extra });
  const vaart = w.boten.flatMap(b => b.route.pts.filter((_, i) => i % 3 === 0));
  const waterplek = (s, krap) => {      // een plek in het water bij de oever, weg van bruggen en schepen
    let best = null, bw = -1e9;
    for (let k = 0; k < 260; k++) {
      const x = 30 + r() * (W - 60), y = 70 + r() * (H - 100); if (KNOPZONE(x, y) || !w.nat(x, y, -8) || !w.nat(x - 20, y, -1) || !w.nat(x + 20, y, -1) || !w.nat(x, y - 9, -1)) continue;
      if (!krap && vaart.some(q => Math.abs(q.x - x) < 52 && Math.abs(q.y - y) < 34) || P.some(q => Math.abs(q.x - x) < 46 && Math.abs(q.y - y) < 44) || alle.some(q => Math.hypot(q.x - x, q.y - y) < 48) || (w.openingen || []).some(o => o.soort === 'boot' && Math.hypot(o.x - x, o.y - y) < 120) || w.beesten.some(b => Math.hypot(b.x - x, b.y - y) < 70) || w.blikvangers.some(b => Math.hypot(b.x - x, (b.y - y) * 1.35) < b.r)) continue;
      let diep = 0; for (const m of [-14, -24, -36, -52]) if (w.nat(x, y, m) && w.nat(x + m, y, 0) && w.nat(x - m, y, 0) && w.nat(x, y + m, 0) && w.nat(x, y - m, 0)) diep++;
      const s_ = -Math.abs(diep - 1) * 18 + r() * 40; if (s_ > bw) { bw = s_; best = { x, y }; }
    }
    return best;
  };
  for (const s of Object.keys(teller)) {
    const D = DIER[s], n = teller[s];
    if (D.groep) {
      const q = zoek(D.r, D.h); if (!q) continue; const p = reserveer(q, q.r);
      for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * .8, l = q.r * (n > 1 ? .55 : 0); beest(s, p.x + Math.cos(a) * l, p.y + Math.sin(a) * l * .7, p.x, p.y, q.r); }
    } else for (let i = 0; i < n; i++) {
      if (D.water) { const q = waterplek(s) || (s === 'zeehond' && waterplek(s, true)); if (q) { beest(s, q.x, q.y, q.x, q.y, 6, { drijft: true }); continue; } if (s === 'zeehond') continue; }
      const q = zoek(D.r, D.h, { bij: s === 'krab' || s === 'meeuw' || s === 'kaaiman' ? natBij : null }); if (!q) continue; const p = D.vlieg ? q : reserveer(q, q.r); beest(s, p.x, p.y, p.x, p.y, q.r, { kleur: Math.floor(r() * 3) });
    }
  }
  maakSfeer(w, T, r); schikBoten(w, paden);
}
/* boten blijven weg van bruggen (ze keren ervoor) en het zijn er hooguit drie; op rivieren die uit losse stukken bestaan komt er een op de doorlopende lijn */
function schikBoten(w, paden) {
  if (w.L.wolk) { w.boten = []; return; } if (typeof LEVEND === 'undefined' || w.L.lava || w.L.thema === 'ijs') return; const uit = [], apart = b => !uit.some(o => b.route.pts.some((q, i) => i % 5 === 0 && o.route.pts.some((p, k) => k % 5 === 0 && (p.x - q.x) ** 2 + (p.y - q.y) ** 2 < 1600)));
  const zicht = b => b.route.pts.filter(q => q.x > 10 && q.x < W - 10 && q.y > 50 && q.y < H - 10).length / b.route.pts.length * b.route.len, erbij = b => { if (uit.length < 3 && zicht(b) > 90 && apart(b)) uit.push(b); };
  const heel = []; for (const b of w.boten) { const v = LEVEND.vaarweg(b.route.pts.map(q => [q.x, q.y]), 50, paden, b.rond); if (!v) continue; if (v.route.len < b.route.len - 12) { b.route = v.route; b.rond = false; b.afst = Math.min(b.afst, b.route.len); } heel.push(b); } heel.sort((a, b) => (b.soort === 'zeil') - (a.soort === 'zeil') || zicht(b) - zicht(a)).forEach(erbij);
  if (uit.length < 2) LEVEND.lijnen(w).map((l, i) => { const q = l.q.filter(q => q.b >= 38 && !w.blikvangers.some(b => Math.hypot(b.x - q.x, (b.y - q.y) * 1.2) < b.r * .9)); if (q.length < 14) return null; const v = LEVEND.vaarweg(q.filter((_, k) => k % 5 === 0).map(p => [p.x, p.y]), 50, paden); return v && { soort: 'roei', route: v.route, afst: v.route.len * .4, v: 11, heen: 1, kist: true, x: 0, y: 0, dx: 1, dy: 0, f: i * 2.3, alfa: 1 }; }).filter(Boolean).sort((a, b) => zicht(b) - zicht(a)).forEach(erbij);
  w.boten = uit;
}

/* ---------- vaarwegen: waar kan een bootje varen zonder onder een brug door te hoeven ---------- */
function maakVaarwegen(w, P, r) {
  const L = w.L; if (L.thema === 'vuur' || L.thema === 'ijs') return;
  const bijPad = (x, y, m) => P.some(q => (q.x - x) ** 2 + (q.y - y) ** 2 < m * m) || (w.openingen || []).some(o => o.soort === 'boot' && (o.x - x) ** 2 + (o.y - y) ** 2 < 90 * 90);
  const opBlik = (x, y) => w.blikvangers.some(b => Math.hypot(b.x - x, (b.y - y) * 1.2) < b.r + 18);      // daar ligt een berg, haven of waterval over het water
  const vaar = (soort, pts, o) => { const pad = maakPad(pts); if (pad.len > 60) w.boten.push({ soort, route: pad, afst: pad.len * r(), v: soort === 'zeil' ? 15 : 11, heen: r() < .5 ? 1 : -1, kist: true, x: 0, y: 0, dx: 1, dy: 0, f: r() * 9, alfa: 1, ...o }); };
  if (L.wereld.zeevlak) {      // rechte lijnen over zee, liggend of staand
    const vrij = (x, y) => !opBlik(x, y) && w.nat(x, y, 0) && w.nat(x - 26, y, 0) && w.nat(x + 26, y, 0) && w.nat(x, y - 20, 0) && w.nat(x, y + 8, 0) && !bijPad(x, y, 56), banen = [];
    const loop = (n, plek) => { let a = -1; for (let i = 0; i <= n; i++) { const q = i < n && plek(i); if (q && vrij(q[0], q[1])) { if (a < 0) a = i; } else if (a >= 0) { banen.push([plek(a), plek(i - 1)]); a = -1; } } };
    for (let y = 30; y <= 600; y += 14) loop(70, i => [-190 + i * 20, y]);
    for (let x = 20; x <= 940; x += 20) loop(42, i => [x, -150 + i * 20]);
    const zicht = b => { let n = 0; for (let i = 0; i <= 10; i++) { const x = b[0][0] + (b[1][0] - b[0][0]) * i / 10, y = b[0][1] + (b[1][1] - b[0][1]) * i / 10; if (x > 0 && x < W && y > 40 && y < H - 8) n++; } return n / 11 * Math.min(620, Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1])); };
    const kies = weg => { let best = null, bw = 60; for (const b of banen) { if (weg && [0, .5, 1].some(t => { const x = b[0][0] + (b[1][0] - b[0][0]) * t, y = b[0][1] + (b[1][1] - b[0][1]) * t; return [0, .25, .5, .75, 1].some(u => Math.hypot(weg[0][0] + (weg[1][0] - weg[0][0]) * u - x, weg[0][1] + (weg[1][1] - weg[0][1]) * u - y) < 46); })) continue; const s = zicht(b); if (s > bw) { bw = s; best = b; } } return best; };
    const a = kies(null), b = a && kies(a), golf = q => { const [[x0, y0], [x1, y1]] = q, uit = []; for (let i = 0; i <= 6; i++) uit.push([x0 + (x1 - x0) * i / 6 + (x0 === x1 ? Math.sin(i * 1.4) * 6 : 0), y0 + (y1 - y0) * i / 6 + (y0 === y1 ? Math.sin(i * 1.4) * 4 : 0)]); return uit; };
    if (a) vaar('zeil', golf(a)); if (b) vaar('roei', golf(b));
  }
  for (const v of w.rivieren || []) {
    const pts = v.pts, ok = pts.map(q => !bijPad(q.x, q.y, 48) && !opBlik(q.x, q.y)); let a = -1, best = null;
    for (let i = 0; i <= pts.length; i++) if (i < pts.length && ok[i]) { if (a < 0) a = i; } else if (a >= 0) { let len = 0; for (let k = a + 1; k < i; k++) if (pts[k].x > 0 && pts[k].x < W && pts[k].y > 40 && pts[k].y < H - 20) len += Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y); if (!best || len > best.len) best = { a, b: i - 1, len }; a = -1; }
    if (!best || best.len < 90) continue;
    const uit = []; for (let i = best.a; i <= best.b; i += 7) uit.push([pts[i].x, pts[i].y]); if (uit.length < 2) continue;
    const verder = (q, vorig) => { const l = Math.hypot(q[0] - vorig[0], q[1] - vorig[1]) || 1; let k = 0, x = q[0], y = q[1]; while (binnenKader(x, y, 40) && k++ < 40) { x += (q[0] - vorig[0]) / l * 12; y += (q[1] - vorig[1]) / l * 12; } return [x, y]; };
    if (best.a === 0) uit.unshift(verder(uit[0], uit[1])); if (best.b === pts.length - 1) uit.push(verder(uit[uit.length - 1], uit[uit.length - 2]));
    vaar('roei', uit);
  }
  for (const [mx, my, rx, ry] of L.wereld.meren || []) if (rx >= 72 && ry >= 36) { const uit = [], k = 8; for (let i = 0; i <= k; i++) { const a = i / k * TAU; uit.push([mx + Math.cos(a) * (rx - 40), my + 4 + Math.sin(a) * (ry - 24)]); } if (!uit.some(q => bijPad(q[0], q[1], 40) || opBlik(q[0], q[1]))) vaar('roei', uit, { rond: true, heen: 1, v: 9 }); }
}
function stapVaart(b, dt) {
  const len = b.route.len, voor = b.afst; b.afst += b.v * b.heen * dt;
  if (b.rond) { if (b.afst >= len) { b.afst -= len; if (b.kist) b.leeg = 0; b.kist = true; } }
  else if (b.afst >= len || b.afst <= 0) { b.afst = klem(b.afst, 0, len); b.heen *= -1; if (b.kist) b.leeg = 0; b.kist = true; }
  const q = puntOpPad(b.route, b.afst); b.x = q.x; b.y = q.y; const k = Math.min(1, dt * 1.6), dx = q.dx * b.heen, dy = q.dy * b.heen; b.dx += (dx - b.dx) * k; b.dy += (dy - b.dy) * k;
}
/* welke kant van een boot zien we: opzij, van voren of van achteren */
const bootKant = (dx, dy) => Math.abs(dy) < Math.abs(dx) * .9 ? 'zij' : dy > 0 ? 'voor' : 'achter';
function tekenVaart(g, b, t) {
  const kant = bootKant(b.dx, b.dy), kijk = b.dx < 0 ? -1 : 1, zeil = b.soort === 'zeil', B = zeil ? 30 : 21, dob = Math.sin(t * 1.8 + b.f) * .8;
  const spoor = kant === 'zij' ? [-kijk * B, 2] : kant === 'voor' ? [-kijk * B * .4, -B * .5] : [-kijk * B * .4, B * .55];
  g.fillStyle = 'rgba(10,40,70,.2)'; ell(g, b.x, b.y + 2, kant === 'zij' ? B * 1.1 : B * .7, kant === 'zij' ? 7 : 11); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = 1.3; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const f = (t * .5 + i / 4 + b.f) % 1, x = b.x + spoor[0] * (.9 + f * .9), y = b.y + spoor[1] * (.9 + f * .9) + 2; g.globalAlpha = (1 - f) * .5; g.beginPath(); g.ellipse(x, y, 5 + f * 8, 2 + f * 3, 0, .2, Math.PI - .2); g.stroke(); }
  g.globalAlpha = 1;
  if (!leefBeeld(g, zeil ? 'zeilboot' : 'roeiboot', kant, t + b.f, b.x, b.y + dob, kijk)) return;
  if (b.kist) { const f = (t * .7 + b.f) % 1; if (f < .5) ster(g, b.x + kijk * (kant === 'zij' ? 9 : 5), b.y - 13 + dob, Math.sin(f * TAU) * 5, '#fff3b0'); }      // er ligt nog vracht aan boord
}

/* ---------- hulp bij het tekenen ---------- */
function leefBeeld(g, naam, anim, tijd, x, y, kijk, maat) { return tekenSprite(g, 'leven-' + naam, anim, tijd, x, y, kijk || 1, maat); }
const dierBeeld = (g, naam, anim, tijd, x, y, kijk) => leefBeeld(g, naam, anim, tijd, x, y, kijk, DIERMAAT);
function leefLoop(naam, anim, afst) { const m = spriteInfo('leven-' + naam); return m && m.pas ? afst / (m.pas * DIERMAAT) * spriteDuur('leven-' + naam, anim) : afst * .06; }      // looppas op afgelegde weg, zodat de poten niet glijden
function ster(g, x, y, s, kleur) { if (s <= .2) return; g.fillStyle = kleur || '#ffffff'; poly(g, [x - s, y, x, y - s * .2, x + s, y, x, y + s * .2]); g.fill(); poly(g, [x - s * .2, y, x, y - s, x + s * .2, y, x, y + s]); g.fill(); }
const zachtVlak = {};
function wolkBeeld(soort) {      // een keer getekend: een zachte wolkenschaduw of mistbank
  if (zachtVlak[soort]) return zachtVlak[soort];
  const c = document.createElement('canvas'); c.width = 360; c.height = 180; const g = c.getContext('2d'), r = zaadRng(soort === 'mist' ? 5 : 9), kl = soort === 'mist' ? '236,246,244' : '14,26,52';
  for (let i = 0; i < 16; i++) { const x = 90 + r() * 180, y = 62 + r() * 56, s = 38 + r() * 34, gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, 'rgba(' + kl + ',.3)'); gr.addColorStop(.6, 'rgba(' + kl + ',.16)'); gr.addColorStop(1, 'rgba(' + kl + ',0)'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
  return (zachtVlak[soort] = c);
}

/* ---------- lucht, licht en water ---------- */
const BLADKLEUR = { dorp: ['#e8862e', '#d2562a', '#f0c23a'], stad: ['#9fc45a', '#e8c04a', '#f3e6b0'], bos: ['#8fd06a', '#c8e07a', '#e8b04a'] };
function maakSfeer(w, T, r) {
  const n = { pluis: 26, vuurvlieg: 24, blad: 22, sneeuw: 70, vonk: 40 }[T.sfeer] || 0;
  for (let i = 0; i < n; i++) w.sfeer.push({ x: KADER.x0 + r() * KADER.b, y: KADER.y0 + r() * KADER.h, f: r() * TAU, s: .6 + r() * .8, k: Math.floor(r() * 3) });
  for (let i = 0; i < (T.wolk || 0); i++) w.wolken.push({ x: KADER.x0 + (i + r()) / T.wolk * KADER.b, y: 20 + r() * 460, b: 330 + r() * 200, v: 7 + r() * 6 });
  w.mistbank = T.mist || 0; w.sfeerSoort = T.sfeer;
}
function waterPunten(w) {      // waar kan het glinsteren (en waar springt een vis); een keer uitgerekend
  if (w.waterlijst) return w.waterlijst; const uit = [], L = w.L;
  if (L.wereld && (L.wereld.zeevlak || (w.rivieren || []).length || (L.wereld.meren || []).length)) {
    const P = []; for (const p of G.paden) for (let i = 0; i < p.pts.length; i += 3) P.push(p.pts[i]);
    const zet = (x, y, dx, dy) => { if (!binnenKader(x, y, 10) || w.blikvangers.some(b => Math.hypot(b.x - x, (b.y - y) * 1.2) < b.r * .95) || P.some(q => (q.x - x) ** 2 + (q.y - y) ** 2 < 900)) return; uit.push({ x, y, dx, dy, vis: x > 40 && x < W - 40 && y > 74 && y < H - 24 && !KNOPZONE(x, y) && !P.some(q => (q.x - x) ** 2 + (q.y - y) ** 2 < 2000) }); };
    for (const v of w.rivieren || []) for (let i = 1; i < v.pts.length - 1; i += 2) { const a = v.pts[i], b = v.pts[i + 1], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; const k = (((i * 37) % 11) / 10 - .5) * v.breed * .6; zet(a.x - (b.y - a.y) / l * k, a.y + (b.x - a.x) / l * k, (b.x - a.x) / l, (b.y - a.y) / l); }
    if (L.wereld.zeevlak || (L.wereld.meren || []).length) for (let y = KADER.y0; y < KADER.y0 + KADER.h; y += 21) for (let x = KADER.x0 + (y % 2 ? 14 : 0); x < KADER.x0 + KADER.b; x += 31) { const X = x + ((x * 7 + y * 13) % 17) - 8, Y = y + ((x * 5 + y * 3) % 11) - 5; if (w.nat(X, Y, -8) && !(w.rivieren || []).some(v => v.pts.some(q => (q.x - X) ** 2 + (q.y - Y) ** 2 < 600))) zet(X, Y, 0, 0); }
  }
  w.viswater = uit.filter(q => q.vis); if (!w.viswater.length || L.thema === 'ijs') w.viswater = null;
  return (w.waterlijst = uit);
}
function tekenGlinster(g, w, t) {
  const Q = waterPunten(w), n = Q.length; if (!n || w.L.wolk) return; const lava = w.L.lava, max = Math.min(lava ? 22 : 34, Math.ceil(n * .4)), ijs = w.L.thema === 'ijs';
  g.lineCap = 'round';
  for (let i = 0; i < max; i++) {
    const duur = 2.6 + (i * 7 % 5) * .5, u = t / duur + i * .37, beurt = Math.floor(u), f = u - beurt, q = Q[(i * 53 + beurt * 97) % n], a = Math.sin(f * Math.PI), x = q.x + q.dx * (f - .5) * 26, y = q.y + q.dy * (f - .5) * 26;
    if (lava) {
      gloedOp(g, i % 3 ? '#ff8a2a' : '#ffd24a', q.x, q.y, 16 + (i % 4) * 5, a * .34);
      if (i % 3 === 0) { const s = 1 + f * 4; if (f < .75) { ell(g, q.x, q.y - s * .4, s, s * .8); g.fillStyle = '#ffb63a'; g.fill(); ell(g, q.x - s * .3, q.y - s * .7, s * .32, s * .24); g.fillStyle = '#fff2b0'; g.fill(); } else { g.globalAlpha = (1 - f) * 4; g.strokeStyle = '#ffe27a'; g.lineWidth = 1.3; ell(g, q.x, q.y, 4 + (f - .75) * 26, 2 + (f - .75) * 12); g.stroke(); g.globalAlpha = 1; } }
      continue;
    }
    if (i % 3 === 2) { ster(g, q.x, q.y, a * a * 4.6, ijs ? '#ffffff' : '#fffef0'); continue; }
    const b = 6 + (i % 4) * 2; g.globalAlpha = a * .5; g.strokeStyle = '#ffffff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - b, y); g.quadraticCurveTo(x - b * .5, y - 2.4, x, y); g.quadraticCurveTo(x + b * .5, y + 2, x + b, y - .4); g.stroke(); g.globalAlpha = 1;
  }
}
function stapSfeer(w, dt, t) {
  const x1 = KADER.x0 + KADER.b, y1 = KADER.y0 + KADER.h, s = w.sfeerSoort, wind = w.molen && w.molen.wind > 0 ? w.molen.wind * 60 : 0;
  for (const z of w.sfeer) {
    if (s === 'blad') { z.x += (14 + Math.sin(t + z.f) * 10 + wind) * dt * z.s; z.y += 15 * dt * z.s; }
    else if (s === 'sneeuw') { z.x += (6 + Math.sin(t * .9 + z.f) * 9) * dt; z.y += 22 * dt * z.s; }
    else if (s === 'vonk') { z.y -= (z.k === 2 ? -12 : 22) * dt * z.s; z.x += (Math.sin(t * 2 + z.f) * 8 + (z.k === 2 ? 7 : 0)) * dt; }
    else if (s === 'pluis') { z.x += (9 + Math.sin(t * .6 + z.f) * 6 + wind) * dt * z.s; z.y += Math.sin(t * .8 * z.s + z.f * 2) * 6 * dt; }
    else { z.x += Math.cos(t * .6 * z.s + z.f) * 12 * dt; z.y += Math.sin(t * .8 * z.s + z.f * 2) * 9 * dt; }
    if (z.y > y1 + 8) { z.y = KADER.y0 - 6; z.x = KADER.x0 + Math.random() * KADER.b; } else if (z.y < KADER.y0 - 8) { z.y = y1 + 6; z.x = KADER.x0 + Math.random() * KADER.b; } if (z.x > x1 + 8) z.x = KADER.x0 - 6; else if (z.x < KADER.x0 - 8) z.x = x1 + 6;
  }
  for (const c of w.wolken) { c.x += c.v * dt; if (c.x - c.b * .5 > x1) c.x = KADER.x0 - c.b * .5; }
}
function tekenSfeer(g, w, t) {
  const soort = w.sfeerSoort, K = BLADKLEUR[w.L.thema];
  for (const z of w.sfeer) {
    if (z.x < ZICHT.l - 12 || z.x > ZICHT.r + 12 || z.y < ZICHT.t - 12 || z.y > ZICHT.b + 12) continue;
    if (soort === 'vuurvlieg') { const a = .25 + .75 * Math.abs(Math.sin(t * 1.3 * z.s + z.f)); gloedOp(g, z.k ? '#e6ffa0' : '#ffe9a0', z.x, z.y, 8, a * .85); g.fillStyle = '#fbffe0'; g.globalAlpha = a; ell(g, z.x, z.y, 1.1, 1.1); g.fill(); g.globalAlpha = 1; }
    else if (soort === 'vonk') { if (z.k === 2) { g.fillStyle = 'rgba(190,180,180,.55)'; ell(g, z.x, z.y, 1.5, 1.1); g.fill(); continue; } const a = .5 + .5 * Math.sin(t * 5 + z.f); if (z.k === 0) gloedOp(g, '#ff8a2a', z.x, z.y, 7, a * .6); g.globalAlpha = a; g.fillStyle = z.k ? '#ff9a3a' : '#ffe27a'; ell(g, z.x, z.y, 1.5, 1.5); g.fill(); g.globalAlpha = 1; }
    else if (soort === 'sneeuw') { g.fillStyle = z.s > 1 ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.7)'; ell(g, z.x, z.y, .8 + z.s, .8 + z.s); g.fill(); }
    else if (soort === 'blad') { g.save(); g.translate(z.x, z.y); g.rotate(t * 1.6 * z.s + z.f); g.scale(1, .4 + .6 * Math.abs(Math.sin(t * 2.4 * z.s + z.f))); g.beginPath(); g.moveTo(-4.2, 0); g.quadraticCurveTo(0, -3.4, 4.6, 0); g.quadraticCurveTo(0, 3.4, -4.2, 0); g.fillStyle = K[z.k]; g.fill(); g.strokeStyle = 'rgba(80,40,10,.55)'; g.lineWidth = .7; g.stroke(); lijn(g, -5.4, 0, 3, 0, 'rgba(80,40,10,.45)', .6); g.restore(); }
    else { const a = .55 + .3 * Math.sin(t * .9 + z.f); gloedOp(g, '#ffffff', z.x, z.y, 3.6 * z.s + 1.6, a); g.globalAlpha = a; g.fillStyle = '#ffffff'; ell(g, z.x, z.y, .9 * z.s, .9 * z.s); g.fill(); g.globalAlpha = 1; }
  }
}

/* ---------- een vlucht die overtrekt ---------- */
function stapTrek(w, dt) {
  const v = w.trek; if (v) { v.x += v.v * dt; v.y += Math.sin(v.x * .012) * 5 * dt; if (v.weg > 0) v.weg += dt; if (v.x < VERKANT.x0 - 70 || v.x > VERKANT.x1 + 70 || v.weg > 6) w.trek = null; return; }
  w.trekIn -= dt; if (w.trekIn > 0) return; w.trekIn = 16 + Math.random() * 18; const s = THEMALEVEN[w.L.thema].trek, links = Math.random() < .5, snel = { zwaluw: 82, papegaai: 62, vleermuis: 54, duif: 66 }[s] || 48;
  w.trek = { s, x: links ? VERKANT.x0 : VERKANT.x1, y: rnd(70, 400), v: links ? snel : -snel, n: s === 'papegaai' ? 2 : ri(3, 5), weg: 0 };
}
const trekPlek = (v, i, t) => { const rij = Math.ceil(i / 2), kant = i % 2 ? 1 : -1; return { x: v.x - Math.sign(v.v) * rij * 21 + Math.sin(t * .9 + i * 2) * 4 + (v.weg ? Math.cos(i * 2.2) * v.weg * 34 : 0), y: v.y + kant * rij * 13 + Math.cos(t * 1.1 + i) * 3 - v.weg * (18 + i * 9) }; };
function tekenTrek(g, w, t, schaduw) { const v = w.trek; if (!v) return; for (let i = 0; i < v.n; i++) { const q = trekPlek(v, i, t); if (schaduw) { g.fillStyle = 'rgba(10,20,40,.16)'; ell(g, q.x + 16, q.y + 62, 6, 2.4); g.fill(); } else dierBeeld(g, v.s, 'vlieg', t * (.95 + i * .05) + i * .21, q.x, q.y, v.v); } }

/* ---------- dieren ---------- */
const vluchtDuur = b => b.s === 'uil' ? 7 : 5.5;
function dierPlek(b, t) {      // waar is het dier nu, hoe hoog, en welke kant kijkt het op
  const D = DIER[b.s];
  if (D.vlieg) {
    const a = t * (D.tempo || .55) + b.f, R = D.wijd || b.r * 1.5; let x, y, dx;
    if (D.wijd) { x = b.hx + Math.cos(a) * R; y = b.hy + Math.sin(a * 2) * R * .3; dx = -Math.sin(a); } else { x = b.hx + Math.sin(a) * R * .8 + Math.sin(a * 2.7) * 6; y = b.hy + Math.cos(a * 1.3) * R * .4; dx = Math.cos(a) * .8 * R + Math.cos(a * 2.7) * 16; }
    return { x, y, z: D.z + Math.sin(a * 3.1) * 4 + b.hup * 26, kijk: dx < 0 ? -1 : 1 };
  }
  if (b.vlucht > 0) {
    const f = 1 - b.vlucht / vluchtDuur(b), rr = Math.sin(Math.PI * f), a = f * TAU * 1.25, x = b.x + b.kant * Math.sin(a) * 105 * rr, x2 = b.x + b.kant * Math.sin(a + .02) * 105 * Math.sin(Math.PI * Math.min(1, f + .0025));
    return { x, y: b.y - (1 - Math.cos(a)) * 16 * rr, z: 62 * Math.pow(rr, .7), kijk: x2 < x ? -1 : 1, lucht: true };
  }
  return { x: b.x, y: b.y, z: b.hup > 0 ? Math.sin((1 - b.hup) * Math.PI) * (b.s === 'schaap' ? 13 : 7) : 0, kijk: b.kijk };
}
function schrik(b, vx, vy) {      // ervandoor, binnen de eigen open plek (of de lucht in)
  const D = DIER[b.s]; if (D.vlieg || b.drijft) return;
  if (D.op) { if (b.vlucht <= 0) { b.vlucht = vluchtDuur(b) * (.92 + Math.random() * .08); b.kant = b.x >= vx ? 1 : -1; } return; }
  const a = Math.atan2(b.y - vy, b.x - vx) + rnd(-.6, .6); b.dx = b.hx + Math.cos(a) * b.r * .8; b.dy = b.hy + Math.sin(a) * b.r * .55; b.snel = true; b.t = 2.4 + Math.random();
}
function stapDieren(w, dt) {
  w.letop = (w.letop || 0) - dt; const kijken = w.letop <= 0; if (kijken) w.letop = .4;
  for (const b of w.beesten) {
    const D = DIER[b.s]; if (b.hup > 0) b.hup = Math.max(0, b.hup - dt * 2.2); if (b.vlucht > 0) { b.vlucht -= dt; continue; } if (D.vlieg) continue;
    b.t -= dt;
    if (b.drijft) { if (b.t <= 0) { b.t = 4 + Math.random() * 6; b.kijk *= Math.random() < .4 ? -1 : 1; } continue; }
    if (kijken && D.schuw && !b.snel) { const e = G.vijanden.find(e => !e.dood && Math.abs(e.x - b.x) < 58 && Math.abs(e.y - b.y) < 46); if (e && Math.random() < .5) schrik(b, e.x, e.y); else if (G.schud > .3 && Math.random() < .3) schrik(b, b.x + rnd(-9, 9), b.y + rnd(-9, 9)); }
    if (D.op && !D.v) { if (b.t <= 0) { b.t = 9 + Math.random() * 16; if (Math.random() < .4) schrik(b, b.x + rnd(-1, 1), b.y); else b.kijk *= -1; } continue; }
    if (b.t <= 0) { b.t = 2.5 + Math.random() * 6; b.snel = false; b.anim = ri(0, 2); if (Math.random() < .62) { const a = Math.random() * TAU, l = Math.sqrt(Math.random()) * b.r * .85; b.dx = b.hx + Math.cos(a) * l; b.dy = b.hy + Math.sin(a) * l * .65; } }
    const dx = b.dx - b.x, dy = b.dy - b.y, l = Math.hypot(dx, dy); b.loopt = l > 1.2 && b.hup <= 0 && G.tijd - b.blij > .8;
    if (b.loopt) { const v = Math.min(l, (b.snel ? D.ren : D.v) * dt); b.x += dx / l * v; b.y += dy / l * v; b.afst += v; if (Math.abs(dx) > .8) b.kijk = dx < 0 ? -1 : 1; } else if (b.snel) b.snel = false;
  }
}
function tekenDier(g, b, t) {
  const D = DIER[b.s], q = dierPlek(b, t); let naam = b.s, anim, tijd = t + b.f;
  if (D.vlieg) anim = b.s === 'vlinder' ? ['wit', 'oranje', 'blauw'][b.kleur || 0] : 'vlieg';
  else if (q.lucht) anim = 'vlieg';
  else if (t - b.blij < spriteDuur('leven-' + naam, D.blij || 'x') && D.blij) { anim = D.blij; tijd = t - b.blij; }
  else if (b.hup > 0 && b.s === 'schaap') { anim = 'sprong'; tijd = (1 - b.hup) * .5; }
  else if (b.loopt) { anim = b.snel && D.rensoort || 'loop'; tijd = anim === 'loop' ? leefLoop(naam, 'loop', b.afst) : tijd; if (D === DIER.krab || D === DIER.lavakrab) tijd = b.afst * .07; }
  else { const l = D.rust; anim = l ? l[b.anim % l.length] : 'rust'; }
  if (b.goud) naam = 'schaap-goud';
  if (b.drijft) {      // half onder water: het beeld houdt op bij de waterlijn en daar kabbelt het
    const zak = b.s === 'kaaiman' ? 3 : 4, dob = Math.sin(t * 1.5 + b.f) * 1, lijnY = b.y + (b.s === 'kaaiman' ? 3.5 : 2.5);
    g.fillStyle = 'rgba(8,40,70,.22)'; ell(g, b.x, lijnY, D.s * 1.2 * 1.15, 5); g.fill();
    g.save(); g.beginPath(); g.rect(b.x - 60, b.y - 80, 120, lijnY - b.y + 80); g.clip(); dierBeeld(g, naam, anim, tijd, b.x, b.y + zak + dob, b.kijk); g.restore();
    g.strokeStyle = '#ffffff'; g.lineWidth = 1.3; g.lineCap = 'round'; for (let i = 0; i < 2; i++) { const f = (t * .35 + i / 2 + b.f) % 1; g.globalAlpha = (1 - f) * .6; g.beginPath(); g.ellipse(b.x, lijnY, D.s * 1.2 * (.85 + f * .5), 3 + f * 4, 0, .15, Math.PI - .15); g.stroke(); } g.globalAlpha = 1; return;
  }
  g.fillStyle = 'rgba(16,26,22,.24)'; const kl = Math.max(.35, 1 - q.z / 110); ell(g, q.x + q.z * .16, q.y + 1 + q.z * .1, D.s * 1.2 * kl, D.s * .42 * kl); g.fill();
  dierBeeld(g, naam, anim, tijd, q.x, q.y - q.z, q.kijk);
  if (b.goud) { const f = (t * .8 + b.f) % 1; ster(g, q.x - 9 + ((b.f * 7 + Math.floor(t * .8 + b.f) * 5) % 18), q.y - q.z - 12 - f * 5, Math.sin(f * Math.PI) * 4.5, '#fff6c0'); }
}
function hartjes(x, y, kleur, n) { for (let i = 0; i < n; i++) G.deeltjes.push({ soort: 'vonk', x: x + rnd(-6, 6), y, vx: rnd(-34, 34), vy: rnd(-80, -34), r: 1.7, kleur: i % 2 ? kleur : '#ffffff', leven: rnd(.35, .6), max: .6 }); }
function tikDier(w, x, y) {
  let best = null, bd = 20;
  for (const b of w.beesten) { const D = DIER[b.s], q = dierPlek(b, G.tijd), d = Math.max(0, Math.hypot((q.x - x) * (D.s > 14 ? .75 : 1), q.y - q.z - D.h * .5 - y) - D.h * .15); if (d < bd) { bd = d; best = b; } }
  if (!best) { const v = w.trek; if (v && !v.weg) for (let i = 0; i < v.n; i++) { const q = trekPlek(v, i, G.tijd); if (Math.hypot(q.x - x, q.y - y) < 18) { v.weg = .01; const D = DIER[v.s]; zegIets(q.x, q.y - 16, D.zeg[0]); piep(...D.toon); return true; } } return false; }
  const b = best, D = DIER[b.s], q = dierPlek(b, G.tijd); b.tikken++; piep(...D.toon);
  if (D.zeg) zegIets(q.x, q.y - q.z - D.h - 8, D.zeg[b.tikken % D.zeg.length]);
  if (b.s === 'schaap') { b.hup = 1; b.snelT = (b.snelT || []).concat(G.tijd).slice(-7); if (b.snelT.length > 6 && G.tijd - b.snelT[0] <= 6 && !b.goud) { b.goud = true; geefGoud(40); zegIets(b.x, b.y - 40, '+40', '#ffd24a'); muntjes(b.x, b.y - 12, 10); stof(b.x, b.y - 8, '#ffe27a', 14); geheim('schaap'); } return true; }
  if (b.s === 'kraai') { schrik(b, x, y); if (w.beesten.every(o => o.s !== 'kraai' || o.vlucht > 0)) geheim('kraai'); return true; }      // pas een vondst als ze allemaal tegelijk vliegen
  if (b.s === 'duif' || b.s === 'kip') { for (const o of w.beesten) if (o.s === b.s) schrik(o, x, y); if (b.s === 'kip') for (let i = 0; i < 4; i++) G.deeltjes.push({ x: b.x + rnd(-5, 5), y: b.y - 6, vx: rnd(-18, 18), vy: rnd(-46, -20), r: 1.8, kleur: '#f3dcc0', leven: rnd(.4, .7), max: .7 }); return true; }
  if (D.blij) { b.blij = G.tijd; for (let i = 0; i < 6; i++) G.deeltjes.push({ soort: 'plons', x: b.x + rnd(-14, 14), y: b.y, vx: rnd(-26, 26), vy: rnd(-80, -40), r: 1.7, kleur: '#d6f0ff', leven: rnd(.4, .6), max: .6 }); return true; }
  if (D.vlieg) { b.hup = 1; hartjes(q.x, q.y - q.z, b.s === 'vleermuis' ? '#ff9a4a' : '#ffe27a', 6); return true; }
  if (D.schuw || D.op) { b.hup = D.op ? 0 : 1; schrik(b, x, y); return true; }
  b.hup = 1; hartjes(b.x, b.y - D.h, b.s === 'lavakrab' ? '#ff8a2a' : '#ff9ab0', 6); return true;      // tamme dieren vinden het leuk
}

/* ---------- geheimen met een gerenderd beeld; ze geven false terug als het beeld er nog niet is (dan tekent wereld.js de oude vorm) ---------- */
function beeldTrol(g, tr, t) {
  if (!spriteBeeld('leven-trol')) return false; const st = tr.staat;
  grondschaduw(g, tr.x + 2, tr.y + 3, 25, 9); leefBeeld(g, 'trol', st, st === 'stamp' ? tr.t : t, tr.x, tr.y + 2, 1, 1.2);
  if (st === 'slaap') { g.font = LETTER(15); g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(24,32,60,.75)'; for (let i = 0; i < 3; i++) { const f = (t * .4 + i / 3) % 1; g.globalAlpha = Math.sin(f * Math.PI); g.fillStyle = '#fff'; g.strokeText('z', tr.x + 16 + f * 15, tr.y - 52 - f * 24); g.fillText('z', tr.x + 16 + f * 15, tr.y - 52 - f * 24); } g.globalAlpha = 1; }
  return true;
}
function beeldKanon(g, k, t) {
  if (!spriteBeeld('leven-kanon')) return false; const kijk = Math.cos(k.hoek) < 0 ? -1 : 1, d = t - (k.schot ?? -9), schot = d >= 0 && d < spriteDuur('leven-kanon', 'schot');
  grondschaduw(g, k.x + 2, k.y + 5, 26, 10); leefBeeld(g, 'kanon', schot ? 'schot' : 'rust', d + .09, k.x, k.y + 2, kijk);
  if (k.cd <= 0) { const f = .6 + .4 * Math.sin(t * 9); gloedOp(g, '#ffb03a', k.x - kijk * 11, k.y - 21, 8, f); ster(g, k.x - kijk * 11, k.y - 21, 2 + f * 2, '#fff0b0'); }
  else { g.lineCap = 'round'; for (const [kl, b, u] of [['rgba(20,28,56,.6)', 5, 1], ['#ffe27a', 2.6, 1 - k.cd / 40]]) { g.strokeStyle = kl; g.lineWidth = b; g.beginPath(); g.arc(k.x, k.y - 42, 7, -Math.PI / 2, -Math.PI / 2 + TAU * u); g.stroke(); } }
  return true;
}
function beeldKikker(g, k, t) {
  const naam = k.prins ? 'kikker-prins' : 'kikker'; if (!spriteBeeld('leven-' + naam)) return false; const f = k.sprong > 0 ? 1 - k.sprong : 0, hop = Math.sin(f * Math.PI) * 18; if (k.sprong > 0) k.kijk = k.nx < k.vx ? -1 : 1;
  grondschaduw(g, k.x, k.y + 1, 7 - hop * .1, 2.6); leefBeeld(g, naam, k.sprong > 0 ? 'sprong' : 'rust', k.sprong > 0 ? f * .55 : t, k.x, k.y - hop, k.kijk || 1, 1.25); return true;
}
function beeldKabouter(g, k, t) {
  const S = 'struik-' + (k.struik || 'groen'); if (!spriteBeeld('leven-' + S) || !spriteBeeld('leven-kabouter')) return false;
  const op = !k.weg && k.zicht > 0 ? Math.min(1, (2 - k.zicht) * 4, k.zicht * 4) : 0, net = !k.weg && (k.zicht > 1.7 || k.zicht > 0 && k.zicht < .3), straks = false;
  grondschaduw(g, k.x + 1, k.y + 2, 13, 5);
  if (op > 0) { const uit = 1 - (1 - op) ** 2; g.save(); g.beginPath(); g.rect(k.x - 30, k.y - 70, 60, 64); g.clip(); leefBeeld(g, 'kabouter', 'rust', t, k.x + 1, k.y + 1 + (1 - uit) * 30, 1, 1.12); g.restore(); }
  leefBeeld(g, S, net || straks ? 'schud' : 'rust', net || straks ? (t * 1.2) % .36 : 0, k.x, k.y + 3, 1); return true;
}
function beeldVis(g, v, lava) {
  const f = klem(v.t / 1.1, 0, .999), naam = lava ? 'vuurvis' : 'vis'; if (!spriteBeeld('leven-' + naam)) return false; if (v.gepakt) return true;
  const hoog = Math.sin(f * Math.PI) * 27, kant = v.x % 2 < 1 ? 1 : -1; g.save(); g.beginPath(); g.rect(v.x - 40, v.y - 70, 80, 71.5); g.clip(); leefBeeld(g, naam, 'rust', f * spriteDuur('leven-' + naam, 'rust'), v.x + kant * (f - .5) * 22, v.y - hoog + 6, kant, 1.25); if (v.goud) { gloedOp(g, '#ffd24a', v.x + kant * (f - .5) * 22, v.y - hoog - 2, 17, .75); for (const [dx, dy] of [[-9, -6], [8, 2], [2, -12]]) ster(g, v.x + kant * (f - .5) * 22 + dx, v.y - hoog + dy, 5 * Math.abs(Math.sin(f * 9 + dx)), '#fff6c0'); } g.restore(); return true;
}

/* ---------- blikvangers uit de plaat waar iets gebeurt als je erop tikt ---------- */
const BLIKTIK = {
  kerk: ['Bim bam!', 392, 1.2], kathedraal: ['Bim bam!', 330, 1.4], vuurtoren: ['Toet!', 196, .6], waterval: ['Ruisss', 900, .4, '#d6f0ff'], ijswaterval: ['Tinkel', 1500, .4, '#e8f8ff'], steencirkel: ['De stenen zoemen...', 262, 1, '#9ff0ff'], totemkring: ['Oemm...', 131, .8, '#ffd27a'],
  elfenpoort: ['De poort fluistert...', 660, .8, '#c0a8ff'], zwammenkring: ['Poef!', 440, .3, '#ffb0d8'], kristalveld: ['Ting!', 1760, .5, '#c0f0ff'], herberg: ['Proost!', 330, .2], markt: ['Vers fruit!', 440, .15], marktplein: ['Koop, koop!', 440, .15], dorpsplein: ['Goedendag!', 392, .2], boerderij: ['Volk!', 294, .2],
  drakenskelet: ['Laat me rusten.', 70, .7, '#ff9a4a'], geisers: ['Pssst!', 1200, .4, '#eef6ff'], scheepswrak: ['Kraak...', 90, .5], reuzeneik: ['Ritsel ritsel', 500, .2, '#9fd06a'], reuzenboom: ['Ritsel ritsel', 400, .2, '#9fe0a0'], reuzenbloem: ['Hatsjie!', 700, .2, '#ffd0f0'], boomhutten: ['Kom maar boven!', 440, .2], kasteel: ['Wie daar?', 220, .3], standbeeld: ['...', 110, .4],
  akker: ['Knisper', 700, .1, '#f3e08a'], vijver: ['Plons!', 240, .2, '#d6f0ff'], haven: ['Ahoy!', 294, .3], vissersdorp: ['Verse vis!', 392, .2], strandfort: ['Kust vrij!', 330, .2], rotsboog: ['Hallo... hallo...', 294, .6], houthakkers: ['Hak, hak!', 180, .1, '#e8c890'], boomgaard: ['Een appel!', 494, .15, '#ff8a6a'],
  tempel: ['De tempel zucht...', 98, .8, '#d8ffb0'], kampement: ['Wie sluipt daar?', 262, .2], ijskasteel: ['Brr...', 523, .5, '#e8f8ff'], gletsjer: ['Krrraak', 80, .6, '#e8f8ff'], blokhut: ['Kom binnen!', 330, .2], ijsgrot: ['Hoe... hoe...', 196, .7, '#e8f8ff'], stadspoort: ['Wachtwoord?', 220, .2], paleistuin: ['Snuif', 587, .2, '#ffc0d8'],
  ruine: ['Wat een oude steen', 165, .3, '#d8d0c0'], zwartfort: ['Ga weg!', 82, .5, '#ff8a2a'], obsidiaan: ['Ting!', 988, .5, '#c8a8ff'], lavaval: ['Blub', 110, .3, '#ffb03a']
};
function tikBlikvanger(w, x, y) {
  for (const b of w.blikvangers || []) {
    const e = BLIKTIK[b.soort]; if (!e || Math.abs(b.x - x) > b.r * .55 || y > b.y + b.r * .3 || y < b.y - b.r * .8) continue; if (G.tijd - (w.blikTik[b.soort] ?? -9) < 1.2) return true; w.blikTik[b.soort] = G.tijd;
    zegIets(b.x, b.y - b.r * .75, e[0], '#fff6d8'); piep(e[1], e[2], 'triangle', .05, e[1] * .97); if (e[0] === 'Bim bam!') setTimeout(() => piep(e[1] * .75, e[2], 'triangle', .05, e[1] * .73), 420);
    if (e[3]) for (let i = 0; i < 12; i++) G.deeltjes.push({ soort: 'vonk', x: x + rnd(-16, 16), y: y + rnd(-10, 10), vx: rnd(-30, 30), vy: rnd(-90, -30), r: 1.6, kleur: e[3], leven: rnd(.5, .9), max: .9 });
    return true;
  }
  return false;
}
function windvlaag(m) {      // tik op de molen: een windvlaag met blaadjes trekt langs de wieken
  m.wind = 1.6; if (typeof grondStoot === 'function') grondStoot(m.x, m.y, 1); for (let i = 0; i < 16; i++) G.deeltjes.push({ x: m.x - m.r * 1.1 + rnd(-16, 16), y: m.y - m.r * rnd(.1, 1.7), vx: rnd(120, 210), vy: rnd(-16, 40), r: rnd(1.8, 3), kleur: ['#b7dc6a', '#f3e08a', '#ffffff', '#ffb0c8'][i % 4], leven: rnd(.5, 1), max: 1 });
  if (m.water) for (let i = 0; i < 9; i++) G.deeltjes.push({ soort: 'plons', x: m.x + rnd(-24, 24), y: m.y, vx: rnd(-40, 40), vy: rnd(-110, -50), r: 1.9, kleur: '#d6f0ff', leven: rnd(.4, .7), max: .7 });
}

/* ---------- de lagen die wereld.js aanroept als L.thema er is ---------- */
function stapLandschap(w, dt) {
  stapDieren(w, dt); stapSfeer(w, dt, G.tijd); stapTrek(w, dt); if (typeof stapGeheimen === 'function') stapGeheimen(w, dt); if (typeof LEVEND !== 'undefined') LEVEND.stap(w, dt);
  if (w.molen && w.molen.wind > 0) w.molen.wind -= dt;
}
function tekenLandschapOnder(g, w, t) {
  if (!w.beeldenGevraagd) { w.beeldenGevraagd = true; for (const o of w.openingen || []) if (o.soort === 'boot') spriteBeeld('leven-hulk'); for (const b of w.beesten) spriteBeeld('leven-' + b.s); }
  tekenGlinster(g, w, t); if (typeof LEVEND !== 'undefined') LEVEND.onder(g, w, t);
  if (w.vis) { const f = w.vis.t / 1.1; g.globalAlpha = .7 * (1 - f); g.strokeStyle = w.L.lava ? '#ffe27a' : '#fff'; g.lineWidth = 1.6; ell(g, w.vis.x, w.vis.y, 5 + f * 16, 2 + f * 6); g.stroke(); g.globalAlpha = 1; }
  tekenOpeningenOnder(g, w, t);
  if (typeof geheimOnder === 'function') geheimOnder(g, w);
  if (w.wolken.length) { const c = wolkBeeld('schaduw'); g.globalAlpha = .3; for (const q of w.wolken) g.drawImage(c, q.x - q.b * .5, q.y - q.b * .25, q.b, q.b * .5); g.globalAlpha = 1; }
  tekenTrek(g, w, t, true);
}
function landschapObjecten(g, w, t, uit) {
  if (typeof geheimObjecten === 'function') geheimObjecten(g, w, t, uit); if (typeof LEVEND !== 'undefined') LEVEND.objecten(g, w, t, uit);
  for (const b of w.beesten) { const D = DIER[b.s]; uit.push({ y: b.y + (b.vlucht > 0 || D.vlieg ? 34 : 0), f: () => tekenDier(g, b, t) }); }
  for (const b of w.boten) uit.push({ y: b.y, f: () => tekenVaart(g, b, t) });
  if (w.vis) uit.push({ y: w.vis.y, f: () => beeldVis(g, w.vis || { t: 2, gepakt: true }, w.L.lava) });
}
function tekenLandschapBoven(g, w, t) {
  const v = w.vulkaan;
  if (v) {
    const adem = .5 + .5 * Math.sin(t * 1.3); gloedOp(g, '#ff7a2a', v.x, v.top + 4, v.r * .42, .28 + adem * .16 + Math.min(.5, Math.max(0, v.gloed)));
    for (let i = 0; i < 7; i++) { const f = (t * .13 + i / 7) % 1, R = 7 + f * 19; g.globalAlpha = Math.sin(Math.min(1, f * 5) * Math.PI / 2) * (1 - f) * (v.gloed > 0 ? .55 : .22); g.fillStyle = v.gloed > 0 && f < .5 ? '#ff9a4a' : i % 2 ? '#6d626c' : '#85787f'; const x = v.x + Math.sin(i * 5 + t * .3) * 7 + f * 34, y = v.top - 2 - f * 84; ell(g, x, y, R, R * .84); g.fill(); g.globalAlpha *= .4; g.fillStyle = '#ffffff'; ell(g, x - R * .3, y - R * .3, R * .5, R * .4); g.fill(); } g.globalAlpha = 1;
    if (v.gloed > 0) for (let i = 0; i < 9; i++) { const f = (t * 1.1 + i / 9) % 1, a = -1.57 + Math.sin(i * 7.3) * .75, l = v.r * (.4 + .5 * ((i * 37) % 10) / 10); const x = v.x + Math.cos(a) * l * f * 1.3, y = v.top + Math.sin(a) * l * 1.5 * f + 95 * f * f; g.globalAlpha = Math.min(1, v.gloed) * (1 - f * .6); gloedOp(g, '#ff8a2a', x, y, 9, .7); g.fillStyle = '#ffe27a'; ell(g, x, y, 3.2 - f * 1.6, 3.2 - f * 1.6); g.fill(); } g.globalAlpha = 1;
  }
  if (w.mistbank && typeof document !== 'undefined') { const c = wolkBeeld('mist'); for (let i = 0; i < 5; i++) { const B = 460 + (i % 3) * 90, x = ((i * 310 + t * (7 + i * 2)) % (KADER.b + B * 2)) + KADER.x0 - B, y = 40 + i * 112; g.globalAlpha = w.mistbank * .18; g.drawImage(c, x, y - 70, B, 150); } g.globalAlpha = 1; }
  if (typeof LEVEND !== 'undefined') LEVEND.boven(g, w, t); tekenSfeer(g, w, t); tekenTrek(g, w, t, false); if (typeof geheimBoven === 'function') geheimBoven(g, w);
}
