/* Dijkwacht renderpijplijn: bouwstenen voor de dieren, boten en geheimen die in de landschappen leven (figuren/leven.js).
   ogen (twee kraalogen), vier (vier poten in een keer), galop en huppel (loopjes), vogel (elke vogel: zitten, lopen en vliegen), romp (scheepsromp met boeisel en gangen), zeil (bollend doek). */
import { Figuur, THREE, bol, capsule, cilinder, kegel, doos, ring, buis, groep, stof, leer, mat, glans, pers, TAU } from './figuur.js';
import { stap, klem } from './animatie.js';
import { oog, pluk, hoorn, stok, langs, poot, staart } from './wezen.js';
import { veervleugel } from './bond-delen.js';
import { willekeur } from './bazen-delen.js';

export const PI = Math.PI, NUL = [0, 0, 0], ZIJ = [['L', 1], ['R', -1]], INKT = 0x1b2440;
/** ogen(f, bot, r, [x, y, z], hoek, o): twee donkere kraalogen met een glimlichtje, links en rechts op de kop. */
export function ogen(f, bot, r, p, hoek = .7, o = {}) { for (const [, s] of ZIJ) f.hang(bot, oog(r, { wit: INKT, pupil: 0, ...o, pos: [s * p[0], p[1], p[2]], rot: [-.1, s * hoek, 0], schaal: o.schaal ?? [.9, 1.15, .8] })); }
/** vier(f, { x, zv, za, y, boven, onder, dik, mat, matOnder, matTeen, dij }): vier poten VL, VR, AL, AR aan het lijf. h = hoogte van het lijfbot. */
export function vier(f, o) {
  for (const [z, s] of ZIJ) for (const [n, zz] of [['V', o.zv], ['A', o.za]])
    poot(f, n + z, 'lijf', [s * o.x, o.y, zz], [s * o.x * (o.spreid ?? 1.05), o.dik[2] * .62, zz + (n === 'V' ? .02 : -.02)], { boven: o.boven, onder: o.onder, knik: [0, 0, n === 'V' ? -1 : 1], dik: o.dik, mat: o.mat, matOnder: o.matOnder, matTeen: o.matTeen, dij: n === 'A' ? o.dij : o.schouder });
}
/** galop(q, { pas, til, hoog, kantel }): sprongen waarbij eerst de achterpoten afzetten en dan de voorpoten landen (konijn, eekhoorn, rennende hond). */
export function galop(q, o = {}) {
  const v = { pas: o.pas ?? .4, til: o.til ?? .12, steun: o.steun ?? .4 }, h = o.hoog ?? .1, k = o.kantel ?? .22, a = Math.sin(TAU * (q - .2));
  return { stapAL: stap(q, v), stapAR: stap(q + .06, v), stapVL: stap(q + .48, v), stapVR: stap(q + .56, v), lijf: { p: [0, h * Math.max(-.25, a), 0], r: [-k * Math.cos(TAU * (q - .12)), 0, 0] }, kop: [k * .7 * Math.cos(TAU * (q - .12)), 0, 0] };
}

/** vogel(o): een vogel met de as van het lijf langs Z. Gewrichten: lijf, kop, waaier (staart), vleugelL/R, vleugeltipL/R, pootL/R met ketens stapL/R.
    Regelaar vlucht: 0 = vleugels dicht en poten eronder, 1 = vleugels uit en poten weg (of naar achteren met o.sleep).
    o: h (hoogte lijf), r, lang (lijf), kop (straal), kopP [y, z], nek (dikte van de hals), snavel { l, r, kleur, krom }, kleur { lijf, buik, kop, vleugel, dek, punt, poot }, staart { l, b, n, kleur }, been [boven, onder, dik], vleugel { arm, hand, koorde }, opsmuk(f, K). */
export function vogel(o) {
  const f = new Figuur(), K = Object.fromEntries(Object.entries({ lijf: 0xffffff, buik: 0xffffff, kop: 0xffffff, vleugel: 0xcccccc, dek: 0xdddddd, punt: 0x444444, poot: 0xf0a030, ...o.kleur }).map(([n, k]) => [n, stof(k, { ruw: .75 })])), r = o.r, L = o.lang ?? 1.45;
  f.kl = K;
  f.bot('lijf', 'wortel', [0, o.h, 0], { rust: [-(o.kantel ?? .4), 0, 0] });
  f.bot('kop', 'lijf', [0, o.kopP[0], o.kopP[1]], { rust: [(o.kantel ?? .4), -(o.blik ?? .3), 0] });
  f.bot('waaier', 'lijf', [0, .02, -r * L * .8]);
  f.hang('lijf', bol(r, K.lijf, { schaal: [.95, .95, L] }), bol(r * .86, K.buik, { pos: [0, -r * .16, r * .14], schaal: [.95, .93, L * .98] }), stok([0, r * .2, r * .55], [0, o.kopP[0], o.kopP[1]], o.nek ?? r * .5, o.hals ? stof(o.hals) : K.kop));
  const kr = o.kop, sn = { l: kr * .9, r: kr * .32, kleur: 0xf0a030, ...o.snavel }, sm = mat(sn.kleur, { ruw: .45 });
  f.hang('kop', bol(kr, K.kop, { schaal: [.96, .96, 1.02] }), sn.krom ? hoorn([[0, 0, kr * .75], [0, sn.l * .02, kr * .8 + sn.l * .55], [0, -sn.l * .5, kr * .8 + sn.l * .8]], [sn.r * 1.25, sn.r, sn.r * .15], sm) : langs(kegel(sn.r, sn.l, sm, { pos: [0, -kr * .08, kr * .82 + sn.l * .42], zijden: 12 }), [0, -.06, 1]));
  if (o.oog !== false) ogen(f, 'kop', o.oog ?? kr * .27, [kr * .66, kr * .2, kr * .62], .85);
  const S = { l: r * 1.3, b: r * .3, n: 3, spreid: .22, kleur: o.kleur?.vleugel ?? 0xcccccc, ...o.staart }, stm = stof(S.kleur);
  for (let i = 0; i < S.n; i++) { const k = i - (S.n - 1) / 2; f.hang('waaier', groep({ rot: [0, k * S.spreid + (S.vork ? Math.sign(k) * .12 : 0), 0] }, bol(1, stm, { pos: [0, -.01 * Math.abs(k), -S.l * .5], schaal: [S.b, r * .09 + .008, S.l * .6 * (S.vork ? .7 + .3 * Math.abs(k) : 1)] }))); }
  const vouw = [], uit = [], V = { arm: r * 1.5, hand: r * 1.7, koorde: r * 1.5, ...o.vleugel };
  for (const [z, s] of ZIJ) {
    const g = groep({ pos: [s * r * .82, r * .12, -r * .15], rot: [-.08, s * .1, -s * .16] }, bol(1, K.dek, { schaal: [r * .24, r * .62, r * L * .72] }), bol(1, K.vleugel, { pos: [s * r * .05, -r * .16, -r * .35], schaal: [r * .22, r * .44, r * L * .78] }), bol(1, K.punt, { pos: [0, -r * .12, -r * L * .82], schaal: [r * .16, r * .24, r * .48] }));
    f.hang('lijf', g); vouw.push(g);
    veervleugel(f, z, 'lijf', [s * r * .55, r * .35, r * .2], { ...V, dek: K.dek, veer: K.vleugel, punt: K.punt, licht: K.dek }); uit.push(f.g['vleugel' + z]);
    if (o.been) { const [a, b, d] = o.been; poot(f, z, 'lijf', [s * r * .42, -r * .55, -r * .05], [s * r * .45, d * .8, r * .2], { boven: a, onder: b, knik: [0, 0, -1], richting: -1, dik: [d * 1.35, d, d], mat: o.dij ? stof(o.dij) : K.poot, matOnder: K.poot, teen: groep({}, ...[-.5, 0, .5].map(h => stok([0, 0, 0], [Math.sin(h) * d * 5, -d * .3, Math.cos(h) * d * 5], d * .75, K.poot))) }); }
  }
  f.regelaar('vlucht', 0, w => { for (const g of vouw) g.visible = w < .5; for (const g of uit) g.visible = w >= .5; if (o.been && !o.sleep) for (const z of 'LR') f.g['poot' + z].visible = w < .5; });
  if (o.opsmuk) o.opsmuk(f, K);
  return f.klaar();
}

/** romp({ L, B, H, boeg, hek, spits, kleur, rand, gang, vloer }): scheepsromp langs Z, de waterlijn op y = 0. boeg en hek = hoeveel de boorden daar oplopen. */
export function romp(o) {
  const L = o.L, B = o.B, H = o.H, N = 28, M = 12, geo = new THREE.BufferGeometry(), pos = [], idx = [], g = groep({});
  const W = t => B / 2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), o.spits ?? 2.6)), .62) * (t < 0 && o.spiegel ? 1 : 1), T = t => H + (t > 0 ? (o.boeg ?? .3) : (o.hek ?? .2)) * Math.pow(Math.abs(t), 2.4), Z = t => t * L / 2 * (1 + .0);
  const punt = (t, a, s = 1) => { const w = W(t) * s, top = T(t), over = (o.overhang ?? .16) * (top - H * .2) * t * Math.abs(t); return [w * Math.sin(a) * (.8 + .2 * (1 - Math.cos(a) ** 2)), top - top * Math.pow(Math.cos(a), .75) - .02, Z(t) - over * Math.pow(Math.cos(a), .75)]; };
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const t = -1 + 2 * i / N, a = -PI / 2 + PI * j / M; pos.push(...punt(t, a)); if (i < N && j < M) { const k = i * (M + 1) + j; idx.push(k, k + 1, k + M + 1, k + 1, k + M + 2, k + M + 1); } }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, leer(o.kleur ?? 0x8a5a33, { ruw: .8, dubbel: true })); m.castShadow = m.receiveShadow = true; g.add(m);
  const lijn = (a, uit) => [1, -1].map(s => { const p = []; for (let i = 0; i <= 20; i++) { const t = -1 + 2 * i / 20; const q = punt(t, a * s, uit); p.push(q); } return p; });
  for (const p of lijn(PI / 2 * .999, 1.02)) g.add(buis(p, o.randdik ?? .05, leer(o.rand ?? 0xb9804a, { ruw: .75 }), { stappen: 44 }));
  for (const a of o.gangen ?? [1.0, .72]) for (const p of lijn(a, 1.02)) g.add(buis(p, .018, leer(o.gang ?? 0x5e3a20), { stappen: 40 }));
  const vl = []; for (let i = 0; i <= 24; i++) { const t = -1 + 2 * i / 24; vl.push([W(t) * .86, -Z(t) * .93]); } for (let i = 24; i >= 0; i--) { const t = -1 + 2 * i / 24; vl.push([-W(t) * .86, -Z(t) * .93]); }
  g.add(pers(vl, .04, leer(o.vloer ?? 0xa87840, { ruw: .85 }), { rot: [-PI / 2, 0, 0], pos: [0, o.vloerH ?? H * .4, 0], rand: 0 }));
  g.rand = (t, uit = 1) => [W(t) * uit, T(t), Z(t)];
  return g;
}
/** zeil(b, h, { bol, onder, kleur, strepen, dik }): vierkant zeil in het XY-vlak, bovenkant op y = 0, bolt naar +Z. strepen = lijst kleuren om en om. taps = breedte onder ten opzichte van boven. */
export function zeil(b, h, o = {}) {
  const N = 16, banen = o.strepen ?? [o.kleur ?? 0xf4ecd8], n = o.banen ?? banen.length, g = groep({ pos: o.pos, rot: o.rot }), bo = o.bol ?? .3, tp = o.taps ?? 1.05;
  const P = (u, v) => [(u - .5) * b * (1 + (tp - 1) * v), -h * v + (o.boog ?? .08) * Math.sin(PI * u) * v, bo * Math.sin(PI * Math.min(1, v * .92 + .06)) * (.35 + .65 * Math.sin(PI * u))];
  for (let k = 0; k < n; k++) {
    const geo = new THREE.BufferGeometry(), pos = [], idx = [], M = 6;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { pos.push(...P((k + j / M) / n, i / N)); if (i < N && j < M) { const q = i * (M + 1) + j; idx.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); } }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, stof(banen[k % banen.length], { ruw: .85, dubbel: true, gloei: .15 })); m.castShadow = true; g.add(m);
  }
  g.punt = P; return g;
}
/** driehoekig zeil langs een mast: punten a (top), b (voet mast), c (schoothoek), bolt naar kant */
export function driezeil(a, b, c, kleur, bolling = .2) {
  const N = 14, geo = new THREE.BufferGeometry(), pos = [], idx = [], A = new THREE.Vector3(...a), Bb = new THREE.Vector3(...b), C = new THREE.Vector3(...c);
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const v = i / N, u = j / N * v, p = A.clone().lerp(Bb, v).add(C.clone().sub(Bb).multiplyScalar(u)); p.x -= bolling * Math.sin(PI * Math.min(1, u * 1.1 + .02)) * Math.sin(PI * v * .92); pos.push(p.x, p.y, p.z); if (i < N && j < N) { const q = i * (N + 1) + j; idx.push(q, q + N + 1, q + 1, q + 1, q + N + 1, q + N + 2); } }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, stof(kleur, { ruw: .85, dubbel: true, gloei: .22 })); m.castShadow = true; return m;
}
/** vlekken(rx, ry, rz, lijst, m): platte vlekken op een ellipsoide; lijst = [[hoek vanaf vooruit, hoogte, maat], ...]. */
export function vlekken(c, r, lijst, m, dik = .25) {
  return lijst.map(([h, v, s, rek]) => { const n = new THREE.Vector3(Math.sin(h) * Math.cos(v), Math.sin(v), Math.cos(h) * Math.cos(v)), b = bol(s, m, { pos: [c[0] + n.x * r[0], c[1] + n.y * r[1], c[2] + n.z * r[2]], schaal: [rek ?? 1, 1, dik], schaduw: false }); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(n.x / r[0], n.y / r[1], n.z / r[2]).normalize()); return b; });
}
export { willekeur };
