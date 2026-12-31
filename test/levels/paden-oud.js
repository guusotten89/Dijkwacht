'use strict';
/* Dijkwacht: de padindelingen. Elk level heeft zijn eigen kaart; elk pad is een lijst punten van begin tot eind.
   Waar paden samenvallen gebruiken ze exact dezelfde punten. Pad 0 is altijd vanaf het begin open (de held en de eindbaas gebruiken het).
   velden: paden, plekken (aantal bouwplaatsen), rivier en vulkaan (overschrijven de wereldinstelling), plekkenXY (vaste bouwplaatsen),
   openingen: [{ pad, wave, soort: 'boot' | 'grot' | 'poort' | 'bres' }]: dat pad gaat pas vanaf die wave open. */
const PADEN = [
  /* 1 Havenbaai: een rustige dubbele bocht langs het strand */
  { plekken: 14, paden: [[[-30, 170], [150, 165], [290, 200], [340, 310], [450, 395], [600, 375], [660, 260], [750, 170], [870, 200], [990, 215]]] },
  /* 2 Meeuwenklif: van boven naar rechts, een brug halverwege */
  { plekken: 15, rivier: [[655, -20], [630, 110], [600, 225], [590, 350], [610, 460], [600, 560]],
    paden: [[[420, -30], [410, 85], [290, 140], [160, 200], [150, 320], [280, 390], [420, 340], [530, 250], [670, 215], [790, 270], [830, 380], [990, 400]]] },
  /* 3 Heuvelrust: slingerpad over de heuvels, van rechts naar links */
  { plekken: 15, paden: [[[990, 330], [860, 325], [790, 215], [660, 140], [530, 185], [520, 310], [590, 420], [450, 450], [330, 380], [350, 250], [250, 150], [120, 200], [110, 320], [-30, 360]]] },
  /* 4 Molenbeek: een weg over de beek; halverwege legt er een boot aan */
  { plekken: 16, rivier: [[725, -20], [700, 120], [712, 270], [695, 410], [710, 560]],
    paden: [
      [[-30, 130], [130, 140], [235, 225], [200, 340], [310, 415], [450, 370], [470, 240], [560, 170], [705, 175], [830, 210], [860, 320], [990, 360]],
      [[698, 385], [580, 425], [450, 370], [470, 240], [560, 170], [705, 175], [830, 210], [860, 320], [990, 360]]],
    openingen: [{ pad: 1, wave: 5, soort: 'boot' }] },
  /* 5 Schapenpas: twee ingangen, samen verder */
  { plekken: 16, paden: [
      [[-30, 180], [110, 190], [215, 270], [220, 390], [350, 430], [480, 380], [510, 260], [630, 190], [760, 230], [800, 350], [990, 390]],
      [[470, -30], [460, 85], [340, 130], [215, 270], [220, 390], [350, 430], [480, 380], [510, 260], [630, 190], [760, 230], [800, 350], [990, 390]]] },
  /* 6 Zwammenwoud: de weg splitst en komt weer samen */
  { plekken: 17, rivier: [[545, -20], [530, 110], [545, 230], [525, 350], [540, 460], [530, 560]],
    paden: [
      [[-30, 290], [90, 290], [180, 240], [260, 150], [390, 125], [475, 215], [600, 235], [690, 150], [800, 165], [850, 260], [990, 280]],
      [[-30, 290], [90, 290], [180, 340], [250, 420], [380, 425], [460, 340], [590, 345], [690, 410], [800, 370], [850, 260], [990, 280]]] },
  /* 7 Fluisterlaan: een lange laan; de palissade in het zuidwesten houdt niet eeuwig */
  { plekken: 17, paden: [
      [[400, -30], [390, 80], [270, 130], [140, 170], [130, 285], [250, 350], [400, 325], [500, 220], [630, 160], [770, 200], [790, 320], [670, 390], [570, 460], [560, 570]],
      [[34, 405], [130, 400], [250, 350], [400, 325], [500, 220], [630, 160], [770, 200], [790, 320], [670, 390], [570, 460], [560, 570]]],
    openingen: [{ pad: 1, wave: 4, soort: 'bres' }] },
  /* 8 Trollenbrug: twee wegen en maar een brug */
  { plekken: 18, rivier: [[500, -20], [520, 130], [500, 280], [515, 420], [495, 560]],
    paden: [
      [[-30, 130], [130, 125], [270, 160], [310, 260], [410, 290], [505, 285], [610, 290], [700, 200], [800, 135], [890, 210], [850, 320], [745, 385], [660, 465], [650, 570]],
      [[-30, 380], [100, 390], [220, 370], [310, 260], [410, 290], [505, 285], [610, 290], [700, 200], [800, 135], [890, 210], [850, 320], [745, 385], [660, 465], [650, 570]]] },
  /* 9 Sneeuwpoort: een lus van beneden sluit aan op de bergweg */
  { plekken: 18, paden: [
      [[-30, 140], [120, 135], [270, 170], [340, 285], [470, 350], [600, 290], [640, 170], [770, 120], [870, 200], [850, 320], [990, 380]],
      [[440, 570], [430, 465], [290, 420], [140, 380], [130, 260], [270, 170], [340, 285], [470, 350], [600, 290], [640, 170], [770, 120], [870, 200], [850, 320], [990, 380]]] },
  /* 10 IJskloof: twee bruggen over de kloof, en een grot in de noordwand */
  { plekken: 19, rivier: [[340, -20], [365, 130], [335, 270], [345, 410], [325, 560]],
    paden: [
      [[990, 150], [850, 140], [740, 200], [720, 320], [590, 380], [470, 310], [440, 190], [300, 130], [160, 170], [140, 290], [240, 380], [430, 430], [540, 480], [550, 570]],
      [[590, 140], [600, 250], [590, 380], [470, 310], [440, 190], [300, 130], [160, 170], [140, 290], [240, 380], [430, 430], [540, 480], [550, 570]]],
    openingen: [{ pad: 1, wave: 5, soort: 'grot' }] },
  /* 11 Stormtop: twee wegen kruisen op de top */
  { plekken: 19, paden: [
      [[-30, 150], [130, 140], [270, 170], [350, 260], [480, 290], [600, 330], [700, 420], [830, 390], [870, 275], [990, 240]],
      [[590, -30], [600, 80], [730, 120], [730, 225], [600, 225], [480, 290], [390, 390], [250, 430], [140, 340], [-30, 320]]] },
  /* 12 Kristalgang: de gang van links, en een ader die openbreekt */
  { plekken: 20, paden: [
      [[-30, 390], [90, 370], [130, 250], [250, 160], [410, 140], [520, 215], [500, 330], [570, 430], [700, 400], [740, 270], [830, 170], [990, 170]],
      [[290, 335], [310, 420], [440, 460], [570, 430], [700, 400], [740, 270], [830, 170], [990, 170]]],
    openingen: [{ pad: 1, wave: 5, soort: 'grot' }] },
  /* 13 Dwergenhal: over de brug kiezen ze elk hun eigen uitgang */
  { plekken: 20, rivier: [[545, -20], [530, 130], [545, 290], [525, 430], [540, 560]],
    paden: [
      [[380, -30], [370, 85], [230, 130], [120, 220], [170, 340], [320, 380], [440, 300], [600, 285], [700, 190], [810, 130], [990, 150]],
      [[390, 570], [390, 480], [250, 450], [170, 340], [320, 380], [440, 300], [600, 285], [700, 370], [830, 400], [890, 310], [990, 290]]] },
  /* 14 De Diepte: een lus die zichzelf kruist, en een tweede gang */
  { plekken: 21, paden: [
      [[-30, 170], [130, 160], [280, 200], [410, 300], [550, 390], [700, 370], [740, 250], [630, 150], [490, 170], [410, 300], [340, 410], [360, 570]],
      [[880, 190], [850, 300], [740, 250], [630, 150], [490, 170], [410, 300], [270, 350], [140, 390], [-30, 380]]],
    openingen: [{ pad: 1, wave: 5, soort: 'grot' }] },
  /* 15 Windgras: drie wegen door het gras, twee uitgangen */
  { plekken: 21, paden: [
      [[-30, 160], [120, 160], [240, 230], [260, 350], [390, 420], [540, 390], [650, 300], [790, 310], [870, 390], [990, 390]],
      [[370, -30], [380, 85], [240, 230], [260, 350], [390, 420], [540, 390], [650, 300], [790, 310], [870, 390], [990, 390]],
      [[990, 150], [860, 130], [730, 180], [580, 130], [480, 220], [540, 390], [560, 570]]] },
  /* 16 Ruiterskamp: twee ingangen waaieren uit naar drie uitgangen */
  { plekken: 22, paden: [
      [[-30, 280], [110, 270], [210, 170], [360, 140], [460, 240], [590, 280], [700, 190], [830, 140], [990, 150]],
      [[350, 570], [350, 460], [220, 400], [110, 270], [210, 170], [360, 140], [460, 240], [590, 280], [700, 360], [830, 390], [990, 370]],
      [[-30, 280], [110, 270], [210, 170], [360, 140], [460, 240], [480, 370], [590, 440], [610, 570]]] },
  /* 17 Zonnestenen: een drukke oversteek, en schepen op de rivier */
  { plekken: 22, rivier: [[500, -20], [485, 120], [500, 260], [480, 390], [495, 560]],
    paden: [
      [[-30, 150], [110, 150], [215, 215], [220, 330], [340, 395], [482, 390], [620, 385], [720, 295], [690, 175], [810, 120], [990, 140]],
      [[340, -30], [340, 80], [215, 215], [220, 330], [340, 395], [482, 390], [620, 385], [720, 295], [860, 310], [990, 350]],
      [[492, 200], [390, 200], [320, 290], [220, 330], [340, 395], [482, 390], [620, 385], [720, 295], [690, 175], [810, 120], [990, 140]]],
    openingen: [{ pad: 2, wave: 6, soort: 'boot' }] },
  /* 18 Dwaalmoeras: alles loopt door elkaar rond het eiland */
  { plekken: 23, paden: [
      [[990, 160], [850, 150], [725, 210], [760, 330], [640, 410], [500, 370], [470, 240], [340, 200], [220, 270], [150, 380], [-30, 400]],
      [[540, -30], [570, 90], [725, 210], [760, 330], [640, 410], [500, 370], [470, 240], [340, 200], [200, 130], [-30, 160]],
      [[990, 400], [890, 390], [760, 330], [640, 410], [500, 370], [470, 240], [340, 200], [220, 270], [150, 380], [-30, 400]]] },
  /* 19 Spookveen: twee sporen, en iets wat uit het zuiden doorbreekt */
  { plekken: 23, paden: [
      [[-30, 160], [130, 180], [270, 130], [420, 170], [460, 290], [600, 340], [725, 280], [710, 165], [840, 120], [990, 150]],
      [[-30, 380], [110, 370], [220, 290], [330, 330], [440, 430], [600, 340], [725, 280], [860, 330], [990, 370]],
      [[380, 500], [330, 420], [330, 330], [440, 430], [600, 340], [725, 280], [710, 165], [840, 120], [990, 150]]],
    openingen: [{ pad: 2, wave: 6, soort: 'bres' }] },
  /* 20 Oudburg: de ringweg van de oude stad, drie poorten eruit */
  { plekken: 24, paden: [
      [[-30, 290], [110, 285], [230, 290], [310, 400], [470, 430], [630, 395], [700, 280], [800, 170], [990, 150]],
      [[-30, 290], [110, 285], [230, 290], [310, 400], [470, 430], [630, 395], [700, 280], [850, 320], [990, 350]],
      [[560, -30], [550, 90], [440, 160], [290, 160], [230, 290], [310, 400], [470, 430], [560, 490], [570, 570]]] },
  /* 21 Koningszaal: twee vleugels ontmoeten elkaar voor de troon; de oude poort staat op springen */
  { plekken: 24, paden: [
      [[-30, 390], [110, 390], [190, 300], [160, 180], [280, 125], [400, 180], [480, 280], [480, 390], [400, 470], [390, 570]],
      [[990, 390], [850, 390], [770, 300], [800, 180], [680, 125], [560, 180], [480, 280], [480, 390], [560, 470], [570, 570]],
      [[892, 150], [875, 240], [795, 255], [800, 180], [680, 125], [560, 180], [480, 280], [480, 390], [400, 470], [390, 570]]],
    openingen: [{ pad: 2, wave: 6, soort: 'poort' }] },
  /* 22 Aspoort: vier wegen, een brug, een uitgang */
  { plekken: 25, rivier: [[610, -20], [590, 120], [605, 280], [585, 420], [600, 560]], vulkaan: [775, 435],
    paden: [
      [[-30, 140], [130, 140], [240, 200], [300, 300], [430, 290], [600, 280], [710, 260], [780, 170], [880, 190], [990, 240]],
      [[-30, 390], [140, 390], [300, 300], [430, 290], [600, 280], [710, 260], [780, 170], [880, 190], [990, 240]],
      [[390, -30], [380, 90], [440, 180], [430, 290], [600, 280], [710, 260], [780, 170], [880, 190], [990, 240]],
      [[470, 570], [460, 460], [380, 400], [430, 290], [600, 280], [710, 260], [780, 170], [880, 190], [990, 240]]] },
  /* 23 Sintelveld: de lavastroom snijdt het veld in tweeen */
  { plekken: 25, rivier: [[-20, 300], [130, 285], [290, 300], [460, 280], [650, 295], [820, 280], [980, 300]],
    paden: [
      [[-30, 150], [130, 140], [260, 190], [285, 300], [330, 405], [480, 430], [620, 390], [655, 290], [700, 180], [830, 140], [990, 160]],
      [[510, -30], [500, 85], [390, 135], [260, 190], [285, 300], [330, 405], [480, 430], [590, 490], [600, 570]],
      [[990, 390], [860, 390], [740, 430], [620, 390], [655, 290], [700, 180], [830, 140], [990, 160]]] },
  /* 24 Vuurberg: alle wegen draaien om de vulkaan */
  { plekken: 26, rivier: [[482, 330], [470, 390], [490, 470], [475, 560]], vulkaan: [480, 330],
    paden: [
      [[-30, 150], [110, 140], [220, 190], [340, 170], [480, 140], [620, 175], [670, 290], [610, 400], [480, 440], [350, 420], [230, 380], [120, 320], [-30, 320]],
      [[400, -30], [390, 70], [340, 170], [480, 140], [620, 175], [670, 290], [610, 400], [670, 480], [680, 570]],
      [[840, 160], [850, 270], [770, 310], [670, 290], [610, 400], [480, 440], [350, 420], [230, 380], [120, 320], [-30, 320]],
      [[926, 400], [800, 410], [610, 400], [480, 440], [350, 420], [230, 380], [120, 320], [-30, 320]]],
    openingen: [{ pad: 2, wave: 5, soort: 'grot' }, { pad: 3, wave: 9, soort: 'bres' }] }
];
/* Koningsbrug (snelle ronde en samen): twee wegen naar de brug; later komen er een boot en een oude poort bij. */
const KONINGSBRUG = { plekken: 22, rivier: [[665, -20], [640, 130], [655, 280], [640, 420], [655, 560]],
  paden: [
    [[-30, 140], [120, 135], [250, 180], [260, 290], [390, 310], [520, 275], [655, 275], [770, 280], [820, 170], [990, 150]],
    [[-30, 390], [130, 390], [260, 290], [390, 310], [520, 275], [655, 275], [770, 280], [860, 370], [990, 380]],
    [[644, 405], [540, 430], [410, 420], [390, 310], [520, 275], [655, 275], [770, 280], [820, 170], [990, 150]],
    [[485, 110], [400, 150], [350, 235], [390, 310], [520, 275], [655, 275], [770, 280], [860, 370], [990, 380]]],
  openingen: [{ pad: 2, wave: 5, soort: 'boot' }, { pad: 3, wave: 10, soort: 'poort' }] };

/* Welke paden zijn op wave n open? Paden zonder opening altijd. */
const openingVan = (L, pi) => (L.openingen || []).find(o => o.pad === pi);
function openPaden(L, n, aantal) { const uit = []; for (let i = 0; i < aantal; i++) { const o = openingVan(L, i); if (!o || n >= o.wave) uit.push(i); } return uit; }
/* Hang een padindeling aan een level: paden, plekken, openingen en zo nodig rivier en vulkaan. */
function metPaden(L, P) {
  L.paden = P.paden; L.plekken = P.plekken; L.openingen = P.openingen || []; if (P.plekkenXY) L.plekkenXY = P.plekkenXY;
  L.wereld = Object.assign({}, L.wereld); if (P.rivier) L.wereld.rivier = P.rivier; if (P.vulkaan) L.wereld.vulkaan = P.vulkaan;
  return L;
}

/* ---------- bouwplaatsen ----------
   Kiest plekken op tactische waarde: hoeveel pad een toren daar raakt. Binnenbochten en stroken tussen twee padstukken scoren vanzelf hoog,
   en wat al gedekt is telt steeds minder, zodat ook de in- en uitgangen aan bod komen. Een level kan met plekkenXY eigen plekken opgeven. */
const PLEKAFSTAND = 70, PLEKBEREIK = 122;
function plekVrij(paden, nat, x, y) {
  if (x < 46 || x > W - 46 || y < 104 || y > H - 40) return false;
  if (y > 430 && (x < 334 || x > 760)) return false;      // onder de knoppen linksonder en rechtsonder bouw je niet
  if (nat && nat(x, y, 30)) return false;
  for (const p of paden) for (const q of p.pts) if ((q.x - x) ** 2 + (q.y - y) ** 2 < 47 * 47) return false;
  return true;
}
function maakPlekken(paden, aantal, nat, L) {
  const uit = [], ver = (x, y) => uit.every(q => (q.x - x) ** 2 + (q.y - y) ** 2 >= PLEKAFSTAND * PLEKAFSTAND);
  const neem = (x, y) => uit.push({ x: Math.round(x), y: Math.round(y), toren: null, eig: 0, nr: 0 });
  for (const [x, y] of (L && L.plekkenXY) || []) if (uit.length < aantal && ver(x, y)) neem(x, y);
  const vk = L && L.wereld && Array.isArray(L.wereld.vulkaan) ? L.wereld.vulkaan : null, mond = [];
  ((L && L.openingen) || []).forEach(o => { const a = paden[o.pad].pts[0]; mond.push([a.x, a.y - (o.soort === 'grot' || o.soort === 'poort' ? 34 : 0), 78]); });      // vrije ruimte voor grot, poort en boot
  const M = [];                                            // meetpunten langs elk pad
  paden.forEach((p, pi) => { const later = L && openingVan(L, pi); for (let d = 10; d < p.len; d += 15) { const q = puntOpPad(p, d); if (q.x > 6 && q.x < W - 6 && q.y > 30 && q.y < H - 6) M.push({ x: q.x, y: q.y, w: (p.len - d < 300 ? 1.35 : d < 200 ? .7 : 1) * (later ? .8 : 1), n: 0 }); } });
  const kand = [];
  for (let y = 104; y <= H - 40; y += 7) for (let x = 46; x <= W - 46; x += 7) {
    if (!plekVrij(paden, nat, x, y) || mond.some(m => (m[0] - x) ** 2 + (m[1] - y) ** 2 < m[2] * m[2])) continue;
    if (vk && Math.abs(vk[0] - x) < 122 && y > vk[1] - 130 && y < vk[1] + 34) continue;
    const raakt = M.filter(m => (m.x - x) ** 2 + (m.y - y) ** 2 < PLEKBEREIK * PLEKBEREIK); if (raakt.length < 6) continue;
    if (!raakt.some(m => (m.x - x) ** 2 + (m.y - y) ** 2 < 72 * 72)) continue;      // pal langs het pad, ook voor de kazerne
    kand.push({ x, y, raakt });
  }
  while (uit.length < aantal) {
    let best = null, bw = 0;
    for (const k of kand) {
      if (k.weg || (k.weg = !ver(k.x, k.y))) continue;
      let s = 0; for (const m of k.raakt) s += m.w / (1 + .75 * m.n);
      if (uit.some(q => Math.abs(q.y - k.y) < 9 && Math.abs(q.x - k.x) < 74)) s *= 1.1;      // liever een nette rij van twee of drie
      if (s > bw) { bw = s; best = k; }
    }
    if (!best) break;
    best.weg = true; for (const m of best.raakt) m.n++; neem(best.x, best.y);
  }
  uit.sort((a, b) => a.x + a.y * .2 - b.x - b.y * .2);
  return uit.map((q, i) => (q.nr = i, q));
}
