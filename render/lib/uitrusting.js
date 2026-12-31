/* Dijkwacht renderpijplijn: losse uitrusting die je aan gewrichten hangt.
   Wapens liggen langs +Y met de oorsprong in de greep; hang ze aan greepL of greepR. */
import { THREE, Figuur, bol, capsule, doos, cilinder, kegel, ring, bolkap, bolstuk, draai, pers, buis, ster, groep, staaf, zetStaaf, gloed, lint, slang, kettingbotten, stof, leer, metaal, glans, lichtgevend, mat, TAU } from './figuur.js';
import { opHoofd } from './mens.js';

export const GOUD = 0xf5c838, STAAL = 0xb7c2d0, DONKERSTAAL = 0x76829a, HOUT = 0x8a5a33, LEER = 0x7a4a22, INKT = 0x1b2440;

/** zwaard({ lengte, breedte, kling, goud, greep, gloei }) */
export function zwaard(o = {}) {
  const L = o.lengte ?? .95, w = o.breedte ?? .15, kling = o.kling ?? metaal(0xe9eff6, { ruw: .2 }), goud = o.goud ?? metaal(GOUD);
  const g = groep({},
    pers([[-w / 2, 0], [-w / 2, L - .2], [0, L], [w / 2, L - .2], [w / 2, 0]], .05, kling, { rand: .02, pos: [0, .13, 0] }),
    doos(.035, L * .62, .062, metaal(0xaab6c6, { ruw: .35 }), { rond: .015, pos: [0, .14 + L * .33, 0] }),
    doos(.4, .085, .11, goud, { rond: .04, pos: [0, .115, 0] }),
    bol(.05, goud, { pos: [-.2, .115, 0] }), bol(.05, goud, { pos: [.2, .115, 0] }),
    cilinder(.04, .04, .2, o.greep ?? leer(LEER), { pos: [0, 0, 0] }),
    bol(.065, goud, { pos: [0, -.125, 0] }));
  if (o.gloei) for (const y of [.35, .65, .95]) g.add(gloed(o.gloei, .5, .34, { kern: .1 }).translateY(y * L + .1));
  return g;
}

/** schild({ breed, hoog, veld, rand, band, golf, knop }): wapenschild, voorkant naar +Z, oorsprong in het midden. */
export function schild(o = {}) {
  const b = (o.breed ?? .66) / 2, h = (o.hoog ?? .8) / 2, vorm = s => [[-b * s, h * s], [b * s, h * s], [b * s, -h * .1 * s], [0, -h * s, b * .92 * s, -h * .72 * s], [-b * s, -h * .1 * s, -b * .92 * s, -h * .72 * s]];
  const g = groep({},
    pers(vorm(1), .07, o.rand ?? metaal(DONKERSTAAL), { rand: .025 }),
    pers(vorm(.86), .05, stof(o.veld ?? 0x2f58a8, { ruw: .55 }), { rand: .02, pos: [0, .005, .035] }));
  if (o.band) g.add(doos(b * 1.66, h * .34, .03, stof(o.band, { ruw: .55 }), { rond: .012, pos: [0, h * .42, .065] }));
  if (o.golf) g.add(buis([[-b * .58, -h * .12, .07], [-b * .3, -h * .01, .075], [0, -h * .14, .078], [b * .3, -h * .27, .075], [b * .58, -h * .14, .07]], .032, stof(o.golf, { ruw: .5 })));
  g.add(bol(.085, o.knop ?? metaal(GOUD), { pos: [0, h * .42, .075], schaal: [1, 1, .7] }));
  if (o.klinknagels) for (const [x, y] of [[-b * .72, h * .78], [b * .72, h * .78], [0, -h * .7]]) g.add(bol(.03, o.klinknagels, { pos: [x, y, .06] }));
  g.add(doos(.08, .3, .05, leer(LEER), { pos: [0, 0, -.06] }));
  return g;
}

/** boog(fig, bot, { hoogte, hout, tip, pees }): boog met pees en pijl. Hangt aan een bestaand bot; de boog staat langs Y, de buik wijst naar +Z.
    Maakt het bot 'pees' (waar de hand de pees vasthoudt) en de regelaars trek (0 = los, 1 = vol gespannen) en pijl (0 of 1: pijl op de pees). */
export function boog(fig, bot, o = {}) {
  const H = (o.hoogte ?? 1.3) / 2, hout = o.hout ?? leer(0xa8703c), diep = .2;
  const arm = buis([[0, -H, -diep * .82], [0, -H * .93, -diep], [0, -H * .62, -diep * .42], [0, -H * .3, -.03], [0, 0, 0], [0, H * .3, -.03], [0, H * .62, -diep * .42], [0, H * .93, -diep], [0, H, -diep * .82]], .05, hout, { stappen: 40 });
  const tips = [bol(.07, o.tip ?? metaal(GOUD), { pos: [0, H * .97, -diep * .93] }), bol(.07, o.tip ?? metaal(GOUD), { pos: [0, -H * .97, -diep * .93] })];
  const lijf = groep({}, arm, ...tips);
  const peesMat = o.pees ?? mat(0xf4ecd8, { ruw: .6 }), p1 = staaf(.02, peesMat, { schaduw: false }), p2 = staaf(.02, peesMat, { schaduw: false });
  fig.hang(bot, lijf, capsule(.066, .14, o.greep ?? leer(LEER)), p1, p2);
  fig.bot('pees', bot, [0, 0, -diep]);
  const pijl = pijlvorm({ lengte: o.pijl ?? .78, ...o.pijlopties }); pijl.rotation.x = Math.PI / 2; fig.hang('pees', pijl);
  const maxTrek = o.trek ?? .5;
  fig.regelaar('trek', 0, t => {
    const rek = 1 + .35 * Math.max(0, t), z = -diep * rek * .95 - maxTrek * t;
    lijf.scale.z = rek; fig.g.pees.position.set(0, 0, z);
    zetStaaf(p1, [0, H * .97, -diep * .93 * rek], [0, 0, z]); zetStaaf(p2, [0, -H * .97, -diep * .93 * rek], [0, 0, z]);
  });
  fig.regelaar('pijl', 0, w => { pijl.visible = w > .5; });
}
/** pijlvorm({ lengte, schacht, punt, veer }): pijl langs +Y, de nok in de oorsprong. */
export function pijlvorm(o = {}) {
  const L = o.lengte ?? .78, veer = stof(o.veer ?? 0xffffff, { dubbel: true });
  const g = groep({}, cilinder(.026, .026, L, leer(o.schacht ?? 0x7a4a22), { pos: [0, L / 2, 0], zijden: 8 }), kegel(.062, .17, o.punt ?? metaal(0xe6ecf3), { pos: [0, L + .07, 0], zijden: 8 }));
  for (let i = 0; i < 3; i++) { const v = pers([[0, 0], [.1, .03], [.1, .17], [0, .23]], .02, veer, { rand: 0, pos: [0, .03, 0], schaduw: false }); v.rotation.y = i * TAU / 3 + .5; g.add(v); }
  if (o.gloei) g.add(gloed(o.gloei, .3, .5).translateY(L + .05));
  return g;
}
/** pijlkoker({ leer, band, pijlen, veer }): koker langs +Y met pijlen die er bovenuit steken. */
export function pijlkoker(o = {}) {
  const g = groep({}, cilinder(.105, .085, .52, leer(o.leer ?? HOUT), {}), bol(.085, leer(o.leer ?? HOUT), { pos: [0, -.26, 0], schaal: [1, .5, 1] }),
    ring(.106, .022, o.band ?? metaal(GOUD), { pos: [0, .2, 0], rot: [Math.PI / 2, 0, 0] }), ring(.094, .018, o.band ?? metaal(GOUD), { pos: [0, -.12, 0], rot: [Math.PI / 2, 0, 0] }));
  const n = o.pijlen ?? 4;
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n + .4, p = groep({ pos: [Math.cos(a) * .045, .2, Math.sin(a) * .045], rot: [Math.sin(a) * .12, 0, -Math.cos(a) * .12] }, cilinder(.015, .015, .26, leer(0x6b4526), { pos: [0, .1, 0], zijden: 6 }));
    for (let k = 0; k < 2; k++) { const v = pers([[0, 0], [.065, .03], [.065, .13], [0, .17]], .012, stof(o.veer ?? 0xffffff, { dubbel: true }), { rand: 0, pos: [0, .07, 0], schaduw: false }); v.rotation.y = k * Math.PI / 2 + a; const w = v.clone(); w.rotation.y += Math.PI; p.add(v, w); }
    g.add(p);
  }
  return g;
}

/** staf(fig, bot, { onder, boven, hout, goud, bol, straal, trap }): toverstaf langs +Y met een gloeiende bol. Regelaar flits (0..1) laat de bol oplichten. */
export function staf(fig, bot, o = {}) {
  const onder = o.onder ?? .8, boven = o.boven ?? 1.0, hout = o.hout ?? leer(HOUT, { ruw: .7 }), goud = o.goud ?? metaal(GOUD), r = o.straal ?? .15, top = boven + r * .9;
  const g = groep({}, cilinder(.048, .06, onder + boven, hout, { pos: [0, (boven - onder) / 2, 0], zijden: 12 }),
    bol(.07, hout, { pos: [0, -onder, 0], schaal: [1, .7, 1] }),
    ring(.06, .024, goud, { pos: [0, boven - .12, 0], rot: [Math.PI / 2, 0, 0] }), ring(.066, .026, goud, { pos: [0, .16, 0], rot: [Math.PI / 2, 0, 0] }), ring(.068, .026, goud, { pos: [0, -.16, 0], rot: [Math.PI / 2, 0, 0] }),
    ring(r + .05, .04, goud, { pos: [0, top, 0], rot: [0, 0, Math.PI + .5], boog: Math.PI - 1 }),      // de halve maan die de bol draagt
    bol(.045, goud, { pos: [-(r + .05) * Math.cos(.5), top - (r + .05) * Math.sin(.5), 0] }), bol(.045, goud, { pos: [(r + .05) * Math.cos(.5), top - (r + .05) * Math.sin(.5), 0] }),
    bol(r, lichtgevend(o.bol ?? 0xfff2a0, 1.15, { gloeikleur: o.bolgloed ?? 0xffd24a }), { pos: [0, top + .02, 0], schaduw: false }));
  const halo = gloed(o.bolgloed ?? 0xffe27a, 1, .5), straal = gloed(0xfff6c8, 1, 0, { stralen: 4, kern: .3 });
  halo.position.set(0, top + .02, 0); straal.position.set(0, top + .02, 0); g.add(halo, straal);
  const vonken = [];
  if (o.vonken) for (let i = 0; i < o.vonken; i++) { const s = ster(.05, lichtgevend(0xfff6c0, 1.6), { punten: 4, schaduw: false }); vonken.push(s); g.add(s); }
  fig.hang(bot, g);
  const basis = o.gloed ?? 1;
  fig.regelaar('vonk', 0, () => {}); fig.regelaar('flitsmaat', 1, () => {});
  fig.regelaar('flits', 0, (w, pose) => {      // flits = sterkte 0..1, flitsmaat = hoe groot de stralenkrans mag worden, vonk = draaiing van de vonken (0..1 = een rondje)
    const fm = pose.flitsmaat ?? 1;
    halo.scale.setScalar((.8 + .45 * w * fm) * basis); halo.material.uniforms.sterkte.value = .5 + .35 * w;
    straal.scale.setScalar((.35 + .8 * w) * fm); straal.material.uniforms.sterkte.value = Math.min(1, w * 1.15); straal.visible = w > .02;
    const h = (pose.vonk ?? 0) * TAU;
    vonken.forEach((s, i) => { const a = h + i * TAU / vonken.length; s.position.set(Math.cos(a) * (r + .16), top + .02 + Math.sin(a * 2 + i) * .07, Math.sin(a) * (r + .16)); s.rotation.set(0, -a, a * 2); });
  });
  return g;
}

/** helm(fig, { staal, vizier, goud, ogen, kam, band }): gesloten ridderhelm met vizier, kijkspleet en ademgaten, op het hoofd. */
export function helm(fig, o = {}) {
  const c = fig.kop.c, r = fig.kop.r + .035, staal = o.staal ?? metaal(STAAL), viz = o.vizier ?? metaal(DONKERSTAAL, { ruw: .38 }), inkt = mat(INKT, { ruw: .9 });
  const g = groep({ pos: c },
    bol(r, staal, { schaal: [1, .97, 1] }),
    bolstuk(r + .024, viz, [-1.2, 1.2], [.92, 2.25], {}),
    bolstuk(r + .034, inkt, [-.9, .9], [1.1, 1.32], { schaduw: false }),
    ring((r + .026) * Math.sin(.92), .03, o.band ?? viz, { pos: [0, (r + .026) * Math.cos(.92) * .97, 0], rot: [Math.PI / 2, 0, 0] }),
    ring(r * .5, .05, o.band ?? viz, { pos: [0, -r * .86, 0], rot: [Math.PI / 2, 0, 0] }),
    ring(r + .005, .034, o.kam ?? staal, { rot: [0, Math.PI / 2, 0], boog: Math.PI * .98, schaal: [1, .97, 1] }));
  for (const s of [1, -1]) {
    for (const [a, t] of [[.3, 1.62], [.55, 1.58], [.8, 1.62], [.42, 1.84], [.68, 1.84]]) { const R = r + .034; g.add(bol(.026, inkt, { pos: [Math.sin(s * a) * Math.sin(t) * R, Math.cos(t) * R * .97, Math.cos(s * a) * Math.sin(t) * R], schaduw: false })); }
    if (o.ogen !== false) { const R = r + .02, t = 1.21, a = s * .38; g.add(bol(.05, lichtgevend(o.ogen ?? 0xfff3c4, 1.3), { pos: [Math.sin(a) * Math.sin(t) * R, Math.cos(t) * R * .97, Math.cos(a) * Math.sin(t) * R], schaal: [1, 1.15, .6], schaduw: false })); }
  }
  fig.hang('hoofd', g); return g;
}
/** pluim(fig, naam, bot, plek, { n, lengte, stralen, kleur, rust, krul, vorm }): verenbos die nadeint. */
export function pluim(fig, naam, bot, plek, o = {}) {
  const n = o.n ?? 4, botten = kettingbotten(fig, naam, bot, plek, n, o.lengte ?? .17, { wijs: 1, rust: o.rust ?? [-.55, 0, 0], krul: o.krul ?? [-.42, 0] });
  fig.ketting(naam, { schakels: botten, wijs: 1, sleep: o.sleep ?? .13, traag: .04, max: .6, wind: o.wind ?? .05, stijf: [.5, .9, 1.2, 1.4] });
  return slang(fig, botten, { stralen: o.stralen ?? [.07, .17, .2, .17, .06], vorm: o.vorm ?? [.55, 1], mat: o.mat ?? stof(o.kleur ?? 0xef8a17, { ruw: .8 }), punt: [0, (o.lengte ?? .17) * 1.05, 0] });
}
/** cape(fig, naam, bot, plek, { n, lengte, breedtes, bol, kleur, rust }): mantel die nadeint. */
export function cape(fig, naam, bot, plek, o = {}) {
  const n = o.n ?? 4, len = o.lengte ?? .22, botten = kettingbotten(fig, naam, bot, plek, n, len, { wijs: -1, rust: o.rust ?? [.3, 0, 0], krul: o.krul ?? [-.06, 0] });
  fig.ketting(naam, { schakels: botten, wijs: -1, sleep: o.sleep ?? .15, traag: .05, max: .8, waai: o.waai ?? .12, wind: o.wind ?? .045, stijf: [.45, .8, 1.1, 1.3, 1.4] });
  return lint(fig, botten, { breedtes: o.breedtes ?? [.25, .36, .43, .47, .49], bol: o.bol ?? [.05, .1, .09, .05], mat: o.mat ?? stof(o.kleur ?? 0xef8a17, { dubbel: true, ruw: .8 }), punt: [0, -len, 0], plooi: o.plooi ?? .025, rand: o.rand ?? 0 });
}
/** riem(o): riem met gesp rond het middel (hang aan romp of heup). */
export function riem(o = {}) {
  const R = o.straal ?? .295, y = o.hoogte ?? .03, z = o.plat ?? .8;
  return groep({}, ring(R, o.dik ?? .036, o.mat ?? leer(LEER), { pos: [0, y, 0], rot: [Math.PI / 2, 0, 0], schaal: [1, z, 1.5] }),
    o.gesp === false ? null : doos(.1, .1, .05, o.gesp ?? metaal(GOUD), { rond: .02, pos: [0, y, R * z + .012] }), o.gesp === false ? null : doos(.045, .045, .06, o.mat ?? leer(LEER), { rond: .01, pos: [0, y, R * z + .016] }));
}
/** punthoed(fig, { kleur, rand, band, gesp, bal, sterren, n }): scheve punthoed met brede rand; de punt deint na. Maakt het bot 'hoed'. */
export function punthoed(fig, o = {}) {
  const c = fig.kop.c, r = fig.kop.r, kl = stof(o.kleur ?? 0x5a358c, { ruw: .8 });
  fig.bot('hoed', 'hoofd', [c[0], c[1] + r * .6, c[2] - .07], { rust: o.rust ?? [-.4, 0, .07] });
  fig.hang('hoed', draai([[.0, 0], [.42, .0], [.64, -.05], [.7, -.045], [.68, -.012], [.42, .06], [.0, .08]], stof(o.rand ?? 0x4a2a78, { ruw: .8 }), { glad: false, schaal: [1, 1, .96] }),
    ring(.4, .058, stof(o.band ?? 0x2a9a94, { ruw: .6 }), { pos: [0, .105, 0], rot: [Math.PI / 2, 0, 0] }),
    doos(.13, .13, .05, o.gesp ?? metaal(GOUD), { rond: .02, pos: [0, .11, .44] }), doos(.06, .06, .06, stof(o.band ?? 0x2a9a94), { rond: .01, pos: [0, .11, .445] }));
  const len = o.lengtes ?? [.3, .27, .23, .2], botten = [];
  for (let i = 0; i < len.length; i++) { const nm = 'hoedpunt' + (i + 1); fig.bot(nm, i ? botten[i - 1] : 'hoed', [0, i ? len[i - 1] : .06, 0], { rust: i ? [-.3, 0, .2] : [0, 0, 0] }); botten.push(nm); }
  fig.ketting('hoedpunt', { schakels: botten.slice(1), wijs: 1, sleep: .1, traag: .05, max: .45, wind: .035, stijf: [.5, .9, 1.3] });
  const kegelvorm = slang(fig, botten, { stralen: o.stralen ?? [.41, .31, .21, .12, .035], mat: kl, punt: [0, len[len.length - 1], 0], zijden: 20, stappen: 20 });
  const laatste = botten[botten.length - 1];
  if (o.bal) fig.hang(laatste, bol(o.bal, lichtgevend(0xffe27a, .7), { pos: [0, len[len.length - 1] + .03, 0] }));
  (o.sterren || []).forEach(([b, hoek, hoog, straal, maat]) => { const s = ster(maat ?? .07, lichtgevend(0xffe27a, .55), { punten: 5, pos: [Math.sin(hoek) * straal, hoog, Math.cos(hoek) * straal], schaduw: false }); s.rotation.set(-.35, hoek, 0, 'YXZ'); fig.hang(botten[b], s); });
  return kegelvorm;
}
/** kap(fig, { kleur, rand, opening, punt }): kap om het hoofd met een puntje dat nadeint. */
export function kap(fig, o = {}) {
  const c = fig.kop.c, r = fig.kop.r + .055, kl = stof(o.kleur ?? 0x2f7a44, { dubbel: true, ruw: .85 }), gat = o.opening ?? 2.5;
  const g = groep({ pos: [c[0], c[1] + .01, c[2] - .045] }, bolkap(r, kl, { hoek: 2.25, opening: gat, schaal: [1, .98, 1.03] }));
  const zoom = o.rand ?? stof(0x245f35);
  for (const s of [1, -1]) { const p = []; for (let t = .12; t <= 2.26; t += .2) { const R = r * 1.012; p.push([Math.sin(s * gat / 2) * Math.sin(t) * R, Math.cos(t) * R * .98, Math.cos(gat / 2) * Math.sin(t) * R * 1.03]); } g.add(buis(p, .04, zoom)); }
  g.add(draai([[.3, -.12], [.4, -.06], [.36, .04], [.25, .1]], kl, { pos: [0, -r * .78, -.02], schaal: [1, 1, .9] }));      // kraag
  fig.hang('hoofd', g);
  const botten = kettingbotten(fig, 'kappunt', 'hoofd', [c[0], c[1] + r * .7, c[2] - r * .62], 3, .12, { wijs: 1, rust: [-1.55, 0, 0], krul: [-.5, 0] });
  fig.ketting('kappunt', { schakels: botten, wijs: 1, sleep: .1, max: .5, wind: .03, stijf: [.4, .9, 1.3] });
  slang(fig, botten, { stralen: [.26, .17, .09, .03], mat: stof(o.kleur ?? 0x2f7a44, { ruw: .85 }), punt: [0, .12, 0] });
  return g;
}
/** veer(fig, naam, bot, plek, { lengte, kleur, rust }): sierveer die nadeint. */
export function veer(fig, naam, bot, plek, o = {}) {
  const L = o.lengte ?? .5, botten = kettingbotten(fig, naam, bot, plek, 2, L * .5, { wijs: 1, rust: o.rust ?? [-.6, 0, 0], krul: [-.25, 0] });
  fig.ketting(naam, { schakels: botten, wijs: 1, sleep: .12, max: .5, wind: .05, stijf: [.6, 1.3] });
  const kl = stof(o.kleur ?? 0xffffff, { ruw: .7 });
  slang(fig, botten, { stralen: [.03, .1, .115, .08, .02], vorm: [.28, 1], mat: kl, punt: [0, L * .5, 0], stappen: 12 });
  return botten;
}
/** schouderstuk(o): bolle harnasplaat voor op armL of armR. */
export function schouderstuk(zijde, o = {}) {
  const r = o.straal ?? .17, g = groep({ pos: [zijde * .025, .035, 0], rot: [0, 0, -zijde * .3] }, bol(r, o.mat ?? metaal(STAAL), { schaal: [1.08, .8, 1.12] }));
  if (o.rand) g.add(ring(r * 1.02, .026, o.rand, { pos: [0, -r * .28, 0], rot: [Math.PI / 2, 0, 0], schaal: [1.06, 1.1, 1] }));
  if (o.knop) g.add(bol(.05, o.knop, { pos: [zijde * r * .5, r * .55, 0] }));
  return g;
}
