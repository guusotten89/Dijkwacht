/* Dijkwacht: de drie helden, elk in drie trappen (niveau 1-3, 4-7, 8-10). Eigen ontwerp.
   Wolter: ridder met zwaard (camerakant) en schild (verre kant). Ylva: boogschutster. Morrin: stormtovenaar met staf. */
import { THREE, bol, bolkap, bolstuk, capsule, doos, cilinder, kegel, ring, draai, pers, buis, ster, groep, gloed, spoor, slang, kettingbotten, stof, leer, metaal, glans, lichtgevend, mat, TAU } from '../lib/figuur.js';
import { mens, gezicht, opHoofd } from '../lib/mens.js';
import { zwaard, schild, boog, pijlkoker, staf, helm, pluim, cape, riem, punthoed, kap, veer, schouderstuk, GOUD, STAAL, DONKERSTAAL, LEER, HOUT } from '../lib/uitrusting.js';
import { sleutels, meng, plus, adem, loopbenen, golf, puls, klem, zacht, uit, aan, veer as veert, recht } from '../lib/animatie.js';

const PI = Math.PI, ORANJE = 0xef8a17, BLAUW = 0x2f58a8;
const boogH = (a, b) => [PI / 2, 0, PI / 2 - a / 2 + (b || 0)];      // liggende ringboog, gecentreerd op de voorkant (+Z)

/* ================= Wolter ================= */
function bouwWolter(trap) {
  const goud = metaal(GOUD), staal = metaal(STAAL), donker = metaal(DONKERSTAAL, { ruw: .4 }), malie = metaal(0x8792a3, { ruw: .58, metaal: .55 });
  const sier = trap >= 2 ? goud : donker, blauw = stof(BLAUW, { dubbel: true, ruw: .75 });
  const f = mens({ zonder: ['hoofd'], kleur: { lijf: staal, mouw: malie, onderarm: staal, hand: donker, broek: malie, been: staal, laars: donker } });
  // wapenrok met golf, riem, kraag
  f.hang('romp', draai([[.268, .0], [.31, .13], [.315, .3], [.268, .45], [.16, .54]], blauw, { start: -.9, boog: 1.8, schaal: [1, 1, .8] }),
    buis([[-.15, .27, .236], [-.075, .325, .25], [0, .27, .256], [.075, .215, .25], [.15, .27, .236]], .026, stof(0xffffff, { ruw: .5 })),
    riem({ gesp: goud }), ring(.2, .06, staal, { pos: [0, .535, 0], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] }));
  f.hang('heup', draai([[.345, -.27], [.325, -.12], [.285, .05]], blauw, { start: -.75, boog: 1.5, schaal: [1, 1, .86] }));
  if (trap >= 2) f.hang('heup', ring(.345, .022, goud, { pos: [0, -.265, 0], rot: boogH(1.5), boog: 1.5, schaal: [1, .86, 1] }));
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    f.hang('arm' + z, schouderstuk(s, { rand: sier, straal: trap >= 3 ? .185 : .17, knop: trap >= 3 ? goud : null }));
    f.hang('elleboog' + z, bol(.085, staal, { pos: [0, .01, -.03] }), cilinder(.122, .098, .11, staal, { pos: [0, -.15, 0] }), trap >= 2 ? ring(.122, .02, goud, { pos: [0, -.1, 0], rot: [PI / 2, 0, 0] }) : null);
    f.hang('knie' + z, bol(.09, trap >= 3 ? goud : staal, { pos: [0, -.01, .07], schaal: [1, 1.1, .8] }));
  }
  helm(f, { staal, vizier: donker, kam: sier, band: sier, ogen: trap >= 3 ? 0xffe9a0 : 0xfff3c4 });
  const pk = trap >= 3 ? 0xffc93a : ORANJE, pm = [1, 1.18, 1.4][trap - 1];
  pluim(f, 'pluim', 'hoofd', [0, f.kop.c[1] + f.kop.r * .93, -.1], { n: 4, lengte: .17 * pm, stralen: [.07, .17, .2, .17, .06].map(x => x * pm), kleur: pk });
  if (trap >= 3) pluim(f, 'pluim2', 'hoofd', [0, f.kop.c[1] + f.kop.r * .9, -.2], { n: 3, lengte: .13, stralen: [.05, .11, .12, .04], kleur: ORANJE, rust: [-1.1, 0, 0] });
  cape(f, 'cape', 'romp', [0, .5, -.2], { lengte: [.2, .225, .25][trap - 1], kleur: ORANJE });
  f.hang('romp', bol(.06, goud, { pos: [-.17, .5, .13] }), bol(.06, goud, { pos: [.17, .5, .13] }));
  f.hang('greepR', zwaard({ lengte: [.88, .93, 1][trap - 1], goud, gloei: trap >= 3 ? 0xffd870 : null, kling: trap >= 3 ? metaal(0xfff1c8, { ruw: .2, gloei: .25, gloeikleur: 0xffc040 }) : undefined }));
  f.bot('schild', 'handL', [0, -.02, .06]);
  f.hang('schild', schild({ veld: BLAUW, band: ORANJE, golf: 0xffffff, rand: trap >= 2 ? goud : donker, klinknagels: trap >= 3 ? goud : null }));
  const klap = gloed(0xfff2c0, 1, 0, { stralen: 6, kern: .2 }); klap.position.set(0, 0, .2); f.hang('schild', klap);
  f.regelaar('klap', 0, w => { klap.visible = w > .02; klap.scale.setScalar(.5 + 1.3 * w); klap.material.uniforms.sterkte.value = Math.min(1, w); });
  f.klaar();
  spoor(f, 'veeg', WOLTER.aanval, 'greepR', [0, .22, 0], [0, 1.16, 0], .25, .6, { kleur: trap >= 3 ? 0xffe9a8 : 0xffffff, dekking: 1, staart: .2 });
  return f;
}
const W_STA = {
  heup: { p: [0, -.04, 0], r: [.02, -.3, 0] }, romp: [.05, -.15, 0], hoofd: [-.1, .4, 0],
  stapL: [.03, 0, .15, 0, .15], stapR: [-.05, 0, -.12, 0, -.5],
  grijpR: { doel: [-.5, 1.0, -.02], wijs: [-.28, .9, -.33], knik: [-1, -.5, -.5] },
  grijpL: { doel: [.2, .9, .42], wijs: [-.5, .1, .85], op: [0, 1, 0], knik: [1, -.8, -.2] }
};
const WOLTER = {
  rust: q => plus(plus(W_STA, adem(q, 1)), { grijpR: [0, .012 * golf(q, -.1), 0], grijpL: [0, .01 * golf(q, -.15), 0] }),
  loop: q => {
    const b = loopbenen(q, { pas: .46, til: .14, wip: .035, leun: .1, draai: .12 });
    return { ...b, heup: plus(b.heup, { r: [0, -.25, 0] }), hoofd: plus(b.hoofd, [0, .3, 0]),
      grijpR: { doel: [-.48 + .02 * golf(q), .98 + .02 * golf(q * 2, .1), .0 - .1 * Math.cos(TAU * q)], wijs: [-.3, .9, -.3 - .12 * Math.cos(TAU * q)], knik: [-1, -.5, -.5] },
      grijpL: { doel: [.22, .9 + .015 * golf(q * 2, .2), .42 + .05 * Math.cos(TAU * q)], wijs: [-.5, .1, .85], op: [0, 1, 0], knik: [1, -.8, -.2] } };
  },
  aanval: q => ({ ...sleutels(q, [
    [0, W_STA],
    [.24, { heup: { p: [0, -.05, -.06], r: [-.03, -.55, 0] }, romp: [-.1, -.35, 0], hoofd: [.05, .75, 0], stapL: [.03, 0, .13, 0, .15], stapR: [-.05, 0, -.12, 0, -.5],
      grijpR: { doel: [-.42, 1.5, -.34], wijs: [-.25, .4, -.88], knik: [-1, .3, -.3] }, grijpL: { doel: [.3, .95, .36], wijs: [-.3, .1, .95], op: [0, 1, 0], knik: [1, -.8, -.2] } }, uit],
    [.36, { heup: { p: [0, -.07, .02], r: [.05, -.15, 0] }, romp: [.08, .05, 0], hoofd: [0, .15, 0], stapL: [.03, .06, .22, -.2, .1], stapR: [-.05, 0, -.12, 0, -.5],
      grijpR: { doel: [-.62, 1.28, .14], wijs: [-.5, .62, .6], knik: [-1, -.2, -.5] }, grijpL: { doel: [.38, .92, .26], wijs: [0, .1, 1], op: [0, 1, 0], knik: [1, -.8, -.2] } }, aan],
    [.444, { heup: { p: [0, -.09, .08], r: [.12, -.1, 0] }, romp: [.24, .05, 0], hoofd: [-.12, .3, 0], stapL: [.03, 0, .3, 0, .1], stapR: [-.05, 0, -.12, .25, -.5],
      grijpR: { doel: [-.2, .95, .62], wijs: [.3, -.4, .85], knik: [-1, -.3, -.2] }, grijpL: { doel: [.36, .9, .26], wijs: [-.2, .1, .97], op: [0, 1, 0], knik: [1, -.8, -.2] } }, recht],
    [.6, { heup: { p: [0, -.1, .09], r: [.14, -.05, 0] }, romp: [.27, .18, 0], hoofd: [-.12, .15, 0], stapL: [.03, 0, .3, 0, .1], stapR: [-.05, 0, -.12, .3, -.5],
      grijpR: { doel: [-.12, .6, .56], wijs: [.45, -.45, .77], knik: [-1, -.3, -.2] }, grijpL: { doel: [.38, .88, .22], wijs: [-.1, .1, .99], op: [0, 1, 0], knik: [1, -.8, -.2] } }, uit],
    [.8, { heup: { p: [0, -.06, .03], r: [.06, -.2, 0] }, romp: [.1, -.05, 0], hoofd: [-.05, .3, 0], stapL: [.03, 0, .2, 0, .12], stapR: [-.05, 0, -.12, 0, -.5],
      grijpR: { doel: [-.4, .8, .2], wijs: [-.1, .6, .75], knik: [-1, -.5, -.5] }, grijpL: { doel: [.3, .9, .32], wijs: [-.3, .1, .95], op: [0, 1, 0], knik: [1, -.8, -.2] } }, zacht],
    [1, W_STA]]), veeg: q }),
  kracht: q => ({ ...sleutels(q, [
    [0, W_STA],
    [.12, { heup: { p: [0, -.11, -.08], r: [.05, -.4, 0] }, romp: [.1, -.2, 0], hoofd: [0, .55, 0], stapL: [.03, 0, .13, 0, .15], stapR: [-.05, 0, -.14, 0, -.5],
      grijpR: { doel: [-.5, .9, -.15], wijs: [-.3, .7, -.6], knik: [-1, -.5, -.5] }, grijpL: { doel: [.16, .88, .3], wijs: [-.4, .1, .9], op: [0, 1, 0], knik: [1, -.8, -.2] } }, uit],
    [.25, { heup: { p: [0, -.08, .2], r: [.2, .1, 0] }, romp: [.22, .25, 0], hoofd: [-.15, -.2, 0], stapL: [.03, 0, .36, 0, .1], stapR: [-.05, 0, -.14, .35, -.5],
      grijpR: { doel: [-.52, .82, -.2], wijs: [-.45, .3, -.85], knik: [-1, -.5, -.5] }, grijpL: { doel: [.1, .95, .86], wijs: [-.42, .05, .9], op: [0, 1, 0], knik: [1, -.8, -.2] } }, aan],
    [.5, { heup: { p: [0, -.07, .16], r: [.16, .08, 0] }, romp: [.18, .2, 0], hoofd: [-.12, -.15, 0], stapL: [.03, 0, .36, 0, .1], stapR: [-.05, 0, -.14, .3, -.5],
      grijpR: { doel: [-.52, .84, -.18], wijs: [-.45, .35, -.82], knik: [-1, -.5, -.5] }, grijpL: { doel: [.11, .94, .76], wijs: [-.42, .05, .9], op: [0, 1, 0], knik: [1, -.8, -.2] } }, veert],
    [.78, { heup: { p: [0, -.05, .05], r: [.05, -.15, 0] }, romp: [.08, -.05, 0], hoofd: [0, .25, 0], stapL: [.03, 0, .22, 0, .12], stapR: [-.05, 0, -.12, 0, -.5],
      grijpR: { doel: [-.5, .95, -.08], wijs: [-.3, .85, -.42], knik: [-1, -.5, -.5] }, grijpL: { doel: [.19, .9, .5], wijs: [-.4, .1, .9], op: [0, 1, 0], knik: [1, -.8, -.2] } }, zacht],
    [1, W_STA]]), klap: puls(q, .27, .06, .3) })
};

/* ================= Ylva ================= */
function bouwYlva(trap) {
  const goud = metaal(GOUD), groen = 0x2f7a44, tuniek = stof(0x58a862), haar = stof(0xc9502a, { ruw: .75 }), bruin = leer(0x8a5a33), donkerleer = leer(0x5a3a22);
  const f = mens({ kleur: { lijf: tuniek, mouw: tuniek, onderarm: bruin, broek: stof(0x6b4a2c), been: donkerleer, laars: donkerleer } });
  gezicht(f, { wenkbrauw: 0xa83e1e, frons: .1, mond: 0xb0603a, blos: 0xf0a890, oogmaat: 1.12, browdik: .8 });
  // haar: pony onder de kap, lokken langs de wangen, vlecht over de schouder aan de camerakant
  const c = f.kop.c;
  f.hang('hoofd', bolkap(f.kop.r + .024, stof(0xc9502a, { ruw: .75, dubbel: true }), { pos: c, hoek: 1.95, opening: 1.7, schaal: [1, .97, 1] }));
  f.hang('hoofd', bolstuk(f.kop.r + .03, haar, [-1.25, 1.25], [0, .74], { pos: [c[0], c[1] + .012, c[2]] }));      // pony
  for (const [h, m] of [[-.95, .1], [-.5, .12], [-.05, .13], [.42, .12], [.9, .1]]) f.hang('hoofd', bol(m, haar, { pos: opHoofd(f, h, .68, 1.0), schaal: [1.15, .8, .6], rot: [0, h, 0] }));
  for (const s of [1, -1]) f.hang('hoofd', capsule(.06, .12, haar, { pos: opHoofd(f, s * 1.18, .12, 1.02), rot: [0, 0, s * .1] }));
  const vl = kettingbotten(f, 'vlecht', 'hoofd', [-.27, c[1] - .28, -.27], 3, .15, { wijs: -1, rust: [.3, 0, -.25], krul: [-.12, 0] });
  f.ketting('vlecht', { schakels: vl, wijs: -1, sleep: .14, max: .6, wind: .03, stijf: [.5, 1, 1.3] });
  slang(f, vl, { stralen: [.085, .09, .075, .05], mat: haar, punt: [0, -.13, 0] });
  f.hang(vl[2], bol(.065, goud, { pos: [0, -.13, 0] }), bol(.05, haar, { pos: [0, -.2, 0], schaal: [1, 1.4, 1] }));
  kap(f, { kleur: groen, rand: trap >= 3 ? goud : stof(0x245f35) });
  const vk = [0xffffff, 0xff9a6a, 0xffd24a];
  for (let i = 0; i < trap; i++) veer(f, 'veer' + i, 'hoofd', opHoofd(f, -.75 - i * .42, .66 - i * .07, 1.1), { lengte: .52 - i * .05, kleur: vk[i], rust: [-.5 - i * .22, 0, .18 + i * .1] });
  // tuniek met rokje, riem, kokerriem, schoudermantel
  f.hang('heup', draai([[.4, -.26], [.37, -.16], [.3, .02], [.28, .08]], stof(0x58a862, { dubbel: true }), { schaal: [1, 1, .84] }), ring(.4, .022, stof(0x3f8a4c), { pos: [0, -.255, 0], rot: [PI / 2, 0, 0], schaal: [1, .84, 1] }));
  f.hang('romp', riem({ mat: leer(0x6b4526), gesp: goud, hoogte: .02 }),
    buis([[-.24, .5, .1], [-.1, .4, .235], [.07, .22, .252], [.22, .07, .2]], .03, bruin));
  if (trap >= 2) f.hang('romp', draai([[.45, .3], [.43, .37], [.33, .5], [.2, .57]], trap >= 3 ? stof(0x2f7a44, { dubbel: true }) : leer(0xb98a4a, { dubbel: true }), { schaal: [1, 1, .86] }), trap >= 3 ? ring(.45, .022, goud, { pos: [0, .3, 0], rot: [PI / 2, 0, 0], schaal: [1, .86, 1] }) : null);
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    f.hang('elleboog' + z, ring(.095, .022, trap >= 2 ? goud : leer(0x6b4526), { pos: [0, -.03, 0], rot: [PI / 2, 0, 0] }));
    f.hang('knie' + z, ring(.118, .03, leer(0x7a4a22), { pos: [0, -.02, 0], rot: [PI / 2, 0, 0] }));
  }
  const kk = pijlkoker({ veer: trap >= 3 ? 0xffd24a : 0xffffff, band: goud }); kk.position.set(-.2, .36, -.3); kk.rotation.set(-.15, 0, .55); f.hang('romp', kk);
  f.bot('boog', 'handL', [0, -.02, 0], { as: { y: [0, 0, 1], z: [0, -1, 0] } });
  boog(f, 'boog', { hoogte: [1.42, 1.48, 1.55][trap - 1], hout: trap >= 3 ? metaal(GOUD, { ruw: .35 }) : leer(0xc08a4a), tip: trap >= 2 ? goud : leer(0x6b4526), trek: .6, pijl: .98, pijlopties: { gloei: trap >= 3 ? 0xfff0a0 : null, veer: trap >= 3 ? 0xffd24a : 0xffffff } });
  if (trap >= 3) for (const y of [.68, -.68]) f.hang('boog', gloed(0xffe27a, .45, .4).translateY(y).translateZ(-.2));
  return f.klaar();
}
const Y_BOOG = { knik: [1, -.7, -.3] };
const Y_STA = {
  heup: { p: [0, -.03, 0], r: [0, -.5, 0] }, romp: [.02, -.3, 0], hoofd: [-.14, .72, 0],
  stapL: [.04, 0, .16, 0, .2], stapR: [-.04, 0, -.13, 0, -.6],
  grijpL: { doel: [.3, .78, .42], wijs: [.15, .93, .33], op: [0, .3, -.95], ...Y_BOOG },
  armR: [.1, .14, 0], elleboogR: .45
};
const Y_VOL = .2 * 1.35 * .95 + .6;      // hoe ver de pees bij vol spannen achter de booghand ligt
const yRicht = (hoog, trek, extra) => ({      // boog geheven; hoog = hoek van de pijl boven de horizon
  heup: { p: [0, -.05, -.03], r: [-hoog * .12, -.75, 0] }, romp: [-.08 - hoog * .46, -.55, 0], hoofd: [-hoog * .25, 1.25, 0],
  stapL: [.04, 0, .2, 0, .2], stapR: [-.04, 0, -.15, 0, -.7],
  grijpL: { doel: [-.2, 1.08 + hoog * .5, .8 - hoog * .22], wijs: [0, Math.cos(hoog), -Math.sin(hoog)], op: [0, -Math.sin(hoog), -Math.cos(hoog)], ...Y_BOOG },
  trek, ...extra
});
const Y_AANPEES = { doel: [0, 0, 0], in: 'pees', knik: [-.6, .6, -1] }, Y_LOS = { doel: [0, 0, -Y_VOL], in: 'boog', knik: [-.6, .6, -1] };
const YLVA = {
  rust: q => plus(plus(Y_STA, adem(q, 1)), { grijpL: [0, .012 * golf(q, -.1), 0] }),
  loop: q => {
    const b = loopbenen(q, { pas: .5, til: .16, wip: .04, leun: .14, draai: .14 });
    return { ...b, heup: plus(b.heup, { r: [0, -.3, 0] }), hoofd: plus(b.hoofd, [0, .35, 0]),
      grijpL: { doel: [.34, .8 + .02 * golf(q * 2, .2), .34 + .08 * Math.cos(TAU * q)], wijs: [.2, .85, .48], op: [0, .5, -.87], ...Y_BOOG },
      armR: [-.75 * Math.cos(TAU * q), .12, 0], elleboogR: .75 - .35 * Math.cos(TAU * q) };
  },
  aanval: q => sleutels(q, [
    [0, Y_STA],
    [.12, { heup: { p: [0, -.03, 0], r: [0, -.55, 0] }, romp: [.02, -.2, 0], hoofd: [0, .75, 0], stapL: [.04, 0, .17, 0, .2], stapR: [-.04, 0, -.13, 0, -.6],
      grijpL: { doel: [.24, .86, .44], wijs: [.1, .97, .2], op: [0, .2, -.98], ...Y_BOOG }, grijpR: { doel: [-.2, .7, -.26], in: 'romp', knik: [-1, .8, .1] } }, uit],
    [.24, { ...yRicht(0, .15), grijpL: { doel: [-.05, .98, .5], wijs: [.1, .99, 0], op: [0, 0, -1], ...Y_BOOG }, grijpR: Y_AANPEES, pijl: 1 }, zacht],
    [.34, { ...yRicht(0, 1), grijpR: Y_AANPEES, pijl: 1 }, uit],
    [.43, { ...yRicht(0, 1.04, { romp: [-.07, -.57, 0] }), grijpR: Y_AANPEES, pijl: 1 }, recht],
    [.444, { ...yRicht(0, -.14), grijpR: Y_LOS, pijl: 0 }, recht],
    [.55, { ...yRicht(0, .06), grijpL: { doel: [-.2, 1.05, .78], wijs: [0, .9, .44], op: [0, .44, -.9], ...Y_BOOG }, grijpR: { ...Y_LOS, doel: [.02, 0, -Y_VOL - .06] }, pijl: 0 }, uit],
    [.68, { ...yRicht(0, 0), grijpL: { doel: [-.1, 1.02, .72], wijs: [0, .97, .25], op: [0, .25, -.97], ...Y_BOOG }, grijpR: { ...Y_LOS, g: .6 }, pijl: 0 }, zacht],
    [1, Y_STA]]),
  kracht: q => {      // boog schuin omhoog en drie pijlen kort na elkaar: loslaten op q = .25, .5 en .75
    const op = zacht(klem(q / .12)) * (1 - zacht(klem((q - .8) / .2))), u = q / .25, t = u - Math.floor(u), bezig = q > .05 && q < .8, span = t >= .3;
    return { ...meng(Y_STA, yRicht(.95, 0), op), trek: !bezig ? 0 : span ? zacht(klem((t - .3) / .15)) : -.12 * (1 - t / .3), pijl: bezig && span ? 1 : 0,
      grijpR: !bezig ? { ...Y_LOS, g: op } : span ? Y_AANPEES : Y_LOS };
  }
};

/* ================= Morrin ================= */
function bouwMorrin(trap) {
  const goud = metaal(GOUD), paars = 0x6a3f9a, gewaad = stof(paars, { dubbel: true, ruw: .85 }), mouw = stof(0x7d4fb0, { dubbel: true, ruw: .85 }), zeegroen = stof(0x2a9a94, { ruw: .6 }), wit = stof(0xf4f0e4, { ruw: .8 });
  const f = mens({ zonder: ['romp', 'bekken', 'benen'], kleur: { mouw: stof(paars), onderarm: stof(paars), laars: leer(0x4a2a78) }, maat: { spoor: .15 } });
  gezicht(f, { wenkbrauw: 0xf4f0e4, browmaat: 1.45, browdik: 1.5, frons: -.2, oogmaat: 1, neus: 0xe8a98a, browhoog: .06 });
  const c = f.kop.c;
  // gewaad: rok tot op de grond, lijf, wijde mouwen, sjerp, zoom, sterren
  f.hang('heup', draai([[.5, -.555], [.49, -.5], [.4, -.22], [.31, .02], [.3, .1]], gewaad, { schaal: [1, 1, .86] }),
    ring(.5, .032, goud, { pos: [0, -.545, 0], rot: [PI / 2, 0, 0], schaal: [1, .86, 1] }),
    ring(.315, .055, zeegroen, { pos: [0, .07, 0], rot: [PI / 2, 0, 0], schaal: [1, .84, 1.3] }),
    doos(.1, .34, .035, zeegroen, { rond: .015, pos: [.13, -.1, .285], rot: [-.17, 0, -.08] }), bol(.07, zeegroen, { pos: [.11, .07, .275] }));
  f.hang('romp', draai([[.3, -.03], [.315, .14], [.29, .32], [.22, .47], [.12, .56], [.02, .58]], stof(paars), { schaal: [1, 1, .82] }),
    draai([[.36, .4], [.3, .5], [.18, .575]], stof(0x5a358c, { dubbel: true }), { schaal: [1, 1, .88] }), trap >= 2 ? ring(.36, .022, goud, { pos: [0, .4, 0], rot: [PI / 2, 0, 0], schaal: [1, .88, 1] }) : null);
  const sterplek = [[-.5, -.36], [.35, -.3], [-1.05, -.2], [-.15, -.14], [.75, -.42], [-.75, -.47], [.1, -.44]].slice(0, 3 + trap * 2 - 2);
  for (const [h, y] of sterplek) { const r = .5 - (y + .555) * .36 + .012, s = ster(.055 + .012 * trap, lichtgevend(0xffe27a, .5), { punten: 4, pos: [Math.sin(h) * r, y, Math.cos(h) * r * .86], schaduw: false }); s.rotation.set(-.3, h, 0, 'YXZ'); f.hang('heup', s); }
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    f.hang('elleboog' + z, draai([[.168, -.2], [.162, -.17], [.125, -.06], [.1, .02]], mouw, {}), ring(.166, .022, trap >= 2 ? goud : stof(0x5a358c), { pos: [0, -.194, 0], rot: [PI / 2, 0, 0] }), cilinder(.158, .158, .012, stof(0x3f2466), { pos: [0, -.178, 0] }));
  }
  // baard (gevorkt, deint na), snor, monocle aan de camerakant
  f.hang('hoofd', bol(.3, wit, { pos: [0, c[1] - .27, c[2] + .2], schaal: [1.18, .62, .8] }));
  for (const s of [1, -1]) {
    const b = kettingbotten(f, 'baard' + (s > 0 ? 'L' : 'R'), 'hoofd', [s * .13, c[1] - .34, c[2] + .33], 3, .17, { wijs: -1, rust: [-.2, 0, s * .16], krul: [.08, -s * .05] });
    f.ketting('baard' + (s > 0 ? 'L' : 'R'), { schakels: b, wijs: -1, sleep: .1, max: .5, wind: .025, stijf: [.4, .9, 1.3] });
    slang(f, b, { stralen: [.19, .18, .13, .04], vorm: [1, .7], mat: wit, punt: [0, -.16, 0] });
    f.hang('hoofd', capsule(.06, .2, wit, { pos: opHoofd(f, s * .3, -.33, 1.03), rot: [0, s * .3, s * 1.15] }));
  }
  const mono = ring(.1, .016, goud, { pos: opHoofd(f, -.4, -.02, 1.04) }); mono.rotation.y = -.4; f.hang('hoofd', mono);
  f.hang('hoofd', buis([opHoofd(f, -.62, -.1, 1.03), opHoofd(f, -.95, -.25, 1.04), opHoofd(f, -1.3, -.2, 1.03)], .01, goud));
  punthoed(f, { bal: trap >= 2 ? .06 + .02 * trap : 0, sterren: trap >= 3 ? [[0, -.9, .1, .36, .075], [1, -.3, .1, .26, .06], [1, -1.7, .14, .25, .06]] : trap >= 2 ? [[0, -.9, .12, .35, .07]] : [] });
  f.bot('stafbot', 'greepL', [0, 0, 0]);
  staf(f, 'stafbot', { onder: .82, boven: .78, straal: .14 + .012 * trap, vonken: trap >= 3 ? 3 : 0, gloed: [.85, 1, 1.2][trap - 1] });
  return f.klaar();
}
const M_STAF = { knik: [1, -.8, -.3] };
const M_STA = {
  heup: { p: [0, -.02, 0], r: [0, -.25, 0] }, romp: [.04, -.1, 0], hoofd: [-.12, .33, 0],
  stapL: [.02, 0, .08, 0, .1], stapR: [-.03, 0, -.06, 0, -.35],
  grijpL: { doel: [.38, .86, .5], wijs: [0, 1, 0], ...M_STAF },
  armR: [.5, .08, .4], elleboogR: 1.3
};
const MORRIN = {
  rust: q => ({ ...plus(plus(M_STA, adem(q, 1.1)), { armR: [.05 * golf(q, -.2), 0, 0], elleboogR: .06 * golf(q, -.25) }), flits: .08 + .08 * golf(q), vonk: q }),
  loop: q => {
    const b = loopbenen(q, { pas: .34, til: .09, wip: .03, leun: .1, draai: .1, heupzwaai: .035 });
    return { ...b, heup: plus(b.heup, { r: [0, -.2, .03 * golf(q)] }), hoofd: plus(b.hoofd, [0, .28, 0]),
      grijpL: { doel: [.4, .9 + .05 * Math.abs(golf(q, .1)), .42 + .1 * Math.cos(TAU * q)], wijs: [0, .97, .22 - .1 * Math.cos(TAU * q)], ...M_STAF },
      armR: [.3 - .5 * Math.cos(TAU * q), .1, .3], elleboogR: 1.0, flits: .1, vonk: q };
  },
  aanval: q => ({ ...sleutels(q, [
    [0, M_STA],
    [.25, { heup: { p: [0, -.04, -.05], r: [-.04, -.4, 0] }, romp: [-.12, -.3, 0], hoofd: [.08, .6, 0], stapL: [.02, 0, .08, 0, .1], stapR: [-.03, 0, -.08, 0, -.35],
      grijpL: { doel: [.42, 1.02, .2], wijs: [0, .92, -.38], ...M_STAF }, armR: [.15, .55, .3], elleboogR: 1.7 }, uit],
    [.444, { heup: { p: [0, -.07, .12], r: [.16, .05, 0] }, romp: [.26, .3, 0], hoofd: [-.2, -.1, 0], stapL: [.02, 0, .22, 0, .1], stapR: [-.03, 0, -.08, .25, -.35],
      grijpL: { doel: [.28, 1.08, .58], wijs: [0, .76, .65], ...M_STAF }, armR: [1.35, .15, .3], elleboogR: .35 }, aan],
    [.62, { heup: { p: [0, -.05, .08], r: [.08, .03, 0] }, romp: [.16, .24, 0], hoofd: [-.1, -.08, 0], stapL: [.02, 0, .2, 0, .1], stapR: [-.03, 0, -.08, .2, -.35],
      grijpL: { doel: [.29, 1.07, .55], wijs: [0, .8, .6], ...M_STAF }, armR: [1.25, .15, .3], elleboogR: .45 }, veert],
    [1, M_STA]]), flits: Math.max(.1, puls(q, .46, .22, .4)), vonk: q * 2, flitsmaat: 1 }),
  kracht: q => ({ ...sleutels(q, [
    [0, M_STA],
    [.1, { heup: { p: [0, -.07, 0], r: [.05, -.2, 0] }, romp: [.1, 0, 0], hoofd: [.1, .25, 0], stapL: [.02, 0, .08, 0, .1], stapR: [-.03, 0, -.06, 0, -.35],
      grijpL: { doel: [.3, .8, .45], wijs: [0, 1, 0], ...M_STAF }, grijpR: { doel: [0, -.22, 0], in: 'stafbot', g: .6, knik: [-1, -.6, -.2] } }, uit],
    [.27, { heup: { p: [0, .01, 0], r: [-.04, -.1, 0] }, romp: [-.14, .2, 0], hoofd: [-.28, .1, 0], stapL: [.02, 0, .08, .0, .1], stapR: [-.03, 0, -.06, .0, -.35],
      grijpL: { doel: [.04, 1.44, .3], wijs: [0, 1, .05], ...M_STAF, knik: [1, -.3, -.6] }, grijpR: { doel: [0, -.22, 0], in: 'stafbot', knik: [-1, -.4, -.3] } }, veert],
    [.66, { heup: { p: [0, .0, 0], r: [-.03, -.1, 0] }, romp: [-.12, .2, 0], hoofd: [-.26, .1, 0], stapL: [.02, 0, .08, 0, .1], stapR: [-.03, 0, -.06, 0, -.35],
      grijpL: { doel: [.04, 1.42, .3], wijs: [0, 1, .05], ...M_STAF, knik: [1, -.3, -.6] }, grijpR: { doel: [0, -.22, 0], in: 'stafbot', knik: [-1, -.4, -.3] } }, zacht],
    [1, M_STA]]), flits: Math.max(.1, puls(q, .3, .2, .5) * (.85 + .15 * golf(q * 4))), vonk: q * 3, flitsmaat: 2 })
};

/* ================= de lijst ================= */
const held = (naam, trap, bouw, P, fps, hoogte, kruin, snelheid, zoom) => ({
  id: 'held-' + naam + '-' + trap, cel: 192, zoom, veld: { hoogte, kruin }, bouw: () => bouw(trap),
  anim: {
    rust: { beelden: 6, fps: fps[0], lus: true, pose: P.rust },
    loop: { beelden: 8, fps: fps[1], lus: true, pose: P.loop, snelheid: [0, 0, snelheid] },
    aanval: { beelden: 9, fps: fps[2], raak: 4 / 9, pose: P.aanval },
    kracht: { beelden: 8, fps: fps[3], raak: .25, pose: P.kracht }
  }
});
export default [1, 2, 3].flatMap(t => [
  held('wolter', t, bouwWolter, WOLTER, [5, 18, 12, 12], 35, 2.03, 1.6, 1.06),
  held('ylva', t, bouwYlva, YLVA, [5, 20, 16, 12], 33, 2.05, 2, 1.22),
  held('morrin', t, bouwMorrin, MORRIN, [5, 15, 11, 10], 34, 2.0, 1.2, 1.06)
]);
