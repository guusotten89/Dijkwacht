/* Dijkwacht: de vier torens in 3D, elk in zeven standen. Eigen ontwerp.
   gebouw-<soort>-<stand>: soort boog (elfen), magie (tovenaars), mortier (dwergen), kazerne (mensen); stand 0, 1, 2 (niveau 1 tot 3), a, b (niveau 4), a5, b5 (niveau 5).
   Elk sheet heeft twee stilstaande beelden uit hetzelfde model: 'achter' (alles) en 'voor' (borstwering en wat voor de bemanning staat); de kazerne heeft geen bemanning en alleen 'achter'. Het anker is het midden van de voet.
   Maat: 1 eenheid = 20 veldpunten breed, 17 hoog. fig.punten geeft ankerpunten voor het spel: volk (voeten van de bemanning), vlag, vlam, rook, licht, loop, kristal.
   deel-loop-<stand>: de loop van de mortier, los, zodat hij kan terugslaan (anker = draaipunt). deel-<soort>: de gekochte upgrades in drie rijkdomstrappen.
   deel-vlag-<kleur>, deel-vlam, deel-kristal: kleine lussen. */
import { THREE, Figuur, TAU, bol, capsule, doos, cilinder, kegel, ring, draai, pers, buis, ster, groep, gloed, stof, leer, metaal, glans, lichtgevend, mat } from '../lib/figuur.js';
import { vlam } from '../lib/wezen2.js';
import { wolk, pegel } from '../lib/bazen-delen.js';
import { bliksem } from '../lib/bond-delen.js';
import {
  Gebouw, tinten, goud, goudD, zilver, ijzer, ijzerD, koper, brons, houtL, hout, houtD, donker, willekeur, kristal, vlakmat, rots, stok, langs, blok, opRond, rondmuur, vlakmuur, blokkenhuis, kantelen, ringkantelen, boogstenen,
  kegeldak, dakvlak, zadeldak, plankvloer, boogpunten, liggendeboog, vloerrand, schoren, leuning, raam, deur, valhek, roosraam, stam, loof, bladrank, ton, kist, zak, kogels, tandwiel, ketel, teken, banier, schild, wapenschild, zwaard, speer, lamp, spits, treden, grond, pollen, golfvlag
} from '../lib/gebouw.js';

const PI = Math.PI, wit = stof(0xfbf6e8), inkt = mat(0x1b2440, { ruw: .5 });
const tel = s => ({ 0: 0, 1: 1, 2: 2, a: 3, b: 3, a5: 4, b5: 4 })[s];
const VOOR = PI * .5;

/* ================= Elfentoren ================= */
const E = {
  steen: tinten(0xd8d2bc, 6, .09), steenW: tinten(0xe9e6dc, 6, .06), blauw: tinten(0x3a78cf, 5, .13), groen: tinten(0x3f9a4a, 5, .14), diep: tinten(0x24664a, 5, .14), blad: tinten(0x5fae3e, 6, .2), bladD: tinten(0x2f7d46, 6, .22), bladG: tinten(0xe0b93a, 5, .16),
  bast: leer(0x9a7048, { ruw: .85 }), bastD: leer(0x6c4d3a, { ruw: .88 }), bastW: leer(0xcfc3ae, { ruw: .8 }), vloer: tinten(0xc99a5e, 4, .09), warm: 0xffd56a
};
/** spiraal van levend hout om een toren */
function spiraal(R0, R1, y0, y1, rond, dik, m, o = {}) { const p = [], n = 16; for (let i = 0; i <= n; i++) { const u = i / n, a = (o.a ?? 0) + rond * TAU * u, R = R0 + (R1 - R0) * u; p.push([Math.sin(a) * R, y0 + (y1 - y0) * u, Math.cos(a) * R]); } return stam(p, [dik, dik * .85, dik * .6], m, { ribbels: 5, zijden: 14, stappen: 90, diep: .12 }); }
function wortels(n, R, h, m, o = {}) { const g = groep({}); for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU + (o.fase ?? 0); if (o.sla && o.sla(((a + PI) % TAU) - PI)) continue; g.add(stam([[Math.sin(a) * R * .5, h, Math.cos(a) * R * .5], [Math.sin(a) * R * .85, h * .42, Math.cos(a) * R * .8], [Math.sin(a + .15) * R * 1.32, .05, Math.cos(a + .15) * R * 1.1]], [.2, .15, .05], m, { ribbels: 4, zijden: 12, zaad: i })); } return g; }
/** grote sierlijke kruisboog op een voet; schiet naar +Z */
function kruisboogG(s, o = {}) {
  const m = o.m ?? leer(0x7a4b2a), z = o.sier ?? zilver, g = groep({ pos: o.pos, rot: o.rot, schaal: s }), k = groep({ pos: [0, .42, 0], rot: [o.neer ?? .12, 0, 0] });
  g.add(draai([[.2, 0], [.1, .08], [.07, .25], [.11, .4]], z, { zijden: 12 }));
  k.add(doos(.15, .13, 1.0, m, { rond: .04 }), doos(.05, .05, 1.02, z, { rond: .02, pos: [0, .07, 0] }));
  for (const q of [1, -1]) k.add(buis([[0, 0, .42], [q * .3, .02, .5], [q * .56, .02, .3], [q * .66, .02, .42]], .048, z), pers([[0, 0], [q * .12, .1, q * .14, 0], [q * .02, .26]], .05, goud, { pos: [q * .64, 0, .42], rot: [PI / 2, 0, 0] }), stok([q * .62, .03, .36], [0, .07, -.28], .014, wit));
  k.add(stok([0, .11, -.3], [0, .11, .62], .028, houtL), langs(kegel(.075, .2, goud, { pos: [0, .11, .7], zijden: 4 }), [0, 0, 1])); g.add(k); return g;
}
/** groot verguld blad als dakpunt of ornament */
const pinakelblad = (s, m, o) => groep(o, pers([[0, 0], [0, s, s * .5, s * .35], [0, 0, -s * .5, s * .35]], .06, m, { rand: .02 }), pers([[0, 0], [s * .34, s * .55, s * .36, s * .1], [0, s * .2]], .05, m, { rand: .015 }), pers([[0, 0], [-s * .34, s * .55, -s * .36, s * .1], [0, s * .2]], .05, m, { rand: .015 }));

function bouwBoog(st) {
  const f = new Gebouw(), n = tel(st), a = st[0] === 'a', b = st[0] === 'b', F = [2.0, 2.42, 2.85, 3.2, 3.4][n], R = [1.06, 1.12, 1.2, 1.22, 1.3][n], pl = .86;
  f.a(grond(1.4, { plat: .82, kleuren: E.steen, zaad: 3 + n }), pollen([[-1.2, .55], [1.18, .6], [-.8, .98], [.75, 1.0], [1.35, 0]], .2, E.blad));
  const leun = (sier, m, m2) => { const k = { plat: pl, m, m2, knop: sier, h: .36 }; f.a(leuning('elf', R * .96, F, VOOR, TAU - VOOR, k)); f.v(leuning('elf', R * .96, F, -VOOR, VOOR, k)); };
  const vloer = (kl, rand, sch, r0) => f.a(plankvloer(R, { y: F, plat: pl, kleuren: kl }), vloerrand(R * .99, F - .06, .055, rand, { plat: pl }), schoren(11, r0, R, F - .08, .62, .055, sch, { plat: pl, knop: rand }));
  if (n < 3) {
    const st1 = n === 2 ? E.steenW : E.steen;
    f.a(rondmuur({ y: .06, h: .5, R0: .98, R1: .86, rij: .25, plat: .94, kleuren: E.steen, zaad: 5 }), treden(.56, 3, E.steenW, { pos: [0, .05, .84], trede: .11, diepte: .16 }));
    if (n === 0) {
      f.a(stam([[0, .3, 0], [.04, 1.1, 0], [-.02, F - .1, 0]], [.8, .56, .74], E.bast, { ribbels: 9, diep: .07, draai: .35 }), wortels(8, .8, .75, E.bast, { sla: q => Math.abs(q) < .5 }));
      f.a(raam(.2, .36, { pos: [-.32, 1.2, .52], rot: [0, -.5, 0], lijst: houtL }), raam(.2, .36, { pos: [.36, 1.42, .5], rot: [0, .6, 0], lijst: houtL }));
      f.a(stam([[.3, 1.35, -.2], [.86, 1.75, -.42], [.92, 2.45, -.62]], [.2, .15, .09], E.bast, { ribbels: 5 }), stam([[-.3, 1.5, -.3], [-.72, 1.95, -.6], [-.7, 2.5, -.72]], [.15, .1, .06], E.bast, { ribbels: 5 }));
      f.a(loof(.56, .42, .46, { kleuren: E.blad, zaad: 3, pos: [.84, 2.85, -.62] }), loof(.42, .34, .36, { kleuren: E.blad, zaad: 5, pos: [-.66, 2.78, -.78] }), loof(.34, .28, .3, { kleuren: E.blad, zaad: 9, pos: [.3, 3.02, -.95] }));
      f.a(bladrank([[-.62, .5, .62], [-.6, 1.0, .5], [-.45, 1.45, .45], [-.55, 1.85, .5]], { n: 11 }));
      vloer(E.vloer, houtL, hout, .5); leun(goud, houtL, hout); f.punt('vlag', [-.88, F + .75, -.5]); f.a(stok([-.88, F - .1, -.5], [-.88, F + .8, -.5], .03, hout), bol(.05, goud, { pos: [-.88, F + .83, -.5] }));
    } else {
      f.a(rondmuur({ y: .55, h: F - .62, R0: n === 2 ? .82 : .74, R1: n === 2 ? .7 : .62, kleuren: st1, zaad: 8 + n, gaten: [{ a: 0, y: .55, b: .5, h: .85 }] }), spiraal(.86, .8, .35, F - .1, n === 2 ? 1.35 : 1.1, .15, E.bast, { a: 1.1 }), wortels(7, .86, .55, E.bast, { sla: q => Math.abs(q) < .55 }));
      f.a(opRond(raam(.24, .46, { lijst: E.steenW[0] }), -.55, n === 2 ? .8 : .7, 1.25), opRond(raam(.24, .46, { lijst: E.steenW[0] }), .62, n === 2 ? .77 : .67, 1.5));
      if (n === 2) f.a(opRond(raam(.22, .42, { lijst: E.steenW[0] }), -.1, .72, 1.95), vloerrand(.79, 1.82, .05, goud), vloerrand(.72, 2.42, .05, goud));
      f.a(bladrank([[.75, .4, .45], [.74, .95, .42], [.62, 1.4, .42], [.72, 1.9, .3]], { n: 12, zaad: 7, bloem: n === 2 ? goud : wit }));
      vloer(E.vloer, n === 2 ? goud : houtL, n === 2 ? E.steenW[1] : houtL, .6); leun(goud, n === 2 ? E.steenW[2] : houtL, n === 2 ? goud : hout);
      if (n === 1) {
        for (const s of [1, -1]) f.a(stam([[s * .62, F, -.6], [s * .74, F + .5, -.62], [s * .5, F + .98, -.55]], [.07, .06, .05], E.bast, { ribbels: 4, zijden: 12 }));
        f.a(stam([[0, F, -.95], [0, F + 1, -.8]], [.07, .05], E.bast, { ribbels: 4, zijden: 12 }), kegeldak({ y: F + .86, R: .86, h: 1.02, plat: .8, kleuren: E.blauw, soort: 'blad', rand: houtL, zaad: 4, mid: () => [0, -.5], vorm: t => (1 - t) ** 1.25 * .9 + .1 * (1 - t) ** 6 }), pinakelblad(.34, goud, { pos: [0, F + 1.82, -.5] }));
        f.a(loof(.42, .32, .36, { kleuren: E.blad, zaad: 5, pos: [1.02, F + .22, -.55] }), stam([[.55, F - .7, -.3], [.98, F - .3, -.5], [1.02, F + .1, -.55]], [.12, .09, .05], E.bast, { ribbels: 5, zijden: 12 }));
        f.punt('vlag', [-.92, F + .8, -.5]); f.a(stok([-.92, F - .1, -.5], [-.92, F + .85, -.5], .03, hout), bol(.05, goud, { pos: [-.92, F + .88, -.5] })); f.punt('licht', [.72, F - .5, .75]);
      } else {
        const m = () => [0, -.58];
        f.a(rondmuur({ y: F, h: .82, R0: .46, R1: .42, kleuren: st1, mid: m, zaad: 5, rij: .2, gaten: [] }), vloerrand(.47, F + .77, .045, goud, { mid: m }), raam(.22, .42, { pos: [0, F + .3, -.13], lijst: goud, kleur: 0xaee6ff }));
        f.a(kegeldak({ y: F + .82, R: .7, h: 1.12, kleuren: E.blauw, soort: 'blad', rand: goud, zaad: 4, mid: m, vorm: t => (1 - t) ** 1.45 * .86 + .14 * (1 - t) ** 6, banden: [[3, 3, [goud]]] }), pinakelblad(.4, goud, { pos: [0, F + 1.86, -.58] }));
        for (const s of [1, -1]) f.a(stam([[s * .6, F - .6, -.3], [s * 1.02, F - .1, -.5], [s * .98, F + .4, -.62]], [.12, .09, .05], E.bast, { ribbels: 5, zijden: 12 }), loof(.4, .34, .36, { kleuren: E.blad, zaad: 5 + s, pos: [s * .98, F + .55, -.66] }), groep({ pos: [s * .98, F, -.35] }, cilinder(.03, .03, 1, houtL, { pos: [0, .5, 0] })));
        f.punt('vlag', [0, F + 2.4, -.58]); f.a(stok([0, F + 1.9, -.58], [0, F + 2.45, -.58], .025, goud));
      }
      f.v(banier(.38, .8, { kleur: n === 2 ? 0x2f6ad0 : 0x2f8a4a, rand: n === 2 ? goud : stof(0xe8dca8), teken: 'blad', pos: [0, F - .12, R * pl * .99] }));
    }
    f.a(deur(.44, .78, { kleur: 0x8a5a33, spits: true, lijst: n === 2 ? goud : E.steenW[0], beslag: goudD, pos: [0, n ? .42 : .4, n === 0 ? .72 : n === 2 ? .84 : .78] }));
    for (const s of n ? [1, -1] : [1]) f.v(lamp(.8, { m: n === 2 ? goud : ijzerD, kleur: E.warm, pos: [s * R * .72, F - .1, R * pl * .74] }));
    f.punt('volk', ...(n === 2 ? [[.5, F, .28], [-.5, F, .3]] : [[0, F, .3]]));
  } else if (a) {
    const top = n === 4, bast = top ? E.bastW : E.bastD, bl = top ? tinten(0x2e8a63, 6, .2) : E.bladD, sier = top ? goud : zilver;
    f.a(stam([[0, .1, 0], [.1, 1.1, -.02], [-.08, 2.1, 0], [0, F - .1, -.05], [.05, F + 1.1, -.6], [0, F + 1.7, -.7]], [1.06, .74, .66, .8, .36, .2], bast, { ribbels: 10, diep: .09, draai: .5, stappen: 60 }), wortels(9, 1.02, .95, bast, { sla: q => Math.abs(q) < .42 }));
    f.a(treden(.56, 3, E.steenW, { pos: [0, .05, .98], trede: .11, diepte: .15 }), deur(.5, .9, { kleur: 0x4a3a34, spits: true, lijst: sier, beslag: sier, knop: sier, pos: [.02, .4, .92] }), raam(.24, .46, { pos: [-.42, 1.35, .62], rot: [0, -.6, 0], lijst: sier }), raam(.24, .46, { pos: [.48, 1.6, .58], rot: [0, .7, 0], lijst: sier }), raam(.22, .4, { pos: [.0, 2.05, .68], lijst: sier }));
    for (const y of [1.22, 2.55]) f.a(ring(y < 2 ? .77 : .74, .045, sier, { pos: [y < 2 ? .1 : -.06, y, 0], rot: [PI / 2 + .1, 0, 0] }));
    // lager uitkijkbordes met uil en touwladder
    f.a(plankvloer(.42, { y: 1.55, mid: () => [-.95, .1], kleuren: E.vloer }), stam([[-.55, .9, .05], [-.95, 1.1, .1], [-.95, 1.5, .1]], [.13, .1, .1], bast, { zijden: 12, ribbels: 4 }), leuning('elf', .4, 1.55, -2.2, 1.2, { mid: () => [-.95, .1], h: .24, m: houtL, m2: sier, knop: sier }));
    f.a(uil(.9, { pos: [-.95, 1.58, .1], rot: [0, -.3, 0] })); f.a(lamp(.8, { m: sier, kleur: E.warm, pos: [-1.18, 1.46, .34] }));
    f.a(plankvloer(R, { y: F, plat: pl, kleuren: tinten(top ? 0xd8c49a : 0x9a744c, 4, .09) }), vloerrand(R * .99, F - .06, .06, sier, { plat: pl }), schoren(11, .6, R, F - .08, .75, .06, bast, { plat: pl, knop: sier }));
    leun(sier, top ? E.steenW[1] : leer(0x7a5a42), sier);
    // kroon van bladeren
    const kr = top ? [[0, F + 1.62, -.8, 1.05, .74, .7], [-.98, F + .95, -.72, .62, .5, .5], [1.0, F + 1.0, -.7, .62, .5, .5], [-.62, F + 1.98, -.75, .5, .4, .45], [.66, F + 2.0, -.76, .5, .4, .45]] : [[0, F + 1.5, -.8, .92, .56, .66], [-.88, F + .9, -.72, .54, .44, .46], [.9, F + .98, -.7, .56, .44, .46]];
    kr.forEach(([x, y, z, rx, ry, rz], i) => f.a(loof(rx, ry, rz, { kleuren: bl, zaad: i + 2, pos: [x, y, z], blad: .23 })));
    for (const s of [1, -1]) f.a(stam([[s * .4, F - .3, -.35], [s * .92, F + .2, -.6], [s * .9, F + .8, -.68]], [.18, .13, .07], bast, { ribbels: 5, zijden: 14 }));
    f.a(bladrank([[-.7, .35, .75], [-.72, .9, .55], [-.55, 1.3, .5]], { n: 9, kleuren: bl }), bladrank([[.7, .3, .72], [.78, 1.0, .5], [.62, 1.7, .46], [.74, 2.4, .5]], { n: 14, kleuren: bl, zaad: 6, bloem: top ? goud : wit }));
    // zilveren verrekijker en vaandels
    f.v(groep({ pos: [R * .72, F + .34, R * pl * .55], rot: [0, .5, 0] }, stok([0, -.34, 0], [0, .06, 0], .035, sier), groep({ rot: [-.18, 0, 0], pos: [0, .12, 0] }, cilinder(.07, .055, .3, leer(0x3a5a4a), { rot: [PI / 2, 0, 0], pos: [0, 0, -.05] }), cilinder(.095, .08, .24, sier, { rot: [PI / 2, 0, 0], pos: [0, 0, .18] }), cilinder(.08, .08, .02, lichtgevend(0x9fe0ff, .8), { rot: [PI / 2, 0, 0], pos: [0, 0, .31] }))));
    f.v(banier(.42, .95, { kleur: top ? 0x1f7a52 : 0x1f4f3a, rand: sier, teken: 'blad', tekenmat: sier, stok: sier, knop: sier, pos: [-.32, F - .12, R * pl * .96], rot: [0, -.25, 0] })); if (top) f.v(banier(.42, .95, { kleur: 0x2f6ad0, rand: goud, teken: 'kroon', pos: [.36, F - .12, R * pl * .95], rot: [0, .28, 0] }));
    for (const s of [1, -1]) f.v(lamp(.85, { m: sier, kleur: E.warm, pos: [s * R * .82, F - .1, R * pl * .56] }));
    if (top) {      // koninklijke kroon van gewei en goud, lichtvruchten
      const K = groep({ pos: [0, F + 1.62, .02] }); [[-1.05, .5], [-.62, .66], [.62, .66], [1.05, .5], [-.3, .82], [.3, .82], [0, 1.02]].forEach(([q, l], i) => K.add(groep({ pos: [Math.sin(q) * .5, .06 * Math.cos(q), .1 + .05 * (i > 3)], rot: [0, 0, -q * .8] }, pers([[0, 0], [0, l, l * .34, l * .3], [0, 0, -l * .34, l * .3]], .07, i % 2 && i < 6 ? goudD : goud, { rand: .02 }), stok([0, .05, .045], [0, l * .78, .045], .02, goudD), bol(.05, lichtgevend(0xfff0a0, .9), { pos: [0, l + .04, 0] }))));
      K.add(buis([[-.72, .1, .12], [-.4, -.04, .2], [0, -.09, .24], [.4, -.04, .2], [.72, .1, .12]], .06, goud), ...[-.4, 0, .4].map(x => bol(x ? .07 : .12, lichtgevend(x ? 0x7fc8ff : 0x7ff0b8, 1), { pos: [x, x ? -.03 : -.05, .28], schaal: [1, 1.2, .6] }))); f.a(K); f.punt('gloei', [0, F + 1.95, .1]); f.licht([0, F + 1.95, .1], 0xffe9a0, 2.4, .42);
      [[-.7, F + 1.5, -.2], [.3, F + 1.35, -.1], [.8, F + 1.6, -.2], [-.2, F + 1.95, -.1], [-1.15, F + .8, -.3], [1.2, F + .85, -.3], [.92, F + 2.05, -.3], [-.92, F + 2.0, -.3]].forEach(p => { f.a(bol(.075, lichtgevend(0xffd040, .9), { pos: p, schaduw: false })); f.licht([p[0], p[1], p[2] + .1], 0xffd860, .55, .5); });
      f.punt('volk', [0, F, .42], [-.66, F, .12], [.66, F, .12]);
    } else { f.a(pinakelblad(.42, zilver, { pos: [0, F + 1.92, -.5] })); f.punt('volk', [.5, F, .3], [-.5, F, .32]); }
    f.punt('vlag', [top ? 0 : -.1, F + (top ? 2.95 : 2.42), -.8]); f.a(stok([top ? 0 : -.1, F + 1.6, -.8], [top ? 0 : -.1, F + (top ? 3.0 : 2.47), -.8], .03, sier));
  } else {
    const top = n === 4, st1 = E.steenW, sier = goud, rt = top ? .98 : .92;
    f.a(rondmuur({ y: .05, h: .55, R0: 1.12, R1: 1.02, rij: .27, plat: .95, kleuren: E.steen, zaad: 5 }), rondmuur({ y: .6, h: F - .7, R0: rt, R1: rt - .1, kleuren: st1, zaad: 11, gaten: [{ a: 0, y: .6, b: .55, h: .8 }] }), treden(.62, 3, st1, { pos: [0, .05, .98], trede: .11, diepte: .15 }), deur(.5, .86, { kleur: 0x6a4a3a, spits: true, lijst: zilver, beslag: goud, pos: [0, .42, rt + .03] }));
    for (const y of [1.55, F - .5]) f.a(vloerrand(rt - .02 - (y - .6) * .04, y, .06, y < 2 ? zilver : goud));
    for (const [q, y] of [[-.62, 1.0], [.62, 1.0], [-.3, 1.75], [.32, 1.75], [-.95, 1.8], [.95, 1.8]]) f.a(opRond(raam(.2, .46, { lijst: zilver, spijl: goudD }), q, rt - .03, y));
    for (const s of [1, -1]) f.a(opRond(wapenschild(.24, { kleur: s > 0 ? 0x2f6ad0 : 0x2f8a4a, rand: zilver, teken: 'blad' }), s * .62, rt - .0, 2.52 + (top ? .1 : -.1)), stam([[s * 1.0, .1, .2], [s * 1.02, 1.0, .1], [s * .95, 1.8, .15], [s * 1.15, F - .5, .1]], [.13, .1, .09, .05], E.bast, { ribbels: 5, zijden: 12 }), bladrank([[s * 1.0, .5, .32], [s * 1.02, 1.2, .3], [s * .92, 1.9, .35], [s * 1.08, F - .4, .3]], { n: 11, zaad: 4 + s }));
    f.a(plankvloer(R * .94, { y: F, plat: pl, kleuren: tinten(0xd4ccb8, 4, .06), n: 9 }), vloerrand(R, F - .08, .1, st1[0], { plat: pl }), vloerrand(R * 1.02, F - .2, .045, goud, { plat: pl }), schoren(13, .8, R, F - .16, .5, .07, st1[2], { plat: pl, knop: zilver }));
    const kk = { plat: pl, hoog: .32, top: goud, y: F }; f.a(ringkantelen(R * .96, 16, st1, { ...kk, achter: VOOR })); f.v(ringkantelen(R * .96, 16, st1, { ...kk, van: -VOOR, tot: VOOR }));
    const m = () => [0, -.6];
    f.a(rondmuur({ y: F, h: .84, R0: .5, R1: .46, kleuren: st1, mid: m, rij: .22, zaad: 5 }), raam(.26, .5, { pos: [0, F + .28, -.12], lijst: goud, kleur: 0xaee6ff }), kegeldak({ y: F + .84, R: .74, h: top ? 1.05 : .95, kleuren: top ? E.blauw : tinten(0x4c8fc4, 5, .13), soort: 'blad', rand: goud, mid: m, vorm: t => (1 - t) ** 1.35 * .88 + .12 * (1 - t) ** 6, banden: [[3, 3, [zilver]]] }));
    const kb = top ? .86 : .84;
    for (const s of [1, -1]) f.v(kruisboogG(kb, { pos: [s * R * .68, F + .06, R * pl * .52], rot: [0, s * .6, 0], sier: top ? goud : zilver }));
    if (top) {
      for (const s of [1, -1]) f.a(kruisboogG(.7, { pos: [s * R * .74, F + .5, -.42], rot: [0, s * .95, 0], sier: zilver }), rondmuur({ y: F - .2, h: .75, R0: .24, R1: .24, kleuren: st1, mid: () => [s * R * .74, -.42], rij: .19, n: 8 }));
      // de waaier: negen grote pijlen in een vergulde boog
      const w = groep({ pos: [0, F + .86, -.3], schaal: .92 }); w.add(pers([[-.85, 0], ...[...Array(13)].map((_, i) => { const q = PI - i * PI / 12; return [Math.cos(q) * .85, Math.sin(q) * .85]; })], .14, leer(0x2f5a9e), { rand: .03 }), ring(.85, .06, goud, { boog: PI, pos: [0, 0, .04] }), ring(.5, .04, zilver, { boog: PI, pos: [0, 0, .08] }), doos(1.8, .13, .2, goud, { rond: .04 }));
      for (let i = 0; i < 9; i++) { const q = (i - 4) * .33, L = 1.62 + .16 * Math.cos(q * 1.4), g = groep({ rot: [.0, 0, -q], pos: [0, 0, .1] }); g.add(stok([0, .3, 0], [0, L, 0], .034, houtL), langs(kegel(.1, .3, i % 2 ? zilver : goud, { pos: [0, L + .1, 0], zijden: 4 }), [0, 1, 0]), ...[1, -1].map(s => pers([[0, .34], [s * .1, .42], [s * .1, .62], [0, .58]], .03, stof(i % 2 ? 0x2f8a4a : 0x3a78cf)))); w.add(g); }
      w.add(cilinder(.27, .27, .16, goud, { rot: [PI / 2, 0, 0], pos: [0, .06, .12] }), bol(.17, lichtgevend(0x8fe8ff, 1), { pos: [0, .06, .22], schaal: [1, 1, .5] })); f.a(w); f.punt('gloei', [0, F + 1.0, .1]); f.licht([0, F + 1.1, .2], 0x9fe8ff, 1.5, .5); f.licht([0, F + 2.2, -.3], 0xffe9a0, 3, .28);
      f.punt('vlag', [0, F + 2.8, -.7]); f.a(stok([0, F + 2.0, -.7], [0, F + 2.85, -.7], .03, goud)); f.punt('volk', [0, F, .42], [-.52, F, .02], [.52, F, .02]);
    } else { f.a(pinakelblad(.44, goud, { pos: [0, F + 1.7, -.6] })); f.punt('vlag', [0, F + 2.2, -.6]); f.a(stok([0, F + 1.75, -.6], [0, F + 2.25, -.6], .025, goud)); f.punt('volk', [.4, F, .16], [-.4, F, .2]); }
    f.v(banier(.44, .9, { kleur: 0x2f6ad0, rand: goud, teken: 'blad', pos: [0, F - .16, R * pl * 1.03] })); for (const s of [1, -1]) f.v(lamp(.85, { m: goud, kleur: E.warm, pos: [s * R * .55, F - .16, R * pl * .9] }));
  }
  return f.klaar();
}
/** kleine uil */
function uil(s, o = {}) { const v = stof(0xb99a72), w = stof(0xf2e6cc); return groep({ pos: o.pos, rot: o.rot, schaal: s }, bol(.14, v, { pos: [0, .15, 0], schaal: [1, 1.2, .95] }), bol(.1, w, { pos: [0, .13, .07], schaal: [1, 1.2, .6] }), bol(.13, v, { pos: [0, .35, .02] }), ...[1, -1].flatMap(k => [bol(.062, w, { pos: [k * .055, .36, .115], schaal: [1, 1, .5] }), bol(.032, inkt, { pos: [k * .052, .36, .145] }), langs(kegel(.04, .1, v, { pos: [k * .09, .47, 0], zijden: 6 }), [k * .3, 1, 0]), bol(.1, stof(0x8a6a48), { pos: [k * .13, .17, -.02], schaal: [.4, 1.1, .9] })]), langs(kegel(.025, .06, goud, { pos: [0, .325, .15], zijden: 6 }), [0, -.6, 1])); }

/* ================= Tovenaarstoren ================= */
const M = {
  steen: tinten(0x9489cf, 6, .1), steenL: tinten(0xb9b2e6, 5, .07), steenD: tinten(0x6f66ab, 5, .1), lei: tinten(0x3b4fb4, 5, .16), leiP: tinten(0x6a45b0, 5, .15), koperdak: tinten(0xc26a35, 5, .14), patina: tinten(0x3fa08c, 5, .13), ijsdak: tinten(0x7cc4ee, 6, .1),
  ijs: vlakmat(0x9fdcff, { ruw: .2, spiegel: .8 }), ijsD: vlakmat(0x4aa0e6, { ruw: .22, spiegel: .8 }), sneeuw: stof(0xf6fbff), paars: lichtgevend(0xc58bff, .7), cyaan: lichtgevend(0x6fe0ff, .8)
};
const kris = (r, h, m, o) => kristal(r, h, m, o);
/** zwevend kristal met gloed */
function zweef(f, p, s, kl, laag = 'a') { const m = vlakmat(kl, { ruw: .2, gloei: .55 }); f[laag](groep({ pos: p, rot: [.1, .4, .12] }, langs(kegel(.11 * s, .26 * s, m, { pos: [0, .13 * s, 0], zijden: 6 }), [0, 1, 0]), langs(kegel(.11 * s, .2 * s, m, { pos: [0, -.1 * s, 0], zijden: 6 }), [0, -1, 0]))); f.licht([p[0], p[1], p[2] + .05], kl, .8 * s, .5, laag); }
const boeken = (n, o = {}) => groep(o, ...[...Array(n)].map((_, i) => groep({ pos: [.03 * ((i * 7) % 3 - 1), .045 + i * .085, 0], rot: [0, .5 * ((i * 5) % 3 - 1) * .5, 0] }, doos(.34 - .03 * (i % 2), .075, .24, leer([0xb5383a, 0x2f8a5a, 0xe0b030, 0x3a62c0, 0x7a3fa0][i % 5]), { rond: .015 }), doos(.33 - .03 * (i % 2), .05, .235, wit, { rond: .008, pos: [.012, 0, .012] }))));
function telescoop(s, m, o = {}) { return groep({ pos: o.pos, rot: o.rot, schaal: s }, ...[0, 2.1, 4.2].map(q => stok([0, .45, 0], [Math.cos(q) * .22, 0, Math.sin(q) * .22], .022, houtD)), groep({ pos: [0, .5, 0], rot: [-.55, 0, 0] }, cilinder(.07, .06, .34, leer(0x5a3fa0), { rot: [PI / 2, 0, 0], pos: [0, 0, -.1] }), cilinder(.095, .08, .34, m, { rot: [PI / 2, 0, 0], pos: [0, 0, .2] }), ring(.1, .018, goud, { pos: [0, 0, .37] }), cilinder(.085, .085, .02, lichtgevend(0x9fe0ff, .9), { rot: [PI / 2, 0, 0], pos: [0, 0, .37] }))); }
/** hemelbol van gouden ringen */
function hemelbol(r, m, kern, o = {}) { return groep({ pos: o.pos, rot: o.rot }, bol(r * .36, kern), ring(r, r * .07, m, { rot: [.3, .4, 0] }), ring(r * .86, r * .06, m, { rot: [1.3, .3, 0] }), ring(r * .72, r * .05, m, { rot: [.6, 1.2, 0] }), bol(r * .11, lichtgevend(0xffe48a, 1), { pos: [r * .8, r * .4, r * .4] })); }
/** erkertorentje aan de zijkant */
function erker(f, x, y, z, r, h, o) { const m = () => [x, z]; f.a(maasKegel(r, x, y, z, o.kleur[1]), rondmuur({ y, h, R0: r, R1: r, kleuren: o.kleur, mid: m, rij: .19, n: 9, zaad: 3 }), kegeldak({ y: y + h, R: r * 1.5, h: o.dak ?? r * 3, kleuren: o.pan, soort: o.soort ?? 'lei', rand: o.rand, mid: m, n: 12, rijen: o.rijen ?? 7 }), raam(r * .75, h * .62, { pos: [x + (x > 0 ? .0 : -.0), y + h * .2, z + r], lijst: o.kleur[0], kleur: o.licht }), spits(.24, o.rand, { pos: [x, y + h + (o.dak ?? r * 3) - .05, z] })); }
const maasKegel = (r, x, y, z, m) => draai([[.02, -r * 1.5], [r * .55, -r * .75], [r * 1.02, .02]], m, { pos: [x, y, z], zijden: 16 });

function bouwMagie(st) {
  const f = new Gebouw(), n = tel(st), a = st[0] === 'a', b = st[0] === 'b', F = [2.15, 2.55, 2.95, 3.05, 3.2][n], R = [.92, .96, 1.02, 1.06, 1.14][n], pl = .88, top = n === 4;
  const scheef = [.16, .2, .2, .16, .12][n], mid = y => [scheef * Math.sin(y * 1.25 + .2) - .03, 0], [bx] = mid(F), m2 = y => [bx + scheef * .9 * Math.sin((y - F) * 1.4), -.32];
  const steen = b ? tinten(0x8fa6d8, 6, .1) : a ? tinten(0x6e6a92, 6, .1) : M.steen, sier = a ? koper : b ? zilver : goud, licht = b ? 0xaef0ff : 0xffd56a, rs = n > 2 ? .06 : 0;
  f.a(grond(1.36, { plat: .82, kleuren: b ? tinten(0xc4d4ee, 5, .07) : M.steenD, zaad: 5 + n }), rondmuur({ y: .05, h: .55, R0: .98 + rs, R1: .82 + rs, rij: .27, plat: .95, kleuren: a ? tinten(0x57526f, 5, .1) : M.steenD, zaad: 3, mid }));
  f.a(rondmuur({ y: .58, h: F - .68, straal: t => (.7 + rs) - .2 * t + .1 * t ** 6, kleuren: steen, zaad: 7 + n, mid, gaten: [{ a: 0, y: .55, b: .46, h: .75 }], rij: .22 }));
  f.a(treden(.5, 3, M.steenL, { pos: [0, .05, .84], trede: .11, diepte: .15 }), deur(.4, .74, { kleur: a ? 0x5a3a2a : 0x5b3f9a, lijst: M.steenL[0], beslag: sier, knop: goud, pos: [mid(.7)[0], .4, .76 + rs] }), groep({ pos: [mid(.7)[0], 1.27, .72] }, teken[a ? 'schicht' : b ? 'vlok' : 'ster'](.13, lichtgevend(a ? 0xffe27a : b ? 0xe8fbff : 0xffe48a, .7))));
  // vensters die om de toren omhoog lopen
  const ra = [[-.6, 1.0], [.55, 1.35], [-.35, 1.75], [.5, 2.15], [-.55, 2.45]].filter(q => q[1] < F - .62); for (const [q, y] of ra) f.a(opRond(raam(.2, .38, { lijst: M.steenL[1], kleur: licht }), q, .66 - .055 * y + rs, y, { mid }));
  if (n) for (const y of [1.62, F - .5]) f.a(vloerrand(.7 + rs - (y - .58) / (F - .68) * .2 + .02, y, .042, sier, { mid }));
  // bordes
  f.a(schoren(9, .5, R, F - .12, .55, .065, steen[2], { mid, plat: pl, knop: sier }), cilinder(R, R * .9, .14, M.steenL[2], { pos: [bx, F - .08, 0], schaal: [1, 1, pl], zijden: 40 }), plankvloer(R * .94, { y: F + .02, plat: pl, mid: () => [bx, 0], kleuren: b ? tinten(0xd4e6fa, 4, .05) : tinten(0x8a78c4, 4, .08), n: 8, dik: .04 }), vloerrand(R, F - .06, .055, sier, { mid: () => [bx, 0], plat: pl }));
  const k = { mid: () => [bx, 0], plat: pl, h: .3, m: M.steenL[1], m2: n ? sier : M.steenL[0], knop: n ? (b ? M.cyaan : a ? koper : lichtgevend(0x9fe8ff, .7)) : M.steenL[0] };
  f.a(leuning('zuil', R * .93, F, VOOR, TAU - VOOR, k)); f.v(leuning('zuil', R * .93, F, -VOOR, VOOR, { ...k, om: 3 }));
  // bovenbouw achter de tovenaar
  const hb = [.68, .74, .8, .82, .82][n], Rb = [.42, .44, .48, .5, .54][n], yk = F + hb, Rk = Rb * 1.55, hk = [.98, 1.15, 1.3, a ? .85 : 1.15, a ? .72 : 1.2][n];
  f.a(rondmuur({ y: F, h: hb, R0: Rb, R1: Rb * .94, kleuren: steen, mid: m2, rij: .2, zaad: 12 }), vloerrand(Rb * 1.04, yk - .03, .05, sier, { mid: m2 }), ...[-.95, .95].map(q => opRond(raam(.2, .4, { lijst: M.steenL[1], kleur: licht }), q, Rb * .98, F + .4, { mid: m2 })));
  const krom = [.32, .34, .3, .1, .1][n], m3 = y => { const u = (y - yk) / hk, c = m2(yk); return [c[0] + krom * u ** 2.2, c[1] - .05 * u]; };
  const dakk = a ? M.koperdak : b ? M.ijsdak : M.lei;
  f.a(kegeldak({ y: yk, R: Rk, h: hk, kleuren: dakk, soort: 'lei', mid: m3, rand: sier, randdik: .055, banden: n > 2 ? (a ? [[2, 2, M.patina], [5, 5, M.patina]] : [[3, 3, [M.sneeuw]]]) : n ? [[1, 1, M.leiP], [4, 4, M.leiP]] : null, zaad: 6 }));
  const punt = [m3(yk + hk)[0], yk + hk, m3(yk + hk)[1]];
  if (n < 3) {
    for (const [q, u, s] of [[-.5, .2, .1], [.35, .34, .085], [-.15, .52, .07], [.7, .16, .075], [-.95, .4, .07]]) { const y = yk + hk * u; f.a(opRond(teken.ster(s, lichtgevend(0xffe48a, .75)), q, Rk * ((1 - u) * .86 + .02) + .05, y, { mid: m3, kantel: -.55 })); }
    f.a(spits(.2, goud, { pos: [punt[0], punt[1] - .06, punt[2]], top: n === 1 ? 'maan' : n === 2 ? 'ster' : null, maat: .15 }));
        if (n >= 1) { erker(f, .8, 1.5, .02, .27, .52, { kleur: steen, pan: M.lei, rand: goud, licht }); f.a(telescoop(1, sier, { pos: [bx - R * .62, F, -.12], rot: [0, -.9, 0] })); }
    if (n === 2) { erker(f, -.72, 2.1, .0, .25, .5, { kleur: steen, pan: M.leiP, rand: goud, licht }); f.a(hemelbol(.3, goud, M.cyaan, { pos: [bx + .82, F + .62, -.32] }), stok([bx + .82, F, -.32], [bx + .82, F + .32, -.32], .04, goud)); for (let i = 0; i < 7; i++) { const q = i / 7 * TAU + .2; f.a(groep({ pos: [Math.sin(q) * 1.2, .16, Math.cos(q) * 1.0], rot: [-PI / 2, 0, -q] }, teken.ster(.09, lichtgevend(0x8fe9ff, .8)))); } f.licht([0, .3, .9], 0x7fd8ff, 1.5, .3); }
    f.v(banier(.32, .66, { kleur: n === 2 ? 0x5a3aa8 : 0x33489f, rand: goud, teken: n === 1 ? 'maan' : 'ster', pos: [bx, F - .13, R * pl * 1.01] }));
    zweef(f, [bx - .92, F + .62, .1], .8, 0xb98bff); if (n) zweef(f, [bx + .98, F + .3, .42], .7, 0x7fdcff); if (n === 2) zweef(f, [punt[0] - .62, yk + .55, -.2], .9, 0xb98bff);
  } else if (a) {
    const bont = tinten(0x565a78, 4, .1), licht2 = tinten(0x868bb0, 3, .08), Y = top ? yk + hk + .55 : yk + hk + .12;
    erker(f, .82, 1.5, .02, .28, .54, { kleur: steen, pan: M.koperdak, rand: koper, licht }); if (top) erker(f, -.8, 1.95, .02, .27, .5, { kleur: steen, pan: M.patina, rand: koper, licht });
    // bliksemafleiders op het bordes met spoelen
    const staaf = (x, z, h, laag) => { f[laag](stok([x, F, z], [x, F + h, z], .035, koper), ...[.3, .42, .54, .66].map(u => ring(.1 - .02 * (u - .3) * 4, .025, koper, { pos: [x, F + h * u, z], rot: [PI / 2, 0, 0] })), bol(.1, lichtgevend(0xfff09a, .8), { pos: [x, F + h + .06, z] }), draai([[.13, 0], [.06, .12], [.05, .2]], ijzerD, { pos: [x, F, z] })); f.licht([x, F + h + .06, z + .1], 0xfff09a, .9, .6, laag); };
    for (const s of [1, -1]) staaf(bx + s * R * .84, -.1, top ? 1.25 : 1.05, 'a'); if (top) for (const s of [1, -1]) staaf(bx + s * R * .72, .56, .72, 'v');
    f.a(bliksem([[bx - R * .84, F + 1.15, -.1], [bx - .7, F + 1.5, -.1], [bx - .82, F + 1.62, -.1], [bx - .35, Y - .15, -.05]], .055, { kleur: 0xffe860 }), bliksem([[bx + R * .84, F + 1.15, -.1], [bx + .72, F + 1.45, -.1], [bx + .88, F + 1.6, -.1], [bx + .5, Y - .15, -.05]], .055, { kleur: 0xffe860 }));
    if (!top) {
      f.a(wolk(.78, .3, .5, 26, bont, { maat: .25, onder: 1, pos: [bx + .05, Y, -.38] }), wolk(.6, .2, .4, 10, licht2, { maat: .2, onder: .1, pos: [bx + .02, Y + .2, -.36] }), stok([bx, yk + hk - .3, -.38], [bx, Y + .62, -.38], .035, koper), bol(.1, koper, { pos: [bx, Y + .66, -.38] }));
      f.a(bliksem([[bx - .1, Y - .15, .1], [bx + .12, Y - .4, .14], [bx - .06, Y - .5, .14], [bx + .1, Y - .82, .16]], .06, { kleur: 0xfff07a })); f.punt('gloei', [bx, Y - .1, .2]); f.licht([bx, Y - .2, .2], 0xffe27a, 1.5, .4); f.licht([bx, Y, .1], 0x9fb4ff, 1.8, .25);
    } else {
      // het stille hart van de storm: een bol gevangen bliksem in draaiende koperen ringen, boven een wervel van wolken
      const O = groep({ pos: [bx, Y + .3, -.12] }), geelwit = { kleur: 0xfff4b0 }; O.add(bol(.42, lichtgevend(0x3f86ff, .55), { schaduw: false }), bol(.22, lichtgevend(0xe8f4ff, 1), { pos: [-.02, .06, .3], schaduw: false }));
      for (const [q, k] of [[.4, 1], [2.3, .9], [3.9, 1], [5.3, .85]]) O.add(bliksem([[0, .06, .42], [Math.cos(q) * .2, Math.sin(q) * .17, .42], [Math.cos(q + .5) * .27, Math.sin(q + .5) * .29, .36], [Math.cos(q) * .44 * k, Math.sin(q) * .44 * k, .2]], .045, geelwit));
      O.add(ring(.66, .06, koper, { rot: [1.2, .3, 0] }), ring(.58, .045, goud, { rot: [.35, -1.05, 0] })); for (const [q, m] of [[.6, koper], [2.6, goud], [4.4, koper]]) O.add(bol(.08, m, { pos: [Math.cos(q) * .6, Math.sin(q) * .28, Math.sin(q) * -.5 + .12] }));
      f.a(O); f.punt('gloei', [bx, Y + .3, .3]); f.licht([bx, Y + .3, .4], 0x9fd0ff, 1.7, .5); f.licht([bx, Y + .3, -.3], 0x7fa8ff, 3.2, .4);
      for (let i = 0; i < 24; i++) { const u = i / 24, q = u * TAU * 1.25 + 2.5, r = .5 + .55 * u, z = Math.sin(q) * r * .55; f.a(bol(.2 + .07 * Math.sin(i * 2.1), i % 3 ? bont[i % 4] : licht2[i % 3], { pos: [bx + Math.cos(q) * r, Y - .42 + .1 * u, -.12 + z], schaal: [1.2, .75, 1] })); }
      for (const s of [1, -1]) f.a(bliksem([[bx + s * .5, Y + .5, .05], [bx + s * .82, Y + .62, .05], [bx + s * .78, Y + .4, .05], [bx + s * 1.18, Y + .3, .05]], .05, { kleur: 0xfff07a }));
    }
    f.v(banier(.38, .8, { kleur: 0x2b3560, rand: koper, teken: 'schicht', tekenmat: lichtgevend(0xffe27a, .8), stok: koper, knop: koper, pos: [bx, F - .13, R * pl * 1.01] }));
  } else {
    const ijs = M.ijs, ijsD = M.ijsD;
    erker(f, .82, 1.5, .02, .28, .54, { kleur: steen, pan: M.ijsdak, rand: zilver, licht }); if (top) erker(f, -.8, 1.95, .02, .27, .5, { kleur: steen, pan: M.ijsdak, rand: zilver, licht });
    // sneeuw en ijspegels
    const pegels = (Rr, y, nn, md, p = 1) => { for (let i = 0; i < nn; i++) { let q = i / nn * TAU; if (q > PI) q -= TAU; if (Math.abs(q) > 1.9) continue; const c = md(y); f.a(pegel(.05, .2 + .16 * Math.abs(Math.sin(i * 2.3)), i % 2 ? ijs : ijsD, { pos: [c[0] + Math.sin(q) * Rr, y, c[1] + Math.cos(q) * Rr * p] })); } };
    pegels(Rk * .98, yk, 20, m3); pegels(R * .98, F - .1, 26, () => [bx, 0], pl);
    f.a(...[0, 1, 2, 3, 4, 5, 6].map(i => { const q = -1.6 + i * .53; return bol(.17, M.sneeuw, { pos: [m3(yk)[0] + Math.sin(q) * Rk * .9, yk + .07, m3(yk)[1] + Math.cos(q) * Rk * .9], schaal: [1.2, .5, 1] }); }));
    f.v(...[-1.2, -.7, -.2, .35, .85, 1.3].map((q, i) => bol(.1, M.sneeuw, { pos: [bx + Math.sin(q) * R * .93, F + .36, Math.cos(q) * R * .93 * pl], schaal: [1.7, .55, 1.1] })));
    // kristallen uit de grond
    const sp = top ? [[-1.12, .35, .19, 1.45, .3], [-.86, .72, .15, .95, .2], [1.1, .3, .19, 1.5, -.26], [.92, .72, .15, .9, -.18], [-1.2, .0, .14, .95, .36], [1.2, -.05, .14, 1.0, -.36], [-.55, .98, .1, .5, .12], [.6, .98, .1, .55, -.1]] : [[-1.08, .4, .16, .95, .28], [-.82, .75, .12, .6, .2], [1.08, .38, .16, 1.0, -.28], [.86, .76, .12, .62, -.18], [1.25, .05, .11, .62, -.4]];
    sp.forEach(([x, z, r, h, q], i) => f.a(kris(r, h, i % 2 ? ijs : ijsD, { pos: [x, .05, z], rot: [.08, i, 0] }), kris(r * .6, h * .55, ijs, { pos: [x + Math.sign(x) * r * .9, .05, z + .1], rot: [.15, 0, q * 1.5] }))); for (const s of [1, -1]) f.licht([s * 1.1, .6, .5], 0x9fe4ff, 1.5, .35);
    if (!top) { f.a(spits(.2, zilver, { pos: [punt[0], punt[1] - .06, punt[2]] }), groep({ pos: [punt[0], punt[1] + .42, punt[2] + .05] }, teken.vlok(.34, lichtgevend(0xdff6ff, .6)), bol(.07, M.cyaan))); f.punt('gloei', [punt[0], punt[1] + .42, punt[2] + .1]); f.licht([punt[0], punt[1] + .42, punt[2] + .1], 0xaeeaff, 1.4, .5); for (const [x, q] of [[-.32, .5], [.36, -.5]]) f.a(kris(.1, .6, ijs, { pos: [m3(yk)[0] + x, yk + .1, -.3], rot: [0, 0, q] })); }
    else {
      // kroon van ijs met de grote vlok
      const c = m3(yk); [[-.62, .35, .85, .62], [-.42, .5, 1.25, .34], [.42, .5, 1.25, -.34], [.62, .35, .85, -.62], [-.2, .3, .9, .14], [.2, .3, .9, -.14]].forEach(([x, z, h, q], i) => f.a(kris(.13, h, i % 2 ? ijsD : ijs, { pos: [c[0] + x, yk + .05, c[1] + z * .5], rot: [.1, 0, q] })));
      f.a(groep({ pos: [punt[0], punt[1] + .22, punt[2] + .2] }, teken.vlok(.62, lichtgevend(0xe6faff, .7)), ring(.4, .035, zilver, {}), bol(.15, lichtgevend(0x7fe0ff, 1), { schaal: [1, 1, .6] }))); f.punt('gloei', [punt[0], punt[1] + .22, punt[2] + .3]); f.licht([punt[0], punt[1] + .22, punt[2] + .3], 0xaeeaff, 2.8, .55); zweef(f, [bx - 1.05, F + 1.0, -.1], 1, 0x9fe8ff); zweef(f, [bx + 1.08, F + 1.15, -.1], 1, 0x9fe8ff);
    }
    f.v(banier(.38, .8, { kleur: 0x3a78cf, rand: zilver, teken: 'vlok', tekenmat: wit, stok: zilver, knop: zilver, pos: [bx, F - .13, R * pl * 1.01] }));
  }
  f.punt('volk', [bx, F + .02, .38]); return f.klaar();
}

/* ================= Dwergenmortier ================= */
const D = {
  steen: tinten(0x9c968e, 6, .13), steenD: tinten(0x736e70, 6, .12), baksteen: tinten(0xa85a40, 6, .13), lei: tinten(0x5a6478, 5, .14), rood: tinten(0x9a3a30, 5, .13), zwart: tinten(0x474553, 6, .16), vloer: tinten(0x8a6242, 4, .1),
  lava: lichtgevend(0xe83c0a, .85), lavaL: lichtgevend(0xff8a14, .85), zwartijzer: metaal(0x3a3f4e, { ruw: .42 }), staal: metaal(0x79869a, { ruw: .4 })
};
function schoorsteen(f, x, z, y, h, r, m, o = {}) { f.a(rondmuur({ y, h, R0: r * 1.12, R1: r, kleuren: m, mid: () => [x, z], rij: .17, n: 9, zaad: 4 }), vloerrand(r * 1.15, y + h, .055, o.rand ?? ijzerD, { mid: () => [x, z] }), cilinder(r * .8, r * .8, .04, o.vuur ? D.lava : donker, { pos: [x, y + h + .02, z], schaduw: false })); if (o.vuur) f.licht([x, y + h + .1, z], 0xff9a3a, .9, .55); f.punt('rook', [x, y + h + .08, z]); }
/** vuurmond van de oven: boog van steen met gloeiende kolen */
function ovenmond(f, b, h, p, ry, m) { f.a(groep({ pos: p, rot: [0, ry, 0] }, boogstenen(b, h, m, { diep: .2 }), pers([[-b / 2, 0], [b / 2, 0], [b / 2, h - b / 2], [0, h, b / 2, h], [-b / 2, h - b / 2, -b / 2, h]], .06, lichtgevend(0xe8501a, .8), { rand: .005, schaduw: false }), ...[-.3, 0, .3].map((x, i) => bol(b * .2, i % 2 ? D.lavaL : D.lava, { pos: [x * b, b * .14, .04], schaal: [1, .7, .7], schaduw: false })), ...[-.25, 0, .25].map(x => stok([x * b, 0, .07], [x * b, h * .82, .07], .02, ijzerD)))); f.licht([p[0] + Math.sin(ry) * .2, p[1] + h * .4, p[2] + Math.cos(ry) * .2], 0xff8a2a, h * 2.4, .55); }
/** raket met rode kop, langs +Y */
const raket = (s, o = {}) => groep({ pos: o.pos, rot: o.rot, schaal: s }, cilinder(.095, .095, .62, stof(o.kleur ?? 0xf0e6d0, { ruw: .5 }), { pos: [0, .35, 0], zijden: 14 }), langs(kegel(.115, .28, stof(o.kop ?? 0xd23a2a, { ruw: .45 }), { pos: [0, .8, 0], zijden: 14 }), [0, 1, 0]), ring(.098, .02, goud, { pos: [0, .62, 0], rot: [PI / 2, 0, 0] }), ring(.098, .02, goud, { pos: [0, .12, 0], rot: [PI / 2, 0, 0] }), ...[0, 1, 2, 3].map(i => groep({ rot: [0, i * PI / 2 + .4, 0] }, pers([[.08, .02], [.23, -.1], [.21, .12], [.08, .3]], .035, stof(o.kop ?? 0xd23a2a)))));
function raketrek(nr, rijen, o = {}) { const g = groep({ pos: o.pos, rot: o.rot }), b = nr * .27; for (let r = 0; r < rijen; r++) { for (let i = 0; i < nr; i++) g.add(raket(1, { pos: [(i - (nr - 1) / 2) * .27, r * .2, -r * .28], kop: (i + r) % 2 && o.bont ? 0xf0a020 : 0xd23a2a })); } for (const y of [.1, .5]) g.add(doos(b + .16, .1, .06, o.m ?? ijzerD, { rond: .02, pos: [0, y, .13] })); for (const s of [1, -1]) g.add(doos(.08, .95, .12, o.m ?? ijzerD, { rond: .02, pos: [s * (b / 2 + .05), .3, .06] }), bol(.05, goud, { pos: [s * (b / 2 + .05), .5, .13] }), bol(.05, goud, { pos: [s * (b / 2 + .05), .1, .13] })); return g; }
const LOOPDIR = [.46, .85, .26];
function bouwMortier(st) {
  const f = new Gebouw(), n = tel(st), a = st[0] === 'a', b = st[0] === 'b', top = n === 4, R = [1.12, 1.16, 1.2, 1.22, 1.26][n], V = [.5, .56, .62, .66, .72][n], pl = .82, st1 = b ? D.zwart : a ? D.steenD : D.steen, sier = n > 1 ? goud : n ? ijzer : ijzerD;
  f.a(grond(1.45, { plat: .8, kleuren: b ? D.zwart : D.steenD, zaad: 7, n: 15 }), rondmuur({ y: .04, h: V - .04, R0: R + .05, R1: R - .02, rij: .28, n: 14, plat: pl, kleuren: st1, zaad: 6 + n }), plankvloer(R * .93, { y: V + .02, plat: pl, kleuren: b ? tinten(0x55505e, 4, .08) : D.vloer }), vloerrand(R * .97, V, .07, n ? sier : ijzerD, { plat: pl }));
  for (let i = 0; i < 11; i++) { const q = -1.75 + i * .35; f.a(opRond(bol(.05, n > 1 ? goud : ijzer), q, R + .02, V - .1, { plat: pl })); }
  const huis = (x, z, bb, hh, d, ry, dak, o = {}) => { const g = groep({ pos: [x, V, z], rot: [0, ry, 0] }, blokkenhuis(bb, hh, d, { kleuren: o.muur ?? st1, hoek: o.hoek, rij: .2, breed: .3, zaad: 5 }), groep({ pos: [0, hh, 0] }, zadeldak(d, bb, o.nok ?? .5, { kleuren: dak, soort: 'lei', over: .1, rot: [0, PI / 2, 0], nok: o.nokm }))); f.a(g); return g; };
  if (n === 0) {
    f.a(rondmuur({ y: V, h: .85, R0: .44, R1: .3, kleuren: D.steenD, mid: () => [-.52, -.42], rij: .2, n: 10, zaad: 9 })); schoorsteen(f, -.52, -.42, V + .85, .55, .2, D.steenD); ovenmond(f, .34, .42, [-.5, V + .04, .02], -.1, D.steen);
    f.a(zak(.17, stof(0xd9c49a), { pos: [.68, V, -.42], rot: [0, .3, 0] }), zak(.17, stof(0xcdb588), { pos: [.5, V, -.6] }), zak(.16, stof(0xd9c49a), { pos: [.6, V + .22, -.52], rot: [0, -.4, 0] }), ton(.75, { pos: [.95, V, -.12] }));
  } else if (n < 3) {
    const h1 = n === 1 ? .62 : .82; huis(-.38, -.45, n === 1 ? .95 : 1.25, h1, .7, .16, n === 1 ? D.lei : D.rood, { nok: .46, hoek: n === 2 ? D.steen : null, nokm: n === 2 ? goud : null });
    schoorsteen(f, -.72, -.62, V + h1, n === 1 ? .95 : 1.15, .19, D.baksteen, { rand: sier }); if (n === 2) schoorsteen(f, -.28, -.72, V + h1 + .1, 1.35, .15, D.baksteen, { rand: goud });
    ovenmond(f, .34, .46, [-.5, V + .03, -.05], .16, D.steen);
    f.a(opRond(tandwiel(n === 1 ? .24 : .3, 10, .09, n === 1 ? ijzer : brons), -.52, R + .06, V * .52 + .04, { plat: pl }), opRond(tandwiel(.18, 8, .08, brons), -.18, R + .06, V * .42, { plat: pl }));
    // hijskraan
    const kx = .92, kz = -.42, kh = n === 1 ? 1.35 : 1.7; f.a(doos(.13, kh, .13, hout, { pos: [kx, V + kh / 2, kz] }), groep({ pos: [kx, V + kh, kz], rot: [0, 0, .0] }, doos(.95, .1, .12, hout, { pos: [-.22, 0, .1] }), stok([.0, -.45, .05], [-.38, -.02, .08], .04, houtD), cilinder(.1, .1, .1, ijzer, { rot: [PI / 2, 0, 0], pos: [-.62, -.02, .18] }), stok([-.62, -.1, .18], [-.62, -.4, .18], .018, inkt), bol(.12, ijzerD, { pos: [-.62, -.5, .18] })), vloerrand(.09, V + .4, .025, sier, { mid: () => [kx, kz] }), vloerrand(.09, V + kh - .3, .025, sier, { mid: () => [kx, kz] }));
    f.a(ton(.72, { pos: [1.0, V, .0] }), ketel(.16, D.lavaL, { pos: [.62, V + .06, -.5] })); f.licht([.62, V + .3, -.4], 0xffa03a, .7, .5);
    if (n === 2) { f.a(opRond(wapenschild(.22, { kleur: 0x9a3a30, teken: 'hamer' }), .55, R + .04, V * .52, { plat: pl }), lamp(.9, { m: goud, pos: [.35, V + kh - .06, -.24] })); f.punt('vlag', [kx, V + kh + .6, kz]); f.a(stok([kx, V + kh, kz], [kx, V + kh + .65, kz], .028, goud)); }
  } else if (a) {
    const h1 = top ? 1.05 : .85; huis(-.3, -.52, top ? 1.7 : 1.45, h1, .72, .08, top ? D.zwart : tinten(0x4c5468, 5, .13), { nok: .5, hoek: D.steen, nokm: goud });
    schoorsteen(f, .55, -.72, V + h1, top ? 1.35 : 1.0, .19, D.baksteen, { rand: goud, vuur: top }); ovenmond(f, .32, .44, [-.72, V + .03, -.12], -.1, D.steen);
    f.a(raketrek(top ? 4 : 3, 2, { pos: [top ? -.62 : -.55, V + h1 + (top ? .42 : .3), -.42], rot: [-.12, .12, .26], bont: top, m: top ? goudD : ijzer })); if (top) { f.a(raketrek(3, 2, { pos: [.98, V + .55, -.42], rot: [-.12, -.2, -.24], m: goudD, bont: true }), blok(.75, .55, .5, st1[1], { pos: [.95, V + .27, -.45] })); }
    f.a(opRond(tandwiel(.32, 11, .1, brons), -.5, R + .06, V * .52, { plat: pl }), opRond(tandwiel(.2, 8, .08, ijzer), -.14, R + .06, V * .45, { plat: pl }), opRond(wapenschild(.24, { kleur: top ? 0x9a3a30 : 0x2f3a55, teken: 'hamer' }), .5, R + .05, V * .55, { plat: pl }));
    if (top) {      // gouden dwergenhoofd met baard op de gevel, vlammend goud langs de muur
      f.a(groep({ pos: [.02, V + h1 + 1.62, -.62] }, dwergkop(.62)));
      for (const q of [-1.2, -.85, .85, 1.2]) f.a(opRond(groep({ rot: [-.5, 0, 0] }, langs(kegel(.1, .42, goud, { zijden: 6, pos: [0, .1, .16] }), [0, .5, 1])), q, R, V - .04, { plat: pl })); f.licht([0, V + 2.4, -.2], 0xffd070, 2.6, .3);
    }
    f.punt('vlag', [top ? 1.0 : .95, V + (top ? 2.2 : 1.6), top ? -.75 : -.5]); f.a(stok([top ? 1.0 : .95, V, top ? -.75 : -.5], [top ? 1.0 : .95, V + (top ? 2.25 : 1.65), top ? -.75 : -.5], .032, goud));
  } else {
    // smeltoven of vulkaan
    if (!top) {
      f.a(rondmuur({ y: V, h: 1.75, straal: t => .74 - .34 * t ** .8, kleuren: D.baksteen, mid: () => [-.2, -.5], rij: .2, n: 15, zaad: 9 }), ...[.55, 1.15, 1.72].map(y => vloerrand(.74 - .34 * (y / 1.75) ** .8 + .03, V + y, .05, D.zwartijzer, { mid: () => [-.2, -.5] })), cilinder(.34, .34, .05, D.lavaL, { pos: [-.2, V + 1.76, -.5], schaduw: false })); f.punt('gloei', [-.2, V + 1.9, -.4]); f.licht([-.2, V + 1.95, -.5], 0xff9a2a, 1.9, .65); f.punt('rook', [-.2, V + 1.85, -.5]);
      ovenmond(f, .44, .56, [-.42, V + .05, .2], -.2, D.zwart);
      for (const [q, y] of [[-.75, .8], [.55, .95], [-.2, 1.3], [.75, .5]]) f.a(opRond(groep({}, buis([[0, -.16, 0], [.05, 0, .01], [-.03, .14, 0]], .035, D.lavaL, { schaduw: false })), q, .74 - .34 * (y / 1.75) ** .8 + .03, V + y, { mid: () => [-.2, -.5] }));
      f.a(buis([[.3, V + 1.1, -.3], [.62, V + 1.0, -.2], [.85, V + .75, -.1], [.88, V + .35, .0]], .075, D.zwartijzer), ketel(.24, D.lavaL, { pos: [.9, V + .08, -.05] }), stok([.88, V + .62, -.06], [.88, V + .4, -.05], .04, D.lavaL)); f.licht([.9, V + .45, .05], 0xffa03a, 1.2, .6);
      f.punt('vlam', [-.2, V + 1.72, -.45]);
    } else {
      const kl = D.zwart, pr = t => 1.02 - .6 * t ** .72; for (let i = 0; i < 9; i++) for (let k = 0; k < 15; k++) { const t = (i + .5) / 9, q = (k + (i % 2) * .5) / 15 * TAU, qq = q > PI ? q - TAU : q; if (Math.abs(qq) > 2.1) continue; f.a(opRond(rots(.2 + .05 * Math.sin(k * 3 + i), kl[(k * 5 + i) % kl.length], { zaad: k + i * 9, schaal: [1.15, .95, .7] }), qq, pr(t), V + t * 2.0, { mid: () => [0, -.42], plat: .75 })); }
      f.a(draai([[1.0, 0], [.7, .6], [.5, 1.2], [.4, 2.0]], kl[2], { pos: [0, V, -.42], schaal: [1, 1, .75] }), cilinder(.42, .42, .06, D.lavaL, { pos: [0, V + 2.06, -.42], schaal: [1, 1, .8], schaduw: false }));
      for (let i = 0; i < 11; i++) { const q = i / 11 * TAU; f.a(rots(.17, kl[i % kl.length], { zaad: i, pos: [Math.sin(q) * .46, V + 2.05 + .06 * Math.sin(i * 4), -.42 + Math.cos(q) * .36] })); }
      const stroom = (q0, k, dik, t1 = 0) => { const p = []; for (let i = 0; i <= 8; i++) { const t = 1 - i / 8 * (1 - t1), q = q0 + k * Math.sin(i * 1.1); p.push([Math.sin(q) * (pr(t) + .13), V + t * 2.08, -.42 + Math.cos(q) * (pr(t) + .13) * .75 + .02]); } f.a(buis(p, dik, D.lava, { schaduw: false }), buis(p.map(([x, y, z]) => [x, y + .01, z + dik * .6]), dik * .5, D.lavaL, { schaduw: false })); };
      stroom(-.75, .16, .085); stroom(.95, .14, .075); stroom(-.1, .2, .07, .45); stroom(1.6, .1, .06, .2);
      f.punt('gloei', [0, V + 2.2, -.3]); f.licht([0, V + 2.25, -.3], 0xff9a2a, 2.8, .7); f.licht([-.75, V + .9, .3], 0xff7a1a, 1.6, .4); f.licht([.85, V + .9, .2], 0xff7a1a, 1.5, .4); f.punt('rook', [0, V + 2.3, -.42]); f.punt('vlam', [-.12, V + 2.02, -.3], [.16, V + 2.02, -.42]);
      const obs = vlakmat(0x3a2f4e, { ruw: .22, spiegel: .9 }); for (const [x, z, r, h, q] of [[-1.12, -.2, .15, 1.1, .3], [1.14, -.2, .15, 1.2, -.3], [-.95, -.45, .13, 1.5, .18], [.98, -.48, .13, 1.55, -.18]]) f.a(kristal(r, h, obs, { pos: [x, V - .2, z], rot: [0, 0, q] }));
      for (const s of [1, -1]) f.a(buis([[s * .42, V + 2.0, -.4], [s * .82, V + 2.15, -.4], [s * 1.0, V + 2.55, -.42], [s * .82, V + 2.95, -.45]], .085, goud), langs(kegel(.085, .3, goud, { pos: [s * .74, V + 3.05, -.46] }), [-s * .5, 1, 0]));
    }
    for (const q of [-.55, .12, .68]) f.a(opRond(groep({}, buis([[-.12, .1, 0], [0, 0, .02], [.02, -.16, .02]], .035, D.lavaL, { schaduw: false }), buis([[0, 0, .02], [.13, .05, 0]], .028, D.lava, { schaduw: false })), q, R + .05, V * .55, { plat: pl })); f.licht([0, V * .4, R * pl + .1], 0xff7a1a, 1.8, .35);
    for (const q of [-.95, .95, ...(top ? [-.3, .38] : [])]) f.a(opRond(groep({}, langs(kegel(.09, .34, top ? goud : D.zwartijzer, { zijden: 6, pos: [0, .1, .1] }), [0, 1, .6])), q, R, V - .02, { plat: pl }));
  }
  // affuit: twee wangen met een draaipen; de achterste in de achterlaag, de voorste in de voorlaag
  const P = [.12, V + .42, .28], wang = m => pers([[-.42, 0], [.42, 0], [.3, .34], [.12, .56], [-.12, .56], [-.3, .34]], .12, m, { rand: .025 }), wm = n > 1 ? (b ? D.zwartijzer : leer(0x5a3a26)) : hout, br = [.27, .31, .35, .44, .48][n];
  f.a(cilinder(.62, .66, .1, ijzerD, { pos: [P[0], V + .06, P[2]], schaal: [1, 1, .8], zijden: 30 }), vloerrand(.62, V + .1, .03, sier, { mid: () => [P[0], P[2]], plat: .8 }), groep({ pos: [P[0], V + .08, P[2] - br - .08] }, wang(wm)));
  f.v(groep({ pos: [P[0], V + .08, P[2] + br + .08], rot: [0, 0, 0], schaal: [1, .72, 1] }, wang(wm), cilinder(.13, .13, .1, sier, { rot: [PI / 2, 0, 0], pos: [0, .42, .06] }), bol(.06, n > 1 ? goud : ijzerD, { pos: [0, .42, .12] }), ...[-.28, .28].map(x => bol(.04, sier, { pos: [x, .1, .07] })), doos(.74, .06, .05, sier, { rond: .015, pos: [0, .03, .06] })));
  f.punt('loop', P); f.punt('volk', [-1.14, .04, .92], [1.12, .04, .96]); return f.klaar();
}
function dwergkop(s) { const h = metaal(0xe8ae2a, { ruw: .4 }), g = groep({ schaal: s }); g.add(bol(.55, h, { schaal: [1, .95, .8] }), draai([[.6, 0], [.56, .25], [.3, .5], [.02, .6]], D.zwartijzer, { pos: [0, .16, 0] }), ring(.6, .07, h, { pos: [0, .18, 0], rot: [PI / 2, 0, 0] }), bol(.17, h, { pos: [0, -.02, .48] }), ...[1, -1].flatMap(k => [bol(.09, lichtgevend(0xff8a2a, 1), { pos: [k * .22, .06, .4], schaal: [1.2, .8, .6], schaduw: false }), doos(.3, .09, .14, h, { rond: .03, pos: [k * .24, .16, .42], rot: [0, 0, k * .25] }), buis([[k * .56, .3, 0], [k * .95, .4, .05], [k * 1.0, .85, .1]], .1, wit), langs(kegel(.1, .3, wit, { pos: [k * .96, .98, .11] }), [-.2 * k, 1, 0]), buis([[k * .08, -.14, .5], [k * .3, -.2, .5], [k * .48, -.1, .4]], .08, h)])); for (const [x, L] of [[-.36, .5], [-.18, .72], [0, .85], [.18, .72], [.36, .5]]) g.add(stam([[x, -.15, .3], [x * 1.1, -.2 - L * .5, .42], [x * .8, -.2 - L, .36]], [.14, .13, .03], h, { ribbels: 3, zijden: 12 })); return g; }

/** de losse loop: het draaipunt in de oorsprong, wijst schuin omhoog naar rechts */
function bouwLoop(st) {
  const f = new Figuur(), n = tel(st), a = st[0] === 'a', b = st[0] === 'b', top = n === 4, r = [.27, .31, .35, .43, .47][n], L = [.95, 1.08, 1.2, 1.35, 1.5][n], g = langs(groep({}), LOOPDIR), m = b ? metaal(top ? 0x9a3322 : 0x8a4430, { ruw: .42 }) : a ? D.zwartijzer : n === 0 ? brons : D.staal, sier = n > 1 ? goud : n ? D.zwartijzer : goudD;
  f.hang('wortel', g);
  g.add(draai([[.02, -.34 - r * .4], [r * .75, -.34 - r * .2], [r * 1.12, -.1], [r * 1.08, .2], [r * .92, L * .55], [r * .95, L * .86], [r * 1.3, L * .95], [r * 1.32, L * 1.02], [r * 1.12, L * 1.05]], m, { zijden: 34, stappen: 44 }), bol(r * .28, sier, { pos: [0, -.42 - r * .45, 0] }), ring(r * 1.13, .05, sier, { pos: [0, L * 1.03, 0], rot: [PI / 2, 0, 0] }), cilinder(r * .98, r * .98, .02, b ? D.lava : mat(0x14161f, { ruw: .95 }), { pos: [0, L * 1.045, 0], schaduw: false }));
  for (const [y, k] of [[-.02, 1.15], [.28, 1.08], [L * .55, .98], [L * .74, .97]].slice(0, 2 + Math.min(2, n))) { g.add(cilinder(r * k, r * k, .085, sier, { pos: [0, y, 0], zijden: 34 })); for (let i = 0; i < 12; i++) { const q = i * TAU / 12; g.add(bol(.03, n > 1 ? ijzerD : goud, { pos: [Math.cos(q) * r * k * 1.02, y, Math.sin(q) * r * k * 1.02] })); } }
  // tappen
  g.add(cilinder(r * .3, r * .3, r * 2.5, sier, { rot: [PI / 2, 0, 0] }));
  const kijk = 1.0;      // zijde van de loop die naar de kijker wijst (hoek om de as)
  const opLoop = (ding, y, R, q = kijk) => { const h = groep({ rot: [0, q, 0] }, ding); ding.position.set(0, y, R); return h; };
  if (a) {
    g.add(opLoop(teken.schicht(.2, goud), L * .4, r * 1.02, .35)); if (top) { for (let i = 0; i < 9; i++) { const q = i * TAU / 9; g.add(groep({ rot: [0, q, 0], pos: [0, L * 1.0, 0] }, langs(kegel(.085, .34, goud, { pos: [0, .06, r * 1.42], zijden: 6 }), [0, .75, .8]))); } for (const y of [L * .3, L * .45, L * .62]) g.add(ring(r * 1.04, .055, goud, { pos: [0, y, 0], rot: [PI / 2, 0, 0] })); for (const q of [0, TAU / 3, 2 * TAU / 3]) g.add(groep({ rot: [0, q + .5, 0] }, cilinder(.13, .13, L * .8, D.zwartijzer, { pos: [0, L * .55, r * 1.05] }), ring(.13, .035, goud, { pos: [0, L * .95, r * 1.05], rot: [PI / 2, 0, 0] }), cilinder(.1, .1, .02, inkt, { pos: [0, L * .955, r * 1.05] }))); const l = gloed(0xffd070, 1.6, .35, { kern: .001 }); l.position.set(0, L, .2); g.add(l); }
  }
  if (b) {      // drakenkop: de loop komt uit tussen twee kaken. In deze groep is +Y vooruit langs de loop en +Z de bovenkant van de kop.
    const d = new THREE.Vector3(...LOOPDIR).normalize(), op = new THREE.Vector3(-.62, .5, .35), u = op.addScaledVector(d, -op.dot(d)).normalize(), x = new THREE.Vector3().crossVectors(d, u), K = groep({ pos: d.clone().multiplyScalar(L * .84).toArray() }), hoorn = top ? goud : wit, sch = m, schL = metaal(top ? 0xd05a34 : 0xb8664a, { ruw: .45 }), k = r;
    K.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, u)); f.hang('wortel', K);
    K.add(bol(k * 1.3, sch, { pos: [0, -.02, k * .18], schaal: [1.08, .95, 1] }), cilinder(k * .92, k * .92, k * 1.2, D.lava, { pos: [0, k * .75, 0], schaduw: false }), bol(k * .8, D.lavaL, { pos: [0, k * 1.35, 0], schaal: [1, .6, .9], schaduw: false }));
    K.add(groep({ pos: [0, k * .55, k * .95], rot: [.3, 0, 0] }, doos(k * 1.9, k * 1.9, k * .72, sch, { rond: k * .3, pos: [0, k * .6, 0] }), doos(k * 1.35, k * .8, k * .5, schL, { rond: k * .22, pos: [0, k * 1.35, k * .18] }), ...[1, -1].flatMap(s => [bol(k * .16, inkt, { pos: [s * k * .36, k * 1.62, k * .42] }), ...[0, 1, 2, 3].map(i => langs(kegel(k * .16, k * .5, wit, { pos: [s * k * (.86 - .05 * i), k * (.1 + .43 * i), -k * .5], zijden: 8 }), [0, .1, -1]))]), ...[-.4, 0, .4].map(q => langs(kegel(k * .15, k * .45, wit, { pos: [q * k, k * 1.5, -k * .42], zijden: 8 }), [0, .2, -1]))));
    K.add(groep({ pos: [0, k * .45, -k * .95], rot: [-.32, 0, 0] }, doos(k * 1.65, k * 1.75, k * .42, sch, { rond: k * .2, pos: [0, k * .6, 0] }), ...[1, -1].flatMap(s => [0, 1, 2].map(i => langs(kegel(k * .14, k * .42, wit, { pos: [s * k * .7, k * (.35 + .45 * i), k * .32], zijden: 8 }), [0, .1, 1])))));
    for (const s of [1, -1]) K.add(bol(k * .36, lichtgevend(0xffd23a, 1), { pos: [s * k * 1.08, k * .42, k * .92], schaduw: false }), bol(k * .17, inkt, { pos: [s * k * 1.36, k * .5, k * .98], schaal: [.6, .8, 1.3] }), doos(k * .55, k * .95, k * .24, schL, { rond: k * .1, pos: [s * k * 1.02, k * .4, k * 1.3], rot: [-.35, 0, s * .2] }),
      buis([[s * k * .75, -k * .35, k * 1.1], [s * k * 1.05, -k * 1.1, k * 1.55], [s * k * 1.0, -k * 1.9, k * 1.5], [s * k * .85, -k * 2.4, k * 1.95]], k * .22, hoorn), langs(kegel(k * .22, k * .6, hoorn, { pos: [s * k * .82, -k * 2.6, k * 2.2], zijden: 10 }), [0, -.5, 1]), ...[0, 1, 2].map(i => langs(kegel(k * .16, k * .55, schL, { pos: [s * k * (1.25 - .05 * i), -k * (.3 + .35 * i), k * (.3 - .35 * i)], zijden: 6 }), [s, -.9, .1])));
    for (let i = 0; i < 4; i++) K.add(langs(kegel(k * .2, k * .62, hoorn, { pos: [0, -k * (.2 + .72 * i), k * (1.5 - .1 * i)], zijden: 6 }), [0, -.7, 1]));
    const l = gloed(0xff7a1a, 3.2 * k, .6, { kern: .001 }); l.position.set(0, k * 1.5, .15); K.add(l);
  }
  return f.klaar();
}

/* ================= Kazerne ================= */
const B = {
  steen: tinten(0xc2b8a2, 6, .1), steenD: tinten(0x958c80, 6, .1), wit: tinten(0xf0ebdc, 6, .05), blauw: tinten(0x2f5fc0, 5, .13), goudpan: tinten(0xe8b030, 5, .13), pleister: mat(0xf4e8cc, { ruw: .9 }), riet: tinten(0x9a5a34, 5, .16), rietD: tinten(0x6e3a2a, 5, .16), plank: tinten(0x9a6a40, 5, .13), oranje: stof(0xff8c1c)
};
function oefenpop(o = {}) { const s = stof(0xe6c468), d = stof(0xb98a3a); return groep({ pos: o.pos, rot: o.rot, schaal: o.s ?? 1 }, stok([0, 0, 0], [0, 1.0, 0], .05, hout), stok([-.38, .68, 0], [.38, .68, 0], .045, hout), capsule(.18, .22, s, { pos: [0, .6, 0] }), bol(.16, s, { pos: [0, 1.0, 0] }), ring(.17, .03, d, { pos: [0, .5, 0], rot: [PI / 2, 0, 0] }), ring(.12, .03, d, { pos: [0, .85, 0], rot: [PI / 2, 0, 0] }), cilinder(.1, .1, .03, stof(0xd23a2a), { rot: [PI / 2, 0, 0], pos: [0, .62, .18] }), cilinder(.055, .055, .04, wit, { rot: [PI / 2, 0, 0], pos: [0, .62, .185] }), ...[1, -1].map(k => bol(.07, s, { pos: [k * .4, .68, 0], schaal: [1.2, 1, 1] })), schild(.17, { pos: [-.36, .62, .1], kleur: 0x2f6ad0 }), o.helm ? draai([[.18, 0], [.17, .1], [.02, .2]], zilver, { pos: [0, 1.03, 0] }) : null); }
function wapenrek(o = {}) { return groep({ pos: o.pos, rot: o.rot, schaal: o.s ?? 1 }, stok([-.34, 0, 0], [-.34, .62, 0], .04, houtD), stok([.34, 0, 0], [.34, .62, 0], .04, houtD), doos(.8, .07, .09, hout, { rond: .02, pos: [0, .55, 0] }), doos(.8, .07, .09, hout, { rond: .02, pos: [0, .16, 0] }), speer(.98, { pos: [-.22, .02, .07], rot: [0, 0, .04] }), speer(.92, { pos: [.0, .02, .07], lint: 0xff8c1c }), zwaard(.62, { pos: [.2, .72, .08], rot: [0, 0, PI], kling: zilver }), schild(.2, { pos: [.05, .2, .16], kleur: 0x2f6ad0, kleur2: 0xff8c1c })); }
/** ronde hoektoren met dak of kantelen */
function rondetoren(g, x, z, r, h, o) { const mid = () => [x, z]; g.add(rondmuur({ y: 0, h: .3, R0: r * 1.18, R1: r * 1.1, kleuren: o.voet ?? B.steenD, mid, rij: .3, zaad: 2 }), rondmuur({ y: .3, h: h - .3, R0: r, R1: r * .96, kleuren: o.kleur, mid, rij: .21, zaad: o.zaad ?? 4 }), rondmuur({ y: h, h: .26, R0: r * 1.2, R1: r * 1.22, kleuren: o.kleur, mid, rij: .26, zaad: 6 }), vloerrand(r * 1.2, h, .045, o.sier ?? B.steenD[0], { mid })); if (o.dak) { g.add(kegeldak({ y: h + .26, R: r * 1.45, h: o.dak, kleuren: o.pan, mid, rand: o.sier ?? houtD, n: 15, zaad: 3, vorm: o.vorm, soort: o.soort, banden: o.banden })); if (o.punt !== false) g.add(spits(.26, goud, { pos: [x, h + .26 + o.dak - .06, z], top: o.punt, maat: o.puntmaat })); } else g.add(ringkantelen(r * 1.14, 8, o.kleur, { mid, y: h + .26, hoog: .2 })); for (const [q, y] of o.ramen ?? []) g.add(opRond(raam(.17, .38, { lijst: B.wit[0] }), q, r * .99, y, { mid })); return g; }
function bouwKazerne(st) {
  const f = new Gebouw(), n = tel(st), a = st[0] === 'a', b = st[0] === 'b', top = n === 4, DR = b ? -.42 : -.46, H = groep({ rot: [0, DR, 0], pos: [0, .06, -.12] });
  const wereld = (x, y, z) => [x * Math.cos(DR) + z * Math.sin(DR), y + .06, -x * Math.sin(DR) + z * Math.cos(DR) - .12];
  f.a(grond(1.5, { plat: .84, kleuren: a ? B.wit : B.steenD, zaad: 4, n: 18 }), pollen([[-1.35, .3], [1.3, .5], [.7, 1.1], [-.5, 1.18]], .18, tinten(0x5fa040, 4, .16)), H);
  const vlaggen = (x, y, z, h) => { H.add(stok([x, y, z], [x, y + h, z], .03, b ? hout : zilver), bol(.05, goud, { pos: [x, y + h, z] })); f.punt('vlag', wereld(x, y + h - .05, z)); };
  if (n < 3) {
    const w = [1.75, 1.8, 1.7][n], h = [1.1, 1.25, 1.45][n], d = [1.25, 1.25, 1.2][n], pb = [.6, .62, .68][n], ph = [.82, .9, 1.05][n], sier = n === 2 ? goud : null;
    H.add(blokkenhuis(w + .12, .2, d + .12, { kleuren: B.steenD, rij: .2 }), blokkenhuis(w, h, d, { kleuren: B.steen, hoek: n ? B.wit : B.steenD, gaten: [{ x: 0, y: 0, b: pb + .1, h: ph + .08 }], zaad: 4 + n }), boogstenen(pb, ph, n ? B.wit : B.steenD, { pos: [0, .0, d / 2 + .02], diep: .2 }), valhek(pb, ph, { pos: [0, 0, d / 2 + .02], op: .3, diep: mat(0x2a2130) }));
    H.add(treden(pb + .25, 1, B.steenD, { pos: [0, -.02, d / 2 + .1], trede: .09, diepte: .22 }));
    // weergang met kantelen
    H.add(doos(w + .16, .1, d + .16, sier ?? B.steenD[1], { rond: .02, pos: [0, h, 0] }), kantelen(w + .1, 5 + (n > 0), B.steen, { pos: [0, h + .04, d / 2], hoog: .25, top: sier }), groep({ pos: [w / 2, h + .04, 0], rot: [0, PI / 2, 0] }, kantelen(d + .1, 4, B.steen, { hoog: .25, top: sier })), groep({ pos: [-w / 2, h + .04, 0], rot: [0, PI / 2, 0] }, kantelen(d + .1, 4, B.steen, { hoog: .25, top: sier })));
    for (const x of [-1, 1]) if (n < 2 || x < 0) H.add(raam(.2, .4, { pos: [x * w * .36, .42, d / 2 + .02], lijst: B.wit[0] })); H.add(groep({ pos: [w / 2 + .02, .45, 0], rot: [0, PI / 2, 0] }, raam(.22, .42, { pos: [-.24, 0, 0], lijst: B.wit[0] }), raam(.22, .42, { pos: [.26, 0, 0], lijst: B.wit[0] })));
    // vakwerkverdieping met dak
    const vb = [1.2, 1.05, 1.0][n], vd = [.82, .8, .8][n], vh = [.5, .72, .95][n], vx = n === 1 ? -.28 : 0, vy = h + .04, balk = (x0, y0, x1, y1, z, dik = .045) => stok([x0, y0, z], [x1, y1, z], dik, houtD), V = groep({ pos: [vx, vy, -.12] });
    if (n < 2) { V.add(doos(vb, vh, vd, B.pleister, { rond: .02, pos: [0, vh / 2, 0] })); for (const x of [-.5, -.17, .17, .5]) V.add(balk(x * vb, 0, x * vb, vh, vd / 2 + .01)); V.add(balk(-vb / 2, .04, vb / 2, .04, vd / 2 + .02), balk(-vb / 2, vh - .04, vb / 2, vh - .04, vd / 2 + .02), balk(-vb / 2, .05, -.17 * vb, vh - .05, vd / 2 + .01, .035), balk(vb / 2, .05, .17 * vb, vh - .05, vd / 2 + .01, .035)); for (const z of [-.5, 0, .5]) V.add(stok([vb / 2 + .01, 0, z * vd], [vb / 2 + .01, vh, z * vd], .045, houtD)); V.add(raam(.22, vh * .55, { pos: [0, vh * .25, vd / 2 + .03], lijst: houtL, spits: false }), groep({ pos: [vb / 2 + .02, vh * .25, .2], rot: [0, PI / 2, 0] }, raam(.18, vh * .5, { lijst: houtL, spits: false }))); }
    else V.add(blokkenhuis(vb, vh, vd, { kleuren: B.wit, hoek: B.steen, zaad: 8 }), raam(.24, .5, { pos: [-.2, .3, vd / 2 + .03], lijst: goud }), raam(.24, .5, { pos: [.2, .3, vd / 2 + .03], lijst: goud }), groep({ pos: [vb / 2 + .02, .3, 0], rot: [0, PI / 2, 0] }, raam(.24, .5, { lijst: goud })));
    V.add(groep({ pos: [0, vh, 0] }, zadeldak(vb, vd, [.6, .66, .8][n], { kleuren: B.blauw, over: .13, nok: n === 2 ? goud : B.steenD[2], windveer: n === 2 ? goud : houtL, gevel: n === 2 ? B.wit[0] : B.pleister }))); if (n === 2) V.add(wapenschild(.2, { pos: [0, vh + .26, vd / 2 + .06], kleur: 0x2f5fc0, teken: 'kroon' })); else V.add(schild(.13, { pos: [0, vh + .22, vd / 2 + .05], kleur: 0xff8c1c })); H.add(V);
    if (n === 0) { vlaggen(-w / 2 + .1, h, -d / 2 + .1, 1.35); H.add(ton(.7, { pos: [w / 2 + .3, .0, -.1] })); }
    if (n === 1) { rondetoren(H, w / 2 - .02, d / 2 - .15, .4, 1.75, { kleur: B.steen, dak: .95, pan: B.blauw, ramen: [[-.1, 1.2], [.95, .8]] }); vlaggen(w / 2 - .02, 3.05, d / 2 - .15, .5); }
    if (n === 2) { for (const s of [1, -1]) rondetoren(H, s * (w / 2 + .02), d / 2 - .08, .4, s > 0 ? 2.15 : 1.85, { kleur: B.steen, dak: 1.0, pan: B.blauw, sier: goud, ramen: [[-.1, .75], [-.1, 1.4], [.95, 1.1]], zaad: 5 + s, banden: [[2, 2, [goud]]] }); vlaggen(w / 2 + .02, 3.45, d / 2 - .08, .5); }
    if (n < 2) H.add(banier(.3, .62, { pos: [-w * .36 + (n ? .02 : 0), h + .06, d / 2 + .13], kleur: 0x2f6ad0, rand: B.oranje, teken: 'kroon' })); if (n === 0) H.add(banier(.3, .62, { pos: [w * .36, h + .06, d / 2 + .13], kleur: 0xff8c1c, rand: stof(0x2f6ad0), teken: 'kroon', tekenmat: wit }));
    if (n === 2) { for (const s of [1, -1]) H.add(banier(.3, .72, { pos: [s * .2 - .0, h + .02, d / 2 + .14], kleur: s > 0 ? 0xff8c1c : 0x2f6ad0, rand: goud, teken: 'kroon', tekenmat: s > 0 ? wit : goud })); }
    for (const s of [1, -1]) H.add(lamp(.75, { m: n === 2 ? goud : ijzerD, pos: [s * (pb / 2 + .2), ph * .95, d / 2 + .2] }));
    f.a(oefenpop({ pos: [-1.14, .08, .62], rot: [0, .15, 0], s: .72, helm: n > 0 }));
  } else if (a) {
    const w = top ? 1.5 : 1.45, h = top ? 1.7 : 1.5, d = 1.35, R1 = B.wit, pan = top ? B.goudpan : B.blauw;
    H.add(blokkenhuis(w + .14, .22, d + .14, { kleuren: B.steen, rij: .2 }), blokkenhuis(w, h, d, { kleuren: R1, hoek: tinten(0xe8c878, 4, .06), gaten: [{ x: 0, y: 0, b: .66, h: .98 }], zaad: 7 }), boogstenen(.56, .92, tinten(0xecca6a, 4, .06), { pos: [0, 0, d / 2 + .03], diep: .2, dik: .12 }), deur(.56, .92, { kleur: 0x2f5fc0, beslag: goud, pos: [0, 0, d / 2 - .02] }), treden(.95, 2, R1, { pos: [0, -.02, d / 2 + .16], trede: .07, diepte: .16 }));
    const dh = top ? 1.05 : .95; H.add(groep({ pos: [0, h, 0] }, zadeldak(w, d, dh, { kleuren: pan, over: .1, nok: goud, windveer: goud, gevel: R1[0], soort: 'lei' })), roosraam(top ? .34 : .3, [0x5fa8ff, 0xffb43a, 0x7fe0ff, 0xff7a5a], R1[2], { pos: [0, h + .1, d / 2 + .06] }));
    H.add(groep({ pos: [w / 2 + .03, .4, 0], rot: [0, PI / 2, 0] }, ...[-.4, 0, .4].map(x => raam(.24, .75, { pos: [x, 0, 0], lijst: goud, kleur: x ? 0xffd56a : 0x8fd0ff, dorpel: false })), ...[-.6, -.2, .2, .6].map(x => groep({ pos: [x, -.4, .06] }, doos(.12, 1.25, .2, R1[1], { rond: .02, pos: [0, .62, 0] }), doos(.15, .06, .24, goud, { rond: .02, pos: [0, 1.26, 0] })))));
    for (const s of [1, -1]) rondetoren(H, s * (w / 2 + .03), d / 2 - .02, .3, top ? 2.45 : 2.1, { kleur: R1, voet: B.steen, dak: top ? 1.05 : .9, pan: B.goudpan, sier: goud, ramen: [[-.1, .7], [-.1, 1.5], [1.0, 1.2]], punt: 'zon', puntmaat: .13, soort: 'lei' });
    if (!top) { H.add(rondmuur({ y: h + .55, h: .5, R0: .3, R1: .28, kleuren: R1, mid: () => [0, -.3], rij: .2, n: 9 }), kegeldak({ y: h + 1.05, R: .44, h: .85, kleuren: B.goudpan, mid: () => [0, -.3], rand: goud, soort: 'lei', n: 12 }), spits(.3, goud, { pos: [0, h + 1.85, -.3], top: 'zon', maat: .2 })); vlaggen(-w / 2 - .03, 3.4, d / 2 - .02, .45); f.punt('gloei', wereld(0, h + 2.3, -.2)); f.licht(wereld(0, h + 2.3, -.2), 0xffe9a0, 1.5, .45); }
    else {
      const y0 = h + .65; H.add(rondmuur({ y: y0, h: 1.05, R0: .4, R1: .36, kleuren: R1, mid: () => [0, -.3], rij: .21, n: 11 }), vloerrand(.41, y0 + .3, .045, goud, { mid: () => [0, -.3] }), vloerrand(.4, y0 + 1.03, .06, goud, { mid: () => [0, -.3] }), raam(.24, .5, { pos: [0, y0 + .42, .08], lijst: goud }), groep({ pos: [.4, y0 + .42, -.3], rot: [0, PI / 2, 0] }, raam(.2, .46, { lijst: goud })), kegeldak({ y: y0 + 1.08, R: .58, h: 1.05, kleuren: B.goudpan, mid: () => [0, -.3], rand: goud, soort: 'lei', n: 14 }));
      // zonnekrans met vleugels
      const z = groep({ pos: [0, y0 + 2.3, -.2], rot: [0, -DR * .7, 0] }); z.add(ring(.42, .05, goud), teken.zon(.36, lichtgevend(0xffd84a, .7)), bol(.17, lichtgevend(0xfff6c0, 1), { pos: [0, 0, .06], schaal: [1, 1, .5] })); for (const s of [1, -1]) for (let i = 0; i < 4; i++) z.add(pers([[0, 0], [s * (.78 - .13 * i), .26 - .17 * i, s * .4, .3 - .1 * i], [s * .3, -.09 - .06 * i, s * .5, .05 - .14 * i]], .05, i % 2 ? goud : wit, { rand: .015, pos: [s * .38, .02 - .06 * i, -.03 * i] })); H.add(z); f.punt('gloei', wereld(0, y0 + 2.3, 0)); f.licht(wereld(0, y0 + 2.3, 0), 0xffe9a0, 2.8, .55); f.licht(wereld(0, h + .3, d / 2), 0xffe9a0, 1.8, .3);
      vlaggen(-w / 2 - .03, 3.9, d / 2 - .02, .45); vlaggen(w / 2 + .03, 3.9, d / 2 - .02, .45);
      for (const s of [1, -1]) H.add(groep({ pos: [s * .56, 0, d / 2 + .38] }, blok(.26, .34, .26, R1[1], { pos: [0, .17, 0] }), beeld(.62, { pos: [0, .34, 0] })));
    }
    for (const s of [1, -1]) H.add(banier(.28, .7, { pos: [s * .47, h - .06, d / 2 + .12], kleur: 0xfaf6ea, rand: goud, teken: 'zon' }));
    f.a(oefenpop({ pos: [-1.18, .08, .62], rot: [0, .15, 0], s: .7, helm: true }));
  } else {
    // langhuis van de berserkers
    const w = top ? 1.75 : 1.6, h = .75, d = 1.75, dh = top ? 1.75 : 1.5, vuurm = lichtgevend(0xff8a2a, .8);
    H.add(blokkenhuis(w + .1, .26, d + .1, { kleuren: B.steenD, rij: .26 }), doos(w, h, d, houtD, { rond: .02, pos: [0, h / 2, 0] }), ...[...Array(8)].map((_, i) => doos(w / 8 * .92, h, .08, B.plank[i % 5], { rond: .02, pos: [-w / 2 + (i + .5) * w / 8, h / 2 + .03, d / 2 + .02] })), ...[...Array(8)].map((_, i) => doos(.08, h, d / 8 * .92, B.plank[(i + 2) % 5], { rond: .02, pos: [w / 2 + .02, h / 2 + .03, -d / 2 + (i + .5) * d / 8] })));
    H.add(groep({ pos: [0, h, 0] }, zadeldak(w, d, dh, { kleuren: B.riet, over: .2, nok: hout, rij: .2, breed: .26, windveer: houtL, kruis: .42 })));
    const gv = groep({ pos: [0, h, d / 2 + .04] }); for (let i = 0; i < 7; i++) { const x = (-.5 + (i + .5) / 7) * w * .92, hh = dh * (1 - Math.abs(x) / (w / 2)) - .06; if (hh > .08) gv.add(doos(w / 7 * .86, hh, .07, B.plank[(i * 2) % 5], { rond: .015, pos: [x, hh / 2, 0] })); } gv.add(doos(w * 1.02, .12, .14, houtL, { rond: .03, pos: [0, 0, .03] })); H.add(gv);
    H.add(deur(.6, .8, { kleur: 0x6a3f28, spits: false, beslag: ijzerD, knop: ijzer, pos: [0, .02, d / 2 + .07] }), ...[1, -1].map(s => stam([[s * .4, 0, d / 2 + .12], [s * .42, .5, d / 2 + .14], [s * .36, .95, d / 2 + .12]], [.08, .07, .06], houtL, { ribbels: 4, zijden: 12 })));
    // schedel met horens boven de deur, schilden op de gevel
    H.add(groep({ pos: [0, h + (top ? .62 : .5), d / 2 + .16], schaal: top ? 1.5 : 1.15 }, bol(.17, wit, { schaal: [1, 1, .7] }), doos(.15, .17, .13, wit, { rond: .04, pos: [0, -.16, .03] }), ...[1, -1].flatMap(s => [bol(.05, vuurm, { pos: [s * .07, .0, .1], schaduw: false }), buis([[s * .13, .07, 0], [s * .36, .1, .02], [s * .46, .32, .05]], .05, stof(0xe8d8b0)), langs(kegel(.05, .16, stof(0xe8d8b0), { pos: [s * .47, .39, .055] }), [-.1 * s, 1, 0])])));
    [[-.56, .42, 0xb5301f, 0xf0e0c0], [.56, .42, 0x2b3348, 0xe08a2a], ...(top ? [[-.36, 1.02, 0xe08a2a, 0x2b3348], [.36, 1.02, 0xb5301f, 0xf0e0c0]] : [])].forEach(([x, y, k1, k2]) => H.add(schild(.2, { pos: [x, y, d / 2 + .13], kleur: k1, kleur2: k2, rand: ijzer })));
    H.add(groep({ pos: [w / 2 + .12, .42, 0], rot: [0, PI / 2, 0] }, ...[-.55, -.1, .35].map((x, i) => schild(.2, { pos: [x, 0, 0], kleur: [0x2b3348, 0xb5301f, 0xe08a2a][i], kleur2: [0xe08a2a, 0xf0e0c0, 0x2b3348][i], rand: ijzer }))));
    // ramskoppen op de gekruiste windveren
    for (const s of [1, -1]) H.add(groep({ pos: [s * .3, h + dh + .5, d / 2 + .2], rot: [0, 0, -s * .5] }, bol(.12, houtL, { schaal: [.8, 1.2, .8] }), ring(.12, .04, top ? goud : houtL, { pos: [s * .1, .05, 0], boog: 4.6, rot: [0, 0, s > 0 ? -1 : 2.6] })));
    if (top) {      // tweede dak, slagtanden en grote vuren
      H.add(groep({ pos: [0, h + dh * .82, -.1] }, doos(.72, .5, 1.05, B.plank[1], { rond: .02, pos: [0, .2, 0] }), ...[-.24, 0, .24].map(x => doos(.2, .5, .06, B.plank[2 + Math.round(x * 4)], { rond: .015, pos: [x, .2, .54] })), groep({ pos: [0, .45, 0] }, zadeldak(.72, 1.05, .8, { kleuren: B.rietD, over: .17, nok: goud, rij: .19, breed: .24, windveer: goud, kruis: .3 })), schild(.17, { pos: [0, .24, .6], kleur: 0xb5301f, kleur2: 0xf5c236, rand: goud })));
      for (const s of [1, -1]) H.add(stam([[s * .98, 0, d / 2 + .3], [s * 1.18, .6, d / 2 + .34], [s * 1.02, 1.25, d / 2 + .3], [s * .72, 1.6, d / 2 + .24]], [.15, .13, .09, .02], stof(0xf4e6c4), { ribbels: 2, diep: .02 }), ring(.15, .04, goud, { pos: [s * 1.12, .35, d / 2 + .32], rot: [PI / 2, 0, 0] }), ring(.135, .035, goud, { pos: [s * 1.16, .75, d / 2 + .33], rot: [PI / 2, 0, 0] }));
      vlaggen(0, h + dh * .82 + 1.2, -.5, .8); f.licht(wereld(0, h + .6, d / 2 + .3), 0xff6a2a, 2.6, .4);
    } else vlaggen(-.0, h + dh, -d / 2 + .1, .8);
    for (const s of [1, -1]) H.add(banier(.28, .62, { pos: [s * w * .38, h - .02 + .0, d / 2 + .24], kleur: 0xb5301f, rand: stof(0x2b2a33), teken: 'bijl', tekenmat: wit, stok: houtD, knop: ijzer }));
    { const L = Math.hypot(w / 2, dh), nx = dh / L, ny = w / 2 / L, op = (u, uit, z) => [w / 2 * (1 - u) + nx * uit, h + dh * u + ny * uit, z];      // het dakvlak rechts: latten, touw, een dakkapel met licht en een gespannen huid
      for (const u of [.12, .5, .84]) H.add(stok(op(u, .09, -d / 2 - .16), op(u, .09, d / 2 + .16), .042, houtL)); for (const z of [-.62, .0, .6]) H.add(stok(op(-.05, .1, z), op(.98, .1, z), .024, stof(0xd9b46a)));
      const [kx, ky] = op(.3, 0, 0); H.add(groep({ pos: [kx - .14, ky - .18, .05], rot: [0, PI / 2, 0], schaal: 1.35 }, doos(.44, .36, .5, B.plank[1], { rond: .02, pos: [0, .18, 0] }), pers([[-.13, .06], [.13, .06], [.13, .28], [-.13, .28]], .06, vuurm, { pos: [0, 0, .25], schaduw: false }), stok([0, .05, .29], [0, .3, .29], .018, houtD), groep({ pos: [0, .34, 0] }, zadeldak(.44, .5, .26, { kleuren: B.rietD, over: .08, rij: .15, breed: .2, windveer: houtL })))); f.licht(wereld(kx + .25, ky + .1, .05), 0xff9a3a, .9, .45);
    }
    // palissade en vuurkorven
    const paal = (x, z, i) => f.a(groep({ pos: [x, .02, z] }, cilinder(.085, .09, .5 + .08 * Math.sin(i * 2), B.plank[i % 5], { pos: [0, .26, 0], zijden: 10 }), langs(kegel(.085, .2, houtL, { pos: [0, .6 + .04 * Math.sin(i * 2), 0], zijden: 10 }), [0, 1, 0]))); for (let i = 0; i < 6; i++) paal(-1.4 + i * .035, -.25 + i * .17, i); for (let i = 0; i < 4; i++) paal(1.34 - i * .1, .42 + i * .14, i + 3); f.a(stok([-1.38, .36, -.2], [-1.2, .36, .62], .035, houtD));
    const korf = (x, z, s) => { f.a(groep({ pos: [x, .05, z], schaal: s }, ...[0, 2.1, 4.2].map(q => stok([Math.cos(q) * .16, 0, Math.sin(q) * .16], [Math.cos(q + .5) * .1, .42, Math.sin(q + .5) * .1], .028, ijzerD)), draai([[.1, .38], [.19, .46], [.22, .6]], ijzer, { zijden: 12 }), ring(.22, .03, ijzerD, { pos: [0, .6, 0], rot: [PI / 2, 0, 0] }), bol(.17, vuurm, { pos: [0, .57, 0], schaal: [1, .5, 1], schaduw: false }))); f.punt('vlam', [x, .05 + .58 * s, z]); f.licht([x, .1 + .75 * s, z + .1], 0xff9a3a, 1.3 * s, .5); };
    korf(-.95, .98, top ? 1.15 : .9); korf(.78, 1.14, top ? 1.15 : .9);
  }
  return f.klaar();
}
/** klein stenen beeld van een wachter met zwaard */
function beeld(s, o = {}) { const m = B.wit[2]; return groep({ pos: o.pos, schaal: s }, draai([[.2, 0], [.15, .25], [.13, .45], [.17, .62], [.06, .72]], m, { zijden: 14 }), bol(.1, m, { pos: [0, .82, 0] }), draai([[.115, 0], [.1, .1], [.01, .17]], goud, { pos: [0, .84, 0], zijden: 12 }), zwaard(.55, { pos: [0, .52, .19], rot: [0, 0, PI], kling: goud }), ...[1, -1].map(k => pers([[0, 0], [k * .42, .34, k * .12, .36], [k * .2, -.18, k * .34, .02]], .05, m, { pos: [k * .08, .52, -.1] }))); }

/* ================= gekochte upgrades (drie rijkdomstrappen) ================= */
const DELEN = {
  boog: {
    schade: t => { const p = [zilver, zilver, goud][t], g = groep({}, draai([[.17, 0], [.22, .12], [.2, .42], [.24, .46]], [leer(0xa8703c), leer(0x2f7a4a), leer(0x2f5fb0)][t], { zijden: 16 }), ring(.225, .03, t ? goud : houtD, { pos: [0, .44, 0], rot: [PI / 2, 0, 0] }), ring(.21, .025, t ? goud : houtD, { pos: [0, .14, 0], rot: [PI / 2, 0, 0] })); const n = [5, 7, 9][t]; for (let i = 0; i < n; i++) { const a = i * 2.4, r = .05 + .1 * Math.sqrt(i / n), x = Math.cos(a) * r, z = Math.sin(a) * r, h = .82 + .14 * Math.sin(i * 1.7); g.add(stok([x, .1, z], [x * 2.1, h, z * 1.6], .017, houtL), langs(kegel(.05, .15, p, { pos: [x * 2.2, h + .06, z * 1.7], zijden: 4 }), [x * 1.5, 1, z])); } return g; },
    bereik: t => { const h = [.95, 1.2, 1.35][t], g = groep({}, stok([0, 0, 0], [0, h, 0], .035, t === 2 ? goud : hout), draai([[.13, 0], [.06, .1], [.035, .16]], t ? goudD : houtD, { zijden: 12 })); if (t === 0) g.add(pers([[0, 0], [.3, -.09], [0, -.2]], .04, stof(0x3f9a4a), { pos: [.02, h, 0] }), bol(.05, goud, { pos: [0, h, 0] })); else { g.add(cilinder(.17, .12, .14, houtL, { pos: [0, h - .3, 0], zijden: 12 }), ring(.17, .025, t === 2 ? goud : houtD, { pos: [0, h - .23, 0], rot: [PI / 2, 0, 0] }), groep({ pos: [0, h - .08, .04], rot: [0, .9, 0] }, cilinder(.05, .04, .2, zilver, { rot: [PI / 2, 0, 0] }), cilinder(.065, .06, .14, goud, { rot: [PI / 2, 0, 0], pos: [0, 0, .15] }))); if (t === 2) g.add(ster(.13, lichtgevend(0xffe48a, .8), { punten: 5, binnen: .45, dikte: .06, pos: [0, h + .12, 0] })); } return g; },
    crit: t => { const r = .27, g = groep({}, ...[-1, 1].map(s => stok([s * .08, .42, -.05], [s * .22, 0, .06], .03, houtD)), groep({ pos: [0, .46, 0], rot: [-.15, .2, 0] }, cilinder(r, r, .1, stof(0xe8cc80), { rot: [PI / 2, 0, 0], zijden: 24 }), ring(r, .035, [houtD, zilver, goud][t], { pos: [0, 0, .03] }), cilinder(r * .85, r * .85, .012, wit, { rot: [PI / 2, 0, 0], pos: [0, 0, .055], zijden: 24 }), cilinder(r * .58, r * .58, .012, stof(0x2f6ad0), { rot: [PI / 2, 0, 0], pos: [0, 0, .066], zijden: 24 }), cilinder(r * .3, r * .3, .012, stof(0xd23a2a), { rot: [PI / 2, 0, 0], pos: [0, 0, .077], zijden: 24 }), ...[[0, 0], [.05, .05], [-.06, .03]].slice(0, t + 1).map(([x, y], i) => groep({}, stok([x, y, .07], [x * 2 + .1, y * 2 + .12, .36], .016, houtL), bol(.035, stof([0x3f9a4a, 0xffffff, 0xf5c236][i]), { pos: [x * 2 + .1, y * 2 + .12, .36] }))))); return g; }
  },
  magie: {
    bereik: t => { const g = groep({}, draai([[.17, 0], [.08, .08], [.06, .22], [.12, .3]], [M.steenL[1], zilver, goud][t], { zijden: 14 })); if (t === 0) g.add(bol(.15, glans(0x8fc8ff), { pos: [0, .42, 0] })); else g.add(...hemelbol([0, .22, .27][t], t === 2 ? goud : zilver, lichtgevend(t === 2 ? 0xffe48a : 0x8fe0ff, .9), { pos: [0, .54, 0] }).children.map(c => { c.position.y += .54; return c; })); return g; },
    tempo: t => { const g = boeken([2, 4, 5][t]); if (t) g.add(groep({ pos: [.02, [0, .52, .62][t], .02], rot: [.7, .3, 0] }, ...[1, -1].map(s => groep({ rot: [0, 0, s * .25] }, doos(.2, .035, .27, leer(t === 2 ? 0x7a3fa0 : 0xb5383a), { rond: .01, pos: [s * .1, -.02, 0] }), doos(.18, .04, .24, wit, { rond: .01, pos: [s * .095, .01, 0] }))), t === 2 ? teken.ster(.07, goud) : null)); return g; },
    vloek: t => { const m = [M.steenD, tinten(0x6a62a8, 4), tinten(0x54509a, 4)][t], g = groep({}, blok(.36, .1, .28, m[1], { pos: [0, .05, 0] }), blok(.27, [.4, .52, .62][t], .16, m[0], { pos: [0, .1 + [.2, .26, .31][t], 0] }), groep({ pos: [0, [.33, .4, .46][t], .1] }, teken.maan([.09, .11, .13][t], lichtgevend([0xb98bff, 0xb98bff, 0xffd2ff][t], 1)))); if (t) for (const s of [1, -1]) g.add(kristal(.05, .22 + .08 * t, vlakmat(0xb98bff, { gloei: .5, ruw: .2 }), { pos: [s * .2, .06, .06], rot: [0, 0, -s * .3] })); return g; }
  },
  mortier: {
    schade: t => { const m = [ijzerD, D.staal, metaal(0x7a2a1c)][t], g = kogels(t ? 3 : 2, t ? .085 : .1, m, {}); g.scale.set(1, 1, .8); return groep({}, g, t === 2 ? doos(.6, .05, .48, goud, { rond: .02, pos: [0, .01, 0] }) : null); },
    straal: t => { const g = groep({}, ton(.72, { m: t === 2 ? leer(0x9a3a30) : hout, band: t ? goudD : ijzerD })); g.add(buis([[0, .36, 0], [.05, .46, .02], [.12, .5, .03]], .018, wit), bol(.035, lichtgevend(0xffb040, 1), { pos: [.13, .51, .03] })); if (t) g.add(ton(.52, { pos: [.27, 0, .1], band: goudD })); if (t === 2) g.add(ton(.52, { pos: [-.26, 0, .1], m: leer(0x9a3a30), band: goud })); return g; },
    brand: t => { const s = [.85, 1, 1.15][t], m = t === 2 ? goud : ijzer; return groep({ schaal: s }, ...[0, 2.1, 4.2].map(q => stok([Math.cos(q) * .16, 0, Math.sin(q) * .16], [Math.cos(q + .5) * .09, .42, Math.sin(q + .5) * .09], .028, ijzerD)), draai([[.09, .38], [.18, .46], [.21, .6]], m, { zijden: 12 }), ring(.21, .03, m, { pos: [0, .6, 0], rot: [PI / 2, 0, 0] }), bol(.165, lichtgevend(0xff7a1a, .9), { pos: [0, .57, 0], schaal: [1, .5, 1], schaduw: false })); }
  },
  kazerne: {
    oproep: t => { const s = [.85, 1, 1.12][t], k = [brons, metaal(0xe0b040), goud][t]; return groep({ schaal: s }, ...[-1, 1].flatMap(q => [stok([q * .22, 0, 0], [q * .2, .72, 0], .04, houtD), stok([q * .22, .3, 0], [q * .34, 0, .06], .025, houtD)]), pers([[-.34, .7], [.34, .7], [0, .95]], .22, t === 2 ? goud : stof(0x2f5fc0), { rand: .02 }), draai([[.17, 0], [.125, .08], [.1, .22], [.03, .29]], k, { zijden: 18, pos: [0, .3, 0] }), ring(.165, .02, k, { pos: [0, .31, 0], rot: [PI / 2, 0, 0] }), bol(.04, ijzerD, { pos: [0, .28, .02] }), t ? ring(.13, .014, t === 2 ? wit : goud, { pos: [0, .42, 0], rot: [PI / 2, 0, 0] }) : null); },
    harnas: t => { const m = [leer(0x9a6a40), zilver, goud][t], k = stof([0x7a4a2a, 0x2f5fc0, 0xffffff][t]); return groep({}, stok([0, 0, 0], [0, .75, 0], .035, houtD), doos(.3, .05, .22, houtD, { rond: .015, pos: [0, .03, 0] }), draai([[.12, .28], [.19, .4], [.21, .58], [.1, .68]], m, { zijden: 18, schaal: [1, 1, .75] }), ...[1, -1].map(s => bol(.095, m, { pos: [s * .21, .6, 0], schaal: [1, .75, 1] })), ring(.14, .025, k, { pos: [0, .3, 0], rot: [PI / 2, 0, 0], schaal: [1, .75, 1] }), draai([[.115, 0], [.12, .12], [.02, .22]], m, { pos: [0, .73, 0], zijden: 16 }), doos(.15, .03, .03, inkt, { rond: .01, pos: [0, .8, .11] }), t ? langs(capsule(.035, .16, stof(t === 2 ? 0x2f6ad0 : 0xff8c1c), { pos: [0, 1.0, -.04] }), [0, 1, -.5]) : null, t ? wapenschild(.17, { pos: [.17, .2, .14], rot: [-.15, 0, 0], kleur: 0x2f5fc0, rand: m, teken: 'kroon' }) : schild(.14, { pos: [.17, .17, .13], kleur: 0x9a4a30, rand: ijzer })); },
    hp: t => { const g = groep({}, kist(.4, .26, .28, { band: t === 2 ? goud : houtD })); for (let i = 0; i < 5; i++) g.add(bol(.075, stof(i % 2 ? 0xd23a2a : 0xe8a030), { pos: [(i - 2) * .075, .28 + .03 * (i % 2), .03 * (i % 3 - 1)] })); if (t) g.add(groep({ pos: [.32, 0, .06] }, draai([[.07, 0], [.1, .1], [.05, .2], [.06, .26]], lichtgevend(0xe0304a, .45), { zijden: 12 }), cilinder(.04, .04, .06, houtL, { pos: [0, .28, 0] }))); if (t === 2) g.add(groep({ pos: [-.3, 0, .08] }, draai([[.09, 0], [.12, .12], [.06, .24], [.07, .3]], lichtgevend(0xff4a5a, .6), { zijden: 12 }), cilinder(.045, .045, .06, goud, { pos: [0, .32, 0] }))); return g; },
    schade: t => { const k = [zilver, metaal(0xbfe0ff, { ruw: .25 }), metaal(0xffd860, { ruw: .3 })][t], gr = [houtD, goudD, goud][t]; return groep({}, blok(.42, .16, .34, B.steenD[1], { pos: [0, .08, 0] }), blok(.3, .14, .26, B.steenD[3], { pos: [0, .2, 0] }), zwaard([.62, .72, .8][t], { pos: [0, [.72, .82, .9][t] + .02, .02], rot: [0, 0, PI], kling: k, greep: gr }), t ? zwaard(.5, { pos: [-.2, .56, .1], rot: [0, 0, PI - .35], kling: k, greep: gr }) : null, t === 2 ? zwaard(.5, { pos: [.2, .56, .1], rot: [0, 0, PI + .35], kling: k, greep: gr }) : null); }
  }
};
function bouwDelen(soort) { const f = new Figuur(), L = {}; for (const sp in DELEN[soort]) for (const t of [0, 1, 2]) { const b = 'd' + sp + t; f.bot(b, 'wortel'); f.hang(b, groep({ rot: [0, -.25, 0] }, DELEN[soort][sp](t))); L[b] = f.g[b]; } f.regelaar('deel', '', w => { for (const k in L) L[k].visible = k === w; }); return f.klaar(); }

/* ================= de lijst ================= */
const PPE = 70, S = 20 / PPE, SCHADUW = { links: -4.6, rechts: 4.6, boven: 7.4, onder: -3.4, ver: 1.6, kaart: 4096, zacht: 4 };      // PPE = beeldpunten per eenheid
const zoomVoor = (cel, p = PPE) => p / (36 * cel / 128);
/** kruin = hoogte van het model in eenheden; de cel volgt daaruit */
const gebouw = (id, kruin, bouw, o = {}) => { const cel = Math.max(o.breed ?? 256, Math.ceil((kruin * .848 * PPE + 62) / 16) * 16), an = [.5, (cel - 58) / cel]; return { id: 'gebouw-' + id, cel, zoom: zoomVoor(cel), anker: an, schaal: +S.toFixed(4), punten: true, toneel: { draai: 0, schaduw: SCHADUW, binnen: .7 }, bouw, kwaliteit: o.kwaliteit ?? 90, anim: { achter: { beelden: 1, fps: 1, lus: true, pose: () => ({ laag: 0 }) }, ...(o.kaal ? {} : { voor: { beelden: 1, fps: 1, lus: true, pose: () => ({ laag: 1 }) } }) } }; };
const HOOG = { boog: [4.2, 5.3, 5.7, 6.2, 7.0, 5.9, 6.7], magie: [4.2, 5.0, 5.7, 6.1, 6.9, 6.1, 6.8], mortier: [2.4, 2.8, 3.4, 3.4, 4.6, 3.8, 4.4], kazerne: [2.8, 3.9, 4.3, 4.7, 5.9, 3.9, 5.0] };
const BOUW = { boog: bouwBoog, magie: bouwMagie, mortier: bouwMortier, kazerne: bouwKazerne }, STANDEN = ['0', '1', '2', 'a', 'a5', 'b', 'b5'];
const klein = (id, cel, bouw, anim, o = {}) => ({ id, cel, zoom: zoomVoor(cel, o.ppe ?? PPE), anker: o.anker ?? [.5, .84], schaal: +(20 / (o.ppe ?? PPE)).toFixed(4), toneel: { draai: 0, binnen: .7 }, bouw, kwaliteit: o.kwaliteit ?? 86, anim });
const VLAGGEN = { groen: [0x3f9a4a, 0xf5c236], blauw: [0x2f6ad0, 0xf5c236], oranje: [0xff8c1c, 0x2f6ad0], paars: [0x6a45c0, 0xf5c236], rood: [0xb5301f, 0x2b2a33], wit: [0xfbf6e8, 0xf5c236], zilver: [0x1f4f3a, 0xd6e0ec] };
export default [
  ...Object.keys(BOUW).flatMap(s => STANDEN.map((st, i) => gebouw(s + '-' + st, HOOG[s][i], () => BOUW[s](st), { kaal: s === 'kazerne' }))),
  ...STANDEN.map(st => klein('deel-loop-' + st, st[0] === 'b' ? 224 : 208, () => bouwLoop(st), { rust: { beelden: 1, fps: 1, lus: true, pose: () => ({}) } }, { anker: [st[0] === 'b' ? .42 : .36, .74] })),
  ...Object.keys(DELEN).map(s => klein('deel-' + s, 128, () => bouwDelen(s), Object.fromEntries(Object.keys(DELEN[s]).map(sp => [sp, { beelden: 3, fps: 1, lus: true, pose: q => ({ deel: 'd' + sp + Math.round(q * 3) }) }])), { ppe: 72, anker: [.5, .86] })),
  ...Object.keys(VLAGGEN).map(k => klein('deel-vlag-' + k, 80, () => { const f = new Figuur(), g = golfvlag(f, 'golf', .78, .36, { kleur: stof(VLAGGEN[k][0]), rand: stof(VLAGGEN[k][1]), zwaluw: true }); g.rotation.y = -.15; f.hang('wortel', g); return f.klaar(); }, { rust: { beelden: 6, fps: 8, lus: true, pose: q => ({ golf: q }) } }, { anker: [.09, .5] })),
  klein('deel-vlam', 72, () => { const f = new Figuur(); f.hang('wortel', vlam(f, 'vuur', { maat: 1.0, gloed: .8 })); return f.klaar(); }, { rust: { beelden: 6, fps: 10, lus: true, pose: q => ({ vuur: q }) } }, { anker: [.5, .8] }),
  klein('deel-kristal', 48, () => { const f = new Figuur(); f.bot('draai', 'wortel'); const kl = [0x7fe0ff, 0x5fb8ff, 0x7f8cff, 0xa56bff, 0xe77aff, 0xffdc6a], L = kl.map((k, i) => { const m = vlakmat(k, { ruw: .15, gloei: .4, spiegel: .9 }), s = .82 + i * .05, g = groep({}, langs(kegel(.15 * s, .3 * s, m, { pos: [0, .15 * s, 0], zijden: 5 }), [0, 1, 0]), langs(kegel(.15 * s, .22 * s, m, { pos: [0, -.11 * s, 0], zijden: 5 }), [0, -1, 0])); f.hang('draai', g); return g; }); f.regelaar('soort', 0, w => L.forEach((g, i) => { g.visible = i === w; })); return f.klaar(); }, Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['k' + i, { beelden: 4, fps: 6, lus: true, pose: q => ({ soort: i, draai: [0, q * TAU / 5, 0] }) }])), { anker: [.5, .5], ppe: 72 })
];
