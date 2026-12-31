'use strict';
/* Dijkwacht: de zestig geheimen. De gegevens staan in geheimdata.js (GEHEIMEN), hier staat wat ze doen: twaalf soorten (SOORT), waar ze staan (gehPunt en gehVrij), hoe ze eruitzien (TEKEN), het grapje bij de vondst (GRAP),
   de beloning, wat er blijft, en het geheimenboek. Per level staat alles in w.geh (H); k is een geheim, of een deel ervan, in dit level.
   leven.js roept aan: stapGeheimen, geheimObjecten, geheimOnder, geheimBoven en (uit tikWereld) geheimTik. Twee haken in spel.js maken het netter (geheimAanraking en geheimTik in tik, geheimSpreuk in spreekUit); zonder die haken werkt het ook.
   Vaste taal: wie een geheim is kijkt jou aan, elke goede stap geeft drie zachte tonen en een gouden ring met sterren, een foute stap een doffe tik en een grijs kruisje. Alles is ook zonder geluid te doen.
   Opslag: S.eieren[id] = gevonden, S.sporen = gevonden delen (bits per land en groot geheim), hoe vaak een level gespeeld is ('n7') en gekochte fluisteringen ('f-g07'), S.tas = voorwerpen op zak. */
const VELDH = H;      // H is hieronder vaak de stand van de geheimen in dit level
const GEHLANDEN = ['gras', 'zee', 'bos', 'dorp', 'jungle', 'ijs', 'stad', 'vuur'];
const GEHBIJ = Object.fromEntries(GEHEIMEN.map(g => [g.id, g]));
const gehNaam = v => ({ sleutel: 'een gouden sleutel', zaadje: 'een lichtend zaadje', kaas: 'een stuk kaas', ei: 'een gespikkeld ei' })[v];
const gehHeeft = id => !!S.eieren[id];
const gehTel = () => GEHEIMEN.reduce((n, g) => n + (gehHeeft(g.id) ? 1 : 0), 0);
const gehDelen = g => ((S.sporen && S.sporen[g.id]) | 0) | (g.oud && gehHeeft(g.oud) ? 1 : 0);      // een oude vondst telt als deel 1
const gehVol = g => gehDelen(g) === (1 << g.delen.length) - 1;
const gehKeer = lv => (S.sporen && S.sporen['n' + lv]) | 0;
const gehLevels = g => g.delen ? g.delen.map(d => d.lv) : [g.lv];
let gehNeer = 0;      // wanneer ging de vinger omlaag (voor lang en kort tikken)
if (typeof document !== 'undefined') document.addEventListener('pointerdown', () => { gehNeer = performance.now(); }, { capture: true, passive: true });

/* ---------- plaatsregels ---------- */
function gehPunt(w, q) {      // [bij, dx, dy] naar een punt in het veld; vast = zit op een blikvanger en schuift niet
  const [bij, dx, dy] = q;
  if (bij[0] === '@') { const naam = bij.slice(1), b = (w.blikvangers || []).find(o => o.soort === naam); if (b) { const m = b.r / (THEMAS[w.L.thema].blik[naam] || b.r); return { x: b.x + dx * m, y: b.y + dy * m, m, b }; } return { x: W / 2 + dx, y: H / 2 + dy, m: 1 }; }
  if (bij.startsWith('pad:')) { const p = G.paden[0], a = puntOpPad(p, p.len * parseFloat(bij.slice(4)), 0); return { x: a.x + dx, y: a.y + dy, m: 1 }; }
  if (bij === 'rand') return { x: klem(W / 2 + dx * (W / 2 - 24), 24, W - 24), y: klem(H / 2 + dy * (H / 2 - 24), 84, H - 24), m: 1 };
  if (bij === 'opening') { const o = (w.openingen || [])[0] || { x: 60, y: 270 }; return { x: o.x + dx, y: o.y + dy, m: 1 }; }
  return { x: W / 2 + dx, y: H / 2 + dy, m: 1 };
}
const gehPaden = w => w.gehPad || (w.gehPad = G.paden.flatMap(p => p.pts.filter((_, i) => i % 2 === 0)));
const gehDichtbij = (lijst, x, y) => { let d = 1e9; for (const q of lijst) { const e = (q.x - x) ** 2 + (q.y - y) ** 2; if (e < d) d = e; } return Math.sqrt(d); };
const GEHHOOG = { molen: 2.2, watermolen: 1.5, vuurtoren: 2.7, reuzeneik: 1.7, reuzenboom: 2, waterval: 2, ijswaterval: 2, kerk: 1.9, kathedraal: 2, kasteel: 1.7, ijskasteel: 1.8, tempel: 1.6, standbeeld: 1.7, zwartfort: 1.6, vulkaan: 1.4, lavaval: 1.6, strandfort: 1.5, blokhut: 1.4, boerderij: 1.3 };      // hoe hoog een blikvanger in de plaat is, in stralen
function gehWater(w, x0, y0) {      // het waterpunt dat het dichtst bij ligt, met wat ruimte eromheen
  const P = gehPaden(w);
  for (const [diep, pad, breed] of [[-24, 46, 44], [-16, 40, 30], [-10, 34, 20], [-4, 26, 10]]) {
    let best = null, bd = 1e9;
    for (let y = 78; y <= H - 14; y += 6) for (let x = 34; x <= W - 34; x += 7) {
      let d = Math.hypot(x - x0, y - y0); if (typeof window !== 'undefined' && window.gehNatte) d += window.gehNatte(x, y); if (d >= bd || KNOPZONE(x, y) || !w.nat(x, y, diep) || !w.nat(x - breed, y, -1) || !w.nat(x + breed, y, -1)) continue;
      if (gehDichtbij(P, x, y) < pad || gehDichtbij(G.plekken, x, y) < 42 || w.blikvangers.some(b => Math.hypot(b.x - x, (b.y - y) * 1.3) < b.r * .8) || (w.openingen || []).some(o => o.soort === 'boot' && Math.hypot(o.x - x, o.y - y) < 80)) continue;
      if (w.geh && w.geh.bezet.some(q => Math.hypot(q.x - x, q.y - y) < 40)) continue; bd = d; best = { x, y, m: 1 };
    }
    if (best) return best;
  }
  return { x: x0, y: y0, m: 1 };
}
function gehIsVrij(w, x, y, o = {}) {
  const bz = w.L && w.L.bijzonder; if (bz && Math.abs(x - bz.x) < 62 && y < bz.y + 40 && y > bz.y - 120) return false;      // de harde regels voor iets dat op de grond staat
  if (x < 26 || x > W - 26 || y < 84 || y > H - 22 || KNOPZONE(x, y) || w.nat(x, y, 9)) return false;
  if (gehDichtbij(G.plekken, x, y) < (o.plek || 40) || gehDichtbij(gehPaden(w), x, y) < (o.pad || 32)) return false;
  for (const b of w.blikvangers) if (Math.abs(b.x - x) < b.r * .74 && y < b.y + b.r * .3 && y > b.y - b.r * (GEHHOOG[b.soort] || 1.2)) return false;      // niet in het gebouw zelf
  for (const q of w.openingen || []) if (Math.hypot(q.x - x, q.y - 16 - y) < 46) return false;
  for (const q of [w.trol, w.kanon, w.kikker, w.kabPlek]) if (q && Math.hypot(q.x - x, q.y - y) < 30) return false;
  for (const q of w.geh.bezet) if (Math.hypot(q.x - x, q.y - y) < 26) return false;
  return true;
}
function gehVrij(w, x0, y0, o = {}) {      // de vrije plek die het dichtst bij ligt; achter een bouwplek (daar komt een toren voor) kost extra
  let best = null, bw = 1e9;
  for (const p of [[40, 32], [36, 28], [32, 25]]) {
    for (let y = 84; y <= H - 22; y += 5) for (let x = 26; x <= W - 26; x += 5) {
      let s = Math.hypot(x - x0, y - y0); if (s >= bw) continue; if (o.binnen && s > o.binnen) continue;
      if (G.plekken.some(q => Math.abs(q.x - x) < 26 && q.y > y && q.y < y + 62)) s += 46; if (typeof window !== 'undefined' && window.gehBoom) s += window.gehBoom(x, y); if (s >= bw || !gehIsVrij(w, x, y, { plek: p[0], pad: p[1] })) continue; bw = s; best = { x, y, m: 1 };
    }
    if (best) return best;
  }
  return { x: klem(x0, 30, W - 30), y: klem(y0, 90, H - 60), m: 1 };
}
function gehGrond(w, sleutel, p, o) {      // iets op de grond: eerst de gemeten plek, anders zelf zoeken
  const v = GEHPLEK[sleutel]; const q = v && gehIsVrij(w, v[0], v[1], { plek: 36, pad: 28 }) && !(typeof window !== 'undefined' && window.gehBoom) ? { x: v[0], y: v[1], m: 1 } : gehVrij(w, p.x, p.y, o);
  w.geh.bezet.push(q); (w.geh.meet = w.geh.meet || {})[sleutel] = [q.x, q.y]; return q;
}
const GEHZWEEF = new Set(['g06', 'g07', 'g09', 'g36', 'g40', 'g49', 'g18', 'g02', 'g14', 'g28', 'g44', 'g46', 'g50', 'land-zee']);      // deze staan niet op de grond

/* ---------- geluid, ringen, tekst ---------- */
const gehNa = (H, s, f) => H.wacht.push({ op: H.t + s, f });
const gehRing = (H, x, y, r, kleur, d, dik) => H.ringen.push({ x, y, r, kleur: kleur || '#ffd24a', t0: H.t, d: d || .6, dik: dik || 3 });
function gehGoed(H, x, y, nr) {      // drie zachte tonen, elke stap hoger, met een gouden ring en drie sterren
  const f = 392 * Math.pow(2, Math.min(nr | 0, 7) * 2 / 12); [1, 1.25, 1.5].forEach((m, i) => { if (i) setTimeout(() => piep(f * m, .22, 'sine', .05), i * 95); else piep(f, .22, 'sine', .05); });
  gehRing(H, x, y, 34, '#ffd24a', .7, 4); H.tekens.push({ x, y, t0: H.t, soort: 'goed' });
}
function gehFout(H, x, y) { piep(128, .13, 'triangle', .06, 92); H.tekens.push({ x, y, t0: H.t, soort: 'fout' }); }
function gehZeg(H, x, y, txt, duur, o) { H.ballon.push({ x, y, txt, t0: H.t + ((o && o.na) || 0), d: duur || 2.8, volg: o && o.volg }); }
function gehZacht(s) { if (typeof muz === 'undefined' || !muz.uit || !ac) return; try { const v = muz.uit.gain, nu = ac.currentTime; v.cancelScheduledValues(nu); v.setTargetAtTime(.05, nu, .08); v.setTargetAtTime(.55, nu + s, .5); } catch (e) { /* zonder muziek ook goed */ } }
const gehVonk = (x, y, kleur, n) => { for (let i = 0; i < n; i++) G.deeltjes.push({ soort: 'vonk', x: x + rnd(-14, 14), y: y + rnd(-10, 6), vx: rnd(-46, 46), vy: rnd(-110, -30), r: 1.7, kleur: Array.isArray(kleur) ? kleur[i % kleur.length] : kleur, leven: rnd(.5, 1), max: 1 }); };
const gehNoot = m => 440 * Math.pow(2, (m - 69) / 12);
const gehB = (g, naam, anim, t, x, y, kijk, maat) => {      // een eigen beeld; is het er niet, dan een rond wezentje dat je aankijkt
  if (tekenSprite(g, 'geh-' + naam, anim, t, x, y, kijk || 1, maat || 1)) return true;
  const m = maat || 1; ell(g, x, y - 8 * m, 7.5 * m, 9 * m); vul(g, '#d9c9a4', LIJN, 1.4 * m); for (const s of [-1, 1]) { ell(g, x + s * 2.6 * m, y - 10 * m, 1.3 * m, 1.7 * m); vul(g, '#1b2440', null); } return false;
};
const gehHoog = (naam, m) => { const i = spriteInfo('geh-' + naam); return i ? i.hoog * i.schaal * (m || 1) : 18 * (m || 1); };
const gehDuur = (naam, anim) => spriteDuur('geh-' + naam, anim) || .8;
function gehActeur(H, o) { H.acteurs.push(Object.assign({ t0: H.t + (o.na || 0), kijk: 1, maat: 1, duur: 3 }, o)); }
const gehDier = (H, naam, o) => gehActeur(H, Object.assign({ n: 'leven-' + naam }, o, { maat: (o.maat || 1) * DIERMAAT }));

/* ---------- vondst en beloning ---------- */
function gehBoek(g) {      // opschrijven, een keer
  if (gehHeeft(g.id)) return false;
  S.eieren[g.id] = 1; S.kronen += g.kr; if (g.kist) S.kisten[g.kist]++; if (g.delen) S.sporen[g.id] = (1 << g.delen.length) - 1; bewaar(); return true;
}
function gehVondst(k, H) {      // een halve tel stil, dan het grapje, dan pas de beloning
  if (k.klaar) return; const g = k.g, eerste = gehBoek(g); k.klaar = true; k.klaarT = H.t + .5; k.eerste = eerste; gehZacht(1.6);
  gehNa(H, .5, () => { const f = GRAP[g.id] || (g.id.startsWith('land-') ? GRAP.land : null); if (f) f(k, H); });
  gehNa(H, 2, () => gehLoon(k, H, eerste));
}
function gehLoon(k, H, eerste) {
  const g = k.g, goud = eerste ? g.goud || 0 : 10; if (goud) { geefGoud(goud); G.teksten.push({ x: k.x, y: k.y - 34, txt: '+' + goud, kleur: '#ffd24a', leven: 1.5 }); muntjes(k.x, k.y - 14, eerste ? 10 : 4); }
  if (!eerste) { piep(660, .16, 'triangle', .05, 880); return; }
  meld('Geheim gevonden: ' + g.naam + ' (+' + g.kr + ' kronen' + (g.kist ? ', ' + KISTNAAM[g.kist].toLowerCase() : '') + ')', 3, true); [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => piep(f, .28, 'triangle', .055), i * 110));
}
function gehDeel(k, H) {      // een deel van een land- of groot geheim
  const g = k.g, bit = 1 << k.deel, nieuw = !(gehDelen(g) & bit); k.klaar = true; k.klaarT = H.t;
  if (nieuw) { S.sporen[g.id] = gehDelen(g) | bit; bewaar(); if (k.deel === 0 && g.oud && !gehHeeft(g.oud)) gehNa(H, 1.2, () => geheim(g.oud)); }
  const n = bits(gehDelen(g)); gehGoed(H, k.x, k.y - 12, n - 1); H.sein = 9;
  if (g.id !== 'groot-lied' && gehVol(g) && !gehHeeft(g.id)) { k.klaar = false; gehVondst(k, H); k.klaarT = H.t; return; }
  gehNa(H, .35, () => { gehZeg(H, k.x, k.y - (k.hoog || 30), k.d.zegt, 3); if (!nieuw) { geefGoud(10); G.teksten.push({ x: k.x, y: k.y - 40, txt: '+10', kleur: '#ffd24a', leven: 1.2 }); } });
}
function gehNaOud(id) {      // een oude vondst kan het laatste deel zijn
  const g = GEHEIMEN.find(q => q.oud === id); if (!g || gehHeeft(g.id) || !gehVol(g)) return;
  if (gehBoek(g)) meld('Geheim gevonden: ' + g.naam + ' (+' + g.kr + ' kronen)', 3.5);
}

/* ---------- opzetten ---------- */
function gehMaak(w) {
  const H = w.geh = { lijst: [], decor: [], acteurs: [], ballon: [], ringen: [], tekens: [], wacht: [], bezet: [], t: 0, stil: 0, hand: '', wave: G.wave, spreuken: G.telling.spreuken, walvis: null, walvisIn: 1e9, geteld: false };
  if (G.modus !== 'veldtocht' || !w.L.thema) return H;
  const n = G.levelIdx + 1, voeg = o => { const k = Object.assign({ id: o.g.id, t: 0, nr: 0, tikken: 0, wachten: 0, klaar: false, klaarT: -99, seinT: -99, was: gehHeeft(o.g.id), sleutel: o.g.id + (o.deel != null ? ':' + o.deel : o.neem ? ':n' : '') }, o); H.lijst.push(k); return k; };
  for (const g of GEHEIMEN) {
    if (g.delen) g.delen.forEach((d, i) => { if (d.lv === n) voeg({ g, d, deel: i, s: g.id === 'groot-lied' ? 'verstopt' : g.s, plek: d.plek, par: d.par, was: !!(gehDelen(g) >> i & 1) }); });
    if (g.lv === n) voeg({ g, s: g.s, plek: g.plek, par: g.par });
    if (g.s === 'ruil' && g.par.neem.lv === n && !gehHeeft(g.id) && !S.tas[g.par.voorwerp]) voeg({ g, neem: true, s: 'neem', plek: g.par.neem.plek, par: g.par });
  }
  for (const k of H.lijst) {      // eerst wat vast op een blikvanger zit, daarna wat nog kan schuiven
    k.water = k.plek[0] === 'water'; const v = k.water && GEHPLEK[k.sleutel], p = k.water ? v && w.nat(v[0], v[1], 0) && gehDichtbij(gehPaden(w), v[0], v[1]) > 24 && !(typeof window !== 'undefined' && window.gehNatte) ? { x: v[0], y: v[1], m: 1 } : gehWater(w, W / 2 + k.plek[1], VELDH / 2 + k.plek[2]) : gehPunt(w, k.plek); if (k.water) (H.meet = H.meet || {})[k.sleutel] = [p.x, p.y]; k.x = p.x; k.y = p.y; k.m = p.m; k.b = p.b;
    k.grond = !k.water && !GEHZWEEF.has(k.id) && !['volgorde', 'echo', 'toren', 'held', 'spoor', 'lokken', 'spreuk'].includes(k.s) || k.id === 'land-ijs' || k.id === 'land-vuur';
    if (!k.grond) H.bezet.push({ x: k.x, y: k.y });
  }
  for (const k of H.lijst) if (k.grond) Object.assign(k, gehGrond(w, k.sleutel, k));
  for (const k of H.lijst) { const s = SOORT[k.s]; if (s.begin) s.begin(k, H, w); }
  gehBlijvend(H, w, n); gehDecor(H, w, n);
  H.walvisIn = gehHeeft('groot-lied') ? 18 + Math.random() * 60 : Math.random() < 1 / 3 ? 25 + Math.random() * 60 : 1e9;
  for (const s of new Set(H.lijst.flatMap(k => GEHBEELD[k.neem ? k.par.neem.beeld : k.id] || (k.id.startsWith('land-') ? ['kabouter', 'puntmuts'] : [])))) spriteBeeld(s.includes('-') ? s : 'geh-' + s);
  return H;
}
const GEHBEELD = { g01: ['vogelverschrikker'], g02: ['muisridder'], g04: ['mol'], g06: ['sliert'], g07: ['schildpad'], g10: ['kistje'], g11: ['schelp'], g14: ['ogen', 'leven-trol'], g20: ['luik'], g23: ['lantaarn'], g24: ['ton'], g25: ['ontdekker'], g26: ['klokbloem', 'voorwerpen'], g28: ['muisridder'], g29: ['ontdekker'],
  g31: ['sneeuwpop'], g32: ['sneeuwpop'], g36: ['sliert'], g37: ['muisridder'], g39: ['windhaan'], g40: ['ontdekker'], g42: ['beeldje'], g44: ['ogen'], g48: ['voorwerpen', 'bond-draak'], g50: ['klokbloem'], 'land-ijs': ['kabouter', 'ijsklomp'], 'groot-steen': ['mossteen'], 'groot-lied': ['klokbloem'], flessenpost: ['flessenpost'], voorwerpen: ['voorwerpen'] };
/* Dubbelgangers: lijken op een geheim maar zijn het niet. Ze reageren meteen, altijd hetzelfde, en kijken nooit terug. */
const GEHDUBBEL = { 2: 'steen', 5: 'steen', 8: 'steen', 12: 'ton', 14: 'zwam', 17: 'steen', 20: 'ton', 21: 'steen', 25: 'steen', 28: 'zwam', 33: 'pop', 35: 'pop', 38: 'ton', 41: 'beeld', 45: 'steen', 47: 'steen' };
function gehDecor(H, w, n) {
  if (w.kabPlek && !w.kabouter) H.decor.push({ s: 'struik', x: w.kabPlek.x, y: w.kabPlek.y, t0: -9 });      // de struik waar vroeger in elk level een kabouter zat
  const s = GEHDUBBEL[n]; if (s) { const r = zaadRng(w.L.zaad * 7 + 3), q = gehGrond(w, 'd' + n, { x: 260 + r() * 440, y: 180 + r() * 240 }); H.decor.push({ s, x: q.x, y: q.y, t0: -9 }); }
}
function gehBlijvend(H, w, n) {      // wat een gevonden geheim in dit level achterlaat
  const vast = id => H.lijst.find(k => k.id === id);
  if (n === 5 && gehHeeft('g05')) gehGoudschaap(w, vast('g05'));
  if (gehHeeft('g48') && w.L.thema === 'vuur') H.draakIn = 14 + Math.random() * 20;
}
function gehGoudschaap(w, k) { if (!k || w.beesten.some(b => b.gehuisd)) return; const q = gehVrij(w, k.x + 50, k.y + 30); w.beesten.push({ s: 'schaap', x: q.x, y: q.y, hx: q.x, hy: q.y, r: 22, dx: q.x, dy: q.y, t: 3, f: 2, kijk: 1, afst: 0, anim: 0, hup: 0, blij: -9, tikken: 0, vlucht: 0, snel: false, goud: true, gehuisd: true }); }

/* ---------- de twaalf soorten ----------
   begin(k, H, w), stap(k, dt, H, w), golf(k, H) bij een nieuwe wave, punten(k, H) = wat er nu te tikken is ([{ x, y, r, i }]), tik(k, i, H, x, y) = true als de tik verwerkt is, spreuk(k, soort, x, y, H). */
const gehRust = () => !G.vijanden.length;
const gehLijf = (k, naam, m, r) => [{ x: k.x, y: k.y - gehHoog(naam, m) * .5, r: Math.max(18, r || gehHoog(naam, m) * .5) }];
const SOORT = {
  vermomd: {
    begin(k, H, w) {
      const v = k.par.verraad; k.wachten = k.par.elke * (.35 + .3 * Math.random());
      if (v === 'verplaatst') { k.stappen = []; const x0 = k.x + k.par.start[0], y0 = k.y + k.par.start[1]; for (let i = 0; i <= k.par.van; i++) { const f = i / k.par.van; k.stappen.push(i === k.par.van ? { x: k.x, y: k.y } : gehGrond(w, k.sleutel + 's' + i, { x: x0 + (k.x - x0) * f, y: y0 + (k.y - y0) * f })); } const v = k.stappen.pop(); k.stappen.sort((a, b) => Math.hypot(b.x - v.x, b.y - v.y) - Math.hypot(a.x - v.x, a.y - v.y)); k.stappen.push(v); }
      this.golf(k, H);
    },
    golf(k) { if (k.par.verraad === 'verplaatst' && !k.klaar) { const q = k.stappen[Math.min(k.par.van, G.wave)]; if (q.x !== k.x || q.y !== k.y) { k.x = q.x; k.y = q.y; k.seinT = -99; } } },
    stap(k, dt, H) {
      const v = k.par.verraad; if (k.klaar || v !== 'hik' && v !== 'knipper') return;
      if ((k.wachten -= dt) <= 0) { k.wachten = k.par.elke; k.seinT = H.t; if (v === 'hik') piepSoms('hik', 330, .12, 'square', .03, 620); }
    },
    punten(k) { return k.klaar && !k.was && k.deel == null ? [] : gehLijf(k, { g01: 'vogelverschrikker', g07: 'schildpad', g24: 'ton', g31: 'sneeuwpop', g42: 'beeldje', 'groot-steen': 'mossteen' }[k.id] || 'puntmuts', 1, k.id === 'g07' ? 26 : 0); },
    tik(k, i, H) {
      const P = k.par, v = P.verraad; if (k.klaar) return k.deel != null ? (k.seinT = H.t, gehZeg(H, k.x, k.y - 30, k.d.zegt, 2.2), true) : false;
      if (P.van && G.wave < P.van) { k.seinT = H.t; piep(200, .08, 'triangle', .03, 180); if (v === 'draait') zegIets(k.x, k.y - 34, 'Koud steen'); return true; }
      if ((v === 'hik' || v === 'knipper') && H.t - k.seinT > (v === 'hik' ? .75 : 1.45) + 1) { if (k.id === 'g07') zegIets(k.x, k.y - 40, 'Plons'); piep(220, .07, 'triangle', .03, 170); return true; }
      k.tikken++; k.tikT = H.t; if (v === 'hik' || v === 'knipper') { k.seinT = -99; k.wachten = P.elke * .5; }
      if (k.deel != null) { k.seinT = H.t; k.hoog = k.id === 'groot-steen' ? 26 : 32; gehDeel(k, H); return true; }
      gehGoed(H, k.x, k.y - 14, k.tikken - 1); if (k.tikken >= P.tikken) gehVondst(k, H); return true;
    }
  },
  verstopt: {
    begin(k) { k.wachten = 4 + Math.random() * 8; k.tot = -9; k.van = -9; },
    plek(k) { const s = k.par.sprong[k.tikken % k.par.sprong.length], m = k.m || 1; return { x: k.x + s[0] * m, y: k.y + s[1] * m }; },
    open(k, H) { return H.t < k.tot + .35 && H.t >= k.van; },
    stap(k, dt, H) {
      if (k.klaar) return; const P = k.par;
      if (H.t > k.tot && (k.wachten -= dt) <= 0) { k.van = H.t; k.tot = H.t + P.duur; k.wachten = P.elke[0] + Math.random() * (P.elke[1] - P.elke[0]); if (k.id === 'groot-lied') { piep(gehNoot(k.d.noot), .7, 'sine', .035); const q = this.plek(k); gehRing(H, q.x + 5, q.y - 22, 20, '#ffffff', 1.1, 2); } }
    },
    punten(k, H) { if (k.klaar) return k.deel != null ? [{ x: k.x, y: k.y - 14, r: 20 }] : []; const q = this.plek(k), struik = k.par.kap === 'struik'; return [{ x: q.x, y: q.y - (struik ? 18 : k.id === 'g20' ? 4 : 3), r: struik ? 20 : 18, dicht: !this.open(k, H) }]; },
    tik(k, i, H) {
      if (k.klaar) { if (k.deel == null) return false; if (k.id === 'groot-lied') { piep(gehNoot(k.d.noot), .9, 'sine', .05); k.seinT = H.t; } else gehZeg(H, k.x, k.y - 34, k.d.zegt, 2.2); return true; }
      if (!this.open(k, H)) { if (k.par.kap === 'struik') { k.ritsel = H.t; piep(500, .06, 'triangle', .02, 420); return true; } if (k.id === 'g20') { piep(150, .07, 'square', .02, 120); return true; } return false; }
      const q = this.plek(k); k.tikken++; k.tot = H.t; k.wachten = 1.6 + Math.random() * 2; k.tikT = H.t;
      if (k.deel != null) { k.hoog = 36; if (k.id === 'groot-lied') { gehDeel(k, H); piep(gehNoot(k.d.noot), 1.2, 'sine', .07); k.seinT = H.t; } else gehDeel(k, H); return true; }
      gehGoed(H, q.x, q.y, k.tikken - 1); if (k.tikken >= k.par.tikken) gehVondst(k, H); return true;
    }
  },
  zoom: {
    zicht: k => klem((G.cam.z - (k.par.vanaf - .2)) / .2, 0, 1),
    punten(k) { if (G.cam.z < k.par.vanaf - .02) return []; return [{ x: k.x, y: k.y - 9 * k.par.maat, r: 18 * k.par.maat }]; },
    tik(k, i, H) {
      if (k.klaar) { if (k.deel != null) { gehZeg(H, k.x, k.y - 16, k.d.zegt, 2.4); return true; } return false; }
      k.tikken++; k.tikT = H.t; if (k.deel != null) { k.hoog = 16; gehDeel(k, H); return true; }
      gehGoed(H, k.x, k.y - 6, k.tikken - 1); if (k.tikken >= k.par.tikken) gehVondst(k, H); return true;
    }
  },
  volgorde: {
    begin(k, H, w) { k.punt = k.par.punten.map((p, i) => { if (typeof p[0] === 'string') return gehGrond(w, k.sleutel + 'p' + i, gehPunt(w, p)); return { x: k.x + p[0] * k.m, y: k.y + p[1] * k.m }; }); k.wachten = 5 + Math.random() * 4; k.laatst = -99; k.demo = null; },
    stap(k, dt, H) {
      if (k.klaar) return; const P = k.par; if (k.nr && P.tijd && H.t - k.laatst > P.tijd) { k.nr = 0; gehFout(H, k.x, k.y); }
      if (k.nr && !P.tijd && H.t - k.laatst > 40) k.nr = 0;
      if (P.voordoen === 'geen') return; if (k.demo) { k.demo.t += dt; const d = P.voordoen === 'gloed' ? 1.15 : 1.5, i = Math.floor(k.demo.t / d); if (i !== k.demo.i && i < P.orde.length) { k.demo.i = i; const q = k.punt[P.orde[i]]; if (P.voordoen === 'gloed') piep(GEHKLEURTOON[P.orde[i]], .6, 'sine', .025); } if (k.demo.t > d * P.orde.length + .8) { k.demo = null; k.wachten = P.elke; } }
      else if ((k.wachten -= dt) <= 0 && (!k.nr || H.t - k.laatst > 12)) k.demo = { t: 0, i: -1 };
    },
    punten(k) { return k.klaar ? [] : k.punt.map((q, i) => ({ x: q.x, y: q.y - (k.id === 'g23' ? 20 : 0), r: 18, i })); },
    tik(k, i, H) {
      const q = k.punt[i], P = k.par, y = q.y - (k.id === 'g23' ? 28 : 0); if (P.orde.slice(0, k.nr).includes(i) && P.orde[k.nr] !== i) return true;
      if (P.orde[k.nr] !== i) { if (k.nr || k.demo || P.voordoen === 'geen' || H.t > 1) gehFout(H, q.x, y); k.nr = P.orde[0] === i ? 1 : 0; if (k.nr) gehGoed(H, q.x, y, 0); k.laatst = H.t; k.demo = null; k.wachten = Math.min(Math.max(k.wachten, 2.5), 6); return true; }
      k.nr++; k.laatst = H.t; k.demo = null; gehGoed(H, q.x, y, k.nr - 1); if (k.nr >= P.orde.length) gehVondst(k, H); return true;
    }
  },
  echo: {
    begin(k, H, w) {
      const P = k.par; k.punt = P.punten.map(p => ({ x: k.x + p[0] * k.m, y: k.y + p[1] * k.m })); k.ritme = typeof P.reeks === 'string'; k.ronde = 0; k.wachten = 5 + Math.random() * 5; k.in = []; k.laatst = -99; k.demo = null; k.gloei = [];
      k.start = k.id === 'g30' ? { x: k.x, y: k.y + 18 * k.m } : null; k.vrijspel = P.voordoen === 'nooit';
    },
    lengte: k => k.par.rondes && k.par.rondes.length ? k.par.rondes[k.ronde] : k.par.reeks.length,
    toon: (k, i) => k.par.tonen ? gehNoot(k.par.tonen[i]) : k.ritme ? { g08: 660, g13: 300, g38: 220 }[k.id] || 440 : k.id === 'g21' ? [587, 392][i] : k.id === 'g30' ? [147, 220, 330][i] : [262, 330, 392, 523][i],
    klink(k, i, H, lang, gebruiker) {
      const q = k.punt[i]; piep(this.toon(k, i), k.ritme ? lang ? .75 : .16 : .5, k.id === 'g13' || k.id === 'g38' ? 'square' : 'sine', k.id === 'g13' || k.id === 'g38' ? .03 : .06); k.gloei[i] = H.t; k.klopT = H.t; k.klopL = lang;
      gehRing(H, q.x, q.y, k.ritme ? lang ? 46 : 20 : 26 + i * 3, k.par.tonen ? GEHKLOK[i] : GEHKLEUR[k.ritme ? 3 : i], k.ritme ? lang ? .95 : .4 : .6, k.ritme && lang ? 6 : 3.5);
      if (!gebruiker && k.ritme) gehVonk(q.x, q.y, k.id === 'g13' ? '#e8c890' : '#fff0b0', lang ? 6 : 2);
    },
    speelVoor(k) { k.demo = { t: -.25, i: 0 }; k.in = []; k.nr = 0; },
    stap(k, dt, H) {
      const P = k.par; if (k.klaar && k.id !== 'groot-lied') return;
      if (k.in.length && H.t - k.laatst > (k.vrijspel ? 9 : 3.2)) { if (!k.vrijspel && !k.ritme) gehFout(H, k.x, k.y); k.in = []; k.nr = 0; }
      if (k.demo) { const d = k.demo; d.t += dt; while (k.demo && d.t >= 0) { if (d.i >= this.lengte(k)) { k.demo = null; k.wachten = P.elke || 1e9; break; } const c = P.reeks[d.i], lang = c === 'L'; this.klink(k, k.ritme ? 0 : c, H, lang); d.t -= k.ritme ? lang ? 1 : .42 : .62; d.i++; } }
      else if (P.voordoen === 'vanzelf' && !k.in.length && (k.wachten -= dt) <= 0) this.speelVoor(k);
    },
    punten(k) { if (k.klaar && k.id !== 'groot-lied') return []; const uit = k.punt.map((q, i) => ({ x: q.x, y: q.y - (k.id === 'groot-lied' ? 10 : 0), r: k.id === 'groot-lied' ? 13 : k.ritme ? 24 : 19, i })); if (k.start) uit.push({ ...k.start, r: 16, i: 99 }); return uit; },
    tik(k, i, H) {
      const P = k.par, n = this.lengte(k);
      if (k.vrijspel) {      // de zes bloemen: een instrument, nooit fout
        gehZacht(5); this.klink(k, i, H, false, true); k.laatst = H.t; k.in.push(i); if (k.in.length > n) k.in.shift(); if (k.klaar || gehHeeft('groot-lied') && k.klaar) return true;
        let m = 0; for (let l = Math.min(n, k.in.length); l > 0; l--) if (k.in.slice(-l).every((v, j) => v === P.reeks[j])) { m = l; break; }
        if (m >= 3 && m < n) { gehRing(H, k.punt[i].x, k.punt[i].y - 12, 18 + m * 3, '#ffd24a', .8, 3); H.tekens.push({ x: k.punt[i].x, y: k.punt[i].y - 12, t0: H.t, soort: 'goed' }); } if (m === n) gehVondst(k, H); return true;
      }
      if (i === 99 || P.voordoen === 'tik' && !k.start && !k.in.length && !k.demo && i === 3) { this.speelVoor(k); k.gehoord = true; return true; }
      if (P.voordoen === 'tik' && !k.gehoord) { this.klink(k, i, H, false, true); return true; }
      k.demo = null; if (k.ritme) return this.ritmeTik(k, H, n);
      this.klink(k, i, H, false, true); k.laatst = H.t; if (P.reeks[k.in.length] !== i) { gehFout(H, k.punt[i].x, k.punt[i].y); k.in = []; k.nr = 0; k.wachten = 2.5; if (P.voordoen === 'tik') gehNa(H, 1.1, () => { if (!k.in.length && !k.klaar) this.speelVoor(k); }); return true; }
      k.in.push(i); if (k.in.length < n) return true;
      gehGoed(H, k.x, k.y - 6, k.ronde); k.in = []; if (P.rondes && k.ronde < P.rondes.length - 1) { k.ronde++; gehNa(H, 1.3, () => { if (!k.in.length && !k.klaar) this.speelVoor(k); }); } else gehVondst(k, H); return true;
    },
    ritmeTik(k, H, n) {      // lang = de vinger blijft even staan; een langere pauze tussen de tikken mag ook
      const lang = H.lang > .3; this.klink(k, 0, H, lang, true); if (k.in.length && H.t - k.laatst > 3) k.in = []; k.laatst = H.t; k.in.push({ l: lang, t: H.t }); if (k.in.length < n) return true;
      const r = k.par.reeks, q = k.in; k.in = []; const gat = q.slice(1).map((o, i) => o.t - q[i].t), kort = Math.min(...gat), past = f => { const wil = gat.map((_, i) => f(i)); return wil.includes(true) && wil.includes(false) && gat.every((v, i) => wil[i] ? v > kort * 1.5 : v < kort * 1.45); };
      const goed = q.every((o, i) => o.l === (r[i] === 'L')) || !q.some(o => o.l) && (past(i => r[i] === 'L') || past(i => r[i + 1] === 'L'));
      if (goed) { gehGoed(H, k.punt[0].x, k.punt[0].y, 1); gehVondst(k, H); } else { gehFout(H, k.punt[0].x, k.punt[0].y); k.wachten = Math.min(k.wachten, 3.5); } return true;
    }
  },
  geduld: {
    begin(k) { k.tot = -9; k.koel = 0; k.slag = null; },
    mag: k => (k.par.moment !== 'rust' || gehRust()) && (!k.par.van || G.wave >= k.par.van && G.wave <= (k.par.tot || 99)),
    golf(k, H) { if (k.id === 'g40' && !k.klaar && G.wave > 0) k.slag = { n: G.wave === 12 ? 13 : G.wave, i: 0, t: 1 }; },
    stap(k, dt, H) {
      if (k.klaar) return; const P = k.par;
      if (k.slag) { k.slag.t -= dt; if (k.slag.t <= 0) { k.slag.t = .46; k.slag.i++; piep(330, .5, 'triangle', .035, 322); gehRing(H, k.x, k.y, 30, '#ffe9a0', .5, 3); if (k.slag.i >= k.slag.n) { k.geslagen = { n: k.slag.n, t: H.t }; if (this.mag(k)) { k.van = H.t; k.tot = H.t + P.duurt + 1; } k.slag = null; } } return; }
      if (!P.stil) return; k.koel -= dt; k.bel = !k.klaar && this.mag(k) && H.t > k.tot && H.stil > P.stil - 3.5 && k.koel <= 0;
      if (H.t > k.tot && k.koel <= 0 && H.stil >= P.stil && this.mag(k)) { k.van = H.t; k.tot = H.t + P.duurt; k.koel = P.duurt + 5; }
    },
    punten(k, H) { if (k.klaar) return k.deel != null ? [{ x: k.x, y: k.y - 14, r: 20 }] : []; if (H.t > k.tot + .2) return []; return [{ x: k.x, y: k.y - ({ g06: 34, g25: 18, 'land-jungle': 14, g49: 30 }[k.id] || 0), r: { g06: 26, g49: 24, g40: 22 }[k.id] || 20 }]; },
    tik(k, i, H) { if (k.klaar) { gehZeg(H, k.x, k.y - 34, k.d.zegt, 2.2); return true; } k.tikken++; k.tikT = H.t; if (k.deel != null) { k.hoog = 34; gehDeel(k, H); return true; } gehGoed(H, k.x, k.y - 20, k.tikken); if (k.tikken >= k.par.tikken) gehVondst(k, H); return true; }
  },
  lokken: {
    begin(k, H, w) { const s = gehGrond(w, k.sleutel + 'd', { x: k.x + k.par.start[0], y: k.y + k.par.start[1] }, { }); k.dx = s.x; k.dy = s.y; k.nx = s.x; k.ny = s.y; k.kijk = -1; k.afst = 0; k.sein = 8; },
    stap(k, dt, H, w) {
      if (k.klaar) return; const dx = k.nx - k.dx, dy = k.ny - k.dy, l = Math.hypot(dx, dy); k.loopt = l > 1; if (k.loopt) { const v = Math.min(l, 78 * dt); k.dx += dx / l * v; k.dy += dy / l * v; k.afst += v; if (Math.abs(dx) > .6) k.kijk = dx < 0 ? -1 : 1; }
      if ((k.sein -= dt) <= 0) { k.sein = 14; zegIets(k.dx, k.dy - 26, '?'); }
      if (Math.hypot(k.dx - k.x, k.dy - k.y) < k.par.straal) { k.nx = k.dx; k.ny = k.dy; gehGoed(H, k.x, k.y - 8, 2); gehVondst(k, H); }
    },
    punten() { return []; },
    veld(k, x, y, H, w, ver) {      // een tik in de buurt: het dier loopt er recht van weg
      const d = Math.hypot(k.dx - x, k.dy - 6 - y); if (k.klaar || d > 78 || d >= ver) return false; const D = DIER[k.par.dier], a0 = d < 3 ? Math.atan2(k.y - k.dy, k.x - k.dx) : Math.atan2(k.dy - y - 6, k.dx - x);
      piep(...D.toon); if (D.zeg) zegIets(k.dx, k.dy - D.h - 14, D.zeg[k.tikken++ % D.zeg.length]); const mag = (px, py) => px > 44 && px < W - 44 && py > 92 && py < VELDH - 34 && !KNOPZONE(px, py) && !w.nat(px, py, 5);
      for (const h of [0, .5, -.5, 1, -1, 1.5, -1.5]) { const px = k.dx + Math.cos(a0 + h) * k.par.stap, py = k.dy + Math.sin(a0 + h) * k.par.stap; if (mag(px, py) && mag((px + k.dx) / 2, (py + k.dy) / 2)) { k.nx = px; k.ny = py; H.tekens.push({ x, y, t0: H.t, soort: 'stap' }); return true; } }
      return true;
    }
  },
  toren: {
    stap(k, dt, H) {
      if (k.klaar) return; const P = k.par, dicht = t => t.soort === P.type && Math.hypot(t.plek.x - k.x, t.plek.y - k.y) <= P.binnen;
      if (P.hoe === 'schiet') { let n = 0; for (const t of G.torens) if (dicht(t)) { const v = (t.teller || 0) - (t.gehT ?? 0); t.gehT = t.teller || 0; if (v > 0 && v < 9) n += v; } if (n) { k.tikken += n; k.gruisT = H.t; for (let i = 0; i < 5; i++) G.deeltjes.push({ x: k.x + rnd(-14, 14), y: k.y - 16, vx: rnd(-14, 14), vy: rnd(-20, 10), r: rnd(1.4, 2.8), kleur: '#cbbf9e', leven: .6, max: .6 }); if (k.tikken % 5 === 0 && k.tikken < P.telling) gehGoed(H, k.x, k.y - 14, k.tikken / 5 - 1); if (k.tikken >= P.telling) gehVondst(k, H); } return; }
      if ((k.wachten -= dt) > 0) return; k.wachten = .5; const n = G.torens.filter(t => dicht(t) && t.niv + 1 >= P.niveau).length;
      if (n > (k.nr || 0) && n < P.aantal) gehGoed(H, k.x, k.y - 10, n - 1); k.nr = n; if (n >= P.aantal && (k.id !== 'g19' || G.wave > 0 && gehRust())) { gehGoed(H, k.x, k.y - 10, n); gehVondst(k, H); }
    },
    punten() { return []; }
  },
  ruil: {
    punten(k) { return k.klaar && !k.was ? [] : [{ x: k.x, y: k.y - (k.id === 'g37' ? 14 : 8), r: 20 }]; },
    tik(k, i, H) {
      if (k.klaar) return false; const v = k.par.voorwerp;
      if (k.was) { k.tikT = H.t; gehVondst(k, H); return true; }
      if (!S.tas[v]) { k.tikT = H.t; piep(170, .1, 'triangle', .04, 150); gehZeg(H, k.x, k.y - (k.id === 'g37' ? 32 : 24), { g10: 'Klik. Op slot.', g26: 'Hier zou iets kunnen groeien.', g37: 'Wat ruik ik niet?', g48: 'Een leeg, warm nest.' }[k.id], 2.4); return true; }
      delete S.tas[v]; k.tikT = H.t; gehGoed(H, k.x, k.y - 10, 3); gehVondst(k, H); return true;
    }
  },
  neem: {
    begin(k) { k.wachten = 6; }, stap(k, dt, H) { if (!k.klaar && (k.wachten -= dt) <= 0) { k.wachten = 20; k.seinT = H.t; } },
    punten(k) { return k.klaar ? [] : [{ x: k.x, y: k.y - 7, r: 18 }]; },
    tik(k, i, H) { const v = k.par.voorwerp; k.klaar = true; k.klaarT = H.t; S.tas[v] = 1; bewaar(); gehGoed(H, k.x, k.y - 8, 2); meld('Je vindt ' + gehNaam(v) + '. Waar zou dat bij horen?', 3); return true; }
  },
  spreuk: {
    begin(k, H, w) { k.tot = -9; if (k.id === 'g11') k.plekken = gehGrond(w, k.sleutel + 'v', k); },
    spreuk(k, soort, x, y, H, w) {
      const P = k.par; if (k.klaar || soort !== P.spreuk || P.straal && Math.hypot(x - k.x, y - k.y) > P.straal) return; k.tikken++;
      if (k.id === 'g22') { gehGoed(H, k.x, k.y - 10, k.tikken - 1); const l = G.soldaten.filter(s => s.tijdelijk && !s.bond).slice(-2); if (k.tikken >= P.aantal) { for (const s of l) { s.hx = k.x; s.hy = k.y; s.zoek = 0; s.ttl = Math.min(s.ttl, 2.6); } } }
      if (k.tikken < P.aantal) return;
      if (P.daarna) { k.van = H.t + (soort === 'vloed' ? .9 : .1); k.tot = H.t + P.daarna + (soort === 'tijd' ? .3 : 1); if (k.id === 'g32') { const q = k.b ? k.b : k; k.loopVan = { x: klem(k.x - 170, 40, W - 40), y: k.y + 26 }; k.loopNaar = { x: k.x, y: k.y }; } else gehGoed(H, k.plekken.x, k.plekken.y - 6, 0); return; }
      if (k.deel != null) { k.hoog = 36; gehNa(H, .8, () => gehDeel(k, H)); k.klaar = true; return; }
      gehVondst(k, H);
    },
    loper(k, H) { const f = klem((H.t - k.van) / (k.tot - k.van), 0, 1); return { x: k.loopVan.x + (k.loopNaar.x - k.loopVan.x) * f, y: k.loopVan.y + (k.loopNaar.y - k.loopVan.y) * f }; },
    punten(k, H) { if (k.klaar) return k.deel != null && k.klaarT > 0 ? [{ x: k.x, y: k.y - 14, r: 20 }] : []; if (k.id === 'land-vuur') return [{ x: k.x, y: k.y - 8, r: 18, i: 1 }]; if (!k.par.daarna || H.t < k.van || H.t > k.tot) return []; if (k.id === 'g32') { const q = this.loper(k, H); return [{ x: q.x, y: q.y - 14, r: 24 }]; } return [{ x: k.plekken.x, y: k.plekken.y - 5, r: 20 }]; },
    tik(k, i, H) { if (k.klaar) { gehZeg(H, k.x, k.y - 34, k.d.zegt, 2.2); return true; } if (i === 1) { k.seinT = H.t; piep(900, .05, 'triangle', .02, 1100); zegIets(k.x, k.y - 26, 'Brrr'); return true; } if (k.id === 'g32') { const q = this.loper(k, H); k.x = q.x; k.y = q.y; } else { k.x = k.plekken.x; k.y = k.plekken.y; } gehGoed(H, k.x, k.y - 12, 1); gehVondst(k, H); return true; }
  },
  held: {
    stap(k, dt, H) {
      const h = G.held, P = k.par; if (k.klaar || !h) return; const dicht = !h.dood && !h.loopt && !h.onderweg && Math.hypot(h.x - k.x, h.y - k.y) <= P.straal && (P.moment !== 'rust' || gehRust());
      if (!dicht) { if (k.t > 0) k.t = Math.max(0, k.t - dt * 2); k.t = h.loopt ? 0 : k.t; return; }
      if (P.held !== 'elk' && h.id !== P.held) { k.t += dt; if (k.t > 4 && !k.nee) { k.nee = true; gehZeg(H, k.x, k.y - 44, 'Niet jij.', 2.4); } return; }
      const v = k.t; k.t += dt; if (v < P.duur / 3 && k.t >= P.duur / 3) { gehGoed(H, h.x, h.y, 0); } if (v < P.duur * .67 && k.t >= P.duur * .67) gehGoed(H, h.x, h.y, 1);
      if (Math.random() < dt * 5 && k.t > P.duur / 3) { const a = Math.random() * TAU; G.deeltjes.push({ x: h.x + Math.cos(a) * 24, y: h.y + Math.sin(a) * 11, vx: Math.cos(a) * 6, vy: -14, r: 1.8, kleur: '#e8d9b0', leven: .6, max: .6 }); }
      if (k.t >= P.duur) { if (k.deel != null) { k.hoog = 34; gehDeel(k, H); } else gehVondst(k, H); }
    },
    punten(k) { return k.deel == null ? [] : [{ x: k.x, y: k.y - 12, r: 20 }]; },
    tik(k, i, H) { if (k.klaar) gehZeg(H, k.x, k.y - 34, k.d.zegt, 2.2); else { k.seinT = H.t; piep(1500, .12, 'sine', .03, 1700); zegIets(k.x, k.y - 34, 'Mmf!'); } return true; }
  },
  spoor: {
    begin(k, H, w) {
      const P = k.par, e = gehPunt(w, P.naar), los = P.beeld === 'lichtje'; k.punt = []; for (let i = 0; i < P.aantal; i++) { const f = i / (P.aantal - 1), q = { x: k.x + (e.x - k.x) * f, y: k.y + (e.y - k.y) * f }; k.punt.push(los && i === P.aantal - 1 ? q : gehGrond(w, k.sleutel + 'q' + i, q)); }
      k.eind = k.punt[P.aantal - 1]; k.van = 3 + Math.random() * 4; k.tot = k.van + P.zichtbaar;
    },
    stap(k, dt, H) { if (k.klaar) return; if (H.t > k.tot) { if (k.nr) gehFout(H, k.punt[k.nr].x, k.punt[k.nr].y); k.nr = 0; k.van = H.t + 10; k.tot = k.van + k.par.zichtbaar; } },
    punten(k, H) { if (k.klaar) return k.deel != null ? [{ x: k.x, y: k.y - 14, r: 20 }] : []; if (H.t < k.van) return []; const q = k.punt[k.nr]; return [{ x: q.x, y: q.y - (k.par.beeld === 'lichtje' ? 14 : 4), r: 19 }]; },
    tik(k, i, H) {
      if (k.klaar) { gehZeg(H, k.x, k.y - 34, k.d.zegt, 2.2); return true; } const q = k.punt[k.nr]; gehGoed(H, q.x, q.y - 6, k.nr); k.nr++; k.weg = { x: q.x, y: q.y, t: H.t }; k.van = H.t + .35; k.tot = k.van + k.par.zichtbaar;
      if (k.nr >= k.par.aantal) { k.nr = k.par.aantal - 1; k.x = k.eind.x; k.y = k.eind.y; if (k.deel != null) { k.hoog = 34; gehDeel(k, H); } else gehVondst(k, H); } return true;
    }
  }
};
const GEHKLEUR = ['#7dff9a', '#ff9ad6', '#8ac4ff', '#ffe27a'], GEHKLEURTOON = [392, 523, 440, 659], GEHKLOK = ['#e8403a', '#ff9a2c', '#ffd93a', '#ffffff', '#4a90f0', '#a862e0'], GEHKLOKNAAM = ['rood', 'oranje', 'geel', 'wit', 'blauw', 'paars'];

/* ---------- elke stap ---------- */
function geheimAanraking() { const H = G && G.wereld && G.wereld.geh; if (H) { H.stilWas = H.stil; H.stil = 0; H.raakT = H.t; } }      // elke tik, ook op een knop (haak in tik van spel.js)
function geheimSpreuk(soort, x, y) {      // haak aan het eind van spreekUit in spel.js; zonder haak ziet stapGeheimen het zelf
  const w = G && G.wereld, H = w && w.geh; if (!H) return; H.spreuken = G.telling.spreuken; for (const k of H.lijst) if (k.s === 'spreuk') SOORT.spreuk.spreuk(k, soort, x, y, H, w);
}
function gehZoekSpreuk(H) {
  let s = null; const m = G.projectielen.filter(p => p.soort === 'meteoor').slice(-4), f = G.fx[G.fx.length - 1], b = G.soldaten.filter(q => q.tijdelijk).slice(-1)[0];
  if (f && f.soort === 'stil' && f.t < .2) s = ['tijd', 480, 270]; else if (f && f.soort === 'vloed' && f.t < .2) s = ['vloed', f.x, f.y]; else if (b && b.bond === 'reus' && b.ttl > 24.5) s = ['reus', b.hx, b.hy]; else if (b && !b.bond && b.ttl > 19.5) s = ['versterking', b.hx - 11, b.hy]; else if (m.length) s = ['vuur', m.reduce((a, p) => a + p.tx, 0) / m.length, m.reduce((a, p) => a + p.ty, 0) / m.length];
  if (s) geheimSpreuk(...s);
}
function stapGeheimen(w, dt) {
  const H = w.geh || gehMaak(w); dt /= G.snelheid || 1; H.t += dt; H.stil += dt;
  const hand = G.wave + '|' + G.torens.length + '|' + (G.menu ? 1 : 0) + '|' + G.richt + '|' + G.heldKies + '|' + G.snelheid + '|' + G.telling.vroeg + '|' + G.torens.reduce((n, t) => n + t.niv, 0); if (hand !== H.hand) { if (H.hand && !hand.startsWith((H.wave) + 1 + '|')) H.stil = 0; H.hand = hand; }
  if (G.telling.spreuken !== H.spreuken) { H.stil = 0; H.spreuken = G.telling.spreuken; gehZoekSpreuk(H); }
  if (G.wave !== H.wave) { H.wave = G.wave; H.golfT = H.t; if (!H.geteld && G.modus === 'veldtocht') { H.geteld = true; const s = 'n' + (G.levelIdx + 1); S.sporen[s] = Math.min(99, (S.sporen[s] | 0) + 1); } for (const k of H.lijst) if (SOORT[k.s].golf) SOORT[k.s].golf(k, H); }
  for (const k of H.lijst) if (SOORT[k.s].stap) SOORT[k.s].stap(k, dt, H, w);
  if (H.wacht.length) { const nu = H.wacht.filter(q => q.op <= H.t); if (nu.length) { H.wacht = H.wacht.filter(q => q.op > H.t); for (const q of nu) q.f(); } }
  if (H.acteurs.length) H.acteurs = H.acteurs.filter(a => H.t - a.t0 < a.duur);
  if (H.ringen.length) H.ringen = H.ringen.filter(r => H.t - r.t0 < r.d);
  if (H.tekens.length) H.tekens = H.tekens.filter(r => H.t - r.t0 < .8);
  if (H.ballon.length) H.ballon = H.ballon.filter(b => H.t - b.t0 < b.d);
  if ((H.walvisIn -= dt) <= 0 && !H.walvis) { const echt = gehHeeft('groot-lied'), links = Math.random() < .5; H.walvis = { x: links ? -260 : W + 260, y: rnd(190, 400), v: (links ? 1 : -1) * (echt ? 34 : 46), echt }; H.walvisIn = echt ? 110 + Math.random() * 90 : 1e9; }
  if (H.walvis) { H.walvis.x += H.walvis.v * dt; if (H.walvis.x < -300 || H.walvis.x > W + 300) H.walvis = null; }
  if (H.draakIn != null) { if ((H.draakIn -= dt) <= 0) { H.draakIn = 38 + Math.random() * 30; const l = Math.random() < .5; gehActeur(H, { n: 'bond-draak', a: 'loop', x: l ? -60 : W + 60, y: rnd(150, 330), vx: l ? 62 : -62, z: 46, kijk: l ? 1 : -1, maat: .62, duur: 18, boven: true }); } }
}

/* ---------- tikken ---------- */
function gehCss() { const c = typeof canvas !== 'undefined' && canvas, b = c ? parseFloat(c.style.width) || c.clientWidth : 0; return b ? b / (ZICHT.r - ZICHT.l) : 1; }
const gehStraal = r => Math.max(r || 18, 22 / (gehCss() * G.cam.z));      // nooit kleiner dan 22 schermpunten
function geheimTik(x, y) {
  const w = G && G.wereld, H = w && w.geh; if (!H || G.klaar) return false; if (H.tikT === H.t && H.tikX === x && H.tikY === y) return false; H.tikT = H.t; H.tikX = x; H.tikY = y;      // de haak in tik heeft hem al gehad
  H.lang = gehNeer ? (performance.now() - gehNeer) / 1000 : 0; gehNeer = 0; H.stil = 0;
  let ver = 34, plek = false; for (const p of G.plekken) { let d = Math.hypot(p.x - x, p.y - y); if (p.toren) for (const h of [18, 36]) d = Math.min(d, Math.hypot(p.x - x, p.y - h - y) + 6); if (d < ver) { ver = d; plek = true; } }
  let best = null, bd = 1e9; for (const k of H.lijst) for (const q of SOORT[k.s].punten(k, H)) { const d = Math.hypot(q.x - x, q.y - y); if (d <= gehStraal(q.r) && d < bd && (!plek || d < ver)) { bd = d; best = [k, q]; } }
  if (best && SOORT[best[0].s].tik(best[0], best[1].i ?? 0, H, x, y)) return true;
  for (const k of H.lijst) if (k.s === 'lokken' && SOORT.lokken.veld(k, x, y, H, w, plek ? ver : 1e9)) return true;
  if (plek) return false;
  const v = H.walvis; if (v && v.echt && !v.regen && Math.hypot((v.x - x) * .6, v.y - 96 - y) < 62) { v.regen = true; geefGoud(20); zegIets(v.x, v.y - 150, '+20', '#ffd24a'); for (let i = 0; i < 3; i++) muntjes(v.x + (i - 1) * 40, v.y - 90, 5); piep(196, .9, 'sine', .06, 262); return true; }
  for (const d of H.decor) if (Math.hypot(d.x - x, d.y - 9 - y) < gehStraal(17)) { d.t0 = H.t; const z = { steen: ['Een steen.', 180], ton: ['Bonk. Vol.', 150], zwam: ['Poef', 440], pop: ['Koud!', 700], beeld: ['Koud steen', 165], struik: ['Ritsel', 500] }[d.s]; zegIets(d.x, d.y - 30, z[0]); piep(z[1], .1, 'triangle', .04, z[1] * .8); stof(d.x, d.y - 6, d.s === 'pop' ? '#ffffff' : '#cfc6ae', 4); return true; }
  return false;
}

/* ---------- tekenen ---------- */
const gehSchaduw = (g, x, y, r) => grondschaduw(g, x, y + 1, r, r * .38);
function gehKnip(g, x, y, b, h, f) { g.save(); g.beginPath(); g.rect(x - b, y - h, b * 2, h); g.clip(); f(); g.restore(); }      // alles onder y valt weg (water, struik)
function gehKringen(g, x, y, r, t, kl) { g.strokeStyle = kl || '#ffffff'; g.lineWidth = 1.3; for (let i = 0; i < 2; i++) { const f = (t * .4 + i / 2) % 1; g.globalAlpha = (1 - f) * .6; g.beginPath(); g.ellipse(x, y, r * (.85 + f * .5), r * .3 * (.85 + f * .6), 0, .1, Math.PI - .1); g.stroke(); } g.globalAlpha = 1; }
const gehStruik = (g, k, t, w) => { const s = 'struik-' + (THEMALEVEN[w.L.thema].struik || 'groen'), r = t - (k.ritsel ?? -9) < .4 || t - (k.van ?? -9) < .3 || t - (k.tot ?? -9) < .3 && t > k.tot; gehSchaduw(g, k.x + 1, k.y + 1, 13); leefBeeld(g, s, r ? 'schud' : 'rust', r ? (t * 1.2) % .36 : 0, k.x, k.y + 3, 1); };
const gehKab = (g, k, t, w, m) => { const f = klem((t - k.klaarT) * 3, 0, 1), i = w.L.regio ?? 0; gehSchaduw(g, k.x, k.y, 9); gehB(g, 'kabouter', GEHLANDEN[i], t, k.x, k.y - Math.sin(f * Math.PI) * 8, 1, (m || 1) * (.6 + .4 * f)); };
function gehZ(g, x, y, t) { g.font = LETTER(15); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3.4; g.strokeStyle = 'rgba(24,32,60,.8)'; for (let i = 0; i < 3; i++) { const f = (t * .45 + i / 3) % 1; g.globalAlpha = Math.sin(f * Math.PI); g.fillStyle = '#fff'; g.strokeText('z', x + f * 15, y - f * 26); g.fillText('z', x + f * 15, y - f * 26); } g.globalAlpha = 1; }
function gehKroon(g, x, y, s, scheef) { g.save(); g.translate(x, y); g.rotate(scheef || 0); poly(g, [-5 * s, 0, -6 * s, -7 * s, -2.6 * s, -3.4 * s, 0, -8.4 * s, 2.6 * s, -3.4 * s, 6 * s, -7 * s, 5 * s, 0]); vul(g, '#ffcf3a', LIJN, 1.2 * s); ell(g, 0, -1.6 * s, 1 * s, 1 * s); vul(g, '#e8403a', null); g.restore(); }
function gehBloem(g, x, y, s, kl) { lijn(g, x, y, x, y - 6 * s, '#4f9238', 1.4 * s); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; ell(g, x + Math.cos(a) * 2.3 * s, y - 7 * s + Math.sin(a) * 1.9 * s, 1.7 * s, 1.5 * s); g.fillStyle = kl; g.fill(); } ell(g, x, y - 7 * s, 1.3 * s, 1.2 * s); g.fillStyle = '#ffe27a'; g.fill(); }
function gehVorm(g, i, x, y, r, kl, dekking) {      // elke kleur heeft ook een eigen vorm
  g.globalAlpha = dekking; g.beginPath(); if (i === 0) { g.moveTo(x, y - r); g.lineTo(x + r, y + r * .8); g.lineTo(x - r, y + r * .8); g.closePath(); } else if (i === 1) g.ellipse(x, y, r * .9, r * .9, 0, 0, TAU); else if (i === 2) { g.moveTo(x, y - r * 1.2); g.lineTo(x + r * .8, y); g.lineTo(x, y + r * 1.2); g.lineTo(x - r * .8, y); g.closePath(); } else g.rect(x - r * .8, y - r * .8, r * 1.6, r * 1.6);
  g.fillStyle = kl; g.fill(); g.strokeStyle = '#1b2440'; g.lineWidth = 1.4; g.stroke(); g.globalAlpha = 1;
}
const gehVlinder = (g, x, y, z, t, kijk) => { g.fillStyle = 'rgba(16,26,22,.2)'; ell(g, x, y, 3, 1.3); g.fill(); dierBeeld(g, 'vlinder', 'wit', t, x, y - z, kijk || 1); };
const gehPop = (k, t, naam, anim) => t - k.seinT < gehDuur(naam, anim);
const TEKEN = {
  g01(g, k, t) { gehSchaduw(g, k.x, k.y, 9); const d = t - k.klaarT; if (k.klaar ? d < gehDuur('vogelverschrikker', 'buig') : false) gehB(g, 'vogelverschrikker', 'buig', Math.max(0, d), k.x, k.y); else if (k.klaar || k.was) gehB(g, 'vogelverschrikker', k.tikken && !k.klaar ? 'kijk' : 'wuif', k.tikken && !k.klaar ? t - k.tikT : t, k.x, k.y); else gehB(g, 'vogelverschrikker', k.tikken ? 'kijk' : 'rust', k.tikken ? t - k.tikT : 0, k.x, k.y); },
  g02(g, k, t) { const a = SOORT.zoom.zicht(k); gloedOp(g, '#ffd27a', k.x + 3, k.y - 5, 5 + Math.sin(t * 3), .5 + .2 * Math.sin(t * 5)); g.fillStyle = '#fff6c8'; ell(g, k.x + 3, k.y - 5, .9, .9); g.fill(); if (a > 0) { g.globalAlpha = 1; g.save(); g.globalAlpha = a; gehB(g, 'muisridder', k.klaar ? 'groet' : 'rust', k.klaar ? t - k.klaarT : t, k.x - 3, k.y, 1, k.par.maat); lijn(g, k.x + 1, k.y - 1, k.x + 6, k.y - 1, '#7a4c26', 1); ell(g, k.x + 3.4, k.y - 2.4, 1.3, 1); vul(g, '#ffffff', LIJN, .4); g.restore(); } },
  g03(g, k, t, H) { gehPunten(g, k, t, H, '#9ff0ff'); gehLeider(g, k, t); },
  g04(g, k, t) { gehSpoorBeeld(g, k, t, (q, i, s, laatst) => { if (laatst && k.klaar) gehB(g, 'mol', 'kijk', t - k.klaarT + .5, q.x, q.y + 4); else gehB(g, 'mol', 'bol', s, q.x, q.y + 4); }, q => gehB(g, 'mol', 'duik', t - k.weg.t + .27, q.x, q.y + 4)); },
  g05: gehLokdier, g17: gehLokdier, g33: gehLokdier, g41(g, k, t, H, w) { gehLokdier(g, k, t, H, w); if (k.klaar && t > k.klaarT + 1 || k.was) { const b = k.b || k, x = b.x + b.r * .02, y = b.y - b.r * .82; rr(g, x - 6, y - 11, 12, 13, 5); g.fillStyle = '#2a2440'; g.fill(); gehKnip(g, x, y + 1.5, 9, 14, () => leefBeeld(g, 'kat-grijs', 'rust', t, x, y + 7, 1, .62)); gehKroon(g, x + 1.5, y - 7.5, .55, .1); } },
  g06(g, k, t) { gehWaterdier(g, k, t, 'sliert'); },
  g07(g, k, t) { const d = t - k.klaarT, i = spriteInfo('geh-schildpad'); ell(g, k.x, k.y + 6, 30, 9); g.fillStyle = 'rgba(8,60,90,.25)'; g.fill();
    if (k.klaar && d > 0) { const z = klem((d - 1.1) / 1.4, 0, 1); if (z < 1) gehKnip(g, k.x, k.y + 11, 50, 90, () => gehB(g, 'schildpad', 'duik', d, k.x, k.y + 2 + z * 46)); if (z > 0) gehKnip(g, k.x, k.y + 8, 40, 70, () => gehB(g, 'schildpad', 'palm', 0, k.x, k.y + 20 + Math.sin(t * 1.6) * 1.5 - 6 * z)); gehKringen(g, k.x, k.y + 7, 18, t); return; }
    const s = gehPop(k, t, 'schildpad', 'knipper'), sch = t - (k.tikT ?? -9) < .3 ? Math.sin(t * 60) : 0; gehB(g, 'schildpad', s ? 'knipper' : 'rust', s ? t - k.seinT : 0, k.x + sch, k.y + 2 + Math.sin(t * 1.2) * .7); gehKringen(g, k.x, k.y + 8, 27, t); },
  g08(g, k, t) { const a = t - (k.klopT ?? -9); if (a < 1.2) { g.save(); g.translate(k.x, k.y - 7); g.rotate(Math.sin(a * 16) * .5 * Math.exp(-a * 3)); poly(g, [-3, -4, 3, -4, 5.4, 5, -5.4, 5]); vul(g, '#f5c236', LIJN, 1.2); ell(g, 0, 6, 1.6, 1.5); vul(g, '#8a5a20', LIJN, .8); g.restore(); } else { poly(g, [k.x - 3, k.y - 11, k.x + 3, k.y - 11, k.x + 5.4, k.y - 2, k.x - 5.4, k.y - 2]); vul(g, '#f5c236', LIJN, 1.2); } lijn(g, k.x, k.y - 11, k.x, k.y - 15, LIJN, 1.6); },
  g09(g, k, t) { if (k.klaar || k.was && G.torens.some(q => q.soort === 'magie')) { const tr = G.torens.find(q => q.soort === 'magie' && Math.hypot(q.plek.x - k.x, q.plek.y - k.y) < k.par.binnen); if (tr) { g.globalAlpha = .28; const gr = g.createLinearGradient(k.x, k.y - 30, tr.plek.x, tr.plek.y - 44); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(1, '#c8a0ff'); g.fillStyle = gr; poly(g, [k.x, k.y - 32, tr.plek.x - 10, tr.plek.y - 56, tr.plek.x + 10, tr.plek.y - 34]); g.fill(); g.globalAlpha = 1; } } },
  g10(g, k, t) { gehSchaduw(g, k.x, k.y, 11); const r = t - (k.tikT ?? -9) < .3 && !k.klaar ? Math.sin(t * 50) : 0; gehB(g, 'kistje', k.klaar && t > k.klaarT ? 'open' : 'dicht', Math.max(0, t - k.klaarT), k.x + r, k.y); if (!k.klaar && !S.tas.sleutel) { rr(g, k.x - 3.4, k.y - 9, 7, 6, 1.5); vul(g, '#c3cad4', LIJN, 1.1); } },
  g11(g, k, t) { if (k.klaar) { gehB(g, 'schelp', 'gaap', Math.max(0, t - k.klaarT), k.x, k.y); return; } if (t > k.van && t < k.tot) { const a = Math.min(1, (t - k.van) * 3, (k.tot - t) * 2); g.save(); g.globalAlpha = a; gehB(g, 'schelp', 'dicht', 0, k.plekken.x, k.plekken.y); g.restore(); const f = (t * .9) % 1; if (f < .5) ster(g, k.plekken.x + 7, k.plekken.y - 12, Math.sin(f * TAU) * 5, '#ffffff'); } },
  g12() { }, g13(g, k, t) { const a = t - (k.klopT ?? -9), x = k.x, y = k.y; gehSchaduw(g, x, y, 11); if (!k.klaar || t < k.klaarT) { rr(g, x - 9, y - 11, 18, 13, 4); vul(g, '#8a5a34', LIJN, 1.6); ell(g, x, y - 11 + (a < .12 ? 1 : 0), 9, 4.4); vul(g, '#d9b27c', LIJN, 1.5); ell(g, x, y - 11 + (a < .12 ? 1 : 0), 4.6, 2.1); vul(g, null, '#a87a44', 1); } else { ell(g, x, y - 8, 9, 4); vul(g, '#3a2418', LIJN, 1.5); rr(g, x - 9, y - 9, 18, 11, 4); vul(g, '#8a5a34', LIJN, 1.6); g.save(); g.translate(x + 9, y - 10); g.rotate(1.1); ell(g, 7, 0, 9, 3.6); vul(g, '#d9b27c', LIJN, 1.4); g.restore(); for (const d of [-4, 0, 4]) { ell(g, x + d, y - 9 - (d ? 0 : 2), 2.4, 2.8); vul(g, '#c07a34', LIJN, 1); } } if (a < .5 && !k.klaar) { dierBeeld(g, 'kraai', 'rust', t * 2.4, x + 16, y - 2, -1); } },
  g14: gehOgen, g44: gehOgen, g15(g, k, t) { gehLichtjes(g, k, t); },
  g16(g, k, t) { const y = G.held && G.held.id === 'ylva'; if (y && (k.was || k.klaar)) { gloedOp(g, '#ffd24a', k.x, k.y - 26, 40 + Math.sin(t * 1.4) * 4, .5); for (let i = 0; i < 4; i++) { const f = (t * .3 + i / 4) % 1; ster(g, k.x + Math.sin(i * 4 + t * .6) * 20, k.y - 4 - f * 50, Math.sin(f * Math.PI) * 3.6, '#ffe9a0'); } } else if (k.t > 0) gloedOp(g, '#c0a8ff', k.x, k.y - 26, 30 + k.t * 2, Math.min(.6, k.t * .08)); },
  g18(g, k, t) { const a = SOORT.zoom.zicht(k), d = t - (k.tikT ?? -9), z = k.klaar && t > k.klaarT ? Math.min(1, (t - k.klaarT) / 1.1) : 0, h = z && z < 1 ? z * TAU : Math.sin(t * 1.5) * (.22 + (d < 3 ? .35 * (1 - d / 3) : 0)); g.save(); g.translate(k.x, k.y - 22); g.rotate(h); lijn(g, -4, 0, -4, 20, '#8a6a44', 1); lijn(g, 4, 0, 4, 20, '#8a6a44', 1); rr(g, -6, 19, 12, 2.4, 1); vul(g, '#a8713c', LIJN, .8); if (a > 0) { g.globalAlpha = a; leefBeeld(g, 'uil', 'rust', t, 0, 20, 1, .62); g.strokeStyle = '#ffe27a'; g.lineWidth = .8; for (const s of [-1, 1]) { ell(g, s * 1.7, 12.6, 1.5, 1.5); g.stroke(); } } g.restore(); gehGlinster(g, k, t, a); },
  g19() { }, g20(g, k, t, H) { const o = t < k.tot && !k.klaar; if (k.klaar && t > k.klaarT) gehB(g, 'luik', 'open', t - k.klaarT, k.x, k.y); else gehB(g, 'luik', o ? 'kier' : 'dicht', o ? (t - k.van) / k.par.duur * gehDuur('luik', 'kier') * .999 : 0, k.x, k.y); },
  g21(g, k, t, H) { for (let i = 0; i < 2; i++) { const a = t - (k.gloei[i] ?? -9); if (a < 1) gloedOp(g, GEHKLEUR[3 - i * 1], k.punt[i].x, k.punt[i].y, 20, (1 - a) * .9); } if ((k.was || k.klaar) && (k.wijs = (k.wijs ?? 12) - .016) <= 0) { k.wijs = 42; [587, 392, 587, 587, 392, 494, 587, 784].forEach((f, i) => gehNa(H, i * .4, () => { piep(f, .5, 'triangle', .035); gehRing(H, k.punt[0].x, k.punt[0].y, 16 + i, '#ffe9a0', .4, 2); })); } },
  g22(g, k, t) { if (k.nr || k.tikken) gloedOp(g, '#ffcf6a', k.x, k.y - 12, 18, .5 + .2 * Math.sin(t * 6)); },
  g23(g, k, t, H) { gehLeider(g, k, t, true); },
  g24(g, k, t) { if (k.klaar && t > k.klaarT) { const s = t - k.klaarT - .7, x = k.x + Math.max(0, s) * 74 * (k.x > 480 ? 1 : -1), y = k.y + Math.max(0, s) * 8; if (s < 9 && x > KADER.x0 && x < KADER.x0 + KADER.b) { gehSchaduw(g, x, y, 11); gehB(g, 'ton', s > 0 ? 'loop' : 'hik', s > 0 ? t : t - k.klaarT, x, y, k.x > 480 ? 1 : -1); } return; } gehSchaduw(g, k.x, k.y, 12); const s = gehPop(k, t, 'ton', 'hik'), b = t - (k.tikT ?? -9) < .25 ? Math.sin(t * 60) * 1.4 : 0; gehB(g, 'ton', s ? 'hik' : 'rust', s ? t - k.seinT : 0, k.x + b, k.y); if (s && t - k.seinT < .4) { g.font = LETTER(12); g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#1b2440'; g.strokeText('hik', k.x + 14, k.y - 34); g.fillStyle = '#fff'; g.fillText('hik', k.x + 14, k.y - 34); } },
  g25(g, k, t, H) { gehTekenaar(g, k, t, H); },
  g26(g, k, t) { if (!k.klaar && !k.was) { ell(g, k.x, k.y, 10, 4.4); vul(g, '#7a5236', LIJN, 1.2); for (const d of [-5, 0, 5]) { ell(g, k.x + d, k.y - 1.6, 3.4, 2.2); vul(g, '#9a6c46', null); } if (S.tas.zaadje) { gloedOp(g, '#c8ff8a', k.x, k.y - 4, 10 + Math.sin(t * 3) * 2, .6); } return; } const f = k.klaar && !k.was ? klem((t - k.klaarT) / 1.2, 0, 1) : 1, n = t - (k.nies ?? -9) < .8; gehSchaduw(g, k.x, k.y, 10 * f); if (f > 0) gehB(g, 'klokbloem', 'paars', n ? t - k.nies : 0, k.x - 4, k.y, 1, (1.5 + (n ? .08 * Math.sin((t - k.nies) * 20) : 0)) * f); },
  g27(g, k, t, H) { gehPunten(g, k, t, H, '#ffd27a'); },
  g28(g, k, t) { const a = SOORT.zoom.zicht(k), d = t - k.klaarT; if (a > 0) { g.save(); g.globalAlpha = a; const v = k.klaar && d > 0 ? Math.min(1, d / .9) : 0, x = k.x + v * 13, y = k.y - Math.sin(v * Math.PI) * 14 + v * 22; for (const s of [-1.6, 1.6]) lijn(g, k.x + s, k.y + .5, k.x + s * 1.2, k.y + 12, '#b9804a', .7); for (let i = 0; i < 5; i++) lijn(g, k.x - 1.8, k.y + 1.5 + i * 2.2, k.x + 1.8, k.y + 1.5 + i * 2.2, '#b9804a', .6); if (v && v < 1) { g.translate(x, y); g.rotate(v * TAU); gehB(g, 'muisridder', 'rust', t, 0, 4, 1, k.par.maat); } else gehB(g, 'muisridder', v ? 'groet' : 'rust', v ? d - .9 : t, x, y, 1, k.par.maat); if (!v) { const p = Math.sin(t * 7) * 1.6; ell(g, k.x + 5.5 + p, k.y - 4, 1.6, 1.1); vul(g, '#ffffff', LIJN, .4); } g.restore(); } gehGlinster(g, k, t, a); },
  g29(g, k, t, H) { if (k.klaar && t > k.klaarT) { rr(g, k.x - 10, k.y - 27, 20, 28, 8); g.fillStyle = '#241a30'; g.fill(); gehKnip(g, k.x, k.y + 1, 12, 34, () => gehB(g, 'ontdekker', t - k.klaarT < .8 ? 'schrik' : 'rust', t - k.klaarT, k.x, k.y + 1, 1, .8)); } else if (k.tikken) { g.globalAlpha = .8; for (let i = 0; i < Math.min(9, k.tikken / 2); i++) { ell(g, k.x - 14 + (i * 37 % 29), k.y + 2 + i % 3, 2.2, 1.4); g.fillStyle = '#b9ab88'; g.fill(); } g.globalAlpha = 1; } },
  g30(g, k, t, H) { gehPunten(g, k, t, H, '#ffd27a'); const q = k.start, f = 1 + .2 * Math.sin(t * 9); gloedOp(g, '#ffb03a', q.x, q.y - 4, 13 * f, .6); poly(g, [q.x - 4, q.y, q.x - 1, q.y - 10 * f, q.x + 4, q.y]); g.fillStyle = '#ffb03a'; g.fill(); poly(g, [q.x - 2, q.y, q.x + .5, q.y - 5 * f, q.x + 2.4, q.y]); g.fillStyle = '#fff0a0'; g.fill(); },
  g31(g, k, t) { gehSchaduw(g, k.x, k.y, 11); const d = t - k.klaarT; if (k.klaar && d > 1) gehB(g, 'sneeuwpop', 'plas', t, k.x, k.y + 2); else if (k.klaar && d > 0) { g.save(); g.globalAlpha = 1 - d; gehB(g, 'sneeuwpop', 'loop', t, k.x, k.y - d * 9); g.restore(); } else gehB(g, 'sneeuwpop', G.wave >= k.par.van || gehPop(k, t, 'sneeuwpop', 'kijk') ? 'kijk' : 'rust', G.wave >= k.par.van ? 9 : t - k.seinT, k.x, k.y); },
  g32(g, k, t, H) { if (k.klaar) { gehSchaduw(g, k.x, k.y, 11); gehB(g, 'sneeuwpop', t - k.klaarT < .8 ? 'loop' : 'kijk', t - k.klaarT < .8 ? .25 : t - k.klaarT - .8, k.x, k.y); return; } if (t >= k.van && t <= k.tot) { const q = SOORT.spreuk.loper(k, H), a = Math.min(1, (t - k.van) * 5, (k.tot - t) * 5); g.save(); g.globalAlpha = a; gehSchaduw(g, q.x, q.y, 11); gehB(g, 'sneeuwpop', 'loop', t * 1.4, q.x, q.y, k.loopNaar.x < k.loopVan.x ? -1 : 1); g.restore(); } },
  g34(g, k, t, H) { k.punt.forEach((q, i) => { gehVorm(g, i, q.x, q.y + 3, 3.4, GEHKLEUR[i], .85); }); gehPunten(g, k, t, H, null); },
  g35(g, k, t, H, w) { gehSpoorBeeld(g, k, t, (q, i, s, laatst) => { if (laatst) { if (k.klaar) return; for (const [dx, r] of [[-8, 6], [6, 7], [0, 9]]) { ell(g, q.x + dx, q.y - 3, r, r * .6); vul(g, '#ffffff', '#9fb8d8', 1.2); } return; } const e = k.punt[i + 1], h = Math.atan2(q.y - e.y, q.x - e.x); g.save(); g.globalAlpha = klem((k.tot - t) / k.par.zichtbaar * 1.4, .15, 1) * Math.min(1, s * 3); for (const z of [-1, 1]) { g.save(); g.translate(q.x + Math.cos(h) * z * 5 - Math.sin(h) * z * 4, q.y + Math.sin(h) * z * 3.4 + Math.cos(h) * z * 3); g.rotate(h); ell(g, 0, 0, 5, 2.7); g.fillStyle = 'rgba(60,96,150,.75)'; g.fill(); ell(g, 4.6, 0, 2.2, 2); g.fill(); g.restore(); } g.restore(); }); },
  g36(g, k, t, H) { const o = t < k.tot, q = SOORT.verstopt.plek(k), n = k.tikken; if (n) { g.strokeStyle = 'rgba(40,80,130,.8)'; g.lineWidth = 1.5; for (let i = 0; i < n * 4; i++) { const a = i * 1.7, l = 9 + n * 6 + i % 3 * 5; g.beginPath(); g.moveTo(k.x, k.y); g.lineTo(k.x + Math.cos(a) * l * .5 + 2, k.y + Math.sin(a) * l * .3); g.lineTo(k.x + Math.cos(a + .2) * l, k.y + Math.sin(a + .2) * l * .5); g.stroke(); } }
    if (k.klaar && t > k.klaarT) { ell(g, k.x, k.y + 2, 21, 9); vul(g, '#2f6fa8', '#ffffff', 3); gehWaterdier(g, k, t, 'sliert', true); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI + .1; ell(g, k.x + Math.cos(a) * 20, k.y + 3 + Math.sin(a) * 8, 5, 3); vul(g, '#eaf6ff', '#9fc0e0', 1); } return; }
    if (o) { const f = klem((t - k.van) / k.par.duur, 0, 1), x = q.x + (f - .5) * 26, a = Math.sin(f * Math.PI) * .55; g.globalAlpha = a; g.fillStyle = '#173a66'; ell(g, x - 16, q.y + 2, 15, 6); g.fill(); g.strokeStyle = '#173a66'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 6, q.y + 1); g.quadraticCurveTo(x + 8, q.y - 8, x + 17, q.y - 2); g.stroke(); ell(g, x + 19, q.y - 2, 5.5, 4); g.fill(); g.fillStyle = '#d8f0ff'; g.globalAlpha = a * 1.6; ell(g, x + 20, q.y - 3, 1.5, 1.5); g.fill(); g.globalAlpha = 1; } },
  g37(g, k, t) { gehSchaduw(g, k.x, k.y, 7); if (k.klaar && t > k.klaarT) { const d = t - k.klaarT; gehB(g, 'muisridder', d < 3 ? 'kniel' : 'rust', d < 3 ? d : t, k.x, k.y); if (d > 3) gehB(g, 'voorwerpen', 'kaas', 0, k.x + 10, k.y + 2, 1, .5 * Math.max(.3, 1 - (d - 3) * .1)); } else gehB(g, 'muisridder', 'rust', t, k.x, k.y); },
  g38(g, k, t, H) { const a = t - (k.klopT ?? -9), l = k.demo && k.demo.i > 0, b = k.b || k, x = k.x + 26, y = k.y - 24; if (!k.klaar) leefBeeld(g, 'kraai', 'rust', a < .3 ? t * 3 : 0, x, y + (a < .16 ? 2 : 0), -1, 1.1); if (a < .5) gloedOp(g, '#ffe27a', k.x, k.y, 16, (.5 - a) * 1.4); },
  g39(g, k, t) { if (k.was || k.klaar && t > k.klaarT) { const y = (k.b ? k.b.y - k.b.r * .62 : k.y - 30); gehB(g, 'windhaan', 'draai', t, k.x, y); } else if (k.nr) gloedOp(g, '#ffb03a', k.x, k.y - 10, 14 + Math.sin(t * 9) * 3, .5); },
  g40(g, k, t, H) { const o = !k.klaar && t < k.tot, r = 9; if (o || k.klaar) { gloedOp(g, '#ffd27a', k.x, k.y, 24, .8); ell(g, k.x, k.y, r, r); vul(g, k.klaar ? '#2a2036' : '#ffe9a0', '#6a4a8a', 1.6); if (!k.klaar) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * .4; lijn(g, k.x, k.y, k.x + Math.cos(a) * r, k.y + Math.sin(a) * r, '#6a4a8a', 1); } } if (k.klaar && t > k.klaarT) { g.save(); ell(g, k.x, k.y, r - .8, r - .8); g.clip(); g.fillStyle = '#ffcf7a'; g.fill(); gehB(g, 'ontdekker', 'rust', t, k.x, k.y + 14, 1, .62); g.fillStyle = 'rgba(30,20,60,.45)'; g.fillRect(k.x - 12, k.y - 12, 24, 24); g.restore(); }
    const s = k.slag || (k.geslagen && t - k.geslagen.t < 2.5 ? { i: k.geslagen.n } : null); if (s && s.i) for (let i = 0; i < s.i; i++) { const x = k.x - 30 + i % 7 * 10, y = k.y - 26 - Math.floor(i / 7) * 9; ell(g, x, y, 3, 3); vul(g, i === 12 ? '#ff9a4a' : '#ffe9a0', '#1b2440', 1.3); } },
  g42(g, k, t) { gehSchaduw(g, k.x, k.y, 9); const v = G.wave >= k.par.van, i = v ? 3 : Math.min(2, Math.floor(G.wave / k.par.van * 3.4)); if (v && k.tikT && t - k.tikT < gehDuur('beeldje', 'knipoog')) gehB(g, 'beeldje', 'knipoog', t - k.tikT, k.x, k.y); else gehB(g, 'beeldje', ['achter', 'zij', 'schuin', 'voor'][i], 0, k.x, k.y); },
  g43(g, k, t) { const b = k.b; if (b && (k.t > 10 || k.klaar)) { const x = b.x, y = b.y - b.r * .5; gloedOp(g, '#ffd27a', x, y, 13, .8); rr(g, x - 5, y - 7, 10, 12, 4); vul(g, '#ffe9a0', LIJN, 1.2); if (k.klaar || k.t > 11) { ell(g, x, y, 2.9, 3.1); vul(g, '#f3cfa6', LIJN, .9); gehKroon(g, x, y - 2.2, .5); } } },
  g45(g, k, t) { if (k.klaar && t > k.klaarT) { const d = t - k.klaarT, y = k.y + 30 - Math.min(1, d) * 4; g.save(); g.globalAlpha = Math.min(1, d * 2, Math.max(.0001, 9 - d)); if (d < 9) { tekenSprite(g, 'bond-reus', d < 5 ? 'rust' : 'rust', t, k.x, y, -1, .95); g.fillStyle = 'rgba(30,20,40,0)'; const z = Math.sin(t * 9) * 5; lijn(g, k.x + 12, y - 26, k.x + 20 + z * .4, y - 42 + Math.abs(z) * .3, '#3a3444', 5); ell(g, k.x + 21 + z * .5, y - 44, 4, 4); vul(g, '#565064', '#1b1626', 1.2); } g.restore(); } },
  g46(g, k, t) { const a = SOORT.zoom.zicht(k), h = G.held; if (a > 0 && h) { const d = k.klaar && t > k.klaarT ? t - k.klaarT : 0; g.save(); g.globalAlpha = a * .82; gloedOp(g, '#b48aff', k.x, k.y - 7, 14, .8 * a); g.globalAlpha = a * .82; g.translate(k.x, k.y); g.scale(-1, 1); g.rotate(Math.sin(t * 2.3) * .12); g.translate(0, -Math.abs(Math.sin(t * 2.9)) * 2.2); tekenHeldPortret(g, h.id, 1, 0, 0, k.par.maat * .62, t * 1.7); g.restore(); if (d) { ell(g, k.x, k.y - 10, 1.5, 2.2); vul(g, '#ff6a8a', LIJN, .5); } } gehGlinster(g, k, t, a, '#d8c0ff'); },
  g47(g, k, t, H) { k.punt.forEach((q, i) => { const a = t - (k.gloei[i] ?? -9); for (let j = 0; j < 3; j++) { const f = (t * .5 + j / 3 + i * .21) % 1; g.globalAlpha = (1 - f) * .35; g.fillStyle = GEHKLEUR[i]; ell(g, q.x + Math.sin(j * 4 + t) * 2, q.y - 3 - f * 15, 2 + f * 4, 2 + f * 3.4); g.fill(); } g.globalAlpha = 1; if (a < .9) for (let j = 0; j < 6; j++) { const f = klem(a * 1.4 - j * .07, 0, 1); g.globalAlpha = (1 - f) * .85; g.fillStyle = j % 2 ? '#ffffff' : GEHKLEUR[i]; ell(g, q.x + (j % 3 - 1) * 3, q.y - f * (30 + i * 5), 3 + f * 6, 3 + f * 5); g.fill(); } g.globalAlpha = 1; }); if (!k.klaar && !k.in.length && !k.demo) { const q = k.punt[3], f = (t * .5) % 1; g.globalAlpha = (1 - f) * .5; g.strokeStyle = '#fff'; g.lineWidth = 1.5; ell(g, q.x, q.y, 6 + f * 10, 3 + f * 4); g.stroke(); g.globalAlpha = 1; } },
  g48(g, k, t) { ell(g, k.x, k.y, 11, 4.6); vul(g, '#7a5630', LIJN, 1.3); ell(g, k.x, k.y - 1.5, 8, 2.8); vul(g, '#4a3220', '#a87a42', 1.6); for (let i = 0; i < 7; i++) { const a = i * 1.3; lijn(g, k.x + Math.cos(a) * 7, k.y + Math.sin(a) * 3, k.x + Math.cos(a + .7) * 13, k.y + Math.sin(a + .7) * 5, '#b98850', 1.2); } gloedOp(g, '#ff8a2a', k.x, k.y - 2, 12, .3 + .1 * Math.sin(t * 2)); const d = t - k.klaarT; if (k.klaar && d > -.5 && d < 1) gehB(g, 'voorwerpen', 'ei', t, k.x + (d > 0 ? Math.sin(t * 50) * 1.6 : 0), k.y, 1, .8); else if (k.klaar && d >= 1) { for (const s of [-1, 1]) { ell(g, k.x + s * 6, k.y - 1, 4, 3); vul(g, '#f6e6cc', LIJN, 1); } tekenSprite(g, 'bond-draak', 'loop', t, k.x, k.y - 8 - Math.min(18, (d - 1) * 9) - Math.sin(t * 2) * 3, 1, .5); } },
  g49(g, k, t) { const o = !k.klaar && t < k.tot + .2, d = k.klaar ? t - k.klaarT : 0, a = o ? Math.min(1, (t - k.van) * 1.4, (k.tot + .4 - t) * 2) : 0; if (a > 0) gehHart(g, k.x, k.y - 30 - (t - k.van) * 3, 17 + (t - k.van) * 1.6, a); if (k.klaar && d < 1.2) gehHart(g, k.x, k.y - 42 - d * 14, 24 + d * 16, 1 - d / 1.2); },
  g50(g, k, t, H, w) { const a = SOORT.zoom.zicht(k); if (a > 0) { g.save(); g.globalAlpha = a; gehB(g, 'klokbloem', 'rood', k.tikT ? t - k.tikT : 0, k.x, k.y, 1, k.par.maat); g.restore(); } gehGlinster(g, k, t, a, '#ffd0d8'); if (k.was || k.klaar && t > k.klaarT) { const b = k.b || { x: k.x, y: k.y, r: 80 }, f = k.was ? 1 : klem((t - k.klaarT) / 2, 0, 1), n = k.klaar && t - k.klaarT < 8 ? 60 : 18; for (let i = 0; i < n * f; i++) { const h = i * 2.4, l = .55 + .45 * ((i * 7) % 11) / 11; gehBloem(g, b.x + Math.cos(h) * b.r * l, b.y + 4 + Math.abs(Math.sin(h)) * b.r * .34 * l - (n > 20 && i > 18 ? ((i * 13) % 50) : 0), .8, GEHKLOK[i % 6]); } } },
  'land-gras': gehMuts, 'land-zee'(g, k, t, H, w) { const o = t < k.tot, q = SOORT.verstopt.plek(k); if (k.klaar) { if (k.deel != null) { ell(g, k.x, k.y + 3, 13, 4.6); g.fillStyle = 'rgba(8,60,90,.25)'; g.fill(); gehKnip(g, k.x, k.y + 3, 30, 70, () => gehKab(g, { x: k.x, y: k.y + 9, klaarT: k.klaarT }, t, w)); gehKringen(g, k.x, k.y + 3, 13, t); } return; }
    if (!o) return; const f = klem((t - k.van) / k.par.duur, 0, 1), op = Math.sin(Math.min(1, f * 4, (1 - f) * 4) * Math.PI / 2); gehKnip(g, q.x, q.y, 22, 40, () => { gehB(g, 'puntmuts', 'rust', 0, q.x, q.y + 12 - op * 10, 1, .62); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#2f8fd6' : '#ffffff'; g.fillRect(q.x + 8, q.y - op * 19 + i * 4, 2.4, 4); } g.strokeStyle = LIJN; g.lineWidth = .7; g.strokeRect(q.x + 8, q.y - op * 19, 2.4, 30); }); gehKringen(g, q.x + 3, q.y, 11, t); if (Math.sin(t * 9) > .4) { ell(g, q.x + 9, q.y - op * 19 - 4, 1.4, 1.4); g.strokeStyle = '#fff'; g.lineWidth = .9; g.stroke(); } },
  'land-bos'(g, k, t, H, w) { if (k.klaar) { gehKab(g, k, t, w); return; } gehSchaduw(g, k.x, k.y, 8); const s = t - k.seinT, open = s < 1.45 && !(s > .6 && s < .75), x = k.x, y = k.y; for (const [dx, dy, m] of [[-15, 3, .5], [13, 5, .42]]) gehZwam(g, x + dx, y + dy, m); rr(g, x - 5, y - 11, 10, 12, 4.4); vul(g, '#f6ead0', LIJN, 1.4); g.save(); g.beginPath(); g.moveTo(x - 11, y - 8); g.quadraticCurveTo(x - 9, y - 17, x, y - 25); g.quadraticCurveTo(x + 10, y - 17, x + 11, y - 8); g.quadraticCurveTo(x, y - 4.6, x - 11, y - 8); vul(g, '#d8382c', LIJN, 1.5); for (const [dx, dy, r] of [[-5, -13, 1.9], [3.5, -11.5, 1.6], [.5, -18, 1.5]]) { ell(g, x + dx, y + dy, r, r * .85); vul(g, '#ffffff', null); } g.restore(); for (const d of [-2.3, 2.3]) if (open) { ell(g, x + d, y - 4.2, 1.5, 2); vul(g, '#ffffff', LIJN, .7); ell(g, x + d, y - 4, .8, 1.1); vul(g, '#1b2440', null); } else lijn(g, x + d - 1.2, y - 4, x + d + 1.2, y - 4, 'rgba(120,80,50,.55)', .8); },
  'land-dorp'(g, k, t, H, w) { gehSpoorBeeld(g, k, t, (q, i, s, laatst) => { if (laatst && k.klaar) { gehKab(g, k, t, w); return; } const gl = .5 + .5 * Math.sin(t * 4); gloedOp(g, '#ffd27a', q.x, q.y - 2, 9, .25 + .3 * gl); for (const [dx, dy, r] of [[-4, 0, 2.6], [3, 1.5, 2.1], [1, -2.5, 1.7]]) { ell(g, q.x + dx, q.y + dy, r, r * .75); vul(g, '#d09a56', LIJN, .9); } }); },
  'land-jungle'(g, k, t, H, w) { if (k.klaar) { gehKab(g, k, t, w); return; } if (k.bel) gehZ(g, k.x, k.y - 14, t); if (t < k.tot) { const f = Math.min(1, (t - k.van) * 3, (k.tot - t) * 3); gehKnip(g, k.x, k.y + 1, 26, 60, () => gehB(g, 'kabouter', 'jungle', .55, k.x, k.y + (1 - f) * 34)); for (const d of [-9, 0, 9]) { g.save(); g.translate(k.x + d, k.y + 3); g.rotate(d * .05); ell(g, 0, -4, 3.4, 8); vul(g, d ? '#3f9a4a' : '#5ab858', LIJN, 1.2); g.restore(); } gehZ(g, k.x + 12, k.y - 28, t); } },
  'land-ijs'(g, k, t, H, w) { if (k.klaar) { gehKab(g, k, t, w); return; } const f = k.t / k.par.duur, s = f > .66 ? 'bijna' : f > .33 ? 'half' : 'vol'; gehB(g, 'ijsklomp', s, 0, k.x + (t - k.seinT < .4 ? Math.sin(t * 50) : 0), k.y); if (f > 0) for (let i = 0; i < 3; i++) { const q = (t * .8 + i / 3) % 1; g.globalAlpha = (1 - q) * .8; g.fillStyle = '#d6f4ff'; ell(g, k.x - 9 + i * 9, k.y - 14 + q * 14, 1.4, 2); g.fill(); g.globalAlpha = 1; } },
  'land-stad'(g, k, t, H, w) { const a = SOORT.zoom.zicht(k); if (a > 0) { g.save(); g.globalAlpha = a; gehB(g, 'kabouter', 'stad', k.klaar ? t : t * .3, k.x, k.y, 1, k.par.maat); if (!k.klaar) { rr(g, k.x - 1, k.y - 11 * k.par.maat * 2 + 1, 0, 0, 0); } g.restore(); } gehGlinster(g, k, t, a); },
  'land-vuur'(g, k, t, H, w) { if (k.klaar && k.klaarT > 0) { gehKab(g, k, t, w); return; } const ril = Math.sin(t * 34) * (t % 3 < 1.7 || t - k.seinT < 1 ? .9 : 0); gehSchaduw(g, k.x, k.y, 11); gehB(g, 'puntmuts', 'rust', 0, k.x + ril, k.y - 7, 1, 1.05); for (const [dx, m, kl, li] of [[-8, .8, '#4e424b', '#6a5b64'], [9, .72, '#4e424b', '#6a5b64'], [0, 1, '#5d4f59', '#80707a']]) { const x = k.x + dx, y = k.y + 1; poly(g, [x - 10 * m, y, x - 9 * m, y - 6 * m, x - 3 * m, y - 11 * m, x + 5 * m, y - 9 * m, x + 10 * m, y - 4 * m, x + 9 * m, y]); vul(g, kl, LIJN, 1.4); poly(g, [x - 8 * m, y - 6 * m, x - 3 * m, y - 10 * m, x + 4 * m, y - 8.4 * m, x - 1 * m, y - 5.4 * m]); g.fillStyle = li; g.fill(); } if (t % 3 < 1.7) for (const s of [-1, 1]) { g.strokeStyle = '#dff2ff'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(k.x + s * 13, k.y - 20); g.lineTo(k.x + s * 15, k.y - 17); g.lineTo(k.x + s * 13, k.y - 14); g.lineTo(k.x + s * 15, k.y - 11); g.stroke(); } },
  'groot-steen'(g, k, t) { gehSchaduw(g, k.x, k.y, 11); const w8 = k.klaar && gehHeeft('groot-steen') && k.eerste != null, s = t - k.seinT; gehB(g, 'mossteen', w8 ? 'wakker' : s < gehDuur('mossteen', 'oog') ? 'oog' : 'rust', w8 ? t - k.klaarT : s, k.x, k.y); g.lineCap = 'round'; for (const [dx, h] of [[-13, 7], [-10, 9], [12, 8], [14, 6]]) { const b = Math.sin(t * 1.9 + dx) * 2.4; g.strokeStyle = '#4c8a3a'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(k.x + dx, k.y + 1); g.quadraticCurveTo(k.x + dx + b * .4, k.y - h * .5, k.x + dx + b, k.y - h); g.stroke(); } },
  'groot-lied'(g, k, t, H, w) {
    if (k.deel == null) { k.punt.forEach((q, i) => { gehSchaduw(g, q.x, q.y, 4); const a = t - (k.gloei[i] ?? -9); if (a < .8) gloedOp(g, GEHKLOK[i], q.x + 3, q.y - 10, 13, (.8 - a)); gehB(g, 'klokbloem', GEHKLOKNAAM[i], Math.min(a, 9), q.x - 3, q.y, 1, .8); }); return; }
    const i = GEHKLOK.length - 1, n = ['rode', 'oranje', 'gele', 'witte', 'blauwe', 'paarse'].indexOf(k.d.kleur), o = t < k.tot || k.klaar, f = k.klaar ? 1 : o ? Math.sin(klem((t - k.van) / k.par.duur, 0, 1) * Math.PI) : 0; if (o || k.klaar) gehB(g, 'klokbloem', GEHKLOKNAAM[n], k.klaar ? Math.min(9, t - Math.max(k.klaarT, k.seinT)) : t - k.van, k.x + 2, k.y - 1 - Math.min(1, f * 2) * 7, 1, 1); gehStruik(g, k, t, w);
  },
  neem(g, k, t) { if (k.klaar) { const f = t - k.klaarT; if (f < .7) { g.save(); g.globalAlpha = 1 - f / .7; gehB(g, 'voorwerpen', k.par.voorwerp, 0, k.x, k.y - f * 40, 1, .8); g.restore(); } return; } if (k.par.neem.beeld === 'flessenpost') { ell(g, k.x, k.y + 2, 12, 4); g.fillStyle = 'rgba(8,50,80,.22)'; g.fill(); gehB(g, 'flessenpost', 'rust', t, k.x, k.y + 2, 1, .95); gehKringen(g, k.x, k.y + 3, 11, t); } else { gehSchaduw(g, k.x, k.y, 6); gehB(g, 'voorwerpen', k.par.voorwerp, t, k.x, k.y, 1, .62); } const s = t - k.seinT; if (s < 1.1) ster(g, k.x + 4, k.y - 12, Math.sin(s / 1.1 * Math.PI) * 7, '#ffffff'); }
};
function gehGlinster(g, k, t, a, kl) { if (k.klaar || a > .6) return; const s = (t + k.x * .03) % 11; if (s < 1) ster(g, k.x, k.y - 6, Math.sin(s * Math.PI) * 4.2, kl || '#fff6d0'); }      // van ver af alleen een korte glinstering
function gehHart(g, x, y, s, a) { g.lineCap = 'round'; for (const [kl, b] of [['rgba(60,44,60,.55)', 9], ['#d8ccd4', 6], ['#ffffff', 2]]) { g.globalAlpha = a; g.strokeStyle = kl; g.lineWidth = b * s / 24; g.beginPath(); g.moveTo(x, y + s * .8); g.bezierCurveTo(x - s * 1.5, y - s * .3, x - s * .7, y - s * 1.2, x, y - s * .4); g.bezierCurveTo(x + s * .7, y - s * 1.2, x + s * 1.5, y - s * .3, x, y + s * .8); g.stroke(); } g.globalAlpha = 1; }
function gehZwam(g, x, y, m) { rr(g, x - 3.6 * m, y - 9 * m, 7.2 * m, 10 * m, 3 * m); vul(g, '#f6ead0', LIJN, 1.3); g.beginPath(); g.moveTo(x - 10 * m, y - 8 * m); g.quadraticCurveTo(x, y - 26 * m, x + 10 * m, y - 8 * m); g.quadraticCurveTo(x, y - 5 * m, x - 10 * m, y - 8 * m); vul(g, '#d8483a', LIJN, 1.3); for (const [a, b] of [[-4, -12], [3, -11], [0, -16]]) { ell(g, x + a * m, y + b * m, 1.7 * m, 1.4 * m); vul(g, '#fff', null); } }
function gehPunten(g, k, t, H, kl) { k.punt.forEach((q, i) => { const aan = k.klaar ? t - k.klaarT < 5 : k.par.orde && k.par.orde.slice(0, k.nr).includes(i), a = t - ((k.gloei || [])[i] ?? -9), y = q.y; if (aan) { gloedOp(g, kl || GEHKLEUR[i], q.x, y, 17, .75); ell(g, q.x, y, 10, 10); g.strokeStyle = '#ffffff'; g.lineWidth = 1.8; g.stroke(); } else if (a < .7) gloedOp(g, kl || GEHKLEUR[i], q.x, y, 20, (.7 - a) * 1.4); }); }
function gehLeider(g, k, t, mot) {      // de vlinder of mot die de volgorde voordoet; tussendoor fladdert hij wat rond
  if (k.klaar) return; const O = k.par.orde.map(i => k.punt[i]), h = mot ? 34 : 10, d = 1.5; let x, y, z = h + 8, kijk = 1; const los = { x: O[0].x + 34 + Math.sin(t * .8) * 22, y: O[0].y + 6 + Math.cos(t * 1.1) * 12 };
  if (k.demo) { const s = k.demo.t / d, i = Math.min(O.length, Math.floor(s)), f = zachtF(klem((s - i) / .55, 0, 1)), van = i ? O[i - 1] : los, naar = O[i] || los; x = van.x + (naar.x - van.x) * f; y = van.y + (naar.y - van.y) * f; z = h + Math.sin(f * Math.PI) * 16; kijk = naar.x < van.x ? -1 : 1; if (f >= 1 && O[i]) gloedOp(g, '#ffffff', x, y - h, 12, .7); } else { x = los.x; y = los.y; kijk = Math.cos(t * .8) < 0 ? -1 : 1; if (k.wachten < 2 || k.nr) z = h + 5; }
  if (mot) gloedOp(g, '#ffe9a0', x, y - z, 9, .7); gehVlinder(g, x, y, z, t, kijk);
}
const zachtF = f => f * f * (3 - 2 * f);
function gehSpoorBeeld(g, k, t, f, weg) { if (weg && k.weg && t - k.weg.t < .7) weg(k.weg); if (k.klaar) { f(k.eind, k.par.aantal - 1, 9, true); return; } if (t >= k.van && t <= k.tot) f(k.punt[k.nr], k.nr, t - k.van, k.nr === k.par.aantal - 1); }
function gehLichtjes(g, k, t) { if (k.klaar) { if (t - k.klaarT < 60) { rr(g, k.x - 27, k.y - 25, 54, 17, 3); vul(g, '#c99a5e', LIJN, 1.6); g.font = LETTER(8); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2418'; g.fillText('Verdwaald?', k.x, k.y - 20); g.fillText('Wij ook.', k.x, k.y - 12.5); } return; } if (t < k.van || t > k.tot) return; const q = k.punt[k.nr], a = Math.min(1, (t - k.van) * 2, (k.tot - t) * 2); gloedOp(g, '#ffe9a0', q.x, q.y - 14, 15, a); g.globalAlpha = a; g.fillStyle = '#ffffff'; ell(g, q.x, q.y - 14, 2.4, 2.8); g.fill(); g.fillStyle = 'rgba(255,240,170,.35)'; ell(g, q.x, q.y, 6, 2.2); g.fill(); g.globalAlpha = 1; }
function gehLokdier(g, k, t, H, w) {
  if (k.klaar && t > k.klaarT - .2) return; const D = DIER[k.par.dier], n = k.par.dier; g.fillStyle = 'rgba(16,26,22,.24)'; ell(g, k.dx, k.dy + 1, D.s * 1.2, D.s * .42); g.fill(); dierBeeld(g, n, k.loopt ? 'loop' : 'rust', k.loopt ? leefLoop(n, 'loop', k.afst) : t, k.dx, k.dy, k.kijk);
  if (n === 'pinguin') { lijn(g, k.dx - 5, k.dy - 11, k.dx + 5, k.dy - 11, '#d8382c', 3.4); lijn(g, k.dx - 4 * k.kijk, k.dy - 11, k.dx - 7 * k.kijk, k.dy - 4, '#d8382c', 3); } if (n === 'kat-grijs') { lijn(g, k.dx + 5 * k.kijk, k.dy - 10, k.dx + 9 * k.kijk, k.dy - 8, '#3a8ae0', 2.6); ell(g, k.dx + 8 * k.kijk, k.dy - 7, 1.8, 1.8); vul(g, '#ffd24a', LIJN, .7); } if (n === 'eekhoorn') { ell(g, k.dx + 9 * k.kijk, k.dy - 8, 4.6, 5.4); vul(g, '#b8743a', LIJN, 1.2); ell(g, k.dx + 9 * k.kijk, k.dy - 11.6, 4.7, 2.4); vul(g, '#7a4c26', LIJN, 1); }
}
function gehWaterdier(g, k, t, naam, wak) {
  if (k.bel && !wak) for (let i = 0; i < 5; i++) { const f = (t * .9 + i * .23) % 1; g.globalAlpha = 1 - f; g.strokeStyle = '#ffffff'; g.lineWidth = 1.2; ell(g, k.x - 8 + i * 4, k.y - f * 7, 1.4 + f * 2.4, 1.2 + f * 2); g.stroke(); g.globalAlpha = 1; }
  const o = k.klaar || t < k.tot + .2; if (!o) return; const d = t - k.klaarT, op = k.klaar ? wak ? klem(d * 1.6, 0, 1) : d > 5 ? Math.max(0, 1 - (d - 5)) : 1 : Math.min(1, (t - k.van) * 1.7, (k.tot + .4 - t) * 2.4); if (op <= 0) return; const e = zachtF(klem(op, 0, 1)), y = k.y + 3;
  ell(g, k.x - 8, y, 26, 8); g.fillStyle = 'rgba(8,60,90,.28)'; g.fill(); gehKnip(g, k.x, y, 60, 110, () => gehB(g, naam, k.klaar && d > 0 ? d < 1.4 ? 'schrik' : 'kijk' : t - (k.van || 0) > 1 ? 'kijk' : 'op', k.klaar && d < 1.4 ? Math.max(0, d) : t, k.x - 4, y + 5 + (1 - e) * 46, 1, wak ? .82 : 1)); gehKringen(g, k.x - 6, y, 22, t);
}
function gehOgen(g, k, t, H) { const o = !k.klaar && t < k.tot && t >= k.van, q = SOORT.verstopt.plek(k); if (o) { const f = (t - k.van) / k.par.duur; gloedOp(g, '#0c0a18', q.x, q.y, 15, .85); gehB(g, 'ogen', 'knipper', f * gehDuur('ogen', 'knipper') * .999, q.x, q.y + 4, 1, .8); } }
function gehMuts(g, k, t, H, w) { if (k.klaar) { gehStruik(g, { ...k, van: -9, tot: -9 }, t, w); gehKab(g, { x: k.x + 15, y: k.y + 4, klaarT: k.klaarT }, t, w); return; } const o = t < k.tot; if (o) { const f = klem((t - k.van) / k.par.duur, 0, 1), op = Math.sin(Math.min(1, f * 4, (1 - f) * 4) * Math.PI / 2); gehB(g, 'puntmuts', 'tril', t - k.van, k.x + 3, k.y - 3 - op * 9, 1, .72); } gehStruik(g, k, t, w); }
function gehTekenaar(g, k, t, H) { const d = t - k.klaarT, x = k.x + 16, y = k.y + 1; rr(g, x - 6, y - 7, 12, 3, 1); vul(g, '#a8713c', LIJN, 1.1); for (const s of [-5, 5]) lijn(g, x + s, y - 4, x + s, y + 2, LIJN, 1.6); if (!k.klaar && t > k.tot) { if (k.bel) { G.deeltjes.length < 300 && Math.random() < .1 && G.deeltjes.push({ x: k.x + rnd(-6, 6), y: k.y - 4, vx: rnd(-8, 8), vy: -12, r: 1.4, kleur: '#d8c9a0', leven: .5, max: .5 }); } return; } const f = k.klaar ? 1 : klem(Math.min((t - k.van) * 2, (k.tot + .3 - t) * 2), 0, 1); g.save(); g.globalAlpha = f; gehSchaduw(g, k.x, k.y, 7); gehB(g, 'ontdekker', k.klaar && d > 0 && d < 1.2 ? 'schrik' : k.klaar ? 'rust' : 'teken', k.klaar && d < 1.2 ? Math.max(0, d) : t, k.x, k.y); g.restore(); if (k.klaar && d > 1.4 && d < 9) { const px = k.x - 17, py = k.y - 34; g.save(); g.translate(px, py); g.rotate(-.12); rr(g, -11, -13, 22, 26, 1.5); vul(g, '#fff6e2', LIJN, 1.3); ell(g, 0, -1, 6.4, 7.4); vul(g, null, '#4a3a5a', 1.2); ell(g, 0, 1.4, 3.9, 4.2); vul(g, '#f0a078', '#4a3a5a', 1.1); for (const s of [-1, 1]) { ell(g, s * 3.2, -4, .9, 1.2); vul(g, '#4a3a5a', null); } g.restore(); } }
function geheimObjecten(g, w, t0, uit) {
  const H = w.geh || gehMaak(w), t = H.t;
  for (const k of H.lijst) { const f = k.neem ? TEKEN.neem : TEKEN[k.id]; if (!f) continue; const y = k.s === 'lokken' && !k.klaar ? k.dy : k.s === 'spoor' ? (k.klaar ? k.eind : k.punt[k.nr]).y : k.id === 'g32' && !k.klaar && k.loopVan ? SOORT.spreuk.loper(k, H).y : k.b && !k.grond ? k.b.y + (k.s === 'volgorde' || k.s === 'echo' ? 6 : 2) : k.y; uit.push({ y, f: () => f(g, k, t, H, w) }); }
  for (const k of H.lijst) if (k.id === 'g23') k.punt.forEach((q, i) => uit.push({ y: q.y, f: () => { const aan = k.klaar || k.par.orde.slice(0, k.nr).includes(i); gehSchaduw(g, q.x, q.y, 5); gehB(g, 'lantaarn', aan ? 'aan' : 'uit', aan ? t : 0, q.x, q.y, 1, .95); if (aan) { gloedOp(g, '#ffcf5a', q.x, q.y - 26, 22, .5); g.fillStyle = 'rgba(255,220,120,.18)'; ell(g, q.x, q.y, 24, 9); g.fill(); } } }));
  for (const d of H.decor) uit.push({ y: d.y, f: () => { const s = t - d.t0 < .3 ? Math.sin(t * 60) : 0; if (d.s === 'struik') { gehStruik(g, { x: d.x, y: d.y, ritsel: d.t0 }, t, w); return; } if (d.s !== 'zwam') gehSchaduw(g, d.x, d.y, 10); if (d.s === 'steen') gehB(g, 'mossteen', 'gewoon', 0, d.x + s, d.y, 1, .95); else if (d.s === 'ton') gehB(g, 'ton', 'rust', 0, d.x + s, d.y); else if (d.s === 'pop') gehB(g, 'sneeuwpop', 'rust', 0, d.x + s, d.y); else if (d.s === 'beeld') gehB(g, 'beeldje', 'achter', 0, d.x + s, d.y); else for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; gehZwam(g, d.x + Math.cos(a) * 15 + s, d.y + Math.sin(a) * 6.5, .42 + (i % 3) * .08); } } });
  for (const a of H.acteurs) { if (t < a.t0) continue; let x = a.x, y = a.y, z = a.z || 0, s = t - a.t0, q = 1; if (a.naar) { q = klem(s / a.naar[2], 0, 1); x += (a.naar[0] - a.x) * q; y += (a.naar[1] - a.y) * q; } if (a.vx) x += a.vx * s; if (a.vy) y += a.vy * s; if (a.vz) z += a.vz * s; if (a.hop) z += Math.abs(Math.sin(s * a.hop[1])) * a.hop[0];
    uit.push({ y: a.boven ? 2000 : y + (a.diep || 0), f: () => { const alfa = (a.alfa ?? 1) * Math.min(1, s * 6 + .05) * Math.min(1, (a.duur - s) * 2.5); if (alfa <= 0) return; g.save(); g.globalAlpha = alfa; if (a.f) a.f(g, x, y - z, s, a); else { if (!a.geen) gehSchaduw(g, x, y, 7 * a.maat); g.globalAlpha = alfa; tekenSprite(g, a.n, a.naar && q < 1 && a.loop ? a.loop : a.a || 'rust', s + (a.fase || 0), x, y - z, a.kijk, a.maat); } g.restore(); } }); }
  const h = G.held; if (h && !h.dood && H.lijst.some(k => k.id === 'g43' && (k.was || k.klaar && t > k.klaarT + 1.4))) uit.push({ y: h.y + .5, f: () => gehKroon(g, h.x + 1, h.y - h.d.hoog * 1.02, .95, .22) });
}
function geheimOnder(g, w) {      // plat op de grond: de schaduw van een walvis, de stofring om de held
  const H = w.geh; if (!H) return; const v = H.walvis, t = H.t;
  if (v) { const k = v.v < 0 ? -1 : 1, s = 1 + .03 * Math.sin(t * 1.1), st = Math.sin(t * 1.6) * 7; g.save(); g.translate(v.x, v.y); g.scale(k * s, s); g.fillStyle = 'rgba(12,24,52,.2)'; g.beginPath(); g.moveTo(108, 2); g.bezierCurveTo(96, -34, 20, -40, -40, -18); g.quadraticCurveTo(-84, -7, -112, -4 + st * .3); g.quadraticCurveTo(-128, -26 + st, -150, -30 + st); g.quadraticCurveTo(-142, -8 + st, -130, 0 + st * .6); g.quadraticCurveTo(-142, 14 + st, -148, 32 + st); g.quadraticCurveTo(-124, 26 + st, -110, 7 + st * .3); g.quadraticCurveTo(-60, 22, -18, 27); g.quadraticCurveTo(-26, 48, -44, 58); g.quadraticCurveTo(-4, 54, 18, 30); g.bezierCurveTo(70, 34, 104, 26, 108, 2); g.fill(); g.restore(); }
  const h = G.held; if (h) for (const k of H.lijst) if (k.s === 'held' && !k.klaar && k.t > k.par.duur / 3 && (k.par.held === 'elk' || k.par.held === h.id)) { const f = klem((k.t - k.par.duur / 3) / (k.par.duur * .667), 0, 1); g.lineCap = 'round'; for (const [kl, b, u] of [['rgba(70,50,20,.35)', 6, 1], ['#f3e2b0', 3.4, f]]) { g.strokeStyle = kl; g.lineWidth = b; g.beginPath(); g.ellipse(h.x, h.y + 1, 25, 11, 0, -Math.PI / 2, -Math.PI / 2 + TAU * u); g.stroke(); } }
}
function geheimBoven(g, w) {      // boven alles: noorderlicht, walvis, ringen, tekens en tekstballonnen
  const H = w.geh; if (!H) return; const t = H.t;
  for (const k of H.lijst) if (k.id === 'g34') { const d = k.demo, i = d ? Math.floor(d.t / 1.15) : -1; if (d && i < 4) { const c = k.par.orde[i], f = Math.sin(klem(d.t / 1.15 - i, 0, 1) * Math.PI); gehNoorder(g, t, GEHKLEUR[c], f * .85, 0); for (const s of [-1, 0, 1]) gehVorm(g, c, W / 2 + s * 150, 112 + Math.abs(s) * 10, 11 * f + 1, GEHKLEUR[c], f); } else { const s = k.klaar ? t - k.klaarT : 99, u = (k.was || k.klaar) && H.golfT != null ? t - H.golfT : 99; if (s < 8) GEHKLEUR.forEach((kl, j) => gehNoorder(g, t + j, kl, .5 * Math.sin(klem(s / 8, 0, 1) * Math.PI), 120 + j * 46)); else if (u < 6) GEHKLEUR.forEach((kl, j) => gehNoorder(g, t + j, kl, .3 * Math.sin(u / 6 * Math.PI), j * 14)); } }
  const v = H.walvis; if (v && v.echt) { const y = v.y - 96 + Math.sin(t * .8) * 6; tekenSprite(g, 'geh-wolkenwalvis', v.zing ? 'zing' : 'zwem', t, v.x, y + 34, v.v < 0 ? -1 : 1, 1.05); if (v.regen) for (let i = 0; i < 6; i++) { const f = (t * .8 + i / 6) % 1; g.globalAlpha = (1 - f) * .7; ell(g, v.x - 30 + i * 12, y + 20 + f * 60, 1.5, 3); g.fillStyle = '#ffe27a'; g.fill(); } g.globalAlpha = 1; }
  for (const r of H.ringen) { const f = klem((t - r.t0) / r.d, 0, 1); g.globalAlpha = 1 - f; const R = r.r * (.25 + .75 * f); g.strokeStyle = 'rgba(20,28,56,.55)'; g.lineWidth = r.dik + 2; ell(g, r.x, r.y, R, R * .8); g.stroke(); g.strokeStyle = r.kleur; g.lineWidth = r.dik; g.stroke(); } g.globalAlpha = 1;
  for (const q of H.tekens) { const s = t - q.t0, f = s / .8; if (q.soort === 'goed') { for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * .8, l = 10 + f * 24; ster(g, q.x + Math.cos(a) * l, q.y + Math.sin(a) * l, Math.sin(Math.min(1, f * 1.15) * Math.PI) * 6.5, '#ffe27a'); } } else if (q.soort === 'fout') { const d = Math.sin(s * 40) * 2 * (1 - f); g.globalAlpha = 1 - f; for (const [kl, b] of [['#1b2440', 6], ['#b9b9c0', 3]]) { lijn(g, q.x - 6 + d, q.y - 6, q.x + 6 + d, q.y + 6, kl, b); lijn(g, q.x + 6 + d, q.y - 6, q.x - 6 + d, q.y + 6, kl, b); } g.globalAlpha = 1; } else { g.globalAlpha = (1 - f) * .8; g.strokeStyle = '#ffffff'; g.lineWidth = 2; ell(g, q.x, q.y, 5 + f * 12, 3 + f * 6); g.stroke(); g.globalAlpha = 1; } }
  const z = 1 / Math.min(1.6, G.cam.z) * (G.cam.z > 1.6 ? 1.6 / G.cam.z : 1); for (const b of H.ballon) { const s = t - b.t0; if (s < 0) continue; const a = Math.min(1, s * 6, (b.d - s) * 4); g.save(); g.translate(b.x, b.y - 4 * z); g.scale(z, z); g.globalAlpha = klem(a, 0, 1); g.font = LETTER(16, 700); const br = g.measureText(b.txt).width + 20, x = klem(-br / 2, (ZICHT.l / G.cam.z + G.cam.x + 6 - b.x) / z, Math.max((ZICHT.l / G.cam.z + G.cam.x + 6 - b.x) / z, (ZICHT.r / G.cam.z + G.cam.x - 6 - b.x) / z - br)); poly(g, [-5, -3, 5, -3, 0, 5]); g.fillStyle = '#fff9ea'; g.fill(); g.strokeStyle = DELFTS; g.lineWidth = 2; g.stroke(); rr(g, x, -29, br, 27, 9); g.fillStyle = '#fff9ea'; g.fill(); g.stroke(); poly(g, [-4, -4, 4, -4, 0, 3]); g.fillStyle = '#fff9ea'; g.fill(); g.fillStyle = INKT; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(b.txt, x + br / 2, -15); g.restore(); }
  if (G.resultaat && !H.na) { H.na = true; if (G.modus === 'veldtocht' && G.resultaat.gewonnen && H.lijst.some(k => k.deel == null && !k.neem && k.id !== 'groot-lied' && !gehHeeft(k.id))) { G.resultaat.regels.push('Er keek iemand naar je.'); if (typeof document !== 'undefined' && $('u-regels')) $('u-regels').textContent = G.resultaat.regels.join(' '); } }
}
function gehNoorder(g, t, kl, a, dy) { if (a <= 0) return; g.save(); g.lineCap = 'butt'; for (let i = 0; i < 26; i++) { const x = ZICHT.l + (ZICHT.r - ZICHT.l) * i / 25, y = 62 + dy + Math.sin(i * .5 + t * .9) * 16; g.globalAlpha = a * (.35 + .25 * Math.sin(i * 1.3 + t * 1.7)); g.drawImage(gloedBeeld(kl), x - 30, y - 34, 60, 110); } g.restore(); }

/* ---------- het grapje bij elke vondst ---------- */
const gehHap = (H, k, txt, dy, duur, na) => gehZeg(H, k.x, k.y - (dy || 34), txt, duur || 3, { na });
const gehKleurig = ['#ffd24a', '#ff9ad6', '#8ac4ff', '#7dff9a', '#ffffff'];
const GRAP = {
  g01(k, H) { gehHap(H, k, 'Eindelijk pauze.', 42, 3, .7); muntjes(k.x + 6, k.y - 20, 6); },
  g02(k, H) { gehActeur(H, { x: k.x, y: k.y, z: 6, duur: 1.6, geen: true, boven: true, naar: [k.x + 8, k.y + 40, 1.1], f: (g, x, y) => { ell(g, x, y, 2.6, 2.6); vul(g, '#ffd24a', LIJN, .9); } }); gehHap(H, k, 'Gezondheid!', 12, 2.2, .2); piep(1400, .06, 'triangle', .03, 1700); },
  g03(k, H) { for (let i = 0; i < 26; i++) gehActeur(H, { n: 'leven-vlinder', a: ['wit', 'oranje', 'blauw'][i % 3], x: k.x + rnd(-40, 40), y: k.y + rnd(0, 20), vx: rnd(-34, 34), vz: rnd(26, 62), kijk: i % 2 ? 1 : -1, maat: 1.15, duur: rnd(3, 4.6), na: i * .05, fase: i * .13, geen: true, boven: true }); for (const q of k.punt) gehRing(H, q.x, q.y, 26, '#9ff0ff', 1.4, 3); piep(523, 1.2, 'sine', .04, 1046); },
  g04(k, H) { gehHap(H, k, 'Goud. En nu rust, graag.', 38, 3, .5); muntjes(k.x, k.y - 14, 4); },
  g05(k, H) { const w = G.wereld; gehDier(H, 'schaap', { a: 'rust', loop: 'loop', x: k.dx, y: k.dy, naar: [k.x, k.y, .7], kijk: k.x < k.dx ? -1 : 1, duur: 1 }); gehNa(H, 1.1, () => { gehVonk(k.x, k.y - 10, ['#ffe27a', '#ffffff'], 18); gehGoudschaap(w, k); const b = w.beesten.find(q => q.gehuisd); if (b) { b.dx = b.hx; b.dy = b.hy; b.x = k.x; b.y = k.y; } gehHap(H, k, 'Mèèh!', 30, 2.4); }); },
  g06(k, H) { gehActeur(H, { x: k.x + 14, y: k.y, duur: 4.4, geen: true, boven: true, f: (g, x, y, s) => { const f = klem(s / 1.1, 0, 1); ['#ff5a5a', '#ff9a3a', '#ffe04a', '#5ad06a', '#4a9aff', '#a86ae0'].forEach((kl, i) => { g.strokeStyle = kl; g.lineWidth = 3.4; g.beginPath(); g.arc(x + 44, y - 26, 44 - i * 3.3, Math.PI, Math.PI + Math.PI * f); g.stroke(); }); } }); gehHap(H, k, 'Hatsjoe! O. Iemand.', 74, 3, .5); },
  g07(k, H) { gehHap(H, k, 'Geeuw. Ik ga eens verliggen.', 66, 2.6, .3); gehNa(H, 1.7, () => { for (let i = 0; i < 16; i++) G.deeltjes.push({ soort: 'plons', x: k.x + rnd(-28, 28), y: k.y + 5, vx: rnd(-40, 40), vy: rnd(-110, -50), r: 2, kleur: '#d6f0ff', leven: rnd(.4, .7), max: .7 }); piep(180, .5, 'sine', .06, 70); }); },
  g08(k, H) { const L = G.wereld.boten.slice(0, 3), P = L.length ? L : [{ x: k.x - 60, y: k.y + 30 }, { x: k.x + 50, y: k.y + 34 }]; P.forEach((b, i) => gehNa(H, .3 + i * .5, () => { gehZeg(H, b.x, b.y - 34, 'Toet!', 1.4); gehRing(H, b.x, b.y - 10, 40, '#ffffff', .8, 4); piep(180 + i * 30, .6, 'sawtooth', .04, 176 + i * 30); })); gehNa(H, 4.2, () => { gehZeg(H, k.x, k.y - 26, 'Toet? O. Te laat.', 2.2); piep(150, .7, 'sawtooth', .04, 140); }); },
  g09(k, H) { const y = klem(k.y - 20, 86, 480), l = k.x > 480 ? -1 : 1; gehActeur(H, { n: 'leven-zeilboot', a: 'zij', x: k.x + l * 60, y, vx: l * 34, alfa: .55, kijk: l, duur: 7, geen: true, boven: true }); gehNa(H, .8, () => gehZeg(H, k.x + l * 90, y - 66, 'Ahoy! Eindelijk naar huis.', 3)); piep(196, 1, 'sine', .05, 294); },
  g10(k, H) { for (let i = 0; i < 3; i++) gehActeur(H, { n: 'geh-kistje', a: 'open', x: k.x + 17 + i * 13 - (i ? i * 2 : 0), y: k.y + 3 + i * 3, maat: [.7, .48, .3][i], na: .5 + i * .55, duur: 6 - i * .55 }); gehHap(H, k, 'Een kist. En nog een. En nog een.', 32, 3, .6); gehNa(H, 2.3, () => gehVonk(k.x + 41, k.y, ['#ffffff', '#ffd6f0'], 10)); },
  g11(k, H) { gehHap(H, k, 'Mag het licht uit?', 26, 3, .5); },
  g12(k, H) { for (let i = 0; i < 6; i++) gehActeur(H, { n: 'soldaat-0', a: 'rust', x: k.x - 40 + i * 16, y: k.y + 6 + (i % 2) * 7, maat: .62, duur: 3.4 + i * .05, na: i * .08, hop: [i % 2 ? 3 : 2, 5] }); gehHap(H, k, 'Kasteelheer! Wij staan... o jee.', 40, 2.8, .4); gehNa(H, 3, () => { gehRing(H, k.x, k.y + 8, 70, '#bfe9ff', .9, 7); for (let i = 0; i < 26; i++) G.deeltjes.push({ x: k.x + rnd(-46, 46), y: k.y + rnd(-10, 12), vx: rnd(-50, 50), vy: rnd(-80, -20), r: rnd(1.5, 3), kleur: i % 3 ? '#ecd296' : '#d6f0ff', leven: rnd(.5, 1), max: 1 }); gehZeg(H, k.x, k.y - 26, 'Hihihi', 1.6); }); },
  g13(k, H) { gehDier(H, 'eekhoorn', { x: k.x - 14, y: k.y + 3, duur: 6, hop: [5, 3] }); gehHap(H, k, 'Eén noot, drie goud. Afblijven.', 30, 3, .4); },
  g14(k, H) { gehActeur(H, { n: 'leven-trol', a: 'moe', x: k.x, y: k.y + 34, naar: [k.x + 6, k.y + 46, 1], maat: .62, duur: 6 }); gehActeur(H, { x: k.x + 6, y: k.y + 46.5, na: 1, duur: 5, geen: true, f: (g, x, y, s) => { for (const [dx, dy, r] of [[-5, 0, 3.4], [0, -2, 4], [5, 0, 3.2], [1, 2, 3]]) { ell(g, x + dx, y - 25 + dy, r, r * .85); vul(g, '#ffffff', '#9fc0e0', .8); } } }); gehZeg(H, k.x + 6, k.y + 6, 'Ik was nog niet klaar met douchen!', 3.2, { na: 1 }); },
  g15(k, H) { const w = G.wereld, m = w.mistbank; w.mistbank = m * .12; gehNa(H, 9, () => { w.mistbank = m; }); gehVonk(k.x, k.y - 16, ['#ffe9a0', '#ffffff'], 16); piep(440, 1.1, 'sine', .05, 660); },
  g16(k, H) { gehHap(H, k, 'Je bent laat. Het eten is koud.', 74, 3.2, .4); gehVonk(k.x, k.y - 30, ['#ffd24a', '#fff2c0'], 24); [523, 659, 784].forEach((f, i) => gehNa(H, i * .3, () => piep(f, .9, 'sine', .04))); },
  g17(k, H) { gehDier(H, 'eekhoorn', { loop: 'loop', x: k.x, y: k.y, naar: [k.x + 6, k.y - 46, 1.1], duur: 1.4, geen: true, boven: true }); for (let i = 0; i < 16; i++) gehActeur(H, { x: k.x + rnd(-46, 46), y: k.y + rnd(-4, 22), z: 90, vz: -88, duur: 1.02, na: 1.3 + i * .11, geen: true, boven: true, f: (g, x, y) => { ell(g, x, y, 2.8, 3.4); vul(g, i === 9 ? '#ffd24a' : '#b8743a', LIJN, 1); ell(g, x, y - 2, 2.9, 1.5); vul(g, i === 9 ? '#e0a020' : '#7a4c26', LIJN, .8); } }); gehHap(H, k, 'Opgepast daar beneden!', 62, 2.6, 1.2); },
  g18(k, H) { gehHap(H, k, 'Precies zo bedoeld.', 14, 2.6, 1.2); piep(330, .5, 'sine', .05, 700); },
  g19(k, H) { const n = 9; for (let i = 0; i < n; i++) gehActeur(H, { n: i % 3 ? 'soldaat-0' : 'soldaat-1', x: k.x, y: k.y, duur: 6.4, geen: true, diep: Math.sin(i / n * TAU) * 14, f: (g, x, y, s, a) => { const h = s * 1.1 + i / n * TAU, px = x + Math.cos(h) * 42, py = y + 8 + Math.sin(h) * 17; if (i === 4 && s > 3) { const v = s - 3; if (v > 1) { if (v < 1.4) gehRing(H, x, y - 6, 20, '#bfe6ff', .5, 3); return; } tekenSprite(g, a.n, 'rust', s, px + (x - px) * v, py - 8 + (y - py) * v - Math.sin(v * Math.PI) * 26, 1, .9 * (1 - v * .5)); return; } gehSchaduw(g, px, py, 6); tekenSprite(g, a.n, 'loop', s, px, py - Math.abs(Math.sin(s * 6 + i)) * 4, Math.sin(h) > 0 ? -1 : 1, .95); } }); [392, 494, 587, 494, 392, 494, 587, 784].forEach((f, i) => gehNa(H, i * .32, () => { piep(f, .24, 'triangle', .05); gehZeg(H, k.x + (i % 2 ? 34 : -34), k.y - 40, i % 2 ? 'La' : 'Tra', .5); })); gehNa(H, 4.1, () => { gehZeg(H, k.x, k.y - 26, 'Plons.', 2); piep(240, .2, 'sine', .06, 110); }); },
  g20(k, H) { gehHap(H, k, 'Zestig goud. Je hebt hier niets gezien.', 36, 3.2, .4); muntjes(k.x, k.y - 8, 8); },
  g21(k, H) { [587, 392, 587, 587, 392, 494, 587, 784, 740].forEach((f, i) => gehNa(H, i * .3, () => { piep(f, .4, 'triangle', .05); gehRing(H, k.punt[0].x, k.punt[0].y, 18 + i * 2, '#ffe9a0', .5, 3); })); gehZeg(H, k.punt[0].x, k.punt[0].y - 26, 'Kukele... kuuu? Kuu.', 3, { na: 1.8 }); },
  g22(k, H) { [330, 392, 330, 440, 392].forEach((f, i) => gehNa(H, .4 + i * .22, () => { piep(f, .2, 'square', .03); gehZeg(H, k.x + (i % 2 ? 16 : -16), k.y - 30 - i * 3, ['Hé!', 'Ho!', 'Klink!', 'Proost!', 'Ssst.'][i], .7); })); gehNa(H, 1.9, () => { const q = dichtstOpPad(k.x, k.y); for (const o of [-14, 0, 14]) G.soldaten.push({ tijdelijk: true, x: k.x, y: k.y, hx: q.x + o, hy: q.y + rnd(-5, 5), hp: 90, max: 90, schade: [4, 10], m: 1, pantser: 0, dood: false, doel: null, cd: 0, ttl: 20, fase: Math.random() * 6, kijk: 1, rang: 0, moed: 20 }); gehHap(H, k, 'Voor de dijk! En voor dit kussen!', 34, 3); }); },
  g23(k, H) { for (const q of k.punt) { gehRing(H, q.x, q.y - 26, 36, '#ffd24a', 1, 4); gehVonk(q.x, q.y - 26, '#ffe9a0', 5); } gehZeg(H, k.punt[2].x, k.punt[2].y - 62, 'Daar zijn mijn sleutels!', 3, { na: .7 }); },
  g24(k, H) { gehHap(H, k, 'Bedankt! Ik heb niets gestolen!', 44, 2.4, .2); piep(300, .4, 'square', .04, 700); },
  g25(k, H) { gehZeg(H, k.x, k.y - 58, 'Goed getroffen, al zeg ik het zelf.', 3.2, { na: 1.5 }); },
  g26(k, H) { const b = k.b || { x: k.x - 44, y: k.y }; [[1.3, 0], [2.5, 1], [3.7, 0]].forEach(([s, w]) => gehNa(H, s, () => { if (w) gehZeg(H, b.x, b.y - 58, 'Hatsjie!', 1.1); else { k.nies = H.t; gehZeg(H, k.x, k.y - 46, s > 3 ? 'Gezondheid!' : 'Hatsjie!', 1.4); } gehVonk(w ? b.x : k.x, (w ? b.y : k.y) - 34, ['#ffd0f0', '#d8b0ff'], 8); piep(700, .2, 'triangle', .04, 300); })); },
  g27(k, H) { k.punt.forEach((q, i) => { piep([262, 220, 165, 131][i], [3, 1.4, 1.2, 1][i], 'triangle', .05); gehRing(H, q.x, q.y, 34, '#ffd27a', [3, 1.4, 1.2, 1][i], 4); }); gehZeg(H, k.punt[0].x, k.punt[0].y - 24, 'Oeoeoeoemmmm...', 3, { na: .3 }); },
  g28(k, H) { gehHap(H, k, 'Hatsjie!', 12, 1.1); gehVonk(k.x, k.y, ['#d8d0c0', '#ffffff'], 10); piep(110, .5, 'sawtooth', .05, 60); gehNa(H, 1.1, () => gehZeg(H, k.x + 13, k.y + 4, 'Dat doe ik altijd zo.', 2.6)); },
  g29(k, H) { G.schud = Math.max(G.schud, .25); for (let i = 0; i < 14; i++) G.deeltjes.push({ x: k.x + rnd(-16, 16), y: k.y - rnd(0, 26), vx: rnd(-40, 40), vy: rnd(-40, 10), r: rnd(2, 4), kleur: '#cbbf9e', leven: .8, max: .8 }); piep(70, .9, 'sawtooth', .06, 45); gehHap(H, k, 'Doe dicht, het tocht.', 40, 3, .9); },
  g30(k, H) { for (let i = 0; i < 9; i++) gehNa(H, i * .28, () => { gehZeg(H, k.x + Math.cos(i * 2.4) * (40 + i * 9), k.y - 10 + Math.sin(i * 2.4) * (26 + i * 5), 'Kwaak', .8); piep(i % 2 ? 180 : 240, .1, 'square', .03, 130); }); gehDier(H, 'kaaiman', { a: 'loop', x: k.x + 52, y: k.y + 30, duur: 4, kijk: -1 }); },
  g31(k, H) { gehHap(H, k, 'O, lekker warm hier. O.', 38, 2, .1); gehNa(H, 2.2, () => gehHap(H, k, 'Geen spijt.', 20, 2.6)); },
  g32(k, H) { gehHap(H, k, 'Dit telt niet.', 40, 3, .3); },
  g33(k, H) { for (let i = 0; i < 11; i++) gehDier(H, 'pinguin', { a: 'glij', x: k.x, y: k.y, vx: (i % 2 ? 1 : -1) * rnd(20, 44), vy: rnd(10, 26), kijk: i % 2 ? 1 : -1, na: .7 + i * .16, duur: 2.6 }); gehNa(H, .7, () => { gehZeg(H, k.x, k.y - 34, 'Joehoeoe!', 2.4); piep(500, .8, 'sine', .05, 1500); }); },
  g34(k, H) { for (const q of k.punt) gehRing(H, q.x, q.y, 30, '#ffffff', 1.4, 3); for (const t of G.torens) gehVonk(t.plek.x, t.plek.y - 34, GEHKLEUR, 6); [523, 784, 659, 392].forEach((f, i) => gehNa(H, i * .35, () => piep(f, 1.2, 'sine', .04))); },
  g35(k, H) { gehDier(H, 'ijsbeer', { a: 'rust', x: k.x, y: k.y, duur: 14, maat: 1.05 }); gehActeur(H, { x: k.x + 6, y: k.y + .5, duur: 14, geen: true, f: (g, x, y, s) => { gehZ(g, x + 10, y - 24, s); for (const d of [-13, -4, 5]) { rr(g, x + d - 3, y - 5, 7, 6, 2); vul(g, '#c8503a', LIJN, 1.1); } } }); gehHap(H, k, 'Laarzen aan. Vandaar.', 44, 3, .8); },
  g36(k, H) { G.schud = Math.max(G.schud, .15); for (let i = 0; i < 18; i++) G.deeltjes.push({ soort: 'plons', x: k.x + rnd(-18, 18), y: k.y, vx: rnd(-50, 50), vy: rnd(-130, -50), r: 2.2, kleur: i % 2 ? '#ffffff' : '#bfe6ff', leven: rnd(.5, .9), max: .9 }); piep(900, .2, 'square', .04, 200); gehHap(H, k, 'Jij! Ik heb je gemist.', 66, 3, .8); },
  g37(k, H) { gehHap(H, k, 'Ik benoem jou tot ridder.', 32, 2.4, .7); gehNa(H, 3.2, () => gehHap(H, k, 'Dit eet ik even op. Bewijs.', 30, 2.6)); },
  g38(k, H) { gehHap(H, k, 'Goed genoeg.', 34, 2.4, .2); gehDier(H, 'kraai', { a: 'vlieg', x: k.x + 26, y: k.y - 24, vx: 46, vz: 20, duur: 3.4, na: 1, geen: true, boven: true }); gehActeur(H, { x: k.x + 26, y: k.y - 18, vx: 46, vz: 20, duur: 3.4, na: 1, geen: true, boven: true, f: (g, x, y) => { ell(g, x + 6, y + 4, 2.4, 2.4); vul(g, '#ffd24a', LIJN, .9); } }); },
  g39(k, H) { const y = k.b ? k.b.y - k.b.r * .62 : k.y - 30; for (let i = 0; i < 4; i++) gehNa(H, i * .22, () => { piep(i % 2 ? 900 : 700, .08, 'square', .04, 500); gehVonk(k.x, y, '#ffb03a', 5); }); gehZeg(H, k.x - 46, k.y - 20, 'Van mij!', 2, { na: 1 }); gehZeg(H, k.x + 46, k.y - 26, 'Van mij!', 2, { na: 1.4 }); },
  g40(k, H) { gehHap(H, k, 'Eindelijk iemand die luistert.', 20, 3.2, .5); },
  g41(k, H) { gehDier(H, 'kat-grijs', { a: 'rust', loop: 'loop', x: k.dx, y: k.dy, naar: [k.x, k.y - 8, .9], kijk: k.x < k.dx ? -1 : 1, duur: 1.1 }); for (const s of [-1, 1]) gehActeur(H, { n: 'soldaat-1', a: 'rust', x: k.x + s * 24, y: k.y + 3, kijk: -s, duur: 5, na: .4, hop: [4, 4] }); gehHap(H, k, 'Majesteit!', 36, 2, 1.1); },
  g42(k, H) { gehHap(H, k, 'Driehonderd jaar, en jij vraagt het. Dank je.', 40, 3.6, .3); },
  g43(k, H) { const b = k.b || k, h = G.held; [523, 523, 523, 784, 659, 784].forEach((f, i) => gehNa(H, i * .17, () => piep(f, .2, 'sawtooth', .035))); if (h) gehActeur(H, { x: b.x, y: h.y, z: h.y - (b.y - b.r * .5), naar: [h.x, h.y, 1.3], vz: -(h.y - (b.y - b.r * .5) - 30) / 1.3, duur: 1.35, geen: true, boven: true, f: (g, x, y, s) => gehKroon(g, x, y, 1, s * 9) }); gehZeg(H, b.x, b.y - b.r * .72, 'Vangen!', 1.6, { na: .2 }); gehNa(H, 1.8, () => { if (G.held) gehZeg(H, G.held.x, G.held.y - 52, 'Past net niet.', 2.6); }); },
  g44(k, H) { for (let i = 0; i < 4; i++) gehDier(H, 'salamander', { a: 'loop', x: k.x + 20, y: k.y + 26, vx: (i - 1.5) * 13, vy: 7 + i * 2, kijk: i < 2 ? -1 : 1, maat: i ? .62 : 1.05, na: i * .35, duur: 5 }); gehZeg(H, k.x + 20, k.y - 4, 'Voeten vegen!', 2.8, { na: .5 }); },
  g45(k, H) { G.schud = Math.max(G.schud, .3); piep(70, 1, 'sawtooth', .06, 42); gehZeg(H, k.x, k.y - 34, 'Neef! Hallo.', 2.4, { na: .8 }); gehNa(H, 3.6, () => gehZeg(H, k.x, k.y - 34, '...hallo.', 2.6)); },
  g46(k, H) { gehHap(H, k, 'Bleh!', 16, 2, .1); piep(300, .4, 'square', .04, 140); },
  g47(k, H) { const q = k.punt[1], ding = [(g, x, y, s) => { g.translate(x, y); g.rotate(s * 5); ell(g, 0, 0, 8, 6.4); vul(g, '#4c5466', LIJN, 1.5); rr(g, -8, -6, 16, 4, 2); vul(g, '#6a7488', LIJN, 1.2); }, (g, x, y, s) => { g.translate(x, y); g.rotate(-s * 6); rr(g, -4, -8, 7, 11, 2); vul(g, '#8a4a26', LIJN, 1.3); rr(g, -4, 1, 13, 5.4, 2.6); vul(g, '#8a4a26', LIJN, 1.3); }]; ding.forEach((f, i) => gehActeur(H, { x: q.x + i * 10, y: q.y + 30, z: 34, duur: 2.4, na: .1 + i * .25, geen: true, boven: true, f: (g, x, y, s, a) => { const h = 150 * s - 118 * s * s; f(g, x + (i ? 1 : -1) * s * 18, y - h, s); } })); for (const p of k.punt) { gehRing(H, p.x, p.y, 40, '#ffffff', 1, 5); piep(262 + k.punt.indexOf(p) * 66, 1.2, 'sine', .04); } muntjes(q.x, q.y - 30, 14); gehVonk(q.x, q.y - 20, ['#ffffff', '#ffe27a'], 16); },
  g48(k, H) { gehNa(H, .5, () => { gehVonk(k.x, k.y - 10, ['#fff6e2', '#ff9a3a'], 12); piep(1200, .1, 'square', .04, 1600); }); gehHap(H, k, 'Mama?', 48, 3, 1.4); gehNa(H, 2.6, () => { gehVonk(k.x + 12, k.y - 26, ['#ff8a2a', '#ffe27a'], 9); piep(600, .2, 'sawtooth', .03, 200); }); },
  g49(k, H) { const v = G.wereld.vulkaan; if (v) v.gloed = 2.4; gehHap(H, k, 'Burp. Pardon.', 26, 3, .8); piep(80, .5, 'sawtooth', .07, 48); muntjes(k.x, k.y - 10, 18); },
  g50(k, H) { const b = k.b || k; for (let i = 0; i < 8; i++) gehNa(H, i * .3, () => gehVonk(b.x + rnd(-60, 60), b.y - rnd(0, 60), GEHKLOK, 6)); gehActeur(H, { x: b.x, y: b.y - 40, vx: -70, vz: 16, duur: 6, na: 1.4, geen: true, boven: true, f: (g, x, y, s) => { g.translate(x, y + Math.sin(s * 3) * 10); g.rotate(s * 2); ell(g, 0, 0, 5, 2.4); vul(g, '#e8403a', LIJN, .8); } }); [784, 659, 587, 523, 659, 784].forEach((f, i) => gehNa(H, i * .25, () => piep(f, .7, 'sine', .04))); gehHap(H, k, 'Klink klink. Weet je nog, de molen?', 14, 3.4, .8); },
  land(k, H) { gehVonk(k.x, k.y - 20, gehKleurig, 26); gehZeg(H, k.x, k.y - 36, k.d.zegt, 3.2); [523, 659, 784, 1047].forEach((f, i) => gehNa(H, i * .13, () => piep(f, .3, 'triangle', .05))); },
  'groot-steen'(k, H) {
    piep(98, .8, 'sawtooth', .05, 65); G.schud = Math.max(G.schud, .2); for (let i = 0; i < 22; i++) G.deeltjes.push({ x: k.x + rnd(-14, 14), y: k.y - rnd(4, 24), vx: rnd(-60, 60), vy: rnd(-90, -20), r: rnd(2, 4), kleur: ['#4c8a3a', '#86b84a', '#a9a498'][i % 3], leven: rnd(.5, 1), max: 1 });
    gehHap(H, k, 'Honderd! Wie niet weg is, is gezien!', 40, 3.4, .9); const n = GEHLANDEN.filter(l => gehHeeft('land-' + l)).length;
    gehNa(H, 4.6, () => gehHap(H, k, n >= 8 ? 'Daar zitten ze. Kom, we maken een vuur.' : n ? 'Eh. Waar zijn de anderen?' : 'Waar is iedereen?', 40, 3.4)); if (n) for (let i = 0; i < n; i++) gehActeur(H, { n: 'geh-kabouter', a: GEHLANDEN.filter(l => gehHeeft('land-' + l))[i], x: k.x + (i % 2 ? 1 : -1) * (22 + Math.floor(i / 2) * 15), y: k.y + 5 + (i % 3) * 4, na: 2.2 + i * .2, duur: 8, hop: [5, 4], maat: .92 });
  },
  'groot-lied'(k, H) {
    gehZacht(9); k.par.reeks.forEach((n, i) => gehNa(H, .3 + i * .36, () => { const q = k.punt[n]; k.gloei[n] = H.t; piep(gehNoot(k.par.tonen[n]), .8, 'sine', .07); piep(gehNoot(k.par.tonen[n] - 12), .9, 'triangle', .04); gehRing(H, q.x, q.y - 10, 34, GEHKLOK[n], .8, 4); gehVonk(q.x, q.y - 14, GEHKLOK[n], 5); }));
    H.walvis = { x: -290, y: 330, v: 74, echt: true, zing: true }; gehNa(H, 6, () => { piep(131, 2.4, 'sine', .07, 196); if (H.walvis) gehZeg(H, H.walvis.x + 40, H.walvis.y - 170, 'Oeoeoe la la la', 3); }); gehNa(H, 9, () => { if (H.walvis) H.walvis.v = 40; });
  }
};

/* ---------- de reiskaart: een oog bij elk gewonnen level, de mutsen en het kampvuur ---------- */
function geheimOog(i) {      // dicht zolang het geheim van dit level er nog is, open als je het vond
  const g = GEHEIMEN.find(q => q.lv === i + 1 && !q.delen), o = el('i', 'oogje' + (g && gehHeeft(g.id) ? ' open' : '')); o.setAttribute('aria-hidden', 'true'); return o;
}
function geheimKaart(vak) {
  vak.querySelectorAll('.gehteken').forEach(e => e.remove()); const beeld = (naam, rij, x, y, b) => { const m = spriteInfo('geh-' + naam); if (!m) return null; const e = el('i', 'gehteken'), k = Math.max(...Object.values(m.anim).map(a => a[1])), n = Object.keys(m.anim).length; e.setAttribute('aria-hidden', 'true'); e.style.cssText = 'left:calc(var(--u)*' + (x + 130) + ');top:calc(var(--u)*' + (y + 100) + ');width:' + b + 'px;height:' + b + 'px;margin:' + -b * .85 + 'px 0 0 ' + -b / 2 + 'px;background:url(' + m.src + ') 0 ' + -rij * b + 'px/' + k * b + 'px ' + n * b + 'px no-repeat'; vak.append(e); return e; };
  const paal = (x, y) => { const e = el('i', 'gehteken gehpaal'); e.setAttribute('aria-hidden', 'true'); e.style.left = 'calc(var(--u)*' + (x + 130) + ')'; e.style.top = 'calc(var(--u)*' + (y + 100) + ')'; vak.append(e); };
  GEHLANDEN.forEach((l, i) => { if (!gehHeeft('land-' + l)) return; const x = i * REGIOBREED + 62, y = 205; paal(x, y); beeld('puntmuts', 0, x + 3, y - 14, 38); });
  if (gehHeeft('groot-steen')) { const cx = 250, cy = 452, er = GEHLANDEN.map((l, i) => i).filter(i => gehHeeft('land-' + GEHLANDEN[i])); er.forEach((r, i) => { const a = Math.PI * (1.08 + .84 * (er.length < 2 ? .5 : i / (er.length - 1))); beeld('kabouter', r, cx + Math.cos(a) * 62, cy + Math.sin(a) * 30 + 8, 62); }); beeld('mossteen', 0, cx + 66, cy + 16, 56); const v = el('i', 'gehteken gehvuur'); v.setAttribute('aria-hidden', 'true'); v.style.left = 'calc(var(--u)*' + (cx + 130) + ')'; v.style.top = 'calc(var(--u)*' + (cy + 122) + ')'; vak.append(v); }
}

/* ---------- het geheimenboek ---------- */
let gehTab = 0;
const GEHPRIJS = 20;
const gehGewonnen = g => gehLevels(g).some(l => S.sterren[l - 1] > 0), gehGespeeld = g => Math.max(...gehLevels(g).map(gehKeer));
const gehOude = g => Object.keys(GEHOUD).some(id => GEHOUD[id] === g.id && gehHeeft(id)) && !g.delen;      // een oude vondst opent de fluistering
const gehFluister = g => !!S.sporen['f-' + g.id] || gehOude(g) || gehGewonnen(g) && gehGespeeld(g) >= 3;
function tekenGeheimboek() {
  const tabs = $('ge-tabs'), lijst = $('ge-lijst'); tabs.textContent = ''; lijst.textContent = ''; $('ge-kronen').textContent = S.kronen; $('ge-stand').textContent = gehTel() + ' van ' + GEHEIMEN.length + ' gevonden';
  const namen = GEHLANDEN.map(l => THEMAS[l].naam.replace(/^(De|Het) /, '')).concat(['Getallen en noten', 'Oude bekenden']);
  namen.forEach((n, i) => { const b = el('button', 'tab' + (i === gehTab ? ' aan' : ''), n); b.setAttribute('aria-pressed', i === gehTab ? 'true' : 'false'); b.addEventListener('click', () => { gehTab = i; tekenGeheimboek(); }); tabs.append(b); if (i === gehTab && b.scrollIntoView && scherm === 'geheimen') setTimeout(() => { tabs.scrollLeft = b.offsetLeft - tabs.clientWidth / 2 + b.offsetWidth / 2; }, 0); });
  const tas = Object.keys(S.tas); $('ge-tas').hidden = !tas.length; $('ge-tas').textContent = 'In je tas: ' + tas.map(gehNaam).join(', ') + '.';
  if (gehTab < 8) { const land = GEHLANDEN[gehTab]; GEHEIMEN.filter(g => g.delen ? g.id === 'land-' + land : LEVELS[g.lv - 1].thema === land).forEach(g => lijst.append(gehKaart(g))); return; }
  if (gehTab === 8) { gehBlad(lijst); for (const id of ['groot-steen', 'groot-lied']) lijst.append(gehKaart(GEHBIJ[id])); return; }
  for (const e of EIEREN) { const klaar = gehHeeft(e.id), k = el('div', 'tegel gehkaart smal' + (klaar ? ' klaar' : '')), t = el('div', 'tekst'); k.append(el('i', 'oogje groot' + (klaar ? ' open' : ''))); t.append(el('h3', '', e.naam[0].toUpperCase() + e.naam.slice(1)), el('span', 'tip', klaar ? 'Gevonden' : 'Nog niet gezien')); k.append(t); lijst.append(k); }
}
function gehKaart(g) {
  const klaar = gehHeeft(g.id), gew = gehGewonnen(g), k = el('div', 'tegel gehkaart' + (klaar ? ' klaar' : '')), t = el('div', 'tekst'), L = gehLevels(g).filter(l => l), kop = el('span', 'waar', g.id.startsWith('groot') ? 'In alle acht de landen' : L.length > 1 ? 'Ergens in dit land' : 'Level ' + L[0] + ' · ' + LEVELS[L[0] - 1].naam);
  k.append(el('i', 'oogje groot' + (klaar ? ' open' : ''))); t.append(kop, el('h3', '', klaar ? g.naam : gew ? '?' : 'Nog verborgen'));
  if (klaar) t.append(el('span', 'verhaal', g.vondst));
  else if (!gew) t.append(el('span', 'tip', L.length > 1 ? 'Win eerst een level waar het zit.' : 'Win eerst dit level.'));
  else {
    t.append(el('span', 'raadsel', g.hint)); if (gehFluister(g)) t.append(el('span', 'fluister', 'Fluistering: ' + g.fluister + '.'));
    else { const b = el('button', 'koop' + (S.kronen < GEHPRIJS ? ' arm' : '')); b.append(el('span', 'kroon'), document.createTextNode(GEHPRIJS + ' voor een fluistering')); b.disabled = S.kronen < GEHPRIJS; b.addEventListener('click', () => { if (S.kronen < GEHPRIJS || gehFluister(g)) return; S.kronen -= GEHPRIJS; S.sporen['f-' + g.id] = 1; bewaar(); geluidKlaar(); piep(520, .2, 'sine', .05, 780); tekenGeheimboek(); }); t.append(b, el('span', 'later', 'Of speel het level drie keer.')); }
  }
  if (g.delen && !g.id.startsWith('groot')) { const n = gehDelen(g), r = el('span', 'delen'); r.setAttribute('aria-label', bits(n) + ' van ' + g.delen.length + ' keer gevonden'); g.delen.forEach((_, i) => r.append(el('i', n >> i & 1 ? 'aan' : ''))); r.append(document.createTextNode(bits(n) + ' van ' + g.delen.length + ' keer gevonden')); t.append(r); }
  k.append(t); return k;
}
function gehBlad(lijst) {      // de bladzijde zonder uitleg: acht getallen en een notenbalk
  const k = el('div', 'tegel gehblad'), st = GEHBIJ['groot-steen'], ld = GEHBIJ['groot-lied'], sb = gehHeeft(st.id) ? 255 : gehDelen(st), lb = gehHeeft(ld.id) ? 255 : gehDelen(ld), rij = el('div', 'getallen');
  st.delen.forEach((_, i) => { const o = !!(sb >> i & 1); const v = el('span', o ? 'aan' : '', o ? String(93 + i) : ''); v.setAttribute('aria-label', o ? String(93 + i) : 'leeg vakje'); rij.append(v); });
  const cv = el('canvas'); cv.width = 1040; cv.height = 280; cv.setAttribute('role', 'img'); const KL = ['rode', 'oranje', 'gele', 'witte', 'blauwe', 'paarse']; cv.setAttribute('aria-label', 'Notenbalk: ' + ld.delen.map((d, i) => lb >> i & 1 ? d.kleur : 'leeg').join(', '));
  const g = cv.getContext('2d'); g.scale(2, 2); g.strokeStyle = '#4a5a7a'; g.lineWidth = 1.6; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(10, 42 + i * 14); g.lineTo(510, 42 + i * 14); g.stroke(); } g.beginPath(); g.moveTo(10, 42); g.lineTo(10, 98); g.moveTo(510, 42); g.lineTo(510, 98); g.moveTo(505, 42); g.lineTo(505, 98); g.stroke();
  const hoogte = { 65: 91, 69: 77, 71: 70, 72: 63, 74: 56, 76: 49 };
  ld.delen.forEach((d, i) => { if (!(lb >> i & 1)) return; const x = 46 + i * 59, y = hoogte[d.noot], n = KL.indexOf(d.kleur); lijn(g, x + 8, y, x + 8, y - 34, '#1b2440', 2.4); g.save(); g.translate(x, y); g.rotate(-.3); ell(g, 0, 0, 9.6, 7); g.restore(); vul(g, GEHKLOK[n], '#1b2440', 2); g.fillStyle = '#1b2440'; g.font = LETTER(13, 700); g.textAlign = 'center'; g.fillText(GEHKLOKNAAM[n], x, 124); });
  k.append(rij, cv); lijst.append(k);
}
