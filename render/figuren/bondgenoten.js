/* Dijkwacht: de bondgenoten die de speler oproept. Eigen ontwerp.
   bond-wolf, bond-ever, bond-beer, bond-ijsgolem, bond-storm, bond-vuurgeest, bond-reus, bond-draak (vlieger), bond-valk (vlieger).
   Herkenbaar als vriend: warme of heldere kleuren en altijd een blauw met oranje accent.
   Animaties: loop (lus, 8 beelden), aanval (een keer, beeld 0 en het laatste beeld zijn de vechthouding), rust (lus, 4 beelden; niet bij vliegers). */
import { Figuur, bol, capsule, doos, cilinder, kegel, ring, draai, buis, pers, groep, gloed, spoor, slang, kettingbotten, stof, leer, metaal, glans, lichtgevend, mat, TAU } from '../lib/figuur.js';
import { mens } from '../lib/mens.js';
import { sleutels, plus, loopbenen, golf, puls, klem, uit, aan, recht, zacht } from '../lib/animatie.js';
import { oog, tand, pluk, langs, stok, poot, staart, vleugel, draf, slag, totRust } from '../lib/wezen.js';
import { hoorn, wolk, kristal, lichtpunt, zweefdeeltjes, willekeur } from '../lib/bazen-delen.js';
import { vlam } from '../lib/wezen2.js';
import { BLAUW, BLAUWD, ORANJE, RUNE, vlakmat, rots, steen, rune, mosplak, graspol, bloem, klimop, rugdoek, band, halsdoek, veervleugel, bliksem, vuurstoot, klapring, totem, vaandel, takkenkrans } from '../lib/bond-delen.js';

const PI = Math.PI, NUL = [0, 0, 0], ZIJ = [['L', 1], ['R', -1]], POTEN = [['VL', 1, 1], ['VR', -1, 1], ['AL', 1, -1], ['AR', -1, -1]];
const inkt = mat(0x1b2440, { ruw: .5 }), GOUD = metaal(0xffc83a, { ruw: .35 }), OR = leer(ORANJE, { ruw: .5 }), BL = leer(BLAUW, { ruw: .55 });
/** vriendelijk dierenoog met wit randje, warme iris en grote pupil */
const dieroog = (r, iris, pos, draai, o = {}) => groep({ pos, rot: [o.op ?? 0, draai, 0] }, bol(r, glans(iris, { ruw: .25 }), { schaduw: false }), bol(r * .6, inkt, { pos: [r * .05, -r * .02, r * .66], schaal: [1, 1.12, .62], schaduw: false }), bol(r * .27, lichtgevend(0xffffff, 1), { pos: [-r * .22, r * .36, r * 1.0], schaduw: false }));

/* ================= wolf ================= */
function bouwWolf() {
  const f = new Figuur(), vacht = stof(0xa08462), rug = stof(0x6a523c), licht = stof(0xf0e0bd), roze = mat(0xd9737a, { ruw: .5 });
  f.bot('lijf', 'wortel', [0, .6, 0]); f.bot('borst', 'lijf', [0, .04, .3]); f.bot('nek', 'borst', [0, .15, .13]); f.bot('kop', 'nek', [0, .17, .15]); f.bot('kaak', 'kop', [0, -.085, .12]);
  f.hang('lijf', capsule(.24, .4, vacht, { rot: [PI / 2, 0, 0], pos: [0, 0, -.04] }), bol(.27, vacht, { pos: [0, 0, -.32], schaal: [1, 1, 1.02] }), bol(.21, licht, { pos: [0, -.1, -.02], schaal: [.9, .7, 1.7] }),
    bol(.2, rug, { pos: [0, .12, -.36], schaal: [.85, .8, 1.35] }), ...[-.3, -.42, -.52].map((z, i) => pluk(.07, .2, rug, { pos: [0, .27 - .05 * i, z], naar: [0, .7, -1] })),
    rugdoek(.262, .36, 2.5, { pos: [0, .005, -.03], voor: 1.05 }), band(.262, .07, { pos: [0, -.01, -.03], mat: leer(BLAUWD), rand: false }),
    groep({ pos: [-.255, .06, -.03], rot: [0, -PI / 2, 0] }, cilinder(.075, .075, .035, GOUD, { rot: [PI / 2, 0, 0], zijden: 16 }), bol(.045, OR, { pos: [0, 0, .02] })),
    ...[-1, 1].map(s => pluk(.08, .22, vacht, { pos: [s * .2, -.04, -.46], naar: [s * .4, -.3, -1] })));
  f.hang('borst', bol(.3, vacht, { pos: [0, 0, .02], schaal: [1, 1.05, 1] }), bol(.21, licht, { pos: [0, -.09, .19], schaal: [1, 1.1, .8] }),
    groep({ pos: [0, .04, .07], rot: [-.75, 0, 0] }, ring(.31, .042, BL, { schaal: [1, 1, 1.6] }), cilinder(.085, .085, .06, GOUD, { pos: [0, -.315, 0], rot: [0, 0, 0], zijden: 16 }), bol(.055, OR, { pos: [0, -.34, .0] })),
    ...[-2.3, -1.6, 1.6, 2.3, PI].map(h => pluk(.11, .3, rug, { pos: [Math.sin(h) * .2, .1 - .14 * Math.cos(h), .12 + .06 * Math.cos(h)], naar: [Math.sin(h) * .8, -.1 - .5 * Math.cos(h), -.75] })));
  f.hang('nek', capsule(.18, .2, vacht, { pos: [0, .07, .05], rot: [.75, 0, 0] }), pluk(.1, .28, rug, { pos: [0, .2, -.06], naar: [0, .7, -1] }), pluk(.08, .22, rug, { pos: [0, .28, .02], naar: [0, 1, -.8] }));
  f.hang('kop', bol(.235, vacht, { pos: [0, .03, .02], schaal: [1.04, .95, 1.03] }), bol(.17, rug, { pos: [0, .1, -.03], schaal: [.9, .8, 1] }),
    capsule(.092, .22, licht, { pos: [0, -.045, .28], rot: [PI / 2, 0, 0] }), bol(.07, rug, { pos: [0, .035, .24], schaal: [.85, .5, 1.8] }), bol(.056, inkt, { pos: [0, -.005, .48] }));
  for (const [, s] of ZIJ) f.hang('kop', pluk(.115, .34, rug, { pos: [s * .14, .3, -.05], naar: [s * .3, 1, -.15], plat: .5 }), pluk(.065, .22, licht, { pos: [s * .14, .28, -.01], naar: [s * .3, 1, -.15], plat: .35 }),
    pluk(.09, .24, licht, { pos: [s * .19, -.06, -.02], naar: [s * .8, -.35, -.6] }), dieroog(.072, 0xffb52e, [s * .14, .09, .175], s * .5), tand(.025, .08, { pos: [s * .06, -.125, .4] }));
  f.hang('kaak', capsule(.062, .2, licht, { pos: [0, -.02, .13], rot: [PI / 2, 0, 0] }), bol(.05, roze, { pos: [0, .022, .14], schaal: [1, .4, 2.3] }));
  for (const [n, s, z] of POTEN) poot(f, n, 'lijf', [s * .17, z > 0 ? -.07 : -.05, z * .31], [s * .185, .045, z > 0 ? .36 : -.38], { boven: .27, onder: .27, knik: [0, 0, -z], dik: [.1, .068, .092], mat: vacht, matOnder: vacht, matTeen: licht, dij: z < 0 ? .16 : .13 });
  staart(f, 'staart', 'lijf', [0, .08, -.52], { n: 4, lengte: .17, stralen: [.08, .13, .135, .1, .03], mat: rug, rust: [-1.75, 0, 0], krul: [.24, 0], sleep: .05, wind: .16, golven: 1, windZ: 1.3, max: .5 });
  return f.klaar();
}
const W_STA = { lijf: { p: [0, -.04, 0], r: NUL }, borst: NUL, nek: NUL, kop: [0, -.32, 0], kaak: [.14, 0, 0] };
const wolfLoop = q => ({ ...draf(q, { pas: .54, til: .19, steun: .42 }), lijf: { p: [0, -.04 + .045 * golf(q * 2, .12), 0], r: [.075 * golf(q * 2), 0, .035 * golf(q)] }, borst: [.05 * golf(q * 2, .2), 0, 0], nek: [.1 + .08 * golf(q * 2, .3), 0, 0], kop: [-.1 - .05 * golf(q * 2, .3), -.32, 0], kaak: [.26 + .1 * golf(q * 2), 0, 0] });
const wolfRust = q => plus(W_STA, { lijf: { p: [0, -.01 * golf(q), 0], r: NUL }, borst: [-.03 * golf(q), 0, 0], kop: [.04 * golf(q, -.1), 0, 0], kaak: [.05 * golf(q), 0, 0] });
const wolfBeet = q => sleutels(q, [[0, W_STA],
  [.26, { lijf: { p: [0, -.13, -.2], r: [-.14, 0, 0] }, borst: [-.1, 0, 0], nek: [-.35, 0, 0], kop: [-.2, -.35, 0], kaak: [.95, 0, 0] }, uit],
  [.444, { lijf: { p: [0, .06, .3], r: [-.05, 0, 0] }, borst: [.1, 0, 0], nek: [.42, 0, 0], kop: [.05, -.2, 0], kaak: [.05, 0, 0], stapVL: [0, .16, .32, .4], stapVR: [0, .1, .36, .4], stapAL: [0, 0, .05], stapAR: [0, 0, .02] }, aan],
  [.62, { lijf: { p: [0, -.05, .24], r: [.1, 0, 0] }, borst: [.06, 0, 0], nek: [.3, 0, .1], kop: [.02, -.25, .28], kaak: [.08, 0, 0], stapVL: [0, 0, .26], stapVR: [0, 0, .26], stapAL: [0, 0, .05], stapAR: [0, 0, .02] }, uit],
  [1, W_STA]]);

/* ================= everzwijn ================= */
function bouwEver() {
  const f = new Figuur(), vacht = stof(0x8f5836), rug = stof(0x5c3622), licht = stof(0xb87a50), snuit = stof(0xeaa58c, { ruw: .55 }), ivoor = mat(0xfff6dc, { ruw: .4 }), hoef = leer(0x3a2a22);
  f.bot('lijf', 'wortel', [0, .65, 0]); f.bot('kop', 'lijf', [0, .03, .5]); f.bot('kaak', 'kop', [0, -.17, .24]);
  f.hang('lijf', bol(.45, vacht, { pos: [0, .07, .2], schaal: [.95, 1, 1.02] }), bol(.37, vacht, { pos: [0, -.02, -.32], schaal: [.98, 1, 1.08] }), bol(.36, licht, { pos: [0, -.16, -.02], schaal: [.85, .75, 1.35] }),
    rugdoek(.43, .5, 2.75, { pos: [0, .015, -.1], voor: 1.06, achter: .93, dik: .036 }),
    ...[[.5, .42, .3, .09], [.38, .5, .34, .1], [.25, .54, .3, .1], [-.42, .36, .22, .08], [-.55, .28, .2, .07]].map(([z, y, h, r]) => pluk(r, h, rug, { pos: [0, y, z], naar: [0, 1, -.75], plat: .7 })),
    ...[1, -1].flatMap(s => [pluk(.08, .26, rug, { pos: [s * .1, .46, .4], naar: [s * .45, 1, -.8] }), pluk(.08, .24, rug, { pos: [s * .12, .5, .24], naar: [s * .5, 1, -.8] })]),
    groep({ pos: [-.415, .1, -.1], rot: [0, -PI / 2, 0] }, cilinder(.125, .125, .05, GOUD, { rot: [PI / 2, 0, 0], zijden: 20 }), bol(.08, OR, { pos: [0, 0, .02], schaal: [1, 1, .6] })),
    ...[-.26, -.1, .06].map(z => bol(.035, OR, { pos: [-.44, -.09, z] })));
  f.hang('kop', bol(.33, vacht, { pos: [0, 0, .1], schaal: [.98, .98, 1.08] }), bol(.24, rug, { pos: [0, .16, .06], schaal: [1, .8, 1.25] }), cilinder(.15, .22, .34, vacht, { pos: [0, -.09, .45], rot: [PI / 2, 0, 0] }), cilinder(.165, .16, .06, snuit, { pos: [0, -.09, .64], rot: [PI / 2 - .12, 0, 0] }),
    ...[1, -1].map(s => bol(.036, inkt, { pos: [s * .06, -.07, .672], schaal: [1, 1.3, .5], schaduw: false })), pluk(.1, .3, rug, { pos: [0, .34, .06], naar: [0, 1, -.6] }));
  f.hang('kaak', bol(.14, licht, { pos: [0, -.01, .1], schaal: [1, .55, 1.5] }));
  for (const [z, s] of ZIJ) {
    f.hang('kop', hoorn([[s * .15, -.17, .4], [s * .26, -.17, .5], [s * .31, -.02, .56], [s * .27, .16, .54]], [.06, .062, .045, .012], ivoor), ring(.066, .02, OR, { pos: [s * .2, -.175, .45], rot: [0, s * .9, 0] }), dieroog(.06, 0xffa63a, [s * .2, .09, .33], s * .6), doos(.16, .05, .08, rug, { rond: .02, pos: [s * .19, .165, .33], rot: [0, s * .5, -s * .3], schaduw: false }));
    f.bot('oor' + z, 'kop', [s * .21, .24, -.02], { rust: [-.3, 0, -s * .6] });
    f.hang('oor' + z, pluk(.12, .28, vacht, { pos: [0, .1, 0], plat: .5 }), pluk(.07, .18, snuit, { pos: [0, .08, .035], plat: .4 }));
  }
  for (const [n, s, z] of POTEN) poot(f, n, 'lijf', [s * .23, -.17, z * .33], [s * .245, .07, z > 0 ? .35 : -.38], { boven: .23, onder: .23, knik: [0, 0, -z], dik: [.13, .09, .1], mat: vacht, matOnder: rug, matTeen: hoef, dij: .17 });
  staart(f, 'staart', 'lijf', [0, .12, -.7], { n: 3, lengte: .1, stralen: [.035, .03, .05, .03], mat: rug, rust: [-.9, 0, 0], krul: [-.7, .4], wind: .3, max: .6 });
  f.klaar(); klapring(f, 'klap', [0, .04, 1.05], 0xfff0c8, { maat: .5 }); return f;
}
const E_STA = { lijf: { p: [0, -.02, 0], r: NUL }, kop: [.1, -.35, 0], kaak: NUL };
const everLoop = q => ({ ...draf(q, { pas: .4, til: .13, steun: .45 }), lijf: { p: [0, -.02 + .045 * golf(q * 2, .12), 0], r: [.08 * golf(q * 2), 0, .05 * golf(q)] }, kop: [.12 + .08 * golf(q * 2, .3), -.35, 0], oorL: [0, 0, .2 * golf(q * 2, .4)], oorR: [0, 0, -.2 * golf(q * 2, .4)] });
const everRust = q => plus(E_STA, { lijf: { p: [0, -.012 * golf(q), 0], r: NUL }, kop: [.05 * golf(q, -.1), 0, 0], oorR: [0, 0, -.18 * golf(q)] });
const everStoot = q => ({ ...sleutels(q, [[0, E_STA],
  [.28, { lijf: { p: [0, -.04, -.26], r: [.1, 0, 0] }, kop: [.5, -.3, 0], kaak: NUL, stapVR: [0, .12, -.16] }, uit],
  [.444, { lijf: { p: [0, .02, .3], r: [.02, 0, 0] }, kop: [.25, -.15, 0], kaak: [.2, 0, 0], stapVL: [0, .05, .3], stapVR: [0, .1, .34] }, aan],
  [.6, { lijf: { p: [0, .05, .3], r: [-.24, 0, 0] }, kop: [-.6, -.2, 0], kaak: [.45, 0, 0], stapVL: [0, .1, .3], stapVR: [0, .14, .34] }, uit],
  [.8, { lijf: { p: [0, 0, .12], r: [-.04, 0, 0] }, kop: [-.05, -.32, 0], kaak: [.1, 0, 0], stapVL: [0, 0, .16], stapVR: [0, 0, .16] }, zacht], [1, E_STA]]), klap: klem((q - .42) / .42) });

/* ================= beer ================= */
function bouwBeer() {
  const f = new Figuur(), vacht = stof(0x96592e), rug = stof(0x74421f), licht = stof(0xdca768), snuit = stof(0xefc68e), klauw = mat(0xfff3d6, { ruw: .4 }), staal = metaal(0x3f7ad8, { ruw: .4 }), roze = mat(0xc85a5a, { ruw: .5 });
  f.bot('lijf', 'wortel', [0, .82, 0]); f.bot('nek', 'lijf', [0, .12, .5]); f.bot('kop', 'nek', [0, .1, .26]); f.bot('kaak', 'kop', [0, -.13, .14]);
  f.hang('lijf', bol(.47, vacht, { pos: [0, .06, .26], schaal: [1, 1, 1.05] }), bol(.47, vacht, { pos: [0, 0, -.34], schaal: [1.02, 1, 1.08] }), capsule(.45, .4, vacht, { rot: [PI / 2, 0, 0], pos: [0, 0, 0] }), bol(.36, rug, { pos: [0, .28, .22], schaal: [1, .82, 1.05] }), bol(.36, licht, { pos: [0, -.18, -.04], schaal: [.9, .75, 1.6] }),
    bol(.12, rug, { pos: [0, .16, -.84] }), ...[-.05, -.3, -.55].map((z, i) => pluk(.13, .26, rug, { pos: [0, .45 - .05 * i, z], naar: [0, .5, -1] })),
    band(.485, .15, { pos: [0, .02, -.02], mat: leer(BLAUW), schaal: [1.0, 1.02, 1] }), groep({ pos: [-.47, .1, -.02], rot: [0, -PI / 2, 0] }, doos(.19, .19, .07, GOUD, { rond: .04 }), bol(.06, OR, { pos: [0, 0, .03] })));
  f.hang('nek', bol(.35, vacht, { pos: [0, .02, .0], schaal: [1, 1, 1.05] }), groep({ pos: [0, .0, .05], rot: [.35, 0, 0] }, band(.355, .1, { mat: leer(BLAUWD) })), bol(.09, GOUD, { pos: [0, -.33, .16] }), bol(.055, OR, { pos: [0, -.35, .22] }));
  f.hang('kop', bol(.33, vacht, { pos: [0, .06, .03], schaal: [1.06, .98, 1] }), bol(.2, rug, { pos: [0, .2, .02], schaal: [1.1, .7, 1.1] }), bol(.19, snuit, { pos: [0, -.05, .31], schaal: [1, .82, 1.15] }), bol(.07, inkt, { pos: [0, .03, .51], schaal: [1.25, .85, .8] }));
  f.hang('kaak', bol(.14, snuit, { pos: [0, -.03, .13], schaal: [1, .5, 1.25] }), bol(.09, roze, { pos: [0, .012, .13], schaal: [1, .4, 1.4] }), ...[1, -1].map(s => tand(.024, .07, { pos: [s * .07, .05, .24], naar: [0, 1, 0] })));
  for (const [z, s] of ZIJ) {
    f.hang('kop', bol(.12, vacht, { pos: [s * .24, .31, -.02], schaal: [1, 1, .6] }), bol(.075, licht, { pos: [s * .235, .305, .035], schaal: [1, 1, .5] }), bol(.075, licht, { pos: [s * .15, .125, .265], schaal: [1, 1.1, .7] }), dieroog(.062, 0x7a4218, [s * .148, .115, .3], s * .35), doos(.13, .04, .07, rug, { rond: .02, pos: [s * .155, .21, .29], rot: [0, s * .35, -s * .2], schaduw: false }), pluk(.12, .26, vacht, { pos: [s * .29, -.05, -.02], naar: [s, -.45, -.4] }), tand(.028, .09, { pos: [s * .085, -.15, .38] }));
    f.bot('plaat' + z, 'lijf', [s * .3, .32, .28], { rust: [.05, 0, -s * .75] });      // schouderpantser: twee platen met gouden rand
    f.hang('plaat' + z, bol(.33, staal, { schaal: [1.02, .55, 1.1] }), ring(.325, .034, GOUD, { rot: [PI / 2, 0, 0], schaal: [1.02, 1.1, 1] }), bol(.25, metaal(0x2c5cb4, { ruw: .4 }), { pos: [s * .06, .1, 0], schaal: [1, .5, 1.05] }), ring(.225, .024, GOUD, { pos: [s * .06, .12, 0], rot: [PI / 2, 0, 0] }), bol(.075, OR, { pos: [s * .08, .225, 0], schaal: [1, .7, 1] }), ...[0, 1, 2, 3, 4].map(i => { const a = i * TAU / 5; return bol(.03, GOUD, { pos: [Math.sin(a) * .29, .09, Math.cos(a) * .3] }); }));
  }
  for (const [n, s, z] of POTEN) {
    poot(f, n, 'lijf', [s * .3, z > 0 ? -.08 : -.12, z * .42], [s * .32, .08, z > 0 ? .46 : -.46], { boven: .36, onder: .34, knik: [0, 0, -z], dik: [.18, .145, .15], mat: vacht, matOnder: rug, matTeen: rug, dij: z < 0 ? .27 : .23 });
    f.hang('teen' + n, ...[-.08, 0, .08].map(x => langs(kegel(.034, z > 0 ? .17 : .12, klauw, { pos: [x, .0, .235], zijden: 8 }), [0, -.35, 1])));
  }
  f.klaar(); spoor(f, 'veeg', beerSlag, 'teenVR', [0, 0, 0], [0, -.05, .42], .33, .52, { kleur: 0xfff0c8, dekking: .9, staart: .16 }); return f;
}
/** het lijf richt zich h rad op; de achterheupen blijven op hun plek */
const opricht = (h, dz = 0, dy = 0, y = -.12, z = -.42) => ({ r: [-h, 0, 0], p: [0, dy + y - (y * Math.cos(h) + z * Math.sin(h)), dz + z - (-y * Math.sin(h) + z * Math.cos(h))] });
const B_STA = { lijf: { p: [0, -.02, 0], r: NUL }, nek: NUL, kop: [.05, -.35, 0], kaak: [.05, 0, 0] };
const beerLoop = q => ({ ...draf(q, { pas: .5, til: .15, steun: .5, verzet: .1 }), lijf: { p: [.03 * golf(q), -.02 + .03 * golf(q * 2, .12), 0], r: [.035 * golf(q * 2), .05 * golf(q), .07 * golf(q, .1)] }, nek: [.05 * golf(q * 2, .3), -.05 * golf(q), 0], kop: [.08 + .05 * golf(q * 2, .4), -.35, .05 * golf(q)], kaak: [.05, 0, 0] });
const beerRust = q => plus(B_STA, { lijf: { p: [0, -.015 * golf(q), 0], r: NUL }, nek: [.03 * golf(q), 0, 0], kop: [.05 * golf(q, -.12), 0, 0] });
function beerSlag(q) { return { ...sleutels(q, [[0, B_STA],
  [.2, { lijf: opricht(.75, -.06), nek: [.2, -.1, 0], kop: [.35, -.35, 0], kaak: [.5, 0, 0], stapVL: [.02, .75, .1, .6], stapVR: [-.12, .9, .05, .3] }, zacht],
  [.333, { lijf: opricht(1.02, -.05), nek: [.3, -.15, 0], kop: [.45, -.4, 0], kaak: [.8, 0, 0], stapVL: [.05, 1.0, .12, .7], stapVR: [-.3, 1.72, -.2, -.5] }, uit],
  [.444, { lijf: opricht(.72, .12), nek: [.3, .05, 0], kop: [.3, -.3, 0], kaak: [.7, 0, 0], stapVL: [.05, .7, .12, .7], stapVR: [.12, .95, .62, .9] }, aan],
  [.56, { lijf: opricht(.42, .16), nek: [.25, .1, 0], kop: [.2, -.3, 0], kaak: [.6, 0, 0], stapVL: [.04, .3, .2, .5], stapVR: [.4, .3, .5, 1.0] }, uit],
  [.76, { lijf: opricht(.06, .06), nek: [.08, 0, 0], kop: [.1, -.35, 0], kaak: [.2, 0, 0], stapVL: [0, 0, .08], stapVR: [.05, 0, .12] }, zacht], [1, B_STA]]), veeg: q }; }

/* ================= ijsgolem ================= */
function bouwGolem() {
  const ijs = vlakmat(0x3f9eee, { ruw: .22, spiegel: .9 }), ijsL = vlakmat(0x8ed6fb, { ruw: .22, spiegel: .7 }), ijsD = vlakmat(0x2468c0, { ruw: .25, spiegel: .8 }), warm = lichtgevend(0xffa630, 1.1), wit = vlakmat(0xf2fcff, { ruw: .5 });
  const P = { heup: .6, spoor: .3, boven: .28, onder: .25, enkel: .1, romp: .86, schouder: .62, schouderH: .72, arm: .42, pols: .42, kop: .3 }, f = mens({ maat: P, zonder: ['romp', 'bekken', 'armen', 'handen', 'benen', 'voeten', 'hoofd'] });
  f.hang('romp', rots(.5, ijs, { zaad: 3, pos: [0, .5, 0], schaal: [1.22, .95, .86], ruis: .2 }), rots(.36, ijsD, { zaad: 8, pos: [0, .13, 0], schaal: [1.05, .9, .85] }), rots(.34, ijsL, { zaad: 5, pos: [-.32, .62, .16], schaal: [1, .8, .8] }), rots(.34, ijsL, { zaad: 6, pos: [.32, .62, .16], schaal: [1, .8, .8] }),
    bol(.2, mat(0x174a8c, { ruw: .5 }), { pos: [0, .42, .36], schaal: [1, 1.1, .5] }), rots(.17, warm, { zaad: 4, detail: 0, pos: [0, .43, .46], schaal: [1, 1.25, .7], ruis: .1 }), ring(.215, .04, GOUD, { pos: [0, .43, .43], schaal: [1, 1.18, 1] }),      // gloeiende kern
    ...[[-.42, .78, -.2, .11, .55, -.3, -.25], [-.2, .86, -.26, .13, .72, -.12, -.35], [.08, .88, -.28, .12, .62, .08, -.4], [.36, .78, -.22, .11, .5, .35, -.3]].map(([x, y, z, r, h, rz, rx]) => kristal(r, h, x < 0 ? ijsL : ijs, { pos: [x, y - .1, z], rot: [rx, 0, -rz] })));
  lichtpunt(f, 'kern', 'romp', [0, .43, .5], 0xffa630, .95, .6, { kern: .12 });
  f.hang('hoofd', rots(.31, ijsL, { zaad: 9, pos: [0, .2, .2], schaal: [1.08, .98, .95], ruis: .16 }), doos(.5, .085, .14, ijsD, { rond: .02, pos: [0, .335, .45], rot: [.3, 0, 0] }), rots(.2, ijs, { zaad: 2, pos: [0, .02, .36], schaal: [1.2, .6, .9] }), kristal(.085, .34, ijs, { pos: [0, .42, .12], rot: [-.3, 0, 0] }), kristal(.065, .24, wit, { pos: [.15, .39, .12], rot: [-.2, 0, -.4] }), kristal(.065, .24, wit, { pos: [-.15, .39, .12], rot: [-.2, 0, .4] }),
    bol(.24, mat(0x174a8c, { ruw: .6 }), { pos: [0, .21, .32], schaal: [1.1, .5, .72] }), ...[1, -1].map(s => bol(.07, lichtgevend(0xffc23a, 1.0), { pos: [s * .125, .215, .475], schaal: [1.2, .85, .6], schaduw: false })));
  const doek = stof(BLAUWD, { dubbel: true }), bies = stof(ORANJE);
  f.hang('heup', rots(.36, ijsD, { zaad: 12, pos: [0, .02, 0], schaal: [1.15, .66, .9] }), ring(.37, .06, BL, { pos: [0, .08, 0], rot: [PI / 2, 0, 0], schaal: [1.1, .9, 1] }), cilinder(.11, .11, .07, GOUD, { pos: [0, .08, .35], rot: [PI / 2, 0, 0], zijden: 16 }), bol(.06, OR, { pos: [0, .08, .4] }),
    groep({ pos: [0, .04, .36], rot: [-.12, 0, 0] }, pers([[-.19, 0], [.19, 0], [.16, -.36], [0, -.45], [-.16, -.36]], .05, bies), pers([[-.13, 0], [.13, 0], [.11, -.32], [0, -.385], [-.11, -.32]], .075, doek)));
  for (const [z, s] of ZIJ) {
    f.hang('been' + z, rots(.2, ijs, { zaad: 20 + s, pos: [0, -.12, 0], schaal: [1, 1.2, 1] })); f.hang('knie' + z, rots(.21, ijsL, { zaad: 23 + s, pos: [0, -.1, .02], schaal: [1, 1.1, 1] })); f.hang('voet' + z, rots(.23, ijsD, { zaad: 26 + s, pos: [0, .02, .09], schaal: [1, .62, 1.35] }));
    f.hang('arm' + z, rots(.27, ijs, { zaad: 30 + s, pos: [s * .04, .02, 0] }), kristal(.12, .5, ijsL, { pos: [s * .08, .08, -.02], rot: [-.1, 0, -s * .75] }), kristal(.09, .36, ijs, { pos: [s * .02, .14, .1], rot: [.35, 0, -s * .35] }), rots(.17, ijsD, { zaad: 33 + s, pos: [0, -.28, 0], schaal: [1, 1.2, 1] }));
    f.hang('elleboog' + z, rots(.23, ijs, { zaad: 36 + s, pos: [0, -.2, 0], schaal: [1, 1.35, 1] }), cilinder(.235, .225, .1, BL, { pos: [0, -.22, 0], zijden: 14 }), ring(.235, .025, OR, { pos: [0, -.17, 0], rot: [PI / 2, 0, 0] }), kristal(.075, .3, ijsL, { pos: [s * .14, -.12, -.06], rot: [-.6, 0, -s * .5] }));
    f.hang('hand' + z, rots(.27, ijsL, { zaad: 39 + s, pos: [0, -.08, .02], schaal: [1, 1, 1.05] }), ...[-.13, 0, .13].map((x, i) => rots(.095, wit, { zaad: 42 + i, pos: [x, -.22, .16] })));
  }
  f.klaar(); klapring(f, 'klap', [-.4, .04, .8], 0xd8f4ff, { maat: .55, stof: 0xcdefff });
  spoor(f, 'veeg', golemSlag, 'handR', [0, .42, 0], [0, -.4, .1], .415, .5, { kleur: 0xd8f4ff, dekking: .75, staart: .16 }); return f;
}
const G_STA = { heup: { p: [0, -.05, 0], r: [.04, -.6, 0] }, romp: [.06, -.05, 0], hoofd: [0, .05, 0], stapL: [.04, 0, .14, 0, .2], stapR: [-.05, 0, -.1, 0, -.4], armR: [.2, .3, 0], elleboogR: .5, armL: [.2, .3, 0], elleboogL: .5 };
const golemLoop = q => { const b = loopbenen(q, { pas: .44, til: .18, wip: .07, leun: .07, draai: .2, heupzwaai: .08, spoor: .03, zak: .04 }), c = Math.cos(TAU * q);
  return { ...b, heup: plus(b.heup, { r: [0, -.55, 0] }), romp: plus(b.romp, [.05, 0, .04 * golf(q)]), armR: [-.55 * c + .1, .3, 0], elleboogR: .5 - .15 * c, armL: [.55 * c + .1, .3, 0], elleboogL: .5 + .15 * c, kern: .55 + .15 * golf(q * 2) }; };
const golemRust = q => plus(G_STA, { heup: { p: [0, -.012 * golf(q), 0] }, romp: [-.03 * golf(q), 0, 0], armR: [0, .04 * golf(q), 0], armL: [0, .04 * golf(q), 0], kern: .6 + .25 * golf(q) });
function golemSlag(q) { return { ...sleutels(q, [[0, G_STA],
  [.28, { heup: { p: [0, .02, -.06], r: [-.12, -.8, 0] }, romp: [-.25, -.3, 0], hoofd: [.2, .35, 0], stapL: [.04, .14, .2, -.2, .2], stapR: [-.05, 0, -.1, 0, -.4], armR: [2.9, .35, 0], elleboogR: .7, armL: [2.2, .3, 0], elleboogL: .8 }, uit],
  [.444, { heup: { p: [0, -.16, .14], r: [.3, -.4, 0] }, romp: [.5, .1, 0], hoofd: [-.35, 0, 0], stapL: [.04, 0, .36, 0, .15], stapR: [-.05, 0, -.12, .1, -.4], armR: [1.05, .05, .1], elleboogR: .15, armL: [.9, .15, .1], elleboogL: .2 }, aan],
  [.6, { heup: { p: [0, -.18, .14], r: [.32, -.38, 0] }, romp: [.52, .12, 0], hoofd: [-.35, 0, 0], stapL: [.04, 0, .36, 0, .15], stapR: [-.05, 0, -.12, .1, -.4], armR: [1.0, .05, .1], elleboogR: .15, armL: [.85, .15, .1], elleboogL: .2 }, uit],
  [.82, { heup: { p: [0, -.09, .05], r: [.14, -.5, 0] }, romp: [.2, 0, 0], hoofd: [-.12, 0, 0], stapL: [.04, 0, .24, 0, .2], stapR: [-.05, 0, -.1, 0, -.4], armR: [.5, .25, 0], elleboogR: .5, armL: [.4, .28, 0], elleboogL: .5 }, zacht], [1, G_STA]]), veeg: q, klap: klem((q - .41) / .45), kern: .6 + .7 * puls(q, .4, .25, .3) }; }

/* ================= stormgeest ================= */
function bouwStorm() {
  const f = new Figuur(), wit = stof(0xe6eeff, { ruw: .95 }), wolkL = stof(0xb4c8f4, { ruw: .95 }), wolkM = stof(0x7f9ae0, { ruw: .95 }), wolkD = stof(0x4f68b8, { ruw: .95 }), schicht = { kleur: 0xffc814, sterkte: .62 }, geel = lichtgevend(0xffd21e, .8), W = 0xffe65a;
  f.bot('lijf', 'wortel', [0, 1.24, 0]); f.bot('romp', 'lijf', [0, .02, 0]); f.bot('hoofd', 'romp', [0, .46, .08]);
  const st = kettingbotten(f, 'sliert', 'lijf', [0, -.1, 0], 4, .25, { wijs: -1, rust: [-.1, 0, 0], krul: [.1, 0] });
  f.ketting('sliert', { schakels: st, wijs: -1, sleep: .12, traag: .05, max: .7, wind: .24, golven: 1, windZ: 1.2 });
  slang(f, st, { stralen: [.4, .34, .23, .13, .03], mat: wolkD, punt: [0, -.2, 0], zijden: 18, stappen: 20 });
  st.slice(0, 3).forEach((b, i) => { const r = [.4, .29, .17][i]; f.hang(b, ...[0, 1, 2, 3].map(k => { const a = k * TAU / 4 + i * .8 + .4; return bol(r * .58, [wolkM, wolkD][(k + i) % 2], { pos: [Math.cos(a) * r * .72, -.02 + .04 * (k % 2), Math.sin(a) * r * .72], schaal: [1.2, .72, 1.2] }); })); });
  f.hang('romp', bol(.42, wolkM, { pos: [0, .1, 0], schaal: [1.12, .95, .92] }), bol(.25, wolkL, { pos: [-.24, .27, -.1] }), bol(.25, wolkL, { pos: [.24, .27, -.1] }), bol(.24, wolkL, { pos: [0, .3, -.2] }), bol(.2, wolkL, { pos: [-.17, .04, .26] }), bol(.2, wolkL, { pos: [.17, .04, .26] }));
  f.hang('hoofd', bol(.35, wit, { pos: [0, .16, .02], schaal: [1.08, .92, 1] }), bol(.2, wit, { pos: [-.22, .34, -.08] }), bol(.21, wit, { pos: [.2, .36, -.08] }), bol(.22, wit, { pos: [0, .45, -.1] }), bol(.13, wolkL, { pos: [.02, .62, -.2] }), bol(.075, wolkL, { pos: [.08, .73, -.24] }), bol(.13, wit, { pos: [-.27, .03, .12] }), bol(.13, wit, { pos: [.27, .03, .12] }),
    bol(.27, mat(0x33418a, { ruw: .8 }), { pos: [0, .17, .17], schaal: [1.12, .55, .8] }),
    ...ZIJ.flatMap(([, s]) => [bol(.088, geel, { pos: [s * .165, .175, .35], rot: [0, 0, s * .4], schaal: [1.1, .9, .5], schaduw: false }), doos(.25, .07, .1, wolkL, { rond: .035, pos: [s * .17, .305, .33], rot: [.2, s * .3, s * .32], schaduw: false })]),
    doos(.17, .05, .05, mat(0x33418a, { ruw: .8 }), { rond: .02, pos: [0, -.02, .345], schaduw: false }));
  lichtpunt(f, 'ogen', 'hoofd', [0, .17, .45], W, .6, .35, { kern: .001 });
  f.hang('romp', groep({ pos: [0, .4, .06], rot: [.18, 0, 0] }, halsdoek(.33, { punt: .42, dik: .085 })), bol(.065, GOUD, { pos: [0, .33, .48] }));
  for (const [z, s] of ZIJ) {
    f.bot('arm' + z, 'romp', [s * .48, .22, .04], { soort: 'schouder', zijde: s }); f.bot('elleboog' + z, 'arm' + z, [0, -.3, 0], { soort: 'scharnier', richting: -1 }); f.bot('hand' + z, 'elleboog' + z, [0, -.3, 0]);
    f.hang('arm' + z, bol(.23, wolkL), bol(.19, wolkM, { pos: [s * .03, -.17, 0] })); f.hang('elleboog' + z, bol(.17, wolkM, { pos: [0, -.02, 0] }), ring(.145, .042, OR, { pos: [0, -.12, 0], rot: [PI / 2, 0, 0] }), z === 'L' ? bol(.15, wolkL, { pos: [0, -.2, 0] }) : null);
  }
  f.hang('handL', bol(.16, wit), bol(.075, wolkL, { pos: [-.1, -.06, .09] }), bol(.075, wolkL, { pos: [.04, -.1, .11] }));
  f.hang('elleboogR', bliksem([[0, -.1, 0], [-.13, -.28, .05], [.1, -.36, -.03], [-.06, -.58, .04], [.12, -.66, 0], [0, -1.0, .02]], .12, schicht));      // de bliksemarm
  const vonk = [bliksem([[.02, -.3, 0], [.2, -.36, .08], [.16, -.46, .02], [.32, -.54, .06]], .045, schicht), bliksem([[-.02, -.42, 0], [-.2, -.46, .05], [-.17, -.58, .02], [-.32, -.66, .04]], .045, schicht), bliksem([[.02, -.24, 0], [-.16, -.26, .1], [-.14, -.38, .06], [-.28, -.4, .12]], .04, schicht)];
  f.hang('elleboogR', ...vonk);
  const buik = [bliksem([[-.2, -.16, .3], [-.08, -.3, .36], [-.18, -.34, .33], [-.04, -.52, .34]], .05, schicht), bliksem([[.2, -.14, .28], [.06, -.26, .36], [.14, -.34, .33], [.0, -.5, .33]], .05, schicht)]; f.hang('romp', ...buik);
  f.regelaar('knetter', 0, w => { const k = Math.round(w * 8) % 4; vonk.forEach((v, i) => { v.visible = k === i || k === 3 && i === 0; }); buik.forEach((v, i) => { v.visible = (k + 1) % 4 === i * 2; }); });
  lichtpunt(f, 'arm', 'elleboogR', [0, -.45, 0], 0x9fd4ff, 1.1, .5, { kern: .001 }); lichtpunt(f, 'flits', 'elleboogR', [0, -1.0, 0], 0xfff3a0, 1.05, 0, { kern: .3, stralen: 7 });
  f.klaar(); spoor(f, 'veeg', stormSlag, 'elleboogR', [0, .1, 0], [0, -1.05, 0], .415, .5, { kleur: 0xfff3a0, dekking: .85, staart: .18 }); return f;
}
const S_STA = { lijf: { p: NUL, r: [.05, -.6, 0] }, romp: NUL, hoofd: [0, .05, 0], armR: [.75, .45, 0], elleboogR: .7, armL: [.35, .45, 0], elleboogL: .9 };
const stormLoop = q => ({ lijf: { p: [0, .06 * golf(q), 0], r: [.2, -.55, .05 * golf(q, .25)] }, romp: [.05 * golf(q, .1), .06 * golf(q), 0], hoofd: [-.12 - .04 * golf(q, .1), .05, 0], armR: [.55 + .15 * golf(q, .15), .5 + .08 * golf(q), 0], elleboogR: .75 + .15 * golf(q, .3), armL: [.1 + .15 * golf(q, .6), .5, 0], elleboogL: .8 + .15 * golf(q), knetter: q, arm: .45 + .2 * golf(q * 4) });
const stormRust = q => plus(S_STA, { lijf: { p: [0, .05 * golf(q), 0] }, romp: [.03 * golf(q, .1), 0, 0], armR: [.08 * golf(q, .2), 0, 0], armL: [.08 * golf(q, .5), 0, 0], knetter: q * .5 + .01, arm: .5 });
function stormSlag(q) { return { ...sleutels(q, [[0, S_STA],
  [.28, { lijf: { p: [0, .14, -.12], r: [-.15, -.85, 0] }, romp: [-.2, -.3, 0], hoofd: [.1, .4, 0], armR: [2.75, .4, 0], elleboogR: .5, armL: [.9, .5, 0], elleboogL: .9 }, uit],
  [.444, { lijf: { p: [0, -.04, .2], r: [.3, -.35, 0] }, romp: [.3, .15, 0], hoofd: [-.3, -.05, 0], armR: [1.2, .0, .1], elleboogR: .05, armL: [-.4, .5, 0], elleboogL: .6 }, aan],
  [.62, { lijf: { p: [0, -.05, .2], r: [.3, -.25, 0] }, romp: [.32, .25, 0], hoofd: [-.3, -.1, 0], armR: [.75, -.1, .1], elleboogR: .1, armL: [-.45, .5, 0], elleboogL: .6 }, uit], [1, S_STA]]),
  veeg: q, knetter: q * 1.125, arm: .5 + .8 * puls(q, .36, .3, .25), flits: 1.1 * puls(q, .47, .06, .2), ogen: .35 + .7 * puls(q, .4, .25, .25) }; }

/* ================= vuurgeest ================= */
function bouwVuurgeest() {
  const f = new Figuur(), kool = vlakmat(0x4a3230, { ruw: .8 }), koolL = vlakmat(0x6b4640, { ruw: .8 }), gloei = lichtgevend(0xff8a1c, 1.1), geel = lichtgevend(0xffc83c, .9), wit = glans(0xfffdf0);
  f.bot('lijf', 'wortel', [0, .44, 0]); f.bot('kuif', 'lijf', [0, .16, -.02]);
  f.hang('lijf', rots(.32, kool, { zaad: 3, schaal: [1.05, .92, 1], ruis: .16 }), bol(.29, lichtgevend(0xff7a14, .9), { pos: [0, .07, -.01], schaal: [1.0, .95, 1] }), ...[[.24, -.02, -.14, .13], [-.26, -.02, -.1, .13], [0, .0, -.27, .14], [-.27, -.1, .12, .1], [.25, -.1, .12, .1]].map(([x, y, z, r], i) => rots(r, koolL, { zaad: i + 2, pos: [x, y, z] })),
    ...[[[-.2, -.02, .24], [-.13, -.12, .27], [-.17, -.2, .22]], [[.2, .0, .22], [.15, -.1, .26], [.19, -.19, .2]], [[-.3, .06, -.02], [-.31, -.08, -.04], [-.26, -.2, -.02]]].map(p => buis(p, .022, gloei, { schaduw: false })),
    bol(.24, mat(0x38221f, { ruw: .8 }), { pos: [0, .07, .12], schaal: [1.08, .72, .82] }),
    ...ZIJ.map(([, s]) => groep({ pos: [s * .115, .1, .3], rot: [-.12, s * .3, 0] }, bol(.09, lichtgevend(0xffd84a, .9), { schaal: [.95, 1.15, .5], schaduw: false }), bol(.05, inkt, { pos: [.0, -.005, .036], schaal: [1, 1.25, .5], schaduw: false }), bol(.022, lichtgevend(0xffffff, 1), { pos: [-.02, .035, .062], schaduw: false }))),
    bol(.05, lichtgevend(0xff8a1c, 1), { pos: [0, -.035, .315], schaal: [1.5, .7, .4], schaduw: false }),
    groep({ pos: [0, -.12, .02], rot: [.05, 0, 0] }, halsdoek(.3, { punt: .2, dik: .06, hang: .05 })));
  const vl = (naam, maat, pos, rot) => { const g = groep({ pos, rot }, vlam(f, naam, { maat, gloed: naam === 'vuur' ? .95 : false, kern: 0xffe98a, kleur: 0xff9a22, punt: 0xe04a18 })); f.hang('kuif', g); };
  vl('vuur', 1.35, [0, -.02, -.02], [-.12, 0, 0]); vl('vuur1', .85, [-.17, -.04, .02], [0, 0, .5]); vl('vuur2', .85, [.17, -.04, .02], [0, 0, -.5]); vl('vuur3', .8, [0, -.06, -.17], [-.7, 0, 0]); vl('vuur4', .5, [0, .0, .16], [.45, 0, 0]);
  for (const [z, s] of ZIJ) {
    f.bot('arm' + z, 'lijf', [s * .27, -.02, .04], { soort: 'schouder', zijde: s }); f.hang('arm' + z, capsule(.05, .1, gloei, { pos: [0, -.08, 0] }), rots(.095, koolL, { zaad: 40 + s, pos: [0, -.18, 0] }));
    poot(f, z, 'lijf', [s * .12, -.2, 0], [s * .14, .06, .02], { boven: .12, onder: .12, knik: [0, 0, 1], dik: [.05, .045, .08], mat: gloei, matOnder: gloei, matTeen: kool });
  }
  zweefdeeltjes(f, 'vonk', 6, { kleuren: [0xffb040, 0xffe27a], doos: [[-.3, .5, -.25], [.3, .8, .2]], stijg: .75, zwerf: .08, maat: .13 });
  lichtpunt(f, 'flits', 'lijf', [0, .02, .42], 0xffa030, 1.2, 0, { kern: .35, stralen: 6 }); return f.klaar();
}
const V_STA = { lijf: { p: NUL, r: [0, -.45, 0], s: [1, 1, 1] }, armL: [.2, .7, 0], armR: [.2, .7, 0] };
const vuurLoop = q => { const u = (q * 2) % 1, h = Math.max(0, Math.sin(PI * klem((u - .18) / .72))), plat = u < .18 || u > .9 ? 1 : 0, w = Math.cos(TAU * q);      // twee huppels per lus
  return { lijf: { p: [0, .26 * h - .06 * plat, 0], r: [.12 - .1 * h, -.35, .1 * w], s: plat ? [1.1, .86, 1.1] : [.96, 1.05, .96] }, stapL: [0, .26 * h, .1 * w * (h ? 1 : .4)], stapR: [0, .26 * h, -.1 * w * (h ? 1 : .4)], armL: [.3 + .6 * w, .6 + .8 * h, 0], armR: [.3 - .6 * w, .6 + .8 * h, 0], vuur: q, vuur1: q + .3, vuur2: q + .6, vuur3: q + .15, vuur4: q + .45, vonk: q }; };
const vuurRust = q => ({ ...V_STA, lijf: { r: V_STA.lijf.r, p: [0, -.02 - .02 * golf(q), 0], s: [1 + .03 * golf(q), 1 - .04 * golf(q), 1 + .03 * golf(q)] }, armL: [.2, .7 + .15 * golf(q), 0], armR: [.2, .7 + .15 * golf(q), 0], vuur: q, vuur1: q + .3, vuur2: q + .6, vuur3: q + .15, vuur4: q + .45, vonk: q });
const vuurSprong = q => ({ ...sleutels(q, [[0, V_STA],
  [.25, { lijf: { p: [0, -.12, -.1], r: [-.1, -.35, 0], s: [1.16, .78, 1.16] }, armL: [-.7, .6, 0], armR: [-.7, .6, 0] }, uit],
  [.444, { lijf: { p: [0, .22, .36], r: [.4, -.2, 0], s: [.92, 1.12, 1] }, armL: [1.7, .5, 0], armR: [1.7, .5, 0], stapL: [0, .22, .16], stapR: [0, .26, .12] }, aan],
  [.62, { lijf: { p: [0, .02, .26], r: [.15, -.25, 0], s: [1.08, .9, 1.08] }, armL: [1.0, .8, 0], armR: [1.0, .8, 0], stapL: [0, 0, .24], stapR: [0, 0, .24] }, zacht], [1, V_STA]]), vuur: q, vuur1: q + .3, vuur2: q + .6, vuur3: q + .15, vuur4: q + .45, vonk: q, flits: 1.1 * puls(q, .47, .06, .25), vuurmaat: 1 + .45 * puls(q, .45, .2, .3) });

/* ================= steenreus ================= */
function bouwReus() {
  const st = vlakmat(0xa39d8e), stL = vlakmat(0xc2bba8), stD = vlakmat(0x7f7a70), rl = (s, m, o) => rune(s, m, { licht: .35, ...o });
  const P = { heup: .74, spoor: .33, boven: .34, onder: .3, enkel: .12, romp: 1.0, schouder: .74, schouderH: .84, arm: .52, pols: .5, kop: .3 }, f = mens({ maat: P, zonder: ['romp', 'bekken', 'armen', 'handen', 'benen', 'voeten', 'hoofd'] });
  f.hang('romp', rots(.62, st, { zaad: 3, pos: [0, .56, -.02], schaal: [1.2, .98, .88], ruis: .2 }), rots(.45, stD, { zaad: 7, pos: [0, .14, .02], schaal: [1.08, .9, .9] }), rots(.36, stL, { zaad: 11, pos: [.3, .62, .28], schaal: [1, .85, .6] }), rots(.36, stL, { zaad: 15, pos: [-.3, .62, .28], schaal: [1, .85, .6] }),
    groep({ pos: [-.03, .56, .56], rot: [-.15, 0, 0] }, rots(.23, stD, { zaad: 4, schaal: [1.05, 1.15, .4], pos: [0, 0, -.03] }), rl(4, .4, { pos: [0, 0, .1], dik: .18 })),
    mosplak(1.15, .6, { zaad: 3, n: 11, pos: [0, 1.0, -.2] }), mosplak(.5, .4, { zaad: 8, pos: [-.5, .9, .14], rot: [0, 0, .5] }), graspol(.26, { pos: [-.36, 1.12, .06] }), bloem(.1, { pos: [-.2, 1.12, .12], steel: .12 }), bloem(.085, { pos: [-.52, 1.04, .12], steel: .1 }), bloem(.09, { pos: [.12, 1.14, .05], steel: .12, kleur: 0xffffff, hart: ORANJE }),
    klimop([[.12, .98, .4], [.02, .8, .56], [.16, .55, .6], [.1, .3, .52], [.2, .12, .46]], { n: 10, blad: .075 }));
  // jong boompje op de verre schouder
  f.bot('boom', 'romp', [.42, 1.04, -.16], { rust: [-.1, 0, -.18] });
  f.hang('boom', cilinder(.045, .07, .36, leer(0x7a5230), { pos: [0, .16, 0], zijden: 8 }), bol(.21, stof(0x5fa844), { pos: [0, .46, 0], schaal: [1, .9, 1] }), bol(.16, stof(0x86c85a), { pos: [-.1, .55, .07] }), bol(.14, stof(0x4a8c38), { pos: [.13, .42, -.02] }), ...[[-.15, .43, .15], [.05, .6, .15], [-.02, .4, .2]].map(p => bol(.045, OR, { pos: p })));
  f.hang('hoofd', rots(.38, stL, { zaad: 21, pos: [0, .24, .26], schaal: [1.05, 1, .95], ruis: .16 }), steen(.66, .13, .2, stD, { zaad: 5, pos: [0, .4, .56], rot: [.3, 0, 0], delen: [4, 1, 2], taps: .9 }), rots(.25, st, { zaad: 24, pos: [0, -.01, .44], schaal: [1.3, .66, .85] }), rots(.1, st, { zaad: 25, pos: [0, .2, .68], schaal: [1, 1.25, .9] }), mosplak(.56, .5, { zaad: 5, pos: [0, .57, .16] }), graspol(.2, { pos: [-.06, .64, .16] }), bloem(.09, { pos: [.16, .62, .24], steel: .1 }),
    bol(.27, mat(0x4a4a50, { ruw: .9 }), { pos: [0, .26, .42], schaal: [1.15, .5, .68] }), ...ZIJ.flatMap(([, s]) => [bol(.08, lichtgevend(0x6fd8ff, 1.0), { pos: [s * .165, .275, .6], schaal: [1.15, .9, .6], schaduw: false }), ...[0, 1].map(i => bol(.09 - .015 * i, stof([0x4c8a3a, 0x67a848][i]), { pos: [s * (.13 + .12 * i), -.14, .58 - .06 * i], schaal: [1, 1.3, .8] }))]), bol(.1, stof(0x67a848), { pos: [0, -.18, .6], schaal: [1, 1.5, .8] }));
  lichtpunt(f, 'runen', 'romp', [-.03, .56, .72], RUNE, .9, .35, { kern: .001 });
  f.hang('heup', rots(.46, stD, { zaad: 31, pos: [0, .02, 0], schaal: [1.15, .7, .9] }), ring(.47, .065, leer(0x8a5f38), { pos: [0, .12, 0], rot: [PI / 2, 0, 0], schaal: [1.08, .92, 1] }), groep({ pos: [0, .1, .46], rot: [-.1, 0, 0] }, vaandel(.42, .52, { teken: false })), cilinder(.11, .11, .07, GOUD, { pos: [0, .12, .5], rot: [PI / 2, 0, 0], zijden: 14 }));
  for (const [z, s] of ZIJ) {
    f.hang('been' + z, rots(.26, st, { zaad: 40 + s, pos: [0, -.14, 0], schaal: [1, 1.2, 1] })); f.hang('knie' + z, rots(.27, stL, { zaad: 43 + s, pos: [0, -.12, .02], schaal: [1, 1.1, 1] }), mosplak(.24, .2, { zaad: 4 + s, n: 5, pos: [0, .05, .16], rot: [.6, 0, 0] })); f.hang('voet' + z, rots(.29, stD, { zaad: 46 + s, pos: [0, .03, .11], schaal: [1, .62, 1.35] }), ...[-.14, 0, .14].map((x, i) => rots(.09, stL, { zaad: 60 + i, pos: [x, -.02, .42] })));
    f.hang('arm' + z, rots(.34, st, { zaad: 50 + s, pos: [s * .05, .04, 0] }), mosplak(.5, .5, { zaad: 9 + s, n: 8, pos: [s * .07, .27, 0], rot: [0, 0, -s * .3] }), rots(.21, stD, { zaad: 53 + s, pos: [0, -.34, 0], schaal: [1, 1.25, 1] }), z === 'R' ? graspol(.2, { pos: [-.1, .34, .05] }) : null);
    f.hang('elleboog' + z, rots(.28, stL, { zaad: 56 + s, pos: [0, -.24, 0], schaal: [1, 1.35, 1] }), ring(.27, .045, BL, { pos: [0, -.42, 0], rot: [PI / 2, 0, 0] }), groep({ pos: [s * .26, -.2, .1], rot: [0, s * 1.1, 0] }, rl(z === 'R' ? 2 : 3, .26, { dik: .19 })));
    f.hang('hand' + z, rots(.32, st, { zaad: 59 + s, pos: [0, -.1, .02], schaal: [1, 1, 1.05] }), ...[-.17, 0, .17].map((x, i) => rots(.12, stL, { zaad: 63 + i, pos: [x, -.27, .17] })));
  }
  f.klaar(); klapring(f, 'klap', [-.5, .04, 1.0], 0xfff0c8, { maat: .7 });
  spoor(f, 'veeg', reusSlag, 'handR', [0, .5, 0], [0, -.48, .1], .415, .5, { kleur: 0xfff4d6, dekking: .7, staart: .16 }); return f;
}
const R_STA = { heup: { p: [0, -.05, 0], r: [.04, -.6, 0] }, romp: [.08, -.05, 0], hoofd: [-.02, .08, 0], stapL: [.05, 0, .16, 0, .2], stapR: [-.06, 0, -.12, 0, -.4], armR: [.2, .28, 0], elleboogR: .45, armL: [.2, .28, 0], elleboogL: .45 };
const reusLoop = q => { const b = loopbenen(q, { pas: .52, til: .24, wip: .09, leun: .08, draai: .2, heupzwaai: .11, spoor: .04, zak: .05 }), c = Math.cos(TAU * q);
  return { ...b, heup: plus(b.heup, { r: [0, -.55, 0] }), romp: plus(b.romp, [.07, 0, .06 * golf(q)]), armR: [-.5 * c + .1, .28, 0], elleboogR: .4 - .12 * c, armL: [.5 * c + .1, .28, 0], elleboogL: .4 + .12 * c, boom: [.06 * golf(q * 2), 0, .1 * golf(q, .1)], runen: .35 + .1 * golf(q) }; };
const reusRust = q => plus(R_STA, { heup: { p: [0, -.012 * golf(q), 0] }, romp: [-.025 * golf(q), 0, 0], hoofd: [.03 * golf(q, -.1), 0, 0], armR: [0, .03 * golf(q), 0], armL: [0, .03 * golf(q), 0], boom: [0, 0, .05 * golf(q)], runen: .4 + .25 * golf(q) });
function reusSlag(q) { return { ...sleutels(q, [[0, R_STA],
  [.29, { heup: { p: [0, 0, -.08], r: [-.1, -.85, 0] }, romp: [-.22, -.4, 0], hoofd: [.15, .5, 0], stapL: [.05, .18, .24, -.2, .2], stapR: [-.06, 0, -.12, 0, -.4], armR: [2.8, .35, 0], elleboogR: .8, armL: [.8, .4, 0], elleboogL: .7 }, uit],
  [.444, { heup: { p: [0, -.2, .18], r: [.3, -.38, 0] }, romp: [.5, .22, 0], hoofd: [-.35, -.05, 0], stapL: [.05, 0, .46, 0, .15], stapR: [-.06, 0, -.14, .12, -.4], armR: [1.0, .0, .12], elleboogR: .1, armL: [-.5, .4, 0], elleboogL: .5 }, aan],
  [.61, { heup: { p: [0, -.22, .18], r: [.32, -.36, 0] }, romp: [.52, .24, 0], hoofd: [-.35, -.05, 0], stapL: [.05, 0, .46, 0, .15], stapR: [-.06, 0, -.14, .12, -.4], armR: [.95, .0, .12], elleboogR: .12, armL: [-.5, .4, 0], elleboogL: .5 }, uit],
  [.83, { heup: { p: [0, -.1, .06], r: [.14, -.5, 0] }, romp: [.22, .03, 0], hoofd: [-.12, 0, 0], stapL: [.05, 0, .3, 0, .2], stapR: [-.06, 0, -.12, 0, -.4], armR: [.5, .25, 0], elleboogR: .5, armL: [0, .3, 0], elleboogL: .45 }, zacht], [1, R_STA]]), veeg: q, klap: klem((q - .41) / .45), boom: [.2 * puls(q, .3, .2, .15) - .25 * puls(q, .52, .1, .25), 0, 0], runen: .4 + .7 * puls(q, .42, .25, .3) }; }

/* ================= jonge draak ================= */
function bouwDraak() {
  const f = new Figuur(), schub = stof(0xe8562a, { ruw: .55, spiegel: .4 }), schubD = stof(0xb03a1e, { ruw: .55 }), buik = stof(0xffd98a, { ruw: .6 }), huid = mat(0xffa53a, { ruw: .6 }), vinger = mat(0xb03a1e, { ruw: .6 }), been = mat(0xfff0cf, { ruw: .4 }), roze = mat(0xb03040, { ruw: .5 });
  f.bot('koers', 'wortel', [0, .62, 0], { rust: [0, -.28, 0] }); f.bot('lijf', 'koers', NUL, { rust: [-.32, 0, 0] });
  f.bot('nek', 'lijf', [0, .12, .4], { rust: [-.35, 0, 0] }); f.bot('nek2', 'nek', [0, .1, .26], { rust: [.35, 0, 0] }); f.bot('kop', 'nek2', [0, .1, .2], { rust: [.3, 0, 0] }); f.bot('kaak', 'kop', [0, -.09, .1]);
  f.hang('lijf', bol(.35, schub, { pos: [0, 0, .16], schaal: [1, 1, 1.12] }), bol(.31, schub, { pos: [0, -.03, -.22], schaal: [1, .95, 1.2] }), bol(.29, buik, { pos: [0, -.12, .1], schaal: [.88, .85, 1.45] }), ...[.32, .12, -.08, -.28].map(z => ring(.29 - .03 * Math.abs(z - .1), .018, stof(0xe8b060), { pos: [0, -.12, z], schaal: [.88, .9, 1], boog: PI, rot: [0, 0, PI], schaduw: false })),
    ...[[.3, .33, .2], [.1, .36, .22], [-.12, .32, .2], [-.34, .26, .17]].map(([z, y, h]) => pluk(.085, h, huid, { pos: [0, y + .04, z], naar: [0, 1, -.6], plat: .4 })));
  f.hang('nek', capsule(.19, .24, schub, { pos: [0, .05, .12], rot: [1.2, 0, 0] }), bol(.14, buik, { pos: [0, -.05, .16], schaal: [1, 1, 1.4] }), pluk(.075, .18, huid, { pos: [0, .24, .06], naar: [0, 1, -.6], plat: .4 }), groep({ pos: [0, .03, .1], rot: [.95, 0, 0] }, halsdoek(.215, { punt: .34, dik: .065, hang: -.55 })));
  f.hang('nek2', capsule(.165, .16, schub, { pos: [0, .04, .08], rot: [1.1, 0, 0] }), pluk(.07, .17, huid, { pos: [0, .2, .02], naar: [0, 1, -.6], plat: .4 }));
  f.hang('kop', bol(.24, schub, { pos: [0, .05, .06], schaal: [1.05, .95, 1.05] }), bol(.165, schub, { pos: [0, -.0, .3], schaal: [1, .72, 1.15] }), bol(.06, schubD, { pos: [.07, .08, .42] }), bol(.06, schubD, { pos: [-.07, .08, .42] }), bol(.024, inkt, { pos: [.07, .085, .472], schaduw: false }), bol(.024, inkt, { pos: [-.07, .085, .472], schaduw: false }), pluk(.07, .18, huid, { pos: [0, .3, -.02], naar: [0, 1, -.7], plat: .4 }));
  f.hang('kaak', bol(.13, buik, { pos: [0, -.02, .19], schaal: [1, .42, 1.45] }), bol(.08, roze, { pos: [0, .02, .18], schaal: [1, .35, 1.6] }));
  for (const [z, s] of ZIJ) {
    f.hang('kop', hoorn([[s * .13, .2, -.04], [s * .2, .34, -.14], [s * .23, .42, -.32]], [.058, .042, .012], been), pluk(.1, .26, huid, { pos: [s * .27, .04, -.06], naar: [s, .15, -.7], plat: .35 }), dieroog(.08, 0xffd23a, [s * .165, .12, .2], s * .55), doos(.16, .045, .08, schubD, { rond: .02, pos: [s * .165, .205, .2], rot: [0, s * .5, s * .2], schaduw: false }), tand(.026, .075, { pos: [s * .1, -.09, .38] }), tand(.022, .06, { pos: [s * .13, -.08, .28] }));
    f.bot('been' + z, 'lijf', [s * .22, -.16, -.22], { rust: [.75, 0, 0] }); f.hang('been' + z, bol(.16, schub, { schaal: [.8, 1.15, 1] }), capsule(.065, .14, schub, { pos: [0, -.2, -.02] }), bol(.09, schubD, { pos: [0, -.31, .03], schaal: [1, .6, 1.3] }), ...[-.045, .045].map(x => tand(.024, .08, { pos: [x, -.33, .14], naar: [0, -.4, 1] })));
    f.bot('poot' + z, 'lijf', [s * .24, -.18, .28], { rust: [.35, 0, 0] }); f.hang('poot' + z, capsule(.06, .16, schub, { pos: [0, -.1, 0] }), bol(.07, schubD, { pos: [0, -.21, .02] }), ...[-.035, .035].map(x => tand(.02, .07, { pos: [x, -.25, .06], naar: [0, -.7, .7] })));
    vleugel(f, z, 'lijf', [s * .2, .22, .16], { arm: .52, hand: .72, koorde: .82, huid, vinger, dik: .036, rust: [.32, 0, 0] });
  }
  const b = staart(f, 'staart', 'lijf', [0, -.02, -.5], { n: 5, lengte: .22, stralen: [.2, .16, .115, .08, .05, .03], mat: schub, rust: [-1.7, 0, 0], krul: [.13, 0], sleep: .05, wind: .13, golven: 1, windZ: 1.1, max: .5 });
  f.hang(b[4], pers([[0, .34], [.15, .14], [.05, .05], [0, -.02], [-.05, .05], [-.15, .14]], .05, huid, { pos: [0, .16, 0], rot: [0, .4, 0] }));
  for (const [i, h] of [[1, .13], [2, .11], [3, .09]]) f.hang(b[i], pluk(.05, h * 1.5, huid, { pos: [0, .1, -.16 + .03 * i], naar: [0, .3, -1], plat: .4 }));
  vuurstoot(f, 'adem', 'kop', { plek: [0, -.04, .5], richting: [0, -.02, 1], lengte: 1.1, breed: .58, n: 14 }); lichtpunt(f, 'keel', 'kop', [0, -.04, .42], 0xffb040, .6, 0, { kern: .3 });
  return f.klaar();
}
const SL = { midden: .32, uitslag: .62, vouw: .4, knik: .05, veeg: .14 };
const draakLoop = q0 => { const q = q0 + .5; return { ...slag(q, SL), koers: { p: [0, .07 * Math.sin(TAU * (q - .12)), 0], r: [0, 0, 0] }, lijf: [.06 * Math.cos(TAU * q), 0, 0], nek: [-.06 * Math.cos(TAU * (q - .1)), 0, 0], kop: [.05 * Math.cos(TAU * (q - .2)), -.15, 0], kaak: [.1, 0, 0], beenL: [.12 * golf(q), 0, 0], beenR: [.12 * golf(q, .1), 0, 0] }; };
const draakVuur = q => ({ ...draakLoop(q), ...sleutels(q, [[0, { lijf: draakLoop(0).lijf, nek: draakLoop(0).nek, nek2: NUL, kop: draakLoop(0).kop, kaak: [.1, 0, 0] }],
  [.28, { lijf: [-.25, 0, 0], nek: [-.55, 0, 0], nek2: [-.15, 0, 0], kop: [.45, -.15, 0], kaak: [.25, 0, 0] }, uit],
  [.42, { lijf: [.02, 0, 0], nek: [.3, 0, 0], nek2: [.1, 0, 0], kop: [-.1, -.05, 0], kaak: [.75, 0, 0] }, aan],
  [.78, { lijf: [.02, 0, 0], nek: [.26, 0, 0], nek2: [.08, 0, 0], kop: [-.06, 0, 0], kaak: [.7, 0, 0] }, recht], [1, { lijf: draakLoop(0).lijf, nek: draakLoop(0).nek, nek2: NUL, kop: draakLoop(0).kop, kaak: [.1, 0, 0] }]]), koers: { p: draakLoop(q).koers.p, r: [0, .24 * puls(q, .55, .3, .4), 0] }, adem: klem((q - .34) / .56), keel: 1.1 * puls(q, .36, .2, .3) });

/* ================= valk ================= */
function bouwValk() {
  const f = new Figuur(), dek = stof(0xc87a3a), veer = stof(0x8f5128), punt = stof(0x4a2f22), room = stof(0xfff0d0), stip = stof(0xa8653a), geel = mat(0xffc02e, { ruw: .45 }), snavel = mat(0x3a3f4e, { ruw: .4 });
  f.bot('koers', 'wortel', [0, .46, 0], { rust: [0, -.4, 0] }); f.bot('lijf', 'koers', NUL, { rust: [1.0, 0, 0] }); f.bot('kop', 'lijf', [0, .3, .02], { rust: [-.85, 0, 0] }); f.bot('waaier', 'lijf', [0, -.26, -.04], { rust: [.1, 0, 0] });
  f.hang('lijf', bol(.2, dek, { schaal: [.98, 1.55, .92] }), bol(.165, room, { pos: [0, .03, .075], schaal: [.95, 1.55, .85] }), ...[[-.07, .1], [.05, .12], [-.02, .0], [.08, .0], [-.09, -.05], [.02, -.12]].map(([x, y]) => bol(.024, stip, { pos: [x, y, .212 - .3 * (y * y + x * x)], schaal: [.8, 1.5, .5], schaduw: false })));
  f.hang('kop', bol(.18, dek, { pos: [0, .055, .01], schaal: [1, .98, 1.03] }), bol(.13, room, { pos: [0, .0, .07], schaal: [1, .85, .95] }), hoorn([[0, .06, .16], [0, .05, .26], [0, -.02, .3]], [.06, .045, .01], snavel), bol(.05, geel, { pos: [0, .06, .165], schaal: [1.1, .8, .8] }), pluk(.06, .16, veer, { pos: [0, .17, -.08], naar: [0, .5, -1] }),
    groep({ pos: [0, -.075, -.01], rot: [.35, 0, 0] }, ring(.13, .042, BL, { rot: [PI / 2, 0, 0] }), bol(.04, OR, { pos: [-.03, 0, .14] })));
  for (const [z, s] of ZIJ) {
    f.hang('kop', dieroog(.058, 0xffc02e, [s * .108, .085, .125], s * .55), stok([s * .1, .02, .13], [s * .1, -.06, .1], .022, punt, { schaduw: false }));
    f.bot('been' + z, 'lijf', [s * .085, -.16, .1], { rust: [-.5, 0, 0] });
    f.hang('been' + z, bol(.07, room, { pos: [0, -.03, 0], schaal: [1, 1.4, 1] }), cilinder(.045, .045, .06, BL, { pos: [0, -.12, 0], zijden: 12 }), stok([0, -.12, -.03], [s * .02, -.2, -.17], .018, leer(ORANJE)), capsule(.024, .07, geel, { pos: [0, -.17, 0] }), ...[-.045, 0, .045].map(x => stok([0, -.21, 0], [x, -.25, .07], .019, geel)), ...[-.045, 0, .045].map(x => tand(.018, .05, { mat: snavel, pos: [x * 1.1, -.27, .085], naar: [0, -1, .4] })));
    veervleugel(f, z, 'koers', [s * .12, .1, .08], { arm: .36, hand: .4, koorde: .38, dek, veer, punt, licht: stof(0xe8a860) });
  }
  for (let i = -2; i <= 2; i++) f.hang('waaier', groep({ rot: [0, 0, i * .2] }, bol(1, i % 2 ? dek : veer, { pos: [0, -.17, -.004 * Math.abs(i)], schaal: [.05, .2, .02] }), bol(1, punt, { pos: [0, -.3, 0], schaal: [.046, .045, .024] }), bol(1, room, { pos: [0, -.36, 0], schaal: [.036, .025, .022] })));
  lichtpunt(f, 'flits', 'koers', [0, -.12, .5], 0xfff3c0, .7, 0, { kern: .3, stralen: 6 });
  f.klaar(); return f;
}
const VS = { midden: .3, uitslag: .7, vouw: .4, knik: .02, veeg: .16 };
const valkLoop = q0 => { const q = q0 + .5; return { ...slag(q, VS), koers: { p: [0, .05 * Math.sin(TAU * (q - .12)), 0], r: NUL }, lijf: [.06 * Math.cos(TAU * q), 0, 0], kop: [-.05 * Math.cos(TAU * q), .1, 0], waaier: [.08 * golf(q), 0, 0], beenL: NUL, beenR: NUL }; };
const valkDuik = q => ({ ...sleutels(q, [[0, valkLoop(0)],
  [.2, { vleugelL: [0, .1, 1.15], vleugelR: [0, -.1, -1.15], vleugeltipL: [0, 0, .25], vleugeltipR: [0, 0, -.25], koers: { p: [0, .3, -.14], r: [-.15, 0, 0] }, lijf: [-.35, 0, 0], kop: [.4, .1, 0], waaier: [.35, 0, 0], beenL: [.2, 0, 0], beenR: [.2, 0, 0] }, uit],
  [.34, { vleugelL: [0, .75, .55], vleugelR: [0, -.75, -.55], vleugeltipL: [0, .5, .1], vleugeltipR: [0, -.5, -.1], koers: { p: [0, .14, .1], r: [.6, 0, 0] }, lijf: [.3, 0, 0], kop: [-.1, .1, 0], waaier: NUL, beenL: [-.3, 0, 0], beenR: [-.3, 0, 0] }, aan],
  [.444, { vleugelL: [0, .3, .95], vleugelR: [0, -.3, -.95], vleugeltipL: [0, .3, .2], vleugeltipR: [0, -.3, -.2], koers: { p: [0, -.12, .32], r: [-.1, 0, 0] }, lijf: [-.75, 0, 0], kop: [.7, .1, 0], waaier: [.5, 0, 0], beenL: [-1.15, 0, .15], beenR: [-1.15, 0, -.15] }, recht],
  [.66, { vleugelL: [0, 0, -.3], vleugelR: [0, 0, .3], vleugeltipL: [0, 0, -.35], vleugeltipR: [0, 0, .35], koers: { p: [0, .08, .18], r: [-.15, 0, 0] }, lijf: [-.4, 0, 0], kop: [.4, .1, 0], waaier: [.3, 0, 0], beenL: [-.5, 0, 0], beenR: [-.5, 0, 0] }, zacht],
  [.82, { vleugelL: [0, 0, .85], vleugelR: [0, 0, -.85], vleugeltipL: [0, 0, .3], vleugeltipR: [0, 0, -.3], koers: { p: [0, .03, .08], r: NUL }, lijf: [-.1, 0, 0], kop: [.1, .1, 0], waaier: [.1, 0, 0], beenL: NUL, beenR: NUL }, zacht], [1, valkLoop(0)]]), flits: .9 * puls(q, .47, .06, .2) });

/* ================= de lijst ================= */
const cos32 = .848, sin60 = .866;
/** hoogte = veldpunten van het rustbeeld, kruin = gemeten hoogte van het model in eenheden (beeldhoogte / cos 32); cyclus = weg per loopcyclus in modeleenheden */
const dier = (id, cel, zoom, ank, hoogte, kruin, bouw, cyclus, loop, slagen, rust, o = {}) => ({ id: 'bond-' + id, cel, zoom, anker: ank, veld: { hoogte, kruin }, bouw, kwaliteit: o.kwaliteit ?? 86, pas: cyclus ? +(cyclus * sin60 * hoogte / (kruin * cos32)).toFixed(2) : undefined,
  anim: { loop: { beelden: 8, fps: loop[0], lus: true, pose: loop[1], snelheid: loop[2] ? [0, 0, loop[2]] : undefined }, aanval: { beelden: slagen[0], fps: slagen[1], raak: 4 / slagen[0], pose: totRust(slagen[2], slagen[0], 4 / slagen[0]) },
    ...(rust ? { rust: { beelden: 4, fps: rust[0], lus: true, pose: rust[1] } } : {}) } });
export default [
  dier('wolf', 128, 1.3, [.5, .78125], 22, 1.310, bouwWolf, .54 / .42, [16, wolfLoop, 2.6], [9, 13, wolfBeet], [5, wolfRust]),
  dier('ever', 128, 1.2, [.5, .78125], 24, 1.337, bouwEver, .4 / .45, [16, everLoop, 1.6], [9, 12, everStoot], [5, everRust]),
  dier('beer', 192, 1.12, [.5, .8125], 38, 1.540, bouwBeer, 1, [11, beerLoop, 1.2], [9, 11, beerSlag], [4, beerRust]),
  dier('ijsgolem', 192, 1.0, [.5, .75], 40, 2.206, bouwGolem, .88, [10, golemLoop, 0], [9, 10, golemSlag], [4, golemRust], { kwaliteit: 78 }),
  dier('storm', 128, 1.02, [.5, .8125], 32, 2.569, bouwStorm, 0, [10, stormLoop, 1.2], [9, 12, stormSlag], [6, stormRust]),
  dier('vuurgeest', 128, 1.5, [.5, .84375], 16, 1.223, bouwVuurgeest, .8, [14, vuurLoop, 1], [8, 12, vuurSprong], [7, vuurRust], { kwaliteit: 78 }),
  dier('reus', 192, .85, [.5, .75], 56, 2.492, bouwReus, 1.04, [8, reusLoop, 0], [9, 10, reusSlag], [4, reusRust], { kwaliteit: 82 }),
  dier('draak', 192, .92, [.40625, .734375], 34, 1.756, bouwDraak, 0, [11, draakLoop, 1.4], [9, 11, draakVuur], null),
  dier('valk', 128, 1.35, [.5, .8125], 16, 0.849, bouwValk, 0, [16, valkLoop, 1.6], [9, 13, valkDuik], null)
];
