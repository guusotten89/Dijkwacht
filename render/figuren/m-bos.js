/* Dijkwacht: het Hof van Mos (Oude Woud), 22 vijanden b01 tot b22. Ontwerp: ontwerp/bestiarium.json. Hulpdelen: lib/m-bosdorp.js. */
import { Figuur, THREE, bol, capsule, doos, cilinder, kegel, ring, draai, pers, buis, bolkap, ster, groep, gloed, slang, kettingbotten, stof, leer, metaal, glans, lichtgevend, mat, fxMat, TAU } from '../lib/figuur.js';
import { mens, opHoofd } from '../lib/mens.js';
import { cape, riem } from '../lib/uitrusting.js';
import { loopbenen, plus, puls } from '../lib/animatie.js';
import { tand, pluk, staart, draf, veelpoot, slag, oogOp } from '../lib/wezen.js';
import { galop } from '../lib/leven-delen.js';
import { veervleugel, klapring, rots, mosplak } from '../lib/bond-delen.js';
import { zwam, wolk, bontrand, vachtrand, willekeur } from '../lib/bazen-delen.js';
import * as H from '../lib/m-bosdorp.js';
import { MAAT } from '../lib/m-bosdorp-maat.js';
const { PI, NUL, ZIJ, INKT, opEi, kijkers, lijn, mond, brauwen, wangen, pop, armen, schoen, waggel, tik, naar, zwerf, noot, blaadje, herfstblad, plooikraag, vaan, eikel, gloeibol, sleutels, meng, stap, golf, klem, zacht, poot, langs, hoorn, stok, oog, wolkjes, snorpunt } = H;
const def = H.maker(MAAT);

const MOS = 0x5b7a3a, MOSL = 0x86a94e, SCHORS = 0x5a3f2b, SCHORSL = 0x7d5a3c, ROOD = 0xc8452f, GOUD = metaal(0xe0b040), ZILVER = metaal(0xd2d8e0, { ruw: .3 }), WIT = stof(0xf6efe0), ROM = stof(0xf0e4d0);
/** schorsband: stroken bast rond een zuil (straal onder r0, boven r1, hoogte h, voet op y0) */
function schors(r0, r1, h, n, o = {}) {
  const rnd = willekeur(o.zaad ?? 3), g = groep(o), k = (o.kleuren ?? [SCHORS, 0x6b4c34, 0x4a3323]).map(c => stof(c));
  for (let i = 0; i < n; i++) { const a = i * TAU / n + rnd() * .12, l = h * (.62 + .36 * rnd()), y = (h - l) * rnd() + l / 2, u = y / h, r = r0 + (r1 - r0) * u; const s = doos(TAU * r / n * .92, l, r * .3, k[i % 3], { rond: .03, pos: [Math.sin(a) * r, y, Math.cos(a) * r] }); s.rotation.set((r0 - r1) / h * -1, a, 0, 'YXZ'); g.add(s); }
  return g;
}

/* ================= b01 Eikelpage ================= */
function bouwEikel() {
  const f = pop({ h: .3, been: { x: .12, y: .06, boven: .16, onder: .16, dik: [.05, .045, .06], mat: stof(ROOD), voet: .05, teen: s => schoen(.13, .1, .2, leer(0x4a6a30), { punt: .13 }) },
    arm: { x: .27, y: .4, z: .04, boven: .16, onder: .15, dik: .045, mat: stof(MOS), hand: .07, handmat: WIT } });
  eikel(f, 'lijf', 1);
  const rd = stof(ROOD), rdl = stof(0xe06a45);
  f.hang('lijf', herfstblad(.62, rd, { pos: [0, .56, -.3], rot: [PI - .42, 0, 0], dik: .05 }), ring(.3, .05, rdl, { pos: [0, .5, -.01], rot: [PI / 2 - .08, 0, 0] }), herfstblad(.34, rd, { pos: [-.24, .53, .05], rot: [PI - .1, 0, .75] }), bol(.05, GOUD, { pos: [-.06, .46, .32] }));
  f.hang('handR', groep({ pos: [0, 0, .06] }, cilinder(.24, .24, .035, ZILVER, { rot: [PI / 2, 0, 0], zijden: 30 }), ring(.235, .035, metaal(0xeef2f6, { ruw: .25 }), {}), ring(.13, .014, metaal(0x9aa4b2), { pos: [0, 0, .02] })));
  return f.klaar();
}
const TRAY = naar([-.38, .1, .2], [-.6, .35, .75]);
const E_STA = { lijf: { p: NUL, r: [-.05, -.45, 0] }, grijpR: TRAY, armL: [-.5, .35, 0], elleboogL: 1.5 };
const eikelLoop = q => { const b = puls(q, .5, .3); return { ...waggel(q, { pas: .34, til: .1, rol: .12, wip: .05, arm: 0 }), grijpR: naar([-.38, .1 + .03 * golf(2 * q), .2], [-.6, .35, .75]), armL: [-.5, .35, 0], elleboogL: 1.5, lijf: { p: [0, .05 * Math.abs(golf(q)) - .02, 0], r: [-.06 + .24 * b, -.45 + .1 * golf(q, .25), .12 * golf(q)] } }; };
const eikelMep = tik(E_STA, { lijf: { p: [0, 0, -.08], r: [-.2, -.75, 0] }, grijpR: naar([-.42, .62, -.1], [-.7, .4, .5]) }, { lijf: { p: [0, .04, .14], r: [.3, -.2, 0] }, grijpR: naar([-.16, .3, .46], [.1, -.35, .9]), stapR: [0, 0, .16] });

/* ================= b02 Mierenlakeien ================= */
function bouwMieren() {
  const f = new Figuur(), l = mat(0x4a2e26, { ruw: .18, spiegel: .9 }), d = leer(0x2a1a16), gr = stof(0x6da03c), grd = stof(0x8cc050);
  f.bot('blad', 'wortel', [0, .66, 0]);
  for (let i = 0; i < 8; i++) {
    const s = i % 2 ? 1 : -1, z = .84 - Math.floor(i / 2) * .52, n = 'm' + i; f.bot(n, 'wortel', [s * .56, .22, z]);
    f.hang(n, bol(.085, l, { pos: [0, .01, 0], schaal: [.9, .9, 1.2] }), bol(.125, l, { pos: [0, .04, -.17], schaal: [.92, .9, 1.2] }), bol(.115, l, { pos: [0, .06, .15], schaal: [1.05, .95, 1] }), ring(.075, .028, stof(ROOD), { pos: [0, .035, .07], rot: [-.2, 0, 0] }),
      stok([0, .06, 0], [-s * .07, .33, -.02], .026, d), stok([.04, .12, .2], [.1, .24, .28], .016, d), stok([-.04, .12, .2], [-.1, .24, .28], .016, d));
    kijkers(f, n, [0, .06, .15], [.115, .11, .115], { h: .6, v: .25, maat: .04, blik: [.15, 0] });
    for (const [k, plek] of [['a', [[1, .1], [-1, 0], [1, -.1]]], ['b', [[-1, .1], [1, 0], [-1, -.1]]]]) { f.bot(n + k, n, NUL); for (const [x, zz] of plek) f.hang(n + k, hoorn([[x * .06, 0, zz * .5], [x * .17, .05, zz * 1.2], [x * .22, -.155, zz * 1.8]], [.03, .026, .018], d)); }
  }
  for (let i = 0; i < 8; i++) for (const k of ['m' + i, 'm' + i + 'a', 'm' + i + 'b']) for (const c of f.g[k].children) if (!f.g[c.name]) { c.position.multiplyScalar(1.4); c.scale.multiplyScalar(1.4); }
  f.hang('blad', pers([[0, 1.32], [.66, .15, .55, .95], [.12, -1.05, .72, -.75], [-.12, -1.05], [-.66, .15, -.72, -.75], [0, 1.32, -.55, .95]], .06, gr, { rot: [PI / 2, 0, 0], rand: .025 }), stok([0, .045, -1.3], [0, .045, 1.2], .034, grd),
    ...[-.7, -.35, 0, .35, .7].flatMap(z => [1, -1].map(s => stok([0, .042, z - .1], [s * .4 * (1 - Math.abs(z) * .45), .042, z + .14], .018, grd, { schaduw: false }))));
  f.bot('kussen', 'blad', [0, .13, -.08]);
  const rd = stof(ROOD, { ruw: .55 }); f.hang('kussen', doos(.56, .2, .56, rd, { rond: .1 }), bol(.05, GOUD, { pos: [0, .1, 0], schaal: [1, .6, 1] }), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => groep({ pos: [a * .28, -.01, b * .28] }, bol(.055, GOUD), kegel(.045, .11, GOUD, { pos: [a * .05, -.05, b * .05] }))));
  return f.klaar();
}
const mierPas = (q, a = .5) => { const r = {}; for (let i = 0; i < 8; i++) { const c = Math.cos(TAU * q), s = golf(q); r['m' + i] = { p: [0, .018 * Math.abs(s), 0], r: [.04 * c, 0, 0] }; r['m' + i + 'a'] = { r: [0, a * c, 0], p: [0, .05 * Math.max(0, -s), 0] }; r['m' + i + 'b'] = { r: [0, -a * c, 0], p: [0, .05 * Math.max(0, s), 0] }; } return r; };
const mierLoop = q => ({ ...mierPas(q, .55), blad: { p: [0, .012 * golf(2 * q), 0] }, kussen: { p: [0, .02 * Math.abs(golf(q)), 0], r: [0, 0, .05 * golf(q)] } });
const mierHap = q => { const w = sleutels(q, [[0, [0, 0]], [.3, [-.2, -.35], H.uit], [.5, [.24, .4], H.aan], [.68, [.12, .1], H.uit], [1, [0, 0]]]), r = {}; for (let i = 0; i < 8; i++) r['m' + i] = { p: [0, Math.max(0, .12 * w[0]), w[0]], r: [w[1], 0, 0] }; return { ...r, blad: { p: [0, .04, w[0] * .9], r: [w[1] * .45, 0, 0] }, kussen: { p: [0, .3 * puls(q, .55, .2, .3), 0], r: [w[1], 0, 0] } }; };

/* ================= b03 Pofzwammetje ================= */
function bouwPof() {
  const f = pop({ h: .5, been: { x: .17, y: -.26, boven: .11, onder: .1, dik: [.1, .09, .1], mat: stof(0xd8c8a8), voet: .06, teen: () => bol(.135, stof(0xcbb58e), { schaal: [1, .62, 1.35], pos: [0, -.005, .05] }) } });
  const c = [0, .08, 0], R = [.5, .46, .5], w = stof(0xfaf2e2, { ruw: .75 }), rd = mat(ROOD, { ruw: .4 });
  f.bot('bol', 'lijf', NUL);
  f.hang('bol', bol(.5, w, { pos: c, schaal: [1, .92, 1] }), bol(.24, w, { pos: opEi(c, R, .52, -.2, .78), schaal: [1, .9, .9] }), bol(.24, w, { pos: opEi(c, R, -.52, -.2, .78), schaal: [1, .9, .9] }),
    ...[[-.35, 1.0, .13], [.95, .8, .11], [-1.3, .62, .13], [-1.15, .02, .1], [-1.9, .25, .12], [1.5, .35, .12], [3, .7, .13], [-2.5, .8, .11], [0, 1.45, .1], [-1.7, -.35, .08], ].map(([h, v, s]) => { const p = opEi(c, R, h, v, .985), b = bol(s, rd, { pos: p, schaal: [1, 1, .28] }); b.lookAt(p[0] * 2, p[1] * 2 - .05, p[2] * 2); return b; }),
    ...[0, 1, 2, 3, 4, 5, 6].map(i => pluk(.075, .16, stof(i % 2 ? MOS : MOSL), { pos: [Math.sin(i * .9) * .33, -.3, Math.cos(i * .9) * .33], naar: [Math.sin(i * .9), -.75, Math.cos(i * .9)] })));
  kijkers(f, 'bol', c, R, { h: .36, v: .26, maat: .14, blik: [.12, -.1] });
  f.hang('bol', ...brauwen(c, R, { h: .36, v: .66, breed: .15, frons: -.16, dik: .026, kleur: 0x8a5a3a }), ...wangen(c, R, 0xf0907a, { h: .6, v: -.18, maat: .12 }).map(b => { b.position.multiplyScalar(1.14); return b; }), ring(.05, .028, mat(0xa04a3a), { pos: opEi(c, R, 0, -.2, 1.03), schaduw: false }));
  wolkjes(f, 'puf', 0xf6e2a8, { n: 6, plek: [-.2, .5, .85], maat: .6, hoog: .3, spreid: .3, sterkte: .9 });
  return f.klaar();
}
const P_STA = { lijf: { p: NUL, r: [0, -.55, 0] }, bol: { s: [1, 1, 1] }, puf: 0 };
const pofLoop = q => { const t = .035 * golf(q * 4), h = .05 * golf(q * 2); return { ...waggel(q, { pas: .24, til: .09, rol: .16, wip: .05, arm: 0, kijk: -.55 }), bol: { s: [1.03 - h + t, 1 + h, 1.03 - h - t], r: [0, 0, t] } }; };
const pofBlaas = q => ({ ...tik(P_STA, { lijf: { p: [0, .06, -.08], r: [-.28, -.55, 0] }, bol: { s: [1.14, 1.12, 1.14] } }, { lijf: { p: [0, -.06, .1], r: [.25, -.35, 0] }, bol: { s: [.84, .8, .9] } })(q), puf: klem((q - .44) / .5) });

/* ================= b04 Rolbode ================= */
function bouwPissebed() {
  const f = new Figuur(), g = [mat(0x8a929c, { ruw: .35, spiegel: .6 }), mat(0x6a7078, { ruw: .35, spiegel: .6 })], d = leer(0x3a3e46), rd = stof(ROOD, { ruw: .5 });
  f.bot('lijf', 'wortel', [0, .2, 0]); f.bot('rol', 'wortel', [0, .4, 0]);
  const los = [], maten = [.72, .88, 1, 1.03, 1, .9, .72];
  maten.forEach((m, i) => { const n = 's' + i; f.bot(n, 'lijf', [0, 0, .45 - i * .155]); f.hang(n, bol(1, g[i % 2], { pos: [0, .03, 0], schaal: [.4 * m, .33 * m, .15] }), ring(.385 * m, .02, g[1 - i % 2], { pos: [0, .03, -.06], schaal: [1, .83, 1], boog: PI }));
    for (const [z, s] of ZIJ) { f.bot(n + z, n, [s * .28 * m, -.04, 0]); f.hang(n + z, hoorn([[0, 0, 0], [s * .12, -.02, .02], [s * .17, -.17, .03]], [.045, .036, .022], d)); } });
  f.bot('kop', 'lijf', [0, .03, .56]);
  f.hang('kop', bol(.24, g[0], { schaal: [1.1, .95, .85] }), bol(.03, d, { pos: [0, -.08, .2] }));
  kijkers(f, 'kop', NUL, [.26, .23, .2], { h: .5, v: .25, maat: .085, blik: [.15, 0] });
  f.hang('kop', groep({ pos: [0, .19, -.01], rot: [-.12, 0, -.06] }, cilinder(.17, .19, .11, rd), cilinder(.2, .2, .03, leer(0x2a2230), { pos: [0, -.05, .06], schaal: [1, 1, 1.25] }), bol(.04, GOUD, { pos: [0, .01, .185] })));
  for (const [z, s] of ZIJ) staart(f, 'spriet' + z, 'kop', [s * .13, .03, .17], { n: 2, lengte: .16, stralen: [.03, .026, .02], mat: d, rust: [1, 0, -s * .7], krul: [.3, 0], wind: .2, golven: 2 });
  f.bot('koker', 'lijf', [0, .43, -.05]);
  f.hang('koker', cilinder(.12, .12, .5, rd, { rot: [PI / 2, 0, 0] }), ring(.12, .025, GOUD, { pos: [0, 0, .24] }), ring(.12, .025, GOUD, { pos: [0, 0, -.24] }), cilinder(.075, .075, .2, WIT, { pos: [0, 0, .3], rot: [PI / 2, 0, 0] }), ring(.075, .012, rd, { pos: [0, 0, .36] }), stok([.1, -.06, 0], [.34, -.28, 0], .025, leer(0x4a3020)), stok([-.1, -.06, 0], [-.36, -.24, 0], .025, leer(0x4a3020)));
  los.push(bol(.4, g[0], {}), ...[-1.1, -.6, -.1, .4, .9, 1.4, 1.9, 2.4].map(a => ring(.402, .032, g[1], { rot: [0, PI / 2, 0], schaal: [1, 1, 1] }).rotateX(0)), ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => stok([-.27, Math.sin(i * TAU / 9) * .3, Math.cos(i * TAU / 9) * .3], [.27, Math.sin(i * TAU / 9) * .3, Math.cos(i * TAU / 9) * .3], .12, g[i % 2])), bol(.12, rd, { pos: [-.33, 0, 0], schaal: [.5, 1, 1] }));
  f.hang('rol', ...los); f.regelaar('bal', 0, w => { f.g.rol.visible = w > .5; f.g.lijf.visible = w <= .5; for (const m of f.wortel.children) if (m.isMesh) m.visible = w <= .5; });
  return f.klaar();
}
const pisPoten = (q, a = .55) => { const r = {}; for (let i = 0; i < 7; i++) for (const [z, s] of ZIJ) { const u = q * 1 + i * .19 + (s > 0 ? .5 : 0); r['s' + i + z] = [-a * Math.cos(TAU * u) * .3, a * Math.cos(TAU * u), s * .5 * Math.max(0, golf(u))]; } return r; };
const pisLoop = q => { const r = { ...pisPoten(q), lijf: { p: [0, .025 * golf(2 * q), 0], r: [0, 0, .05 * golf(q)] }, kop: [.08 * golf(2 * q), -.5, 0], koker: { r: [.06 * golf(2 * q, .2), 0, .08 * golf(q)] } }; for (let i = 0; i < 7; i++) r['s' + i] = { p: [0, .035 * golf(q - i * .13), 0] }; return r; };
const pisRol = q => { const op = q > .2 && q < .8, z = sleutels(q, [[0, 0], [.2, -.12, H.uit], [.5, .5, H.aan], [.8, .02, H.uit], [1, 0]]); return { bal: op ? 1 : 0, lijf: { p: [0, .05 * puls(q, .2, .2, .05), z * .7], r: [q < .2 ? -.8 * q : 0, 0, 0] }, kop: [.6 * puls(q, .2, .18, .05), -.5, 0], rol: { p: [0, .22 * puls(q, .42, .2, .25), z], r: [-(q - .5) * 9, 0, 0] } }; };

/* ================= b05 Schorshellebaardier ================= */
function bouwHelle() {
  const bast = stof(SCHORSL), bd = stof(SCHORS), mo = stof(MOS), ml = stof(MOSL), husk = stof(0x9ab03c);
  const f = mens({ maat: { heup: .74, spoor: .17, boven: .36, onder: .35, romp: .62, schouder: .3, schouderH: .52, arm: .3, pols: .28, kop: .33 }, kleur: { huid: bast, lijf: bd, mouw: stof(0x8c6844), onderarm: bd, hand: bast, broek: bast, been: bd, laars: bd }, zonder: ['romp', 'bekken', 'voeten'] });
  const c = f.kop.c, r = f.kop.r;
  f.hang('romp', cilinder(.27, .2, .66, bd, { pos: [0, .27, 0] }), schors(.21, .29, .66, 11, { pos: [0, -.06, 0], kleuren: [0x7d5a3c, 0x65472f, 0x8c6844] }), bol(.27, bast, { pos: [0, .58, 0], schaal: [1.1, .4, .95] }),
    groep({ pos: [0, .3, 0], rot: [0, 0, -.62] }, ring(.31, .05, mo, { rot: [PI / 2, 0, 0], schaal: [1.05, 1, 1.3] })), bol(.06, metaal(0xc0a060), { pos: [-.1, .3, .31] }));
  f.hang('heup', schors(.27, .2, .24, 9, { pos: [0, -.17, 0], zaad: 8 }));
  f.hang('hoofd', schors(r * .97, r * .92, .3, 9, { pos: [0, c[1] - .32, -.03], schaal: [.96, 1, .9], zaad: 5 }), langs(kegel(.075, .34, bast, { pos: opHoofd(f, 0, -.05, 1.3), zijden: 8 }), [0, .05, 1]), blaadje(.15, .06, ml, null, { pos: opHoofd(f, 0, .02, 1.65), rot: [-.4, 0, .3] }));
  kijkers(f, 'hoofd', c, [r, r * .95, r * .97], { h: .48, v: .1, maat: .1, wit: 0xfff0b0, iris: 0x4a2f16, blik: [.12, 0] });
  f.hang('hoofd', ...brauwen(c, [r, r, r], { h: .46, v: .38, breed: .24, frons: .12, dik: .055, kleur: MOS }));
  for (const [x, y, z, s] of [[0, -.24, .3, .15], [-.16, -.18, .26, .13], [.16, -.18, .26, .13], [-.08, -.4, .3, .12], [.08, -.4, .3, .11], [0, -.54, .3, .085], [-.27, -.08, .12, .1], [.27, -.08, .12, .1]]) f.hang('hoofd', bol(s, s > .115 ? mo : ml, { pos: [c[0] + x, c[1] + y, c[2] + z * .95], schaal: [1, 1.1, .8] }));
  const helm = groep({ pos: [0, c[1] + .1, c[2] - .03], rot: [-.3, 0, 0] }, bolkap(r * 1.1, husk, { hoek: 1.5, schaal: [1, 1, 1] }), ring(r * 1.12, .045, stof(0xeadcae), { rot: [PI / 2, 0, 0], pos: [0, .02, 0] }));
  for (let i = 0; i < 26; i++) { const y = .16 + .84 * (i / 25), a = i * 2.4, q = Math.sqrt(1 - y * y); helm.add(pluk(.045, .2, i % 2 ? husk : stof(0xc2cc5a), { pos: [Math.sin(a) * q * r * 1.18, y * r * 1.18, Math.cos(a) * q * r * 1.18], naar: [Math.sin(a) * q, y, Math.cos(a) * q], plat: 1 })); } f.hang('hoofd', helm);
  for (const [z] of ZIJ) f.hang('voet' + z, ...[-.09, 0, .09].map(x => hoorn([[x * .5, .02, 0], [x, -.01, .14], [x * 1.5, -.03, .26]], [.075, .06, .03], bd)));
  const steen = mat(0x8f9aa8, { ruw: .4, vlak: true }), st2 = mat(0xc6d0da, { ruw: .4, vlak: true });
  f.hang('greepL', stok([0, -.95, 0], [.02, .3, 0], .042, bast), stok([.02, .3, 0], [0, 1.0, 0], .045, bd), langs(kegel(.075, .34, st2, { pos: [0, 1.15, 0], zijden: 5 }), [0, 1, 0]), pers([[0, .62], [-.14, .66], [-.42, .5], [-.5, .8], [-.4, 1.08], [-.14, .92], [0, .96]], .09, steen, { rand: .035 }), pers([[0, .7], [.24, .8], [0, .9]], .08, st2, { rand: .03 }), ring(.06, .03, mo, { pos: [0, .62, 0], rot: [PI / 2, 0, 0] }), ring(.06, .03, mo, { pos: [0, .97, 0], rot: [PI / 2, 0, 0] }), blaadje(.2, .08, ml, null, { pos: [.03, .2, 0], rot: [0, 0, -1] }));
  return f.klaar();
}
const HG = (d, w) => ({ doel: d, wijs: w, knik: [1, -.4, -.4] });
const HL_STA = { heup: { p: [0, -.02, 0], r: [0, -.35, 0] }, romp: NUL, hoofd: [0, -.3, 0], grijpL: HG([.5, .98, .34], [.02, 1, .06]), armR: [.05, .12, 0], elleboogR: .15, stapL: [0, 0, .1], stapR: [0, 0, -.08] };
const helleLoop = q => { const b = loopbenen(q, { pas: .56, til: .22, wip: .03, leun: 0, draai: .1 }), k = .03 * golf(4 * q); return { ...b, heup: plus(b.heup, { r: [0, -.3, 0] }), hoofd: [.04 * golf(2 * q), -.28, k], grijpL: HG([.5, 1.0 + .06 * Math.abs(golf(q)), .34], [.02 + k, 1, .05 + .07 * golf(2 * q)]), armR: [-.8 * Math.cos(TAU * q), .1, 0], elleboogR: .08 }; };
const helleHouw = tik(HL_STA, { heup: { p: [0, .02, -.08], r: [-.08, -.25, 0] }, romp: [-.18, -.1, 0], grijpL: HG([.36, 1.5, .05], [.05, .8, -.6]), armR: [-.5, .4, 0], elleboogR: .8 }, { heup: { p: [0, -.13, .14], r: [.2, -.3, 0] }, romp: [.35, -.2, 0], hoofd: [-.3, -.2, 0], grijpL: HG([.2, .8, .56], [-.1, .02, 1]), stapL: [0, 0, .36], armR: [-.6, .4, 0], elleboogR: .3 });

/* ================= b06 Egelridder ================= */
function bouwEgel() {
  const br = stof(0x7a5a40), cr = stof(0xe8cda4), sd = stof(0x4a3426), sl = stof(0xb08a60), rd = stof(ROOD, { ruw: .6 });
  const f = pop({ h: .56, been: { x: .2, y: -.24, boven: .16, onder: .15, dik: [.11, .09, .1], mat: br, voet: .06, teen: () => groep({}, schoen(.21, .15, .28, ZILVER, { hak: .06 }), ring(.1, .03, rd, { pos: [0, .08, 0], rot: [PI / 2, 0, 0] })) },
    arm: { x: .39, y: .14, z: .08, boven: .17, onder: .15, dik: .075, mat: br, matOnder: ZILVER, hand: .1, handmat: cr } });
  f.bot('kop', 'lijf', [0, .38, .06]);
  f.hang('lijf', bol(.46, br, { schaal: [1, .95, .95] }), bol(.4, ZILVER, { pos: [0, .0, .14], schaal: [.98, .98, .95] }), stok([0, .2, .5], [0, -.22, .5], .022, GOUD), bol(.07, GOUD, { pos: [0, .04, .53], schaal: [1, 1, .5] }), ring(.4, .04, leer(0x4a2f20), { pos: [0, -.2, .04], rot: [PI / 2, 0, 0], schaal: [1.02, 1, 1] }));
  f.hang('lijf', plooikraag(.3, rd, { pos: [0, .31, .06], n: 16, golf: .025, hoog: .06, rot: [.08, 0, 0] }), plooikraag(.24, stof(0xe87a5a), { pos: [0, .37, .06], n: 14, golf: .02, hoog: .05 }));
  const c = [0, .16, .02], R = [.3, .28, .29];
  f.hang('kop', bol(.3, cr, { pos: c, schaal: [1, .95, .97] }), langs(kegel(.16, .36, cr, { pos: [0, .1, .36] }), [0, -.02, 1]), bol(.075, mat(0x2a1c1a, { ruw: .25 }), { pos: [0, .11, .55] }), bol(.31, br, { pos: [0, .22, -.06], schaal: [1.02, .9, .9] }), mond([0, .1, .2], [.2, .16, .2], { v: -.55, breed: .4, bocht: .12, dik: .017 }));
  kijkers(f, 'kop', c, R, { h: .52, v: .22, maat: .095, blik: [.1, .0] }); f.hang('kop', ...brauwen(c, R, { h: .52, v: .58, breed: .2, frons: .1, dik: .035, kleur: 0x4a3426 }));
  for (const [, s] of ZIJ) f.hang('kop', bol(.09, br, { pos: [s * .25, .33, .08], schaal: [1, 1, .6] }), bol(.055, stof(0xd8a080), { pos: [s * .25, .33, .125], schaal: [1, 1, .5] }));
  const waaier = groep({ pos: [0, .2, -.16] }); f.bot('waaier', 'kop', [0, .1, -.12]);
  for (let rij = 0; rij < 4; rij++) for (let i = 0; i < 11 - (rij % 2); i++) { const n = 11 - (rij % 2), a = (i / (n - 1) - .5) * 3.7, L = [.62, .56, .5, .44][rij], u = [.24, .24, .22, .2][rij], x = Math.sin(a), y = Math.cos(a), z = [-.15, -.55, -.95, -1.4][rij], v = [x, y, z], p = [x * u * 1.25, y * u, -.05 - rij * .07]; f.hang('waaier', pluk(.062, L, i % 2 ? br : sd, { pos: [p[0] + x * L * .35, p[1] + y * L * .35, p[2] + z * L * .35], naar: v, plat: .85 }), pluk(.034, L * .36, sl, { pos: [p[0] + x * L * .72, p[1] + y * L * .72, p[2] + z * L * .72], naar: v, plat: 1 })); }
  for (let i = 0; i < 16; i++) { const a = PI + (i % 6 - 2.5) * .42, y = -.05 - Math.floor(i / 6) * .17; f.hang('lijf', pluk(.07, .34, i % 2 ? sd : br, { pos: [Math.sin(a) * .46, y, Math.cos(a) * .44], naar: [Math.sin(a), .15, Math.cos(a)] })); }
  f.hang('waaier', groep({ pos: [-.24, .52, -.16] }, bol(.15, mat(0xd8382a, { ruw: .25 }), { schaal: [1, .92, 1] }), stok([0, .1, 0], [.02, .22, 0], .02, sd), blaadje(.16, .07, stof(MOSL), null, { pos: [.02, .15, 0], rot: [0, 0, -1.1] })));
  return f.klaar();
}
const EG_STA = { wortel: { r: NUL, p: NUL }, lijf: { p: NUL, r: [-.04, -.3, 0] }, kop: [-.1, -.2, 0], waaier: NUL, armR: [.35, .4, 0], elleboogR: 1.2, armL: [.35, .4, 0], elleboogL: 1.2 };
const egelLoop = q => ({ ...waggel(q, { pas: .32, til: .11, rol: .12, wip: .05, leun: -.05, arm: .5, spreid: .35, buig: .9, kijk: -.3 }), kop: [-.14 + .05 * golf(2 * q), -.2, -.05 * golf(q)], waaier: [.12 * golf(2 * q, .1), 0, .1 * golf(q, .1)] });
const egelRam = tik(EG_STA, { wortel: { r: [0, -1.5, 0], p: [0, 0, -.1] }, lijf: { p: [0, -.1, 0], r: [.1, 0, 0] }, kop: [.2, 0, 0], waaier: [.35, 0, 0] }, { wortel: { r: [0, -2.75, 0], p: [0, .05, .5] }, lijf: { p: [0, 0, 0], r: [.3, 0, 0] }, kop: [.3, .5, 0], waaier: [-.35, 0, 0] }, { wortel: { r: [0, -2.9, 0], p: [0, 0, .32] }, lijf: { p: [0, 0, 0], r: [.15, 0, 0] }, kop: [.1, .5, 0], waaier: [-.1, 0, 0] });

/* ================= b07 Braamheer ================= */
const braam = (r, m, m2, o = {}) => { const g = groep(o); g.add(bol(r * .82, m)); for (let i = 0; i < 20; i++) { const y = 1 - (i + .5) / 10, q = Math.sqrt(1 - y * y), a = i * 2.4; g.add(bol(r * .36, i % 3 ? m : m2, { pos: [Math.sin(a) * q * r * .78, y * r * .78, Math.cos(a) * q * r * .78] })); } return g; };
function bouwBraam() {
  const f = new Figuur(), v1 = stof(MOS), v2 = stof(0x7da044), v3 = stof(0x5e3f63), bes = mat(0x6a3f86, { ruw: .22, spiegel: .8 }), bes2 = mat(0x9a4a86, { ruw: .22, spiegel: .8 }), doorn = mat(0xead9b0);
  f.bot('lijf', 'wortel', [0, .8, 0]); f.bot('kop', 'lijf', [0, .66, .02]);
  const prof = u => .17 + .13 * Math.pow(Math.abs(u - .3) / .7, 1.3) + (u < .15 ? .05 : 0);      // taille
  f.hang('lijf', draai([[.15, -.2], [.13, 0], [.2, .3], [.22, .45], [.1, .58]], v3));
  for (let k = 0; k < 7; k++) { const p = []; for (let i = 0; i <= 12; i++) { const u = i / 12, a = k * TAU / 7 + u * (k % 2 ? 3.2 : -3.4), r = prof(u); p.push([Math.sin(a) * r, -.25 + u * .8, Math.cos(a) * r * .9]); } f.hang('lijf', buis(p, .048, [v1, v2, v3][k % 3], { stappen: 40 })); for (const i of [2, 5, 8, 11]) f.hang('lijf', pluk(.03, .12, doorn, { pos: [p[i][0] * 1.2, p[i][1], p[i][2] * 1.2], naar: [p[i][0], .1, p[i][2]] })); }
  f.hang('lijf', ...[.32, .13, -.06].map(y => braam(.075, bes, bes2, { pos: [0, y, .27] })), groep({ pos: [-.17, .4, .25], rot: [.2, -.5, 0] }, ...[0, 1, 2, 3, 4].map(i => bol(.07, stof(0xf0709a), { pos: [Math.sin(i * TAU / 5) * .07, Math.cos(i * TAU / 5) * .07, 0], schaal: [1, 1, .6] })), bol(.06, stof(0xffb8cc), { pos: [0, 0, .04] })), blaadje(.2, .1, v2, null, { pos: [-.2, .34, .22], rot: [.2, -.4, 1.9] }));
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + .3; f.hang('lijf', groep({ pos: [Math.sin(a) * .14, .5, Math.cos(a) * .13], rot: [0, a, 0] }, blaadje(.3, .12, i % 2 ? v1 : v2, null, { rot: [1.05, 0, 0] }))); }
  const c = [0, .22, 0], R = [.27, .27, .26];
  f.hang('kop', braam(.31, bes, bes2, { pos: c }), bol(.24, mat(0xb98ac4, { ruw: .4 }), { pos: [0, .2, .11], schaal: [1, .92, .8] }));
  kijkers(f, 'kop', [0, .21, .08], [.24, .22, .22], { h: .44, v: .18, maat: .1, wit: 0xf6ffd0, iris: 0x3a1a3a, blik: [.12, 0] });
  f.hang('kop', ...brauwen([0, .21, .08], [.24, .22, .22], { h: .45, v: .62, breed: .24, frons: .05, dik: .026, kleur: MOS }), snorpunt(v1, { breed: .2, dik: .035, pos: [0, .15, .31], krul: .1 }), mond([0, .21, .08], [.24, .22, .22], { v: -.5, breed: .18, bocht: .06, dik: .016 }));
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5; f.hang('kop', groep({ pos: [0, .5, 0], rot: [0, a, 0] }, blaadje(.26, .11, i % 2 ? v2 : v1, null, { rot: [1.15 + .2 * (i % 2), 0, 0] }))); } f.hang('kop', stok([0, .48, 0], [.05, .68, -.05], .035, v1));
  armen(f, 'lijf', { x: .25, y: .4, boven: .28, onder: .26, dik: .055, mat: v1, matOnder: v2, hand: .075 });
  for (const [z, s] of ZIJ) f.hang('hand' + z, ...[-.06, 0, .06].map((x, i) => hoorn([[x, -.04, .02], [x * 1.6, -.17, .05], [x * 1.9, -.3, .02 + .03 * i], [x * 1.6, -.38, .08]], [.032, .028, .022, .01], v2)));
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7; f.bot('r' + i, 'wortel', [Math.sin(a) * .1, .6, Math.cos(a) * .1]); const s = Math.sin(a), k = Math.cos(a), m = [v1, v3, v2][i % 3]; f.hang('r' + i, hoorn([[0, .08, 0], [s * .16, -.12, k * .16], [s * .3, -.42, k * .3], [s * .5, -.55, k * .5], [s * .66, -.42, k * .66], [s * .56, -.32, k * .56]], [.085, .08, .07, .06, .045, .025], m), ...[[.24, -.28], [.42, -.52]].map(([r, y]) => pluk(.032, .13, doorn, { pos: [s * (r + .06), y + .06, k * (r + .06)], naar: [s, .8, k] }))); }
  const b = kettingbotten(f, 'zweep', 'handR', [0, -.08, .02], 5, .19, { wijs: 1, rust: [PI, 0, 0], krul: [0, 0] }); const ranken = [slang(f, b, { stralen: [.065, .065, .06, .05, .025], mat: v2, punt: [0, .19, 0], stappen: 24 })];
  b.forEach((n, i) => f.hang(n, pluk(.03, .12, doorn, { pos: [0, .1, i % 2 ? .06 : -.06], naar: [0, .2, i % 2 ? 1 : -1] })));
  f.regelaar('rank', 0, w => { ranken[0].visible = w > .02; f.g.zweep1.visible = w > .02; });
  return f.klaar();
}
const zw = (l, k = 0) => ({ rank: l > .05 ? 1 : 0, zweep1: { s: [1, Math.max(.05, l), 1] }, zweep2: [k, 0, 0], zweep3: [k * .7, 0, 0], zweep4: [-k * .8, 0, 0], zweep5: [-k, 0, 0] });
const BR_STA = { lijf: { p: NUL, r: [.02, -.35, 0] }, kop: [-.05, -.25, 0], armR: [.5, .35, 0], elleboogR: .9, armL: [.2, .5, 0], elleboogL: 1.1, ...zw(0) };
const braamRokken = (q, a = .3) => { const r = {}; for (let i = 0; i < 7; i++) { const u = q + i * 3 / 7; r['r' + i] = { p: [0, .05 * Math.max(0, golf(u)), .1 * Math.cos(TAU * u)], r: [a * Math.cos(TAU * u), .3 * golf(u), 0] }; } return r; };
const braamLoop = q => ({ ...BR_STA, ...braamRokken(q), lijf: { p: [0, .035 * golf(2 * q), .03 * golf(q)], r: [.12 + .06 * golf(q), -.33 + .1 * golf(q, .25), .06 * golf(q)] }, kop: [-.12 + .05 * golf(2 * q), -.25, .06 * golf(q)], armR: [.7 + .35 * golf(q), .25, 0], elleboogR: .6 - .3 * golf(q), armL: [.7 - .35 * golf(q), .3, 0], elleboogL: .6 + .3 * golf(q) });
const braamZwiep = tik(BR_STA, { lijf: { p: [0, .03, -.08], r: [-.15, -.6, 0] }, armR: [1.9, .8, 0], elleboogR: 1.4, ...zw(.5, -.4) }, { lijf: { p: [0, -.04, .12], r: [.15, .2, 0] }, armR: [1.55, -.1, .3], elleboogR: .05, ...zw(1, .25) });
const braamTrek = q => sleutels(q, [[0, BR_STA], [.28, { ...BR_STA, lijf: { p: [0, .03, -.08], r: [-.12, -.5, 0] }, armR: [1.7, .5, 0], elleboogR: 1.3, ...zw(.3, .5) }, H.uit], [.5, { ...BR_STA, lijf: { p: [0, -.03, .14], r: [.1, .15, 0] }, armR: [1.6, 0, 0], elleboogR: 0, ...zw(1.35, .06) }, H.aan], [.72, { ...BR_STA, lijf: { p: [0, -.05, -.16], r: [-.25, -.5, 0] }, armR: [.9, .5, 0], elleboogR: 1.7, armL: [1.1, .1, 0], elleboogL: 1.2, ...zw(.55, .7) }, H.uit], [1, BR_STA]]);

/* ================= b08 Stronk Roerniet ================= */
function bouwStronk() {
  const f = new Figuur(), b = stof(SCHORSL), bd = stof(SCHORS), hout = stof(0xecd9a8), hr = stof(0xc49a62), mo = stof(MOS), ml = stof(MOSL);
  f.bot('lijf', 'wortel', [0, .22, 0]);
  f.hang('lijf', draai([[.56, -.06], [.47, .1], [.42, .35], [.43, .72]], bd, { glad: true }), schors(.49, .44, .78, 15, { pos: [0, -.03, 0], kleuren: [0x7d5a3c, 0x65472f, 0x8a6442] }),
    cilinder(.43, .43, .06, hout, { pos: [0, .74, 0] }), ring(.43, .045, b, { pos: [0, .75, 0], rot: [PI / 2, 0, 0] }), ...[.33, .22, .11].map(r => ring(r, .016, hr, { pos: [.02, .772, .01], rot: [PI / 2, 0, 0], schaduw: false })), bol(.03, hr, { pos: [.02, .77, .01], schaduw: false }), stok([.05, .775, .03], [.38, .775, .15], .012, hr, { schaduw: false }));
  f.hang('lijf', zwam(.17, { pos: [-.42, .5, -.02], rot: [0, 0, 1.25], hoog: .13, stip: WIT, hoed: mat(ROOD, { ruw: .4 }) }), zwam(.1, { pos: [-.42, .33, -.12], rot: [0, 0, 1.3], hoog: .1, stip: WIT, hoed: mat(ROOD, { ruw: .4 }) }), mosplak(.4, .3, { pos: [.18, .74, -.25], n: 6 }), mosplak(.3, .24, { pos: [-.3, .7, -.24], n: 5, zaad: 4 }), stok([.4, .45, -.05], [.62, .7, -.08], .05, b), blaadje(.24, .1, ml, mo, { pos: [.6, .68, -.06], rot: [0, 0, -.6] }), blaadje(.2, .09, mo, null, { pos: [.58, .66, -.06], rot: [.3, 0, .5] }));
  const c = [0, .4, 0], R = [.49, .5, .49], og = kijkers(f, 'lijf', c, R, { h: .36, v: .22, maat: .135, wit: 0xf6edc8, iris: 0x3a2412, blik: [.12, 0], uit: 1.03 });
  const oogleden = ZIJ.map(([, s]) => lijn(c, R, [[s * .36 - .2, .2], [s * .36, .13], [s * .36 + .2, .2]], .03, bd, 1.06)); f.hang('lijf', ...oogleden);
  f.regelaar('dicht', 0, w => { og.forEach(e => { e.visible = w < .7; e.scale.set(1, 1.12 * (1 - w), .7); }); oogleden.forEach(o => { o.visible = w > .4; }); });
  f.hang('lijf', ...brauwen(c, R, { h: .36, v: .56, breed: .24, frons: .02, dik: .055, kleur: SCHORS }), langs(cilinder(.055, .085, .24, b, { pos: opEi(c, R, 0, .02, 1.18), zijden: 9 }), [0, .1, 1]), cilinder(.05, .05, .02, hout, { pos: opEi(c, R, 0, .045, 1.45), rot: [PI / 2 - .1, 0, 0], schaduw: false }), lijn(c, R, [[-.32, -.36], [-.1, -.3], [.12, -.33], [.32, -.42]], .032, mat(0x2a1a12), 1.03));
  for (let i = 0; i < 8; i++) { const a = (i + .5) * TAU / 8, s = Math.sin(a), k = Math.cos(a); f.bot('t' + i, 'wortel', [s * .36, .2, k * .36]); f.hang('t' + i, hoorn([[-s * .08, .1, -k * .08], [s * .13, -.02, k * .13], [s * .26, -.13, k * .26], [s * .42, -.15, k * .42]], [.15, .125, .09, .04], i % 2 ? b : bd)); }
  return f.klaar();
}
const ST_STA = { lijf: { p: NUL, r: [-.06, -.6, 0] }, dicht: 0 };
const stronkPoten = (q, a = 1) => { const r = {}; for (let i = 0; i < 8; i++) { const u = q + (i % 2) * .5; r['t' + i] = { p: [0, .09 * a * Math.max(0, golf(u)), .1 * a * Math.cos(TAU * u)], r: [.18 * a * Math.cos(TAU * u), 0, 0] }; } return r; };
const stronkLoop = q => { const w = klem(q / .72), stil = q > .74; return { ...stronkPoten(w), lijf: { p: [0, stil ? -.03 : .03 * Math.abs(golf(w * 1)), 0], r: [stil ? 0 : -.04, -.6, stil ? 0 : .13 * golf(w)] }, dicht: stil ? 1 : 0 }; };
const stronkTrap = tik({ ...ST_STA, t0: { p: NUL, r: NUL }, t7: { p: NUL, r: NUL } }, { lijf: { p: [0, .02, -.1], r: [-.12, -.7, .1] }, t0: { p: [0, .05, -.2], r: [.5, 0, 0] }, t7: { p: [0, .05, -.24], r: [.6, 0, 0] } }, { lijf: { p: [0, .05, -.02], r: [-.38, -.5, 0] }, t0: { p: [0, .34, .2], r: [-.9, 0, 0] }, t7: { p: [0, .4, .24], r: [-1.1, 0, 0] } });


/* ================= b09 Bladerdans ================= */
function bouwDans() {
  const f = new Figuur(), k = [0xd9822e, 0xc8452f, 0xe8b440, 0xb8602a].map(c => mat(c, { ruw: .6, dubbel: true })), goud = lichtgevend(0xffd84a, .55, { gloeikleur: 0xe0a020 });
  f.bot('lijf', 'wortel', [0, .05, 0]); f.bot('kop', 'lijf', [0, 1.42, 0]);
  const rijen = [[.06, .1, 4, .24, .5], [.24, .24, 6, .3, .6], [.46, .46, 8, .36, .9], [.64, .4, 8, .36, .75], [.82, .25, 6, .3, .5], [1.0, .13, 4, .28, .2], [1.18, .17, 6, .26, -.1], [1.33, .1, 4, .2, .2]], lijst = [];
  rijen.forEach(([y, R, n, L, uit], ri) => { for (let i = 0; i < n; i++) { const g = herfstblad(L, k[(i + ri) % 2 + (ri % 3 === 1 ? 2 : 0)], { dik: .035 }); f.hang('lijf', g); lijst.push({ g, y, R, n, i, uit, ri }); } });
  const kleed = (g, a, R, y, uit) => { g.position.set(Math.sin(a) * R, y, Math.cos(a) * R); g.rotation.set(PI - uit, a, 0, 'YXZ'); g.rotation.order = 'YXZ'; };
  f.regelaar('wijd', 0, () => {});
  f.regelaar('dans', 0, (w, pose) => { const wd = pose.wijd ?? 0; for (const l of lijst) { const a = (l.i + 2 * w) * TAU / l.n + l.ri * .5, d = wd * (.5 + .5 * Math.sin(l.i * 2.3 + l.ri)); kleed(l.g, a, l.R * (1 + .55 * wd) + .1 * d, l.y + .12 * d, l.uit + .5 * d); l.g.rotation.z = .35 * d; } });
  f.hang('kop', ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const a = i * TAU / 9, g = herfstblad(.3, k[i % 3], { dik: .035 }); g.position.set(Math.sin(a) * .2, .2, Math.cos(a) * .17); g.rotation.set(i % 2 ? .25 : -.1, a, i % 2 ? .3 : PI - .3, 'YXZ'); return g; }), bol(.2, k[0], { pos: [0, .22, 0] }), bol(.13, mat(0x5a2418), { pos: [0, .2, .1], schaal: [1.25, 1, .8] }));
  for (const [, s] of ZIJ) f.hang('kop', groep({ pos: [s * .095, .13, .24], rot: [0, s * .4, -s * .5] }, blaadje(.19, .09, goud, null, { dik: .03 }), bol(.034, mat(0x3a1408), { pos: [s * -.005, .09, .03] })));
  staart(f, 'kuif', 'kop', [0, .36, -.05], { n: 4, lengte: .14, stralen: [.07, .09, .07, .02], vorm: [.5, 1], mat: k[1], rust: [-.8, 0, 0], krul: [-.35, 0], wind: .25, sleep: .15 });
  f.hang('kop', herfstblad(.32, k[2], { pos: [.02, .36, -.02], rot: [-.5, 0, .3] }));
  for (const [z, s] of ZIJ) { const b = kettingbotten(f, 'tak' + z, 'lijf', [s * .15, 1.22, 0], 4, .17, { wijs: 1, rust: [s > 0 ? -.1 : .25, 0, -s * (s > 0 ? .75 : 1.25)], krul: [0, s * (s > 0 ? .28 : .1)] }); f.ketting('tak' + z, { schakels: b, wijs: 1, wind: .2, golven: 1, sleep: .1 }); b.forEach((n, i) => f.hang(n, herfstblad(.27 - .03 * i, k[(i + (s > 0)) % 4], { dik: .035, rot: [0, s * .5 - .5, 0] }))); }
  const wm = fxMat(0xfff6e0, .5), spiraal = (h, r) => { const p = []; for (let i = 0; i <= 30; i++) { const u = i / 30, a = h + u * TAU * 1.1; p.push([Math.sin(a) * r * (.7 + .5 * Math.sin(u * PI)), .12 + u * .75, Math.cos(a) * r * (.7 + .5 * Math.sin(u * PI))]); } return buis(p, .02, wm, { stappen: 50, fx: true }); };
  f.bot('wind', 'lijf', NUL); f.hang('wind', spiraal(0, .6), spiraal(PI, .6));
  f.bot('krans', 'lijf', [0, .75, 0]); const kr = []; for (let i = 0; i < 9; i++) { const g = herfstblad(.34, k[i % 3], { dik: .035 }); f.hang('krans', g); kr.push(g); }
  f.regelaar('uit', 0, w => kr.forEach((g, i) => { const a = i * TAU / 9 + w * 5, R = .4 + .55 * Math.sin(PI * Math.min(1, w)); g.visible = w > .02 && w < .98; g.position.set(Math.sin(a) * R, .05 * Math.sin(i * 2), Math.cos(a) * R); g.rotation.set(PI / 2, 0, -a - 1.2); g.rotation.order = 'YXZ'; g.rotation.set(PI / 2 - .2, a + 1.4, 0, 'YXZ'); }));
  return f.klaar();
}
const D_STA = { lijf: { p: NUL, r: [0, -.45, 0] }, kop: NUL, dans: 0, wijd: 0 };
const dansLoop = q => ({ dans: q, wijd: .75 * puls(q, .5, .3), lijf: { p: [0, .06 * Math.abs(golf(q)), 0], r: [.08, -.45 + .25 * golf(q), .1 * golf(q)] }, kop: [.05 * golf(2 * q), .15 * golf(q, .1), -.1 * golf(q)], wind: [0, TAU * q, 0] });
const dansSnij = q => ({ ...tik(D_STA, { lijf: { p: [0, -.05, -.05], r: [-.1, -1.1, 0] }, wijd: -.2 }, { lijf: { p: [0, .1, .12], r: [.15, .2, 0] }, wijd: .8 })(q), dans: q * 2, wind: [0, TAU * 2 * q, 0], uit: klem((q - .3) / .55) });

/* ================= b10 Vossenlakei ================= */
function bouwVos() {
  const f = new Figuur(), v = stof(0xdc7a30), vd = stof(0xb85a22), w = stof(0xfaf0e0), gr = stof(MOS), inkt = mat(0x2a1a1c, { ruw: .3 });
  f.bot('lijf', 'wortel', [0, .6, 0]); f.bot('nek', 'lijf', [0, .12, .38]); f.bot('kop', 'nek', [0, .3, .1]);
  f.hang('lijf', capsule(.215, .52, v, { rot: [PI / 2, 0, 0] }), bol(.24, v, { pos: [0, .02, .3] }), bol(.225, v, { pos: [0, .01, -.28] }), bol(.17, w, { pos: [0, -.1, .34], schaal: [.95, .8, 1] }),
    cilinder(.245, .245, .34, gr, { pos: [0, .01, 0], rot: [PI / 2, 0, 0], zijden: 26 }), ring(.246, .024, GOUD, { pos: [0, .01, .17] }), ring(.246, .024, GOUD, { pos: [0, .01, -.17] }), ...[-.09, .09].map(z => bol(.035, GOUD, { pos: [-.235, .1, z] })));
  f.hang('nek', stok([0, -.06, -.04], [0, .22, .08], .15, v), bol(.14, w, { pos: [0, .02, .1], schaal: [.9, 1.2, .8] }), plooikraag(.19, w, { pos: [0, .13, .06], n: 14, golf: .025, hoog: .055, rot: [.35, 0, 0] }));
  const c = [0, .05, .02], R = [.235, .21, .22];
  f.hang('kop', bol(.235, v, { pos: c, schaal: [1, .9, .95] }), langs(kegel(.125, .4, v, { pos: [0, .0, .32] }), [0, -.1, 1]), langs(kegel(.11, .34, w, { pos: [0, -.045, .29] }), [0, -.06, 1]), bol(.05, inkt, { pos: [0, -.015, .52] }), ...ZIJ.map(([, s]) => bol(.12, w, { pos: [s * .13, -.04, .1], schaal: [.9, .8, .9] })));
  kijkers(f, 'kop', c, R, { h: .56, v: .32, maat: .075, wit: 0xffe9a0, blik: [.1, 0] }); f.hang('kop', ...brauwen(c, R, { h: .56, v: .72, breed: .2, frons: -.05, dik: .02, kleur: 0x7a3a18 }));
  for (const [z, s] of ZIJ) { f.bot('oor' + z, 'kop', [s * .14, .2, -.02], { rust: [-.15, 0, -s * .25] }); f.hang('oor' + z, pluk(.1, .28, v, { pos: [0, .11, 0], plat: .5 }), pluk(.06, .18, w, { pos: [0, .09, .03], plat: .4 }), pluk(.052, .13, inkt, { pos: [0, .2, 0], plat: .6 })); }
  f.hang('kop', groep({ pos: [-.02, -.13, .43], rot: [-.15, -.55, .08] }, doos(.46, .3, .05, WIT, { rond: .02 }), stok([-.21, .13, .03], [0, -.02, .035], .012, stof(0xc8b890), { schaduw: false }), stok([.21, .13, .03], [0, -.02, .035], .012, stof(0xc8b890), { schaduw: false }), bol(.07, mat(ROOD, { ruw: .3 }), { pos: [0, -.03, .035], schaal: [1, 1, .4] })));
  for (const [n, x, z] of [['VL', .13, .3], ['VR', -.13, .3], ['AL', .13, -.3], ['AR', -.13, -.3]]) { poot(f, n, 'lijf', [x, -.1, z], [x * 1.1, .05, z], { boven: .25, onder: .24, knik: [0, 0, z > 0 ? -1 : 1], dik: [.072, .058, .07], mat: v, matOnder: w, dij: z < 0 ? .14 : .1 }); f.hang('knie' + n, ring(.06, .022, w, { pos: [0, -.06, 0], rot: [PI / 2, 0, 0] })); }
  const st = staart(f, 'staart', 'lijf', [0, .1, -.46], { n: 5, lengte: .19, stralen: [.08, .2, .26, .24, .14], mat: v, rust: [-1.15, 0, 0], krul: [.22, 0], wind: .16, sleep: .1 }); f.hang(st[4], bol(.17, w, { pos: [0, .16, 0], schaal: [1, 1.35, 1] }), pluk(.1, .22, w, { pos: [0, .4, -.02], plat: 1 })); f.hang(st[0], groep({ pos: [0, .03, .06] }, ring(.1, .04, stof(ROOD), { rot: [PI / 2, 0, 0] }), ...[1, -1].map(s => pluk(.07, .17, stof(ROOD), { pos: [s * .1, .03, .07], naar: [-s, 0, 0] }))));
  return f.klaar();
}
const VS_STA = { lijf: { p: NUL, r: NUL }, nek: [-.1, -.25, 0], kop: [.05, -.3, 0] };
const vosLoop = q => ({ ...draf(q, { pas: .54, til: .17, steun: .42 }), lijf: { p: [0, .05 * golf(2 * q, .1), 0], r: [.06 * golf(2 * q), 0, .04 * golf(q)] }, nek: [-.05 + .08 * golf(2 * q, .2), -.2, 0], kop: [.05 - .06 * golf(2 * q, .2), -.3, 0], oorL: [-.2 * golf(2 * q, .4), 0, 0], oorR: [-.2 * golf(2 * q, .4), 0, 0] });
const vosHap = tik(VS_STA, { lijf: { p: [0, -.08, -.14], r: [-.12, .2, 0] }, nek: [-.5, .2, 0], kop: [-.1, .2, 0] }, { lijf: { p: [0, .06, .18], r: [.12, -.3, 0] }, nek: [.5, -.6, 0], kop: [-.2, -.4, .3], stapVL: [0, .08, .2], stapVR: [0, 0, .16] });

/* ================= b11 Eekhoornhuzaar ================= */
function bouwHuzaar() {
  const f = new Figuur(), v = stof(0xb8582c), vl = stof(0xd98048), cr = stof(0xf6e2c0), gr = stof(MOS);
  f.bot('lijf', 'wortel', [0, .42, 0]); f.bot('kop', 'lijf', [0, .2, .42]);
  f.hang('lijf', bol(.25, v, { pos: [0, .02, -.16], schaal: [1, 1, 1.15] }), bol(.21, v, { pos: [0, .04, .18], schaal: [.95, 1, 1.1] }), bol(.17, cr, { pos: [0, -.06, .22], schaal: [.9, .85, 1.2] }), cilinder(.262, .252, .22, gr, { pos: [0, .03, -.02], rot: [PI / 2, 0, 0] }), ring(.262, .025, GOUD, { pos: [0, .03, .09] }), ring(.255, .025, GOUD, { pos: [0, .03, -.13] }));
  const c = [0, .04, .03], R = [.2, .19, .2];
  f.hang('kop', bol(.2, v, { pos: c }), bol(.11, cr, { pos: [0, -.03, .17], schaal: [1.1, .8, .9] }), bol(.035, mat(0x3a1c1c), { pos: [0, .01, .265] }), doos(.05, .065, .03, WIT, { rond: .01, pos: [0, -.11, .22] }), buis([[-.2, .12, .02], [-.13, -.02, .2], [.13, -.02, .2], [.2, .12, .02]], .018, stof(ROOD)));
  kijkers(f, 'kop', c, R, { h: .62, v: .24, maat: .075, wit: 0x1b2440, pupil: 0, blik: [0, 0] });
  for (const [, s] of ZIJ) f.hang('kop', pluk(.065, .22, v, { pos: [s * .12, .28, -.02], naar: [s * .2, 1, -.1] }), pluk(.04, .14, stof(0x6a2c14), { pos: [s * .145, .39, -.03], naar: [s * .2, 1, -.1] }));
  for (const [n, x, z] of [['VL', .12, .24], ['VR', -.12, .24], ['AL', .15, -.22], ['AR', -.15, -.22]]) poot(f, n, 'lijf', [x, -.08, z], [x * 1.1, .045, z + (z < 0 ? .06 : .04)], { boven: .18, onder: .18, knik: [0, 0, z > 0 ? -1 : 1], dik: [.065, .05, .065], mat: v, matTeen: vl, dij: z < 0 ? .16 : .08 });
  staart(f, 'staart', 'lijf', [0, .1, -.38], { n: 7, lengte: .19, stralen: [.08, .16, .21, .22, .2, .17, .12], mat: vl, rust: [-.75, 0, 0], krul: [0, 0], wind: .08, sleep: .05, stappen: 26 });
  const kr = [-.0, .35, .3, -.55, -.9, -.95, -.8]; f.krul = {}; for (let i = 1; i < 7; i++) { f.g['staart' + (i + 1)].rotation.set(kr[i], 0, 0); f.info['staart' + (i + 1)].rustQ.copy(f.g['staart' + (i + 1)].quaternion); }
  f.bot('ruiter', 'lijf', [0, .24, -.04]); const e = eikel(f, 'ruiter', .82);
  f.bot('pluim', 'ruiter', [-.12, .66, -.1]); f.hang('pluim', groep({ rot: [-.5, 0, .5] }, bol(.09, WIT, { pos: [0, .2, 0], schaal: [.7, 2.4, .5] }), bol(.07, stof(ROOD), { pos: [0, .02, 0] })));
  f.hang('ruiter', herfstblad(.46, stof(ROOD), { pos: [0, .46, -.24], rot: [PI - .7, 0, 0], dik: .045 }), ...ZIJ.map(([, s]) => groep({}, stok([s * .13, .08, .08], [s * .3, -.06, .16], .05, stof(ROOD)), stok([s * .3, -.06, .16], [s * .3, -.24, .1], .045, stof(ROOD)), doos(.11, .09, .19, leer(0x3a2a20), { rond: .035, pos: [s * .3, -.27, .14] }))), ring(.2, .04, stof(0xe06a45), { pos: [0, .41, 0], rot: [PI / 2, 0, 0], schaal: [1.2, 1.2, 1] }));
  armen(f, 'ruiter', { x: .22, y: .3, z: .03, boven: .15, onder: .14, dik: .042, mat: gr, hand: .065, handmat: WIT });
  f.hang('greepR', stok([0, -.06, 0], [0, .08, 0], .03, GOUD), ring(.06, .02, GOUD, { pos: [0, .08, 0], rot: [PI / 2, 0, 0] }), pers([[-.045, .08], [-.05, .4, -.07, .25], [.1, .78, .0, .62], [.05, .4, .06, .6], [.045, .08, .02, .25]], .035, mat(0x9ade4a, { ruw: .35 }), { rand: .012 }));
  return f.klaar();
}
const HZ_ARM = naar([-.42, .42, .12], [-.3, .9, .15], { in: 'ruiter' });
const HZ_STA = { lijf: { p: NUL, r: [-.05, -.15, 0] }, kop: [0, -.35, 0], ruiter: [0, -.35, 0], grijpR: HZ_ARM, grijpL: naar([.12, .12, .34], null, { in: 'ruiter' }) };
const huzaarLoop = q => { const g = galop(q, { pas: .5, til: .2, hoog: .24, kantel: .32, steun: .36 }), a = golf(q, -.2); return { ...g, lijf: { p: g.lijf.p, r: [g.lijf.r[0], -.15, 0] }, kop: [g.kop[0], -.35, 0], ruiter: { r: [-g.lijf.r[0] * .6 + .08, -.35, .05 * a], p: [0, .05 * Math.max(0, golf(q, -.32)), 0] }, pluim: [.3 * a, 0, 0], grijpR: naar([-.42, .46 + .06 * a, .12], [-.3, .9, .15 + .4 * a], { in: 'ruiter' }), grijpL: HZ_STA.grijpL }; };
const huzaarSprong = q => ({ ...tik(HZ_STA, { lijf: { p: [0, -.1, -.16], r: [-.2, -.15, 0] }, grijpR: naar([-.36, .72, -.14], [-.2, .6, -.7], { in: 'ruiter' }), ruiter: [-.2, -.6, 0] }, { lijf: { p: [0, .26, .16], r: [.05, -.15, 0] }, ruiter: [.4, -.05, 0], grijpR: naar([-.16, .2, .44], [.1, -.3, 1], { in: 'ruiter' }), stapVL: [0, .3, .2], stapVR: [0, .34, .24], stapAL: [0, .1, 0], stapAR: [0, .12, .04] })(q), pluim: [-.5 * puls(q, .5, .2), 0, 0] });

/* ================= b12 Maarschalk Kakelaar ================= */
function bouwKakelaar() {
  const ch = mat(0x6a3a2a, { ruw: .16, spiegel: 1, metaal: .15 }), chl = mat(0x935338, { ruw: .18, spiegel: 1 }), chd = mat(0x4a2a22, { ruw: .25, spiegel: .7 }), rd = stof(ROOD, { ruw: .6 }), gd = metaal(0xd8b468);
  const f = pop({ h: .92, been: { x: .2, y: -.32, boven: .27, onder: .27, dik: [.1, .075, .09], mat: chd, voet: .06, teen: s => groep({}, schoen(.2, .16, .3, leer(0x2a1a18), { hak: .06, bal: .06, balmat: gd }), cilinder(.1, .09, .12, leer(0x2a1a18), { pos: [0, .1, 0] })) },
    arm: { x: .4, y: .3, z: .04, boven: .25, onder: .24, dik: .075, mat: ch, matOnder: chd, hand: .11, handmat: WIT } });
  f.hang('lijf', bol(.44, ch, { pos: [0, .06, 0], schaal: [1, 1.12, .85] }), bol(.37, chl, { pos: [0, .16, .13], schaal: [1, .85, .82] }), ...[-.1, -.22, -.33].map((y, i) => ring(.37 - i * .045, .045, i % 2 ? chl : chd, { pos: [0, y, .06], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] })),
    ...ZIJ.map(([, s]) => groep({ pos: [s * .16, -.02, -.24], rot: [.16, s * .22, s * .06] }, bol(.31, ch, { schaal: [.75, 1.9, .5] }))), stok([0, .4, -.38], [0, -.5, -.36], .02, chd));
  f.hang('lijf', groep({ pos: [0, .1, .04], rot: [0, 0, -.68] }, cilinder(.45, .45, .13, rd, { schaal: [1.02, 1, .9], zijden: 32 }), ...[1, -1].map(s => ring(.45, .018, gd, { pos: [0, s * .065, 0], rot: [PI / 2, 0, 0], schaal: [1.02, .9, 1] }))));
  [[-.25, .2, 0], [-.13, .16, 1], [-.3, .05, 2], [-.17, .01, 0]].forEach(([x, y, k]) => { const z = .435 - Math.abs(x) * .32; f.hang('lijf', groep({ pos: [x, y + .04, z], rot: [-.1, -.5, 0] }, doos(.07, .09, .03, stof([0xc8452f, 0x5b7a3a, 0xf6efe0][k]), { rond: .01, pos: [0, .05, 0] }), bol(.05, gd, { pos: [0, -.03, .01], schaal: [1, 1, .5] }))); });
  for (const [z, s] of ZIJ) { f.hang('arm' + z, bol(.15, gd, { pos: [s * .02, .04, 0], schaal: [1.1, .55, 1.1] }), ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * TAU / 6; return stok([Math.sin(a) * .13, .02, Math.cos(a) * .13], [Math.sin(a) * .15, -.09, Math.cos(a) * .15], .025, gd); })); f.hang('lijf', hoorn([[s * .34, -.05, .16], [s * .5, -.16, .22], [s * .34, -.24, .38]], [.055, .045, .035], chd), bol(.06, WIT, { pos: [s * .33, -.24, .4] })); }
  f.bot('kop', 'lijf', [0, .58, .08]); const c = [0, .1, 0], R = [.31, .25, .27];
  f.hang('lijf', ring(.24, .06, gd, { pos: [0, .5, .04], rot: [PI / 2, 0, 0] }));
  f.hang('kop', bol(.31, ch, { pos: c, schaal: [1, .8, .87] }), bol(.2, chl, { pos: [0, .24, -.04], schaal: [1, .6, 1] }), snorpunt(stof(0xf0e2c0), { breed: .3, dik: .065, pos: [0, 0, .27], krul: .16 }));
  kijkers(f, 'kop', c, R, { h: .5, v: .25, maat: .09, blik: [.12, 0] }); f.hang('kop', ...brauwen(c, R, { h: .5, v: .68, breed: .24, frons: .14, dik: .035, kleur: 0xf0e2c0 }));
  for (const [z, s] of ZIJ) { f.bot('kaak' + z, 'kop', [s * .15, .22, .08]); f.hang('kaak' + z, hoorn([[0, 0, 0], [s * .2, .2, .1], [s * .32, .48, .2], [s * .22, .76, .32], [s * .02, .9, .4]], [.1, .1, .085, .065, .025], chl), hoorn([[s * .3, .44, .18], [s * .12, .5, .28]], [.06, .015], chl), hoorn([[s * .3, .62, .25], [s * .47, .72, .22]], [.05, .012], chl), ring(.105, .03, gd, { pos: [s * .1, .1, .05], rot: [PI / 2 - .4, 0, -s * .8] })); staart(f, 'spriet' + z, 'kop', [s * .27, .12, .14], { n: 2, lengte: .16, stralen: [.03, .026, .035], mat: chd, rust: [.7, 0, -s * 1], krul: [.3, 0], wind: .2, golven: 2 }); }
  return f.klaar();
}
const MK_STA = { lijf: { p: NUL, r: [-.1, -.35, 0] }, kop: [0, -.2, 0], armR: [-.3, .45, 0], elleboogR: 1.5, armL: [.3, .3, 0], elleboogL: .9, kaakL: NUL, kaakR: NUL };
const klikken = (q, n = 2) => { const k = .22 * Math.max(0, golf(n * q)); return { kaakL: [0, 0, k], kaakR: [0, 0, -k] }; };
const kakelLoop = q => ({ ...waggel(q, { pas: .5, til: .18, rol: .08, wip: .06, leun: -.12, arm: .6, spreid: .3, buig: .8, kijk: -.35 }), kop: [.02 + .07 * golf(2 * q), -.2, 0], ...klikken(q) });
const kakelKlem = tik(MK_STA, { lijf: { p: [0, -.08, -.12], r: [.1, -.35, 0] }, kop: [.3, -.1, 0], kaakL: [0, 0, -.45], kaakR: [0, 0, .45], armR: [-.8, .6, 0], armL: [-.8, .6, 0] }, { lijf: { p: [0, -.12, .22], r: [.5, -.2, 0] }, kop: [.7, 0, 0], kaakL: [0, 0, .22], kaakR: [0, 0, -.22], stapR: [0, 0, .3], armR: [-1, .5, 0], armL: [-1, .5, 0] }, { lijf: { p: [0, .06, .1], r: [-.3, -.3, 0] }, kop: [-.5, -.1, 0], kaakL: [0, 0, .25], kaakR: [0, 0, -.25], stapR: [0, 0, .24] });

/* ================= b13 Dennenappelgarde ================= */
function bouwDennen() {
  const f = pop({ h: .46, been: { x: .22, y: .05, boven: .22, onder: .22, dik: [.14, .12, .12], mat: stof(SCHORS), voet: .07, teen: () => groep({}, doos(.25, .15, .36, stof(0x4a3020), { rond: .06, pos: [0, 0, .06] }), ...[-.08, 0, .08].map(x => bol(.05, stof(0xa87a3a), { pos: [x, -.01, .24] }))) } });
  const hs = [0x8a5a34, 0x9c6a3c, 0x7a4a2a].map(k => leer(k, { ruw: .7 })), tip = leer(0xd0a058, { ruw: .7 }), kern = stof(0x4a2c1a), prof = u => .5 * Math.sin(PI * Math.min(1, .2 + u * .78)) ** .75 + .02;
  f.bot('romp', 'lijf', NUL); f.hang('romp', draai([[.2, 0], [.38, .15], [.42, .45], [.32, .85], [.12, 1.15], [.001, 1.22]], kern));
  const lijst = [], rijen = 9;
  for (let j = 0; j < rijen; j++) { const u = j / (rijen - 1), y = .04 + u * 1.06, R = prof(u) * .84, n = Math.max(5, Math.round(11 * prof(u) / .5)); for (let i = 0; i < n; i++) { const a = (i + (j % 2) * .5) * TAU / n, da = Math.atan2(Math.sin(a + .15), Math.cos(a + .15)); if ((j === 6 && Math.abs(da) < .62) ) continue; const m = 1 - .32 * u, g = groep({ pos: [Math.sin(a) * R, y, Math.cos(a) * R] }, bol(1, hs[(i + j) % 3], { pos: [0, -.02, .1 * m], schaal: [.165 * m, .075 * m, .16 * m] }), bol(1, tip, { pos: [0, .015, .215 * m], schaal: [.09 * m, .06 * m, .05 * m] })); g.rotation.order = 'YXZ'; f.hang('romp', g); lijst.push({ g, a, u, j }); } }
  f.regelaar('open', 0, w => lijst.forEach(l => l.g.rotation.set(.42 - .9 * l.u - .75 * Math.max(0, Math.min(1.2, typeof w === 'number' ? w : 0)) * (1 - .3 * l.u), l.a, 0)));
  const c = [0, .79, 0], R = [.36, .3, .36]; f.hang('romp', bol(.33, mat(0x2a1810), { pos: [0, .79, .02], schaal: [1, .5, 1] })); kijkers(f, 'romp', c, R, { h: .34, v: .05, maat: .105, wit: 0xffdc4a, iris: 0x3a1c08, blik: [.1, 0], uit: 1.02 });
  f.hang('romp', ...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i * TAU / 7; return pluk(.05, .42, stof(i % 2 ? MOS : MOSL), { pos: [Math.sin(a) * .1, 1.32, Math.cos(a) * .1], naar: [Math.sin(a) * .8, 1, Math.cos(a) * .8], plat: .6 }); }), stok([0, 1.15, 0], [.02, 1.36, -.02], .06, stof(SCHORS)));
  armen(f, 'romp', { x: .5, y: .5, boven: .26, onder: .22, dik: .085, mat: stof(SCHORS), hand: .14, handmat: stof(0x7d5a3c) });
  zwerf(f, 'schot', Array.from({ length: 12 }, (_, i) => groep({}, bol(1, hs[i % 3], { schaal: [.13, .06, .17] }), bol(1, tip, { pos: [0, .01, .14], schaal: [.075, .05, .05] }))), (i, u) => { const a = (i + .5) * TAU / 12, r = .5 + .95 * u; return { p: [Math.sin(a) * r, 1.05 + .3 * Math.sin(PI * u) - .45 * u * u, Math.cos(a) * r], r: [u * 5, a, 0], s: u > .9 ? .6 : 1 }; });
  return f.klaar();
}
const DN_STA = { lijf: { p: NUL, r: [0, -.42, 0] }, romp: NUL, open: .08, armR: [.35, .7, 0], elleboogR: .9, armL: [.35, .7, 0], elleboogL: .9, schot: 0 };
const dennenLoop = q => ({ ...waggel(q, { pas: .36, til: .13, rol: .13, wip: .07, arm: .5, spreid: .65, buig: .7, kijk: -.42 }), open: .1 + .5 * Math.max(0, golf(2 * q, .1)), romp: [.05 * golf(2 * q), 0, 0] });
const dennenBeuk = tik(DN_STA, { lijf: { p: [0, -.06, -.14], r: [-.22, -.5, 0] }, open: .7, armR: [-.9, .7, 0], armL: [-.9, .7, 0] }, { lijf: { p: [0, .06, .24], r: [.42, -.3, 0] }, open: 0, armR: [1.2, .3, 0], armL: [1.2, .3, 0], elleboogR: .4, elleboogL: .4, stapR: [0, 0, .2] });
const dennenSchud = q => { const t = q > .12 && q < .45 ? .1 * golf(q * 9) : 0; return { ...tik(DN_STA, { lijf: { p: [0, -.1, 0], r: [.08, -.42, 0] }, open: -.1, armR: [.6, .1, 0], armL: [.6, .1, 0], elleboogR: 1.8, elleboogL: 1.8 }, { lijf: { p: [0, .1, 0], r: [-.1, -.42, 0] }, open: 1.15, armR: [.3, 1.5, 0], armL: [.3, 1.5, 0], elleboogR: .1, elleboogL: .1 })(q), romp: [0, t * 2, t], schot: klem((q - .47) / .4) }; };

/* ================= b14 Maretakdame ================= */
function bouwMaretak() {
  const f = new Figuur(), bl = [0xa8c070, 0x8fb058, 0xc2d488].map(k => mat(k, { ruw: .5 })), bes = mat(0xffffff, { ruw: .2, spiegel: .9 }), tk = stof(SCHORSL), td = stof(SCHORS), huid = stof(0xe6efc4);
  f.bot('tak', 'wortel', [-.0, .0, -.42]);
  f.hang('tak', hoorn([[0, .18, 0], [.02, .6, -.12], [-.03, 1.15, -.16], [.02, 1.7, -.06], [0, 2.08, .16], [.02, 2.2, .42], [0, 2.1, .62]], [.1, .085, .08, .072, .062, .05, .03], tk), hoorn([[0, 1.5, -.1], [.05, 1.75, -.32], [.0, 1.98, -.4]], [.06, .045, .02], td), hoorn([[0, 2.08, .16], [-.12, 2.3, .1]], [.05, .02], td), ...[.5, 1.0, 1.4].map(y => ring(.09, .02, td, { pos: [0, y, y > .9 ? -.14 : -.1], rot: [PI / 2, 0, 0] })), ...[[0, 1.98, -.4, -.5], [-.12, 2.3, .1, .3], [0, 2.1, .62, 1]].flatMap(([x, y, z, r]) => [-.5, .5].map(d => blaadje(.24, .09, bl[d > 0 ? 0 : 2], null, { pos: [x, y, z], rot: [r, 0, d * 1.4] }))));
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .5, s = Math.sin(a), k = Math.cos(a); f.bot('w' + i, 'wortel', [s * .05, .22, -.42 + k * .05]); f.hang('w' + i, hoorn([[0, 0, 0], [s * .18, .03, k * .18], [s * .32, -.17, k * .32]], [.075, .06, .035], td)); }
  f.bot('lijf', 'wortel', [0, .98, .16]);      // hangt aan de tak
  f.hang('lijf', wolk(.34, .28, .34, 34, bl, { maat: .13, onder: 1, pos: [0, -.3, 0] }), bol(.33, bl[1], { pos: [0, -.3, 0], schaal: [1, .85, 1] }));
  for (let i = 0; i < 22; i++) { const y = 1 - (i + .5) / 11, q = Math.sqrt(1 - y * y), a = i * 2.4; f.hang('lijf', i % 3 ? blaadje(.28, .1, bl[i % 3], null, { pos: [Math.sin(a) * q * .36, -.3 + y * .3, Math.cos(a) * q * .36], rot: [y > 0 ? .9 : 2, a, .5] }) : bol(.062, bes, { pos: [Math.sin(a) * q * .47, -.3 + y * .4, Math.cos(a) * q * .47] })); }
  f.hang('lijf', draai([[.2, -.12], [.12, .06], [.17, .26], [.14, .38], [.07, .44], [.06, .52]], stof(0x6f9440)), ...[0, 1, 2, 3, 4, 5, 6].map(i => { const h = (i - 3) * .42; return bol(.046, bes, { pos: [Math.sin(h) * .15, .42 - .05 * Math.cos(h), Math.cos(h) * .15] }); }));
  f.bot('kop', 'lijf', [0, .5, .02]); const c = [0, .2, 0], R = [.235, .24, .23];
  f.hang('kop', bol(.24, huid, { pos: c }), bolkap(.27, mat(0x7c9c48, { ruw: .6, dubbel: true }), { pos: [0, .22, -.03], hoek: 1.9, opening: 2.3 }), bol(.16, mat(0x7c9c48, { ruw: .6 }), { pos: [0, .48, -.08], schaal: [1, .85, 1] }), ...[-.5, 0, .5].map((d, i) => blaadje(.26, .1, bl[i], null, { pos: [0, .56, -.08], rot: [-.3, 0, d] })), bol(.06, bes, { pos: [-.1, .44, .1] }), bol(.05, bes, { pos: [-.02, .47, .1] }), bol(.045, bes, { pos: [-.23, .08, .04] }));
  kijkers(f, 'kop', c, R, { h: .42, v: .05, maat: .085, iris: 0x3a5a1c, blik: [.12, 0] }); f.hang('kop', ...brauwen(c, R, { h: .42, v: .48, breed: .2, frons: -.06, dik: .016, kleur: 0x4a6a2a }), bol(.04, mat(ROOD, { ruw: .4 }), { pos: opEi(c, R, 0, -.42, 1), schaal: [1.3, .7, .5] }), ...wangen(c, R, 0xf0a08a, { h: .85, v: -.2, maat: .05 }), ...ZIJ.flatMap(([, s]) => [0, .12].map(d => stok(opEi(c, R, s * (.62 + d), .18, 1.02), opEi(c, R, s * (.78 + d), .32, 1.12), .012, mat(INKT), { schaduw: false }))));
  armen(f, 'lijf', { x: .17, y: .3, boven: .24, onder: .23, dik: .045, mat: stof(0xf4f4e6), hand: .068, handmat: huid });
  f.hang('greepR', stok([0, -.04, 0], [0, .1, 0], .03, tk), ...[-.9, -.45, 0, .45, .9].map((d, i) => blaadje(.42, .12, bl[i % 3], stof(0xe4efc0), { pos: [0, .06, .01 * i], rot: [0, 0, d] })), ...[-.68, -.22, .22, .68].map(d => bol(.04, bes, { pos: [Math.sin(-d) * .42, .06 + Math.cos(d) * .42, .03] })));
  return f.klaar();
}
const MT_HOUD = { doel: [.05, 2.02, .24], knik: [1, 0, 0] };
const MT_STA = { lijf: { p: NUL, r: [0, -.5, 0] }, kop: [-.05, -.12, 0], grijpL: MT_HOUD, grijpR: naar([-.36, .32, .22], [-.4, .9, .2]) };
const takLoop = q => { const r = {}; for (let i = 0; i < 4; i++) { const u = q + (i % 2) * .5; r['w' + i] = { p: [0, .09 * Math.max(0, golf(u)), .13 * Math.cos(TAU * u)], r: [.2 * Math.cos(TAU * u), 0, 0] }; } return r; };
const maretakLoop = q => ({ ...takLoop(q), tak: { p: [0, .03 * Math.abs(golf(q)), 0], r: [.03 * golf(2 * q), 0, .05 * golf(q)] }, lijf: { p: [.04 * golf(q), .03 * golf(2 * q), .07 * golf(q, .25)], r: [.24 * golf(q, .1), -.5, .1 * golf(q)] }, kop: [-.08 - .12 * golf(q, .1), -.12, -.06 * golf(q)], grijpL: MT_HOUD, grijpR: naar([-.36, .32 + .04 * golf(2 * q), .24], [-.4 + .35 * golf(2 * q), .9, .2]) });
const maretakTik = tik(MT_STA, { lijf: { p: [0, .02, -.2], r: [.25, -.7, 0] }, grijpR: naar([-.3, .62, .02], [-.2, .7, -.5]) }, { lijf: { p: [0, .06, .3], r: [-.2, -.25, 0] }, kop: [.15, -.1, 0], grijpR: naar([-.12, .26, .42], [.1, .1, 1]), tak: [.08, 0, 0] });

/* ================= b15 Mottenfreule ================= */
function bouwMot() {
  const f = new Figuur(), v = stof(0xc8b8a4), vl = stof(0xe8dcc8), vd = stof(0x8f7c68), rd = stof(ROOD), g = stof(0xe0b040), ink = mat(0x3a2622), bont = [stof(0xf6ecdc), stof(0xe4d4be)];
  f.bot('lijf', 'wortel', [0, .62, 0], { rust: [.12, 0, 0] }); f.bot('kop', 'lijf', [0, .3, .1]);
  f.hang('lijf', bol(.19, vl, { pos: [0, .06, 0], schaal: [1, 1.15, .95] }), ...[0, 1, 2, 3, 4].map(i => bol(.18 - i * .024, i % 2 ? vl : rd, { pos: [0, -.12 - i * .1, -.03 - i * .035], schaal: [1, .62, 1] })), wolk(.21, .12, .2, 20, bont, { maat: .085, onder: 1, pos: [0, .2, .03] }));
  const c = [0, .12, 0], R = [.215, .2, .2];
  f.hang('kop', bol(.215, vl, { pos: c, schaal: [1, .95, .95] }), wolk(.13, .07, .12, 9, bont, { maat: .07, pos: [0, .28, -.03] }));
  for (const [, s] of ZIJ) f.hang('kop', bol(.1, mat(0x5a2440, { ruw: .12, spiegel: 1 }), { pos: opEi(c, R, s * .62, .12, .9), schaal: [1, 1.15, .8] }), bol(.028, lichtgevend(0xffffff, .9), { pos: opEi(c, R, s * .62 - .15, .36, 1.32), schaduw: false }), bol(.018, lichtgevend(0xffffff, .9), { pos: opEi(c, R, s * .62 + .1, .0, 1.38), schaduw: false }), lijn(c, R, [[s * .3, .52], [s * .62, .66], [s * .95, .48]], .03, vd, 1.12));
  f.hang('kop', bol(.03, rd, { pos: opEi(c, R, 0, -.38, 1), schaal: [1.4, .6, .6] }));
  for (const [z, s] of ZIJ) { f.bot('veer' + z, 'kop', [s * .08, .3, .05], { rust: [.35, 0, -s * .5] }); f.hang('veer' + z, stok([0, 0, 0], [0, .46, 0], .02, vd), ...[0, 1, 2, 3, 4, 5].flatMap(i => [1, -1].map(k => stok([0, .08 + i * .065, 0], [k * (.13 - Math.abs(i - 2) * .02), .16 + i * .065, 0], .018, g)))); }
  const boven = [[0, .06], [.24, .5, .02, .36], [.86, .7, .6, .74], [.98, .4, 1.04, .62], [.6, .0, .84, .1], [0, -.1, .3, -.12]], onder = [[0, 0], [.55, -.06, .3, .06], [.72, -.42, .82, -.2], [.42, -.62, .64, -.66], [0, -.16, .12, -.5]];
  const sch = (p, k, dx, dy, s) => p.map(q => q.map((x, i) => i % 2 ? (x - dy) * k + dy : s * ((x - dx) * k + dx)));
  for (const [z, s] of ZIJ) {
    f.bot('vleugel' + z, 'lijf', [s * .1, .12, -.1], { rust: [-.75, s * .1, 0] }); f.bot('achter' + z, 'lijf', [s * .1, .02, -.13], { rust: [-.7, s * .1, 0] });
    f.hang('vleugel' + z, pers(sch(boven, 1, 0, 0, s), .04, vd, { rand: .014 }), pers(sch(boven, .86, .5, .3, s), .055, v, { rand: .014 }), pers(sch(boven, .42, .72, .5, s), .06, rd, { rand: .014 }), ...[[.155, vl, .03], [.12, g, .04], [.075, ink, .05]].map(([r, m, d]) => bol(r, m, { pos: [s * .62, .36, d * .6], schaal: [1, 1, .18 + d], schaduw: false })), bol(.026, WIT, { pos: [s * .59, .41, .05], schaduw: false }));
    f.hang('achter' + z, pers(sch(onder, 1, 0, 0, s), .04, vd, { rand: .014 }), pers(sch(onder, .8, .42, -.28, s), .055, vl, { rand: .014 }), ...[[.11, rd, .03], [.065, ink, .045]].map(([r, m, d]) => bol(r, m, { pos: [s * .48, -.32, d * .6], schaal: [1, 1, .18 + d], schaduw: false })));
    f.hang('lijf', hoorn([[s * .1, -.08, .12], [s * .16, -.24, .2], [s * .08, -.34, .18]], [.035, .028, .02], vd));
  }
  armen(f, 'lijf', { x: .15, y: .1, z: .08, boven: .17, onder: .16, dik: .035, mat: vd, hand: .055, handmat: WIT });
  f.hang('greepR', stok([0, -.05, 0], [0, .24, 0], .02, GOUD), ...[-.1, .1].map(x => groep({ pos: [x, .33, 0] }, ring(.085, .022, GOUD), cilinder(.08, .08, .012, mat(0xcfeaf6, { ruw: .1, spiegel: 1 }), { rot: [PI / 2, 0, 0], schaduw: false }))));
  return f.klaar();
}
const motSlag = (q, u = .75) => { const h = .2 + u * Math.cos(TAU * q), a = .15 + u * .8 * Math.cos(TAU * (q - .1)); return { vleugelL: [0, 0, h], vleugelR: [0, 0, -h], achterL: [0, 0, a], achterR: [0, 0, -a] }; };
const motLoop = q => ({ ...motSlag(2 * q, .55), lijf: { p: [.05 * golf(q), .09 * golf(2 * q, .3) + .04 * golf(q, .1), 0], r: [.12 + .08 * golf(q), -.55, .14 * golf(q, .2)] }, kop: [-.1 + .05 * golf(q), -.1, -.12 * golf(q, .2)], veerL: [.12 * golf(2 * q), 0, 0], veerR: [.12 * golf(2 * q, .1), 0, 0], grijpR: naar([-.26, .3 + .02 * golf(q), .3], [.05, 1, -.1]), armL: [-.3, .6, 0], elleboogL: 1.4 });

/* ================= b16 Uilenrechter ================= */
function bouwUil() {
  const f = new Figuur(), br = stof(0x8a6a4a), bl = stof(0xb08c62), bd = stof(0x5e4430), w = stof(0xfaf6ec), ws = stof(0xe2dccc), rd = stof(ROOD, { ruw: .65 }), snavel = mat(0xe8a83a, { ruw: .4 }), hout = leer(0xa8703c);
  f.bot('lijf', 'wortel', [0, .72, 0]); f.bot('kop', 'lijf', [0, .38, .08]);
  f.hang('lijf', bol(.36, br, { schaal: [1, 1.2, .95] }), draai([[.45, -.24], [.42, -.05], [.36, .16], [.24, .34]], stof(ROOD, { dubbel: true, ruw: .65 }), { schaal: [1, 1, .95] }), ring(.445, .03, stof(0xf0c060), { pos: [0, -.24, 0], rot: [PI / 2, 0, 0], schaal: [1, .95, 1] }), doos(.13, .42, .05, w, { rond: .02, pos: [0, .02, .39], rot: [-.22, 0, 0] }), doos(.11, .3, .05, ws, { rond: .02, pos: [.08, .0, .385], rot: [-.22, .1, .12] }));
  f.bot('waaier', 'lijf', [0, -.32, -.26], { rust: [-.5, 0, 0] }); f.hang('waaier', ...[-.35, 0, .35].map((h, i) => bol(1, i % 2 ? bl : bd, { pos: [Math.sin(h) * .2, 0, -.2], rot: [0, h, 0], schaal: [.11, .035, .26] })));
  const c = [0, .16, 0], R = [.38, .33, .34];
  f.hang('kop', bol(.38, br, { pos: c, schaal: [1, .87, .9] }));
  for (const [, s] of ZIJ) { f.hang('kop', bol(.2, bl, { pos: opEi(c, R, s * .46, .08, .9), rot: [0, s * .4, 0], schaal: [1, 1, .4] }), oog(.15, { wit: 0xff9a2a, iris: 0x1b1a24, pupil: .5, pos: opEi(c, R, s * .46, .1, 1), rot: [-.1, s * .35 - .1, 0], schaal: [1, 1, .55] }), pluk(.09, .24, bd, { pos: [s * .3, .44, .04], naar: [s * .7, 1, 0] })); }
  f.hang('kop', langs(kegel(.075, .2, snavel, { pos: [0, .06, .4] }), [0, -.75, .7]), ...brauwen(c, R, { h: .46, v: .62, breed: .3, frons: .16, dik: .04, kleur: 0x5e4430 }));
  const krul = (x, y, z, r = .095) => groep({ pos: [x, y, z], rot: [0, 0, PI / 2] }, cilinder(r, r, .15, w, { zijden: 16 }), cilinder(r * .5, r * .5, .16, ws, { zijden: 10 }));
  f.hang('kop', bol(.36, w, { pos: [0, .24, -.07], schaal: [1.06, .84, .92] }), ...[-.6, -.2, .2, .6].map(h => krul(Math.sin(h) * .3, .47 - Math.abs(h) * .08, Math.cos(h) * .22 - .03, .075)));
  for (const [, s] of ZIJ) for (let i = 0; i < 4; i++) f.hang('kop', krul(s * (.38 + .02 * (i % 2)), .3 - i * .155, .03 - i * .01, .095 - i * .004)); f.hang('kop', ...[0, 1, 2].map(i => krul(-.1 + i * .1, .0 - (i % 2) * .14, -.33, .09)));
  for (const [z, s] of ZIJ) { veervleugel(f, z, 'lijf', [s * .3, .16, -.08], { arm: .36, hand: .42, koorde: .46, dek: br, veer: bl, punt: bd, licht: bl }); f.bot('klauw' + z, 'lijf', [s * .2, -.26, .3]); f.hang('klauw' + z, stok([0, 0, 0], [0, -.14, .03], .055, br), ...[-.07, 0, .07].map(x => hoorn([[0, -.14, .03], [x, -.17, .12], [x, -.24, .12]], [.035, .03, .012], snavel))); }
  f.hang('klauwR', groep({ pos: [-.04, -.2, .1], rot: [.5, -.6, .35], schaal: 1.45 }, stok([0, -.12, 0], [0, .24, 0], .035, hout), cilinder(.12, .12, .26, hout, { pos: [0, .3, 0], rot: [0, 0, PI / 2] }), ...[-.1, .1].map(x => ring(.12, .022, GOUD, { pos: [x, .3, 0], rot: [0, PI / 2, 0] })))); f.hang('klauwL', cilinder(.16, .18, .09, hout, { pos: [0, -.26, .08] }), ring(.17, .02, GOUD, { pos: [0, -.26, .08], rot: [PI / 2, 0, 0] }));
  gloeibol(f, 'knal', 'lijf', [.05, -.35, .6], 0xffe08a, 1.1, 0, { stralen: 8, kern: .3 });
  return f.klaar();
}
const uilSlag = q => slag(q, { midden: .25, uitslag: .6, vouw: .4 });
const uilLoop = q => ({ ...uilSlag(q), lijf: { p: [0, .07 * golf(q, -.08), 0], r: [.05, -.45, .04 * golf(q)] }, kop: [-.08, -.05 + .95 * golf(q), -.12 * golf(q)], waaier: [.15 * golf(q, .2), 0, 0], klauwL: [.15 * golf(q, .3), 0, 0], klauwR: [.2 * golf(q, .4), 0, 0], knal: 0 });
const U_STA = { ...uilSlag(.25), lijf: { p: NUL, r: [0, -.45, 0] }, kop: [-.08, -.1, 0], klauwR: NUL, klauwL: NUL };
const uilHamer = q => ({ ...tik(U_STA, { lijf: { p: [0, .1, 0], r: [-.2, -.6, 0] }, kop: [.1, -.1, .15], klauwR: [-1.1, 0, -.4], klauwL: [-.7, 0, 0] }, { lijf: { p: [0, -.06, .04], r: [.12, -.35, 0] }, kop: [.2, -.15, 0], klauwR: [.7, .5, .9], klauwL: [-.75, 0, -.2] })(q), ...uilSlag(.25 + q), knal: 1.1 * puls(q, .53, .08, .28) });

/* ================= b17 Esdoornpiloot ================= */
function bouwPiloot() {
  const f = new Figuur(), hout = stof(0xd8a860), hd = stof(0xa87440), lr = leer(0x7a4a28), gl = mat(0xdcb048, { ruw: .6 }), gll = mat(0xf0d078, { ruw: .55 }), nf = stof(0xa87a28), rd = stof(ROOD);
  f.bot('lijf', 'wortel', [0, .5, 0]); f.bot('kop', 'lijf', [0, .2, 0]); f.bot('rotor', 'lijf', [0, .92, 0]);
  f.hang('lijf', capsule(.13, .16, stof(MOS), { pos: [0, .02, 0] }), ring(.135, .022, lr, { pos: [0, -.04, 0], rot: [PI / 2, 0, 0] }), bol(.03, GOUD, { pos: [0, -.04, .135] }), ring(.12, .05, rd, { pos: [0, .16, 0], rot: [PI / 2, 0, 0] }));
  const c = [0, .16, 0], R = [.2, .19, .19];
  f.hang('kop', bol(.2, hout, { pos: c, schaal: [1, .95, .95] }), bolkap(.225, lr, { pos: [0, .17, -.015], hoek: 1.95, opening: 2.2 }), ...ZIJ.map(([, s]) => bol(.075, lr, { pos: [s * .21, .12, .02], schaal: [.5, 1, 1] })), ring(.21, .025, hd, { pos: [0, .22, 0], rot: [PI / 2 - .25, 0, 0] }), ...ZIJ.map(([, s]) => groep({ pos: opEi(c, R, s * .4, .72, 1.05), rot: [-.7, s * .3, 0] }, ring(.07, .022, GOUD), cilinder(.065, .065, .02, mat(0x9fd8ea, { ruw: .1, spiegel: 1 }), { rot: [PI / 2, 0, 0] }))), langs(kegel(.035, .14, hd, { pos: opEi(c, R, 0, -.02, 1.25) }), [0, 0, 1]),
    ...ZIJ.map(([, s]) => lijn(c, R, [[s * .45 - .2, .12], [s * .45, .02], [s * .45 + .2, .12]], .02, mat(INKT), 1.02)), bol(.045, mat(0x5a2418), { pos: opEi(c, R, 0, -.42, .97), schaal: [1.3, .9, .5] }), ...wangen(c, R, 0xe07a5a, { h: .8, v: -.2, maat: .045 }));
  staart(f, 'sjaal', 'lijf', [0, .17, -.12], { n: 4, lengte: .13, stralen: [.05, .06, .06, .045], vorm: [1, .35], mat: rd, rust: [-1.3, 0, 0], krul: [.05, 0], wind: .3, golven: 2, sleep: .1 });
  for (const [z, s] of ZIJ) { f.bot('been' + z, 'lijf', [s * .07, -.12, 0], { soort: 'schouder', zijde: s }); f.bot('knie' + z, 'been' + z, [0, -.16, 0], { soort: 'scharnier', richting: 1 }); f.hang('been' + z, capsule(.05, .14, hd, { pos: [0, -.08, 0] })); f.hang('knie' + z, capsule(.045, .1, hout, { pos: [0, -.06, 0] }), doos(.11, .09, .2, lr, { rond: .04, pos: [0, -.16, .04] })); }
  armen(f, 'lijf', { x: .14, y: .1, boven: .17, onder: .17, dik: .04, mat: stof(MOS), matOnder: hout, hand: .06, handmat: lr });
  f.hang('lijf', stok([0, .4, -.03], [0, .92, 0], .035, hd), stok([-.17, .62, 0], [.17, .62, 0], .035, hd));
  for (const s of [1, -1]) f.hang('rotor', groep({ rot: [0, s > 0 ? 0 : PI, 0] }, groep({ rot: [0, 0, .2] }, bol(.13, stof(0x8a9a3c), { pos: [.13, 0, 0], schaal: [1.3, .8, 1] }), pers([[.12, .07], [.5, .16, .3, .16], [.98, .1, .8, .24], [.9, -.2, 1.1, -.1], [.45, -.16, .7, -.26], [.12, -.05, .25, -.06]], .05, gl, { rot: [-PI / 2, 0, 0], rand: .02 }), pers([[.3, .1], [.86, .06, .6, .16], [.8, -.12, .95, -.04], [.4, -.1, .6, -.16]], .065, gll, { rot: [-PI / 2, 0, 0], rand: .02 }), stok([.1, .03, -.09], [.95, .03, -.1], .024, nf), ...[.35, .5, .65, .8].map(x => stok([x - .07, .035, -.09], [x + .05, .035, .1], .012, nf, { schaduw: false })))));
  const schijf = new THREE.Mesh(new THREE.RingGeometry(.45, 1, 40), fxMat(0xfff0c0, .16)); schijf.rotation.x = -PI / 2; schijf.layers.set(1); f.hang('rotor', schijf);
  return f.klaar();
}
const pilootLoop = q => ({ lijf: { p: [.07 * golf(q), .06 * golf(q, .25), .05 * golf(q, .25)], r: [.12 * golf(q), -.45 + .4 * golf(q), .16 * golf(q, .25)] }, kop: [-.1, .1 * golf(q, .2), .15 * golf(q, .1)], rotor: [0, PI * q, 0], grijpL: naar([.15, .62, 0]), grijpR: naar([-.15, .62, 0]), beenL: [.6 * golf(q), .15, 0], beenR: [-.6 * golf(q), .15, 0], knieL: .5 + .4 * golf(q, .2), knieR: .5 - .4 * golf(q, .2) });

/* ================= b18 Rupsapotheker ================= */
const fles = (k, o = {}) => { const m = mat(k, { ruw: .1, spiegel: 1, gloei: .25 }); return groep(o, bol(.085, m, { pos: [0, .02, 0], schaal: [1, 1, 1] }), cilinder(.032, .036, .09, mat(0xe8f4f0, { ruw: .1 }), { pos: [0, .12, 0], zijden: 12 }), cilinder(.04, .034, .05, leer(0xb8854a), { pos: [0, .18, 0], zijden: 10 })); };
function bouwRups() {
  const f = new Figuur(), g1 = mat(0x9cc454, { ruw: .4 }), g2 = mat(0x7da63e, { ruw: .4 }), gl = mat(0xcfe48c, { ruw: .4 }), vt = stof(0x5b7a3a), rd = mat(ROOD, { ruw: .4 }), K = [0xe0405a, 0x4a8ae0, 0xf0b030, 0xa050d0, 0x40c890, 0xf07a30, 0xe070c0, 0x50c8e8];
  for (let i = 0; i < 5; i++) { f.bot('g' + i, 'wortel', [0, .24 + (i === 0 ? .03 : 0), -.18 - i * .25]); const m = 1 - i * .07; f.hang('g' + i, bol(.26 * m, i % 2 ? g2 : g1, { schaal: [1.05, 1, .8] }), bol(.05, rd, { pos: [-.24 * m, .08, 0], schaal: [.5, 1, 1] }), bol(.05, rd, { pos: [.24 * m, .08, 0], schaal: [.5, 1, 1] }), pluk(.04, .14, vt, { pos: [0, .28 * m, 0] }), ...ZIJ.map(([, s]) => bol(.075, vt, { pos: [s * .14, -.2, .02], schaal: [1, .7, 1.2] }))); }
  f.bot('u0', 'wortel', [0, .32, .04]); const up = [[0, .23, .03], [0, .23, .02], [0, .22, -.02], [0, .24, -.02]];
  for (let i = 1; i < 5; i++) f.bot('u' + i, 'u' + (i - 1), up[i - 1]);
  for (let i = 0; i < 4; i++) f.hang('u' + i, bol(.28 - i * .015, i % 2 ? g2 : g1, { schaal: [1, .8, .95] }), bol(.05, rd, { pos: [-.26 + i * .012, .0, -.04], schaal: [.5, 1, 1] }), pluk(.04, .14, vt, { pos: [0, .02, -.29], naar: [0, .5, -1] }));
  f.hang('u0', bol(.2, vt, { pos: [0, -.18, .02], schaal: [1, .5, 1] }));
  f.hang('u1', bol(.27, stof(0xf0e6cc), { pos: [0, -.05, .07], schaal: [.82, 1.45, .88] }), doos(.2, .13, .05, stof(0xd8c8a0), { rond: .03, pos: [0, -.12, .31] }), blaadje(.15, .07, rd, null, { pos: [0, .06, .31], rot: [-.1, 0, 0], dik: .03 }), fles(K[4], { pos: [.05, -.06, .32], schaal: .7 }));
  f.hang('u2', ring(.2, .025, stof(0xf0e6cc), { pos: [0, .06, .04], rot: [PI / 2 - .4, 0, 0] }));
  const c = [0, .05, .02], R = [.3, .27, .28]; f.hang('u4', bol(.3, gl, { pos: c, schaal: [1, .9, .94] }), bol(.24, g1, { pos: [0, .18, -.06], schaal: [1, .7, 1] }), mond(c, R, { v: -.4, breed: .28, bocht: .14, dik: .02 }), ...wangen(c, R, 0xf09070, { h: .82, v: -.16, maat: .06 }), bol(.04, rd, { pos: opEi(c, R, 0, -.08, 1.05) }));
  kijkers(f, 'u4', c, R, { h: .42, v: .14, maat: .095, blik: [.12, 0] });
  for (const [, s] of ZIJ) f.hang('u4', groep({ pos: opEi(c, R, s * .44, .12, 1.12), rot: [-.05, s * .32, 0] }, ring(.115, .02, GOUD)), stok([s * .23, .09, .24], [s * .3, .1, .02], .014, GOUD)); f.hang('u4', stok([-.05, .1, .33], [.05, .1, .33], .016, GOUD));
  for (const [z, s] of ZIJ) staart(f, 'voel' + z, 'u4', [s * .1, .3, .03], { n: 2, lengte: .15, stralen: [.032, .028, .05], mat: rd, rust: [.2, 0, -s * .45], krul: [.3, 0], wind: .2, golven: 1 });
  let k = 0; for (const [n, y] of [['u0', .04], ['u1', .06], ['u2', .06]]) for (const [z, s] of ZIJ) { const b = 'h' + n[1] + z; f.bot(b, n, [s * .24, y, .08]); f.hang(b, stok([0, 0, 0], [s * .13, -.05, .1], .035, vt), bol(.05, gl, { pos: [s * .14, -.05, .12] }), fles(K[k++], { pos: [s * .16, .01, .15], schaal: 1.05 })); }
  armen(f, 'u3', { x: .22, y: .04, z: .05, boven: .19, onder: .18, dik: .038, mat: vt, hand: .058, handmat: gl });
  f.bot('gooi', 'handR', [0, -.05, .06], { rust: [PI / 2, 0, 0] }); f.hang('gooi', fles(0x5ae07a, { schaal: 1.35, pos: [0, .0, 0] })); f.hang('greepL', fles(K[7], { schaal: 1.1 }));
  zwerf(f, 'worp', [fles(0x5ae07a, { schaal: 1 })], (i, u) => ({ p: [-.2 - .1 * u, 1.25 + .3 * Math.sin(PI * u) - .75 * u * u, .5 + .65 * u], r: [u * 9, 0, 0], s: 1.35 })); f.regelaar('hebt', 1, w => { f.g.gooi.visible = w > .5; });
  gloeibol(f, 'heil', 'u3', [-.2, .5, .3], 0x8affa0, 1.5, 0, { stralen: 6, kern: .2 }); wolkjes(f, 'damp', 0xa8ffb8, { n: 6, plek: [-.15, 1.4, .3], maat: .45, hoog: .5, spreid: .5, sterkte: .85 });
  return f.klaar();
}
const RU_STA = { u0: { p: NUL, r: [-.08, -.3, 0] }, u1: NUL, u2: NUL, u3: [0, -.1, 0], u4: [-.02, -.18, 0], grijpR: { doel: [-.4, .12, .26], in: 'u3', richt: [0, 0, 0] }, grijpL: { doel: [.36, .16, .28], in: 'u3' }, hebt: 1 };
const rupsLoop = q => { const r = { ...RU_STA }; for (let i = 0; i < 5; i++) { const g = Math.max(0, golf(q + i * .2)); r['g' + i] = { p: [0, .13 * g, .05 * Math.cos(TAU * (q + i * .2))], s: [1, 1 + .1 * g, 1 - .12 * g] }; } const g = golf(q + .8); r.u0 = { p: [0, .05 * Math.max(0, g), .04 * Math.cos(TAU * (q - .2))], r: [-.08 + .1 * g, -.3, .04 * golf(q)] }; r.u1 = [.06 * golf(q, -.3), 0, .03 * golf(q, .1)]; r.u2 = [-.06 * golf(q, -.3), 0, .03 * golf(q, .15)]; r.u4 = [-.02 + .06 * golf(q, .2), -.18, -.06 * golf(q, .1)]; for (const n of ['0L', '0R', '1L', '1R', '2L', '2R']) r['h' + n] = [.12 * golf(q + (+n[0]) * .2 + (n[1] === 'L' ? .5 : 0)), 0, 0]; return r; };
const rupsGooi = q => ({ ...tik(RU_STA, { u0: { p: [0, .02, -.05], r: [-.25, -.4, 0] }, u3: [-.15, -.4, 0], grijpR: { doel: [-.42, .46, -.12], in: 'u3', richt: [-.8, 0, 0] } }, { u0: { p: [0, -.02, .06], r: [.12, -.2, 0] }, u3: [.2, .2, 0], grijpR: { doel: [-.12, .2, .42], in: 'u3', richt: [.5, 0, 0] } })(q), hebt: q > .49 && q < .85 ? 0 : 1, worp: q < .5 ? 0 : klem((q - .47) / .36) });
const rupsHeel = q => ({ ...tik(RU_STA, { u0: { p: NUL, r: [.1, -.3, 0] }, u3: [.12, -.1, 0], u4: [.2, -.15, 0], grijpR: { doel: [-.22, .1, .36], in: 'u3', richt: [0, 0, 0] } }, { u0: { p: [0, .06, 0], r: [-.14, -.3, 0] }, u3: [-.12, -.1, 0], u4: [-.3, -.2, 0], grijpR: { doel: [-.24, .56, .2], in: 'u3', richt: [0, 0, 0] }, grijpL: { doel: [.3, .5, .2], in: 'u3' } })(q), heil: .95 * puls(q, .55, .15, .35), damp: klem((q - .4) / .58) });

/* ================= b19 Krekelkapelmeester ================= */
function bouwKrekel() {
  const f = new Figuur(), gr = mat(0x7a9a4a, { ruw: .4 }), gd = mat(0x56743a, { ruw: .4 }), jas = stof(0x2c3626, { ruw: .7 }), jl = stof(0x3f4e34), w = stof(0xfaf6ea), rd = stof(ROOD), vi = mat(0xc86a2a, { ruw: .22, spiegel: .8 }), vd = leer(0x4a2414);
  f.bot('lijf', 'wortel', [0, .78, 0], { rust: [-.06, 0, 0] }); f.bot('kop', 'lijf', [0, .56, .05]);
  f.hang('lijf', draai([[.12, -.2], [.2, -.02], [.22, .2], [.19, .4], [.1, .5]], jas), bol(.15, w, { pos: [0, .22, .11], schaal: [.8, 1.5, .8] }), ...[.1, .2, .3].map(y => bol(.024, GOUD, { pos: [0, y, .235] })), ...ZIJ.map(([, s]) => pers([[0, .3], [s * .16, .26], [s * .1, -.04], [s * .03, .02]], .04, jl, { pos: [s * .05, .13, .19], rot: [-.05, s * .35, 0] })), groep({ pos: [0, .43, .17] }, ...ZIJ.map(([, s]) => pluk(.065, .15, rd, { pos: [s * .08, 0, 0], naar: [-s, 0, 0], plat: .7 })), bol(.035, rd)));
  for (const [z, s] of ZIJ) { f.bot('slip' + z, 'lijf', [s * .09, -.1, -.13], { rust: [.5, 0, s * .1] }); f.hang('slip' + z, pers([[-.1, .1], [.1, .1], [.11, -.35], [0, -.62], [-.09, -.35]], .045, jas, { rand: .02 }), stok([0, -.0, -.03], [0, -.5, -.03], .014, stof(ROOD))); }
  const c = [0, .17, .02], R = [.22, .28, .22];
  f.hang('kop', bol(.22, gr, { pos: c, schaal: [1, 1.25, 1] }), bol(.13, gd, { pos: [0, .0, .13], schaal: [1.1, .8, .9] }), mond([0, .02, .1], [.15, .12, .16], { v: -.1, breed: .5, bocht: -.1, dik: .014 }));
  kijkers(f, 'kop', c, R, { h: .62, v: .3, maat: .11, blik: [.06, 0], schaal: [.9, 1.2, .8] }); f.hang('kop', ...brauwen(c, R, { h: .56, v: .78, breed: .26, frons: -.1, dik: .024, kleur: 0x2c3626 }), wolk(.13, .08, .13, 9, [w, stof(0xe0dccc)], { maat: .06, pos: [0, .43, -.09] }));
  for (const [z, s] of ZIJ) staart(f, 'spriet' + z, 'kop', [s * .08, .46, .05], { n: 4, lengte: .16, stralen: [.028, .024, .02, .035], mat: gd, rust: [.25, 0, -s * .5], krul: [-.25, 0], wind: .3, golven: 2, sleep: .1 });
  armen(f, 'lijf', { x: .2, y: .34, boven: .2, onder: .2, dik: .05, mat: jas, hand: .06, handmat: w });
  for (const [z, s] of ZIJ) { poot(f, z, 'lijf', [s * .14, -.16, -.04], [s * .16, .05, .06], { boven: .52, onder: .56, knik: [s * .5, .5, -1], richting: -1, dik: [.095, .042, .05], mat: gr, matOnder: gd, teen: schoen(.13, .09, .24, leer(0x2a1a18), { hak: .04 }) }); f.hang('poot' + z, bol(.12, gr, { pos: [0, -.14, 0], schaal: [.8, 1.7, 1] }), ...[.22, .32, .42].map(y => ring(.09, .016, gd, { pos: [0, -y, 0], rot: [PI / 2, 0, 0] }))); f.hang('knie' + z, ...[.12, .22, .32].map(y => pluk(.02, .08, gd, { pos: [0, -y, -.05], naar: [0, .3, -1] }))); }
  f.hang('knieR', stok([0, -.06, .06], [0, -.5, .06], .018, stof(0xfff8e8), { schaduw: false }));
  f.bot('viool', 'lijf', [-.17, .36, .27], { rust: [.35, -.75, 1.05] });
  f.hang('viool', pers([[0, -.24], [.17, -.17, .15, -.25], [.1, 0, .2, -.06], [.13, .15, .14, .06], [0, .2, .1, .22], [-.13, .15, -.1, .22], [-.1, 0, -.14, .06], [-.17, -.17, -.2, -.06], [0, -.24, -.15, -.25]], .1, vi, { rand: .03 }), stok([0, .15, .05], [0, .5, .05], .028, vd), bol(.05, vd, { pos: [0, .53, .06] }), doos(.12, .03, .03, w, { rond: .008, pos: [0, -.05, .07] }), stok([-.012, -.2, .075], [-.008, .46, .085], .006, w, { schaduw: false }), stok([.012, -.2, .075], [.008, .46, .085], .006, w, { schaduw: false }), ...[1, -1].map(s => stok([s * .06, -.05, .055], [s * .05, .05, .055], .01, vd, { schaduw: false })));
  zwerf(f, 'noten', [0, 1, 2, 3].map(i => noot(lichtgevend([0xffd84a, 0xff7a4a, 0xffe89a, 0xffb03a][i], .5), 1.35)), (i, u) => ({ p: [-.35 + .28 * i - .1, 1.35 + .75 * u + .1 * (i % 2), .35 + .1 * i + .08 * Math.sin(u * 9 + i)], r: [0, -.9, .3 * Math.sin(u * 8 + i)], s: Math.min(1, u * 5, (1 - u) * 5) * .95 }), { na: .08 });
  zwerf(f, 'vals', [groep({}, noot(mat(0x6a2a5a), 1.9), bliksemje(0xff5a3a))], (i, u) => ({ p: [-.25, 1.25 - .2 * u, .4 + .75 * u], r: [0, -.9, u * 3], s: .7 + .5 * u })); gloeibol(f, 'zang', 'lijf', [-.1, .4, .3], 0xffe08a, 1.6, 0, { stralen: 0, kern: .05 });
  return f.klaar();
}
function bliksemje(k) { const m = lichtgevend(k, .8); return groep({ pos: [-.16, .08, 0] }, stok([-.06, .12, 0], [.03, .03, 0], .022, m), stok([.03, .03, 0], [-.04, -.02, 0], .022, m), stok([-.04, -.02, 0], [.04, -.13, 0], .022, m)); }
const strijk = u => ({ stapR: { doel: [-.42 + .1 * u, .5 + .03 * u, .42 + .26 * u], in: 'lijf', knik: [-.8, -.2, -1], richt: [1.1, 0, 0] } });
const KR_ARM = { grijpL: naar([.06, .56, .46]), armR: [.5, .15, .3], elleboogR: 1.2 };
const KR_STA = { lijf: { p: NUL, r: [0, -.4, 0] }, kop: [.05, -.1, -.12], stapL: [-.13, 0, 0], ...KR_ARM, ...strijk(-.4), noten: 0, vals: 0 };
const krekelLoop = q => { const h = Math.max(0, golf(q)), l = Math.max(0, -golf(q)); return { ...KR_STA, ...strijk(Math.cos(TAU * 2 * q)), stapL: [-.13, .26 * h, .12 * Math.cos(TAU * q), .3 * h], lijf: { p: [0, .26 * h - .1 * l, 0], r: [.06 * golf(q, .25), -.4, .05 * golf(q)] }, kop: [.05 + .1 * golf(q, .3), -.1, -.12 + .08 * golf(q)], slipL: [-.35 * golf(q, .15), 0, 0], slipR: [-.35 * golf(q, .1), 0, 0] }; };
const krekelVals = q => ({ ...tik(KR_STA, { lijf: { p: [0, -.04, -.06], r: [-.15, -.6, 0] }, kop: [-.25, -.1, .15], ...strijk(-1) }, { lijf: { p: [0, .02, .1], r: [.2, -.25, 0] }, kop: [.25, -.1, -.2], ...strijk(1.3) })(q), vals: klem((q - .42) / .5) });
const krekelSpeel = q => ({ ...tik(KR_STA, { lijf: { p: [0, -.12, 0], r: [.15, -.4, 0] }, kop: [.2, -.1, -.1] }, { lijf: { p: [0, .06, 0], r: [-.16, -.4, .06] }, kop: [-.3, -.15, -.2] })(q), ...strijk(Math.cos(TAU * 3 * q)), noten: klem((q - .2) / .72), zang: .5 * puls(q, .55, .25, .3) });

/* ================= b20 Slakkenpaleis ================= */
function bouwPaleis() {
  const f = new Figuur(), h = mat(0xd8c090, { ruw: .35, spiegel: .5 }), hl = mat(0xeedcb0, { ruw: .35, spiegel: .5 }), hd = mat(0xb09468, { ruw: .4 }), huis = mat(0x9a7a4c, { ruw: .5 }), band = mat(0x6f8f42, { ruw: .5 }), muur = stof(0xf0e2c0), md = stof(0xcdb88c), dak = mat(ROOD, { ruw: .5 }), don = mat(0x3a2a30), ros = stof(0xe8506a);
  f.bot('lijf', 'wortel', NUL); f.bot('rug1', 'lijf', [0, .13, -.95], { rust: [1.35, 0, 0] }); f.bot('rug2', 'rug1', [0, .5, 0], { rust: [.18, 0, 0] }); f.bot('rug3', 'rug2', [0, .5, 0], { rust: [.05, 0, 0] }); f.bot('rug4', 'rug3', [0, .45, 0], { rust: [-1.0, 0, 0] }); f.bot('kop', 'rug4', [0, .42, 0], { rust: [-.58, 0, 0] });
  slang(f, ['rug1', 'rug2', 'rug3', 'rug4', 'kop'], { stralen: [.08, .34, .4, .3, .27], vorm: [1.1, .62], mat: h, zijden: 20, stappen: 28 });
  f.hang('lijf', bol(.6, hl, { pos: [0, .05, -.1], schaal: [.82, .12, 1.65] }), ...[0, 1, 2, 3, 4, 5, 6].map(i => bol(.09, hl, { pos: [-.47 + .04 * Math.abs(i - 3) * .6, .06, -.8 + i * .24], schaal: [.7, .5, 1.1] })));
  const c = [0, .06, .02], R = [.29, .26, .29]; f.hang('kop', bol(.29, h, { pos: c, schaal: [1, .92, 1] }), ...wangen(c, R, 0xe8967a, { h: .8, v: -.1, maat: .08 }), mond(c, R, { v: -.35, breed: .4, bocht: .1, dik: .024 }));
  for (const [z, s] of ZIJ) { f.bot('steel' + z, 'kop', [s * .13, .24, .06], { rust: [.1, 0, -s * .3] }); f.hang('steel' + z, stok([0, 0, 0], [0, .3, 0], .065, h)); const e = oogOp(f, 'steel' + z, [0, .38, 0], .135, [-.45, .05, .9], { pupil: .55 }); const lid = bolkap(.15, mat(0xb8788a, { ruw: .5 }), { hoek: 1.2 }); lid.position.set(0, .385, 0); lid.rotation.set(-.75, -.45, 0, 'YXZ'); f.hang('steel' + z, lid, ...[-.5, 0, .5].map(d => stok([Math.sin(d - .45) * .13, .45, Math.cos(d - .45) * .13], [Math.sin(d - .45) * .22, .47, Math.cos(d - .45) * .22], .013, mat(INKT), { schaduw: false }))); }
  f.bot('huis', 'lijf', [0, .82, -.28]);
  f.hang('huis', bol(.66, huis, { schaal: [.82, 1, 1.06] }), bol(.5, mat(0xb4925c, { ruw: .5 }), { pos: [0, .16, .06], schaal: [.95, 1, 1.05] }));
  for (const [, s] of ZIJ) { const p = [], q = []; for (let i = 0; i <= 44; i++) { const u = i / 44, a = u * TAU * 2.1 + 1.2, r = .62 * (1 - .92 * u); const x = s * (.66 * .82 * Math.sqrt(Math.max(0, 1 - (r / .68) ** 2)) + .02); p.push([x, Math.sin(a) * r, Math.cos(a) * r * 1.05]); } f.hang('huis', buis(p, .05, band, { stappen: 110 })); }
  const toren = (x, y, z, r, hg, dh, vk) => { const g = groep({ pos: [x, y, z] }, cilinder(r, r * 1.08, hg, muur, { pos: [0, hg / 2, 0] }), ring(r * 1.06, .03, md, { pos: [0, hg, 0], rot: [PI / 2, 0, 0] }), kegel(r * 1.4, dh, dak, { pos: [0, hg + dh / 2, 0] }), stok([0, hg + dh * .9, 0], [0, hg + dh + .24, 0], .02, md), bol(.03, GOUD, { pos: [0, hg + dh + .25, 0] })); for (const a of [-.5, .7]) g.add(groep({ rot: [0, a, 0] }, doos(r * .5, r * .75, .05, don, { rond: r * .22, pos: [0, hg * .62, r * 1.02] }), doos(r * .7, .035, .07, md, { rond: .01, pos: [0, hg * .62 - r * .42, r * 1.03] }))); return g; };
  const T = [[0, .5, -.12, .23, .62, .42, 0x5b7a3a], [-.33, .36, .12, .16, .44, .32, 0xe0b040], [.32, .38, .08, .16, .5, .34, 0xc8452f]];
  T.forEach((t, i) => { f.hang('huis', toren(...t)); f.bot('vlag' + i, 'huis', [t[0], t[1] + t[4] + t[5] + .22, t[2]]); f.hang('vlag' + i, vaan(.26, .16, stof(t[6]), { pos: [0, -.15, 0], rot: [0, 2.3, 0] })); });
  f.hang('huis', doos(.62, .26, .4, muur, { rond: .03, pos: [0, .56, .14] }), ...[-.24, -.08, .08, .24].map(x => doos(.09, .1, .1, muur, { rond: .015, pos: [x, .72, .32] })), doos(.5, .06, .24, md, { rond: .02, pos: [-.06, .52, .42], rot: [0, -.3, 0] }), ...[0, 1, 2, 3, 4].map(i => bol(.065, i % 2 ? ros : stof(0xf08aa0), { pos: [-.28 + i * .11, .58, .5 + .03 * (i % 2) - i * .01 + .02] })), ...[0, 1, 2, 3].map(i => bol(.05, band, { pos: [-.22 + i * .11, .54, .54] })), pers([[-.09, 0], [-.09, .14], [0, .22], [.09, .14], [.09, 0]], .05, don, { pos: [0, .54, .345] }));
  f.bot('gast', 'huis', [-.12, .56, .34], { rust: [0, -.35, 0] }); eikel(f, 'gast', .34);
  return f.klaar();
}
const PL_STA = { rug4: NUL, kop: [0, -.35, 0], huis: { p: NUL, r: NUL }, rug1: { p: NUL, r: NUL }, gast: NUL };
const paleisLoop = q => { const g = golf(q), h = golf(q, .25); return { rug1: { p: [0, 0, .06 * h], r: [-.06 * h, 0, 0] }, rug2: [.1 * h, 0, 0], rug3: [-.02 * h, 0, 0], rug4: [-.08 * g, 0, 0], kop: [.12 * g, -.35, .05 * h], huis: { p: [0, .025 * g, .02 * h], r: [.03 * h, 0, .06 * g] }, steelL: [.12 * h, 0, .08 * g], steelR: [.12 * g, 0, -.08 * h], vlag0: [0, .25 * g, 0], vlag1: [0, .25 * h, 0], vlag2: [0, -.25 * g, 0], gast: { p: [0, .02 * Math.abs(g), 0], r: [0, .3 * h, 0] }, lijf: { s: [1 - .02 * h, 1, 1 + .035 * h] } }; };
const paleisKnak = tik(PL_STA, { rug1: { p: [0, 0, -.08], r: NUL }, rug4: [-.65, 0, 0], kop: [.3, -.3, 0], huis: { p: [0, 0, -.06], r: [-.12, 0, 0] }, gast: { p: [0, -.05, 0], r: [-.2, 0, 0] } }, { rug1: { p: [0, 0, .1], r: NUL }, rug4: [1.15, 0, 0], kop: [-.25, -.2, 0], huis: { p: [0, .03, .06], r: [.16, 0, 0] }, steelL: [.5, 0, 0], steelR: [.5, 0, 0], gast: { p: [0, .16, 0], r: [.2, 0, 0] } });

/* ================= b21 Grijze Gravin Das ================= */
function bouwDas() {
  const f = new Figuur(), g = stof(0x76767e), gd = stof(0x55555c), z = stof(0x2c2c32), w = stof(0xf6f5ee), gr = stof(MOS), ml = stof(MOSL), lak = mat(ROOD, { ruw: .15, spiegel: 1 });
  f.bot('lijf', 'wortel', [0, .68, 0]); f.bot('nek', 'lijf', [0, .06, .62]); f.bot('kop', 'nek', [0, .1, .3]);
  f.hang('lijf', bol(.56, g, { pos: [0, .06, -.2], schaal: [1.12, .92, 1.25] }), bol(.48, g, { pos: [0, .06, .36], schaal: [1.1, .95, 1] }), bol(.46, z, { pos: [0, -.14, .06], schaal: [1.12, .74, 1.7] }));
  const rnd = willekeur(4); for (let i = 0; i < 34; i++) { const a = (i % 7 - 3) * .36 + .1 * rnd(), zz = .5 - Math.floor(i / 7) * .3 + .1 * rnd(); f.hang('lijf', pluk(.1, .28, i % 3 ? gd : stof(0x9a9aa2), { pos: [Math.sin(a) * .56, .06 + Math.cos(a) * .47 * Math.sqrt(Math.max(.2, 1 - ((zz + .1) / 1.05) ** 2)), zz], naar: [Math.sin(a) * .5, .5, -1] })); }
  f.hang('lijf', groep({ pos: [0, .1, .4], rot: [.22, 0, 0] }, ring(.52, .1, gr, { schaal: [1.05, .92, 1.4] }), ...Array.from({ length: 18 }, (_, i) => { const a = i * TAU / 18; return bol(.095, i % 2 ? ml : gr, { pos: [Math.sin(a) * .56, Math.cos(a) * .49, .12] }); })));
  f.hang('nek', bol(.34, z, { schaal: [1.05, .95, 1.1] })); f.bot('ketting', 'nek', [0, -.12, .12]);
  f.hang('ketting', buis([[-.4, .3, -.05], [-.36, 0, .2], [-.18, -.2, .34], [0, -.27, .38], [.18, -.2, .34], [.36, 0, .2], [.4, .3, -.05]], .045, GOUD), ...[-.36, -.18, .18, .36].map(x => bol(.07, GOUD, { pos: [x, x * x * 2.4 - .28, .4 - x * x * 1.2] })), cilinder(.14, .14, .06, GOUD, { pos: [0, -.36, .4], rot: [PI / 2 - .2, 0, 0] }), bol(.07, lak, { pos: [0, -.36, .44], schaal: [1, 1, .5] }));
  const c = [0, .08, .06], R = [.36, .32, .36];
  f.hang('kop', bol(.36, w, { pos: c, schaal: [1, .88, 1] }), langs(cilinder(.13, .26, .42, w, { pos: [0, -.0, .46] }), [0, -.12, 1]), bol(.13, w, { pos: [0, -.02, .66] }), bol(.085, mat(0x1c1c22, { ruw: .2, spiegel: .9 }), { pos: [0, .03, .77], schaal: [1.2, .8, .8] }), langs(cilinder(.09, .16, .34, w, { pos: [0, -.12, .42] }), [0, -.05, 1]));
  for (const [zz, s] of ZIJ) { f.hang('kop', hoorn([[s * .1, .03, .7], [s * .18, .1, .48], [s * .235, .24, .22], [s * .2, .33, -.04], [s * .18, .24, -.28]], [.055, .1, .135, .14, .12], z)); f.hang('kop', bol(.1, z, { pos: [s * .32, .3, -.08], schaal: [1, 1, .6] }), bol(.06, w, { pos: [s * .33, .33, -.05], schaal: [1, 1, .6] })); }
  for (const [, s] of ZIJ) f.hang('kop', oog(.125, { wit: 0xffffff, iris: 0x3a2412, pos: [s * .235, .25, .34], rot: [-.35, s * .45 - .2, 0], schaal: [1, 1.05, .8] }), lijn([s * .235, .25, .34], [.13, .13, .11], [[s * .3 - .7, .7], [s * .3, .95], [s * .3 + .7, .6]], .024, z, 1.1));
  f.hang('kop', groep({ pos: [-.27, .245, .4], rot: [-.15, -.65, 0] }, ring(.145, .028, GOUD), cilinder(.135, .135, .015, mat(0xd8f0fa, { ruw: .05, spiegel: 1, }), { rot: [PI / 2, 0, 0], pos: [0, 0, -.07], schaduw: false })), buis([[-.38, .15, .33], [-.43, -.05, .2], [-.38, -.2, .05]], .016, GOUD), mond([0, -.06, .5], [.15, .12, .24], { v: -.3, breed: .7, bocht: .15, dik: .018 }));
  f.hang('kop', groep({ pos: [0, .43, -.06], rot: [-.1, 0, 0] }, ring(.16, .03, GOUD, { rot: [PI / 2, 0, 0] }), ...[-.7, -.35, 0, .35, .7].map((d, i) => groep({}, kegel(.04, [.12, .17, .23, .17, .12][i], GOUD, { pos: [Math.sin(d * 1.4) * .16, .08, Math.cos(d * 1.4) * .16] }), bol(.028, lak, { pos: [Math.sin(d * 1.4) * .16, [.15, .2, .26, .2, .15][i], Math.cos(d * 1.4) * .16] })))));
  const klauw = () => groep({}, bol(.15, z, { pos: [0, .02, .03], schaal: [1.1, .7, 1.25] }), ...[-.1, -.035, .035, .1].map(x => hoorn([[x, .03, .15], [x * 1.25, .035, .28], [x * 1.35, -.05, .37]], [.042, .035, .014], lak)));
  for (const [n, x, zz] of [['VL', .34, .42], ['VR', -.34, .42], ['AL', .38, -.52], ['AR', -.38, -.52]]) poot(f, n, 'lijf', [x, -.16, zz], [x * 1.12, .09, zz + .04], { boven: .28, onder: .27, knik: [0, 0, zz > 0 ? -1 : 1], dik: [.16, .13, .14], mat: z, dij: zz < 0 ? .25 : .2, teen: klauw() });
  staart(f, 'staart', 'lijf', [0, .08, -.86], { n: 3, lengte: .15, stralen: [.12, .13, .07], mat: g, rust: [-1.6, 0, 0], krul: [-.3, 0], wind: .2 });
  wolkjes(f, 'stof', 0xb89468, { n: 7, plek: [0, .25, .9], maat: .5, hoog: .5, spreid: .35, sterkte: .95 });
  zwerf(f, 'kluit', [0, 1, 2, 3, 4].map(i => rots(.09 + .02 * (i % 3), stof(i % 2 ? 0x7a5236 : 0x5a3f2b), { zaad: i })), (i, u) => ({ p: [-.4 + .2 * i, .1 + 1.4 * u * (1 - u) * (1.6 + .3 * (i % 3)), 1 + .3 * u * ((i % 2) - .3)], r: [u * 6, i, 0], s: 1 }));
  return f.klaar();
}
const DA_STA = { lijf: { p: NUL, r: [0, -.08, 0] }, nek: [0, -.18, 0], kop: [.05, -.28, 0], ketting: NUL };
const dasLoop = q => ({ ...draf(q, { pas: .5, til: .16, steun: .55 }), lijf: { p: [.05 * golf(q), .035 * golf(2 * q, .1), 0], r: [.035 * golf(2 * q), -.08 + .07 * golf(q, .25), .09 * golf(q)] }, nek: [.05 * golf(2 * q, .2), -.18 - .06 * golf(q, .25), 0], kop: [.05 + .07 * golf(2 * q, .3), -.28, -.07 * golf(q)], ketting: [.12 * golf(2 * q, .1), 0, .14 * golf(q, .1)] });
const dasGraaf = q => ({ ...tik(DA_STA, { lijf: { p: [0, .16, -.16], r: [-.34, -.08, 0] }, nek: [-.1, -.1, 0], kop: [.15, -.3, 0], stapVL: [0, .5, .12, .5], stapVR: [0, .62, .16, .5] }, { lijf: { p: [0, -.08, .2], r: [.18, -.08, 0] }, nek: [.35, -.1, 0], kop: [.1, -.25, 0], stapVL: [0, 0, .3], stapVR: [0, 0, .34], ketting: [.4, 0, 0] }, { lijf: { p: [0, .02, .26], r: [-.12, -.08, 0] }, nek: [-.35, -.1, 0], kop: [-.1, -.3, 0], stapVL: [0, 0, .0], stapVR: [0, 0, .04], ketting: [-.3, 0, 0] })(q), stof: klem((q - .44) / .5), kluit: klem((q - .46) / .46) });

/* ================= b22 Hertog van Gewei ================= */
function bouwHertog() {
  const vacht = stof(0x9a6a44), vl = stof(0xc89a6a), vd = stof(0x6a4630), cr = stof(0xf2e2c4), mo = stof(MOS), ml = stof(MOSL), md = stof(0x46602c), hoef = leer(0x2e221c), gw = mat(0xe4cfa0, { ruw: .55 }), gwd = mat(0xc0a274, { ruw: .6 }), berk = stof(0xf4efe4);
  const f = pop({ h: 1.12, been: { x: .22, y: -.1, boven: .48, onder: .5, dik: [.15, .09, .1], mat: vacht, matOnder: vd, voet: .08, teen: () => groep({}, cilinder(.1, .15, .16, hoef, { pos: [0, .0, .02] }), doos(.03, .14, .1, vd, { rond: .01, pos: [0, 0, .15] })) },
    arm: { ouder: 'lijf', x: .42, y: .56, boven: .34, onder: .32, dik: .1, mat: mo, matOnder: vacht, hand: .13, handmat: hoef } });
  f.hang('lijf', draai([[.26, -.24], [.36, -.05], [.4, .25], [.42, .5], [.28, .72], [.14, .82]], stof(0x7a3a2a, { ruw: .7 })), bol(.26, cr, { pos: [0, .5, .2], schaal: [.9, 1.2, .75] }), ring(.36, .05, leer(0x4a3020), { pos: [0, .02, 0], rot: [PI / 2, 0, 0] }), doos(.16, .14, .06, GOUD, { rond: .03, pos: [0, .02, .37] }), ...[.16, .3, .44].map(y => bol(.04, GOUD, { pos: [-.14, y, .38] })));
  // mantel van mos: stijve klok om de schouders, voor open
  const op = 1.35; f.bot('mantel', 'lijf', [0, .74, -.03]);
  f.hang('mantel', draai([[.78, -1.6], [.7, -1.2], [.6, -.7], [.52, -.25], [.36, .04], [.2, .1]], stof(MOS, { dubbel: true }), { start: op / 2 + PI * 0, boog: TAU - op, schaal: [1, 1, .95] }), draai([[.8, -1.56], [.72, -1.16], [.62, -.68], [.54, -.24]], stof(md.color.getHex(), { dubbel: true }), { start: op / 2 + .9, boog: TAU - op - 1.8, schaal: [1, 1, .97] }));
  const rnd = willekeur(6); for (let i = 0; i < 46; i++) { const a = op / 2 + .1 + (TAU - op - .2) * rnd(), u = rnd(), y = -.1 - 1.35 * u, r = .5 + .26 * u; f.hang('mantel', bol(.07 + .06 * rnd(), [ml, mo, md][i % 3], { pos: [Math.sin(a) * r * 1.02, y, Math.cos(a) * r], schaal: [1, .7, 1] })); } for (let i = 0; i < 20; i++) { const a = op / 2 + (TAU - op) * i / 19; f.hang('mantel', bol(.11, i % 2 ? ml : mo, { pos: [Math.sin(a) * .78, -1.56 + .03 * (i % 2), Math.cos(a) * .75], schaal: [1, .75, 1] })); }
  f.hang('mantel', zwam(.1, { pos: [-.62, -.55, -.08], rot: [0, 0, .9], stip: WIT, hoed: mat(ROOD, { ruw: .4 }) }), zwam(.075, { pos: [-.65, -.75, .05], rot: [0, 0, 1], stip: WIT, hoed: mat(ROOD, { ruw: .4 }) }), bontrand(.34, .3, 14, [cr, stof(0xe0caa2)], { dik: .13, pos: [0, .07, .03] }), bol(.09, GOUD, { pos: [0, -.02, .36], schaal: [1, 1, .6] }), bol(.05, lichtgevend(0xffc85a, .6), { pos: [0, -.02, .4] }));
  f.bot('kop', 'lijf', [0, .86, .08]); const c = [0, .2, .04], R = [.27, .27, .29];
  f.hang('kop', stok([0, -.12, -.04], [0, .12, .02], .17, vacht), bol(.27, vacht, { pos: c, schaal: [1, 1, 1.05] }), langs(cilinder(.13, .2, .36, vl, { pos: [0, .1, .38] }), [0, -.22, 1]), bol(.135, cr, { pos: [0, .05, .54] }), bol(.075, mat(0x2a1c1a, { ruw: .2, spiegel: .8 }), { pos: [0, .11, .65], schaal: [1.25, .8, .8] }), mond([0, .05, .54], [.135, .13, .135], { v: -.35, breed: .6, bocht: .1, dik: .016 }), ...[-.07, 0, .07].map((x, i) => pluk(.07, i === 1 ? .34 : .25, cr, { pos: [x, -.12, .42], naar: [x, -1, .1] })));
  kijkers(f, 'kop', c, R, { h: .62, v: .3, maat: .09, wit: 0xffffff, iris: 0x3a2010, blik: [.05, 0] }); f.hang('kop', ...brauwen(c, R, { h: .58, v: .72, breed: .26, frons: .08, dik: .04, kleur: 0xf2e2c4 }), wolk(.12, .08, .14, 8, [vd, vacht], { maat: .08, pos: [0, .42, .02] }));
  for (const [z, s] of ZIJ) { f.bot('oor' + z, 'kop', [s * .25, .3, -.04]); f.hang('oor' + z, pluk(.1, .36, vacht, { pos: [s * .16, .03, 0], naar: [s, .2, 0], plat: .5 }), pluk(.055, .24, cr, { pos: [s * .15, .03, .035], naar: [s, .2, 0], plat: .4 })); }
  f.bot('gewei', 'kop', [0, .42, -.02]);
  for (const [z, s] of ZIJ) {
    f.hang('gewei', hoorn([[s * .1, 0, 0], [s * .3, .2, -.06], [s * .62, .34, -.04], [s * .92, .58, .06], [s * 1.0, .92, .12], [s * .88, 1.16, .16]], [.085, .085, .08, .075, .06, .022], gw), hoorn([[s * .3, .2, -.06], [s * .34, .46, .06], [s * .28, .66, .16]], [.065, .05, .016], gw), hoorn([[s * .62, .34, -.04], [s * .62, .64, 0], [s * .54, .9, .06]], [.065, .055, .018], gw), hoorn([[s * .92, .58, .06], [s * 1.16, .72, .06], [s * 1.26, .92, .1]], [.055, .045, .016], gw), hoorn([[s * .2, .1, -.02], [s * .26, .16, .2], [s * .2, .32, .34]], [.055, .045, .016], gwd), ...[[.45, .27], [.78, .46]].map(([x, y]) => bol(.09, ml, { pos: [s * x, y + .06, -.02], schaal: [1.3, .6, 1] })));
    for (const [i, x, y, zz, L] of [[0, .45, .24, -.05, .14], [1, .92, .55, .06, .16]]) { const n = 'lamp' + i + z; f.bot(n, 'gewei', [s * x, y, zz]); f.hang(n, stok([0, 0, 0], [0, -L, 0], .014, hoef), kegel(.1, .09, GOUD, { pos: [0, -L - .03, 0], zijden: 8 }), cilinder(.075, .075, .15, lichtgevend(0xffd060, 1.1), { pos: [0, -L - .14, 0], zijden: 8 }), cilinder(.09, .08, .035, GOUD, { pos: [0, -L - .23, 0], zijden: 8 })); const g = gloed(0xffc850, .7, .45, { kern: .05 }); g.position.set(0, -L - .14, .05); f.hang(n, g); f.licht = f.licht || []; f.licht.push(g); }
  }
  f.regelaar('schijn', .4, w => f.licht.forEach(g => { g.scale.setScalar(.45 + .75 * w); g.material.uniforms.sterkte.value = Math.min(1, .15 + .7 * w); }));
  f.hang('greepL', stok([0, -1.05, 0], [.02, .95, 0], .065, berk), ...[-.9, -.62, -.35, -.05, .3, .55, .8].map((y, i) => doos(.09, .035, .1, mat(0x2a2624), { rond: .01, pos: [(i % 2 ? .03 : -.03), y, -.03], rot: [0, 0, .1 * (i % 3 - 1)] })), hoorn([[.02, .9, 0], [.14, 1.12, 0], [.12, 1.35, 0]], [.06, .045, .02], berk), hoorn([[.02, .9, 0], [-.12, 1.08, 0], [-.2, 1.24, 0]], [.05, .035, .015], berk), ...[[.13, 1.34, .3], [.16, 1.14, -.8], [-.2, 1.24, .7], [-.1, 1.05, 1.3], [.04, 1.2, 0]].map(([x, y, a], i) => blaadje(.24, .11, i % 2 ? ml : mat(0xe0b040, { ruw: .6 }), null, { pos: [x, y, -.03], rot: [0, 0, a] })));
  gloeibol(f, 'roep', 'gewei', [0, .5, .1], 0xffe08a, 3, 0, { stralen: 10, kern: .06, diepte: true });
  return f.klaar();
}
const STOK = (d, w) => ({ doel: d, wijs: w, knik: [1, -.4, -.4] });
const HT_STA = { lijf: { p: NUL, r: [0, -.4, 0] }, kop: [.02, -.15, 0], grijpL: STOK([.62, 1.32, .5], [.02, 1, .04]), armR: [-.35, .25, 0], elleboogR: 1.5, stapL: [0, 0, .08], stapR: [0, 0, -.06], schijn: .4 };
const lampen = (a, b = a) => ({ lamp0L: [a, 0, b], lamp1L: [a, 0, b], lamp0R: [a, 0, b], lamp1R: [a, 0, b] });
const hertogLoop = q => { const w = waggel(q, { pas: .56, til: .16, rol: .05, wip: .05, leun: .02, arm: 0, kijk: -.4, draai: .08 }), k = golf(q); return { ...w, kop: [-.02 + .04 * golf(2 * q, .1), -.15, -.03 * k], ...lampen(.12 * golf(2 * q), .28 * golf(q, .1)), mantel: [.03 * golf(2 * q), .06 * golf(q, .2), .05 * golf(q, .1)], oorL: [0, 0, .15 * golf(2 * q)], oorR: [0, 0, -.15 * golf(2 * q)], grijpL: STOK([.62, 1.32 + .12 * Math.max(0, k), .5 + .14 * Math.cos(TAU * q)], [.02, 1, .04 - .14 * Math.cos(TAU * q)]), armR: [-.35, .25, 0], elleboogR: 1.5, schijn: .4 + .1 * golf(2 * q) }; };
const hertogBuig = tik({ ...HT_STA, ...lampen(0) }, { lijf: { p: [0, .05, -.1], r: [-.22, -.5, 0] }, kop: [-.35, -.1, 0], ...lampen(.4), grijpL: STOK([.72, 1.4, .3], [.1, 1, -.1]), armR: [-.6, .8, 0], elleboogR: .5 }, { lijf: { p: [0, -.14, -.05], r: [.8, -.32, 0] }, kop: [.5, -.05, 0], ...lampen(-1), grijpL: STOK([.8, 1.1, .3], [.2, 1, -.2]), armR: [-1.1, .7, 0], elleboogR: .3, stapR: [0, 0, .3] }, { lijf: { p: [0, -.1, -.03], r: [.65, -.32, 0] }, kop: [.45, -.05, 0], ...lampen(-.7), grijpL: STOK([.8, 1.14, .32], [.15, 1, -.15]), armR: [-1, .7, 0], elleboogR: .4, stapR: [0, 0, .3] });
const hertogRoep = q => ({ ...tik({ ...HT_STA, ...lampen(0) }, { lijf: { p: [0, -.06, 0], r: [.14, -.4, 0] }, kop: [.3, -.1, 0], ...lampen(-.3), grijpL: STOK([.6, 1.5, .5], [0, 1, 0]) }, { lijf: { p: [0, .04, 0], r: [-.16, -.4, 0] }, kop: [-.45, -.15, 0], ...lampen(.3), grijpL: STOK([.62, 1.22, .52], [.02, 1, .04]), armR: [2.3, .5, 0], elleboogR: .3 })(q), schijn: .4 + 1 * puls(q, .55, .2, .35), roep: .75 * puls(q, .55, .15, .35) });

const EXTRA = [
  def('b09', 38, 34, { bouw: bouwDans, loop: dansLoop, weg: .8, fps: 11, aanval: dansSnij, vaart: NUL }),
  def('b10', 32, 76, { bouw: bouwVos, loop: vosLoop, weg: 1.28, aanval: vosHap, anker: [.52, .82] }),
  def('b11', 38, 72, { bouw: bouwHuzaar, loop: huzaarLoop, weg: 1.3, aanval: huzaarSprong, anker: [.5, .85] }),
  def('b12', 48, 24, { bouw: bouwKakelaar, loop: kakelLoop, weg: 1, aanval: kakelKlem }),
  def('b13', 46, 22, { bouw: bouwDennen, loop: dennenLoop, weg: .72, aanval: dennenBeuk, extra: dennenSchud, kwaliteit: 68 }),
  def('b14', 38, 26, { bouw: bouwMaretak, loop: maretakLoop, weg: .52, aanval: maretakTik }),
  def('b15', 38, 40, { bouw: bouwMot, loop: motLoop, fps: 14, vaart: NUL, anker: [.5, .82] }),
  def('b16', 46, 30, { bouw: bouwUil, loop: uilLoop, fps: 9, extra: uilHamer, vaart: NUL, anker: [.5, .85] }),
  def('b17', 32, 60, { bouw: bouwPiloot, loop: pilootLoop, fps: 16, vaart: NUL, anker: [.5, .85] }),
  def('b18', 34, 24, { bouw: bouwRups, loop: rupsLoop, weg: .5, aanval: rupsGooi, extra: rupsHeel, anker: [.56, .85], vaart: NUL, kwaliteit: 64 }),
  def('b19', 34, 30, { bouw: bouwKrekel, loop: krekelLoop, weg: .8, aanval: krekelVals, extra: krekelSpeel }),
  def('b20', 72, 15, { bouw: bouwPaleis, loop: paleisLoop, weg: .5, aanval: paleisKnak, vaart: NUL, anker: [.5, .82], kwaliteit: 62 }),
  def('b21', 66, 20, { bouw: bouwDas, loop: dasLoop, weg: .9, aanval: dasGraaf, vaart: NUL, anker: [.46, .74], kwaliteit: 62 }),
  def('b22', 88, 16, { bouw: bouwHertog, loop: hertogLoop, weg: 1.12, aanval: hertogBuig, extra: hertogRoep, kwaliteit: 58, anker: [.45, .84] }),
];
export default [
  def('b01', 19, 42, { bouw: bouwEikel, loop: eikelLoop, weg: .68, n: 6, aanval: eikelMep }),
  def('b02', 18, 48, { bouw: bouwMieren, loop: mierLoop, weg: .5, n: 6, aanval: mierHap, vaart: NUL, anker: [.5, .78] }),
  def('b03', 20, 40, { bouw: bouwPof, loop: pofLoop, weg: .48, n: 8, aanval: pofBlaas }),
  def('b04', 18, 60, { bouw: bouwPissebed, loop: pisLoop, weg: .55, n: 6, aanval: pisRol, anker: [.5, .8] }),
  def('b05', 38, 26, { bouw: bouwHelle, loop: helleLoop, weg: 1.12, aanval: helleHouw }),
  def('b06', 34, 25, { bouw: bouwEgel, loop: egelLoop, weg: .64, aanval: egelRam }),
  def('b07', 38, 28, { bouw: bouwBraam, loop: braamLoop, weg: .7, aanval: braamZwiep, extra: braamTrek, anker: [.42, .82] }),
  def('b08', 30, 22, { bouw: bouwStronk, loop: stronkLoop, weg: .3, aanval: stronkTrap, anker: [.5, .8] }),
  ...EXTRA
];
