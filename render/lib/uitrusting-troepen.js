/* Dijkwacht renderpijplijn: uitrusting voor de eigen troepen (soldaten van de kazerne en de bemanning op de torens).
   Wapens liggen langs +Y met de oorsprong in de greep; hang ze aan greepL of greepR. Eigen ontwerp. */
import { THREE, bol, bolkap, bolstuk, capsule, doos, cilinder, kegel, ring, draai, pers, buis, ster, groep, gloed, staaf, zetStaaf, slang, stof, leer, metaal, glans, lichtgevend, mat, TAU } from './figuur.js';
import { opHoofd } from './mens.js';
import { GOUD, STAAL, DONKERSTAAL, HOUT, LEER, INKT } from './uitrusting.js';

const PI = Math.PI;

/* ---------- wapens ---------- */
/** knots({ lengte, hout, ijzer, noppen }): houten knuppel die naar boven dikker wordt, met een ijzeren band en noppen. */
export function knots(o = {}) {
  const L = o.lengte ?? .62, hout = o.hout ?? leer(0x9a6a3a, { ruw: .75 }), ijzer = o.ijzer ?? metaal(DONKERSTAAL, { ruw: .5 });
  const g = groep({},
    cilinder(.105, .048, L + .1, hout, { pos: [0, L / 2 - .05, 0], zijden: 14 }),
    bol(.118, hout, { pos: [0, L, 0], schaal: [1, .8, 1] }),
    ring(.108, .026, ijzer, { pos: [0, L - .1, 0], rot: [PI / 2, 0, 0] }),
    ring(.07, .02, leer(0x5a3a22), { pos: [0, .1, 0], rot: [PI / 2, 0, 0] }),
    bol(.06, hout, { pos: [0, -.12, 0] }));
  const n = o.noppen ?? 4;
  for (let i = 0; i < n; i++) { const a = i * TAU / n + .4; g.add(kegel(.035, .09, ijzer, { pos: [Math.cos(a) * .125, L - .02, Math.sin(a) * .125], rot: [Math.sin(a) * PI / 2, 0, -Math.cos(a) * PI / 2], zijden: 8 })); }
  return g;
}
/** bijl({ lengte, blad, steel, band, baard }): handbijl; de snede zit aan de -X-kant (dat is vooruit als de hand hem rechtop houdt). */
export function bijl(o = {}) {
  const L = o.lengte ?? .7, blad = o.blad ?? metaal(0xd5dde8, { ruw: .25 }), steel = o.steel ?? leer(0x7a5230, { ruw: .7 }), b = o.baard ?? .3;
  return groep({},
    cilinder(.04, .046, L + .14, steel, { pos: [0, L / 2 - .07, 0], zijden: 10 }),
    bol(.055, steel, { pos: [0, -.14, 0] }),
    pers([[-.02, L - .2], [-b * .6, L - .27, -.12, L - .2], [-b, L - .36, -b * .92, L - .3], [-b - .03, L - .08, -b - .08, L - .22], [-b, L + .14, -b - .06, L + .04], [-.02, L - .02, -.14, L + .04]], .055, blad, { rand: .02 }),
    doos(.11, .2, .1, o.band ?? metaal(DONKERSTAAL, { ruw: .45 }), { rond: .03, pos: [0, L - .1, 0] }),
    o.punt ? kegel(.045, .14, blad, { pos: [0, L + .08, 0], zijden: 8 }) : null,
    ring(.047, .018, leer(0x4a2e18), { pos: [0, .09, 0], rot: [PI / 2, 0, 0] }), ring(.047, .018, leer(0x4a2e18), { pos: [0, -.03, 0], rot: [PI / 2, 0, 0] }));
}
/** strijdhamer({ lengte, kop, goud, steel }): hamer met een vierkante kop en een punt aan de achterkant. */
export function strijdhamer(o = {}) {
  const L = o.lengte ?? .78, kop = o.kop ?? metaal(0xe4e9f0, { ruw: .3 }), goud = o.goud ?? metaal(GOUD);
  const g = groep({},
    cilinder(.04, .045, L + .16, o.steel ?? leer(0x8a6a44, { ruw: .7 }), { pos: [0, L / 2 - .08, 0], zijden: 10 }),
    bol(.062, goud, { pos: [0, -.16, 0] }),
    doos(.36, .2, .2, kop, { rond: .045, pos: [-.02, L, 0] }),
    doos(.07, .225, .225, goud, { rond: .02, pos: [-.17, L, 0] }), doos(.07, .225, .225, goud, { rond: .02, pos: [.1, L, 0] }),
    kegel(.07, .15, kop, { pos: [.22, L, 0], rot: [0, 0, -PI / 2], zijden: 8 }),
    bol(.055, goud, { pos: [0, L + .12, 0] }),
    ring(.05, .02, goud, { pos: [0, L - .16, 0], rot: [PI / 2, 0, 0] }), ring(.048, .018, goud, { pos: [0, .1, 0], rot: [PI / 2, 0, 0] }));
  if (o.gloei) g.add(gloed(o.gloei, .62, .42, { kern: .12 }).translateY(L).translateX(-.05));
  return g;
}
/** hooivork({ lengte }): lange steel met drie tanden. */
export function hooivork(o = {}) {
  const L = o.lengte ?? 1.0, hout = leer(0x9a6c3c, { ruw: .75 }), ijzer = o.ijzer ?? metaal(0x9aa4b2, { ruw: .45 });
  const g = groep({},
    cilinder(.036, .04, L + .4, hout, { pos: [0, L / 2 - .2, 0], zijden: 10 }),
    cilinder(.05, .05, .1, ijzer, { pos: [0, L, 0], zijden: 10 }),
    buis([[-.15, L + .16, 0], [-.14, L + .06, 0], [0, L + .02, 0], [.14, L + .06, 0], [.15, L + .16, 0]], .028, ijzer));
  for (const x of [-.15, 0, .15]) g.add(cilinder(.024, .028, x ? .2 : .3, ijzer, { pos: [x, L + (x ? .25 : .17), 0], zijden: 8 }), kegel(.03, .1, ijzer, { pos: [x, L + (x ? .39 : .36), 0], zijden: 8 }));
  return g;
}
/** rondschild({ straal, veld, rand, knop, kruis, nagels }): rond schild, voorkant naar +Z, oorsprong in het midden. */
export function rondschild(o = {}) {
  const r = o.straal ?? .34, rand = o.rand ?? metaal(DONKERSTAAL, { ruw: .45 });
  const g = groep({},
    cilinder(r, r, .06, o.veld && o.veld.isMaterial ? o.veld : stof(o.veld ?? 0x9a6c3c, { ruw: .7 }), { rot: [PI / 2, 0, 0] }),
    ring(r, .04, rand, {}),
    bol(o.knopmaat ?? .1, o.knop ?? rand, { pos: [0, 0, .04], schaal: [1, 1, .62] }),
    doos(.08, .28, .05, leer(LEER), { pos: [0, 0, -.05] }));
  if (o.planken) for (const x of [-r * .45, 0, r * .45]) g.add(doos(.016, Math.sqrt(r * r - x * x) * 1.86, .02, mat(0x5a3a22, { ruw: .9 }), { rond: .005, pos: [x, 0, .028], schaduw: false }));
  if (o.kruis) g.add(doos(r * 1.7, .075, .03, stof(o.kruis, { ruw: .6 }), { rond: .012, pos: [0, 0, .03] }), doos(.075, r * 1.7, .03, stof(o.kruis, { ruw: .6 }), { rond: .012, pos: [0, 0, .03] }));
  if (o.nagels) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + .5; g.add(bol(.03, o.nagels, { pos: [Math.cos(a) * r * .72, Math.sin(a) * r * .72, .035] })); }
  return g;
}
/** lontstok({ lengte, hout, ijzer }): stok met een smeulende lont in een vork. Geeft { g, top } terug; top is de plek van de gloed langs +Y. */
export function lontstok(o = {}) {
  const L = o.lengte ?? .95, hout = o.hout ?? leer(0x7a5230, { ruw: .7 }), ijzer = o.ijzer ?? metaal(DONKERSTAAL, { ruw: .45 });
  const g = groep({},
    cilinder(.034, .04, L + .35, hout, { pos: [0, L / 2 - .175, 0], zijden: 10 }),
    bol(.05, ijzer, { pos: [0, -.35, 0] }),
    cilinder(.048, .048, .1, ijzer, { pos: [0, L - .02, 0], zijden: 10 }),
    buis([[-.09, L + .17, 0], [-.07, L + .08, 0], [0, L + .03, 0], [.07, L + .08, 0], [.09, L + .17, 0]], .024, ijzer),
    buis([[-.085, L + .15, 0], [0, L + .19, .03], [.085, L + .15, 0], [.12, L + .05, .04]], .026, stof(0xe8dcc0, { ruw: .9 })),
    bol(.05, lichtgevend(o.vuur ?? 0xffb03a, 1.5, { gloeikleur: 0xff7a1a }), { pos: [0, L + .2, .03], schaduw: false }));
  return { g, top: L + .2 };
}
/** fakkel({ lengte }): korte toorts met een vlam. Geeft { g, top } terug. */
export function fakkel(o = {}) {
  const L = o.lengte ?? .7, g = groep({},
    cilinder(.04, .045, L + .3, leer(0x6b4526, { ruw: .75 }), { pos: [0, L / 2 - .15, 0], zijden: 10 }),
    cilinder(.085, .06, .2, metaal(DONKERSTAAL, { ruw: .5 }), { pos: [0, L + .05, 0], zijden: 12 }),
    bol(.1, lichtgevend(0xff8a2a, 1.3, { gloeikleur: 0xff5a10 }), { pos: [0, L + .2, 0], schaal: [1, 1.25, 1], schaduw: false }),
    kegel(.075, .26, lichtgevend(0xffd24a, 1.6, { gloeikleur: 0xffa020 }), { pos: [0, L + .38, 0], schaduw: false }));
  return { g, top: L + .3 };
}
/** kruisboog(fig, bot, { hout, staal }): kruisboog langs +Y van het bot. Regelaars: span (1 = pees gespannen) en bout (1 = bout ligt erop). */
export function kruisboog(fig, bot, o = {}) {
  const hout = o.hout ?? leer(0x8a5a33, { ruw: .65 }), staal = o.staal ?? metaal(STAAL, { ruw: .35 }), peesMat = mat(0xf4ecd8, { ruw: .6 });
  const yb = .62, b = .42, terug = .2;      // hoogte van de boog op de lade, halve spanwijdte, plek van de noot
  const p1 = staaf(.018, peesMat, { schaduw: false }), p2 = staaf(.018, peesMat, { schaduw: false });
  const bout = groep({}, cilinder(.024, .024, .46, leer(0x6b4526), { pos: [0, terug + .25, -.055], zijden: 8 }), kegel(.05, .13, o.punt ?? metaal(0xe6ecf3), { pos: [0, terug + .54, -.055], zijden: 8 }),
    pers([[0, 0], [.07, .02], [.07, .1], [0, .13]], .014, stof(o.veer ?? 0xffffff, { dubbel: true }), { rand: 0, pos: [0, terug + .03, -.06], rot: [0, PI / 2, 0], schaduw: false }));
  fig.hang(bot, groep({ schaal: o.maat ?? 1 },
    doos(.085, .86, .1, hout, { rond: .03, pos: [0, .2, 0] }),
    doos(.1, .2, .16, hout, { rond: .04, pos: [0, -.18, .03] }),
    buis([[-b, yb - .16, -.03], [-b * .62, yb - .04, -.03], [0, yb, -.03], [b * .62, yb - .04, -.03], [b, yb - .16, -.03]], .036, staal, { stappen: 24 }),
    doos(.13, .09, .13, staal, { rond: .03, pos: [0, yb, -.03] }),
    ring(.06, .02, staal, { pos: [0, yb + .09, 0] }),
    doos(.05, .05, .09, staal, { rond: .015, pos: [0, terug, -.06] }),
    doos(.04, .16, .04, staal, { rond: .015, pos: [0, .05, .08], rot: [.5, 0, 0] }),
    p1, p2, bout));
  fig.regelaar('span', 1, s => { const y = yb - .16 - (yb - .16 - terug) * Math.max(0, Math.min(1, s)); zetStaaf(p1, [-b, yb - .16, -.05], [0, y, -.055]); zetStaaf(p2, [b, yb - .16, -.05], [0, y, -.055]); });
  fig.regelaar('bout', 1, w => { bout.visible = w > .5; });
}
/** kanonskogel(r): zware ijzeren bol. */
export const kanonskogel = (r = .17, o = {}) => groep({}, bol(r, metaal(o.kleur ?? 0x3a3f4a, { ruw: .5, metaal: .5 })), o.gloei ? gloed(o.gloei, r * 3.2, .45) : null);

/* ---------- hoofddeksels en haar ---------- */
/** openhelm(fig, { staal, rand, voor, open, diep, neus, kam, knop }): helm die het gezicht vrijlaat. voor = hoe ver de kap over het voorhoofd komt (rad vanaf de kruin),
    open = halve breedte van de gezichtsopening (rad), diep = tot waar de zijkanten en de nek reiken (rad vanaf de kruin). */
export function openhelm(fig, o = {}) {
  const c = fig.kop.c, r = fig.kop.r + .035, staal = o.staal ?? metaal(STAAL), rand = o.rand ?? metaal(DONKERSTAAL, { ruw: .4 });
  const voor = o.voor ?? 1.1, open = o.open ?? 1.0, diep = o.diep ?? 2.0, S = [1, .97, 1];
  const g = groep({ pos: c },
    bolkap(r, staal, { hoek: voor + .03, schaal: S }),
    bolstuk(r, staal, [open, TAU - open], [voor, diep], { schaal: S }),
    ring(r * Math.sin(voor) + .004, .034, rand, { pos: [0, r * Math.cos(voor) * .97, 0], rot: [PI / 2, 0, 0] }));
  for (const s of [1, -1]) { const p = []; for (let t = voor; t <= diep + .01; t += (diep - voor) / 5) p.push([Math.sin(s * open) * Math.sin(t) * (r + .004), Math.cos(t) * r * .97, Math.cos(open) * Math.sin(t) * (r + .004)]); g.add(buis(p, .03, rand)); }
  if (o.neus) g.add(doos(.075, .33, .05, o.neus === true ? staal : o.neus, { rond: .02, pos: [0, r * .03, r + .012], rot: [-.06, 0, 0] }));
  if (o.kam) g.add(ring(r + .006, .036, o.kam, { rot: [0, PI / 2, 0], boog: PI * .98, schaal: S }));
  if (o.knop) g.add(bol(.06, o.knop, { pos: [0, r * .97, 0] }));
  if (o.nek) g.add(ring(r * Math.sin(diep) + .01, .034, rand, { pos: [0, r * Math.cos(diep) * .97, 0], rot: [PI / 2, 0, PI / 2 + open], boog: TAU - 2 * open }));
  fig.hang('hoofd', g); return g;
}
/** ketelhoed(fig, { staal, rand, hoek, luifel, schuin }): ijzeren hoed met een smalle rand rondom. hoek = hoe ver de bol over het hoofd komt (rad vanaf de kruin),
    luifel = breedte van de rand (1 = gewoon), schuin = kanteling naar achteren (negatief). Een kleinere hoek en luifel laten van boven meer gezicht zien. */
export function ketelhoed(fig, o = {}) {
  const c = fig.kop.c, r = fig.kop.r + .035, staal = o.staal ?? metaal(STAAL), h = o.hoek ?? .96, y = r * Math.cos(h) * .97, R = r * Math.sin(h), lf = o.luifel ?? 1;
  const g = groep({ pos: c },
    bolkap(r, staal, { hoek: h + .05, schaal: [1, .97, 1] }),
    draai([[R - .03, y + .03], [R + .08 * lf, y - .01], [R + .115 * lf, y - .04], [R + .125 * lf, y - .02], [R + .09 * lf, y + .02], [R - .02, y + .06]], staal, { glad: false }),
    ring(R + .005, .03, o.rand ?? metaal(DONKERSTAAL, { ruw: .4 }), { pos: [0, y + .04, 0], rot: [PI / 2, 0, 0] }),
    bolstuk(r - .012, o.kap ?? leer(0x6b4526), [1.15, TAU - 1.15], [h, 1.95], { schaal: [1, .97, 1] }),
    o.knop ? bol(.055, o.knop, { pos: [0, r * .97, 0] }) : null);
  g.rotation.x = o.schuin ?? -.12;
  fig.hang('hoofd', g); return g;
}
/** muts(fig, { kleur, rand, pluis }): mutsje of leren kapje op de kruin met een dikke omslag. */
export function muts(fig, o = {}) {
  const c = fig.kop.c, r = fig.kop.r + .03, kl = o.kleur && o.kleur.isMaterial ? o.kleur : stof(o.kleur ?? 0x8a5a33, { ruw: .85 }), h = o.diep ?? 1.08;
  const g = groep({ pos: c },
    bolkap(r, kl, { hoek: h + .04, schaal: [1, 1, 1] }),
    ring(r * Math.sin(h) + .012, o.omslag ?? .05, o.rand && o.rand.isMaterial ? o.rand : stof(o.rand ?? 0x6b4526, { ruw: .85 }), { pos: [0, r * Math.cos(h), 0], rot: [PI / 2, 0, 0] }),
    o.pluis ? bol(.075, o.pluis.isMaterial ? o.pluis : stof(o.pluis), { pos: [0, r + .02, -.02] }) : null);
  g.rotation.x = o.schuin ?? -.12;
  fig.hang('hoofd', g); return g;
}
/** strohoed(fig, { kleur, band }): strohoed met een rand. */
export function strohoed(fig, o = {}) {
  const c = fig.kop.c, r = fig.kop.r, stro = stof(o.kleur ?? 0xe6c66a, { ruw: .95 });
  const g = groep({ pos: [c[0], c[1] + r * .6, c[2] - .06], rot: [-.3, 0, .05] },
    draai([[.0, -.02], [.38, -.02], [.5, -.05], [.545, -.04], [.52, -.01], [.38, .04], [.0, .05]], stro, { glad: false }),
    draai([[.37, .0], [.36, .12], [.3, .24], [.16, .31], [.0, .32]], stro, {}),
    ring(.365, .034, stof(o.band ?? 0xa8402f, { ruw: .7 }), { pos: [0, .07, 0], rot: [PI / 2, 0, 0] }));
  fig.hang('hoofd', g); return g;
}
/** haardos(fig, kleur, { pony, achter, bakkebaard }): haar onder een muts of helm: achterhoofd, pony en lokken bij de oren. */
export function haardos(fig, kleur, o = {}) {
  const c = fig.kop.c, r = fig.kop.r, haar = stof(kleur, { ruw: .78 });
  if (o.achter !== false) fig.hang('hoofd', bolkap(r + .022, stof(kleur, { ruw: .78, dubbel: true }), { pos: c, hoek: o.achter ?? 1.9, opening: o.opening ?? 1.9, schaal: [1, .97, 1] }));
  if (o.pony) for (const [h, m] of [[-.8, .1], [-.3, .12], [.2, .12], [.7, .1]]) fig.hang('hoofd', bol(m, haar, { pos: opHoofd(fig, h, o.pony === true ? .62 : o.pony, 1.0), schaal: [1.2, .75, .55], rot: [0, h, 0] }));
  if (o.bakkebaard) for (const s of [1, -1]) fig.hang('hoofd', capsule(.055, .1, haar, { pos: opHoofd(fig, s * 1.2, .05, 1.02) }));
  return haar;
}
/** snor(fig, kleur, { maat }): twee krullen onder de neus. */
export function snor(fig, kleur, o = {}) {
  const m = o.maat ?? 1, kl = stof(kleur, { ruw: .8 });
  for (const s of [1, -1]) fig.hang('hoofd', capsule(.05 * m, .15 * m, kl, { pos: opHoofd(fig, s * .24 * m, -.24, 1.035), rot: [0, s * .25, s * (o.hang ?? 1.25)], schaduw: false }));
}
/** kinbaard(fig, kleur, { lengte, breed }): baard om de kin die in een punt uitloopt (vast, deint niet na). */
export function kinbaard(fig, kleur, o = {}) {
  const c = fig.kop.c, L = o.lengte ?? .3, b = o.breed ?? 1, kl = stof(kleur, { ruw: .82 });
  fig.hang('hoofd', bol(.29, kl, { pos: [0, c[1] - .26, c[2] + .2], schaal: [1.12 * b, .6, .78] }),
    draai([[.02, -L], [.12 * b, -L * .55], [.2 * b, 0], [.12 * b, .08]], kl, { pos: [0, c[1] - .34, c[2] + .31], rot: [-.25, 0, 0], schaal: [1.15, 1, .7] }));
}
/** hoorns(fig, { kleur, maat }): twee gebogen hoorns aan de zijkant van een helm. */
export function hoorns(fig, o = {}) {
  const c = fig.kop.c, r = fig.kop.r + .04, m = o.maat ?? 1, kl = leer(o.kleur ?? 0xf4ecd8, { ruw: .5 });
  for (const s of [1, -1]) {
    const p0 = [s * r * .92, c[1] + r * .3, c[2] - .02];
    fig.hang('hoofd', buis([p0, [p0[0] + s * .16 * m, p0[1] + .08 * m, p0[2]], [p0[0] + s * .25 * m, p0[1] + .25 * m, p0[2] + .03], [p0[0] + s * .21 * m, p0[1] + .43 * m, p0[2] + .06]], .062 * m, kl, { stappen: 18 }),
      kegel(.062 * m, .16 * m, kl, { pos: [p0[0] + s * .185 * m, p0[1] + .5 * m, p0[2] + .07], rot: [.1, 0, s * .28], zijden: 10 }),
      ring(.075 * m, .028, metaal(DONKERSTAAL, { ruw: .45 }), { pos: [p0[0] + s * .03, p0[1] + .01, p0[2]], rot: [0, PI / 2, 0] }));
  }
}
/** schort(o): leren voorschoot voor op de romp (hang aan heup). */
export function schort(o = {}) {
  const kl = leer(o.kleur ?? 0x7a4a22, { dubbel: true, ruw: .7 });
  return groep({},
    draai([[.36, -.3], [.34, -.1], [.3, .06], [.31, .2], [.3, .42]], kl, { start: -.95, boog: 1.9, schaal: [1, 1, .84] }),
    buis([[-.24, .42, .13], [-.2, .56, .0], [0, .6, -.12], [.2, .56, .0], [.24, .42, .13]], .024, kl));
}

/* ---------- hulpjes ---------- */
/** opRomp(x, y, uit): punt op de voorkant van de standaardromp van mens() (in de ruimte van het rompbot); uit = hoe ver het erbovenop ligt. */
export function opRomp(x, y, uit = .012, buik = 1.06, plat = .8) {
  const P = [[-.03, .06], [0, .255], [.13, .3], [.3, .305], [.45, .255], [.55, .135], [.58, .02]];
  let r = P[P.length - 1][1];
  for (let i = 1; i < P.length; i++) if (y <= P[i][0]) { const a = P[i - 1], b = P[i]; r = a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]); break; }
  const R = r * buik, xx = Math.min(Math.abs(x), R * .98);
  return [x, y, plat * Math.sqrt(R * R - xx * xx) + uit];
}
/** naad(punten, dik, m): dun bandje over de romp langs [x, y]-punten (stiksel, bies, embleem). */
export const naad = (punten, dik, m, uit = .012) => buis(punten.map(p => opRomp(p[0], p[1], uit)), dik, m, { stappen: punten.length * 8 });
/** hesje(kleur, { uit }): mouwloos hes dat strak over de romp valt (wapenrok, wambuis). Hang aan romp. */
export function hesje(m, o = {}) {
  const u = o.uit ?? .022;
  return draai([[.2, -.04], [.262 + u, 0], [.3 + u, .13], [.305 + u, .3], [.258 + u, .45], [.15 + u, .545]], m, { schaal: [1.06, 1, .8 * 1.06 + u * .6], ...o });
}
/** rokje(m, { lang, wijd }): korte rok of panden onder de riem. Hang aan heup; het materiaal moet dubbelzijdig zijn. */
export function rokje(m, o = {}) {
  const L = o.lang ?? .25, w = o.wijd ?? .37;
  return draai([[w, -L], [w - .025, -L * .5], [.3, .05]], m, { schaal: [1, 1, .86], ...o });
}
/** puntmuts(fig, { kleur, band, lengtes, stralen, bal, ster, rust }): hoge punthoed zonder rand; de punt deint na. Maakt het bot 'hoed'. */
export function puntmuts(fig, o = {}) {
  const c = fig.kop.c, r = fig.kop.r, kl = o.kleur && o.kleur.isMaterial ? o.kleur : stof(o.kleur ?? 0x33429a, { ruw: .8 }), R = .4;
  fig.bot('hoed', 'hoofd', [c[0], c[1] + r * .52, c[2] - .06], { rust: o.rust ?? [-.34, 0, .06] });
  fig.hang('hoed', draai([[R + .05, -.09], [R + .035, -.02], [R, .06]], stof(o.voering ?? o.kleur ?? 0x33429a, { ruw: .8, dubbel: true }), {}),
    ring(R + .012, .052, o.band && o.band.isMaterial ? o.band : stof(o.band ?? 0xf0e6cc, { ruw: .6 }), { pos: [0, .03, 0], rot: [PI / 2, 0, 0] }));
  if (o.gesp) fig.hang('hoed', doos(.12, .12, .05, o.gesp, { rond: .02, pos: [0, .035, R + .04] }));
  const len = o.lengtes ?? [.27, .25, .21, .18], botten = [];
  for (let i = 0; i < len.length; i++) { const nm = 'hoedpunt' + (i + 1); fig.bot(nm, i ? botten[i - 1] : 'hoed', [0, i ? len[i - 1] : .05, 0], { rust: i ? [-.24, 0, .14] : [0, 0, 0] }); botten.push(nm); }
  fig.ketting('hoedpunt', { schakels: botten.slice(1), wijs: 1, sleep: .1, traag: .05, max: .45, wind: .03, stijf: [.5, .9, 1.3] });
  slang(fig, botten, { stralen: o.stralen ?? [R, .3, .2, .115, .035], mat: kl, punt: [0, len[len.length - 1], 0], zijden: 20, stappen: 20 });
  const laatste = botten[botten.length - 1];
  if (o.bal) fig.hang(laatste, bol(o.bal, o.balmat ?? lichtgevend(0xffe27a, .7), { pos: [0, len[len.length - 1] + .03, 0] }));
  (o.sterren || []).forEach(([b, hoek, hoog, straal, maat, punten]) => { const s = ster(maat ?? .07, o.stermat ?? lichtgevend(0xffe27a, .55), { punten: punten ?? 5, pos: [Math.sin(hoek) * straal, hoog, Math.cos(hoek) * straal], schaduw: false }); s.rotation.set(-.3, hoek, 0, 'YXZ'); fig.hang(botten[b], s); });
}
/** klauwstaf(fig, bot, { onder, boven, hout, sier, gloed }): toverstaf langs +Y met een open klauw. Maakt het bot 'kristal' (de plek boven de klauw waar het spel
    het kristal tekent) en de regelaar flits (0..1): een gloed met stralenkrans op die plek. */
export function klauwstaf(fig, bot, o = {}) {
  const onder = o.onder ?? .8, boven = o.boven ?? .86, hout = o.hout ?? leer(HOUT, { ruw: .7 }), sier = o.sier ?? metaal(DONKERSTAAL, { ruw: .45 }), top = boven + .17;
  const g = groep({}, cilinder(.046, .058, onder + boven, hout, { pos: [0, (boven - onder) / 2, 0], zijden: 12 }),
    bol(.068, sier, { pos: [0, -onder, 0], schaal: [1, .7, 1] }),
    ring(.06, .024, sier, { pos: [0, boven - .1, 0], rot: [PI / 2, 0, 0] }), ring(.064, .024, sier, { pos: [0, .15, 0], rot: [PI / 2, 0, 0] }), ring(.066, .024, sier, { pos: [0, -.15, 0], rot: [PI / 2, 0, 0] }),
    bol(.07, sier, { pos: [0, boven, 0], schaal: [1, .8, 1] }));
  for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, cx = Math.cos(a), cz = Math.sin(a); g.add(buis([[cx * .03, boven, cz * .03], [cx * .13, boven + .07, cz * .13], [cx * .15, boven + .19, cz * .15], [cx * .08, boven + .29, cz * .08]], .026, sier, { stappen: 14 })); }
  const kleur = o.gloed ?? 0x9fefff, halo = gloed(kleur, 1, .35), straal = gloed(0xffffff, 1, 0, { stralen: 4, kern: .3 });
  halo.position.set(0, top, 0); straal.position.set(0, top, 0); g.add(halo, straal);
  fig.hang(bot, g); fig.bot('kristal', bot, [0, top, 0]);
  fig.regelaar('flits', 0, w => {
    halo.scale.setScalar(.5 + .45 * w); halo.material.uniforms.sterkte.value = .3 + .5 * w;
    straal.scale.setScalar(.3 + .6 * w); straal.material.uniforms.sterkte.value = Math.min(1, w * 1.2); straal.visible = w > .03;
  });
  return g;
}
