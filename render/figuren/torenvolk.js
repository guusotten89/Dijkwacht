/* Dijkwacht: de bemanning op de torens. Drie volken, eigen ontwerp.
   ELFEN      toren-schutter-0/1/2, -scherp (scherpschutter, donkergroene mantel, lange boog), -kruis (kruisboog)
   TOVENAARS  toren-magier-0/1/2, -storm (donkerblauw, bliksemstaf), -vries (ijsblauw, bevroren baard)
   DWERGEN    toren-kanonnier-0/1/2, -bombarde, -vuurpot en toren-lader-1/2 (de tweede man bij de mortier)
   De mensen van de kazerne staan in soldaten.js. Onderdelen van de volken: lib/uitrusting-volken.js.
   Animaties: rust en aanval. Het raakbeeld van aanval is het moment van het schot. Het spel tekent het kristal van de tovenaar zelf op de plek van het bot 'kristal'
   (zie STAFTOP in dijkwacht/torens.js; draai node staftop.mjs als de houdingen van de tovenaar of zijn staf veranderen).
   De houdingen van schutter en mortiervolk zijn gemaakt voor het gewone mensenlijf; verzet() zet ze om naar het lange elfenlijf en het korte dwergenlijf. */
import { THREE, bol, bolkap, bolstuk, capsule, doos, cilinder, kegel, ring, draai, pers, buis, ster, groep, gloed, stof, leer, metaal, glans, lichtgevend, mat, TAU } from '../lib/figuur.js';
import { mens, gezicht, opHoofd } from '../lib/mens.js';
import { pijlkoker, cape, riem, GOUD, STAAL, DONKERSTAAL, LEER, HOUT } from '../lib/uitrusting.js';
import { kruisboog, lontstok, fakkel, kanonskogel, haardos } from '../lib/uitrusting-troepen.js';
import { leden, verzet, blad, puntoren, elfenhaar, bladkroon, elfenboog, tovenaarshoed, langebaard, knoeststaf, lantaarn, boek, dwergneus, rondeoren, vlechtbaard, ijzerkap, leerkap, stofbril } from '../lib/uitrusting-volken.js';
import { sleutels, meng, plus, adem, golf, puls, klem, zacht, uit, aan, veer as veert, recht } from '../lib/animatie.js';

const PI = Math.PI;

/* ================= elfen: boogschutters ================= */
const S_BOOG = { knik: [1, -.7, -.3] }, S_NEER = -.2;      // de schutter mikt van de toren af iets omlaag
const S_STA = {
  heup: { p: [0, -.03, 0], r: [0, -.5, 0] }, romp: [.02, -.3, 0], hoofd: [-.12, .72, 0],
  stapL: [.04, 0, .16, 0, .2], stapR: [-.04, 0, -.13, 0, -.6],
  grijpL: { doel: [.3, .94, .42], wijs: [.15, .93, .33], op: [0, .3, -.95], ...S_BOOG },
  armR: [.1, .14, 0], elleboogR: .55
};
const S_VOL = .2 * 1.35 * .95 + .6;      // hoe ver de pees bij vol spannen achter de booghand ligt
const sRicht = (hoog, trek, extra) => ({
  heup: { p: [0, -.05, -.03], r: [-hoog * .12, -.75, 0] }, romp: [-.08 - hoog * .46, -.55, 0], hoofd: [-hoog * .25, 1.25, 0],
  stapL: [.04, 0, .2, 0, .2], stapR: [-.04, 0, -.15, 0, -.7],
  grijpL: { doel: [-.2, 1.08 + hoog * .5, .8 - hoog * .22], wijs: [0, Math.cos(hoog), -Math.sin(hoog)], op: [0, -Math.sin(hoog), -Math.cos(hoog)], ...S_BOOG },
  trek, ...extra
});
const S_AANPEES = { doel: [0, 0, 0], in: 'pees', knik: [-.6, .6, -1] }, S_LOS = { doel: [0, 0, -S_VOL], in: 'boog', knik: [-.6, .6, -1] };
const SCHUTTER = {
  rust: q => plus(plus(S_STA, adem(q, 1)), { grijpL: [0, .012 * golf(q, -.1), 0] }),
  aanval: q => sleutels(q, [
    [0, S_STA],
    [.12, { heup: { p: [0, -.03, 0], r: [0, -.55, 0] }, romp: [.02, -.2, 0], hoofd: [0, .75, 0], stapL: [.04, 0, .17, 0, .2], stapR: [-.04, 0, -.13, 0, -.6],
      grijpL: { doel: [.24, .94, .44], wijs: [.1, .97, .2], op: [0, .2, -.98], ...S_BOOG }, grijpR: { doel: [-.2, .7, -.26], in: 'romp', knik: [-1, .8, .1] } }, uit],
    [.24, { ...sRicht(S_NEER, .15), grijpL: { doel: [-.05, .98, .5], wijs: [.1, .99, 0], op: [0, 0, -1], ...S_BOOG }, grijpR: S_AANPEES, pijl: 1 }, zacht],
    [.34, { ...sRicht(S_NEER, 1), grijpR: S_AANPEES, pijl: 1 }, uit],
    [.43, { ...sRicht(S_NEER, 1.04, { romp: [-.07 - S_NEER * .46, -.57, 0] }), grijpR: S_AANPEES, pijl: 1 }, recht],
    [.444, { ...sRicht(S_NEER, -.14), grijpR: S_LOS, pijl: 0 }, recht],
    [.55, { ...sRicht(S_NEER, .06), grijpL: { doel: [-.2, 1.0, .8], wijs: [0, .86, .5], op: [0, .5, -.86], ...S_BOOG }, grijpR: { ...S_LOS, doel: [.02, 0, -S_VOL - .06] }, pijl: 0 }, uit],
    [.68, { ...sRicht(S_NEER, 0), grijpL: { doel: [-.1, 1.0, .72], wijs: [0, .95, .3], op: [0, .3, -.95], ...S_BOOG }, grijpR: { ...S_LOS, g: .6 }, pijl: 0 }, zacht],
    [.885, S_STA]])
};
/* gedeeld elfenlijf: lang en slank, tuniek met een zoom van bladeren, puntoren en lang haar */
const ELF_MAAT = { heup: .72, boven: .35, onder: .34, romp: .6, schouder: .275, schouderH: .5, arm: .3, pols: .28, kop: .37, spoor: .13 };
const ELF = { dy: .15, bx: .95, blik: -.3, op: -.05 };
const elf = P => ({ rust: q => verzet(P.rust(q), ELF), aanval: q => verzet(P.aanval(q), ELF) });
function elfenlijf(T) {
  const huid = stof(0xf8d8b2), stofT = stof(T.tuniek), f = mens({ zonder: ['romp', 'bekken', 'armen', 'handen', 'benen', 'voeten'], kleur: { huid }, maat: ELF_MAAT });
  leden(f, { arm: .08, pols: .072, hand: .088, dij: .092, kuit: .08, voet: [.16, .115, .33], mouw: stof(T.mouw ?? T.tuniek), onderarm: T.pols, handmat: T.hand ?? huid, broek: stof(T.broek), been: T.laars, laars: T.laars });
  for (const z of ['L', 'R']) f.hang('voet' + z, kegel(.055, .15, T.laars, { pos: [0, .035, .25], rot: [1.15, 0, 0], zijden: 10 })).hang('knie' + z, ring(.088, .024, T.sier, { pos: [0, -.02, 0], rot: [PI / 2, 0, 0] }));
  f.hang('romp', draai([[.06, -.05], [.2, -.01], [.185, .12], [.225, .32], [.215, .46], [.12, .565], [.02, .61]], stofT, { schaal: [1.04, 1, .82] }), cilinder(.075, .08, .14, huid, { pos: [0, .6, 0] }));
  f.hang('heup', draai([[.315, -.27], [.275, -.13], [.2, .06]], stof(T.tuniek, { dubbel: true }), { schaal: [1, 1, .86] }));
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + .2, b = blad(.24, .15, i % 2 ? stof(T.tuniek) : stof(T.zoom), { dik: .03 }); b.position.set(Math.sin(a) * .29, -.18, Math.cos(a) * .25); b.rotation.set(PI - .16, a, 0, 'YXZ'); f.hang('heup', b); }      // zoom van bladeren
  f.hang('romp', riem({ mat: T.riem, gesp: T.sier, straal: .205, plat: .84, hoogte: .04, dik: .032 }));
  gezicht(f, { wenkbrauw: T.haar, frons: T.frons ?? .16, mond: 0xb86a5a, oogmaat: 1.08, browdik: .8, neus: 0xeec09a, oog: T.oog ?? 0x1c4a38 });
  puntoren(f, { huid, lengte: .54 }); elfenhaar(f, T.haar, { lang: T.lang });
  bladkroon(f, T.kroonmat ?? T.sier, { trap: T.kroon, steen: T.steen });
  return f;
}
function bladschouders(f, m, n = 1, maat = 1) {      // schouderstukken van over elkaar vallende bladeren
  for (const [z, s] of [['L', 1], ['R', -1]]) for (let i = 0; i < n; i++) { const b = blad(.3 * maat, .19 * maat, m, { dik: .05 }); b.position.set(-s * .02, .09 - i * .07, 0); b.rotation.set(0, s * PI / 2, 0, 'YXZ'); b.rotateX(PI - .55 + i * .22); f.hang('arm' + z, b); }
}
function bouwSchutter(soort) {
  const goud = metaal(GOUD), zilver = metaal(0xdbe6ee, { ruw: .3 }), bruin = leer(0x8a5a33), donkerleer = leer(0x5a3a22);
  const T = {
    0: { tuniek: 0x7cb84e, zoom: 0x5a9440, mouw: 0xe9e2c2, broek: 0x8a6a42, haar: 0x9c4f26, lang: .66, kroon: 0, kroonmat: bruin, sier: bruin, riem: donkerleer, pols: bruin, laars: donkerleer, boog: 1.42, hout: leer(0xb57a42), tip: bruin, pijlveer: 0xffffff },
    1: { tuniek: 0x3fa050, zoom: 0xbfe07a, mouw: 0x57b85e, broek: 0x5f6f3a, haar: 0xf2c94c, lang: .78, kroon: 1, sier: zilver, riem: donkerleer, pols: bruin, laars: bruin, boog: 1.52, hout: leer(0x9a5a30), tip: zilver, pijlveer: 0xd6f08a, blad: true },
    2: { tuniek: 0x1f8048, zoom: 0xf2cf4a, mouw: 0xf4efd8, broek: 0xe9e2c2, haar: 0xfbe9a4, lang: .92, kroon: 2, sier: goud, riem: leer(0x7a4a22), pols: goud, laars: leer(0x2f6b3a), boog: 1.62, hout: metaal(0xf3d668, { ruw: .32 }), tip: goud, pijlveer: 0xffe27a, blad: true, gloei: 0xfff0a0, mantel: 0x2fae62, steen: glans(0x3fe0a0) },
    scherp: { tuniek: 0x2d5a44, zoom: 0x1d4030, mouw: 0x3a6e54, broek: 0x3a4a40, haar: 0xe4eaf0, lang: .86, kroon: 1, sier: zilver, riem: leer(0x2a2a26), pols: leer(0x3a2f28), laars: leer(0x2f2a26), boog: 1.86, hout: leer(0x4a3226), tip: zilver, pijlveer: 0xbfe4ff, blad: true, gloei: 0x9fe0ff, mantel: 0x14452f, frons: .3, steen: glans(0x7fd8ff) }
  }[soort];
  const f = elfenlijf(T), rijk = soort === 2 || soort === 'scherp';
  f.hang('romp', buis([[-.2, .5, .08], [-.09, .4, .185], [.06, .22, .175], [.17, .07, .13]], .026, T.riem));
  if (soort === 0) f.hang('romp', draai([[.26, .4], [.2, .52], [.1, .6]], stof(0x5a9440, { dubbel: true }), { schaal: [1.05, 1, .9] }));
  if (soort !== 0) bladschouders(f, T.sier, soort === 1 ? 1 : 2, soort === 1 ? .9 : 1.05);
  if (soort === 1) { f.hang('romp', draai([[.32, .32], [.24, .5], [.11, .6]], stof(0x2c7a3c, { dubbel: true }), { schaal: [1.05, 1, .9] }), blad(.17, .1, zilver, { pos: [0, .38, .25], rot: [.3, 0, 0] })); }
  if (T.mantel) {
    cape(f, 'cape', 'romp', [0, .52, -.12], { lengte: soort === 'scherp' ? .245 : .2, kleur: T.mantel, breedtes: soort === 'scherp' ? [.24, .33, .39, .43, .45] : [.22, .29, .33, .36, .36] });
    f.hang('romp', draai([[.29, .4], [.23, .52], [.11, .61]], stof(T.mantel, { dubbel: true }), { schaal: [1.05, 1, .9] }), blad(.18, .11, T.sier, { pos: [0, .4, .23], rot: [.3, 0, 0] }), ring(.285, .02, T.sier, { pos: [0, .405, 0], rot: [PI / 2, 0, 0], schaal: [1.05, .9, 1] }));
  }
  if (soort === 2) f.hang('romp', buis([[0, .34, .2], [-.06, .24, .19], [.05, .16, .175], [0, .09, .175]], .02, goud));
  const kk = pijlkoker({ leer: rijk ? (soort === 2 ? 0x2f6b3a : 0x3a2f28) : 0x8a5a33, veer: T.pijlveer, band: T.sier }); kk.position.set(-.22, .34, -.24); kk.rotation.set(-.2, 0, .6); kk.scale.setScalar(.95); f.hang('romp', kk);
  f.bot('boog', 'handL', [0, -.02, 0], { as: { y: [0, 0, 1], z: [0, -1, 0] } });
  elfenboog(f, 'boog', { hoogte: T.boog, hout: T.hout, tip: T.tip, blad: T.blad, greep: rijk ? leer(0xf4efd8) : undefined, trek: .6, pijl: soort === 'scherp' ? 1.1 : .98, pijlopties: { gloei: T.gloei || null, veer: T.pijlveer } });
  if (soort === 2) for (const y of [.74, -.74]) f.hang('boog', gloed(0xffe27a, .42, .4).translateY(y).translateZ(-.2));
  return f.klaar();
}

/* ================= elf met kruisboog ================= */
const K_R = (doel, wijs) => ({ doel, wijs, op: [0, 1, 0], knik: [-1, -.7, -.2] });
const K_L = (y, z = .07) => ({ doel: [0, y, z], in: 'kruisboog', knik: [1, -.8, -.2] });
const K_BENEN = { stapL: [.04, 0, .18, 0, .2], stapR: [-.04, 0, -.13, 0, -.6] };
const K_STA = { heup: { p: [0, -.03, 0], r: [0, -.3, 0] }, romp: [.03, -.15, 0], hoofd: [-.1, .45, 0], ...K_BENEN, grijpR: K_R([-.06, .86, .2], [.08, -.42, .9]), grijpL: K_L(.24), span: 1, bout: 1 };
const K_MIK = { heup: { p: [0, -.05, 0], r: [0, -.28, 0] }, romp: [.1, -.14, 0], hoofd: [-.02, .4, 0], ...K_BENEN, grijpR: K_R([-.02, 1.02, .2], [0, -.2, .98]), grijpL: K_L(.24), span: 1, bout: 1 };
const KRUIS = {
  rust: q => plus(plus(K_STA, adem(q, 1)), { grijpR: [0, .012 * golf(q, -.1), 0] }),
  aanval: q => ({ ...sleutels(q, [
    [0, K_MIK],
    [.2, { ...K_MIK, grijpR: K_R([-.02, 1.03, .21], [0, -.2, .98]) }, recht],
    [.3, { ...K_MIK, heup: { p: [0, -.05, -.04], r: [-.05, -.28, 0] }, romp: [.0, -.14, 0], hoofd: [.06, .4, 0], grijpR: K_R([-.02, 1.07, .12], [0, .02, 1]) }, uit],
    [.58, { ...K_MIK, romp: [.14, -.12, 0], hoofd: [-.12, .3, 0], grijpR: K_R([-.03, .93, .2], [.04, -.5, .86]) }, zacht],
    [.79, K_MIK]]), span: q < .2 ? 1 : q < .38 ? 0 : klem((q - .38) / .2), bout: q < .2 || q >= .58 ? 1 : 0 })
};
function bouwKruisboogschutter() {
  const zilver = metaal(0xdbe6ee, { ruw: .3 }), goud = metaal(GOUD), bruin = leer(0x6b4a2a);
  const T = { tuniek: 0x2a8a72, zoom: 0xd9e6ee, mouw: 0x39a588, broek: 0x4a5a50, haar: 0xe2a63a, lang: .7, kroon: 1, sier: zilver, riem: bruin, pols: zilver, laars: bruin, oog: 0x1b2440, frons: .22, steen: glans(0x3fd0c0) };
  const f = elfenlijf(T);
  // borstplaat van zilveren bladeren
  f.hang('romp', draai([[.215, .1], [.25, .3], [.235, .45], [.15, .55]], metaal(0xdbe6ee, { ruw: .3, dubbel: true }), { schaal: [1.04, 1, .84] }), blad(.36, .16, goud, { pos: [0, .13, .2], rot: [-.06, 0, 0] }));
  bladschouders(f, zilver, 2, 1.05);
  f.hang('heup', doos(.13, .2, .1, bruin, { rond: .03, pos: [-.27, -.06, .03], rot: [0, 0, .12] }));
  for (const x of [-.31, -.27, -.23]) f.hang('heup', cilinder(.014, .014, .12, bruin, { pos: [x, .08, .03], zijden: 6 }), blad(.09, .05, stof(0xffffff), { pos: [x, .1, .03], rot: [0, .6, 0] }));
  f.bot('kruisboog', 'greepR', [0, 0, 0]);
  kruisboog(f, 'kruisboog', { maat: 1.25, hout: leer(0xf0e2bc, { ruw: .5 }), staal: metaal(0xf3d668, { ruw: .3 }), veer: 0x8fe0c0 });
  for (const s of [1, -1]) { const b = blad(.22, .12, goud, { dik: .04 }); b.position.set(s * .5, .56, -.04); b.rotation.set(0, 0, s * -2.2); f.hang('kruisboog', b); }      // blad aan de punten van de boog
  f.hang('kruisboog', blad(.24, .13, goud, { pos: [0, .5, .07], dik: .04 }));
  return f.klaar();
}

/* ================= tovenaar ================= */
const M_STAF = { knik: [1, -.8, -.3] };
const M_STA = {
  heup: { p: [0, -.02, 0], r: [0, -.25, 0] }, romp: [.1, -.1, 0], hoofd: [-.2, .1, 0],
  stapL: [.02, 0, .08, 0, .1], stapR: [-.03, 0, -.06, 0, -.35],
  grijpL: { doel: [.4, .9, .52], wijs: [0, 1, .04], ...M_STAF },
  armR: [.5, .1, .4], elleboogR: 1.35
};
/* De spreuk: de tovenaar richt zich op en heft staf en hand hoog boven zijn hoofd, dan slaat hij de staf naar voren en werpt de spreuk met de open hand na. */
const MAGIER = {
  rust: q => ({ ...plus(plus(M_STA, adem(q, 1.1)), { armR: [.05 * golf(q, -.2), 0, 0], elleboogR: .06 * golf(q, -.25) }), flits: .1 + .08 * golf(q) }),
  aanval: q => ({ ...sleutels(q, [
    [0, M_STA],
    [.12, { heup: { p: [0, -.09, .01], r: [.05, -.32, 0] }, romp: [.18, -.2, 0], hoofd: [-.16, .2, 0], stapL: [.02, 0, .08, 0, .1], stapR: [-.03, 0, -.07, 0, -.35],
      grijpL: { doel: [.4, .84, .42], wijs: [0, .98, -.1], ...M_STAF }, armR: [.2, .3, .3], elleboogR: 1.6 }, zacht],
    [.32, { heup: { p: [0, .05, -.06], r: [-.08, -.35, 0] }, romp: [-.2, -.25, 0], hoofd: [-.12, .3, 0], stapL: [.02, 0, .08, 0, .1], stapR: [-.03, 0, -.1, 0, -.35],
      grijpL: { doel: [.34, 1.36, .32], wijs: [.02, .95, -.3], ...M_STAF }, armR: [2.35, .55, .2], elleboogR: .55 }, uit],
    [.444, { heup: { p: [0, -.08, .13], r: [.18, .02, 0] }, romp: [.3, .25, 0], hoofd: [-.3, -.25, 0], stapL: [.02, 0, .24, 0, .1], stapR: [-.03, 0, -.08, .25, -.35],
      grijpL: { doel: [.27, 1.08, .52], wijs: [0, .82, .57], ...M_STAF }, armR: [1.5, .12, .25], elleboogR: .12 }, aan],
    [.62, { heup: { p: [0, -.06, .09], r: [.1, .02, 0] }, romp: [.2, .2, 0], hoofd: [-.22, -.2, 0], stapL: [.02, 0, .21, 0, .1], stapR: [-.03, 0, -.08, .2, -.35],
      grijpL: { doel: [.29, 1.05, .48], wijs: [0, .87, .5], ...M_STAF }, armR: [1.35, .14, .25], elleboogR: .3 }, veert],
    [.885, M_STA]]), flits: Math.max(.1, puls(q, .46, .2, .38)) })
};
function bouwMagier(soort) {
  const goud = metaal(GOUD), ijzer = metaal(DONKERSTAAL, { ruw: .45 }), zilver = metaal(0xdfeaf2, { ruw: .3 }), ijs = glans(0xc4ecff, { ruw: .2 });
  const T = {
    0: { gewaad: 0x5f86d8, mantel: 0x3f63bc, voer: 0x3f63bc, hoed: 0x4a78d8, band: 0x2f4a96, rand: stof(0x2f4a96), sier: ijzer, haar: 0xa9a7a4, streep: 0x8b8a88, baard: .5, breed: .9, gloed: 0x9fefff, hout: 0x8a5e38, golf: stof(0xbfe2ff), tas: true },
    1: { gewaad: 0x5a6ad0, mantel: 0x6a42b0, voer: 0x4a2c86, hoed: 0x6f46bc, band: 0x35247a, rand: stof(0x9fd4ff), sier: zilver, haar: 0xd6d6d8, streep: 0xaeb2bc, baard: .68, breed: 1, gloed: 0x9fefff, hout: 0x7a4e30, golf: stof(0x9fe4ff), sterren: [[0, -.6, .16, .385, .1], [1, -1.3, .1, .28, .075], [0, -1.7, .12, .39, .075]], stermat: lichtgevend(0xffffff, .5), boek: 0x9a3f4a },
    2: { gewaad: 0x3c3fae, mantel: 0x4a2a94, voer: 0x2fa8b8, hoed: 0x43298e, band: 0x1e2f8a, rand: goud, sier: goud, haar: 0xfbfbf6, streep: 0xd2d8e4, baard: .84, breed: 1.12, gloed: 0xbff6ff, hout: 0x6b4526, golf: goud, bal: .1, sterren: [[0, -.6, .16, .385, .12], [1, -1.25, .1, .28, .09], [0, -1.75, .13, .385, .09], [0, .45, .14, .385, .09], [2, -.8, .08, .19, .065]], boek: 0x2a7a8a, lantaarn: true, rijk: true },
    storm: { gewaad: 0x2c4a8c, mantel: 0x1a2a5c, voer: 0xf2c23a, hoed: 0x1d2f68, band: 0x10193c, rand: goud, sier: goud, haar: 0xc6cede, streep: 0x9aa6bf, baard: .72, breed: 1.1, gloed: 0xffe27a, hout: 0x4a3a34, golf: lichtgevend(0xffe27a, .5), bliksem: true, soort: 'storm', lantaarn: true, rijk: true },
    vries: { gewaad: 0xb4dcf2, mantel: 0x78b6e0, voer: 0xf4fbff, hoed: 0x8cc6ec, band: 0x4a90c8, rand: stof(0xffffff, { ruw: 1 }), sier: zilver, haar: 0xe2f5ff, streep: 0xa8dcf6, baard: .78, breed: 1.1, gloed: 0xd8f2ff, hout: 0xa8b6c4, golf: stof(0xffffff), bont: true, soort: 'vries', sterren: [[0, -.6, .16, .385, .13], [1, -1.3, .1, .28, .09]], punten: 6, stermat: lichtgevend(0xffffff, .6), boek: 0x3f7ab8, rijk: true }
  }[soort];
  const zoom = T.rijk ? T.rand : stof(T.voer), gew = stof(T.gewaad, { dubbel: true, ruw: .85 }), man = stof(T.mantel, { dubbel: true, ruw: .85 });
  const f = mens({ zonder: ['romp', 'bekken', 'benen'], kleur: { mouw: stof(T.mantel), onderarm: stof(T.gewaad), laars: leer(0x4a3326), huid: 0xf0c49c }, maat: { spoor: .15 } });
  gezicht(f, { wenkbrauw: T.haar, browmaat: 1.45, browdik: 1.7, browhoog: -.01, frons: -.16, oogmaat: 1.0, neus: false, hoogte: .06 });
  f.hang('hoofd', bol(.078, stof(0xe6a684), { pos: opHoofd(f, 0, -.1, 1.08), schaal: [.95, 1.05, 1.15] }));
  haardos(f, T.haar, { achter: 2.05, opening: 2.1, bakkebaard: true });
  f.hang('hoofd', bol(.3, stof(T.haar, { ruw: .8 }), { pos: [0, f.kop.c[1] - .22, -.17], schaal: [1.2, 1.05, .62] }));      // haar tot op de schouders
  langebaard(f, T.haar, { lengte: T.baard, breed: T.breed, streep: T.streep, ring: T.rijk && soort !== 'vries' ? T.sier : null, ijs: T.bont ? ijs : null });
  // onderkleed tot op de grond met daarover een open mantel
  f.hang('heup', draai([[.44, -.555], [.42, -.4], [.33, -.15], [.27, .05], [.26, .1]], gew, { schaal: [1, 1, .88] }),
    draai([[.545, -.545], [.53, -.48], [.43, -.2], [.345, .03], [.33, .1]], man, { start: .62, boog: TAU - 1.24, schaal: [1, 1, .88] }),
    ring(.545, .032, zoom, { pos: [0, -.535, 0], rot: [PI / 2, 0, .62 - PI / 2 + PI], schaal: [1, .88, 1], boog: TAU }),
    ring(.315, .05, leer(0x5a3a26), { pos: [0, .07, 0], rot: [PI / 2, 0, 0], schaal: [1.05, .88, 1.2] }));
  for (const s of [1, -1]) f.hang('heup', buis([[s * .315, -.52, .41], [s * .3, -.4, .385], [s * .245, -.18, .31], [s * .2, .05, .25]], .028, zoom));
  f.hang('romp', draai([[.29, -.03], [.31, .14], [.29, .32], [.22, .47], [.12, .56], [.02, .58]], stof(T.gewaad), { schaal: [1, 1, .82] }),
    draai([[.335, -.03], [.345, .14], [.325, .32], [.26, .47], [.16, .56]], man, { start: .5, boog: TAU - 1, schaal: [1, 1, .85] }),
    draai([[.41, .33], [.35, .46], [.2, .575]], stof(T.voer, { dubbel: true }), { schaal: [1, 1, .88] }), ring(.408, .024, zoom, { pos: [0, .335, 0], rot: [PI / 2, 0, 0], schaal: [1, .88, 1] }));
  if (T.bont) for (let i = 0; i < 9; i++) { const a = i * TAU / 9; f.hang('romp', bol(.125, stof(0xffffff, { ruw: 1 }), { pos: [Math.sin(a) * .34, .42, Math.cos(a) * .28], schaal: [1, .75, 1] })); }
  if (T.bliksem) for (const a of [-1.15, -2.2]) { const b = pers([[-.04, .2], [.05, .2], [.0, .04], [.06, .04], [-.05, -.2], [-.01, -.03], [-.07, -.03]], .03, lichtgevend(0xffd24a, .7), { rand: .008, pos: [Math.sin(a) * .475, -.27, Math.cos(a) * .42] }); b.rotation.set(-.32, a, 0, 'YXZ'); f.hang('heup', b); }
  if (T.sterren && !T.bont) for (const [a, y, r, m] of [[-1.0, -.38, .495, .07], [-1.7, -.2, .425, .055], [-2.3, -.4, .5, .07]]) { const s = ster(m, T.rijk ? lichtgevend(0xffe27a, .5) : lichtgevend(0xffffff, .45), { punten: 5, dikte: .03, pos: [Math.sin(a) * r, y, Math.cos(a) * r * .88], schaduw: false }); s.rotation.set(-.35, a, 0, 'YXZ'); f.hang('heup', s); }
  // aan de riem: buidel, boek of lantaarntje
  if (T.tas) f.hang('heup', bol(.095, leer(0x8a5a33), { pos: [-.36, -.03, .12], schaal: [1, 1.1, .8] }), ring(.05, .02, leer(0x5a3a22), { pos: [-.36, .06, .12], rot: [PI / 2, 0, 0] }));
  if (T.boek) { const b = boek(leer(T.boek), T.sier); b.position.set(-.41, -.1, T.lantaarn ? -.1 : .1); b.rotation.set(0, -1.15 - (T.lantaarn ? .5 : 0), .12, 'YXZ'); f.hang('heup', b); }
  if (T.lantaarn) { const l = lantaarn(T.sier, soort === 'storm' ? 0xbfe8ff : 0xffd27a); l.position.set(-.34, .06, .24); l.scale.setScalar(1.15); f.hang('heup', l); }
  for (const z of ['L', 'R']) f.hang('elleboog' + z, draai([[.19, -.21], [.175, -.17], [.13, -.06], [.1, .03]], man, {}), ring(.188, .024, zoom, { pos: [0, -.205, 0], rot: [PI / 2, 0, 0] }), cilinder(.178, .178, .012, stof(T.voer), { pos: [0, -.185, 0] }));
  tovenaarshoed(f, { kleur: T.hoed, band: T.band, rand: T.rand, golf: T.golf, bal: T.bal, sterren: T.sterren, stermat: T.stermat, punten: T.punten, zoomdik: T.bont ? .05 : .028 });
  if (T.bliksem) { const b = pers([[-.05, .2], [.06, .2], [.0, .05], [.07, .05], [-.06, -.2], [-.01, -.03], [-.08, -.03]], .04, lichtgevend(0xffd24a, .8), { rand: .01, pos: [Math.sin(-.85) * .35, .3, Math.cos(-.85) * .35] }); b.rotation.set(-.3, -.85, 0, 'YXZ'); f.hang('hoed', b); }
  if (T.bont) for (const a of [-2.3, -1.75, -1.3, .9, 1.5]) f.hang('hoed', kegel(.035, .17, ijs, { pos: [Math.sin(a) * .6, -.13, Math.cos(a) * .58], rot: [PI, 0, 0], zijden: 6 }));
  f.bot('stafbot', 'greepL', [0, 0, 0]);
  knoeststaf(f, 'stafbot', { onder: .84, boven: 1.26, hout: leer(T.hout, { ruw: .75 }), sier: T.sier, gloed: T.gloed, soort: T.soort, ringen: soort === 0 ? [] : soort === 1 ? [1.1] : [1.1, .2, -.2], blaadje: soort === 1 || soort === 2 ? stof(0x6fc04a) : null });
  return f.klaar();
}

/* ================= dwergen: kanonnier en lader ================= */
const G_STA = {
  heup: { p: [0, -.03, 0], r: [0, -.3, 0] }, romp: [.03, -.15, 0], hoofd: [-.08, .4, 0],
  stapL: [.04, 0, .12, 0, .15], stapR: [-.05, 0, -.1, 0, -.5],
  grijpR: { doel: [-.48, .82, .22], wijs: [0, .8, .6], knik: [-1, -.5, -.5] },
  armL: [.1, .32, .2], elleboogL: 1.15
};
const KANONNIER = {
  rust: q => ({ ...plus(plus(G_STA, adem(q, 1.1)), { grijpR: [0, .012 * golf(q, -.1), 0] }), vonk: .3 + .15 * golf(q) }),
  aanval: q => ({ ...sleutels(q, [
    [0, G_STA],
    [.2, { heup: { p: [0, -.07, .06], r: [.1, -.2, 0] }, romp: [.22, -.05, 0], hoofd: [-.05, .15, 0], stapL: [.04, 0, .22, 0, .15], stapR: [-.05, 0, -.1, .15, -.5],
      grijpR: { doel: [-.34, 1.0, .42], wijs: [.2, .42, .88], knik: [-1, -.5, -.3] }, armL: [-.3, .3, .2], elleboogL: .9 }, zacht],
    [.3, { heup: { p: [0, -.09, .1], r: [.14, -.15, 0] }, romp: [.28, 0, 0], hoofd: [.05, .5, 0], stapL: [.04, 0, .26, 0, .15], stapR: [-.05, 0, -.1, .2, -.5],
      grijpR: { doel: [-.28, .98, .46], wijs: [.2, .2, .96], knik: [-1, -.5, -.3] }, armL: [-.4, .3, .2], elleboogL: .8 }, aan],
    [.42, { heup: { p: [0, -.08, -.12], r: [-.16, -.45, 0] }, romp: [-.3, -.3, 0], hoofd: [.12, .75, 0], stapL: [.04, 0, .1, 0, .15], stapR: [-.05, 0, -.2, 0, -.5],
      grijpR: { doel: [-.52, 1.12, -.12], wijs: [-.15, .93, -.3], knik: [-1, -.5, -.5] }, grijpL: { doel: [.2, 1.34, .38], knik: [1, -.3, -.5] } }, veert],
    [.7, { heup: { p: [0, -.06, -.08], r: [-.08, -.4, 0] }, romp: [-.14, -.25, 0], hoofd: [.04, .6, 0], stapL: [.04, 0, .11, 0, .15], stapR: [-.05, 0, -.16, 0, -.5],
      grijpR: { doel: [-.5, 1.02, -.02], wijs: [-.05, .97, -.05], knik: [-1, -.5, -.5] }, grijpL: { doel: [.26, 1.2, .36], knik: [1, -.3, -.5] } }, zacht],
    [.895, G_STA]]), vonk: Math.max(.3, puls(q, .31, .06, .22)) })
};
const L_HANDEN = { grijpL: { doel: [.2, -.04, -.02], in: 'kogel', knik: [1, -.6, -.4] }, grijpR: { doel: [-.2, -.04, -.02], in: 'kogel', knik: [-1, -.6, -.4] } };
const L_STA = { heup: { p: [0, -.04, 0], r: [.04, -.25, 0] }, romp: [.1, -.1, 0], hoofd: [-.12, .35, 0], stapL: [.05, 0, .1, 0, .15], stapR: [-.06, 0, -.08, 0, -.45], kogel: { p: [0, 0, 0] }, ...L_HANDEN };
const LADER = {
  rust: q => plus(plus(L_STA, adem(q, 1.2)), { kogel: { p: [0, .012 * golf(q, -.1), 0] } }),
  aanval: q => sleutels(q, [
    [0, L_STA],
    [.17, { heup: { p: [0, -.16, -.02], r: [.2, -.35, 0] }, romp: [.36, -.15, 0], hoofd: [.2, .6, 0], stapL: [.05, 0, .1, 0, .15], stapR: [-.06, 0, -.1, 0, -.45], kogel: { p: [0, -.06, -.03] }, ...L_HANDEN }, uit],
    [.25, { heup: { p: [0, -.19, -.03], r: [.24, -.38, 0] }, romp: [.42, -.15, 0], hoofd: [.26, .7, 0], stapL: [.05, 0, .1, 0, .15], stapR: [-.06, 0, -.1, 0, -.45], kogel: { p: [0, -.07, -.04] }, ...L_HANDEN }, recht],
    [.38, { heup: { p: [0, -.15, -.02], r: [.18, -.34, 0] }, romp: [.32, -.14, 0], hoofd: [.1, .5, 0], stapL: [.05, 0, .1, 0, .15], stapR: [-.06, 0, -.1, 0, -.45], kogel: { p: [0, -.05, -.03] }, ...L_HANDEN }, veert],
    [.62, { heup: { p: [0, .03, .04], r: [-.12, -.12, 0] }, romp: [-.26, .05, 0], hoofd: [-.3, .2, 0], stapL: [.05, 0, .14, 0, .15], stapR: [-.06, 0, -.08, .3, -.45], kogel: { p: [0, .44, -.02] }, ...L_HANDEN }, zacht],
    [.82, { heup: { p: [0, .02, .04], r: [-.1, -.12, 0] }, romp: [-.22, .05, 0], hoofd: [-.26, .2, 0], stapL: [.05, 0, .14, 0, .15], stapR: [-.06, 0, -.08, .25, -.45], kogel: { p: [0, .42, -.02] }, ...L_HANDEN }, zacht],
    [.91, L_STA]])
};
/* gedeeld dwergenlijf: kort en breed, dikke neus, gevlochten baard, leren schort en zware laarzen */
const DWERG_MAAT = { heup: .47, boven: .23, onder: .225, romp: .49, schouder: .37, schouderH: .37, arm: .29, pols: .27, kop: .42, spoor: .2 };
const DWERG = { dy: -.17, bx: 1.12, blik: -.2, op: -.1 };
const kort = p => { const r = verzet(p, DWERG); for (const k of ['stapL', 'stapR']) if (r[k]) r[k] = [r[k][0], r[k][1] * .8, r[k][2] * .8, r[k][3], r[k][4]]; if (r.heup && r.heup.p) r.heup = { ...r.heup, p: [r.heup.p[0], Math.min(.02, r.heup.p[1] * .75), r.heup.p[2]], r: [r.heup.r[0], r.heup.r[1] - .22, r.heup.r[2]] }; return r; };
const dwerg = P => ({ rust: q => kort(P.rust(q)), aanval: q => kort(P.aanval(q)) });
function dwergenlijf(T) {
  const goud = metaal(GOUD), donker = metaal(DONKERSTAAL, { ruw: .45 }), jas = stof(T.jas, { ruw: .82 }), huid = stof(0xf0b98e), sier = T.sier ?? donker, laars = leer(T.laars ?? 0x3f2d22);
  const f = mens({ zonder: ['romp', 'bekken', 'armen', 'handen', 'benen', 'voeten'], kleur: { huid }, maat: DWERG_MAAT });
  leden(f, { arm: .125, pols: .118, hand: .135, dij: .15, kuit: .14, voet: [.27, .19, .42], mouw: T.mouw ? stof(T.mouw) : jas, onderarm: T.handschoen ? leer(T.handschoen) : huid, handmat: T.handschoen ? leer(T.handschoen) : huid, broek: stof(T.broek ?? 0x4a4a55), been: laars, laars, neus: sier });
  f.hang('heup', bol(.33, stof(T.broek ?? 0x4a4a55), { pos: [0, .02, 0], schaal: [1.05, .7, .86] }), draai([[.42, -.14], [.4, -.05], [.36, .06]], stof(T.jas, { ruw: .82, dubbel: true }), { schaal: [1, 1, .86] }));
  f.hang('romp', draai([[.08, -.05], [.36, -.01], [.4, .12], [.385, .27], [.31, .4], [.16, .5], [.02, .54]], jas, { schaal: [1.02, 1, .84] }), riem({ mat: leer(0x4a2e1c), gesp: false, straal: .39, plat: .84, hoogte: .04, dik: .05 }));
  // leren schort: borststuk op de romp, voorpand op de heup
  const leerS = leer(T.schort, { dubbel: true, ruw: .68 }), rand = leer(T.schortrand ?? 0x4a2e1c);
  f.hang('romp', draai([[.418, .0], [.43, .13], [.412, .27], [.35, .385]], leerS, { start: -.8, boog: 1.6, schaal: [1.02, 1, .87] }), doos(.17, .15, .06, sier, { rond: .03, pos: [0, .045, .355] }),
    ...[1, -1].map(s => buis([[s * .23, .37, .22], [s * .27, .46, .08], [s * .2, .5, -.1], [s * .1, .4, -.28]], .034, rand)));
  f.hang('heup', draai([[.465, -.2], [.45, -.08], [.405, .07]], leerS, { start: -.85, boog: 1.7, schaal: [1, 1, .88] }), buis([-.85, -.5, 0, .5, .85].map(a => [Math.sin(a) * .468, -.195, Math.cos(a) * .412]), .024, rand));
  gezicht(f, { wenkbrauw: T.haar, frons: T.frons ?? .22, browdik: 1.9, browmaat: 1.25, oogmaat: T.oogmaat ?? .95, neus: false, hoogte: .13, spreid: .4 });
  dwergneus(f); rondeoren(f, huid, { maat: .11, binnen: 0xd98f6c }); haardos(f, T.haar, { achter: 2.05, opening: 2.5 });
  vlechtbaard(f, T.haar, { vlechten: T.vlechten, ring: sier, snor: T.snor ?? 1 });
  if (T.rijk) for (const [z, s] of [['L', 1], ['R', -1]]) f.hang('arm' + z, bol(.17, goud, { pos: [s * .02, .05, 0], schaal: [1.1, .6, 1.1] }), ring(.15, .024, metaal(0xfff0c0, { ruw: .3 }), { pos: [s * .02, .01, 0], rot: [PI / 2, 0, 0], schaal: [1.08, 1.08, 1] }));
  if (T.handschoen) for (const z of ['L', 'R']) f.hang('elleboog' + z, cilinder(.155, .13, .09, leer(T.handschoen), { pos: [0, -.12, 0] }), ring(.152, .022, sier, { pos: [0, -.08, 0], rot: [PI / 2, 0, 0] }));
  else for (const z of ['L', 'R']) f.hang('arm' + z, ring(.125, .035, T.mouw ? stof(T.mouw) : jas, { pos: [0, -.27, 0], rot: [PI / 2, 0, 0] }));      // opgestroopte mouw
  return f;
}
function bouwKanonnier(soort) {
  const goud = metaal(GOUD), koper = metaal(0xc9803e, { ruw: .4 }), staal = metaal(STAAL), donker = metaal(DONKERSTAAL, { ruw: .45 }), zwart = metaal(0x3c424e, { ruw: .5 });
  const T = {
    0: { jas: 0xb05a3a, mouw: 0xeadfc4, haar: 0x7a4422, schort: 0xd0a468, vlechten: [[0, .34, 1.25]], snor: .9, sier: donker },
    1: { jas: 0xa8382c, haar: 0xd0521e, schort: 0x8a5a33, vlechten: [[-.15, .38, 1.05], [.15, .38, 1.05]], handschoen: 0x5a3a22, sier: koper },
    2: { jas: 0xb52f28, haar: 0xc2410f, schort: 0x5f3820, schortrand: 0xf0c040, vlechten: [[-.2, .36, .95], [0, .48, 1.15], [.2, .36, .95]], snor: 1.1, handschoen: 0x5a3a22, sier: goud, rijk: true },
    bombarde: { jas: 0x3f4656, haar: 0x23252c, schort: 0x2f3038, schortrand: 0x8a2a22, vlechten: [[0, .5, 1.45]], snor: 1.15, handschoen: 0x23262e, broek: 0x2f3440, sier: staal, frons: .36 },
    vuurpot: { jas: 0x9a3218, haar: 0xf08a24, schort: 0x4f2f1c, schortrand: 0xf0a030, vlechten: [[-.14, .4, 1.05], [.14, .4, 1.05]], handschoen: 0x3a2a20, sier: koper, oogmaat: .1 }
  }[soort];
  const f = dwergenlijf(T);
  if (soort === 0) { leerkap(f, { kleur: 0x8a5a33, naad: 0x5a3a22 }); stofbril(f, { rand: donker, glas: glans(0xa8dcf0) }); }
  if (soort === 1) { ijzerkap(f, { staal, rand: donker, nagels: staal }); stofbril(f, { rand: koper, glas: glans(0x8fe0ff) }); }
  if (soort === 2) { ijzerkap(f, { staal: metaal(0xd4dde8, { ruw: .3 }), rand: goud, nagels: metaal(0xfff0c0), kam: goud, punt: goud }); stofbril(f, { rand: goud, glas: glans(0xffa83a), maat: 1.05 }); }
  if (soort === 'bombarde') {
    ijzerkap(f, { staal: zwart, rand: donker, nagels: staal, kam: donker, hoek: 1.02 });
    f.hang('hoofd', bol(.115, leer(0x1c1e24), { pos: opHoofd(f, -.42, .13, 1.0), schaal: [1, 1.1, .5], rot: [0, -.42, 0], schaduw: false }), buis([opHoofd(f, -1.4, .42, 1.03), opHoofd(f, -.8, .26, 1.03), opHoofd(f, -.42, .16, 1.04), opHoofd(f, .1, .02, 1.04)], .022, leer(0x1c1e24)));      // ooglap
    for (const [z, s] of [['L', 1], ['R', -1]]) f.hang('arm' + z, bol(.18, zwart, { pos: [s * .03, .04, 0], schaal: [1.1, .75, 1.1] }), ring(.17, .026, staal, { pos: [s * .03, -.03, 0], rot: [PI / 2, 0, 0], schaal: [1.08, 1.08, 1] }));
  }
  if (soort === 'vuurpot') { leerkap(f, { kleur: 0x6b3a1e, naad: 0xe08a2a }); stofbril(f, { rand: koper, glas: lichtgevend(0xffb040, .55), ogen: true, maat: 1.12 }); }
  if (soort === 0 || soort === 1) f.hang('heup', bol(.1, leer(0x5a3a22), { pos: [-.44, -.04, .06], schaal: [.8, 1.1, 1] }));      // kruitbuidel
  else f.hang('heup', buis([[-.43, .06, .12], [-.5, -.06, .08], [-.5, -.16, -.02], [-.44, -.2, -.12]], .06, leer(0xf0e2c0, { ruw: .5 })), ring(.062, .024, T.sier, { pos: [-.43, .06, .12], rot: [PI / 2, 0, 0] }), bol(.035, T.sier, { pos: [-.43, -.21, -.15] }));      // kruithoorn
  const stok = T.jas === 0x9a3218 ? fakkel({ lengte: .62 }) : lontstok({ lengte: .72, ijzer: T.rijk ? goud : undefined }), vuur = soort === 'vuurpot';
  const gl = gloed(vuur ? 0xffa030 : 0xffc060, 1, .5, { kern: .2 }), fl = gloed(0xfff2c0, 1, 0, { stralen: 6, kern: .25 });
  gl.position.set(0, stok.top, .03); fl.position.set(0, stok.top, .03); stok.g.add(gl, fl);
  f.hang('greepR', stok.g);
  f.regelaar('vonk', .3, w => { gl.scale.setScalar((vuur ? .8 : .5) + .5 * w); gl.material.uniforms.sterkte.value = .4 + .4 * Math.min(1, w); fl.visible = w > .45; fl.scale.setScalar(.25 + .5 * w); fl.material.uniforms.sterkte.value = klem((w - .4) * 1.7); });
  return f.klaar();
}
function bouwLader(trap) {
  const goud = metaal(GOUD), koper = metaal(0xc9803e, { ruw: .4 }), donker = metaal(DONKERSTAAL, { ruw: .45 }), rijk = trap >= 2;
  const f = dwergenlijf({ jas: rijk ? 0x7a4a9a : 0x6f5a8a, mouw: rijk ? null : 0xe4d8c4, haar: rijk ? 0xb8702a : 0x6b3a1c, schort: rijk ? 0x5f3820 : 0xd0a468, schortrand: rijk ? 0xf0c040 : undefined, vlechten: rijk ? [[-.24, .4, 1], [.24, .4, 1]] : [[-.2, .28, .9], [.2, .28, .9]], handschoen: 0x5a3a22, sier: rijk ? goud : donker, rijk });
  if (rijk) { ijzerkap(f, { staal: metaal(STAAL), rand: goud, nagels: metaal(0xfff0c0), kam: goud }); stofbril(f, { rand: goud, glas: glans(0x8fe0ff) }); }
  else { leerkap(f, { kleur: 0x7a5230, naad: 0x4a2e1c }); stofbril(f, { rand: koper, glas: glans(0xa8dcf0) }); }
  f.bot('kogel', 'romp', [0, .17, .5]);
  f.hang('kogel', kanonskogel(.21, { kleur: 0x565e6e }), bol(.05, mat(0xc4ccd8, { ruw: .3 }), { pos: [-.08, .12, .125], schaduw: false }));
  return f.klaar();
}

/* ================= de lijst ================= */
const volk = (id, bouw, P, o = {}) => ({
  id: 'toren-' + id, cel: 128, zoom: o.zoom ?? 1.25, veld: { hoogte: o.hoogte ?? 22, kruin: 2.02 }, bouw,
  anim: {
    rust: { beelden: 4, fps: 4, lus: true, pose: P.rust },
    aanval: { beelden: o.beelden ?? 9, fps: o.fps ?? 16, raak: o.raak ?? 4 / 9, pose: P.aanval }
  }
});
export default [
  ...[0, 1, 2].map(t => volk('schutter-' + t, () => bouwSchutter(t), elf(SCHUTTER), { hoogte: 21, zoom: 1.25 })),
  volk('schutter-scherp', () => bouwSchutter('scherp'), elf(SCHUTTER), { hoogte: 21, zoom: 1.2, fps: 11 }),
  volk('schutter-kruis', bouwKruisboogschutter, elf(KRUIS), { hoogte: 21, zoom: 1.3, beelden: 5, fps: 20, raak: 1 / 5 }),
  ...[0, 1, 2, 'storm', 'vries'].map(t => volk('magier-' + t, () => bouwMagier(t), MAGIER, { zoom: t === 'storm' ? .96 : 1.0, fps: 11 })),
  ...[0, 1, 2, 'bombarde', 'vuurpot'].map(t => volk('kanonnier-' + t, () => bouwKanonnier(t), dwerg(KANONNIER), { zoom: 1.1, beelden: 10, fps: 10, raak: 3 / 10 })),
  ...[1, 2].map(t => volk('lader-' + t, () => bouwLader(t), dwerg(LADER), { zoom: 1.1, beelden: 12, fps: 10, raak: 3 / 12 }))
];
