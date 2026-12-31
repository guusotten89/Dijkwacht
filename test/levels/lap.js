// handmatige verbeteringen op versie 1; daarna strijkt gladstrijken() de bochten, afstanden en lengtes glad en schrijft nieuw.js
const fs = require('fs'), vm = require('vm');
const bron = fs.readFileSync(__dirname + '/versie1.js', 'utf8'), P = new Function(bron + ';return PADEN')(), op = n => P.find(p => p.naam === n);
const uitleg = [], kop = {}; { let n = 0, k = null; for (const r of bron.split('\n')) { let m; if ((m = r.match(/^  \/\* (=====.*) \*\/$/))) k = m[1]; else if ((m = r.match(/^  \/\* \d+ (.*) \*\/$/))) { uitleg[n] = m[1]; if (k) kop[n] = k; k = null; n++; } } }
const zet = (n, o, u) => { Object.assign(op(n), o); if (u) uitleg[P.indexOf(op(n))] = u; };
const achter = (a, staart) => a.concat(staart);
zet('Leeuwerikmeer', { meren: [[420, 275, 80, 42]], blikvangers: [['steencirkel', 615, 278], 'molen', 'reuzeneik'] });
zet('Schelpenlagune', { blikvangers: [['scheepswrak', 450, 470], 'vissersdorp'] });
zet('Zilverhaven', { blikvangers: [['haven', 795, 175], ['vuurtoren', 835, 45]] });
zet('Stormkaap', { blikvangers: [['vuurtoren', 885, 150], ['rotsboog', 240, 130]] });
zet('Meeuwentong', { blikvangers: ['strandfort', ['scheepswrak', 750, 420]] });
zet('Parelbaai', { blikvangers: ['vissersdorp', ['haven', 725, 325]] });
zet('Vloedwacht', { blikvangers: [['vuurtoren', 220, 60], 'strandfort', 'rotsboog'] });
{ const s = [[240, 380], [380, 400], [510, 350], [640, 390], [760, 330], [800, 210], [720, 110], [700, -30]];
  zet('Hyacintenlaan', { paden: [achter([[250, -30], [240, 90], [150, 180], [140, 290]], s), achter([[36, 410], [130, 415]], s)] }, 'van de bosrand omlaag door de hyacinten en weer omhoog; de palissade in het zuidwesten houdt niet eeuwig'); }
{ const s = [[650, 360], [780, 300], [820, 180], [990, 150]], t = [[180, 200], [310, 140], [430, 200], [510, 320]];
  zet('Schemerhart', { paden: [[[420, 570], [410, 460], [290, 400], [160, 330], ...t, ...s], [[-30, 390], [80, 380], [160, 330], ...t, ...s], [[590, 120], [595, 240], ...s]] }); }
{ const s = [[225, 370], [330, 425], [470, 435], [560, 470], [570, 570]];
  zet('Oogstfeest', { paden: [achter([[330, -30], [340, 90], [470, 125], [610, 115], [720, 150], [750, 245], [640, 295], [500, 285], [360, 270], [250, 290]], s), achter([[40, 330], [130, 360]], s)] }); }
{ const s = [[170, 340], [320, 380], [440, 300], [600, 285]];
  zet('Herfstkruising', { blikvangers: [['watermolen', 470, 115], 'herberg'], paden: [[[380, -30], [370, 85], [230, 130], [120, 220], ...s, [700, 190], [810, 130], [990, 150]], [[-30, 380], [80, 385], ...s, [700, 370], [830, 400], [890, 310], [990, 290]]] }); }
op('Wijnheuvels').paden[2] = [[990, 120], [870, 100], [740, 170], [590, 110], [470, 190], [480, 300], [540, 390], [560, 570]];
zet('Schemermoeras', { meren: [[610, 300, 48, 30], [865, 268, 46, 26]] });
op('Winterochtend').paden[1] = [[620, 240], [600, 350], [480, 430], [330, 400], [200, 350], [120, 230], [-30, 190]];
{ const s = [[250, 140], [345, 225], [380, 335], [490, 380], [600, 310], [650, 190], [770, 130], [870, 200], [870, 310], [990, 360]];
  zet('Blauwe Pas', { paden: [achter([[-30, 120], [110, 110]], s), achter([[430, 570], [410, 460], [290, 410], [180, 350], [150, 240]], s)] }); }
{ const s = [[590, 380], [470, 310], [440, 190], [310, 130], [190, 170], [170, 285], [260, 380], [420, 430], [520, 480], [530, 570]];
  zet('Dageraadkloof', { blikvangers: [['ijswaterval', 400, 30], 'ijsgrot'], paden: [achter([[990, 130], [850, 125], [740, 190], [710, 310]], s), achter([[870, 250], [840, 350], [735, 410]], s)] }, 'twee bruggen over de kloof bij zonsopkomst, en een grot in de oostwand'); }
op('Noorderlichtveld').paden[1] = [[590, -30], [610, 70], [730, 90], [780, 180], [710, 255], [600, 235], [480, 290], [390, 390], [250, 430], [140, 340], [-30, 320]];
zet('Slapend IJsmeer', { blikvangers: ['ijskasteel', ['kristalveld', 870, 415]] });
{ const s = [[410, 400], [482, 390], [620, 385], [720, 295]], a = [[215, 215], [220, 330], [310, 395]], x = [[690, 175], [810, 120], [990, 140]];
  zet('Kadekwartier', { paden: [[[-30, 150], [110, 150], ...a, ...s, ...x], [[340, -30], [340, 80], ...a, ...s, [860, 310], [990, 350]], [[488, 200], [390, 210], [345, 300], ...s, ...x]] }); }
{ const s = [[440, 340], [320, 400]], b = [[990, 350], [870, 360], [770, 290], [700, 180], [570, 140], [470, 220]], x = [[200, 340], [190, 220], [250, 120], [260, -30]];
  zet('Smedenwijk', { paden: [[...b, ...s, ...x], [...b, ...s, [170, 390], [-30, 390]], [[650, 490], [560, 415], ...s, ...x]] }, 'langs de werkplaatsen: een weg erin, twee eruit, en een zwakke schutting in het zuiden'); }
{ const L = [[190, 305], [170, 185], [280, 125], [400, 180], [480, 280], [480, 390]], R = L.map(([x, y]) => [960 - x, y]);
  zet('Klokkenwijk', { paden: [[[-30, 390], [110, 390], ...L, [400, 470], [390, 570]], [[990, 390], [850, 390], ...R, [560, 470], [570, 570]], [[900, 180], [880, 280], ...R, [400, 470], [390, 570]]] }); }
{ const s = [[400, 180], [270, 130], [150, 200], [130, 330], [-30, 370]], m = [[700, 380], [550, 400], [460, 300]];
  zet('Rozenhoven', { meren: [[500, 512, 120, 38]], blikvangers: [['kasteel', 285, 345], ['paleistuin', 620, 278]], paden: [[[990, 170], [860, 170], [780, 270], ...m, ...s], [[740, -30], [730, 80], [630, 160], [520, 190], ...s], [[890, 290], [830, 390], ...m, ...s]] }, 'de tuinen van het paleis, met een spiegelvijver en een tuinpoort'); }
op('Muurwacht').paden[1].splice(0, 3, [370, 570], [370, 470], [230, 390]);
zet('Koningsplein', { blikvangers: [['kasteel', 440, 266], 'stadspoort'] });
{ const s = [[410, 400], [560, 410], [700, 370], [840, 380], [990, 370]];
  zet('Eerste As', { paden: [[[990, 170], [870, 160], [760, 230], [630, 260], [520, 190], [430, 110], [330, 130], [270, 240], [320, 350], ...s], [[110, 170], [130, 290], [210, 390], ...s]] }, 'de eerste as valt: een sleutelgat van oost naar oost, en een grot in het westen'); }
{ const t = [[520, 285], [600, 280], [710, 270], [770, 170], [870, 150], [910, 250], [990, 300]], h = [[300, 300], [420, 292]];
  zet('Zwavelpoort', { paden: [[[-30, 140], [130, 140], [240, 200], ...h, ...t], [[-30, 390], [140, 390], ...h, ...t], [[330, -30], [330, 80], [430, 150], ...t], [[370, 500], [430, 400], ...t]], openingen: [{ pad: 3, wave: 8, soort: 'bres' }] }, 'vier wegen, een brug, een uitgang; de zuidelijke palissade houdt het langst'); }
{ const k = [[680, 330], [580, 420], [440, 410]], l = [[290, 400], [130, 390], [-30, 390]];
  zet('Kristalkloof', { rivieren: [{ pts: [[-150, 200], [60, 215], [220, 270], [390, 300], [540, 240], [690, 195], [830, 130], [960, 40], [1110, 0]], breed: 46 }],
    paden: [[[130, -30], [140, 90], [250, 160], [350, 200], [390, 305], [440, 410], [580, 420], [680, 330], [690, 190], [640, 80], [640, -30]], [[990, 400], [860, 400], ...k, ...l], [[880, 220], [850, 310], ...k, ...l]], openingen: [{ pad: 2, wave: 7, soort: 'grot' }] }); }
{ const s = [[740, 250], [630, 150], [490, 170], [410, 300]], o = [[270, 350], [140, 390], [-30, 380]], x = [[340, 410], [360, 570]];
  zet('Vuurstorm', { blikvangers: [['vulkaan', 575, 278], 'zwartfort'], paden: [[[-30, 170], [130, 160], [280, 200], [410, 300], [550, 390], [700, 370], ...s, ...x], [[350, -30], [330, 80], [280, 200], [410, 300], [550, 390], [700, 370], ...s, ...x], [[600, 570], [600, 480], [700, 370], ...s, ...o], [[885, 180], [870, 290], [800, 335], ...s, ...o]] }); }
op('Hart van de Vuurberg').paden[1].splice(0, 2, [180, -30], [200, 70]); op('Hart van de Vuurberg').paden[3][0] = [912, 400];

/* tweede ronde: blikvangers uit de weg van de knoppen, meer ruimte bij 41, 48 en 49 */
zet('Leeuwerikmeer', { blikvangers: [['steencirkel', 615, 278], ['reuzeneik', 815, 120], 'molen'] });
zet('Parelbaai', { blikvangers: [['haven', 725, 325], ['vissersdorp', 76, 320]] });
zet('Mistwaterpad', { blikvangers: [['standbeeld', 860, 300], 'waterval', 'kampement'] });
zet('Slapend IJsmeer', { blikvangers: [['kristalveld', 60, 400], 'ijskasteel'] });
zet('Rozenhoven', { meren: [[625, 283, 44, 26]], blikvangers: [['kasteel', 285, 345], ['paleistuin', 480, 508]] }, 'de tuinen van het paleis, met een vijver en een tuinpoort');
zet('Glasvlakte', { blikvangers: [['drakenskelet', 880, 310], 'obsidiaan'] });
op('Kristalkloof').rivieren[0] = { pts: [[-150, 250], [60, 258], [220, 280], [390, 300], [540, 240], [690, 195], [830, 130], [960, 40], [1110, 0]], breed: 44 };
op('Kristalkloof').paden[0].splice(0, 4, [-30, 170], [110, 160], [240, 165], [345, 205]);
zet('Vuurstorm', { blikvangers: [['vulkaan', 515, 520], 'zwartfort'] }); op('Vuurstorm').paden[2].splice(0, 2, [700, 570], [690, 480]);
P.forEach(p => p.blikvangers.sort((a, b) => Array.isArray(b) - Array.isArray(a)));

/* ---------- gladstrijken: kleine duwtjes aan de punten tot bochten, lengtes en afstanden kloppen ---------- */
const spel = fs.readFileSync('/home/claude/dijkwacht/spel.js', 'utf8'), a0 = spel.indexOf('function maakPad('), a1 = spel.indexOf('function puntOpPad(');
const maakPad = vm.runInNewContext(spel.slice(a0, a1) + ';maakPad');
function straf(p, F) {
  let s = 0; const paden = F.map(f => maakPad(f)), M = paden.map(q => { const u = []; let d = 0, i = 0; while (d <= q.len) { while (i < q.pts.length - 2 && d > q.cum[i + 1]) i++; const A = q.pts[i], B = q.pts[i + 1], f = (d - q.cum[i]) / ((q.cum[i + 1] - q.cum[i]) || 1); u.push([A.x + (B.x - A.x) * f, A.y + (B.y - A.y) * f, d]); d += 12; } return u; });
  const op = k => (p.openingen || []).some(o => o.pad === k);
  paden.forEach((q, k) => { const lo = op(k) ? 510 : 1015, hi = 1685; if (q.len < lo) s += (lo - q.len) / 4; if (q.len > hi) s += (q.len - hi) / 4;
    const m = M[k]; for (let j = 2; j < m.length - 2; j++) { const [A, B, C] = [m[j - 2], m[j], m[j + 2]], ab = Math.hypot(A[0] - B[0], A[1] - B[1]), bc = Math.hypot(B[0] - C[0], B[1] - C[1]), ca = Math.hypot(A[0] - C[0], A[1] - C[1]), o2 = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) * 2, r = o2 < 1e-6 ? 1e9 : ab * bc * ca / o2; if (r < 52) s += (52 - r) * .5; }
    for (const [x, y, d] of m) { if (y > 428 && (x < 336 || x > 754) && x > -20 && x < 980) s += 3; if (y < 68 && d > 170 && d < q.len - 170) s += 2;
      for (const v of p.rivieren || []) {} for (const [mx, my, rx, ry] of p.meren || []) if (((x - mx) / (rx + 34)) ** 2 + ((y - my) / (ry + 34)) ** 2 < 1) s += 3; } });
  for (let a = 0; a < M.length; a++) for (let c = a; c < M.length; c++) { const A = M[a], C = M[c], z = a === c, sa = [], sc = []; for (const q of A) for (const t of C) { if (z && Math.abs(q[2] - t[2]) < 260) continue; if (Math.abs(q[0] - t[0]) + Math.abs(q[1] - t[1]) < 9) { sa.push(q[2]); sc.push(t[2]); } }
    for (const q of A) { if (q[0] < 0 || q[0] > 960 || q[1] < 0 || q[1] > 540 || sa.some(d => Math.abs(d - q[2]) < 180)) continue; for (const t of C) { if (z && Math.abs(q[2] - t[2]) < 260) continue; const af = Math.hypot(q[0] - t[0], q[1] - t[1]); if (af < 96 && !sc.some(d => Math.abs(d - t[2]) < 180)) s += (96 - af) * .12; } } }
  return s;
}
let zaad = 7; const rnd = () => (zaad = (zaad * 16807) % 2147483647) / 2147483647;
P.forEach((p, i) => {
  const sleutel = q => q[0] + ',' + q[1], pt = new Map(); p.paden.forEach((f, k) => f.forEach((q, j) => { const s = sleutel(q); if (!pt.has(s)) pt.set(s, { q: [...q], o: q, vast: false }); if (j === 0 || j === f.length - 1) pt.get(s).vast = true; }));
  const idx = p.paden.map(f => f.map(q => pt.get(sleutel(q)))), F = () => idx.map(f => f.map(z => z.q)), los = [...pt.values()].filter(z => !z.vast), reg = () => los.reduce((t, z) => t + ((z.q[0] - z.o[0]) ** 2 + (z.q[1] - z.o[1]) ** 2) / 2500, 0);
  const kaal0 = straf(p, F()); let kaal = kaal0, best = kaal0; if (kaal0 < .5) return;
  for (let n = 0; n < 2600 && kaal > 0; n++) { const z = los[Math.floor(rnd() * los.length)], oud = z.q, st = n < 1300 ? 26 : 10; z.q = [Math.round(oud[0] + (rnd() - .5) * st), Math.round(oud[1] + (rnd() - .5) * st)]; const k = straf(p, F()), s = k + reg() * .6; if (s < best) { best = s; kaal = k; } else z.q = oud; }
  p.paden = F().map(f => f.map(q => [...q])); console.log(i + 1, p.naam, 'straf', kaal0.toFixed(1), '->', kaal.toFixed(1), 'grootste duw', Math.round(Math.max(...los.map(z => Math.hypot(z.q[0] - z.o[0], z.q[1] - z.o[1])))));
});

/* ---------- wegschrijven in dezelfde vorm ---------- */
const lijst = a => '[' + a.map(q => Array.isArray(q) ? '[' + q.map(v => typeof v === 'string' ? "'" + v + "'" : v).join(', ') + ']' : typeof q === 'string' ? "'" + q + "'" : q).join(', ') + ']';
let uit = 'const PADEN = [\n';
P.forEach((p, i) => { p.plekken = Math.round(14 + 12 * i / 49); if (kop[i]) uit += '  /* ' + kop[i] + ' */\n'; uit += '  /* ' + (i + 1) + ' ' + uitleg[i] + ' */\n';
  const d = ["naam: '" + p.naam + "', thema: '" + p.thema + "', plekken: " + p.plekken + ', blikvangers: ' + lijst(p.blikvangers)];
  if (p.zeevlak) d.push('zeevlak: ' + lijst(p.zeevlak)); if (p.rivieren) d.push('rivieren: [' + p.rivieren.map(r => '{ pts: ' + lijst(r.pts) + ', breed: ' + r.breed + ' }').join(', ') + ']'); if (p.meren) d.push('meren: ' + lijst(p.meren));
  d.push(p.paden.length === 1 ? 'paden: [' + lijst(p.paden[0]) + ']' : 'paden: [\n' + p.paden.map(f => '      ' + lijst(f)).join(',\n') + ']');
  if (p.openingen) d.push('openingen: [' + p.openingen.map(o => '{ pad: ' + o.pad + ', wave: ' + o.wave + ", soort: '" + o.soort + "' }").join(', ') + ']');
  if (p.plekkenXY) d.push('plekkenXY: ' + lijst(p.plekkenXY));
  uit += '  { ' + d.join(',\n    ') + ' }' + (i < P.length - 1 ? ',' : '') + '\n'; });
fs.writeFileSync(__dirname + '/nieuw.js', uit + '];\n');
