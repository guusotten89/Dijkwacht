/* Dijkwacht: Smaragdwildernis, het volk van de Kalenderkikkers (j01 tot j22). Ontwerp: ontwerp/bestiarium.json.
   Geleerde kikkers en hun tempelgenoten: brede monden, grote ogen, trapjesranden, natte huid, jade, goudplaat en orchideeën. Elke figuur heeft een loop; aanval en extra volgens LEESMIJ.md. */
import { def, met, klap, loop2, hup, kikker, kikkerkop, zwemvoet, kijker, dicht, kijkt, spuit, licht, tong, noten, grondring, nat, wol, steenm, goud, ei, opE, lijnE, PI, NUL, ZIJ, INKT,
  THREE, Figuur, TAU, NAAR_CAMERA, bol, capsule, doos, cilinder, kegel, ring, draai, bolkap, buis, pers, groep, gloed, slang, kettingbotten, staaf, zetStaaf, stof, leer, metaal, glans, lichtgevend, mat, mens, sleutels, plus, loopbenen, stap, golf, puls, klem, uit, aan, zacht, recht, stok, langs, tand, pluk, staart, totRust } from '../lib/m-jungle-ijs.js';
import { poot, draf, veelpoot, slag } from '../lib/wezen.js';
import { vier, galop } from '../lib/leven-delen.js';
import { mosplak, graspol, bloem, klimop, veervleugel } from '../lib/bond-delen.js';
import { hoorn, willekeur, krulpunten, hangketting } from '../lib/bazen-delen.js';
import { vlam } from '../lib/wezen2.js';

const SMARAGD = 0x1f9e6a, ORCHIDEE = 0xd9509a, GOUDK = 0xe0b040, CREME = 0xf4ead0;
const orchidee = (r, o = {}) => groep({ pos: o.pos, rot: o.rot }, ...[0, 1, 2, 3, 4].map(i => { const a = i * TAU / 5 + PI / 2; return ei(r * .5, r * .72, r * .16, stof(o.kleur ?? ORCHIDEE, { ruw: .6 }), { pos: [Math.cos(a) * r * .62, Math.sin(a) * r * .62, 0], rot: [0, 0, a - PI / 2] }); }), bol(r * .32, stof(0xfff0f6), { pos: [0, 0, r * .16] }), bol(r * .18, goud(), { pos: [0, -.02, r * .4] }));
/** kalenderteken: zonneschijfje met stralen, kijkt langs +Z */
const zonneschijf = (R, m, m2, o = {}) => groep({ pos: o.pos, rot: o.rot, schaal: o.schaal }, cilinder(R * .52, R * .52, R * .22, m, { rot: [PI / 2, 0, 0], zijden: 20 }), ...Array.from({ length: o.n ?? 8 }, (_, i) => { const a = i * TAU / (o.n ?? 8); return langs(kegel(R * .16, R * .42, m, { pos: [Math.sin(a) * R * .8, Math.cos(a) * R * .8, 0], zijden: 6 }), [Math.sin(a), Math.cos(a), 0]); }), cilinder(R * .28, R * .28, R * .3, m2, { rot: [PI / 2, 0, 0], zijden: 16 }));

/* ================= j01 Dikkopje ================= */
function bouwDikkop() {
  const f = new Figuur(), huid = nat(0x2f6a50), buik = nat(0x6fd0a0), vin = nat(0x3f9a72), tn = nat(GOUDK);
  f.bot('lijf', 'wortel', [0, .5, .08]);
  const c = [0, 0, 0], r = [.47, .43, .5];
  f.hang('lijf', ei(...r, huid), ei(.4, .33, .4, buik, { pos: [0, -.1, .07] }), lijnE(c, r, [[-.75, -.12], [-.4, -.28], [0, -.33], [.4, -.28], [.75, -.12]], .025, mat(0x123c2c), 1.02),
    ...[[-1.3, .5, .07], [-1.7, .2, .05], [-2.1, .6, .06], [-.9, 1.0, .05], [1.2, .7, .06]].map(([h, v, d]) => ei(d, d, d * .4, vin, { pos: opE(c, r, h, v, .98), rot: [-v, h, 0, 'YXZ'].slice(0, 3) })),
    groep({ pos: opE(c, r, -.12, .72, 1.02), rot: [-.8, -.12, .16] }, doos(.25, .23, .03, stof(CREME), { rond: .01 }), doos(.25, .06, .04, stof(ORCHIDEE), { rond: .01, pos: [0, .085, .003] }), ...[[-.06, 0], [.02, 0], [-.06, -.06], [.06, -.06]].map(([x, y]) => doos(.045, .03, .04, stof(INKT), { rond: .005, pos: [x, y, .003] }))));
  for (const s of [1, -1]) kijker(f, 'lijf', opE(c, r, s * .62, .3, .9), .16, [s * .45 - .15, .12, 1], { iris: GOUDK, pupil: .5 });
  staart(f, 'staart', 'lijf', [0, .0, -.42], { n: 5, lengte: .17, stralen: [.2, .2, .22, .18, .1, .02], vorm: [.3, 1.15], mat: vin, rust: [-1.5, 0, 0], krul: [.12, 0], sleep: .1, wind: .5, golven: 1, windZ: 1.7, max: .9 });
  for (const [z, s] of ZIJ) poot(f, z, 'lijf', [s * .24, -.24, -.12], [s * .32, .06, .0], { boven: .17, onder: .17, knik: [s * .7, 0, 1], dik: [.085, .06, .07], mat: huid, teen: zwemvoet(.085, tn) });
  return f.klaar();
}
const DK = { lijf: { p: NUL, r: [0, -.3, 0] } };
const dikLoop = q => ({ stapL: stap(q, { pas: .36, til: .16 }), stapR: stap(q + .42, { pas: .36, til: .16 }), lijf: { p: [0, .07 * Math.abs(golf(q)), 0], r: [.16 * golf(q * 2, .1), -.25 + .16 * golf(q), .24 * golf(q, .1)] } });
const dikSlag = klap(DK, { lijf: { p: [0, -.08, 0], r: [-.1, .7, .1] } }, { lijf: { p: [0, .12, .05], r: [.1, -2.6, -.15] }, stapL: [0, .12, 0], stapR: [0, .1, 0] }, { lijf: { p: [0, -.1, 0], r: [.2, -3.6, -1.0] }, stapL: [0, .3, .12], stapR: [0, .16, .1] });

/* ================= j02 Springbonen ================= */
const BOON = [[0xb8582a, -.34, .18, .19], [0xe0b040, .22, .36, .17], [SMARAGD, -.02, -.12, .24], [ORCHIDEE, .4, -.12, .18], [0xf4ead0, -.42, -.36, .16]];
function bouwBonen() {
  const f = new Figuur();
  BOON.forEach(([k, x, z, r], i) => {
    const m = nat(k), n = 'boon' + i; f.bot(n, 'wortel', [x, r * 1.35, z]);
    f.hang(n, bol(r, m, { pos: [0, r * .45, .0] }), bol(r, m, { pos: [0, -r * .45, .0] }), buis([[0, r * .5, 0], [0, 0, -r * .16], [0, -r * .5, 0]], r * .97, m), ei(r * .16, r * .42, r * .16, stof(0xfff4dc), { pos: [r * .2, 0, r * -1.08] }),
      ...[[-1.0, .75], [-1.9, .2], [-1.2, -.75], [1.0, -.3], [-2.4, -.6]].map(([h, y]) => ei(r * .2, r * .26, r * .08, nat([0xf0a060, 0xb8702a, 0x7fe0a8, 0xffb0dc, 0xc8926a][i]), { pos: [Math.sin(h) * r * .97, y * r, Math.cos(h) * r * .97], rot: [0, h, 0] })),
      ei(r * .3, r * (i === 2 ? .34 : .14), r * .1, mat(0x3a1420), { pos: [-r * .22, -r * .02, r * .93] }));
    for (const s of [1, -1]) kijker(f, n, [s * r * .42 - r * .2, r * .62, r * .74], r * .36, [s * .2 - .3, .1, 1], { pupil: .55 });
  });
  return f.klaar();
}
const boonP = (w, i, H) => { const h = Math.sin(PI * w); return { p: [0, H * h, 0], s: w < .02 || w > .98 ? [1.15, .75, 1.15] : [1 - .12 * h * 0 - .04, 1.08, .96] }; };
const bonenLoop = q => { const o = {}; BOON.forEach((b, i) => { const u = ((q * (i === 2 ? 1 : 2) + i * .37) % 1 + 1) % 1, k = i === 2 ? .85 : .38, h = klem((u - .12) / .88, 0, 1); o['boon' + i] = { p: [.05 * golf(u, i * .3), k * Math.sin(PI * h), .07 * golf(u)], r: [.5 * golf(u, .2), 0, (i % 2 ? 1 : -1) * .35 * golf(u)], s: u < .14 ? [1.15, .74, 1.15] : [.95, 1.08, .95] }; }); return o; };
const bonenSlag = q => { const o = {}; BOON.forEach((b, i) => { const m = [.5, .38, .5, .68, .6][i], u = klem((q - m + .24) / .48, 0, 1), h = Math.sin(PI * u), w = Math.sin(PI * klem(u * 1.0, 0, 1)); o['boon' + i] = { p: [-b[1] * .5 * w, .55 * h * (i === 2 ? 1.25 : 1), (.55 - b[2] * .4) * w], r: [.7 * h, 0, 0], s: [1, 1, 1] }; if (u <= 0 || u >= 1) o['boon' + i] = { p: NUL, r: NUL, s: [1, 1, 1] }; }); return o; };

/* ================= j03 Hapbloempje ================= */
function bouwHapbloem(f0) {
  const f = new Figuur(), roze = stof(ORCHIDEE, { ruw: .55 }), diep = stof(0xa82f70, { ruw: .55 }), groen = nat(SMARAGD), blad = nat(0x3fb060), wit = mat(0xfff8ee, { ruw: .4 });
  f.bot('lijf', 'wortel', [0, .2, -.06]);
  const st = kettingbotten(f, 'steel', 'lijf', [0, 0, 0], 3, .17, { wijs: 1, rust: [-.35, 0, 0], krul: [.32, 0] });
  slang(f, st, { stralen: [.13, .095, .085, .1], mat: groen, punt: [0, .16, 0], stappen: 12 });
  f.bot('kop', st[2], [0, .24, .04], { rust: [-.05, -.35, 0] }); f.bot('boven', 'kop', [0, 0, -.08]); f.bot('onder', 'kop', [0, -.02, -.08]);
  const R = .34, dub = stof(ORCHIDEE, { ruw: .55, dubbel: true });
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + .2; f.hang('kop', groep({ rot: [0, 0, a] }, ei(.17, .27, .05, i % 2 ? roze : stof(0xf08ac0, { ruw: .55 }), { pos: [0, .36, -.2], rot: [-.55, 0, 0] }))); }      // kelkbladen als kraag
  f.hang('boven', bolkap(R, dub, { hoek: PI / 2, pos: [0, 0, .06], schaal: [1.05, .95, 1.15] }), ei(R * .98, .04, R * 1.08, diep, { pos: [0, .015, .06] }), ...[-1.3, -.8, -.3, .3, .8, 1.3].map(h => tand(.052, .15, { mat: wit, pos: [Math.sin(h) * R * .96, -.05, .06 + Math.cos(h) * R * 1.06] })),
    ...[[-.7, .8], [-.2, 1.1], [.6, .9]].map(([h, v]) => bol(.045, stof(0xfff0f6), { pos: opE([0, 0, .06], [R * 1.05, R * .95, R * 1.15], h, v, .97), schaal: [1, 1, 1] })));
  for (const s of [1, -1]) kijker(f, 'boven', [s * .17, .28, .2], .135, [s * .2 - .25, .15, 1], { pupil: .55, lid: .2, lidkl: 0xa82f70, frons: -s * .35 });
  f.hang('onder', bolkap(R * .94, dub, { hoek: PI / 2, rot: [PI, 0, 0], pos: [0, 0, .06], schaal: [1.02, .72, 1.12] }), ei(R * .92, .04, R * 1.02, diep, { pos: [0, -.01, .06] }), ei(.15, .05, .22, nat(0xff8ab0), { pos: [0, .02, .2] }), ...[-1.05, -.5, 0, .5, 1.05].map(h => tand(.045, .12, { mat: wit, naar: [0, 1, 0], pos: [Math.sin(h) * R * .85, .045, .06 + Math.cos(h) * R * .95] })));
  f.bot('vlinder', 'onder', [-.2, .02, .34]); f.hang('vlinder', groep({ rot: [.2, -.6, -.7] }, ei(.15, .1, .02, stof(0xf0902a), { pos: [-.1, -.05, 0], rot: [0, 0, .5] }), ei(.1, .08, .022, stof(0xf0902a), { pos: [-.07, -.16, 0] }), ei(.05, .04, .03, stof(INKT), { pos: [-.15, -.03, 0] }), ei(.035, .03, .03, stof(0xfff0f6), { pos: [-.08, -.16, .005] })));
  for (const [z, s] of ZIJ) { f.bot('blad' + z, 'wortel', [s * .15, .05, .02], { rust: [0, s * .45, 0] }); f.hang('blad' + z, pers([[0, -.12], [0, .46, .3, .12], [0, -.12, -.3, .12]], .07, blad, { rot: [PI / 2, 0, 0], pos: [0, 0, 0] }), stok([0, .04, -.08], [0, .045, .36], .022, groen), stok([0, .03, -.06], [-s * .1, .2, -.12], .05, groen)); }
  return f.klaar();
}
const HB = { boven: [-.35, 0, 0], onder: [.3, 0, 0], kop: NUL, lijf: { p: NUL, r: NUL }, vlinder: NUL };
const vbl = (q, s) => { const a = stap(q, { pas: .34, til: .16 }); return { p: [a[0], a[1], a[2]], r: [-a[1] * 2.2, 0, 0] }; };
const hapLoop = q => ({ bladL: vbl(q, 1), bladR: vbl(q + .5, -1), lijf: { p: [0, .06 * Math.abs(golf(q)), 0], r: [0, 0, .2 * golf(q, .03)] }, steel2: [.12 * golf(q * 2), 0, 0], kop: [.22 * golf(q * 2, .2), .3 * golf(q), .12 * golf(q)], boven: [-.22 - .18 * golf(q * 2), 0, 0], onder: [.2 + .1 * golf(q * 2), 0, 0], vlinder: [0, 0, .4 * golf(q * 2)] });
const DICHT = { boven: [-.02, 0, 0], onder: [.02, 0, 0] }, WIJD = { boven: [-.95, 0, 0], onder: [.75, 0, 0] };
const hapSlag = totRust(q => sleutels(q, [[0, HB], [.18, { ...HB, ...WIJD, lijf: { p: [0, 0, -.05], r: [-.3, 0, 0] }, kop: [-.3, 0, 0] }, uit], [.3, { ...HB, ...DICHT, lijf: { p: [0, .02, .1], r: [.45, 0, 0] }, kop: [.3, 0, 0] }, aan], [.42, { ...HB, ...WIJD, lijf: { p: [0, .06, .05], r: [.1, 0, 0] }, kop: [-.25, 0, .2] }, uit], [.5, { ...HB, ...DICHT, lijf: { p: [0, .02, .2], r: [.6, 0, 0] }, kop: [.3, 0, -.1] }, aan], [.72, { ...HB, boven: [-.1, 0, 0], lijf: { p: [0, .02, .1], r: [.25, 0, 0] }, kop: [.1, .3, .2] }, uit], [1, HB]]), 8, .5);

/* ================= j04 Goudtorretje ================= */
function bouwGoudtor() {
  const f = new Figuur(), g = goud(0xf0bc3c, { ruw: .2, spiegel: 1.1 }), gd = goud(0x9a6a1c, { ruw: .4 }), don = leer(0x6a4a1a), sm = nat(SMARAGD);
  f.bot('lijf', 'wortel', [0, .27, 0]); f.bot('kop', 'lijf', [0, .02, .4]);
  const C = [0, .1, -.08], R = [.42, .34, .48];
  f.hang('lijf', ei(...R, g, { pos: C }), ei(.36, .16, .46, don, { pos: [0, -.03, -.05] }), ring(.425, .03, sm, { pos: [0, .02, -.08], rot: [PI / 2, 0, 0], schaal: [1, 1.14, 1] }),
    buis([[1.2, .0], [1.0, .5], [.6, .95], [0, PI / 2]].map(([v, x]) => opE(C, R, 0, .1 + x, 1.0)).concat([opE(C, R, PI, 1.0, 1.0), opE(C, R, PI, .4, 1.0)]), .016, gd),
    groep({ pos: opE(C, R, -PI / 2 - .1, .8, .97), rot: [-.78, 0, 0] }), ei(.3, .2, .2, g, { pos: [0, .06, .32] }), ring(.23, .022, sm, { pos: [0, .07, .34], boog: PI, schaal: [1.1, .75, 1] }));
  const zon = groep({}, ei(.12, .12, .035, gd), ei(.06, .06, .05, lichtgevend(0xfff0a0, .5)), ...Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8; return stok([Math.cos(a) * .16, Math.sin(a) * .16, -.012 - .01], [Math.cos(a) * .23, Math.sin(a) * .23, -.035], .022, gd); }));
  const p = opE(C, R, -1.75, .72, 1.0); kijkt(f, 'lijf', zon, p, [(p[0] - C[0]) / R[0] ** 2, (p[1] - C[1]) / R[1] ** 2, (p[2] - C[2]) / R[2] ** 2]);
  f.hang('kop', ei(.24, .2, .2, don), ei(.2, .1, .12, g, { pos: [0, .1, .06] }), tand(.04, .13, { mat: gd, pos: [.09, -.06, .2], naar: [-.3, -.1, 1] }), tand(.04, .13, { mat: gd, pos: [-.09, -.06, .2], naar: [.3, -.1, 1] }));
  for (const [z, s] of ZIJ) { kijker(f, 'kop', [s * .15, .08, .12], .095, [s * .35 - .15, .15, 1], { pupil: .55 }); f.hang('kop', hoorn([[s * .1, .13, .08], [s * .18, .32, .12], [s * .12, .45, .2]], [.028, .022, .03], don)); }
  f.hang('kop', groep({ pos: [0, .47, .2], rot: [.15, -.4, .12] }, doos(.27, .16, .2, steenm(0x9aa290), { rond: .03 }), doos(.28, .05, .21, sm, { rond: .02, pos: [0, .06, 0] }), doos(.07, .06, .03, gd, { rond: .01, pos: [-.03, -.02, .1] })));
  [.24, .0, -.26].forEach((z, i) => { for (const [n, s] of ZIJ) poot(f, n + (i + 1), 'lijf', [s * .24, -.06, z], [s * .48, .035, z * 1.35], { boven: .19, onder: .23, knik: [s * .9, .8, 0], richting: 1, dik: [.055, .042, .05], mat: don }); });
  return f.klaar();
}
const GT = { lijf: { p: NUL, r: NUL }, kop: NUL };
const torLoop = q => { const y = [0, 0, 0, -.55, -.55, 0, 0, .5][Math.floor(q * 8 + 1e-6) % 8]; return { ...veelpoot(q * 2, 3, { pas: .2, til: .09 }), lijf: { p: [0, .025 * golf(q * 4), 0], r: [.05 * golf(q * 2), y, .07 * golf(q * 2)] }, kop: [.1 * golf(q * 2, .3), -y * .3, .1 * golf(q)] }; };
const torSlag = klap(GT, { lijf: { p: [0, -.04, -.2], r: [.16, 0, 0] }, kop: [.3, 0, 0] }, { lijf: { p: [0, .06, .3], r: [-.22, 0, 0] }, kop: [-.45, 0, 0] }, { lijf: { p: [0, 0, .16], r: [-.08, 0, 0] }, kop: [-.2, 0, 0] });

/* ================= j05 Kwaakklerk ================= */
function bouwKlerk() {
  const inkt = mat(0x2a2450, { ruw: .25, spiegel: .8 }), hout = leer(0xa8763a, { ruw: .8 }), veerm = stof(0xffffff);
  const f = kikker({ K: { huid: nat(0x1a8f5e), buik: nat(0xe8dcb4), iris: 0xe0a020 }, tenen: nat(0xf0a03a), kop: .44 });
  const v = f.kikr, c = f.kikc;
  f.hang('romp', groep({ pos: [0, .17, 0], rot: [0, 0, -.65] }, ring(.33, .05, stof(CREME), { rot: [PI / 2, 0, 0], schaal: [1, .9, 1.5] }), ...[[-.8, .02], [-.2, -.02], [.3, .03]].map(([h, y]) => ei(.05, .045, .03, inkt, { pos: [Math.sin(h) * .36, y, Math.cos(h) * .33], rot: [0, h, 0] }))),
    ring(.3, .035, leer(0x7a4a22), { pos: [0, .0, 0], rot: [PI / 2, 0, 0], schaal: [1, .88, 1.3] }));
  f.hang('heup', groep({ pos: [-.24, .02, .2] }, cilinder(.07, .1, .14, glans(0x3a3466), { zijden: 14 }), cilinder(.075, .075, .03, goud(), { pos: [0, .08, 0], zijden: 14 }), cilinder(.05, .05, .035, inkt, { pos: [0, .09, 0], zijden: 12 })));
  const b = kettingbotten(f, 'veer', 'hoofd', [c[0] - v[0] * .78, c[1] + .1, c[2] - .06], 3, .22, { wijs: 1, rust: [-.6, 0, .35], krul: [-.18, 0] });      // ganzenveer
  f.ketting('veer', { schakels: b, wijs: 1, sleep: .12, max: .5, wind: .08, stijf: [.4, .9, 1.4] });
  slang(f, b, { stralen: [.03, .1, .12, .02], vorm: [.35, 1.1], mat: veerm, punt: [0, .2, 0], stappen: 14 }); f.hang(b[0], stok([0, -.12, 0], [0, .1, 0], .024, goud()));
  f.hang('elleboogR', groep({ pos: [-.1, -.06, -.02], rot: [0, 0, 0] }, cilinder(.115, .115, .62, hout, { zijden: 16 }), cilinder(.08, .08, .64, stof(CREME), { zijden: 14 }), ring(.105, .02, stof(ORCHIDEE), { rot: [PI / 2, 0, 0] })));
  spuit(f, 'inkt', 'hoofd', [0, .22, .4], [-.12, -.05, 1.25], [inkt], { n: 7, r: .1, boog: .06, spreid: .05, rij: .55 });
  return f.klaar();
}
const KK = { heup: { p: [0, -.05, 0], r: [.1, -.25, 0] }, hoofd: [-.08, -.25, 0], stapL: [.03, 0, .06, 0, .3], stapR: [-.05, 0, -.03, 0, -.4], armR: [.1, .35, 0], elleboogR: 1.45, armL: [.35, .5, 0], elleboogL: .9, romp: NUL };
const klerkLoop = q => { const { w, hurk, ...h } = hup(q, { pas: .5, hoog: .3 }); return { ...h, armR: [.05 - .15 * w, .35, 0], elleboogR: 1.45, armL: [.5 + .9 * w, .4 + .6 * w, 0], elleboogL: .5 + .4 * hurk, romp: [.06, 0, .06 * golf(q)], mond: q > .5 && q < .8 ? .7 : .05 }; };
const klerkSlag = klap(KK, { ...KK, romp: [-.15, -.35, 0], armR: [2.7, .4, 0], elleboogR: 1.1, hoofd: [-.2, 0, 0] }, { ...KK, heup: { p: [0, -.07, .12], r: [.28, 0, 0] }, romp: [.3, .35, 0], armR: [1.1, .0, 0], elleboogR: .15, hoofd: [-.3, -.4, 0], stapL: [.03, 0, .22, 0, .2] }, { ...KK, heup: { p: [0, -.06, .06], r: [.2, 0, 0] }, romp: [.2, .2, 0], armR: [.8, .1, 0], elleboogR: .3 });
const klerkSpuug = met(klap(KK, { ...KK, heup: { p: [0, -.08, -.06], r: [-.16, -.1, 0] }, romp: [-.2, 0, 0], hoofd: [-.35, -.2, 0], armL: [-.5, .8, 0] }, { ...KK, heup: { p: [0, -.04, .06], r: [.25, -.1, 0] }, romp: [.15, 0, 0], hoofd: [-.05, -.15, 0], armL: [-.7, .9, 0], elleboogL: .3 }), q => ({ inkt: klem((q - .32) / .56, 0, 1), mond: puls(q, .5, .3, .3) }));

/* ================= j06 Mierenetergarde ================= */
function bouwMiereneter() {
  const vacht = stof(0x9a8a76), don = stof(0x5a4c40), licht2 = stof(0xd8c8ae), jade = mat(0x2fae7a, { ruw: .22, spiegel: .9 }), jd = mat(0x177a52, { ruw: .3 });
  const f = mens({ maat: { heup: .46, spoor: .17, boven: .23, onder: .22, romp: .5, schouder: .3, schouderH: .38, arm: .32, pols: .34, kop: .26 }, kleur: { huid: vacht, lijf: vacht, mouw: vacht, onderarm: licht2, hand: don, broek: vacht, been: don, laars: don }, zonder: ['hoofd'] });
  f.hang('romp', draai([[.3, .06], [.36, .2], [.33, .36], [.2, .47]], jade, { schaal: [1, 1, .92], zijden: 8 }), ring(.315, .03, goud(), { pos: [0, .08, 0], rot: [PI / 2, 0, 0], schaal: [1, .95, 1] }), zonneschijf(.14, goud(), jd, { pos: [-.08, .27, .32], rot: [-.1, -.25, 0] }), ei(.13, .1, .13, jade, { pos: [-.3, .43, 0] }), ei(.13, .1, .13, jade, { pos: [.3, .43, 0] }));
  f.hang('hoofd', ei(.24, .23, .27, vacht, { pos: [0, .14, .02] }), pluk(.1, .28, don, { pos: [0, .34, -.1], naar: [0, .8, -.7] }), pluk(.08, .2, don, { pos: [0, .22, -.24], naar: [0, .4, -1] }));
  f.bot('snuit1', 'hoofd', [0, .1, .2], { rust: [1.75, 0, 0] }); f.bot('snuit2', 'snuit1', [0, .3, 0], { rust: [.22, 0, 0] }); f.bot('snuit3', 'snuit2', [0, .3, 0], { rust: [.25, 0, 0] });
  slang(f, ['snuit1', 'snuit2', 'snuit3'], { stralen: [.19, .125, .095, .07], mat: licht2, punt: [0, .26, 0], stappen: 14 }); f.hang('snuit3', ei(.08, .06, .08, mat(0x2a2028, { ruw: .3 }), { pos: [0, .27, -.02] }));
  f.ketting('snuit', { schakels: ['snuit2', 'snuit3'], wijs: 1, sleep: .08, max: .4 });
  for (const [z, s] of ZIJ) { f.hang('hoofd', groep({ pos: [s * .2, .31, -.06], rot: [0, 0, -s * .4] }, ei(.09, .12, .05, don), ei(.05, .08, .03, stof(0xe8a8b0), { pos: [0, 0, .035] }))); kijker(f, 'hoofd', [s * .17, .2, .16], .085, [s * .4 - .2, .1, 1], { pupil: .6 }); f.hang('hand' + z, ...[-.05, .05].map(x => tand(.035, .14, { pos: [x, -.1, .05], naar: [0, -.7, 1] }))); f.hang('elleboog' + z, ring(.1, .03, goud(), { pos: [0, -.22, 0], rot: [PI / 2, 0, 0] })); }
  const st = staart(f, 'mantel', 'romp', [0, .1, -.28], { n: 4, lengte: .27, stralen: [.13, .24, .3, .26, .06], vorm: [.75, 1.1], mat: don, rust: [-.75, 0, 0], krul: [-.12, 0], sleep: .08, wind: .1, windZ: 1.2 });      // harige staart als mantel
  st.slice(0, 3).forEach((b, i) => f.hang(b, ...[0, 1, 2, 3, 4].map(k => pluk(.1, .34, k % 2 ? stof(0x74644f) : don, { pos: [Math.sin(k * 1.4 - 2.8) * .2, .14, Math.cos(k * 1.4 - 2.8) * .22], naar: [Math.sin(k * 1.4 - 2.8) * .8, .8, Math.cos(k * 1.4 - 2.8) * .8] }))));
  const roze = nat(0xf07aa0); tong(f, 'tong', 'snuit3', [0, .27, 0], [0, 1, 0], 1, .045, roze, { rust: .22 });
  return f.klaar();
}
const ME = { heup: { p: [0, -.03, 0], r: [.2, -.25, 0] }, romp: [.15, 0, 0], hoofd: [-.3, -.15, 0], stapL: [.02, 0, .08, 0, .1], stapR: [-.04, 0, -.12, 0, -.35], armL: [.9, .2, 0], elleboogL: .9, armR: [.8, .3, 0], elleboogR: 1.1, snuit1: NUL };
const mierLoop = q => { const b = loopbenen(q, { pas: .38, til: .1, wip: .05, leun: .5 }); return { ...b, heup: plus(b.heup, { p: [0, -.04, -.12], r: [0, -.1, 0] }), hoofd: [-.5 + .06 * golf(q * 2), -.15, 0], grijpL: { doel: [.3, .13 + .14 * Math.max(0, golf(q)), .46 + .2 * Math.cos(TAU * q)] }, grijpR: { doel: [-.3, .13 + .14 * Math.max(0, golf(q, .5)), .46 - .2 * Math.cos(TAU * q)] }, snuit1: [.05, .55 * golf(q), .3 * golf(q)] }; };
const mierSlag = klap(ME, { ...ME, romp: [-.2, -.4, 0], armR: [2.6, .5, 0], elleboogR: .8, hoofd: [-.5, .1, 0], snuit1: [-.4, 0, 0] }, { ...ME, heup: { p: [0, -.08, .1], r: [.4, 0, 0] }, romp: [.3, .4, 0], armR: [.9, .1, 0], elleboogR: .2, hoofd: [-.4, -.4, 0], stapL: [.02, 0, .22, 0, .1] });
const mierTong = met(klap(ME, { ...ME, romp: [-.25, 0, 0], hoofd: [-.6, 0, 0], snuit1: [-.2, 0, 0] }, { ...ME, heup: { p: [0, -.05, .08], r: [.3, 0, 0] }, romp: [.1, 0, 0], hoofd: [-.62, -.1, 0], snuit1: [-.42, 0, 0], snuit2: [-.2, 0, 0], snuit3: [-.25, 0, 0] }, { ...ME, heup: { p: [0, -.05, -.06], r: [.0, 0, 0] }, romp: [-.2, 0, 0], hoofd: [-.7, -.1, 0], snuit1: [-.35, 0, 0], snuit2: [-.1, 0, 0], snuit3: [-.15, 0, 0] }), q => ({ tong: q < .34 ? .22 : q < .5 ? .22 + .78 * (q - .34) / .16 : Math.max(.22, 1 - (q - .55) * 3) }));

/* ================= j07 Zonnewijzerslang ================= */
function bouwSlang() {
  const f = new Figuur(), huid = nat(0x178a5a), buik = nat(0xbfe08a), g = goud(), gd = goud(0xa87820), roze = nat(ORCHIDEE);
  f.bot('lijf', 'wortel', [0, .14, 0]);
  const n = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9'], len = [.3, .3, .32, .3, .24, .22, .22, .2];
  f.bot('s1', 'lijf', [.2, 0, -.95], { rust: [PI / 2, 0, 0] });      // +Y naar voren, -Z omhoog
  n.slice(1).forEach((b, i) => f.bot(b, n[i], [0, len[i], 0], { rust: i < 4 ? [0, 0, [.95, -1.1, -.95, 1.1][i]] : i === 4 ? [-1.25, 0, 0] : i === 5 ? [-.5, 0, 0] : [.1, 0, 0] }));
  slang(f, n, { stralen: [.03, .1, .15, .17, .175, .17, .15, .14, .14, .13], mat: huid, punt: [0, .16, 0], zijden: 8, stappen: 40 });
  n.slice(1, 5).forEach((b, i) => f.hang(b, doos(.2, .16, .12, i % 2 ? g : roze, { rond: .02, pos: [0, .1, -.14] }), doos(.11, .09, .1, i % 2 ? gd : g, { rond: .02, pos: [0, .1, -.21] })));      // tempeltrapjes op de rug
  n.slice(5, 8).forEach((b, i) => f.hang(b, doos(.22 - .02 * i, .1, .1, buik, { rond: .02, pos: [0, .1, .1] }), doos(.2, .07, .08, buik, { rond: .02, pos: [0, .2, .1] })));
  f.bot('kop', 's9', [0, .2, .02]);
  f.hang('kop', groep({ pos: [0, .06, -.14], rot: [.05, -.2, 0] }, cilinder(.45, .45, .07, goud(0xf5cc58), { rot: [PI / 2, 0, 0], zijden: 28 }), ring(.44, .045, gd, {}), ...Array.from({ length: 12 }, (_, i) => { const a = i * TAU / 12; return doos(.05, .12, .05, i % 3 ? gd : roze, { rond: .012, pos: [Math.sin(a) * .34, Math.cos(a) * .34, .035], rot: [0, 0, -a] }); }), ...[0, 1, 2, 3].map(i => { const a = i * TAU / 4 + TAU / 8; return doos(.14, .14, .06, g, { rond: .02, pos: [Math.sin(a) * .47, Math.cos(a) * .47, 0], rot: [0, 0, -a] }); })));
  f.hang('kop', ei(.21, .17, .27, huid, { pos: [0, .03, .1] }), ei(.18, .08, .22, buik, { pos: [0, -.05, .12] }), langs(kegel(.06, .34, g, { pos: [0, .28, .16], zijden: 8 }), [0, 1, .35]), doos(.24, .05, .12, g, { rond: .02, pos: [0, .15, .1] }));
  f.bot('kaak', 'kop', [0, -.06, .02]); f.hang('kaak', ei(.16, .05, .23, buik, { pos: [0, 0, .1] })); f.hang('kop', ...[1, -1].map(s => tand(.03, .13, { pos: [s * .08, -.1, .28] })));
  for (const s of [1, -1]) kijker(f, 'kop', [s * .15, .09, .2], .085, [s * .4 - .2, .1, 1], { wit: 0xffe27a, spleet: true, pupil: .6, lid: .25, lidkl: 0x177a52, frons: -s * .3 });
  tong(f, 'tong', 'kop', [0, -.04, .34], [0, -.1, 1], .28, .02, nat(0xf0508a));
  return f.klaar();
}
const slangLoop = q => { const w = Math.round(golf(q) * 2) / 2, g = golf(q), o = .5 + .5 * golf(q, .2); return { s1: [-.3 * o, 0, -.4 * g], s2: [.42 * o, 0, .8 * g], s3: [.16 * o, 0, -.85 * g], s4: [-.28 * o, 0, .8 * g], s5: [0, 0, -.35 * g], lijf: { p: [-.14 * g, 0, .1 * golf(q * 2)] }, s6: [.12 * golf(q * 2), 0, 0], s8: [-.1 * golf(q * 2, .1), .0, 0], kop: [.06 * golf(q * 2, .2), .2 * w - .1, .08 * g], tong: q > .5 && q < .8 ? 1 : 0, kaak: NUL }; };
const SL = { s6: NUL, s7: NUL, s8: NUL, kop: [0, -.1, 0], kaak: NUL, lijf: { p: NUL } };
const slangBeet = klap(SL, { s6: [-.35, 0, 0], s7: [-.3, 0, 0], s8: [.1, 0, 0], kop: [-.1, -.1, 0], kaak: [.6, 0, 0], lijf: { p: [0, 0, -.12] } }, { s6: [.55, 0, 0], s7: [.55, 0, 0], s8: [.1, 0, 0], kop: [-.75, -.1, 0], kaak: [.15, 0, 0], lijf: { p: [0, 0, .2] } }, { s6: [.35, 0, 0], s7: [.35, 0, 0], s8: [.05, 0, 0], kop: [-.5, -.1, .15], kaak: [.05, 0, 0], lijf: { p: [0, 0, .1] } });

/* ================= j08 Slokkelk ================= */
function bouwSlokkelk() {
  const f = new Figuur(), groen = nat(0x6ab44a), don = nat(0x3f7a2c), roze = nat(ORCHIDEE), wor = leer(0x7a5a3a, { ruw: .85 }), nectar = mat(0xffc84a, { ruw: .08, spiegel: 1.2, gloei: .15 });
  f.bot('lijf', 'wortel', [0, .3, 0]);
  f.hang('lijf', draai([[.05, 0], [.32, .04], [.46, .25], [.44, .5], [.31, .76], [.3, .9], [.36, 1.02]], mat(0x6ab44a, { ruw: .3, spiegel: .65, dubbel: true }), {}), ring(.38, .085, roze, { pos: [0, 1.02, 0], rot: [PI / 2, 0, 0] }), ring(.4, .03, nat(0xf08ac0), { pos: [0, 1.08, 0], rot: [PI / 2, 0, 0] }),
    ...[[-.6, .3, .09], [-1.2, .5, .07], [-1.5, .2, .08], [-.95, .1, .06], [-1.05, .75, .045], [.5, .15, .07], [-2, .45, .07]].map(([h, y, d]) => ei(d, d * 1.3, .03, stof(0xa8305e), { pos: [Math.sin(h) * (y > .7 ? .31 : .45), y, Math.cos(h) * (y > .7 ? .31 : .45)], rot: [0, h, 0] })),
    ...[0, 1, 2].map(i => { const a = -.75 + i * 2.1; return buis([[.3, .04], [.47, .25], [.46, .5], [.33, .76]].map(([r, y]) => [Math.sin(a) * r, y, Math.cos(a) * r]), .025, don); }));
  f.bot('nectar', 'lijf', [0, .98, 0]); f.hang('nectar', cilinder(.34, .32, .05, nectar, {}), bol(.05, nectar, { pos: [.12, .04, .1] }), bol(.035, nectar, { pos: [-.2, .04, .05] }));
  f.hang('nectar', groep({ pos: [-.08, .12, -.04], rot: [.25, -1.2, -.35] }, capsule(.1, .22, leer(0x7a4a22), { pos: [0, .02, 0] }), doos(.19, .15, .36, leer(0x7a4a22), { rond: .06, pos: [0, .22, .09] }), doos(.2, .05, .38, leer(0x3a2a1c), { rond: .02, pos: [0, .3, .09] })));      // de laars van de vorige gast, zool omhoog
  f.bot('deksel', 'lijf', [0, 1.06, -.36], { rust: [-.55, 0, 0] });
  f.hang('deksel', ei(.38, .07, .42, groen, { pos: [0, .02, .38] }), ei(.28, .05, .32, roze, { pos: [0, -.02, .38] }), stok([0, 0, 0], [0, .06, .7], .035, don), hoorn([[0, .06, .7], [0, .16, .82], [0, .26, .78]], [.035, .03, .04], don));
  for (const s of [1, -1]) kijker(f, 'lijf', [s * .17 - .06, .56, .36], .125, [s * .2 - .25, .1, 1], { pupil: .5, lid: .35, lidkl: 0x3f7a2c });
  f.hang('lijf', buis([[-.24, .36, .38], [-.12, .3, .43], [.04, .31, .43], [.14, .37, .41]], .028, mat(0x2a4a1c)));
  [['VL', .26, .24], ['VR', -.26, .24], ['AL', .26, -.24], ['AR', -.26, -.24]].forEach(([n, x, z]) => poot(f, n, 'lijf', [x * .7, .08, z * .7], [x * 1.5, .05, z * 1.5], { boven: .22, onder: .27, knik: [x * 3, .8, z * 2], richting: 1, dik: [.07, .055, .06], mat: wor, teen: groep({}, ei(.09, .05, .1, wor), stok([0, 0, 0], [Math.sign(x) * .1, -.02, Math.sign(z) * .1], .03, wor)) }));
  spuit(f, 'plons', 'lijf', [0, 1.0, .2], [-.1, .75, .85], [nectar], { n: 5, r: .07, boog: .12, spreid: .16, rij: .3 });
  return f.klaar();
}
const SK = { lijf: { p: NUL, r: NUL }, deksel: NUL, nectar: NUL };
const slokLoop = q => ({ ...draf(q, { pas: .24, til: .1 }), lijf: { p: [0, .02 * golf(q * 2), 0], r: [.05 * golf(q * 2), 0, .1 * golf(q)] }, deksel: [-.25 - .3 * golf(q * 2, .1), 0, 0], nectar: [-.08 * golf(q * 2), 0, -.12 * golf(q)] });
const slokSlag = met(klap(SK, { lijf: { p: [0, -.08, -.12], r: [-.3, 0, 0] }, deksel: [-.9, 0, 0], nectar: [.2, 0, 0] }, { lijf: { p: [0, -.05, .24], r: [.85, 0, 0] }, deksel: [-1.0, 0, 0], nectar: [-.3, 0, 0], stapVL: [0, 0, .12], stapVR: [0, 0, .12] }, { lijf: { p: [0, 0, .05], r: [-.15, 0, 0] }, deksel: [.5, 0, 0], nectar: [.1, 0, 0] }), q => ({ plons: klem((q - .42) / .5, 0, 1) }));

/* ================= j09 Tempelpop ================= */
function bouwTempelpop() {
  const f = new Figuur(), st = steenm(0x9aa290), sd = steenm(0x6e7868), sl = steenm(0xb4bca8), g = goud(), oogl = lichtgevend(0xffd24a, 1.2), hol = mat(0x3a4038, { ruw: 1 });
  f.bot('voet', 'wortel', [0, 0, 0]); f.bot('lijf', 'voet', [0, .16, 0]); f.bot('kop', 'lijf', [0, .62, 0]);
  f.hang('voet', doos(.86, .16, .72, sd, { rond: .03, pos: [0, .08, 0] }), ...[-.2, .2].map(x => doos(.3, .13, .24, st, { rond: .05, pos: [x, .17, .28] })));
  f.hang('lijf', doos(.68, .32, .54, st, { rond: .06, pos: [0, .16, 0] }), doos(.76, .3, .6, st, { rond: .06, pos: [0, .44, 0] }), doos(.72, .07, .58, g, { rond: .02, pos: [0, .3, 0] }), ...[-.24, -.08, .08, .24].map(x => doos(.09, .05, .05, sd, { rond: .01, pos: [x, .3, .29] })));
  const zz = .37;
  f.hang('kop', doos(.92, .66, .7, st, { rond: .07, pos: [0, .3, 0] }), doos(.98, .14, .76, sl, { rond: .04, pos: [0, .58, 0] }), doos(.7, .1, .56, sd, { rond: .03, pos: [0, .68, 0] }), doos(.2, .17, .14, sl, { rond: .04, pos: [0, .3, .38] }),
    doos(.68, .19, .06, hol, { rond: .06, pos: [0, .11, zz - .015] }), ...[-.24, -.12, 0, .12, .24].map((x, i) => doos(.095, i % 2 ? .13 : .15, .05, sl, { rond: .015, pos: [x, .11, zz + .015] })),
    ...[1, -1].flatMap(s => [doos(.25, .2, .06, hol, { rond: .03, pos: [s * .24, .4, zz - .015] }), ei(.085, .075, .05, oogl, { pos: [s * .24 - .03, .4, zz + .015], schaduw: false }), doos(.12, .36, .3, sd, { rond: .03, pos: [s * .49, .3, 0] }), doos(.08, .14, .2, g, { rond: .02, pos: [s * .55, .2, 0] })]),
    mosplak(.62, .5, { pos: [0, .7, 0], n: 9 }), graspol(.26, { pos: [.12, .76, -.05] }), orchidee(.1, { pos: [-.2, .82, .16], rot: [-.5, -.3, 0] }), klimop([[-.42, .66, .3], [-.5, .4, .3], [-.47, .1, .28]], { n: 6 }));
  for (const [z, s] of ZIJ) { f.bot('arm' + z, 'lijf', [s * .42, .48, .04], { soort: 'schouder', zijde: s }); f.bot('elleboog' + z, 'arm' + z, [0, -.24, 0], { soort: 'scharnier', richting: -1 }); f.hang('arm' + z, doos(.18, .32, .2, sd, { rond: .05, pos: [0, -.1, 0] })); f.hang('elleboog' + z, doos(.17, .26, .18, st, { rond: .05, pos: [0, -.1, 0] }), doos(.22, .2, .24, sl, { rond: .05, pos: [0, -.27, 0] }), ...[-.07, 0, .07].map(x => doos(.012, .1, .25, sd, { rond: .004, pos: [x, -.33, 0] }))); }
  for (const s of [-1, 1]) { const a = gloed(0xffd24a, .5, .5, { kern: .1 }); a.position.set(s * .24, .4, .45); f.hang('kop', a); }
  spuit(f, 'gruis', 'wortel', [-.1, .5, .75], [-.4, .1, 1.1], [st, sd], { n: 6, r: .07, boog: .25, spreid: .3, rij: .2, draai: true });
  return f.klaar();
}
const TP = { voet: { p: NUL, r: NUL }, kop: [0, -.15, 0], armL: [.45, .05, .95], armR: [.45, .05, .95], elleboogL: 1.2, elleboogR: 1.2, lijf: { p: NUL, r: NUL } };
const popLoop = q => { const k = golf(q); return { ...TP, voet: { p: [.05 * k, .05 * Math.abs(k), .09 * Math.cos(TAU * q * 2) * .5], r: [0, .3 * Math.cos(TAU * q), -.13 * k] }, kop: [.0, -.15 - .3 * Math.cos(TAU * q), .06 * k], lijf: { p: NUL, r: [.02 * golf(q * 2), 0, .03 * k] } }; };
const popSlag = met(klap(TP, { ...TP, voet: { p: [0, 0, -.05], r: [-.14, 0, 0] }, armL: [1.2, 1.25, 0], armR: [1.2, 1.25, 0], elleboogL: .3, elleboogR: .3, kop: [-.15, -.1, 0] }, { ...TP, voet: { p: [0, .02, .1], r: [.16, 0, 0] }, armL: [1.45, .0, .55], armR: [1.45, .0, .55], elleboogL: .25, elleboogR: .25, kop: [.12, -.15, 0] }), q => ({ gruis: klem((q - .46) / .45, 0, 1) }));

/* ================= j10 Vlekkenspurter ================= */
function bouwKat() {
  const f = new Figuur(), vacht = stof(0xeaa844), licht2 = stof(0xfff0d0), zw = stof(0x2f2a26), roze = stof(0xe88aa0);
  f.bot('lijf', 'wortel', [0, .52, 0]); f.bot('kop', 'lijf', [0, .16, .46]);
  f.hang('lijf', capsule(.23, .5, vacht, { rot: [PI / 2, 0, 0] }), ei(.27, .27, .28, vacht, { pos: [0, .02, .26] }), ei(.25, .26, .28, vacht, { pos: [0, .02, -.3] }), ei(.19, .13, .42, licht2, { pos: [0, -.13, 0] }));
  for (const [x, y, z, d] of [[-.24, .1, .02, .085], [-.26, .05, .28, .08], [-.2, .18, -.2, .085], [-.25, -.02, -.36, .08], [-.12, .25, .1, .07], [-.24, -.05, -.1, .065], [.06, .27, -.1, .07], [-.05, .27, -.34, .07], [.12, .25, .22, .07]]) { const b = Math.atan2(x, .1 + y * 0), n = [x, y, 0]; const g = groep({}, ring(d * .72, d * .3, zw, { boog: 4.6 }), ei(d * .3, d * .3, .02, stof(0xb8702a), {})); kijkt(f, 'lijf', g, [x * 1.02, y * 1.02, z], [x, y, 0]); }
  const r = [.3, .27, .27], c = [0, .08, .06];
  f.hang('kop', ei(...r, vacht, { pos: c }), ei(.16, .11, .13, licht2, { pos: [0, 0, .29] }), ei(.05, .035, .03, mat(0x8a3a50, { ruw: .4 }), { pos: [0, .06, .41] }), tand(.028, .09, { pos: [.07, -.06, .36] }), tand(.028, .09, { pos: [-.07, -.06, .36] }), ...[[-.4, .85], [.1, 1.0], [-1.2, .3], [-1.5, -.1], [.5, .8]].map(([h, v]) => bol(.04, zw, { pos: opE(c, r, h, v, .96) })));
  for (const s of [1, -1]) { f.hang('kop', groep({ pos: [s * .2, .32, 0], rot: [0, s * .3 - .2, -s * .2] }, bol(.115, vacht, { schaal: [1, 1, .5] }), bol(.07, roze, { pos: [0, 0, .035], schaal: [1, 1, .5] }))); kijker(f, 'kop', opE(c, r, s * .5, .22, .92), .115, [s * .3 - .2, .05, 1], { wit: 0xd8f07a, spleet: true, pupil: .66 }); }
  for (let i = 0; i < 7; i++) { const a = -2.3 + i * .76; f.hang('lijf', orchidee(.12, { kleur: i % 2 ? ORCHIDEE : 0xf08ac0, pos: [Math.sin(a) * .29, .07 + Math.cos(a) * .27, .37], rot: [0, 0, -a] }).rotateX(-.25)); }
  vier(f, { x: .17, zv: .28, za: -.3, y: -.12, boven: .19, onder: .2, dik: [.095, .075, .125], mat: vacht, matTeen: licht2, dij: .15, schouder: .11 });
  const b = staart(f, 'staart', 'lijf', [0, .12, -.52], { n: 6, lengte: .15, stralen: [.07, .07, .07, .07, .07, .08, .03], mat: vacht, rust: [-1.2, 0, 0], krul: [.12, 0], sleep: .1, wind: .22, windZ: 1.2 });
  b.forEach((n, i) => { if (i) f.hang(n, cilinder(.079, .079, .055, zw, { zijden: 14 })); }); f.hang(b[5], bol(.085, zw, { pos: [0, .14, 0] }));
  return f.klaar();
}
const KT = { lijf: { p: [0, -.06, 0], r: [.06, 0, 0] }, kop: [-.05, -.3, 0] };
const katLoop = q => { const g = galop(q, { pas: .62, til: .16, hoog: .13, kantel: .24, steun: .32 }); return { ...g, lijf: { p: [0, g.lijf.p[1] - .06, 0], r: g.lijf.r }, kop: [g.kop[0], -.25, 0] }; };
const katSlag = klap(KT, { lijf: { p: [0, -.16, -.2], r: [.12, 0, 0] }, kop: [.1, -.3, 0] }, { lijf: { p: [0, .16, .22], r: [-.7, 0, 0] }, kop: [.6, -.2, 0], stapVL: [0, .62, .5], stapVR: [0, .5, .56], stapAL: [0, 0, .04], stapAR: [0, 0, .04] }, { lijf: { p: [0, .02, .16], r: [-.2, 0, 0] }, kop: [.25, -.25, 0], stapVL: [0, .1, .35], stapVR: [0, 0, .35] });

/* ================= j11 Basiliskjockey ================= */
function bouwJockey() {
  const f = new Figuur(), hag = nat(0x178a5a), hb = nat(0xc8e8a0), hd = nat(0x177a52), kam = nat(ORCHIDEE);
  f.bot('lijf', 'wortel', [0, .62, 0], { rust: [-.5, 0, 0] }); f.bot('kop', 'lijf', [0, .42, .26], { rust: [.5, -.2, 0] });
  f.hang('lijf', capsule(.2, .42, hag, { rot: [PI / 2 - .75, 0, 0], pos: [0, .08, 0] }), ei(.16, .3, .14, hb, { pos: [0, .1, .13], rot: [.7, 0, 0] }), ei(.2, .19, .24, hag, { pos: [0, -.08, -.16] }), stok([0, .28, .16], [0, .44, .27], .13, hag));
  f.hang('kop', ei(.17, .15, .25, hag, { pos: [0, .05, .1] }), ei(.14, .06, .2, hb, { pos: [0, -.04, .13] }), pers([[0, -.05], [.06, .1], [.2, .26], [.34, .3], [.44, .18], [.4, 0]], .06, kam, { rot: [0, PI / 2, 0], pos: [0, .13, .12] }), lijnE([0, .03, .1], [.17, .13, .25], [[-1.2, -.1], [-.5, -.25], [0, -.2], [.5, -.25], [1.2, -.1]], .016, mat(0x123c2c), 1.03));
  for (const s of [1, -1]) kijker(f, 'kop', [s * .13, .12, .17], .085, [s * .5 - .2, .1, 1], { wit: 0xffe27a, pupil: .5 });
  f.bot('zeil', 'lijf', [0, .2, -.22]); f.hang('zeil', pers([[-.34, -.16], [-.26, .1], [-.1, .16], [.02, .05], [.05, -.1]], .05, kam, { rot: [0, -PI / 2, 0], pos: [0, -.06, -.06] }));
  for (const [z, s] of ZIJ) {
    f.bot('klauw' + z, 'lijf', [s * .18, .22, .16], { soort: 'schouder', zijde: s }); f.hang('klauw' + z, capsule(.05, .24, hag, { pos: [0, -.12, 0] }), ...[-.6, 0, .6].map(h => stok([0, -.26, 0], [Math.sin(h) * .12, -.36, .04], .028, hd)));
    poot(f, z, 'lijf', [s * .15, -.12, -.14], [s * .17, .05, 0], { boven: .3, onder: .32, knik: [s * .3, 0, 1], dik: [.1, .055, .06], mat: hag, dij: .13, teen: groep({}, ...[-.5, 0, .5].map(h => stok([0, 0, -.04], [Math.sin(h) * .2, -.02, Math.cos(h) * .22], .035, hd))) });
  }
  const st = staart(f, 'staart', 'lijf', [0, -.12, -.34], { n: 5, lengte: .19, stralen: [.13, .1, .08, .06, .04, .015], mat: hag, rust: [-1.35, 0, 0], krul: [.12, 0], sleep: .06, wind: .2, windZ: 1.5 }); st.slice(1, 4).forEach((n, i) => f.hang(n, ring(.095 - .02 * i, .022, hd, { rot: [PI / 2, 0, 0] })));
  // jockey
  const K = { huid: nat(0x6fcf4a), buik: nat(CREME), iris: 0xf07a2a }; f.bot('ruiter', 'lijf', [0, .42, -.18], { rust: [.55, 0, 0] }); f.bot('rkop', 'ruiter', [0, .3, .02]);
  f.hang('ruiter', ei(.17, .2, .16, stof(ORCHIDEE, { ruw: .7 }), { pos: [0, .14, 0] }), ei(.1, .1, .05, stof(CREME), { pos: [0, .17, .13] }));
  kikkerkop(f, 'rkop', .23, K, { blik: [-.25, .05, 1] });
  f.hang('rkop', bolkap(.24, stof(ORCHIDEE, { dubbel: true, ruw: .7 }), { hoek: 1.35, pos: [0, .22, -.02], schaal: [1, .85, 1] }), ei(.17, .025, .17, stof(CREME), { pos: [0, .26, .25] }), bol(.045, goud(), { pos: [0, .43, -.02] }), ...[0, PI / 2].map(a => ring(.243, .016, stof(CREME), { boog: PI, rot: [0, a, 0], pos: [0, .22, -.02], schaal: [1, .85, 1] })));
  for (const [z, s] of ZIJ) { f.hang('ruiter', stok([s * .12, .04, .02], [s * .25, .02, .16], .06, stof(CREME)), stok([s * .25, .02, .16], [s * .24, -.16, .1], .05, leer(0x5a3a22)), doos(.09, .07, .16, leer(0x5a3a22), { rond: .03, pos: [s * .24, -.19, .14] })); }
  f.hang('ruiter', stok([.15, .2, .02], [.13, .1, .25], .045, K.huid));
  f.bot('zweep', 'ruiter', [-.17, .22, .02], { soort: 'schouder', zijde: -1 }); f.hang('zweep', stok([0, 0, 0], [0, -.22, 0], .045, K.huid), bol(.06, K.huid, { pos: [0, -.24, 0] }), hoorn([[0, -.24, -.1], [0, -.24, .2], [0, -.2, .5], [0, -.1, .72]], [.03, .028, .024, .02], stof(0xd8c06a)), ei(.045, .05, .12, leer(0x7a4a22), { pos: [0, -.1, .7], rot: [-.4, 0, 0] }));
  const wat = mat(0x8fe0f0, { ruw: .1, spiegel: 1 }), wit = mat(0xf0fcff, { ruw: .2 }), dr = Array.from({ length: 6 }, (_, i) => { const b = bol(.09, i % 2 ? wit : wat, { schaduw: false }); f.hang('wortel', b); return b; });
  f.regelaar('spat', 0, w => dr.forEach((b, i) => { const u = ((w * 2 + i / 6) % 1 + 1) % 1; b.visible = w >= 0; b.position.set((i % 2 ? .22 : -.24) * (1 + .5 * u), .05 + 1.1 * u * (1 - u) * (.8 + .1 * i), -.15 - .7 * u); b.scale.setScalar(1.1 - .8 * u); }));
  return f.klaar();
}
const JK = { lijf: { p: [0, -.05, 0], r: [.05, 0, 0] }, kop: [0, -.2, 0], klauwL: [.7, .5, 0], klauwR: [.7, .5, 0], zweep: [.6, .3, 0], ruiter: { p: NUL, r: NUL }, rkop: [0, -.2, 0], spat: -1, stapL: [0, 0, .12], stapR: [0, 0, -.1] };
const jockLoop = q => ({ stapL: stap(q, { pas: .56, til: .34, steun: .4 }), stapR: stap(q + .5, { pas: .56, til: .34, steun: .4 }), lijf: { p: [0, .05 * golf(q * 2), 0], r: [.05 * golf(q * 2, .2), .1 * golf(q), .16 * golf(q)] }, kop: [.1 * golf(q * 2), -.2, -.12 * golf(q)], klauwL: [.6 + .7 * golf(q), 1.1, 0], klauwR: [.6 + .7 * golf(q, .5), 1.1, 0], ruiter: { p: [0, .06 + .07 * golf(q * 2, .35), 0], r: [.14 * golf(q * 2, .3), 0, -.1 * golf(q)] }, rkop: [.14 * golf(q * 2, .5), -.2, 0], zweep: [1.5 + .4 * golf(q * 2), .5, 0], spat: q });
const jockSlag = klap(JK, { ...JK, lijf: { p: [0, 0, -.08], r: [-.15, 0, 0] }, zweep: [3.0, .4, 0], ruiter: { p: NUL, r: [-.2, -.4, 0] } }, { ...JK, lijf: { p: [0, -.1, .12], r: [.25, 0, 0] }, zweep: [.5, .1, 0], ruiter: { p: [0, .02, .04], r: [.35, .3, 0] }, klauwL: [1.4, .6, 0], klauwR: [1.2, .6, 0] });


/* ================= j12 Gordelbol ================= */
function bouwGordel() {
  const f = new Figuur(), g = goud(), br = leer(0x8a5f3c, { ruw: .5 }), huid = stof(0xc8a888), huidd = stof(0x9a7a5c), sm = nat(SMARAGD);
  f.bot('dier', 'wortel', [0, 0, 0]); f.bot('lijf', 'dier', [0, .52, 0]); f.bot('kop', 'lijf', [0, .02, .6]); f.bot('bal', 'wortel', [0, .5, 0]);
  f.hang('lijf', ei(.36, .3, .6, huid, { pos: [0, -.06, 0] }));
  for (let i = 0; i < 9; i++) { const z = -.54 + i * .125, R = .18 + .27 * Math.sqrt(Math.max(0, 1 - (z / .66) ** 2)); f.hang('lijf', ei(R * .98, R * .9 + (i % 2 ? .02 : 0), .085, i % 3 === 1 ? g : i % 3 === 2 ? br : leer(0xb88850, { ruw: .5 }), { pos: [0, .02, z], rot: [-.12, 0, 0] })); if (i % 2 === 0 && i > 1 && i < 8) for (const a of [-1.9, -1.35, -.8, -.25, .4]) f.hang('lijf', bol(.032, g, { pos: [Math.sin(a) * R * .99, .02 + Math.cos(a) * R * .92, z + .02], schaduw: false })); }
  f.hang('kop', ei(.2, .2, .24, huid, { pos: [0, .05, .02] }), langs(kegel(.12, .34, huid, { pos: [0, -.02, .26] }), [0, -.22, 1]), bol(.045, mat(0x5a2a30, { ruw: .4 }), { pos: [0, -.06, .42] }), ei(.15, .08, .16, g, { pos: [0, .16, .0] }), doos(.06, .05, .2, sm, { rond: .02, pos: [0, .235, .02] }));
  for (const [z, s] of ZIJ) { f.hang('kop', groep({ pos: [s * .14, .3, .0], rot: [0, 0, -s * .35], schaal: 1.35 }, ei(.07, .17, .045, huidd), ei(.04, .11, .03, stof(0xe8a8a0), { pos: [0, 0, .03] }))); kijker(f, 'kop', [s * .15, .09, .17], .095, [s * .5 - .2, .1, 1], { pupil: .62 }); }
  vier(f, { x: .24, zv: .28, za: -.3, y: -.2, boven: .16, onder: .18, dik: [.1, .08, .1], mat: huidd, matTeen: huidd });
  for (const n of ['VL', 'VR', 'AL', 'AR']) f.hang('teen' + n, ...[-.045, .045].map(x => tand(.03, .1, { pos: [x, 0, .11], naar: [0, -.2, 1] })));
  const st = staart(f, 'staart', 'lijf', [0, -.05, -.55], { n: 5, lengte: .15, stralen: [.13, .11, .085, .06, .04, .015], mat: huidd, rust: [-1.75, 0, 0], krul: [.12, 0], sleep: .06, wind: .16 }); st.forEach((n, i) => f.hang(n, ring(.125 - .022 * i, .026, i % 2 ? br : g, { rot: [PI / 2, 0, 0], pos: [0, .05, 0] })));
  const R = .47; f.hang('bal', bol(R, br), ...[-.3, -.15, 0, .15, .3].map((x, i) => ring(Math.sqrt(R * R - x * x) * .985, .05, i % 2 ? leer(0xb88850, { ruw: .5 }) : g, { rot: [0, PI / 2, 0], pos: [x, 0, 0] })), ...[0, 1, 2, 3].map(i => ring(R * 1.03, .022, leer(0x5a3a22), { rot: [i * PI / 4, PI / 2, PI / 2].map((v, k) => k === 1 ? 0 : k === 0 ? i * PI / 4 : 0) })));      // opgerold: banden rond de rolas
  for (const s of [1, -1]) f.hang('bal', cilinder(.2, .3, .08, huidd, { rot: [0, 0, -PI / 2 * s], pos: [s * .4, 0, 0] }), zonneschijf(.23, g, sm, { pos: [s * .45, 0, 0], rot: [0, s * PI / 2, 0] }));
  const slierten = []; f.wortel.children.forEach(x => { if (x.isMesh) slierten.push(x); });
  f.regelaar('rol', 0, w => { f.g.bal.visible = w > .5; f.g.dier.visible = w <= .5; for (const x of slierten) x.visible = w <= .5; });
  return f.klaar();
}
const GB = { lijf: { p: NUL, r: NUL }, kop: [0, -.3, 0], bal: { p: NUL, r: NUL } };
const gordelLoop = q => ({ ...draf(q * 2, { pas: .2, til: .1 }), lijf: { p: [0, .03 * Math.abs(golf(q * 2)), 0], r: [.04 * golf(q * 4), 0, .1 * golf(q * 2)] }, kop: [-.2 + .1 * golf(q * 2, .2), -.3 + .15 * golf(q), 0], bal: { p: NUL, r: NUL } });
const gordelSlag = totRust(q => { const u = klem((q - .2) / .5, 0, 1), rol = q > .2 && q < .8 ? 1 : 0, z = q < .3 ? -.15 * q / .3 : q < .5 ? -.15 + .75 * aan((q - .3) / .2) : .6 - .6 * uit(klem((q - .5) / .32, 0, 1)); return { ...GB, rol, lijf: { p: [0, -.12 * klem(q / .2, 0, 1) * (q < .5 ? 1 : 1 - klem((q - .8) / .2, 0, 1)), 0], r: [.3 * klem(q / .2, 0, 1) * (q < .5 ? 1 : 1 - klem((q - .8) / .2, 0, 1)), 0, 0] }, bal: { p: [0, q > .5 ? .22 * Math.sin(PI * klem((q - .5) / .3, 0, 1)) : 0, z], r: [z * 5.5 + (q < .4 ? -1.2 * u : 0), 0, 0] } }; }, 8, .5);

/* ================= j13 Kokoskraker ================= */
function bouwKokos() {
  const f = new Figuur(), sch = leer(0x7a3f56, { ruw: .4 }), sd = leer(0x552a3e, { ruw: .45 }), buik = leer(0xd8a08a, { ruw: .55 }), kok = stof(0xa8703a), kd = stof(0x7a4c24), wit = stof(0xfff8ea), g = goud();
  f.bot('lijf', 'wortel', [0, .48, 0]);
  const C = [0, .04, -.02], R = [.56, .36, .46];
  f.hang('lijf', ei(...R, sch, { pos: C }), ei(.5, .26, .42, buik, { pos: [0, -.08, .05] }), ...[[-.9, .35], [-1.4, .1], [-1.9, .3], [-1.2, .65], [.9, .4]].map(([h, v]) => bol(.06, sd, { pos: opE(C, R, h, v, .98) })), lijnE([0, -.03, .02], [.5, .3, .46], [[-.55, -.12], [-.25, -.25], [0, -.2], [.25, -.25], [.55, -.12]], .025, mat(0x3a1420), 1.03));
  f.bot('helm', 'lijf', [0, .3, -.05], { rust: [-.1, 0, .08] });
  f.hang('helm', bolkap(.4, stof(0xa8703a, { dubbel: true }), { hoek: 1.5, schaal: [1.05, 1.0, 1] }), ring(.4, .05, wit, { rot: [PI / 2, 0, 0], pos: [0, .03, 0], schaal: [1.05, 1, 1] }), ...Array.from({ length: 13 }, (_, i) => { const a = i * 2.4, v = .35 + (i % 4) * .28; return pluk(.05, .17, kd, { pos: opE([0, 0, 0], [.42, .4, .4], a, v, 1.0), naar: [Math.sin(a) * .5, -.7, Math.cos(a) * .5], plat: .4 }); }), ...[[-.1, .1], [.1, .1], [0, -.08]].map(([x, z]) => bol(.045, mat(0x3a2414), { pos: [x, .385, z] })), graspol(.2, { pos: [.12, .36, -.12] }));
  for (const s of [1, -1]) { f.hang('lijf', stok([s * .19, .15, .34], [s * .2, .36, .45], .065, sch)); kijker(f, 'lijf', [s * .2, .4, .46], .135, [s * .25 - .25, .05, 1], { pupil: .5, lid: .4, lidkl: 0x552a3e, frons: -s * .3 }); }
  [.22, -.05, -.3].forEach((z, i) => { for (const [n, s] of ZIJ) poot(f, n + (i + 1), 'lijf', [s * .42, -.05, z], [s * (.86 - .05 * i), .04, [.4, -.1, -.6][i]], { boven: .36, onder: .46, knik: [s * .5, 1, 0], richting: 1, dik: [.1, .075, .045], mat: sch, matOnder: sd }); });
  f.hang('knieR1', bolkap(.14, kok, { hoek: 1.7, rot: [-.7, 0, 0], pos: [0, 0, -.0] }), ring(.135, .025, wit, { rot: [PI / 2 - .7, 0, 0] }));
  for (const [z, s] of ZIJ) {
    f.bot('arm' + z, 'lijf', [s * .44, -.1, .26], { rust: [0, s * .35, 0] }); f.bot('schaar' + z, 'arm' + z, [s * .08, .02, .36], { rust: [0, -s * .45, 0] }); f.bot('duim' + z, 'schaar' + z, [-s * .1, .06, .24]);
    const b = z === 'R' ? 1.15 : 1; f.hang('arm' + z, stok([0, 0, 0], [s * .08, .02, .34], .11, sch), bol(.13, sd, { pos: [s * .08, .02, .34] }));
    f.hang('schaar' + z, ei(.21 * b, .2 * b, .26 * b, sch, { pos: [0, 0, .16] }), hoorn([[s * .1, -.02, .3], [s * .16, -.02, .5], [s * .02, .0, .68]].map(p => p.map(x => x * b)), [.13 * b, .1 * b, .03], sch), ring(.19 * b, .035, g, { pos: [0, 0, .04] }), cilinder(.06, .06, .09, g, { pos: [0, .2 * b, .16], zijden: 6 }), stok([-.1, .25 * b, .16], [.1, .25 * b, .16], .025, g), ...[.42, .52].map(t => bol(.035, wit, { pos: [s * .08 * b, 0, t * b] })));
    f.hang('duim' + z, hoorn([[0, 0, 0], [-s * .09, .02, .2], [s * .02, .0, .4]].map(p => p.map(x => x * b)), [.11 * b, .085 * b, .025], sd), bol(.035, wit, { pos: [s * .0, 0, .2 * b] }));
  }
  return f.klaar();
}
const KOK = { lijf: { p: NUL, r: [0, -.25, 0] }, armL: [0, .1, 0], armR: [0, .1, 0], duimL: [0, -.35, 0], duimR: [0, .35, 0], helm: NUL, schaarR: NUL, schaarL: NUL };
const kokosLoop = q => ({ ...KOK, ...veelpoot(q, 3, { pas: .3, til: .24 }), lijf: { p: [0, .05 * golf(q * 2), 0], r: [.05 * golf(q * 2, .2), -.25, .11 * golf(q)] }, helm: [.07 * golf(q * 2, .3), 0, -.1 * golf(q)], armL: [-.2 - .2 * golf(q), .1, 0], armR: [-.2 + .2 * golf(q), .1, 0], duimL: [0, -.35 - .25 * golf(q * 2), 0], duimR: [0, .35 + .25 * golf(q * 2, .5), 0] });
const kokosSlag = klap(KOK, { ...KOK, lijf: { p: [0, .05, -.15], r: [-.2, -.6, 0] }, armR: [-.55, -.5, 0], duimR: [0, .95, 0], armL: [-.2, .3, 0] }, { ...KOK, lijf: { p: [0, -.02, .18], r: [.12, .05, 0] }, armR: [.05, .3, 0], duimR: [0, -.12, 0], armL: [.1, .0, 0], helm: [.2, 0, 0] }, { ...KOK, lijf: { p: [0, -.02, .1], r: [.08, 0, .06] }, armR: [-.05, .35, 0], duimR: [0, -.12, 0], helm: [.05, 0, 0] });

/* ================= j14 Orakelmasker ================= */
function bouwMasker() {
  const f = new Figuur(), g = goud(0xf0c048), gd = goud(0xb07c22), hol = mat(0x5a1a48, { ruw: 1 }), roze = lichtgevend(0xff7ac8, 1.1), sm = nat(SMARAGD), wit = stof(0xfff4dc);
  f.bot('lijf', 'wortel', [0, .86, 0]);
  const kl = [SMARAGD, ORCHIDEE, 0x2a8ad0, 0xf0a020, 0xd8402a].map(k => stof(k, { ruw: .6 }));
  for (let i = 0; i < 13; i++) { const a = (i - 6) * .36, L = .46 - .012 * Math.abs(i - 6) * 1.5; f.hang('lijf', groep({ rot: [0, 0, -a] }, pers([[-.05, 0], [-.115, L * .7, -.12, L * .3], [0, L], [.115, L * .7], [.05, 0, .12, L * .3]], .07, kl[i % 5], { pos: [0, .42, 0] }), ei(.05, .09, .06, i % 2 ? wit : kl[(i + 2) % 5], { pos: [0, .42 + L * .68, 0] }), stok([0, .42, 0], [0, .42 + L * .6, 0], .018, wit))); }
  for (const [d, blij] of [[1, true], [-1, false]]) {
    const k = groep({ rot: [0, d > 0 ? 0 : PI, 0] });
    k.add(ei(.43, .56, .14, g, { pos: [0, 0, .04] }), doos(.6, .12, .2, gd, { rond: .03, pos: [0, .4, .08] }), doos(.42, .1, .22, g, { rond: .03, pos: [0, .5, .06] }), zonneschijf(.11, g, sm, { pos: [0, .42, .2] }), doos(.13, .27, .14, g, { rond: .05, pos: [0, .02, .2] }), doos(.2, .08, .14, gd, { rond: .03, pos: [0, -.1, .2] }));
    for (const s of [1, -1]) k.add(ei(.13, blij ? .1 : .085, .05, hol, { pos: [s * .2, .12, .15] }), ei(.06, .055, .04, roze, { pos: [s * .19, .115, .185], schaduw: false }), doos(.27, .06, .07, gd, { rond: .02, pos: [s * .2, blij ? .27 : .24, .17], rot: [0, 0, s * (blij ? -.25 : .42)] }), ei(.08, .055, .04, blij ? stof(ORCHIDEE) : sm, { pos: [s * .29, -.08, .13] }), doos(.09, .26, .12, sm, { rond: .03, pos: [s * .43, .02, .02] }), bol(.07, g, { pos: [s * .44, -.17, .02] }));
    const mond = [[-.2, 0], [-.1, -.09], [0, -.12], [.1, -.09], [.2, 0]].map(([x, y]) => [x, (blij ? y : -y - .13) - .24, .165]); k.add(buis(mond, .062, hol), ...[-.12, -.04, .04, .12].map(x => doos(.065, .06, .05, wit, { rond: .012, pos: [x, -.24 + (blij ? -.085 + x * x * 2.2 : -.04 - x * x * 2.2), .215] })));
    f.hang('lijf', k);
  }
  const a = gloed(0xff7ac8, 2.1, .5, { kern: .01 }); a.position.set(...NAAR_CAMERA.map((v, i) => -v * 1.3 + (i === 1 ? .86 : 0))); f.hang('wortel', a);
  return f.klaar();
}
const maskerLoop = q => { const h = [0, .2, 0, -.5, PI, PI + .2, PI, PI - .5]; return { lijf: { p: [0, .06 * golf(q), 0], r: [.05 * golf(q, .2), h[Math.floor(q * 8 + 1e-6) % 8] - .3, .05 * golf(q)] } }; };

/* ================= vliegende vogel: j15 Toekanbode ================= */
function bouwToekan() {
  const f = new Figuur(), zw = stof(0x33364a, { ruw: .6 }), zd = stof(0x20222e), wit = stof(0xfff0c0), geel = stof(0xffd25a), or = mat(0xf07a2a, { ruw: .3, spiegel: .5 }), g = goud(), tasm = leer(0x9a6234);
  f.bot('lijf', 'wortel', [0, .5, -.1], { rust: [.18, 0, 0] }); f.bot('kop', 'lijf', [0, .2, .36], { rust: [-.05, -.25, 0] });
  f.hang('lijf', ei(.26, .25, .42, zw), ei(.2, .19, .26, geel, { pos: [0, -.01, .24] }), stok([0, .06, .2], [0, .2, .36], .17, zw), ei(.13, .1, .13, stof(0xd8402a), { pos: [0, -.1, -.34] }));
  f.hang('kop', bol(.23, zw), ei(.19, .19, .16, wit, { pos: [0, -.04, .1] })); f.bot('snavel', 'kop', [0, .02, .14]); f.bot('onderbek', 'snavel', [0, -.08, .02]);
  f.hang('snavel', hoorn([[0, .0, 0], [0, .06, .3], [0, .02, .62], [0, -.17, .84]], [.19, .18, .13, .03], or, { plat: [1, .72] }), hoorn([[0, .11, .04], [0, .18, .3], [0, .13, .6]], [.05, .06, .03], geel), ei(.1, .1, .08, zd, { pos: [0, -.15, .8] }), ring(.17, .035, zd, { pos: [0, .0, .03], schaal: [.78, 1.05, 1] }),
    ...[[.2, 0], [.36, 1], [.52, 2]].flatMap(([z, i]) => [-1, 1].map(s => i === 1 ? zonneschijf(.075, zd, geel, { pos: [s * .14, .045, z], rot: [0, s * PI / 2, 0], n: 6 }) : doos(.03, .1, .035, zd, { rond: .008, pos: [s * (.135 - .02 * i), .05, z], rot: [.4 * i, 0, 0] }))));
  f.hang('onderbek', hoorn([[0, 0, 0], [0, -.01, .3], [0, -.08, .6]], [.12, .11, .03], stof(0xc8501a), { plat: [.7, 1] }));
  for (const s of [1, -1]) { f.hang('kop', bol(.115, stof(0x3aa0e0), { pos: [s * .15, .07, .1], schaal: [.7, 1, 1] })); kijker(f, 'kop', [s * .17, .08, .13], .085, [s * .7 - .2, .1, 1], { pupil: .6 }); }
  for (const [z] of ZIJ) veervleugel(f, z, 'lijf', [z === 'L' ? .18 : -.18, .12, .08], { arm: .36, hand: .42, koorde: .4, dek: zw, veer: stof(0x4a5070), punt: geel, licht: stof(0x2a8ab0) });
  for (const h of [-.3, 0, .3]) f.hang('lijf', groep({ rot: [.1, h, 0], pos: [0, .02, -.36] }, ei(.07, .025, .24, zw, { pos: [0, 0, -.18] }), ei(.055, .027, .07, wit, { pos: [0, 0, -.36] })));
  f.bot('tas', 'lijf', [-.2, -.05, .05]); f.hang('tas', doos(.16, .24, .32, tasm, { rond: .05, pos: [-.04, -.17, 0] }), doos(.18, .13, .34, leer(0x7a4a22), { rond: .04, pos: [-.045, -.09, 0] }), bol(.035, g, { pos: [-.14, -.14, 0] }), doos(.03, .16, .2, stof(CREME), { rond: .01, pos: [0, -.02, .06], rot: [.3, 0, 0] }), doos(.04, .07, .07, stof(ORCHIDEE), { rond: .01, pos: [-.005, .03, .06], rot: [.3, 0, 0] }));
  f.hang('lijf', groep({ rot: [0, 0, .5] }, ring(.27, .03, leer(0x7a4a22), { schaal: [1, .95, 1] })), stok([-.07, -.22, -.12], [-.07, -.32, -.24], .03, or), stok([.07, -.22, -.12], [.07, -.32, -.24], .03, or));
  spuit(f, 'pit', 'snavel', [0, -.15, .75], [-.1, -.75, 1.05], [stof(0xd8402a), stof(0xffd25a), stof(0x6a3a1a)], { n: 5, r: .075, boog: .03, spreid: .12, rij: .5 });
  return f.klaar();
}
const TK = { lijf: { p: NUL, r: NUL }, kop: NUL, onderbek: NUL, tas: NUL };
const toekanLoop = q => ({ ...slag(q * 2 + .1, { midden: .25, uitslag: .75, vouw: .4 }), lijf: { p: [0, -.05 * Math.cos(TAU * (q * 2 + .1)), 0], r: [.1 + .1 * golf(q), 0, .05 * golf(q)] }, kop: [.12 - .1 * golf(q, .1), 0, 0], snavel: [.06 * golf(q * 2), 0, 0], tas: [.2 * golf(q * 2, .2), 0, .1 * golf(q)] });
const vleugelsBij = (pose, n = 2) => (q, f) => ({ ...pose(q, f), ...slag(q * n + .1, { midden: .25, uitslag: .7, vouw: .4 }) });
const toekanSpuug = vleugelsBij(met(klap(TK, { ...TK, lijf: { p: [0, .06, -.08], r: [-.4, 0, 0] }, kop: [-.35, 0, 0], onderbek: [.1, 0, 0] }, { ...TK, lijf: { p: [0, 0, .06], r: [.3, 0, 0] }, kop: [.3, 0, 0], onderbek: [.6, 0, 0] }), q => ({ pit: klem((q - .36) / .6, 0, 1) })));
const toekanPik = vleugelsBij(klap(TK, { ...TK, lijf: { p: [0, .1, -.1], r: [-.5, 0, 0] }, kop: [-.5, 0, 0] }, { ...TK, lijf: { p: [0, -.12, .1], r: [.55, 0, 0] }, kop: [.45, 0, 0] }));

/* ================= j16 Juwelenlibel ================= */
function bouwLibel() {
  const f = new Figuur(), J = [0x2ab0b8, ORCHIDEE, 0x2ab0b8, GOUDK, 0x2ab0b8, ORCHIDEE, 0x7a50d0].map(k => mat(k, { ruw: .1, spiegel: 1.2, vlak: true, gloei: .15 })), g = goud(), lood = mat(0x2a3050, { ruw: .5 });
  f.bot('lijf', 'wortel', [0, .5, .2]);
  const jw = (r, m, o) => { const x = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m); x.castShadow = x.receiveShadow = true; x.position.set(...o.pos); if (o.schaal) x.scale.set(...o.schaal); return x; };
  f.hang('lijf', jw(.18, J[0], { pos: [0, 0, 0], schaal: [1, 1, 1.25] }), ring(.14, .035, g, { pos: [0, 0, -.2] }), ring(.13, .035, g, { pos: [0, .02, .2] }), jw(.12, J[1], { pos: [0, .14, .02], schaal: [1, .6, 1.2] }));
  f.bot('kop', 'lijf', [0, .02, .3]); f.hang('kop', jw(.12, J[0], { pos: [0, 0, 0] }), ...[1, -1].flatMap(s => [bol(.125, glans(0xe01a3a, { gloei: .25 }), { pos: [s * .11, .05, .05] }), bol(.035, lichtgevend(0xffffff, 1), { pos: [s * .11 - .05, .12, .135], schaduw: false }), stok([s * .04, .1, .1], [s * .08, .22, .2], .016, g)]));
  const n = []; for (let i = 0; i < 6; i++) { const b = 'a' + i; f.bot(b, i ? n[i - 1] : 'lijf', [0, 0, i ? -.19 : -.28]); n.push(b); f.hang(b, jw(.135 - .009 * i, J[(i + 1) % 7], { pos: [0, 0, 0], schaal: [1, 1, 1.05] }), ring(.07, .025, g, { pos: [0, 0, -.095] })); } f.hang(n[5], tand(.05, .16, { mat: g, pos: [0, 0, -.17], naar: [0, .3, -1] }));
  const glasin = (L, B, kl) => { const omt = [[0, -.05], [L * .4, -B * .42, L * .2, -B * .1], [L * .92, -B * .4, L * .7, -B * .55], [L, B * .1, L * 1.05, -B * .2], [L * .5, B * .42, L * .85, B * .5], [0, .05, L * .2, B * .35]], v = groep({}, pers(omt, .03, lood, { rand: .01, rot: [PI / 2, 0, 0] })); [[.2, 0, .13, .3], [.42, -.17, .13, .3], [.44, .16, .13, .3], [.67, -.18, .13, .32], [.69, .15, .13, .32], [.88, -.02, .09, .3]].forEach(([x, z, a, b], i) => v.add(ei(L * a, .024, B * b * .66, mat(kl[i % kl.length], { ruw: .35, spiegel: .25, gloei: .12 }), { pos: [x * L, .004, z * B] }))); return v; };
  for (const [z, s] of ZIJ) [[.1, .92, .46, -.32, 0], [-.1, .8, .48, .34, 1]].forEach(([zz, L, B, veeg, i]) => { const b = 'v' + i + z; f.bot(b, 'lijf', [s * .09, .12, zz]); const w = glasin(L, B, i ? [0xe85aa8, 0x3ac0d8, 0xf0b030] : [0x3ac0d8, 0xe85aa8, 0x3fc87a, 0xf0b030]); w.rotation.y = s > 0 ? veeg : PI - veeg; f.hang(b, w); });
  for (const s of [1, -1]) f.hang('lijf', ...[.1, 0, -.1].map(zz => buis([[s * .1, -.1, zz], [s * .2, -.18, zz], [s * .16, -.3, zz + .04]], .02, lood)));
  licht(f, 'glinster', 'lijf', [0, .15, .1], 0xffffff, .9, .9, { stralen: 4, kern: .2 });
  return f.klaar();
}
const libelLoop = q => { const i = Math.floor(q * 8 + 1e-6) % 8, op = i % 2 ? 1 : -1, w = .12 + .42 * op, w2 = .12 - .42 * op, s = puls(q, .5, .3, .4); return { lijf: { p: [0, .04 * golf(q * 2) - .03 * s, .32 * s - .1], r: [.25 * s - .1, 0, .08 * golf(q)] }, v0L: [0, 0, w], v0R: [0, 0, -w], v1L: [0, 0, w2], v1R: [0, 0, -w2], a1: [-.05 - .1 * s, 0, 0], a2: [-.05 - .06 * golf(q), 0, 0], a3: [.05 * golf(q), .08 * golf(q), 0], a4: [.08 * golf(q, .1), 0, 0], kop: [-.2 * s, 0, 0], glinster: i === 1 || i === 6 ? 1 : 0 }; };

/* ================= j17 Zweefkikker ================= */
const minidik = r => { const h = nat(0x2f6a50), g = groep({}, bol(r, h), ei(r * .22, r * .8, r * .9, nat(0x3f9a72), { pos: [0, -.1 * r, -r * 1.5], rot: [.6, 0, 0] })); for (const s of [1, -1]) g.add(bol(r * .36, glans(0xffffff, { ruw: .3 }), { pos: [s * r * .5, r * .35, r * .72], schaduw: false }), bol(r * .2, glans(INKT), { pos: [s * r * .52 - r * .04, r * .37, r * 1.0], schaduw: false })); return g; };
function bouwZweef() {
  const f = new Figuur(), K = { huid: nat(0x4aa838), buik: nat(0xf4f0b0), iris: 0xe02a4a }, vl = mat(0xf07a2a, { ruw: .35, spiegel: .5, dubbel: true }), vd = nat(0xc8541a), roze = nat(ORCHIDEE);
  f.bot('lijf', 'wortel', [0, .62, 0]); f.bot('hoofd', 'lijf', [0, .0, .3], { rust: [-.1, -.25, 0] });
  f.hang('lijf', ei(.34, .21, .46, K.huid), ei(.3, .17, .42, K.buik, { pos: [0, -.07, .02] }), ...[[-.1, -.1], [.1, -.22], [-.06, .14], [.12, .06]].map(([x, z]) => ei(.05, .02, .06, roze, { pos: [x, .195, z] })));
  kikkerkop(f, 'hoofd', .31, K, { c: [0, .06, .1], blik: [-.25, -.05, 1], oog: .4 });
  for (const [n, x, z, h] of [['VL', .24, .18, .75], ['VR', -.24, .18, -.75], ['AL', .2, -.3, 2.25], ['AR', -.2, -.3, -2.25]]) {
    f.bot('arm' + n, 'lijf', [x, .03, z], { rust: [0, h, 0] }); f.bot('hand' + n, 'arm' + n, [0, .03, .4]);
    f.hang('arm' + n, stok([0, 0, 0], [0, .03, .4], .075, K.huid)); f.hang('hand' + n, bol(.09, K.huid));
    const pt = [-.95, -.32, .32, .95].map(a => [Math.sin(a) * .62, Math.cos(a) * .62]);
    f.hang('hand' + n, pers([[0, -.06], [pt[0][0], pt[0][1]], [pt[1][0], pt[1][1], pt[1][0] * .95 - .06, pt[1][1] * .72], [pt[2][0], pt[2][1], 0, .4], [pt[3][0], pt[3][1], pt[2][0] * .95 + .06, pt[2][1] * .72]], .04, vl, { rand: .012, rot: [PI / 2, 0, 0] }), ...pt.flatMap(p => [stok([0, .01, 0], [p[0], .01, p[1]], .032, vd), bol(.062, K.huid, { pos: [p[0], .01, p[1]] })]));
  }
  f.bot('m1', 'lijf', [-.36, -.06, .06]); f.bot('m2', 'lijf', [-.28, -.1, -.26]); f.hang('m1', groep({ pos: [0, -.12, 0], rot: [0, -.5, 0] }, minidik(.17)), stok([-.05, -.03, .06], [0, .06, .05], .025, nat(GOUDK))); f.hang('m2', groep({ pos: [0, -.12, 0], rot: [0, -.7, 0] }, minidik(.15)));
  return f.klaar();
}
const zweefLoop = q => { const g = golf(q), h = golf(q, .2); return { lijf: { p: [0, .06 * g, 0], r: [.1 * golf(q, .25), 0, .17 * g] }, hoofd: [-.08 * h, 0, -.12 * g], armVL: [-.18 - .28 * h, 0, 0], armVR: [-.18 - .28 * h, 0, 0], armAL: [-.12 + .28 * g, 0, 0], armAR: [-.12 + .28 * g, 0, 0], handVL: [-.35 * g, 0, 0], handVR: [-.35 * g, 0, 0], handAL: [.35 * h, 0, 0], handAR: [.35 * h, 0, 0], m1: [.4 * golf(q, .4), 0, .2 * h], m2: [.4 * golf(q, .55), 0, -.2 * h] }; };

/* ================= j18 Regenfluiter ================= */
const bliksemp = () => pers([[-.02, 0], [.07, 0], [.03, -.1], [.09, -.1], [-.04, -.28], [0, -.14], [-.06, -.14]], .05, lichtgevend(0xffd84a, .8), { pos: [.3, -.12, .16] });
function bouwRegen() {
  const zw = nat(0x1a2a4a), f = kikker({ K: { huid: nat(0x2478b8), buik: nat(0x8fd0e8), iris: 0xf0b820, donker: zw }, kop: .4, maat: { arm: .27, pols: .27 }, tenen: nat(0xf0c030), gezicht: { blik: [-.3, .05, 1] } });
  const c = f.kikc, r = f.kikr; f.hang('hoofd', ...[[-.75, .95, .07], [-1.4, .45, .09], [-1.9, .75, .08], [-1.7, .05, .06], [-2.4, .3, .07], [.3, 1.2, .07], [1.0, .8, .06], [-1.0, .15, .05]].map(([h, v, d]) => ei(d, d * .8, .03, zw, { pos: opE(c, r, h, v, .99), rot: [-v * .8, h, 0] })));
  f.hang('romp', ...[[-1.3, .2], [-1.8, .05], [-1.0, .0]].map(([h, y]) => ei(.055, .055, .03, zw, { pos: [Math.sin(h) * .325, .17 + y, Math.cos(h) * .27], rot: [0, h, 0] })), ring(.31, .035, goud(), { pos: [0, .02, 0], rot: [PI / 2, 0, 0], schaal: [1, .88, 1.2] }));
  [[-1.1, 0xf4ead0], [-.5, 0xf0a0c0], [.1, 0xf4ead0], [.7, 0xe0b040], [-1.7, 0xe0b040]].forEach(([h, k], i) => { f.bot('sch' + i, 'romp', [Math.sin(h) * .33, .0, Math.cos(h) * .29]); f.hang('sch' + i, groep({ pos: [0, -.09, 0], rot: [0, h, 0] }, pers([[-.055, -.04], [0, -.08], [.055, -.04], [.02, .07], [-.02, .07]], .05, mat(k, { ruw: .35 })))); });
  const bam = leer(0xd8b858, { ruw: .5 }), bd = leer(0x9a7a2c); f.bot('fluit', 'handR', [0, -.05, .03]);
  f.hang('fluit', groep({ pos: [0, 0, .26] }, cilinder(.055, .055, .95, bam, { rot: [PI / 2, 0, 0], pos: [0, 0, .1], zijden: 14 }), ...[-.33, -.1, .17, .42].map(z => ring(.057, .02, bd, { pos: [0, 0, z] })), ...[.05, .28, .36].map(z => bol(.022, mat(0x3a2a14), { pos: [-.03, .045, z], schaduw: false })), ring(.07, .03, nat(ORCHIDEE), { pos: [0, 0, .56] }), pluk(.05, .2, stof(SMARAGD), { pos: [0, -.08, .5], naar: [0, -1, .1] })));
  f.bot('wolk', 'wortel', [0, 2.28, -.05], { rust: [0, -.5, 0] }); const w1 = wol(0x8a94b4), w2 = wol(0x5c668a); f.hang('wolk', ei(.6, .12, .3, w2, { pos: [0, -.06, 0] }), ...[[-.36, .0, .03, .18], [-.1, .1, .02, .23], [.2, .04, -.02, .2], [.47, -.02, .02, .14], [-.58, -.04, 0, .11], [.03, -.01, .18, .15]].map(([x, y, z, d]) => bol(d, w1, { pos: [x, y, z] })), bliksemp());
  const dm = mat(0x6ac0f0, { ruw: .1, spiegel: 1, gloei: .15 }), dr = Array.from({ length: 9 }, (_, i) => { const d = groep({}, bol(.05, dm, { schaduw: false }), langs(kegel(.047, .15, dm, { pos: [0, .07, 0], schaduw: false }), [0, 1, 0])); f.hang('wolk', d); return d; });
  f.regelaar('regen', 0, (w, pose) => dr.forEach((d, i) => { const u = ((w + i * .37) % 1 + 1) % 1, k = pose.bui ?? 1; d.visible = i < 6 * k; d.position.set(Math.cos(i * 2.4) * .5 * (.8 + .2 * k), -.15 - 1.9 * u, .32 + Math.sin(i * 2.4) * .16); d.scale.setScalar(.8 + .3 * k); })); f.regelaar('bui', 1, () => {});
  noten(f, 'noot', 'wortel', [-.15, .95, .95], goud(), { hoog: .55, uit: .2, maat: 1.4 }); licht(f, 'heil', 'wortel', [0, .6, 0], 0x7af0b0, 2.4, .55); grondring(f, 'kring', 0x7af0c0, 1.2);
  return f.klaar();
}
const fluitH = (x, y, z, w = [.12, -.35, 1]) => ({ grijpR: { doel: [x, y, z], wijs: w }, grijpL: { doel: [x + .16, y - .05, z + .2], wijs: [-.3, .2, 1] } });
const RF = { heup: { p: [0, -.04, 0], r: [.05, -.3, 0] }, romp: NUL, hoofd: [0, -.15, 0], stapL: [.03, 0, .06, 0, .3], stapR: [-.05, 0, -.04, 0, -.4], ...fluitH(-.12, .86, .5), wolk: { p: NUL, s: [1, 1, 1] } };
const regenLoop = q => { const b = loopbenen(q, { pas: .34, til: .2, wip: .1, leun: .02 }), h = Math.abs(golf(q)); return { ...b, heup: { p: [0, .1 * h, 0], r: [.02, -.2 + .25 * golf(q), .1 * golf(q)] }, romp: [0, 0, -.12 * golf(q)], hoofd: [.05 * golf(q * 2), -.2, .14 * golf(q)], ...fluitH(-.12, .86 + .1 * h, .5, [.12, -.35 + .25 * golf(q * 2), 1]), wolk: { p: [.05 * golf(q, .4), .05 * golf(q, .3), 0] }, regen: q, ...Object.fromEntries([0, 1, 2, 3, 4].map(i => ['sch' + i, [0, 0, .45 * golf(q * 2, i * .2)]])) }; };
const regenSlag = met(klap(RF, { ...RF, heup: { p: [0, -.05, -.06], r: [-.05, -.4, 0] }, ...fluitH(-.34, .7, .12, [.1, -.1, 1]) }, { ...RF, heup: { p: [0, -.07, .12], r: [.2, 0, 0] }, romp: [.1, .2, 0], ...fluitH(-.2, .62, .62, [.05, -.1, 1]), stapL: [.03, 0, .2, 0, .3] }, { ...RF, ...fluitH(-.12, .9, .5, [.1, -.1, 1]), romp: [-.08, 0, 0] }), q => ({ regen: q, noot: q > .55 && q < .95 ? (q - .5) * 1.6 : -1 }));
const regenHeel = met(klap(RF, { ...RF, heup: { p: [0, -.09, 0], r: [.2, -.3, 0] }, ...fluitH(-.14, .74, .48), wolk: { p: [0, .02, 0], s: [.9, .9, .9] } }, { ...RF, heup: { p: [0, .02, 0], r: [-.15, -.3, 0] }, romp: [-.15, 0, 0], hoofd: [-.15, -.15, 0], ...fluitH(-.12, .98, .5, [.1, .35, 1]), wolk: { p: [0, .06, 0], s: [1.15, 1.15, 1.15] } }), q => ({ regen: q * 2, bui: q > .3 && q < .95 ? 1.8 : 1, noot: q < .3 || q > .95 ? -1 : q, heil: puls(q, .55, .25, .4), kring: klem((q - .4) / .55, 0, 1) }));

/* ================= j19 Kameleonkapelaan ================= */
function bouwKameleon() {
  const f = new Figuur(), huid = nat(0x178a5a), licht2 = nat(0x8fd07a), don = nat(0x10603f), roze = nat(ORCHIDEE), wit = stof(CREME), g = goud(), kal = leer(0xd8822a, { ruw: .4 });
  f.bot('lijf', 'wortel', [0, .72, 0]); f.bot('kop', 'lijf', [0, .16, .42], { rust: [.05, -.3, 0] });
  const C = [0, 0, 0], R = [.23, .33, .5];
  f.hang('lijf', ei(...R, huid), ei(.17, .16, .42, licht2, { pos: [0, -.2, .03] }), ...[-.34, -.22, -.1, .02, .14, .26].map((z, i) => pluk(.06, .16, i % 2 ? roze : don, { pos: [0, .33 * Math.sqrt(1 - (z / .5) ** 2) + .02, z], naar: [0, 1, -.35] })),
    ...[-.28, -.08, .12].map((z, i) => { const k = Math.sqrt(1 - (z / .5) ** 2); return ring(1, .035 / .3, i % 2 ? licht2 : roze, { pos: [0, 0, z], schaal: [.235 * k, .335 * k, .3], boog: PI * 1.0 }); }));
  // stola
  for (const s of [1, -1]) f.hang('lijf', buis([[s * .1, .33, .3], [s * .23, .16, .33], [s * .245, -.1, .3], [s * .2, -.32, .3]], .065, wit), bol(.075, g, { pos: [s * .2, -.36, .3] }), doos(.03, .1, .03, roze, { rond: .01, pos: [s * .31, -.05, .32] }), doos(.03, .03, .1, roze, { rond: .01, pos: [s * .31, -.03, .32] }));
  f.hang('kop', ei(.19, .18, .28, huid, { pos: [0, .02, .08] }), ei(.17, .08, .25, licht2, { pos: [0, -.09, .1] }), langs(kegel(.17, .32, huid, { pos: [0, .16, -.12] }), [0, .75, -.7]), lijnE([0, -.03, .09], [.19, .13, .28], [[-1.3, .05], [-.7, -.2], [0, -.1], [.7, -.2], [1.3, .05]], .017, mat(0x0c3a28), 1.02));
  for (const [z, s] of ZIJ) { f.bot('oog' + z, 'kop', [s * .16, .08, .13]); f.hang('oog' + z, bol(.13, licht2), ring(.085, .02, don, { pos: [s * .07, 0, .06], rot: [0, s * .9, 0] })); const e = groep({ rot: [0, s * .9, 0] }, bol(.075, glans(0xffffff, { ruw: .3 }), { pos: [0, 0, .1], schaduw: false }), bol(.045, glans(INKT), { pos: [0, 0, .15], schaduw: false }), bol(.018, lichtgevend(0xffffff, 1), { pos: [-.02, .03, .185], schaduw: false })); f.hang('oog' + z, e); }
  const blad1 = stof(0x4fb050, { ruw: .7 }), blad2 = stof(0x2f8a3c, { ruw: .7 }); f.bot('mijter', 'kop', [0, .19, -.02], { rust: [-.12, 0, 0] });
  f.hang('mijter', ...[[0, .1], [PI, .1]].map(([a, d]) => groep({ rot: [0, a, 0] }, pers([[-.21, 0], [-.24, .26], [0, .62, -.17, .5], [.24, .26, .17, .5], [.21, 0]], .07, blad1, { pos: [0, 0, d], rot: [-.1, 0, 0] }), pers([[-.13, .06], [0, .5, -.12, .4], [.13, .06, .12, .4]], .05, blad2, { pos: [0, .02, d + .035], rot: [-.1, 0, 0] }), zonneschijf(.13, g, roze, { pos: [0, .24, d + .06], rot: [-.1, 0, 0] }))), ring(.21, .045, g, { rot: [PI / 2, 0, 0], pos: [0, .03, 0], schaal: [1, .75, 1] }), orchidee(.075, { pos: [-.19, .05, .12], rot: [0, -.8, 0] }));
  for (const [n, zz] of [['V', .26], ['A', -.26]]) for (const [z, s] of ZIJ) poot(f, n + z, 'lijf', [s * .15, -.18, zz], [s * .3, .05, zz * 1.25], { boven: .28, onder: .32, knik: [s * .9, .5, n === 'V' ? -.4 : .4], richting: 1, dik: [.08, .055, .06], mat: huid, matOnder: licht2, teen: groep({}, ei(.1, .05, .07, don, { pos: [.05, 0, .06], rot: [0, .7, 0] }), ei(.1, .05, .07, don, { pos: [-.05, 0, .06], rot: [0, -.7, 0] })) });
  f.bot('staart', 'lijf', [0, .02, -.44]); f.hang('staart', hoorn([[0, 0, 0], [0, .1, -.22], [0, .34, -.36], [0, .62, -.3], [0, .74, -.08], [0, .64, .1], [0, .48, .06], [0, .48, -.08], [0, .56, -.1]], [.12, .1, .085, .075, .065, .055, .045, .035, .02], huid, { stappen: 40 }), ...[[.1, -.2, .115], [.35, -.36, .1], [.62, -.29, .09]].map(([y, z, r]) => ring(r, .022, roze, { pos: [0, y, z], rot: [y * 2 + .4, 0, 0] })));
  f.bot('vat', 'staart', [0, .36, -.4]); f.hang('vat', ...[-.05, .05].map(x => stok([0, 0, 0], [x * 1.6, -.26, x], .014, g)), ei(.14, .13, .14, kal, { pos: [0, -.36, 0] }), ei(.07, .08, .07, kal, { pos: [0, -.23, 0] }), ring(.13, .02, g, { pos: [0, -.35, 0], rot: [PI / 2, 0, 0] }), ...[-2.4, -1.4, -.4, .6].map(a => bol(.03, lichtgevend(0xffc04a, 1.2), { pos: [Math.sin(a) * .135, -.37, Math.cos(a) * .135], schaduw: false })));
  const rook = Array.from({ length: 5 }, () => { const w = gloed(0xffd8f0, .5, 0, { kern: 0 }); f.hang('staart', w); return w; }); f.regelaar('rook', 0, (w, p) => rook.forEach((g2, i) => { const u = ((w + i / 5) % 1 + 1) % 1, k = p.wolk ?? .5; g2.position.set(-.1 * Math.sin(u * 6 + i), .1 + .7 * u, -.45 - .3 * u); g2.scale.setScalar((.3 + .6 * u) * (.7 + k)); g2.material.uniforms.sterkte.value = .75 * k * Math.sin(PI * u); })); f.regelaar('wolk', .5, () => {});
  grondring(f, 'kring', 0xffd24a, 1.25); licht(f, 'zegen', 'lijf', [0, 0, 0], 0xffd86a, 2.2, .5);
  return f.klaar();
}
const KM = { lijf: { p: NUL, r: NUL }, kop: NUL, staart: NUL, vat: NUL, oogL: NUL, oogR: NUL };
const driemaal = (q, o) => { const s = stap(q, o), u = ((q % 1) + 1) % 1; if (u >= .5) { const k = (u - .5) / .5; s[1] = .15 * Math.abs(Math.sin(PI * k * 3)) * (1 - .25 * k) + .02; } return s; };      // elke poot drie keer aanzetten
const kamLoop = q => { const o = { pas: .32, til: .14 }; return { stapVL: driemaal(q, o), stapAR: driemaal(q, o), stapVR: driemaal(q + .5, o), stapAL: driemaal(q + .5, o), lijf: { p: [0, .02 * golf(q * 2), .07 * golf(q * 2)], r: [.03 * golf(q * 2), 0, .05 * golf(q)] }, kop: [.05 * golf(q * 2, .2), .08 * golf(q), 0], oogL: [.5 * golf(q), .3, 0], oogR: [-.4 * golf(q, .3), -.55 + .7 * golf(q, .1), 0], staart: [.12 * golf(q), 0, .15 * golf(q)], vat: [.75 * golf(q, -.15), 0, .25 * golf(q)], rook: q }; };
const kamSlag = met(klap(KM, { ...KM, lijf: { p: [0, 0, -.1], r: [.08, .25, 0] }, staart: [-.35, .3, 0], vat: [-.9, 0, 0] }, { ...KM, lijf: { p: [0, .03, .12], r: [.12, -.45, 0] }, staart: [1.15, -.9, -.2], vat: [.9, 0, 0], kop: [-.1, .4, 0] }), q => ({ rook: q }));
const kamZegen = met(klap(KM, { ...KM, lijf: { p: [0, -.08, 0], r: [.05, 0, 0] }, kop: [.35, 0, 0], staart: [-.2, 0, 0], vat: [-.6, 0, 0] }, { ...KM, lijf: { p: [0, .06, 0], r: [-.2, 0, 0] }, kop: [-.3, 0, 0], staart: [.4, 0, 0], vat: [1.3, 0, 0], stapVR: [0, .3, .16] }, { ...KM, lijf: { p: [0, .03, 0], r: [-.1, 0, 0] }, kop: [-.15, 0, 0], staart: [.1, 0, 0], vat: [-.9, 0, 0], stapVR: [0, .22, .12] }), q => ({ rook: q * 2, wolk: .5 + puls(q, .5, .3, .4), zegen: puls(q, .55, .25, .4), kring: klem((q - .4) / .55, 0, 1) }));

/* ================= j20 Wandeltempel ================= */
function bouwTempel() {
  const f = new Figuur(), st = steenm(0x9aa290), sd = steenm(0x747e6e), sl = steenm(0xb8c0ac), g = goud(), hol = mat(0x1c2420, { ruw: 1 }), hout = leer(0x9a6a3a, { ruw: .8 });
  f.bot('lijf', 'wortel', [0, .5, 0], { rust: [0, -.5, 0] });
  const lagen = [[1.5, .42, 0], [1.2, .32, .42], [.9, .3, .74], [.6, .26, 1.04]];
  lagen.forEach(([b, h, y], i) => { f.hang('lijf', doos(b, h, b, i % 2 ? sl : st, { rond: .04, pos: [0, y + h / 2, 0] }), doos(b + .07, .08, b + .07, sd, { rond: .025, pos: [0, y + h - .03, 0] })); const n = 4 - (i > 1 ? 1 : 0); for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * b / (n + .3); f.hang('lijf', doos(.02, h * .75, .1, sd, { rond: .008, pos: [-b / 2 - .005, y + h * .45, x + b / n / 2] })); } });
  for (const z of [-.45, -.15, .15, .45]) f.hang('lijf', doos(.05, .13, .13, g, { rond: .02, pos: [-.77, .22, z] })); for (const z of [-.33, 0, .33]) f.hang('lijf', doos(.05, .1, .1, nat(SMARAGD), { rond: .02, pos: [-.61, .58, z] }));
  // poort als mond, ramen als ogen, trap als neus
  f.hang('lijf', doos(.74, .4, .1, sl, { rond: .05, pos: [0, .2, .77] }), doos(.58, .3, .1, hol, { rond: .05, pos: [0, .17, .8] }), ...[-.19, -.065, .065, .19].map((x, i) => doos(.105, .11 + .02 * (i % 2), .08, sl, { rond: .02, pos: [x, .27, .82] })), ...[-.13, 0, .13].map(x => doos(.1, .08, .08, sl, { rond: .02, pos: [x, .05, .82] })));
  for (const s of [1, -1]) { f.hang('lijf', doos(.34, .25, .08, sd, { rond: .04, pos: [s * .33, .6, .6] }), doos(.26, .17, .08, hol, { rond: .03, pos: [s * .33, .59, .63] }), ei(.075, .07, .04, lichtgevend(0xffd24a, 1.3), { pos: [s * .33 - .03, .59, .67], schaduw: false }), doos(.4, .08, .14, sl, { rond: .03, pos: [s * .33, .74, .64], rot: [0, 0, s * .16] })); const a = gloed(0xffd24a, .5, .5, { kern: .05 }); a.position.set(s * .33, .59, .72); f.hang('lijf', a); }
  for (let i = 0; i < 6; i++) f.hang('lijf', doos(.3, .11, .12, i % 2 ? g : sl, { rond: .02, pos: [0, .5 + i * .115, .67 - i * .065] }));
  f.hang('lijf', cilinder(.24, .14, .16, g, { pos: [0, 1.38, 0], zijden: 16 }), ring(.24, .04, g, { pos: [0, 1.46, 0], rot: [PI / 2, 0, 0] })); const v = vlam(f, 'vuur', { maat: 1.15 }); v.position.set(0, 1.42, 0); f.hang('lijf', v);
  f.hang('lijf', mosplak(.5, .3, { pos: [-.45, .42, .5], zaad: 3 }), mosplak(.4, .3, { pos: [.35, .74, -.3], zaad: 5 }), mosplak(.3, .25, { pos: [-.3, 1.03, .3], zaad: 8, n: 5 }), ...[[-.66, .42, -.5, .36], [-.68, .42, -.1, .28], [-.5, .74, .42, .28], [.55, .74, .4, .3], [-.35, 1.04, -.3, .3], [.66, .42, .6, .34], [.3, 1.04, .3, .24]].map(([x, y, z, h], i) => graspol(h, { pos: [x, y, z], n: 6, draai: i, kleur: 0x4fb050, kleur2: 0x2f8a3c })), klimop([[-.62, .74, .2], [-.78, .4, .3], [-.8, .12, .36], [-.78, -.05, .3]], { n: 9, blad: .09 }), orchidee(.11, { pos: [-.66, .52, .6], rot: [-.3, -.6, 0] }), orchidee(.1, { pos: [-.45, .85, .55], rot: [-.3, -.4, 0] }));
  f.bot('bord', 'lijf', [-.8, .36, -.42]); f.hang('bord', stok([0, 0, -.13], [0, -.1, -.13], .015, hout), stok([0, 0, .13], [0, -.1, .13], .015, hout), doos(.05, .26, .4, hout, { rond: .02, pos: [0, -.22, 0] }), doos(.055, .2, .33, stof(CREME), { rond: .015, pos: [-.006, -.22, 0] }), ...[-.16, -.21, -.26].map((y, i) => doos(.06, .025, [.2, .24, .15][i], stof(INKT), { rond: .004, pos: [-.01, y, 0] })), stok([-.04, -.15, -.11], [-.04, -.29, .11], .017, stof(0xd8402a)));
  for (const [n, x, z] of [['VL', .52, .5], ['VR', -.52, .5], ['AL', .52, -.52], ['AR', -.52, -.52]]) { f.bot('stap' + n + 'b', 'wortel', [x * Math.cos(.5) - z * Math.sin(.5), 0, x * Math.sin(.5) + z * Math.cos(.5)]); f.bot('zuil' + n, 'stap' + n + 'b', NUL, { rust: [0, -.5, 0] }); f.hang('zuil' + n, doos(.36, .5, .36, st, { rond: .06, pos: [0, .36, 0] }), doos(.46, .2, .5, sd, { rond: .05, pos: [0, .1, .04] }), doos(.4, .07, .4, g, { rond: .02, pos: [0, .25, 0] }), ...[-.13, 0, .13].map(d => doos(.11, .1, .1, sl, { rond: .03, pos: [d, .07, .3] }))); }
  spuit(f, 'gruis', 'lijf', [-.5, .3, .8], [-.7, -.4, .95], [st, sd, sl], { n: 6, r: .07, boog: .1, spreid: .2, rij: .5, draai: true });
  const m = Array.from({ length: 7 }, () => { const w = gloed(0xd8d0b8, .8, 0, { kern: 0 }); f.hang('wortel', w); return w; }); f.regelaar('stofw', 0, w => m.forEach((x, i) => { const a = i * TAU / 7; x.position.set(Math.cos(a) * (.7 + .5 * w), .12 + .2 * w, Math.sin(a) * (.7 + .5 * w)); x.material.uniforms.sterkte.value = w > 0 && w < 1 ? .9 * (1 - w) : 0; x.scale.setScalar(.6 + .6 * w); }));
  return f.klaar();
}
const ts = (q, x) => { const a = stap(q, { pas: .3, til: .26, steun: .75 }); return { p: [0, a[1], a[2]], r: [-a[1] * .6, 0, 0] }; };
const TT = { lijf: { p: NUL, r: NUL }, stapVLb: { p: NUL, r: NUL }, stapVRb: { p: NUL, r: NUL }, stapALb: { p: NUL, r: NUL }, stapARb: { p: NUL, r: NUL }, bord: NUL };
const tempelLoop = q => ({ stapVLb: ts(q), stapARb: ts(q + .25), stapVRb: ts(q + .5), stapALb: ts(q + .75), lijf: { p: [.05 * golf(q), .03 * golf(q * 4), 0], r: [.04 * golf(q * 2), 0, .06 * golf(q)] }, bord: [.35 * golf(q * 2), 0, -.12], vuur: q, gruis: q });
const tempelSlag = met(klap(TT, { ...TT, lijf: { p: [0, .3, -.05], r: [-.12, 0, 0] }, bord: [0, 0, -.5] }, { ...TT, lijf: { p: [0, -.34, .08], r: [.07, 0, 0] }, bord: [0, 0, .3] }, { ...TT, lijf: { p: [0, -.26, .05], r: [.03, 0, .03] }, bord: [0, 0, -.2] }), q => ({ vuur: q * 2, vuurmaat: 1 + .4 * puls(q, .5, .2, .3), stofw: klem((q - .46) / .5, 0, 1) }));

/* ================= j21 Wurgvijg ================= */
/** vlecht: gedraaide bundel wortels langs -Y (lengte L), straal van boven naar onder */
const vlecht = (L, r0, r1, dik, mats, o = {}) => groep({}, ...Array.from({ length: o.n ?? 4 }, (_, i) => { const p = []; for (let k = 0; k <= 7; k++) { const u = k / 7, a = i * TAU / (o.n ?? 4) + u * (o.draai ?? 3.2) * (i % 2 && o.kruis ? -1 : 1), r = r0 + (r1 - r0) * u + (o.bol ?? 0) * Math.sin(PI * u); p.push([Math.cos(a) * r, -L * u, Math.sin(a) * r * (o.plat ?? 1)]); } return buis(p, dik * (i % 2 ? .85 : 1), mats[i % mats.length], { stappen: 26 }); }));
function bouwWurgvijg() {
  const W = [0xa08a68, 0x7e6a4c, 0xb8a27c].map(k => leer(k, { ruw: .85 })), bl = [stof(0x2fae62), stof(0x1f8a4e), stof(0x5cc86a)], vijg = lichtgevend(0xa01a78, .8), kern = lichtgevend(0xffd0f0, 1.4);
  const f = mens({ maat: { heup: .72, spoor: .32, boven: .38, onder: .36, enkel: .06, romp: .84, schouder: .52, schouderH: .72, arm: .5, pols: .52, kop: .34 }, zonder: ['romp', 'bekken', 'armen', 'handen', 'benen', 'voeten', 'hoofd'] });
  f.hang('romp', groep({ pos: [0, .86, 0] }, vlecht(.98, .34, .24, .075, W, { n: 9, draai: 1.6, kruis: true, bol: .2, plat: .8 })), ring(.42, .08, W[0], { pos: [0, .8, 0], rot: [PI / 2, 0, 0], schaal: [1.15, .8, 1] }), ring(.3, .07, W[1], { pos: [0, -.08, 0], rot: [PI / 2, 0, 0], schaal: [1.1, .85, 1] }));
  const gl = gloed(0xff7ac0, 1.2, .4, { kern: .02 }); gl.position.set(0, .4, 0); f.hang('romp', gl);
  f.hang('hoofd', groep({ pos: [0, .5, 0] }, vlecht(.52, .12, .3, .065, W, { n: 8, draai: 1.3, kruis: true, bol: .16 })), ring(.33, .07, W[2], { pos: [0, .06, .0], rot: [PI / 2, 0, 0] }), buis([[-.3, .34, .2], [-.12, .29, .35], [0, .24, .37], [.12, .29, .35], [.3, .34, .2]], .06, W[1]));
  for (const s of [1, -1]) { f.hang('hoofd', bol(.145, vijg, { pos: [s * .17, .17, .32] }), kegel(.06, .1, bl[0], { pos: [s * .17, .33, .32] }), bol(.06, kern, { pos: [s * .17 - .04, .2, .435], schaduw: false })); const a = gloed(0xff7ac0, .55, .6, { kern: .05 }); a.position.set(s * .15, .18, .38); f.hang('hoofd', a); }
  f.hang('hoofd', buis([[-.17, .02, .33], [0, -.05, .38], [.17, .02, .33]], .04, W[1]));
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .1 + .27 * Math.sqrt((i + 1) / 16); f.hang('hoofd', ei(.15, .06, .11, bl[i % 3], { pos: [Math.cos(a) * r, .62 - r * .35 + (i % 3) * .05, Math.sin(a) * r - .05], rot: [Math.sin(a) * .5, -a, -Math.cos(a) * .4] })); }
  for (const [z, s] of ZIJ) {
    f.hang('arm' + z, bol(.17, W[1], { schaal: [1.1, 1, 1] }), vlecht(.52, .11, .1, .07, W, { n: 4, bol: .04 }), ...[0, 1, 2, 3].map(i => ei(.12, .05, .1, bl[i % 3], { pos: [s * .08 + (i % 2) * .1 - .05, .13, i * .07 - .1], rot: [i, i, .3 * s] })));
    f.hang('elleboog' + z, vlecht(.52, .1, .13, .075, [W[2], W[0], W[1]], { n: 4, draai: 4 }), orchidee(.13, { pos: [-.12, -.2, .12], rot: [0, -.5, 0] }), orchidee(.1, { pos: [-.14, -.36, .04], rot: [0, -.9, 0], kleur: 0xf08ac0 }));
    f.hang('hand' + z, bol(.15, W[0]), ...[-.75, -.25, .25, .75].map((h, i) => hoorn([[Math.sin(h) * .08, -.06, 0], [Math.sin(h) * .22, -.2, .04], [Math.sin(h) * .24, -.38, .12]], [.06, .05, .018], W[i % 3])));
    f.hang('been' + z, vlecht(.4, .13, .13, .08, W, { n: 5, draai: 2 })); f.hang('knie' + z, bol(.13, W[2]), vlecht(.38, .12, .15, .08, [W[1], W[2], W[0]], { n: 5, draai: -2 }));
    f.hang('voet' + z, ei(.2, .1, .22, W[1]), ...[-1.4, -.7, 0, .7, 1.4].map((h, i) => hoorn([[0, .03, 0], [Math.sin(h) * .22, .02, Math.cos(h) * .22], [Math.sin(h) * .38, -.04, Math.cos(h) * .38]], [.08, .06, .02], W[i % 3])));
  }
  for (const [x, z, L] of [[-.4, .1, .4], [-.3, -.2, .55], [.35, .15, .45], [-.15, .33, .3]]) f.hang('romp', stok([x, .78, z], [x * 1.05, .78 - L, z], .025, W[2]), ei(.05, .07, .03, bl[1], { pos: [x * 1.05, .76 - L, z] }));
  return f.klaar();
}
const WV = { heup: { p: [0, -.05, 0], r: [.06, -.25, 0] }, romp: [.08, 0, 0], hoofd: [0, -.35, 0], stapL: [.04, 0, .12, 0, .2], stapR: [-.06, 0, -.12, 0, -.35], armL: [.35, .3, 0], armR: [.25, .35, 0], elleboogL: .5, elleboogR: .5 };
const vijgLoop = q => { const b = loopbenen(q, { pas: .5, til: .22, wip: .06, leun: .12, draai: .2, heupzwaai: .07, spoor: .03 }); return { ...b, heup: plus(b.heup, { r: [0, -.15, 0] }), armL: [.7 * Math.cos(TAU * q) + .15, .25, 0], armR: [-.7 * Math.cos(TAU * q) + .15, .3, 0], elleboogL: .55 + .3 * golf(q), elleboogR: .55 - .3 * golf(q), hoofd: plus(b.hoofd, [0, -.4, .08 * golf(q)]) }; };
const vijgSlag = klap(WV, { ...WV, heup: { p: [0, -.02, -.08], r: [-.1, -.25, 0] }, romp: [-.2, 0, 0], armL: [1.35, 1.35, 0], armR: [1.35, 1.35, 0], elleboogL: .2, elleboogR: .2 }, { ...WV, heup: { p: [0, -.1, .14], r: [.22, -.2, 0] }, romp: [.28, 0, 0], armL: [1.35, .0, .65], armR: [1.35, .0, .65], elleboogL: .75, elleboogR: .75, hoofd: [-.15, -.1, 0], stapL: [.04, 0, .3, 0, .2] }, { ...WV, heup: { p: [0, -.06, .06], r: [.12, -.2, .06] }, romp: [.18, 0, 0], armL: [1.2, .0, .75], armR: [1.2, .0, .75], elleboogL: 1.05, elleboogR: 1.05 });
const vijgTrek = klap(WV, { ...WV, romp: [-.15, -.4, 0], armR: [-.5, .5, 0], elleboogR: 1.2 }, { ...WV, heup: { p: [0, -.12, .16], r: [.25, 0, 0] }, romp: [.3, .4, 0], armR: [1.45, -.1, 0], elleboogR: 0, armL: [-.4, .5, 0], hoofd: [-.3, -.4, 0], stapL: [.04, 0, .3, 0, .2] }, { ...WV, heup: { p: [0, -.02, -.12], r: [-.1, -.3, 0] }, romp: [-.2, -.35, 0], armR: [.9, .1, .3], elleboogR: 1.8, armL: [.6, .6, 0] });

/* ================= j22 Opperpad Almanak ================= */
function bouwPad() {
  const f = new Figuur(), K = { huid: nat(0x5a8a4a, { ruw: .5, spiegel: .4 }), buik: nat(0xd8cf98, { ruw: .5 }), iris: 0xf0902a }, don = nat(0x3f6a36, { ruw: .5 }), g = goud(), gd = goud(0xa87820), sl = steenm(0xb4bca8), sd = steenm(0x8a9280), gew = stof(0xf4ead0, { dubbel: true }), roze = stof(ORCHIDEE, { dubbel: true });
  f.bot('lijf', 'wortel', [0, .62, 0]); f.bot('kop', 'lijf', [0, .42, .5], { rust: [0, -.2, 0] }); f.bot('steen', 'lijf', [0, .66, -.62], { rust: [-.35, 0, 0] }); f.bot('kin', 'kop', [0, -.12, .3]);
  const C = [0, 0, -.05], R = [.78, .66, .78];
  f.hang('lijf', ei(...R, K.huid, { pos: C }), ei(.66, .55, .62, K.buik, { pos: [0, -.1, .2] }));
  const w = willekeur(4); for (let i = 0; i < 16; i++) { const h = -.5 - w() * 2.4, v = -.1 + w() * 1.0; f.hang('lijf', bol(.05 + .045 * w(), i % 3 ? don : K.huid, { pos: opE(C, R, h, v, 1.0) })); }
  // priestergewaad: schoudermantel met trapjesrand en een stola over de buik
  f.hang('lijf', draai([[.86, .1], [.84, .28], [.68, .5], [.42, .68]], gew, { pos: [0, .02, -.03], schaal: [1, 1, 1] }), ring(.86, .055, roze, { pos: [0, .12, -.03], rot: [PI / 2, 0, 0] }), ...Array.from({ length: 16 }, (_, i) => { const a = i * TAU / 16; return doos(.13, i % 2 ? .13 : .2, .05, i % 2 ? g : roze, { rond: .02, pos: [Math.sin(a) * .87, i % 2 ? .04 : .02, Math.cos(a) * .87 - .03], rot: [0, a, 0] }); }));
  kikkerkop(f, 'kop', .56, K, { c: [0, .22, .08], blik: [-.3, .02, 1], lid: .45, lidkl: 0x3f6a36, oog: .36, frons: -.12 });
  f.hang('kop', ...[[-1.3, .7, .06], [-1.7, .4, .075], [-.5, 1.1, .05], [.4, 1.1, .055], [-2.1, .8, .06], [-1.0, .35, .045]].map(([h, v, d]) => bol(d, don, { pos: opE(f.kikc, f.kikr, h, v, 1.0) })), groep({ pos: [0, .62, -.02], rot: [-.15, 0, 0] }, doos(.62, .13, .4, g, { rond: .03 }), doos(.42, .13, .3, roze, { rond: .03, pos: [0, .11, 0] }), doos(.24, .13, .22, g, { rond: .03, pos: [0, .22, 0] }), bol(.08, nat(SMARAGD), { pos: [0, .33, 0] })));      // trapjeskroon
  f.hang('kin', ei(.5, .3, .32, K.buik, { pos: [0, -.12, -.02] }), ...[-.36, -.18, 0, .18, .36].map((x, i) => ring(.075, .028, g, { pos: [x, -.28 + x * x * .6, .26 - x * x * .8], rot: [.1, x, 0] })));
  // kalendersteen
  f.hang('steen', cilinder(.74, .74, .16, sl, { rot: [PI / 2, 0, 0], zijden: 32 }), ring(.7, .06, g, { pos: [0, 0, .06] }), ring(.7, .06, g, { pos: [0, 0, -.06] }), ring(.42, .04, sd, { pos: [0, 0, -.08] }), ring(.42, .04, sd, { pos: [0, 0, .08] }),
    ...Array.from({ length: 8 }, (_, i) => { const a = i * TAU / 8; return [groep({ rot: [0, 0, -a] }, doos(.17, .17, .24, i % 2 ? roze : nat(SMARAGD), { rond: .03, pos: [0, .56, 0] }), doos(.08, .08, .27, g, { rond: .02, pos: [0, .56, 0] }), doos(.2, .15, .16, sl, { rond: .03, pos: [0, .78, 0] }), doos(.03, .16, .2, sd, { rond: .008, pos: [.2, .5, 0], rot: [0, 0, -.4] }))]; }).flat());
  for (const d of [1, -1]) f.hang('steen', zonneschijf(.3, g, gd, { pos: [0, 0, d * .1] }));
  licht(f, 'dag', 'steen', [0, 0, -.1], 0xffd86a, 2.6, .8, { stralen: 8 });
  for (const [z, s] of ZIJ) {
    f.bot('dij' + z, 'lijf', [s * .62, -.32, -.2]); f.hang('dij' + z, ei(.3, .34, .46, K.huid), bol(.07, don, { pos: [s * .24, .16, .1] }), bol(.055, don, { pos: [s * .26, .02, -.16] }));
    f.bot('achter' + z, 'wortel', [s * .74, .08, .12], { rust: [0, s * .35, 0] }); f.hang('achter' + z, zwemvoet(.21, K.huid, don));
    f.bot('arm' + z, 'lijf', [s * .56, -.02, .46], { soort: 'schouder', zijde: s }); f.bot('elleboog' + z, 'arm' + z, [0, -.3, 0], { soort: 'scharnier', richting: -1 }); f.hang('arm' + z, capsule(.16, .28, gew, { pos: [0, -.13, 0] }), ring(.17, .045, roze, { pos: [0, -.27, 0], rot: [PI / 2, 0, 0] })); f.hang('elleboog' + z, capsule(.12, .16, K.huid, { pos: [0, -.1, 0] }), bol(.13, K.huid, { pos: [0, -.24, .02] }), ...[-.6, 0, .6].map(h => bol(.075, don, { pos: [Math.sin(h) * .16, -.3, .1 + Math.cos(h) * .06] })), ring(.13, .035, g, { pos: [0, -.12, 0], rot: [PI / 2, 0, 0] }));
  }
  grondring(f, 'kring', 0x7af0a0, 1.7); const m = Array.from({ length: 8 }, () => { const x = gloed(0xd8d0b8, .8, 0, { kern: 0 }); f.hang('wortel', x); return x; }); f.regelaar('stofw', 0, u => m.forEach((x, i) => { const a = i * TAU / 8; x.position.set(Math.cos(a) * (.8 + .5 * u), .12 + .2 * u, Math.sin(a) * (.8 + .5 * u)); x.material.uniforms.sterkte.value = u > 0 && u < 1 ? .9 * (1 - u) : 0; x.scale.setScalar(.7 + .6 * u); }));
  return f.klaar();
}
const PV = (y, z, r = 0) => ({ p: [0, y, z], r: [r, 0, 0] });
const PD = { lijf: { p: NUL, r: NUL, s: [1, 1, 1] }, kop: NUL, kin: { s: [1, 1, 1] }, steen: NUL, armL: [.35, .1, 0], armR: [.35, .1, 0], elleboogL: .3, elleboogR: .3, achterL: PV(0, 0), achterR: PV(0, 0) };
const padLoop = q => { const van = .4, u = q < van ? 0 : (q - van) / (1 - van), h = Math.sin(PI * u), d = q < van ? Math.sin(PI * q / van) : 0, z = q < van ? .2 - .4 * q / van : -.2 + .4 * zacht(u); return { lijf: { p: [0, .26 * h - .08 * d, z * .35], r: [-.12 * Math.cos(PI * u) * (u ? 1 : 0) + .05 * d, 0, .03 * golf(q)], s: [1 + .06 * d - .02 * h, 1 - .09 * d + .04 * h, 1 + .04 * d] }, kop: [.12 * d - .08 * h, 0, 0], kin: { s: [1 + .1 * d, 1 + .25 * d - .1 * h, 1 + .2 * d] }, steen: [0, 0, -TAU / 8 * klem((q - .5) / .25, 0, 1)], armL: [.35 + .5 * h - z, .1 + .2 * h, 0], armR: [.35 + .5 * h - z, .1 + .2 * h, 0], elleboogL: .3 + .4 * d, elleboogR: .3 + .4 * d, achterL: PV(.16 * h, z, .4 * h), achterR: PV(.16 * h, z, .4 * h) }; };
const padSlag = met(klap(PD, { ...PD, lijf: { p: [0, .5, -.05], r: [-.45, 0, 0], s: [.95, 1.08, .97] }, kop: [-.1, 0, 0], armL: [1.8, .8, 0], armR: [1.8, .8, 0], achterL: PV(.14, -.05, .5), achterR: PV(.14, -.05, .5) }, { ...PD, lijf: { p: [0, -.2, .14], r: [.22, 0, 0], s: [1.16, .78, 1.12] }, kop: [-.25, 0, 0], kin: { s: [1.2, .8, 1.3] }, armL: [1.2, 1.1, 0], armR: [1.2, 1.1, 0], elleboogL: .1, elleboogR: .1 }, { ...PD, lijf: { p: [0, -.05, .08], r: [.08, 0, 0], s: [1.05, .95, 1.03] }, armL: [.8, .5, 0], armR: [.8, .5, 0] }), q => ({ stofw: klem((q - .46) / .5, 0, 1) }));
const padRoep = met(klap(PD, { ...PD, lijf: { p: [0, -.06, -.04], r: [.12, 0, 0], s: [1.08, .92, 1.06] }, kop: [.2, 0, 0], kin: { s: [1.35, 1.7, 1.5] } }, { ...PD, lijf: { p: [0, .06, 0], r: [-.22, 0, 0], s: [.97, 1.05, .98] }, kop: [-.35, 0, 0], kin: { s: [.9, .8, .9] }, armL: [2.0, .9, 0], armR: [2.0, .9, 0], elleboogL: .3, elleboogR: .3 }), q => ({ mond: puls(q, .55, .2, .35) * 1.5, dag: puls(q, .55, .3, .4), kring: klem((q - .4) / .58, 0, 1), steen: [0, 0, -TAU / 8 * zacht(q < .875 ? q / .875 : 1)] }));

export default [
  def('j01', 17, 48, bouwDikkop, { loop: [8, dikLoop, .72], aanval: [8, dikSlag, 11, 4] }, { r: 8 }),
  def('j02', 18, 58, bouwBonen, { loop: [8, bonenLoop, { fps: 12 }], aanval: [8, bonenSlag, 11, 4] }, { r: 8 }),
  def('j03', 22, 42, bouwHapbloem, { loop: [8, hapLoop, .68], aanval: [8, hapSlag, 10, 4] }, { r: 8 }),
  def('j04', 18, 44, bouwGoudtor, { loop: [8, torLoop, .8], aanval: [8, torSlag, 12, 4] }, { r: 8 }),
  def('j05', 32, 30, bouwKlerk, { loop: [8, klerkLoop, .65], aanval: [8, klerkSlag, 11, 4], extra: [8, klerkSpuug, 11, 4] }, { r: 11 }),
  def('j06', 38, 27, bouwMiereneter, { loop: [8, mierLoop, .76], aanval: [8, mierSlag, 11, 4], extra: [8, mierTong, 11, 4] }, { r: 13 }),
  def('j07', 34, 33, bouwSlang, { loop: [8, slangLoop, .9], aanval: [8, slangBeet, 11, 4] }, { r: 11 }),
  def('j08', 38, 23, bouwSlokkelk, { loop: [8, slokLoop, .48], aanval: [8, slokSlag, 10, 4] }, { r: 13 }),
  def('j09', 34, 22, bouwTempelpop, { loop: [8, popLoop, .5], aanval: [8, popSlag, 10, 4] }, { r: 13 }),
  def('j10', 34, 78, bouwKat, { loop: [8, katLoop, 1.9], aanval: [8, katSlag, 12, 4] }, { r: 13 }),
  def('j11', 42, 76, bouwJockey, { loop: [8, jockLoop, 1.4], aanval: [8, jockSlag, 12, 4] }, { r: 12 }),
  def('j12', 42, 30, bouwGordel, { loop: [8, gordelLoop, .8], aanval: [8, gordelSlag, 11, 4] }, { r: 14 }),
  def('j13', 46, 19, bouwKokos, { loop: [8, kokosLoop, .6], aanval: [8, kokosSlag, 10, 4] }, { r: 15 }),
  def('j14', 42, 30, bouwMasker, { loop: [8, maskerLoop, { fps: 6 }] }, { r: 12 }),
  def('j15', 36, 44, bouwToekan, { loop: [8, toekanLoop, { fps: 14 }], aanval: [8, toekanPik, 11, 4], extra: [8, toekanSpuug, 11, 4] }, { r: 11 }),
  def('j16', 34, 66, bouwLibel, { loop: [8, libelLoop, { fps: 11 }] }, { r: 10 }),
  def('j17', 36, 38, bouwZweef, { loop: [8, zweefLoop, { fps: 9 }] }, { r: 12 }),
  def('j18', 32, 27, bouwRegen, { loop: [8, regenLoop, .68], aanval: [8, regenSlag, 11, 4], extra: [8, regenHeel, 9, 4] }, { r: 11, H: 1.75 }),
  def('j19', 42, 20, bouwKameleon, { loop: [8, kamLoop, .64], aanval: [8, kamSlag, 10, 4], extra: [8, kamZegen, 9, 4] }, { r: 13 }),
  def('j20', 76, 14, bouwTempel, { loop: [8, tempelLoop, .4], aanval: [8, tempelSlag, 9, 4] }, { r: 20 }),
  def('j21', 72, 17, bouwWurgvijg, { loop: [8, vijgLoop, 1], aanval: [8, vijgSlag, 9, 4], extra: [8, vijgTrek, 9, 4] }, { r: 20 }),
  def('j22', 80, 15, bouwPad, { loop: [8, padLoop, .4], aanval: [8, padSlag, 9, 4], extra: [8, padRoep, 8, 4] }, { r: 24 })
];
