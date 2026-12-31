'use strict';
/* Dijkwacht: de grote reis. 50 levels door acht landen, van de Groene Heuvels tot het hart van de vulkaan, en de reiskaart waarop je ze kiest.
   Naam, thema en padindeling van elk level staan in paden.js (PADEN); hier komen de vijanden, het goud en de zwaarte erbij. */
const REGIOS = THEMAVOLGORDE.map(t => Object.assign({ id: t }, THEMAS[t]));
const BAZEN = { gras: 'b1', zee: 'b0', bos: 'b2', dorp: 'b5', jungle: 'b4', ijs: 'b3', stad: 'b7', vuur: 'ko' };      // veldheer aan het eind van elk land
const TUSSENBAAS = { 28: 'b6' };      // level 28: de Moerasheks halverwege de jungle
const EIGEN = { bos: ['sp', 4], dorp: ['ru', 3], jungle: ['sp', 2], ijs: ['wo', 2], stad: ['gh', 3], vuur: ['ak', 2] };      // vijand die bij het land hoort
/* z = plaats op de oude schaal van 0 tot 23: zo houden soorten, goud en zwaarte hun opbouw, uitgesmeerd over 50 levels */
const zwaarte = i => i * 23 / (PADEN.length - 1);
/* Wie er in een level meedoet: wie hier voor het eerst verschijnt, een paar bekenden van het eigen volk en twee of drie zwervers uit de rest van de wereld. Geeft [type, eerste wave, minibaas?]. */
function heeftBeeld(t) { const d = VIJ[t]; return typeof SPRITES === 'undefined' || !!SPRITES['vij-' + t] && [d.kroost, d.roept].every(q => !q || !VIJ[q.t].land || SPRITES['vij-' + q.t]); }      // een monster doet pas mee als zijn beeld (en dat van zijn kroost) er is
const boekTypes = () => Object.keys(VIJ).filter(t => !VIJ[t].land || heeftBeeld(t));      // wie je kunt tegenkomen en dus in het Vijandenboek staat
function levelTypes(z, thema, i, waves, zaad) {
  const T = [], nr = i + 1, r = zaadRng(zaad * 7 + 3), schud = l => l.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  if (z < 10) T.push('k'); T.push('v', 'r'); if (z >= 1) T.push('kev'); if (z >= 3) T.push('vl'); if (z >= 2) T.push('sj'); if (z >= 5) T.push('dw'); if (z >= 8) T.push('tr');
  if (EIGEN[thema]) T.push(EIGEN[thema][0]); if (thema === 'stad' || thema === 'vuur') T.push('sk');
  const volk = Object.keys(VIJ).filter(t => VIJ[t].land === thema && VIJ[t].vanaf <= nr && heeftBeeld(t)), baas = volk.filter(t => VIJ[t].rol === 'minibaas' && VIJ[t].vanaf === nr), rest = volk.filter(t => VIJ[t].rol !== 'minibaas');
  const deel = (l, n) => { const nieuw = l.filter(t => VIJ[t].vanaf === nr); return nieuw.concat(schud(l.filter(t => !nieuw.includes(t))).slice(0, Math.max(1, n - nieuw.length))); };      // wat nieuw is komt zeker, de rest wisselt per kaart
  const kies = deel(rest.filter(t => VIJ[t].bende), 8), wezens = deel(rest.filter(t => !VIJ[t].bende), 3), zwerf = schud(T).slice(0, 1);      // de bende van het land is de hoofdmacht, de wezens zijn de verrassing
  if (i < 3) zwerf[0] = 'k'; const alle = [...new Set(kies.concat(wezens, zwerf))].sort((a, b) => VIJ[a].kost - VIJ[b].kost), laatst = Math.max(3, waves - 2);
  const eerst = alle.findIndex(t => VIJ[t].bende); if (eerst > 0) alle.unshift(alle.splice(eerst, 1)[0]);      // de eerste wave is altijd van de bende
  const uit = alle.map((t, k) => [t, k < 2 ? k + 1 : Math.min(laatst, 1 + Math.ceil((k - 1) / Math.max(1, alle.length - 2) * (laatst - 1)))]); baas.forEach((b, k) => uit.push([b, Math.max(4, waves - 1 - k * 2), true]));
  return uit;
}
const LICHT = { 6: .84, 12: .92, 18: .94, 34: .9, 36: .9, 39: .92, 42: .92, 48: .9, 50: .88 };      // levelnummer: minder of meer vijanden waar de simulaties een kaart te zwaar of te licht vonden
function maakReis() {
  const laatste = PADEN.length - 1;
  return PADEN.map((P, i) => {
    const z = zwaarte(i), licht = LICHT[i + 1] || 1, regio = THEMAVOLGORDE.indexOf(P.thema), eind = i === laatste || PADEN[i + 1].thema !== P.thema;
    const L = { naam: P.naam, thema: P.thema, regio, palet: THEMAS[P.thema].palet, zaad: 101 + i * 17, wereld: {}, blikvangers: P.blikvangers, goud: Math.round((300 + 30 * z) / 5) * 5, buit: (1 + .085 * z) / Math.min(1, licht),
      waves: Math.min(15, 7 + Math.floor(z / 2.8)), b0: (24 + 4 * z) * licht, b1: (14 + 1.75 * z) * licht, hp: (.86 + .02 * z + .0078 * z * z) * (1 + 1.05 * Math.pow(z / 23, 1.25)), kronen: 80 + 13 * i, types: levelTypes(z, P.thema, i, Math.min(15, 7 + Math.floor(z / 2.8)), 101 + i * 17) };
    const baas = eind ? BAZEN[P.thema] : TUSSENBAAS[i + 1];
    if (baas) { L.baas = true; L.baasType = baas; L.baasHp = i === laatste ? .55 : .15 + .022 * z; L.baasLevens = i === laatste ? 20 : 6; }
    return metPaden(L, P);
  });
}
const LEVELS = maakReis();
EINDELOOS.thema = 'stad'; EINDELOOS.blikvangers = ['kasteel', 'stadspoort'];
metPaden(EINDELOOS, KONINGSBRUG);
{ const l = Object.keys(VIJ).filter(t => VIJ[t].land && VIJ[t].rol !== 'minibaas' && heeftBeeld(t)).sort((a, b) => VIJ[a].kost - VIJ[b].kost), n = l.length; l.forEach((t, i) => { const w = 2 + Math.floor(Math.pow(i / n, 1.15) * 40); if (VIJ[t].bende || i % 3 === 0 || w > 6) EINDELOOS.types.push([t, w + (i % 3)]); }); }      // de Koningsbrug ziet alle volken langskomen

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
    const st = el('span', 'mini'); for (let s = 1; s <= 3; s++) st.append(el('i', S.sterren[i] >= s ? 'aan' : '')); b.append(st);
    if (S.uitd[i]) b.append(el('i', 'vaan'));      // uitdaging gehaald
    if (S.sterren[i] > 0 && typeof geheimOog === 'function') b.append(geheimOog(i));      // een dicht of open oog: is het geheim van dit level gevonden?
    b.addEventListener('click', () => { kaartKeuze = i; tekenKaart(); });
    vak.append(b);
  });
  if (typeof geheimKaart === 'function') geheimKaart(vak);
  const L = LEVELS[kaartKeuze], open = kaartKeuze <= verste, totaal = S.sterren.reduce((a, b) => a + b, 0), nr = String(kaartKeuze + 1).padStart(2, '0');
  $('k-tel').textContent = totaal + ' van ' + LEVELS.length * 3 + ' sterren';
  $('k-naam').textContent = L.naam;
  $('k-regio').textContent = REGIOS[L.regio].naam + ' · level ' + (kaartKeuze + 1) + ' van ' + LEVELS.length;
  $('k-details').textContent = L.waves + ' waves · ' + L.kronen + ' kronen bij de eerste winst' + (L.baas ? (kaartKeuze === LEVELS.length - 1 ? ' · eindgevecht met de Schaduwvorst' : ' · een veldheer bewaakt de doorgang') : '');
  const pr = $('k-prent'); pr.hidden = !KAARTLAP[kaartKeuze + 1]; if (!pr.hidden) pr.style.backgroundPosition = (kaartKeuze % 10) / 9 * 100 + '% ' + Math.floor(kaartKeuze / 10) / 5 * 100 + '%';      // een vel met alle kaarten in het klein
  if (open && KAARTLAP[kaartKeuze + 1]) haalPlaat('k' + nr);      // alvast laden, dan staat het landschap er meteen
  const st = $('k-sterren'); st.textContent = ''; for (let s = 1; s <= 3; s++) st.append(el('span', 'ster' + (S.sterren[kaartKeuze] >= s ? ' aan' : '')));
  const ud = $('k-uitdaging'), uit = uitdagingVan(kaartKeuze); ud.textContent = ''; ud.className = S.uitd[kaartKeuze] ? 'gehaald' : '';
  ud.append(el('span', 'lint'), document.createTextNode(S.uitd[kaartKeuze] ? 'Uitdaging gehaald: ' + uit.tekst(L).toLowerCase() : 'Uitdaging: ' + uit.tekst(L).toLowerCase() + ' (' + uitdagingKronen(L) + ' kronen)'));
  toonUitrusting('k-plek');
  for (const id of ['k-speel', 'k-speel2']) { const sp = $(id); sp.disabled = !open; sp.className = 'koop speel' + (open ? '' : ' arm'); sp.textContent = !open ? 'Win eerst level ' + kaartKeuze : id === 'k-speel2' ? 'Speel level ' + (kaartKeuze + 1) : 'Speel ' + L.naam; }
  const rol = $('k-rol'), naarX = knopen[kaartKeuze].x * u + 130 * u - rol.clientWidth / 2;
  if (!tekenKaart.gerold) { tekenKaart.gerold = true; setTimeout(() => { rol.scrollLeft = Math.max(0, naarX); toonLand(); }, 30); }
  if (!tekenKaart.luistert) { tekenKaart.luistert = true; rol.addEventListener('scroll', toonLand, { passive: true }); } toonLand();
}
/* gegevens voor de renderpijplijn: de acht platen van de reiskaart (nummers 801 tot 808) */
function regioGegevens() {
  return REGIOS.map((R, ri) => { const p = maakPad(regioRoute(ri)), blik = Object.keys(R.blik), n = v => Math.round(v * 10) / 10, L = { thema: R.id, blikvangers: [blik[0], blik[ri % 2 ? 1 : 2], blik[ri % 2 ? 4 : 3], blik[5]] };
    return { nr: 801 + ri, naam: 'reiskaart ' + R.id, thema: R.id, zaad: 900 + ri * 13, paden: [{ pts: p.pts.map(a => [n(a.x), n(a.y)]), opening: null }], plekken: [], water: { rivieren: [], meren: [], zee: R.id === 'zee' ? [[150, 640], [170, 520], [300, 470], [470, 500], [560, 560], [600, 700], [560, 820], [100, 820]] : null }, blikvangers: plaatsBlikvangers(L, [p], [], () => false, []), openingen: [], uitgangen: [], vrij: [] }; });
}
