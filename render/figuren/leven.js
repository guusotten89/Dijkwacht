/* Dijkwacht: alles wat in de landschappen leeft. Eigen ontwerp.
   Geheimen: schaap (en goud), kikker (en prins), kabouter, struik (groen, sneeuw, as), trol, kanon, roeiboot, zeilboot, vis (en vuurvis), kraai, rovershulk.
   Dieren per thema: gras vlinder, konijn, koe, ooievaar; zee meeuw, krab, zeehond; bos hert, uil, eekhoorn; dorp kip, hond, kat, zwaluw; jungle papegaai, aap, kaaiman;
   ijs pinguin, poolvos, ijsbeer; stad duif, ezelkar, grijze kat; vuur salamander, vleermuis, lavakrab.
   Alles heet leven-<naam>. De maat volgt uit E: veldpunten per modeleenheid. Het spel (dijkwacht/leven.js) kiest het beeld en tekent de grondschaduw. */
import { Figuur, THREE, bol, capsule, doos, cilinder, kegel, ring, draai, buis, pers, groep, gloed, slang, stof, leer, metaal, glans, lichtgevend, mat, bolkap, TAU } from '../lib/figuur.js';
import { mens, gezicht, opHoofd } from '../lib/mens.js';
import { sleutels, plus, loopbenen, golf, klem, uit, aan, zacht, stap } from '../lib/animatie.js';
import { oog, oogOp, tand, pluk, langs, stok, hoorn, poot, staart, vleugel, draf, veelpoot, slag, wolkjes } from '../lib/wezen.js';
import { kroon } from '../lib/wezen2.js';
import { strohoed, muts, kinbaard, puntmuts, haardos } from '../lib/uitrusting-troepen.js';
import { langebaard } from '../lib/uitrusting-volken.js';
import { mosplak, graspol, bloem, rots, vlakmat } from '../lib/bond-delen.js';
import { rondmuur, tinten, kist, ton, kogels, loof, bladrank } from '../lib/gebouw.js';
import { PI, NUL, ZIJ, INKT, ogen, vier, galop, vogel, romp, zeil, driezeil, vlekken, willekeur } from '../lib/leven-delen.js';
import PAS from '../lib/leven-pas.js';

const L = (beelden, fps, pose, snel) => ({ beelden, fps, lus: true, pose, snelheid: snel ? [0, 0, snel] : undefined }), X = (beelden, fps, raak, pose) => ({ beelden, fps, raak: raak / beelden, pose });
/** def(id, cel, zoom, E, bouw, anim, o): E = veldpunten per modeleenheid; o.weg = modeleenheden per loopcyclus (geeft pas in het manifest), o.anker, o.k = kwaliteit. */
const METEN = typeof location !== 'undefined' && /meet=1/.test(location.search), ZOOM = globalThis.LEVENZOOM = {};      // meetleven.js meet de figuren klein op en legt zoom en anker vast in lib/leven-pas.js
const def = (id, cel, zoom, E, bouw, anim, o = {}) => { const m = PAS[id]; if (m && !METEN) { zoom = Math.min(m[0] * .955, E / (36 * cel / 128 * .25)); o = { ...o, anker: [m[1], m[2] - .014] }; } if (METEN) { ZOOM[id] = zoom *= .6; o = { ...o, anker: [.5, .7] }; } return def2(id, cel, zoom, E, bouw, anim, o); };
const def2 = (id, cel, zoom, E, bouw, anim, o) => ({ id: 'leven-' + id, cel, zoom, anker: o.anker, schaal: +(E / (36 * cel / 128 * zoom)).toFixed(4), kwaliteit: o.k ?? 78, pas: o.weg ? o.weg * .866 * E : undefined, bouw, anim });
const roze = 0xe9a0a0, wit = stof(0xfffaf0);

/* ================= schaap ================= */
function bouwSchaap(goud) {
  const f = new Figuur(), wol = goud ? metaal(0xffcf3a, { ruw: .38, gloei: .12 }) : stof(0xfbf5e8), wol2 = goud ? metaal(0xf0b020, { ruw: .4, gloei: .1 }) : stof(0xe9e0d0), kop = stof(goud ? 0x6a4420 : 0x4a4048), r = willekeur(5);
  f.bot('lijf', 'wortel', [0, .6, 0]); f.bot('kop', 'lijf', [0, .16, .46], { rust: [.1, -.45, 0] });
  f.hang('lijf', bol(.36, wol, { schaal: [1, .95, 1.3] }));
  for (let i = 0; i < 30; i++) { const y = 1 - 2 * (i + .5) / 30, a = i * 2.4, q = Math.sqrt(1 - y * y); if (y < -.75) continue; f.hang('lijf', bol(.145 + .035 * r(), i % 3 ? wol : wol2, { pos: [Math.cos(a) * q * .34, y * .32 + .02, Math.sin(a) * q * .47] })); }
  f.hang('kop', bol(.19, kop, { pos: [0, -.02, .14], schaal: [.88, .95, 1.3] }), bol(.105, stof(goud ? 0x8a5c30 : 0x665a62), { pos: [0, -.075, .335], schaal: [1, .8, .7] }), ...[0, 1, 2, 3, 4].map(i => bol(.1, wol, { pos: [[0, .17, .06], [.11, .14, .02], [-.11, .14, .02], [.05, .2, -.04], [-.05, .2, -.04]][i] })));
  for (const [, s] of ZIJ) f.hang('kop', bol(.1, kop, { pos: [s * .24, .05, .02], schaal: [1.15, .42, .62], rot: [0, 0, -s * .35] }), oog(.05, { wit: 0xffffff, iris: INKT, pupil: .62, pos: [s * .115, .055, .265], rot: [0, s * .55, 0] }));
  vier(f, { x: .19, y: -.2, zv: .27, za: -.27, boven: .19, onder: .2, dik: [.07, .055, .075], mat: kop, matTeen: stof(0x2c2430) });
  f.hang('lijf', bol(.1, wol, { pos: [0, .08, -.52] }));
  return f.klaar();
}
const schaapAnim = {
  rust: L(6, 5, q => ({ lijf: { p: [0, -.01, 0], r: [.05, 0, 0] }, kop: { p: [0, -.3, .1], r: [.75 + .1 * golf(q * 2), -.05, .05 * golf(q)] } })),
  loop: L(6, 9, q => ({ ...draf(q, { pas: .3, til: .1 }), lijf: { p: [0, .02 * golf(q * 2), 0], r: [.03 * golf(q * 2, .1), 0, .05 * golf(q)] }, kop: [.08 * golf(q * 2, .2), 0, 0] }), 1),
  sprong: X(5, 10, 2, q => { const a = Math.sin(PI * Math.min(1, q * 1.25)); return { lijf: { p: [0, .06 * a, 0], r: [-.25 * Math.cos(q * PI * 1.25) * (q < .8 ? 1 : 0), 0, 0] }, kop: [-.35 * a, 0, .1 * a], stapVL: [.03, .16 * a, .16 * a, -.4 * a], stapVR: [-.03, .13 * a, .2 * a, -.4 * a], stapAL: [.03, .15 * a, -.2 * a, .6 * a], stapAR: [-.03, .13 * a, -.16 * a, .6 * a] }; })
};

/* ================= kikker ================= */
function bouwKikker(prins) {
  const f = new Figuur(), groen = mat(0x62b944, { ruw: .4, spiegel: .5 }), licht = mat(0xa4e06a, { ruw: .4 }), donker = mat(0x3f8a34, { ruw: .45 }), buik = mat(0xf0f3b4, { ruw: .5 });
  f.bot('lijf', 'wortel', [0, .3, 0], { rust: [-.38, 0, 0] }); f.bot('keel', 'lijf', [0, -.05, .24]);
  f.hang('lijf', bol(.32, groen, { schaal: [1.06, .78, 1.2] }), bol(.27, buik, { pos: [0, -.1, .1], schaal: [1, .7, 1.08] }), bol(.2, licht, { pos: [0, .13, .02], schaal: [.9, .55, 1.4] }), ...vlekken(NUL, [.33, .25, .38], [[-2.2, .5, .06], [-1.5, .55, .05], [2.3, .7, .06], [-2.7, .8, .045]], donker));
  f.hang('keel', bol(.17, buik, { schaal: [1.15, .75, .8] }));
  f.hang('lijf', buis([[-.24, .02, .27], [-.12, -.015, .37], [0, -.02, .395], [.12, -.015, .37], [.24, .02, .27]], .017, donker));
  for (const [z, s] of ZIJ) {
    f.hang('lijf', bol(.135, groen, { pos: [s * .19, .21, .2] }));
    oogOp(f, 'lijf', [s * .2, .245, .235], .115, [s * .55 - .25, .15, 1], { wit: 0xfff6c8, iris: INKT, pupil: .6 });
    f.bot('dij' + z, 'lijf', [s * .27, -.06, -.2], { rust: [.38, 0, 0] }); f.bot('kuit' + z, 'dij' + z, [s * .08, 0, .22]);
    f.hang('dij' + z, stok([0, 0, 0], [s * .08, 0, .22], .115, groen), bol(.13, groen)); f.hang('kuit' + z, stok([0, 0, 0], [s * .06, -.17, -.2], .06, groen), ...[-.5, 0, .5].map(h => stok([s * .06, -.18, -.2], [s * .06 + Math.sin(h + s * .3) * .2, -.2, -.2 + Math.cos(h) * .22], .035, licht)));
    f.bot('voor' + z, 'lijf', [s * .2, -.12, .16], { rust: [.38, 0, 0] }); f.hang('voor' + z, stok([0, 0, 0], [s * .07, -.13, .06], .055, groen), ...[-.6, 0, .6].map(h => stok([s * .07, -.14, .06], [s * .07 + Math.sin(h) * .12, -.155, .06 + Math.cos(h) * .12], .03, licht)));
  }
  if (prins) f.hang('lijf', groep({ pos: [0, .27, .04], rot: [.3, 0, 0] }, kroon({ straal: .15, punten: 5, hoog: .2, steen: 0xff4a5a })));
  return f.klaar();
}
const kikkerAnim = {
  rust: L(6, 6, q => ({ keel: { s: 1 + .28 * Math.max(0, golf(q * 2)) }, lijf: { p: [0, .008 * golf(q), 0] } })),
  sprong: X(5, 9, 2, q => { const a = Math.sin(PI * Math.min(1, q * 1.2)); return { lijf: [-.15 + .5 * q, 0, 0], dijL: [1.9 * a, 0, 0], dijR: [1.9 * a, 0, 0], kuitL: [-1.6 * a, 0, 0], kuitR: [-1.6 * a, 0, 0], voorL: [-.9 * a, 0, 0], voorR: [-.9 * a, 0, 0] }; })
};

/* ================= kabouter en zijn struik ================= */
function bouwKabouter() {
  const f = mens({ maat: { kop: .44, heup: .5, boven: .24, onder: .22 }, kleur: { lijf: 0x2f6fd6, mouw: 0x2f6fd6, broek: 0x6a4a30, laars: 0x4a3020, huid: 0xf6c9a0 } });
  gezicht(f, { wenkbrauw: 0xf4f0ea, neus: false, oogmaat: 1.25, blos: 0xf09a84, hoogte: .02 });
  f.hang('hoofd', bol(.115, stof(0xf0a078), { pos: opHoofd(f, 0, -.12, 1.08) }));
  langebaard(f, 0xfffdf6, { lengte: .5, breed: 1.05, streep: 0xe6e2da });
  puntmuts(f, { kleur: 0xd8382c, band: 0xf6ead0, lengtes: [.3, .26, .2, .14], stralen: [.42, .32, .2, .11, .04] });
  f.hang('romp', ring(.3, .045, leer(0x5a3820), { pos: [0, .1, 0], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] }));
  return f.klaar();
}
const kabouterAnim = {
  rust: L(8, 7, q => { const z = Math.sin(TAU * q * 2); return { romp: [.02, -.15, .05 * golf(q)], hoofd: [.05, -.25, .1 * golf(q)], armL: [2.2, .95 + .35 * z, 0], elleboogL: .35 - .2 * z, armR: [.5, .3, 0], elleboogR: 1.1 }; }),
  schrik: X(5, 10, 2, q => ({ romp: { p: [0, .12 * Math.sin(PI * Math.min(1, q * 1.2)), 0] }, hoofd: [-.2, -.25, 0], armR: [2.7, .5, 0], armL: [2.7, .5, 0], elleboogR: .3, elleboogL: .3 }))
};
function bouwStruik(soort) {
  const f = new Figuur(), S = { groen: [[0x2f7a34, 0x4fa53c, 0x86cc50], [0xff8fb0, 0xffe27a]], sneeuw: [[0x2f6a5a, 0x3d8070, 0x5a9c88], null], as: [[0x4a3a40, 0x5e4a4a, 0x7a5a50], [0xff7a2a, 0xffb03a]] }[soort];
  const KL = S[0].map(k => stof(k)); f.bot('kroon', 'wortel', [0, 0, 0]);
  const maak = (x, y, z, r, zaad) => f.hang('kroon', groep({ pos: [x, y, z] }, loof(r, r * .85, r, { n: 46, blad: r * .42, kleuren: KL, zaad })));
  maak(-.5, .34, .05, .42, 3); maak(.5, .36, .02, .44, 5); maak(0, .46, .1, .5, 7); maak(-.1, .26, .42, .36, 9);
  if (S[1]) for (const [x, y, z, i] of [[-.62, .56, .36, 0], [-.2, .78, .42, 1], [.35, .7, .36, 0], [-.35, .3, .7, 1], [.2, .42, .62, 0], [.7, .5, .3, 1]]) f.hang('kroon', bol(.075, soort === 'as' ? lichtgevend(S[1][i], .9) : stof(S[1][i]), { pos: [x, y, z] }));
  if (soort === 'sneeuw') f.hang('kroon', ...[[-.5, .66, .08, .3], [.5, .7, .04, .32], [0, .88, .1, .36], [-.12, .5, .52, .22]].map(([x, y, z, r]) => bol(r, stof(0xf6fbff), { pos: [x, y, z], schaal: [1.1, .42, 1] })));
  return f.klaar();
}
const struikAnim = { rust: L(1, 1, () => ({})), schud: X(5, 14, 1, q => ({ kroon: { r: [0, 0, .1 * Math.sin(q * TAU * 1.6) * (1 - q)], s: [1 + .05 * Math.sin(q * TAU * 2) * (1 - q), 1 - .06 * Math.sin(q * TAU * 2) * (1 - q), 1] } })) };

/* ================= slapende trol ================= */
function bouwTrol() {
  const huid = stof(0x9dbf88), donker = stof(0x62845a), buik = stof(0xdbe2b4), P = { heup: .5, spoor: .34, boven: .26, onder: .24, enkel: .1, romp: .95, schouder: .62, schouderH: .76, arm: .42, pols: .42, kop: .4 };
  const f = mens({ maat: P, zonder: ['romp', 'bekken', 'armen', 'handen', 'benen', 'voeten', 'hoofd'] });
  f.bot('buik', 'romp', [0, .34, .08]);
  f.hang('buik', bol(.56, huid, { pos: [0, 0, -.06], schaal: [1.12, 1, .95] }), bol(.46, buik, { pos: [0, -.04, .16], schaal: [1, .95, .8] }), bol(.03, donker, { pos: [0, -.1, .53] }));
  f.hang('romp', bol(.46, huid, { pos: [0, .72, -.02], schaal: [1.3, .72, .85] }), ...vlekken([0, .72, -.02], [.6, .33, .39], [[-1.2, .6, .1], [1.3, .7, .1], [-2, .5, .12]], donker), groep({ pos: [-.38, .98, -.06], rot: [0, 0, .35] }, mosplak(.5, .42, { zaad: 4, n: 9 }), bloem(.07, { kleur: 0xffffff, pos: [.05, .08, .1], steel: .08 })), groep({ pos: [.42, .98, -.05], rot: [0, 0, -.35] }, mosplak(.4, .36, { zaad: 8 })));
  f.hang('heup', bol(.4, leer(0x7a5636), { pos: [0, .02, 0], schaal: [1.15, .72, 1] }));
  for (const [z, s] of ZIJ) {
    f.hang('arm' + z, capsule(.17, P.arm, huid, { pos: [0, -P.arm / 2, 0] }), bol(.21, huid)); f.hang('elleboog' + z, capsule(.18, P.pols - .1, huid, { pos: [0, -P.pols / 2, 0] }), ring(.19, .035, leer(0x6b4526), { pos: [0, -.3, 0], rot: [PI / 2, 0, 0] }));
    f.hang('hand' + z, bol(.21, huid, { pos: [0, -.08, 0], schaal: [.9, .85, 1.1] }), ...[-.1, .02, .13].map(x => capsule(.062, .08, huid, { pos: [x * .9, -.17, .13] })));
    f.hang('been' + z, capsule(.2, P.boven, leer(0x7a5636), { pos: [0, -P.boven / 2, 0] })); f.hang('knie' + z, capsule(.17, P.onder, huid, { pos: [0, -P.onder / 2, 0] }));
    f.hang('voet' + z, bol(.22, huid, { pos: [0, -.02, .1], schaal: [.95, .55, 1.35] }), ...[-.11, 0, .11].map(x => bol(.07, donker, { pos: [x, -.03, .36] })));
  }
  const c = f.kop.c;
  f.hang('hoofd', bol(.4, huid, { pos: c, schaal: [1.08, .88, .98] }), bol(.27, huid, { pos: [0, c[1] - .17, .16], schaal: [1.35, .75, 1] }), bol(.15, stof(0x9bbd84), { pos: [0, c[1] - .02, .42], schaal: [1.05, .95, 1] }), bol(.03, donker, { pos: [-.07, c[1] - .09, .52] }), bol(.03, donker, { pos: [.05, c[1] - .09, .53] }),
    buis([[-.2, c[1] - .25, .34], [0, c[1] - .28, .43], [.2, c[1] - .25, .34]], .022, donker), tand(.045, .14, { pos: [-.12, c[1] - .2, .42], naar: [0, 1, .1] }), tand(.045, .14, { pos: [.12, c[1] - .2, .42], naar: [0, 1, .1] }), doos(.42, .08, .1, stof(0x46603e), { rond: .035, pos: [0, c[1] + .15, .36], rot: [.1, 0, 0] }));
  const open = [], dicht = [];
  for (const [, s] of ZIJ) {
    f.hang('hoofd', langs(kegel(.12, .34, huid, { pos: [s * .5, c[1] + .06, -.02], schaal: [1, 1, .5] }), [s, .35, -.25]));
    const o = oog(.075, { wit: 0xfff0b0, iris: 0xa03018, pupil: .5, pos: [s * .16, c[1] + .06, .36], rot: [0, s * .25, 0] }), d = capsule(.022, .1, donker, { pos: [s * .16, c[1] + .055, .385], rot: [0, 0, PI / 2 + s * .18] }); f.hang('hoofd', o, d); open.push(o); dicht.push(d);
  }
  f.regelaar('wakker', 0, w => { for (const o of open) o.visible = w > .5; for (const d of dicht) d.visible = w <= .5; });
  puntmuts(f, { kleur: 0x7a4fc0, band: 0xf0e6cc, bal: .1, balmat: wit, lengtes: [.22, .2, .18, .14], stralen: [.33, .25, .18, .11, .05], rust: [-.55, 0, -.1] });
  f.g.hoed.position.y += .1; f.g.hoed.position.z -= .1; f.info.hoed.rustP.copy(f.g.hoed.position); f.g.hoed.children.forEach(k => { if (k.isMesh) k.scale.multiplyScalar(.82); });
  return f.klaar();
}
const TZIT = { heup: { p: [0, -.24, -.1], r: [-.12, 0, 0] }, stapL: [.06, 0, .38, -.75], stapR: [-.06, 0, .38, -.75], armL: [.35, .22, 0], armR: [.35, .22, 0], elleboogL: .75, elleboogR: .75, romp: [.1, 0, 0], hoofd: [.22, -.4, .16], buik: { s: 1 } };
const TSTA = { heup: { p: [0, -.02, 0], r: NUL }, stapL: [.05, 0, 0, 0], stapR: [-.05, 0, 0, 0], buik: { s: 1 } };
const trolAnim = {
  slaap: L(8, 5, q => { const a = .5 + .5 * golf(q); return plus(TZIT, { buik: { s: 1 + .07 * a }, romp: [-.05 * a, 0, 0], hoofd: [.06 * a, 0, 0], armL: [0, .06 * a, 0], armR: [0, .06 * a, 0] }); }),
  stamp: X(8, 9, 4, q => ({ ...sleutels(q, [[0, TZIT], [.25, { ...TSTA, heup: { p: [0, .1, 0], r: [-.1, 0, 0] }, stapR: [-.1, .3, .2, 0], armL: [2.7, .3, 0], armR: [2.7, .3, 0], elleboogL: .5, elleboogR: .5, romp: [-.25, 0, 0], hoofd: [-.2, -.35, 0] }, uit], [.5, { ...TSTA, heup: { p: [0, -.2, .08], r: [.35, 0, 0] }, stapL: [.1, 0, -.1, 0], stapR: [-.1, 0, .2, 0], armL: [.75, .3, 0], armR: [.75, .3, 0], elleboogL: .15, elleboogR: .15, romp: [.5, 0, 0], hoofd: [-.55, -.3, 0] }, aan], [.72, { ...TSTA, heup: { p: [0, -.16, .05], r: [.3, 0, 0] }, stapL: [.1, 0, -.1, 0], stapR: [-.1, 0, .2, 0], armL: [.7, .35, 0], armR: [.7, .35, 0], elleboogL: .3, elleboogR: .3, romp: [.4, 0, 0], hoofd: [-.5, -.3, 0] }], [1, TZIT]]), wakker: q > .1 && q < .9 ? 1 : 0 })),
  moe: L(4, 4, q => plus({ ...TZIT, hoofd: [.12, -.4, 0] }, { buik: { s: 1 + .1 * (.5 + .5 * golf(q)) }, hoofd: [.06 * golf(q), 0, 0], romp: [-.05 * golf(q), 0, 0], wakker: 1 }))
};

/* ================= fortkanon ================= */
function bouwKanon() {
  const f = new Figuur(), st = tinten(0xb9b0a2, 5, .12), hout = leer(0x9a673a, { ruw: .75 }), houtD = leer(0x6a4428, { ruw: .8 }), ijzer = metaal(0x4a5266, { ruw: .4 }), goud = metaal(0xf5c236, { ruw: .34 });
  f.hang('wortel', rondmuur({ y: 0, h: .42, R0: 1.12, R1: 1.04, rij: .21, kleuren: st, zaad: 6 }), cilinder(1.0, 1.0, .06, stof(0x9a9080), { pos: [0, .4, 0] }));
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2; if (Math.abs(Math.sin(a - PI / 2)) > .96 && Math.cos(a - PI / 2) > -.5 && false) continue; f.hang('wortel', groep({ pos: [Math.sin(a) * .98, .5, Math.cos(a) * .98], rot: [0, a, 0] }, doos(.4, .24, .2, st[i % 5], { rond: .04 }))); }
  f.bot('wagen', 'wortel', [0, .44, 0]); f.bot('loop', 'wagen', [0, .46, .05], { rust: [-.42, 0, 0] });
  for (const [, s] of ZIJ) { f.hang('wagen', pers([[-.62, .06], [.3, .34], [.46, .3], [.46, .12], [-.6, -.06]], .1, hout, { rot: [0, -PI / 2, 0], pos: [s * .24, .12, 0] }));
    f.hang('wagen', groep({ pos: [s * .38, .26, .1], rot: [0, PI / 2, 0] }, ring(.25, .055, houtD), ring(.27, .03, ijzer), cilinder(.075, .075, .14, goud, { rot: [PI / 2, 0, 0] }), ...[0, 1, 2].map(i => doos(.46, .05, .05, hout, { rot: [0, 0, i * PI / 3] })))); }
  f.hang('loop', groep({ rot: [PI / 2, 0, 0], pos: [0, 0, -.45] }, draai([[.05, -.12], [.1, -.06], [.21, 0], [.235, .2], [.2, .7], [.175, 1.02], [.22, 1.08], [.235, 1.16], [.215, 1.22], [.13, 1.22], [.12, 1.0]], ijzer, { stappen: 40 }), bol(.075, goud, { pos: [0, -.17, 0] }), ...[[.02, .222], [.32, .24], [.78, .205], [1.1, .232]].map(([y, R]) => ring(R, .032, goud, { pos: [0, y, 0], rot: [PI / 2, 0, 0] })), cilinder(.115, .115, .02, mat(0x14131c), { pos: [0, 1.19, 0] })));
  f.hang('wortel', kogels(2, .12, metaal(0x3a4254, { ruw: .4 }), { pos: [-.62, .44, -.5] }));
  const g = gloed(0xffb03a, 1.5, 0, { kern: .5, stralen: 5 }); g.position.set(0, 0, .95); f.hang('loop', g); f.regelaar('flits', 0, w => { g.visible = w > .01; g.material.uniforms.sterkte.value = w; g.scale.setScalar(.6 + w * 1.2); });
  wolkjes(f, 'rook', 0xf0e8dc, { bot: 'loop', plek: [0, .1, 1.05], maat: .7, hoog: .5, spreid: .3, sterkte: .85, n: 6 });
  return f.klaar();
}
const kanonAnim = { rust: L(1, 1, () => ({})), schot: X(7, 11, 1, q => { const t = Math.max(0, (q - .1) / .9), k = q < .1 ? 0 : Math.exp(-t * 4) * Math.min(1, t * 12 + .5); return { wagen: { p: [0, .02 * k, -.22 * k], r: [-.08 * k, 0, 0] }, loop: [-.1 * k, 0, 0], flits: q > .1 && q < .32 ? 1 : q < .5 && q > .1 ? .35 : 0, rook: klem((q - .14) * 1.15) }; }) };

/* ================= boten ================= */
/* richting: de hele boot draait om zijn as. zij = vaart naar rechts, voor = naar de kijker toe, achter = van de kijker af */
const KOERS = { zij: .2, voor: -.72, achter: 1.5 };
function schipper(o) {
  const f = mens({ maat: { heup: .52 + o.vloer, boven: .26, onder: .24, enkel: .05 + o.vloer, kop: .4 }, kleur: { lijf: o.lijf, mouw: o.lijf, broek: 0x5a4a3a, laars: 0x4a3424 } });
  gezicht(f, { wenkbrauw: o.haar, oogmaat: 1.1 }); haardos(f, o.haar, { pony: false }); return f;
}
function bouwRoeiboot() {
  const f = schipper({ vloer: .22, lijf: 0x4b9a48, haar: 0x8a5a30 }); strohoed(f, {}); kinbaard(f, 0x8a5a30, { lengte: .2 });
  const verzet = -.55; for (const n of ['heup']) { f.g[n].position.z += verzet; f.info[n].rustP.z += verzet; } for (const z of 'LR') f.iks['stap' + z].rustplek[2] += verzet;
  const r = romp({ L: 3, B: 1.25, H: .5, boeg: .3, hek: .16, kleur: 0xa8713c, rand: 0xe0b070, vloerH: .24 });
  f.hang('wortel', r, doos(.95, .06, .24, leer(0xc99a5c), { pos: [0, .46, .15] }));
  f.hang('wortel', groep({ pos: [0, .28, .68], rot: [0, .3, 0] }, kist(.52, .32, .38, { kleur: 0xc4823a, band: metaal(0xf5c236, { ruw: .35 }) }), doos(.12, .13, .06, metaal(0xf5c236), { pos: [0, .24, .2], rond: .02 })));
  f.hang('wortel', stok([.42, .5, 1.0], [.42, .95, 1.02], .03, leer(0x6b4526)), groep({ pos: [.42, .98, 1.02] }, doos(.13, .16, .13, lichtgevend(0xffd27a, 1), { rond: .03 }), kegel(.12, .1, metaal(0x4a5266), { pos: [0, .12, 0], zijden: 8 })));
  f.bot('boom', 'wortel', [-.62, .9, -.35]); f.hang('boom', stok([0, -1.0, 0], [0, 1.15, 0], .042, leer(0xc99a5c)), bol(.055, leer(0x6b4526), { pos: [0, 1.16, 0] }));
  return f.klaar();
}
const boot = (pose, dob = .03) => k => q => { const p = pose(q); return { ...p, wortel: { r: [.025 * golf(q, .2), KOERS[k], .035 * golf(q)], p: [0, dob * golf(q, .3), 0] } }; };
const punter = boot(q => { const a = Math.sin(TAU * q); return { boom: { r: [-.28 * a - .12, 0, .06], p: [0, .12 * Math.cos(TAU * q), .1 * a] }, grijpR: { doel: [.02, .28, 0], in: 'boom' }, grijpL: { doel: [.03, -.02, 0], in: 'boom' }, romp: [.1 + .1 * a, -.25, 0], hoofd: [0, -.05, 0] }; });
function bouwZeilboot() {
  const f = schipper({ vloer: .3, lijf: 0x2f6fd6, haar: 0xe8e4da }); muts(f, { kleur: 0xcf4034, rand: 0xf6ead0, pluis: 0xf6ead0 }); kinbaard(f, 0xf4f0e6, { lengte: .28 });
  const verzet = -.95; f.g.heup.position.z += verzet; f.info.heup.rustP.z += verzet; for (const z of 'LR') f.iks['stap' + z].rustplek[2] += verzet;
  f.hang('wortel', romp({ L: 3.9, B: 1.5, H: .62, boeg: .42, hek: .24, kleur: 0x3f6f9c, rand: 0xf2e2bc, gang: 0xf2e2bc, gangen: [1.05], vloerH: .32 }));
  f.hang('wortel', groep({ pos: [-.1, .34, 1.0], rot: [0, .5, 0] }, kist(.54, .34, .4, { kleur: 0xc4823a, band: metaal(0xf5c236, { ruw: .35 }) })), ton(.75, { pos: [.35, .32, .7] }));
  f.hang('wortel', cilinder(.045, .065, 3.2, leer(0x8a5a33), { pos: [0, 1.9, .35] }));
  f.bot('giek', 'wortel', [0, 0, .35], { rust: [0, -.38, 0] });
  f.hang('giek', driezeil([0, 3.25, -.06], [0, .95, -.06], [0, 1.05, -1.7], 0xfff6e2, .3), stok([0, .92, -.02], [0, 1.02, -1.75], .04, leer(0x8a5a33)));
  f.hang('giek', driezeil([-.01, 2.35, -.07], [-.01, 1.85, -.07], [-.01, 1.88, -.86], 0xff8c1c, .3));
  f.hang('wortel', driezeil([0, 2.9, .5], [0, 1.0, .62], [0, .95, 1.75], 0xf3e6c4, .22));
  f.bot('wimpel', 'wortel', [0, 3.42, .35]); f.hang('wimpel', pers([[0, .12], [.62, 0], [0, -.12]], .03, stof(0xcf4034), { rot: [0, PI / 2, 0] }));
  return f.klaar();
}
const zeilt = boot(q => ({ giek: [0, .05 * golf(q), 0], wimpel: [0, .2 * golf(q * 2), .06 * golf(q * 2, .2)], armR: [.9, .2, 0], elleboogR: .5, armL: [.4, .15, 0], elleboogL: .6, hoofd: [0, -.2 + .1 * golf(q), 0] }));
function bouwHulk() {
  const f = new Figuur(), hout = 0x6b4128, rood = 0xb5322a, goud = metaal(0xe8b23a, { ruw: .36 }), ijzer = metaal(0x5a6276, { ruw: .4 }), donker = leer(0x40281c);
  const r = romp({ L: 4.9, B: 1.75, H: .8, boeg: 1.0, hek: .8, spits: 2.3, kleur: hout, rand: 0xc98f4a, randdik: .07, gang: 0x3c2417, gangen: [1.1, .85, .6], vloerH: .45, overhang: .3 }); f.hang('wortel', r);
  for (const [z, s] of [['L', 1], ['R', -1]]) for (let i = 0; i < 6; i++) { const t = -.62 + i * .235, p = r.rand(t), kl = [rood, 0xe8c070, 0x3a4a66][(i + (s > 0 ? 1 : 0)) % 3]; f.hang('wortel', groep({ pos: [s * (p[0] * .97 + .05), p[1] - .08, p[2]], rot: [0, s * PI / 2, 0] }, cilinder(.24, .24, .06, stof(kl), { rot: [PI / 2, 0, 0], zijden: 20 }), ring(.235, .035, ijzer), bol(.075, goud, { pos: [0, 0, .04], schaal: [1, 1, .7] }))); }
  // boegbeeld: een grimmige snoekenkop
  const b = [0, 1.66, 2.38]; f.hang('wortel', hoorn([[0, 1.1, 2.15], [0, 1.6, 2.32], [0, 1.95, 2.3]], [.17, .15, .13], donker), groep({ pos: [0, 2.02, 2.3], rot: [.1, 0, 0] }, bol(.24, donker, { schaal: [.9, .85, 1.1] }), langs(kegel(.18, .55, donker, { pos: [0, -.04, .34] }), [0, -.08, 1]), langs(kegel(.12, .4, donker, { pos: [0, -.19, .22] }), [0, -.35, 1]), ...[1, -1].flatMap(s => [bol(.07, lichtgevend(0xffb03a, 1), { pos: [s * .15, .08, .16] }), langs(kegel(.07, .36, goud, { pos: [s * .15, .22, -.14] }), [s * .3, .7, -.8]), tand(.035, .12, { pos: [s * .06, -.1, .42] })])));
  f.hang('wortel', hoorn([[0, .95, -2.1], [0, 1.5, -2.32], [0, 1.95, -2.15], [0, 1.98, -1.92]], [.15, .13, .09, .05], donker));
  f.hang('wortel', cilinder(.07, .1, 3.3, leer(0x7a5230), { pos: [0, 2.05, .1] }), ring(.13, .05, goud, { pos: [0, 3.3, .1], rot: [PI / 2, 0, 0] }), bol(.12, goud, { pos: [0, 3.74, .1] }));
  f.bot('ra', 'wortel', [0, 3.36, .16]); f.bot('doek', 'ra', [0, -.03, .06]);
  f.hang('ra', stok([-1.35, 0, 0], [1.35, 0, 0], .06, leer(0x7a5230)), bol(.08, goud, { pos: [-1.38, 0, 0] }), bol(.08, goud, { pos: [1.38, 0, 0] }));
  const zl = zeil(2.5, 1.85, { strepen: [rood, 0xf0dcb0], banen: 7, bol: .42 }); f.hang('doek', zl);
  const E = zl.punt(.5, .46); f.hang('doek', groep({ pos: [E[0], E[1], E[2] + .02], rot: [.08, 0, 0] }, cilinder(.44, .44, .04, stof(0x2a2230), { rot: [PI / 2, 0, 0], zijden: 26 }), ...[-.5, 0, .5].map(h => groep({ rot: [0, 0, -h], pos: [Math.sin(h) * .05, -.02, .03] }, pers([[-.06, -.26], [.06, -.26], [0, .32]], .03, lichtgevend(0xffa53a, .5)))))) ;
  f.hang('wortel', ...[[1, -1], [-1, -1], [1, 1], [-1, 1]].map(([x, z]) => stok([x * .72, .95, z * 1.3], [x * .08, 3.3, .1], .018, stof(0x3a2c22), { schaduw: false })));
  // bemanning: helmen boven het boord
  for (const [x, z, k] of [[-.32, -1.15, 0], [.3, -.75, 1], [-.3, .95, 1], [.28, 1.25, 0]]) f.hang('wortel', groep({ pos: [x, .92, z] }, capsule(.2, .3, stof([0x7a3a30, 0x4a5a3a][k])), bol(.25, stof(0xc9a07a), { pos: [0, .4, .03] }), bolkap(.275, ijzer, { pos: [0, .43, 0], hoek: 1.45 }), ...[1, -1].map(s => hoorn([[s * .22, .52, 0], [s * .36, .6, 0], [s * .4, .76, 0]], [.06, .045, .01], stof(0xf0e6cc))), bol(.035, mat(INKT), { pos: [.09, .4, .25] }), bol(.035, mat(INKT), { pos: [-.09, .4, .25] })));
  f.bot('vlag', 'wortel', [0, 3.62, .1]); f.hang('vlag', pers([[0, .16], [.8, .1], [.6, 0], [.8, -.1], [0, -.16]], .035, stof(0x2a2230), { rot: [0, PI / 2, 0] }));
  return f.klaar();
}
const hulkt = k => q => ({ ...hulk0(k)(q), ra: [0, { zij: -.85, voor: 0, achter: .1 }[k], 0] });
const hulk0 = boot(q => ({ doek: { s: [1, 1, 1 + .14 * golf(q)] }, vlag: [0, .25 * golf(q), .06 * golf(q, .2)] }), .035);

/* ================= vissen ================= */
function bouwVis(vuur) {
  const f = new Figuur(), a = mat(vuur ? 0xff6a1a : 0xff9a3a, { ruw: .3, spiegel: .6, gloei: vuur ? .35 : 0 }), b = mat(vuur ? 0xffd24a : 0xfff0c8, { ruw: .35, gloei: vuur ? .4 : 0 }), v = mat(vuur ? 0x5a2020 : 0xe85a2a, { ruw: .45 });
  f.bot('lijf', 'wortel', [0, .5, 0]); f.bot('achter', 'lijf', [0, 0, -.2]); f.bot('vin', 'achter', [0, 0, -.36]);
  f.hang('lijf', bol(.27, a, { pos: [0, 0, .12], schaal: [.72, 1, 1.35] }), bol(.22, b, { pos: [0, -.09, .14], schaal: [.75, .85, 1.35] }), pers([[-.24, 0], [.2, 0], [-.05, .3, .12, .26], [-.26, .16]], .05, v, { rot: [0, -PI / 2, 0], pos: [0, .2, .02] }), bol(.05, v, { pos: [0, -.02, .5], schaal: [1, .7, .5] }));
  f.hang('achter', langs(kegel(.23, .5, a, { pos: [0, 0, -.14], schaal: [1, 1, .72] }), [0, 0, -1])); f.hang('vin', pers([[.08, .03], [-.3, .3, -.1, .24], [-.2, 0], [-.3, -.3], [.08, -.03, -.1, -.24]], .05, v, { rot: [0, -PI / 2, 0] }));
  ogen(f, 'lijf', .075, [.15, .07, .3], 1.1, { wit: 0xffffff, pupil: .6 }); for (const [, s] of ZIJ) f.hang('lijf', bol(.13, v, { pos: [s * .2, -.05, .02], schaal: [.2, .55, 1], rot: [.5, -s * .5, 0] }));
  return f.klaar();
}
const visAnim = { rust: X(7, 7.5, 3, q => ({ wortel: { r: [-1.0 + 2.3 * q, 0, .1 * golf(q * 2)] }, achter: [0, .4 * golf(q * 2.2), 0], vin: [0, .5 * golf(q * 2.2, -.12), 0] })) };

/* ================= vogels ================= */
const vlucht = (o = {}) => q => { const s = slag(q, { midden: .28, uitslag: .75, vouw: .45, knik: .05, veeg: .15, ...o }); return { ...s, vlucht: 1, stapL: false, stapR: false, wortel: { p: [0, .06 * Math.sin(TAU * (q - .12)), 0], r: [0, -(o.keer ?? .25), 0] }, lijf: [(o.plat ?? .35) + .05 * Math.cos(TAU * q), 0, 0], kop: [-(o.plat ?? .35), 0, 0] }; };
const pik = (o = {}) => q => { const a = Math.max(0, Math.sin(TAU * q * (o.n ?? 1))) ** .6 * (q < .5 || o.n ? 1 : 0); return { lijf: [(o.buig ?? .6) * a, 0, 0], kop: { r: [(o.knik ?? .4) * a, (1 - a) * .25 * Math.sin(TAU * q), 0] }, waaier: [.1 * golf(q * 2), 0, 0] }; };
const stapt = (o = {}) => q => ({ stapR: stap(q, { pas: o.pas, til: o.til ?? .1 }), stapL: stap(q + .5, { pas: o.pas, til: o.til ?? .1 }), lijf: { p: [0, .015 * golf(q * 2), 0], r: [0, 0, .06 * golf(q)] }, kop: { p: [0, 0, (o.knik ?? .06) * golf(q * 2)] } });
const kijkt = (q, m = .5) => m * (q < .35 ? 0 : q < .6 ? -1 : q < .85 ? 1 : 0);
const rustvogel = q => ({ kop: [.06 * golf(q), kijkt(q, .55), 0], waaier: [.12 * golf(q * 2), 0, 0], lijf: { p: [0, .01 * golf(q), 0] } });
const bouwKraai = () => vogel({ h: .42, r: .25, lang: 1.4, kantel: .5, kopP: [.2, .3], kop: .21, snavel: { l: .24, r: .08, kleur: 0xf0b040 }, kleur: { lijf: 0x46466a, buik: 0x5a5a80, kop: 0x46466a, vleugel: 0x2c2c42, dek: 0x4c4c6c, punt: 0x20202f, poot: 0x6a6a7a }, been: [.12, .12, .028], staart: { l: .34, kleur: 0x2c2c42 }, oog: .055, opsmuk: f => ZIJ.forEach(([, s]) => f.hang('kop', bol(.066, stof(0xffe08a), { pos: [s * .128, .04, .115], schaal: [.75, 1, .85] }))), vleugel: { arm: .34, hand: .36, koorde: .36 } });
const bouwMeeuw = () => vogel({ h: .44, r: .24, lang: 1.5, kantel: .35, kopP: [.2, .28], kop: .19, snavel: { l: .22, r: .065, kleur: 0xffb02a }, kleur: { lijf: 0xffffff, buik: 0xffffff, kop: 0xffffff, vleugel: 0xa9b8cc, dek: 0xc4d0de, punt: 0x3a4258, poot: 0xff9a2a }, been: [.13, .13, .03], staart: { l: .28, kleur: 0xffffff }, vleugel: { arm: .46, hand: .56, koorde: .36 } });
const bouwDuif = () => vogel({ h: .36, r: .25, lang: 1.4, kantel: .3, kopP: [.24, .26], kop: .16, nek: .13, hals: 0x4aa08a, snavel: { l: .13, r: .05, kleur: 0x5a5a68 }, kleur: { lijf: 0x9aa8c4, buik: 0xb8c2d8, kop: 0x7f8cb0, vleugel: 0x8896b6, dek: 0xaab6d0, punt: 0x4a5270, poot: 0xe8707a }, been: [.1, .1, .03], staart: { l: .32, kleur: 0x6a769a } });
const bouwKip = () => vogel({ h: .44, r: .28, lang: 1.15, kantel: .3, kopP: [.3, .24], kop: .16, nek: .15, snavel: { l: .13, r: .055, kleur: 0xffb02a }, kleur: { lijf: 0xc8713a, buik: 0xe09a58, kop: 0xc8713a, vleugel: 0xa8552a, dek: 0xd8874a, punt: 0x7a3a20, poot: 0xf5b43a }, been: [.14, .14, .034], staart: { l: .3, b: .1, n: 5, spreid: .16, kleur: 0x6a3424 },
  opsmuk: f => { const rood = stof(0xe03a30); f.g.waaier.rotation.x = .9; f.info.waaier.rustQ.copy(f.g.waaier.quaternion); f.hang('kop', ...[[.17, .06, .065], [.19, -.03, .07], [.15, -.11, .055]].map(([y, z, r]) => bol(r, rood, { pos: [0, y, z], schaal: [.5, 1.1, 1] })), bol(.05, rood, { pos: [0, -.14, .14], schaal: [.8, 1.4, .8] })); } });
const bouwPapegaai = () => vogel({ h: .4, r: .22, lang: 1.4, kantel: .85, kopP: [.12, .32], kop: .2, blik: .35, snavel: { l: .22, r: .1, kleur: 0x33303c, krom: true }, kleur: { lijf: 0xe23a2c, buik: 0xe8503a, kop: 0xe23a2c, vleugel: 0x2f6fd6, dek: 0xffc42e, punt: 0x1f4aa0, poot: 0x6a6470 }, been: [.1, .08, .034], staart: { l: .62, b: .06, spreid: .1, kleur: 0xd02c24 }, vleugel: { arm: .38, hand: .42, koorde: .4 }, opsmuk: f => ZIJ.forEach(([, s]) => f.hang('kop', bol(.1, stof(0xfff6ea), { pos: [s * .115, .02, .1], schaal: [.75, 1, .85] }))) });
const bouwZwaluw = () => vogel({ h: .4, r: .17, lang: 1.9, kantel: .1, kopP: [.05, .3], kop: .15, snavel: { l: .1, r: .045, kleur: 0x3a3a48 }, kleur: { lijf: 0x2f4a8c, buik: 0xfff0dc, kop: 0x2f4a8c, vleugel: 0x263a70, dek: 0x3f62b0, punt: 0x1c2a52, poot: 0x3a3a48 }, staart: { l: .5, b: .045, n: 2, spreid: .5, vork: true, kleur: 0x263a70 }, vleugel: { arm: .3, hand: .62, koorde: .24 }, opsmuk: f => f.hang('kop', bol(.09, stof(0xd8502e), { pos: [0, -.06, .1] })) });
const bouwOoievaar = () => vogel({ h: .92, r: .27, lang: 1.45, kantel: .22, kopP: [.62, .34], kop: .15, nek: .085, blik: .4, snavel: { l: .52, r: .065, kleur: 0xf0482a }, kleur: { lijf: 0xffffff, buik: 0xffffff, kop: 0xffffff, vleugel: 0x2e3040, dek: 0xffffff, punt: 0x22222e, poot: 0xf0482a }, been: [.38, .4, .034], staart: { l: .22, kleur: 0xffffff }, oog: .05, vleugel: { arm: .55, hand: .6, koorde: .42 }, sleep: false });
const bouwUil = () => vogel({ h: .42, r: .29, lang: 1.05, kantel: 1.05, kopP: [.02, .38], kop: .27, nek: .2, blik: .35, oog: false, snavel: { l: .13, r: .055, kleur: 0xffb02a, krom: true }, kleur: { lijf: 0x9a6a42, buik: 0xe6caa0, kop: 0x9a6a42, vleugel: 0x74492c, dek: 0x8a5a36, punt: 0x553420, poot: 0xf0b040 }, been: [.08, .07, .036], staart: { l: .26, kleur: 0x74492c }, vleugel: { arm: .42, hand: .46, koorde: .46 },
  opsmuk: f => { const s0 = stof(0xf6e2c0), leden = []; for (const [, s] of ZIJ) { f.hang('kop', bol(.15, s0, { pos: [s * .115, .03, .17], schaal: [1, 1.05, .55] }), oog(.095, { wit: 0xffc42e, iris: INKT, pupil: .62, pos: [s * .115, .04, .235], rot: [0, s * .25, 0] }), pluk(.07, .2, stof(0x74492c), { pos: [s * .17, .27, .02], naar: [s * .5, 1, -.1] })); const l = bol(.105, stof(0x8a5a36), { pos: [s * .115, .045, .24], schaal: [1, 1, .9] }); f.hang('kop', l); leden.push(l); }
    f.regelaar('knip', 0, w => leden.forEach(l => { l.visible = w > .5; })); f.hang('lijf', ...vlekken([0, -.05, .04], [.27, .27, .3], [[0, -.9, .035], [-.5, -.8, .03], [.5, -.8, .03], [-.25, -1.15, .03], [.25, -1.15, .03], [-.75, -1.1, .03]], stof(0xa87848))); } });

/* ================= knaagdieren ================= */
function bouwKonijn() {
  const f = new Figuur(), v = stof(0xb98d66), l = stof(0xd6b08a), d = stof(0x8a6444), w = stof(0xffffff);
  f.bot('lijf', 'wortel', [0, .3, 0]); f.bot('kop', 'lijf', [0, .17, .26], { rust: [0, -.4, 0] });
  f.hang('lijf', bol(.25, v, { pos: [0, .02, -.1], schaal: [1, 1.05, 1.15] }), bol(.19, v, { pos: [0, .02, .14] }), bol(.17, w, { pos: [0, -.06, .16], schaal: [.9, .9, .9] }), bol(.18, l, { pos: [0, .14, -.1], schaal: [.8, .8, 1.1] }), bol(.11, w, { pos: [0, .05, -.4] }));
  f.hang('kop', bol(.19, v, { pos: [0, .03, .05], schaal: [.95, .95, 1.08] }), bol(.11, w, { pos: [0, -.04, .18], schaal: [1.1, .8, .8] }), bol(.032, stof(0xe88a9a), { pos: [0, .015, .265] })); ogen(f, 'kop', .052, [.13, .06, .15], .9);
  for (const [z, s] of ZIJ) { f.bot('oor' + z, 'kop', [s * .08, .18, -.02], { rust: [-.12, 0, -s * .16] }); f.hang('oor' + z, bol(.075, v, { pos: [0, .2, 0], schaal: [.95, 2.9, .5] }), bol(.045, stof(0xf0b4b0), { pos: [0, .2, .028], schaal: [.9, 3.4, .35] })); }
  vier(f, { x: .12, y: -.1, zv: .16, za: -.14, boven: .12, onder: .13, dik: [.055, .045, .055], mat: v, matTeen: l, dij: .15 });
  return f.klaar();
}
const konijnAnim = { rust: L(8, 6, q => ({ lijf: { p: [0, -.02, 0], r: [-.1, 0, 0] }, kop: [.1 + .03 * golf(q * 4), kijkt(q, .3), 0], oorL: [.12 * golf(q * 2), 0, 0], oorR: [q > .6 && q < .8 ? .5 : 0, 0, 0] })), loop: L(6, 12, q => ({ ...galop(q, { pas: .42, til: .1, hoog: .12, kantel: .3 }), oorL: [-.5 - .2 * golf(q), 0, 0], oorR: [-.5 - .2 * golf(q, .1), 0, 0] }), 1.4) };
function bouwEekhoorn() {
  const f = new Figuur(), v = stof(0xd0682c), l = stof(0xe88a44), w = stof(0xfff2e0);
  f.bot('lijf', 'wortel', [0, .32, 0]); f.bot('kop', 'lijf', [0, .2, .24], { rust: [0, -.4, 0] });
  f.hang('lijf', bol(.2, v, { pos: [0, 0, -.06], schaal: [1, 1.05, 1.25] }), bol(.16, v, { pos: [0, .06, .14] }), bol(.15, w, { pos: [0, -.02, .16], schaal: [.9, 1.1, .8] }));
  f.hang('kop', bol(.17, v, { pos: [0, .03, .04], schaal: [.95, .95, 1.08] }), bol(.095, w, { pos: [0, -.04, .16], schaal: [1.1, .8, .8] }), bol(.03, mat(INKT), { pos: [0, .0, .24] })); ogen(f, 'kop', .052, [.12, .06, .12], .9);
  for (const [, s] of ZIJ) f.hang('kop', pluk(.07, .22, v, { pos: [s * .1, .23, -.02], naar: [s * .25, 1, -.1] }));
  vier(f, { x: .1, y: -.08, zv: .14, za: -.12, boven: .13, onder: .13, dik: [.05, .04, .05], mat: v, matTeen: l, dij: .12 });
  staart(f, 'staart', 'lijf', [0, .04, -.24], { n: 5, lengte: .17, stralen: [.07, .15, .19, .19, .15, .05], mat: l, rust: [-.95, 0, 0], krul: [.32, 0], sleep: .06, wind: .06, golven: 1, max: .4 });
  f.bot('noot', 'kop', [0, -.12, .27]); const n = groep({}, bol(.075, leer(0xb8803a)), bolkap(.085, leer(0x6a4424), { hoek: 1.3 })); f.hang('noot', n); f.regelaar('heeft', 1, w => { n.visible = w > .5; });
  return f.klaar();
}
const eekAnim = { rust: L(6, 7, q => ({ lijf: { p: [0, .05, -.04], r: [-.65, 0, 0] }, kop: [.6 + .06 * golf(q * 3), .1 * golf(q), 0], stapVL: [-.05, .34 + .02 * golf(q * 3), .06], stapVR: [.05, .34 + .02 * golf(q * 3), .06], stapAL: [.02, 0, .1], stapAR: [-.02, 0, .1] })), loop: L(6, 13, q => ({ ...galop(q, { pas: .44, til: .1, hoog: .1, kantel: .28 }), heeft: 0 }), 1.6) };

/* ================= hondachtigen, kat, ijsbeer ================= */
function hondachtig(o) {
  const f = new Figuur(), v = stof(o.kleur), l = stof(o.licht), d = stof(o.donker), m = o.dikte ?? 1, h = o.h ?? .48, ln = o.lang ?? 1, S = { r: .1, l: .22, y: -.04, ...o.snuit }, kr = o.kop ?? .21;
  f.bot('lijf', 'wortel', [0, h, 0]); f.bot('kop', 'lijf', [0, o.kopH ?? .22, .3 * ln + .04], { rust: [0, -.4, 0] });
  f.hang('lijf', capsule(.18 * m, .36 * ln, v, { rot: [PI / 2, 0, 0] }), bol(.21 * m, v, { pos: [0, 0, .18 * ln] }), bol(.185 * m, v, { pos: [0, .01, -.2 * ln] }), bol(.16 * m, l, { pos: [0, -.07, .25 * ln], schaal: [.9, .95, .95] }), stok([0, .05, .2 * ln], [0, o.kopH ?? .22, .3 * ln + .02], .13 * m, v));
  f.hang('kop', bol(kr, v, { pos: [0, .03, .02], schaal: [1, .93, 1] }), langs(capsule(S.r, S.l * .5, l, { pos: [0, S.y, kr * .8 + S.l * .3] }), [0, -.05, 1]), bol(S.neus ?? .045, glans(o.neus ?? INKT), { pos: [0, S.y + S.r * .55, kr * .82 + S.l * .75 + S.r * .35] }));
  ogen(f, 'kop', o.oog ?? .05, [kr * .5, kr * .34, kr * .84], .45, o.iris ? { wit: o.iris, pupil: .62, spleet: true } : {});
  if (o.masker) f.hang('kop', bol(kr * .72, l, { pos: [0, -.03, kr * .42], schaal: [1.22, .75, .8] }));
  for (const [z, s] of ZIJ) { f.bot('oor' + z, 'kop', [s * kr * .62, kr * (o.oor === 'hang' ? .72 : .78), -.02], { rust: [0, 0, -s * (o.oor === 'hang' ? 0 : .18)] });
    if (o.oor === 'hang') f.hang('oor' + z, bol(.1, d, { pos: [s * .05, -.09, 0], schaal: [.45, 1.35, .85], rot: [0, 0, s * .25] })); else if (o.oor === 'rond') f.hang('oor' + z, bol(.085, v, { pos: [0, .02, 0], schaal: [1, 1, .6] }), bol(.05, d, { pos: [0, .02, .03], schaal: [1, 1, .5] })); else f.hang('oor' + z, pluk(.1, o.oorH ?? .2, v, { pos: [0, (o.oorH ?? .2) * .4, 0] }), pluk(.06, (o.oorH ?? .2) * .7, stof(roze), { pos: [0, (o.oorH ?? .2) * .36, .025], schaduw: false })); }
  const b = o.been ?? h * .52; vier(f, { x: .12 * m, y: -.1, zv: .22 * ln, za: -.22 * ln, boven: b * .82, onder: b * .82, dik: o.dik ?? [.072, .058, .07], mat: v, matOnder: o.sok ? stof(o.sok) : v, matTeen: stof(o.sok ?? o.kleur), dij: .11 * m });
  if (o.staart) staart(f, 'staart', 'lijf', [0, .08, -.34 * ln], { n: 4, lengte: .15, wind: .22, golven: 1, windZ: 1.4, sleep: .06, mat: o.staart.kleur ? stof(o.staart.kleur) : v, ...o.staart });
  if (o.band) f.hang('lijf', groep({ pos: [0, (o.kopH ?? .22) * .55, .25 * ln], rot: [.7, 0, 0] }, ring(.145 * m, .035, leer(o.band), { rot: [PI / 2, 0, 0] }), bol(.045, metaal(0xf5c236), { pos: [-.02, -.05, .16] })));
  if (o.opsmuk) o.opsmuk(f, { v, l, d });
  return f.klaar();
}
const ZIT = { lijf: { p: [0, -.04, -.02], r: [-.62, 0, 0] }, kop: { r: [.6, 0, 0], p: [0, 0, 0] }, stapAL: [.03, 0, .16], stapAR: [-.03, 0, .16], stapVL: [0, 0, -.06], stapVR: [0, 0, -.06] };
const loper = (pas, til, wip = .02) => q => ({ ...draf(q, { pas, til }), lijf: { p: [0, wip * golf(q * 2), 0], r: [.03 * golf(q * 2, .1), 0, .04 * golf(q)] }, kop: [.06 * golf(q * 2, .25), 0, 0] });
const bouwHond = () => hondachtig({ kleur: 0xd08a48, licht: 0xfff0d8, donker: 0x7a4a28, h: .5, oor: 'hang', snuit: { r: .1, l: .26 }, band: 0xcf4034, sok: 0xfff0d8, masker: true, staart: { stralen: [.06, .065, .055, .02], kleur: 0xd08a48, rust: [-.5, 0, 0], krul: [.2, 0], wind: .5, golven: 2 }, opsmuk: (f, k) => f.hang('lijf', bol(.17, k.d, { pos: [0, .08, -.08], schaal: [.95, .8, 1.15] })) });
const hondAnim = { rust: L(6, 7, q => plus(ZIT, { kop: { r: [.05 * golf(q), .12 * golf(q), .12 * golf(q)], p: NUL }, lijf: { p: [0, .01 * golf(q * 2), 0], r: NUL } })), loop: L(6, 11, loper(.4, .12), 1.6) };
const kat = (kleur, licht, donker) => () => hondachtig({ kleur, licht, donker, h: .4, dikte: .88, lang: 1.05, kop: .2, kopH: .18, snuit: { r: .07, l: .07, y: -.06, neus: .032 }, neus: 0xe88a8a, oorH: .19, been: .24, oog: .055, iris: 0xb8e04a, masker: false, sok: licht, staart: { n: 5, lengte: .15, stralen: [.05, .05, .05, .048, .045, .03], kleur, rust: [-.9, 0, 0], krul: [.34, 0], wind: .22 },
  opsmuk: f => { const d = stof(donker); f.hang('lijf', ...[-.24, -.1, .04].map(z => groep({ pos: [0, .02, z], rot: [0, 0, 0] }, new THREE.Mesh(new THREE.TorusGeometry(.165, .03, 8, 20, PI * .9), d)).children[0]).map((r, i) => { r.position.set(0, .02, -.24 + i * .15); r.rotation.set(0, 0, PI * .05); return r; })); f.hang('kop', ...[-.07, 0, .07].map(x => bol(.03, d, { pos: [x, .195, .07], schaal: [.6, .6, 2] }))); for (const [, s] of ZIJ) f.hang('kop', stok([s * .06, -.05, .25], [s * .23, -.02, .2], .009, stof(0xffffff), { schaduw: false }), stok([s * .06, -.07, .25], [s * .22, -.09, .2], .009, stof(0xffffff), { schaduw: false })); } });
const KZIT = { ...ZIT, lijf: { p: [0, -.05, 0], r: [-.78, 0, 0] }, kop: { r: [.74, 0, 0], p: NUL }, stapAL: [.03, 0, .2], stapAR: [-.03, 0, .2] };
const katAnim = { rust: L(6, 5, q => plus(KZIT, { kop: { r: [0, .2 * golf(q), .08 * golf(q)], p: NUL } })), loop: L(6, 10, loper(.34, .09, .012), 1.2) };
const bouwPoolvos = () => hondachtig({ kleur: 0xf8fbff, licht: 0xffffff, donker: 0x9ab0c8, h: .42, snuit: { r: .075, l: .24, y: -.06 }, kop: .2, oorH: .2, dik: [.06, .05, .06], sok: 0xc4d2e2, staart: { n: 5, lengte: .15, stralen: [.07, .13, .16, .14, .05], kleur: 0xffffff, rust: [-1.5, 0, 0], krul: [.06, 0], wind: .12 } });
const vosAnim = { rust: L(6, 6, q => plus(ZIT, { kop: { r: [0, kijkt(q, .3), 0], p: NUL } })), loop: L(6, 12, q => galop(q, { pas: .5, til: .12, hoog: .07, kantel: .16 }), 1.8) };
const bouwIjsbeer = () => hondachtig({ kleur: 0xfdf8ee, licht: 0xffffff, donker: 0xc8bcb0, h: .46, dikte: 1.45, lang: 1.05, kop: .27, kopH: .2, snuit: { r: .115, l: .2, y: -.07, neus: .055 }, oor: 'rond', dik: [.115, .1, .11], opsmuk: (f, k) => f.hang('lijf', bol(.08, k.v, { pos: [0, .08, -.46] })) });
const beerAnim = { rust: L(6, 5, q => plus({ ...ZIT, lijf: { p: [0, -.02, 0], r: [-.85, 0, 0] }, kop: { r: [.8, 0, 0], p: NUL }, stapVR: [-.05, .3, .12, -.6], stapVL: [.03, .22, .12, -.6] }, { stapVR: [0, .07 * golf(q * 2), 0], kop: { r: [0, 0, .12 * golf(q)], p: NUL } })), loop: L(6, 8, loper(.36, .1, .025), 1) };

/* ================= groot vee ================= */
function bouwKoe() {
  const f = new Figuur(), w = stof(0xfffaf0), z = stof(0x4a3a3a), r = stof(0xf2b0a8), hf = stof(0x3a2e2c);
  f.bot('lijf', 'wortel', [0, .82, 0]); f.bot('kop', 'lijf', [0, .18, .66], { rust: [.12, -.4, 0] });
  f.hang('lijf', capsule(.36, .6, w, { rot: [PI / 2, 0, 0], schaal: [1, 1, 1] }), bol(.38, w, { pos: [0, .02, -.32] }), bol(.36, w, { pos: [0, .02, .3] }), stok([0, .02, .4], [0, .08, .56], .24, w), ...vlekken([0, 0, -.05], [.37, .37, .72], [[-1.25, .35, .24, 1.2], [-2.25, .15, .2], [-.75, .05, .13], [1.6, .6, .24], [-1.75, -.35, .11], [2.5, .7, .18]], z, .2), bol(.17, r, { pos: [0, -.3, -.24], schaal: [1, .7, 1.1] }), ...[1, -1].map(s => bol(.04, r, { pos: [s * .06, -.42, -.2] })));
  f.hang('kop', stok([0, 0, .02], [0, -.02, -.26], .2, w), bol(.24, w, { pos: [0, .02, .08], schaal: [.92, .95, 1.1] }), bol(.19, r, { pos: [0, -.1, .3], schaal: [1.1, .8, .85] }), bol(.032, z, { pos: [-.075, -.05, .46] }), bol(.032, z, { pos: [.075, -.05, .46] }), bol(.16, z, { pos: [-.11, .09, .1], schaal: [.8, .95, 1] })); ogen(f, 'kop', .058, [.165, .08, .24], .7, { wit: 0xffffff, pupil: .7 });
  for (const [, s] of ZIJ) f.hang('kop', hoorn([[s * .14, .2, .02], [s * .26, .27, .02], [s * .28, .4, .06]], [.05, .042, .012], stof(0xf0dcae)), bol(.12, s > 0 ? w : z, { pos: [s * .3, .1, -.02], schaal: [1.15, .5, .65], rot: [0, 0, -s * .2] }));
  f.hang('lijf', stok([0, -.16, .56], [-.02, -.24, .6], .03, leer(0x8a5230)), groep({ pos: [-.03, -.4, .6] }, draai([[.09, 0], [.075, .05], [.05, .12], [.01, .14]], metaal(0xf5c236, { ruw: .32 }), {}), bol(.03, metaal(0xc98a22), { pos: [0, -.02, 0] })));
  vier(f, { x: .22, y: -.26, zv: .38, za: -.4, boven: .28, onder: .28, dik: [.115, .085, .1], mat: w, matTeen: hf });
  const st = staart(f, 'staart', 'lijf', [0, .2, -.68], { n: 4, lengte: .16, stralen: [.035, .03, .028, .03], mat: w, rust: [-2.6, 0, 0], krul: [-.1, 0], wind: .2, golven: 1, windZ: 2 }); f.hang(st[3], bol(.075, z, { pos: [0, .16, 0], schaal: [1, 1.5, 1] }));
  return f.klaar();
}
const koeAnim = { rust: L(6, 4, q => ({ kop: { p: [0, -.36, .1], r: [.75 + .06 * golf(q * 2), .1, .06 * golf(q)] } })), kijk: L(6, 4, q => ({ kop: [.05 * golf(q * 3), .15 * golf(q), 0] })), loop: L(8, 8, q => ({ ...draf(q, { pas: .4, til: .12 }), lijf: { p: [0, .015 * golf(q * 2), 0], r: [0, 0, .025 * golf(q)] }, kop: [.1 * golf(q * 2, .2), 0, 0] }), .8) };
function bouwHert() {
  const f = new Figuur(), v = stof(0xb8743c), l = stof(0xf2dcb4), d = stof(0x7a4826), g = leer(0xd8bc8c, { ruw: .7 });
  f.bot('lijf', 'wortel', [0, .88, 0]); f.bot('nek', 'lijf', [0, .1, .4]); f.bot('kop', 'nek', [0, .46, .18], { rust: [.1, -.4, 0] });
  f.hang('lijf', capsule(.24, .5, v, { rot: [PI / 2, 0, 0] }), bol(.28, v, { pos: [0, .02, .26] }), bol(.26, v, { pos: [0, .02, -.3] }), bol(.2, l, { pos: [0, -.12, 0], schaal: [.95, .7, 2] }), ...vlekken([0, .02, -.05], [.26, .26, .52], [[-1.6, .75, .04], [-2, .5, .04], [-1.3, .45, .04], [-2.4, .75, .04], [-1.75, .25, .035], [-1, .8, .035], [1.8, .9, .04], [2.6, 1, .04]], l), bol(.1, stof(0xffffff), { pos: [0, .08, -.56], schaal: [.8, 1.2, .8] }), pluk(.08, .18, v, { pos: [0, .18, -.56], naar: [0, .3, -1] }));
  f.hang('nek', stok([0, -.06, -.04], [0, .44, .16], .135, v), bol(.14, l, { pos: [0, .1, .13], schaal: [.8, 1.4, .8] }));
  f.hang('kop', bol(.18, v, { pos: [0, .03, .03], schaal: [.95, .95, 1.1] }), langs(capsule(.095, .13, v, { pos: [0, -.04, .24] }), [0, -.2, 1]), bol(.085, l, { pos: [0, -.085, .27], schaal: [1, .7, 1.2] }), bol(.045, glans(INKT), { pos: [0, -.03, .39] })); ogen(f, 'kop', .055, [.13, .07, .13], .9);
  for (const [, s] of ZIJ) { f.hang('kop', bol(.11, v, { pos: [s * .24, .13, -.05], schaal: [1.25, .55, .5], rot: [0, 0, s * .45] }), hoorn([[s * .08, .18, -.02], [s * .17, .38, -.1], [s * .28, .56, -.1], [s * .27, .76, -.02]], [.045, .04, .034, .012], g), hoorn([[s * .15, .34, -.08], [s * .13, .48, .08]], [.034, .01], g), hoorn([[s * .27, .54, -.1], [s * .42, .68, -.06]], [.032, .01], g)); }
  vier(f, { x: .15, y: -.14, zv: .32, za: -.32, boven: .37, onder: .37, dik: [.075, .05, .058], mat: v, matTeen: d, dij: .15 });
  return f.klaar();
}
const hertAnim = { rust: L(6, 5, q => ({ lijf: [.06, 0, 0], nek: [1.75 + .05 * golf(q), 0, 0], kop: [-.75 + .08 * golf(q * 2), .1, 0] })), kijk: L(6, 4, q => ({ nek: [.02 * golf(q), 0, 0], kop: [.03 * golf(q), kijkt(q, .45), 0] })), loop: L(8, 12, q => ({ ...draf(q, { pas: .62, til: .2, steun: .45 }), lijf: { p: [0, .05 * golf(q * 2), 0], r: [.04 * golf(q * 2, .2), 0, 0] }, nek: [.1 + .06 * golf(q * 2, .3), 0, 0] }), 2) };
function bouwEzelkar() {
  const f = new Figuur(), v = stof(0x9a8f92), l = stof(0xe6ddd4), d = stof(0x5a5058), hout = leer(0xb47a42, { ruw: .8 }), houtD = leer(0x6a4428), Z = .78;
  f.bot('lijf', 'wortel', [0, .72, Z]); f.bot('kop', 'lijf', [0, .3, .46], { rust: [.25, -.35, 0] });
  f.hang('lijf', capsule(.26, .42, v, { rot: [PI / 2, 0, 0] }), bol(.22, l, { pos: [0, -.1, 0], schaal: [.95, .75, 1.7] }), stok([0, .08, .26], [0, .3, .46], .15, v), stok([0, .22, .22], [0, .46, .38], .055, d));
  f.hang('kop', bol(.18, v, { pos: [0, .05, .04], schaal: [.95, 1, 1.05] }), langs(capsule(.115, .16, v, { pos: [0, -.06, .22] }), [0, -.45, 1]), bol(.13, l, { pos: [0, -.12, .32] }), bol(.024, d, { pos: [-.06, -.08, .43] }), bol(.024, d, { pos: [.06, -.08, .43] }), pluk(.08, .2, d, { pos: [0, .22, .06], naar: [0, .5, .8] })); ogen(f, 'kop', .052, [.13, .08, .14], .9);
  for (const [z, s] of ZIJ) { f.bot('oor' + z, 'kop', [s * .09, .2, -.02], { rust: [-.15, 0, -s * .3] }); f.hang('oor' + z, bol(.075, v, { pos: [0, .18, 0], schaal: [.95, 2.7, .55] }), bol(.045, stof(0xe8b8b0), { pos: [0, .18, .03], schaal: [.9, 3, .4] })); }
  const nz = zz => zz + 0; for (const [z, s] of ZIJ) for (const [n, zz] of [['V', .24], ['A', -.24]]) poot(f, n + z, 'lijf', [s * .16, -.18, zz], [s * .17, .05, Z + zz], { boven: .27, onder: .27, knik: [0, 0, n === 'V' ? -1 : 1], dik: [.08, .06, .072], mat: v, matTeen: d });
  staart(f, 'staart', 'lijf', [0, .14, -.46], { n: 3, lengte: .13, stralen: [.03, .028, .06], mat: d, rust: [-2.5, 0, 0], krul: [-.1, 0], wind: .2 });
  f.hang('lijf', groep({ pos: [0, .02, .16] }, ring(.29, .035, leer(0x7a3a24), {}), ring(.29, .035, leer(0x7a3a24), { pos: [0, 0, -.22] })), bol(.24, stof(0xcf4034), { pos: [0, .09, .05], schaal: [1.06, .88, .72] }));
  f.bot('kar', 'wortel', [0, .5, -.82]);
  f.hang('kar', doos(.86, .07, 1.1, hout, { pos: [0, .02, 0] }), ...[1, -1].flatMap(s => [doos(.06, .3, 1.12, hout, { pos: [s * .43, .2, 0], rot: [0, 0, -s * .14] }), doos(.07, .06, 1.16, houtD, { pos: [s * .465, .36, 0] }), stok([s * .34, .06, .5], [s * .29, .24, 1.75], .034, houtD)]), doos(.86, .3, .06, hout, { pos: [0, .2, .55] }), doos(.86, .3, .06, hout, { pos: [0, .2, -.55] }));
  const r = willekeur(8), kl = [0xf08a2a, 0x7fbf4a, 0xf08a2a, 0xe0483a, 0x9ad05a]; for (let i = 0; i < 17; i++) { const a = i * 2.4, u = Math.sqrt((i + .4) / 17); f.hang('kar', bol(.14 + .05 * r(), stof(kl[i % 5]), { pos: [Math.cos(a) * u * .34, .28 + .2 * (1 - u), Math.sin(a) * u * .46], schaal: [1, .85, 1] })); }
  for (const [z, s] of ZIJ) { f.bot('wiel' + z, 'wortel', [s * .56, .4, -.82]); f.hang('wiel' + z, groep({ rot: [0, PI / 2, 0] }, ring(.34, .055, houtD), ring(.375, .025, metaal(0x5a6276)), cilinder(.09, .09, .16, metaal(0xf5c236), { rot: [PI / 2, 0, 0] }), ...[0, 1, 2, 3].map(i => doos(.66, .055, .05, hout, { rot: [0, 0, i * PI / 4] })))); }
  return f.klaar();
}
const ezelAnim = { rust: L(6, 4, q => ({ kop: { p: [0, -.02, 0], r: [.05 * golf(q), .2 * golf(q), 0] }, oorL: [.25 * Math.max(0, golf(q * 2)), 0, 0], oorR: [q > .6 ? .5 : 0, 0, 0] })), loop: L(8, 8, q => ({ ...draf(q, { pas: .42, til: .12 }), lijf: { p: [0, .02 * golf(q * 2), 0] }, kop: [.1 * golf(q * 2, .2), 0, 0], kar: { p: [0, .012 * golf(q * 2, .4), 0], r: [.015 * golf(q * 2), 0, .02 * golf(q)] }, wielL: [q * PI / 2, 0, 0], wielR: [q * PI / 2, 0, 0], oorL: [-.2, 0, 0], oorR: [-.2, 0, 0] }), .8) };

/* ================= zee, ijs en jungle ================= */
function bouwKrab(lava) {
  const f = new Figuur(), s0 = lava ? leer(0x74606e, { ruw: .7 }) : mat(0xe8583a, { ruw: .4, spiegel: .5 }), s1 = lava ? lichtgevend(0xff7a1a, 1.0) : mat(0xffb08a, { ruw: .5 }), d = lava ? leer(0x97808a) : mat(0xc03a28, { ruw: .45 });
  f.bot('lijf', 'wortel', [0, .3, 0]);
  f.hang('lijf', bol(.34, s0, { schaal: [1.3, .72, 1] }), bol(.3, lava ? s0 : s1, { pos: [0, -.08, .05], schaal: [1.25, .5, 1] }), ...vlekken([0, 0, 0], [.445, .25, .345], lava ? [[-.7, .8, .1, 1.8], [.6, .9, .1, 1.6], [0, 1.35, .11], [-1.6, .6, .08], [2.4, .9, .08], [0, .4, .06, 2]] : [[-.7, .85, .055], [.7, .85, .055], [0, 1.4, .07], [-1.7, .8, .05], [1.7, .8, .05]], s1, .25), buis([[-.12, -.05, .33], [0, -.09, .35], [.12, -.05, .33]], .018, mat(INKT)));
  for (const [z, s] of ZIJ) {
    f.hang('lijf', stok([s * .13, .16, .24], [s * .15, .36, .28], .035, d), oog(.09, { wit: lava ? 0xffe27a : 0xffffff, iris: INKT, pupil: .58, pos: [s * .15, .4, .29] }));
    f.bot('arm' + z, 'lijf', [s * .4, .0, .16]); f.hang('arm' + z, stok([0, 0, 0], [s * .22, .08, .16], .06, d)); f.bot('schaar' + z, 'arm' + z, [s * .24, .1, .18]); f.bot('duim' + z, 'schaar' + z, [0, .05, .06]);
    f.hang('schaar' + z, bol(.15, s0, { schaal: [.8, 1, 1.15] }), langs(kegel(.1, .26, s0, { pos: [s * .05, .15, .1] }), [s * .1, 1, .35]), lava ? bol(.06, s1, { pos: [-.0, .02, .15] }) : null); f.hang('duim' + z, langs(kegel(.065, .22, d, { pos: [-s * .06, .1, .06] }), [-s * .35, 1, .3]));
    for (let i = 0; i < 3; i++) { const n = 'pt' + z + i; f.bot(n, 'lijf', [s * .36, -.04, .1 - i * .17]); f.hang(n, stok([0, 0, 0], [s * .24, .08, -.02 - i * .03], .042, d), stok([s * .24, .08, -.02 - i * .03], [s * .36, -.24, -.02 - i * .05], .03, d)); }
  }
  return f.klaar();
}
const krabPose = (q, loop) => { const p = { wortel: { r: [0, -PI / 3 + .12, 0], p: [0, 0, 0] }, lijf: { p: [0, (loop ? .025 : .012) * golf(q * 2), 0], r: [0, 0, .05 * golf(q)] } }; for (const [z, s] of ZIJ) { for (let i = 0; i < 3; i++) p['pt' + z + i] = [0, 0, loop ? s * .3 * Math.max(0, golf(q * 2, i / 3 + (s > 0 ? .5 : 0))) : 0]; p['arm' + z] = [-.25 - .2 * golf(q, s > 0 ? 0 : .5) * (loop ? .5 : 1), 0, 0]; p['duim' + z] = [0, 0, s * .35 * Math.max(0, golf(q * 2, s > 0 ? 0 : .25))]; } return p; };
const krabAnim = { rust: L(6, 6, q => krabPose(q, false)), loop: L(6, 12, q => krabPose(q, true)) };
function bouwZeehond() {
  const f = new Figuur(), v = mat(0x7f8ea6, { ruw: .45, spiegel: .45 }), l = mat(0xd4dce8, { ruw: .5 }), d = mat(0x59667e, { ruw: .5 });
  f.bot('lijf', 'wortel', [0, .3, 0]); f.bot('borst', 'lijf', [0, .04, .28]); f.bot('kop', 'borst', [0, .38, .2], { rust: [0, -.45, 0] }); f.bot('sta', 'lijf', [0, -.1, -.62]);
  f.hang('lijf', bol(.31, v, { schaal: [1.08, .92, 1.5] }), langs(kegel(.26, .62, v, { pos: [0, -.06, -.48] }), [0, -.1, -1]), bol(.25, l, { pos: [0, -.12, .08], schaal: [1.1, .75, 1.6] }), ...vlekken([0, 0, -.05], [.34, .29, .5], [[-1.5, .7, .05], [-2, .4, .04], [-1.1, .5, .04], [-2.5, .6, .05], [-1.7, .1, .035], [2, .8, .05]], d));
  f.hang('borst', stok([0, -.02, -.02], [0, .3, .16], .23, v), bol(.18, l, { pos: [0, .1, .16], schaal: [.95, 1.3, .7] }));
  f.hang('kop', bol(.23, v, { schaal: [1, .95, 1] }), ...[1, -1].map(s => bol(.095, l, { pos: [s * .065, -.06, .18] })), bol(.045, glans(INKT), { pos: [0, .0, .25] }), ...[1, -1].flatMap(s => [0, 1].map(i => stok([s * .1, -.05 - i * .03, .25], [s * .26, -.02 - i * .07, .2], .008, stof(0xffffff), { schaduw: false })))); ogen(f, 'kop', .072, [.125, .06, .175], .6);
  for (const [z, s] of ZIJ) { f.bot('flip' + z, 'borst', [s * .24, -.08, 0]); f.hang('flip' + z, bol(.17, d, { pos: [s * .1, -.13, .06], schaal: [.8, .28, 1.35], rot: [.35, s * .5, -s * .8] })); f.hang('sta', bol(.14, d, { pos: [s * .1, 0, -.14], schaal: [.7, .25, 1.5], rot: [0, -s * .5, 0] })); }
  return f.klaar();
}
const zeehondAnim = { rust: L(6, 5, q => ({ borst: [.04 * golf(q), 0, 0], kop: [.05 * golf(q), kijkt(q, .35), .05 * golf(q)], sta: [.15 * Math.max(0, golf(q)), 0, 0] })), blij: X(8, 11, 4, q => { const k = Math.sin(q * TAU * 3); return { borst: [-.25 * Math.sin(PI * q), 0, 0], kop: [-.2 * Math.sin(PI * q), 0, 0], flipL: [-.5 * Math.sin(PI * q), 0, -.5 + .5 * k], flipR: [-.5 * Math.sin(PI * q), 0, .5 - .5 * k], sta: [.7 * Math.sin(PI * q), 0, 0] }; }) };
function bouwPinguin() {
  const f = new Figuur(), z = stof(0x2f3a5a), w = stof(0xffffff), o = mat(0xffa52a, { ruw: .5 });
  f.bot('lijf', 'wortel', [0, .5, 0]); f.bot('kop', 'lijf', [0, .36, .04], { rust: [0, -.4, 0] });
  f.hang('lijf', bol(.31, z, { schaal: [1, 1.28, .95] }), bol(.275, w, { pos: [0, -.04, .075], schaal: [.94, 1.24, .9] }), pluk(.13, .24, z, { pos: [0, -.3, -.26], naar: [0, -.4, -1] }));
  f.hang('kop', bol(.24, z, { pos: [0, .08, 0] }), ...[1, -1].map(s => bol(.125, w, { pos: [s * .1, .07, .135], schaal: [1, 1.1, .8] })), bol(.13, w, { pos: [0, .0, .12] }), langs(kegel(.06, .17, o, { pos: [0, .04, .28] }), [0, -.05, 1]), ...[1, -1].map(s => bol(.06, stof(0xffc84a), { pos: [s * .2, .03, .06], schaal: [.6, 1.1, 1] }))); ogen(f, 'kop', .05, [.105, .1, .2], .5);
  for (const [n, s] of ZIJ) { f.bot('flip' + n, 'lijf', [s * .28, .2, 0], { rust: [0, 0, s * .3] }); f.hang('flip' + n, bol(.2, z, { pos: [s * .02, -.2, 0], schaal: [.28, 1.15, .6] })); f.bot('voet' + n, 'wortel', [s * .14, .05, .08]); f.hang('voet' + n, bol(.12, o, { schaal: [.95, .42, 1.4], pos: [0, 0, .04] })); }
  return f.klaar();
}
const pinguinAnim = { rust: L(6, 6, q => ({ kop: [.05 * golf(q), kijkt(q, .5), 0], flipL: [0, 0, .5 * Math.max(0, golf(q * 2))], flipR: [0, 0, -.5 * Math.max(0, golf(q * 2))] })), loop: L(6, 9, q => { const a = golf(q); return { lijf: { p: [0, .02 * Math.abs(a), 0], r: [.06, 0, .16 * a] }, kop: [0, 0, -.1 * a], flipL: [0, 0, .55], flipR: [0, 0, -.55], voetL: { p: stap(q + .5, { pas: .2, til: .07 }).slice(0, 3) }, voetR: { p: stap(q, { pas: .2, til: .07 }).slice(0, 3) } }; }),
  glij: L(4, 8, q => ({ wortel: { p: [0, -.16, 0] }, lijf: { p: [0, -.02, 0], r: [1.35, 0, .05 * golf(q)] }, kop: { r: [-1.2, 0, 0], p: [0, .05, 0] }, flipL: [0, 0, 1 + .2 * golf(q)], flipR: [0, 0, -1 - .2 * golf(q)], voetL: { p: [0, .16, -.5], r: [1.6, 0, 0] }, voetR: { p: [0, .16, -.5], r: [1.6, 0, 0] } })) };
function bouwAap() {
  const v = stof(0x8a5a38), l = stof(0xf0c89a), P = { heup: .4, spoor: .15, boven: .22, onder: .2, enkel: .05, romp: .42, schouder: .22, schouderH: .32, arm: .26, pols: .26, kop: .33 }, f = mens({ maat: P, kleur: { lijf: 0x8a5a38, mouw: 0x8a5a38, broek: 0x8a5a38, been: 0x8a5a38, laars: 0xc8925e, hand: 0xc8925e, huid: 0x8a5a38 }, zonder: ['romp', 'bekken'] });
  f.hang('romp', bol(.24, v, { pos: [0, .16, 0], schaal: [1, 1.25, .88] }), bol(.18, l, { pos: [0, .14, .09], schaal: [.95, 1.2, .8] }));
  const c = f.kop.c; f.hang('hoofd', bol(.19, l, { pos: [-.095, c[1] + .06, .18], schaal: [.75, .95, .75] }), bol(.19, l, { pos: [.095, c[1] + .06, .18], schaal: [.75, .95, .75] }), bol(.18, l, { pos: [0, c[1] - .1, .2], schaal: [1.15, .75, .85] }), buis([[-.1, c[1] - .12, .335], [0, c[1] - .16, .36], [.1, c[1] - .12, .335]], .014, stof(0x5a3420)), bol(.02, stof(0x5a3420), { pos: [-.03, c[1] - .03, .35] }), bol(.02, stof(0x5a3420), { pos: [.03, c[1] - .03, .35] }), pluk(.08, .2, v, { pos: [0, c[1] + .34, 0], naar: [0, 1, .5] }));
  ogen(f, 'hoofd', .058, [.095, c[1] + .06, .315], .25); for (const [, s] of ZIJ) f.hang('hoofd', bol(.13, v, { pos: [s * .34, c[1] + .02, -.02], schaal: [.9, 1, .4] }), bol(.085, l, { pos: [s * .345, c[1] + .02, .03], schaal: [.9, 1, .4] }));
  staart(f, 'staart', 'heup', [0, .02, -.18], { n: 6, lengte: .16, stralen: [.05, .048, .045, .042, .04, .038, .03], mat: v, rust: [-1.9, 0, 0], krul: [.52, .1], wind: .12, sleep: .08 });
  f.bot('banaan', 'handR', [0, -.1, .06]); const b = hoorn([[0, -.06, .02], [0, .04, .09], [0, .16, .1], [0, .26, .05]], [.05, .065, .055, .015], mat(0xffd83a, { ruw: .5 })); f.hang('banaan', b); f.regelaar('eet', 1, w => { b.visible = w > .5; });
  return f.klaar();
}
const aapAnim = { rust: L(6, 6, q => { const h = Math.max(0, golf(q)); return { heup: { p: [0, -.22, 0], r: [-.1, 0, 0] }, stapL: [.1, 0, .24, -.2], stapR: [-.1, 0, .24, -.2], hoofd: [.08 * golf(q * 2), -.35, .08 * golf(q)], armR: [1.1 + .35 * h, .25, .3], elleboogR: 1.5 + .4 * h, armL: [.5, .3, 0], elleboogL: .5 }; }), loop: L(8, 13, q => ({ ...loopbenen(q, { pas: .34, til: .12, wip: .05 }), armR: [2.6, .5 + .2 * golf(q), 0], armL: [2.6, .5 - .2 * golf(q), 0], elleboogR: .5, elleboogL: .5, hoofd: [0, -.3, .1 * golf(q)], eet: 0 }), 1.4) };
function bouwKaaiman() {
  const f = new Figuur(), v = mat(0x6a9a48, { ruw: .55, spiegel: .4 }), l = mat(0xd8dc98, { ruw: .6 }), d = mat(0x3f6a34, { ruw: .6 });
  f.bot('lijf', 'wortel', [0, .2, .1]); f.bot('kop', 'lijf', [0, .06, .48], { rust: [0, -.15, 0] }); f.bot('kaak', 'kop', [0, .02, .06]);
  f.hang('lijf', bol(.27, v, { schaal: [1.05, .72, 1.75] }), bol(.24, l, { pos: [0, -.07, .05], schaal: [1, .55, 1.8] }), ...[-.4, -.26, -.12, .02, .16, .3].flatMap(z => [1, -1].map(s => tand(.05, .11, { mat: d, pos: [s * .09, .2 - z * z * .3, z], naar: [s * .15, 1, -.3] }))));
  f.hang('kop', bol(.19, l, { pos: [0, -.03, .04], schaal: [1.1, .6, 1] }), doos(.27, .08, .5, l, { rond: .035, pos: [0, -.06, .32] }));
  f.hang('kaak', bol(.2, v, { pos: [0, .04, -.02], schaal: [1.12, .7, 1] }), doos(.28, .1, .5, v, { rond: .045, pos: [0, .015, .26] }), ...[1, -1].flatMap(s => [bol(.075, v, { pos: [s * .1, .16, .04] }), bol(.05, v, { pos: [s * .07, .075, .48] }), ...[.12, .24, .36, .46].map(z => tand(.022, .07, { pos: [s * .125, -.045, z] }))]));
  for (const [, s] of ZIJ) f.hang('kaak', oog(.066, { wit: 0xffd23a, iris: INKT, pupil: .75, spleet: true, pos: [s * .115, .185, .075], rot: [-.2, s * .8, 0] }));
  for (const [z, s] of ZIJ) for (const [n, zz] of [['V', .28], ['A', -.26]]) poot(f, n + z, 'lijf', [s * .2, -.04, zz], [s * .38, .04, .1 + zz + .06], { boven: .15, onder: .15, knik: [s, 1, 0], dik: [.075, .06, .075], mat: v, matTeen: d });
  const st = staart(f, 'staart', 'lijf', [0, .0, -.42], { n: 5, lengte: .19, stralen: [.19, .16, .125, .09, .055, .02], mat: v, rust: [-1.62, 0, 0], krul: [.02, 0], wind: .2, golven: 1, windZ: 1.3, sleep: .02 }); st.forEach((b, i) => f.hang(b, tand(.05 - i * .005, .11, { mat: d, pos: [0, .1, .17 - i * .028], naar: [0, -.3, 1] })));
  return f.klaar();
}
const kaaimanAnim = { rust: L(6, 4, q => ({ lijf: { p: [0, .008 * golf(q), 0] }, kaak: [-.06 - .05 * golf(q), 0, 0] })), loop: L(6, 8, q => ({ ...draf(q, { pas: .26, til: .07 }), lijf: { r: [0, .1 * golf(q), 0] }, kop: [0, -.1 * golf(q), 0], kaak: [-.05, 0, 0] }), .6), hap: X(7, 11, 4, q => sleutels(q, [[0, { kaak: [0, 0, 0], kop: [0, 0, 0] }], [.42, { kaak: [-1.0, 0, 0], kop: [-.25, 0, 0], lijf: { p: [0, .04, -.05] } }, uit], [.57, { kaak: [.02, 0, 0], kop: [.05, 0, 0], lijf: { p: [0, .02, .14] } }, aan], [1, { kaak: [0, 0, 0], kop: [0, 0, 0] }]])) };

/* ================= vuur ================= */
function bouwSalamander() {
  const f = new Figuur(), v = mat(0xe8582a, { ruw: .4, spiegel: .5 }), g = lichtgevend(0xffd23a, .9), b = mat(0xffc05a, { ruw: .5 });
  f.bot('rug1', 'wortel', [0, .2, -.3], { rust: [PI / 2, 0, 0] }); f.bot('rug2', 'rug1', [0, .3, 0]); f.bot('rug3', 'rug2', [0, .28, 0]); f.bot('kop', 'rug3', [0, .12, 0], { rust: [-PI / 2, 0, 0] }); f.bot('lijf', 'rug2', [0, 0, 0], { rust: [-PI / 2, 0, 0] });
  slang(f, ['rug1', 'rug2', 'rug3'], { stralen: [.12, .2, .15, .13], vorm: [1.1, .85], mat: v, zijden: 18, stappen: 20, punt: [0, .12, 0] });
  f.hang('rug1', bol(.05, g, { pos: [-.08, .06, -.09] }), bol(.045, g, { pos: [.07, .1, -.12] })); f.hang('rug2', bol(.065, g, { pos: [-.1, .0, -.13] }), bol(.05, g, { pos: [.08, .06, -.14] }), bol(.045, g, { pos: [-.17, .12, -.04] })); f.hang('rug3', bol(.045, g, { pos: [-.07, -.02, -.1] }));
  f.hang('kop', bol(.2, v, { pos: [0, .03, .12], schaal: [1.1, .75, 1.15] }), bol(.16, b, { pos: [0, -.03, .15], schaal: [1.1, .55, 1.15] }), bol(.04, g, { pos: [0, .16, .08] }));
  for (const [, s] of ZIJ) f.hang('kop', oog(.075, { wit: 0xffe04a, iris: INKT, pupil: .6, pos: [s * .14, .12, .17], rot: [-.1, s * .8, 0] }));
  for (const [z, s] of ZIJ) for (const [n, bt, zz] of [['V', 'rug3', .28], ['A', 'rug1', -.22]]) { f.bot('hp' + n + z, bt, [s * .1, n === 'V' ? -.02 : .06, .0], { rust: [-PI / 2, 0, 0] }); f.hang('hp' + n + z, stok([0, 0, 0], [s * .2, -.02, .04], .05, v), stok([s * .2, -.02, .04], [s * .24, -.15, .07], .042, v), ...[-.6, 0, .6].map(h => stok([s * .24, -.155, .07], [s * .24 + Math.sin(h + s * .5) * .1, -.165, .07 + Math.cos(h) * .1], .022, b))); }
  staart(f, 'staart', 'rug1', [0, -.02, 0], { n: 5, lengte: .17, stralen: [.12, .1, .078, .055, .035, .01], mat: v, rust: [PI, 0, 0], krul: [-.04, 0], wind: .24, golven: 1, windZ: 1.5 });
  const vl = groep({ pos: [0, .84, 0] }, bol(.09, g, { schaal: [1, 1.5, 1] })); f.hang('staart5', gloed(0xff9a2a, .55, .55), bol(.075, g, { pos: [0, .16, 0], schaal: [1, 1.7, 1] }));
  return f.klaar();
}
const salaAnim = { rust: L(6, 5, q => ({ kop: [-.12 + .05 * golf(q), kijkt(q, .3), 0], rug2: { r: [0, 0, 0], s: [1 + .04 * golf(q), 1, 1 + .06 * golf(q)] } })), loop: L(6, 10, q => { const a = golf(q); return { rug1: [0, 0, .22 * a], rug2: [0, 0, -.3 * a], rug3: [0, 0, -.12 * a], kop: [-.08, .22 * a, 0], hpVL: [0, -.6 * a, .25 * Math.max(0, golf(q, .25))], hpVR: [0, -.6 * a, -.25 * Math.max(0, golf(q, .75))], hpAL: [0, .6 * a, .25 * Math.max(0, golf(q, .75))], hpAR: [0, .6 * a, -.25 * Math.max(0, golf(q, .25))] }; }) };
function bouwVleermuis() {
  const f = new Figuur(), v = stof(0x5a3a5c), l = stof(0x8a5a80);
  f.bot('lijf', 'wortel', [0, .4, 0], { rust: [-.3, -.35, 0] }); f.hang('lijf', bol(.2, v, { schaal: [1, 1, 1.15] }), bol(.13, l, { pos: [0, -.06, .1] }), bol(.17, v, { pos: [0, .12, .2] }), tand(.025, .07, { pos: [.04, .02, .35] }), tand(.025, .07, { pos: [-.04, .02, .35] }));
  for (const [z, s] of ZIJ) { f.hang('lijf', pluk(.09, .24, v, { pos: [s * .11, .32, .14], naar: [s * .4, 1, 0] }), pluk(.05, .16, stof(0xff8a4a), { pos: [s * .11, .31, .17], naar: [s * .4, 1, 0] }), oog(.05, { wit: 0xffd23a, gloei: .8, iris: INKT, pupil: .5, pos: [s * .08, .15, .335], rot: [0, s * .35, 0] })); vleugel(f, z, 'lijf', [s * .12, .06, .02], { arm: .4, hand: .48, koorde: .48, huid: mat(0xa04a5a, { ruw: .6, dubbel: true }), vinger: mat(0x5a2a40) }); }
  return f.klaar();
}

/* ================= vlinder ================= */
function bouwVlinder() {
  const f = new Figuur(), K = [[0xffffff, 0xffc83a], [0xff9a2a, 0x5a2a20], [0x5aa8ff, 0x2a3a80]], sets = [];
  f.bot('lijf', 'wortel', [0, .4, 0], { rust: [-.35, 0, 0] }); f.hang('lijf', capsule(.05, .26, stof(0x4a3a3a), { rot: [PI / 2, 0, 0] }), bol(.07, stof(0x4a3a3a), { pos: [0, .02, .2] }));
  for (const [z, s] of ZIJ) { f.hang('lijf', stok([s * .02, .05, .24], [s * .12, .16, .38], .014, stof(0x4a3a3a))); f.bot('v' + z, 'lijf', [s * .03, .02, 0]);
    K.forEach(([a, b], i) => { const g = groep({}, bol(.26, stof(b), { pos: [s * .27, 0, .14], schaal: [1.1, .07, .95] }), bol(.2, stof(a), { pos: [s * .26, .008, .14], schaal: [1.1, .09, .95] }), bol(.19, stof(b), { pos: [s * .2, -.005, -.17], schaal: [1.05, .07, 1.05] }), bol(.135, stof(a), { pos: [s * .2, .005, -.17], schaal: [1.05, .1, 1.05] })); f.hang('v' + z, g); (sets[i] ??= []).push(g); }); }
  f.regelaar('kleur', 0, w => sets.forEach((l, i) => l.forEach(g => { g.visible = i === w; })));
  return f.klaar();
}
const fladder = k => q => ({ kleur: k, vL: [0, 0, .45 + .85 * Math.cos(TAU * q)], vR: [0, 0, -.45 - .85 * Math.cos(TAU * q)], lijf: { p: [0, -.05 * Math.cos(TAU * q), 0] } });

const VA = [.5, .72];
export default [
  def('schaap', 96, 1.75, 13.5, () => bouwSchaap(false), schaapAnim, { weg: .6 }), def('schaap-goud', 96, 1.75, 13.5, () => bouwSchaap(true), schaapAnim, { weg: .6 }),
  def('kikker', 64, 2.05, 11, () => bouwKikker(false), kikkerAnim, { anker: [.52, .72] }), def('kikker-prins', 64, 2.05, 11, () => bouwKikker(true), kikkerAnim, { anker: [.52, .72] }),
  def('kabouter', 96, 1.25, 12, bouwKabouter, kabouterAnim),
  def('struik-groen', 96, 1.75, 15, () => bouwStruik('groen'), struikAnim, { anker: [.5, .8] }), def('struik-sneeuw', 96, 1.75, 15, () => bouwStruik('sneeuw'), struikAnim, { anker: [.5, .8] }), def('struik-as', 96, 1.75, 15, () => bouwStruik('as'), struikAnim, { anker: [.5, .8] }),
  def('trol', 160, .98, 19, bouwTrol, trolAnim, { anker: [.47, .8] }),
  def('kanon', 128, 1.35, 17, bouwKanon, kanonAnim, { anker: [.46, .74] }),
  def('roeiboot', 128, 1.1, 15, bouwRoeiboot, { zij: L(6, 6, punter('zij')), voor: L(6, 6, punter('voor')), achter: L(6, 6, punter('achter')) }, { anker: [.5, .76], k: 74 }),
  def('zeilboot', 160, .92, 17, bouwZeilboot, { zij: L(6, 5, zeilt('zij')), voor: L(6, 5, zeilt('voor')), achter: L(6, 5, zeilt('achter')) }, { anker: [.5, .84], k: 74 }),
  def('hulk', 256, .74, 22, bouwHulk, { zij: L(4, 4, hulkt('zij')), voor: L(4, 4, hulkt('voor')), achter: L(4, 4, hulkt('achter')) }, { anker: [.5, .8], k: 70 }),
  def('vis', 96, 1.9, 13, () => bouwVis(false), visAnim, { anker: [.5, .75] }), def('vuurvis', 96, 1.9, 13, () => bouwVis(true), visAnim, { anker: [.5, .75] }),
  def('kraai', 96, 1.6, 13, bouwKraai, { rust: L(6, 5, rustvogel), vlieg: L(6, 13, vlucht({ uitslag: .62, midden: .2 })) }, { anker: VA }),
  def('vlinder', 64, 1.9, 8, bouwVlinder, { wit: L(4, 11, fladder(0)), oranje: L(4, 11, fladder(1)), blauw: L(4, 11, fladder(2)) }, { anker: VA }),
  def('konijn', 64, 2.05, 12, bouwKonijn, konijnAnim, { weg: .42 / .4, anker: [.5, .84] }),
  def('koe', 128, 1.4, 18, bouwKoe, koeAnim, { weg: .8, anker: [.5, .82] }),
  def('ooievaar', 128, 1.75, 16, bouwOoievaar, { rust: L(6, 5, rustvogel), pik: L(8, 6, q => { const a = Math.sin(PI * q) ** .7; return { lijf: [.95 * a, 0, 0], kop: [.25 * a + .15 * golf(q * 4) * (a > .8 ? 1 : 0), 0, 0] }; }), loop: L(8, 8, stapt({ pas: .4, til: .22, knik: .04 })) }, { weg: .8, anker: [.44, .86] }),
  def('meeuw', 96, 1.6, 13, bouwMeeuw, { rust: L(6, 5, rustvogel), vlieg: L(6, 9, vlucht({ uitslag: .6 })) }, { anker: VA }),
  def('krab', 64, 1.65, 13, () => bouwKrab(false), krabAnim, { weg: .5, anker: [.5, .78] }), def('lavakrab', 64, 1.65, 15, () => bouwKrab(true), krabAnim, { weg: .5, anker: [.5, .78] }),
  def('zeehond', 96, 1.75, 15, bouwZeehond, zeehondAnim, { anker: [.46, .8] }),
  def('hert', 128, 1.65, 17, bouwHert, hertAnim, { weg: .62 / .45, anker: [.46, .86] }),
  def('uil', 128, 1.6, 15, bouwUil, { rust: L(8, 5, q => ({ kop: [0, kijkt(q, .9), 0], knip: q > .2 && q < .3 ? 1 : 0, lijf: { p: [0, .01 * golf(q), 0] } })), vlieg: L(6, 9, vlucht({ plat: .8 })) }, { anker: [.5, .78] }),
  def('eekhoorn', 64, 1.85, 13, bouwEekhoorn, eekAnim, { weg: 1.1, anker: [.56, .85] }),
  def('kip', 64, 1.85, 13, bouwKip, { rust: L(6, 7, pik({ n: 2, buig: .75, knik: .35 })), loop: L(6, 11, stapt({ pas: .26, til: .08, knik: .07 })) }, { weg: .52, anker: [.5, .86] }),
  def('hond', 96, 2.05, 15, bouwHond, hondAnim, { weg: .8, anker: [.46, .85] }),
  def('kat', 96, 2.15, 14, kat(0xe89040, 0xfff0d8, 0xb85a20), katAnim, { weg: .68, anker: [.52, .85] }), def('kat-grijs', 96, 2.15, 14, kat(0x8a90a4, 0xffffff, 0x565c72), katAnim, { weg: .68, anker: [.52, .85] }),
  def('zwaluw', 96, 1.5, 12, bouwZwaluw, { vlieg: L(6, 14, vlucht({ plat: .1, uitslag: .8 })) }, { anker: VA }),
  def('papegaai', 128, 1.45, 16, bouwPapegaai, { rust: L(6, 6, q => ({ kop: [.1 * golf(q * 2), .3 * golf(q), .2 * golf(q)], lijf: { p: [0, .02 * Math.abs(golf(q)), 0] } })), vlieg: L(6, 11, vlucht({ plat: .8 })) }, { anker: [.52, .74] }),
  def('aap', 96, 1.7, 14, bouwAap, aapAnim, { weg: .68, anker: [.54, .86] }),
  def('kaaiman', 128, 1.75, 17, bouwKaaiman, kaaimanAnim, { weg: .52, anker: [.54, .72] }),
  def('pinguin', 64, 1.5, 14, bouwPinguin, pinguinAnim, { weg: .4, anker: [.5, .86] }),
  def('poolvos', 96, 2.0, 15, bouwPoolvos, vosAnim, { weg: 1.25, anker: [.52, .82] }), def('ijsbeer', 96, 1.9, 16, bouwIjsbeer, beerAnim, { weg: .72, anker: [.48, .86] }),
  def('duif', 96, 1.85, 11, bouwDuif, { rust: L(6, 6, pik({ n: 2, buig: .7, knik: .5 })), loop: L(6, 11, stapt({ pas: .2, til: .05, knik: .08 })), vlieg: L(6, 14, vlucht()) }, { weg: .4, anker: [.5, .8] }),
  def('ezelkar', 160, 1.35, 15, bouwEzelkar, ezelAnim, { weg: .84, anker: [.5, .78], k: 74 }),
  def('salamander', 96, 2.1, 14, bouwSalamander, salaAnim, { weg: .5, anker: [.58, .7] }),
  def('vleermuis', 96, 1.35, 13, bouwVleermuis, { vlieg: L(6, 13, q => ({ ...slag(q, { midden: .25, uitslag: .75, vouw: .5 }), lijf: { p: [0, .07 * Math.sin(TAU * (q - .12)), 0] } })) }, { anker: VA })
];
