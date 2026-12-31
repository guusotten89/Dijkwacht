/* Dijkwacht: de grote bazen. Eigen ontwerp.
   vij-b0 Krabbenkoning (kust), vij-b1 Reuzenram (heuvels), vij-b2 Zwammenvorst (woud), vij-b3 IJsreus (sneeuw), vij-ko Schaduwvorst (asland, eindbaas).
   Animaties: rust, loop (lus), aanval (raak op 4/9), extra (brul of bezwering). */
import { THREE, Figuur, bol, bolstuk, capsule, doos, cilinder, kegel, ring, draai, pers, buis, ster, groep, gloed, spoor, slang, kettingbotten, stof, leer, metaal, glans, lichtgevend, mat, TAU } from '../lib/figuur.js';
import { mens } from '../lib/mens.js';
import { cape, GOUD, INKT } from '../lib/uitrusting.js';
import { sleutels, plus, adem, loopbenen, stap, puls, klem, zacht, uit, aan, veer as veert, recht } from '../lib/animatie.js';
import { hoorn, krulpunten, schakels, hangketting, schedel, kroon, kristal, pegel, zwam, wolk, bontrand, zweefdeeltjes, slierten, aura, lichtpunt, liggend, vachtrand } from '../lib/bazen-delen.js';

const PI = Math.PI, sin = Math.sin, cos = Math.cos;
const Y_AS = new THREE.Vector3(0, 1, 0);
/** zet een onderdeel op een plek met zijn +Y langs een richting */
function wijs(obj, plek, richting) { obj.position.set(...plek); obj.quaternion.setFromUnitVectors(Y_AS, new THREE.Vector3(...richting).normalize()); return obj; }
const stekel = (r, h, m, plek, richting, zijden = 10) => wijs(groep({}, kegel(r, h, m, { pos: [0, h / 2 - r * .15, 0], zijden })), plek, richting);
const ALLES = ['romp', 'bekken', 'armen', 'handen', 'benen', 'voeten', 'hoofd'];

/* ================= b0 Krabbenkoning ================= */
const opSchild = (a, r, uit = 0) => [sin(a) * r, .57 * Math.sqrt(Math.max(0, 1 - (r / 1.34) ** 2)) + uit, cos(a) * r * .74];
const schildNormaal = (a, r) => { const p = opSchild(a, r); return [p[0] / 1.8, p[1] / .325, p[2] / .98]; };
function bouwKrab() {
  const f = new Figuur();
  const schild = mat(0xd4552b, { ruw: .36, spiegel: .55 }), licht = mat(0xee7a48, { ruw: .4, spiegel: .5 }), donker = mat(0xa63a1c, { ruw: .45, spiegel: .4 }), buik = stof(0xf3d9ae, { ruw: .6 });
  const goud = metaal(GOUD), koraal = mat(0xff8fb8, { ruw: .5 }), parel = glans(0xfff6ea), pok = stof(0xe6dcc4, { ruw: .8 }), inkt = mat(INKT, { ruw: .9 }), ijzer = metaal(0x5f6878, { ruw: .55 }), wier = stof(0x3f8a5a, { ruw: .7 });
  f.bot('lijf', 'wortel', [KR_X, 1.02, KR_Z]);
  // schild: lichte buik, rood rugschild met rand, lichte vlek bovenop
  f.hang('lijf', draai([[.02, -.44], [.7, -.42], [1.1, -.25], [1.24, -.02]], buik, { schaal: [1, 1, .74] }),
    draai([[1.16, -.15], [1.3, -.1], [1.34, .02], [1.24, .22], [.92, .42], [.45, .54], [.02, .57]], schild, { schaal: [1, 1, .74] }),
    draai([[.8, .475], [.42, .575], [.02, .6]], licht, { schaal: [1, 1, .74] }));
  for (const [a, r, m] of [[.7, .62, .12], [1.9, .8, .13], [2.7, .5, .1], [3.5, .85, .13], [4.5, .62, .11], [5.4, .9, .12], [1.2, 1.05, .1], [4.05, 1.06, .1], [2.9, 1.0, .09]])
    f.hang('lijf', wijs(bol(m, donker, { schaal: [1, .45, 1] }), opSchild(a, r, -.01), schildNormaal(a, r)));
  for (let i = 0; i < 11; i++) { const a = .95 + i * (TAU - 1.9) / 10, gr = i % 2 ? .3 : .42; f.hang('lijf', stekel(.1, gr, licht, [sin(a) * 1.27, .04, cos(a) * 1.27 * .74], [sin(a), .55, cos(a) * .8])); }
  for (const [a, r, n] of [[3.75, .55, 3], [2.35, .78, 2]]) for (let k = 0; k < n; k++) {      // zeepokken
    const b = a + k * .28 - .2, rr = r + (k % 2) * .16, p = groep({}, cilinder(.075, .11, .13, pok, { pos: [0, .05, 0], zijden: 10 }), cilinder(.05, .05, .02, inkt, { pos: [0, .12, 0], zijden: 10, schaduw: false }));
    f.hang('lijf', wijs(p, opSchild(b, rr, -.02), schildNormaal(b, rr)));
  }
  { const s = ster(.21, mat(0xffb347, { ruw: .5 }), { punten: 5, dikte: .08, binnen: .5 }), g = groep({}, s); s.rotation.x = -PI / 2; f.hang('lijf', wijs(g, opSchild(5.35, .7, .03), schildNormaal(5.35, .7))); }
  // koraalkroon
  f.hang('lijf', kroon(.36, { punten: 6, puntmat: koraal, parel, steen: glans(0x3fc0d0), pos: [0, .54, -.12], rot: [0, 0, 0], punt: .34 }));
  // ankerketting over de rug, met een anker dat aan de achterkant bungelt
  f.hang('lijf', schakels([opSchild(4.95, 1.3, .03), opSchild(4.55, .95, .07), opSchild(3.9, .5, .08), opSchild(2.7, .62, .08), opSchild(2.25, 1.1, .07), opSchild(2.15, 1.32, .0)], { maat: .075, mat: ijzer }));
  const ak = hangketting(f, 'anker', 'lijf', [-.82, -.1, -.62], 3, .15, { maat: .055, mat: ijzer, sleep: .22 });
  f.hang(ak[2], groep({ pos: [0, -.15, 0], rot: [0, -.9, 0] }, ring(.07, .026, ijzer, { pos: [0, -.03, 0] }), cilinder(.04, .04, .44, ijzer, { pos: [0, -.3, 0], zijden: 8 }), doos(.26, .05, .05, ijzer, { pos: [0, -.14, 0], rond: .02 }),
    ring(.19, .045, ijzer, { pos: [0, -.36, 0], rot: [0, 0, PI], boog: PI }), stekel(.07, .15, ijzer, [-.19, -.37, 0], [-.3, 1, 0], 6), stekel(.07, .15, ijzer, [.19, -.37, 0], [.3, 1, 0], 6)));
  [[-.3, -.93, .22], [.5, -.8, .2], [-1.05, -.3, .18]].forEach(([x, z, len], i) => {      // zeewier
    const b = kettingbotten(f, 'wier' + i, 'lijf', [x, -.1, z], 3, len, { wijs: -1, rust: [.45, 0, x < -.8 ? -.5 : 0] });
    f.ketting('wier' + i, { schakels: b, wijs: -1, sleep: .22, max: .9, wind: .07, stijf: [.6, 1, 1.4] });
    slang(f, b, { stralen: [.05, .11, .1, .03], vorm: [1, .3], mat: wier, punt: [0, -len, 0] });
  });
  // gezicht: steelogen, bek met kaken
  f.hang('lijf', doos(.5, .2, .12, mat(0x5a1f18, { ruw: .8 }), { rond: .05, pos: [0, -.2, .9] }));
  for (const s of [1, -1]) {
    f.hang('lijf', doos(.2, .26, .1, buik, { rond: .04, pos: [s * .12, -.22, .97], rot: [0, 0, s * .12] }), hoorn([[s * .3, -.16, .93], [s * .42, -.3, 1.1], [s * .3, -.42, 1.2]], [.07, .05, .02], licht));
    const z = s > 0 ? 'L' : 'R';
    f.bot('oog' + z, 'lijf', [s * .36, .32, .7]);
    f.hang('oog' + z, capsule(.085, .36, schild, { pos: [0, .2, 0] }), bol(.25, lichtgevend(0xffe680, .8), { pos: [0, .6, .02] }),
      bol(.105, inkt, { pos: [-.03, .6, .235], schaal: [.75, 1.35, .5], schaduw: false }), bol(.036, lichtgevend(0xffffff, 1), { pos: [-.1, .7, .245], schaduw: false }),
      groep({ pos: [0, .6, .02], rot: [.3, 0, s * .42] }, bolstuk(.268, schild, [-PI, PI], [0, 1.1], {})));
  }
  // zes poten
  for (const [z, s] of [['L', 1], ['R', -1]]) [.5, -.02, -.52].forEach((pz, i) => {
    const n = z + (i + 1);
    f.bot('poot' + n, 'lijf', [s * .98, -.16, pz], { soort: 'schouder', zijde: s });
    f.bot('knik' + n, 'poot' + n, [0, -.72, 0], { soort: 'scharnier', richting: 1 });
    f.bot('teen' + n, 'knik' + n, [0, -.96, 0]);
    f.ik('stap' + n, { boven: 'poot' + n, onder: 'knik' + n, eind: 'teen' + n, knik: [s * .5, 1, 0], standaard: true, rustplek: [KR_X + s * 1.36, .1, KR_Z + pz * 1.3 - .02] });
    f.hang('poot' + n, capsule(.135, .7, schild, { pos: [0, -.36, 0] }), ring(.14, .04, donker, { pos: [0, -.3, 0], rot: [PI / 2, 0, 0] }));
    f.hang('knik' + n, bol(.175, donker, {}), cilinder(.13, .05, .92, licht, { pos: [0, -.47, 0], zijden: 12 }), kegel(.055, .14, donker, { pos: [0, -.93, 0], rot: [PI, 0, 0], zijden: 8 }), stekel(.06, .16, donker, [0, .05, .13], [0, .4, 1], 6));
  });
  // scharen: de grote aan de camerakant, de kleine aan de verre kant
  for (const [z, s, m] of [['R', -1, 1], ['L', 1, .74]]) {
    f.bot('sch' + z, 'lijf', [s * .92, -.08, .6], { soort: 'schouder', zijde: s });
    f.bot('elb' + z, 'sch' + z, [0, -.68, 0], { soort: 'scharnier', richting: -1 });
    f.bot('klauw' + z, 'elb' + z, [0, -.62, 0]);
    f.bot('duim' + z, 'klauw' + z, [.17 * m, 0, .5 * m]);
    f.ik('grijp' + z, { boven: 'sch' + z, onder: 'elb' + z, eind: 'klauw' + z, knik: [s, .5, -.5] });
    f.hang('sch' + z, capsule(.16, .66, schild, { pos: [0, -.34, 0] }));
    f.hang('elb' + z, bol(.2, donker, {}), capsule(.15, .5, licht, { pos: [0, -.32, 0] }), stekel(.07, .2, donker, [0, 0, -.16], [0, .2, -1], 6));
    const tand = (p, r) => stekel(.045, .12, buik, p, r, 6);
    f.hang('klauw' + z, groep({ schaal: m },
      bol(.45, schild, { pos: [0, 0, .3], schaal: [1.08, .74, 1.2] }), bol(.3, licht, { pos: [.08, .12, .32], schaal: [1, .6, 1.2] }),
      hoorn([[-.2, 0, .58], [-.36, 0, .95], [-.28, 0, 1.3], [-.02, 0, 1.52]], [.23, .2, .13, .035], licht),
      tand([-.2, 0, .98], [1, 0, .1]), tand([-.14, 0, 1.2], [1, 0, -.1]),
      bol(.085, donker, { pos: [-.34, .16, .2] }), bol(.07, donker, { pos: [-.4, .1, .5] }), bol(.075, donker, { pos: [-.2, .26, .42] }),
      stekel(.08, .2, donker, [-.42, 0, .25], [-1, 0, .2], 6), stekel(.07, .18, donker, [-.47, 0, .55], [-1, 0, .3], 6)));
    f.hang('duim' + z, groep({ schaal: m }, hoorn([[0, 0, 0], [.2, 0, .38], [.17, 0, .76], [-.04, 0, .98]], [.23, .19, .12, .035], schild), tand([.06, 0, .46], [-1, 0, .1]), tand([.04, 0, .68], [-1, 0, -.1])));
  }
  f.klaar();
  spoor(f, 'veeg', KRAB.aanval, 'klauwR', [0, 0, .5], [0, 0, 1.5], .27, .58, { kleur: 0xffe6c8, dekking: .8, staart: .18 });
  return f;
}
const KR_X = .3, KR_Z = -.17;      // het lijf staat iets van de camera af, zodat de voorste poot binnen de cel blijft
const KR_OP = [-1, 0, .2];
const KR_STA = { grijpR: { doel: [-1.22, -.12, 1.12], in: 'lijf', wijs: [-.1, .22, 1], op: KR_OP }, grijpL: { doel: [.9, .34, .8], in: 'lijf', wijs: [.3, .55, 1], op: KR_OP }, duimR: [0, .3, 0], duimL: [0, .3, 0] };
const krabPoten = (q, o) => { const r = {}; for (const [n, fa] of [['R1', 0], ['L2', .05], ['R3', .1], ['L1', .5], ['R2', .55], ['L3', .6]]) r['stap' + n] = stap(q + fa, o); return r; };
const KRAB = {
  rust: q => { const w = TAU * q; return {
    lijf: { p: [0, .03 * sin(w), 0], r: [.02 * sin(w - .6), 0, 0] },
    grijpR: { ...KR_STA.grijpR, doel: [-1.22, -.12 + .05 * sin(w - .7), 1.12] }, grijpL: { ...KR_STA.grijpL, doel: [.9, .34 + .05 * sin(w - 1.2), .8] },
    duimR: [0, .32 + .14 * sin(w + 1), 0], duimL: [0, .3 + .14 * sin(w + 2.4), 0], oogR: [.08 * sin(w + .5), 0, .05 * sin(w)], oogL: [.08 * sin(w + 1.3), 0, -.05 * sin(w)] }; },
  loop: q => { const w = TAU * q; return { ...krabPoten(q, { pas: .3, til: .3, steun: .6 }),
    lijf: { p: [.04 * sin(w), -.05 - .075 * (.5 + .5 * cos(2 * w - .5)), 0], r: [.04 * sin(2 * w + .6), .07 * sin(w), .08 * sin(w + .4)] },
    grijpR: { ...KR_STA.grijpR, doel: [-1.22, -.12 + .08 * sin(2 * w + 1), 1.12 + .1 * sin(w)], wijs: [-.1, .22 + .14 * sin(w + .5), 1] },
    grijpL: { ...KR_STA.grijpL, doel: [.9, .34 + .08 * sin(2 * w + 2.2), .8 - .1 * sin(w)], wijs: [.3, .55 - .14 * sin(w + .5), 1] },
    duimR: [0, .34 + .24 * sin(w + 1), 0], duimL: [0, .3 + .22 * sin(w + 2.6), 0],
    oogR: [.13 * sin(2 * w + 2), 0, .1 * sin(w + 1)], oogL: [.13 * sin(2 * w + 2.7), 0, .1 * sin(w + 1.5)] }; },
  aanval: q => ({ ...sleutels(q, [
    [0, KR_STA],
    [.27, { lijf: { p: [0, .12, -.2], r: [-.22, -.32, -.08] }, grijpR: { doel: [-1.08, 1.12, .42], in: 'lijf', wijs: [-.25, 1, .0], op: KR_OP }, duimR: [0, .9, 0],
      grijpL: { doel: [.92, .2, .7], in: 'lijf', wijs: [.3, .3, 1], op: KR_OP }, duimL: [0, .1, 0], oogR: [-.3, 0, 0], oogL: [-.3, 0, 0], stapR1: [0, .25, -.1], stapL1: [0, 0, -.05] }, uit],
    [.444, { lijf: { p: [0, -.16, .26], r: [.24, .06, .06] }, grijpR: { doel: [-.4, .26, 1.2], in: 'lijf', wijs: [.3, -.2, 1], op: KR_OP }, duimR: [0, .05, 0],
      grijpL: { doel: [.95, .4, .6], in: 'lijf', wijs: [.3, .7, 1], op: KR_OP }, duimL: [0, .6, 0], oogR: [.3, 0, 0], oogL: [.3, 0, 0], stapR1: [0, 0, .08], stapL1: [0, 0, .2] }, aan],
    [.62, { lijf: { p: [0, -.1, .22], r: [.17, .05, .04] }, grijpR: { doel: [-.42, .3, 1.18], in: 'lijf', wijs: [.3, -.14, 1], op: KR_OP }, duimR: [0, .1, 0],
      grijpL: { doel: [.95, .38, .62], in: 'lijf', wijs: [.3, .65, 1], op: KR_OP }, duimL: [0, .5, 0], oogR: [.15, 0, 0], oogL: [.15, 0, 0], stapR1: [0, 0, .08], stapL1: [0, 0, .18] }, veert],
    [.84, { ...KR_STA, lijf: { p: [0, -.03, .08], r: [.04, .05, 0] }, stapR1: [0, .12, .04], stapL1: [0, .1, .08] }, zacht],
    [1, KR_STA]]), veeg: q }),
  extra: q => {      // dreigen: beide scharen omhoog en klappen
    const op = puls(q, .5, .32, .36), klap = .5 + .5 * cos(TAU * 3 * q + .6);
    return { lijf: { p: [0, .22 * op, -.1 * op], r: [-.3 * op, -.15 * op, .05 * sin(TAU * 4 * q) * op] },
      grijpR: { doel: [-1.22 - .2 * op, -.12 + 1.02 * op, 1.12 - .4 * op], in: 'lijf', wijs: [-.1 - .4 * op, .22 + .78 * op, 1 - .65 * op], op: KR_OP },
      grijpL: { doel: [.9 + .3 * op, .34 + .66 * op, .8 - .3 * op], in: 'lijf', wijs: [.3 + .3 * op, .55 + .45 * op, 1 - .65 * op], op: KR_OP },
      duimR: [0, .3 + .65 * op * klap, 0], duimL: [0, .3 + .65 * op * (1 - klap), 0], oogR: [-.35 * op, 0, .12 * op], oogL: [-.35 * op, 0, -.12 * op],
      stapR1: [-.12 * op, .5 * op, .15 * op], stapL1: [.12 * op, .42 * op, .15 * op] };
  }
};

/* ================= b1 Reuzenram ================= */
function bouwRam() {
  const f = new Figuur();
  const wol = [stof(0xf6f1e6), stof(0xffffff), stof(0xe3dbc9)], vel = stof(0x3d3632, { ruw: .75 }), vel2 = stof(0x4f463f, { ruw: .75 }), hoornM = mat(0xcba66a, { ruw: .5, spiegel: .35 }), hoef = leer(0x1f1b1a, { ruw: .35 });
  const goud = metaal(GOUD), blauw = stof(0x3f5aa8, { ruw: .7, dubbel: true }), blauwD = stof(0x2f4688, { ruw: .7 }), ijzer = metaal(0x6b7486, { ruw: .5 }), inkt = mat(INKT, { ruw: .9 }), hout = leer(0x7a5230, { ruw: .8 });
  f.bot('lijf', 'wortel', [0, 1.38, -.15]);
  f.hang('lijf', bol(.8, wol[2], { schaal: [.98, .9, 1.4] }), wolk(.82, .76, 1.16, 54, wol, { maat: .31, onder: .5, zaad: 5 }));
  // buikriem met klinknagels, zadeldek en vaandel
  f.hang('lijf', ring(.97, .085, blauwD, { pos: [0, .02, -.12], schaal: [1, .96, 1.6] }));
  for (let i = 0; i < 9; i++) { const a = -1.9 + i * .47; f.hang('lijf', bol(.055, goud, { pos: [sin(a) * 1.07, .02 + cos(a) * 1.03, -.12] })); }
  f.hang('lijf', bolstuk(1.0, blauw, [-PI, PI], [0, .5], { pos: [0, .0, -.3], schaal: [1, .98, 1.15] }), ring(.48, .04, goud, { pos: [0, .86, -.3], rot: [PI / 2, 0, 0], schaal: [1, 1.15, 1] }));
  f.bot('mast', 'lijf', [0, .9, -.3], { rust: [-.16, 0, 0] });
  f.hang('mast', cilinder(.045, .05, .86, hout, { pos: [0, .38, 0], zijden: 10 }), stekel(.07, .2, goud, [0, .8, 0], [0, 1, 0], 4), bol(.07, goud, { pos: [0, .8, 0] }),
    groep({ pos: [0, .73, 0], rot: [0, -1.05, 0] }, cilinder(.03, .03, .8, hout, { rot: [0, 0, PI / 2], zijden: 8 }), bol(.05, goud, { pos: [-.4, 0, 0] }), bol(.05, goud, { pos: [.4, 0, 0] })));
  cape(f, 'vaandel', 'mast', [0, .72, 0], { n: 3, lengte: .2, breedtes: [.36, .36, .36, .3], bol: [.02, .05, .03], mat: blauw, rust: [.04, -1.05, 0], rand: .09, wind: .09, sleep: .22, plooi: .012 });
  f.hang('vaandel2', ring(.095, .036, goud, { pos: [0, -.04, .035] }), bol(.04, goud, { pos: [0, -.04, .04] }));
  // staart
  { const b = kettingbotten(f, 'staart', 'lijf', [0, .18, -1.1], 2, .14, { wijs: -1, rust: [1.0, 0, 0] });
    f.ketting('staart', { schakels: b, wijs: -1, sleep: .2, max: .8, wind: .1, stijf: [.8, 1.3] });
    f.hang(b[0], bol(.2, wol[0], { pos: [0, -.08, 0] })); f.hang(b[1], bol(.24, wol[1], { pos: [0, -.12, 0] })); }
  // nek met manen, halsband met punten en een bel
  f.bot('nek', 'lijf', [0, .2, .92]); f.bot('kop', 'nek', [0, .12, .42]); f.bot('kaak', 'kop', [0, -.2, .28]);
  f.hang('nek', wolk(.56, .52, .5, 16, wol, { maat: .27, onder: .95, zaad: 9, pos: [0, .02, .02] }), ring(.47, .08, leer(0x4a2f22), { pos: [0, -.02, .3], schaal: [1, 1.05, 1.4] }));
  for (let i = 0; i < 7; i++) { const a = -2.2 + i * .73; f.hang('nek', stekel(.07, .2, ijzer, [sin(a) * .5, -.02 + cos(a) * .53, .3], [sin(a), cos(a), .25], 6)); }
  const bk = hangketting(f, 'bel', 'nek', [0, -.56, .32], 2, .08, { maat: .034, mat: goud, sleep: .25 });
  f.hang(bk[1], draai([[.16, -.3], [.15, -.2], [.09, -.1], [.03, -.07]], metaal(GOUD, { dubbel: true }), {}), bol(.05, ijzer, { pos: [0, -.3, 0] }));
  // kop: donker vel, voorhoofdsplaat, gloeiende ogen, kroon
  f.hang('kop', bol(.38, vel, { pos: [0, .02, .05], schaal: [.92, .95, 1.15] }), bol(.27, vel, { pos: [0, -.12, .45], schaal: [.9, .8, 1.2] }),
    bol(.1, mat(0x8f6a6c, { ruw: .4 }), { pos: [0, -.06, .75], schaal: [1.25, .7, .6] }), ring(.075, .022, goud, { pos: [0, -.19, .74], rot: [.3, 0, 0] }),
    bolstuk(.415, ijzer, [-.5, .5], [.3, 1.3], { pos: [0, .02, .05], schaal: [.92, .95, 1.15] }), stekel(.075, .26, goud, [0, .26, .36], [0, .7, 1], 6),
    bol(.2, wol[0], { pos: [0, .34, -.12] }), bol(.17, wol[1], { pos: [-.16, .28, -.2] }), bol(.17, wol[1], { pos: [.16, .28, -.2] }),
    kroon(.22, { mat: metaal(0x3f5aa8, { dubbel: true, ruw: .5, metaal: .2 }), puntmat: goud, punten: 5, steen: goud, pos: [0, .4, -.1], rot: [-.12, 0, 0] }));
  f.hang('kaak', doos(.3, .11, .46, vel2, { rond: .05, pos: [0, -.04, .18] }), bol(.11, wol[0], { pos: [0, -.14, .26], schaal: [1, 1.3, 1] }));
  for (const s of [1, -1]) {
    f.hang('kop', bol(.09, lichtgevend(0xffd24a, 1.3), { pos: [s * .3, .09, .28], schaal: [.6, 1, 1.1] }), doos(.03, .04, .12, inkt, { rond: .012, pos: [s * .352, .09, .29], schaduw: false }),
      doos(.1, .07, .24, vel2, { rond: .03, pos: [s * .3, .2, .3], rot: [.25, 0, 0] }),
      bol(.14, vel2, { pos: [s * .43, .0, -.16], schaal: [1.5, .45, .8], rot: [0, 0, -s * .5] }),
      bol(.035, inkt, { pos: [s * .07, -.08, .8], schaduw: false }),
      hoorn(krulpunten({ midden: [s * .28, .06, -.3], straal: [.46, .22], hoek: [-.3, TAU * 1.2], uit: s * .5, n: 18 }), [.24, .225, .2, .16, .115, .05], hoornM, { ribbels: 17, diepte: .085, stappen: 96 }));
  }
  { const g = gloed(0xffc040, .5, .5, { kern: .2 }); g.position.set(-.38, .09, .3); f.hang('kop', g); }
  // poten
  for (const [n, x, z] of [['VL', .45, .64], ['VR', -.45, .64], ['AL', .45, -.68], ['AR', -.45, -.68]]) {
    const voor = z > 0;
    f.bot('poot' + n, 'lijf', [x, -.3, z], { soort: 'schouder', zijde: Math.sign(x) });
    f.bot('knie' + n, 'poot' + n, [0, -.5, 0], { soort: 'scharnier', richting: voor ? -1 : 1 });
    f.bot('hoef' + n, 'knie' + n, [0, -.48, 0]);
    f.ik('stap' + n, { boven: 'poot' + n, onder: 'knie' + n, eind: 'hoef' + n, knik: [0, 0, voor ? -1 : 1], vloer: true, standaard: true, rustplek: [x * 1.05, .13, z - .15 + (voor ? .04 : -.06)] });
    f.hang('poot' + n, capsule(.17, .46, vel, { pos: [0, -.27, 0] }), bol(.31, wol[0], { pos: [0, -.02, 0] }), bol(.25, wol[1], { pos: [x * .2, -.2, voor ? .08 : -.08] }));
    f.hang('knie' + n, capsule(.125, .4, vel, { pos: [0, -.24, 0] }), bol(.15, vel2, { pos: [0, 0, 0] }));
    if (voor) f.hang('knie' + n, cilinder(.165, .15, .24, ijzer, { pos: [0, -.22, 0], zijden: 12 }), ring(.165, .03, goud, { pos: [0, -.1, 0], rot: [PI / 2, 0, 0] }), stekel(.06, .16, ijzer, [0, -.2, .14], [0, .2, 1], 6));
    f.hang('hoef' + n, cilinder(.15, .2, .2, hoef, { pos: [0, -.03, .02], zijden: 12 }), bol(.16, wol[2], { pos: [0, .1, -.05], schaal: [1, .7, 1] }));
  }
  return f.klaar();
}
const RAM_STA = { nek: [.05, 0, 0], kop: [.28, 0, 0] };
const RAM = {
  rust: q => { const w = TAU * q; return { lijf: { p: [0, -.012 * (1 + sin(w)), 0], r: [.012 * sin(w - .5), 0, 0], s: [1 + .012 * sin(w), 1 + .014 * sin(w), 1] }, nek: [.05 + .03 * sin(w - .8), 0, 0], kop: [.28 + .04 * sin(w - 1.3), .05 * sin(w), 0] }; },
  loop: q => { const w = TAU * q, o = { pas: .42, til: .22, steun: .55 }; return {
    stapVL: stap(q, o), stapAR: stap(q + .07, o), stapVR: stap(q + .5, o), stapAL: stap(q + .57, o),
    lijf: { p: [0, -.05 - .065 * cos(2 * w - .5), 0], r: [.055 * sin(2 * w + .3), .03 * sin(w), .05 * sin(w)] },
    nek: [.06 + .1 * sin(2 * w + 1.4), 0, 0], kop: [.32 + .1 * sin(2 * w + 2.2), .05 * sin(w), .04 * sin(w + .5)], demp: { vaandel: .45 } }; },
  aanval: q => sleutels(q, [
    [0, RAM_STA],
    [.28, { lijf: { p: [0, .16, -.28], r: [-.32, -.2, 0] }, nek: [-.45, 0, 0], kop: [-.25, -.15, 0], kaak: [.3, 0, 0], stapVL: [0, .42, -.12, .5], stapVR: [0, .55, .02, .5], stapAL: [0, 0, -.06], stapAR: [0, 0, -.1] }, uit],
    [.444, { lijf: { p: [0, -.12, .32], r: [.24, .14, 0] }, nek: [.5, 0, 0], kop: [.8, .1, 0], kaak: [0, 0, 0], stapVL: [0, 0, .3], stapVR: [0, 0, .24], stapAL: [0, 0, -.06], stapAR: [0, 0, -.1] }, aan],
    [.6, { lijf: { p: [0, -.07, .27], r: [.16, .1, 0] }, nek: [.36, 0, 0], kop: [.62, .08, 0], stapVL: [0, 0, .3], stapVR: [0, 0, .24], stapAL: [0, 0, -.06], stapAR: [0, 0, -.1] }, veert],
    [.82, { lijf: { p: [0, -.02, .1], r: [.03, 0, 0] }, nek: [.1, 0, 0], kop: [.35, 0, 0], stapVL: [0, .1, .12], stapVR: [0, 0, .14], stapAL: [0, 0, -.02], stapAR: [0, .08, -.04] }, zacht],
    [1, RAM_STA]].map(k => [k[0], { ...k[1], demp: { vaandel: .3 } }, k[2]])),
  extra: q => {      // briesen en met de voorhoef over de grond schrapen
    const op = puls(q, .5, .3, .34), sch = TAU * 2.5 * q;
    return { lijf: { p: [0, .08 * op, -.1 * op], r: [-.2 * op, -.14 * op, .03 * sin(TAU * 5 * q) * op] }, nek: [.05 - .55 * op, 0, 0], kop: [.28 - .62 * op, -.2 * op, .12 * sin(TAU * 3 * q) * op], kaak: [.6 * op, 0, 0], stapVL: [0, .16 * op, -.04 * op, .3 * op],
      stapVR: [0, .1 * op + .26 * op * Math.max(0, sin(sch)), .2 * op * cos(sch), .4 * op * Math.max(0, sin(sch))], demp: { vaandel: .4 } };
  }
};

/* ================= b2 Zwammenvorst ================= */
const opHoed = (a, t, uit = 0) => [sin(a) * 1.22 * sin(t), .02 + .78 * cos(t) + uit, cos(a) * 1.22 * sin(t)];
const hoedNormaal = (a, t) => { const p = opHoed(a, t); return [p[0] / 1.49, (p[1] - .02) / .61 + .05, p[2] / 1.49]; };
function bouwZwam() {
  const steel = stof(0xf2e8cf, { ruw: .75 }), steel2 = stof(0xdfd2b2, { ruw: .8 }), kraag = stof(0xe6dabb, { ruw: .8, dubbel: true }), hoed = mat(0x8a44b4, { ruw: .42, spiegel: .5 }), hoedL = mat(0xae74de, { ruw: .45, spiegel: .45 });
  const stip = stof(0xfff6e0, { ruw: .6 }), plaat = stof(0xe9cde6, { ruw: .8, dubbel: true }), mos = stof(0x5c8a3a), mos2 = stof(0x7aa84a), bast = leer(0x6b4a2c, { ruw: .8 }), bast2 = leer(0x4a3320, { ruw: .85 });
  const goud = metaal(GOUD), inkt = mat(INKT, { ruw: .9 }), bek = mat(0x4a1f2a, { ruw: .8 }), wit = stof(0xffffff, { ruw: .5 }), lila = lichtgevend(0xdca6ff, 1.25, { gloeikleur: 0xb060ff });
  const f = mens({ zonder: ALLES, maat: { heup: .8, spoor: .36, boven: .39, onder: .35, enkel: .1, romp: 1.42, schouder: .7, schouderH: .98, arm: .5, pols: .46, kop: .5 } });
  // steel met gezicht
  f.hang('romp', draai([[.08, -.2], [.6, -.16], [.72, .05], [.72, .35], [.63, .8], [.56, 1.15], [.54, 1.46]], steel, { schaal: [1, 1, .92] }),
    draai([[.56, 1.38], [.7, 1.31], [.77, 1.22], [.75, 1.18]], kraag, { schaal: [1, 1, .92] }),
    draai([[.705, .4], [.72, .5], [.7, .6]], bek, { start: -.52, boog: 1.04, schaal: [1, 1, .92], glad: false }));
  for (const a of [-.36, -.12, .12, .36]) f.hang('romp', stekel(.062, .15, wit, [sin(a) * .72, .6, cos(a) * .72 * .92], [0, -1, .1], 6));
  for (const a of [-.24, 0, .24]) f.hang('romp', stekel(.055, .12, wit, [sin(a) * .725, .4, cos(a) * .725 * .92], [0, 1, .1], 6));
  for (const s of [1, -1]) {
    const a = s * .4, p = [sin(a) * .615, .88, cos(a) * .615 * .92];
    const oog = groep({ pos: p, rot: [0, a, 0] }, bol(.155, mat(0x3a2440, { ruw: .8 }), { schaal: [1, 1.1, .5] }), bol(.085, lichtgevend(0xe9ff80, 1.5), { pos: [0, -.01, .06], schaal: [1, 1, .6], schaduw: false }),
      bol(.035, inkt, { pos: [0, -.01, .11], schaal: [.8, 1.3, .5], schaduw: false }), doos(.36, .1, .16, bast, { rond: .04, pos: [s * .02, .17, .04], rot: [0, 0, -s * .38] }), bol(.07, mos2, { pos: [s * .14, .24, .06] }));
    f.hang('romp', oog);
  }
  // mosrok, rankenriem met schedel
  f.hang('heup', draai([[.84, -.2], [.8, -.08], [.74, .08], [.7, .14]], stof(0x5c8a3a, { dubbel: true }), { schaal: [1, 1, .92] }), vachtrand(.82, .75, 15, [mos, mos2], { dik: .12, lang: .26, uit: .35, pos: [0, -.18, 0], zaad: 4 }),
    ring(.745, .05, bast2, { pos: [0, .12, 0], rot: [PI / 2, 0, 0], schaal: [1, .92, 1] }), schedel(.62, null, { pos: [-.1, .1, .7], rot: [.1, -.15, 0] }));
  cape(f, 'mantel', 'romp', [0, 1.22, -.5], { n: 4, lengte: .3, breedtes: [.45, .62, .72, .76, .7], bol: [.08, .15, .12, .06], kleur: 0x4f7a3a, rand: .1, rust: [.25, 0, 0], sleep: .2 });
  // benen
  for (const z of ['L', 'R']) {
    f.hang('been' + z, capsule(.2, .3, steel2, { pos: [0, -.18, 0] })); f.hang('knie' + z, capsule(.19, .24, steel2, { pos: [0, -.16, 0] }), ring(.2, .04, mos, { pos: [0, -.2, 0], rot: [PI / 2, 0, 0] }));
    f.hang('voet' + z, bol(.3, steel, { pos: [0, .03, .09], schaal: [1, .62, 1.4] }), bol(.11, mos2, { pos: [0, .17, -.05] }));
  }
  // armen met schorsschouders, mos en zwammetjes
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    f.hang('arm' + z, capsule(.17, .48, steel, { pos: [0, -.25, 0] }), bol(.31, bast, { pos: [s * .05, .05, 0], schaal: [1.15, .74, 1.25] }), bol(.16, mos, { pos: [s * .12, .22, -.12] }), bol(.13, mos2, { pos: [-s * .08, .25, .1] }),
      zwam(.13, { hoed: mat(0xe0662e, { ruw: .5 }), stip, pos: [s * .18, .2, .1], rot: [.2, 0, -s * .5] }), zwam(.09, { hoed: mat(0xe0662e, { ruw: .5 }), stip, pos: [s * .02, .26, -.22], rot: [-.4, 0, -s * .2] }));
    f.hang('elleboog' + z, capsule(.165, .34, steel, { pos: [0, -.2, 0] }), ring(.175, .035, mos, { pos: [0, -.16, 0], rot: [PI / 2, 0, 0] }), ring(.18, .035, bast2, { pos: [0, -.3, 0], rot: [PI / 2, 0, 0] }));
    f.hang('hand' + z, bol(.24, steel2, { pos: [0, -.05, 0], schaal: [.95, 1, 1.05] }));
  }
  // hoed (scheef, zodat het gezicht eronder te zien blijft)
  f.bot('hoed', 'hoofd', [0, .02, 0], { rust: [-.14, 0, -.2] });
  f.hang('hoed', draai([[.48, -.03], [1.19, -.13]], plaat, { glad: false }), draai([[1.17, -.14], [1.26, -.05], [1.22, .14], [.98, .45], [.55, .7], [.02, .8]], hoed, {}), draai([[.82, .6], [.46, .77], [.02, .85]], hoedL, {}));
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; f.hang('hoed', doos(.022, .03, .6, stof(0xc9a3c8), { rond: .008, pos: [sin(a) * .86, -.095, cos(a) * .86], rot: [.14, a, 0], schaduw: false })); }
  for (const [a, t, r] of [[-.9, .72, .2], [.35, .5, .17], [1.6, .8, .19], [2.8, .62, .16], [-2.2, .7, .2], [-.15, 1.14, .15], [-1.55, 1.2, .14], [.95, 1.2, .16], [2.2, 1.16, .13], [-2.85, 1.2, .15], [-.7, .2, .12]])
    f.hang('hoed', wijs(bol(r, stip, { schaal: [1, .32, 1] }), opHoed(a, t, .0), hoedNormaal(a, t)));
  f.hang('hoed', kroon(.25, { punten: 5, parel: lila, pos: [0, .8, 0], hoog: .13, punt: .2 }), wijs(zwam(.15, { hoed: hoedL, stip }), opHoed(-2.4, 1.0, -.02), hoedNormaal(-2.4, 1.0)), wijs(zwam(.1, { hoed: hoedL, stip }), opHoed(-2.05, 1.12, -.02), hoedNormaal(-2.05, 1.12)));
  zweefdeeltjes(f, 'sporen', 22, { extra: 10, kleuren: [0xe9b8ff, 0xfff0a0, 0xd9a0ff], doos: [[-1.2, 1.95, -1.05], [1.2, 2.7, 1.05]], stijg: .75, zwerf: .22, maat: .17, sterkte: .9, kern: .3, zaad: 21 });
  // wortelstaf met een gloeiende zwam
  f.bot('staf', 'greepR', [0, 0, 0]);
  f.hang('staf', hoorn([[0, -.95, 0], [.03, -.45, .02], [-.03, .2, -.02], [.02, .7, 0], [0, .86, 0]], [.05, .085, .08, .075, .07], bast, { zijden: 10 }),
    bol(.19, lila, { pos: [0, 1.08, 0], schaduw: false }), ring(.085, .03, mos, { pos: [0, .3, 0], rot: [PI / 2, 0, 0] }), zwam(.1, { hoed: mat(0xe0662e, { ruw: .5 }), stip, pos: [.06, -.3, 0], rot: [0, 0, -1.1] }));
  for (let k = 0; k < 3; k++) { const a = k * TAU / 3 + .5, c = cos(a), s = sin(a); f.hang('staf', hoorn([[.02 * c, .8, .02 * s], [.2 * c, .9, .2 * s], [.27 * c, 1.1, .27 * s], [.15 * c, 1.3, .15 * s]], [.06, .055, .04, .02], bast2, { zijden: 8 })); }
  lichtpunt(f, 'flits', 'staf', [0, 1.08, 0], 0xd296ff, 1.1, .5, { kern: .2 });
  const am = hangketting(f, 'amulet', 'staf', [.07, .78, 0], 2, .09, { maat: .03, mat: bast2, sleep: .22 });
  f.hang(am[1], schedel(.42, null, { pos: [0, -.14, 0] }));
  return f.klaar();
}
const ZW_GR = { knik: [-1, -.4, -.6] };
const ZW_STA = { heup: { r: [0, -.2, 0] }, hoofd: [0, .1, 0], stapL: [.03, 0, .08, 0, .15], stapR: [-.03, 0, -.06, 0, -.3],
  grijpR: { doel: [-1.2, 1.42, .1], wijs: [-.1, 1, -.04], ...ZW_GR }, armL: [.15, .25, 0], elleboogL: .5, flits: .5 };
const ZWAM = {
  rust: q => { const w = TAU * q; return { ...plus(ZW_STA, adem(q, 1.3)), hoofd: [.035 * sin(w - .9), .1, .03 * sin(w - .4)], sporen: q, flits: .5 + .12 * sin(w) }; },
  loop: q => { const w = TAU * q, b = loopbenen(q, { pas: .3, til: .17, wip: .075, zak: .03, leun: .05, draai: .1, heupzwaai: .09 });
    return { ...b, heup: plus(b.heup, { r: [0, -.2, .06 * sin(w)] }), romp: plus(b.romp, [0, 0, -.05 * sin(w)]), hoofd: plus(b.hoofd, [.07 * sin(2 * w + 1.2), .1, .1 * sin(w + .8)]),
      grijpR: { doel: [-1.2, 1.44 + .12 * Math.max(0, sin(w + .2)), .08 - .2 * cos(w)], wijs: [-.1, 1, -.02 + .13 * cos(w)], ...ZW_GR },
      armL: [.15 + .55 * cos(w), .28, 0], elleboogL: .55 + .2 * cos(w), sporen: q, flits: .5 }; },
  aanval: q => ({ ...sleutels(q, [
    [0, ZW_STA],
    [.27, { heup: { p: [0, .04, -.08], r: [-.1, -.5, 0] }, romp: [-.14, -.3, 0], hoofd: [-.12, .3, .1], stapL: [.03, 0, .1, 0, .15], stapR: [-.03, 0, -.08, 0, -.3],
      grijpR: { doel: [-.95, 2.5, -.3], wijs: [-.15, .85, -.5], knik: [-1, .2, -.4] }, armL: [.7, .3, 0], elleboogL: .9 }, uit],
    [.444, { heup: { p: [0, -.1, .15], r: [.06, -.15, 0] }, romp: [.1, 0, 0], hoofd: [-.26, .1, -.12], stapL: [.03, 0, .3, 0, .1], stapR: [-.03, .06, -.08, .3, -.3],
      grijpR: { doel: [-.55, 1.3, .92], wijs: [.12, -.52, 1], knik: [-1, -.3, -.3] }, armL: [-.6, .35, 0], elleboogL: .6 }, aan],
    [.62, { heup: { p: [0, -.07, .12], r: [.05, -.12, 0] }, romp: [.08, 0, 0], hoofd: [-.02, .1, .04], stapL: [.03, 0, .3, 0, .1], stapR: [-.03, .05, -.08, .25, -.3],
      grijpR: { doel: [-.57, 1.36, .9], wijs: [.12, -.4, 1], knik: [-1, -.3, -.3] }, armL: [-.5, .35, 0], elleboogL: .6 }, veert],
    [.84, { ...ZW_STA, heup: { p: [0, -.02, .04], r: [.04, -.1, 0] }, hoofd: [-.05, .1, -.04], stapL: [.03, 0, .16, 0, .15] }, zacht],
    [1, ZW_STA]]), sporen: q, sporenKracht: 1 + .9 * puls(q, .5, .08, .35), flits: .5 + .9 * puls(q, .47, .06, .3) }),
  extra: q => {      // sporenwolk: armen omhoog, de hoed schudt
    const op = puls(q, .52, .3, .34), sch = sin(TAU * 3 * q) * op;
    return { ...plus(ZW_STA, { heup: { p: [0, -.08 * puls(q, .2, .2, .2) + .05 * op, 0] }, romp: [-.16 * op + .14 * puls(q, .2, .2, .2), 0, .05 * sch], hoofd: [-.14 * op, 0, .26 * sch] }),
      grijpR: { doel: [-1.2 + .15 * op, 1.42 + 1.0 * op, .1 + .1 * op], wijs: [-.1 - .25 * op, 1, -.04], knik: [-1, -.4 + .5 * op, -.6] },
      armL: [.15 + 2.3 * op, .25 + .3 * op, 0], elleboogL: .5 - .1 * op, sporen: q * 2, sporenKracht: 1 + 1.6 * op, flits: .5 + op };
  }
};

/* ================= b3 IJsreus ================= */
function bouwReus() {
  const ijs = mat(0xa9d9f5, { ruw: .2, spiegel: .9, vlak: true }), ijsL = mat(0xd8f0fd, { ruw: .16, spiegel: 1, vlak: true }), ijsD = mat(0x5e9ed4, { ruw: .25, spiegel: .8, vlak: true });
  const vacht = [stof(0x9aa3b4), stof(0x7f899c), stof(0xc3cad6)], vachtD = stof(0x8a94a6, { dubbel: true }), leerD = leer(0x4a3a30), ijzer = metaal(0x596274, { ruw: .5 }), hout = leer(0x6b4a30, { ruw: .8 });
  const nacht = mat(0x1f3a5a, { ruw: .5 }), oogM = lichtgevend(0x9ff0ff, 1.7), wit = stof(0xffffff, { ruw: .4 }), been = stof(0xece4cc, { ruw: .6 }), inkt = mat(INKT, { ruw: .9 });
  const f = mens({ zonder: ALLES, maat: { heup: 1.02, spoor: .42, boven: .46, onder: .44, enkel: .13, romp: 1.12, schouder: .88, schouderH: .9, arm: .6, pols: .56, kop: .42 } });
  // benen, bekken, lendendoek van bont, riem met wolvenschedel
  for (const z of ['L', 'R']) {
    f.hang('been' + z, cilinder(.3, .25, .52, ijsD, { zijden: 6, pos: [0, -.22, 0] }));
    f.hang('knie' + z, cilinder(.24, .31, .46, ijs, { zijden: 6, pos: [0, -.23, 0] }), kristal(.13, .34, ijsL, { pos: [0, -.02, .16], rot: [1.1, 0, 0] }));
    f.hang('voet' + z, doos(.52, .26, .7, ijsD, { rond: .05, pos: [0, 0, .08] }), kristal(.13, .3, ijsL, { pos: [-.14, -.05, .36], rot: [1.45, 0, 0], zijden: 4 }), kristal(.13, .3, ijsL, { pos: [.14, -.05, .36], rot: [1.45, 0, 0], zijden: 4 }));
  }
  f.hang('heup', draai([[.3, -.34], [.58, -.2], [.67, .02], [.56, .17]], ijsD, { zijden: 8, glad: false, schaal: [1, 1, .85] }),
    draai([[.74, -.5], [.7, -.25], [.66, -.02]], vachtD, { start: -.62, boog: 1.24, schaal: [1, 1, .85] }), draai([[.78, -.66], [.73, -.3], [.66, -.02]], vachtD, { start: PI - .85, boog: 1.7, schaal: [1, 1, .85] }),
    vachtrand(.74, .63, 7, vacht, { boog: [-.62, .62], dik: .11, lang: .22, uit: .15, pos: [0, -.48, 0], zaad: 2 }), vachtrand(.78, .66, 9, vacht, { boog: [PI - .85, PI + .85], dik: .12, lang: .28, uit: .15, pos: [0, -.64, 0], zaad: 3 }),
    ring(.655, .07, leerD, { pos: [0, .04, 0], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] }),
    groep({ pos: [-.12, .0, .6], rot: [.15, -.2, 0], schaal: 1.05 }, bol(.17, been, { schaal: [1.05, .8, 1] }), doos(.17, .12, .3, been, { rond: .04, pos: [0, -.05, .22] }), bol(.05, inkt, { pos: [-.08, .03, .13], schaduw: false }), bol(.05, inkt, { pos: [.08, .03, .13], schaduw: false }),
      stekel(.028, .1, been, [-.06, -.1, .32], [0, -1, 0], 6), stekel(.028, .1, been, [.06, -.1, .32], [0, -1, 0], 6), stekel(.05, .12, been, [-.14, .1, -.05], [-.4, 1, -.2], 6), stekel(.05, .12, been, [.14, .1, -.05], [.4, 1, -.2], 6)));
  // romp met ketting, rugkristallen, bontkraag en bontmantel
  f.hang('romp', draai([[.5, -.08], [.66, .12], [.8, .5], [.93, .88], [.72, 1.08], [.36, 1.17]], ijs, { zijden: 8, glad: false, schaal: [1, 1, .8] }),
    doos(.74, .5, .2, ijsL, { rond: .05, pos: [0, .68, .56], rot: [-.22, 0, 0] }),
    schakels([[-.74, 1.0, .28], [-.4, .82, .68], [0, .55, .74], [.36, .3, .6], [.6, .1, .34]], { maat: .085, mat: ijzer }),
    kristal(.2, .78, ijsL, { pos: [0, .95, -.5], rot: [-.75, 0, 0] }), kristal(.16, .6, ijs, { pos: [-.34, .85, -.48], rot: [-.8, 0, .35] }), kristal(.16, .6, ijs, { pos: [.34, .85, -.48], rot: [-.8, 0, -.35] }), kristal(.14, .5, ijsL, { pos: [-.1, .5, -.55], rot: [-1.1, 0, .1] }),
    vachtrand(.72, .58, 12, vacht, { dik: .25, lang: .44, uit: .95, pos: [0, 1.1, -.02], zaad: 6 }));
  cape(f, 'vacht', 'romp', [0, .92, -.6], { n: 4, lengte: .34, breedtes: [.5, .66, .72, .7, .56], bol: [.08, .14, .1, .05], mat: stof(0x8a94a6, { dubbel: true, ruw: .9 }), rand: .12, rust: [.22, 0, 0], sleep: .2 });
  // armen: schouderbrokken met ijspunten, boeien met een eind ketting
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    f.hang('arm' + z, cilinder(.25, .21, .6, ijsD, { zijden: 6, pos: [0, -.3, 0] }), cilinder(.3, .36, .32, ijsL, { zijden: 6, pos: [s * .06, .04, 0] }),
      kristal(.15, .66, ijsL, { pos: [s * .12, .12, 0], rot: [0, 0, -s * .5] }), kristal(.12, .48, ijs, { pos: [s * .02, .14, .2], rot: [.55, 0, -s * .2] }), kristal(.11, .44, ijs, { pos: [s * .06, .12, -.22], rot: [-.6, 0, -s * .3] }));
    f.hang('elleboog' + z, cilinder(.21, .29, .56, ijs, { zijden: 6, pos: [0, -.28, 0] }), ring(.3, .065, ijzer, { pos: [0, -.4, 0], rot: [PI / 2, 0, 0] }), kristal(.1, .3, ijsL, { pos: [0, -.02, -.16], rot: [-1.9, 0, 0] }));
    f.hang('hand' + z, doos(.44, .4, .46, ijsL, { rond: .07, pos: [0, -.07, 0] }));
  }
  hangketting(f, 'boeiL', 'elleboogL', [.3, -.42, 0], 3, .14, { maat: .05, mat: ijzer, sleep: .22 });
  hangketting(f, 'boeiR', 'elleboogR', [-.26, -.42, -.16], 2, .14, { maat: .05, mat: ijzer, sleep: .22 });
  // hoofd: hoekig, donker vizier met gloeiende ogen, kaak met pegelbaard, kroon van ijs
  const KS = 1.22, kop = groep({ schaal: KS }), kaakG = groep({ schaal: KS }); f.hang('hoofd', kop);
  f.bot('kaak', 'hoofd', [0, .24 * KS, -.04 * KS]); f.hang('kaak', kaakG);
  kop.add(cilinder(.36, .45, .56, ijs, { zijden: 8, pos: [0, .5, .02] }), cilinder(.2, .36, .12, ijsL, { zijden: 8, pos: [0, .84, .02] }),
    doos(.64, .19, .2, nacht, { rond: .04, pos: [0, .52, .34] }), doos(.72, .12, .34, ijsL, { rond: .03, pos: [0, .66, .28], rot: [.16, 0, 0] }),
    doos(.44, .07, .1, nacht, { rond: .02, pos: [0, .3, .36], schaduw: false }));
  for (const x of [-.14, 0, .14]) kop.add(stekel(.045, .12, wit, [x, .3, .42], [0, -1, .1], 6));
  for (const s of [1, -1]) { kop.add(bol(.075, oogM, { pos: [s * .16, .52, .44], schaal: [1.35, .85, .5], schaduw: false })); const g = gloed(0x9ff0ff, .42, .6, { kern: .25 }); g.position.set(s * .16, .52, .5); kop.add(g); }
  kaakG.add(doos(.6, .22, .52, ijsD, { rond: .05, pos: [0, -.1, .14] }), stekel(.05, .13, wit, [-.2, .0, .37], [0, 1, .05], 6), stekel(.05, .13, wit, [.2, .0, .37], [0, 1, .05], 6),
    pegel(.085, .42, ijsL, { pos: [0, -.18, .34] }), pegel(.07, .3, ijsL, { pos: [-.17, -.18, .3] }), pegel(.07, .3, ijsL, { pos: [.17, -.18, .3] }), pegel(.06, .22, ijs, { pos: [-.27, -.18, .16] }), pegel(.06, .22, ijs, { pos: [.27, -.18, .16] }));
  for (const [a, h, r] of [[0, .62, .12], [1.26, .44, .1], [-1.26, .44, .1], [2.51, .5, .1], [-2.51, .5, .1]]) kop.add(wijs(kristal(r, h, ijsL), [sin(a) * .25, .84, .02 + cos(a) * .25], [sin(a) * .38, 1, cos(a) * .38]));
  // ijshamer: een stam met een brok ijs
  f.bot('hamer', 'greepR', [0, 0, 0]);
  f.hang('hamer', cilinder(.07, .085, 1.75, hout, { pos: [0, .42, 0], zijden: 10 }), bol(.11, ijzer, { pos: [0, -.47, 0] }), ring(.09, .03, ijzer, { pos: [0, .5, 0], rot: [PI / 2, 0, 0] }), ring(.09, .03, ijzer, { pos: [0, .25, 0], rot: [PI / 2, 0, 0] }),
    cilinder(.2, .2, .2, ijzer, { pos: [0, 1.22, 0], zijden: 8 }), kristal(.42, 1.0, ijsL, { pos: [0, 1.1, 0] }),
    kristal(.24, .62, ijs, { pos: [-.16, 1.3, 0], rot: [0, 0, 1.05] }), kristal(.24, .62, ijs, { pos: [.16, 1.3, 0], rot: [0, 0, -1.05] }), kristal(.2, .5, ijs, { pos: [0, 1.3, .16], rot: [1.05, 0, 0] }), kristal(.2, .5, ijs, { pos: [0, 1.3, -.16], rot: [-1.05, 0, 0] }));
  { const g = gloed(0xa0e8ff, 1.5, .3, { kern: .02 }); g.position.set(0, 1.55, 0); f.hang('hamer', g); }
  zweefdeeltjes(f, 'sneeuw', 20, { extra: 8, kleuren: [0xffffff, 0xd8f4ff], doos: [[-1.3, 1.5, -1.0], [1.3, 3.1, 1.0]], stijg: -1.3, zwerf: .25, maat: .13, sterkte: .95, kern: .45, zaad: 31 });
  slierten(f, 'adem', [{ bot: 'hoofd', plek: [0, .38, .6], richting: [0, .3, 1], lengte: 1.35, breedte: .34, golf: .16, fase: 0 }, { bot: 'hoofd', plek: [-.1, .38, .6], richting: [-.3, .6, 1], lengte: 1.1, breedte: .28, golf: .14, fase: .4 },
    { bot: 'hoofd', plek: [.1, .36, .6], richting: [.25, .08, 1], lengte: 1.15, breedte: .28, golf: .14, fase: .7 }], { kleur: 0xd8f2ff, punt: 0xffffff, dekking: .9, kracht: 0 });
  const klap = gloed(0xe4f8ff, 1, 0, { stralen: 8, kern: .22 }); klap.position.set(.3, .55, 1.6); f.wortel.add(klap);
  f.regelaar('klap', 0, w => { klap.visible = w > .02; klap.scale.setScalar(.5 + .6 * w); klap.material.uniforms.sterkte.value = Math.min(1, w); });
  f.klaar();
  spoor(f, 'veeg', REUS.aanval, 'greepR', [0, .9, 0], [0, 2.05, 0], .27, .58, { kleur: 0xdff6ff, dekking: .85, staart: .2 });
  return f;
}
const RS_GR = { knik: [-1, -.5, -.5] };
const RS_STA = { heup: { r: [0, -.25, 0] }, romp: [.04, -.1, 0], hoofd: [-.05, .3, 0], stapL: [.04, 0, .12, 0, .15], stapR: [-.06, 0, -.1, 0, -.4],
  grijpR: { doel: [-1.28, 1.5, -.05], wijs: [-.2, .9, -.3], ...RS_GR }, armL: [.1, .22, 0], elleboogL: .45 };
const REUS = {
  rust: q => { const w = TAU * q; return { ...plus(RS_STA, adem(q, 1.6)), grijpR: { ...RS_STA.grijpR, doel: [-1.28, 1.5 + .03 * sin(w - .6), -.05] }, sneeuw: q }; },
  loop: q => { const w = TAU * q, b = loopbenen(q, { pas: .46, til: .3, wip: .13, zak: .05, leun: .1, draai: .17, heupzwaai: .1, steun: .56 });
    return { ...b, heup: plus(b.heup, { r: [0, -.2, .06 * sin(w)] }), romp: plus(b.romp, [0, 0, -.11 * sin(w)]), hoofd: plus(b.hoofd, [0, .28, .05 * sin(w)]),
      grijpR: { doel: [-1.28, 1.5 + .09 * sin(2 * w + .8), -.05 - .12 * cos(w)], wijs: [-.2, .9, -.3 + .1 * cos(w)], ...RS_GR },
      armL: [.8 * cos(w), .28, 0], elleboogL: .6 - .3 * cos(w), sneeuw: q }; },
  aanval: q => ({ ...sleutels(q, [
    [0, RS_STA],
    [.27, { heup: { p: [0, .05, -.12], r: [-.1, -.55, 0] }, romp: [-.2, -.4, 0], hoofd: [.1, .6, 0], stapL: [.04, 0, .16, 0, .15], stapR: [-.06, 0, -.14, 0, -.4],
      grijpR: { doel: [-.95, 2.55, -.4], wijs: [-.2, .9, -.42], knik: [-1, .3, -.3] }, armL: [.9, .35, 0], elleboogL: .7 }, uit],
    [.36, { heup: { p: [0, -.04, .04], r: [.06, -.2, 0] }, romp: [.1, -.05, 0], hoofd: [0, .3, 0], stapL: [.04, .12, .3, -.2, .1], stapR: [-.06, 0, -.14, 0, -.4],
      grijpR: { doel: [-1.0, 2.35, .35], wijs: [-.25, .8, .55], knik: [-1, -.1, -.4] }, armL: [.2, .4, 0], elleboogL: .6 }, aan],
    [.444, { heup: { p: [0, -.13, .2], r: [.1, -.05, 0] }, romp: [.27, .08, 0], hoofd: [-.2, .12, 0], stapL: [.04, 0, .42, 0, .1], stapR: [-.06, .12, -.14, .3, -.4],
      grijpR: { doel: [-.45, 1.4, .5], wijs: [.44, -.42, .78], knik: [-1, -.3, -.2] }, armL: [-.7, .4, 0], elleboogL: .5 }, recht],
    [.62, { heup: { p: [0, -.1, .17], r: [.07, -.05, 0] }, romp: [.2, .06, 0], hoofd: [-.15, .12, 0], stapL: [.04, 0, .42, 0, .1], stapR: [-.06, .1, -.14, .25, -.4],
      grijpR: { doel: [-.47, 1.46, .48], wijs: [.44, -.34, .84], knik: [-1, -.3, -.2] }, armL: [-.6, .4, 0], elleboogL: .5 }, veert],
    [.84, { ...RS_STA, heup: { p: [0, -.05, .06], r: [.05, -.15, 0] }, stapL: [.04, 0, .26, 0, .12], grijpR: { doel: [-1.1, 1.4, .25], wijs: [-.1, .9, .2], ...RS_GR } }, zacht],
    [1, RS_STA]]), veeg: q, klap: puls(q, .47, .04, .22), sneeuw: q, sneeuwKracht: 1 + puls(q, .5, .08, .3) }),
  extra: q => {      // brul: borst vooruit, armen wijd, kaak open, vrieskou uit de bek
    const in_ = puls(q, .18, .18, .16), op = puls(q, .56, .26, .32), tril = sin(TAU * 5 * q) * op;
    return { ...plus(RS_STA, { heup: { p: [0, -.1 * in_ + .04 * op, .05 * op] }, romp: [.18 * in_ - .26 * op, -.15 * op, .02 * tril], hoofd: [.2 * in_ - .42 * op, .1 * op, .03 * tril] }),
      kaak: [.65 * op, 0, 0], armL: [.1 - .7 * op, .22 + .75 * op, 0], elleboogL: .45 + .5 * op,
      grijpR: { doel: [-1.28, 1.5 + .12 * op, -.05 - .1 * op], wijs: [-.2 - .04 * op, .9, -.3 - .05 * op], ...RS_GR },
      adem: q * 2, ademKracht: klem(1.5 * puls(q, .62, .2, .3)), sneeuw: q, sneeuwKracht: 1 + op };
  }
};

/* ================= ko Schaduwvorst ================= */
function bouwSchaduw() {
  const pantser = metaal(0x58526e, { ruw: .36 }), pantserL = metaal(0x7e779c, { ruw: .36 }), zwart = metaal(0x2f2a3c, { ruw: .5 }), goud = metaal(0xd9a93a, { ruw: .36 });
  const mantelM = stof(0x6a2c8c, { dubbel: true, ruw: .8 }), paars = stof(0x3a1648, { dubbel: true, ruw: .85 }), rok = stof(0x2d1a3a, { dubbel: true, ruw: .85 }), leegte = mat(0x08060c, { ruw: 1, spiegel: 0 });
  const rood = lichtgevend(0xff4a3a, 1.9), gem = lichtgevend(0xd66aff, 1.5, { gloeikleur: 0xb040ff }), rune = lichtgevend(0xc070ff, 1.7), obs = mat(0x221d2c, { ruw: .15, spiegel: 1, vlak: true }), kling = metaal(0x2c2736, { ruw: .22, spiegel: 1 });
  const f = mens({ zonder: ALLES, maat: { heup: 1.18, spoor: .4, boven: .56, onder: .52, enkel: .13, romp: 1.2, schouder: .82, schouderH: .96, arm: .62, pols: .58, kop: .4 } });
  // benen in harnas
  for (const z of ['L', 'R']) {
    f.hang('been' + z, capsule(.24, .5, zwart, { pos: [0, -.28, 0] }), doos(.42, .46, .22, pantser, { rond: .07, pos: [0, -.26, .13] }));
    f.hang('knie' + z, bol(.2, goud, { pos: [0, .0, .13], schaal: [1, 1.1, .8] }), stekel(.07, .2, goud, [0, .02, .26], [0, .3, 1], 4), cilinder(.2, .27, .5, pantser, { pos: [0, -.27, 0], zijden: 12 }), ring(.27, .035, goud, { pos: [0, -.5, 0], rot: [PI / 2, 0, 0] }),
      doos(.1, .4, .08, pantserL, { rond: .03, pos: [0, -.26, .22] }));
    f.hang('voet' + z, doos(.44, .26, .58, pantser, { rond: .07, pos: [0, 0, .08] }), stekel(.17, .36, pantserL, [0, -.05, .32], [0, .12, 1], 4), doos(.46, .08, .2, goud, { rond: .03, pos: [0, .1, .1] }));
  }
  // rok met open voorkant, riem met steen, kettingen met een schedel
  f.hang('heup', draai([[.84, -.78], [.76, -.45], [.62, -.05], [.53, .13]], rok, { start: .55, boog: TAU - 1.1, schaal: [1, 1, .82] }), liggend(.84, .03, goud, TAU - 1.1, PI, { pos: [0, -.775, 0], schaal: [1, 1, .82] }),
    ring(.57, .09, goud, { pos: [0, .08, 0], rot: [PI / 2, 0, 0], schaal: [1, .82, 1] }),
    groep({ pos: [0, .07, .5], schaal: [1, 1, .55] }, kegel(.16, .19, gem, { pos: [0, .095, 0], zijden: 4, schaduw: false }), kegel(.16, .19, gem, { pos: [0, -.095, 0], rot: [PI, 0, 0], zijden: 4, schaduw: false })),
    doos(.42, .42, .06, goud, { rond: .02, pos: [0, .07, .46], rot: [0, 0, PI / 4] }),
    schakels([[-.52, .0, .26], [-.3, -.24, .5], [.08, -.26, .56], [.4, -.02, .42]], { maat: .055, mat: goud }));
  { const g = gloed(0xd25aff, .8, .55, { kern: .2 }); g.position.set(0, .07, .62); f.hang('heup', g); }
  cape(f, 'slip', 'heup', [0, .02, .5], { n: 3, lengte: .27, breedtes: [.2, .23, .25, .2], bol: 0, kleur: 0x5c2672, rust: [-.14, 0, 0], rand: .07, sleep: .12, wind: .03, plooi: .01 });
  f.hang('slip2', ster(.1, goud, { punten: 4, pos: [0, -.1, .03], dikte: .03 }));
  const kb = hangketting(f, 'kettR', 'heup', [-.55, .0, .12], 3, .13, { maat: .045, mat: goud, sleep: .22 });
  f.hang(kb[2], schedel(.62, null, { pos: [0, -.22, 0], rot: [0, -.9, 0], ogen: 0xc060ff }));
  // romp: borstharnas met ribbels en een rune, schoudermantel, hoge kraag
  f.hang('romp', draai([[.5, -.06], [.6, .12], [.74, .55], [.85, .92], [.66, 1.12], [.34, 1.2]], pantser, { schaal: [1, 1, .8] }),
    draai([[.97, .76], [.9, .95], [.62, 1.13]], paars, { start: PI - 2.0, boog: 4.0, schaal: [1, 1, .85] }),
    draai([[.36, 1.1], [.5, 1.3], [.6, 1.62], [.63, 1.72]], paars, { start: PI - 1.95, boog: 3.9 }), liggend(.63, .035, goud, 3.9, PI, { pos: [0, 1.72, 0] }),
    ster(.15, rune, { punten: 4, pos: [0, .8, .665], rot: [-.2, 0, 0], dikte: .04, schaduw: false }));
  for (const [y, R] of [[.3, .68], [.5, .745], [.7, .81]]) f.hang('romp', liggend(R, .035, pantserL, 2.3, 0, { pos: [0, y, 0], schaal: [1, 1, .8] }));
  { const g = gloed(0xc060ff, .7, .5, { kern: .2 }); g.position.set(0, .8, .76); f.hang('romp', g); }
  cape(f, 'mantel', 'romp', [0, 1.06, -.44], { n: 5, lengte: .42, breedtes: [.66, .86, .98, 1.04, 1.04, .94], bol: [.1, .2, .2, .14, .08], mat: mantelM, rand: .16, plooi: .05, rust: [.22, 0, 0], wind: .055, sleep: .2 });
  // armen: gelaagde schouderstukken met een gouden punt, onderarmen met vinnen
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    f.hang('arm' + z, capsule(.2, .6, zwart, { pos: [0, -.3, 0] }), bol(.38, pantser, { pos: [s * .03, .1, 0], schaal: [1.15, .72, 1.25] }), bol(.36, pantserL, { pos: [s * .16, -.04, 0], schaal: [1.02, .6, 1.2] }),
      ring(.4, .035, goud, { pos: [s * .03, .02, 0], rot: [PI / 2, 0, 0], schaal: [1.15, 1.25, 1] }), hoorn([[s * .1, .28, 0], [s * .3, .52, 0], [s * .36, .88, -.06]], [.14, .1, .025], goud));
    f.hang('elleboog' + z, bol(.18, goud, { pos: [0, 0, -.07] }), cilinder(.2, .26, .5, pantser, { pos: [0, -.3, 0], zijden: 12 }), ring(.26, .03, goud, { pos: [0, -.53, 0], rot: [PI / 2, 0, 0] }));
    for (let k = 0; k < 3; k++) f.hang('elleboog' + z, stekel(.07, .28, pantserL, [s * .2, -.16 - k * .14, -.06], [s, .5, -.4], 4));
    f.hang('hand' + z, bol(.22, zwart, { pos: [0, -.06, 0] }), bol(.1, pantserL, { pos: [0, -.02, .16], schaal: [1.6, 1, 1] }));
  }
  f.hang('armR', schedel(.72, null, { pos: [-.12, .02, .42], rot: [-.1, -.3, 0], ogen: 0xc060ff }));
  // helm: gladde koepel, lege gelaatsopening met rode ogen, hoge kam, zwevende krans van scherven
  f.hang('hoofd', bol(.42, pantser, { pos: [0, .38, 0], schaal: [1, 1.1, 1.05] }), bolstuk(.432, leegte, [-.78, .78], [1.02, 2.3], { pos: [0, .38, 0], schaal: [1, 1.1, 1.05], schaduw: false }),
    ring(.435, .05, goud, { pos: [0, .56, 0], rot: [PI / 2, 0, 0], schaal: [1, 1.05, 1] }), stekel(.15, .34, pantser, [0, .08, .26], [0, -1, .25], 4),
    groep({ pos: [0, .38, 0], rot: [0, -PI / 2, 0] }, pers([[.36, .2], [.28, .56, .42, .4], [.04, .9, .22, .82], [-.64, .76, -.3, 1.0], [-.38, .22, -.4, .5]], .07, zwart, { rand: .025 })),
    buis([[0, .6, .37], [0, .94, .3], [0, 1.28, .04], [0, 1.3, -.3], [0, 1.14, -.64]], .035, goud),
    kegel(.08, .1, gem, { pos: [0, .57, .45], zijden: 4, rot: [PI / 2, 0, 0], schaduw: false }));
  for (const s of [1, -1]) {
    f.hang('hoofd', bolstuk(.45, pantserL, s > 0 ? [.42, 1.25] : [-1.25, -.42], [1.45, 2.45], { pos: [0, .38, 0], schaal: [1, 1.1, 1.05] }),
      bol(.062, rood, { pos: [s * .15, .42, .425], schaal: [1.5, .62, .5], rot: [0, 0, s * .3], schaduw: false }));
    const g = gloed(0xff5040, .46, .7, { kern: .25 }); g.position.set(s * .15, .42, .5); f.hang('hoofd', g);
  }
  f.bot('halo', 'hoofd', [0, .62, -.3], { rust: [-.15, -.55, 0] });
  f.hang('halo', ring(.58, .034, rune, { schaduw: false }));
  const scherven = []; for (let i = 0; i < 7; i++) { const k = kristal(.1, .4, obs); scherven.push(k); f.hang('halo', k); }
  f.regelaar('haloMaat', 1, () => {});
  f.regelaar('halo', 0, (w, pose) => { const m = pose.haloMaat ?? 1; scherven.forEach((k, i) => { const a = TAU * (i + w) / 7, r = (.72 + .04 * sin(TAU * (w + i * .37))) * m; k.position.set(sin(a) * r, cos(a) * r, 0); k.rotation.set(0, 0, -a); k.scale.setScalar(i % 2 ? .8 : 1.1); }); });
  { const g = gloed(0xa040ff, 1.7, .3, { kern: .001 }); g.position.set(0, 0, -.1); f.hang('halo', g); }
  // schaduwkling: gekarteld zwart zwaard met een gloeiende geul
  f.bot('zwaard', 'greepR', [0, 0, 0]);
  f.hang('zwaard', cilinder(.05, .055, .56, leer(0x2a1c30), { pos: [0, -.06, 0], zijden: 10 }), stekel(.09, .16, goud, [0, -.34, 0], [0, -1, 0], 4), bol(.07, gem, { pos: [0, -.36, 0], schaduw: false }),
    doos(.66, .1, .15, goud, { rond: .04, pos: [0, .25, 0] }), stekel(.07, .22, goud, [-.31, .26, 0], [-.5, 1, 0], 4), stekel(.07, .22, goud, [.31, .26, 0], [.5, 1, 0], 4), bol(.085, gem, { pos: [0, .25, 0], schaal: [1, 1, 1.25], schaduw: false }),
    pers([[-.17, 0], [-.19, 1.3], [-.12, 1.68], [0, 1.9], [.14, 1.64], [.21, 1.34], [.13, 1.3], [.21, .95], [.13, .9], [.21, .52], [.13, .48], [.17, 0]], .075, kling, { rand: .028, pos: [0, .3, 0] }),
    doos(.05, 1.3, .09, rune, { rond: .02, pos: [-.02, 1.05, 0], schaduw: false }));
  for (const y of [.75, 1.3, 1.85]) { const g = gloed(0xb050ff, .5, .34, { kern: .08 }); g.position.set(0, y, 0); f.hang('zwaard', g); }
  // schaduwvlam in de linkerhand
  f.hang('handL', bol(.1, gem, { pos: [0, -.3, .06], schaduw: false }));
  lichtpunt(f, 'vlam', 'handL', [0, -.3, .06], 0xc050ff, .95, .45, { kern: .2 });
  aura(f, 'aura', 'romp', 0x8030c8, 4.2, .3, { pos: [0, .5, 0], achter: 1.7 });
  zweefdeeltjes(f, 'sintels', 22, { extra: 9, kleuren: [0xff8a30, 0xffc050, 0xc868ff], doos: [[-1.15, .1, -1.0], [1.15, 1.4, 1.0]], stijg: 1.3, zwerf: .2, maat: .17, sterkte: .95, kern: .35, zaad: 41 });
  slierten(f, 'schaduw', [
    { bot: 'armR', plek: [-.2, .3, -.15], richting: [-.25, 1, -.2], lengte: 1.25, breedte: .2, fase: 0 }, { bot: 'armL', plek: [.2, .3, -.15], richting: [.3, 1, -.25], lengte: 1.2, breedte: .18, fase: .35 },
    { bot: 'romp', plek: [-.5, .3, -.6], richting: [-.55, .6, -.6], lengte: 1.25, breedte: .24, fase: .8 }, { bot: 'heup', plek: [.2, -.5, -.7], richting: [.1, .45, -1], lengte: 1.3, breedte: .26, fase: .2 },
    { bot: 'heup', plek: [-.7, -.6, -.2], richting: [-.9, .5, -.35], lengte: 1.1, breedte: .22, fase: .55 }], { kleur: 0x1c0a2c, punt: 0x7a3ab8, dekking: .8 });
  f.klaar();
  spoor(f, 'veeg', SCHADUW.aanval, 'greepR', [0, .55, 0], [0, 2.2, 0], .27, .6, { kleur: 0xc878ff, dekking: .95, staart: .2 });
  return f;
}
const SV_GR = { knik: [-1, -.5, -.5] };
const SV_STA = { heup: { r: [0, -.25, 0] }, romp: [.03, -.1, 0], hoofd: [-.06, .3, 0], stapL: [.04, 0, .14, 0, .15], stapR: [-.06, 0, -.12, 0, -.45],
  grijpR: { doel: [-1.32, 1.62, -.1], wijs: [-.22, .9, -.35], ...SV_GR }, armL: [.3, .22, 0], elleboogL: .75, vlam: .45 };
const SCHADUW = {
  rust: q => { const w = TAU * q; return { ...plus(SV_STA, adem(q, 1.5)), grijpR: { ...SV_STA.grijpR, doel: [-1.32, 1.62 + .03 * sin(w - .6), -.1] },
    halo: q, sintels: q, schaduw: q, aura: 0, vlam: .45 + .12 * sin(w + 1) }; },
  loop: q => { const w = TAU * q, b = loopbenen(q, { pas: .5, til: .28, wip: .12, zak: .04, leun: .06, draai: .15, heupzwaai: .08, steun: .58 });
    return { ...b, heup: plus(b.heup, { r: [0, -.2, .05 * sin(w)] }), romp: plus(b.romp, [0, 0, -.09 * sin(w)]), hoofd: plus(b.hoofd, [0, .28, 0]),
      grijpR: { doel: [-1.32, 1.62 + .08 * sin(2 * w + .8), -.1 - .12 * cos(w)], wijs: [-.22, .9, -.35 + .09 * cos(w)], ...SV_GR },
      armL: [.3 + .65 * cos(w), .24, 0], elleboogL: .7 - .25 * cos(w), halo: q, sintels: q, schaduw: q, schaduwSleep: .3, aura: 0, vlam: .45 }; },
  aanval: q => ({ ...sleutels(q, [
    [0, SV_STA],
    [.27, { heup: { p: [0, .0, -.1], r: [-.04, -.6, 0] }, romp: [-.06, -.45, 0], hoofd: [.08, .5, 0], stapL: [.04, 0, .18, 0, .15], stapR: [-.06, 0, -.16, 0, -.5],
      grijpR: { doel: [-1.0, 2.4, -.35], wijs: [-.15, .85, -.45], knik: [-1, .3, -.3] }, armL: [.8, .3, 0], elleboogL: .8 }, uit],
    [.36, { heup: { p: [0, -.05, .05], r: [.05, -.2, 0] }, romp: [.1, 0, 0], hoofd: [0, .3, 0], stapL: [.04, .12, .32, -.2, .1], stapR: [-.06, 0, -.16, 0, -.5],
      grijpR: { doel: [-1.12, 2.25, .25], wijs: [-.3, .7, .6], knik: [-1, -.1, -.4] }, armL: [.2, .4, 0], elleboogL: .6 }, aan],
    [.444, { heup: { p: [0, -.16, .18], r: [.1, -.18, 0] }, romp: [.2, 0, 0], hoofd: [-.14, .2, 0], stapL: [.04, 0, .45, 0, .1], stapR: [-.06, .1, -.16, .3, -.5],
      grijpR: { doel: [-.6, 1.25, .62], wijs: [.36, -.4, .82], knik: [-1, -.3, -.2] }, armL: [-.7, .4, 0], elleboogL: .5 }, recht],
    [.6, { heup: { p: [0, -.18, .2], r: [.12, -.12, 0] }, romp: [.24, .1, 0], hoofd: [-.14, .1, 0], stapL: [.04, 0, .45, 0, .1], stapR: [-.06, .1, -.16, .32, -.5],
      grijpR: { doel: [-.45, 1.0, .5], wijs: [.6, -.3, .42], knik: [-1, -.3, -.2] }, armL: [-.8, .4, 0], elleboogL: .5 }, uit],
    [.82, { ...SV_STA, heup: { p: [0, -.07, .08], r: [.06, -.1, 0] }, romp: [.1, .05, 0], stapL: [.04, 0, .28, 0, .12], grijpR: { doel: [-1.0, 1.25, .45], wijs: [.0, .6, .8], ...SV_GR } }, zacht],
    [1, SV_STA]]), veeg: q, halo: q, sintels: q, schaduw: q, aura: 0, vlam: .45, demp: { mantel: .55 } }),
  extra: q => {      // bezwering: de vlam in de linkerhand zwelt op, de krans draait en groeit
    const in_ = puls(q, .2, .2, .2), op = puls(q, .58, .3, .34), tril = sin(TAU * 4 * q) * op;
    return { ...plus(SV_STA, { heup: { p: [0, -.07 * in_ + .05 * op, 0] }, romp: [.12 * in_ - .2 * op, .18 * op, .015 * tril], hoofd: [.15 * in_ - .32 * op, -.1 * op, 0] }),
      armL: [.3 + .4 * in_ + 2.25 * op, .22 + .25 * op, 0], elleboogL: .75 + .6 * in_ - .45 * op,
      grijpR: { doel: [-1.32 - .08 * op, 1.62 - .14 * op, -.1 - .15 * op], wijs: [-.22 - .1 * op, .9, -.35 - .08 * op], ...SV_GR },
      halo: q * 4, haloMaat: 1 + .32 * op, sintels: q * 2, sintelsKracht: 1 + op, schaduw: q * 2, schaduwKracht: 1 + .9 * op, aura: 1.1 * op, vlam: .45 + 1.5 * op };
  }
};

/* ================= de lijst ================= */
const baas = (id, zoom, veld, bouw, P, o) => ({
  id: 'vij-' + id, cel: 256, zoom, veld, bouw,
  anim: {
    rust: { beelden: 3, fps: 3, lus: true, pose: q => P.rust(q + 1 / 12) },      // drie beelden: twee keer ingeademd, een keer uit
    loop: { beelden: o.loop[0], fps: o.loop[1], lus: true, pose: P.loop, snelheid: [0, 0, o.vaart] },
    aanval: { beelden: 9, fps: o.aanval, raak: 4 / 9, pose: P.aanval },
    extra: { beelden: o.extra[0], fps: o.extra[1], raak: o.extra[2], pose: P.extra }
  }
});
export default [
  baas('b0', .63, { hoogte: 46, kruin: 2.2 }, bouwKrab, KRAB, { loop: [8, 10], vaart: .6, aanval: 11, extra: [7, 8, 3 / 7] }),
  baas('b1', .74, { hoogte: 50, kruin: 2.45 }, bouwRam, RAM, { loop: [8, 12], vaart: 1.0, aanval: 11, extra: [7, 8, 3 / 7] }),
  baas('b2', .84, { hoogte: 68, kruin: 3.4 }, bouwZwam, ZWAM, { loop: [8, 9], vaart: .55, aanval: 10, extra: [7, 8, 4 / 7] }),
  baas('b3', .78, { hoogte: 72, kruin: 3.6 }, bouwReus, REUS, { loop: [8, 8], vaart: .55, aanval: 10, extra: [7, 8, 4 / 7] }),
  baas('ko', .72, { hoogte: 80, kruin: 3.8 }, bouwSchaduw, SCHADUW, { loop: [8, 8], vaart: .55, aanval: 10, extra: [7, 8, 4 / 7] })
];
