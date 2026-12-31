/* Dijkwacht renderpijplijn: uiterlijk van de drie volken op de torens. Eigen ontwerp.
   Elfen (schutters): puntoren, elfenhaar, bladkroon, blad, elfenboog. Tovenaars: tovenaarshoed, langebaard, knoeststaf, lantaarn, boek.
   Dwergen (mortier): dwergneus, vlechtbaard, ijzerkap, leerkap, stofbril. Voor alle: leden (armen, handen, benen en voeten in eigen dikte) en verzet (poses naar een ander lijf). */
import { THREE, bol, bolkap, bolstuk, capsule, doos, cilinder, kegel, ring, draai, pers, buis, ster, groep, gloed, staaf, zetStaaf, slang, kettingbotten, richt, stof, leer, metaal, glans, lichtgevend, mat, NAAR_CAMERA, TAU } from './figuur.js';
import { opHoofd } from './mens.js';
import { pijlvorm, GOUD, STAAL, DONKERSTAAL, HOUT, LEER } from './uitrusting.js';

const PI = Math.PI;

/* ---------- lijf en houding ---------- */
/** leden(f, { arm, pols, hand, dij, kuit, voet, mouw, onderarm, handmat, broek, been, laars, neus }): armen, handen, benen en voeten in eigen dikte.
    Bouw mens() dan met zonder: ['armen', 'handen', 'benen', 'voeten']. voet = [breed, hoog, diep]; neus = materiaal van een ijzeren neus op de laars. */
export function leden(f, o) {
  const P = f.maten;
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    f.hang('arm' + z, capsule(o.arm, P.arm, o.mouw, { pos: [0, -P.arm / 2, 0] }));
    f.hang('elleboog' + z, capsule(o.pols, P.pols - .05, o.onderarm ?? o.mouw, { pos: [0, -(P.pols - .05) / 2, 0] }));
    f.hang('hand' + z, bol(o.hand, o.handmat, { pos: [0, -.025, 0], schaal: [.88, 1, 1] }));
    if (o.dij) f.hang('been' + z, capsule(o.dij, P.boven, o.broek, { pos: [0, -P.boven / 2, 0] }));
    if (o.kuit) f.hang('knie' + z, capsule(o.kuit, Math.max(.02, P.onder - .04), o.been ?? o.laars, { pos: [0, -(P.onder - .04) / 2, 0] }));
    if (o.voet) {
      const [b, h, d] = o.voet;
      f.hang('voet' + z, doos(b, h, d, o.laars, { rond: Math.min(b, h) * .46, pos: [0, h / 2 - .05, d * .2] }));
      if (o.neus) f.hang('voet' + z, bol(b * .5, o.neus, { pos: [0, h * .42 - .05, d * .52], schaal: [1, h / b * .95, .72] }));
    }
  }
}
/** verzet(pose, { dy, bx, dz, blik }): zet een pose die voor het gewone lijf is gemaakt om naar een langer of korter lijf. Handdoelen in modelruimte schuiven dy omhoog en
    worden bx keer zo breed; blik draait het hoofd (rad, negatief is naar de camera). */
export function verzet(pose, o) {
  const r = { ...pose }, dy = o.dy ?? 0, bx = o.bx ?? 1, dz = o.dz ?? 0, vrij = w => !w.in || w.in === 'wortel', zet = d => [d[0] * bx, d[1] + dy, d[2] + dz];
  for (const k of ['grijpL', 'grijpR']) {
    const w = r[k]; if (!w || !w.doel) continue;
    const n = { ...w }; if (vrij(w)) n.doel = zet(w.doel);
    if (w.naar && vrij(w.naar)) n.naar = { ...w.naar, doel: zet(w.naar.doel) };
    r[k] = n;
  }
  if (o.blik) { const h = r.hoofd || [0, 0, 0]; r.hoofd = [h[0] + (o.op ?? 0), h[1] + o.blik, h[2]]; }
  return r;
}

/* ---------- elfen ---------- */
/** blad(lengte, breedte, m): puntig blad langs +Y, plat in het XY-vlak, voet in de oorsprong. */
export const blad = (L, b, m, o = {}) => pers([[0, 0], [0, L, b * 1.15, L * .38], [0, 0, -b * 1.15, L * .38]], o.dik ?? .035, m, { rand: .012, ...o });
/** puntoren(f, { lengte, huid, binnen }): lange puntoren die schuin naar achteren en omhoog ver buiten het haar steken. */
export function puntoren(f, o = {}) {
  const L = o.lengte ?? .56, huid = o.huid ?? stof(0xf6cfa4), binnen = o.binnen ?? stof(0xdc9478);
  for (const [s, y, n] of [[-1, [-.62, .4, -.62], NAAR_CAMERA], [1, [.86, .52, -.1], [-.5, .35, .8]]]) {
    const oor = groep({},
      pers([[-.07, -.03], [-.03, L, -.115, L * .5], [.075, .02, .075, L * .4], [.04, -.07]], .06, huid, { rand: .022 }),
      pers([[-.035, .03], [-.024, L * .7, -.06, L * .4], [.035, .06, .036, L * .34]], .02, binnen, { rand: .006, pos: [0, 0, .034], schaduw: false }));
    richt(oor, { y, z: n }); oor.position.set(...opHoofd(f, s * 1.42, -.06, .97)); f.hang('hoofd', oor);
  }
}
/** elfenhaar(f, kleur, { lang, lokken, vlecht }): sluik lang haar met een scheiding: kruin, achterhoofd, een lange val op de rug die nadeint en twee lokken voor de oren langs. */
export function elfenhaar(f, kleur, o = {}) {
  const c = f.kop.c, r = f.kop.r, haar = stof(kleur, { ruw: .62, spiegel: .35 }), dub = stof(kleur, { ruw: .62, spiegel: .35, dubbel: true }), L = (o.lang ?? .8) / 4;
  const kruin = groep({ pos: c }, bolkap(r + .035, haar, { hoek: 1.02, schaal: [1.02, 1, 1] })); kruin.rotation.x = -.34;
  f.hang('hoofd', kruin, bolkap(r + .03, dub, { pos: c, hoek: 2.0, opening: 2.35, schaal: [1.02, 1, 1] }));
  const botten = kettingbotten(f, 'haar', 'hoofd', [0, c[1] + r * .3, c[2] - r * .72], 4, L, { wijs: -1, rust: [.2, 0, 0], krul: [-.06, 0] });
  f.ketting('haar', { schakels: botten, wijs: -1, sleep: .12, traag: .045, max: .6, waai: .08, wind: .04, stijf: [.4, .8, 1.1, 1.4] });
  slang(f, botten, { stralen: [.24, .27, .24, .18, .05], vorm: [1.12, .52], mat: haar, punt: [0, -L * 1.1, 0], stappen: 16 });
  for (const s of [1, -1]) if (o.lokken !== false) f.hang('hoofd', buis([opHoofd(f, s * .62, .72, 1.02), opHoofd(f, s * .98, .3, 1.07), opHoofd(f, s * 1.08, -.25, 1.07), [s * r * .86, c[1] - r * 1.0, c[2] + r * .42], [s * r * .74, c[1] - r * 1.5, c[2] + r * .5]], .05, haar, { stappen: 26 }));
  return haar;
}
/** bladkroon(f, m, { trap, steen }): smalle band om het voorhoofd; trap 1 met een blad voorop, trap 2 een kroon van opstaande bladeren. */
export function bladkroon(f, m, o = {}) {
  const c = f.kop.c, r = f.kop.r + .042, t = o.trap ?? 0, h = .98, R = r * Math.sin(h), y = r * Math.cos(h), g = groep({ pos: c });
  g.add(ring(R + .006, t ? .026 : .022, m, { pos: [0, y, 0], rot: [PI / 2, 0, 0] }));
  const plek = (a, L, b, uit) => { const x = blad(L, b, m, { pos: [Math.sin(a) * (R + .012), y - .01, Math.cos(a) * (R + .012)] }); x.rotation.set(uit, a, 0, 'YXZ'); g.add(x); };
  if (t === 1) { plek(0, .2, .1, -.25); plek(-.42, .15, .075, -.15); plek(.42, .15, .075, -.15); }
  if (t >= 2) for (let i = 0; i < 9; i++) { const a = (i - 4) * .5; plek(a, .24 - Math.abs(i - 4) * .022, .12, .12); }
  if (o.steen) g.add(bol(.05, o.steen, { pos: [0, y + .02, R + .045], schaal: [.8, 1.2, .7] }));
  g.rotation.x = -.26; f.hang('hoofd', g); return g;
}
/** elfenboog(fig, bot, { hoogte, hout, tip, blad, greep, trek, pijl, pijlopties }): slanke boog met een dubbele zwaai en omgekrulde punten.
    Zelfde bot (pees) en regelaars (trek, pijl) als boog() uit uitrusting.js, zodat dezelfde houdingen passen. */
export function elfenboog(fig, bot, o = {}) {
  const H = (o.hoogte ?? 1.5) / 2, hout = o.hout, tip = o.tip, diep = .2, lijf = groep({});
  lijf.add(buis([[0, -H * 1.02, -diep * .3], [0, -H * 1.0, -diep * .78], [0, -H * .88, -diep * 1.05], [0, -H * .6, -diep * .55], [0, -H * .3, .02], [0, -.1, -.015], [0, 0, -.03], [0, .1, -.015], [0, H * .3, .02], [0, H * .6, -diep * .55], [0, H * .88, -diep * 1.05], [0, H * 1.0, -diep * .78], [0, H * 1.02, -diep * .3]], .045, hout, { stappen: 60 }));
  for (const s of [1, -1]) {
    lijf.add(bol(.052, tip, { pos: [0, s * H * 1.02, -diep * .28] }), ring(.05, .02, tip, { pos: [0, s * H * .3, .02], rot: [PI / 2, 0, 0] }));
    if (o.blad) { const b = blad(.24, .1, tip, { pos: [0, s * H * .34, .05], rot: [0, PI / 2, 0] }); b.rotation.set(s > 0 ? .5 : PI - .5, PI / 2, 0, 'XYZ'); lijf.add(b); }
  }
  const peesMat = mat(0xfff8e6, { ruw: .6 }), p1 = staaf(.018, peesMat, { schaduw: false }), p2 = staaf(.018, peesMat, { schaduw: false });
  fig.hang(bot, lijf, capsule(.058, .15, o.greep ?? leer(LEER), { pos: [0, 0, -.02] }), p1, p2);
  fig.bot('pees', bot, [0, 0, -diep]);
  const pijl = pijlvorm({ lengte: o.pijl ?? .98, ...o.pijlopties }); pijl.rotation.x = PI / 2; fig.hang('pees', pijl);
  const maxTrek = o.trek ?? .6;
  fig.regelaar('trek', 0, t => {
    const rek = 1 + .35 * Math.max(0, t), z = -diep * rek * .95 - maxTrek * t; lijf.scale.z = rek; fig.g.pees.position.set(0, 0, z);
    zetStaaf(p1, [0, H * .96, -diep * .95 * rek], [0, 0, z]); zetStaaf(p2, [0, -H * .96, -diep * .95 * rek], [0, 0, z]);
  });
  fig.regelaar('pijl', 0, w => { pijl.visible = w > .5; });
}

/* ---------- tovenaars ---------- */
/** tovenaarshoed(f, { kleur, rand, band, golf, sterren, stermat, randster, bal, maat, lengtes, breed }): punthoed met een brede, golvende rand. Op de band loopt een golf van de zee, op de
    punt staan sterren. De punt is geknakt en deint na. Maakt het bot 'hoed'. sterren = [bot, hoek, hoogte, straal, maat]. */
export function tovenaarshoed(f, o = {}) {
  const c = f.kop.c, r = f.kop.r, kl = stof(o.kleur, { ruw: .8 }), R = .4, B = o.breed ?? .62;
  f.bot('hoed', 'hoofd', [c[0], c[1] + r * .6, c[2] - .08], { rust: o.rust ?? [-.4, 0, .05] });
  // rand als eigen vlak: een schijf die op en neer golft
  const N = 48, M = 6, pos = [], idx = [], hoog = (a, u) => .022 * Math.sin(3 * a + .8) * u + .045 * Math.cos(2 * a) * u - .06 * u * u;
  for (const zij of [1, -1]) { const b0 = pos.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const a = i / N * TAU, u = j / M, q = .3 + (B - .3) * u; pos.push(Math.sin(a) * q, hoog(a, u) + zij * .016 * (1 - u * .4), Math.cos(a) * q * .97); }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = b0 + i * (M + 1) + j, b = a + 1, d = a + M + 1, e = d + 1; zij > 0 ? idx.push(a, b, d, b, e, d) : idx.push(a, d, b, b, d, e); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const vlak = new THREE.Mesh(geo, stof(o.kleur, { ruw: .8, dubbel: true })); vlak.castShadow = vlak.receiveShadow = true;
  const zoom = []; for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; zoom.push([Math.sin(a) * B, hoog(a, 1), Math.cos(a) * B * .97]); }
  f.hang('hoed', vlak, buis(zoom, o.zoomdik ?? .026, o.rand, { gesloten: true, stappen: 80 }), cilinder(R - .012, R + .03, .17, stof(o.band, { ruw: .6 }), { pos: [0, .07, 0] }));
  if (o.golf) { const p = []; for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; p.push([Math.sin(a) * (R + .028), .07 + .036 * Math.sin(a * 9), Math.cos(a) * (R + .028)]); } f.hang('hoed', buis(p, .021, o.golf, { gesloten: true, stappen: 200 })); }
  const len = o.lengtes ?? [.3, .26, .22, .18], botten = [];
  for (let i = 0; i < len.length; i++) { const nm = 'hoedpunt' + (i + 1); f.bot(nm, i ? botten[i - 1] : 'hoed', [0, i ? len[i - 1] : .1, 0], { rust: i ? [[-.12, 0, .1], [-.5, 0, .22], [-.5, 0, .2]][i - 1] : [0, 0, 0] }); botten.push(nm); }
  f.ketting('hoedpunt', { schakels: botten.slice(1), wijs: 1, sleep: .1, traag: .05, max: .45, wind: .035, stijf: [.5, .9, 1.3] });
  slang(f, botten, { stralen: o.stralen ?? [R - .015, .285, .2, .115, .035], mat: kl, punt: [0, len[len.length - 1], 0], zijden: 20, stappen: 22 });
  const laatste = botten[botten.length - 1];
  if (o.bal) { const s = ster(o.bal, o.stermat ?? lichtgevend(0xffe27a, .7), { punten: 5, dikte: .05, pos: [0, len[len.length - 1] + .06, 0] }); s.rotation.y = -1; f.hang(laatste, s); }
  (o.sterren || []).forEach(([b, hoek, h, straal, maat]) => { const s = ster(maat, o.stermat ?? lichtgevend(0xffe27a, .55), { punten: o.punten ?? 5, pos: [Math.sin(hoek) * straal, h, Math.cos(hoek) * straal], schaduw: false }); s.rotation.set(-.28, hoek, 0, 'YXZ'); f.hang(botten[b], s); });
  return botten;
}
/** langebaard(f, kleur, { lengte, breed, snor, ring, ijs }): volle baard over de borst die nadeint, met wangen, hangsnor en (vries) ijspegels. */
export function langebaard(f, kleur, o = {}) {
  const c = f.kop.c, r = f.kop.r, kl = stof(kleur, { ruw: .8, spiegel: .25 }), schaduw = stof(o.streep ?? kleur, { ruw: .85 }), n = 4, L = (o.lengte ?? .7) / n, b = o.breed ?? 1;
  f.hang('hoofd', bol(.3, kl, { pos: [0, c[1] - r * .62, c[2] + r * .48], schaal: [1.16 * b, .66, .78] }));
  for (const s of [1, -1]) f.hang('hoofd', capsule(.085, .16, kl, { pos: opHoofd(f, s * .98, -.22, 1.0), rot: [.15, 0, s * .12] }));
  const botten = kettingbotten(f, 'baard', 'hoofd', [0, c[1] - r * .72, c[2] + r * .82], n, L, { wijs: -1, rust: [-.2, 0, 0], krul: [.1, 0] });
  f.ketting('baard', { schakels: botten, wijs: -1, sleep: .1, traag: .045, max: .55, wind: .035, stijf: [.4, .8, 1.1, 1.4] });
  slang(f, botten, { stralen: [.2, .25, .225, .15, .035].map(x => x * b), vorm: [1.15, .55], mat: kl, punt: [0, -L * 1.1, 0], stappen: 16 });
  for (const s of [1, -1]) slang(f, botten.slice(0, 3), { stralen: [.03, .035, .03, .012], mat: schaduw, punt: [s * .02, -L, .1], stappen: 8 });
  if (o.snor !== false) for (const s of [1, -1]) f.hang('hoofd', buis([opHoofd(f, s * .06, -.22, 1.06), opHoofd(f, s * .36, -.3, 1.1), [s * r * .56, c[1] - r * .68, c[2] + r * .98], [s * r * .6, c[1] - r * 1.08, c[2] + r * .98]], .06, kl, { stappen: 18 }), bol(.045, kl, { pos: [s * r * .6, c[1] - r * 1.1, c[2] + r * .98] }));
  if (o.ring) f.hang(botten[2], ring(.17 * b, .032, o.ring, { pos: [0, -L * .3, 0], rot: [PI / 2, 0, 0], schaal: [1.1, .62, 1.3] }));
  if (o.ijs) { for (const [bt, x, y, l] of [[0, -.24, -.06, .26], [1, -.2, -.1, .28], [2, -.12, -.1, .3], [3, 0, -.12, .32], [2, .13, -.08, .26], [1, .22, -.06, .24]]) f.hang(botten[bt], kegel(.05, l, o.ijs, { pos: [x, y - l * .3, .08], rot: [PI, 0, 0], zijden: 6 })); }
  return botten;
}
/** knoeststaf(f, bot, { onder, boven, hout, sier, gloed, soort }): kromme staf van wortelhout langs +Y. Bovenin krullen drie wortels om een open plek: daar tekent het spel het kristal
    (bot 'kristal'). soort 'storm' krijgt bliksemtanden, 'vries' ijspegels. Regelaar flits (0..1): gloed met stralenkrans. */
export function knoeststaf(f, bot, o = {}) {
  const onder = o.onder ?? .82, B = o.boven ?? 1.26, hout = o.hout, sier = o.sier, top = B + .21, d = o.dik ?? .056, g = groep({});
  g.add(buis([[0, -onder, 0], [.035, -onder * .72, .01], [-.02, -onder * .4, 0], [.01, -.1, 0], [0, .1, 0], [-.035, B * .3, .01], [.03, B * .52, -.01], [-.03, B * .76, .01], [.0, B, 0]], d, hout, { stappen: 60 }),
    bol(d * 1.35, hout, { pos: [.035, -onder * .7, .01], schaal: [1, 1.2, 1] }), bol(d * 1.5, hout, { pos: [-.04, B * .3, .01], schaal: [1, 1.2, 1] }), bol(d * 1.45, hout, { pos: [.035, B * .53, -.01] }), bol(d * 1.7, hout, { pos: [0, B - .02, 0], schaal: [1, 1.1, 1] }),
    buis([[-.035, B * .3, .01], [-.12, B * .3 + .05, .02], [-.13, B * .3 + .13, .03]], d * .5, hout));
  for (let i = 0; i < 3; i++) {      // drie wortels, elk net anders, om de lichtplek
    const a = i * TAU / 3 + .5, cx = Math.cos(a), cz = Math.sin(a), h = [.3, .37, .33][i], w = [.17, .15, .18][i], dr = .5;
    const e = [Math.cos(a + dr) * .07, B + h, Math.sin(a + dr) * .07];
    g.add(buis([[cx * .02, B - .03, cz * .02], [cx * w * .85, B + .05, cz * w * .85], [cx * w, B + .17, cz * w], [Math.cos(a + dr * .6) * w * .72, B + h - .03, Math.sin(a + dr * .6) * w * .72], e], d * .62, o.soort === 'storm' ? sier : hout, { stappen: 20 }));
    if (o.soort === 'storm') g.add(pers([[0, 0], [.07, .1], [.02, .1], [.06, .24], [-.05, .08], [.0, .08], [-.04, 0]], .04, lichtgevend(0xffe27a, .9), { pos: [cx * .2, B + .14, cz * .2], rot: [0, -a, -.5] }));
    if (o.soort === 'vries') g.add(kegel(.045, .26, glans(0xd8f4ff, { ruw: .2 }), { pos: [cx * .19, B + .2, cz * .19], rot: [cz * .5, 0, -cx * .5], zijden: 6 }));
  }
  for (const y of o.ringen ?? []) g.add(ring(d + .014, .024, sier, { pos: [0, y, 0], rot: [PI / 2, 0, 0] }));
  if (o.blaadje) g.add(blad(.17, .08, o.blaadje, { pos: [-.13, B * .3 + .13, .03], rot: [0, .4, .7] }));
  const halo = gloed(o.gloed, 1, .35), straal = gloed(0xffffff, 1, 0, { stralen: 4, kern: .3 });
  halo.position.set(0, top, 0); straal.position.set(0, top, 0); g.add(halo, straal); f.hang(bot, g); f.bot('kristal', bot, [0, top, 0]);
  f.regelaar('flits', 0, w => {
    halo.scale.setScalar(.5 + .5 * w); halo.material.uniforms.sterkte.value = .3 + .5 * w;
    straal.scale.setScalar(.3 + .7 * w); straal.material.uniforms.sterkte.value = Math.min(1, w * 1.2); straal.visible = w > .03;
  });
  return g;
}
/** lantaarn(m, licht): lantaarntje aan een riemhaak, oorsprong in het oog bovenaan. */
export const lantaarn = (m, licht = 0xffd27a) => groep({}, ring(.04, .014, m, {}), kegel(.095, .08, m, { pos: [0, -.07, 0], zijden: 8 }), cilinder(.066, .066, .13, lichtgevend(licht, 1.3), { pos: [0, -.17, 0], zijden: 8, schaduw: false }), cilinder(.09, .09, .035, m, { pos: [0, -.25, 0], zijden: 8 }),
  ...[0, 1, 2, 3].map(i => cilinder(.012, .012, .14, m, { pos: [Math.cos(i * PI / 2 + .6) * .075, -.17, Math.sin(i * PI / 2 + .6) * .075], zijden: 6 })), gloed(licht, .5, .45).translateY(-.17));
/** boek(kaft, sier): dik toverboek met bladsnede en een ster, plat in het XY-vlak. */
export const boek = (kaft, sier) => groep({}, doos(.23, .29, .1, kaft, { rond: .02 }), doos(.2, .265, .075, stof(0xf4ead0), { rond: .008, pos: [.024, 0, 0] }), ster(.075, sier, { punten: 5, dikte: .03, pos: [0, 0, .055] }), ster(.075, sier, { punten: 5, dikte: .03, pos: [0, 0, -.055] }), doos(.05, .05, .125, sier, { rond: .01, pos: [.1, 0, 0] }));

/* ---------- dwergen ---------- */
/** dwergneus(f, kleur): dikke ronde neus en rode wangen. */
export function dwergneus(f, kleur = 0xe39a74) {
  f.hang('hoofd', bol(.098, stof(kleur, { ruw: .7 }), { pos: opHoofd(f, 0, -.08, 1.09), schaal: [1.08, .92, 1.05] }));
  for (const s of [1, -1]) f.hang('hoofd', bol(.05, stof(kleur, { ruw: .7 }), { pos: opHoofd(f, s * .17, -.14, 1.04) }), bol(.075, stof(kleur), { pos: opHoofd(f, s * .68, -.16, .95), schaal: [1, .75, .6], schaduw: false }));
}
/** rondeoren(f, huid, { maat, hoek, hoog, uit }): ronde mensen- of dwergenoren. */
export function rondeoren(f, huid, o = {}) {
  const m = o.maat ?? .09;
  for (const s of [1, -1]) { const p = opHoofd(f, s * (o.hoek ?? 1.45), o.hoog ?? -.05, o.uit ?? 1.0), g = groep({ pos: p }, bol(m, huid, { schaal: [.5, 1.15, .85] }), bol(m * .55, stof(o.binnen ?? 0xdc9d78), { pos: [s * m * .38, 0, m * .1], schaal: [.35, 1.1, .8], schaduw: false })); f.hang('hoofd', g); }
}
/** vlechtbaard(f, kleur, { vlechten, lengte, ring, dik, snor, punt }): brede baard om de kaak met een of meer dikke vlechten die nadeinen. vlechten = [[x, lengte, dikte], ...]. */
export function vlechtbaard(f, kleur, o = {}) {
  const c = f.kop.c, r = f.kop.r, kl = stof(kleur, { ruw: .8, spiegel: .22 }), rm = o.ring ?? metaal(DONKERSTAAL);
  f.hang('hoofd', bol(.36, kl, { pos: [0, c[1] - r * .62, c[2] + r * .42], schaal: [1.16, .68, .82] }), bol(.26, kl, { pos: [0, c[1] - r * .95, c[2] + r * .66], schaal: [1.3, .7, .8] }));
  for (const s of [1, -1]) f.hang('hoofd', capsule(.115, .14, kl, { pos: opHoofd(f, s * 1.02, -.24, 1.0), rot: [.1, 0, s * .12] }));
  (o.vlechten ?? [[0, .5, 1]]).forEach(([x, L, d], vi) => {
    const n = 3, l = L / n, nm = 'vlecht' + vi + '_', botten = kettingbotten(f, nm, 'hoofd', [x, c[1] - r * .98, c[2] + r * .92 - Math.abs(x) * .35], n, l, { wijs: -1, rust: [-.16, 0, x * .9], krul: [.08, -x * .35] });
    f.ketting(nm, { schakels: botten, wijs: -1, sleep: .11, traag: .04, max: .6, wind: .03, stijf: [.5, .9, 1.3] });
    botten.forEach((b, i) => { for (let k = 0; k < 2; k++) { const u = (i * 2 + k) / 6, m = d * (.135 - .04 * u), s = (i * 2 + k) % 2 ? 1 : -1; f.hang(b, bol(m, kl, { pos: [s * .022 * d, -l * (.25 + k * .5), .01], schaal: [1.08, .74, .9], rot: [0, 0, s * .45] })); } });
    f.hang(botten[n - 1], ring(.075 * d, .034 * d, rm, { pos: [0, -l * 1.02, 0], rot: [PI / 2, 0, 0], schaal: [1, 1, 1.4] }), kegel(.075 * d, .15 * d, kl, { pos: [0, -l * 1.02 - .1 * d, 0], rot: [PI, 0, 0] }));
  });
  if (o.snor !== false) { const m = o.snor ?? 1; for (const s of [1, -1]) f.hang('hoofd', buis([opHoofd(f, s * .05, -.27, 1.1), opHoofd(f, s * .36, -.36, 1.16), opHoofd(f, s * .66 * m, -.4, 1.2), opHoofd(f, s * .8 * m, -.24, 1.24)], .066, kl, { stappen: 18 }), bol(.04, kl, { pos: opHoofd(f, s * .81 * m, -.22, 1.24) })); }
}
/** ijzerkap(f, { staal, rand, nagels, kam, punt }): ronde dwergenhelm met een dikke geklonken band en een nekstuk. */
export function ijzerkap(f, o = {}) {
  const c = f.kop.c, r = f.kop.r + .04, h = o.hoek ?? 1.0, g = groep({ pos: c }), R = r * Math.sin(h), y = r * Math.cos(h);
  g.add(bolkap(r, o.staal, { hoek: h + .05 }), ring(R + .008, .05, o.rand, { pos: [0, y, 0], rot: [PI / 2, 0, 0], schaal: [1, 1, 1.25] }), bolstuk(r - .004, o.staal, [1.75, TAU - 1.75], [h, 2.05], {}));
  for (let i = 0; i < (o.nagels ? 10 : 0); i++) { const a = i * TAU / 10 + .3; g.add(bol(.028, o.nagels, { pos: [Math.sin(a) * (R + .056), y, Math.cos(a) * (R + .056)], schaduw: false })); }
  if (o.kam) for (const a of [0, PI / 2]) g.add(ring(r + .004, .036, o.kam, { rot: [0, a, 0], boog: PI, schaal: [1, 1, 1] }));
  if (o.punt) g.add(kegel(.06, .17, o.punt, { pos: [0, r + .07, 0] }), bol(.075, o.punt, { pos: [0, r, 0], schaal: [1, .6, 1] }));
  g.rotation.x = -.24; f.hang('hoofd', g); return g;
}
/** leerkap(f, { kleur, naad }): leren kap met oorflappen en een dikke naad over het midden. */
export function leerkap(f, o = {}) {
  const c = f.kop.c, r = f.kop.r + .034, kl = leer(o.kleur, { ruw: .66 }), n = leer(o.naad, { ruw: .7 }), g = groep({ pos: c });
  g.add(bolkap(r, kl, { hoek: 1.02 }), ring(r * Math.sin(1.0), .034, n, { pos: [0, r * Math.cos(1.0), 0], rot: [PI / 2, 0, 0] }), bolstuk(r - .003, leer(o.kleur, { ruw: .66, dubbel: true }), [1.35, TAU - 1.35], [.95, 2.0], {}), ring(r + .002, .022, n, { rot: [0, PI / 2, 0], boog: PI * .95 }));
  g.rotation.x = -.24; f.hang('hoofd', g); return g;
}
/** stofbril(f, { rand, glas, ogen, band, maat }): ronde veiligheidsbril; omhoog op de helm geschoven of (ogen: true) voor de ogen. */
export function stofbril(f, o = {}) {
  const h = o.ogen ? .1 : .56, uit = o.ogen ? 1.06 : 1.2, a = o.ogen ? .4 : .46, m = (o.maat ?? 1) * .125, kant = o.ogen ? 0 : -.55;
  for (const s of [1, -1]) {
    const g = groep({ pos: opHoofd(f, s * a, h, uit) }, cilinder(m, m * 1.04, .09, o.rand, { rot: [PI / 2, 0, 0], zijden: 20 }), ring(m, .028, o.rand, { pos: [0, 0, .045] }), bol(m * .92, o.glas, { pos: [0, 0, .035], schaal: [1, 1, .38], schaduw: false }), bol(m * .2, lichtgevend(0xffffff, .9), { pos: [-m * .35, m * .4, .035 + m * .34], schaduw: false }));
    g.rotation.set(kant, s * a, 0, 'YXZ'); f.hang('hoofd', g);
  }
  f.hang('hoofd', capsule(.03, .06, o.rand, { pos: opHoofd(f, 0, h, uit + .03), rot: [0, 0, PI / 2] }));
  const c = f.kop.c, r = f.kop.r + (o.ogen ? .06 : .085), g2 = groep({ pos: c }, ring(r * Math.sqrt(1 - h * h * .8), .03, o.band ?? leer(0x3a2a20), { pos: [0, h * f.kop.r * (o.ogen ? .9 : .7), 0], rot: [PI / 2 + (o.ogen ? 0 : -.2), 0, 0], schaal: [1, 1, 1.6] })); f.hang('hoofd', g2);
}
