/* Dijkwacht renderpijplijn: de mensachtige basisfiguur (chibi speelfiguur) met gezicht.
   Gewrichten: heup, romp, hoofd, armL/R (schouder), elleboogL/R, handL/R, greepL/R (wapen in de vuist), beenL/R, knieL/R, voetL/R.
   Ketens: stapL/R (voet naar een plek op de grond, staat altijd aan) en grijpL/R (hand naar een doel, alleen als de pose erom vraagt). */
import { Figuur, THREE, bol, capsule, doos, draai, stof, leer, glans, lichtgevend, mat } from './figuur.js';

const M = (x, maak) => (x && x.isMaterial) ? x : maak(x);

/** mens({ maat, kleur, zonder }) bouwt skelet en lijf.
    maat:  heup (heuphoogte), spoor (halve voetafstand), boven/onder (been), enkel, romp (lengte), schouder (halve breedte), schouderH, arm, pols (onderarm), kop (straal), buik (dikte romp)
    kleur: huid, lijf, mouw, onderarm, hand, broek, been (onderbeen), laars; een kleur of een materiaal
    zonder: lijst van standaarddelen die je zelf maakt: 'romp', 'bekken', 'armen', 'handen', 'benen', 'voeten', 'hoofd' */
export function mens(o = {}) {
  const P = { heup: .6, spoor: .17, boven: .3, onder: .28, enkel: .05, romp: .56, schouder: .33, schouderH: .44, arm: .27, pols: .25, kop: .41, buik: 1.06, ...o.maat };
  const K = { huid: 0xf3cfa6, lijf: 0x58a862, broek: 0x5a4a3a, laars: 0x6b4526, ...o.kleur };
  const zonder = new Set(o.zonder || []), f = new Figuur();
  f.maten = P; f.kleur = K;
  f.bot('heup', 'wortel', [0, P.heup, 0]);
  f.bot('romp', 'heup', [0, .05, 0]);
  f.bot('hoofd', 'romp', [0, P.romp + .02, 0]);
  f.kop = { c: [0, P.kop * .9, .02], r: P.kop };
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    f.bot('arm' + z, 'romp', [s * P.schouder, P.schouderH, 0], { soort: 'schouder', zijde: s });
    f.bot('elleboog' + z, 'arm' + z, [0, -P.arm, 0], { soort: 'scharnier', richting: -1 });
    f.bot('hand' + z, 'elleboog' + z, [0, -P.pols, 0]);
    f.bot('greep' + z, 'hand' + z, [0, -.03, 0], { rust: [Math.PI / 2, 0, 0] });      // wat hier hangt wijst met +Y uit de vuist (vooruit als de arm hangt)
    f.bot('been' + z, 'heup', [s * P.spoor, 0, 0], { soort: 'schouder', zijde: s });
    f.bot('knie' + z, 'been' + z, [0, -P.boven, 0], { soort: 'scharnier', richting: 1 });
    f.bot('voet' + z, 'knie' + z, [0, -P.onder, 0]);
    f.ik('stap' + z, { boven: 'been' + z, onder: 'knie' + z, eind: 'voet' + z, knik: [s * .28, 0, 1], vloer: true, standaard: true, rustplek: [s * P.spoor, P.enkel, 0] });
    f.ik('grijp' + z, { boven: 'arm' + z, onder: 'elleboog' + z, eind: 'hand' + z, knik: [s * .7, -.55, -.75] });
    const mouw = M(K.mouw ?? K.lijf, stof), onderarm = M(K.onderarm ?? K.mouw ?? K.lijf, stof), broek = M(K.broek, stof), ob = M(K.been ?? K.laars, leer);
    if (!zonder.has('armen')) { f.hang('arm' + z, capsule(.098, P.arm, mouw, { pos: [0, -P.arm / 2, 0] })); f.hang('elleboog' + z, capsule(.09, P.pols - .05, onderarm, { pos: [0, -(P.pols - .05) / 2, 0] })); }
    if (!zonder.has('handen')) f.hang('hand' + z, bol(.108, M(K.hand ?? K.huid, stof), { pos: [0, -.025, 0], schaal: [.88, 1, 1] }));
    if (!zonder.has('benen')) { f.hang('been' + z, capsule(.118, P.boven, broek, { pos: [0, -P.boven / 2, 0] })); f.hang('knie' + z, capsule(.108, P.onder - .04, ob, { pos: [0, -(P.onder - .04) / 2, 0] })); }
    if (!zonder.has('voeten')) f.hang('voet' + z, doos(.2, .125, .34, M(K.laars, leer), { rond: .058, pos: [0, .0125, .07] }));
  }
  if (!zonder.has('bekken')) f.hang('heup', bol(.27, M(K.broek, stof), { pos: [0, .02, 0], schaal: [1.02, .72, .84] }));
  if (!zonder.has('romp')) f.hang('romp', draai([[.06, -.03], [.255, 0], [.3, .13], [.305, .3], [.255, .45], [.135, .55], [.02, .58]], M(K.lijf, stof), { schaal: [P.buik, 1, .8 * P.buik] }));
  if (!zonder.has('hoofd')) f.hang('hoofd', bol(P.kop, M(K.huid, stof), { pos: f.kop.c, schaal: [1, .95, .97] }));
  return f;
}

/** punt op het hoofd: hoek = draaiing vanaf recht vooruit (rad, + is de linkerkant van de figuur), hoogte = -1 (kin) tot 1 (kruin), uit = factor op de straal. */
export function opHoofd(f, hoek, hoogte, uit = 1) {
  const r = f.kop.r * uit, y = hoogte * r * .95, s = Math.sqrt(Math.max(0, r * r - (hoogte * r) ** 2));
  return [f.kop.c[0] + Math.sin(hoek) * s, f.kop.c[1] + y, f.kop.c[2] + Math.cos(hoek) * s * .97];
}

/** gezicht(f, { oog, wit, wenkbrauw, frons, neus, mond, oogmaat, spreid, hoogte }): ogen met glimlichtje, wenkbrauwen, neus en mond op het hoofd. */
export function gezicht(f, o = {}) {
  const spreid = o.spreid ?? .42, h = o.hoogte ?? .1, maat = o.oogmaat ?? 1, donker = glans(o.oog ?? 0x1b2440);
  for (const s of [1, -1]) {
    const p = opHoofd(f, s * spreid, h, .985);
    const oog = bol(.072 * maat, donker, { pos: p, schaal: [.85, 1.35, .55], schaduw: false }); oog.rotation.y = s * spreid; f.hang('hoofd', oog);
    const q = opHoofd(f, s * spreid - .08, h + .09 * maat, 1.04);
    f.hang('hoofd', bol(.026 * maat, lichtgevend(0xffffff, .9), { pos: q, schaduw: false }));
    if (o.wenkbrauw != null) {
      const w = doos(.15 * (o.browmaat ?? 1), .042 * (o.browdik ?? 1), .05, stof(o.wenkbrauw), { rond: .02, pos: opHoofd(f, s * (spreid + .02), h + .24 * maat + (o.browhoog ?? 0), 1.0), schaduw: false });
      w.rotation.set(-.25, s * spreid, -s * (o.frons ?? .12), 'YXZ'); f.hang('hoofd', w);
    }
  }
  if (o.neus !== false) f.hang('hoofd', bol(.05, stof(o.neus ?? 0xe9b98f), { pos: opHoofd(f, 0, h - .12, 1.04), schaal: [1, .85, 1], schaduw: false }));
  if (o.mond) { const m = capsule(.016, .07, mat(o.mond, { ruw: .8 }), { pos: opHoofd(f, 0, h - .34, .985), schaduw: false }); m.rotation.z = Math.PI / 2; f.hang('hoofd', m); }
  if (o.blos) for (const s of [1, -1]) { const b = bol(.06, stof(o.blos), { pos: opHoofd(f, s * (spreid + .32), h - .2, .96), schaal: [1, .7, .5], schaduw: false }); b.rotation.y = s * (spreid + .32); f.hang('hoofd', b); }
  return f;
}
