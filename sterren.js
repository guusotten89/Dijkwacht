'use strict';
/* Dijkwacht: vijf sterren per level en wat je ermee koopt.
   Ster 1 tot 3: win het level, hoe minder levens je verliest hoe beter; drie sterren is geen enkel leven verliezen.
   Ster 4 (de proef): hetzelfde level, maar alleen met de torens die de proef toestaat.
   Ster 5 (de lange wave): alle vijanden achter elkaar door, zonder rust, met minder bouwplaatsen.
   Sterren geef je uit in de werkplaats aan helden, boeren en spreuken. Kronen kunnen daar niet voor, en je mag je sterren altijd gratis terugnemen en anders verdelen. */
const STERPRIJS = [1, 2, 2, 3, 4];      // vijf rangen per spoor, samen twaalf sterren
const PROEFREGELS = [
  { t: ['boog'], naam: 'Alleen Elfentorens' },
  { t: ['mortier'], naam: 'Alleen Dwergenmortieren', grond: true },
  { t: ['magie'], naam: 'Alleen Tovenaarstorens' },
  { t: ['mortier', 'kazerne'], naam: 'Alleen Mortieren en Kazernes', grond: true },
  { t: ['boog', 'kazerne'], naam: 'Alleen Elfentorens en Kazernes' },
  { t: ['magie', 'kazerne'], naam: 'Alleen Tovenaars en Kazernes' }
];
const PROEF = { 4: { levens: 10, goud: 1.25, hp: [1.75, 1.12] }, 5: { levens: 10, goud: 1.7, hp: [1.7, 1.02], plekken: .6 } };      // hp: levenspunten van de vijanden bij level 1 en vanaf level 30, daartussen glijdt het
const proefHp = (p, i) => PROEF[p].hp[0] + (PROEF[p].hp[1] - PROEF[p].hp[0]) * klem(i / 29, 0, 1) - (LEVELS[i].baas ? .36 : 0) - (i > 44 ? .08 : 0);      // met een veldheer erbij mag het gewone volk iets lichter
const proefWaves = L => Math.max(9, L.waves);      // zoveel golven rollen er zonder pauze over elkaar heen
const PROEFNAAM = { 4: 'De proef', 5: 'De lange wave' };
const proefRegel = i => PROEFREGELS[(i + Math.floor(i / 6)) % PROEFREGELS.length];
const sterrenVan = i => S.sterren[i] + (S.proef[4][i] ? 1 : 0) + (S.proef[5][i] ? 1 : 0);
const sterAan = (i, s) => s <= 3 ? S.sterren[i] >= s : !!S.proef[s][i];
const sterrenTotaal = () => LEVELS.reduce((n, L, i) => n + sterrenVan(i), 0);
const proefOpen = i => S.sterren[i] >= 3;      // de vierde en vijfde ster komen vrij na drie sterren
const torenOpen = s => !(typeof G !== 'undefined' && G && G.torensMag) || G.torensMag.includes(s);

/* Sporen die je met sterren koopt. Elke rang is een eigen verbetering. */
const STERSPOREN = [
  { id: 'boeren', naam: 'Boeren', beeld: 'boeren', rang: [['Dikke wambuizen', 'Boeren hebben 40% meer levenspunten'], ['Een buurman extra', 'Er komen drie boeren in plaats van twee'], ['Geslepen hooivorken', 'Boeren doen 60% meer schade'], ['Doorzetters', 'Vier boeren, en ze blijven 12 s langer'], ['Boerenridders', 'Je boeren komen in harnas, met dubbele levenspunten']] },
  { id: 'vuur', naam: 'Vuurregen', beeld: 'vuur', rang: [['Vijfde vuurbol', 'Er valt een vuurbol meer'], ['Heter vuur', '30% meer schade'], ['Zeven vuurbollen', 'Er vallen er nog twee bij'], ['Smeulende aarde', 'Elke inslag laat een brandende plek achter'], ['Vuurstorm', 'Elf vuurbollen met een grotere klap']] },
  { id: 'vloed', naam: 'Springvloed', beeld: 'vloed', rang: [['Sterke stroom', 'Spoelt vijanden 30% verder terug'], ['Wrakhout', 'De golf doet drie keer zoveel schade'], ['Brede golf', 'Een derde breder'], ['Modder', 'Vijanden blijven 9 s traag en liggen even stil'], ['Tweede golf', 'Er rolt een tweede golf achteraan']] },
  { id: 'reus', naam: 'Steenreus', beeld: 'reus', rang: [['Graniet', '40% meer levenspunten'], ['Geduld van steen', 'Blijft 12 s langer staan'], ['Zware vuisten', '50% meer schade'], ['Aardschok', 'Bij het opstaan krijgt iedereen eromheen een klap'], ['Broers', 'Er staan twee reuzen op']] },
  { id: 'tijd', naam: 'Stilstand', beeld: 'tijd', rang: [['Langere tik', 'De tijd staat een seconde langer stil'], ['Vlugge handen', 'Je torens schieten sneller zolang de tijd stilstaat'], ['Diepe stilte', 'Nog een seconde erbij'], ['Broos', 'Vijanden krijgen tien seconden lang 12% meer schade'], ['Tijdwinst', 'Je andere spreuk en je heldkracht zijn meteen half opgeladen']] },
  { id: 'kalm', naam: 'Kalme geest', beeld: 'tijd', rang: [1, 2, 3, 4, 5].map(n => ['Rang ' + n, 'Alle spreuken zijn ' + 6 * n + '% eerder klaar']) },
  { id: 'wild', naam: 'Vriend van het wild', beeld: 'boeren', rang: [1, 2, 3, 4, 5].map(n => ['Rang ' + n, 'Opgeroepen dieren en reuzen zijn ' + 10 * n + '% sterker']) }
];
const ST = id => S.st[id] | 0;      // rang van een sterrenspoor, ook van de heldsporen ('held-<held>-<spoor>')
const sterKosten = n => STERPRIJS.slice(0, n).reduce((a, b) => a + b, 0);
const sterUitgegeven = () => Object.values(S.st).reduce((n, r) => n + sterKosten(r), 0);
const sterVrij = () => Math.max(0, sterrenTotaal() - sterUitgegeven());
function koopSter(id) { const r = ST(id); if (r >= 5 || sterVrij() < STERPRIJS[r]) return false; S.st[id] = r + 1; return true; }
function sterIds() { const u = STERSPOREN.map(s => s.id); for (const h of HELDVOLGORDE) for (const s of HELDSPOREN) u.push(heldSpoorId(h, s.id)); return u; }

/* ---------- een proef starten ---------- */
/* minderPlekken: om en om een bouwplaats dicht, gespreid over de kaart. De dichte plaatsen krijgen een versperring. */
function minderPlekken(plekken, deel, rng) {
  const over = plekken.slice(), weg = [], n = Math.max(8, Math.round(plekken.length * deel));
  while (over.length > n) {      // steeds de plek weg die het dichtst bij een andere ligt: zo blijft de verdeling eerlijk
    let k = 0, bd = 1e9; over.forEach((p, i) => { let d = 1e9; for (const q of over) if (q !== p) d = Math.min(d, Math.hypot(p.x - q.x, p.y - q.y)); d += rng() * 26; if (d < bd) { bd = d; k = i; } });
    weg.push(over.splice(k, 1)[0]);
  }
  over.blik = plekken.blik; return [over, weg];
}
const proefVoortgang = () => klem((G.wave - 1 + (G.volgendeIn == null ? (G.wachtrij.length ? .5 : 1) : 1 - G.volgendeIn / G.volgendeMax)) / G.waves.length, 0, 1);
function tekenVersperringen(g) { for (const p of G.dicht || []) if (!tekenSprite(g, 'leven-versperring', 'rust', 0, p.x, p.y + 4, p.x > 480 ? -1 : 1, 1)) { g.save(); g.translate(p.x, p.y); for (const s of [1, -1]) { lijn(g, -17 * s, 6, 15 * s, -12, LIJN, 8); lijn(g, -17 * s, 6, 15 * s, -12, '#a8733c', 5); } g.restore(); } }

/* ---------- tekenen in de menu's ---------- */
function sterrenRij(vak, i, klein) { vak.textContent = ''; for (let s = 1; s <= 5; s++) vak.append(el(klein ? 'i' : 'span', (klein ? '' : 'ster ') + (sterAan(i, s) ? 'aan' : ''))); vak.setAttribute('role', 'img'); vak.setAttribute('aria-label', sterrenVan(i) + ' van 5 sterren'); }
let kaartProef = 0;      // 0: gewoon, 4: de proef, 5: de lange wave
function tekenProeven(i) {
  const vak = $('k-proeven'), open = proefOpen(i); vak.textContent = ''; if (!open) kaartProef = 0;
  const keuze = (p, titel, wat, gehaald) => {
    const dicht = p && !open, b = el('button', 'proefknop' + (kaartProef === p ? ' gekozen' : '') + (dicht ? ' dicht' : '') + (gehaald ? ' gehaald' : '')), t = el('span'), st = el('span', 'proefster');
    for (let s = p || 1; s <= (p || 3); s++) st.append(el('i', sterAan(i, s) ? 'aan' : ''));
    t.append(el('b', '', titel), el('i', '', wat)); b.append(st, t); b.disabled = dicht; b.setAttribute('aria-pressed', kaartProef === p ? 'true' : 'false');
    b.addEventListener('click', () => { kaartProef = p; tekenKaart(); }); vak.append(b);
  };
  keuze(0, 'Het level', 'Drie sterren als je geen leven verliest', S.sterren[i] >= 3);
  keuze(4, 'Vierde ster', open ? proefRegel(i).naam : 'Haal eerst drie sterren', S.proef[4][i]);
  keuze(5, 'Vijfde ster', open ? 'Een lange wave zonder rust, minder bouwplaatsen' : 'Haal eerst drie sterren', S.proef[5][i]);
}
function sterKnop(id, naam, dicht) {
  const r = ST(id), kn = el('button', 'koop'); if (r >= 5) { kn.className = 'koop vol'; kn.textContent = 'Vol'; kn.disabled = true; return kn; }
  const p = STERPRIJS[r]; kn.append(el('span', 'ster aan'), document.createTextNode(p)); kn.setAttribute('aria-label', naam + ' kopen voor ' + p + (p === 1 ? ' ster' : ' sterren'));
  if (dicht || sterVrij() < p) kn.classList.add('arm'); if (dicht) kn.disabled = true;
  kn.addEventListener('click', () => { if (dicht || !koopSter(id)) return; bewaar(); geluidKlaar(); piep(784, .1, 'triangle', .05, 1175); tekenWerkplaats(); }); return kn;
}
function tekenSterwinkel(lijst) {      // tabblad Boeren en spreuken
  for (const s of STERSPOREN) {
    const r = ST(s.id), k = el('div', 'tegel kaartje sterkaart'), kop = el('div', 'sterkop'), cv = el('canvas'), sp = SPREUKEN[s.id], open = !sp || spreukOpen(s.id); cv.width = 88; cv.height = 88;
    const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); if (s.id === 'kalm') icoon(g, 'hart', 22, 22, 1.2); else if (s.id === 'wild') tekenPoot(g); else spreukIcoon(g, s.id === 'boeren' ? 'versterking' : s.id, 22, 22, 1.3);
    const t = el('div', 'stertekst'); t.append(el('h3', '', s.naam), el('p', 'onder', s.id === 'boeren' ? 'Boeren te hulp roepen, op of naast het pad' : sp ? (open ? sp.wat : 'Win eerst level ' + (sp.eis + 1) + ' voor deze spreuk') : r ? s.rang[r - 1][1] : 'Werkt voor alles tegelijk')); kop.append(cv, t, sterKnop(s.id, s.naam, !open)); k.append(kop);
    if (sp || s.id === 'boeren') { const ol = el('div', 'mijlen'); s.rang.forEach(([naam, wat], i) => { const m = el('div', 'mijl' + (i < r ? ' op' : i === r ? ' volgend' : '')); m.append(el('span', 'stap', i < r ? '✓' : String(i + 1)), el('span', 'mwat')); m.lastChild.append(el('b', '', naam), document.createTextNode(' ' + wat)); ol.append(m); }); k.append(ol); }
    else { k.append(rangBalk(r)); if (r < 5) k.append(el('p', 'eff', 'Volgende: ' + s.rang[r][1].toLowerCase())); }
    lijst.append(k);
  }
}
function tekenPoot(g) { g.fillStyle = '#7a5230'; ell(g, 22, 28, 8, 6.5); g.fill(); for (const [x, y] of [[11, 20], [17.5, 14], [26.5, 14], [33, 20]]) { ell(g, x, y, 3.4, 4.6); g.fill(); } }
function rangBalk(r) { const m = el('div', 'rangbalk'); for (let i = 0; i < 5; i++) m.append(el('i', i < r ? 'aan' : '')); return m; }
function sterTerug() { S.st = {}; bewaar(); piep(392, .2, 'triangle', .05, 262); tekenWerkplaats(); }
