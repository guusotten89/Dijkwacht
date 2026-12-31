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
const knechtKlauw = q => sleutels(q, [[0, VECHTMOL], [.3, { ...VECHTMOL, armR: [2.9, .5, 0], elleboogR: .5, armL: [2.9, .5, 0], elleboogL: .5, heup: { p: [0, .04, -.08], r: [-.25, 0, 0] }, hoofd: [-.1, 0, 0] }, uit], [.5, { ...VECHTMOL, armR: [1.25, -.05, 0], elleboogR: .15, armL: [1.25, -.05, 0], elleboogL: .15, heup: { p: [0, -.05, .14], r: [.38, 0, 0] }, hoofd: [-.3, 0, 0]}, aan], [.66, { ...VECHTMOL, armR: [1.0, 0, 0], elleboogR: .2, armL: [1.0, 0, 0], elleboogL: .2, heup: { p: [0, -.05, .12], r: [.36, 0, 0] }, hoofd: [-.25, 0, 0] }, uit], [1, VECHTMOL]]);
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
  f.hang('hoofd', bol(.27, bruin, { pos: [0, .02, .12] })); ogenpaar(f, 'hoofd', [.13, .08, .31], .14, { draai: .15, cam: .45 });
  f.hang('hoofd', buis([[-.08, -.12, .3], [0, -.15, .34], [.08, -.12, .3]], .02, stof(0x5a3018)));
  const st = stof(0xf0d06a, { ruw: .9 }), hoed = groep({ pos: [0, .22, -.02], rot: [-.5, 0, .16], schaal: .85 }, draai([[.0, 0], [.24, 0], [.4, -.04], [.41, -.01], [.25, .05], [.22, .17], [.1, .22], [.0, .22]], st, { glad: false }), ring(.235, .035, stof(0xc94f3a), { pos: [0, .065, 0], rot: [PI / 2, 0, 0] }), ...plukken([[[.3, 0, .15], [1, .1, .5], .04, .16], [[-.32, 0, .1], [-1, .1, .2], .04, .15], [[.05, .2, 0], [.3, 1, 0], .04, .14], [[-.05, .2, 0], [-.4, 1, .1], .04, .16]], STRO)); f.hang('hoofd', hoed);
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
  f.bot('lijf', 'wortel', [0, .6, 0]); f.bot('kop', 'lijf', [0, .36, .68], { rust: [0, -.3, 0] }); f.bot('zadel', 'lijf', [0, .25, -.14]);
  f.hang('lijf', bol(.28, V, { pos: [0, .02, .3], schaal: [.9, .95, 1.15] }), bol(.29, V, { pos: [0, .02, 0], schaal: [.9, .9, 1.3] }), bol(.33, V, { pos: [0, .03, -.38], schaal: [.95, 1, 1.12] }), bol(.24, licht, { pos: [0, -.12, .12], schaal: [.85, .75, 1.6] }), stok([0, .08, .42], [0, .36, .66], .16, V), bol(.15, stof(0xffffff), { pos: [0, .18, -.76] }));
  for (const [, s] of ZIJ) f.hang('lijf', bol(.24, V, { pos: [s * .2, -.06, -.42], schaal: [.6, 1.1, 1.15] }));
  for (const [n, zz, vz, k] of [['V', .42, .5, -1], ['A', -.46, -.42, 1]]) for (const [z, s] of ZIJ) poot(f, n + z, 'lijf', [s * .17, -.14, zz], [s * .18, .05, vz], { boven: n === 'V' ? .24 : .26, onder: n === 'V' ? .25 : .27, knik: [0, 0, k], dik: n === 'V' ? [.085, .065, .08] : [.11, .075, .1], mat: V, matTeen: licht });
  f.hang('kop', bol(.24, V, { pos: [0, .06, .04], schaal: [.92, .95, 1.12] }), bol(.15, licht, { pos: [0, -.03, .24], schaal: [1, .8, .9] }), bol(.05, glans(0xe8807a), { pos: [0, .05, .38] }), doos(.08, .1, .04, mat(0xfffbe8), { rond: .015, pos: [0, -.13, .34] }));
  ogenpaar(f, 'kop', [.17, .13, .17], .095, { draai: .75, cam: .2, pupil: .68 });
  for (const [z, s] of ZIJ) { staart(f, 'oor' + z, 'kop', [s * .1, .24, -.04], { n: 4, lengte: .2, stralen: [.06, .11, .13, .1, .03], vorm: [1, .4], mat: V, rust: [-.35, 0, -s * .3], krul: [-.16, 0], sleep: .1, wind: .2 }); slang(f, ['oor' + z + '1', 'oor' + z + '2', 'oor' + z + '3', 'oor' + z + '4'], { stralen: [.02, .06, .065, .04], vorm: [1, .3], mat: roze, punt: [0, .1, .03], stappen: 10 }); f.g['oor' + z + '1'].children.forEach(() => 0); }
  const dek = stof(0x5fa83a, { dubbel: true });      // zadeldek met gele bies
  f.hang('lijf', bolstuk(.375, dek, [0, TAU], [0, 1.15], { pos: [0, .03, -.12], schaal: [.98, 1, .95] }), ring(.345, .035, stof(GOUD), { pos: [0, .185, -.12], rot: [PI / 2, 0, 0], schaal: [.98, .95, 1] }));
  f.hang('kop', ring(.2, .025, leer(0x6b3f22), { pos: [0, .02, .16], rot: [.2, 0, 0], schaal: [1, .95, 1] }));
  const V2 = minimol(f, 'jonker', 'zadel', [0, .1, 0], .98, { jas: stof(0x4f9238), rust: [.12, -.15, 0], laars: leer(0x5a3a22), broek: stof(0xf4ead0), blik: -.3, snuit: { neusmaat: 1.1 } });
  f.hang('jonker', draai([[.2, .36], [.24, .42], [.12, .47]].map(p => p), stof(0xffffff)), bol(.09, stof(0xffffff), { pos: [0, .36, .22], schaal: [1, 1.4, .6] }));
  const c = f.kopvan.jonker.c, h = groep({ pos: [0, c[1] + .16, -.02], rot: [-.15, 0, .08] }, pers([[-.42, -.08], [.42, -.08], [.3, .12, .42, .04], [0, .34, .14, .3], [-.3, .12, -.14, .3]], .22, stof(0x2f3f6a), { rand: .06 }), buis([[-.4, -.04, .13], [-.2, .13, .13], [0, .3, .13], [.2, .13, .13], [.4, -.04, .13]], .025, stof(GOUD)), bol(.06, metaal(GOUD), { pos: [0, .1, .13] })); f.hang('jonkerkop', h);
  staart(f, 'pluim', 'jonkerkop', [0, c[1] + .36, -.05], { n: 3, lengte: .13, stralen: [.04, .09, .08, .02], vorm: [.6, 1], mat: stof(0xffffff), rust: [-.7, 0, 0], krul: [-.4, 0], wind: .12 });
  const wit = stof(0xfbf7e6, { ruw: .5 }), lg = stof(0xbfe07a, { ruw: .5 });      // de prei: wit met worteltjes, groen blad
  f.bot('prei', 'jonkerelleR', [-.03, -.17, 0], { rust: [1.95, 0, .5] });
  f.hang('prei', cilinder(.08, .09, .8, wit, { pos: [0, .25, 0] }), cilinder(.095, .08, .28, lg, { pos: [0, .74, 0] }), bol(.095, wit, { pos: [0, -.16, 0], schaal: [1, .7, 1] }), ...plukken([-1, 0, 1, 2].map(i => [[i * .03 - .01, -.2, 0], [i * .3 - .1, -1, i % 2 * .3], .025, .13]), [stof(0xe6d8b0)]));
  [[0, .15], [2.1, .4], [4.2, .4], [1, .3], [3.2, .35]].forEach(([a, k], i) => staart(f, 'blad' + i, 'prei', [0, .84, 0], { n: 3, lengte: .17, stralen: [.05, .09, .075, .015], vorm: [1, .3], mat: GRAS[i % 2], rust: [c1(a) * k, 0, -s1(a) * k], krul: [c1(a) * .2, -s1(a) * .2], sleep: .16, wind: .1 }));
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
  slang(f, nm.slice(0, 5), { stralen: [.06, .24, .36, .38, .2], mat: zool, stappen: 20, vorm: [1.25, .42], punt: [0, -.1, .06] });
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
  const f = mens({ maat: { heup: .66, spoor: .24, boven: .32, onder: .3, romp: .56, schouder: .43, schouderH: .44, arm: .28, pols: .25, kop: .37, buik: 1.3 }, kleur: { huid, lijf: stof(0x7a4a2a), mouw: stof(0xe9dcc0), onderarm: leer(0x8a5a33), hand: leer(0x8a5a33), broek: stof(0x6b4a30), laars: leer(0x5a3a22) } });
  f.hang('romp', schubben([[.36, .46, 9, .55], [.44, .33, 11, .25], [.46, .17, 11, .12], [.46, .02, 11, .05]], P, { b: .3, h: .27, plat: .82 })); f.hang('heup', schubben([[.45, -.08, 11, .22], [.47, -.2, 11, .24]], P, { b: .3, h: .27, plat: .85 }), ring(.44, .045, leer(0x5a3a22), { pos: [0, .06, 0], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] }));
  for (const [z, s] of ZIJ) { f.hang('arm' + z, groep({ pos: [s * .04, .06, 0], rot: [0, 0, -s * .35] }, bol(.2, o2, { schaal: [1.05, .7, 1.1] }), schubben([[.19, .02, 7, .8]], P, { b: .19, h: .24, plat: 1 }))); f.hang('knie' + z, doos(.2, .2, .07, o3, { rond: .05, pos: [0, -.05, .1] })); }
  const c = f.kop.c, r = f.kop.r;
  gezicht(f, { oogmaat: 1.15, wenkbrauw: 0x6b3a1c, frons: .25, neus: 0xe89a78, browdik: 1.5 }); f.hang('hoofd', bol(.085, stof(0xe89a78), { pos: opHoofd(f, 0, -.08, 1.1) }));
  for (const s of [1, -1]) f.hang('hoofd', hoorn([opHoofd(f, s * .05, -.24, 1.1), opHoofd(f, s * .4, -.3, 1.14), opHoofd(f, s * .7, -.16, 1.16)], [.08, .075, .02], stof(0x8a4a22)));
  f.hang('hoofd', groep({ pos: c, rot: [-.22, 0, 0] }, bolkap(r + .05, o2, { hoek: 1.0 }), schubben([[r * .95, .24, 11, .6], [r * .66, .37, 8, 1.0]], P, { b: .25, h: .2, plat: 1 })), groep({ pos: [0, c[1] + r + .05, 0], rot: [0, 0, 0] }, capsule(.09, .5, o3, { rot: [PI / 2, 0, 0], schaal: [1, 1, .8] }), ring(.1, .03, o1, { pos: [0, 0, .12] }), ring(.1, .03, o1, { pos: [0, 0, -.12] }), bol(.1, o1, { pos: [0, .02, .32] })));
  f.bot('luik', 'romp', [-.02, .0, .62], { rust: [0, -.1, 0] });      // het kelderluik
  f.hang('luik', ...[-1.5, -.5, .5, 1.5].map((k, i) => doos(.225, 1.06, .09, i % 2 ? hout : leer(0xb9854c, { ruw: .8 }), { rond: .025, pos: [k * .235, 0, 0] })), ...[.33, -.33].map(y => doos(.98, .12, .06, hd, { rond: .02, pos: [0, y, .06] })), ...[.33, -.33].flatMap(y => [-.4, -.13, .13, .4].map(x => bol(.032, ijzer, { pos: [x, y, .1] }))), ring(.12, .03, ijzer, { pos: [0, -.05, .1], rot: [.25, 0, 0] }), doos(.12, .07, .06, ijzer, { rond: .02, pos: [0, .07, .08] }), doos(.12, .14, .14, ijzer, { rond: .03, pos: [-.5, .33, 0] }), doos(.12, .14, .14, ijzer, { rond: .03, pos: [-.5, -.33, 0] }));
  return kijk(f, -.4, -.08).klaar();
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

/* ================= g15 Hommelkoerier ================= */
function bouwHommel() {
  const f = new Figuur(), geel = stof(0xffcf33), zwart = stof(0x33302f), wit = stof(0xfff4dc), vlerk = mat(0xdff1fb, { ruw: .25, spiegel: .8 }), blauw = stof(0x3f6fa8);
  f.bot('lijf', 'wortel', [0, .92, -.05], { rust: [-.12, -.25, 0] }); f.bot('kop', 'lijf', [0, .06, .42], { rust: [0, -.2, 0] });
  const prof = [[.02, -.52], [.2, -.45], [.36, -.28], [.44, -.05], [.43, .15], [.34, .33], [.2, .42]];      // lijf in ringen langs Z
  const stuk = (a, b, m) => { const p = []; for (let i = 0; i <= 6; i++) { const z = a + (b - a) * i / 6; let R = 0; for (let k = 1; k < prof.length; k++) if (z <= prof[k][1]) { const u = (z - prof[k - 1][1]) / (prof[k][1] - prof[k - 1][1]); R = prof[k - 1][0] + (prof[k][0] - prof[k - 1][0]) * zacht(klem(u)); break; } p.push([Math.max(.02, R || .2), z]); } return draai(p, m, { rot: [PI / 2, 0, 0] }); };
  f.hang('lijf', stuk(-.52, -.36, wit), stuk(-.36, -.18, zwart), stuk(-.18, .02, geel), stuk(.02, .2, zwart), stuk(.2, .42, geel));
  const w = willekeur(3), pl = (z, R, n, m) => { const l = []; for (let i = 0; i < n; i++) { const a = i * TAU / n + z * 9; l.push([[s1(a) * R, c1(a) * R, z], [s1(a) * .7, c1(a) * .7, -1], .1, .13 + .05 * w()]); } return plukken(l, [m]); };
  f.hang('lijf', ...pl(.3, .34, 13, geel), ...pl(.12, .42, 14, zwart), ...pl(-.08, .42, 14, geel), ...pl(-.3, .33, 11, zwart), ...pl(-.44, .2, 7, wit), kegel(.05, .16, zwart, { pos: [0, 0, -.58], rot: [-PI / 2, 0, 0], zijden: 8 }));
  f.hang('kop', bol(.27, zwart, { schaal: [1.05, .95, .9] }), bol(.13, geel, { pos: [0, -.09, .19], schaal: [1.2, .8, .7] })); ogenpaar(f, 'kop', [.13, .04, .19], .14, { draai: .15, cam: .5 });
  for (const s of [1, -1]) f.hang('kop', hoorn([[s * .08, .2, .1], [s * .14, .36, .18], [s * .2, .42, .3]], [.03, .025, .025], zwart), bol(.045, zwart, { pos: [s * .2, .42, .31] }));
  const pet = groep({ pos: [0, .2, -.02], rot: [-.25, 0, .1] }, draai([[.21, 0], [.23, .1], [.3, .2], [.24, .27], [.01, .28]], blauw, {}), ring(.22, .03, stof(GOUD), { pos: [0, .05, 0], rot: [PI / 2, 0, 0] }), bol(.2, leer(0x23293a, { ruw: .3 }), { pos: [0, -.0, .19], schaal: [1, .16, .75] }), doos(.13, .09, .04, stof(0xfff4dc), { rond: .015, pos: [0, .15, .25], rot: [-.25, 0, 0] }), pers([[-.045, .03], [0, -.01], [.045, .03]], .02, stof(0xc94f3a), { rand: .003, pos: [0, .15, .28], rot: [-.25, 0, 0] })); f.hang('kop', pet);
  for (const [z, s] of ZIJ) { f.bot('vlerk' + z, 'lijf', [s * .16, .36, .08], { rust: [0, 0, 0] }); f.hang('vlerk' + z, bol(1, vlerk, { pos: [s * .26, .02, .04], schaal: [.28, .03, .16], rot: [0, s * .2, 0] }), bol(1, vlerk, { pos: [s * .2, 0, -.14], schaal: [.2, .03, .12], rot: [0, -s * .5, 0] })); for (const i of [0, 1, 2]) { staart(f, 'been' + z + i, 'lijf', [s * .2, -.3, .22 - i * .2], { n: 2, lengte: .12, stralen: [.05, .045, .045], mat: zwart, rust: [PI - .3 + i * .2, 0, s * .35], krul: [.4, 0], wind: .3 }); f.hang('been' + z + i + '2', bol(.062, zwart, { pos: [0, .13, 0] })); } }
  const bot = kettingbotten(f, 'touw', 'lijf', [0, -.36, .02], 2, .17, { wijs: -1, rust: [.12, 0, 0] }); f.ketting('touw', { schakels: bot, wijs: -1, sleep: .22, traag: .06, max: .6, wind: .16, golven: 1 });
  slang(f, bot, { stralen: [.028, .028, .028], mat: stof(0xe9dcc0), punt: [0, -.12, 0], stappen: 8 });
  f.bot('pak', bot[1], [0, -.3, 0], { rust: [0, .35, 0] }); const papier = stof(0xc79257), sn = stof(0xf4ead0);
  f.hang('pak', doos(.46, .34, .4, papier, { rond: .05 }), doos(.475, .05, .415, sn, { rond: .01 }), doos(.05, .355, .415, sn, { rond: .01 }), bol(.055, sn, { pos: [.08, .19, 0], schaal: [1.5, .7, .8], rot: [0, 0, .5] }), bol(.055, sn, { pos: [-.08, .19, 0], schaal: [1.5, .7, .8], rot: [0, 0, -.5] }), bol(.11, stof(0x3b2616), { pos: [-.21, .02, .1], schaal: [.3, .8, 1.1] }), doos(.12, .1, .02, stof(0xc94f3a), { rond: .01, pos: [.12, -.08, .205] }));
  oogOp(f, 'pak', [-.235, .03, .055], .042, [-1, .2, .4]); oogOp(f, 'pak', [-.235, .03, .15], .042, [-1, .2, .4]);
  return f.klaar();
}
const hommelLoop = q => { const v = (q * 4) % 1, k = .15 + 1.0 * c1(TAU * v); return { lijf: { p: [.03 * golf(q), .1 * s1(TAU * q) + .02 * golf(q * 4), 0], r: [.14 * c1(TAU * q), .05 * golf(q), .08 * golf(q, .2)] }, vlerkL: [0, 0, k], vlerkR: [0, 0, -k], kop: [-.1 * c1(TAU * q), .1 * golf(q, .3), 0], pak: { r: [.12 * golf(q * 2), .1 * golf(q), .16 * golf(q * 3)], s: [1 + .06 * golf(q * 3), 1 - .06 * golf(q * 3), 1] } }; };
/* ================= g16 Paraplukraai ================= */
function bouwKraai() {
  const f = new Figuur(), Z = stof(0x3a3e52), Zd = stof(0x262938), Zl = stof(0x565c78), geel = mat(0xffc02e, { ruw: .5 }), rood = stof(0xf0553c, { dubbel: true }), roodD = stof(0xc23a2a, { dubbel: true }), hout = leer(0x9a6a3a);
  f.bot('lijf', 'wortel', [-.12, .5, .12], { rust: [-.6, -.25, 0] }); f.bot('kop', 'lijf', [0, .34, .24], { rust: [.6, -.3, 0] });
  f.hang('lijf', bol(.25, Z, { schaal: [.9, 1, 1.35] }), stok([0, .08, .16], [0, .3, .24], .12, Z), bolstuk(.262, stof(0xe0a83a), [-1.9, 1.9], [.9, 2.6], { schaal: [.93, 1.02, 1.36], pos: [0, 0, .01] }), bol(.03, metaal(0xf5c838), { pos: [0, -.06, .37] }), bol(.03, metaal(0xf5c838), { pos: [0, -.17, .3] }));
  for (const k of [-1, 0, 1]) f.hang('lijf', bol(1, k ? Zd : Z, { pos: [k * .08, -.02, -.44], schaal: [.07, .03, .26], rot: [0, k * .22, 0] }));
  f.hang('kop', bol(.225, Z, { pos: [0, .06, .03], schaal: [.95, .95, 1.05] }), hoorn([[0, .05, .16], [0, .05, .4], [0, -.01, .6]], [.1, .065, .012], geel), hoorn([[0, -.0, .16], [0, -.03, .36], [0, -.04, .46]], [.06, .04, .01], mat(0xd99a1c)), ...plukken([[[0, .22, -.02], [0, .8, -.6], .06, .2], [[-.05, .21, 0], [-.4, .9, -.4], .05, .17], [[.05, .21, 0], [.4, .9, -.4], .05, .17]], [Z]));
  ogenpaar(f, 'kop', [.125, .13, .15], .11, { draai: .4, cam: .5, lid: Zl, dicht: .42, frons: .1 });
  for (const [z, s] of ZIJ) veervleugel(f, z, 'lijf', [s * .16, .12, .06], { arm: .34, hand: .36, koorde: .3, dek: Zl, veer: Z, punt: Zd, licht: Zl, rust: [.55, 0, 0] });
  f.bot('plu', 'wortel', [.02, .68, .12], { rust: [-.3, 0, -.3] });      // de paraplu, met beide poten vast
  f.hang('plu', cilinder(.03, .03, 1.2, hout, { pos: [0, .38, 0], zijden: 10 }), buis([[0, -.2, 0], [0, -.3, .0], [0, -.35, .07], [0, -.28, .13]], .038, hout), cilinder(.025, .035, .18, geel, { pos: [0, 1.06, 0] }));
  f.bot('scherm', 'plu', [0, 1.0, 0]); const N = 8;
  for (let i = 0; i < N; i++) { const a = i * TAU / N, b = (i + 1) * TAU / N, g = new THREE.BufferGeometry(), P = [], I = []; for (let u = 0; u <= 8; u++) for (let v = 0; v <= 6; v++) { const t = u / 8, h = a + (b - a) * v / 6, sch = 1 - .1 * s1(PI * v / 6) * t, R = .56 * s1(t * 1.45) * sch, y = -.42 * (1 - c1(t * 1.45)) + .05 * s1(PI * v / 6) * t; P.push(s1(h) * R, y, c1(h) * R); if (u < 8 && v < 6) { const k = u * 7 + v; I.push(k, k + 7, k + 1, k + 1, k + 7, k + 8); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, i % 2 ? rood : roodD); m.castShadow = m.receiveShadow = true; f.hang('scherm', m, bol(.035, geel, { pos: [s1(a) * .56, -.38, c1(a) * .56] })); }
  for (const [z, s] of ZIJ) { f.bot('voet' + z, 'plu', [0, s > 0 ? .1 : 0, 0]); f.hang('voet' + z, stok([s * .1, -.12 - (s > 0 ? .1 : 0), -.14], [0, 0, -.02], .032, geel), ring(.045, .025, geel, { rot: [PI / 2, 0, 0] })); }
  return f.klaar();
}
const kraaiLoop = q => { const zak = q > .55 ? s1(PI * (q - .55) / .45) : 0, sl = slag(q < .55 ? (q / .55 * 2) % 1 : 0, { midden: .25, uitslag: .75 * (1 - zak), vouw: .5 }), y = .09 * s1(TAU * q); if (q >= .55) { sl.vleugelL = [0, 0, .85 - .3 * zak]; sl.vleugelR = [0, 0, -.85 + .3 * zak]; sl.vleugeltipL = [0, 0, -.6]; sl.vleugeltipR = [0, 0, .6]; } return { ...sl, lijf: { p: [0, y, .03 * golf(q)], r: [.1 * c1(TAU * q), 0, .14 * golf(q, .1)] }, kop: [-.08 * c1(TAU * q), .2 * golf(q, .2), 0], plu: { p: [0, y * 1.1, 0], r: [.05 * golf(q, .1), 0, .1 * golf(q)] }, scherm: { s: [1 + .1 * zak - .05 * golf(q * 2), 1 + .12 * zak, 1 + .1 * zak - .05 * golf(q * 2)] } }; };
/* ================= g17 Vliegerklant ================= */
function bouwVlieger() {
  const f = new Figuur(), rood = stof(0xd9493a), geel = stof(0xf6c935), blauw = stof(0x6d93b0), hout = leer(0x9a6a3a), wit = stof(0xfff0d0);
  f.bot('lijf', 'wortel', [0, .3, .05]);
  minimol(f, 'mol', 'lijf', [0, .0, 0], .8, { jas: stof(0x6d93b0), rust: [.1, -.35, 0], laars: leer(0x5a3a22), broek: stof(0x7a5a3a), blik: -.35, ogen: false, snuit: { neusmaat: 1.15 } });
  const c = f.kopvan.mol.c, r = f.kopvan.mol.r;      // stofbril met grote bange ogen erachter
  ogenpaar(f, 'molkop', [r * .44, c[1] + r * .34, r * .78], r * .36, { draai: .1, cam: .4, op: -.25, pupil: .34 });
  for (const s of [1, -1]) f.hang('molkop', ring(r * .4, r * .1, metaal(0xd9a441), { pos: [s * r * .44, c[1] + r * .34, r * .86], rot: [-.1, s * .22, 0] })); f.hang('molkop', ring(r * 1.0, r * .09, leer(0x5a3a22), { pos: [0, c[1] + r * .32, 0], rot: [PI / 2 + .1, 0, 0] }), bolkap(r * 1.08, leer(0x8a5a33), { pos: c, hoek: 1.0, rot: [-.5, 0, 0] }));
  f.bot('zak', 'mol', [-.22, .08, .02]); f.hang('zak', bol(.14, stof(0xd6b47a), { schaal: [.8, 1, 1] }), ring(.1, .03, leer(0x6b3f22), { pos: [0, .1, 0], rot: [PI / 2, 0, 0] }), ...[[0, .13, .03], [.05, .12, -.04], [-.05, .12, 0]].map((p, i) => rots(.05, vlakmat(0xb9b4a8), { pos: p, zaad: i })));
  f.bot('vlieger', 'wortel', [.0, 1.42, -.14], { as: { z: [-.62, .42, .66], y: [.1, 1, -.55] } });
  const q4 = [[[0, 0], [0, .52], [-.44, .08]], [[0, 0], [.44, .08], [0, .52]], [[0, 0], [-.44, .08], [0, -.66]], [[0, 0], [0, -.66], [.44, .08]]]; q4.forEach((p, i) => f.hang('vlieger', pers(p.map(([x, y]) => [x * 1.5, y * 1.3]), .045, [rood, geel, geel, rood][i], { rand: .01, rot: [0, p.some(a => a[0] < 0) ? -.18 : .18, 0] })));
  f.hang('vlieger', stok([0, .7, .04], [0, -.88, .04], .032, hout), stok([-.66, .1, .13], [.66, .1, .13], .032, hout), doos(.17, .15, .05, blauw, { rond: .02, pos: [-.17, -.12, .06], rot: [0, -.18, .3] }), doos(.02, .08, .06, wit, { pos: [-.25, -.1, .065], rot: [0, 0, 1.2] }), bol(.05, blauw, { pos: [.17, .16, .08], schaal: [1, 1, .4] }), buis([[-.12, .24, .06], [-.02, .17, .07], [.12, .26, .06]], .02, stof(0x7a2a20)));
  const st = staart(f, 'sliert', 'vlieger', [0, -.86, 0], { n: 6, lengte: .16, stralen: [.022, .022, .022, .022, .022, .022, .02], mat: wit, rust: [-2.3, 0, 1.25], krul: [.02, .05], wind: .3, golven: 1, sleep: .2, traag: .06, stappen: 26 });
  st.forEach((b, i) => { if (i) for (const s of [1, -1]) f.hang(b, langs(kegel(.075, .15, [blauw, geel, rood][i % 3], { pos: [s * .075, .04, 0], zijden: 10, schaal: [1, 1, .6] }), [-s, .15, 0])); });
  f.bot('kei', 'wortel', [0, 0, 0]); const k = rots(.085, vlakmat(0xc4bfb2), { zaad: 3 }), k2 = rots(.07, vlakmat(0xa8a294), { zaad: 8 }), k3 = rots(.065, vlakmat(0xd8d2c4), { zaad: 5 }); f.hang('kei', k, k2, k3);
  f.regelaar('gooi', -1, w => { [k, k2, k3].forEach((m, i) => { const u = w - i * .12; m.visible = w >= 0 && u >= 0 && u < .84 && (i === 0 || w > .001); m.position.set(-.25 + i * .1, .62 - .75 * u * u, .35 + .75 * u); m.rotation.set(u * 8, u * 5, 0); }); if (f.enkel) k2.visible = k3.visible = false; });
  const t1 = staaf(.018, wit), t2 = staaf(.018, wit); f.wortel.add(t1, t2);      // hij houdt zich vast aan twee touwtjes
  f.dynamisch.push(fg => { const a = fg.plek('molelleL', [0, -.17, 0]).toArray(), b = fg.plek('vlieger', [.3, .08, .05]).toArray(), a2 = fg.plek('mol', [0, .34, -.1]).toArray(), b2 = fg.plek('vlieger', [0, -.35, .05]).toArray(); zetStaaf(t1, a, b); zetStaaf(t2, a2, b2); });
  return f.klaar();
}
const HANG = { molarmL: [2.75, .25, 0], molelleL: .15 };
const vliegLoop = q => ({ ...HANG, molarmR: [1.3 + .3 * golf(q), .5, 0], molelleR: 1.0, lijf: { p: [.05 * golf(q, -.08), .05 * golf(q * 2, .1), .1 * golf(q, -.1)], r: [.24 * golf(q, -.12), 0, .16 * golf(q, -.2)] }, molkop: [.06 * golf(q * 2), .16 * golf(q), 0], vlieger: { p: [0, .05 * golf(q * 2), .13 * golf(q)], r: [.05 * golf(q, .2), .16 * golf(q, .1), .24 * golf(q)] }, zak: [0, 0, .2 * golf(q, .1)] });
const vliegGooi = dubbel => q => { const A = { ...HANG, lijf: { p: [0, 0, 0], r: [0, 0, 0] }, molarmR: [1.2, .4, 0], molelleR: 1.0, vlieger: [0, 0, 0] }; return { ...sleutels(q, [[0, A], [.3, { ...A, lijf: { p: [0, .04, -.1], r: [-.3, 0, 0] }, molarmR: dubbel ? [-.2, .5, 0] : [2.9, .4, 0], molelleR: dubbel ? .6 : 1.2, vlieger: [0, -.1, .14] }, uit], [.5, { ...A, lijf: { p: [0, -.04, .12], r: [.36, 0, 0] }, molarmR: [1.1, .1, 0], molelleR: .1, molkop: [.2, 0, 0], vlieger: [0, .1, -.1] }, aan], [.7, { ...A, lijf: { p: [0, -.02, .06], r: [.2, 0, 0] }, molarmR: [.7, .1, 0], molelleR: .2 }], [1, A]]), gooi: q < .5 ? -1 : (q - .5) * (dubbel ? 2.4 : 2.2) }; };
/* ================= g18 Theemoei ================= */
function bouwThee() {
  const jurk = stof(0x9a5c74), doek = stof(0xf4e6c8, { dubbel: true }), porse = mat(0xfff7e6, { ruw: .3, spiegel: .6 }), groen = stof(0x5fae3a), grijs = stof(0xcfc6cc), goud = metaal(0xe6b83a);
  const f = mol({ vacht: 0x7a6a70, buik: false, lijf: jurk, mouw: jurk, onderarm: jurk, broek: jurk, hand: .125, maat: { heup: .34, schouder: .33, arm: .22, pols: .22 }, oog: .27, oogopties: { dicht: .3, frons: -.3 }, haren: false });
  f.hang('romp', draai([[.58, -.3], [.55, -.2], [.46, .05], [.3, .3]], stof(0x9a5c74, { dubbel: true }), { schaal: [1, 1, .9] }), ring(.57, .03, stof(0xe6c0cc), { pos: [0, -.28, 0], rot: [PI / 2, 0, 0], schaal: [1, .9, 1] }), draai([[.53, .1], [.44, .26], [.28, .45], [.16, .55]], doek, { schaal: [1, 1, .92] }), pers([[-.26, .16], [.26, .16], [0, -.3]], .05, doek, { rand: .02, pos: [0, .14, -.46], rot: [.25, 0, 0] }), bol(.07, stof(0xc94f3a), { pos: [0, .38, .3] }));
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; f.hang('romp', kegel(.035, .1, doek, { pos: [s1(a) * .53, .06, c1(a) * .49], rot: [PI, 0, 0], zijden: 6 })); }
  const c = f.kop.c, r = f.kop.r;
  f.hang('hoofd', bolkap(r * 1.06, grijs, { pos: c, hoek: 1.15, rot: [-.45, 0, 0] }), bol(.17, grijs, { pos: [0, c[1] + r * .98, -.14] }), ring(.13, .03, stof(0xb8adb4), { pos: [0, c[1] + r * .98, -.14], rot: [.4, .3, 0] }), stok([-.26, c[1] + r * 1.05, -.12], [.26, c[1] + r * .95, -.16], .022, goud), bol(.045, stof(0xc94f3a), { pos: [-.28, c[1] + r * 1.05, -.12] }));
  for (const s of [1, -1]) f.hang('hoofd', ring(.095, .02, goud, { pos: [s * .11, c[1] + .06, r * 1.2], rot: [-.35, s * .15, 0] }));
  f.bot('pot', 'romp', [-.04, .04, .58], { rust: [0, -.25, 0] });      // de theepot, tuit vooruit
  f.hang('pot', draai([[.17, -.27], [.2, -.24], [.33, -.08], [.35, .06], [.27, .22], [.17, .27]], porse, {}), draai([[.2, .26], [.19, .3], [.1, .35], [.02, .36]], porse, {}), bol(.055, groen, { pos: [0, .4, 0] }), ring(.2, .022, goud, { pos: [0, .265, 0], rot: [PI / 2, 0, 0] }), ring(.19, .025, goud, { pos: [0, -.26, 0], rot: [PI / 2, 0, 0] }), hoorn([[0, -.06, .28], [0, .0, .46], [0, .18, .54], [0, .27, .64]], [.11, .085, .06, .055], porse), ring(.058, .02, goud, { pos: [0, .27, .64], rot: [.9, 0, 0] }), buis([[0, .18, -.26], [0, .24, -.42], [0, .04, -.48], [0, -.1, -.32]], .04, porse));
  for (const a of [-1.25, -.2, 1.0]) { const p = opEi([0, 0, 0], [.35, .3, .35], a, 1.5); f.hang('pot', madelief(.095, { kleur: 0x6fc04a, pos: p.p, n: p.n })); }
  damp(f, 'damp', 'pot', [0, .3, .68], 0x7fe860, { n: 4, hoog: .55, maat: .36, dz: -.15, sterkte: .9 }); kring(f, 'heel', 0x8cf07a, .88);
  f.bot('kopjes', 'romp', [-.56, .06, .16]); for (const [x, z, d] of [[-.02, .06, 0], [-.06, -.14, .06]]) f.hang('kopjes', groep({ pos: [x, -.12 - d, z], rot: [0, 0, .25] }, draai([[.05, -.07], [.08, -.03], [.1, .06]], mat(0xfff7e6, { ruw: .3, dubbel: true })), cilinder(.088, .08, .02, mat(0xfff7e6), { pos: [0, .05, 0] }), ring(.045, .016, porse, { pos: [-.1, 0, 0] }), ring(.095, .014, groen, { pos: [0, .055, 0], rot: [PI / 2, 0, 0] })));
  const lepel = groep({}, cilinder(.026, .026, .5, goud, { pos: [0, .2, 0] }), bol(.1, goud, { pos: [0, .5, 0], schaal: [1, 1.3, .4] })); f.hang('greepR', lepel); f.regelaar('lepel', 0, w => { lepel.visible = w > .5; });
  return kijk(f, -.35).klaar();
}
const POTHAND = { grijpR: { doel: [-.3, -.1, .02], in: 'pot', knik: [-1, -.6, -.3], richt: [-1.3, .4, 0] }, grijpL: { doel: [.3, -.1, .02], in: 'pot', knik: [1, -.6, -.3], richt: [-1.3, -.4, 0] } };
const theeLoop = q => ({ ...loopbenen(q, { pas: .24, til: .07, wip: .03, leun: .16, heupzwaai: .06 }), ...POTHAND, damp: q, heup: { p: [-.06 * golf(q), .02 * golf(q * 2), 0], r: [.14, .06 * golf(q, .25), .13 * golf(q)] }, romp: [.06, 0, -.06 * golf(q)], pot: { p: [0, .02 * golf(q * 2, .2), 0], r: [.05 * golf(q * 2), 0, -.12 * golf(q, -.06)] }, kopjes: [.3 * golf(q * 2, .1), 0, .3 * golf(q, .1)], hoofd: [-.12, .08 * golf(q), .06 * golf(q)] });
const THEE0 = { ...POTHAND, heup: { p: [0, 0, 0], r: [.1, 0, 0] }, pot: { p: [0, 0, 0], r: [0, 0, 0] } };
const theeMep = q => ({ damp: q, lepel: 1, ...sleutels(q, [[0, { ...THEE0, grijpR: { doel: [-.46, .72, .3], wijs: [-.1, 1, .3], knik: [-1, -.4, -.3] } }], [.3, { ...THEE0, heup: { p: [0, 0, -.05], r: [-.08, -.25, 0] }, grijpR: { doel: [-.48, 1.12, -.02], wijs: [-.1, .8, -.6], knik: [-1, -.2, -.3] } }, uit], [.5, { ...THEE0, heup: { p: [0, -.03, .1], r: [.3, .15, 0] }, grijpR: { doel: [-.36, .66, .56], wijs: [.1, -.1, 1], knik: [-1, -.2, -.3] } }, aan], [.66, { ...THEE0, heup: { p: [0, -.03, .08], r: [.26, .1, 0] }, grijpR: { doel: [-.36, .62, .52], wijs: [.1, -.2, 1], knik: [-1, -.2, -.3] } }], [1, { ...THEE0, grijpR: { doel: [-.46, .72, .3], wijs: [-.1, 1, .3], knik: [-1, -.4, -.3] } }]]) });
const theeSchenk = q => ({ damp: q * 2, dampkracht: 1 + 1.2 * puls(q, .55, .3, .4), heel: klem((q - .4) / .55), ...sleutels(q, [[0, THEE0], [.3, { ...THEE0, heup: { p: [0, .05, -.05], r: [-.12, 0, 0] }, pot: { p: [0, .42, -.08], r: [-.35, 0, 0] }, hoofd: [-.2, 0, 0] }, uit], [.5, { ...THEE0, heup: { p: [0, 0, .04], r: [.1, 0, 0] }, pot: { p: [0, .36, .04], r: [.75, 0, 0] } }, aan], [.75, { ...THEE0, heup: { p: [0, 0, .04], r: [.1, 0, 0] }, pot: { p: [0, .32, .02], r: [.6, 0, .1] } }], [1, THEE0]]) });
/* ================= g19 Etensbeller ================= */
function bouwBeller() {
  const wit = stof(0xfff6e2, { dubbel: true }), blauw = stof(0x6f93a8), koper = metaal(0xf0b03c, { ruw: .3 }), koperD = metaal(0xb9762a, { ruw: .45 }), hout = leer(0x9a6a3a), huid = 0xf3cdb0;
  const f = mens({ maat: { heup: .74, spoor: .13, boven: .37, onder: .35, romp: .6, schouder: .25, schouderH: .5, arm: .29, pols: .27, kop: .31, buik: .85 }, kleur: { huid, lijf: blauw, mouw: blauw, onderarm: stof(huid), broek: stof(0x54607a), been: stof(0x54607a), laars: leer(0x6b4526) } });
  f.hang('romp', draai([[.31, -.36], [.285, -.1], [.262, .08], [.27, .3]], wit, { start: -1.5, boog: 3.0, schaal: [1, 1, .92] }), ring(.27, .03, stof(0xc94f3a), { pos: [0, .08, 0], rot: [PI / 2, 0, 0], schaal: [1, .84, 1] }), bol(.06, stof(0xd9774a), { pos: [-.12, -.12, .24], schaal: [1, 1.2, .4] }), bol(.04, stof(0x8fbf4a), { pos: [.06, .0, .25], schaal: [1, 1, .4] }), draai([[.2, .5], [.22, .56], [.14, .63]], stof(0xf2c230)));
  const c = f.kop.c, r = f.kop.r; gezicht(f, { oogmaat: 1.1, wenkbrauw: 0x7a4a2a, frons: -.3, neus: 0xf09a80 }); for (const s of [1, -1]) f.hang('hoofd', bol(.085, stof(0xf0705a), { pos: opHoofd(f, s * .75, -.22, .93) }));
  f.hang('hoofd', bol(.1, stof(0x7a2a2a), { pos: opHoofd(f, 0, -.5, .93), schaal: [1, 1.15, .5] }), bol(.05, stof(0xf08a8a), { pos: opHoofd(f, 0, -.62, .97), schaal: [1.2, .7, .5] }), bol(.07, stof(0xf09a80), { pos: opHoofd(f, 0, -.04, 1.15), schaal: [.9, .9, 1.3] }));
  f.hang('hoofd', groep({ pos: [0, c[1] + .16, -.04], rot: [-.2, 0, .1] }, cilinder(.27, .255, .14, wit, { pos: [0, .06, 0] }), ...[[0, .22, .1, .16], [-.14, .2, .02, .15], [.14, .2, .0, .15], [0, .2, -.13, .15], [0, .28, -.0, .15]].map(([x, y, z, R]) => bol(R, wit, { pos: [x, y, z] }))));
  f.bot('juk', 'romp', [0, .42, -.2], { rust: [0, -.6, 0] });      // het juk op zijn rug, de bel hangt boven zijn hoofd
  f.hang('juk', stok([-.3, -.02, 0], [-.42, 1.55, .12], .042, hout), stok([.3, -.02, 0], [.42, 1.55, .12], .042, hout), stok([-.56, 1.55, .12], [.56, 1.55, .12], .05, hout), bol(.07, koper, { pos: [-.58, 1.55, .12] }), bol(.07, koper, { pos: [.58, 1.55, .12] }), stok([-.32, .0, 0], [.32, 0, 0], .045, hout), null);
  f.bot('bel', 'juk', [0, 1.55, .12], { rust: [0, .3, 0] }); f.hang('bel', ring(.05, .02, koperD, { pos: [0, .02, 0] }), draai([[.37, -.52], [.35, -.45], [.25, -.3], [.21, -.14], [.12, -.05], [.01, -.03]], metaal(0xf0b03c, { ruw: .3, dubbel: true })), ring(.365, .04, koperD, { pos: [0, -.505, 0], rot: [PI / 2, 0, 0] }), ring(.235, .022, koperD, { pos: [0, -.25, 0], rot: [PI / 2, 0, 0] }), bol(.1, koperD, { pos: [0, -.55, 0] }));
  f.hang('greepR', cilinder(.03, .034, .46, hout, { pos: [0, .16, 0] }), bol(.1, koper, { pos: [0, .44, 0] }));
  kring(f, 'klank', 0xffe27a, .95, { bot: 'juk', hoog: 1.15 });
  return kijk(f, -.35, -.05).klaar();
}
const belLoop = q => { const l = loopbenen(q, { pas: .46, til: .3, wip: .06, leun: .02, draai: .1 }); return { ...l, bel: [.3 * golf(q * 2), 0, .4 * golf(q)], juk: [0, 0, .05 * golf(q)], armR: [-.75 * c1(TAU * q), .15, 0], elleboogR: 1.2, armL: [.75 * c1(TAU * q), .15, 0], elleboogL: 1.2, hoofd: [-.12 + .08 * golf(q * 2), .1 * golf(q), 0] }; };
const BEL0 = { stapL: [.02, 0, .14], stapR: [-.02, 0, -.12], armR: [.9, .3, 0], elleboogR: 1.1, armL: [.5, .4, 0], elleboogL: 1.3 };
const belSlag = q => ({ bel: [.25 * golf(q * 2) * (q > .4 ? 1 : .4), 0, .2 * golf(q * 2, .2)], ...sleutels(q, [[0, BEL0], [.3, { ...BEL0, armR: [2.8, .3, 0], elleboogR: .9, heup: { p: [0, 0, -.06], r: [-.12, -.3, 0] } }, uit], [.5, { ...BEL0, armR: [1.05, -.1, 0], elleboogR: .1, heup: { p: [0, -.05, .14], r: [.26, .25, 0] }, hoofd: [-.2, 0, 0] }, aan], [.68, { ...BEL0, armR: [.8, 0, 0], elleboogR: .15, heup: { p: [0, -.04, .12], r: [.22, .2, 0] } }], [1, BEL0]]) });
const belLuid = q => ({ klank: klem((q - .45) / .5), bel: [.15 * golf(q * 3), 0, .85 * s1(TAU * 1.5 * q) * (q < .9 ? 1 : (1 - q) * 10)], ...sleutels(q, [[0, BEL0], [.28, { ...BEL0, armR: [2.2, .7, 0], elleboogR: .3, heup: { p: [0, -.06, 0], r: [.1, 0, 0] } }, uit], [.5, { ...BEL0, armR: [3.0, .25, 0], elleboogR: .05, armL: [2.4, .6, 0], elleboogL: .5, heup: { p: [0, .02, 0], r: [-.16, 0, 0] }, hoofd: [-.35, 0, 0] }, aan], [.75, { ...BEL0, armR: [2.7, .5, 0], elleboogR: .2, armL: [2.2, .6, 0], elleboogL: .6, hoofd: [-.3, 0, 0] }], [1, BEL0]]) });
/* ================= g20 Hooischelf ================= */
function bouwSchelf() {
  const f = new Figuur(), W = willekeur(17), schors = leer(0x8a5e38, { ruw: .9 }), hout = stof(0xe8c890), don = stof(0x5a4320, { ruw: 1 });
  f.bot('lijf', 'wortel', [0, .8, 0]); f.bot('top', 'lijf', [0, 1.1, 0]);
  for (const [z, s] of ZIJ) { poot(f, z, 'lijf', [s * .36, -.02, .05], [s * .42, .1, .1], { boven: .36, onder: .34, dik: [.21, .21, .2], mat: schors, teen: groep({}, cilinder(.21, .25, .22, schors, { pos: [0, .02, 0], zijden: 14 }), cilinder(.17, .17, .03, hout, { pos: [0, -.1, .0] }), stok([s * .18, .06, .06], [s * .34, .16, .1], .05, schors), bol(.07, stof(0x6fae3e), { pos: [s * .37, .19, .12] })) }); }
  const P = [[.96, -.22], [.98, -.05], [.86, .3], [.74, .62], [.62, .9], [.44, 1.12], [.2, 1.28], [.02, 1.33]]; f.hang('lijf', draai(P.map(([a, b]) => [Math.max(.02, a - .08), b]), stof(0xcfa347), { schaal: [1, 1, .92] }));
  const rij = (bot, y0, R, y, n, h, k) => { const l = []; for (let i = 0; i < n; i++) { const a = (i + W() * .6) * TAU / n; l.push([[s1(a) * R, y - y0 + .05 * W(), c1(a) * R * .92], [s1(a) * (k + .25 * W()) + .3 * (W() - .5), -1, c1(a) * (k + .25 * W()) + .3 * (W() - .5)], .085, h * (.85 + .4 * W())]); } f.hang(bot, ...plukken(l, STRO, .55)); };
  rij('lijf', 0, .88, .02, 26, .34, .5); rij('lijf', 0, .86, .24, 24, .36, .45); rij('lijf', 0, .78, .48, 22, .36, .5); rij('lijf', 0, .67, .72, 19, .36, .55); rij('lijf', 0, .54, .95, 16, .34, .7); rij('lijf', 0, .34, 1.14, 12, .34, 1.0);
  f.hang('top', waaier(12, .4, .08, STRO, { straal: .14, uit: 1.1, zaad: 5, pos: [0, .12, 0] }));
  f.bot('gezicht', 'lijf', [0, .56, 0], { rust: [0, -.55, 0] });      // twee donkere holtes met een oogje erin
  for (const s of [1, -1]) { f.hang('gezicht', bol(.2, don, { pos: [s * .24, .02, .64], schaal: [1, .95, .55] })); oogOp(f, 'gezicht', [s * .24, .0, .72], .135, [-.55 + s * .05, .1, 1], { wit: 0xfff0b0, pupil: .6, iris: 0x3a2412 }); f.hang('gezicht', ...plukken([[[s * .34, .17, .62], [-s * .9, -.28, .3], .07, .32], [[s * .3, .2, .6], [-s * .7, -.05, .4], .06, .28]], [STRO[2], STRO[0]])); }
  f.hang('gezicht', buis([[-.14, -.26, .76], [0, -.22, .79], [.15, -.27, .76]], .035, don));
  f.hang('lijf', groep({ pos: [-.5, .86, .18], rot: [-.5, 0, .85] }, riek(.55, { dik: .05, breed: .22, lang: .3, ijzer: 0xc07a50 })), madelief(.13, { pos: [-.74, .5, .34], n: [-1, .4, .5] }), madelief(.11, { pos: [-.2, 1.02, .5], n: [-.3, .7, .8], kleur: 0xffe04a, hart: 0xe08a1a }), madelief(.12, { pos: [-.62, .16, .68], n: [-.6, .2, .8], kleur: 0xff8a7a }));
  for (const [a, y, R] of [[-2.0, .8, .62], [1.2, .5, .78], [-1.4, .1, .9]]) f.hang('lijf', groep({ pos: [s1(a) * R, y, c1(a) * R], rot: [0, a, 0] }, ...plukken([[[0, 0, 0], [0, .5, 1], .06, .3], [[.06, 0, 0], [.5, .6, .8], .05, .25], [[-.06, 0, 0], [-.5, .4, .9], .05, .26]], GRAS)));
  f.bot('muis', 'top', [-.16, .1, .2], { rust: [.1, -.6, .1] }); const mv = stof(0xb07c4c), mr = stof(0xf2a59a);      // er woont iemand in
  f.hang('muis', bol(.16, mv), hoorn([[0, -.03, .1], [0, -.04, .2], [0, -.03, .26]], [.11, .06, .03], mv), bol(.035, glans(0xf07f86), { pos: [0, -.02, .28] })); for (const s of [1, -1]) f.hang('muis', bol(.11, mv, { pos: [s * .14, .14, -.02], schaal: [1, 1, .35] }), bol(.075, mr, { pos: [s * .14, .14, .02], schaal: [1, 1, .3] })); ogenpaar(f, 'muis', [.07, .04, .12], .05, { draai: .2, cam: .4, pupil: .68 });
  kruimels(f, 'pluk', [], { n: 3, plek: [-.3, 1.0, -.55], wijd: .5, maat: .1, achter: .45, tot: .8, vorm: i => groep({}, ...plukken([[[0, 0, 0], [1, .3, 0], .04, .22], [[0, 0, 0], [-1, .2, .3], .04, .22], [[0, 0, 0], [.2, .4, 1], .04, .2]], STRO)) });
  return f.klaar();
}
const schelfLoop = q => ({ ...waggel(q, { pas: .4, til: .2, wip: .07, zw: .1, rol: .17, draai: .16, leun: .04 }), top: [.08 * golf(q * 2), 0, -.2 * golf(q, -.12)], muis: { p: [0, .06 * golf(q * 2), 0], r: [0, .2 * golf(q), 0] }, gezicht: [0, 0, -.06 * golf(q)], pluk: q });
const schelfVal = q => { const N = { lijf: { p: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1] }, top: [0, 0, 0], muis: { p: [0, 0, 0] }, pluk: -1 }; return sleutels(q, [[0, N], [.32, { ...N, lijf: { p: [0, .02, -.22], r: [-.3, 0, 0], s: [.95, 1.08, .95] }, top: [.25, 0, 0], muis: { p: [0, .12, 0] } }, uit], [.5, { ...N, lijf: { p: [0, -.12, .16], r: [.95, 0, 0], s: [1.1, .86, 1.1] }, top: [.5, 0, 0], muis: { p: [0, -.2, 0] } }, aan], [.7, { ...N, lijf: { p: [0, -.14, .12], r: [.85, 0, 0], s: [1.12, .84, 1.12] }, top: [.2, 0, 0], muis: { p: [0, -.24, 0] } }], [1, N]]); };
/* ================= g21 Stierenmol ================= */
function bouwStier() {
  const f = new Figuur(), V = stof(0x5c4f55, { ruw: .8 }), Vl = stof(0x786a70), roze = stof(0xf09a8c, { ruw: .55 }), rozeD = stof(0xd9705f, { ruw: .55 }), aarde = vlakmat(0x9a6438), a2 = vlakmat(0x7a4c2a), hout = leer(0xb9854c, { ruw: .8 }), W = willekeur(21);
  f.bot('lijf', 'wortel', [0, .82, -.1]); f.bot('kop', 'lijf', [0, -.02, .78], { rust: [.22, -.3, 0] }); f.bot('ster', 'kop', [0, -.16, .72]);
  f.hang('lijf', bol(.66, V, { pos: [0, .1, .16], schaal: [1, 1, .98] }), bol(.56, V, { pos: [0, -.02, -.42], schaal: [1, .95, 1.05] }), bol(.5, Vl, { pos: [0, -.22, -.05], schaal: [1, .7, 1.4] }));
  const l = []; for (let i = 0; i < 46; i++) { const a = i * 2.4, t = .25 + 1.25 * ((i + .5) / 46), p = opEi([0, .08, -.1], [.65, .67, .92], a, t, .97); l.push([p.p, [p.n[0], p.n[1] * .4, p.n[2] - 1.7], .14, .2 + .08 * W()]); } f.hang('lijf', ...plukken(l, [V, Vl, V]));
  for (const [a, t, r, m] of [[-1.2, .7, .17, aarde], [-1.9, .9, .15, a2], [-2.5, .5, .19, aarde], [.9, .5, .16, a2], [-.6, .4, .15, aarde], [2.4, .8, .16, a2], [-1.4, 1.35, .16, aarde]]) { const p = opEi([0, .08, -.1], [.66, .68, .94], a, t); f.hang('lijf', rots(r, m, { zaad: a * 7 + 30, pos: p.p })); }
  for (const [a, t, k] of [[-1.05, .42, 0xffffff], [-1.7, .62, 0xffffff], [-2.2, .95, 0xffffff], [-.8, .95, 0xffffff], [-1.6, 1.15, 0xffe04a], [.3, .3, 0xffffff]]) { const p = opEi([0, .08, -.1], [.74, .76, 1.0], a, t); f.hang('lijf', madelief(.12, { pos: p.p, n: p.n, kleur: k, hart: k === 0xffffff ? 0xf2c230 : 0xe08a1a })); }
  f.hang('kop', hoorn([[0, .05, -.1], [0, -.02, .3], [0, -.14, .62], [0, -.16, .76]], [.46, .36, .2, .15], V)); for (const s of [1, -1]) { loens(f, 'kop', [s * .22, .25, .28], .085, [s * .3 - .4, .3, 1], { lid: V, dicht: .35, frons: s * .3 }); f.hang('kop', stok([s * .12, -.2, .56], [s * .46, -.1, .5], .018, stof(0xe8dcd0)), stok([s * .12, -.24, .54], [s * .44, -.26, .46], .018, stof(0xe8dcd0))); }
  for (let i = 0; i < 11; i++) { const a = (i + .5) * TAU / 11, L = .37 + .06 * (i % 2); f.hang('ster', hoorn([[s1(a) * .07, c1(a) * .07, .02], [s1(a) * L * .65, c1(a) * L * .65, .09], [s1(a) * L, c1(a) * L, .05]], [.07, .062, .035], i % 2 ? roze : rozeD)); } f.hang('ster', bol(.13, roze, { pos: [0, 0, .04] }), bol(.035, stof(0x8a3a34), { pos: [-.045, 0, .16] }), bol(.035, stof(0x8a3a34), { pos: [.045, 0, .16] }));
  f.bot('wiel', 'lijf', [0, .04, .58], { rust: [.28, 0, .1] }); f.hang('wiel', ring(.72, .1, hout, { zijden: 40, schaal: [1, 1, .8] }), ring(.815, .035, metaal(0x5a6070), { schaal: [1, 1, 1.9], zijden: 40 }), ...[...Array(8)].map((_, i) => { const a = i * TAU / 8 + .2; return stok([s1(a) * .5, c1(a) * .5, 0], [s1(a) * .7, c1(a) * .7, 0], .045, hout); }));      // wagenwiel als halsband
  for (const [z, s] of ZIJ) {
    poot(f, 'V' + z, 'lijf', [s * .5, -.16, .36], [s * .66, .1, .66], { boven: .4, onder: .36, knik: [s * .6, .4, -1], richting: -1, dik: [.22, .17, .1], mat: V, teen: groep({ rot: [-PI / 2 + .12, s * .0, 0], pos: [0, .05, -.05] }, klauwhand(.25, { huid: roze, vingers: 5 })) });
    poot(f, 'A' + z, 'lijf', [s * .36, -.26, -.62], [s * .44, .08, -.6], { boven: .28, onder: .28, knik: [0, 0, 1], dik: [.2, .13, .16], mat: V, matTeen: roze });
  }
  staart(f, 'staart', 'lijf', [0, .1, -.98], { n: 3, lengte: .13, stralen: [.07, .06, .05, .03], mat: roze, rust: [-1.0, 0, 0], krul: [.3, 0], wind: .4 });
  const st = bol(.3, V); st.visible = false; kruimels(f, 'kluit', [aarde, a2], { n: 2, plek: [-.3, 1.1, -.7], wijd: .4, maat: .1, achter: .35, tot: .75 });
  return f.klaar();
}
const stierLoop = q => { const v = { pas: .62, til: .26 }; return { stapVL: stap(q, v), stapVR: stap(q + .5, v), stapAR: stap(q + .1, { pas: .46, til: .15 }), stapAL: stap(q + .6, { pas: .46, til: .15 }), lijf: { p: [.05 * golf(q), .07 * golf(q * 2, .1), 0], r: [.06 * golf(q * 2), .1 * golf(q, .25), .1 * golf(q)] }, kop: [.12 + .14 * golf(q * 2, .3), .22 * golf(q), 0], ster: { r: [.2 * golf(q * 2), 0, .3 * golf(q)], s: 1 + .1 * golf(q * 2) }, wiel: [.08 * golf(q * 2, .2), 0, .16 * golf(q, -.1)], kluit: q }; };
const stierSchep = q => { const N = { lijf: { p: [0, 0, 0], r: [0, 0, 0] }, kop: [0, 0, 0], kluit: -1 }; return sleutels(q, [[0, N], [.32, { ...N, lijf: { p: [0, -.08, -.18], r: [.2, .3, 0] }, kop: [.3, -.2, 0], stapVR: [-.12, .05, -.42, .3], wiel: [.2, 0, 0] }, uit], [.5, { ...N, lijf: { p: [0, .14, .16], r: [-.34, -.1, .1] }, kop: [-.45, 0, 0], ster: { s: 1.25, r: [0, 0, 0] }, stapVR: [.06, .85, .42, -1.3], stapVL: [0, 0, .12], wiel: [-.25, 0, 0] }, aan], [.68, { ...N, lijf: { p: [0, .12, .12], r: [-.28, -.1, .08] }, kop: [-.3, 0, 0], stapVR: [.05, .95, .24, -1.4], stapVL: [0, 0, .1] }], [1, N]]); };
/* ================= g22 Zolderbaas Bonk ================= */
function sleutelvorm(s, m) { return groep({}, ring(.11 * s, .035 * s, m, { pos: [0, -.1 * s, 0] }), cilinder(.032 * s, .032 * s, .42 * s, m, { pos: [0, -.42 * s, 0] }), doos(.13 * s, .055 * s, .05 * s, m, { rond: .01, pos: [.07 * s, -.56 * s, 0] }), doos(.1 * s, .055 * s, .05 * s, m, { rond: .01, pos: [.06 * s, -.46 * s, 0] }), bol(.045 * s, m, { pos: [0, -.21 * s, 0] })); }
function bouwBonk() {
  const eik = leer(0xa8703c, { ruw: .75 }), eikD = leer(0x7a4c26, { ruw: .8 }), eikL = leer(0xc98f55, { ruw: .75 }), goud = metaal(0xf2c230, { ruw: .35 }), rood = stof(0xb5532f), geel = stof(0xffd95a, { dubbel: true });
  const f = mol({ vacht: 0x6b4c3a, buik: false, dik: 1.12, hand: .25, mouw: stof(0x6b4c3a), onderarm: stof(0x7d5a44), broek: rood, maat: { heup: .52, spoor: .32, boven: .25, onder: .24, romp: .92, schouder: .66, schouderH: .72, arm: .4, pols: .38, kop: .46 }, oog: .28, oogopties: { dicht: .3, frons: .35 }, snuit: { neusmaat: 1.15 } });
  for (const [z, s] of ZIJ) { f.hang('arm' + z, capsule(.18, .3, f.vacht, { pos: [0, -.18, 0] }), bol(.25, eik, { pos: [s * .02, .06, 0], schaal: [1, .75, 1.05] }), ring(.23, .035, goud, { pos: [s * .02, .0, 0], rot: [PI / 2, 0, 0] }), bol(.05, goud, { pos: [s * .06, .25, 0] })); f.hang('elleboog' + z, capsule(.16, .24, stof(0x7d5a44), { pos: [0, -.15, 0] }), cilinder(.2, .19, .14, eikD, { pos: [0, -.18, 0] })); f.hang('been' + z, capsule(.2, .18, rood, { pos: [0, -.1, 0] })); f.hang('voet' + z, bol(.2, f.huid, { pos: [0, .02, .1], schaal: [1, .55, 1.4] })); }
  f.hang('romp', bol(.62, rood, { pos: [0, -.08, 0], schaal: [1, .6, .85] }));
  const B = 1.12, H = .98, D = .74; f.bot('kast', 'romp', [0, .36, .06], { rust: [0, -.28, 0] });      // de ladekast als harnas
  f.hang('kast', doos(B, H, D, eik, { rond: .06 }), doos(B + .14, .1, D + .14, eikD, { rond: .04, pos: [0, H / 2 + .02, 0] }), doos(B + .1, .1, D + .1, eikD, { rond: .04, pos: [0, -H / 2, 0] }));
  for (const s of [1, -1]) f.hang('kast', doos(.08, H, .1, eikL, { rond: .03, pos: [s * B / 2, 0, D / 2] }), doos(.05, H * .7, D * .55, eikL, { rond: .02, pos: [s * B / 2, 0, -.02] }), bol(.11, eikD, { pos: [s * .44, -H / 2 - .1, .26] }));
  const laden = [];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) {
    const w = B / 2 - .08, h = .26, x = (k - .5) * (B / 2 - .02), y = .31 - r * .31, g = groep({ pos: [x, y, D / 2 - .16] }, doos(w - .05, h - .05, .34, eikD, { rond: .02 }), doos(w, h, .06, eikL, { rond: .025, pos: [0, 0, .19] }), doos(w - .13, h - .12, .03, eik, { rond: .015, pos: [0, 0, .215] }), bol(.045, goud, { pos: [0, 0, .25] }));
    if (r === 0 && k === 0) { g.add(bol(.13, stof(0x574a50), { pos: [0, .14, .05], schaal: [1.1, .9, 1] })); for (const s of [1, -1]) { const e = groep({ pos: [s * .055 - .02, .17, .15], rot: [0, -.4, 0] }, bol(.045, glans(0xffffff)), bol(.027, glans(INKT), { pos: [0, 0, .03] })); g.add(e); } }      // een knecht gluurt uit de la
    if (r === 1 && k === 1) g.add(capsule(.06, .2, stof(0xffffff), { pos: [.06, .08, .2], rot: [.7, 0, .3] }), capsule(.063, .06, stof(0xc94f3a), { pos: [.04, .0, .27], rot: [.7, 0, .3] }));      // sok
    if (r === 2 && k === 0) g.add(bol(.1, stof(0x7ea6c0), { pos: [-.05, .13, .06] }), bol(.08, stof(0xf4e6c8), { pos: [.09, .12, .08] }));
    f.hang('kast', g); laden.push([g, D / 2 - .16]);
  }
  laden.forEach(([g, z], i) => f.regelaar('la' + i, 0, w => { g.position.z = z + .3 * w; }));
  const c = f.kop.c, r = f.kop.r;
  f.bot('kap', 'hoofd', [0, c[1] + r * .66, -.06], { rust: [-.18, 0, .1] });      // lampenkap als kroon
  f.hang('kap', draai([[.52, 0], [.5, .04], [.27, .5], [.25, .52]], geel, { glad: false, zijden: 24 }), ring(.52, .04, rood, { pos: [0, .01, 0], rot: [PI / 2, 0, 0] }), ring(.265, .035, rood, { pos: [0, .51, 0], rot: [PI / 2, 0, 0] }), bol(.13, lichtgevend(0xfff2b0, 1.2), { pos: [0, .56, 0] }), cilinder(.06, .07, .08, goud, { pos: [0, .46, 0] }));
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; f.hang('kap', stok([s1(a) * .515, .03, c1(a) * .515], [s1(a) * .275, .5, c1(a) * .275], .016, stof(0xe0a030))); } for (let i = 0; i < 18; i++) { const a = i * TAU / 18; f.hang('kap', capsule(.024, .07, i % 2 ? rood : stof(0xf4e6c8), { pos: [s1(a) * .52, -.07, c1(a) * .52] })); }
  const lg = gloed(0xffe27a, 1.1, .35, { kern: .05 }); lg.position.set(0, .56, 0); f.hang('kap', lg); f.regelaar('licht', .35, w => { lg.material.uniforms.sterkte.value = w; lg.scale.setScalar(.8 + w * 1.2); });
  const ijz = metaal(0xd9b45a, { ruw: .35 }), don = metaal(0x7a808e, { ruw: .4 });      // sleutelbos als strijdvlegel
  f.bot('ks1', 'handR', [0, -.2, .0]); f.bot('ks2', 'ks1', [0, -.15, 0]); f.bot('bos', 'ks2', [0, -.08, 0]);
  f.hang('ks1', ring(.075, .028, don, { pos: [0, -.06, 0], schaal: [1, 1.4, 1] }), ring(.075, .028, don, { pos: [0, -.18, 0], rot: [0, PI / 2, 0], schaal: [1, 1.4, 1] })); f.hang('ks2', ring(.075, .028, don, { pos: [0, -.1, 0], schaal: [1, 1.4, 1] }));
  f.hang('bos', ring(.36, .065, don, { pos: [0, -.3, 0], rot: [0, -.9, 0] }), ...[[-.5, 1.05, ijz], [-.05, 1.3, don], [.42, 1.1, ijz], [.85, .9, rood === 0 ? don : metaal(0xb5673a, { ruw: .4 })], [-.95, .9, don]].map(([a, s, m], i) => groep({ pos: [s1(a) * .34 * c1(.9), -.3 - c1(a) * .34, s1(a) * .34 * s1(.9)], rot: [0, -.9 + (i % 2) * .4, a * .6] }, sleutelvorm(s, m))));
  kring(f, 'schil', 0xffd76a, 1.5);
  return kijk(f, -.35, -.02).klaar();
}
const LADEN = (q, k = 1) => Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['la' + i, k * Math.max(0, s1(TAU * (q + [.05, .55, .3, .8, .62, .12][i])))]));
const bonkLoop = q => ({ ...loopbenen(q, { pas: .5, til: .2, wip: .08, leun: .1, heupzwaai: .08, draai: .12 }), ...LADEN(q), kap: [.1 * golf(q * 2, .1), 0, .1 * golf(q)], armR: [1.75 - .15 * c1(TAU * q), .75, 0], elleboogR: .75, armL: [.35 + .4 * c1(TAU * q), .4, 0], elleboogL: .7, ks1: [2.4 + .35 * golf(q), 0, .5], ks2: [.2 * golf(q, -.1), 0, .15 * golf(q)], bos: [.25 * golf(q, -.2), 0, .2 * golf(q, -.1)] });
const BONK0 = { stapL: [.05, 0, .2], stapR: [-.05, 0, -.16], heup: { p: [0, 0, 0], r: [.06, 0, 0] }, armR: [1.75, .75, 0], elleboogR: .75, armL: [.7, .5, 0], elleboogL: 1.0, ks1: [2.4, 0, .5], ks2: [0, 0, 0], bos: [0, 0, 0] };
const bonkZwaai = q => ({ ...LADEN(q * 2, .5 * s1(PI * q)), ...sleutels(q, [[0, BONK0], [.2, { ...BONK0, heup: { p: [0, .02, -.08], r: [-.1, -.35, 0] }, armR: [2.3, .9, 0], elleboogR: .5, ks1: [1.2, 0, .4], ks2: [.3, 0, .1], bos: [.2, 0, .1] }, uit], [.38, { ...BONK0, heup: { p: [0, .05, -.06], r: [-.2, -.3, 0] }, armR: [2.7, .5, 0], elleboogR: .3, ks1: [.6, 0, .1], ks2: [.4, 0, 0], bos: [.4, 0, 0] }, recht], [.5, { ...BONK0, heup: { p: [0, -.14, .16], r: [.34, .2, 0] }, armR: [1.35, .15, 0], elleboogR: .05, ks1: [-.25, 0, 0], ks2: [-.15, 0, 0], bos: [-.1, 0, 0], hoofd: [-.25, 0, 0] }, aan], [.68, { ...BONK0, heup: { p: [0, -.12, .14], r: [.3, .2, 0] }, armR: [1.2, .2, 0], elleboogR: .1, ks1: [.2, 0, 0], ks2: [.1, 0, 0], bos: [.1, 0, 0], hoofd: [-.2, 0, 0] }], [1, BONK0]]) });
const bonkRoep = q => { const o = puls(q, .5, .2, .45); return { ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['la' + i, klem(o * 1.25 - (i % 3) * .06)])), licht: .35 + .6 * o, schil: klem((q - .42) / .55), ...sleutels(q, [[0, BONK0], [.3, { ...BONK0, heup: { p: [0, -.12, 0], r: [.25, 0, 0] }, armR: [1.3, .5, 0], armL: [.6, .4, 0], elleboogL: 1.3, elleboogR: 1.0 }, uit], [.5, { ...BONK0, heup: { p: [0, .06, 0], r: [-.2, 0, 0] }, armR: [1.7, 1.25, 0], elleboogR: .4, armL: [1.7, 1.25, 0], elleboogL: .4, ks1: [1.9, 0, .5], hoofd: [-.3, 0, 0], kap: [-.1, 0, 0] }, aan], [.72, { ...BONK0, heup: { p: [0, .03, 0], r: [-.14, 0, 0] }, armR: [1.6, 1.1, 0], elleboogR: .5, armL: [1.6, 1.1, 0], elleboogL: .5, ks1: [1.9, 0, .3], hoofd: [-.25, 0, 0] }], [1, BONK0]]) }; };

export default [
  def('g01', { hoogte: 18, sp: 38, kruin: 1.62, zoom: 1.6, bouw: bouwKluit, cyc: .72, loop: q => ({ ...waggel(q, { pas: .36, til: .17, wip: .08, rol: .2 }), pol: [.12 * golf(q * 2), 0, -.2 * golf(q, -.1)], kruim: q }), aanval: { pose: ram('lijf', { ver: .34, kant: .85, op: .02 }, { pol: [-.3, 0, 0], stapR: [0, 0, -.1] }, { pol: [.4, 0, 0], stapR: [0, 0, .2], stapL: [0, .05, .05] }) } }),
  def('g02', { hoogte: 17, sp: 44, kruin: 1.17, zoom: 1.6, bouw: bouwPieren, cyc: 1.0, loop: q => { const h = Math.abs(golf(q)); return { lijf: { p: [0, .16 * h - .04, 0], r: [.25 * golf(q), 0, .16 * golf(q, .25)], s: [1 + .1 * (1 - h), .86 + .2 * h, 1 + .1 * (1 - h)] }, knoop: [TAU * q, 0, 0] }; }, aanval: { pose: q => sleutels(q, [[0, { lijf: [0, 0, 0] }], [.3, { lijf: { p: [0, -.06, -.12], r: [-.3, 0, 0] }, wa1: [-.6, 0, 0], wa2: [-.5, 0, 0], wa3: [-.5, 0, 0] }, uit], [.5, { lijf: { p: [0, .05, .16], r: [.5, 0, 0] }, wa1: [.7, 0, 0], wa2: [.5, 0, 0], wa3: [.35, 0, 0], wa4: [.2, 0, 0] }, aan], [.7, { lijf: { p: [0, 0, .1], r: [.3, 0, 0] }, wa1: [.4, 0, 0], wa2: [.2, 0, 0], wa3: [-.2, 0, 0] }], [1, { lijf: [0, 0, 0] }]]) } }),
  def('g03', { hoogte: 18, sp: 50, kruin: 1.25, zoom: 1.2, bouw: bouwErwt, cyc: .8, loop: erwtLoop, aanval: { pose: erwtSlag } }),
  def('g04', { hoogte: 20, sp: 56, kruin: 1.77, zoom: 1.5, bouw: bouwMuis, cyc: .68, loop: muisLoop, aanval: { pose: muisPrik, vrij: true, fps: 10 } }),
  def('g05', { hoogte: 30, sp: 30, kruin: 1.78, zoom: 1.12, anker: [.5, .81], bouw: bouwKnecht, cyc: .6, loop: knechtLoop, aanval: { pose: knechtKlauw } }),
  def('g06', { hoogte: 34, sp: 28, kruin: 2.45, zoom: 1.03, bouw: bouwBoer, cyc: .84, loop: boerLoop, aanval: { pose: boerSteek } }),
  def('g07', { hoogte: 32, sp: 27, kruin: 1.89, zoom: 1.35, bouw: bouwRaap, cyc: .6, loop: raapStamp, aanval: { pose: ram('lijf', { ver: .4, kant: 1.15, op: -.05, zak: -.1 }, { stapR: [0, 0, -.12] }, { stapR: [0, 0, .22] }) }, rust: { pose: raapRust, n: 9, raak: 2, fps: 4.1, vrij: true } }),
  def('g08', { hoogte: 38, sp: 26, kruin: 2.21, zoom: 1.2, bouw: bouwStien, cyc: .7, loop: stienLoop, aanval: { pose: stienDraai, vrij: true, fps: 10 } }),
  def('g09', { hoogte: 38, sp: 34, kruin: 2.17, zoom: 1.1, anker: [.5, .82], bouw: bouwHooi, cyc: .92, loop: hooiLoop, aanval: { pose: hooiTik } }),
  def('g10', { hoogte: 42, sp: 74, kruin: 2.38, zoom: 1.1, bouw: bouwHaas, cyc: 1.5, loop: haasLoop, aanval: { pose: haasTrap }, snel: [0, 0, 1.6] }),
  def('g11', { hoogte: 28, sp: 80, kruin: 1.55, zoom: 1.2, bouw: bouwWezel, cyc: 1.25, min: .4, loop: wezelLoop, aanval: { pose: wezelBijt } }),
  def('g12', { hoogte: 46, sp: 17, kruin: 1.95, zoom: 1.2, bouw: bouwSlak, cyc: .7, max: 1.3, loop: slakLoop, aanval: { pose: slakVal, fps: 10 } }),
  def('g13', { hoogte: 44, sp: 24, kruin: 2.21, zoom: 1.11, anker: [.5, .83], bouw: bouwDakpan, cyc: .76, loop: dakLoop, aanval: { pose: dakSlag } }),
  def('g14', { hoogte: 36, sp: 32, kruin: 2.07, zoom: 1.3, bouw: bouwKlaver, cyc: .8, loop: klaverLoop, aanval: { pose: klaverKlap } }),
  def('g15', { hoogte: 34, sp: 38, kruin: 1.94, zoom: 1.35, bouw: bouwHommel, per: .62, loop: hommelLoop, snel: [0, 0, .5] }),
  def('g16', { hoogte: 34, sp: 48, kruin: 2.03, zoom: 1.26, anker: [.5, .79], bouw: bouwKraai, per: .8, loop: kraaiLoop, snel: [0, 0, .4] }),
  def('g17', { hoogte: 36, sp: 42, kruin: 2.31, zoom: 1.08, bouw: bouwVlieger, per: 1.1, loop: vliegLoop, snel: [0, 0, .5], aanval: { pose: vliegGooi(false) }, extra: { pose: vliegGooi(true) } }),
  def('g18', { hoogte: 30, sp: 25, kruin: 1.91, zoom: 1.2, kwaliteit: 70, bouw: bouwThee, cyc: .48, loop: theeLoop, aanval: { pose: theeMep }, extra: { pose: theeSchenk, fps: 9, vrij: true } }),
  def('g19', { hoogte: 36, sp: 29, kruin: 2.7, zoom: .98, bouw: bouwBeller, cyc: .92, loop: belLoop, aanval: { pose: belSlag }, extra: { pose: belLuid, fps: 9, vrij: true } }),
  def('g20', { hoogte: 70, sp: 18, kruin: 2.46, cel: 192, zoom: 1.04, kwaliteit: 55, anker: [.5, .81], bouw: bouwSchelf, cyc: .8, max: 1.35, loop: schelfLoop, aanval: { pose: schelfVal, fps: 9 } }),
  def('g21', { hoogte: 68, sp: 21, kruin: 2.3, cel: 192, zoom: .96, kwaliteit: 60, anker: [.44, .78], bouw: bouwStier, cyc: 1.24, max: 1.3, loop: stierLoop, aanval: { pose: stierSchep, fps: 10 } }),
  def('g22', { hoogte: 84, sp: 16, kruin: 2.95, cel: 192, zoom: .75, kwaliteit: 50, anker: [.42, .7], bouw: bouwBonk, cyc: 1.0, max: 1.5, loop: bonkLoop, aanval: { pose: bonkZwaai, fps: 10 }, extra: { pose: bonkRoep, fps: 9, vrij: true } }),
];
