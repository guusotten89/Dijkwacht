/* Dijkwacht: de figuren van de zestig geheimen (dijkwacht/geheimen.js). Eigen ontwerp. Alles heet geh-<naam>.
   Vaste afspraak: wie een geheim is, kijkt jou aan. KIJK is de draai waarmee iets recht naar de camera staat; WORT(d) draait de hele figuur zo.
   E = veldpunten per modeleenheid. Beelden van een animatie met X(...) spelen een keer en blijven op het laatste beeld staan. */
import { Figuur, THREE, bol, capsule, doos, cilinder, kegel, ring, draai, buis, pers, groep, gloed, slang, stof, leer, metaal, glans, lichtgevend, mat, bolkap, bolstuk, ster, TAU } from '../lib/figuur.js';
import { mens, gezicht, opHoofd } from '../lib/mens.js';
import { sleutels, plus, loopbenen, golf, klem, uit, aan, zacht } from '../lib/animatie.js';
import { oog, oogOp, tand, pluk, langs, stok, hoorn, staart } from '../lib/wezen.js';
import { strohoed, muts, kinbaard, puntmuts, haardos } from '../lib/uitrusting-troepen.js';
import { langebaard, blad } from '../lib/uitrusting-volken.js';
import { mosplak, graspol, bloem, rots, vlakmat } from '../lib/bond-delen.js';
import { kist, ton, loof, tinten } from '../lib/gebouw.js';
import { PI, NUL, ZIJ, INKT } from '../lib/leven-delen.js';

const KIJK = -1.05, W = (d = 0, o = {}) => ({ r: [o.x || 0, KIJK + d, o.z || 0], p: o.p || NUL, s: o.s ?? 1 });
const L = (beelden, fps, pose, snel) => ({ beelden, fps, lus: true, pose, snelheid: snel ? [0, 0, snel] : undefined }), X = (beelden, fps, raak, pose) => ({ beelden, fps, raak: raak / beelden, pose });
const eind = n => q => Math.min(1, q * n / (n - 1));      // laatste beeld is precies het einde
const def = (id, cel, zoom, E, bouw, anim, o = {}) => ({ id: 'geh-' + id, cel, zoom, anker: o.anker, schaal: +(E / (36 * cel / 128 * zoom)).toFixed(4), kwaliteit: o.k ?? 78, pas: o.weg ? o.weg * .866 * E : undefined, bouw, anim });
const doorzichtig = (k, a, o) => { const m = mat(k, o).clone(); m.transparent = true; m.opacity = a; m.depthWrite = false; return m; };
const goud = metaal(0xf5c236, { ruw: .34 }), ijzer = metaal(0x4a5266, { ruw: .42 }), zilver = metaal(0xdfe8f2, { ruw: .3 }), hout = leer(0x9a673a, { ruw: .8 }), houtD = leer(0x6a4428, { ruw: .82 }), houtL = leer(0xc79a5e, { ruw: .8 }), room = stof(0xfff6e2), donker = mat(0x20263c, { ruw: .9 });
const keuze = (f, naam, sets, start = 0) => f.regelaar(naam, start, w => sets.forEach((l, i) => l.forEach(x => { x.visible = i === w; })));

/* ---------- 1 vogelverschrikker ---------- */
function bouwVerschrikker() {
  const f = new Figuur(), jas = stof(0xb8452f), ruit = stof(0xf0c860), ruit2 = stof(0x2f5a8a), stro = stof(0xf2cf62), stroD = stof(0xd2a53a), zak = stof(0xf0d9a8), broek = stof(0x3f5f8f);
  f.hang('wortel', stok([0, -.02, 0], [0, 1.3, 0], .055, hout), graspol(.24, { pos: [.1, 0, .08] }), graspol(.18, { pos: [-.12, 0, -.05] }), rots(.1, stof(0xa09a8c), { pos: [-.14, .03, .16] }));
  f.bot('lijf', 'wortel', [0, .78, 0]); f.bot('kop', 'lijf', [0, .74, .02]); f.bot('hoed', 'kop', [0, .43, -.1], { rust: [-.42, 0, 0] });
  f.hang('lijf', stok([-.86, .5, 0], [.86, .5, 0], .045, hout), draai([[.22, -.14], [.3, -.05], [.27, .22], [.29, .5], [.16, .66], [.03, .7]], jas, { schaal: [1.05, 1, .72] }));
  for (const [x, k] of [[-.13, ruit], [.07, ruit2], [.2, ruit]]) f.hang('lijf', buis([[x, -.1, .235], [x * .96, .2, .225], [x * .9, .55, .17]], .017, k));
  for (const y of [.02, .22, .42]) f.hang('lijf', ring(.276 - (y > .3 ? .0 : .0), .016, y === .22 ? ruit2 : ruit, { pos: [0, y, 0], rot: [PI / 2, 0, 0], schaal: [1.06, .75, 1] }));
  f.hang('lijf', doos(.16, .15, .04, stof(0x5f9a4a), { pos: [.13, .1, .23], rot: [0, .2, .1], rond: .02 }));
  for (const [, s] of ZIJ) f.hang('lijf', langs(cilinder(.13, .1, .42, jas, { pos: [s * .42, .5, 0] }), [s, 0, 0]), ring(.105, .03, ruit, { pos: [s * .62, .5, 0], rot: [0, PI / 2, 0] }), ...[-.5, 0, .5, 1.1, -1.1].map(h => pluk(.045, .3, h ? stro : stroD, { pos: [s * .76, .5 + h * .05, h * .04], naar: [s, h * .5, h * .3] })));
  f.hang('lijf', ...[-1, -.4, .4, 1].map(h => pluk(.05, .26, stro, { pos: [h * .16, -.2, .06], naar: [h * .25, -1, .1] })), ...[-1, -.3, .4, 1].map(h => pluk(.045, .2, stro, { pos: [h * .13, .7, .08], naar: [h * .9, .2, .5] })));
  f.hang('kop', bol(.31, zak, { pos: [0, .2, 0], schaal: [1, .98, .94] }), bol(.05, stof(0xe0824a), { pos: [0, .16, .3], schaal: [1, .8, .8] }), buis([[-.15, .1, .255], [-.05, .055, .29], [.06, .055, .29], [.15, .1, .255]], .016, donker), ...[-.1, 0, .1].map(x => stok([x, .04, .285], [x, .1, .285], .01, donker)));
  for (const [, s] of ZIJ) f.hang('kop', cilinder(.062, .062, .03, stof(s > 0 ? 0x1b2440 : 0x2b2a40), { pos: [s * .12, .25, .27], rot: [PI / 2, 0, s * -.4] }), bol(.016, lichtgevend(0xffffff, .9), { pos: [s * .12 - .02, .275, .295] }), ...[.5, 1.1, 1.7].map(h => pluk(.03, .2, stro, { pos: [s * .29, .26 - h * .05, -.02], naar: [s * .7, -1, .2] })));
  f.hang('hoed', draai([[0, 0], [.36, -.02], [.42, -.05], [.44, -.03], [.37, .02], [.29, .03], [.26, .2], [.17, .33], [.03, .36], [0, .36]], stof(0x7a5638), { glad: true }), ring(.285, .035, stof(0xe05a3a), { pos: [0, .055, 0], rot: [PI / 2, 0, 0] }), bloem(.06, { kleur: 0xffffff, steel: .12, pos: [.24, .07, .14], rot: [.3, 0, -.4] }));
  return f.klaar();
}
const vsRust = { wortel: { r: [0, -.35, .04] }, kop: [.24, .3, .1], hoed: { r: [-.05, 0, .08] } };
const vsKijk = { wortel: { r: [0, -.35, .04] }, kop: [-.34, KIJK + .35, -.06], hoed: { r: [-.05, 0, .02] } };
const verschrikkerAnim = {
  rust: L(1, 1, () => vsRust),
  kijk: X(7, 8, 4, q => sleutels(eind(7)(q), [[0, vsRust], [.8, vsKijk, zacht], [1, vsKijk]])),
  buig: X(9, 9, 5, q => sleutels(eind(9)(q), [[0, vsKijk], [.4, { ...vsKijk, lijf: [.75, -.5, 0], hoed: { r: [.5, 0, .1], p: [0, .05, .1] } }, uit], [.7, { ...vsKijk, lijf: [.6, -.5, 0], hoed: { r: [1.4, 0, .6], p: [.05, -.35, .55] } }, aan], [1, { ...vsKijk, lijf: [.05, -.2, 0], kop: [-.34, -.62, .12], hoed: { r: [.0, 0, .1], p: [0, .02, 0] } }, uit]])),
  wuif: L(8, 7, q => ({ wortel: { r: [.02 * golf(q), -.55, .05 + .06 * golf(q)] }, lijf: [0, .1 * golf(q, .1), .05 * golf(q, .15)], kop: [-.3, -.5, .1 * golf(q, .25)], hoed: { r: [-.05, 0, .05 * golf(q, .4)] } }))
};

/* ---------- 2 muisridder ---------- */
function bouwMuis() {
  const vacht = stof(0xa89a94), licht = stof(0xe8dcd2), f = mens({ maat: { heup: .38, spoor: .15, boven: .18, onder: .17, romp: .46, schouder: .26, schouderH: .34, arm: .2, pols: .19, kop: .38 }, kleur: { huid: vacht, lijf: metaal(0xb9c6d6, { ruw: .35 }), mouw: 0x9a3a3a, broek: 0x9a3a3a, laars: 0x6b4526, hand: vacht }, zonder: ['hoofd'] });
  const c = f.kop.c; f.hang('hoofd', bol(.36, vacht, { pos: c, schaal: [1, .92, 1] }), bol(.2, licht, { pos: [0, c[1] - .1, .3], schaal: [1, .8, 1.15] }), bol(.065, stof(0xe88a9a), { pos: [0, c[1] - .05, .53] }));
  for (const [, s] of ZIJ) f.hang('hoofd', bol(.23, vacht, { pos: [s * .35, c[1] + .3, -.06], schaal: [1, 1, .4], rot: [0, -s * .1, 0] }), bol(.155, stof(0xf2a8ac), { pos: [s * .35, c[1] + .3, .02], schaal: [1, 1, .3] }), bol(.068, glans(INKT), { pos: [s * .15, c[1] + .06, .315], schaal: [.85, 1.3, .6] }), bol(.024, lichtgevend(0xffffff, .9), { pos: [s * .15 - .025, c[1] + .11, .355] }), ...[-.06, .02].map(y => stok([s * .14, c[1] - .1 + y, .42], [s * .4, c[1] - .08 + y * 2.4, .36], .009, stof(0x5a4c48))));
  f.hang('hoofd', bolkap(.31, leer(0xa8713c), { pos: [0, c[1] + .14, -.01], hoek: 1.35, schaal: [1, 1.1, 1] }), ring(.3, .035, leer(0x7a4c26), { pos: [0, c[1] + .2, -.01], rot: [PI / 2, 0, 0] }), stok([0, c[1] + .46, 0], [.03, c[1] + .6, -.02], .028, leer(0x7a4c26)), pers([[0, 0], [.09, .3, .13, .12], [-.02, .36], [-.09, .1]], .03, stof(0xe0503a), { pos: [.04, c[1] + .5, -.1], rot: [0, 1.2, -.3] }));
  f.hang('romp', ring(.27, .04, leer(0x6b4526), { pos: [0, .05, 0], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] }), bol(.06, goud, { pos: [0, .06, .24] }), stok([-.18, .36, .13], [.18, .1, .22], .03, stof(0xe0503a)));
  f.hang('greepR', stok([0, -.12, 0], [0, .92, 0], .03, zilver), ring(.05, .02, zilver, { pos: [0, -.15, 0] }), ring(.075, .025, goud, { pos: [0, .07, 0], rot: [PI / 2, 0, 0] }));
  staart(f, 'staart', 'heup', [0, .02, -.2], { n: 5, lengte: .17, stralen: [.05, .045, .038, .03, .022, .012], mat: stof(0xe0a0a0), rust: [-1.9, 0, 0], krul: [.35, 0], wind: .12 });
  return f.klaar();
}
const muRust = { wortel: { r: [0, -.35, 0] }, armR: [.7, .25, 0], elleboogR: .9, armL: [.15, .25, 0], elleboogL: .6, hoofd: [0, -.45, 0], greepR: [-.75, 0, -.1] };
const muisAnim = {
  rust: L(8, 6, q => plus(muRust, { hoofd: [.03 * golf(q * 2), .1 * golf(q), .05 * golf(q)], romp: { p: [0, .012 * golf(q), 0] }, elleboogL: .15 * golf(q) })),
  groet: X(7, 10, 3, q => sleutels(eind(7)(q), [[0, muRust], [.35, { ...muRust, romp: { p: [0, .16, 0] }, hoofd: [-.15, -.65, 0], armL: [1.4, .6, 0], elleboogL: 1.6, armR: [1.2, .3, 0] }, uit], [.6, { ...muRust, hoofd: [0, -.68, .08], armL: [1.9, .55, 0], elleboogL: 2.15 }, aan], [1, { ...muRust, hoofd: [0, -.68, .08], armL: [1.9, .55, 0], elleboogL: 2.15 }]])),
  kniel: X(8, 9, 4, q => sleutels(eind(8)(q), [[0, muRust], [.55, { ...muRust, heup: { p: [0, -.16, 0] }, stapL: [0, 0, .2], stapR: [0, .02, -.2, .8], romp: [.3, 0, 0], hoofd: [.3, -.55, 0], armR: [1.1, .1, 0], elleboogR: .5, greepR: [1.4, 0, 0] }, zacht], [1, { ...muRust, heup: { p: [0, -.16, 0] }, stapL: [0, 0, .2], stapR: [0, .02, -.2, .8], romp: [.22, 0, 0], hoofd: [.05, -.62, 0], armR: [1.1, .1, 0], elleboogR: .5, greepR: [1.4, 0, 0] }]]))
};

/* ---------- 3 mol ---------- */
function bouwMol() {
  const f = new Figuur(), aarde = stof(0x7a5236), aardeL = stof(0x9a6c46), vacht = stof(0x4a4458), roze = stof(0xf0a0a4);
  f.bot('hoop', 'wortel', [0, 0, 0]); f.hang('hoop', draai([[.78, 0], [.66, .1], [.46, .27], [.24, .38], [0, .42]], aarde, { zijden: 22 }), ...Array.from({ length: 17 }, (_, i) => { const a = i * 2.4, u = .3 + .5 * ((i * 7) % 10) / 10; return rots(.1 + .05 * ((i * 3) % 4) / 3, i % 3 ? aardeL : aarde, { zaad: i + 2, pos: [Math.cos(a) * u * .92, .4 * (1 - u * u * .95), Math.sin(a) * u * .92] }); }), graspol(.17, { pos: [.62, .02, .3] }), graspol(.15, { pos: [-.6, .02, .32] }));
  f.bot('mol', 'wortel', [0, .3, 0]); f.regelaar('weg', 0, w => { f.g.mol.visible = w < .5; }); f.hang('mol', capsule(.25, .2, vacht, { pos: [0, .08, 0] }), bol(.29, vacht, { pos: [0, .38, .03], schaal: [1, .95, 1.05] }), langs(kegel(.15, .3, vacht, { pos: [0, .34, .32] }), [0, -.05, 1]), bol(.075, roze, { pos: [0, .335, .47] }), bol(.13, stof(0x6a6278), { pos: [0, .06, .2], schaal: [1.1, 1.2, .5] }));
  for (const [, s] of ZIJ) f.hang('mol', bol(.052, glans(INKT), { pos: [s * .12, .43, .265], schaal: [.9, 1.2, .6] }), bol(.018, lichtgevend(0xffffff, .9), { pos: [s * .12 - .02, .46, .3] }), ring(.078, .014, goud, { pos: [s * .12, .43, .285] }), bol(.12, roze, { pos: [s * .3, .12, .22], schaal: [1.15, .5, .8], rot: [.6, 0, s * .4] }), ...[-.5, 0, .5].map(h => tand(.028, .09, { pos: [s * .3 + h * .11, .1, .33], naar: [h * .3, -.2, 1] })));
  f.hang('mol', bolkap(.3, stof(0xf2b632), { pos: [0, .42, .0], hoek: 1.3, schaal: [1, .95, 1] }), ring(.3, .03, stof(0xc98a1c), { pos: [0, .49, .0], rot: [PI / 2, 0, 0] }), cilinder(.075, .06, .1, ijzer, { pos: [0, .62, .23], rot: [1.25, 0, 0] }), bol(.062, lichtgevend(0xfff0a8, 1.3), { pos: [0, .64, .28] }));
  const g = gloed(0xffe27a, 1.1, .6); g.position.set(0, .65, .36); f.hang('mol', g);
  return f.klaar();
}
const molWeg = { p: [0, -.42, 0], r: [0, KIJK, 0], s: .55 }, molOp = { p: [0, .05, 0], r: [0, KIJK, 0], s: 1 };
const molAnim = {
  bol: X(8, 10, 4, q => { const e = eind(8)(q), k = .12 + .88 * zacht(klem(e * 1.25)); return { hoop: { p: NUL, r: [0, 0, .05 * Math.sin(e * 25) * (1 - e)], s: [.45 + .55 * k, k * (1 + .12 * Math.sin(e * PI)), .45 + .55 * k] }, mol: molWeg, weg: 1 }; }),
  kijk: X(9, 9, 4, q => sleutels(eind(9)(q), [[0, { mol: molWeg }], [.35, { mol: { ...molOp, p: [0, .16, 0] } }, uit], [.5, { mol: molOp }, zacht], [.7, { mol: { ...molOp, r: [0, KIJK, .12] } }, zacht], [1, { mol: { ...molOp, r: [0, KIJK, 0] } }, zacht]])),
  duik: X(7, 11, 3, q => sleutels(eind(7)(q), [[0, { mol: molOp }], [.45, { mol: molWeg, weg: .4 }, aan], [1, { mol: molWeg, hoop: { p: NUL, r: NUL, s: [.6, .14, .6] }, weg: 1.4 }, zacht]]))
};

/* ---------- 4 sliert: de verlegen langnek ---------- */
function bouwSliert() {
  const f = new Figuur(), v = mat(0x4fa7a0, { ruw: .45, spiegel: .45 }), b = mat(0xd8f0c8, { ruw: .5 }), d = mat(0x2f7a80, { ruw: .5 }), blos = stof(0xff9aa0);
  f.bot('lijf', 'wortel', [0, .06, -.35]); f.hang('lijf', bol(.62, v, { schaal: [.85, .62, 1.3], pos: [0, .02, -.2] }), bol(.34, v, { schaal: [.8, .62, 1.1], pos: [0, .04, -1.05] }), ...[-.7, -.3, .1].map((z, i) => pluk(.13 - i * .012, .24, d, { pos: [0, .42 - Math.abs(z + .3) * .2, z], naar: [0, 1, -.35], plat: .35 })));
  const n = []; for (let i = 0; i < 6; i++) { f.bot('nek' + i, i ? n[i - 1] : 'lijf', [0, i ? .34 : .1, i ? 0 : .42], { rust: [[.3, -.3, -.22, .06, .12, .16][i], 0, 0] }); n.push('nek' + i); }
  slang(f, n, { stralen: [.33, .25, .205, .185, .17, .17, .15], mat: v, punt: [0, .28, 0], zijden: 20, stappen: 30 });
  n.forEach((k, i) => i && f.hang(k, bol(.05, d, { pos: [.08, .1, -.15], schaal: [1, 1.3, .5] }), bol(.04, d, { pos: [-.09, .25, -.13], schaal: [1, 1.3, .5] })));
  f.bot('kop', 'nek5', [0, .3, .02], { rust: [-.14, 0, 0] });
  f.hang('kop', bol(.27, v, { pos: [0, .08, .06], schaal: [1, .92, 1.1] }), bol(.21, b, { pos: [0, -.02, .28], schaal: [1.08, .74, .95] }), bol(.024, d, { pos: [-.06, .06, .47] }), bol(.024, d, { pos: [.06, .06, .47] }), buis([[-.12, -.06, .44], [0, -.1, .485], [.12, -.06, .44]], .014, d));
  f.regelaar('schrik', 0, w => { for (const o of f.kijkers) o.scale.setScalar(1 + .32 * w); for (const o of f.wangen) o.visible = w > .3; }); f.kijkers = []; f.wangen = [];
  for (const [, s] of ZIJ) { const o = oog(.115, { wit: 0xffffff, iris: INKT, pupil: .72, pos: [s * .16, .2, .2], rot: [-.1, s * .32, 0] }), w = bol(.075, blos, { pos: [s * .19, .03, .33], schaal: [1, .7, .5] }); f.kijkers.push(o); f.wangen.push(w); f.hang('kop', o, w, langs(kegel(.07, .24, v, { pos: [s * .19, .37, -.04] }), [s * .75, 1, -.2]), bol(.05, blos, { pos: [s * .27, .47, -.06], schaal: [1, .8, .8] })); }
  return f.klaar();
}
const sliertBasis = { wortel: { r: [0, .1, 0], p: [0, 0, 0] } };
const sliertGolf = q => Object.fromEntries([0, 1, 2, 3, 4].map(i => ['nek' + i, [.045 * golf(q, i * .12), 0, .05 * golf(q, .25 + i * .1)]]));
const sliertAnim = {
  op: L(8, 6, q => ({ ...sliertBasis, ...sliertGolf(q), kop: [.02 * golf(q), -.55 + .25 * golf(q), .06 * golf(q)] })),
  kijk: L(8, 6, q => ({ ...sliertBasis, ...sliertGolf(q), kop: [.04, KIJK - .1, .1 + .06 * golf(q)] })),
  schrik: X(7, 10, 3, q => { const e = eind(7)(q); return { ...sliertBasis, nek1: [-.12 * Math.sin(PI * Math.min(1, e * 1.4)), 0, 0], nek3: [-.16 * Math.sin(PI * Math.min(1, e * 1.4)), 0, 0], kop: [.1 * e, KIJK - .1, .2 * e], schrik: Math.min(1, e * 2.2) }; })
};

/* ---------- 5 schildpad die een eiland speelt ---------- */
function palm(h, o = {}) {
  const st = leer(0xa8784a), g = groep(o, buis([[0, 0, 0], [.08, h * .4, 0], [.02, h * .75, .02], [-.1, h, .04]], .075, st), ...[.2, .4, .6, .8].map(y => ring(.078, .014, houtD, { pos: [.06 - (y > .6 ? (y - .5) * .22 : 0), h * y, .01], rot: [PI / 2, 0, 0] })), ...[0, 1, 2].map(i => bol(.075, leer(0x6b4526), { pos: [-.1 + Math.cos(i * 2.1) * .09, h - .07, .04 + Math.sin(i * 2.1) * .09] })));
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3, k = i % 2 ? stof(0x3f9a44) : stof(0x6ac04c); g.add(hoorn([[-.1, h, .04], [-.1 + Math.cos(a) * .32, h + .13, .04 + Math.sin(a) * .32], [-.1 + Math.cos(a) * .6, h + .02, .04 + Math.sin(a) * .6], [-.1 + Math.cos(a) * .74, h - .2, .04 + Math.sin(a) * .74]], [.05, .085, .07, .012], k)); }
  return g;
}
function bouwSchildpad() {
  const f = new Figuur(), schild = stof(0x6f9a4c), schildD = stof(0x4f7a3a), huid = mat(0x8fbf7a, { ruw: .5 }), zand = stof(0xecd296);
  f.bot('lijf', 'wortel', [0, 0, 0]);
  f.hang('lijf', draai([[1.3, -.05], [1.28, .06], [1.06, .15], [.9, .17]], zand, { zijden: 34 }), bol(1, schild, { pos: [0, .05, 0], schaal: [1.02, .5, 1.02] }));
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; f.hang('lijf', bol(.26, i % 2 ? schildD : stof(0x86b05a), { pos: [Math.cos(a) * .62, .39, Math.sin(a) * .62], schaal: [1, .42, 1], rot: [Math.sin(a) * .5, 0, -Math.cos(a) * .5] })); }
  f.hang('lijf', rots(.15, stof(0xa8a49a), { pos: [-.5, .5, .5], zaad: 3 }), graspol(.26, { pos: [.42, .46, .38] }), graspol(.22, { pos: [-.62, .38, .15] }), bloem(.06, { kleur: 0xff8fb0, pos: [-.25, .52, .42], steel: .08 }));
  f.bot('palm', 'lijf', [.12, .5, -.12]); const p1 = palm(1.25); f.hang('palm', p1);
  // kop aan de kant van de kijker
  f.bot('nek', 'lijf', [-.9, .02, .56], { rust: [0, KIJK, 0] }); f.bot('kop', 'nek', [0, .06, .22]);
  f.hang('nek', langs(capsule(.2, .4, huid), [0, .1, 1])); f.hang('kop', bol(.32, huid, { schaal: [1.08, .82, 1.05], pos: [0, .06, .1] }), buis([[-.18, -.02, .37], [0, -.07, .43], [.18, -.02, .37]], .018, stof(0x3f6a44)), bol(.02, stof(0x3f6a44), { pos: [-.05, .1, .44] }), bol(.02, stof(0x3f6a44), { pos: [.05, .1, .44] }));
  const open = [], dicht = []; for (const [, s] of ZIJ) { const o = oog(.105, { wit: 0xfff8dc, iris: INKT, pupil: .66, pos: [s * .17, .22, .27], rot: [-.15, s * .2, 0] }), d = groep({}, bol(.112, huid, { pos: [s * .17, .22, .27] }), capsule(.014, .12, stof(0x3f6a44), { pos: [s * .17, .2, .375], rot: [0, 0, PI / 2] })); open.push(o); dicht.push(d); f.hang('kop', o, d); }
  f.regelaar('wakker', 0, w => { open.forEach(o => { o.visible = w > .05; o.scale.set(1, Math.max(.1, w), 1); }); dicht.forEach(d => { d.visible = w <= .05; }); });
  for (const [x, z, h] of [[.95, .75, .7], [-.95, -.72, -2.4], [.95, -.75, 2.2]]) { const nm = 'vin' + (x > 0 ? 'R' : 'L') + (z > 0 ? 'v' : 'a'); f.bot(nm, 'lijf', [x, .0, z], { rust: [0, h, 0] }); (f.vinnen ??= []).push(f.g[nm]); f.hang(nm, bol(.34, huid, { pos: [0, .0, .16], schaal: [.6, .22, 1.1] })); }
  f.regelaar('vin', 0, w => f.vinnen.forEach(v => { v.visible = w > .5; })); const lijf = f.g.lijf.children.filter(k => k.name !== 'palm'); f.regelaar('alleenpalm', 0, w => { lijf.forEach(k => { if (w > .5) k.visible = false; else if (!f.vinnen.includes(k)) k.visible = true; }); });
  return f.klaar();
}
const spIn = { nek: { r: NUL, p: [.55, -.04, -.33], s: .75 } }, spUit = { nek: { r: NUL, p: NUL, s: 1 } };
const schildpadAnim = {
  rust: L(1, 1, () => ({ ...spIn, wakker: 0 })),
  knipper: X(10, 7, 4, q => ({ nek: { r: NUL, p: [.38, -.02, -.23], s: .85 }, wakker: [0, .25, .6, 1, 1, .1, 1, .8, .3, 0][Math.round(q * 10)] })),
  duik: X(8, 9, 4, q => sleutels(eind(8)(q), [[0, { ...spIn, wakker: 1 }], [.02, { ...spIn, wakker: 1, vin: 1 }], [.45, { ...spUit, vin: 1, kop: [-.25, 0, .1], wakker: 1, vinRv: [0, .5, 0], vinLa: [0, .5, 0] }, uit], [1, { ...spUit, vin: 1, kop: [-.1, 0, -.08], wakker: 1, vinRv: [0, -.4, 0], vinLa: [0, -.4, 0] }, zacht]])),
  palm: L(1, 1, () => ({ ...spIn, alleenpalm: 1, palm: { r: [.1, 0, -.22], p: [0, -.5, 0] } }))
};

/* ---------- 6 flessenpost ---------- */
function bouwFles() {
  const f = new Figuur(), glas = doorzichtig(0x4fc48a, .55, { ruw: .12, spiegel: 1 }), kurk = leer(0xc99a5e, { ruw: .9 });
  f.bot('fles', 'wortel', [0, .2, 0], { rust: [0, 0, 0] });
  const binnen = [groep({ pos: [0, .3, 0], rot: [0, .5, .12] }, cilinder(.13, .13, .5, room, { zijden: 16 }), ring(.132, .028, stof(0xd8382c), { rot: [PI / 2, 0, 0] })), groep({ pos: [.05, .12, .06] }, ring(.055, .02, goud, { pos: [0, 0, 0] }), stok([.05, 0, 0], [.18, .07, 0], .018, goud))];
  f.hang('fles', ...binnen, draai([[0, .0], [.22, .01], [.25, .08], [.25, .5], [.2, .62], [.095, .74], [.09, .95], [.115, .97], [.115, 1.02], [.09, 1.02]], glas, { zijden: 26 }), stok([-.17, .12, .19], [-.17, .5, .19], .022, lichtgevend(0xffffff, .7)));
  f.bot('kurk', 'fles', [0, 1.02, 0]); f.hang('kurk', cilinder(.09, .075, .16, kurk, { pos: [0, .03, 0] }));
  f.bot('brief', 'fles', [0, 1.05, 0]); const br = groep({}, doos(.5, .36, .025, room, { rond: .01, pos: [0, .3, 0] }), ...[.38, .3, .22].map((y, i) => doos(.32 - i * .05, .022, .01, stof(0x4a5a7a), { pos: [0, y, .017] }))), sl = groep({ pos: [.42, .1, .1], rot: [0, 0, -.5] }, ring(.1, .032, goud, { pos: [0, .22, 0] }), stok([0, .12, 0], [0, -.2, 0], .03, goud), doos(.1, .05, .04, goud, { pos: [.06, -.18, 0] }), doos(.08, .05, .04, goud, { pos: [.05, -.08, 0] }));
  f.hang('brief', br, sl); f.regelaar('open', 0, w => { br.visible = sl.visible = w > .3; binnen.forEach(b => { b.visible = w <= .3; }); });
  return f.klaar();
}
const flesAnim = {
  rust: L(8, 6, q => ({ wortel: W(0), fles: { r: [.15 * golf(q), 0, -1.05 + .12 * golf(q, .25)], p: [-.42, .02 * golf(q, .5), 0] } })),
  open: X(8, 9, 4, q => { const e = eind(8)(q), k = klem((e - .35) / .5); return { wortel: W(0), fles: { r: [0, 0, -1.05 + .75 * zacht(klem(e * 1.6))], p: [-.42 + .3 * zacht(klem(e * 1.6)), 0, 0] }, kurk: { p: [.3 * k, .75 * Math.sin(PI * k * .85), 0], r: [0, 0, -3 * k], s: k > .95 ? .01 : 1 }, open: e, brief: { p: [0, -.2 + .28 * k, 0], r: [0, 0, .3 * (1 - k) + .15], s: .3 + .7 * k } }; })
};

/* ---------- 7 voorwerpen ---------- */
function bouwVoorwerpen() {
  const f = new Figuur(); f.bot('ding', 'wortel', [0, 0, 0]);
  const sl = groep({ pos: [0, .16, 0], rot: [-.55, 0, .9] }, ring(.2, .062, goud, { pos: [0, .42, 0] }), ster(.1, lichtgevend(0xff6a5a, .5), { pos: [0, .42, .04] }), stok([0, .24, 0], [0, -.42, 0], .056, goud), doos(.2, .09, .08, goud, { pos: [.12, -.36, 0], rond: .02 }), doos(.16, .09, .08, goud, { pos: [.1, -.18, 0], rond: .02 }), ring(.075, .025, goud, { pos: [0, .2, 0], rot: [PI / 2, 0, 0] }));
  const g = gloed(0xc8ff8a, 1.7, .55), zd = groep({ pos: [0, .3, 0], rot: [0, 0, -.25] }, bol(.23, lichtgevend(0xd8ff9a, .75), { schaal: [.82, 1.15, .82] }), bolkap(.24, stof(0x7a5a2e), { hoek: 1.0, schaal: [.9, 1.15, .9] }), stok([0, .25, 0], [.06, .42, 0], .03, stof(0x7a5a2e)), blad(.3, .1, stof(0x6fc04a), { pos: [.06, .4, 0], rot: [0, 0, -.9] })); g.position.set(0, .3, .2);
  const ks = groep({ pos: [0, .02, 0], rot: [0, .5, 0] }, pers([[-.42, 0], [.42, 0], [.42, .34], [-.42, .16]], .46, stof(0xffcf3a, { ruw: .6 }), { rand: .03 }), pers([[-.43, .13], [.43, .315], [.43, .36], [-.43, .18]], .48, stof(0xf09a2a), { rand: .02 }), ...[[-.15, .08, .06], [.12, .13, .075], [.3, .22, .05], [.28, .07, .045]].map(([x, y, r]) => bol(r, stof(0xc98a1a), { pos: [x, y, .24], schaal: [1, 1, .3] })), ...[[.42, .2, -.08, .06], [.42, .1, .1, .045]].map(([x, y, z, r]) => bol(r, stof(0xc98a1a), { pos: [x, y, z], schaal: [.3, 1, 1] })));
  const ei = groep({ pos: [0, .34, 0], rot: [0, 0, .12] }, draai([[0, -.34], [.16, -.3], [.27, -.14], [.28, .02], [.22, .2], [.12, .32], [0, .37]], mat(0xf6e6cc, { ruw: .5 }), { zijden: 28, stappen: 26 }), ...[[.1, .1, .235, .05], [-.12, -.02, .24, .065], [.05, -.16, .235, .045], [-.05, .23, .165, .04], [-.2, .12, .13, .045], [.2, -.05, .18, .04]].map(([x, y, z, r], i) => bol(r, stof(i % 2 ? 0xd8582a : 0x8a5ac0), { pos: [x, y, z], schaal: [1, 1.1, .45], rot: [0, Math.atan2(x, z), 0] })));
  const nest = groep({}, ring(.34, .09, stof(0xa87a42), { pos: [0, .07, 0], rot: [PI / 2, 0, 0] }), ring(.36, .05, stof(0x7a5630), { pos: [0, .13, 0], rot: [PI / 2 + .1, 0, 0] }));
  f.hang('ding', sl, zd, g, ks, ei, nest); keuze(f, 'welk', [[sl], [zd, g], [ks], [ei, nest]]);
  return f.klaar();
}
const ding = i => L(4, 4, q => ({ wortel: W(0), welk: i, ding: { p: [0, i === 1 ? .04 + .04 * golf(q) : 0, 0], r: i === 3 ? [0, 0, .05 * golf(q)] : NUL } }));
const dingAnim = { sleutel: L(1, 1, () => ({ wortel: W(0), welk: 0 })), zaadje: ding(1), kaas: L(1, 1, () => ({ wortel: W(0), welk: 2 })), ei: ding(3) };

/* ---------- 8 kistje ---------- */
function bouwKistje() {
  const f = new Figuur(), k = [stof(0xb8783c), stof(0x9a5f2c)], donkerin = stof(0x3a2418);
  f.hang('wortel', doos(1.05, .46, .72, k[0], { rond: .03, pos: [0, .24, 0] }), doos(.93, .06, .6, donkerin, { pos: [0, .46, 0] }), ...[.15, .31].map(y => doos(1.07, .02, .74, k[1], { pos: [0, y, 0] })), ...[-.4, .4].map(x => doos(.1, .5, .77, ijzer, { rond: .015, pos: [x, .24, 0] })));
  const g = gloed(0xffd24a, 1.7, .0), schat = groep({ pos: [0, .46, 0] }, ...Array.from({ length: 12 }, (_, i) => bol(.1, goud, { pos: [((i * 5) % 9 - 4) * .095, .02 + (i % 3) * .03, ((i * 7) % 5 - 2) * .1], schaal: [1, .4, 1] })), bol(.13, glans(0xfff2f6, { ruw: .12 }), { pos: [.05, .12, .1] })); g.position.set(0, .6, .3);
  f.bot('deksel', 'wortel', [0, .47, -.35]); f.hang('deksel', bolstukDeksel(k, ijzer)); f.hang('wortel', schat, g, doos(.17, .2, .06, goud, { rond: .03, pos: [0, .4, .38] }), bol(.032, donker, { pos: [0, .42, .415] }), doos(.028, .07, .02, donker, { pos: [0, .38, .415] }));
  f.regelaar('licht', 0, w => { schat.visible = w > .05; g.material.uniforms.sterkte.value = w * .8; });
  return f.klaar();
}
function bolstukDeksel(k, ij) { const boog = r => { const p = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI; p.push([.36 - Math.cos(a) * r, Math.sin(a) * r * .72]); } return p; }; return groep({}, pers(boog(.37), 1.05, k[0], { rot: [0, -PI / 2, 0], rand: .02 }), ...[-.4, .4].map(x => groep({ pos: [x, 0, 0] }, pers(boog(.395), .1, ij, { rot: [0, -PI / 2, 0], rand: .012 })))); }
const kistAnim = { dicht: L(1, 1, () => ({ wortel: W(.35) })), open: X(7, 11, 3, q => { const e = eind(7)(q), a = e < .6 ? uit(e / .6) * 1.12 : 1.12 - .12 * Math.sin((e - .6) / .4 * PI) * .6; return { wortel: W(.35, { p: [0, .06 * Math.sin(PI * Math.min(1, e * 1.4)), 0] }), deksel: [-1.75 * a, 0, 0], licht: klem(e * 2) }; }) };

/* ---------- 9 schelp ---------- */
function helft(kl, kl2, boven) { const g = groep({}); for (let i = 0; i < 9; i++) { const a = -1.15 + i * 2.3 / 8, l = .78 - .12 * Math.abs(a); g.add(hoorn([[0, 0, 0], [Math.sin(a) * l * .5, .15, Math.cos(a) * l * .55], [Math.sin(a) * l, .0, Math.cos(a) * l]], [.07, .115, .085], i % 2 ? kl : kl2), bol(.088, i % 2 ? kl : kl2, { pos: [Math.sin(a) * l, 0, Math.cos(a) * l] })); } g.add(bol(.16, kl2, { pos: [0, .02, -.02], schaal: [1.3, .8, .8] })); if (!boven) g.scale.y = -.55; return g; }
function bouwSchelp() {
  const f = new Figuur(), a = mat(0xffb8a8, { ruw: .45, spiegel: .5 }), b = mat(0xffdcc8, { ruw: .45, spiegel: .5 });
  f.bot('onder', 'wortel', [0, .12, -.35]); f.bot('boven', 'onder', [0, .05, 0]); f.hang('onder', helft(a, b, false), bol(.6, mat(0xff9ab0, { ruw: .5 }), { pos: [0, -.02, .4], schaal: [1, .1, .75] })); f.hang('boven', helft(a, b, true));
  const open = [], dicht = []; for (const [, s] of ZIJ) { const o = oog(.1, { wit: 0xffffff, iris: INKT, pupil: .62, pos: [s * .17, .24, .42], rot: [-.35, s * .15, 0] }), d = buis([[s * .17 - .09, .225, .5], [s * .17, .185, .53], [s * .17 + .09, .225, .5]], .02, donker); open.push(o); dicht.push(d); f.hang('boven', o, d); }
  const pr = bol(.17, glans(0xfffaf4, { ruw: .1 }), { pos: [0, .13, .42] }), g = gloed(0xfff2ff, .9, .6); g.position.set(0, .15, .6); f.hang('onder', pr, g);
  f.regelaar('open', 0, w => { pr.visible = g.visible = w > .15; open.forEach(o => { o.visible = w > .4; }); dicht.forEach(o => { o.visible = w <= .4; }); });
  return f.klaar();
}
const schelpAnim = { dicht: L(1, 1, () => ({ wortel: W(.1) })), gaap: X(9, 8, 4, q => { const e = eind(9)(q), k = e < .55 ? zacht(e / .55) : 1 - .35 * zacht((e - .55) / .45); return { wortel: W(.1), boven: [-1.15 * k, 0, 0], open: k * (e > .5 ? 1 : .3) }; }) };

/* ---------- 10 ogen in het donker ---------- */
function bouwOgen() {
  const f = new Figuur(), ball = lichtgevend(0xffe04a, 1.1), o = []; f.bot('kijk', 'wortel', [0, .34, 0]);
  for (const [, s] of ZIJ) { const g = gloed(0xffc83a, .95, .4, { kern: .001 }); g.position.set(s * .24, 0, .05); const e = groep({ pos: [s * .24, 0, .1] }, bol(.17, ball, { schaal: [1, 1.12, .5] }), bol(.085, glans(0x241a30), { pos: [0, 0, .08], schaal: [.62, 1.25, .4] }), bol(.03, lichtgevend(0xffffff, 1), { pos: [-.05, .07, .12] })); f.hang('kijk', g, e); o.push(e, g); }
  f.regelaar('open', 1, w => o.forEach(e => { e.visible = w > .04; if (e.isMesh) e.material.uniforms.sterkte.value = .4 * w; else e.scale.set(1, w, 1); }));
  return f.klaar();
}
const ogenAnim = { knipper: X(10, 10, 4, q => ({ wortel: W(0), kijk: [0, 0, 0], open: [.12, .6, 1, 1, 1, .15, 1, 1, .6, .12][Math.round(q * 10)] })) };

/* ---------- 11 luik ---------- */
function bouwLuik() {
  const f = new Figuur(), gat = mat(0x1a1626, { ruw: 1 });
  f.hang('wortel', doos(1.3, .1, 1.0, houtD, { rond: .03, pos: [0, .04, 0] }), doos(1.08, .02, .78, gat, { pos: [0, .095, 0] }), graspol(.22, { pos: [.7, 0, .42] }), graspol(.2, { pos: [-.7, 0, .3] }), graspol(.2, { pos: [-.55, 0, -.55] }), graspol(.16, { pos: [.15, 0, .6] }));
  f.bot('klep', 'wortel', [0, .1, -.42]); f.hang('klep', ...[-.4, -.135, .135, .4].map((x, i) => doos(.255, .07, .86, i % 2 ? hout : houtL, { rond: .02, pos: [x, .03, .42] })), ...[.18, .66].map(z => doos(1.04, .04, .1, ijzer, { rond: .01, pos: [0, .08, z] })), ring(.09, .024, ijzer, { pos: [.25, .11, .72], rot: [PI / 2, 0, 0] }));
  const o = []; f.bot('kijkers', 'wortel', [0, .16, .22]); for (const [, s] of ZIJ) { const e = groep({ pos: [s * .15, 0, 0] }, bol(.09, lichtgevend(0xffe04a, 1), { schaal: [1, 1, .6] }), bol(.04, glans(0x241a30), { pos: [0, 0, .045], schaal: [.7, 1.2, .5] })); f.hang('kijkers', e); o.push(e); }
  f.regelaar('kijk', 0, w => o.forEach(e => { e.visible = w > .05; e.scale.set(1, Math.max(.1, w), 1); }));
  return f.klaar();
}
const luikAnim = { dicht: L(1, 1, () => ({ wortel: W(.25) })), kier: X(10, 9, 4, q => { const i = Math.round(q * 10), k = [.25, .7, 1, 1, 1, 1, 1, .8, .4, .08][i]; return { wortel: W(.25), klep: [-.52 * k, 0, 0], kijk: [0, .4, 1, 1, .1, 1, 1, .7, .1, 0][i] }; }), open: X(6, 11, 3, q => ({ wortel: W(.25), klep: [-1.95 * uit(eind(6)(q)), 0, 0], kijk: 1 })) };

/* ---------- 12 dorpslantaarn ---------- */
function bouwLantaarn() {
  const f = new Figuur(), glasU = glans(0x6f86a0, { ruw: .2 }), glasA = lichtgevend(0xffd66a, 1.2), pal = metaal(0x3f5a56, { ruw: .5 });
  f.hang('wortel', draai([[.24, 0], [.24, .08], [.14, .16], [.09, .3], [.055, .42], [.05, 1.55], [.09, 1.6], [.05, 1.66]], pal, { zijden: 16, stappen: 30 }), ring(.07, .03, goud, { pos: [0, .44, 0], rot: [PI / 2, 0, 0] }), stok([-.2, 1.42, 0], [.2, 1.42, 0], .028, pal), bol(.05, goud, { pos: [-.22, 1.42, 0] }), bol(.05, goud, { pos: [.22, 1.42, 0] }));
  const u = cilinder(.21, .14, .4, glasU, { zijden: 6, pos: [0, 1.87, 0] }), a = cilinder(.21, .14, .4, glasA, { zijden: 6, pos: [0, 1.87, 0] }), g = gloed(0xffcf5a, 2.4, .7); g.position.set(-.25, 2.06, .14);
  f.hang('wortel', u, a, g, cilinder(.16, .1, .07, pal, { zijden: 6, pos: [0, 1.66, 0] }), kegel(.31, .24, pal, { zijden: 6, pos: [0, 2.18, 0] }), bol(.055, goud, { pos: [0, 2.33, 0] }), ...Array.from({ length: 6 }, (_, i) => { const h = i / 6 * TAU + PI / 6; return stok([Math.sin(h) * .14, 1.67, Math.cos(h) * .14], [Math.sin(h) * .215, 2.07, Math.cos(h) * .215], .02, pal); }));
  f.regelaar('aan', 0, w => { u.visible = w < .1; a.visible = g.visible = w >= .1; g.material.uniforms.sterkte.value = .7 * w; });
  return f.klaar();
}
const lantaarnAnim = { uit: L(1, 1, () => ({ aan: 0 })), aan: L(4, 6, q => ({ aan: 1 + .14 * golf(q) })) };

/* ---------- 13 ton met de hik ---------- */
function bouwTon() {
  const f = new Figuur(); f.bot('vat', 'wortel', [0, 0, 0]);
  f.hang('vat', ton(2.15, {}), cilinder(.07, .07, .1, houtL, { pos: [0, .52, .53], rot: [PI / 2, 0, 0] }), doos(.12, .16, .02, stof(0xb02a4a), { pos: [.2, .72, .47], rot: [0, .4, 0] }));
  const ben = []; for (const [z, s] of ZIJ) { f.bot('been' + z, 'vat', [s * .2, .04, 0]); f.bot('voet' + z, 'been' + z, [0, -.3, 0]); const d = stok([0, 0, 0], [0, -.3, 0], .06, stof(0x5a4a3a)), v = doos(.2, .13, .32, leer(0x7a3f22), { rond: .05, pos: [0, 0, .06] }); f.hang('been' + z, d); f.hang('voet' + z, v); ben.push(d, v); }
  const o = []; for (const [, s] of ZIJ) { const e = oog(.1, { wit: 0xffffff, iris: INKT, pupil: .6, pos: [s * .17, .82, .46], rot: [0, s * .35, 0] }), b = bol(.07, stof(0xff8a8a), { pos: [s * .3, .67, .42], schaal: [1, .7, .5] }); f.hang('vat', e, b); o.push(e, b); }
  f.regelaar('benen', 0, w => ben.forEach(b => { b.visible = w > .5; })); f.regelaar('ogen', 0, w => o.forEach(b => { b.visible = w > .5; }));
  return f.klaar();
}
const tonAnim = {
  rust: L(1, 1, () => ({ wortel: W(.3) })),
  hik: X(8, 11, 3, q => { const e = eind(8)(q), h = e < .15 ? 0 : Math.max(0, Math.sin((e - .15) / .55 * PI)) * (e < .7 ? 1 : 0), pl = e < .15 ? e / .15 : e > .7 ? 1 - (e - .7) / .3 : 0; return { wortel: W(.3 - .3 * Math.sin(PI * e)), vat: { p: [0, .3 * h, 0], r: [0, 0, .1 * Math.sin(e * PI * 2)], s: [1 + .12 * pl, 1 - .16 * pl + .08 * h, 1 + .12 * pl] }, ogen: e > .1 && e < .8 ? 1 : 0 }; }),
  loop: L(8, 12, q => { const a = golf(q); return { vat: { p: [0, .32 + .05 * Math.abs(golf(q)), 0], r: [.12, 0, .1 * a] }, wortel: { r: [0, -.3, 0] }, beenL: [-.8 * a, 0, 0], beenR: [.8 * a, 0, 0], voetL: [.3 * Math.max(0, a), 0, 0], voetR: [.3 * Math.max(0, -a), 0, 0], benen: 1, ogen: 1 }; }, 1.2)
};

/* ---------- 14 ontdekker ---------- */
function bouwOntdekker() {
  const f = mens({ maat: { heup: .72, spoor: .12, boven: .36, onder: .32, romp: .58, schouder: .27, arm: .3, pols: .28, kop: .35, buik: .82 }, kleur: { lijf: 0xe6d6a8, mouw: 0xe6d6a8, broek: 0x7a8a4a, laars: 0x6b4526, onderarm: 0xf3cfa6 } });
  gezicht(f, { wenkbrauw: 0x6a4a2c, neus: 0xf0a078, oogmaat: 1.05, mond: 0x9a4a3a }); haardos(f, 0x7a5430, { pony: false }); kinbaard(f, 0x7a5430, { lengte: .16 }); strohoed(f, { band: 0x3f7a5a });
  for (const [, s] of ZIJ) f.hang('hoofd', ring(.105, .02, goud, { pos: opHoofd(f, s * .42, .1, 1.08), rot: [0, s * .4, 0] })); f.hang('hoofd', stok(opHoofd(f, .12, .12, 1.1), opHoofd(f, -.12, .12, 1.1), .015, goud), bol(.06, stof(0xf0a078), { pos: opHoofd(f, 0, -.06, 1.1), schaal: [1, 1, 1.6] }));
  f.hang('romp', stok([-.2, .46, .14], [.22, .04, .2], .03, leer(0x7a4c26)), doos(.22, .2, .1, leer(0x9a673a), { pos: [.26, .0, .08], rond: .03 }), stof && ring(.15, .045, stof(0xd8583a), { pos: [0, .53, .02], rot: [PI / 2 - .2, 0, 0] }));
  f.hang('handL', groep({ pos: [0, -.02, .1], rot: [-.5, 0, 0] }, doos(.44, .03, .56, leer(0x3f5a8a), { rond: .01, pos: [0, 0, .12] }), doos(.4, .02, .5, room, { pos: [0, .024, .12] }), buis([[-.1, .038, .0], [.02, .038, .2], [.1, .038, .05]], .012, donker)));
  f.hang('greepR', stok([0, -.08, 0], [0, .24, 0], .024, stof(0xf0b83a)), tand(.026, .07, { pos: [0, .27, 0], naar: [0, 1, 0], mat: donker }));
  return f.klaar();
}
const onRust = { wortel: { r: [0, -.35, 0] }, armL: [1.0, .1, .25], elleboogL: 1.1, armR: [.75, .15, .3], elleboogR: 1.35, hoofd: [.3, -.1, 0], stapL: [0, 0, .08], stapR: [0, 0, -.06] };
const ontdekkerAnim = {
  rust: L(6, 5, q => plus(onRust, { romp: { p: [0, .01 * golf(q), 0] }, hoofd: [-.3, -.55, .04 * golf(q)] })),
  teken: L(8, 8, q => plus(onRust, { armR: [.06 * golf(q * 2), .1 * golf(q), .1 * golf(q * 2, .25)], elleboogR: .12 * golf(q * 3), hoofd: q > .62 ? [-.32, -.55, 0] : [.02, .05 * golf(q * 2), 0] })),
  schrik: X(7, 10, 3, q => sleutels(eind(7)(q), [[0, onRust], [.4, { ...onRust, heup: { p: [0, .16, 0] }, hoofd: [-.25, -.75, .1], armR: [2.2, .5, 0], elleboogR: .5, armL: [1.3, .5, 0] }, uit], [1, { ...onRust, hoofd: [-.05, -.72, .12], armR: [1.9, .35, 0], elleboogR: .9 }, zacht]]))
};

/* ---------- 15 sneeuwpop ---------- */
function bouwSneeuwpop() {
  const f = new Figuur(), sn = stof(0xf8fcff, { ruw: .8 }), sn2 = stof(0xe2eefa), kool = mat(0x242838, { ruw: .7 }), pan = metaal(0x59647a, { ruw: .35 });
  f.bot('pop', 'wortel', [0, 0, 0]); f.bot('romp', 'pop', [0, .55, 0]); f.bot('kop', 'romp', [0, .52, 0]); f.bot('pan', 'kop', [0, .4, 0]);
  f.hang('pop', bol(.52, sn, { pos: [0, .38, 0], schaal: [1, .84, 1] }), bol(.16, sn2, { pos: [.36, .1, .3], schaal: [1, .6, 1] }), bol(.14, sn2, { pos: [-.4, .08, .2], schaal: [1, .6, 1] }));
  f.hang('romp', bol(.38, sn, { pos: [0, .2, 0] }), ...[.08, .24, .38].map(y => bol(.038, kool, { pos: [0, y, .36 - Math.abs(y - .2) * .2] })), ring(.24, .062, stof(0xd8382c), { pos: [0, .47, .01], rot: [PI / 2, 0, 0] }), capsule(.055, .26, stof(0xd8382c), { pos: [.14, .3, .32], rot: [-.15, 0, .15] }));
  for (const [z, s] of ZIJ) { f.bot('arm' + z, 'romp', [s * .33, .28, 0]); f.hang('arm' + z, stok([0, 0, 0], [s * .4, .16, .04], .028, houtD), stok([s * .3, .12, .03], [s * .4, .28, .06], .018, houtD), stok([s * .38, .15, .04], [s * .52, .13, .1], .018, houtD)); }
  f.hang('kop', bol(.29, sn, { pos: [0, .2, 0] }), langs(kegel(.055, .32, stof(0xff8c2c), { pos: [0, .2, .4] }), [0, -.05, 1]), ...[-1, -.5, 0, .5, 1].map(a => bol(.024, kool, { pos: [a * .13, .08 + a * a * .035, .262 - a * a * .02] }))); for (const [, s] of ZIJ) f.hang('kop', bol(.045, kool, { pos: [s * .105, .28, .255] }), bol(.014, lichtgevend(0xffffff, .9), { pos: [s * .105 - .015, .3, .292] }));
  f.hang('pan', cilinder(.26, .23, .26, pan, { pos: [0, .1, 0] }), ring(.265, .025, pan, { pos: [0, -.02, 0], rot: [PI / 2, 0, 0] }), stok([.24, .06, 0], [.62, .1, -.04], .035, houtD), ring(.24, .016, zilver, { pos: [0, .21, 0], rot: [PI / 2, 0, 0] }));
  f.bot('plas', 'wortel', [0, 0, 0]); f.hang('plas', bol(.72, mat(0x8fd0f2, { ruw: .15, spiegel: .9 }), { schaal: [1.15, .07, .85], pos: [0, .02, 0] }), bol(.3, mat(0xbfe6fa, { ruw: .15, spiegel: .9 }), { schaal: [1.2, .1, .8], pos: [-.42, .02, .3] }), bol(.14, sn, { pos: [.42, .06, -.1], schaal: [1.2, .7, 1] }));
  f.bot('zwaai', 'plas', [-.42, .02, .1]); f.hang('zwaai', stok([0, 0, 0], [-.05, .5, 0], .03, houtD), stok([-.04, .38, 0], [-.2, .56, .02], .02, houtD), stok([-.04, .42, 0], [.12, .6, .02], .02, houtD));
  const po = [f.g.romp, ...f.g.pop.children.filter(k => k !== f.g.romp)], pl = f.g.plas; const pan2 = f.g.pan.clone(); pan2.position.set(.5, .1, -.12); pan2.rotation.set(-.1, .9, .16); f.hang('plas', pan2, ...ZIJ.map(([, s]) => bol(.045, kool, { pos: [s * .11, .08, .32] })), langs(kegel(.05, .26, stof(0xff8c2c), { pos: [.02, .08, .46] }), [-.9, 0, .4]));
  f.regelaar('nat', 0, w => { po.forEach(x => { x.visible = w < .5; }); pl.visible = w >= .5; });
  return f.klaar();
}
const popWeg = { wortel: { r: [0, .35, 0] }, kop: [.05, .2, 0], armL: [0, 0, .1], armR: [0, 0, -.1] };
const sneeuwpopAnim = {
  rust: L(1, 1, () => popWeg),
  kijk: X(7, 9, 3, q => sleutels(eind(7)(q), [[0, popWeg], [.7, { ...popWeg, kop: [-.05, KIJK - .35, .1] }, zacht], [1, { ...popWeg, kop: [-.05, KIJK - .35, .04], armR: [0, 0, -.6] }]])),
  loop: L(8, 10, q => ({ wortel: { r: [0, 0, 0] }, pop: { p: [0, .1 * Math.abs(golf(q)), 0], r: [.12, 0, .14 * golf(q)] }, romp: [.06, 0, -.1 * golf(q)], kop: [0, .1 * golf(q), -.08 * golf(q)], pan: [0, 0, .12 * golf(q, .2)], armL: [0, 0, .5 + .35 * golf(q)], armR: [0, 0, -.5 + .35 * golf(q)] })),
  plas: L(8, 7, q => ({ wortel: W(0), nat: 1, zwaai: [0, 0, .35 * golf(q)] }))
};

/* ---------- 16 windhaan ---------- */
function bouwWindhaan() {
  const f = new Figuur(), g2 = metaal(0xd99a1c, { ruw: .4 }), rood = metaal(0xe0503a, { ruw: .45 });
  f.hang('wortel', stok([0, 0, 0], [0, 1.0, 0], .04, ijzer), bol(.09, goud, { pos: [0, .5, 0] }), stok([-.36, .32, 0], [.36, .32, 0], .024, ijzer), stok([0, .32, -.36], [0, .32, .36], .024, ijzer), ...[[.38, 0], [-.38, 0], [0, .38], [0, -.38]].map(([x, z]) => bol(.045, goud, { pos: [x, .32, z] })));
  f.bot('haan', 'wortel', [0, 1.0, 0]); f.hang('haan', groep({ rot: [0, -PI / 2, 0] }, stok([-.6, .04, 0], [.62, .04, 0], .028, g2), pers([[.62, .13], [.84, .04], [.62, -.05]], .05, goud), pers([[-.62, -.06], [-.5, .04], [-.62, .14], [-.76, .14], [-.68, .04], [-.76, -.06]], .05, goud),
    pers([[-.12, .12], [.14, .12], [.3, .3, .3, .16], [.28, .56, .24, .42], [.36, .72, .26, .66], [.16, .74, .28, .82], [.08, .48, .14, .56], [-.18, .46, -.05, .42], [-.44, .78, -.42, .56], [-.54, .56, -.58, .7], [-.36, .24, -.52, .36]], .1, goud, { rand: .025 }), pers([[.12, .74], [.16, .9], [.22, .8], [.28, .92], [.32, .78], [.38, .84], [.36, .7]], .05, rood), pers([[.35, .7], [.5, .64], [.35, .6]], .05, g2), bol(.05, rood, { pos: [.33, .53, 0], schaal: [.8, 1.4, .6] }), bol(.03, donker, { pos: [.27, .69, .055] }), bol(.03, donker, { pos: [.27, .69, -.055] }), pers([[-.1, .2], [.12, .22], [.0, .4], [-.2, .36]], .14, g2, { rand: .02 }), stok([.03, .04, 0], [.03, .14, 0], .025, g2)));
  return f.klaar();
}
const windhaanAnim = { draai: L(16, 8, q => ({ haan: [0, -.2 + 1.1 * Math.sin(TAU * q) + .35 * Math.sin(TAU * q * 2), 0] })) };

/* ---------- 17 beeldje: de stenen wachter ---------- */
function bouwBeeldje() {
  const f = new Figuur(), s1 = vlakmat(0xb4ab9c), s2 = vlakmat(0x988f82), gl = stof(0xc4bbab), don = stof(0x6f675c);
  f.hang('wortel', doos(.86, .16, .74, s2, { rond: .04, pos: [0, .08, 0] }), doos(.7, .14, .6, s1, { rond: .04, pos: [0, .22, 0] }), mosplak(.3, .24, { zaad: 3, n: 5, pos: [.26, .28, .16] }));
  f.hang('wortel', draai([[.27, .28], [.3, .4], [.24, .78], [.27, .95], [.12, 1.06], [0, 1.07]], gl, { zijden: 18, schaal: [1, 1, .85] }), ring(.255, .035, don, { pos: [0, .62, 0], rot: [PI / 2, 0, 0], schaal: [1, .86, 1] }));
  f.hang('wortel', bol(.27, gl, { pos: [0, 1.27, 0] }), bolkap(.31, s2, { pos: [0, 1.31, -.01], hoek: 1.25 }), pers([[-.05, 0], [.05, 0], [.035, .26], [-.035, .26]], .06, s2, { pos: [0, 1.0, 0] }), pluk(.07, .26, s1, { pos: [0, 1.7, -.04], naar: [0, 1, -.3] }), bol(.05, gl, { pos: [0, 1.2, .27] }), buis([[-.08, 1.12, .235], [0, 1.1, .255], [.09, 1.14, .23]], .014, don));
  f.hang('wortel', capsule(.075, .3, gl, { pos: [.3, .78, .06], rot: [-.35, 0, .12] }), capsule(.075, .3, gl, { pos: [-.3, .78, .06], rot: [-.35, 0, -.12] }), stok([-.36, .28, .24], [-.36, 1.6, .24], .035, s2), pers([[-.09, 0], [0, .3], [.09, 0], [0, -.07]], .05, s1, { pos: [-.36, 1.62, .24] }), groep({ pos: [.3, .62, .24], rot: [0, .2, 0] }, pers([[-.18, .2], [.18, .2], [.18, -.05], [0, -.28], [-.18, -.05]], .07, s1, { rand: .02 }), ster(.1, don, { pos: [0, 0, .05] })));
  const op = [], di = []; for (const [, s] of ZIJ) { const o = groep({}, bol(.055, stof(0xf0e8d8), { pos: [s * .11, 1.29, .225], schaal: [1, 1.15, .5] }), bol(.03, donker, { pos: [s * .11, 1.29, .25], schaal: [1, 1.2, .5] })), d = capsule(.014, .08, don, { pos: [s * .11, 1.28, .25], rot: [0, 0, PI / 2 + s * .15] }); op.push(o); di.push(d); f.hang('wortel', o, d); }
  f.regelaar('dicht', 0, w => { op[0].visible = w < .5; di[0].visible = w >= .5; op[1].visible = true; di[1].visible = false; });
  return f.klaar();
}
const beeldje = d => L(1, 1, () => ({ wortel: W(d) }));
const beeldjeAnim = { achter: beeldje(PI), zij: beeldje(PI * .55), schuin: beeldje(PI * .25), voor: beeldje(0), knipoog: X(8, 9, 3, q => ({ wortel: W(0, { z: .05 * Math.sin(PI * eind(8)(q)) }), dicht: q > .2 && q < .7 ? 1 : 0 })) };

/* ---------- 18 de punt van een muts ---------- */
function bouwPunt() {
  const f = new Figuur(), r = stof(0xd8382c, { ruw: .8 }); f.bot('m0', 'wortel', [0, -.12, 0]); f.bot('m1', 'm0', [0, .3, 0], { rust: [0, 0, -.12] }); f.bot('m2', 'm1', [0, .24, 0], { rust: [-.1, 0, -.4] });
  slang(f, ['m0', 'm1', 'm2'], { stralen: [.3, .19, .1, .02], mat: r, punt: [0, .2, 0], zijden: 20, stappen: 20 }); return f.klaar();
}
const puntAnim = { rust: L(1, 1, () => ({})), tril: X(8, 12, 3, q => { const a = Math.sin(eind(8)(q) * TAU * 2.5) * (1 - eind(8)(q)); return { m0: [0, 0, .16 * a], m1: [0, 0, .28 * a], m2: [0, 0, .5 * a] }; }) };

/* ---------- 19 de acht kabouters ---------- */
function bouwKabouter() {
  const f = mens({ maat: { kop: .44, heup: .5, boven: .24, onder: .22 }, kleur: { lijf: 0x2f6fd6, mouw: 0x2f6fd6, broek: 0x6a4a30, laars: 0x4a3020, huid: 0xf6c9a0 } }), P = (h, y, u) => opHoofd(f, h, y, u), sets = [];
  gezicht(f, { wenkbrauw: 0xf4f0ea, neus: false, oogmaat: 1.25, blos: 0xf09a84, hoogte: .02 }); f.hang('hoofd', bol(.115, stof(0xf0a078), { pos: P(0, -.12, 1.08) })); langebaard(f, 0xfffdf6, { lengte: .3, breed: .95, streep: 0xe6e2da });
  puntmuts(f, { kleur: 0xd8382c, band: 0xf6ead0, lengtes: [.3, .26, .2, .14], stralen: [.42, .32, .2, .11, .04] }); f.hang('romp', ring(.3, .045, leer(0x5a3820), { pos: [0, .1, 0], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] }));
  const zet = (i, bot, ...d) => { f.hang(bot, ...d); (sets[i] ??= []).push(...d); }, V = f.kop.c;
  const JAS = [[0x7fbf3a, 0xf6ead0], [0xffc62e, 0x2f6fb0], [0x4c8a3a, 0x86b84a], [0xe8702a, 0xf6ead0], [0x2fa86a, 0xffd24a], [0xbfe0f6, 0xffffff], [0x9a6a48, 0x3a2a24], null];
  JAS.forEach((j, i) => { if (!j) return; const m = stof(j[0]), z = stof(j[1]); zet(i, 'romp', draai([[.36, -.12], [.35, .02], [.345, .26], [.29, .44], [.15, .57]], m, { schaal: [1.08, 1, .88] }), ring(.362, .035, z, { pos: [0, -.11, 0], rot: [PI / 2, 0, 0], schaal: [1.08, .88, 1] })); for (const s of 'LR') { zet(i, 'arm' + s, capsule(.112, .24, m, { pos: [0, -.13, 0] })); zet(i, 'elleboog' + s, capsule(.105, .14, m, { pos: [0, -.09, 0] }), ring(.1, .03, z, { pos: [0, -.19, 0], rot: [PI / 2, 0, 0] })); } });
  // gras: strohalm en klaproos
  zet(0, 'hoofd', stok(P(-.15, -.3, 1.02), [-.42, V[1] - .02, .72], .02, stof(0xf2cf62)), pluk(.05, .2, stof(0xf2cf62), { pos: [-.47, V[1] + .03, .78], naar: [-.4, .5, .5] })); zet(0, 'hoed', bloem(.17, { kleur: 0xffffff, hart: 0xffc83a, steel: .08, pos: [-.3, .06, .34], rot: [1.0, -.5, .3] }));
  // zee: rietje, visje en zeester
  zet(1, 'hoofd', ...[0, 1, 2, 3, 4, 5].map(i => cilinder(.036, .036, .125, stof(i % 2 ? 0x2f8fd6 : 0xffffff), { pos: [-.2, V[1] - .16 + i * .125, .52] }))); zet(1, 'romp', ster(.15, stof(0xff9a3a), { punten: 5, binnen: .5, dikte: .06, pos: [.16, .38, .24], rot: [-.2, .4, 0] })); zet(1, 'handR', bol(.09, mat(0x9fd0e6, { ruw: .3 }), { pos: [0, -.12, .06], schaal: [.6, 1, 1.5] }), pers([[-.08, 0], [.08, 0], [0, .12]], .03, mat(0x6fa8c8), { pos: [0, -.12, -.14], rot: [0, PI / 2, PI / 2] }));
  // bos: jas van mos met zwammen
  const mos = [0x4c8a3a, 0x67a848, 0x3d7434].map(k => stof(k)); zet(2, 'romp', ...Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, y = .02 + .5 * ((i * 5) % 26) / 26, r = .29 - .1 * Math.max(0, y - .3) * 2; return bol(.1, mos[i % 3], { pos: [Math.sin(a) * r * 1.05, y, Math.cos(a) * r * .86], schaal: [1, .8, .8] }); })); zet(2, 'hoed', ...[[-.26, .08, .36, .14], [.06, .1, .44, .1]].map(([x, y, z, r]) => groep({ pos: [x, y, z] }, stok([0, -.06, 0], [0, .08, 0], r * .4, room), bolkap(r, stof(0xe08a3a), { pos: [0, .06, 0], hoek: 1.5 }))));
  // dorp: koek met een hap eruit
  const koek = groep({ pos: [0, -.06, .1], rot: [.4, .2, 0] }, pers([[-.2, .0], [-.14, .16, -.2, .1], [.05, .21, -.05, .22], [.1, .1, .06, .13], [.2, .06, .14, .04], [.18, -.1, .23, 0], [0, -.2, .1, -.2], [-.2, 0, -.16, -.18]], .08, stof(0xc98a4a), { rand: .02 }), ...[[-.08, .06], [.02, -.08], [-.1, -.08], [.1, -.02]].map(([x, y]) => bol(.03, leer(0x4a2c1c), { pos: [x, y, .055] }))); zet(3, 'handR', koek); zet(3, 'romp', draai([[.3, -.06], [.325, .1], [.315, .3]], stof(0xf6ead0, { dubbel: true }), { schaal: [1.08, 1, .87] })); zet(3, 'hoofd', ...[[-.1, -.5], [.1, -.55], [.02, -.42]].map(([x, y]) => bol(.03, stof(0xc98a4a), { pos: [x, V[1] + y, .52] })));
  // jungle: hangmat als sjerp en een nest met vogel op de muts
  zet(4, 'romp', ...[0, 1, 2, 3].map(i => buis([[-.3, .44 - i * .055, .1], [0, .24 - i * .055, .33], [.32, .02 - i * .055, .14]], .034, stof([0xf0b83a, 0xe0603a, 0x3f9a8a, 0xf6ead0][i])))); zet(4, 'hoed', groep({ pos: [-.12, .2, .42], rot: [.3, 0, 0], schaal: 1.15 }, ring(.2, .07, stof(0x9a6c3a), { rot: [PI / 2, 0, 0] }), ring(.21, .04, stof(0xc79a5e), { pos: [0, .05, 0], rot: [PI / 2 + .1, 0, 0] }), bol(.13, stof(0x3fb0e0), { pos: [0, .13, 0], schaal: [.9, 1, 1.1] }), bol(.1, stof(0x3fb0e0), { pos: [0, .28, .06] }), tand(.035, .1, { pos: [0, .27, .17], naar: [0, -.1, 1], mat: stof(0xffb03a) }), bol(.02, donker, { pos: [-.06, .31, .13] }), bol(.02, donker, { pos: [.06, .31, .13] })));
  // ijs: dikke sjaal en wanten
  zet(5, 'romp', ...[0, 1, 2].map(i => ring(.31 - i * .01, .1, stof(i % 2 ? 0xffffff : 0x2fa08a), { pos: [0, .44 + i * .085, .03], rot: [PI / 2 - .12, 0, 0] })), ...[0, 1, 2, 3].map(i => doos(.24, .13, .09, stof(i % 2 ? 0xffffff : 0x2fa08a), { rond: .03, pos: [-.2, .34 - i * .12, .4] }))); zet(5, 'handR', bol(.14, stof(0x2fa08a), { pos: [0, -.04, 0] })); zet(5, 'handL', bol(.14, stof(0x2fa08a), { pos: [0, -.04, 0] }));
  // stad: krant
  const kr = groep({ pos: [0, .2, .56], rot: [-.28, 0, 0] }, ...[-1, 1].map(s => groep({ pos: [s * .25, 0, 0], rot: [0, -s * .22, 0] }, doos(.5, .66, .02, stof(0xf2ecdc), { rond: .008 }), doos(.38, .08, .01, donker, { pos: [0, .22, .016] }), ...[.08, 0, -.08, -.16, -.24].map((y, i) => doos(i === 2 ? .2 : .38, .025, .01, stof(0x8a8a8a), { pos: [i === 2 ? -.09 : 0, y, .016] })))), doos(.16, .16, .012, stof(0xb0a890), { pos: [.32, -.04, .02], rot: [0, -.22, 0] })); zet(6, 'romp', kr); zet(6, 'hoofd', ...[1, -1].map(s => ring(.12, .02, goud, { pos: P(s * .4, .04, 1.08), rot: [0, s * .4, 0] })));
  // vuur: winterjas
  const jas = stof(0x7a3f8a), bont = stof(0xfff2dc); zet(7, 'romp', draai([[.36, -.34], [.4, -.2], [.37, .02], [.37, .26], [.3, .46], [.16, .58]], jas, { schaal: [1.08, 1, .9] }), ring(.37, .07, bont, { pos: [0, -.32, 0], rot: [PI / 2, 0, 0], schaal: [1.08, .92, 1] }), ring(.25, .1, bont, { pos: [0, .5, .02], rot: [PI / 2 - .1, 0, 0] }), ...[.02, .18, .34].map(y => bol(.04, goud, { pos: [.03, y, .355] }))); for (const z of 'LR') { zet(7, 'elleboog' + z, ring(.12, .05, bont, { pos: [0, -.2, 0], rot: [PI / 2, 0, 0] }), capsule(.13, .12, jas, { pos: [0, -.08, 0] })); zet(7, 'arm' + z, capsule(.135, .22, jas, { pos: [0, -.13, 0] })); zet(7, 'hoofd', bol(.14, bont, { pos: [(z === 'L' ? 1 : -1) * .42, V[1] - .04, .02], schaal: [.6, 1, 1] })); }
  const open = [], dicht = []; for (const s of [1, -1]) { const p = P(s * .42, .02, 1.0), d = capsule(.018, .11, donker, { pos: p, rot: [0, s * .42, PI / 2] }), k = bol(.088, stof(0xf6c9a0), { pos: P(s * .42, .02, .94), schaal: [1, 1.4, .8] }); f.hang('hoofd', d, k); dicht.push(d, k); }
  f.regelaar('land', 0, w => sets.forEach((l, i) => l.forEach(x => { x.visible = i === w; }))); f.regelaar('slaap', 0, w => dicht.forEach(x => { x.visible = w > .5; }));
  return f.klaar();
}
const zwaai = q => { const z = Math.sin(TAU * q * 2); return { wortel: { r: [0, -.35, 0] }, romp: [.02, 0, .05 * golf(q)], hoofd: [.02, -.45, .1 * golf(q)], armL: [2.2, .95 + .35 * z, 0], elleboogL: .35 - .2 * z, armR: [.6, .3, 0], elleboogR: 1.1 }; };
const landPose = [zwaai, zwaai, zwaai,
  q => ({ ...zwaai(q), armR: [1.0 + .15 * golf(q * 2), .1, .4], elleboogR: 1.7 }),
  q => { const a = .5 + .5 * golf(q); return { wortel: { r: [0, -.35, 0] }, romp: [-.08 * a, 0, .04], hoofd: [-.14 * a, -.5, .16], armL: [2.5, .7 + .2 * a, 0], armR: [2.4, .5 + .2 * a, 0], elleboogL: .7, elleboogR: .8, slaap: q > .25 && q < .75 ? 1 : 0 }; },
  q => { const t = Math.sin(TAU * q * 4) * .05; return { wortel: { r: [0, -.35, 0], p: [t * .4, 0, 0] }, romp: [.1, 0, t], hoofd: [.06, -.5, -t], armL: [.9, .1, .7], elleboogL: 1.7, armR: [.9, .1, .7], elleboogR: 1.7 }; },
  q => ({ wortel: { r: [0, -.75, 0] }, hoofd: [.12 + .1 * Math.max(0, golf(q)), -.15, .05], romp: { r: [0, 0, 0], p: [0, .01 * golf(q), 0] }, armL: [1.05, .25, .1], elleboogL: .75, armR: [1.05, .25, .1], elleboogR: .75 }),
  q => { const t = Math.sin(TAU * q * 4) * .04; return { ...zwaai(q), wortel: { r: [0, -.35, 0], p: [t * .5, 0, 0] } }; }];
const kabouterAnim = Object.fromEntries(['gras', 'zee', 'bos', 'dorp', 'jungle', 'ijs', 'stad', 'vuur'].map((n, i) => [n, L(8, 7, q => ({ ...landPose[i](q), land: i }))]));

/* ---------- 20 ijsklomp ---------- */
function bouwIjsklomp() {
  const f = new Figuur(), rand = stof(0xdff4ff), ijs = doorzichtig(0x8fd0f0, .52, { ruw: .25, spiegel: .5, vlak: true }), wit = stof(0xf8fdff), rood = lichtgevend(0xe0281c, .55), sets = [];
  const muts = (y, s) => groep({ pos: [0, y, 0], schaal: s }, hoorn([[0, 0, 0], [0, .3, 0], [.05, .55, 0], [.16, .72, 0]], [.32, .2, .1, .02], rood), ring(.32, .06, stof(0xf6ead0), { rot: [PI / 2, 0, 0] })), gez = y => groep({ pos: [0, y, 0] }, bol(.28, stof(0xf6c9a0)), bol(.2, wit, { pos: [0, -.14, .12] }), bol(.07, stof(0xf0a078), { pos: [0, -.02, .28] }), ...[-1, 1].map(s => bol(.045, glans(INKT), { pos: [s * .11, .06, .25] })));
  const blok = (b, h, z) => rots(1, ijs, { zaad: z, ruis: .1, detail: 1, pos: [0, h * .46, 0], schaal: [b * .74, h * .6, b * .66] });
  ijs.depthWrite = true; const voet = (n, r) => Array.from({ length: n - 3 }, (_, i) => { const a = i / (n - 3) * TAU + .9 * ((i * 5) % 3); return bol(.1 + .07 * ((i * 3) % 4) / 3, i % 2 ? wit : rand, { pos: [Math.cos(a) * r * (.8 + .2 * ((i * 5) % 3) / 2), .02, Math.sin(a) * r * .8], schaal: [2.1, .5, 1.6] }); }), glim = (x, y, h) => stok([x, y, .5], [x + .06, y + h, .47], .02, lichtgevend(0xffffff, .8));
  sets.push([muts(.82, .95), gez(.7), bol(.27, stof(0x2f6fd6), { pos: [0, .34, 0] }), blok(1.35, 1.65, 4), ...voet(8, .72), glim(-.35, .7, .4)]);
  sets.push([muts(.8, .95), gez(.7), bol(.27, stof(0x2f6fd6), { pos: [0, .34, 0] }), blok(1.15, 1.2, 6), ...voet(6, .62), glim(-.3, .5, .3), bol(.5, mat(0x8fd0f2, { ruw: .15, spiegel: .9 }), { schaal: [1.4, .06, 1.1] })]);
  sets.push([muts(.8, .95), gez(.7), bol(.27, stof(0x2f6fd6), { pos: [0, .34, 0] }), blok(.95, .62, 8), bol(.6, mat(0x8fd0f2, { ruw: .15, spiegel: .9 }), { schaal: [1.5, .06, 1.15] })]);
  sets.forEach(l => f.hang('wortel', ...l)); keuze(f, 'stand', sets); return f.klaar();
}
const klompAnim = Object.fromEntries(['vol', 'half', 'bijna'].map((n, i) => [n, L(1, 1, () => ({ wortel: W(0), stand: i }))]));

/* ---------- 21 Tel, de steen die meeloopt ---------- */
function bouwMossteen() {
  const f = new Figuur(), st = stof(0xa9a498, { ruw: .95 }), stD = stof(0x6c675e), spl = stof(0x37332c), mk = [0x5c9a40, 0x7ab84c, 0x4a8236].map(k => stof(k)), huid = stof(0xc8c0b0);
  f.bot('steen', 'wortel', [0, .4, 0]); f.hang('steen', bol(.62, st, { schaal: [1.08, .84, 1] }), bol(.12, stD, { pos: [.42, -.12, .36], schaal: [1, .7, .4] }), bol(.08, stof(0xc0baac), { pos: [-.4, .02, .43], schaal: [1, .8, .4] }));
  const gez = [buis([[-.26, -.09, .555], [-.15, -.17, .575], [0, -.2, .585], [.15, -.17, .575], [.27, -.07, .55]], .036, spl), buis([[.27, -.07, .55], [.33, .03, .5]], .024, spl), buis([[0, -.2, .575], [.05, -.29, .54], [.02, -.36, .47]], .016, spl)]; f.hang('steen', ...gez);
  for (let i = 0; i < 24; i++) { const a = i * 2.4, u = Math.sqrt((i + .5) / 24) * .92, y = Math.sqrt(Math.max(0, 1 - u * u)); if (Math.cos(a) * u > .52) continue; f.hang('steen', bol(.15, mk[i % 3], { pos: [Math.sin(a) * u * .64, y * .51 + .0, Math.cos(a) * u * .6], schaal: [1.1, .55, 1.1] })); }
  f.hang('steen', graspol(.2, { pos: [.16, .5, -.1] }), bloem(.055, { kleur: 0xffffff, pos: [-.2, .5, .12], steel: .1 }));
  const dicht = [], open = []; for (const [, s] of ZIJ) { const d = buis([[s * .2 - .085, .1, .55], [s * .2, .075, .575], [s * .2 + .085, .1, .55]], .028, spl), o = oog(.1, { wit: 0xfff8dc, iris: 0x3a5a2a, pupil: .62, pos: [s * .2, .11, .5], rot: [0, s * .2, 0] }); dicht.push(d); open.push(o); f.hang('steen', d, o); }
  f.regelaar('oogR', 0, w => { open[1].visible = w > .1; open[1].scale.set(1, Math.max(.15, w), 1); dicht[1].visible = w <= .1; }); f.regelaar('oogL', 0, w => { open[0].visible = w > .1; open[0].scale.set(1, Math.max(.15, w), 1); dicht[0].visible = w <= .1; });
  const ext = []; f.bot('been', 'wortel', [0, 0, 0]); for (const [z, s] of ZIJ) { const b = capsule(.13, .22, stof(0x6a4a30), { pos: [s * .22, .2, 0] }), v = doos(.24, .15, .38, leer(0x4a3020), { rond: .06, pos: [s * .22, .07, .07] }); f.hang('been', b, v); f.bot('arm' + z, 'steen', [s * .58, .0, .08]); const a = stok([0, 0, 0], [s * .16, -.28, .1], .085, huid), h = bol(.12, huid, { pos: [s * .17, -.32, .12] }); f.hang('arm' + z, a, h); ext.push(b, v, a, h); }
  const bd = groep({}, bol(.13, stof(0xe0b0a0), { pos: [0, .01, .64] }), ...Array.from({ length: 15 }, (_, i) => { const rij = Math.floor(i / 5), x = (i % 5 - 2) * (.14 - rij * .03); return bol(.115 - rij * .012, mk[i % 3], { pos: [x, -.22 - rij * .13 + Math.abs(x) * .3, .54 - rij * .02], schaal: [1, 1.15, .7] }); })); f.hang('steen', bd); ext.push(bd);
  f.regelaar('op', 0, w => ext.forEach(e => { e.visible = w > .15; })); const vrij = f.g.steen.children.filter(k => gez.includes(k)); f.regelaar('gewoon', 0, w => { if (w > .5) for (const k of [...vrij, ...dicht, ...open]) k.visible = false; else for (const k of vrij) k.visible = true; });
  return f.klaar();
}
const mossteenAnim = {
  gewoon: L(1, 1, () => ({ wortel: W(.9), gewoon: 1 })),
  rust: L(1, 1, () => ({ wortel: W(.12) })),
  oog: X(9, 7, 3, q => ({ wortel: W(.12), oogR: [0, .3, .8, 1, 1, 1, .7, .3, 0][Math.round(q * 9)] })),
  wakker: X(10, 8, 5, q => { const e = eind(10)(q), k = zacht(klem((e - .3) / .45)), t = e < .35 ? Math.sin(e * 60) * .04 : 0; return { wortel: W(.12 - .12 * k), steen: { p: [t, .34 * k + .1 * Math.sin(PI * k), 0], r: [0, 0, t] }, op: k, oogL: k, oogR: Math.min(1, e * 4), armL: [0, 0, .25 + 2.3 * k * (e > .7 ? 1 : .4)], armR: [0, 0, -.25 - 2.3 * k * (e > .7 ? 1 : .4)] }; })
};

/* ---------- 22 klokbloemen ---------- */
const KLOK = [0xe8403a, 0xff9a2c, 0xffd93a, 0xffffff, 0x4a90f0, 0xa862e0];
function bouwKlok() {
  const f = new Figuur(), st = stof(0x4f9238), sets = []; f.bot('steel', 'wortel', [0, 0, 0]); f.hang('steel', buis([[0, 0, 0], [-.05, .5, 0], [.06, .95, .0], [.3, 1.08, .0], [.42, .96, 0]], .036, st), ...[[-.5, .3], [.6, -.3], [2.4, .25]].map(([a, k], i) => groep({ rot: [0, a, 0] }, blad(.62 - i * .08, .1, i % 2 ? st : stof(0x6fb544), { rot: [.75, 0, k * .4] }))));
  f.bot('klok', 'steel', [.42, .96, 0]);
  KLOK.forEach((kl, i) => { const m = stof(kl, { ruw: .55, dubbel: true }), s = 1.18 - i * .055, d = new THREE.Color(kl).multiplyScalar(.72).getHex(), g = groep({ schaal: s }, draai([[.0, .02], [.1, -.01], [.17, -.1], [.19, -.24], [.21, -.36], [.32, -.47], [.34, -.46]], m, { zijden: 24, stappen: 26 }), bol(.09, st, { pos: [0, .02, 0], schaal: [1, .6, 1] }), ...Array.from({ length: 6 }, (_, j) => { const a = j / 6 * TAU; return langs(kegel(.09, .15, m, { pos: [Math.sin(a) * .33, -.49, Math.cos(a) * .33], schaal: [1, 1, .5] }), [Math.sin(a), -.75, Math.cos(a)]); }), ...Array.from({ length: i }, (_, j) => bol(.022, stof(d), { pos: [Math.sin(j / Math.max(1, i) * TAU + 2.9) * .2, -.27, Math.cos(j / Math.max(1, i) * TAU + 2.9) * .2] })), stok([0, -.1, 0], [0, -.48, 0], .02, goud), bol(.06, goud, { pos: [0, -.52, 0] })); f.hang('klok', g); sets.push([g]); });
  keuze(f, 'kleur', sets); return f.klaar();
}
const klokAnim = Object.fromEntries(['rood', 'oranje', 'geel', 'wit', 'blauw', 'paars'].map((n, i) => [n, X(8, 10, 2, q => { const e = eind(8)(q), a = Math.sin(e * TAU * 2) * (1 - e); return { wortel: W(.2), kleur: i, klok: [0, 0, .55 * a], steel: { r: [0, 0, .06 * a], s: 1 } }; })]));

/* ---------- 23 wolkenwalvis ---------- */
function bouwWalvis() {
  const f = new Figuur(), w = [stof(0xffffff), stof(0xf4f8ff), stof(0xe6eefc)], bu = stof(0xc8dafa), bu2 = stof(0xffffff), st = lichtgevend(0xffe58a, 1);
  f.bot('lijf', 'wortel', [0, 1.1, 0]); f.bot('achter', 'lijf', [0, .05, -.95]); f.bot('staart', 'achter', [0, .05, -.9]);
  const wolk = (bot, rx, ry, rz, n, r, z0 = 0, van = -.35) => { for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * (1 - van), q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; f.hang(bot, bol(r * (.8 + .4 * ((i * 7) % 5) / 5), w[i % 3], { pos: [Math.cos(a) * q * rx, y * ry, Math.sin(a) * q * rz + z0] })); } };
  f.hang('lijf', bol(.95, w[1], { schaal: [.95, .82, 1.35] }), bol(.9, bu, { pos: [0, -.12, .06], schaal: [.95, .8, 1.32] })); wolk('lijf', .74, .68, 1.0, 34, .3, -.12, .12);
  for (let i = 0; i < 6; i++) f.hang('lijf', buis([[-.72 + i * .07, -.4 - i * .06, .95 - i * .04], [-.75 + i * .08, -.42 - i * .075, .2], [-.6 + i * .09, -.42 - i * .065, -.6]], .022, bu2));
  for (const [x, y, z, r] of [[-.86, -.18, .3, .1], [-.82, -.32, -.2, .075], [-.76, -.45, .55, .07], [-.62, -.62, .1, .09], [-.84, -.1, -.55, .06], [-.5, -.68, .62, .06]]) f.hang('lijf', ster(r, st, { punten: 5, binnen: .45, dikte: .04, pos: [x * 1.04, y, z], rot: [.4, -PI / 2, 0] }));
  f.hang('achter', bol(.62, w[1], { schaal: [.85, .72, 1.3] }), bol(.56, bu, { pos: [0, -.1, .02], schaal: [.85, .72, 1.25] })); wolk('achter', .5, .4, .75, 18, .22, 0, 0);
  f.hang('staart', bol(.28, w[1], { schaal: [.9, .8, 1.4] })); for (const [, s] of ZIJ) f.hang('staart', ...[[.22, -.25, .24], [.5, -.42, .24], [.78, -.62, .19], [.98, -.8, .12]].map(([x, z, r], i) => bol(r, w[i % 3], { pos: [s * x, .06 + i * .05, z], schaal: [1.1, .5, 1.1] })));
  for (const [z, s] of ZIJ) { f.bot('vin' + z, 'lijf', [s * .75, -.35, .45]); f.hang('vin' + z, ...[[.12, 0, .24], [.32, -.12, .22], [.52, -.28, .17], [.68, -.42, .11]].map(([x, zz, r], i) => bol(r, w[i % 3], { pos: [s * x, -.1 - i * .06, zz], schaal: [1.1, .5, 1.1] }))); }
  const open = [], di = []; for (const [, s] of ZIJ) { const o = oog(.17, { wit: INKT, pupil: 0, pos: [s * .76, .02, .84], rot: [0, s * 1.0, 0] }), d = buis([[s * .9, .06, .66], [s * .87, -.06, .84], [s * .74, .06, 1.0]], .04, donker); open.push(o); di.push(d); f.hang('lijf', o, d, bol(.13, stof(0xffb8c8), { pos: [s * .74, -.26, .98], schaal: [.7, .6, .8] })); }
  f.hang('lijf', buis([[-.8, -.28, .78], [-.5, -.42, 1.1], [0, -.46, 1.24], [.5, -.42, 1.1], [.8, -.28, .78]], .026, stof(0x7a94cc)));
  const mond = bol(.2, stof(0x5a6aa8), { pos: [-.3, -.46, 1.1], schaal: [1, .7, .5], rot: [0, -.4, 0] }); f.hang('lijf', mond); f.regelaar('zing', 0, v => { mond.visible = v > .1; mond.scale.set(1, .3 + .6 * v, .5); open.forEach(o => { o.visible = v <= .1; }); di.forEach(o => { o.visible = v > .1; }); });
  return f.klaar();
}
const zwem = (q, k = 1) => ({ wortel: { r: [.04 * golf(q, .1), -.12, -.55], p: [0, .08 * golf(q), 0] }, achter: [.16 * golf(q, -.05) * k, 0, 0], staart: [.34 * golf(q, -.15) * k, 0, 0], vinL: [0, 0, .25 * golf(q, .1)], vinR: [0, 0, -.25 * golf(q, .1)] });
const walvisAnim = { zwem: L(8, 5, q => zwem(q)), zing: L(8, 5, q => ({ ...zwem(q, .7), zing: .35 + .65 * Math.abs(golf(q)) })) };

export default [
  def('vogelverschrikker', 128, 1.35, 14, bouwVerschrikker, verschrikkerAnim),
  def('muisridder', 128, 1.34, 12.5, bouwMuis, muisAnim, { anker: [.44, .83] }),
  def('mol', 128, 1.85, 14, bouwMol, molAnim, { anker: [.5, .73] }),
  def('sliert', 192, .98, 15, bouwSliert, sliertAnim, { anker: [.56, .86] }),
  def('schildpad', 192, 1.0, 17, bouwSchildpad, schildpadAnim, { anker: [.52, .7] }),
  def('flessenpost', 128, 1.5, 14, bouwFles, flesAnim, { anker: [.42, .86] }),
  def('voorwerpen', 128, 2.4, 13, bouwVoorwerpen, dingAnim, { anker: [.5, .74], k: 82 }),
  def('kistje', 128, 1.75, 14, bouwKistje, kistAnim, { anker: [.5, .78] }),
  def('schelp', 128, 1.75, 15, bouwSchelp, schelpAnim, { anker: [.5, .74] }),
  def('ogen', 128, 2.2, 14, bouwOgen, ogenAnim, { anker: [.5, .7], k: 82 }),
  def('luik', 128, 1.6, 15, bouwLuik, luikAnim, { anker: [.5, .7] }),
  def('lantaarn', 128, 1.35, 15, bouwLantaarn, lantaarnAnim, { anker: [.5, .93] }),
  def('ton', 128, 1.7, 14, bouwTon, tonAnim, { anker: [.5, .82], weg: 1.4 }),
  def('ontdekker', 128, 1.4, 13, bouwOntdekker, ontdekkerAnim, { anker: [.48, .9] }),
  def('sneeuwpop', 128, 1.5, 14, bouwSneeuwpop, sneeuwpopAnim, { anker: [.48, .84] }),
  def('windhaan', 128, 1.35, 12, bouwWindhaan, windhaanAnim, { anker: [.5, .9] }),
  def('beeldje', 128, 1.55, 13, bouwBeeldje, beeldjeAnim, { anker: [.5, .85] }),
  def('puntmuts', 128, 2.7, 12, bouwPunt, puntAnim, { anker: [.45, .76] }),
  def('kabouter', 128, 1.3, 12, bouwKabouter, kabouterAnim, { anker: [.5, .92] }),
  def('ijsklomp', 128, 1.5, 13.5, bouwIjsklomp, klompAnim, { anker: [.5, .78] }),
  def('mossteen', 128, 1.5, 13.5, bouwMossteen, mossteenAnim, { anker: [.5, .82] }),
  def('klokbloem', 128, 1.85, 15, bouwKlok, klokAnim, { anker: [.4, .88] }),
  def('wolkenwalvis', 256, .74, 34, bouwWalvis, walvisAnim, { anker: [.6, .74], k: 74 })
];
