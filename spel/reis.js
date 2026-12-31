'use strict';
/* Dijkwacht: de grote reis. 50 levels door acht landen, van de Groene Heuvels tot het hart van de vulkaan, en de reiskaart waarop je ze kiest.
   Naam, thema en padindeling van elk level staan in paden.js (PADEN); hier komen de vijanden, het goud en de zwaarte erbij. */
const REGIOS = THEMAVOLGORDE.map(t => Object.assign({ id: t }, THEMAS[t]));
const BAZEN = { gras: 'bg8', zee: 'bz8', bos: 'bb8', dorp: 'bd8', jungle: 'bj8', ijs: 'bi8', stad: 'bs8', vuur: 'ko' };      // een aanvoerder aan het eind van elk land, verder geen eindbazen
const TUSSENBAAS = { 48: 'bv8' };      // alleen het Asland, het langste land, heeft er halverwege nog een
/* z = plaats op de oude schaal van 0 tot 23: zo houden soorten, goud en zwaarte hun opbouw, uitgesmeerd over 50 levels */
const zwaarte = i => i * 23 / (PADEN.length - 1);
/* Wie er in een level meedoet: wie hier voor het eerst verschijnt, een paar bekenden van het eigen volk en twee of drie zwervers uit de rest van de wereld. Geeft [type, eerste wave, minibaas?]. */
function heeftBeeld(t) { const d = VIJ[t]; return typeof SPRITES === 'undefined' || !!SPRITES['vij-' + t] && [d.kroost, d.roept].every(q => !q || !VIJ[q.t].land || SPRITES['vij-' + q.t]); }      // een monster doet pas mee als zijn beeld (en dat van zijn kroost) er is
const boekTypes = () => Object.keys(VIJ).filter(t => !VIJ[t].land || heeftBeeld(t));      // wie je kunt tegenkomen en dus in het Vijandenboek staat
const VOETVOLK = { gras: 'bg1', zee: 'bz1', bos: 'bb1', dorp: 'bd1', jungle: 'bj1', ijs: 'bi1', stad: 'bs4', vuur: 'bv1' };      // de hoofdmacht van elk land
function levelTypes(z, thema, i, waves, zaad) {      // een handvol soorten per level, uit het leger van dit land; in de eerste twee levels van een land lopen er nog bekenden mee van het land ervoor
  const nr = i + 1, r = zaadRng(zaad * 7 + 3), schud = l => l.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]), ri_ = THEMAVOLGORDE.indexOf(thema), hoeveel = Math.min(8, 4 + Math.floor(i / 9));
  const volk = Object.keys(VIJ).filter(t => VIJ[t].land === thema && VIJ[t].vanaf <= nr && VIJ[t].rol !== 'minibaas' && heeftBeeld(t)), nieuw = volk.filter(t => VIJ[t].vanaf === nr), oud = schud(volk.filter(t => !nieuw.includes(t)));
  const alle = nieuw.slice(); const licht = t => ['vechter', 'snel', 'zwerm'].includes(VIJ[t].rol) && !VIJ[t].vlieg; const basis = VOETVOLK[thema]; if (volk.includes(basis)) { if (!alle.includes(basis)) alle.push(basis); } else if (!alle.some(t => VIJ[t].rol === 'vechter')) { const v = oud.find(t => VIJ[t].rol === 'vechter'); if (v) alle.push(v); }
  for (const t of oud) if (alle.length < hoeveel && !alle.includes(t)) alle.push(t);
  if (alle.length < hoeveel && ri_ > 0) { const vorig = schud(Object.keys(VIJ).filter(t => VIJ[t].land === THEMAVOLGORDE[ri_ - 1] && VIJ[t].rol !== 'minibaas' && VIJ[t].rol !== 'reus')); while (alle.length < Math.min(hoeveel, 5) && vorig.length) alle.push(vorig.pop()); }
  alle.sort((a, b) => VIJ[a].kost - VIJ[b].kost); const eerst = alle.includes(basis) ? alle.indexOf(basis) : alle.findIndex(t => VIJ[t].rol === 'vechter' && licht(t)); if (eerst > 0) alle.unshift(alle.splice(eerst, 1)[0]);
  const laatst = Math.max(3, waves - 2); return alle.map((t, k) => [t, k < 2 ? k + 1 : Math.min(laatst, 1 + Math.ceil((k - 1) / Math.max(1, alle.length - 2) * (laatst - 1)))]);
}
const LICHT = { 6: .84, 12: .9, 18: .92, 24: .95, 34: .83, 36: .82, 38: .92, 39: .92, 40: .92, 42: .88, 44: .92, 46: .95, 47: .88, 48: .82, 49: .92, 50: .85 };      // levelnummer: minder of meer vijanden waar de simulaties een kaart te zwaar of te licht vonden
const aantalWaves = i => Math.min(18, 8 + Math.floor(i / 4.5));      // acht waves in het begin, achttien aan het eind
const sparen = i => 1 + .55 * klem((i - 4) / 5, 0, 1) - .24 * klem((i - 25) / 8, 0, 1);      // vanaf level 7 lopen de levenspunten op: dan moet je kronen sparen in de snelle ronde om verder te komen
function maakReis() {
  const laatste = PADEN.length - 1;
  return PADEN.map((P, i) => {
    const z = zwaarte(i), licht = LICHT[i + 1] || 1, regio = THEMAVOLGORDE.indexOf(P.thema), eind = i === laatste || PADEN[i + 1].thema !== P.thema;
    const L = { naam: P.naam, thema: P.thema, regio, palet: THEMAS[P.thema].palet, zaad: 101 + i * 17, wereld: {}, blikvangers: P.blikvangers, goud: Math.round((300 + 30 * z) / 5) * 5, buit: (1 + .085 * z) / Math.min(1, licht),
      waves: aantalWaves(i), b0: (24 + 4 * z) * licht, b1: (14 + 1.75 * z) * licht * Math.min(15, 7 + z / 2.8) / aantalWaves(i), menigte: 1.6 + 1.2 * klem(i / 22, 0, 1), hp: sparen(i) * (.86 + .02 * z + .0078 * z * z) * (1 + 1.05 * Math.pow(z / 23, 1.25)), kronen: 30 + 5 * i, types: levelTypes(z, P.thema, i, aantalWaves(i), 101 + i * 17) };
    const baas = eind ? BAZEN[P.thema] : TUSSENBAAS[i + 1];
    if (baas) { L.baas = true; L.baasType = baas; L.baasHp = i === laatste ? .55 : 1; L.baasLevens = i === laatste ? 20 : 6; }
    return metPaden(L, P);
  });
}
const LEVELS = maakReis();
EINDELOOS.thema = 'stad'; EINDELOOS.menigte = 1.4; EINDELOOS.blikvangers = KONINGSBRUG.blikvangers || ['kasteel', 'stadspoort'];
metPaden(EINDELOOS, KONINGSBRUG);
{ EINDELOOS.types = []; const l = Object.keys(VIJ).filter(t => VIJ[t].land && VIJ[t].rol !== 'minibaas' && heeftBeeld(t)).sort((a, b) => VIJ[a].kost - VIJ[b].kost), n = l.length; l.forEach((t, i) => EINDELOOS.types.push([t, 1 + Math.floor(Math.pow(i / n, 1.15) * 42)])); }      // de Koningsbrug ziet alle legers langskomen, van struikrover tot bottenreus

/* ---------- de reiskaart: acht platen naast elkaar die in elkaar overlopen, met een doorlopende weg ---------- */
const REGIOBREED = 960;
function regioRoute(ri) {      // de weg door een land; begint en eindigt op dezelfde hoogte, zodat de platen aansluiten
  const s = ri % 2 ? -1 : 1, a = [150, 120, 160, 130, 150, 140, 125, 150][ri] * s, b = [130, 150, 120, 150, 135, 150, 140, 110][ri] * -s;
  return [[-30, 270], [60, 270], [170, 270 + a * .55], [300, 270 + a], [430, 270 + a * .5], [520, 270 + b * .45], [650, 270 + b], [780, 270 + b * .62], [890, 272], [990, 270]];
}
function regioLevels(ri) { return LEVELS.map((L, i) => i).filter(i => LEVELS[i].regio === ri); }
let KNOPEN = null;
function reisKnopen() {
  if (KNOPEN) return KNOPEN; KNOPEN = [];
  REGIOS.forEach((R, ri) => { const p = maakPad(regioRoute(ri)), l = regioLevels(ri); l.forEach((i, k) => { const q = puntOpPad(p, 100 + (p.len - 200) * (l.length < 2 ? .5 : k / (l.length - 1))); KNOPEN[i] = { x: q.x + ri * REGIOBREED, y: q.y }; }); });
  return KNOPEN;
}
let kaartKeuze = 0;
function maakReiskaart() {
  const vak = $('k-kaart'); if (vak.dataset.klaar) return; vak.dataset.klaar = '1';
  REGIOS.forEach((R, ri) => {
    const t = el('div', 'land land-' + R.id), im = el('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.src = 'kaarten/r' + (ri + 1) + '.webp'; im.onerror = () => im.remove();
    t.style.setProperty('--x', ri * REGIOBREED); if (ri) t.classList.add('volgt'); t.append(im); vak.append(t);
  });
}
function reisMaat() {      // op een staande telefoon met camera-eiland iets groter, zodat de bovenste levels onder de knoppen vandaan blijven
  const h = $('k-rol').clientHeight, onder = Math.max(...reisKnopen().map(k => k.y)), vt = parseFloat(document.documentElement.style.getPropertyValue('--vt')) || 0;
  return h / KADER.h * (vt >= 40 && innerHeight > innerWidth && innerWidth < 600 ? Math.min(1.35, KADER.h * .93 / (onder - KADER.y0)) : 1);
}
function schaalReiskaart() { const u = reisMaat(); if (u) $('k-kaart').style.setProperty('--u', u + 'px'); return u; }
function toonLand() {      // het land dat midden in beeld is, vast rechtsboven
  const rol = $('k-rol'), u = reisMaat(); if (!u) return;
  const ri = Math.max(0, Math.min(REGIOS.length - 1, Math.floor(((rol.scrollLeft + rol.clientWidth / 2) / u - 130) / REGIOBREED))); if ($('k-land').textContent !== REGIOS[ri].naam) $('k-land').textContent = REGIOS[ri].naam;
}
function tekenKaart() {
  maakReiskaart(); const u = schaalReiskaart(), vak = $('k-kaart'), knopen = reisKnopen();
  vak.querySelectorAll('.knoop').forEach(e => e.remove());
  let verste = 0; LEVELS.forEach((L, i) => { if (i === 0 || S.sterren[i - 1] > 0) verste = i; });
  if (!tekenKaart.gekozen) { kaartKeuze = verste; tekenKaart.gekozen = true; }
  LEVELS.forEach((L, i) => {
    const open = i <= verste, b = el('button', 'knoop' + (L.baas ? ' baas' : '') + (open ? (S.sterren[i] ? ' gedaan' : ' open') : ' dicht') + (i === kaartKeuze ? ' gekozen' : ''), String(i + 1));
    b.style.setProperty('--x', knopen[i].x.toFixed(1)); b.style.setProperty('--y', knopen[i].y.toFixed(1));
    b.setAttribute('aria-label', 'Level ' + (i + 1) + ': ' + L.naam + (open ? '' : ' (nog dicht)'));
    const st = el('span', 'mini'); sterrenRij(st, i, true); b.append(st);
    if (S.sterren[i] > 0 && typeof geheimOog === 'function') b.append(geheimOog(i));      // een dicht of open oog: is het geheim van dit level gevonden?
    b.addEventListener('click', () => { kaartKeuze = i; tekenKaart(); });
    vak.append(b);
  });
  if (typeof geheimKaart === 'function') geheimKaart(vak);
  const L = LEVELS[kaartKeuze], open = kaartKeuze <= verste, totaal = sterrenTotaal(), nr = String(kaartKeuze + 1).padStart(2, '0');
  $('k-tel').textContent = totaal + ' van ' + LEVELS.length * 5 + ' sterren';
  $('k-naam').textContent = L.naam;
  $('k-regio').textContent = REGIOS[L.regio].naam + ' · level ' + (kaartKeuze + 1) + ' van ' + LEVELS.length;
  $('k-details').textContent = L.waves + ' waves · ' + L.kronen + ' kronen bij de eerste winst' + (L.baas ? (kaartKeuze === LEVELS.length - 1 ? ' · eindgevecht met de Dodenkoning' : ' · een aanvoerder bewaakt de doorgang') : '') + (L.bijzonder && typeof BIJZONDER !== 'undefined' && BIJZONDER[L.bijzonder.s] ? ' · hier staat ' + BIJZONDER[L.bijzonder.s].naam : '');
  const pr = $('k-prent'); pr.hidden = !KAARTLAP[kaartKeuze + 1]; if (!pr.hidden) pr.style.backgroundPosition = (kaartKeuze % 10) / 9 * 100 + '% ' + Math.floor(kaartKeuze / 10) / 5 * 100 + '%';      // een vel met alle kaarten in het klein
  if (open && KAARTLAP[kaartKeuze + 1]) haalPlaat('k' + nr);      // alvast laden, dan staat het landschap er meteen
  sterrenRij($('k-sterren'), kaartKeuze); tekenProeven(kaartKeuze);
  toonUitrusting('k-plek');
  for (const id of ['k-speel', 'k-speel2']) { const sp = $(id); sp.disabled = !open; sp.className = 'koop speel' + (open ? '' : ' arm'); sp.textContent = !open ? 'Win eerst level ' + kaartKeuze : kaartProef ? 'Speel voor de ' + (kaartProef === 4 ? 'vierde' : 'vijfde') + ' ster' : id === 'k-speel2' ? 'Speel level ' + (kaartKeuze + 1) : 'Speel ' + L.naam; }
  const rol = $('k-rol'), naarX = knopen[kaartKeuze].x * u + 130 * u - rol.clientWidth / 2;
  if (!tekenKaart.gerold) { tekenKaart.gerold = true; setTimeout(() => { rol.scrollLeft = Math.max(0, naarX); toonLand(); }, 30); }
  if (!tekenKaart.luistert) { tekenKaart.luistert = true; rol.addEventListener('scroll', toonLand, { passive: true }); } toonLand();
}
/* gegevens voor de renderpijplijn: de acht platen van de reiskaart (nummers 801 tot 808) */
/* Het water op de reiskaart: een stroom langs de noordkant en een langs de zuidkant lopen door alle acht platen (op de naad altijd even hoog en even breed), en in elk land vlechten twee dwarsstromen
   ze aan elkaar, onder de weg door. Zo ligt elk groot bouwwerk op een eigen eiland. Punten [x, y, breed] voor een even land; in een oneven land staat alles op zijn kop. */
const REGIOWATER = [
  [[-150, 40, 90], [70, 40, 90], [170, 14, 78], [300, -14, 84], [430, 4, 84], [560, -14, 76], [660, -30, 76], [790, 8, 84], [890, 40, 90], [1110, 40, 90]],
  [[-150, 500, 90], [70, 500, 90], [180, 540, 96], [310, 570, 100], [450, 560, 96], [610, 520, 118], [760, 508, 104], [890, 500, 90], [1110, 500, 90]],
  [[440, 10, 74], [418, 90, 58], [398, 170, 50], [410, 235, 48], [475, 278, 46], [540, 325, 50], [580, 390, 60], [612, 460, 80], [620, 520, 100]],
  [[140, 24, 70], [184, 110, 56], [184, 200, 48], [168, 262, 44], [132, 318, 44], [104, 390, 54], [96, 440, 66], [100, 500, 80]],
  [[872, 30, 76], [884, 110, 54], [858, 200, 47], [824, 262, 45], [822, 330, 48], [842, 410, 60], [858, 500, 84]]
];
const REGIOSTROMEN = [[2, 3], [2, 3, 4], [2, 4], [2, 3], [2, 3, 4], [2, 4], [2, 3, 4], [2, 3]];      // welke dwarsstromen elk land heeft
const REGIOBLIK = { gras: [['molen', 92], ['boerderij', 92]], zee: [['vuurtoren', 88], ['haven', 92]], bos: [['reuzenboom', 100], ['elfenpoort', 74]], dorp: [['dorpsplein', 96], ['watermolen', 88]], jungle: [['tempel', 104], ['standbeeld', 84]], ijs: [['ijskasteel', 104], ['ijswaterval', 96]], stad: [['kasteel', 108], ['kathedraal', 94]], vuur: [['vulkaan', 112], ['burcht', 104]] };
function regioGegevens() {
  const spl = l => { const uit = []; for (let i = 0; i < l.length - 1; i++) { const a = l[Math.max(0, i - 1)], b = l[i], c = l[i + 1], d = l[Math.min(l.length - 1, i + 2)], m = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 30)); for (let j = 0; j < m; j++) { const t = j / m; uit.push([0, 1, 2].map(z => Math.round(.5 * (2 * b[z] + (c[z] - a[z]) * t + (2 * a[z] - 5 * b[z] + 4 * c[z] - d[z]) * t * t + (3 * b[z] - a[z] - 3 * c[z] + d[z]) * t * t * t)))); } } uit.push(l[l.length - 1]); return uit; };
  return REGIOS.map((R, ri) => { const p = maakPad(regioRoute(ri)), n = v => Math.round(v * 10) / 10, om = y => ri % 2 ? 540 - y : y, rivieren = [];
    const stromen = REGIOSTROMEN[ri], bx = stromen.includes(4) ? 694 : 752; for (const l of [0, 1, ...stromen].map(i => REGIOWATER[i])) { const q = spl(l), dik = R.id === 'zee' ? x => 1 + .45 * Math.max(0, 1 - Math.abs(x - 480) / 300) : () => 1; for (let i = 0; i < q.length - 1; i++) { const u = q[i], v = q[i + 1], kruis = Math.min(...p.pts.map(a => Math.hypot(a.x - u[0], a.y - om(u[1])))) < 110; rivieren.push({ breed: Math.round((u[2] + v[2]) / 2 * (kruis ? 1 : dik(u[0]))), pts: [[u[0], om(u[1])], [u[0], om(u[1])], [v[0], om(v[1])], [v[0], om(v[1])]] }); } }      // dubbele punten: dan rekt de motor de losse stukken niet op
    const [A, B] = REGIOBLIK[R.id], blikvangers = [{ soort: A[0], x: 288, y: ri % 2 ? 372 : 188, r: A[1] }, { soort: B[0], x: bx, y: ri % 2 ? 196 : 360, r: B[1] }];
    return { nr: 801 + ri, naam: 'reiskaart ' + R.id, thema: R.id, zaad: 900 + ri * 13, paden: [{ pts: p.pts.map(a => [n(a.x), n(a.y)]), opening: null }], plekken: [], water: { rivieren, meren: [], zee: null }, blikvangers, openingen: [], uitgangen: [], vrij: ri ? [[62, 205, 16]] : [[62, 205, 16], [250, 470, 40]] }; });
}
