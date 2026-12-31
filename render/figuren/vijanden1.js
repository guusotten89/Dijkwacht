/* Dijkwacht: vijanden, deel 1. Eigen ontwerp, afgeleid van de vectorfiguren in dijkwacht/vijanden.js (VIJKUNST).
   k Slijkkruiper, r Moerasrat, v Veenknecht, kev Schildkever, dw Dwaallicht, vl Rietvleermuis, tr Moerastrol, wo IJswolf.
   Animaties volgens LEESMIJ.md onder Vijanden: loop (lus, tijd = afgelegde weg / snelheid), aanval (een keer, beeld 0 is de vechthouding, het laatste beeld ook)
   en sterf (een keer; raak = het moment waarop het lijf de grond raakt). */
import { Figuur, bol, capsule, doos, cilinder, kegel, ring, draai, buis, groep, gloed, spoor, slang, kettingbotten, stof, leer, metaal, glans, lichtgevend, mat, TAU } from '../lib/figuur.js';
import { mens, opHoofd } from '../lib/mens.js';
import { riem, GOUD } from '../lib/uitrusting.js';
import { sleutels, plus, loopbenen, golf, puls, klem, uit, aan, recht, zacht } from '../lib/animatie.js';
import { oog, oogOp, tand, pluk, langs, stok, hoorn, knots, poot, staart, vleugel, draf, veelpoot, slag, omval, rol, tril, wolkjes, totRust } from '../lib/wezen.js';

const PI = Math.PI;
/** punt op een ei (middelpunt c, stralen r): hoek rond de as vanaf recht vooruit (+ is de verre kant), hoogte als hoek boven de evenaar. */
const opEi = (c, r, hoek, hoogte, uitsteek = 1) => [c[0] + r[0] * Math.sin(hoek) * Math.cos(hoogte) * uitsteek, c[1] + r[1] * Math.sin(hoogte) * uitsteek, c[2] + r[2] * Math.cos(hoek) * Math.cos(hoogte) * uitsteek];
const NUL = [0, 0, 0], EEN = [1, 1, 1];

/* ================= k: Slijkkruiper ================= */
function bouwKruiper() {
  const f = new Figuur(), slijm = mat(0x8fa23c, { ruw: .24, spiegel: .75 }), licht = mat(0xb6ca5a, { ruw: .24, spiegel: .75 }), vlek = mat(0x587420, { ruw: .32, spiegel: .6 }),
    zool = mat(0xc8d67a, { ruw: .28, spiegel: .65 }), plas = mat(0xa4be52, { ruw: .12, spiegel: 1 });
  // de ruggengraat loopt van de staartpunt naar de kop; elk bot wijst met +Y naar voren en met -Z omhoog
  f.bot('lijf', 'wortel', [0, 0, 0]);
  f.bot('rug1', 'lijf', [0, .13, -.62], { rust: [1.2, 0, 0] });
  f.bot('rug2', 'rug1', [0, .3, 0], { rust: [.35, 0, 0] });
  f.bot('rug3', 'rug2', [0, .3, 0], { rust: [.12, 0, 0] });
  f.bot('rug4', 'rug3', [0, .3, 0], { rust: [-.8, 0, 0] });
  f.bot('kop', 'rug4', [0, .25, 0], { rust: [-.87, 0, 0] });      // de kop staat weer rechtop
  f.bot('bek', 'kop', [0, -.06, .245]);
  f.bot('zadel1', 'rug2', [0, .06, -.07]); f.bot('zadel2', 'rug3', [0, 0, -.09]); f.bot('zadel3', 'rug4', [0, -.04, -.07]);
  slang(f, ['rug1', 'rug2', 'rug3', 'rug4', 'kop'], { stralen: [.1, .29, .35, .3, .27], vorm: [1.04, .74], mat: slijm, zijden: 20, stappen: 24 });
  slang(f, ['zadel1', 'zadel2', 'zadel3'], { stralen: [.1, .3, .13], vorm: [.82, .74], mat: licht, zijden: 16, stappen: 14 });      // lichte rug
  f.hang('lijf', bol(.5, zool, { pos: [0, .045, -.06], schaal: [.84, .13, 1.3] }));                                                // slijmrand om de voet
  const opRug = (h, z, uit = 1) => [-.364 * Math.sin(h) * uit, z, -.26 * Math.cos(h) * uit];      // plek op de flank: hoek vanaf de rug naar de camerakant, z langs het lijf
  f.hang('rug3', bol(.075, vlek, { pos: opRug(1.05, -.02, .97) }), bol(.05, vlek, { pos: opRug(1.45, .16, .95) }), bol(.055, vlek, { pos: opRug(.62, .2, .96) }), bol(.045, vlek, { pos: opRug(-.8, .05, .96) }),
    bol(.05, zool, { pos: opRug(1.75, -.1, .93), schaal: [1, 1, 1.5] }));
  f.hang('rug2', bol(.06, vlek, { pos: opRug(.95, .02, .8) }), bol(.045, vlek, { pos: opRug(1.5, .14, .84) }), bol(.04, vlek, { pos: opRug(-.6, .1, .82) }));
  f.hang('kop', bol(.275, slijm, { pos: [0, .03, .0], schaal: [1, .95, 1] }), bol(.17, licht, { pos: [0, .2, -.03], schaal: [.85, .5, .9] }),
    bol(.05, vlek, { pos: [-.24, .1, .08] }), bol(.035, vlek, { pos: [.17, .2, .14] }),
    bol(.06, licht, { pos: [-.17, -.05, .2], schaal: [1, .8, .6] }), bol(.06, licht, { pos: [.17, -.05, .2], schaal: [1, .8, .6] }));      // wangen
  f.hang('bek', bol(.115, mat(0x33401a, { ruw: .6 }), { schaal: [1.3, .5, .62] }), bol(.065, mat(0xb8505a, { ruw: .5 }), { pos: [0, -.02, .03], schaal: [1.2, .4, .7] }),
    tand(.03, .07, { pos: [.06, .026, .058] }), tand(.03, .07, { pos: [-.06, .026, .058] }));
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    const b = kettingbotten(f, 'steel' + z, 'kop', [s * .12, .25, .02], 2, .17, { wijs: 1, rust: [.12, 0, -s * .32], krul: [.1, 0] });
    f.ketting('steel' + z, { schakels: b, wijs: 1, sleep: .2, traag: .05, max: .6, wind: .1, golven: 1, windZ: .7 });
    slang(f, b, { stralen: [.066, .056, .05], mat: slijm, punt: [0, .17, 0], stappen: 10 });
    oogOp(f, b[1], [0, .21, 0], .115, [-.5, .12, .85], { pupil: .52 });
  }
  const plassen = [0, 1].map(() => { const p = bol(.17, plas, { schaduw: false }); f.hang('wortel', p); return p; });
  f.regelaar('slijm', .35, w => plassen.forEach((p, i) => { const u = ((w + i / 2) % 1 + 1) % 1, m = 1 - u * u; p.position.set(i ? .07 : -.06, .02, -.7 - u * .36); p.scale.set(m, .16 * m, 1.2 * m); p.visible = m > .06; }));
  return f.klaar();
}
const K_STA = { rug1: { p: NUL, r: NUL }, rug2: NUL, rug3: NUL, rug4: NUL, kop: [0, -.3, 0], bek: { s: EEN } };
const kruipLoop = q => { const h = .5 + .5 * golf(q), b = golf(q, .2);      // h = 1: hoge rug en de staart bijgetrokken, h = 0: uitgestrekt
  return { rug1: { p: [0, 0, .075 * h], r: [-.3 * h, 0, 0] }, rug2: [.3 * h, 0, 0], rug3: [.35 * h, 0, 0], rug4: [-.35 * h - .08 * b, 0, 0], kop: [.1 * b, -.3, .04 * golf(q)], bek: { s: [1, 1 + .3 * b, 1] }, slijm: q }; };
const kruipBeet = q => ({ ...sleutels(q, [
  [0, K_STA],
  [.3, { rug1: { p: [0, 0, .05], r: [-.25, 0, 0] }, rug2: [.15, 0, 0], rug3: [-.25, 0, 0], rug4: [-.55, 0, 0], kop: [.3, -.3, 0], bek: { s: [1.1, 2.4, 1] } }, uit],
  [.5, { rug1: { p: [0, 0, .1], r: [-.1, 0, 0] }, rug2: [.1, 0, 0], rug3: [.05, 0, 0], rug4: [.5, 0, 0], kop: [-.2, -.2, 0], bek: { s: [1.25, 2.9, 1] } }, aan],
  [.7, { rug1: { p: [0, 0, .06], r: [-.05, 0, 0] }, rug2: [.05, 0, 0], rug3: [.03, 0, 0], rug4: [.25, 0, 0], kop: [-.1, -.25, 0], bek: { s: [1, .6, 1] } }, uit],
  [1, K_STA]]), slijm: .35 });

const kruipSterf = q => ({ ...sleutels(q, [      // schrikt op, zakt in en smelt tot een plas waar de ogen nog op drijven
  [0, { ...K_STA, lijf: { s: EEN } }],
  [.16, { rug1: { p: [0, 0, -.04], r: [.1, 0, 0] }, rug2: NUL, rug3: [-.25, 0, 0], rug4: [-.6, 0, 0], kop: [-.4, -.3, 0], bek: { s: [1.3, 2.8, 1] }, lijf: { s: [.92, 1.14, .92] }, steelL1: [-.5, 0, 0], steelR1: [-.5, 0, 0] }, uit],
  [.45, { rug1: { p: NUL, r: [.1, 0, 0] }, rug2: [.1, 0, 0], rug3: [.1, 0, 0], rug4: [.3, 0, 0], kop: [.45, -.3, .2], bek: { s: [1, 1.6, 1] }, lijf: { s: [1.2, .62, 1.14] }, steelL1: [.5, 0, .3], steelR1: [.6, 0, -.3] }, aan],
  [.75, { rug1: { p: NUL, r: [.1, 0, 0] }, rug2: [.1, 0, 0], rug3: [.12, 0, 0], rug4: [.45, 0, 0], kop: [.7, -.3, .3], bek: { s: [1, .6, 1] }, lijf: { s: [1.4, .26, 1.3] }, steelL1: [.9, 0, .5], steelR1: [1.0, 0, -.5] }, uit],
  [1, { rug1: { p: NUL, r: [.1, 0, 0] }, rug2: [.1, 0, 0], rug3: [.12, 0, 0], rug4: [.5, 0, 0], kop: [.8, -.3, .35], bek: { s: [1, .5, 1] }, lijf: { s: [1.5, .14, 1.36] }, steelL1: [1.1, 0, .6], steelR1: [1.2, 0, -.6] }]]), slijm: .35 + .5 * q });

/* ================= r: Moerasrat ================= */
function bouwRat() {
  const f = new Figuur(), vacht = stof(0x8d8a93), licht = stof(0xaba8b2), donker = stof(0x66636d), roze = mat(0xe2a2a4, { ruw: .55 }), wit = mat(0xfff8e0, { ruw: .45 });
  f.bot('lijf', 'wortel', [0, .31, 0]);
  f.bot('kop', 'lijf', [0, .05, .3]);
  f.bot('kaak', 'kop', [0, -.07, .16]);
  f.hang('lijf',
    bol(.26, vacht, { pos: [0, .01, -.12], schaal: [.95, .95, 1.25] }), bol(.2, vacht, { pos: [0, -.01, .17], schaal: [1, .95, 1.15] }),
    bol(.19, licht, { pos: [0, .145, -.1], schaal: [.8, .7, 1.3] }),                               // lichtere rug
    bol(.15, stof(0xbdb8c2), { pos: [0, -.13, .04], schaal: [.9, .6, 1.6] }),                       // buik
    ...[[-.3, .24], [-.13, .285], [.05, .25]].map(([z, y]) => pluk(.05, .16, donker, { pos: [0, y, z], naar: [0, .75, -.65] })),
    pluk(.04, .12, donker, { pos: [-.08, .24, -.2], naar: [-.3, .75, -.6] }), pluk(.04, .12, donker, { pos: [.08, .24, -.04], naar: [.3, .75, -.6] }));
  f.hang('kop',
    bol(.17, vacht, { pos: [0, .03, .06], schaal: [1, .95, 1.1] }),
    langs(kegel(.115, .3, vacht, { pos: [0, -.005, .27] }), [0, -.08, 1]),                          // snuit
    bol(.048, roze, { pos: [0, -.012, .425] }),
    doos(.055, .065, .028, wit, { rond: .01, pos: [0, -.1, .335] }),                                 // knaagtanden
    pluk(.04, .1, donker, { pos: [0, .19, .0], naar: [0, .8, -.6] }));
  for (const s of [1, -1]) {
    f.hang('kop',
      groep({ pos: [s * .135, .2, -.01], rot: [-.15, -.3 + s * .25, -s * .25] }, bol(.125, vacht, { schaal: [1, 1, .26] }), bol(.092, roze, { pos: [0, -.005, .022], schaal: [1, 1, .24] })),
      oog(.047, { wit: 0xff5a3a, gloei: .55, iris: 0x4a0a0a, pupil: .5, pos: [s * .118, .075, .17], rot: [0, s * .9, 0] }),
      stok([s * .06, -.03, .36], [s * .24, .0, .3], .011, donker, { schaduw: false }), stok([s * .06, -.05, .36], [s * .22, -.1, .31], .011, donker, { schaduw: false }));
  }
  f.hang('kaak', langs(kegel(.07, .17, donker, { pos: [0, 0, .08] }), [0, 0, 1]));
  for (const [n, x, z] of [['VL', .13, .2], ['VR', -.13, .2], ['AL', .15, -.2], ['AR', -.15, -.2]])
    poot(f, n, 'lijf', [x, -.09, z], [x * 1.15, .035, z > 0 ? .25 : -.22], { boven: .13, onder: .13, knik: [0, 0, z > 0 ? -1 : 1], dik: [.055, .04, .055], mat: vacht, matOnder: donker, matTeen: roze, dij: z < 0 ? .11 : 0 });
  staart(f, 'staart', 'lijf', [0, .04, -.4], { n: 5, lengte: .15, stralen: [.052, .046, .038, .03, .022, .012], mat: roze, rust: [-1.8, 0, 0], krul: [.16, 0], sleep: .04, wind: .15, golven: 1, windZ: 1.6, max: .5 });
  return f.klaar();
}
const R_STA = { lijf: { p: NUL, r: NUL }, kop: [0, -.3, 0], kaak: NUL };
const ratLoop = q => ({ ...draf(q, { pas: .33, til: .08 }), lijf: { p: [0, -.015 + .02 * golf(q * 2, .1), 0], r: [.05 * golf(q * 2), 0, .05 * golf(q)] }, kop: [.07 * golf(q * 2, .25), -.3, 0] });
const ratBeet = q => sleutels(q, [
  [0, R_STA],
  [.3, { lijf: { p: [0, -.05, -.1], r: [-.2, 0, 0] }, kop: [-.35, -.35, 0], kaak: [.75, 0, 0] }, uit],
  [.5, { lijf: { p: [0, .03, .15], r: [.14, 0, 0] }, kop: [.25, -.2, 0], kaak: [.1, 0, 0], stapVL: [0, 0, .08], stapVR: [0, 0, .08] }, aan],
  [.7, { lijf: { p: [0, 0, .08], r: [.05, 0, 0] }, kop: [.1, -.3, 0], kaak: [.35, 0, 0], stapVL: [0, 0, .08], stapVR: [0, 0, .08] }, uit],
  [1, R_STA]]);

const ratSterf = q => { const t = .035 * tril(q, .62, 1, 6); return { ...sleutels(q, [      // springt op van de klap en belandt op zijn rug, de pootjes trekken nog even
  [0, R_STA],
  [.2, { lijf: { p: [0, .04, -.05], r: [-.3, 0, 0] }, kop: [-.55, -.3, 0], kaak: [.9, 0, 0] }, uit],
  [.62, { lijf: { p: NUL, r: NUL }, kop: [.3, -.2, .3], kaak: [.55, 0, 0], stapVL: [-.04, .1, -.1], stapVR: [.04, .12, -.1], stapAL: [-.04, .1, .12], stapAR: [.04, .12, .12] }, zacht],
  [1, { lijf: { p: NUL, r: NUL }, kop: [.45, -.2, .4], kaak: [.35, 0, 0], stapVL: [-.05, .15, -.14], stapVR: [.05, .19, -.12], stapAL: [-.05, .15, .14], stapAR: [.05, .19, .14] }]]),
  wortel: rol(q, { hoek: PI, lijf: .31, dik: .2, van: .14, tot: .62, sprong: .32 }), ...(q > .62 ? { stapVR: [.05, .19 + t, -.12 + t], stapAL: [-.05, .15 - t, .14 + t] } : {}) }; };

/* ================= v: Veenknecht ================= */
function bouwKnecht() {
  const huid = stof(0x96b85c, { ruw: .7 }), huidD = stof(0x6f8e46, { ruw: .75 }), jas = leer(0x7a5a3a, { ruw: .8 }), jasD = leer(0x624630, { ruw: .8, dubbel: true }), mos = stof(0x4f7a3a), inkt = mat(0x33261a, { ruw: .8 });
  const f = mens({ maat: { heup: .46, spoor: .2, boven: .22, onder: .22, romp: .5, schouder: .37, schouderH: .4, arm: .3, pols: .28, kop: .4, buik: 1.14 },
    kleur: { huid, lijf: jas, mouw: huid, onderarm: huid, hand: huid, broek: leer(0x5f4630), been: huidD, laars: huidD }, zonder: ['voeten'] });
  const c = f.kop.c;
  f.hang('romp',
    doos(.15, .17, .03, stof(0x9c7a52), { rond: .02, pos: [-.14, .2, .255], rot: [0, -.5, .12] }),                                            // lap op de jas
    groep({ pos: [0, .27, 0], rot: [0, 0, -.6] }, ring(.35, .036, leer(0x4a321c), { rot: [-PI / 2, 0, 0], schaal: [1, .8, 1] })),             // riem schuin over de borst
    riem({ mat: leer(0x4f6b3a), gesp: metaal(GOUD), straal: .335, hoogte: .05, plat: .8 }));
  f.hang('heup', draai([[.37, -.17], [.35, -.04], [.3, .07]], jasD, { schaal: [1, 1, .84] }),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => groep({ rot: [0, i * TAU / 8 + .3, 0], schaal: [1, 1, 1] }, pluk(.085, .16, jasD, { pos: [0, -.21, .33 - .04 * Math.abs(Math.sin(i * TAU / 8 + .3))], naar: [0, -1, .12], plat: .3 }))));
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    f.hang('arm' + z, groep({ pos: [s * .03, .05, 0] }, bol(.15, mos, { schaal: [1.2, .62, 1.2] }), bol(.07, stof(0x6a9a4a), { pos: [s * .08, .07, .05] }), bol(.06, stof(0x6a9a4a), { pos: [-s * .05, .085, -.06] }), bol(.05, mos, { pos: [0, .09, .09] })));
    f.hang('elleboog' + z, cilinder(.103, .1, .08, leer(0x4a321c), { pos: [0, -.19, 0] }));
    f.hang('voet' + z, doos(.22, .11, .36, huidD, { rond: .05, pos: [0, .005, .08] }), ...[-.07, 0, .07].map(x => bol(.052, huid, { pos: [x, -.012, .265], schaal: [1, .8, 1.1] })));
    f.hang('hoofd',
      pluk(.12, .44, huid, { pos: [s * .55, c[1] + .07, -.06], naar: [s, .34, -.28], plat: .34 }), pluk(.07, .3, stof(0xb07a6a), { pos: [s * .52, c[1] + .06, -.03], naar: [s, .34, -.28], plat: .3 }),      // oren
      oog(.088, { wit: 0xffe27a, pupil: .46, pos: opHoofd(f, s * .4, .12, .93), rot: [0, s * .4, 0], schaal: [1, 1, .7] }),
      tand(.042, .14, { pos: opHoofd(f, s * .21, -.33, 1.03), naar: [0, 1, .15] }));
  }
  f.hang('hoofd',
    buis([[-.85, .5], [-.42, .33], [0, .28], [.42, .33], [.85, .5]].map(([h, v]) => opHoofd(f, h, v, 1.03)), .038, huidD),                     // frons
    bol(.1, huidD, { pos: opHoofd(f, 0, -.08, 1.0), schaal: [1.15, .9, 1.2] }),
    buis([[-.34, -.4], [0, -.45], [.34, -.4]].map(([h, v]) => opHoofd(f, h, v, 1.0)), .028, inkt, { schaduw: false }),                        // mond
    bol(.035, huidD, { pos: opHoofd(f, -.9, .55, 1.0) }), bol(.03, huidD, { pos: opHoofd(f, -.5, .78, 1.0) }), bol(.03, huidD, { pos: opHoofd(f, .7, .7, 1.0) }),      // wratten
    ring(.055, .016, metaal(GOUD), { pos: [-.66, c[1] - .02, -.1], rot: [0, .5, 0] }));                                                        // oorring
  f.hang('greepR', knots({ lengte: .7, dik: .15, punten: 4 }));
  return f.klaar();
}
const V_KNIK = [-1, -.5, -.5];
const V_STA = { heup: { p: [0, -.04, 0], r: [.12, -.3, 0] }, romp: [.16, -.1, 0], hoofd: [-.2, -.1, 0], stapL: [.03, 0, .12, 0, .15], stapR: [-.04, 0, -.1, 0, -.45],
  grijpR: { doel: [-.5, .84, .16], wijs: [-.2, .93, -.3], knik: V_KNIK }, armL: [.2, .14, 0], elleboogL: .5 };
const knechtLoop = q => { const b = loopbenen(q, { pas: .42, til: .12, wip: .045, leun: .16, draai: .15, heupzwaai: .05, spoor: .02 });
  return { ...b, heup: plus(b.heup, { r: [0, -.25, 0] }), romp: plus(b.romp, [.14, 0, 0]), hoofd: plus(b.hoofd, [-.12, -.1, 0]),
    grijpR: { doel: [-.5 + .02 * golf(q), .86 + .025 * golf(q * 2, .1), .16 - .06 * Math.cos(TAU * q)], wijs: [-.2, .93, -.3 - .1 * Math.cos(TAU * q)], knik: V_KNIK },
    armL: [.55 * Math.cos(TAU * q), .14, 0], elleboogL: .5 + .2 * Math.cos(TAU * q) }; };
const knechtSlag = q => sleutels(q, [
  [0, V_STA],
  [.25, { heup: { p: [0, -.03, -.06], r: [-.05, -.5, 0] }, romp: [-.2, -.3, 0], hoofd: [.1, .3, 0], stapL: [.03, 0, .1, 0, .15], stapR: [-.04, 0, -.1, 0, -.45],
    grijpR: { doel: [-.42, 1.5, -.3], wijs: [-.2, .6, -.78], knik: [-1, .3, -.3] }, armL: [.5, .25, 0], elleboogL: .8 }, uit],
  [.36, { heup: { p: [0, -.05, .02], r: [.05, -.2, 0] }, romp: [.06, 0, 0], hoofd: [0, -.1, 0], stapL: [.03, .05, .18, -.2, .1], stapR: [-.04, 0, -.1, 0, -.45],
    grijpR: { doel: [-.56, 1.38, .16], wijs: [-.4, .75, .52], knik: [-1, -.2, -.5] }, armL: [.25, .25, 0], elleboogL: .7 }, aan],
  [.444, { heup: { p: [0, -.1, .08], r: [.24, -.1, 0] }, romp: [.34, .1, 0], hoofd: [-.22, -.1, 0], stapL: [.03, 0, .24, 0, .1], stapR: [-.04, 0, -.1, .25, -.45],
    grijpR: { doel: [-.3, .72, .56], wijs: [.2, -.4, .9], knik: [-1, -.3, -.2] }, armL: [-.4, .3, 0], elleboogL: .5 }, recht],
  [.6, { heup: { p: [0, -.11, .09], r: [.26, -.05, 0] }, romp: [.36, .16, 0], hoofd: [-.22, -.15, 0], stapL: [.03, 0, .24, 0, .1], stapR: [-.04, 0, -.1, .3, -.45],
    grijpR: { doel: [-.26, .56, .54], wijs: [.3, -.5, .8], knik: [-1, -.3, -.2] }, armL: [-.45, .3, 0], elleboogL: .5 }, uit],
  [.82, { heup: { p: [0, -.06, .03], r: [.16, -.2, 0] }, romp: [.2, -.05, 0], hoofd: [-.2, -.1, 0], stapL: [.03, 0, .16, 0, .12], stapR: [-.04, 0, -.1, 0, -.45],
    grijpR: { doel: [-.44, .76, .3], wijs: [-.1, .7, .5], knik: V_KNIK }, armL: [.05, .18, 0], elleboogL: .5 }, zacht],
  [1, V_STA]]);

const knechtSterf = q => ({ ...sleutels(q, [      // de klap slaat hem achterover; de knots valt uit zijn hand
  [0, V_STA],
  [.18, { heup: { p: [0, -.02, -.06], r: [-.2, -.3, 0] }, romp: [-.35, -.1, 0], hoofd: [-.45, .2, 0], stapL: [.03, .05, .1, 0, .15], stapR: [-.04, 0, -.1, 0, -.45],
    grijpR: { doel: [-.6, 1.25, -.05], wijs: [-.3, .8, -.4], knik: V_KNIK }, armL: [-.7, .6, 0], elleboogL: .3 }, uit],
  [.5, { heup: { p: [0, -.05, 0], r: [-.1, -.3, 0] }, romp: [-.15, 0, 0], hoofd: [.1, 0, .1], stapL: [.05, .1, .2, 0, .15], stapR: [-.06, .04, 0, 0, -.45],
    armR: [.9, .9, 0], elleboogR: .4, armL: [.9, .9, 0], elleboogL: .4 }, zacht],
  [.66, { heup: { p: [0, 0, 0], r: [0, -.3, 0] }, romp: [.05, 0, 0], hoofd: [.35, -.2, .15], stapL: [.08, .12, .22, 0, .15], stapR: [-.08, .02, .1, 0, -.45],
    armR: [.3, 1.25, 0], elleboogR: .5, armL: [.5, 1.2, 0], elleboogL: .3 }, aan],
  [1, { heup: { p: [0, 0, 0], r: [0, -.3, 0] }, romp: [.08, 0, 0], hoofd: [.45, -.3, .2], stapL: [.08, .1, .24, 0, .15], stapR: [-.08, 0, .14, 0, -.45],
    armR: [.2, 1.3, 0], elleboogR: .6, armL: [.4, 1.25, 0], elleboogL: .35 }]]),
  wortel: omval(q, { naar: 'achter', draai: -.5, van: .16, tot: .64, dik: .2, schuif: [0, 0, .3] }) });

/* ================= kev: Schildkever ================= */
function bouwKever() {
  const f = new Figuur(), schild = mat(0x2f4a66, { ruw: .18, metaal: .35, spiegel: 1.25 }), donker = mat(0x1f3247, { ruw: .32, metaal: .2, spiegel: .7 }), glim = mat(0x5a8fbd, { ruw: .12, metaal: .4, spiegel: 1.4 }),
    naad = mat(0x15223a, { ruw: .5 }), rand = mat(0x6f93b8, { ruw: .25, metaal: .5, spiegel: 1 }), hoornkleur = mat(0x5b84ac, { ruw: .26, metaal: .3, spiegel: 1 });
  f.bot('lijf', 'wortel', [0, .3, -.18]);
  f.bot('borst', 'lijf', [0, 0, .36]);
  f.bot('kop', 'borst', [0, -.03, .3]);
  const C = [0, .12, -.14], R = [.478, .374, .582];
  f.hang('lijf', bol(.52, schild, { pos: C, schaal: [.92, .72, 1.12] }),
    ring(.524, .014, naad, { pos: C, rot: [0, PI / 2, 0], schaal: [1.12, .72, 1], boog: PI }),                                                 // naad tussen de dekschilden
    ...[.17, -.17, .32, -.32].map(x => { const k = Math.sqrt(1 - (x / .478) ** 2); return ring(.524 * k, .011, naad, { pos: [x, C[1], C[2]], rot: [0, PI / 2, 0], schaal: [1.12, .72, 1], boog: PI }); }),
    groep({ pos: opEi(C, R, -1.75, .95, .975), rot: [0, 0, .42] }, bol(.17, glim, { schaal: [.8, .18, 1.4] })),                                 // glans op het schild
    groep({ pos: opEi(C, R, -2.3, .5, .98), rot: [.2, 0, .9] }, bol(.085, glim, { schaal: [.7, .2, 1.3] })),
    bol(.3, donker, { pos: [0, -.04, -.1], schaal: [1.2, .5, 1.6] }));                                                                         // buik
  f.hang('borst', bol(.3, schild, { pos: [0, .06, .08], schaal: [1.18, .78, .86] }),
    ring(.34, .024, rand, { pos: [0, .07, -.07], schaal: [1.1, .74, 1], boog: PI }),
    groep({ pos: [-.14, .25, .12], rot: [0, 0, .5] }, bol(.08, glim, { schaal: [.9, .22, 1.2] })));
  f.hang('kop', bol(.22, donker, { pos: [0, 0, .04], schaal: [1.15, .85, 1] }),
    hoorn([[0, .1, .1], [0, .3, .2], [0, .5, .38], [0, .6, .62]], [.09, .075, .055, .016], hoornkleur),
    hoorn([[0, .36, .25], [0, .52, .21]], [.045, .012], hoornkleur));                                                                          // tweede puntje op de hoorn
  for (const s of [1, -1]) {
    f.hang('kop', oog(.062, { wit: 0xff7a5a, gloei: .5, iris: 0x3a0a0a, pupil: .5, pos: [s * .185, .06, .12], rot: [0, s * .8, 0] }),
      tand(.04, .15, { mat: donker, pos: [s * .08, -.09, .25], naar: [-s * .35, -.1, 1] }));
    staart(f, 'spriet' + (s > 0 ? 'L' : 'R'), 'kop', [s * .11, .13, .15], { n: 3, lengte: .14, stralen: [.022, .018, .015, .024], mat: donker, rust: [.7, 0, -s * .6], krul: [.12, 0], sleep: .1, wind: .14, golven: 2, windZ: .8, max: .5, stappen: 9 });
  }
  [.34, .04, -.26].forEach((z, i) => { for (const s of [1, -1]) poot(f, (s > 0 ? 'L' : 'R') + (i + 1), 'lijf', [s * .3, -.1, z], [s * .56, .035, [.36, -.12, -.6][i]], { boven: .24, onder: .3, knik: [s * .9, .7, 0], richting: 1, dik: [.055, .042, .05], mat: donker }); });
  return f.klaar();
}
const KV_STA = { lijf: { p: NUL, r: NUL }, borst: NUL, kop: [0, -.15, 0] };
const keverLoop = q => ({ ...veelpoot(q, 3, { pas: .26, til: .08 }), lijf: { p: [0, .012 * golf(q * 2), 0], r: [.02 * golf(q * 2, .1), 0, .04 * golf(q)] }, borst: [.03 * golf(q * 2, .3), 0, 0], kop: [.06 * golf(q * 2, .3), -.15, 0] });
const keverStoot = q => sleutels(q, [
  [0, KV_STA],
  [.3, { lijf: { p: [0, -.04, -.13], r: [.1, 0, 0] }, borst: [.28, 0, 0], kop: [.15, -.15, 0] }, uit],
  [.5, { lijf: { p: [0, .05, .15], r: [-.14, 0, 0] }, borst: [-.45, 0, 0], kop: [-.3, -.15, 0] }, aan],
  [.7, { lijf: { p: [0, .03, .08], r: [-.06, 0, 0] }, borst: [-.25, 0, 0], kop: [-.15, -.15, 0] }, uit],
  [1, KV_STA]]);

const keverSterf = q => { const w = zacht(klem((q - .15) / .5)), t = tril(q, .62, 1, 5), r = { ...sleutels(q, [      // kiept op zijn rug en trekt de poten in
  [0, KV_STA],
  [.2, { lijf: { p: [0, .03, -.05], r: [-.15, 0, 0] }, borst: [-.3, 0, 0], kop: [-.35, -.15, 0] }, uit],
  [.62, { lijf: { p: NUL, r: NUL }, borst: [.15, 0, 0], kop: [.25, -.15, .15] }, zacht],
  [1, { lijf: { p: NUL, r: NUL }, borst: [.22, 0, 0], kop: [.35, -.15, .2] }]]), wortel: rol(q, { hoek: PI, lijf: .42, dik: .36, van: .15, tot: .62, sprong: .3 }) };
  [.36, -.12, -.6].forEach((z, i) => { for (const s of [1, -1]) r['stap' + (s > 0 ? 'L' : 'R') + (i + 1)] = { doel: [s * (.56 - .3 * w) + .04 * t * (i - 1), .035 + (.06 + .04 * i) * w + .05 * t * s, z + (i - 1) * -.1 * w + .05 * t], knik: [s * (.9 - .5 * w), .7 - 1.5 * w, 0] }; });
  return r; };

/* ================= dw: Dwaallicht ================= */
function bouwLicht() {
  const f = new Figuur(), vuur = lichtgevend(0xa6f7e1, .58, { gloeikleur: 0x3fd8b6 }), diep = lichtgevend(0x5cdcc0, .5, { gloeikleur: 0x1fb898 }), wit = lichtgevend(0xffffff, 1.1, { gloeikleur: 0xdcfff6 }), donker = mat(0x1f6b5e, { ruw: .5 });
  f.bot('lijf', 'wortel', [0, .5, 0]);
  const v = kettingbotten(f, 'vlam', 'lijf', [0, .04, 0], 4, .24, { wijs: 1, rust: [-.1, 0, 0], krul: [-.08, 0] });
  f.ketting('vlam', { schakels: v, wijs: 1, sleep: .1, traag: .05, max: .75, wind: .11, golven: 1, windZ: .9, stijf: [.25, .7, 1.2, 1.6] });
  slang(f, v, { stralen: [.35, .385, .31, .17, .03], mat: vuur, punt: [0, .27, 0], zijden: 22, stappen: 22 });
  f.hang('lijf', bol(.37, vuur, { pos: [0, .03, 0], schaal: [1, .82, 1] }),
    ring(.3, .07, diep, { pos: [0, -.12, 0], rot: [PI / 2, 0, 0] }),                                                 // donkerder zoom onderaan
    langs(kegel(.16, .34, diep, { pos: [0, -.36, -.07] }), [0, -1, -.35]));                                          // staartje
  f.hang(v[0], oog(.088, { wit: 0x1f6b5e, pupil: 0, glim: false, pos: [.14, .2, .335], schaal: [.78, 1.35, .5], rot: [0, .35, 0] }), oog(.088, { wit: 0x1f6b5e, pupil: 0, glim: false, pos: [-.14, .2, .335], schaal: [.78, 1.35, .5], rot: [0, -.35, 0] }),
    bol(.028, wit, { pos: [.115, .245, .385], schaduw: false }), bol(.028, wit, { pos: [-.165, .245, .375], schaduw: false }),
    ring(.1, .024, donker, { pos: [0, .07, .378], rot: [-.1, 0, PI], boog: PI, schaduw: false }),                  // glimlach
    bol(.17, wit, { pos: [0, .0, .25], schaal: [1.1, .8, .62] }));                                                    // lichte buik
  for (const [z, s] of [['L', 1], ['R', -1]]) {      // vlamarmpjes
    const b = kettingbotten(f, 'arm' + z, 'lijf', [s * .27, .3, -.06], 2, .2, { wijs: 1, rust: [-.1, 0, -s * .8], krul: [0, s * .5] });
    f.ketting('arm' + z, { schakels: b, wijs: 1, sleep: .12, max: .7, wind: .2, golven: 1, windZ: .5 });
    slang(f, b, { stralen: [.14, .11, .02], mat: vuur, punt: [0, .2, 0], stappen: 10 });
  }
  const kuif = kettingbotten(f, 'kuif', 'lijf', [0, .46, -.24], 2, .2, { wijs: 1, rust: [-.55, 0, 0], krul: [.25, 0] });      // vlamtong achterop
  f.ketting('kuif', { schakels: kuif, wijs: 1, sleep: .1, max: .7, wind: .18, golven: 1, windZ: .6 });
  slang(f, kuif, { stralen: [.13, .1, .02], mat: diep, punt: [0, .2, 0], stappen: 10 });
  const aura = gloed(0x7dffe2, 1.9, .45, { kern: .05 }), flits = gloed(0xeafff8, 1, 0, { stralen: 6, kern: .25 });
  aura.position.set(0, .28, 0); flits.position.set(0, .3, .3); f.hang('lijf', aura, flits);
  f.regelaar('gloei', .5, w => { aura.scale.setScalar(1.6 + .4 * w); aura.material.uniforms.sterkte.value = .3 + .3 * w; });
  f.regelaar('flits', 0, w => { flits.visible = w > .02; flits.scale.setScalar(.5 + 1.1 * w); flits.material.uniforms.sterkte.value = Math.min(1, w); });
  const vonken = [0, 1, 2].map(i => { const b = bol(.06, wit, { schaduw: false }); f.hang('wortel', b); return b; });
  wolkjes(f, 'rook', 0xc8fff0, { n: 4, plek: [0, .75, 0], maat: .55, hoog: .7, spreid: .32, sterkte: .7 });
  f.regelaar('vonk', .2, w => vonken.forEach((b, i) => { const u = ((w + i / 3) % 1 + 1) % 1, m = (1 - u) * (.4 + .6 * Math.min(1, u * 6)); b.position.set([-.24, .2, -.05][i] * (1 - .4 * u), .75 + [.1, .3, 0][i] + .45 * u, -.3 - .55 * u); b.scale.setScalar(m); b.visible = m > .08; }));
  return f.klaar();
}
const lichtLoop = q => ({ lijf: { p: [0, .05 * golf(q), 0], r: [.14 + .04 * golf(q, .2), -.25, .05 * golf(q)], s: [1 + .035 * golf(q * 2), 1 - .045 * golf(q * 2), 1 + .035 * golf(q * 2)] }, gloei: .5 + .15 * golf(q * 2, .1), vonk: q, flits: 0 });
const L_STA = { lijf: { p: NUL, r: [.14, -.25, 0], s: EEN }, gloei: .5, flits: 0 };
const lichtStoot = q => ({ ...sleutels(q, [
  [0, L_STA],
  [.3, { lijf: { p: [0, -.1, -.12], r: [-.1, -.25, 0], s: [1.16, .76, 1.16] }, gloei: .25, flits: 0 }, uit],
  [.5, { lijf: { p: [0, .1, .28], r: [.55, -.2, 0], s: [.86, 1.28, .86] }, gloei: 1.2, flits: 1 }, aan],
  [.75, { lijf: { p: [0, .04, .1], r: [.3, -.25, 0], s: [1.04, .96, 1.04] }, gloei: .8, flits: .15 }, uit],
  [1, L_STA]]), vonk: .2 + q });

const lichtSterf = q => ({ ...sleutels(q, [      // laait fel op en dooft uit tot een vonk in een sliert rook
  [0, L_STA],
  [.2, { lijf: { p: [0, .1, -.1], r: [-.3, -.25, 0], s: [1.24, 1.18, 1.24] }, gloei: 1.4, flits: 1 }, uit],
  [.5, { lijf: { p: [0, .16, -.04], r: [-.1, -.25, .2], s: [.8, 1.3, .8] }, gloei: 1, flits: .45 }, zacht],
  [.8, { lijf: { p: [0, .4, 0], r: [0, -.25, -.25], s: [.36, .8, .36] }, gloei: .5, flits: .15 }, aan],
  [1, { lijf: { p: [0, .6, 0], r: [0, -.25, 0], s: [.13, .28, .13] }, gloei: .15, flits: 0 }]]), vonk: .2 + q * 1.5, rook: klem((q - .3) / .75) });

/* ================= vl: Rietvleermuis ================= */
function bouwVleermuis() {
  const f = new Figuur(), vacht = stof(0x5b3878), buik = stof(0x7c579c), huid = mat(0x7b4f9c, { ruw: .62 }), vinger = mat(0x47295f, { ruw: .6 }), roze = stof(0xc98ab8), donker = mat(0x2e1a40, { ruw: .6 });
  f.bot('koers', 'wortel', [0, .42, 0], { rust: [0, -.45, 0] });      // een eind naar de camera gedraaid, zodat beide vleugels te zien zijn
  f.bot('lijf', 'koers', [0, 0, 0], { rust: [.55, 0, 0] });           // voorover: zo vliegt hij
  f.bot('kop', 'lijf', [0, .3, .04], { rust: [-.42, 0, 0] });
  f.hang('lijf', bol(.24, vacht, { schaal: [1, 1.25, .9] }), bol(.16, buik, { pos: [0, -.04, .135], schaal: [1, 1.2, .6] }),
    ...[-1.9, -1.1, -.4, .4, 1.1, 1.9].map(h => pluk(.06, .15, buik, { pos: [Math.sin(h) * .19, .2, Math.cos(h) * .17], naar: [Math.sin(h) * .7, -1, Math.cos(h) * .7], plat: .5 })),      // kraag
    ...[1, -1].flatMap(s => [bol(.04, donker, { pos: [s * .08, -.29, .02] }), tand(.022, .08, { mat: donker, pos: [s * .08, -.34, .04], naar: [0, -1, .3] }), tand(.022, .08, { mat: donker, pos: [s * .11, -.335, .02], naar: [s * .3, -1, .1] })]));
  f.hang('kop', bol(.22, vacht, { pos: [0, .08, 0], schaal: [1.05, .95, 1] }), bol(.1, buik, { pos: [0, .02, .16], schaal: [1.15, .8, .8] }), bol(.036, roze, { pos: [0, .06, .245] }),
    bol(.05, donker, { pos: [0, -.025, .2], schaal: [1.3, .5, .6], schaduw: false }), pluk(.05, .12, vacht, { pos: [0, .3, -.02], naar: [0, 1, -.3] }));
  for (const s of [1, -1]) f.hang('kop',
    pluk(.105, .36, vacht, { pos: [s * .15, .37, -.02], naar: [s * .35, 1, -.1], plat: .45 }), pluk(.062, .26, roze, { pos: [s * .15, .355, .022], naar: [s * .35, 1, -.1], plat: .3 }),
    oog(.062, { wit: 0xffe27a, pupil: .5, pos: [s * .1, .14, .165], rot: [0, s * .35, 0] }),
    tand(.024, .075, { pos: [s * .045, -.04, .2] }));
  for (const z of ['L', 'R']) vleugel(f, z, 'koers', [(z === 'L' ? 1 : -1) * .14, .1, .02], { arm: .42, hand: .52, koorde: .52, huid, vinger });
  return f.klaar();
}
const vleermuisLoop = q0 => { const q = q0 + .5; return { ...slag(q, { midden: .38, uitslag: .62, vouw: .42, knik: .08, veeg: .16 }),
  koers: { p: [0, .05 * Math.sin(TAU * (q - .12)), 0], r: [0, 0, .04 * golf(q, .3)] }, lijf: [.07 * Math.cos(TAU * q), 0, 0], kop: [-.06 * Math.cos(TAU * q), .12, 0] }; };      // begint met de vleugels omlaag, zodat de hoogte in het manifest de kop is

const vleermuisSterf = q => sleutels(q, [      // de vleugels klappen dicht, hij tuimelt omlaag en blijft plat liggen (het spel laat hem intussen naar de grond zakken)
  [0, vleermuisLoop(0)],
  [.16, { vleugelL: [0, 0, 1.2], vleugelR: [0, 0, -1.2], vleugeltipL: [0, 0, .5], vleugeltipR: [0, 0, -.5], koers: { p: [0, .12, -.1], r: [-.5, 0, .2] }, lijf: [-.3, 0, 0], kop: [-.5, .12, 0] }, uit],
  [.46, { vleugelL: [0, .3, 1.35], vleugelR: [0, -.3, -.9], vleugeltipL: [0, 0, .9], vleugeltipR: [0, 0, -.2], koers: { p: [0, -.02, 0], r: [1.5, .8, 1.2] }, lijf: NUL, kop: [.3, .12, 0] }, recht],
  [.72, { vleugelL: [0, 0, .2], vleugelR: [0, 0, -.12], vleugeltipL: [0, 0, -.1], vleugeltipR: [0, 0, .15], koers: { p: [0, -.25, 0], r: [.9, .5, .15] }, lijf: [.25, 0, 0], kop: [.5, .3, 0] }, aan],
  [.84, { vleugelL: [0, .05, .1], vleugelR: [0, -.05, -.02], vleugeltipL: [0, 0, -.2], vleugeltipR: [0, 0, .25], koers: { p: [0, -.2, 0], r: [.95, .5, .1] }, lijf: [.3, 0, 0], kop: [.55, .35, 0] }, uit],
  [1, { vleugelL: [0, .1, -.04], vleugelR: [0, -.1, .1], vleugeltipL: [0, 0, -.28], vleugeltipR: [0, 0, .32], koers: { p: [0, -.26, 0], r: [1.0, .5, .1] }, lijf: [.3, 0, 0], kop: [.6, .4, 0] }]]);

/* ================= tr: Moerastrol ================= */
function bouwTrol() {
  const huid = stof(0x86aa72, { ruw: .78 }), huidL = stof(0x9cbf86, { ruw: .78 }), huidD = stof(0x638556, { ruw: .8 }), buik = stof(0xb8d4a0, { ruw: .8 }), mos = stof(0x3f7a3a), mosL = stof(0x5c9a4c),
    lap = leer(0x6b4526, { ruw: .75, dubbel: true }), band = leer(0x4a321c, { ruw: .7 }), ijzer = metaal(0xc9ced6), nagel = mat(0xe9e2c8, { ruw: .5 }), inkt = mat(0x2c3a2a, { ruw: .8 });
  const P = { heup: .6, spoor: .3, boven: .27, onder: .27, enkel: .07, romp: .74, schouder: .64, schouderH: .76, arm: .48, pols: .44, kop: .42 };
  const f = mens({ maat: P, zonder: ['romp', 'bekken', 'armen', 'handen', 'benen', 'voeten', 'hoofd'] }), c = f.kop.c;
  f.hang('romp', draai([[.34, -.1], [.58, 0], [.68, .2], [.72, .42], [.7, .62], [.56, .8], [.3, .9], [.05, .93]], huid, { schaal: [1, 1, .8] }),
    bol(.44, buik, { pos: [0, .27, .26], schaal: [1.05, .95, .75] }), bol(.035, huidD, { pos: [0, .1, .585], schaduw: false }),
    groep({ pos: [0, .74, -.3] }, bol(.3, mos, { schaal: [1.5, .5, .9] }), bol(.12, mosL, { pos: [-.22, .08, .05] }), bol(.1, mosL, { pos: [.2, .1, 0] }), bol(.09, mos, { pos: [0, .13, .1] })));
  f.hang('heup', bol(.52, huid, { pos: [0, .02, 0], schaal: [1.12, .6, .86] }),
    draai([[.63, -.3], [.63, -.12], [.6, .04], [.55, .13]], lap, { schaal: [1, 1, .84] }),
    groep({ schaal: [1, 1, .84] }, ...Array.from({ length: 12 }, (_, i) => groep({ rot: [0, i * TAU / 12, 0] }, pluk(.15, .22, lap, { pos: [0, -.38, .625], naar: [0, -1, 0], plat: .25 })))),      // gekartelde zoom
    ring(.6, .062, band, { pos: [0, .1, 0], rot: [PI / 2, 0, 0], schaal: [1, .84, 1] }),
    cilinder(.12, .12, .06, ijzer, { pos: [0, .1, .53], rot: [PI / 2, 0, 0] }), bol(.05, band, { pos: [0, .1, .565] }));
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    f.hang('been' + z, capsule(.2, P.boven, huid, { pos: [0, -P.boven / 2, 0] }));
    f.hang('knie' + z, capsule(.175, P.onder - .04, huidD, { pos: [0, -(P.onder - .04) / 2, 0] }));
    f.hang('voet' + z, doos(.36, .17, .5, huidD, { rond: .08, pos: [0, .015, .09] }),
      ...[-.115, 0, .115].flatMap(x => [bol(.078, huid, { pos: [x, -.015, .345], schaal: [1, .8, 1.1] }), bol(.04, nagel, { pos: [x, .0, .415], schaal: [1, .7, .8] })]));
    f.hang('arm' + z, capsule(.19, P.arm, huid, { pos: [0, -P.arm / 2, 0] }), bol(.255, huid, { pos: [0, .02, 0] }),
      groep({ pos: [s * .04, .2, -.02] }, bol(.2, mos, { schaal: [1.25, .55, 1.25] }), bol(.09, mosL, { pos: [s * .1, .07, .08] }), bol(.08, mosL, { pos: [-s * .08, .09, -.08] }), bol(.07, mos, { pos: [0, .1, .13] })));
    f.hang('elleboog' + z, cilinder(.165, .2, P.pols, huid, { pos: [0, -P.pols / 2, 0] }), bol(.17, huid, {}), cilinder(.218, .218, .1, band, { pos: [0, -P.pols + .12, 0] }),
      ...[0, 1, 2].map(i => tand(.03, .08, { mat: ijzer, pos: [Math.sin(i * 2.1 - s) * .22, -P.pols + .12, Math.cos(i * 2.1 - s) * .22], naar: [Math.sin(i * 2.1 - s), 0, Math.cos(i * 2.1 - s)] })));
    f.hang('hand' + z, bol(.23, huidL, { pos: [0, -.06, 0], schaal: [.95, 1, 1.05] }));
    f.hang('hoofd',
      pluk(.16, .52, huidL, { pos: [s * .62, c[1] + .1, -.04], naar: [s, .42, -.22], plat: .34 }), pluk(.09, .34, stof(0x8a6a5a), { pos: [s * .58, c[1] + .09, 0], naar: [s, .42, -.22], plat: .3 }),      // oren
      oog(.072, { wit: 0xffd24a, gloei: .45, pupil: .46, pos: [s * .175, c[1] + .075, c[2] + .385], rot: [0, s * .3, 0], schaal: [1, .85, .6] }),
      tand(.07, .25, { pos: [s * .23, c[1] - .03, c[2] + .41], naar: [s * .1, 1, .1] }));
  }
  f.hang('hoofd', bol(.42, huidL, { pos: c, schaal: [1.08, .9, 1] }),
    bol(.34, huid, { pos: [0, c[1] - .2, c[2] + .14], schaal: [1.16, .62, 1] }),                                                               // zware onderkaak
    buis([[-.36, c[1] - .13, .3], [-.2, c[1] - .14, .42], [0, c[1] - .15, .47], [.2, c[1] - .14, .42], [.36, c[1] - .13, .3]], .03, inkt, { schaduw: false }),
    bol(.115, huidD, { pos: [0, c[1] + .03, c[2] + .41], schaal: [1.3, .9, 1] }),
    bol(.03, inkt, { pos: [.05, c[1] + .01, c[2] + .515], schaduw: false }), bol(.03, inkt, { pos: [-.05, c[1] + .01, c[2] + .515], schaduw: false }),
    buis([[-.38, c[1] + .22, .24], [-.18, c[1] + .14, .4], [0, c[1] + .17, .44], [.18, c[1] + .14, .4], [.38, c[1] + .22, .24]], .055, huidD),      // wenkbrauwboog
    groep({ pos: [.04, c[1] + .36, -.1] }, bol(.15, mos, { schaal: [1.4, .5, 1.1] }), bol(.07, mosL, { pos: [-.1, .05, .05] }), bol(.06, mosL, { pos: [.09, .06, -.02] })),
    bol(.04, huidD, { pos: [-.3, c[1] + .27, .2] }), bol(.035, huidD, { pos: [-.4, c[1] - .02, .16] }));
  f.hang('greepR', knots({ lengte: .98, dik: .26, punten: 6 }));
  f.klaar();
  spoor(f, 'veeg', trolSlag, 'greepR', [0, .45, 0], [0, 1.22, 0], .27, .5, { kleur: 0xfff4d6, dekking: .85, staart: .17 });
  return f;
}
const T_KNIK = [-1, -.4, -.6];
const T_STA = { heup: { p: [0, -.05, 0], r: [.06, -.3, 0] }, romp: [.08, -.1, 0], hoofd: { r: [-.12, .05, 0], p: [0, 0, .12] }, stapL: [.05, 0, .16, 0, .2], stapR: [-.06, 0, -.12, 0, -.45],
  grijpR: { doel: [-.92, 1.02, .2], wijs: [-.15, .9, -.4], knik: T_KNIK }, armL: [.12, .22, 0], elleboogL: .4 };
const trolLoop = q => { const b = loopbenen(q, { pas: .46, til: .2, wip: .075, leun: .09, draai: .2, heupzwaai: .09, spoor: .05, zak: .05 });
  return { ...b, heup: plus(b.heup, { r: [0, -.25, 0] }), romp: plus(b.romp, [.07, 0, .05 * golf(q)]), hoofd: { r: plus(b.hoofd, [-.1, 0, 0]), p: [0, 0, .12] },
    grijpR: { doel: [-.92 + .03 * golf(q), 1.04 + .05 * golf(q * 2, .15), .2 - .08 * Math.cos(TAU * q)], wijs: [-.15, .9, -.4 - .12 * Math.cos(TAU * q)], knik: T_KNIK },
    armL: [.45 * Math.cos(TAU * q), .22, 0], elleboogL: .4 + .15 * Math.cos(TAU * q) }; };
function trolSlag(q) { return { ...sleutels(q, [
  [0, T_STA],
  [.25, { heup: { p: [0, -.04, -.08], r: [-.06, -.55, 0] }, romp: [-.18, -.35, 0], hoofd: { r: [.1, .4, 0], p: [0, 0, .08] }, stapL: [.05, 0, .14, 0, .2], stapR: [-.06, 0, -.12, 0, -.45],
    grijpR: { doel: [-.7, 2.02, -.36], wijs: [-.15, .75, -.6], knik: [-1, .3, -.3] }, armL: [.5, .35, 0], elleboogL: .7 }, uit],
  [.36, { heup: { p: [0, -.06, .02], r: [.06, -.2, 0] }, romp: [.08, 0, 0], hoofd: { r: [0, 0, 0], p: [0, 0, .12] }, stapL: [.05, .08, .26, -.2, .15], stapR: [-.06, 0, -.12, 0, -.45],
    grijpR: { doel: [-.95, 1.92, .22], wijs: [-.4, .78, .48], knik: [-1, -.2, -.5] }, armL: [.2, .3, 0], elleboogL: .6 }, aan],
  [.444, { heup: { p: [0, -.13, .1], r: [.2, -.1, 0] }, romp: [.36, .08, 0], hoofd: { r: [-.25, 0, 0], p: [0, 0, .14] }, stapL: [.05, 0, .34, 0, .15], stapR: [-.06, 0, -.12, .15, -.45],
    grijpR: { doel: [-.52, 1.05, .72], wijs: [.25, -.35, .9], knik: [-1, -.3, -.2] }, armL: [-.4, .35, 0], elleboogL: .5 }, recht],
  [.6, { heup: { p: [0, -.15, .11], r: [.22, -.05, 0] }, romp: [.38, .14, 0], hoofd: { r: [-.25, -.05, 0], p: [0, 0, .14] }, stapL: [.05, 0, .34, 0, .15], stapR: [-.06, 0, -.12, .15, -.45],
    grijpR: { doel: [-.48, .92, .72], wijs: [.3, -.45, .84], knik: [-1, -.3, -.2] }, armL: [-.45, .35, 0], elleboogL: .5 }, uit],
  [.82, { heup: { p: [0, -.08, .04], r: [.14, -.2, 0] }, romp: [.2, -.04, 0], hoofd: { r: [-.15, .05, 0], p: [0, 0, .12] }, stapL: [.05, 0, .22, 0, .18], stapR: [-.06, 0, -.12, 0, -.45],
    grijpR: { doel: [-.8, 1.0, .46], wijs: [-.05, .75, .5], knik: T_KNIK }, armL: [0, .26, 0], elleboogL: .45 }, zacht],
  [1, T_STA]]), veeg: q }; }

const trolSterf = q => ({ ...sleutels(q, [      // wankelt, zakt door de knieen en gaat als een boom achterover
  [0, T_STA],
  [.14, { heup: { p: [0, -.02, -.1], r: [-.2, -.35, 0] }, romp: [-.3, -.2, 0], hoofd: { r: [-.4, .3, 0], p: [0, 0, .1] }, stapL: [.05, 0, .16, 0, .2], stapR: [-.06, 0, -.12, 0, -.45],
    grijpR: { doel: [-.95, 1.5, -.2], wijs: [-.3, .8, -.5], knik: T_KNIK }, armL: [-.5, .7, 0], elleboogL: .3 }, uit],
  [.38, { heup: { p: [0, -.2, .08], r: [.26, -.2, .08] }, romp: [.3, 0, .1], hoofd: { r: [.35, 0, .2], p: [0, 0, .12] }, stapL: [.05, 0, .22, 0, .2], stapR: [-.06, 0, -.1, .2, -.45],
    armR: [.3, .35, 0], elleboogR: .5, armL: [.4, .4, 0], elleboogL: .5 }, zacht],
  [.56, { heup: { p: [0, -.1, 0], r: [0, -.25, 0] }, romp: [-.1, 0, 0], hoofd: { r: [-.2, .1, 0], p: [0, 0, .1] }, stapL: [.07, .1, .28, 0, .2], stapR: [-.08, 0, -.02, 0, -.45],
    armR: [.9, .9, 0], elleboogR: .3, armL: [.9, .9, 0], elleboogL: .3 }, zacht],
  [.76, { heup: { p: [0, 0, 0], r: [0, -.25, 0] }, romp: [.05, 0, 0], hoofd: { r: [.3, -.2, .1], p: [0, 0, .1] }, stapL: [.1, .16, .3, 0, .2], stapR: [-.1, .04, .1, 0, -.45],
    armR: [.3, 1.2, 0], elleboogR: .5, armL: [.5, 1.2, 0], elleboogL: .3 }, aan],
  [1, { heup: { p: [0, 0, 0], r: [0, -.25, 0] }, romp: [.08, 0, 0], hoofd: { r: [.42, -.3, .15], p: [0, 0, .1] }, stapL: [.1, .12, .32, 0, .2], stapR: [-.1, 0, .14, 0, -.45],
    armR: [.2, 1.3, 0], elleboogR: .6, armL: [.4, 1.25, 0], elleboogL: .35 }]]),
  wortel: omval(q, { naar: 'achter', draai: -.5, van: .42, tot: .74, dik: .36, schok: 0, stuit: .06, schuif: [0, 0, .6] }) });

/* ================= wo: IJswolf ================= */
function bouwWolf() {
  const f = new Figuur(), vacht = stof(0xd2e1ef), licht = stof(0xf8fcff), grijs = stof(0xa9c3da), ijs = mat(0x86c8f2, { ruw: .1, spiegel: 1.3, metaal: .15 }), ijsL = mat(0xd4efff, { ruw: .1, spiegel: 1.3 }), donker = mat(0x2a3a4a, { ruw: .5 });
  f.bot('lijf', 'wortel', [0, .64, 0]);
  f.bot('borst', 'lijf', [0, .02, .3]);
  f.bot('nek', 'borst', [0, .13, .16]);
  f.bot('kop', 'nek', [0, .17, .15]);
  f.bot('kaak', 'kop', [0, -.07, .1]);
  f.hang('lijf', capsule(.235, .4, vacht, { rot: [PI / 2, 0, 0], pos: [0, 0, -.04] }), bol(.265, vacht, { pos: [0, .0, -.3], schaal: [1, 1, 1.05] }),
    bol(.2, licht, { pos: [0, -.1, -.02], schaal: [.9, .7, 1.7] }),                                                                            // buik
    ...[[.14, .3, .09, .36], [-.06, .27, .075, .3], [-.26, .28, .065, .26]].map(([z, y, r, h]) => pluk(r, h, ijs, { pos: [0, y, z], naar: [0, 1, -.45], zijden: 5, plat: .8 })),      // ijskristallen op de rug
    pluk(.045, .2, ijsL, { pos: [-.1, .24, .04], naar: [-.5, 1, -.4], zijden: 5, plat: .8 }), pluk(.045, .18, ijsL, { pos: [.1, .24, -.14], naar: [.5, 1, -.4], zijden: 5, plat: .8 }),
    ...[-1, 1].flatMap(s => [pluk(.07, .2, vacht, { pos: [s * .2, -.02, -.44], naar: [s * .4, -.2, -1] }), pluk(.06, .16, licht, { pos: [s * .12, -.2, -.1], naar: [s * .2, -1, -.4] })]));
  f.hang('borst', bol(.3, vacht, { pos: [0, 0, .02], schaal: [1, 1.05, 1] }), bol(.2, licht, { pos: [0, -.08, .2], schaal: [1, 1.1, .8] }),
    ...[-2.2, -1.4, -.6, .6, 1.4, 2.2].map(h => pluk(.085, .26, licht, { pos: [Math.sin(h) * .22, .08 - .1 * Math.cos(h), .14 + Math.cos(h) * .12], naar: [Math.sin(h), -.25 - .5 * Math.cos(h), -.55] })));      // kraag
  f.hang('nek', capsule(.17, .2, vacht, { pos: [0, .07, .06], rot: [.75, 0, 0] }), pluk(.07, .2, grijs, { pos: [0, .2, -.06], naar: [0, .6, -1] }));
  f.hang('kop', bol(.2, vacht, { pos: [0, .02, .02], schaal: [1, .95, 1.05] }),
    capsule(.088, .25, vacht, { pos: [0, -.035, .3], rot: [PI / 2, 0, 0] }), bol(.07, licht, { pos: [0, .0, .34], schaal: [1, .6, 1.6] }),       // snuit
    bol(.05, donker, { pos: [0, -.01, .52] }), bol(.065, grijs, { pos: [0, .048, .23], schaal: [.9, .5, 1.9] }),
    pluk(.05, .12, grijs, { pos: [0, .2, -.04], naar: [0, 1, -.5] }));
  for (const s of [1, -1]) f.hang('kop',
    pluk(.095, .32, vacht, { pos: [s * .125, .27, -.05], naar: [s * .25, 1, -.15], plat: .5 }), pluk(.055, .22, grijs, { pos: [s * .125, .255, -.018], naar: [s * .25, 1, -.15], plat: .35 }),      // oren
    pluk(.07, .2, licht, { pos: [s * .19, -.05, -.02], naar: [s * .8, -.3, -.6] }),                                                             // wangvacht
    oog(.056, { wit: 0x6fd0ff, gloei: .9, iris: 0x1d4a7a, pupil: .42, pos: [s * .128, .08, .16], rot: [0, s * .5, 0] }),
    pluk(.03, .12, grijs, { pos: [s * .125, .155, .15], naar: [s, .4, -.35], plat: .7 }),                                                        // boze wenkbrauw
    tand(.026, .09, { pos: [s * .055, -.12, .43] }), tand(.02, .06, { pos: [s * .07, -.11, .33] }));
  f.hang('kaak', capsule(.062, .23, grijs, { pos: [0, -.02, .16], rot: [PI / 2, 0, 0] }), bol(.05, mat(0xa84a5a, { ruw: .5 }), { pos: [0, .02, .15], schaal: [1, .4, 2.3] }),
    tand(.02, .06, { pos: [.05, .05, .29], naar: [0, 1, 0] }), tand(.02, .06, { pos: [-.05, .05, .29], naar: [0, 1, 0] }));
  for (const [n, x, z] of [['VL', .17, .32], ['VR', -.17, .32], ['AL', .17, -.3], ['AR', -.17, -.3]])
    poot(f, n, 'lijf', [x, z > 0 ? -.08 : -.06, z], [x * 1.08, .045, z > 0 ? .36 : -.38], { boven: .28, onder: .28, knik: [0, 0, z > 0 ? -1 : 1], dik: [.095, .062, .082], mat: vacht, matOnder: grijs, matTeen: licht, dij: z < 0 ? .15 : .12 });
  staart(f, 'staart', 'lijf', [0, .08, -.5], { n: 4, lengte: .19, stralen: [.09, .15, .155, .11, .03], mat: licht, rust: [-1.95, 0, 0], krul: [.22, 0], sleep: .05, wind: .13, golven: 1, windZ: 1.2, max: .5 });
  const wolkjes = [0, 1].map(() => { const g = gloed(0xeaf6ff, .3, .5, { kern: 0 }); f.hang('kop', g); return g; });      // bevroren adem
  f.regelaar('adem', -1, w => wolkjes.forEach((g, i) => { const u = ((w + i / 2) % 1 + 1) % 1; g.visible = w >= 0; g.position.set(0, -.04 + .1 * u, .6 + .34 * u); g.scale.setScalar(.16 + .3 * u); g.material.uniforms.sterkte.value = .55 * (1 - u); }));
  return f.klaar();
}
const W_STA = { lijf: { p: [0, -.03, 0], r: NUL }, borst: NUL, nek: NUL, kop: [0, -.3, 0], kaak: [.12, 0, 0] };
const wolfLoop = q => ({ ...draf(q, { pas: .5, til: .17, steun: .44 }), lijf: { p: [0, -.05 + .035 * golf(q * 2, .12), 0], r: [.06 * golf(q * 2), 0, .035 * golf(q)] }, borst: [.04 * golf(q * 2, .2), 0, 0],
  nek: [.07 * golf(q * 2, .3), 0, 0], kop: [-.04 * golf(q * 2, .3), -.3, 0], kaak: [.2 + .08 * golf(q * 2), 0, 0], adem: q });
const wolfBeet = q => ({ ...sleutels(q, [
  [0, W_STA],
  [.28, { lijf: { p: [0, -.11, -.14], r: [-.12, 0, 0] }, borst: [-.1, 0, 0], nek: [-.3, 0, 0], kop: [-.2, -.35, 0], kaak: [.85, 0, 0] }, uit],
  [.5, { lijf: { p: [0, -.04, .22], r: [.1, 0, 0] }, borst: [.08, 0, 0], nek: [.4, 0, 0], kop: [.05, -.2, 0], kaak: [.05, 0, 0], stapVL: [0, 0, .12], stapVR: [0, 0, .12] }, aan],
  [.72, { lijf: { p: [0, -.04, .1], r: [.04, 0, 0] }, borst: NUL, nek: [.15, 0, 0], kop: [0, -.3, 0], kaak: [.3, 0, 0], stapVL: [0, 0, .12], stapVR: [0, 0, .12] }, uit],
  [1, W_STA]]), adem: -1 });

const wolfSterf = q => { const t = .04 * tril(q, .66, 1, 5); return { ...sleutels(q, [      // jankt, zakt door zijn poten en valt op zijn zij
  [0, W_STA],
  [.2, { lijf: { p: [0, -.02, -.08], r: [-.2, 0, 0] }, borst: [-.15, 0, 0], nek: [-.5, 0, 0], kop: [-.45, -.3, 0], kaak: [.9, 0, 0] }, uit],
  [.45, { lijf: { p: [0, -.16, 0], r: [.06, 0, .1] }, borst: [.1, 0, 0], nek: [.1, 0, 0], kop: [.1, -.3, .2], kaak: [.5, 0, 0], stapVL: [0, 0, .1], stapAR: [0, 0, -.1] }, zacht],
  [.68, { lijf: { p: [0, -.1, 0], r: [0, 0, 0] }, borst: [.1, 0, 0], nek: [.5, 0, 0], kop: [.4, -.2, .35], kaak: [.3, 0, 0], stapVL: [0, .12, .16], stapVR: [0, .06, .2], stapAL: [0, .1, -.12], stapAR: [0, .05, -.2] }, aan],
  [1, { lijf: { p: [0, -.1, 0], r: [0, 0, 0] }, borst: [.12, 0, 0], nek: [.6, 0, 0], kop: [.5, -.2, .4], kaak: [.2, 0, 0], stapVL: [0, .14, .2], stapVR: [0, .08, .24], stapAL: [0, .12, -.14], stapAR: [0, .06, -.24] }]]),
  wortel: rol(q, { hoek: 1.42, lijf: .62, dik: .26, van: .4, tot: .68, sprong: 0, schok: 0 }), adem: -1, ...(q > .68 ? { stapVR: [0, .08 + t, .24], stapAL: [0, .12 - t, -.14] } : {}) }; };

export default [
  { id: 'vij-k', cel: 128, zoom: 1.12, anker: [.5, .75], veld: { hoogte: 14.4, kruin: 1 }, bouw: bouwKruiper, anim: {
    loop: { beelden: 8, fps: 12, lus: true, pose: kruipLoop, snelheid: [0, 0, .8] },
    aanval: { beelden: 8, fps: 12, raak: .5, pose: totRust(kruipBeet, 8, .5) },
    sterf: { beelden: 8, fps: 10, raak: .75, pose: kruipSterf } } },
  { id: 'vij-r', cel: 128, zoom: 1.4, anker: [.5, .75], veld: { hoogte: 17.8, kruin: 1 }, bouw: bouwRat, anim: {
    loop: { beelden: 8, fps: 30, lus: true, pose: ratLoop, snelheid: [0, 0, 2.5] },
    aanval: { beelden: 8, fps: 14, raak: .5, pose: totRust(ratBeet, 8, .5) },
    sterf: { beelden: 8, fps: 12, raak: .625, pose: ratSterf } } },
  { id: 'vij-v', cel: 128, zoom: 1.22, anker: [.5, .78125], veld: { hoogte: 18.7, kruin: 1 }, bouw: bouwKnecht, anim: {
    loop: { beelden: 8, fps: 14, lus: true, pose: knechtLoop },
    aanval: { beelden: 9, fps: 12, raak: 4 / 9, pose: totRust(knechtSlag, 9, 4 / 9) },
    sterf: { beelden: 8, fps: 10, raak: .625, pose: knechtSterf } } },
  { id: 'vij-kev', cel: 160, zoom: .92, veld: { hoogte: 16.1, kruin: 1 }, bouw: bouwKever, anim: {
    loop: { beelden: 8, fps: 22, lus: true, pose: keverLoop, snelheid: [0, 0, 1.2] },
    aanval: { beelden: 8, fps: 12, raak: .5, pose: totRust(keverStoot, 8, .5) },
    sterf: { beelden: 8, fps: 10, raak: .625, pose: keverSterf } } },
  { id: 'vij-dw', cel: 128, zoom: 1.35, veld: { hoogte: 18.7, kruin: 1 }, bouw: bouwLicht, anim: {
    loop: { beelden: 8, fps: 10, lus: true, pose: lichtLoop, snelheid: [0, 0, 1.4] },
    aanval: { beelden: 8, fps: 12, raak: .5, pose: totRust(lichtStoot, 8, .5) },
    sterf: { beelden: 7, fps: 10, raak: 5 / 7, pose: lichtSterf } } },
  { id: 'vij-vl', cel: 128, zoom: 1.5, anker: [.5, .75], veld: { hoogte: 19.5, kruin: 1 }, bouw: bouwVleermuis, anim: {
    loop: { beelden: 8, fps: 20, lus: true, pose: vleermuisLoop },
    sterf: { beelden: 8, fps: 12, raak: .75, pose: vleermuisSterf } } },
  { id: 'vij-tr', cel: 192, zoom: .95, anker: [.5, .8125], veld: { hoogte: 25, kruin: 1 }, bouw: bouwTrol, anim: {
    loop: { beelden: 10, fps: 10, lus: true, pose: trolLoop },
    aanval: { beelden: 9, fps: 10, raak: 4 / 9, pose: totRust(trolSlag, 9, 4 / 9) },
    sterf: { beelden: 10, fps: 10, raak: .7, pose: trolSterf } } },
  { id: 'vij-wo', cel: 128, zoom: 1.3, anker: [.5, .78125], veld: { hoogte: 18.2, kruin: 1 }, bouw: bouwWolf, anim: {
    loop: { beelden: 8, fps: 24, lus: true, pose: wolfLoop, snelheid: [0, 0, 3] },
    aanval: { beelden: 8, fps: 13, raak: .5, pose: totRust(wolfBeet, 8, .5) },
    sterf: { beelden: 8, fps: 11, raak: .625, pose: wolfSterf } } }
];
