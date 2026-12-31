/* Dijkwacht: bouwdelen voor het Vindersgilde (Zilverkust): schaar, krabpoten, koepel (kwal, schelp), waaiervin, zeester, mossel, sint-jakobsschelp, zuidwester, touw. Eigen ontwerp. */
import { THREE, TAU, bol, capsule, doos, cilinder, kegel, ring, bolkap, draai, pers, buis, groep, stof, leer, metaal, glans, mat } from './figuur.js';
import { hoorn, stok, langs, poot } from './wezen.js';
import { PI, ZIJ } from './m-gras.js';

/** koepel(profiel, m, { n, diep, vanaf, zoom, dubbel }): draaivorm met n ribbels; diep = hoe diep, zoom = hoe ver de onderrand schulpt. Profiel van boven naar onder. */
export function koepel(profiel, m, o = {}) {
  const lijn = new THREE.SplineCurve(profiel.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(o.stappen ?? 22), N = lijn.length, M = (o.n ?? 8) * 8, pos = [], idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j <= M; j++) { const a = j / M * TAU, u = i / (N - 1), w = Math.max(0, (u - (o.vanaf ?? .15)) / (1 - (o.vanaf ?? .15))), k = Math.cos(a * (o.n ?? 8)), r = Math.max(.0005, lijn[i].x) * (1 + (o.diep ?? .08) * k * w); pos.push(Math.sin(a) * r, lijn[i].y + (o.zoom ?? 0) * k * w * w, Math.cos(a) * r); if (i < N - 1 && j < M) { const q = i * (M + 1) + j; idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true; if (o.pos) x.position.set(...o.pos); if (o.rot) x.rotation.set(...o.rot); if (o.schaal) x.scale.set(...[].concat(o.schaal, o.schaal, o.schaal).slice(0, 3)); return x;
}
/** schaar(f, naam, ouder, plek, s, { mat, licht, rust, arm }): krabbenschaar: botten <naam> (arm) en <naam>bek (de bovenste helft gaat open bij rx < 0). De schaar wijst langs +Z. */
export function schaar(f, naam, ouder, plek, s, o = {}) {
  const m = o.mat, l = o.licht ?? m, A = o.arm ?? .2;
  f.bot(naam, ouder, plek, { rust: o.rust }); f.hang(naam, stok([0, 0, 0], [0, 0, A], .07 * Math.max(.7, s), m), bol(.1 * Math.max(.7, s), l, { pos: [0, 0, A * .55] }));
  f.bot(naam + 'hand', naam, [0, 0, A + .16 * s]); f.bot(naam + 'bek', naam + 'hand', [0, .07 * s, .12 * s]);
  f.hang(naam + 'hand', bol(.21 * s, m, { schaal: [.72, 1, 1.15] }), hoorn([[0, -.06 * s, .1 * s], [0, -.1 * s, .34 * s], [0, .01 * s, .52 * s]], [.13 * s, .1 * s, .02 * s], l));
  f.hang(naam + 'bek', hoorn([[0, 0, 0], [0, .09 * s, .2 * s], [0, .0, .42 * s]], [.12 * s, .1 * s, .02 * s], m)); return f;
}
/** krabpoten(f, ouder, n, o): n paren zijwaartse poten L1, R1, ... */
export function krabpoten(f, ouder, n, o = {}) {
  for (const [z, s] of ZIJ) for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; poot(f, z + (i + 1), ouder, [s * (o.x ?? .26), o.y ?? -.06, -u * (o.dz ?? .16)], [s * (o.uit ?? .52), .04, -u * (o.wijd ?? .34)], { boven: o.boven ?? .22, onder: o.onder ?? .32, knik: [s * .5, 1, -u * .4], dik: o.dik ?? [.06, .045, .035], mat: o.mat, matOnder: o.onderMat ?? o.mat, matTeen: o.teen ?? o.mat }); }
}
/** vin(punten, m, stralen, { dik, streep }): platte vin in het XY-vlak met stralen erop. */
export function vin(punten, m, stralen = [], o = {}) { return groep({ pos: o.pos, rot: o.rot, schaal: o.schaal }, pers(punten, o.dik ?? .05, m, { rand: .018 }), stralen.map(p => stok([p[0], p[1], 0], [p[2], p[3], 0], o.r ?? .026, o.streep ?? m))); }
/** zeester(R, m): vijfarmige zeester, plat in het XY-vlak, bolle voorkant naar +Z. */
export function zeester(R, m, o = {}) { const g = groep({ pos: o.pos, rot: o.rot }, bol(R * .42, m, { schaal: [1, 1, .6] })); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.add(hoorn([[0, 0, 0], [Math.sin(a) * R * .6, Math.cos(a) * R * .6, .0], [Math.sin(a) * R, Math.cos(a) * R, -.01]], [R * .32, R * .24, R * .1], m), bol(R * .09, stof(0xfff0d0), { pos: [Math.sin(a) * R * .5, Math.cos(a) * R * .5, R * .22], schaduw: false })); } return g; }
/** mossel(s): donkerblauwe mosselschelp langs +Y. */
export const mossel = (s, o = {}) => groep({ pos: o.pos, rot: o.rot }, bol(s, glans(0x2c3a66, { ruw: .3 }), { schaal: [.62, 1.15, .42] }), bol(s * .8, glans(0x6f86c0, { ruw: .3 }), { pos: [s * .12, s * .1, s * .14], schaal: [.4, 1, .4], schaduw: false }));
/** jakob(R, m, { rib }): waaierschelp in het XY-vlak, de voet in de oorsprong, waaier langs +Y. */
export function jakob(R, m, o = {}) { const n = o.n ?? 7, g = groep({ pos: o.pos, rot: o.rot }); for (let i = 0; i < n; i++) { const a = (i / (n - 1) * 2 - 1) * 1.05; g.add(hoorn([[0, 0, 0], [Math.sin(a) * R * .55, Math.cos(a) * R * .55, R * .16], [Math.sin(a) * R * .97, Math.cos(a) * R * .97, R * .04]], [R * .05, R * .14, R * .17], i % 2 ? o.rib ?? m : m)); } g.add(doos(R * .42, R * .14, R * .16, m, { rond: .02 })); return g; }
/** zuidwester(c, r, m, band): regenhoed met een brede rand achter. */
export function zuidwester(r, m, rand, o = {}) { return groep({ pos: o.pos, rot: o.rot }, bolkap(r, m, { hoek: 1.45 }), draai([[r * .96, -.02], [r * 1.3, -.1], [r * 1.36, -.09], [r * .98, .06]], m, { glad: false, schaal: [1, 1, 1.12], pos: [0, r * .12, -r * .08] }), ring(r * 1.0, r * .06, rand, { pos: [0, r * .16, 0], rot: [PI / 2, 0, 0] }), ...[-.8, 0, .8].map(a => buis([[Math.sin(a) * r * .98, r * .2, Math.cos(a) * r * .98], [Math.sin(a) * r * .7, r * .74, Math.cos(a) * r * .7], [0, r * 1.0, 0]], r * .035, rand))); }
/** patrijs(R, glasmat, randmat): rond raampje in het XY-vlak. */
export const patrijs = (R, glas, rand, o = {}) => groep({ pos: o.pos, rot: o.rot }, bol(R, glas, { schaal: [1, 1, .35] }), ring(R * 1.05, R * .24, rand), ...[0, 1, 2, 3, 4, 5].map(i => bol(R * .14, rand, { pos: [Math.sin(i * TAU / 6) * R * 1.05, Math.cos(i * TAU / 6) * R * 1.05, R * .22] })));
/** touw(punten, r, m): touw met een zichtbare slag. */
export function touw(punten, r, m, o = {}) { const g = groep({}, buis(punten, r, m, { stappen: 40, ...o })), l = new THREE.CatmullRomCurve3(punten.map(p => new THREE.Vector3(...p)), !!o.gesloten), n = o.knopen ?? 10; for (let i = 0; i < n; i++) { const p = l.getPoint((i + .5) / n); g.add(bol(r * 1.35, m, { pos: p.toArray(), schaduw: false })); } return g; }
/** eend(s): geel badeendje. */
export function eend(s, o = {}) { const g = stof(0xffd23a, { ruw: .5 }), or = mat(0xf07a2a); return groep({ pos: o.pos, rot: o.rot }, bol(.2 * s, g, { schaal: [.9, .75, 1.2] }), kegel(.09 * s, .16 * s, g, { pos: [0, .08 * s, -.22 * s], rot: [-1.0, 0, 0] }), bol(.14 * s, g, { pos: [0, .22 * s, .12 * s] }), bol(.07 * s, or, { pos: [0, .19 * s, .25 * s], schaal: [1.2, .5, 1] }), ...[1, -1].map(k => bol(.03 * s, glans(0x1b2440), { pos: [k * .075 * s, .26 * s, .22 * s], schaduw: false }))); }
