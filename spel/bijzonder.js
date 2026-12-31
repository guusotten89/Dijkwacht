'use strict';
/* Dijkwacht: bijzondere torens. In sommige levels staat op een vaste plek een oud, kapot bouwwerk (L.bijzonder: { s, x, y }).
   Met goud herstel je het, bouw je het uit tot niveau III en koop je per level drie vaardigheden van elk drie rangen. Heel sterk, heel duur, en alleen in die ene kaart.
   Kronen of sterren zijn er niet voor nodig: alles betaal je met het goud dat je in het level verdient.
   Beelden: bijz-<soort>-0 (kapot) tot -3, met anim rust en aanval (render/figuren/bijzonder.js). Zonder beeld tekent tekenBijzVector een eenvoudige vorm. */
const BIJZONDER = {
  galjoen: { naam: 'Het Oude Galjoen', kapot: 'Een half gezonken schip. Er zit nog kruit in.', kost: [380, 520, 760], bereik: [230, 255, 285], tempo: [2.6, 2.3, 2], hoog: 112, kleur: '#d9483b', wat: 'Vuurt een volle laag kanonskogels', troep: 'matroos', aanval: 'laag',
    kracht: [{ id: 'laag', naam: 'Volle laag', wat: 'Elke 14 s een regen van kogels over het pad', kost: [240, 200, 200], cd: 14 }, { id: 'enteren', naam: 'Enterploeg', wat: 'Matrozen gaan aan land en houden het pad', kost: [200, 160, 160], cd: 0 }, { id: 'ketting', naam: 'Ankerketting', wat: 'Trekt de voorste vijanden een eind terug', kost: [220, 170, 170], cd: 15 }] },
  stormmolen: { naam: 'De Stormmolen', kapot: 'Gebroken wieken, maar de wind waait nog.', kost: [340, 480, 700], bereik: [215, 240, 265], tempo: [2.2, 1.9, 1.6], hoog: 130, kleur: '#7fc8ff', wat: 'Slingert molenstenen die vijanden terugduwen', aanval: 'steen',
    kracht: [{ id: 'vlaag', naam: 'Stormvlaag', wat: 'Blaast iedereen in de buurt een eind terug', kost: [230, 190, 190], cd: 16 }, { id: 'bliksem', naam: 'Bliksemwieken', wat: 'Bliksem springt van vijand naar vijand', kost: [240, 200, 200], cd: 7 }, { id: 'stof', naam: 'Meelwolk', wat: 'Iedereen in de wolk loopt traag en is kwetsbaar', kost: [180, 150, 150], cd: 13 }] },
  elfenhal: { naam: 'De Elfenhal', kapot: 'Hier woonden ooit de wachters van het woud.', kost: [320, 460, 680], bereik: [170, 185, 200], tempo: [1.4, 1.2, 1], hoog: 112, kleur: '#8fe08a', wat: 'Elven vechten op het pad en schieten van afstand', troep: 'elf', aanval: 'pijl',
    kracht: [{ id: 'pijlenregen', naam: 'Pijlenregen', wat: 'De elven laten een regen van pijlen neerkomen', kost: [220, 180, 180], cd: 12 }, { id: 'dans', naam: 'Zwaarddans', wat: 'Klappen van de elven raken iedereen om hen heen', kost: [230, 190, 190], cd: 0 }, { id: 'zegen', naam: 'Zegen van het woud', wat: 'Geneest al je troepen en de elven komen sneller terug', kost: [180, 150, 150], cd: 10 }] },
  maanspiegel: { naam: 'De Maanspiegel', kapot: 'De lens is gebarsten en ligt in het mos.', kost: [360, 520, 780], bereik: [225, 250, 280], tempo: [1.1, 1, .9], hoog: 116, kleur: '#a8d8ff', wat: 'Een maanstraal die steeds feller wordt op hetzelfde doel', aanval: 'straal',
    kracht: [{ id: 'splijt', naam: 'Gespleten licht', wat: 'De straal raakt meer vijanden tegelijk', kost: [260, 220, 220], cd: 0 }, { id: 'vollemaan', naam: 'Volle maan', wat: 'Licht valt op alles in de buurt en geneest je troepen', kost: [240, 200, 200], cd: 15 }, { id: 'slaap', naam: 'Slaaplied', wat: 'Vijanden vallen een paar tellen in slaap', kost: [210, 170, 170], cd: 17 }] },
  vuurwerktoren: { naam: 'De Vuurwerkmakerij', kapot: 'Verkoold. Iemand rookte binnen.', kost: [350, 500, 740], bereik: [240, 265, 295], tempo: [1.7, 1.5, 1.3], hoog: 128, kleur: '#ff8ad0', wat: 'Schiet vuurpijlen die hun doel zelf zoeken', aanval: 'pijlen',
    kracht: [{ id: 'finale', naam: 'Grote finale', wat: 'Een lading vuurpijlen tegelijk de lucht in', kost: [260, 220, 220], cd: 16 }, { id: 'knal', naam: 'Knalbonbons', wat: 'Elke vuurpijl spat uiteen in vonken', kost: [220, 180, 180], cd: 0 }, { id: 'lichtkogel', naam: 'Lichtkogel', wat: 'Verblindt vijanden en legt vliegers stil', kost: [190, 160, 160], cd: 12 }] },
  oerboom: { naam: 'De Oerboom', kapot: 'Omgewaaid, maar er groeit nog een takje.', kost: [360, 520, 760], bereik: [215, 240, 270], tempo: [2.1, 1.8, 1.5], hoog: 138, kleur: '#a8e05a', wat: 'Haalt uit met zijn takken en gooit zware vruchten', aanval: 'vrucht',
    kracht: [{ id: 'wortel', naam: 'Wortelgreep', wat: 'Wortels houden een hele groep vast', kost: [230, 190, 190], cd: 13 }, { id: 'dieren', naam: 'Bewoners', wat: 'Dieren uit de boom vechten met je mee', kost: [240, 200, 200], cd: 18 }, { id: 'sap', naam: 'Levenssap', wat: 'Geneest troepen en geeft af en toe een verloren leven terug', kost: [260, 260, 260], cd: 24 }] },
  ijsdraak: { naam: 'De IJsdraak', kapot: 'In het ijs gaat af en toe een oog open.', kost: [450, 620, 880], bereik: [225, 250, 280], tempo: [2.4, 2.1, 1.8], hoog: 128, kleur: '#bff0ff', wat: 'Blaast ijs over een hele rij vijanden', aanval: 'adem',
    kracht: [{ id: 'rijp', naam: 'Diepe vorst', wat: 'Zijn adem vertraagt langer en bevriest soms', kost: [220, 180, 180], cd: 0 }, { id: 'vleugel', naam: 'Vleugelslag', wat: 'Slaat iedereen een eind terug, ook vliegers', kost: [240, 200, 200], cd: 15 }, { id: 'winter', naam: 'Lange winter', wat: 'Bevriest alle vijanden op de kaart', kost: [320, 260, 260], cd: 30 }] },
  stenenkoning: { naam: 'De Stenen Koning', kapot: 'Een vergeten beeld met een vogelnest op zijn helm.', kost: [420, 600, 860], bereik: [185, 205, 230], tempo: [2.5, 2.2, 1.9], hoog: 140, kleur: '#ffd76a', wat: 'Slaat met zijn zwaard op de grond, alles eromheen siddert', aanval: 'slag',
    kracht: [{ id: 'oordeel', naam: 'Oordeel', wat: 'Een verpletterende klap op de sterkste vijand', kost: [280, 230, 230], cd: 14 }, { id: 'garde', naam: 'Stenen garde', wat: 'Een reus van steen stapt van het voetstuk', kost: [260, 210, 210], cd: 26 }, { id: 'bevel', naam: 'Koninklijk bevel', wat: 'Torens in de buurt schieten een tijd veel sneller', kost: [240, 190, 190], cd: 18 }] },
  magmasmidse: { naam: 'De Magmasmidse', kapot: 'Koud, maar diep eronder borrelt het.', kost: [420, 600, 860], bereik: [225, 250, 280], tempo: [2.3, 2, 1.7], hoog: 120, kleur: '#ff8a2a', wat: 'Spuwt gloeiende klompen die een plas lava achterlaten', aanval: 'klomp',
    kracht: [{ id: 'fontein', naam: 'Lavafontein', wat: 'Laat op meerdere plekken lava uit het pad spuiten', kost: [240, 200, 200], cd: 13 }, { id: 'geesten', naam: 'Smidsvuur', wat: 'Vuurgeesten springen uit de oven', kost: [220, 180, 180], cd: 12 }, { id: 'uitbarsting', naam: 'Uitbarsting', wat: 'Gloeiende rotsen regenen op de drukste plek', kost: [300, 240, 240], cd: 24 }] }
};
const BIJZKRACHT = [[34, 52], [62, 92], [105, 150]];      // schade per aanval op niveau I tot III, voor de aanvalssoort vermenigvuldigd
const BIJZTEKEN = { laag: 'salvo', enteren: 'kreet', ketting: 'net', vlaag: 'wervel', bliksem: 'onweer', stof: 'vorst', pijlenregen: 'salvo', dans: 'bijl', zegen: 'licht', splijt: 'hartschot', vollemaan: 'licht', slaap: 'vorst', finale: 'raket', knal: 'vaatjes', lichtkogel: 'licht', wortel: 'wortels', dieren: 'beer', sap: 'licht', rijp: 'vorst', vleugel: 'wervel', winter: 'pegels', oordeel: 'bijl', garde: 'reus', bevel: 'kreet', fontein: 'vloed', geesten: 'vuurgeest', uitbarsting: 'vuur' };
function maakBijzonder(L) {
  const b = L.bijzonder; if (!b || !BIJZONDER[b.s] || G.proef === 4) return null;      // in de vierde ster gelden alleen de torens van de proef
  const d = BIJZONDER[b.s], B = { bijz: true, s: b.s, d, soort: 'bijzonder', plek: { x: b.x, y: b.y, eig: 0 }, niv: 0, kr: [0, 0, 0], cd: 1, kcd: [2, 4, 6], slagT: -9, kijk: 1, betaald: 0, troep: [], doel: null, warm: 0, bouwT: -9, stil: 0 };
  B.poort = null; const q = opPad(B); B.rally = { x: q.x, y: q.y }; return B;
}
const bijzBeeld = B => 'bijz-' + B.s + '-' + B.niv;
const bijzMond = B => { const m = typeof spriteInfo === 'function' && spriteInfo(bijzBeeld(B)), p = m && m.punt && m.punt.mond && m.punt.mond[0]; return p ? [p[0] * B.kijk, p[1]] : [18 * B.kijk, -B.d.hoog * .62]; };
const bijzStat = B => { const n = Math.max(0, B.niv - 1), alg = 1; return { R: B.d.bereik[n], tempo: B.d.tempo[n] * ((B.moed || 0) > 0 ? .7 : 1), lo: BIJZKRACHT[n][0] * alg, hi: BIJZKRACHT[n][1] * alg }; };
const bijzPrijs = B => B.niv < 3 ? B.d.kost[B.niv] : null, bijzRang = (B, id) => { const i = B.d.kracht.findIndex(k => k.id === id); return i < 0 ? 0 : B.kr[i]; };
function bijzOmhoog(B) {
  const p = bijzPrijs(B); if (p == null || G.goud[0] < p) return false;
  G.goud[0] -= p; B.betaald += p; B.niv++; B.bouwT = G.tijd; const { x, y } = B.plek;
  stof(x, y - 40, '#ffe27a', 40); stof(x, y - 6, '#d8c9a8', 24); ring(x, y, 110, B.d.kleur, .8); G.schud = Math.max(G.schud, .3);
  meld(B.niv === 1 ? B.d.naam + ' is hersteld! ' + B.d.wat + '.' : B.d.naam + ' is nu niveau ' + ['', 'I', 'II', 'III'][B.niv] + '.', 4);
  [392, 523, 659, 784].forEach((f, i) => setTimeout(() => piep(f, .22, 'triangle', .07), i * 110)); bijzTroep(B); return true;
}
function bijzKoop(B, i) {
  const k = B.d.kracht[i], r = B.kr[i]; if (B.niv < 1 || r >= 3 || G.goud[0] < k.kost[r]) return false;
  G.goud[0] -= k.kost[r]; B.betaald += k.kost[r]; B.kr[i]++; B.kcd[i] = 1; stof(B.plek.x, B.plek.y - 50, B.d.kleur, 20); piep(587, .14, 'triangle', .06, 880); bijzTroep(B); return true;
}
/* troepen: elven bij de Elfenhal, matrozen bij het Galjoen */
function bijzTroep(B) {
  const elf = B.s === 'elfenhal', n = !B.niv ? 0 : elf ? 2 + B.niv : B.s === 'galjoen' ? (B.kr[1] ? 1 + B.kr[1] : 0) : 0, zet = [[-15, -8], [15, -8], [0, 11], [-28, 6], [28, 6]];
  while (B.troep.length < n) { const s = { toren: B, beeld: elf ? 'bijz-elf' : 'bijz-matroos', x: B.plek.x, y: B.plek.y + 10, dood: false, doel: null, cd: 0, fase: B.troep.length * 1.7, kijk: 1, rang: 2, schietCd: 1, hp: 1 }; B.troep.push(s); G.soldaten.push(s); }
  B.troep.forEach((s, i) => {
    const nv = B.niv - 1, vol = !(s.max > 0); s.max = elf ? [190, 270, 380][nv] : 150 + 90 * B.kr[1]; if (vol || G.tijd - B.bouwT < .1) s.hp = s.max;
    s.schade = elf ? [[13, 20], [21, 32], [33, 50]][nv] : [[12, 18], [18, 28], [28, 42]][B.kr[1] - 1]; s.m = 1; s.pantser = elf ? .2 + .1 * nv : .2; s.slag = elf ? .8 : 1; s.terugtijd = 11 - 2 * bijzRang(B, 'zegen'); s.beeld = elf ? (nv >= 2 && SPRITES['bijz-elf-2'] ? 'bijz-elf-2' : 'bijz-elf') : 'bijz-matroos';
    s.rond = elf && bijzRang(B, 'dans') > 0; s.sp = 120; s.zoek = 66; s.hx = B.rally.x + zet[i][0]; s.hy = B.rally.y + zet[i][1];
  });
}
function bijzVerplaats(B, x, y) { B.rally = { x, y }; bijzTroep(B); }

/* ---------- een tik van de klok ---------- */
function stapBijzonder(B, dt) {
  if (!B) return; if (B.stil > 0) { B.stil -= dt; return; } if (B.moed > 0) B.moed -= dt; if (B.niv < 1) return;
  const st = bijzStat(B), x = B.plek.x, y = B.plek.y; B.cd -= dt;
  if (B.straal && B.s === 'maanspiegel') B.straal = B.straal.filter(levend);
  if (B.cd <= 0) { const e = voorste(x, y, st.R, true); if (e) { B.cd = st.tempo; B.kijk = e.x >= x ? 1 : -1; if (B.d.aanval !== 'straal' && B.d.aanval !== 'pijl') B.slagT = G.tijd; bijzAanval(B, e, st); } else { B.cd = .15; B.straal = null; B.warm = 0; } }
  B.d.kracht.forEach((k, i) => { if (!B.kr[i] || !k.cd) return; B.kcd[i] -= dt; if (B.kcd[i] <= 0) B.kcd[i] = bijzVaardig(B, k.id, B.kr[i], st) ? k.cd * (1 - .1 * (B.kr[i] - 1)) : .6; });
  if (B.s === 'elfenhal') for (const s of B.troep) {      // elven schieten zolang ze niemand voor zich hebben
    if (s.dood || s.doel) continue; s.schietCd -= dt; if (s.schietCd > 0) continue; const e = voorste(s.x, s.y, 125, true); if (!e) { s.schietCd = .2; continue; }
    s.schietCd = 1.25; s.schietT = G.tijd; s.kijk = e.x >= s.x ? 1 : -1; G.projectielen.push({ soort: 'pijl', x: s.x + 6 * s.kijk, y: s.y - 24, doel: e, snel: 460, schade: ri(s.schade[0], s.schade[1]) * .8, type: 'fys' }); piepSoms('pijl', 900, .04, 'triangle', .02, 500);
  }
}
const drukste = (x, y, R, r) => { let b = null, bn = 0; for (const e of bijPunt(x, y, R, true)) { const n = bijPunt(e.x, e.y, r, true).length; if (n > bn) { bn = n; b = e; } } return b; };
function bijzBom(B, e, st, o) { const m = bijzMond(B), duur = o.duur || .9, q = puntOpPad(e.pad, e.afst + (e.blok ? 0 : e.d.sp * duur * (e.traag > 0 ? .65 : 1)), 0); G.projectielen.push(Object.assign({ soort: 'bom', sx: B.plek.x + m[0], sy: B.plek.y + m[1], tx: q.x + rnd(-1, 1) * (o.spreid || 0), ty: q.y + rnd(-.7, .7) * (o.spreid || 0), t: -(o.wacht || 0), duur, straal: o.straal || 60, lo: st.lo, hi: st.hi, m: o.m || 1, brand: o.brand || 0 }, o.extra)); }
function bijzAanval(B, e, st) {
  const { x, y } = B.plek, M = bijzMond(B), a = B.d.aanval;
  if (a === 'laag') { for (let i = 0; i < 2 + B.niv; i++) bijzBom(B, e, st, { m: .5, straal: 48, spreid: 34, wacht: i * .1, extra: { beeldje: 'kogel' } }); piepSoms('schot', 120, .2, 'square', .06, 50); }
  else if (a === 'steen') bijzBom(B, e, st, { m: 1.3, straal: 64, extra: { beeldje: 'molensteen', na: 'duw' } });
  else if (a === 'vrucht') bijzBom(B, e, st, { m: 1.45, straal: 68, extra: { beeldje: 'vrucht', verdoof: .4 } });
  else if (a === 'klomp') bijzBom(B, e, st, { m: 1.5, straal: 68, brand: 10 + 9 * B.niv, extra: { beeldje: 'klomp', na: 'lava', nk: 16 + 15 * B.niv } });
  else if (a === 'pijlen') { const l = bijPunt(x, y, st.R, true), n = 1 + B.niv, kn = bijzRang(B, 'knal'); for (let i = 0; i < n; i++) G.projectielen.push({ soort: 'raket', x: x + M[0], y: y + M[1], doel: l[i % l.length], t: -i * .12, hoek: -Math.PI / 2 + rnd(-.6, .6), snel: 170, straal: 40 + 6 * kn, lo: st.lo, hi: st.hi, m: .42, vuurwerk: kn }); piepSoms('schot', 700, .3, 'sine', .04, 1800); }
  else if (a === 'straal') {      // de straal houdt zijn doel vast en wordt per treffer feller
    const n = 1 + bijzRang(B, 'splijt'), oud = (B.straal || []).filter(q => levend(q) && (q.x - x) ** 2 + (q.y - y) ** 2 < (st.R + 20) ** 2); B.warm = oud.length && oud[0] === (B.straal || [])[0] ? Math.min(6, B.warm + 1) : 0;
    const l = [...oud, ...bijPunt(x, y, st.R, true).filter(q => !oud.includes(q)).sort((p, q) => q.hp - p.hp)].slice(0, n); B.straal = l; B.straalT = G.tijd; l.forEach((q, i) => raak(q, ri(st.lo, st.hi) * (.55 + .2 * B.warm) * (i ? .6 : 1), 'mag', null, .35)); piepSoms('bol', 500 + 60 * B.warm, .2, 'sine', .03, 900); B.slagT = B.warm === 0 ? G.tijd : B.slagT;
  } else if (a === 'adem') {      // een kegel over het pad: alles achter het voorste doel
    const l = bijPunt(e.x, e.y, 74 + 8 * B.niv, true), rg = bijzRang(B, 'rijp'); G.fx.push({ soort: 'adem', koud: true, x: x + M[0], y: y + M[1], x2: e.x, y2: e.y - 6, t: 0, duur: .6 });
    for (const q of l) { raak(q, ri(st.lo, st.hi) * 1.15, 'mag'); if (!q.dood) { if (!q.d.koud) q.traag = Math.max(q.traag, 2 + rg); if (rg && Math.random() < .1 + .1 * rg) verlam(q, .8 + .2 * rg); } } ring(e.x, e.y, 80, '#cfeeff', .5); piepSoms('adem', 260, .4, 'sawtooth', .04, 90);
  } else if (a === 'slag') { setTimeoutSpel(.42, () => { const l = bijPunt(e.x, e.y, 62 + 10 * B.niv); ring(e.x, e.y, 78 + 10 * B.niv, '#ffe9a0', .5); knal(e.x, e.y, 66); G.schud = Math.max(G.schud, .22); for (const q of l) { raak(q, ri(st.lo, st.hi) * 1.8, 'exp', null, .5); verlam(q, .5); } }); }
}
const setTimeoutSpel = (na, f) => G.straks.push({ op: G.tijd + na, f });
function bijzVaardig(B, id, r, st) {      // true: gebruikt
  const { x, y } = B.plek, R = st.R * 1.1, l = bijPunt(x, y, R, true), e = voorste(x, y, R, true); if (!['sap', 'zegen', 'garde'].includes(id) && !e) return false; const doe = () => { B.slagT = G.tijd; ring(x, y - 10, 70, B.d.kleur, .6); return true; };
  if (id === 'laag') { for (let i = 0; i < 5 + 3 * r; i++) { const q = l[i % l.length]; bijzBom(B, q, st, { m: .55 + .1 * r, straal: 52, spreid: 46, wacht: i * .09, duur: 1, extra: { beeldje: 'kogel' } }); } return doe(); }
  if (id === 'ketting' || id === 'vleugel' || id === 'vlaag') { if (l.length < 2 && !e.d.baas && e.afst / e.pad.len < .55) return false; const n = id === 'ketting' ? 1 + r : 99, ver = 70 + 30 * r; const v = l.slice().sort((a, b) => (a.pad.len - a.afst) - (b.pad.len - b.afst)).slice(0, n); for (const q of v) { straal(x, y - 40, q.x, q.y - 8, id === 'ketting' ? '#dfe6ee' : '#cfeeff'); terug(q, ver); raak(q, st.lo * .5 * r, 'waar'); } G.fx.push({ soort: 'vloed', x: e.x, y: e.y, t: 0, duur: .6, r: 60 }); G.schud = Math.max(G.schud, .15); return doe(); }
  if (id === 'bliksem') { let van = { x, y: y - B.d.hoog * .8 }; const gehad = []; for (let i = 0; i < 3 + 2 * r; i++) { const o = (i ? bijPunt(van.x, van.y, 120, true) : l).find(q => !gehad.includes(q)); if (!o) break; flits(van.x, van.y, o.x, o.y - 10); raak(o, ri(st.lo, st.hi) * (.6 + .15 * r), 'mag'); gehad.push(o); van = { x: o.x, y: o.y - 10 }; } piepSoms('bliksem', 1600, .1, 'sawtooth', .04, 300); return doe(); }
  if (id === 'stof') { const q = drukste(x, y, R, 80); for (const o of bijPunt(q.x, q.y, 70 + 12 * r, true)) { if (!o.d.koud) o.traag = Math.max(o.traag, 3 + r); o.zwak = Math.max(o.zwak, 3 + 2 * r); } for (let i = 0; i < 14; i++) G.deeltjes.push({ soort: 'rook', x: q.x + rnd(-60, 60), y: q.y + rnd(-30, 20), vx: rnd(-8, 8), vy: rnd(-14, -2), r: rnd(12, 22), kleur: '#f4ecd8', leven: rnd(1, 2), max: 2 }); return doe(); }
  if (id === 'pijlenregen') { const q = drukste(x, y, R + 40, 60); for (let i = 0; i < 8 + 6 * r; i++) { const tx = q.x + rnd(-52, 52), ty = q.y + rnd(-34, 34); setTimeoutSpel(.05 * i, () => { G.deeltjes.push({ soort: 'bliksem', x: tx - 14, y: ty - 90, x2: tx, y2: ty, kleur: '#d8ffb8', leven: .14, max: .14, vx: 0, vy: 0 }); for (const o of bijPunt(tx, ty, 26, true)) raak(o, ri(st.lo, st.hi) * .32, 'fys', null, .3); stof(tx, ty, '#cfe8a0', 2); }); } return doe(); }
  if (id === 'zegen') { const w = G.soldaten.filter(s => !s.dood && s.hp < s.max); if (!w.length) return false; for (const s of w) { s.hp = Math.min(s.max, s.hp + s.max * (.15 + .1 * r)); stof(s.x, s.y - 14, '#a8ffb0', 4); } if (G.held && !G.held.dood) G.held.hp = Math.min(G.held.max, G.held.hp + G.held.max * .1 * r); return doe(); }
  if (id === 'vollemaan') { for (const q of l) raak(q, ri(st.lo, st.hi) * (.7 + .35 * r), 'mag', null, .3); for (const s of G.soldaten) if (!s.dood) s.hp = Math.min(s.max, s.hp + s.max * .12 * r); ring(x, y, R, '#cfe6ff', .9); return doe(); }
  if (id === 'slaap') { if (l.length < 3) return false; for (const q of l) verlam(q, 1.4 + .5 * r); ring(x, y, R, '#b8a8ff', .9); return doe(); }
  if (id === 'finale') { const M = bijzMond(B); for (let i = 0; i < 6 + 4 * r; i++) G.projectielen.push({ soort: 'raket', x: x + M[0] + rnd(-14, 14), y: y + M[1], doel: l[i % l.length], t: -i * .1, hoek: -Math.PI / 2 + rnd(-1, 1), snel: 180, straal: 50, lo: st.lo, hi: st.hi, m: .5 + .08 * r, vuurwerk: 2 }); return doe(); }
  if (id === 'lichtkogel') { const q = drukste(x, y, R, 90); for (const o of bijPunt(q.x, q.y, 90, true)) { verlam(o, .9 + .45 * r); raak(o, st.lo * .5 * r, 'mag'); } ring(q.x, q.y, 100, '#fff6d8', .7); ring(q.x, q.y, 60, '#ff9ad0', .5); return doe(); }
  if (id === 'wortel') { const q = drukste(x, y, R, 70); for (const o of bijPunt(q.x, q.y, 62 + 10 * r)) { verlam(o, 1.6 + .6 * r); raak(o, st.lo * .5 * r, 'fys'); stof(o.x, o.y, '#7a5230', 5); } ring(q.x, q.y, 72, '#8fc05a', .7); return doe(); }
  if (id === 'dieren') { const q = B.rally; for (const [i, t] of ['ever', 'beer', 'wolf'].slice(0, r).entries()) if (BOND[t]) roepBond(t, x, y + 8, { m: .9 + .3 * B.niv, hp: .9 + .4 * B.niv, ttl: 17, bron: 'boom', thuis: { x: q.x + (i - 1) * 24, y: q.y } }); return doe(); }
  if (id === 'sap') { let iets = false; for (const s of G.soldaten) if (!s.dood && s.hp < s.max) { s.hp = Math.min(s.max, s.hp + s.max * .2 * r); iets = true; } if (r >= 1 && G.levens < G.maxLevens && Math.random() < .2 + .15 * r) { G.levens++; G.teksten.push({ x, y: y - B.d.hoog, txt: '+1 leven', kleur: '#a8ffb0', leven: 1.6 }); iets = true; } return iets && doe(); }
  if (id === 'winter') { if (G.vijanden.filter(levend).length < 5) return false; for (const q of G.vijanden) if (levend(q)) { verlam(q, 1.3 + .6 * r); raak(q, st.lo * .4 * r, 'mag'); } G.fx.push({ soort: 'stil', x: 0, y: 0, t: 0, duur: 1.3 + .6 * r }); return doe(); }
  if (id === 'oordeel') { const q = l.slice().sort((a, b) => b.hp - a.hp)[0]; if (q.hp < st.hi) return false; setTimeoutSpel(.42, () => { if (!levend(q)) return; knal(q.x, q.y, 80); G.schud = Math.max(G.schud, .3); if (!q.d.baas && q.hp < q.max * (.15 + .1 * r)) raak(q, q.hp + 1, 'waar'); else raak(q, ri(st.lo, st.hi) * (3 + 1.6 * r), 'waar'); }); return doe(); }
  if (id === 'garde') { if (G.wave < 1 || G.soldaten.some(s => s.bron === 'garde' && !s.dood && !s.weg)) return false; roepBond('reus', B.rally.x, B.rally.y - 6, { m: .7 + .4 * r, hp: .6 + .5 * r, ttl: 24, bron: 'garde', thuis: B.rally }); return doe(); }
  if (id === 'bevel') { let n = 0; for (const t of G.torens) if (Math.hypot(t.plek.x - x, t.plek.y - y) < 190 + 30 * r) { t.moed = Math.max(t.moed || 0, 4 + 2 * r); stof(t.plek.x, t.plek.y - 40, '#ffe27a', 5); n++; } ring(x, y, 190 + 30 * r, '#ffe27a', .9); return n > 0 && doe(); }
  if (id === 'fontein') { for (let i = 0; i < 2 + r; i++) { const q = l[Math.floor(Math.random() * l.length)]; plas('lava', q.x + rnd(-14, 14), q.y + rnd(-8, 8), 38, 4 + r, st.lo * (.55 + .2 * r)); stof(q.x, q.y - 6, '#ffb03a', 12); } G.schud = Math.max(G.schud, .1); return doe(); }
  if (id === 'geesten') { for (let i = 0; i < 1 + r; i++) roepBond('vuurgeest', x + rnd(-16, 16), y + 8, { m: .7 + .4 * B.niv, ttl: 14, bron: 'smidse', thuis: { x: B.rally.x + rnd(-20, 20), y: B.rally.y } }); return doe(); }
  if (id === 'uitbarsting') { const q = drukste(x, y, R + 60, 80); for (let i = 0; i < 6 + 3 * r; i++) G.projectielen.push({ soort: 'meteoor', tx: q.x + rnd(-64, 64), ty: q.y + rnd(-40, 40), t: -i * .14, duur: .5, straal: 58, lo: st.lo * .8, hi: st.hi * .8, m: .7 + .15 * r, smeul: r >= 2 }); G.schud = Math.max(G.schud, .25); return doe(); }
  return false;
}
/* wat er na de inslag van een bijzondere bom gebeurt */
function bijzNa(p) { if (p.na === 'duw') { for (const e of bijPunt(p.tx, p.ty, p.straal)) if (Math.random() < .5) terug(e, 26); } else if (p.na === 'lava') plas('lava', p.tx, p.ty, 30, 3.5, p.nk); }

function vuurwerk(p) {      // een vuurpijl spat in kleur uiteen; met Knalbonbons springen er vonken naar wie ernaast loopt
  const kl = ['#ff5f9a', '#ffd24a', '#7fe0ff', '#a8ff7a', '#d08aff'], y = p.y - 6, k0 = Math.floor(Math.random() * 5); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, v = rnd(70, 120); G.deeltjes.push({ x: p.x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8 - 20, r: rnd(1.8, 3.2), kleur: kl[(k0 + (i % 2)) % 5], leven: rnd(.45, .8), max: .8 }); }
  if (p.vuurwerk > 0) bijPunt(p.x, p.y, 74, true).slice(0, 1 + p.vuurwerk).forEach(o => { straal(p.x, y, o.x, o.y - 8, kl[k0]); raak(o, ri(p.lo, p.hi) * .18 * p.vuurwerk, 'mag'); });
}

/* ---------- bediening ---------- */
const bijzRaak = (B, x, y) => { const dx = Math.abs(x - B.plek.x), dy = y - B.plek.y; return dx < 48 && dy < 26 && dy > -(B.niv ? B.d.hoog * .8 : 58); };
function openBijzMenu(B) {
  const kn = [], p = B.plek, bx = klem(p.x, 116, W - 116), by = klem(p.y - B.d.hoog * .4, 190, H - 128), voeg = (dx, dy, soort, kost, actie, label, extra) => kn.push(Object.assign({ x: bx + dx, y: by + dy, r: 28, soort, kost, actie, label }, extra)), pr = bijzPrijs(B);
  if (pr != null) voeg(0, -92, 'op', pr, () => bijzOmhoog(B), B.niv ? 'Niveau ' + ['', 'II', 'III'][B.niv] : 'Herstel', { uitleg: B.niv ? 'Meer schade, groter bereik en sneller' : B.d.naam + ': ' + B.d.wat.toLowerCase() });
  if (B.niv) B.d.kracht.forEach((k, i) => { const r = B.kr[i]; voeg([-84, 84, -84][i], [-40, -40, 36][i], 'kracht', r < 3 ? k.kost[r] : 0, () => bijzKoop(B, i), k.naam, { kracht: BIJZTEKEN[k.id], rang: r, vol: r >= 3, uitleg: k.wat + (r >= 3 ? ' (hoogste rang)' : r ? ' (naar rang ' + (r + 1) + ')' : '') }); });
  if (B.troep.length) voeg(84, 36, 'vlag', 0, () => { G.rally = B; }, 'Verplaats');
  G.menu = { plek: Object.assign({ bijz: B }, p), knoppen: kn, gekozen: null, titel: B.niv ? B.d.naam + ' ' + ['', 'I', 'II', 'III'][B.niv] : B.d.kapot };
}

/* ---------- tekenen ---------- */
function tekenBijzonder(g, B, tijd) {
  const { x, y } = B.plek, id = bijzBeeld(B), m = spriteInfo(id); if (B.niv < 3 && SPRITES['bijz-' + B.s + '-' + (B.niv + 1)]) spriteBeeld('bijz-' + B.s + '-' + (B.niv + 1));
  const net = klem((tijd - B.bouwT) / .5, 0, 1), sy = net < 1 ? 1 + .16 * Math.sin(net * Math.PI) : 1; let ok = false; g.save(); g.translate(x, y); g.scale(1, sy);
  if (B.s !== 'galjoen') { g.globalAlpha = .34; ell(g, 6, 3, 58, 21); g.fillStyle = '#0c1430'; g.fill(); g.globalAlpha = 1; }
  if (m && spriteBeeld(id)) { const duur = m.anim.aanval ? spriteDuur(id, 'aanval') : 0, a = B.niv && tijd - B.slagT < duur; ok = tekenSprite(g, id, a ? 'aanval' : 'rust', a ? tijd - B.slagT : tijd, 0, 0, B.kijk, 1); } if (!ok) tekenBijzVector(g, B, tijd); g.restore();
  if (B.s === 'maanspiegel' && B.straal && B.straal.length && tijd - B.straalT < 1.2) { const M = bijzMond(B); g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (const e of B.straal) { const d = 2 + B.warm * .9 + Math.sin(tijd * 30) * .6, ey = e.y - e.d.r * .8; for (const [w, kl] of [[d * 3.4, 'rgba(90,150,255,.22)'], [d * 1.7, 'rgba(150,210,255,.5)'], [d * .7, 'rgba(255,255,255,.95)']]) lijn(g, x + M[0], y + M[1], e.x, ey, kl, w); ell(g, e.x, ey, 9 + d, 7 + d * .7); g.fillStyle = 'rgba(190,225,255,.4)'; g.fill(); } g.restore(); }
  if (!B.niv && !G.klaar) {      // een kapot bouwwerk vraagt om aandacht: een zachte glans en zijn prijs
    const kan = G.goud[0] >= B.d.kost[0], py = y - 78 + Math.sin(tijd * 2.4) * 2.5; g.save(); g.globalAlpha = kan ? 1 : .85; ell(g, x, py, 17, 17); vul(g, kan ? ORANJE : '#4a5470', LIJN, 2.4); icoon(g, 'op', x, py - 1, .8, '#fff'); g.font = LETTER(13); g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(String(B.d.kost[0])).width + 14; rr(g, x - w / 2, py + 13, w, 17, 8); g.fillStyle = kan ? '#7a3208' : DELFTS; g.fill(); g.fillStyle = '#fff'; g.fillText(String(B.d.kost[0]), x, py + 22); g.restore();
  }
}
function tekenBijzVector(g, B) { const h = B.niv ? B.d.hoog * (.7 + .1 * B.niv) : 40; grondschaduw(g, 0, 4, 46, 15); rr(g, -34, -h, 68, h + 6, 12); vul(g, B.niv ? '#c9b48a' : '#8a8478', LIJN, 3); ell(g, 0, -h, 24, 14); vul(g, B.d.kleur, LIJN, 3); }
/* wat er door de lucht vliegt */
function tekenBijzBom(g, p, x, y, q) {
  g.save(); g.translate(x, y); g.rotate(q * 9);
  if (p.beeldje === 'molensteen') { ell(g, 0, 0, 10, 10); vul(g, '#cfc6b4', LIJN, 2); ell(g, 0, 0, 3, 3); vul(g, '#5a4a3a', LIJN, 1); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; lijn(g, Math.cos(a) * 4, Math.sin(a) * 4, Math.cos(a) * 9, Math.sin(a) * 9, '#8a8070', 1.2); } }
  else if (p.beeldje === 'vrucht') { ell(g, 0, 0, 9, 10); vul(g, '#d9489a', LIJN, 2); ell(g, -3, -3, 3, 2.4); g.fillStyle = '#ffb0dc'; g.fill(); poly(g, [0, -9, 7, -16, 3, -8]); vul(g, '#6fbf3a', LIJN, 1.4); }
  else if (p.beeldje === 'klomp') { g.globalCompositeOperation = 'lighter'; ell(g, 0, 0, 16, 16); g.fillStyle = 'rgba(255,120,20,.45)'; g.fill(); g.globalCompositeOperation = 'source-over'; poly(g, [-8, -5, 0, -9, 8, -4, 7, 6, -2, 9, -9, 4]); vul(g, '#ff8a2a', '#5a1a0a', 2); poly(g, [-3, -3, 3, -4, 3, 2, -2, 3]); g.fillStyle = '#ffe9a0'; g.fill(); }
  else { ell(g, 0, 0, 6.4, 6.4); vul(g, '#39404f', LIJN, 1.8); ell(g, -2, -2, 1.8, 1.6); g.fillStyle = '#aab4c4'; g.fill(); }
  g.restore();
}
