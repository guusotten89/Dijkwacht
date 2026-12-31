/* Dijkwacht: de Onderburen (Groene Heuvels), vij-g01 tot vij-g22. Eigen ontwerp.
   Animaties: loop (lus), aanval (raak op beeld 4), extra (helen, roepen, aura, spugen), rust (herrijzer: 2,2 s de grond in en weer op). */
import { THREE, Figuur, TAU, bol, capsule, doos, cilinder, kegel, ring, bolkap, bolstuk, draai, pers, buis, groep, gloed, lint, slang, kettingbotten, spoor, staaf, zetStaaf, stof, leer, metaal, glans, lichtgevend, mat } from '../lib/figuur.js';
import { mens, gezicht, opHoofd } from '../lib/mens.js';
import { loopbenen, plus, meng } from '../lib/animatie.js';
import { hoorn, stok, langs, pluk, poot, staart, veelpoot, slag, oogOp } from '../lib/wezen.js';
import { rots, vlakmat, bloem, veervleugel } from '../lib/bond-delen.js';
import { vlam } from '../lib/wezen2.js';
import { snor } from '../lib/uitrusting-troepen.js';
import { galop } from '../lib/leven-delen.js';
import { PI, ZIJ, ROZE, IVOOR, def, waggel, ram, loens, ogenpaar, kijk, klauwhand, plukken, waaier, madelief, naarN, opEi, snuit, mol, minimol, riek, kaas, kring, damp, kruimels, schubben, sleutels, stap, golf, klem, puls, zacht, uit, aan, recht, willekeur } from '../lib/m-gras.js';

const KLEI = 0x9a6438, GOUD = 0xf2c230, KLAVER = 0x5f9e3a, GRAS = [0x8fd04a, 0x5fae38, 0xb4e060].map(c => stof(c, { ruw: .75 })), STRO = [0xf0d67c, 0xe2c56a, 0xc99f45, 0xf8e7a0].map(c => stof(c)), INKT = 0x1b2440;
const s1 = Math.sin, c1 = Math.cos;

/* ================= g01 Kluitje ================= */
function bouwKluit() {
  const f = new Figuur(), aarde = vlakmat(0xa56c3e), donker = vlakmat(0x6b4326), licht = vlakmat(0xc48a55), worm = stof(0xf09a8c, { ruw: .5 });
  f.bot('lijf', 'wortel', [0, .72, 0]); f.bot('pol', 'lijf', [0, .33, -.03]);
  for (const [z, s] of ZIJ) poot(f, z, 'lijf', [s * .2, -.32, 0], [s * .24, .05, .02], { boven: .2, onder: .19, knik: [0, 0, 1], dik: [.085, .08, .13], mat: stof(0x5a3820), matTeen: stof(0x4a2d18) });
  f.hang('lijf', rots(.45, aarde, { detail: 2, ruis: .16, zaad: 4 }));
  for (const [a, t, r, m] of [[-.9, 1.9, .13, donker], [.6, 2.1, .12, licht], [-1.7, 1.2, .14, licht], [-2.4, 1.7, .15, donker], [2, 1.4, .14, licht], [-.35, 2.35, .1, licht], [-1.15, .85, .09, donker]]) f.hang('lijf', rots(r, m, { zaad: a * 9 + 20, pos: opEi([0, 0, 0], [.42, .42, .42], a, t).p }));
  ogenpaar(f, 'lijf', [.17, .1, .37], .155, { draai: .12, op: .1 });
  f.hang('pol', waaier(15, .42, .095, GRAS, { straal: .24, uit: 1.0, zaad: 4 }), madelief(.1, { pos: [-.2, .26, .16], n: [-.6, .8, .5] }));
  f.hang('lijf', buis([[-.44, -.14, .1], [-.3, -.23, .36], [0, -.27, .47], [.3, -.22, .36], [.45, -.13, .02], [.2, -.1, -.44], [-.25, -.1, -.4], [-.44, -.14, .1]], .075, worm, { gesloten: true, stappen: 60 }));
  staart(f, 'worm', 'lijf', [-.34, -.2, .33], { n: 3, lengte: .13, stralen: [.075, .08, .08, .07], mat: worm, rust: [.5, 0, 2.2], krul: [-.35, -.45], wind: .22 });
  f.hang('worm3', ring(.075, .025, stof(0xffc0b0), { pos: [0, .03, 0], rot: [PI / 2, 0, 0] }), bol(.085, worm, { pos: [0, .13, 0] })); oogOp(f, 'worm3', [-.05, .16, .05], .035, [-.6, .3, 1]);
  kruimels(f, 'kruim', [aarde, donker], { n: 2, plek: [-.15, .4, -.25], wijd: .22, maat: .07, achter: .5, tot: .75 });
  return f.klaar();
}
/* ================= g02 Pierenknoop ================= */
function bouwPieren() {
  const f = new Figuur(), roze = stof(0xf09a86, { ruw: .42 }), roos = stof(0xe07a72, { ruw: .42 }), zalm = stof(0xffb79a, { ruw: .42 }), band = stof(0xffd9c4, { ruw: .5 });
  f.bot('lijf', 'wortel', [0, .42, 0]); f.bot('knoop', 'lijf', [0, 0, 0]);
  const tk = new THREE.Mesh(new THREE.TorusKnotGeometry(.24, .115, 90, 14, 2, 3), roze); tk.castShadow = tk.receiveShadow = true; tk.rotation.y = -.5; f.hang('knoop', tk);
  f.hang('knoop', buis([[-.3, -.1, .15], [0, .2, .28], [.28, .05, .1], [.1, -.22, -.2], [-.25, -.05, -.24]], .1, roos, { gesloten: true, stappen: 50 }));
  const kop = (n, m, plek, rust, krul, blik) => { staart(f, n, 'lijf', plek, { n: 4, lengte: .15, stralen: [.115, .115, .11, .11, .1], mat: m, rust, krul, wind: .16, sleep: .05 }); f.hang(n + '2', ring(.108, .035, band, { pos: [0, .02, 0], rot: [PI / 2, 0, 0], schaal: [1, 1, 1.6] })); f.hang(n + '4', bol(.135, m, { pos: [0, .13, 0] }));
    const p = new THREE.Vector3(...blik).normalize(); for (const d of [-1, 1]) oogOp(f, n + '4', [d * .07, .2, 0], .078, blik); f.g[n + '4'].children.slice(-2).forEach((e, i) => { const w = new THREE.Vector3((i ? 1 : -1) * .075 * p.z + p.x * .07, .05, (i ? -1 : 1) * .075 * p.x + p.z * .07), q = f.g[n + '4'].getWorldQuaternion(new THREE.Quaternion()).invert(); f.g[n + '4'].worldToLocal(e.position.copy(w.applyQuaternion(new THREE.Quaternion())).add(new THREE.Vector3(0, .13, 0).applyMatrix4(f.g[n + '4'].matrixWorld))); }); };
  kop('wa', roze, [0, .2, 0], [.25, 0, .1], [.1, .12], [-.45, .15, 1]);
  kop('wb', roos, [0, .02, .24], [1.0, 0, -.35], [-.22, .1], [-.05, .1, 1]);
  kop('wc', zalm, [-.1, .05, -.22], [-.85, 0, .55], [.25, .05], [-1, .15, -.1]);
  for (const s of [1, -1]) f.hang('lijf', bol(.13, stof(GOUD, { ruw: .6 }), { pos: [-.2 + s * .13, .3, .12 - s * .06], schaal: [1.15, .8, .55], rot: [0, .5, s * .5] })); f.hang('lijf', madelief(.12, { kleur: 0xffe04a, hart: 0xe08a1a, pos: [-.22, .33, .2], n: [-.5, .5, .7] }));
  return f.klaar();
}
/* ================= g03 Erwtenroller ================= */
function bouwErwt() {
  const f = new Figuur(), schild = glans(0x3e4a2a, { ruw: .3 }), olijf = glans(0x6d7a34, { ruw: .35 }), donker = leer(0x2a2f20), geel = stof(0xffce2e, { ruw: .7 });
  f.bot('lijf', 'wortel', [0, .5, -.5], { rust: [-.55, 0, 0] }); f.bot('kop', 'lijf', [0, -.03, -.4]); f.bot('erwt', 'wortel', [0, .5, .42]);
  const g1 = glans(0x86cf3c, { ruw: .22 }), g2 = glans(0xb4ea5c, { ruw: .22 });
  f.hang('erwt', bol(.5, g1)); for (let i = 0; i < 4; i++) { const a = i * PI / 2; for (const s of [1, -1]) f.hang('erwt', bol(.14, g2, { pos: [s * .29, c1(a) * .29, s1(a) * .29], schaal: [1, 1, 1] })); f.hang('erwt', bol(.09, stof(0x5a8f28), { pos: [-.485, c1(a + .78) * .1, s1(a + .78) * .1], schaal: [.25, 1, 1], schaduw: false })); }
  for (const s of [1, -1]) f.hang('lijf', bol(.3, schild, { pos: [s * .035, .05, 0], schaal: [.95, .82, 1.28], rot: [0, s * .06, 0] }), bol(.08, olijf, { pos: [s * .19, .24, .08], schaal: [1, .5, 1.3], rot: [0, 0, -s * .6] }), bol(.065, olijf, { pos: [s * .16, .25, -.15], schaal: [1, .5, 1], rot: [0, 0, -s * .5] }));
  f.hang('lijf', stok([0, .295, -.3], [0, .295, .32], .02, donker), bol(.23, olijf, { pos: [0, .02, -.3], schaal: [1.1, .85, .7] }));
  f.hang('kop', bol(.2, donker, { schaal: [1.1, .95, .9], pos: [0, 0, -.03] }));
  for (const s of [1, -1]) { oogOp(f, 'kop', [s * .15 - .03, .14, -.02], .125, [-1, .5, .35]); f.hang('kop', stok([s * .08, .12, -.12], [s * .2, .34, -.3], .025, donker), bol(.05, geel, { pos: [s * .2, .35, -.31] })); }
  const opt = { boven: .22, onder: .24, dik: [.055, .06, .075], mat: donker, matOnder: geel, matTeen: geel };
  for (const [z, s] of ZIJ) { poot(f, z + '1', 'lijf', [s * .2, -.1, -.24], [s * .36, .05, -.82], { ...opt, knik: [s, .8, -.3] }); poot(f, z + '2', 'lijf', [s * .24, -.12, 0], [s * .46, .05, -.42], { ...opt, knik: [s, .8, 0] }); poot(f, z + '3', 'lijf', [s * .2, -.06, .24], [s * .27, .78, .1], { ...opt, knik: [s, .9, -.4] }); }
  return f.klaar();
}
const erwtLoop = q => ({ erwt: [PI / 2 * q, 0, 0], lijf: { p: [.02 * golf(q), .03 * golf(q * 2), 0], r: [.05 * golf(q * 2, .2), .08 * golf(q), .06 * golf(q)] }, kop: [.1 * golf(q * 2), .15 * golf(q), 0], stapL1: stap(q, { pas: .3, til: .12 }), stapR1: stap(q + .5, { pas: .3, til: .12 }), stapL2: stap(q + .5, { pas: .28, til: .1 }), stapR2: stap(q, { pas: .28, til: .1 }), stapL3: [0, .1 * golf(q), .1 * golf(q, .25)], stapR3: [0, .1 * golf(q, .5), .1 * golf(q, .75)] });
const erwtSlag = q => sleutels(q, [[0, { erwt: { r: [0, 0, 0], p: [0, 0, 0] }, lijf: { p: [0, 0, 0], r: [0, 0, 0] } }], [.3, { erwt: { r: [-.7, 0, 0], p: [0, 0, -.18] }, lijf: { p: [0, -.08, -.2], r: [.15, 0, 0] }, stapL3: [0, 0, -.18], stapR3: [0, 0, -.18] }, uit], [.5, { erwt: { r: [1.1, 0, 0], p: [0, .04, .5] }, lijf: { p: [0, .08, .22], r: [-.3, 0, 0] }, stapL3: [0, .1, .44], stapR3: [0, .1, .44] }, aan], [.66, { erwt: { r: [1.3, 0, 0], p: [0, 0, .5] }, lijf: { p: [0, .02, .18], r: [-.2, 0, 0] }, stapL3: [0, .06, .4], stapR3: [0, .06, .4] }], [1, { erwt: { r: [0, 0, 0], p: [0, 0, 0] }, lijf: { p: [0, 0, 0], r: [0, 0, 0] } }]]);
/* ================= g04 Vingerhoedmuis ================= */
function bouwMuis() {
  const V = stof(0xb07c4c), licht = stof(0xf0dcc0), roze = stof(0xf2a59a, { ruw: .6 }), zilver = metaal(0xd5dae2, { ruw: .3 }), put = metaal(0x8b93a0, { ruw: .5 });
  const f = mens({ maat: { heup: .34, spoor: .14, boven: .16, onder: .15, enkel: .05, romp: .4, schouder: .22, schouderH: .3, arm: .2, pols: .2, kop: .37 }, kleur: { huid: V, lijf: V, mouw: V, onderarm: V, hand: roze, broek: V, laars: roze, been: V }, zonder: ['romp', 'bekken', 'voeten'] });
  f.hang('romp', draai([[.05, -.16], [.27, -.1], [.3, .04], [.24, .24], [.13, .42], [.01, .46]], V, {}), bol(.24, licht, { pos: [0, .06, .1], schaal: [.85, 1.15, .85] }));
  for (const z of 'LR') f.hang('voet' + z, bol(.1, roze, { pos: [0, -.0, .08], schaal: [.8, .5, 1.7] }));
  const c = f.kop.c, r = f.kop.r;
  f.hang('hoofd', hoorn([[0, c[1] - .06, .2], [0, c[1] - .1, .48], [0, c[1] - .07, .62]], [.25, .14, .07], V), bol(.075, glans(0xf07f86, { ruw: .3 }), { pos: [0, c[1] - .05, .67] }), doos(.09, .1, .04, mat(0xfffbe8), { rond: .015, pos: [0, c[1] - .24, .5] }));
  ogenpaar(f, 'hoofd', [.17, c[1] + .07, .29], .125, { draai: .2, wit: 0xffffff, pupil: .68 });
  for (const s of [1, -1]) { f.hang('hoofd', groep({ pos: [s * .37, c[1] + .24, -.04], rot: [0, -.35 + s * .25, -s * .35] }, bol(.27, V, { schaal: [1, 1, .3] }), bol(.2, roze, { pos: [0, -.01, .055], schaal: [1, 1, .22] }))); for (const k of [-.12, .03]) f.hang('hoofd', stok([s * .1, c[1] - .12, .52], [s * .36, c[1] - .1 + k, .5], .014, licht, { schaduw: false })); }
  const hoed = groep({ pos: [0, c[1] + .22, -.02], rot: [-.12, 0, .1] }, draai([[.29, 0], [.31, .02], [.27, .06], [.24, .3], [.2, .4], [.1, .44], [.001, .45]], zilver, { glad: false }), ring(.295, .035, zilver, { pos: [0, .02, 0], rot: [PI / 2, 0, 0] }), ring(.262, .016, put, { pos: [0, .09, 0], rot: [PI / 2, 0, 0] }));
  for (let j = 0; j < 3; j++) for (let i = 0; i < 10; i++) { const a = (i + j * .5) * TAU / 10, R = .256 - j * .012; hoed.add(bol(.028, put, { pos: [s1(a) * R, .16 + j * .08, c1(a) * R], schaduw: false })); } f.hang('hoofd', hoed);
  staart(f, 'staart', 'heup', [0, .0, -.24], { n: 5, lengte: .15, stralen: [.05, .045, .04, .035, .03, .02], mat: roze, rust: [-1.9, 0, 0], krul: [.35, .1], wind: .2 });
  f.hang('romp', buis([[-.2, .34, .1], [-.02, .27, .24], [.2, .34, .1]], .04, stof(0xc94f3a)), bol(.05, metaal(GOUD), { pos: [-.02, .25, .28] }));
  f.hang('greepR', cilinder(.036, .036, 1.0, zilver, { pos: [0, .25, 0], zijden: 10 }), kegel(.036, .2, zilver, { pos: [0, .85, 0], zijden: 10 }), bol(.12, glans(0xe04a36, { ruw: .25 }), { pos: [0, -.3, 0] }));
  return kijk(f, -.35).klaar();
}
const muisHand = (z, y, w) => ({ grijpR: { doel: [-.3, y, z], wijs: w, knik: [-1, -.4, -.6] } });
const muisLoop = q => ({ ...loopbenen(q, { pas: .34, til: .12, wip: .08, leun: .28, spoor: 0 }), hoofd: [-.18, .35 * golf(q) - .1, .08 * golf(q)], armL: [.7 * golf(q, .25) + .3, .3, 0], elleboogL: 1.1, ...muisHand(.22, .62 + .04 * golf(q * 2), [.1, .22, 1]) });
const muisPrik = q => { const t = { stapL: [0, 0, .14], stapR: [0, 0, -.1], armL: [.4, .5, 0], elleboogL: 1.2 }, A = { ...t, heup: { p: [0, -.02, -.06], r: [.05, -.2, 0] }, ...muisHand(-.02, .6, [.05, .08, 1]) }, B = { ...t, heup: { p: [0, -.05, .14], r: [.3, .15, 0] }, hoofd: [-.2, 0, 0], ...muisHand(.42, .6, [.05, .02, 1]) }; return sleutels(q, [[0, A], [.125, A], [.25, B, aan], [.375, A, uit], [.5, B, aan], [.625, A, uit], [.75, B, aan], [.9, A]]); };
/* ================= g05 Mollenknecht ================= */
function bouwKnecht() {
  const geel = stof(0xf2c230), V = 0x574a50, bruin = leer(0x7a4a26);
  const f = mol({ vacht: V, broek: geel, hand: .21, maat: { arm: .26, pols: .24, schouder: .4 }, oog: .33, oogopties: { dicht: .12, onder: null } });
  f.hang('romp', draai([[.05, -.23], [.37, -.18], [.485, .02], [.47, .16], [.45, .2]], stof(0xf2c230, { dubbel: true }), { schaal: [1, 1, .92] }), doos(.42, .24, .06, geel, { rond: .04, pos: [0, .3, .385], rot: [-.3, 0, 0] }), doos(.17, .14, .04, stof(0xd9a51e), { rond: .02, pos: [0, .3, .43], rot: [-.3, 0, 0] }), doos(.17, .15, .04, stof(0x5f7a8a), { rond: .02, pos: [-.3, .0, .32], rot: [0, -.75, .15] }));
  for (const s of [1, -1]) f.hang('romp', buis([[s * .17, .38, .37], [s * .24, .5, .2], [s * .2, .52, -.05], [s * .1, .3, -.38]], .04, geel), bol(.05, metaal(0xc9ced6), { pos: [s * .17, .37, .39] }));
  const c = f.kop.c, r = f.kop.r, draad = metaal(0x3b4252);      // brilletje op het puntje van de snuit
  for (const s of [1, -1]) f.hang('hoofd', ring(.125, .026, draad, { pos: [s * .14, c[1] + .06, r * 1.28], rot: [-.35, s * .15, 0] }), bol(.115, glans(0xcfe8f2, { ruw: .1 }), { pos: [s * .14, c[1] + .06, r * 1.27], schaal: [1, 1, .15], rot: [-.35, s * .15, 0] }));
  f.hang('hoofd', stok([-.03, c[1] + .07, r * 1.3], [.03, c[1] + .07, r * 1.3], .024, draad), waaier(5, .2, .05, [f.vacht], { pos: [0, c[1] + r * .85, 0], straal: .08 }));
  return kijk(f, -.45, -.05).klaar();
}
const knechtLoop = q => ({ ...loopbenen(q, { pas: .3, til: .08, wip: .05, leun: .14, heupzwaai: .05 }), armR: [1.25 + .3 * golf(q), .18, -.1], elleboogR: .35 + .2 * golf(q, .1), armL: [1.25 - .3 * golf(q), .18, -.1], elleboogL: .35 - .2 * golf(q, .1), hoofd: [-.12, .22 * golf(q, .1), .06 * golf(q)] });
const VECHTMOL = { armR: [1.0, .35, 0], elleboogR: .7, armL: [1.0, .35, 0], elleboogL: .7, stapL: [.03, 0, .1], stapR: [-.03, 0, -.08], heup: { p: [0, 0, 0], r: [0, 0, 0] } };
const knechtKlauw = q => sleutels(q, [[0, VECHTMOL], [.3, { ...VECHTMOL, armR: [2.9, .5, 0], elleboogR: .5, armL: [2.9, .5, 0], elleboogL: .5, heup: { p: [0, .04, -.08], r: [-.25, 0, 0] }, hoofd: [-.1, 0, 0] }, uit], [.5, { ...VECHTMOL, armR: [.95, -.05, 0], elleboogR: .1, armL: [.95, -.05, 0], elleboogL: .1, heup: { p: [0, -.05, .16], r: [.42, 0, 0] }, hoofd: [-.3, 0, 0]}, aan], [.66, { ...VECHTMOL, armR: [.6, 0, 0], elleboogR: .2, armL: [.6, 0, 0], elleboogL: .2, heup: { p: [0, -.05, .12], r: [.36, 0, 0] }, hoofd: [-.25, 0, 0] }, uit], [1, VECHTMOL]]);
/* ================= g06 Kelderboer ================= */
function bouwBoer() {
  const kiel = stof(0x6f93a8, { dubbel: true }), kielD = stof(0x54748a), huid = 0xf0e3cf, vilt = stof(0x7a5a38);
  const f = mens({ maat: { heup: .78, spoor: .14, boven: .39, onder: .37, romp: .6, schouder: .27, schouderH: .46, arm: .3, pols: .28, kop: .35 }, kleur: { huid, lijf: kiel, mouw: kiel, onderarm: kiel, broek: stof(0x6a5138), been: stof(0x6a5138), laars: leer(0xd9a441, { ruw: .8 }) } });
  f.hang('romp', draai([[.38, -.3], [.355, -.12], [.3, .12], [.28, .35], [.2, .52], [.1, .59]], kiel, { schaal: [1, 1, .86] }), ring(.375, .035, kielD, { pos: [0, -.29, 0], rot: [PI / 2, 0, 0], schaal: [1, .86, 1] }), doos(.2, .2, .04, stof(0xf2c230), { rond: .02, pos: [-.2, -.12, .25], rot: [-.12, -.7, .12] }), doos(.17, .15, .04, kielD, { rond: .02, pos: [.1, .08, .27], rot: [-.1, .3, 0] }));
  f.hang('romp', draai([[.2, .47], [.23, .54], [.15, .62]], stof(0xc94f3a), {}), kegel(.09, .2, stof(0xc94f3a), { pos: [-.06, .44, .24], rot: [PI, 0, .2] }));
  for (const [z, s] of ZIJ) f.hang('elleboog' + z, cilinder(.12, .16, .16, kiel, { pos: [0, -.18, 0] }));
  const c = f.kop.c, r = f.kop.r;
  gezicht(f, { oogmaat: 1.15, wenkbrauw: 0xa8906a, frons: -.25, neus: 0xf0a998, mond: 0x8a4a3a, blos: 0xf0c0b0 });
  f.hang('hoofd', bol(.1, stof(0xf0ab98), { pos: opHoofd(f, 0, -.05, 1.18), schaal: [.9, .9, 1.4] }));      // lange bleke neus
  for (const s of [1, -1]) f.hang('hoofd', bol(.09, stof(huid), { pos: opHoofd(f, s * 1.55, 0, 1.05), schaal: [.6, 1.2, .9] }), ...plukken([[opHoofd(f, s * 1.3, .2, .95), [s * .8, -.5, .2], .06, .2], [opHoofd(f, s * 1.9, .1, .95), [s * .7, -.6, -.4], .07, .22]], [stof(0xe6d8a8)]));
  f.bot('hoedje', 'hoofd', [0, c[1] + r * .55, -.05], { rust: [-.16, 0, .06] });
  f.hang('hoedje', draai([[.0, 0], [.34, .0], [.47, -.05], [.49, -.02], [.35, .07], [.3, .22], [.18, .29], [.0, .3]], vilt, { glad: false }), ring(.325, .04, stof(0xc94f3a), { pos: [0, .09, 0], rot: [PI / 2, 0, 0] }), cilinder(.075, .09, .3, stof(0xfff6df, { ruw: .5 }), { pos: [0, .42, 0] }), bol(.045, stof(0xfff6df), { pos: [-.09, .36, .02], schaal: [.8, 1.6, .8] }), cilinder(.14, .16, .05, metaal(0xc9a052), { pos: [0, .3, 0] }));
  const vl = vlam(f, 'vlam', { maat: .55 }); vl.position.set(0, .57, 0); f.hang('hoedje', vl);
  f.hang('greepR', riek(.95), kaas(.3, { pos: [-.2, 1.42, .03], rot: [0, 0, .5] }));
  return kijk(f, -.3).klaar();
}
const zonhand = { grijpL: { doel: [.04, .53, .42], in: 'hoofd', knik: [1, -.2, .2] } };
const boerLoop = q => plus({ ...loopbenen(q, { pas: .42, til: .1, wip: .04, leun: .22 }), hoofd: [-.05 + .04 * golf(q * 2), .06 * golf(q), .05 * golf(q)], ...zonhand, vlam: q, grijpR: { doel: [-.52, .92 + .04 * golf(q * 2), -.02], wijs: [-.3, 1, -.12 + .1 * golf(q)], knik: [-1, -.4, -.5] } }, { romp: [.16, 0, 0] });
const boerSteek = q => { const S = { stapL: [.02, 0, .2], stapR: [-.02, 0, -.14], vlam: q }, h = (y, z, w, v, y2, z2) => ({ grijpR: { doel: [-.32, y, z], wijs: w, knik: [-1, -.3, -.5] }, grijpL: { doel: [-.12, y2, z2], knik: [1, -.5, -.2] } }), A = { ...S, heup: { p: [0, -.03, 0], r: [.1, -.2, 0] }, ...h(.85, .05, [.12, .1, 1], 0, .88, .36) }; return sleutels(q, [[0, A], [.3, { ...S, heup: { p: [0, -.06, -.16], r: [-.1, -.45, 0] }, hoofd: [.05, .3, 0], ...h(.95, -.3, [.14, .05, 1], 0, .92, .14) }, uit], [.5, { ...S, heup: { p: [0, -.1, .24], r: [.34, .2, 0] }, hoofd: [-.25, -.1, 0], ...h(.86, .4, [.05, .0, 1], 0, .88, .66) }, aan], [.66, { ...S, heup: { p: [0, -.09, .2], r: [.3, .15, 0] }, hoofd: [-.2, 0, 0], ...h(.86, .34, [.05, .0, 1], 0, .88, .6) }], [1, A]]); };
/* ================= g07 Raapkop ================= */
function bouwRaap() {
  const f = new Figuur(), wit = stof(0xf7f0ee, { ruw: .5 }), paars = stof(0xb45a98, { ruw: .5 }), paarsD = stof(0x8a3f78), wortel = stof(0xe8dcd2);
  f.bot('lijf', 'wortel', [0, .72, 0]); f.bot('pol', 'lijf', [0, .46, 0]); f.bot('aarde', 'wortel', [0, 0, 0]);
  for (const [z, s] of ZIJ) { poot(f, z, 'lijf', [s * .18, -.34, 0], [s * .22, .05, .02], { boven: .2, onder: .19, knik: [s * .3, 0, 1], dik: [.11, .08, .1], mat: wortel }); f.hang('teen' + z, stok([0, 0, .1], [s * .05, -.01, .24], .035, wortel), stok([s * .05, 0, .06], [s * .16, -.01, .16], .03, wortel)); }
  f.hang('lijf', draai([[.02, -.44], [.13, -.4], [.33, -.24], [.45, -.02], [.46, .1]], wit), draai([[.462, .08], [.46, .16], [.39, .33], [.24, .44], [.02, .46]], paars), ring(.458, .03, stof(0xd48fc0), { pos: [0, .09, 0], rot: [PI / 2, 0, 0], schaal: [1, 1, 1.6] }));
  for (const [a, t, l] of [[-.5, 2.2, .14], [.3, 2.35, .12], [-1.5, 2.1, .16], [-1.1, 2.5, .1]]) { const p = opEi([0, 0, 0], [.455, .45, .455], a, t); f.hang('lijf', capsule(.014, l, stof(0xcbb8b4), { pos: p.p, rot: [0, a, PI / 2], schaduw: false })); }
  f.bot('gezicht', 'lijf', [0, 0, 0], { rust: [-.08, -.6, 0] });
  ogenpaar(f, 'gezicht', [.16, .1, .41], .12, { draai: .1, cam: .6, lid: paars, dicht: .45, frons: .45, iris: 0x4a1a3a });
  for (const s of [1, -1]) f.hang('gezicht', doos(.24, .07, .08, paarsD, { rond: .03, pos: [s * .17, .25, .42], rot: [-.3, s * .35, s * .42] }));
  f.hang('gezicht', buis([[-.18, -.17, .4], [-.06, -.11, .45], [.06, -.11, .45], [.18, -.17, .4]], .03, stof(0x6a3050)));
  for (const s of [1, -1]) f.hang('gezicht', stok([s * .42, .0, .06], [s * .6, -.16, .14], .05, wortel), stok([s * .6, -.16, .14], [s * .66, -.1, .24], .035, wortel));
  const n = [['b0', 0, .1], ['b1', 1, .5], ['b2', 2.2, .5], ['b3', 3.4, .5], ['b4', 4.5, .5], ['b5', 5.5, .5]];
  n.forEach(([nm, a, k], i) => { staart(f, nm, 'pol', [s1(a) * .08, -.02, c1(a) * .08], { n: 3, lengte: .2, stralen: [.045, .11, .13, .03], vorm: [1, .35], mat: GRAS[i % 3], rust: [c1(a) * k, 0, -s1(a) * k], krul: [c1(a) * .22, -s1(a) * .22], sleep: .1, wind: .08 }); });
  const hoop = groep({ schaal: .85 }, draai([[.55, -.02], [.5, .08], [.3, .2], [.02, .25]], stof(0x7a4c2a)), ...[[.4, .1, .3], [-.42, .08, .25], [-.3, .16, -.1], [.1, .2, .25], [-.05, .1, .48]].map((p, i) => rots(.1, vlakmat(i % 2 ? 0xa06a3c : 0x64401f), { pos: p, zaad: i + 2 }))); f.hang('aarde', hoop);
  f.regelaar('hoop', 0, w => { hoop.visible = w > .02; hoop.scale.set(w, w, w); });
  return f.klaar();
}
const raapStamp = q => plus(waggel(q, { pas: .3, til: .16, wip: .06, zw: .06, rol: .2, draai: .22 }), { pol: [.1 * golf(q * 2), 0, .1 * golf(q, .1)] });
const RAAP0 = { lijf: { p: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1] }, hoop: 0 };
const raapRust = q => { const K = { lijf: { p: [0, -.62, 0], r: [0, 0, 0], s: [.42, .3, .42] }, pol: { r: [0, 0, 0], p: [0, .1, 0], s: [2, 2.4, 2] }, hoop: 1, stapL: [-.15, 0, 0], stapR: [.15, 0, 0] }, W = (a) => ({ ...K, pol: { r: [0, 0, a], p: [0, .1, 0], s: [2, 2.4, 2] }, hoop: 1 + Math.abs(a) * .3 }); return sleutels(q, [[0, { lijf: { p: [0, -.2, 0], r: [-.5, 0, .5], s: [1, .9, 1] }, hoop: .6 }], [.16, K, aan], [.4, K], [.5, W(.3)], [.6, W(-.3)], [.7, { ...K, lijf: { p: [0, -.66, 0], r: [0, 0, 0], s: [.5, .2, .5] }, hoop: 1.12 }], [.82, { lijf: { p: [0, .42, 0], r: [0, 0, 0], s: [.92, 1.15, .92] }, stapL: [0, .4, 0], stapR: [0, .4, 0], hoop: .9 }, uit], [.92, { lijf: { p: [0, -.08, 0], r: [0, 0, 0], s: [1.1, .88, 1.1] }, hoop: .4 }, aan], [1, RAAP0]]); };
/* ================= g08 Strooien Stien ================= */
function bouwStien() {
  const f = new Figuur(), jurk = stof(0xa85642, { dubbel: true }), geel = stof(0xf2c230), blauw = stof(0x6d8ea2), jute = stof(0xd8b67c, { ruw: 1 }), hout = leer(0x8a5e38, { ruw: .9 }), knoop = glans(0x2a3350, { ruw: .3 }), draad = stof(0x5a3a24);
  f.bot('lijf', 'wortel', [0, .82, 0], { rust: [0, -.62, 0] }); f.bot('hoofd', 'lijf', [0, .62, 0], { rust: [0, -.05, .1] });
  f.hang('lijf', cilinder(.075, .085, 1.4, hout, { pos: [0, -.1, 0], zijden: 10 }), bol(.14, hout, { pos: [0, -.77, 0], schaal: [1.2, .5, 1.2] }), stok([-.86, .42, 0], [.86, .42, 0], .05, hout));
  f.hang('lijf', draai([[.5, -.34], [.44, -.18], [.3, .06], [.24, .24], [.27, .4], [.16, .54]], jurk, { schaal: [1, 1, .85] }), ring(.255, .045, geel, { pos: [0, .14, 0], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] }));
  for (const [a, y, m, r] of [[-.75, -.12, geel, .43], [.2, -.2, blauw, .47], [-1.6, -.18, blauw, .46], [-.3, .34, geel, .29]]) f.hang('lijf', doos(.19, .18, .05, m, { rond: .02, pos: [s1(a) * r, y, c1(a) * r * .85], rot: [-.35, a, .2] }), doos(.03, .1, .06, draad, { rond: .01, pos: [s1(a) * (r + .012), y + .07, c1(a) * (r + .012) * .85], rot: [-.35, a, 1.2] }));
  const r = willekeur(6), rok = []; for (let i = 0; i < 16; i++) { const a = i * TAU / 16; rok.push([[s1(a) * .44, -.3, c1(a) * .38], [s1(a) * .25, -1, c1(a) * .25], .05, .2 + .1 * r()]); } f.hang('lijf', ...plukken(rok, STRO));
  for (const s of [1, -1]) { const m = cilinder(.19, .12, .52, jurk, { pos: [s * .45, .4, 0] }); m.rotation.z = s * PI / 2 * -1; f.hang('lijf', m, ring(.185, .035, blauw, { pos: [s * .7, .4, 0], rot: [0, PI / 2, 0] })); const h = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, u = i / 9; h.push([[s * .72, .4, 0], [s, s1(a) * .6 * u - .15, c1(a) * .6 * u], .05, .3]); } f.hang('lijf', ...plukken(h, STRO)); }
  f.hang('hoofd', bol(.33, jute, { pos: [0, .22, 0], schaal: [1, 1.05, .95] }), ring(.17, .045, draad, { pos: [0, -.06, 0], rot: [PI / 2, 0, 0] }), draai([[.24, -.2], [.2, -.12], [.13, -.05]], stof(0xd8b67c, { dubbel: true, ruw: 1 })));
  for (const [s, R] of [[-1, .115], [1, .09]]) { f.hang('hoofd', groep({ pos: [s * .14, .26, .285], rot: [-.1, s * .35, 0] }, cilinder(R, R, .05, knoop, { rot: [PI / 2, 0, 0] }), ring(R * .8, R * .16, glans(0x55648c), { pos: [0, 0, .025] }), doos(R * .9, .02, .02, stof(0xffffff), { pos: [0, 0, .035], rot: [0, 0, .8] }), doos(R * .9, .02, .02, stof(0xffffff), { pos: [0, 0, .035], rot: [0, 0, -.8] }))); }
  f.hang('hoofd', buis([[-.17, .07, .28], [-.05, .03, .325], [.08, .04, .32], [.19, .1, .27]], .018, draad)); for (const x of [-.12, -.02, .08, .16]) f.hang('hoofd', capsule(.013, .06, draad, { pos: [x, .05 + (x > .1 ? .03 : 0), .325 - Math.abs(x) * .22], schaduw: false }));
  f.hang('hoofd', bol(.05, stof(0xe08a5a), { pos: [0, .15, .33] }), bolkap(.365, blauw, { pos: [0, .24, -.03], hoek: 1.25, rot: [-.35, 0, 0] }), bol(.09, geel, { pos: [-.28, .42, .14], schaal: [1, 1, .7] }));
  const haar = []; for (let i = 0; i < 9; i++) { const a = (i - 4) * .32; haar.push([[s1(a) * .3, .42, c1(a) * .27], [s1(a) * .8, -.5, c1(a) * .5], .05, .2]); } f.hang('hoofd', ...plukken(haar, STRO));
  f.bot('kraai', 'lijf', [-.56, .58, 0], { rust: [0, .4, 0] }); const zwart = stof(0x34384a), bek = mat(0xffc02e);      // nepkraai: een plankje met een knoop
  f.hang('kraai', bol(.13, zwart, { pos: [0, .13, 0], schaal: [.9, 1, 1.35], rot: [-.35, 0, 0] }), bol(.1, zwart, { pos: [0, .29, .1] }), kegel(.045, .18, bek, { pos: [0, .28, .25], rot: [PI / 2, 0, 0], zijden: 8 }), kegel(.09, .26, zwart, { pos: [0, .1, -.24], rot: [-PI / 2 - .2, 0, 0], schaal: [1, 1, .4] }), stok([0, 0, 0], [0, .05, 0], .02, bek)); oogOp(f, 'kraai', [-.07, .32, .13], .05, [-1, .2, .5]); oogOp(f, 'kraai', [.07, .32, .13], .05, [.6, .2, .8]);
  return f.klaar();
}
const stienLoop = q => { const h = Math.max(0, s1(PI * klem((q - .3) / .6))), land = puls(q, .95, .06, .25) + (q < .15 ? 1 - q / .15 : 0); return { lijf: { p: [0, .22 * h - .02 * land, .1 * s1(TAU * (q - .1))], r: [.22 * s1(TAU * (q - .2)), .12 * golf(q), .1 * golf(q, .15)] }, hoofd: [-.18 * s1(TAU * (q - .32)), 0, .16 * golf(q, -.1)], kraai: { p: [0, .1 * Math.max(0, s1(PI * klem((q - .4) / .6))), 0], r: [.2 * golf(q, .1), 0, 0] } }; };
const stienDraai = q => sleutels(q, [[0, { lijf: { p: [0, 0, 0], r: [0, 0, 0] } }], [.25, { lijf: { p: [0, 0, 0], r: [0, -.9, .1] }, hoofd: [0, .4, 0] }, uit], [.5, { lijf: { p: [0, .06, .08], r: [.2, PI * .9, -.1] }, hoofd: [0, -.4, .2] }, aan], [.75, { lijf: { p: [0, .06, 0], r: [.1, PI * 1.75, .05] } }, recht], [.99, { lijf: { p: [0, 0, 0], r: [0, TAU, 0] } }, uit], [1, { lijf: { p: [0, 0, 0], r: [0, TAU, 0] } }]]);

/* ================= g09 Hooiwagenaar ================= */
function bouwHooi() {
  const f = new Figuur(), bruin = stof(0xa56a3c), licht = stof(0xd9a566), been = leer(0x6b4426), knie = leer(0xe2b45a);
  f.bot('lijf', 'wortel', [0, 1.2, 0]); f.bot('hoofd', 'lijf', [0, .02, .2], { rust: [0, -.45, 0] });
  f.hang('lijf', bol(.34, bruin, { schaal: [1, .92, 1.08] }), bol(.26, licht, { pos: [0, -.12, .06], schaal: [1, .8, 1] }));
  f.hang('hoofd', bol(.25, bruin, { pos: [0, .02, .1] })); ogenpaar(f, 'hoofd', [.115, .06, .27], .12, { draai: .15, cam: .45 });
  f.hang('hoofd', buis([[-.08, -.12, .3], [0, -.15, .34], [.08, -.12, .3]], .02, stof(0x5a3018)));
  const st = stof(0xf0d06a, { ruw: .9 }), hoed = groep({ pos: [0, .2, .08], rot: [-.1, 0, .12] }, draai([[.0, 0], [.24, 0], [.4, -.04], [.41, -.01], [.25, .05], [.22, .17], [.1, .22], [.0, .22]], st, { glad: false }), ring(.235, .035, stof(0xc94f3a), { pos: [0, .065, 0], rot: [PI / 2, 0, 0] }), ...plukken([[[.3, 0, .15], [1, .1, .5], .04, .16], [[-.32, 0, .1], [-1, .1, .2], .04, .15], [[.05, .2, 0], [.3, 1, 0], .04, .14], [[-.05, .2, 0], [-.4, 1, .1], .04, .16]], STRO)); f.hang('hoofd', hoed);
  const w = willekeur(9), h = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, u = (i + .5) / 26; h.push([[(u - .5) * .5, .32 + .13 * s1(a), -.18 + .15 * c1(a)], [(u - .5) * 3.4, .5 * s1(a) + .2, .8 * c1(a)], .055, .28 + .1 * w()]); }      // bosje hooi dwars op de rug
  f.hang('lijf', capsule(.2, .32, STRO[1], { pos: [0, .34, -.18], rot: [0, 0, PI / 2] }), ...plukken(h, STRO), ring(.225, .032, stof(0x7a4a26), { pos: [-.09, .34, -.18], rot: [0, PI / 2, 0] }), ring(.225, .032, stof(0x7a4a26), { pos: [.1, .34, -.18], rot: [0, PI / 2, 0] }), madelief(.1, { pos: [-.3, .5, -.05], n: [-.6, .7, .6] }));
  const zz = [[.2, .62], [.08, .22], [-.06, -.22], [-.18, -.62]];
  for (const [z, s] of ZIJ) zz.forEach(([a, b], i) => { const n = z + (i + 1); poot(f, n, 'lijf', [s * .24, -.02, a], [s * (i % 3 ? .74 : .56), .05, b], { boven: .52, onder: 1.12, knik: [s * .7, 1, b * .4], dik: [.055, .045, .065], mat: been }); f.hang('knie' + n, bol(.085, knie), bol(.06, knie, { pos: [0, -.62, 0], schaal: [1, 1.5, 1] })); });
  return f.klaar();
}
const hooiLoop = q => ({ ...veelpoot(q, 4, { pas: .46, til: .3, golf: .06 }), lijf: { p: [.05 * golf(q), .07 * golf(q * 2), 0], r: [.05 * golf(q * 2, .1), 0, .08 * golf(q)] }, hoofd: [.06 * golf(q * 2, .3), .12 * golf(q), .1 * golf(q, .2)] });
const hooiTik = q => sleutels(q, [[0, { lijf: { p: [0, 0, 0], r: [0, 0, 0] } }], [.3, { lijf: { p: [0, .12, -.18], r: [-.22, 0, 0] }, stapL1: [-.15, 1.15, .1], stapR1: [.05, 1.3, .12] }, uit], [.5, { lijf: { p: [0, -.12, .14], r: [.26, 0, 0] }, stapL1: [-.2, .02, .3], stapR1: [.1, .02, .36] }, aan], [.68, { lijf: { p: [0, -.06, .1], r: [.16, 0, 0] }, stapL1: [-.2, .14, .28], stapR1: [.1, .02, .34] }], [1, { lijf: { p: [0, 0, 0], r: [0, 0, 0] } }]]);
/* ================= g10 Hazenjonker ================= */
function bouwHaas() {
  const f = new Figuur(), V = stof(0xc9945a), licht = stof(0xf2dfc0), roze = stof(0xeaa58e), donker = stof(0x8a5a30);
  f.bot('lijf', 'wortel', [0, .6, 0]); f.bot('kop', 'lijf', [0, .3, .5], { rust: [0, -.3, 0] }); f.bot('zadel', 'lijf', [0, .27, -.1]);
  f.hang('lijf', bol(.31, V, { pos: [0, .02, .2], schaal: [.9, .95, 1.1] }), bol(.35, V, { pos: [0, .03, -.26], schaal: [.95, 1, 1.12] }), bol(.24, licht, { pos: [0, -.12, .12], schaal: [.85, .75, 1.6] }), stok([0, .1, .32], [0, .32, .5], .17, V), bol(.15, stof(0xffffff), { pos: [0, .16, -.66] }));
  for (const [, s] of ZIJ) f.hang('lijf', bol(.24, V, { pos: [s * .2, -.06, -.3], schaal: [.6, 1.1, 1.15] }));
  for (const [n, zz, vz, k] of [['V', .32, .4, -1], ['A', -.34, -.3, 1]]) for (const [z, s] of ZIJ) poot(f, n + z, 'lijf', [s * .17, -.14, zz], [s * .18, .05, vz], { boven: n === 'V' ? .24 : .26, onder: n === 'V' ? .25 : .27, knik: [0, 0, k], dik: n === 'V' ? [.085, .065, .08] : [.11, .075, .1], mat: V, matTeen: licht });
  f.hang('kop', bol(.24, V, { pos: [0, .06, .04], schaal: [.92, .95, 1.12] }), bol(.15, licht, { pos: [0, -.03, .24], schaal: [1, .8, .9] }), bol(.05, glans(0xe8807a), { pos: [0, .05, .38] }), doos(.08, .1, .04, mat(0xfffbe8), { rond: .015, pos: [0, -.13, .34] }));
  ogenpaar(f, 'kop', [.17, .13, .17], .095, { draai: .75, cam: .2, pupil: .68 });
  for (const [z, s] of ZIJ) { staart(f, 'oor' + z, 'kop', [s * .1, .24, -.04], { n: 4, lengte: .16, stralen: [.06, .1, .11, .09, .03], vorm: [1, .4], mat: V, rust: [-.75, 0, -s * .2], krul: [-.12, 0], sleep: .2, wind: .16 }); slang(f, ['oor' + z + '1', 'oor' + z + '2', 'oor' + z + '3', 'oor' + z + '4'], { stralen: [.02, .06, .065, .04], vorm: [1, .3], mat: roze, punt: [0, .1, .03], stappen: 10 }); f.g['oor' + z + '1'].children.forEach(() => 0); }
  const dek = stof(0x5fa83a, { dubbel: true });      // zadeldek met gele bies
  f.hang('lijf', bolstuk(.375, dek, [0, TAU], [0, 1.15], { pos: [0, .03, -.12], schaal: [.98, 1, .95] }), ring(.345, .035, stof(GOUD), { pos: [0, .185, -.12], rot: [PI / 2, 0, 0], schaal: [.98, .95, 1] }));
  f.hang('kop', ring(.2, .025, leer(0x6b3f22), { pos: [0, .02, .16], rot: [.2, 0, 0], schaal: [1, .95, 1] }));
  const V2 = minimol(f, 'jonker', 'zadel', [0, .1, 0], .98, { jas: stof(0x4f9238), rust: [.12, -.15, 0], laars: leer(0x5a3a22), broek: stof(0xf4ead0), blik: -.3, snuit: { neusmaat: 1.1 } });
  f.hang('jonker', draai([[.2, .36], [.24, .42], [.12, .47]].map(p => p), stof(0xffffff)), bol(.09, stof(0xffffff), { pos: [0, .36, .22], schaal: [1, 1.4, .6] }));
  const c = f.kopvan.jonker.c, h = groep({ pos: [0, c[1] + .16, -.02], rot: [-.15, 0, .08] }, pers([[-.42, -.08], [.42, -.08], [.3, .12, .42, .04], [0, .34, .14, .3], [-.3, .12, -.14, .3]], .3, stof(0x2f3f6a), { rand: .06 }), buis([[-.4, -.04, .17], [-.2, .13, .17], [0, .3, .17], [.2, .13, .17], [.4, -.04, .17]], .025, stof(GOUD)), bol(.06, metaal(GOUD), { pos: [0, .1, .17] })); f.hang('jonkerkop', h);
  staart(f, 'pluim', 'jonkerkop', [0, c[1] + .36, -.05], { n: 3, lengte: .13, stralen: [.04, .09, .08, .02], vorm: [.6, 1], mat: stof(0xffffff), rust: [-.7, 0, 0], krul: [-.4, 0], wind: .12 });
  const wit = stof(0xfbf7e6, { ruw: .5 }), lg = stof(0xbfe07a, { ruw: .5 });      // de prei: wit met worteltjes, groen blad
  f.bot('prei', 'jonkerelleR', [0, -.17, 0], { rust: [1.2, 0, 0] });
  f.hang('prei', cilinder(.075, .085, .62, wit, { pos: [0, .16, 0] }), cilinder(.085, .075, .26, lg, { pos: [0, .58, 0] }), bol(.095, wit, { pos: [0, -.16, 0], schaal: [1, .7, 1] }), ...plukken([-1, 0, 1, 2].map(i => [[i * .03 - .01, -.2, 0], [i * .3 - .1, -1, i % 2 * .3], .025, .13]), [stof(0xe6d8b0)]));
  [[0, .15], [2.1, .4], [4.2, .4], [1, .3], [3.2, .35]].forEach(([a, k], i) => staart(f, 'blad' + i, 'prei', [0, .66, 0], { n: 3, lengte: .17, stralen: [.05, .09, .075, .015], vorm: [1, .3], mat: GRAS[i % 2], rust: [c1(a) * k, 0, -s1(a) * k], krul: [c1(a) * .2, -s1(a) * .2], sleep: .16, wind: .1 }));
  return f.klaar();
}
const RIJ = { jonkerarmR: [.75, .35, 0], jonkerelleR: .55, jonkerarmL: [1.0, -.1, 0], jonkerelleL: .5 };
const haasLoop = q => { const g = galop(q, { pas: .62, til: .22, hoog: .2, kantel: .3 }); return { ...g, ...RIJ, jonker: { p: [-.05, .08 + .1 * golf(q, -.38), 0], r: [.2 * golf(q, .1), 0, .16 + .1 * golf(q)] }, jonkerkop: [-.1 + .15 * golf(q, -.1), 0, -.1], jonkerarmR: [.8 + .25 * golf(q, -.2), .4, 0] }; };
const haasTrap = q => sleutels(q, [[0, { ...RIJ, lijf: { p: [0, 0, 0], r: [0, 0, 0] } }], [.28, { ...RIJ, lijf: { p: [0, -.08, .05], r: [-.3, .5, 0] }, kop: [.2, 0, 0], jonkerarmR: [2.2, .5, 0], jonkerelleR: .3 }, uit], [.5, { ...RIJ, lijf: { p: [0, .16, .1], r: [.5, .25, 0] }, kop: [-.4, 0, 0], stapAL: [0, .62, -.5], stapAR: [0, .66, -.56], jonker: { p: [0, .02, 0], r: [-.2, 0, 0] }, jonkerarmR: [.7, -.1, 0], jonkerelleR: 0 }, aan], [.68, { ...RIJ, lijf: { p: [0, .08, .08], r: [.3, .15, 0] }, stapAL: [0, .3, -.3], stapAR: [0, .34, -.34], jonkerarmR: [.6, 0, 0], jonkerelleR: .1 }], [1, { ...RIJ, lijf: { p: [0, 0, 0], r: [0, 0, 0] } }]]);
/* ================= g11 Kelderwezel ================= */
function bouwWezel() {
  const f = new Figuur(), V = stof(0xb0723f), D = stof(0x4a2f1c), wit = stof(0xfaf0dc), jute = stof(0xd6b47a, { ruw: 1 }), koper = metaal(0xf2c64a);
  f.bot('lijf', 'wortel', [0, .38, 0]); f.bot('voor', 'lijf', [0, 0, .32]); f.bot('hals', 'voor', [0, .1, .28]); f.bot('kop', 'hals', [0, .16, .16], { rust: [0, -.35, 0] }); f.bot('achter', 'lijf', [0, 0, -.32]); f.bot('bil', 'achter', [0, -.02, -.28]);
  slang(f, ['bil', 'achter', 'lijf', 'voor', 'hals', 'kop'], { stralen: [.16, .2, .19, .2, .16, .14], mat: V, stappen: 24, zijden: 16 });
  staart(f, 'staart', 'bil', [0, .04, -.08], { n: 4, lengte: .17, stralen: [.1, .1, .1, .11, .03], mat: V, rust: [-1.25, 0, 0], krul: [.12, 0], wind: .22 }); f.hang('staart4', bol(.11, D, { pos: [0, .1, 0], schaal: [1, 1.5, 1] }));
  f.hang('hals', bol(.15, wit, { pos: [0, -.06, .1], schaal: [.9, 1.3, .7] })); f.hang('voor', bol(.16, wit, { pos: [0, -.08, .14], schaal: [.85, .8, 1.1] }));
  f.hang('kop', bol(.2, V, { pos: [0, .04, .04], schaal: [1.05, .9, 1.1] }), bol(.13, wit, { pos: [0, -.02, .2], schaal: [1, .75, 1.1] }), bol(.055, glans(0x3a2420), { pos: [0, .03, .34] }), bol(.13, D, { pos: [-.1, .09, .12], schaal: [1, .8, .9] }), bol(.13, D, { pos: [.1, .09, .12], schaal: [1, .8, .9] }));
  ogenpaar(f, 'kop', [.1, .11, .2], .085, { draai: .35, cam: .4, lid: D, dicht: .22, frons: -.3 });
  for (const s of [1, -1]) f.hang('kop', bol(.085, V, { pos: [s * .16, .2, -.03], schaal: [1, 1, .5] }), bol(.05, wit, { pos: [s * .16, .2, .015], schaal: [1, 1, .4] }));
  const o = { boven: .16, onder: .17, dik: [.075, .06, .08], mat: V, matOnder: D, matTeen: D };
  for (const [z, s] of ZIJ) { poot(f, 'V' + z, 'voor', [s * .13, -.08, .06], [s * .17, .05, .42], { ...o, knik: [0, 0, -1] }); poot(f, 'A' + z, 'achter', [s * .14, -.08, -.1], [s * .19, .05, -.42], { ...o, knik: [0, 0, 1] }); }
  f.bot('zak', 'lijf', [0, .17, -.05]);
  f.hang('zak', bol(.32, jute, { pos: [0, .2, 0], schaal: [.95, .85, 1.1] }), bol(.15, jute, { pos: [0, .44, .16] }), ring(.1, .03, leer(0x6b3f22), { pos: [0, .47, .19], rot: [PI / 2 + .4, 0, 0] }), draai([[.09, 0], [.15, .1], [.17, .13]], stof(0xd6b47a, { dubbel: true, ruw: 1 }), { pos: [0, .47, .19], rot: [.4, 0, 0] }), doos(.16, .15, .04, stof(0xc94f3a), { rond: .02, pos: [-.26, .22, .1], rot: [0, -1.1, .2] }), buis([[-.2, .3, .22], [-.24, 0, .24], [0, -.32, .22], [.24, 0, .24], [.2, .3, .22]], .03, leer(0x6b3f22)));
  f.hang('zak', groep({ pos: [-.06, .5, .2], rot: [.25, 0, .35] }, cilinder(.03, .03, .36, koper, { pos: [0, .16, 0] }), buis([[-.17, .36, 0], [-.16, .24, 0], [0, .2, 0], [.16, .24, 0], [.17, .36, 0]], .028, koper), ...[-.17, 0, .17].map(x => cilinder(.034, .034, .16, stof(0xfff6df), { pos: [x, .45, 0] })), ...[-.17, 0, .17].map(x => bol(.05, koper, { pos: [x, .36, 0], schaal: [1, .5, 1] }))));
  f.hang('zak', groep({ pos: [.08, .46, .12], rot: [-.5, 0, -.45] }, cilinder(.028, .028, .5, leer(0xb9804a), { pos: [0, .2, 0] }), bol(.11, leer(0xc9925a), { pos: [0, .5, 0], schaal: [1, 1.2, .5] })));
  return f.klaar();
}
const wezelLoop = q => { const r = (a) => .42 * golf(q, a); return { ...galop(q, { pas: .5, til: .15, hoog: .0, kantel: 0 }), lijf: { p: [0, .1 + .1 * golf(q, .1), 0], r: [0, 0, 0] }, voor: [r(.45), 0, 0], hals: [r(.3) * .7, 0, 0], kop: [-r(.4) * .9, 0, 0], achter: [-r(.45), 0, 0], bil: [-r(.35) * .6, 0, 0], zak: { p: [0, .05 * golf(q, -.05), 0], r: [.14 * golf(q, -.1), 0, .1 * golf(q, .2)] } }; };
const wezelBijt = q => sleutels(q, [[0, { lijf: { p: [0, 0, 0] }, hals: [-.2, 0, 0], kop: [.2, 0, 0] }], [.3, { lijf: { p: [0, .06, -.2] }, voor: [-.55, 0, 0], hals: [-.4, 0, 0], kop: [.5, 0, 0], stapVL: [0, .25, 0], stapVR: [0, .3, .02] }, uit], [.5, { lijf: { p: [0, .02, .16] }, voor: [.12, 0, 0], hals: [.5, 0, 0], kop: [-.35, 0, 0], stapVL: [0, 0, .2], stapVR: [0, 0, .24], zak: [.3, 0, 0] }, aan], [.7, { lijf: { p: [0, .0, -.16] }, voor: [-.1, 0, 0], hals: [-.35, 0, 0], kop: [.35, 0, 0], stapVL: [0, 0, -.06], stapVR: [0, 0, 0], zak: [-.2, 0, 0] }, uit], [1, { lijf: { p: [0, 0, 0] }, hals: [-.2, 0, 0], kop: [.2, 0, 0] }]]);
/* ================= g12 Slakkenhuisman ================= */
function bouwSlak() {
  const f = new Figuur(), V = stof(0xe0b878, { ruw: .4 }), zool = stof(0xf6dcaa, { ruw: .4 }), steen = vlakmat(0xcdb98a), st2 = vlakmat(0xa8946a), st3 = vlakmat(0xe6d6ac), dak = stof(0xb5532f), groen = leer(0x4f9a34);
  f.bot('slak', 'wortel', [0, 0, 0]);
  const B = [[0, .1, -1.0], [0, .16, -.7], [0, .2, -.3], [0, .2, .1], [0, .24, .45], [0, .46, .68], [0, .72, .74]], nm = B.map((p, i) => { f.bot('s' + i, 'slak', p); return 's' + i; });
  slang(f, nm, { stralen: [.05, .2, .3, .32, .28, .22, .2], mat: V, stappen: 26, zijden: 18, vorm: [1.15, 1] });
  slang(f, nm.slice(0, 5), { stralen: [.06, .24, .36, .38, .2], mat: zool, stappen: 20, vorm: [1.25, .42], punt: [0, -.12, .2] });
  f.bot('kop', 's6', [0, .06, .04], { rust: [0, -.35, 0] }); f.hang('kop', bol(.27, V, { schaal: [1.05, .92, 1.05] }), bol(.09, stof(0xe89a70), { pos: [0, .0, .29] }));
  for (const s of [1, -1]) f.hang('kop', hoorn([[s * .02, -.07, .29], [s * .14, -.12, .3], [s * .25, -.08, .24], [s * .29, .02, .2]], [.07, .07, .05, .02], stof(0x6b3f22)));
  for (const [z, s] of ZIJ) { staart(f, 'steel' + z, 'kop', [s * .12, .18, .04], { n: 3, lengte: .14, stralen: [.06, .055, .05, .05], mat: V, rust: [.15, 0, -s * .3], krul: [-.1, -s * .05], wind: .14 }); f.hang('steel' + z + '3', bol(.145, V, { pos: [0, .15, -.02] })); loens(f, 'steel' + z + '3', [-.03, .17, .05], .125, [-.45, .1, 1], { lid: V, dicht: .25 }); }
  f.bot('huis', 'slak', [0, .4, -.36], { rust: [-.08, -.5, 0] });
  f.hang('huis', draai([[.4, -.06], [.5, .02], [.5, .3], [.46, .56], [.42, .62]], steen, { zijden: 26 }));
  const w = willekeur(12); for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) { const a = (i + (j % 2) * .5) * TAU / 9; if (Math.abs(a - .0) < .34 || Math.abs(a - TAU) < .34) { if (j < 3) continue; } if (Math.abs(a - 5.25) < .3 && (j === 1 || j === 2)) continue; f.hang('huis', doos(.24 + .05 * w(), .11, .1, [steen, st2, st3][Math.floor(w() * 3)], { rond: .045, pos: [s1(a) * (.485 - j * .012), .05 + j * .14, c1(a) * (.485 - j * .012)], rot: [0, a, 0] })); }
  f.hang('huis', groep({ pos: [0, .2, .49] }, doos(.27, .42, .08, groen, { rond: .1 }), doos(.33, .47, .05, stof(0x8a5a33), { rond: .12, pos: [0, .01, -.03] }), bol(.03, metaal(GOUD), { pos: [-.08, 0, .06] }), doos(.02, .36, .02, stof(0x35701f), { pos: [.02, 0, .04] })));
  f.hang('huis', groep({ pos: [s1(5.25) * .48, .3, c1(5.25) * .48], rot: [0, 5.25, 0] }, bol(.12, lichtgevend(0xffd76a, .8), { schaal: [1, 1, .4] }), ring(.125, .035, stof(0x8a5a33)), doos(.025, .22, .05, stof(0x8a5a33), { pos: [0, 0, .04] }), doos(.22, .025, .05, stof(0x8a5a33), { pos: [0, 0, .04] })));
  f.hang('huis', draai([[.62, .52], [.63, .57], [.44, .74], [.25, .92], [.1, 1.04], [.01, 1.07]], dak, { zijden: 28 }), schubben([[.6, .58, 14, 1.0], [.45, .74, 11, .95], [.3, .89, 8, .9]], [stof(0xc9623a), stof(0xb5532f), stof(0xd97a4a)], { b: .25, h: .22, plat: 1 }), bol(.16, stof(0x6fae3e), { pos: [-.3, .84, .12], schaal: [1.1, .45, 1], rot: [.2, 0, .7] }));
  f.hang('huis', cilinder(.1, .12, .4, st2, { pos: [-.16, 1.02, -.26], zijden: 12 }), cilinder(.14, .14, .07, steen, { pos: [-.16, 1.22, -.26], zijden: 12 }));
  damp(f, 'rook', 'huis', [-.16, 1.28, -.26], 0xe8ecf2, { n: 4, hoog: .42, maat: .3, dz: -.35, dx: .2, sterkte: .75 });
  return f.klaar();
}
const slakLoop = q => { const p = { rook: q, huis: { p: [0, .03 * golf(q), 0], r: [.05 * golf(q, .1), 0, .07 * golf(q, .25)] }, kop: [.06 * golf(q, .3), 0, 0] }; for (let i = 0; i < 7; i++) p['s' + i] = { p: [0, (i && i < 5 ? .055 : .03) * (1 + golf(q, i * .22)) , .07 * golf(q, i * .16)] }; return p; };
const slakVal = q => { const S = (d, z, k) => ({ s5: { p: [0, d * .6, z * .6] }, s6: { p: [0, d, z] }, s4: { p: [0, 0, z * .3] }, kop: [k, 0, 0] }); return { rook: q, ...sleutels(q, [[0, { huis: { p: [0, 0, 0], r: [0, 0, 0] }, ...S(0, 0, 0) }], [.32, { huis: { p: [0, .1, -.16], r: [-.35, 0, 0] }, ...S(-.24, -.28, .2) }, uit], [.5, { huis: { p: [0, .02, .44], r: [.72, 0, 0] }, ...S(-.42, -.2, .5), s1: { p: [0, .16, .1] }, s0: { p: [0, .3, .12] } }, aan], [.7, { huis: { p: [0, .02, .4], r: [.62, 0, 0] }, ...S(-.36, -.16, .4), s0: { p: [0, .12, .06] } }], [1, { huis: { p: [0, 0, 0], r: [0, 0, 0] }, ...S(0, 0, 0) }]]) }; };
/* ================= g13 Dakpanridder ================= */
function bouwDakpan() {
  const o1 = stof(0xd9683a, { ruw: .6 }), o2 = stof(0xc25a34, { ruw: .6 }), o3 = stof(0xe98a52, { ruw: .6 }), P = [o1, o2, o3], hout = leer(0xa8743f, { ruw: .8 }), hd = leer(0x7a4f28, { ruw: .8 }), ijzer = metaal(0x5a6070, { ruw: .45 }), huid = 0xf0cfa8;
  const f = mens({ maat: { heup: .56, spoor: .23, boven: .27, onder: .25, romp: .56, schouder: .43, schouderH: .44, arm: .28, pols: .25, kop: .37, buik: 1.3 }, kleur: { huid, lijf: stof(0x7a4a2a), mouw: stof(0xe9dcc0), onderarm: leer(0x8a5a33), hand: leer(0x8a5a33), broek: stof(0x6b4a30), laars: leer(0x5a3a22) } });
  f.hang('romp', schubben([[.36, .46, 9, .55], [.44, .33, 11, .25], [.46, .17, 11, .12], [.46, .02, 11, .05]], P, { b: .3, h: .27, plat: .82 })); f.hang('heup', schubben([[.45, -.08, 11, .22], [.48, -.24, 11, .24]], P, { b: .3, h: .27, plat: .85 }), ring(.44, .045, leer(0x5a3a22), { pos: [0, .06, 0], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] }));
  for (const [z, s] of ZIJ) { f.hang('arm' + z, groep({ pos: [s * .04, .06, 0], rot: [0, 0, -s * .35] }, bol(.2, o2, { schaal: [1.05, .7, 1.1] }), schubben([[.19, .02, 7, .8]], P, { b: .19, h: .24, plat: 1 }))); f.hang('knie' + z, doos(.2, .2, .07, o3, { rond: .05, pos: [0, -.05, .1] })); }
  const c = f.kop.c, r = f.kop.r;
  gezicht(f, { oogmaat: 1.15, wenkbrauw: 0x6b3a1c, frons: .25, neus: 0xe89a78, browdik: 1.5 }); f.hang('hoofd', bol(.085, stof(0xe89a78), { pos: opHoofd(f, 0, -.08, 1.1) }));
  for (const s of [1, -1]) f.hang('hoofd', hoorn([opHoofd(f, s * .05, -.24, 1.1), opHoofd(f, s * .4, -.3, 1.14), opHoofd(f, s * .7, -.16, 1.16)], [.08, .075, .02], stof(0x8a4a22)));
  f.hang('hoofd', bolkap(r + .05, o2, { pos: c, hoek: 1.15 }), groep({ pos: c }, schubben([[r * .98, .12, 11, .55], [r * .72, .3, 8, .95]], P, { b: .25, h: .22, plat: 1 })), groep({ pos: [0, c[1] + r + .05, 0], rot: [0, 0, 0] }, capsule(.09, .5, o3, { rot: [PI / 2, 0, 0], schaal: [1, 1, .8] }), ring(.1, .03, o1, { pos: [0, 0, .12] }), ring(.1, .03, o1, { pos: [0, 0, -.12] }), bol(.1, o1, { pos: [0, .02, .32] })));
  f.bot('luik', 'romp', [-.02, .0, .62], { rust: [0, -.1, 0] });      // het kelderluik
  f.hang('luik', ...[-1.5, -.5, .5, 1.5].map((k, i) => doos(.225, 1.06, .09, i % 2 ? hout : leer(0xb9854c, { ruw: .8 }), { rond: .025, pos: [k * .235, 0, 0] })), ...[.33, -.33].map(y => doos(.98, .12, .06, hd, { rond: .02, pos: [0, y, .06] })), ...[.33, -.33].flatMap(y => [-.4, -.13, .13, .4].map(x => bol(.032, ijzer, { pos: [x, y, .1] }))), ring(.12, .03, ijzer, { pos: [0, -.05, .1], rot: [.25, 0, 0] }), doos(.12, .07, .06, ijzer, { rond: .02, pos: [0, .07, .08] }), doos(.12, .14, .14, ijzer, { rond: .03, pos: [-.5, .33, 0] }), doos(.12, .14, .14, ijzer, { rond: .03, pos: [-.5, -.33, 0] }));
  return kijk(f, -.25).klaar();
}
const LUIKHAND = { grijpR: { doel: [-.5, .02, -.02], in: 'luik', knik: [-1, -.4, -.4] }, grijpL: { doel: [.5, .02, -.06], in: 'luik', knik: [1, -.4, -.4] } };
const dakLoop = q => ({ ...loopbenen(q, { pas: .38, til: .12, wip: .05, leun: .16, heupzwaai: .06, draai: .12 }), ...LUIKHAND, luik: { p: [0, -.04 + .05 * golf(q * 2, .1), .02], r: [-.05 + .05 * golf(q * 2), .06 * golf(q), .08 * golf(q)] } });
const DAK0 = { ...LUIKHAND, stapL: [.03, 0, .14], stapR: [-.03, 0, -.12], heup: { p: [0, -.03, 0], r: [.06, 0, 0] }, luik: { p: [0, 0, 0], r: [0, 0, 0] } };
const dakSlag = q => sleutels(q, [[0, DAK0], [.32, { ...DAK0, heup: { p: [0, 0, -.12], r: [-.2, 0, 0] }, luik: { p: [0, .46, -.16], r: [-.6, 0, 0] }, hoofd: [.1, 0, 0] }, uit], [.5, { ...DAK0, heup: { p: [0, -.1, .14], r: [.36, 0, 0] }, luik: { p: [0, -.12, .06], r: [.75, 0, 0] }, hoofd: [-.25, 0, 0] }, aan], [.68, { ...DAK0, heup: { p: [0, -.09, .12], r: [.32, 0, 0] }, luik: { p: [0, -.12, .05], r: [.7, 0, 0] }, hoofd: [-.22, 0, 0] }], [1, DAK0]]);
/* ================= g14 Klavervier ================= */
const hart = (b, h) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(b * .35, h * .25, b * .62, h * .5, b * .56, h * .8); s.bezierCurveTo(b * .5, h * 1.06, b * .12, h * 1.08, 0, h * .84); s.bezierCurveTo(-b * .12, h * 1.08, -b * .5, h * 1.06, -b * .56, h * .8); s.bezierCurveTo(-b * .62, h * .5, -b * .35, h * .25, 0, 0); return s.getPoints(7).slice(0, -1).map(p => [p.x, p.y]); };
function bouwKlaver() {
  const f = new Figuur(), g = stof(0x57b03a, { ruw: .55 }), g2 = stof(0x7ccf4c, { ruw: .55 }), bleek = stof(0xe2f7b4, { ruw: .6 }), steel = stof(0x8fcf52, { ruw: .6 }), gez = stof(0xf6e27a, { ruw: .6 });
  f.bot('lijf', 'wortel', [0, .08, 0]);
  const st = []; [0, .22, .24, .24].forEach((l, i) => { f.bot('st' + i, i ? 'st' + (i - 1) : 'lijf', [0, l, 0], { rust: [[0, .12, -.18, .06][i], 0, 0] }); st.push('st' + i); });
  slang(f, st, { stralen: [.13, .1, .095, .1], mat: steel, punt: [0, .2, 0], stappen: 18 });
  f.hang('lijf', bol(.17, stof(0x7a5232), { pos: [0, .0, 0], schaal: [1.15, .6, 1.15] })); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - .5; f.hang('lijf', hoorn([[s1(a) * .08, 0, c1(a) * .08], [s1(a) * .22, -.0, c1(a) * .22], [s1(a) * .32, -.05, c1(a) * .32]], [.06, .05, .02], stof(0x8a6240))); }
  for (const [z, s] of ZIJ) { f.bot('hand' + z, 'st1', [s * .08, .1, 0], { rust: [0, 0, -s * .9] }); f.hang('hand' + z, stok([0, 0, 0], [0, .16, 0], .035, steel), pers(hart(.24, .24), .05, g2, { rand: .015, pos: [0, .14, 0] })); }
  f.bot('kop', 'st3', [0, .3, .0], { rust: [-.3, -.78, 0] }); f.bot('krans', 'kop', [0, 0, -.06]);
  for (let i = 0; i < 4; i++) { f.bot('blad' + i, 'krans', [0, 0, 0], { rust: [0, 0, PI / 4 + i * PI / 2] }); f.hang('blad' + i, pers(hart(.62, .72), .07, i % 2 ? g2 : g, { rand: .025, pos: [0, .08, 0], rot: [.16, 0, 0] }), pers([[-.21, .36], [0, .53, -.08, .5], [.21, .36, .08, .5], [.19, .45, .2, .4], [0, .63, .08, .6], [-.19, .45, -.08, .6]], .03, bleek, { rand: .01, pos: [0, .06, .085], rot: [.16, 0, 0], schaduw: false })); }
  f.hang('kop', bol(.27, gez, { schaal: [1, .97, .75], pos: [0, 0, .04] })); ogenpaar(f, 'kop', [.1, .05, .23], .085, { draai: .05, cam: .9, op: .4, lid: gez, dicht: .3 });
  f.hang('kop', buis([[-.12, -.07, .22], [-.02, -.13, .25], [.13, -.06, .23]], .02, stof(0x5a6a1c)), bol(.05, stof(0xf5a56a), { pos: [-.18, -.05, .18], schaal: [1, .7, .5] }), bol(.05, stof(0xf5a56a), { pos: [.18, -.05, .18], schaal: [1, .7, .5] }), doos(.1, .025, .03, stof(0x5a6a1c), { rond: .01, pos: [-.11, .17, .22], rot: [0, 0, -.15] }), doos(.1, .025, .03, stof(0x5a6a1c), { rond: .01, pos: [.11, .19, .22], rot: [0, 0, .3] }));
  return f.klaar();
}
const klaverLoop = q => { const h = Math.max(0, s1(PI * klem((q - .2) / .7))), k = 1 - h; return { lijf: { p: [0, .3 * h, 0], r: [.14 * s1(TAU * (q - .15)), 0, .06 * golf(q)], s: [1 + .12 * k * (q < .2 ? q * 5 : 1 - Math.abs(q - .55)), 1, 1] }, st1: [.18 * golf(q, .3), 0, 0], st2: [-.3 * k + .1, 0, 0], st3: [.26 * k - .1, 0, 0], kop: [-.1 * golf(q, .2), 0, .08 * golf(q)], krans: [0, 0, -PI / 2 * q], handL: [0, 0, -.5 * h], handR: [0, 0, .5 * h] }; };
const klaverKlap = q => sleutels(q, [[0, { lijf: { r: [0, 0, 0] }, kop: [0, 0, 0] }], [.3, { lijf: { r: [-.2, 0, 0] }, kop: [0, .3, 0], st2: [-.2, 0, 0], blad0: [-.7, 0, .2], blad3: [-.7, 0, -.2], blad1: [-.5, 0, 0], blad2: [-.5, 0, 0], handL: [0, 0, -.6], handR: [0, 0, .6] }, uit], [.5, { lijf: { r: [.34, 0, 0] }, kop: [.1, .5, 0], st2: [.25, 0, 0], blad0: [1.3, 0, 0], blad3: [1.3, 0, 0], blad1: [.35, 0, 0], blad2: [.35, 0, 0] }, aan], [.66, { lijf: { r: [.28, 0, 0] }, kop: [.1, .4, 0], st2: [.2, 0, 0], blad0: [1.0, 0, 0], blad3: [1.0, 0, 0], blad1: [.2, 0, 0], blad2: [.2, 0, 0] }], [1, { lijf: { r: [0, 0, 0] }, kop: [0, 0, 0] }]]);

export default [
  def('g01', { hoogte: 18, sp: 38, kruin: 1.45, zoom: 1.6, bouw: bouwKluit, cyc: .72, loop: q => ({ ...waggel(q, { pas: .36, til: .17, wip: .08, rol: .2 }), pol: [.12 * golf(q * 2), 0, -.2 * golf(q, -.1)], kruim: q }), aanval: { pose: ram('lijf', { ver: .34, kant: .85, op: .02 }, { pol: [-.3, 0, 0], stapR: [0, 0, -.1] }, { pol: [.4, 0, 0], stapR: [0, 0, .2], stapL: [0, .05, .05] }) } }),
  def('g02', { hoogte: 17, sp: 44, kruin: 1.3, zoom: 1.6, bouw: bouwPieren, cyc: 1.0, loop: q => { const h = Math.abs(golf(q)); return { lijf: { p: [0, .16 * h - .04, 0], r: [.25 * golf(q), 0, .16 * golf(q, .25)], s: [1 + .1 * (1 - h), .86 + .2 * h, 1 + .1 * (1 - h)] }, knoop: [TAU * q, 0, 0] }; }, aanval: { pose: q => sleutels(q, [[0, { lijf: [0, 0, 0] }], [.3, { lijf: { p: [0, -.06, -.12], r: [-.3, 0, 0] }, wa1: [-.6, 0, 0], wa2: [-.5, 0, 0], wa3: [-.5, 0, 0] }, uit], [.5, { lijf: { p: [0, .05, .16], r: [.5, 0, 0] }, wa1: [.7, 0, 0], wa2: [.5, 0, 0], wa3: [.35, 0, 0], wa4: [.2, 0, 0] }, aan], [.7, { lijf: { p: [0, 0, .1], r: [.3, 0, 0] }, wa1: [.4, 0, 0], wa2: [.2, 0, 0], wa3: [-.2, 0, 0] }], [1, { lijf: [0, 0, 0] }]]) } }),
  def('g03', { hoogte: 18, sp: 50, kruin: 1.15, zoom: 1.3, bouw: bouwErwt, cyc: .8, loop: erwtLoop, aanval: { pose: erwtSlag } }),
  def('g04', { hoogte: 20, sp: 56, kruin: 1.6, zoom: 1.5, bouw: bouwMuis, cyc: .68, loop: muisLoop, aanval: { pose: muisPrik, vrij: true, fps: 10 } }),
  def('g05', { hoogte: 30, sp: 30, kruin: 1.5, zoom: 1.28, bouw: bouwKnecht, cyc: .6, loop: knechtLoop, aanval: { pose: knechtKlauw } }),
  def('g06', { hoogte: 34, sp: 28, kruin: 2.55, zoom: 1.08, bouw: bouwBoer, cyc: .84, loop: boerLoop, aanval: { pose: boerSteek } }),
  def('g07', { hoogte: 32, sp: 27, kruin: 1.75, zoom: 1.35, bouw: bouwRaap, cyc: .6, loop: raapStamp, aanval: { pose: ram('lijf', { ver: .4, kant: 1.15, op: -.05, zak: -.1 }, { stapR: [0, 0, -.12] }, { stapR: [0, 0, .22] }) }, rust: { pose: raapRust, n: 9, raak: 2, fps: 4.1, vrij: true } }),
  def('g08', { hoogte: 38, sp: 26, kruin: 2.0, zoom: 1.2, bouw: bouwStien, cyc: .7, loop: stienLoop, aanval: { pose: stienDraai, vrij: true, fps: 10 } }),
  def('g09', { hoogte: 38, sp: 34, kruin: 2.0, zoom: 1.25, bouw: bouwHooi, cyc: .92, loop: hooiLoop, aanval: { pose: hooiTik } }),
  def('g10', { hoogte: 42, sp: 74, kruin: 2.1, zoom: 1.2, bouw: bouwHaas, cyc: 1.5, loop: haasLoop, aanval: { pose: haasTrap }, snel: [0, 0, 1.6] }),
  def('g11', { hoogte: 28, sp: 80, kruin: 1.3, zoom: 1.3, bouw: bouwWezel, cyc: 1.25, min: .4, loop: wezelLoop, aanval: { pose: wezelBijt } }),
  def('g12', { hoogte: 46, sp: 17, kruin: 1.8, zoom: 1.2, bouw: bouwSlak, cyc: .7, max: 1.3, loop: slakLoop, aanval: { pose: slakVal, fps: 10 } }),
  def('g13', { hoogte: 44, sp: 24, kruin: 2.0, zoom: 1.3, bouw: bouwDakpan, cyc: .76, loop: dakLoop, aanval: { pose: dakSlag } }),
  def('g14', { hoogte: 36, sp: 32, kruin: 1.7, zoom: 1.3, bouw: bouwKlaver, cyc: .8, loop: klaverLoop, aanval: { pose: klaverKlap } }),
];
