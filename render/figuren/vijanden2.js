/* Dijkwacht: vijanden, tweede groep. Eigen ontwerp.
   vij-sj Veensjamaan, vij-sp Grotspin, vij-spk Spinnetje, vij-ru Zwijnruiter, vij-gh Dwaalspook, vij-sk Grafwachter, vij-ak Askrijger,
   en de veldheren vij-b4 Spinnenmoeder, vij-b5 Zwijnenhoofdman, vij-b6 Moerasheks, vij-b7 Grafkoning.
   Animaties: loop (lus), aanval (raak op 4 / 9), extra (helen of roepen), rust (bottenhoop van de grafwachters), herrijs (opstaan uit de hoop),
   sterf (een keer; raak = het lijf raakt de grond; bij de grafwachters is dat het beeld waarop de bottenhoop er ligt). */
import { THREE, Figuur, TAU, bol, capsule, doos, cilinder, kegel, ring, bolkap, bolstuk, draai, pers, buis, groep, gloed, fxMat, spoor, lint, slang, kettingbotten, stof, leer, metaal, lichtgevend, mat } from '../lib/figuur.js';
import { mens, gezicht, opHoofd } from '../lib/mens.js';
import { zwaard, schild, cape, riem, schouderstuk } from '../lib/uitrusting.js';
import { sleutels, plus, loopbenen, golf, puls, klem, zacht, uit, aan, recht, veer } from '../lib/animatie.js';
import { rafelrok, kroon, vlam, schedel, botstuk, ijl, opFx, effectlicht, randlijn, spooklijf, spin, spinLoop, spinBeet, spinSterf, zwijn, zwijnDraf, IVOOR } from '../lib/wezen2.js';
import { omval, rol, tril, wolkjes, totRust } from '../lib/wezen.js';

const PI = Math.PI, ZIJ = [['L', 1], ['R', -1]], GOUD = 0xf5c838, GIFGROEN = 0x7dff8f, GRAFGROEN = 0x8cffc8;
const boogH = (a, b) => [PI / 2, 0, PI / 2 - a / 2 + (b || 0)];      // liggende ringboog, gecentreerd op de voorkant (+Z)
/** een lichtkring op de grond die uitdijt (helen, roepen). Regelaar `naam`: 0..1. */
function grondkring(f, naam, kleur, straal = .72) {
  const m = fxMat(kleur, .8), k = ring(1, .05, m, { rot: [PI / 2, 0, 0], pos: [0, .03, 0], fx: true }), m2 = fxMat(kleur, .5), k2 = ring(1, .03, m2, { rot: [PI / 2, 0, 0], pos: [0, .03, 0], fx: true });
  f.hang('wortel', k, k2);
  f.regelaar(naam, 0, w => { k.visible = k2.visible = w > .02 && w < .99; k.scale.setScalar(straal * (.3 + .7 * w)); k2.scale.setScalar(straal * (.15 + .6 * w)); m.opacity = .85 * Math.sin(PI * w); m2.opacity = .6 * Math.sin(PI * w); });
}

/* ================= spinnen: Spinnetje, Grotspin, Spinnenmoeder ================= */
const SPIN = [
  { kleur: { lijf: 0x3a2f52, kop: 0x4b3e68, poot: 0x43375c, band: 0x8068a8 }, dik: 1.55, achter: .8, ogen: 1.5, tand: 1.1, teken: false, boven: .46, onder: .62, hoog: .42, stand: [[.42, .74], [.56, .36], [.58, -.14], [.46, -.6]] },
  { stand: [[.46, .9], [.62, .42], [.64, -.2], [.5, -.78]] },
  { kleur: { lijf: 0x2a2038, band: 0x7c4ea0 }, dik: 1.24, achter: 1.24, tand: 1.5, ogen: 1.15, boven: .6, onder: .84, hoog: .56, stand: [[.5, .98], [.7, .46], [.72, -.22], [.56, -.86]] }
];
function bouwSpin(rang) {
  const f = spin(SPIN[rang]);
  if (rang === 2) {
    const A = 1.24, ar = .47 * A, ac = [0, .12 * A, -.5 * A], goud = metaal(GOUD), been = mat(IVOOR, { ruw: .6 }), donker = stof(0x3d3150), roze = lichtgevend(0xff5a8a, 1.2);
    const kr = kroon({ straal: .215, punten: 5, hoog: .3, steen: 0xff5a8a, draai: .5 }); kr.position.set(0, .13, -.05); kr.rotation.x = -.2; f.hang('kop', kr);
    for (const [x, z, h] of [[.24, .3, .24], [-.24, .3, .24], [.33, -.02, .28], [-.33, -.02, .28], [.24, -.36, .24], [-.24, -.36, .24], [0, -.52, .22]]) {      // stekels op het achterlijf
      const ny = Math.sqrt(Math.max(.05, 1 - (x / ar) ** 2 - (z / (ar * 1.16)) ** 2)) * ar * .9, s = kegel(.07, h, been, { pos: [x, ac[1] + ny + h * .3, ac[2] + z], zijden: 8 }); s.rotation.set(z * .9, 0, -x * 1.6); f.hang('achter', s);
    }
    const ei = mat(0xefe9f7, { ruw: .25, spiegel: .8 });      // eierzak onder het achterlijf
    for (const [x, y, z, r] of [[0, -.24, -1.2, .14], [.17, -.3, -1.04, .13], [-.17, -.3, -1.04, .13], [.1, -.06, -1.33, .12], [-.1, -.05, -1.32, .12], [0, -.38, -.86, .12]]) f.hang('achter', bol(r, ei, { pos: [x, y, z] }));
    const broed = gloed(0xd9a0ff, 1.2, 0, { kern: .1 }); broed.position.set(0, -.2, -1.2); f.hang('achter', broed);
    f.regelaar('broed', 0, w => { broed.visible = w > .02; broed.material.uniforms.sterkte.value = .75 * w; broed.scale.setScalar(.8 + .9 * w); });
    for (const [x, y, z, ry] of [[-.34, ac[1] + ar * .55, ac[2] - .12, -1.2], [.3, ac[1] + ar * .6, ac[2] + .26, .9], [-.2, ac[1] + ar * .62, ac[2] - .52, -2.2]]) {      // jongen die meerijden
      const j = groep({ pos: [x, y, z], rot: [0, ry, 0] }, bol(.1, donker, { schaal: [1, .8, 1.15] }), bol(.07, donker, { pos: [0, .01, .12] }), bol(.028, roze, { pos: [.035, .04, .17], schaduw: false }), bol(.028, roze, { pos: [-.035, .04, .17], schaduw: false }));
      for (const s of [1, -1]) for (const dz of [-.05, .03, .1]) j.add(capsule(.018, .1, donker, { pos: [s * .12, -.02, dz], rot: [0, 0, s * 1.0] }));
      f.hang('achter', j);
    }
    for (const n of ['0L', '0R', '1L', '1R', '2L', '2R', '3L', '3R']) f.hang('poot' + n, cilinder(.096, .096, .07, goud, { pos: [0, -.2, 0], zijden: 14 }));
  }
  return f.klaar();
}
const MOEDER_RUST = { r: [0, 0, 0], s: [1, 1, 1] };
const moederRoep = q => ({ ...sleutels(q, [      // eieren leggen: het achterlijf gaat omhoog en perst
  [0, { achter: MOEDER_RUST }],
  [.28, { lijf: { p: [0, .1, .06], r: [.2, 0, 0] }, achter: { r: [-.5, 0, 0], s: [1.05, 1.08, 1.02] }, kop: [.2, 0, 0], kaakL: [0, 0, .5], kaakR: [0, 0, -.5], stap3L: [0, 0, .12], stap3R: [0, 0, .12] }, uit],
  [.5, { lijf: { p: [0, -.05, 0], r: [.1, 0, 0] }, achter: { r: [-.32, 0, 0], s: [1.14, .88, 1.06] }, kop: [.1, 0, 0], kaakL: [0, 0, .2], kaakR: [0, 0, -.2], stap3L: [0, 0, .12], stap3R: [0, 0, .12] }, aan],
  [.72, { lijf: { p: [0, .04, 0], r: [.14, 0, 0] }, achter: { r: [-.42, 0, 0], s: [.95, 1.1, 1] }, kop: [.15, 0, 0], kaakL: [0, 0, .4], kaakR: [0, 0, -.4], stap3L: [0, 0, .06], stap3R: [0, 0, .06] }, uit],
  [1, { achter: MOEDER_RUST }]]), broed: puls(q, .52, .3, .4) });
const spinDef = (id, rang, o) => ({ id, cel: o.cel, zoom: o.zoom, veld: o.veld, bouw: () => bouwSpin(rang), anim: {
  loop: { beelden: 8, fps: o.fps, lus: true, pose: q => spinLoop(q, o.loop), snelheid: [0, 0, 1] },
  aanval: { beelden: 9, fps: o.slag ?? 12, raak: 4 / 9, pose: q => spinBeet(q, o.beet) },
  ...(rang === 2 ? { extra: { beelden: 8, fps: 8, raak: .5, pose: moederRoep } } : {}) } });

/* ================= Zwijnruiter en Zwijnenhoofdman ================= */
function speer(o = {}) {      // langs +Y, de greep in de oorsprong
  const L = o.lengte ?? 1.25, hout = leer(o.hout ?? 0x8a5a33, { ruw: .7 }), staal = o.staal ?? metaal(0xc9ced6, { ruw: .3 }), b = o.blad ?? 1;
  const g = groep({}, cilinder(.04, .04, L + .62, hout, { pos: [0, (L - .62) / 2, 0], zijden: 10 }), bol(.055, hout, { pos: [0, -.62, 0] }),
    pers([[-.085 * b, .02], [-.06 * b, .2 * b], [0, .38 * b], [.06 * b, .2 * b], [.085 * b, .02], [0, -.06]], .05, staal, { rand: .02, pos: [0, L, 0] }),
    cilinder(.055, .055, .08, o.band ?? metaal(0x6a6f7a), { pos: [0, L - .03, 0], zijden: 10 }));
  if (o.vleugels) for (const s of [1, -1]) g.add(pers([[0, 0], [s * .22, .1], [s * .26, .26, s * .3, .16], [s * .1, .12], [0, .14]], .045, staal, { rand: .018, pos: [0, L - .02, 0] }));
  return g;
}
function bouwRuiter(rang) {
  const baas = rang === 2, m = baas ? 1.3 : 1.15, huid = stof(0x9aa56e), tuniek = stof(baas ? 0x7a2f2a : 0x5a6a3a), leerD = leer(0x4a3526), ijzer = metaal(0x6f6a60, { ruw: .5 }), ijzerD = metaal(0x4f4b46, { ruw: .55 });
  const goud = metaal(GOUD), ivoor = mat(IVOOR, { ruw: .5 }), rood = stof(0xc03a30, { dubbel: true, ruw: .75 });
  const f = mens({ maat: baas ? { kop: .39 } : { spoor: .15, boven: .25, onder: .23, romp: .45, schouder: .29, schouderH: .34, arm: .23, pols: .21, kop: .38 }, zonder: baas ? [] : ['romp'],
    kleur: { huid, lijf: baas ? ijzerD : tuniek, mouw: tuniek, onderarm: leerD, hand: huid, broek: stof(0x4f4534), been: leerD, laars: leer(0x3a2a1c) } });
  if (!baas) f.hang('romp', draai([[.06, -.03], [.235, 0], [.275, .11], [.28, .24], [.235, .36], [.125, .44], [.02, .47]], tuniek, { schaal: [.95, 1, .78] }));
  gezicht(f, { wenkbrauw: 0x2c2a1e, frons: .42, neus: 0x7f8c58, mond: 0x3a3a22, browdik: 1.35, oogmaat: .95 });
  const c = f.kop.c, r = f.kop.r + .045;
  for (const s of [1, -1]) {
    f.hang('hoofd', kegel(.034, .11, ivoor, { pos: opHoofd(f, s * .22, -.36, 1.02), zijden: 8, schaduw: false }));      // onderkaaktanden
    const oor = kegel(.08, .24, huid, { pos: opHoofd(f, s * 1.5, .0, 1.12), schaal: [1, 1, .5], zijden: 8 }); oor.rotation.z = -s * 1.25; f.hang('hoofd', oor);
  }
  const helm = groep({ pos: c }, bolkap(r, baas ? ijzerD : ijzer, { hoek: 1.2 }), ring(r * Math.sin(1.2), .038, baas ? goud : ijzerD, { pos: [0, r * Math.cos(1.2), 0], rot: [PI / 2, 0, 0] }),
    doos(.075, .26, .05, baas ? goud : ijzerD, { rond: .02, pos: [0, r * .2, r * .96], rot: [-.12, 0, 0] }));
  if (baas) {
    const kr = kroon({ straal: r * .86, punten: 6, hoog: .2, steen: 0xff5a3a, draai: .5 }); kr.position.set(0, r * .46, 0); helm.add(kr);
    for (const s of [1, -1]) { const h1 = kegel(.1, .34, ivoor, { pos: [s * (r + .1), .2, -.02], zijden: 10 }); h1.rotation.z = -s * 1.0; const h2 = kegel(.075, .34, ivoor, { pos: [s * (r + .3), .43, -.02], zijden: 10 }); h2.rotation.z = -s * .15; helm.add(h1, h2, bol(.085, ivoor, { pos: [s * (r + .24), .28, -.02] })); }
  } else helm.add(kegel(.07, .2, ijzerD, { pos: [0, r + .06, 0], zijden: 8 }));
  f.hang('hoofd', helm);
  f.hang('romp', riem({ mat: leerD, gesp: baas ? goud : ijzer, straal: baas ? .3 : .265, hoogte: .02 }));
  if (baas) {
    f.hang('romp', ring(.27, .09, stof(0x8a7a62, { ruw: 1 }), { pos: [0, .52, -.01], rot: [PI / 2, 0, 0], schaal: [1, .9, 1] }), bol(.07, goud, { pos: [0, .34, .25], schaal: [1, 1, .6] }),
      buis([[-.2, .5, .14], [-.1, .4, .24], [0, .36, .26], [.1, .4, .24], [.2, .5, .14]], .022, goud));
    for (const [z, s] of ZIJ) { f.hang('arm' + z, schouderstuk(s, { mat: ijzerD, rand: goud, straal: .2 }), kegel(.06, .2, ivoor, { pos: [s * .1, .18, 0], rot: [0, 0, -s * .5], zijden: 8 })); f.hang('elleboog' + z, cilinder(.115, .1, .12, ijzerD, { pos: [0, -.14, 0] })); }
    cape(f, 'cape', 'romp', [0, .5, -.21], { lengte: .22, kleur: 0x8a2a24, rand: .04, breedtes: [.26, .36, .42, .45, .44] });
  } else {
    f.hang('armR', bol(.15, leerD, { pos: [-.02, .03, 0], schaal: [1.1, .75, 1.15] }), bol(.04, ijzer, { pos: [-.1, .09, 0] }));
    f.hang('romp', buis([[-.24, .4, .1], [-.1, .32, .22], [.06, .18, .23], [.2, .05, .18]], .028, leerD));
  }
  zwijn(f, { maat: m, slagtand: baas ? 1.4 : 1, pantser: baas, kleur: baas ? { vacht: 0x5f4838, rug: 0x41302a, dek: 0x7a2420 } : {} });
  f.g.zadel.add(f.g.heup); f.g.heup.position.set(0, .16, 0); f.info.heup.rustP.copy(f.g.heup.position);      // de ruiter zit op het zadel
  // speer met wimpel in de rechterhand
  const L = baas ? 1.5 : 1.22;
  f.hang('greepR', speer({ lengte: L, blad: baas ? 1.3 : 1, vleugels: baas, band: baas ? goud : undefined }));
  f.bot('wimpelvoet', 'greepR', [0, L - .2, 0], { rust: [0, 0, PI / 2] });
  const wb = kettingbotten(f, 'wimpel', 'wimpelvoet', [0, -.03, 0], 3, .14, { wijs: -1 });
  f.ketting('wimpel', { schakels: wb, wijs: -1, sleep: .08, wind: .25, golven: 2, windZ: .3, max: .7, traag: .04 });
  lint(f, wb, { breedtes: [.15, .12, .07, .012], mat: rood, punt: [0, -.14, 0], stappen: 10, kolommen: 4 });
  if (baas) {      // vaandel achter op het zadel
    f.bot('vaandel', 'zadel', [0, .12, -.3 * m], { rust: [-.14, 0, 0] });
    f.hang('vaandel', cilinder(.04, .045, 2.0, leer(0x5a3a22), { pos: [0, 1.0, 0], zijden: 10 }), bol(.09, goud, { pos: [0, 2.04, 0] }),
      kegel(.05, .26, ivoor, { pos: [0, 2.1, .12], rot: [.9, 0, 0], zijden: 8 }), kegel(.05, .26, ivoor, { pos: [0, 2.1, -.12], rot: [-.9, 0, 0], zijden: 8 }), cilinder(.03, .03, .1, goud, { pos: [0, 1.52, 0] }));
    f.bot('vlagvoet', 'vaandel', [0, 1.72, -.03], { as: { x: [0, 1, 0], y: [0, 0, 1] } });
    const vb = kettingbotten(f, 'vlag', 'vlagvoet', [0, 0, 0], 4, .2, { wijs: -1 });
    f.ketting('vlag', { schakels: vb, wijs: -1, sleep: .06, wind: .2, golven: 1, windZ: .25, max: .6, traag: .06 });
    lint(f, vb, { breedtes: [.27, .27, .26, .25, .22], mat: stof(0xb5302a, { dubbel: true, ruw: .75 }), punt: [0, -.2, 0], stappen: 12, kolommen: 6, rand: .09, schulpen: 2 });
    f.hang(vb[1], bol(.11, stof(0xf0e2b8, { ruw: .7 }), { pos: [0, -.02, .012], schaal: [1, 1, .12], schaduw: false }), bol(.11, stof(0xf0e2b8, { ruw: .7 }), { pos: [0, -.02, -.012], schaal: [1, 1, .12], schaduw: false }));
  }
  return f.klaar();
}
const zit = (baas, q, w = 1) => {      // de ruiter: benen om het zwijn, speer omhoog, deint mee
  const v = baas ? [.6, .36, .02] : [.47, .3, .02];
  return { stapL: { doel: [v[0], v[1], v[2]], in: 'zwijn', kantel: .4, knik: [1, .5, .8] }, stapR: { doel: [-v[0], v[1], v[2]], in: 'zwijn', kantel: .4, knik: [-1, .5, .8] },
    heup: { p: [0, .035 * w * golf(q * 2, -.12), 0], r: [.14 + .05 * w * golf(q * 2, -.05), -.25, 0] }, romp: [.06 + .05 * w * golf(q * 2, -.2), -.15, 0], hoofd: [-.14 + .05 * w * golf(q * 2, -.3), .1, 0],
    grijpR: { doel: [-.42, .27 + .025 * w * golf(q * 2, -.3), .26], in: 'romp', wijs: [-.1, 1, .16 + .06 * w * golf(q * 2, -.35)], knik: [-1, -.5, -.5] },
    grijpL: { doel: [.14, .2, .36], in: 'romp', knik: [1, -.8, -.2] } };
};
const ruLoop = (baas, o) => q => ({ ...zwijnDraf(q, o), ...zit(baas, q) });
const ruStoot = baas => q => { const z = zit(baas, 0, 0); return sleutels(q, [      // het zwijn zet zich schrap en stoot met de slagtanden omhoog, de ruiter steekt
  [0, { ...z, zwijn: { p: [0, 0, 0], r: [0, 0, 0] }, zkop: [0, 0, 0] }],
  [.26, { ...z, zwijn: { p: [0, -.04, -.2], r: [-.08, 0, 0] }, zkop: [.5, 0, 0], zoorL: [-.4, 0, 0], zoorR: [-.4, 0, 0], heup: { p: [0, 0, 0], r: [-.02, -.45, 0] }, romp: [-.12, -.3, 0], hoofd: [0, .4, 0],
    grijpR: { doel: [-.5, .46, -.12], in: 'romp', wijs: [-.12, .5, .86], knik: [-1, .2, -.4] } }, uit],
  [.444, { ...z, zwijn: { p: [0, .03, .2], r: [-.1, 0, 0] }, zkop: [-.6, 0, 0], zoorL: [.3, 0, 0], zoorR: [.3, 0, 0], heup: { p: [0, .03, 0], r: [.32, -.1, 0] }, romp: [.22, .1, 0], hoofd: [-.2, 0, 0],
    grijpR: { doel: [-.36, .34, .56], in: 'romp', wijs: [.06, -.78, .62], knik: [-1, -.4, -.2] }, stapAL: [0, 0, -.04], stapAR: [0, 0, -.04], stapVL: [0, .08, .18, -.3], stapVR: [0, .1, .2, -.3] }, aan],
  [.62, { ...z, zwijn: { p: [0, 0, .16], r: [.04, 0, 0] }, zkop: [-.3, 0, 0], heup: { p: [0, 0, 0], r: [.26, -.1, 0] }, romp: [.18, .05, 0], hoofd: [-.15, 0, 0],
    grijpR: { doel: [-.36, .32, .52], in: 'romp', wijs: [.05, -.7, .7], knik: [-1, -.4, -.2] }, stapVL: [0, 0, .18], stapVR: [0, 0, .2] }, uit],
  [1, { ...z, zwijn: { p: [0, 0, 0], r: [0, 0, 0] }, zkop: [0, 0, 0] }]]); };

/* ================= Veensjamaan en Moerasheks ================= */
function bouwSjamaan(rang) {
  const heks = rang === 2, paars = 0x4a3f6b, donker = 0x3a3058, been = mat(IVOOR, { ruw: .7 }), inkt = mat(0x1f1a2e, { ruw: 1 });
  const gewaad = stof(paars), gewaad2 = stof(paars, { dubbel: true }), kapstof = stof(donker, { dubbel: true }), huid = stof(0x93a383), hout = leer(0x6b4526, { ruw: .75 }), bruin = leer(0x3a2a1c), goud = metaal(0xc9a23a, { ruw: .5 });
  const f = mens({ zonder: ['hoofd'], maat: heks ? { buik: 1.2, schouder: .37 } : {}, kleur: { lijf: gewaad, mouw: gewaad, hand: huid, broek: stof(0x2e2744), been: bruin, laars: bruin } }), c = f.kop.c, r = f.kop.r, w = heks ? 1.14 : 1;
  // gewaad met gerafelde zoom, wijde mouwen, schoudermantel en een riem met tanden
  f.hang('heup', rafelrok([[.48 * w, -.5], [.44 * w, -.3], [.36 * w, -.08], [.29 * w, .07]], gewaad2, { tanden: 9, diep: .1, schaal: [1, 1, .9] }),
    rafelrok([[.5 * w, -.34], [.46 * w, -.2], [.38 * w, -.02]], stof(0x5a4d80, { dubbel: true }), { tanden: 6, diep: .12, start: PI - 1.1, boog: 2.2, schaal: [1, 1, .9] }),
    ring(.452 * w, .024, stof(0x7c6cab), { pos: [0, -.36, 0], rot: [PI / 2, 0, 0], schaal: [1, .9, 1] }));
  f.hang('romp', riem({ mat: leer(0x6b4526), gesp: been, hoogte: .03 }));
  for (const x of [-.14, 0, .14]) f.hang('romp', kegel(.042, .14, been, { pos: [x, -.07, .265 - Math.abs(x) * .2], rot: [PI, 0, 0], zijden: 8 }));
  for (const [z] of ZIJ) f.hang('elleboog' + z, draai([[.175, -.27], [.14, -.12], [.1, .02]], gewaad2, {}));
  f.hang('romp', rafelrok([[.45 * w, .27], [.42 * w, .37], [.3 * w, .5], [.17, .57]], kapstof, { tanden: 8, diep: .08, schaal: [1, 1, .88] }));
  if (heks) f.hang('romp', rafelrok([[.6, .16], [.55, .3], [.4, .46]], stof(0x2c2444, { dubbel: true }), { tanden: 11, diep: .1, schaal: [1, 1, .88] }));
  cape(f, 'mantel', 'romp', [0, .5, -.2], { lengte: heks ? .24 : .21, kleur: donker, rand: .05, breedtes: [.22, .3, .35, .37, .36] });
  const sk0 = schedel({ r: .085, been }); f.hang('heup', groep({ pos: [-.3, 0, .16], rot: [0, -.9, 0] }, sk0.kop), cilinder(.012, .012, .1, bruin, { pos: [-.3, .1, .16] }));      // schedeltje aan de riem
  // hoofd: benen masker in een puntkap
  f.hang('hoofd', bol(r * .97, inkt, { pos: c }), bolstuk(r + .016, been, [-.85, .85], [.88, 2.35], { pos: c }));
  for (const s of [1, -1]) {
    const o = bol(.078, inkt, { pos: opHoofd(f, s * .36, .12, 1.045), schaal: [1.3, .8, .4], schaduw: false }); o.rotation.set(0, s * .36, s * .3, 'YXZ'); f.hang('hoofd', o);
    if (heks) f.hang('hoofd', bol(.036, lichtgevend(GIFGROEN, 1.6), { pos: opHoofd(f, s * .36, .12, 1.08), schaduw: false }));
    f.hang('hoofd', capsule(.017, .09, mat(0x9a3f33, { ruw: .8 }), { pos: opHoofd(f, s * .4, -.13, 1.045), schaduw: false }));
  }
  for (const k of [-1, 0, 1]) f.hang('hoofd', doos(.028, .11, .03, inkt, { rond: .01, pos: opHoofd(f, k * .13, -.41, 1.04), schaduw: false }));
  const R = r + .075, gat = 2.1, kp = groep({ pos: [c[0], c[1] + .01, c[2] - .04] }, bolkap(R, kapstof, { hoek: 2.25, opening: gat, schaal: [1.02, 1, 1.04] }));
  for (const s of [1, -1]) { const p = []; for (let t = .12; t <= 2.26; t += .2) p.push([Math.sin(s * gat / 2) * Math.sin(t) * R * 1.03, Math.cos(t) * R * 1.01, Math.cos(gat / 2) * Math.sin(t) * R * 1.05]); kp.add(buis(p, .042, stof(0x5c4e86))); }
  f.hang('hoofd', kp);
  const pt = kettingbotten(f, 'punt', 'hoofd', [c[0], c[1] + r * .72, c[2] - .13], 3, .2, { wijs: 1, rust: [-.42, 0, 0], krul: [-.32, 0] });
  f.ketting('punt', { schakels: pt.slice(1), wijs: 1, sleep: .1, traag: .05, max: .45, wind: .04, stijf: [.6, 1.2] });
  slang(f, pt, { stralen: [.38, .29, .17, .05], mat: stof(donker), punt: [0, .2, 0], zijden: 18, stappen: 16 });
  // staf met schedel en gifgroene vlam
  const L = heks ? 1.2 : 1.0, sr = heks ? .17 : .135, stok = groep({},
    buis([[0, -.86, 0], [.025, -.4, 0], [-.02, .1, .01], [.03, .55, 0], [0, L, 0]], .046, hout, { stappen: 24 }), bol(.06, hout, { pos: [0, -.86, 0] }),
    ring(.06, .024, bruin, { pos: [0, .15, 0], rot: [PI / 2, 0, 0] }), ring(.06, .024, bruin, { pos: [0, -.13, 0], rot: [PI / 2, 0, 0] }));
  const sk = schedel({ r: sr, oog: GIFGROEN, gloei: 1.5, been });
  stok.add(groep({ pos: [0, L + sr * .8, 0], rot: [0, -PI / 2, 0] }, sk.kop, groep({ pos: [0, -sr * .62, sr * .12] }, sk.kaak)));
  const vl = vlam(f, 'vlam', { kleur: GIFGROEN, kern: 0xf4ffe0, punt: 0x2fae58, maat: heks ? 1.05 : .82 }); vl.position.set(0, L + sr * 1.7, 0); stok.add(vl);
  if (heks) for (const s of [1, -1]) { const gewei = buis([[0, L + sr * 1.2, s * .1], [0, L + sr * 2.0, s * .26], [0, L + sr * 3.0, s * .3]], .028, been); stok.add(gewei, kegel(.028, .14, been, { pos: [0, L + sr * 2.3, s * .37], rot: [s * .9, 0, 0], zijden: 6 })); }
  f.hang('greepR', stok);
  grondkring(f, 'kring', GIFGROEN, .62);
  if (heks) {      // tekens van rang: kroon van been en goud, hoge kraag, schedels op de schouders, grijze lokken, lantaarn
    const kr = kroon({ straal: R * .93, punten: 7, hoog: .34, goud, punt: been, steen: GIFGROEN, bol: false, dik: .05 }); kr.position.set(c[0], c[1] + R * .3, c[2] - .04); kr.rotation.x = -.1; f.hang('hoofd', kr);
    f.hang('romp', draai([[.3, .5], [.43, .64], [.52, .86]], stof(0x2c2444, { dubbel: true }), { start: PI - 1.35, boog: 2.7, glad: false }), ring(.52, .025, goud, { pos: [0, .86, 0], rot: boogH(2.7, PI), boog: 2.7 }));
    for (const [z, s] of ZIJ) {
      const ss = schedel({ r: .12, oog: GIFGROEN, been }); f.hang('arm' + z, groep({ pos: [s * .05, .1, .02], rot: [-.2, s * .7, 0] }, ss.kop));
      const hb = kettingbotten(f, 'lok' + z, 'hoofd', [s * .4, c[1] - .2, c[2] + .12], 3, .17, { wijs: -1, rust: [.1, 0, s * .2] });
      f.ketting('lok' + z, { schakels: hb, wijs: -1, sleep: .14, max: .6, wind: .05, stijf: [.5, 1, 1.3] });
      slang(f, hb, { stralen: [.07, .065, .05, .02], mat: stof(0xb9c4b4, { ruw: .8 }), punt: [0, -.16, 0] });
    }
    const lb = kettingbotten(f, 'lamp', 'heup', [-.36, -.02, .16], 2, .12, { wijs: -1 });
    f.ketting('lamp', { schakels: lb, wijs: -1, sleep: .3, max: .7, traag: .05 });
    f.hang(lb[0], cilinder(.014, .014, .14, goud, { pos: [0, -.06, 0], zijden: 6 }));
    f.hang(lb[1], cilinder(.085, .085, .03, goud, { pos: [0, 0, 0] }), cilinder(.085, .085, .03, goud, { pos: [0, -.2, 0] }), bol(.075, lichtgevend(GIFGROEN, 1.5), { pos: [0, -.1, 0], schaduw: false }), kegel(.07, .08, goud, { pos: [0, .05, 0] }),
      ...[0, 1, 2, 3].map(i => cilinder(.012, .012, .2, goud, { pos: [Math.sin(i * PI / 2 + .6) * .08, -.1, Math.cos(i * PI / 2 + .6) * .08], zijden: 6 })), gloed(GIFGROEN, .7, .5).translateY(-.1));
  }
  return f.klaar();
}
/** de staf als wandelstok: de punt staat een halve cyclus op de grond (en schuift met de grond mee naar achteren) en zwaait dan naar voren. */
function stokpose(q, pas, hand = [-.53, .93, .1], lang = .86) {
  const u = ((q % 1) + 1) % 1, s = (u - .5) / .5, tz = u < .5 ? hand[2] - .1 + pas * (.5 - 2 * u) : hand[2] - .1 - pas * .5 + pas * zacht(s), ty = u < .5 ? 0 : .1 * Math.sin(PI * s);
  const dx = -.04, dz = hand[2] - tz, hy = ty + Math.sqrt(Math.max(.01, lang * lang - dz * dz - dx * dx));
  return { doel: [hand[0], hy, hand[2]], wijs: [dx, hy - ty, dz], knik: [-1, -.5, -.5] };
}
const SJ_STA = { heup: { p: [0, -.03, 0], r: [.06, -.25, 0] }, romp: [.1, -.1, 0], hoofd: [.02, -.05, 0], stapL: [.03, 0, .08], stapR: [-.03, 0, -.06],
  grijpR: { doel: [-.53, .85, .1], wijs: [-.04, .85, .1], knik: [-1, -.5, -.5] }, armL: [.35, .1, 0], elleboogL: .8 };
const SJ = {
  loop: pas => q => { const b = loopbenen(q, { pas, til: .1, wip: .035, leun: .14, draai: .07, heupzwaai: .03 }), co = Math.cos(TAU * q);
    return { ...b, heup: plus(b.heup, { r: [0, -.25, 0] }), romp: plus(b.romp, [.08, -.1, 0]), hoofd: plus(b.hoofd, [.06, -.1, .04 * golf(q)]),
      grijpR: stokpose(q + .1, pas), armL: [.3 - .3 * co, .12, 0], elleboogL: .7 + .2 * co, vlam: q * 2 }; },
  aanval: q => ({ ...sleutels(q, [      // uithalen en met de brandende schedel naar voren stoten
    [0, SJ_STA],
    [.26, { ...SJ_STA, heup: { p: [0, -.04, -.06], r: [-.04, -.45, 0] }, romp: [-.12, -.3, 0], hoofd: [.05, .25, 0], grijpR: { doel: [-.44, 1.28, -.12], wijs: [-.1, .85, -.5], knik: [-1, .2, -.4] }, armL: [.9, .2, 0], elleboogL: .9 }, uit],
    [.444, { ...SJ_STA, heup: { p: [0, -.08, .1], r: [.1, -.25, 0] }, romp: [.16, -.05, 0], hoofd: [-.22, -.3, 0], stapL: [.03, 0, .24], grijpR: { doel: [-.32, 1.02, .34], wijs: [.1, .66, .75], knik: [-1, -.3, -.3] }, armL: [-.4, .3, 0], elleboogL: .5 }, aan],
    [.64, { ...SJ_STA, heup: { p: [0, -.07, .08], r: [.09, -.25, 0] }, romp: [.13, -.05, 0], hoofd: [-.18, -.3, 0], stapL: [.03, 0, .22], grijpR: { doel: [-.33, 1.0, .32], wijs: [.1, .74, .68], knik: [-1, -.3, -.3] }, armL: [-.3, .3, 0], elleboogL: .5 }, uit],
    [1, SJ_STA]]), vlam: q * 3, vlammaat: 1 + .6 * puls(q, .47, .1, .3) }),
  extra: q => ({ ...sleutels(q, [      // helen of roepen: staf en hand omhoog, de vlam laait op, een kring dijt uit over de grond
    [0, SJ_STA],
    [.3, { ...SJ_STA, heup: { p: [0, .02, 0], r: [-.04, -.3, 0] }, romp: [-.14, -.1, 0], hoofd: [-.3, -.1, 0], grijpR: { doel: [-.42, 1.36, .18], wijs: [0, 1, .04], knik: [-1, -.3, -.5] }, armL: [2.5, .45, 0], elleboogL: .25 }, uit],
    [.7, { ...SJ_STA, heup: { p: [0, .03, 0], r: [-.05, -.3, 0] }, romp: [-.1, -.06, .05], hoofd: [-.32, -.1, 0], grijpR: { doel: [-.42, 1.33, .2], wijs: [.03, 1, .06], knik: [-1, -.3, -.5] }, armL: [2.4, .5, 0], elleboogL: .3 }, zacht],
    [1, SJ_STA]]), vlam: q * 3, vlammaat: 1 + .55 * puls(q, .5, .32, .36), kring: klem((q - .18) / .74) })
};
const sjDef = (id, rang, o) => ({ id, cel: o.cel, zoom: o.zoom, veld: o.veld, bouw: () => bouwSjamaan(rang), anim: {
  loop: { beelden: 8, fps: o.fps, lus: true, pose: SJ.loop(o.pas), snelheid: [0, 0, .8] },
  aanval: { beelden: 9, fps: o.slag, raak: 4 / 9, pose: SJ.aanval },
  extra: { beelden: 8, fps: o.slag - 2, raak: .5, pose: SJ.extra } } });

/* ================= Dwaalspook ================= */
function bouwSpook() {
  const f = new Figuur(); effectlicht(f);
  f.bot('zweef', 'wortel', [0, 1.62, 0], { rust: [.1, -.5, 0] });
  const halo = gloed(0xbfe6ff, 2.7, .24, { kern: 0 }); halo.position.set(0, -.35, 0); halo.renderOrder = -2; f.hang('zweef', halo);
  spooklijf(f, 'zweef', { dekking: .9, vervaag: .62, vervaagTot: .5, lijn: 0x4f6a8e, lijndikte: .045, lijndekking: 1 });
  const donker = fxMat(0x25344e, .95), wit = fxMat(0xffffff, .95), nevel = ijl(0xdcecf8, { dekking: .9, gloei: .2, gloeikleur: 0xa8cff0 });
  for (const s of [1, -1]) {      // holle ogen en een open mond
    const a = s * .4, o = bol(.1, donker, { pos: [Math.sin(a) * .395, .09, Math.cos(a) * .395], schaal: [.85, 1.35, .3], fx: true }); o.rotation.set(0, a, -s * .22, 'YXZ'); o.renderOrder = 4;
    const g = bol(.03, wit, { pos: [Math.sin(a) * .42 - .03, .15, Math.cos(a) * .42], fx: true }); g.renderOrder = 5; f.hang('zweef', o, g);
  }
  const mond = bol(.085, donker, { pos: [0, -.17, .385], schaal: [.9, 1.4, .3], fx: true }); mond.renderOrder = 4; f.hang('zweef', mond);
  for (const [z, s, orde, rz] of [['L', 1, 0, .4], ['R', -1, 3, .12]]) {      // armen die voor het lijf uit tasten
    const st = kettingbotten(f, 'arm' + z, 'zweef', [s * .39, -.5, .12], 3, .21, { wijs: -1, rust: [-1.15, 0, rz], krul: [-.3, 0] });
    const arm = slang(f, st, { stralen: [.15, .125, .105, .09], mat: nevel, punt: [0, -.2, 0] }); opFx(arm, orde); randlijn(arm, { volgorde: orde - .5, dikte: .04, kleur: 0x4f6a8e, dekking: 1 });
    const hand = bol(.12, nevel, { pos: [0, -.25, 0], schaal: [1, 1.1, .9], fx: true }); hand.renderOrder = orde; f.hang(st[2], hand); randlijn(hand, { volgorde: orde - .5, dikte: .04, kleur: 0x4f6a8e, dekking: 1 });
    const schouder = bol(.17, nevel, { pos: [0, .02, -.04], fx: true }); schouder.renderOrder = orde; f.hang(st[0], schouder);
  }
  for (const [i, x, z, rz] of [[0, -.3, -.4, -.25], [1, .06, -.58, 0], [2, .36, -.36, .3]]) {      // slierten die achter het spook aan wapperen
    const st = kettingbotten(f, 'sliert' + i, 'zweef', [x, -1.2, z], 3, .2, { wijs: -1, rust: [.75, 0, rz], krul: [.12, 0] });
    f.ketting('sliert' + i, { schakels: st, wijs: -1, sleep: .22, wind: .3, golven: 1, windZ: .7, max: .9, traag: .06 });
    const N = 10, M = 4, l = lint(f, st, { breedtes: [.16, .13, .08, .02], mat: ijl(0xe9f4fb, { dekking: .85, dubbel: true, verloop: true, gloei: .2, gloeikleur: 0xa8cff0 }), punt: [0, -.2, 0], stappen: N, kolommen: M });
    const kl = []; for (let a = 0; a <= N; a++) for (let b = 0; b <= M; b++) kl.push(1, 1, 1, .8 * (1 - a / N) ** .8);
    l.geometry.setAttribute('color', new THREE.Float32BufferAttribute(kl, 4)); opFx(l, .5);
  }
  // gebroken boei met een eind ketting aan de pols (gewoon ijzer, dus met omlijning)
  const ijzer = metaal(0x7a8894, { ruw: .5 });
  f.hang('armR3', ring(.105, .03, ijzer, { pos: [0, -.12, 0], rot: [PI / 2, 0, 0] }));
  f.wortel.updateMatrixWorld(true);
  const bv = f.bot('boeivoet', 'armR3', [0, -.13, -.11]); bv.quaternion.copy(f.g.armR3.getWorldQuaternion(new THREE.Quaternion()).invert()); f.info.boeivoet.rustQ.copy(bv.quaternion);      // hangt recht omlaag, hoe de arm ook staat
  const kt = kettingbotten(f, 'boei', 'boeivoet', [0, 0, 0], 4, .105, { wijs: -1 });
  f.ketting('boei', { schakels: kt, wijs: -1, sleep: .3, max: .8, traag: .05, wind: .14, golven: 1 });
  kt.forEach((n, i) => f.hang(n, ring(.062, .022, ijzer, { pos: [0, -.05, 0], rot: [0, i % 2 ? PI / 2 : 0, 0], schaal: [.8, 1.25, 1] })));
  return f.klaar();
}
const spookLoop = q => ({ zweef: { p: [0, .07 * golf(q), 0], r: [.07 * golf(q, .2), .06 * golf(q, .1), .05 * golf(q, .35)] }, deining: q, sleep: .5,
  armR1: [.24 * golf(q, .1), 0, .1 * golf(q)], armR2: [.22 * golf(q, -.08), 0, 0], armR3: [.2 * golf(q, -.25), 0, 0],
  armL1: [.24 * golf(q, .6), 0, -.1 * golf(q, .5)], armL2: [.22 * golf(q, .42), 0, 0], armL3: [.2 * golf(q, .25), 0, 0] });

/* ================= Grafwachter en Grafkoning ================= */
function bouwGeraamte(rang) {
  const koning = rang === 2, been = mat(IVOOR, { ruw: .78 }), roest = metaal(0x7a6a5a, { ruw: .7, metaal: .35 }), roestD = metaal(0x5a4c40, { ruw: .75, metaal: .3 }), vlek = mat(0x9a5a2e, { ruw: .95 }), oudgoud = metaal(0xd2a83a, { ruw: .48 });
  const f = mens({ zonder: ['romp', 'bekken', 'armen', 'handen', 'benen', 'voeten', 'hoofd'], maat: { kop: .36 } }), P = f.maten, c = f.kop.c, r = .335, lap = stof(koning ? 0x5a2338 : 0x5c4a3c, { dubbel: true });
  // ribbenkast om een donkere kern, ruggengraat, borstbeen, sleutelbeenderen, bekken met lappen
  f.hang('romp', draai([[.07, -.02], [.14, .05], [.185, .2], [.195, .36], [.15, .48], [.06, .54]], stof(koning ? 0x3a2434 : 0x40362e), { schaal: [1, 1, .78] }),
    capsule(.05, .46, been, { pos: [0, .27, -.11] }), doos(.075, .34, .05, been, { rond: .02, pos: [0, .3, .175] }), capsule(.042, .5, been, { pos: [0, .5, 0], rot: [0, 0, PI / 2] }));
  for (const [y, R] of [[.13, .195], [.23, .22], [.33, .225], [.43, .2]]) f.hang('romp', ring(R, .035, been, { pos: [0, y, 0], rot: [PI / 2, 0, 0], schaal: [1, .8, 1] }));
  f.hang('heup', bol(.2, been, { pos: [0, .03, 0], schaal: [1.15, .6, .8] }), capsule(.05, .12, been, { pos: [0, .1, -.06] }),
    rafelrok([[.27, -.3], [.25, -.1], [.2, .05]], lap, { tanden: 5, diep: .1, start: -.95, boog: 1.9, schaal: [1, 1, .8] }), rafelrok([[.27, -.26], [.25, -.1], [.2, .05]], lap, { tanden: 4, diep: .1, start: PI - .8, boog: 1.6, schaal: [1, 1, .8] }));
  f.hang('romp', riem({ mat: leer(0x4a3526), gesp: koning ? oudgoud : roest, straal: .21, hoogte: 0 }));
  for (const [z] of ZIJ) {
    f.hang('arm' + z, botstuk(P.arm, .046, been)); f.hang('elleboog' + z, botstuk(P.pols, .04, been));
    f.hang('hand' + z, bol(.075, been, { pos: [0, -.03, 0], schaal: [.8, 1.1, 1] }), [-1, 0, 1].map(k => capsule(.02, .05, been, { pos: [k * .04, -.11, .02] })));
    f.hang('been' + z, botstuk(P.boven, .052, been)); f.hang('knie' + z, botstuk(P.onder, .046, been, 1.7));
    f.hang('voet' + z, bol(.06, been), doos(.13, .07, .27, been, { rond: .03, pos: [0, -.012, .08] }));
  }
  const sk = schedel({ r, oog: GRAFGROEN, gloei: koning ? 2 : 1.5, been });
  f.hang('hoofd', capsule(.045, .1, been, { pos: [0, -.02, -.05] }), groep({ pos: c }, sk.kop));
  f.bot('kaak', 'hoofd', [c[0], c[1] - r * .62, c[2] + r * .12]); f.hang('kaak', sk.kaak);
  // uitrusting, twee keer te maken: een keer aan het lijf en een keer in de bottenhoop
  const helmpje = () => groep({}, bolkap(r + .045, roest, { hoek: .98, schaal: [1, 1, 1.05] }), ring((r + .045) * Math.sin(.98), .032, roestD, { pos: [0, (r + .045) * Math.cos(.98), 0], rot: [PI / 2, 0, 0], schaal: [1, 1.05, 1] }),
    kegel(.065, .26, roestD, { pos: [0, r + .15, 0], zijden: 10 }),
    bol(.075, vlek, { pos: [-.2, r * .78, .14], schaal: [1, .5, 1], schaduw: false }), bol(.055, vlek, { pos: [.1, r * .9, -.12], schaal: [1, .5, 1], schaduw: false }));
  const kroontje = () => kroon({ straal: r * .9, punten: 6, hoog: .28, goud: oudgoud, steen: GRAFGROEN, draai: .5 });
  const wapen = () => { const g = koning ? zwaard({ lengte: 1.08, breedte: .19, kling: metaal(0xb4bda8, { ruw: .42 }), goud: oudgoud, greep: leer(0x3a2434), gloei: GRAFGROEN })
      : zwaard({ lengte: .86, breedte: .15, kling: metaal(0xa8a290, { ruw: .55, metaal: .4 }), goud: roestD, greep: leer(0x3a2a1c) });
    g.add(bol(.045, vlek, { pos: [.02, .42, .03], schaal: [1, 2, .3], schaduw: false }), bol(.035, vlek, { pos: [-.03, .68, .03], schaal: [1, 1.6, .3], schaduw: false }), bol(.04, vlek, { pos: [.025, .58, -.03], schaal: [1, 1.8, .3], schaduw: false })); return g; };
  const schildje = () => { if (koning) { const g = schild({ breed: .74, hoog: .92, veld: 0x4a2338, rand: oudgoud, band: 0x231a2e, knop: oudgoud, klinknagels: oudgoud }), s2 = schedel({ r: .11, oog: GRAFGROEN, been }); g.add(groep({ pos: [0, -.12, .12] }, s2.kop)); return g; }
    const hout = leer(0x7a6a4a, { ruw: .85 }), naad = mat(0x4a3d2a, { ruw: 1 });
    return groep({}, cilinder(.37, .37, .07, hout, { rot: [PI / 2, 0, 0] }), ring(.37, .042, roestD, {}), bol(.12, metaal(0xb98a3a, { ruw: .5 }), { pos: [0, 0, .05], schaal: [1, 1, .7] }),
      doos(.022, .62, .02, naad, { pos: [-.15, 0, .04], schaduw: false }), doos(.022, .62, .02, naad, { pos: [.15, 0, .04], schaduw: false }),
      [[-.25, .2], [.25, .2], [-.25, -.2], [.25, -.2]].map(([x, y]) => bol(.032, roestD, { pos: [x, y, .04] })), doos(.08, .3, .05, leer(0x4a3526), { pos: [0, 0, -.06] })); };
  if (koning) { const k = kroontje(); k.position.set(c[0], c[1] + r * .42, c[2]); f.hang('hoofd', k); } else f.hang('hoofd', groep({ pos: c }, helmpje()));
  f.hang('greepR', wapen());
  f.bot('schild', 'handL', [0, -.02, .06]); f.hang('schild', schildje());
  const verberg = [];
  if (koning) {      // mantel met bontkraag, schouderstukken, keten, polsbanden
    verberg.push(cape(f, 'cape', 'romp', [0, .52, -.2], { lengte: .26, kleur: 0x5a2338, rand: .06, breedtes: [.27, .38, .45, .49, .5] }));
    f.hang('romp', ring(.25, .09, stof(0xd3ccbc, { ruw: 1 }), { pos: [0, .54, -.02], rot: [PI / 2, 0, 0], schaal: [1, .9, 1] }),
      buis([[-.2, .5, .12], [-.1, .38, .2], [0, .33, .215], [.1, .38, .2], [.2, .5, .12]], .022, oudgoud), bol(.065, oudgoud, { pos: [0, .3, .22], schaal: [1, 1, .6] }), bol(.035, lichtgevend(GRAFGROEN, 1.3), { pos: [0, .3, .26], schaduw: false }));
    for (const [z, s] of ZIJ) { f.hang('arm' + z, schouderstuk(s, { mat: oudgoud, straal: .16, knop: oudgoud })); f.hang('elleboog' + z, cilinder(.07, .06, .13, oudgoud, { pos: [0, -.15, 0] })); f.hang('knie' + z, cilinder(.075, .065, .14, oudgoud, { pos: [0, -.16, 0] })); }
    grondkring(f, 'kring', GRAFGROEN, .6);
  }
  // de bottenhoop waarin hij uiteenvalt en waaruit hij weer opstaat
  f.bot('hoop', 'wortel', [0, 0, 0]); f.bot('hoopkop', 'hoop', [.04, .4, .04], { rust: [-.25, -.7, .2] });
  const s3 = schedel({ r: r * .95, oog: GRAFGROEN, been }); f.hang('hoopkop', s3.kop, groep({ pos: [0, -r * .95 * .62, r * .95 * .12], rot: [.35, 0, 0] }, s3.kaak));
  const los = (L, pos, rot) => groep({ pos, rot }, capsule(.048, L, been, { rot: [0, 0, PI / 2] }), bol(.075, been, { pos: [L / 2 + .03, 0, 0] }), bol(.075, been, { pos: [-L / 2 - .03, 0, 0] }));
  f.hang('hoop', los(.46, [-.2, .15, .16], [0, .55, .06]), los(.44, [-.14, .15, -.22], [0, -.6, -.05]), los(.38, [.22, .15, .12], [0, 1.35, .1]), los(.3, [.16, .24, -.26], [.2, .3, .3]), los(.3, [-.36, .08, -.02], [0, 1.2, 0]),
    ring(.2, .038, been, { pos: [.1, .2, -.2], rot: [1.2, .3, 0], boog: PI * 1.3 }), ring(.17, .038, been, { pos: [.24, .18, -.02], rot: [1.35, -.4, .4], boog: PI * 1.2 }), bol(.17, been, { pos: [0, .16, 0], schaal: [1.2, .6, .9] }));
  const zw = wapen(); zw.position.set(-.34, .05, -.5); zw.rotation.set(PI / 2, 0, -.22); const sc = schildje(); sc.position.set(.1, .05, -.08); sc.rotation.set(-PI / 2, 0, .4); f.hang('hoop', zw, sc);
  if (koning) { const k = kroontje(); k.position.set(0, r * .5, 0); k.rotation.set(.1, 0, .22); f.hang('hoopkop', k); } else { const h = helmpje(); h.position.set(-.12, .14, .56); h.rotation.set(.9, .2, -.3); f.hang('hoop', h); }
  const gl = gloed(GRAFGROEN, 1.9, .3, { kern: .05 }); gl.position.set(0, .3, 0); f.hang('hoop', gl);
  f.regelaar('hoopgloed', .5, w => { gl.material.uniforms.sterkte.value = .55 * w; gl.scale.setScalar(1.5 + .9 * w); });
  f.regelaar('hoop', 0, w => { const aan = w > .5; f.g.hoop.visible = aan; f.g.heup.visible = !aan; for (const m of verberg) m.visible = !aan; });
  f.klaar();
  spoor(f, 'veeg', SK.aanval, 'greepR', [0, .22, 0], [0, koning ? 1.2 : 1.0, 0], .25, .6, { kleur: koning ? 0xc8ffe4 : 0xf2f0e4, dekking: .85, staart: .2 });
  return f;
}
const SK_STA = {
  heup: { p: [0, -.05, 0], r: [.04, -.3, 0] }, romp: [.1, -.15, 0], hoofd: [-.16, .2, .06], kaak: [.12, 0, 0],
  stapL: [.03, 0, .15, 0, .15], stapR: [-.05, 0, -.12, 0, -.5],
  grijpR: { doel: [-.57, .86, .08], wijs: [-.3, .88, -.25], knik: [-1, -.5, -.5] },
  grijpL: { doel: [.2, .88, .42], wijs: [-.5, .1, .85], op: [0, 1, 0], knik: [1, -.8, -.2] }
};
const SK_LAAG = { heup: { p: [0, -.44, -.05], r: [.5, -.3, 0] }, romp: [.75, -.1, 0], hoofd: [.45, .2, 0], kaak: [.5, 0, 0], stapL: [.05, 0, .12, 0, .15], stapR: [-.07, 0, -.1, 0, -.5],
  grijpR: { doel: [-.5, .3, .25], wijs: [.1, .15, 1], knik: [-1, -.5, -.5] }, grijpL: { doel: [.3, .36, .42], wijs: [-.3, .5, .8], op: [0, 1, 0], knik: [1, -.8, -.2] } };
const SK = {
  loop: pas => q => {      // rammelend: stijve passen, hoofd en kaak klapperen mee
    const b = loopbenen(q, { pas, til: .15, wip: .05, leun: .14, draai: .16, heupzwaai: .035 }), co = Math.cos(TAU * q);
    return { ...b, heup: plus(b.heup, { r: [0, -.25, 0] }), romp: plus(b.romp, [.07 + .03 * golf(q * 4), 0, .05 * golf(q * 2, .1)]), hoofd: plus(b.hoofd, [-.1 + .07 * golf(q * 2, .3), .2, .1 * golf(q * 2, .05)]),
      kaak: [.17 + .15 * golf(q * 4, .1), 0, 0],
      grijpR: { doel: [-.57 + .02 * golf(q), .84 + .04 * golf(q * 2, .15), .1 - .12 * co], wijs: [-.3, .88, -.2 - .16 * co], knik: [-1, -.5, -.5] },
      grijpL: { doel: [.22, .88 + .03 * golf(q * 2, .3), .42 + .06 * co], wijs: [-.5, .1, .85], op: [0, 1, 0], knik: [1, -.8, -.2] } };
  },
  aanval: q => ({ ...sleutels(q, [
    [0, SK_STA],
    [.24, { heup: { p: [0, -.05, -.06], r: [-.03, -.55, 0] }, romp: [-.1, -.35, 0], hoofd: [.05, .75, 0], kaak: [.5, 0, 0], stapL: [.03, 0, .13, 0, .15], stapR: [-.05, 0, -.12, 0, -.5],
      grijpR: { doel: [-.42, 1.5, -.34], wijs: [-.25, .4, -.88], knik: [-1, .3, -.3] }, grijpL: { doel: [.3, .95, .36], wijs: [-.3, .1, .95], op: [0, 1, 0], knik: [1, -.8, -.2] } }, uit],
    [.36, { heup: { p: [0, -.07, .02], r: [.05, -.15, 0] }, romp: [.08, .05, 0], hoofd: [0, .15, 0], kaak: [.55, 0, 0], stapL: [.03, .06, .22, -.2, .1], stapR: [-.05, 0, -.12, 0, -.5],
      grijpR: { doel: [-.62, 1.28, .14], wijs: [-.5, .62, .6], knik: [-1, -.2, -.5] }, grijpL: { doel: [.38, .92, .26], wijs: [0, .1, 1], op: [0, 1, 0], knik: [1, -.8, -.2] } }, aan],
    [.444, { heup: { p: [0, -.09, .08], r: [.12, -.1, 0] }, romp: [.24, .05, 0], hoofd: [-.12, .3, 0], kaak: [.2, 0, 0], stapL: [.03, 0, .3, 0, .1], stapR: [-.05, 0, -.12, .25, -.5],
      grijpR: { doel: [-.2, .95, .62], wijs: [.3, -.4, .85], knik: [-1, -.3, -.2] }, grijpL: { doel: [.36, .9, .26], wijs: [-.2, .1, .97], op: [0, 1, 0], knik: [1, -.8, -.2] } }, recht],
    [.6, { heup: { p: [0, -.1, .09], r: [.14, -.05, 0] }, romp: [.27, .18, 0], hoofd: [-.12, .15, 0], kaak: [.1, 0, 0], stapL: [.03, 0, .3, 0, .1], stapR: [-.05, 0, -.12, .3, -.5],
      grijpR: { doel: [-.12, .6, .56], wijs: [.45, -.45, .77], knik: [-1, -.3, -.2] }, grijpL: { doel: [.38, .88, .22], wijs: [-.1, .1, .99], op: [0, 1, 0], knik: [1, -.8, -.2] } }, uit],
    [.8, { heup: { p: [0, -.06, .03], r: [.06, -.2, 0] }, romp: [.1, -.05, 0], hoofd: [-.05, .3, 0], kaak: [.3, 0, 0], stapL: [.03, 0, .2, 0, .12], stapR: [-.05, 0, -.12, 0, -.5],
      grijpR: { doel: [-.4, .8, .2], wijs: [-.1, .6, .75], knik: [-1, -.5, -.5] }, grijpL: { doel: [.3, .9, .32], wijs: [-.3, .1, .95], op: [0, 1, 0], knik: [1, -.8, -.2] } }, zacht],
    [1, SK_STA]]), veeg: q }),
  rust: q => ({ hoop: 1, hoopgloed: .55 + .35 * golf(q), hoopkop: { r: [.05 * golf(q, .2), .1 * golf(q), .06 * golf(q, .4)], p: [0, .015 * (1 + golf(q, .1)), 0] } }),
  herrijs: q => q < .3 ? { hoop: 1, hoopgloed: 1 + q, hoopkop: { r: [.1 * golf(q * 6), .3 * golf(q * 5), .12 * golf(q * 7)], p: [0, .5 * q, 0] } }
    : sleutels((q - .3) / .7, [[0, SK_LAAG], [.55, { ...SK_STA, heup: { p: [0, .03, 0], r: [-.06, -.3, 0] }, romp: [-.08, -.15, 0], hoofd: [-.2, .3, 0], kaak: [.6, 0, 0] }, uit], [1, SK_STA, zacht]]),
  extra: q => ({ ...sleutels(q, [      // de Grafkoning wekt zijn wachters: zwaard omhoog, kaak open, een kring trekt over de grond
    [0, SK_STA],
    [.3, { ...SK_STA, heup: { p: [0, -.02, 0], r: [-.06, -.4, 0] }, romp: [-.2, -.2, 0], hoofd: [-.35, .4, 0], kaak: [.7, 0, 0], grijpR: { doel: [-.46, 1.6, .02], wijs: [-.08, 1, .08], knik: [-1, -.2, -.5] } }, uit],
    [.72, { ...SK_STA, heup: { p: [0, -.01, 0], r: [-.05, -.4, 0] }, romp: [-.17, -.2, .04], hoofd: [-.33, .4, .05], kaak: [.6, 0, 0], grijpR: { doel: [-.46, 1.57, .04], wijs: [-.04, 1, .1], knik: [-1, -.2, -.5] } }, zacht],
    [1, SK_STA]]), kring: klem((q - .15) / .75) })
};
const skDef = (id, rang, o) => ({ id, cel: o.cel, zoom: o.zoom, veld: o.veld, bouw: () => bouwGeraamte(rang), anim: {
  loop: { beelden: 8, fps: o.fps, lus: true, pose: SK.loop(o.pas), snelheid: [0, 0, 1] },
  aanval: { beelden: 9, fps: o.slag, raak: 4 / 9, pose: SK.aanval },
  rust: { beelden: 4, fps: 6, lus: true, pose: SK.rust },
  herrijs: { beelden: 7, fps: 10, raak: 3 / 7, pose: SK.herrijs },
  ...(rang === 2 ? { extra: { beelden: 8, fps: 8, raak: .5, pose: SK.extra } } : {}) } });

/* ================= Askrijger ================= */
function bouwAskrijger() {
  const ijzer = metaal(0x4c403a, { ruw: .55, metaal: .5 }), zwart = metaal(0x302927, { ruw: .6, metaal: .45 }), plaat = metaal(0x6c594f, { ruw: .48, metaal: .5 }), gloei = lichtgevend(0xff9a30, 1.9), geel = lichtgevend(0xffc04a, 1.7);
  const f = mens({ zonder: ['hoofd', 'voeten', 'handen'], maat: { heup: .62, spoor: .22, boven: .3, onder: .3, romp: .62, schouder: .47, schouderH: .5, arm: .3, pols: .28, kop: .32, buik: 1.42 },
    kleur: { lijf: ijzer, mouw: zwart, onderarm: zwart, broek: zwart, been: zwart } });
  const opRomp = (hoek, y, uit = 1.03) => { const r = (y < .13 ? .255 + (.3 - .255) * y / .13 : y < .3 ? .3 : .305 - (.305 - .255) * (y - .3) / .15) * uit; return [Math.sin(hoek) * r * 1.42, y, Math.cos(hoek) * r * 1.136]; };
  for (const lijn of [[[-.95, .43], [-.62, .31], [-.78, .19], [-.5, .07]], [[-.62, .31], [-.2, .27], [0, .38]], [[-.2, .27], [-.08, .12]], [[.35, .42], [.5, .26], [.32, .12]], [[-1.5, .36], [-1.25, .24], [-1.4, .1]]])
    f.hang('romp', buis(lijn.map(([h, y]) => opRomp(h, y)), .03, gloei, { schaduw: false, stappen: 16 }));      // gloeiende barsten
  f.hang('romp', bol(.075, geel, { pos: opRomp(-.3, .29, .98), schaduw: false }), ring(.27, .085, plaat, { pos: [0, .6, 0], rot: [PI / 2, 0, 0] }),
    ring(.43, .05, zwart, { pos: [0, .02, 0], rot: [PI / 2, 0, 0], schaal: [1, .8, 1] }), doos(.13, .11, .06, geel, { rond: .02, pos: [0, .02, .365], schaduw: false }));
  f.hang('heup', draai([[.44, -.22], [.42, -.06], [.36, .08]], metaal(0x6c594f, { ruw: .48, metaal: .5, dubbel: true }), { schaal: [1, 1, .84], glad: false }), ring(.44, .028, zwart, { pos: [0, -.22, 0], rot: [PI / 2, 0, 0], schaal: [1, .84, 1] }));
  for (const [z, s] of ZIJ) {
    f.hang('arm' + z, bol(.23, plaat, { pos: [s * .03, .04, 0], schaal: [1.1, .8, 1.15] }), kegel(.075, .3, zwart, { pos: [s * .12, .22, 0], rot: [0, 0, -s * .5], zijden: 8 }), ring(.2, .03, zwart, { pos: [s * .03, -.04, 0], rot: [PI / 2, 0, 0], schaal: [1.1, 1.15, 1] }));
    f.hang('elleboog' + z, cilinder(.15, .125, .2, plaat, { pos: [0, -.15, 0] }), bol(.11, zwart, { pos: [0, .0, -.02] }));
    f.hang('hand' + z, bol(.135, zwart, { pos: [0, -.03, 0], schaal: [.9, 1, 1] }));
    f.hang('been' + z, cilinder(.16, .14, .22, zwart, { pos: [0, -.14, 0] }));
    f.hang('knie' + z, cilinder(.155, .135, .24, plaat, { pos: [0, -.15, 0] }), bol(.11, plaat, { pos: [0, 0, .08], schaal: [1, 1.1, .8] }));
    f.hang('voet' + z, doos(.27, .16, .4, zwart, { rond: .06, pos: [0, .03, .08] }));
  }
  // helm: emmerhelm met gloeiende kijkspleet en horens
  const c = f.kop.c, hr = .31;
  const helm = groep({ pos: [c[0], c[1], c[2]] }, cilinder(hr, hr + .03, .46, zwart, { pos: [0, -.03, 0] }), bol(hr, zwart, { pos: [0, .2, 0], schaal: [1, .5, 1] }),
    ring(hr + .012, .045, geel, { pos: [0, .05, 0], rot: boogH(2.5), boog: 2.5, schaduw: false }), ring(hr + .02, .035, plaat, { pos: [0, .2, 0], rot: [PI / 2, 0, 0] }), ring(hr + .04, .04, plaat, { pos: [0, -.25, 0], rot: [PI / 2, 0, 0] }),
    doos(.07, .5, .06, plaat, { rond: .02, pos: [0, .0, hr + .02] }));
  for (const a of [-.5, -.25, .25, .5]) helm.add(doos(.03, .12, .03, geel, { pos: [Math.sin(a) * (hr + .02), -.13, Math.cos(a) * (hr + .02)], rot: [0, a, 0], schaduw: false }));
  for (const s of [1, -1]) { const h1 = kegel(.095, .3, zwart, { pos: [s * (hr + .08), .2, 0], zijden: 10 }); h1.rotation.z = -s * 1.1; const h2 = kegel(.07, .32, zwart, { pos: [s * (hr + .25), .4, 0], zijden: 10 }); h2.rotation.z = -s * .1; helm.add(h1, h2, bol(.08, zwart, { pos: [s * (hr + .2), .27, 0] })); }
  f.hang('hoofd', helm);
  // vuurkorf op de rug
  f.bot('vuur', 'romp', [0, .5, -.34], { rust: [-.3, 0, 0] });
  f.hang('vuur', cilinder(.13, .1, .2, zwart, { pos: [0, .04, 0] }), ring(.13, .03, plaat, { pos: [0, .14, 0], rot: [PI / 2, 0, 0] }));
  const vl = vlam(f, 'vlam', { maat: 1.1 }); vl.position.set(0, .1, 0); f.hang('vuur', vl);
  const waas = gloed(0xff6a28, 2.4, .2, { kern: 0 }); waas.position.set(0, .3, .1); waas.renderOrder = -2; f.hang('romp', waas);
  // strijdbijl: het blad wijst naar voren, de snede gloeit
  const staal = metaal(0x5d6470, { ruw: .4 }), bijl = groep({}, cilinder(.048, .052, 1.6, leer(0x4a3020, { ruw: .7 }), { pos: [0, .35, 0], zijden: 10 }), bol(.07, zwart, { pos: [0, -.46, 0] }),
    pers([[-.03, .22], [-.36, .4, -.16, .26], [-.47, 0, -.5, .22], [-.36, -.4, -.5, -.22], [-.03, -.22, -.16, -.26]], .075, staal, { rand: .025, pos: [0, .95, 0] }),
    buis([[-.37, 1.35, 0], [-.455, 1.17, 0], [-.48, .95, 0], [-.455, .73, 0], [-.37, .55, 0]], .03, gloei, { schaduw: false }),
    kegel(.07, .26, staal, { pos: [.16, .95, 0], rot: [0, 0, -PI / 2], zijden: 8 }), kegel(.06, .24, staal, { pos: [0, 1.25, 0], zijden: 8 }), cilinder(.07, .07, .34, zwart, { pos: [0, .95, 0], zijden: 10 }));
  f.hang('greepR', bijl);
  f.klaar();
  spoor(f, 'veeg', AK.aanval, 'greepR', [0, .5, 0], [-.3, 1.3, 0], .25, .62, { kleur: 0xffb060, dekking: .9, staart: .2 });
  return f;
}
const AK_STA = { heup: { p: [0, -.05, 0], r: [.04, -.3, 0] }, romp: [.08, -.15, 0], hoofd: [-.05, .35, 0], stapL: [.04, 0, .14, 0, .15], stapR: [-.06, 0, -.12, 0, -.5],
  grijpR: { doel: [-.54, 1.12, .22], wijs: [-.3, .6, -.75], knik: [-1, -.5, -.5] }, armL: [.2, .22, 0], elleboogL: .55 };
const AK = {
  loop: q => {      // zwaar: brede passen, de schouders rollen mee
    const b = loopbenen(q, { pas: .42, til: .13, wip: .05, leun: .1, draai: .2, heupzwaai: .05, spoor: .03 }), co = Math.cos(TAU * q);
    return { ...b, heup: plus(b.heup, { r: [0, -.25, 0] }), romp: plus(b.romp, [.05, 0, .04 * golf(q)]), hoofd: plus(b.hoofd, [0, .3, 0]),
      grijpR: { doel: [-.54 + .02 * golf(q), 1.12 + .035 * golf(q * 2, .12), .22 - .05 * co], wijs: [-.3, .6 + .05 * golf(q * 2, .2), -.75], knik: [-1, -.5, -.5] },
      armL: [.2 - .45 * co, .22, 0], elleboogL: .5 + .15 * co, vlam: q * 2 };
  },
  aanval: q => ({ ...sleutels(q, [      // de bijl gaat hoog boven het hoofd en komt met het hele lijf erachter neer
    [0, AK_STA],
    [.25, { ...AK_STA, heup: { p: [0, -.05, -.08], r: [-.05, -.5, 0] }, romp: [-.16, -.3, 0], hoofd: [.08, .6, 0], grijpR: { doel: [-.5, 1.7, -.3], wijs: [-.2, .55, -.8], knik: [-1, .3, -.3] }, armL: [.7, .3, 0], elleboogL: .9 }, uit],
    [.37, { ...AK_STA, heup: { p: [0, -.08, .02], r: [.05, -.2, 0] }, romp: [.06, 0, 0], hoofd: [0, .2, 0], stapL: [.04, .07, .24, -.2, .1], grijpR: { doel: [-.7, 1.55, .2], wijs: [-.4, .75, .5], knik: [-1, -.2, -.5] }, armL: [.1, .35, 0], elleboogL: .7 }, aan],
    [.444, { ...AK_STA, heup: { p: [0, -.12, .1], r: [.14, -.1, 0] }, romp: [.3, .06, 0], hoofd: [-.14, .3, 0], stapL: [.04, 0, .32, 0, .1], stapR: [-.06, 0, -.12, .25, -.5], grijpR: { doel: [-.3, 1.08, .68], wijs: [.25, -.2, .93], knik: [-1, -.3, -.2] }, armL: [-.5, .4, 0], elleboogL: .5 }, recht],
    [.62, { ...AK_STA, heup: { p: [0, -.14, .11], r: [.17, -.05, 0] }, romp: [.33, .16, 0], hoofd: [-.14, .15, 0], stapL: [.04, 0, .32, 0, .1], stapR: [-.06, 0, -.12, .3, -.5], grijpR: { doel: [-.22, .82, .62], wijs: [.35, -.28, .87], knik: [-1, -.3, -.2] }, armL: [-.55, .4, 0], elleboogL: .5 }, uit],
    [.82, { ...AK_STA, heup: { p: [0, -.07, .03], r: [.07, -.22, 0] }, romp: [.12, -.06, 0], hoofd: [-.05, .3, 0], stapL: [.04, 0, .2, 0, .12], grijpR: { doel: [-.5, .86, .26], wijs: [-.1, .65, .7], knik: [-1, -.5, -.5] }, armL: [0, .25, 0], elleboogL: .55 }, zacht],
    [1, AK_STA]]), veeg: q, vlam: q * 3, vlammaat: 1 + .7 * puls(q, .46, .1, .32) })
};

/* ================= de lijst ================= */
export default [
  sjDef('vij-sj', 1, { cel: 128, zoom: 1, veld: { hoogte: 26, kruin: 2 }, fps: 18, slag: 12, pas: .36 }),
  spinDef('vij-sp', 1, { cel: 128, zoom: .73, veld: { hoogte: 17, kruin: 1 }, fps: 17, loop: { pas: .4 }, beet: { sprong: .72 } }),
  spinDef('vij-spk', 0, { cel: 96, zoom: .7, veld: { hoogte: 9, kruin: 1 }, fps: 24, loop: { pas: .36, til: .15, wip: 1.4 }, beet: { hef: .8, sprong: .75 } }),
  { id: 'vij-ru', cel: 128, zoom: .95, veld: { hoogte: 42, kruin: 2.8 }, bouw: () => bouwRuiter(1), anim: {
    loop: { beelden: 8, fps: 17, lus: true, pose: ruLoop(false, { pas: .7, til: .24, steun: .4 }), snelheid: [0, 0, 2.4] },
    aanval: { beelden: 9, fps: 12, raak: 4 / 9, pose: ruStoot(false) } } },
  { id: 'vij-gh', cel: 128, zoom: 1, veld: { hoogte: 30, kruin: 2.04 }, bouw: bouwSpook, anim: { loop: { beelden: 8, fps: 10, lus: true, pose: spookLoop, snelheid: [0, 0, 1.3] } } },
  skDef('vij-sk', 1, { cel: 128, zoom: 1, veld: { hoogte: 34, kruin: 1.9 }, fps: 16, slag: 12, pas: .4 }),
  { id: 'vij-ak', cel: 128, zoom: .9, veld: { hoogte: 42, kruin: 1.97 }, bouw: bouwAskrijger, anim: {
    loop: { beelden: 8, fps: 13, lus: true, pose: AK.loop, snelheid: [0, 0, 1] },
    aanval: { beelden: 9, fps: 11, raak: 4 / 9, pose: AK.aanval } } },
  spinDef('vij-b4', 2, { cel: 256, zoom: .72, veld: { hoogte: 32, kruin: 1 }, fps: 7, slag: 10, loop: { pas: .34, til: .2, wip: 1.3 }, beet: { hef: 1.05, sprong: .75 } }),
  { id: 'vij-b5', cel: 256, zoom: .8, veld: { hoogte: 70, kruin: 3.15 }, bouw: () => bouwRuiter(2), anim: {
    loop: { beelden: 8, fps: 8, lus: true, pose: ruLoop(true, { pas: .5, til: .2, steun: .5, wip: .8 }), snelheid: [0, 0, 1.4] },
    aanval: { beelden: 9, fps: 10, raak: 4 / 9, pose: ruStoot(true) } } },
  sjDef('vij-b6', 2, { cel: 256, zoom: .9, veld: { hoogte: 52, kruin: 2 }, fps: 7, slag: 10, pas: .3 }),
  skDef('vij-b7', 2, { cel: 192, zoom: 1, veld: { hoogte: 66, kruin: 1.9 }, fps: 6, slag: 10, pas: .32 })
];
