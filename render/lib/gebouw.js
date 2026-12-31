/* Dijkwacht renderpijplijn: bouwstenen voor gebouwen (de torens van de speler).
   Maat: 1 eenheid = 20 veldpunten breed. +Z is de voorkant (naar de kijker), +X rechts; hoek a op een ronde toren: 0 = voor, PI / 2 = rechts.
   Gebouw    een Figuur met twee lagen: a(...) hangt iets in de achterlaag, v(...) in de voorlaag (borstwering voor de bemanning). Pose { laag: 0 of 1 } toont een laag;
             de andere laag blijft alleen als schaduwwerper staan, zodat de beelden naadloos op elkaar passen.
   Muren     rondmuur, vlakmuur, blokkenhuis, kantelen, boogstenen; daken: kegeldak, dakvlak, zadeldak; vloer: plankvloer, vloerrand, schoren, leuning.
   Openingen raam, deur, roosraam, valhek. Groen: stam, loof, bladrank. Klein goed: ton, kist, zak, kogels, tandwiel, ketel, banier, schild, zwaard, speer, lamp, spits. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Figuur, FX, TAU, bol, capsule, doos, cilinder, kegel, ring, draai, pers, buis, ster, groep, gloed, stof, leer, metaal, glans, lichtgevend, mat, v3 } from './figuur.js';
import { stok, langs } from './wezen.js';
import { willekeur, kristal } from './bazen-delen.js';
import { vlakmat, rots } from './bond-delen.js';

const V3 = THREE.Vector3, PI = Math.PI;
export { willekeur, kristal, vlakmat, rots, stok, langs };
export const goud = metaal(0xf5c236, { ruw: .34 }), goudD = metaal(0xc98a22, { ruw: .4 }), zilver = metaal(0xd6e0ec, { ruw: .32 }), ijzer = metaal(0x4c5466, { ruw: .5 }), ijzerD = metaal(0x2f3542, { ruw: .5 }), koper = metaal(0xd9793a, { ruw: .36 }), brons = metaal(0xc58a3c, { ruw: .4 });
export const houtL = leer(0xb98850, { ruw: .8 }), hout = leer(0x94643a, { ruw: .82 }), houtD = leer(0x6a4428, { ruw: .85 }), donker = mat(0x20263c, { ruw: .9 });
const warm = 0xffd070;

/** tinten(kleur, n, spreid): n materialen rond een kleur, lichter en donkerder door elkaar (losse stenen, dakpannen, planken). */
export function tinten(kleur, n = 5, spreid = .1, o = {}) {
  const uit = [], h = { h: 0, s: 0, l: 0 }, c = new THREE.Color(kleur); c.getHSL(h);
  for (let i = 0; i < n; i++) { const u = n < 2 ? 0 : ((i * 3) % n) / (n - 1) * 2 - 1, k = new THREE.Color().setHSL((h.h + u * .012 + 1) % 1, Math.min(1, h.s * (1 - u * .12)), Math.max(.03, Math.min(.96, h.l * (1 + u * spreid * 1.6)))); uit.push(mat(k.getHex(), { ruw: .86, spiegel: .2, ...o })); }
  return uit;
}

/* ---------- het gebouw met zijn twee lagen ---------- */
const geest = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
export class Gebouw extends Figuur {
  constructor() { super(); this.bot('achter', 'wortel'); this.bot('voor', 'wortel'); this.punten = {}; }
  a(...d) { return this.hang('achter', ...d); }
  v(...d) { return this.hang('voor', ...d); }
  punt(naam, ...plekken) { (this.punten[naam] ??= []).push(...plekken.map(v3)); return this; }
  /** zachte gloed op een plek; laag 'v' = in de voorlaag */
  licht(plek, kleur, maat, sterkte = .45, laag = 'a', kern = .001) { const g = gloed(kleur, maat, sterkte, { kern }); g.position.set(...plek); return this[laag](g); }
  klaar() {
    super.klaar();
    if (!this.regelaars.laag) this.regelaar('laag', 0, w => {
      for (const [naam, nr] of [['achter', 0], ['voor', 1]]) this.g[naam].traverse(x => {
        if (!x.isMesh) return; if (x.layers.mask === 1 << FX) { x.visible = w === nr; return; }
        x.userData.eigen ??= x.material; x.material = w === nr ? x.userData.eigen : geest;
      });
    });
    return this;
  }
}

/* ---------- losse stenen ---------- */
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s) - .5; };
const blokGeo = [0, 1, 2, 3, 4].map(z => {
  const g = new RoundedBoxGeometry(1, 1, 1, 2, .11), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), q = p.getZ(i), h = (x > 0 ? 1 : 0) + (y > 0 ? 2 : 0) + (q > 0 ? 4 : 0); p.setXYZ(i, x + .07 * hash(h, z + 1), y + .1 * hash(h, z + 11), q + .1 * hash(h, z + 21)); }
  g.computeVertexNormals(); return g;
});
function maas(geo, m, o = {}) {
  const x = new THREE.Mesh(geo, m); x.castShadow = o.schaduw !== false; x.receiveShadow = true;
  if (o.pos) x.position.set(...o.pos); if (o.rot) x.rotation.set(...o.rot);
  if (o.schaal != null) Array.isArray(o.schaal) ? x.scale.set(...o.schaal) : x.scale.setScalar(o.schaal);
  return x;
}
let teller = 0;
/** blok(b, h, d, materiaal): een behakte steen, middelpunt in de oorsprong. */
export const blok = (b, h, d, m, o = {}) => maas(blokGeo[(o.zaad ?? teller++) % 5], m, { ...o, schaal: [b, h, d] });
const kies = (l, r) => l[Math.floor(r() * l.length) % l.length];
const RECHT = () => [0, 0];
/** opRond(ding, a, r, y, { mid, plat }): zet iets op de buitenkant van een ronde muur, naar buiten kijkend. */
export function opRond(ding, a, r, y, o = {}) { const [mx, mz] = (o.mid ?? RECHT)(y), p = o.plat ?? 1; ding.position.set(Math.sin(a) * r + mx, y, Math.cos(a) * r * p + mz); ding.rotation.set(o.kantel ?? 0, a, 0, 'YXZ'); return ding; }

/** rondmuur({ y, h, R0, R1, n, rij, kleuren, voeg, mid, plat, zaad, gaten: [{ a, y, b, h }], bol }): ronde muur van losse stenen rond een donkere kern. mid(y) = verschuiving [x, z] (scheve toren). */
export function rondmuur(o) {
  const g = new THREE.Group(), r = willekeur(o.zaad ?? 1), rijen = Math.max(1, Math.round(o.h / (o.rij ?? .24))), dh = o.h / rijen, mid = o.mid ?? RECHT, plat = o.plat ?? 1, voeg = o.voeg ?? mat(0x4a4656, { ruw: .95 }), y0 = o.y ?? 0;
  const straal = o.straal ?? (t => o.R0 + (o.R1 - o.R0) * t);
  for (let i = 0; i < rijen; i++) {
    const t = (i + .5) / rijen, y = y0 + (i + .5) * dh, R = straal(t), [mx, mz] = mid(y), n = o.n ?? Math.round(TAU * R / .34), st = (i % 2) * .5 + .12 * (r() - .5);
    g.add(maas(new THREE.CylinderGeometry(straal((i + 1) / rijen) - .045, straal(i / rijen) - .045, dh * 1.02, 26), voeg, { pos: [mx, y, mz], schaal: [1, 1, plat] }));
    for (let k = 0; k < n; k++) {
      let a = ((k + st) / n * TAU) % TAU; if (a > PI) a -= TAU; if (Math.abs(a) > 2.05) continue;
      if ((o.gaten ?? []).some(q => Math.abs(a - q.a) * R < q.b / 2 + .05 && y > q.y - dh * .2 && y < q.y + q.h)) continue;
      g.add(opRond(blok(TAU * R / n * .93, dh * .9, .17, kies(o.kleuren, r), { zaad: Math.floor(r() * 5) }), a, R - .055 + .03 * r(), y, { mid, plat }));
    }
  }
  return g;
}
/** vlakmuur(b, h, { rij, breed, kleuren, voeg, gaten: [{ x, y, b, h, boog }], zaad }): muur van losse stenen, voet op y = 0, midden op x = 0, kijkt naar +Z. */
export function vlakmuur(b, h, o = {}) {
  const g = groep(o), r = willekeur(o.zaad ?? 2), rijen = Math.max(1, Math.round(h / (o.rij ?? .24))), dh = h / rijen, bl = o.breed ?? .36;
  g.add(doos(b - .04, h, .1, o.voeg ?? mat(0x4a4656, { ruw: .95 }), { rond: .005, pos: [0, h / 2, -.05] }));
  for (let i = 0; i < rijen; i++) {
    const y = (i + .5) * dh; let vrij = [[-b / 2, b / 2]];
    for (const q of o.gaten ?? []) {
      const u = (y - q.y) / q.h; if (u < -.05 || u > 1) continue; const half = q.b / 2 * (q.boog === false || u < .55 ? 1 : Math.sqrt(Math.max(0, 1 - ((u - .55) / .45) ** 2)));
      vrij = vrij.flatMap(([x0, x1]) => [[x0, Math.min(x1, q.x - half)], [Math.max(x0, q.x + half), x1]].filter(([p, s]) => s - p > .05));
    }
    for (const [x0, x1] of vrij) { let x = x0, eerste = true; while (x < x1 - .001) { let w = bl * (.75 + .55 * r()) * (eerste && i % 2 ? .55 : 1); if (x1 - x - w < bl * .4) w = x1 - x; g.add(blok(w * .95, dh * .9, .16, kies(o.kleuren, r), { zaad: Math.floor(r() * 5), pos: [x + w / 2, y, -.035 + .03 * r()] })); x += w; eerste = false; } }
  }
  return g;
}
/** blokkenhuis(b, h, d, { kleuren, gaten, gatenR, zaad, hoek }): vierkant bouwlichaam: voorkant en beide zijkanten van losse stenen, hoekstenen in een eigen kleur. */
export function blokkenhuis(b, h, d, o = {}) {
  const g = groep(o), k = { rij: o.rij, breed: o.breed, kleuren: o.kleuren, voeg: o.voeg };
  g.add(doos(b - .1, h, d - .1, o.voeg ?? mat(0x4a4656, { ruw: .95 }), { rond: .005, pos: [0, h / 2, 0] }), vlakmuur(b, h, { ...k, gaten: o.gaten, zaad: o.zaad ?? 3, pos: [0, 0, d / 2] }), vlakmuur(d, h, { ...k, gaten: o.gatenR, zaad: (o.zaad ?? 3) + 5, pos: [b / 2, 0, 0], rot: [0, PI / 2, 0] }), vlakmuur(d, h, { ...k, zaad: (o.zaad ?? 3) + 9, pos: [-b / 2, 0, 0], rot: [0, -PI / 2, 0] }));
  if (o.hoek) { const n = Math.round(h / .3), dh = h / n; for (const s of [1, -1]) for (const z of [1, -1]) for (let i = 0; i < n; i++) g.add(blok(i % 2 ? .3 : .2, dh * .93, i % 2 ? .2 : .3, o.hoek[i % o.hoek.length], { pos: [s * (b / 2 - (i % 2 ? .1 : .055)), (i + .5) * dh, z * (d / 2 - (i % 2 ? .055 : .1))] })); }
  return g;
}
/** kantelen langs een rechte rand (lengte b, langs X) */
export function kantelen(b, n, m, o = {}) { const g = groep(o), w = b / (2 * n - 1), h = o.hoog ?? .24, d = o.diep ?? .2; for (let i = 0; i < n; i++) { g.add(blok(w * 1.06, h, d, m[i % m.length], { pos: [-b / 2 + w * (2 * i + .5), h / 2, 0] })); if (o.top) g.add(doos(w * 1.2, .05, d * 1.2, o.top, { rond: .02, pos: [-b / 2 + w * (2 * i + .5), h + .015, 0] })); } return g; }
/** ringkantelen(R, n, m, { hoog, van, tot, plat, mid, y }): kantelen op een ronde rand */
export function ringkantelen(R, n, m, o = {}) { const g = new THREE.Group(), h = o.hoog ?? .24; for (let i = 0; i < n; i++) { let a = (i + .5) / n * TAU; if (a > PI) a -= TAU; if (o.van != null && (a < o.van || a > o.tot)) continue; if (o.achter && Math.abs(a) < o.achter) continue; const s = groep({}, blok(TAU * R / n * .6, h, o.diep ?? .17, m[i % m.length])); if (o.top) s.add(doos(TAU * R / n * .68, .05, (o.diep ?? .17) * 1.25, o.top, { rond: .02, pos: [0, h / 2 + .01, 0] })); g.add(opRond(s, a, R, (o.y ?? 0) + h / 2, o)); } return g; }
/** boogstenen rond een opening (b breed, h hoog), kijkt naar +Z, voet op y = 0 */
export function boogstenen(b, h, m, o = {}) {
  const g = groep(o), r = b / 2 + .05, hy = h - b / 2, n = o.n ?? 7, d = o.diep ?? .16, w = o.dik ?? .13;
  for (let i = 0; i < n; i++) { const a = PI * (i + .5) / n, sp = o.spits ?? 1; g.add(blok(PI * (r + w / 2) / n * .95, w * (i === (n - 1) / 2 ? 1.35 : 1), d * (i === (n - 1) / 2 ? 1.2 : 1), m[i % m.length], { pos: [Math.cos(a) * (r + w / 2), hy + Math.sin(a) * (r + w / 2) * sp, 0], rot: [0, 0, a - PI / 2] })); }
  const k = Math.max(1, Math.round(hy / .2)); for (const s of [1, -1]) for (let i = 0; i < k; i++) g.add(blok(w * (i % 2 ? 1 : 1.3), hy / k * .93, d, m[(i + 2) % m.length], { pos: [s * (r + w / 2), (i + .5) * hy / k, 0] }));
  return g;
}

/* ---------- daken ---------- */
const panGeo = new Map();
function pan(soort) {
  if (panGeo.has(soort)) return panGeo.get(soort);
  const p = soort === 'blad' ? [[-.42, .5], [.42, .5], [.5, -.05], [0, -.62, .4, -.4], [-.5, -.05, -.4, -.4]] : soort === 'lei' ? [[-.5, .5], [.5, .5], [.5, -.5], [-.5, -.5]] : [[-.5, .5], [.5, .5], [.5, -.2], [0, -.55, .5, -.55], [-.5, -.2, -.5, -.55]];
  const g = pers(p, .5, donker, { rand: .06 }).geometry; panGeo.set(soort, g); return g;
}
const mt = new THREE.Matrix4();
function legPan(g, m, soort, w, l, plek, x, y, z) { const t = maas(pan(soort), m); t.scale.set(w, l, .13); t.position.copy(plek); t.quaternion.setFromRotationMatrix(mt.makeBasis(x, y, z)); g.add(t); }
/** kegeldak({ y, R, h, n, rijen, kleuren, soort, mid, plat, vorm, rand }): puntdak met overlappende pannen. vorm(t) = straal (deel van R) op hoogte t (0..1); mid(y) = kromme hoedpunt. */
export function kegeldak(o) {
  const g = new THREE.Group(), r = willekeur(o.zaad ?? 4), y0 = o.y ?? 0, vorm = o.vorm ?? (t => (1 - t) * .86 + .14 * (1 - t) ** 5), mid = o.mid ?? RECHT, plat = o.plat ?? 1, rijen = o.rijen ?? Math.round(o.h / .17), N = o.n ?? Math.round(TAU * o.R / .24);
  const p3 = (t, a, uit = 0) => { const y = y0 + o.h * t, [mx, mz] = mid(y), R = Math.max(.004, o.R * vorm(t)) + uit; return new V3(Math.sin(a) * R + mx, y, Math.cos(a) * R * plat + mz); };
  const kern = []; for (let i = 0; i < 14; i++) kern.push([(i / 14), ((i + 1) / 14)]);
  for (const [t0, t1] of kern) { const c = mid(y0 + o.h * (t0 + t1) / 2); g.add(maas(new THREE.CylinderGeometry(Math.max(.003, o.R * vorm(t1) - .02), Math.max(.004, o.R * vorm(t0) - .02), o.h / 14 * 1.03, 24), o.kern ?? donker, { pos: [c[0], y0 + o.h * (t0 + t1) / 2, c[1]], schaal: [1, 1, plat] })); }
  for (let i = 0; i < rijen; i++) {
    const t = (i + .15) / rijen, R = o.R * vorm(t), n = Math.max(5, Math.round(N * R / o.R)), l = o.h / rijen * 1.75;
    for (let k = 0; k < n; k++) {
      let a = (k + (i % 2) * .5) / n * TAU; if (a > PI) a -= TAU; if (Math.abs(a) > 2.2 && R > .15) continue;
      const p = p3(t, a), q = p3(Math.min(1, t + 1 / rijen), a), y = q.clone().sub(p).normalize(), x = new V3(Math.cos(a), 0, -Math.sin(a) * plat).normalize(), z = new V3().crossVectors(x, y).normalize(); y.addScaledVector(z, -.13).normalize(); z.crossVectors(x, y).normalize();
      const band = o.banden && o.banden.find(b => i >= b[0] && i <= b[1]);
      legPan(g, band ? band[2][k % band[2].length] : kies(o.kleuren, r), o.soort ?? 'rond', TAU * R / n * 1.06, l * (.94 + .12 * r()), p.addScaledVector(y, l * .3).addScaledVector(z, .035), x, y, z);
    }
  }
  if (o.rand) { const [mx, mz] = mid(y0); g.add(ring(o.R * vorm(0) * 1.0, o.randdik ?? .045, o.rand, { pos: [mx, y0 - .02, mz], rot: [PI / 2, 0, 0], schaal: [1, plat, 1], zijden: 40 })); }
  return g;
}
/** dakvlak(b, l, { kleuren, soort, rij, breed }): schuin vlak met pannen, van de goot (y = 0) tot de nok (y = l), kijkt naar +Z. */
export function dakvlak(b, l, o = {}) {
  const g = groep(o), r = willekeur(o.zaad ?? 6), rijen = Math.round(l / (o.rij ?? .17)), n = Math.round(b / (o.breed ?? .22)), dl = l / rijen, X = new V3(1, 0, 0), Y = new V3(0, 1, -.13).normalize(), Z = new V3().crossVectors(X, Y);
  g.add(doos(b, l, .07, o.kern ?? donker, { rond: .01, pos: [0, l / 2, -.05] }));
  for (let i = 0; i < rijen; i++) for (let k = 0; k <= n; k++) { const x = -b / 2 + b / n * (k + (i % 2 ? 0 : .5)); if (i % 2 === 0 && k === n) continue; legPan(g, kies(o.kleuren, r), o.soort ?? 'rond', b / n * 1.05 * (i % 2 && (k === 0 || k === n) ? .55 : 1), dl * 1.75 * (.94 + .12 * r()), new V3(x + (i % 2 && k === 0 ? .05 : i % 2 && k === n ? -.05 : 0), dl * (i + .65), .02), X, Y, Z); }
  return g;
}
/** zadeldak(b, d, h, { kleuren, over, nok, gevel }): dak met de nok langs Z (de gevel kijkt naar +Z), voet op y = 0. over = overstek. */
export function zadeldak(b, d, h, o = {}) {
  const g = groep(o), ov = o.over ?? .12, l = Math.hypot(b / 2, h), a = Math.atan2(h, b / 2), L = l + ov;
  for (const s of [1, -1]) { const v = groep({}, dakvlak(d + ov * 2, L, { ...o, pos: null, rot: null, schaal: null })), q = new THREE.Matrix4(), y = new V3(-s * Math.cos(a), Math.sin(a), 0), z = new V3(s * Math.sin(a), Math.cos(a), 0), x = new V3().crossVectors(y, z); v.quaternion.setFromRotationMatrix(q.makeBasis(x, y, z)); v.position.set(s * (b / 2 + ov * Math.cos(a)), -ov * Math.sin(a), 0); g.add(v); }
  g.add(maas(pers([[-b / 2, 0], [b / 2, 0], [0, h]], d - .02, o.gevel ?? donker, { rand: .01 }).geometry, o.gevel ?? donker));
  if (o.nok) for (let i = 0, n = Math.round((d + ov * 2) / .22); i < n; i++) g.add(blok(.17, .13, .22, o.nok, { pos: [0, h + .03, -d / 2 - ov + (i + .5) * (d + ov * 2) / n] }));
  if (o.windveer) for (const s of [1, -1]) g.add(stok([s * (b / 2 + ov * Math.cos(a)), -ov * Math.sin(a), d / 2 + ov], [-s * (o.kruis ?? 0) * Math.cos(a), h + (o.kruis ?? 0) * Math.sin(a), d / 2 + ov], .055, o.windveer));
  return g;
}

/* ---------- platform ---------- */
/** plankvloer(R, { y, plat, mid, kleuren, dik }): rond platform van planken. */
export function plankvloer(R, o = {}) {
  const g = groep({ pos: [...((m) => [m[0], o.y ?? 0, m[1]])((o.mid ?? RECHT)(o.y ?? 0))] }), r = willekeur(o.zaad ?? 8), n = o.n ?? Math.round(2 * R / .19), pl = o.plat ?? 1, k = o.kleuren ?? tinten(0xb98850, 4, .1), d = o.dik ?? .1, w = 2 * R / n;
  g.add(cilinder(R * .98, R * .96, d * .8, houtD, { pos: [0, -d * .7, 0], schaal: [1, 1, pl], zijden: 36 }));
  for (let i = 0; i < n; i++) { const x = -R + (i + .5) * w, L = 2 * Math.sqrt(Math.max(.02, R * R - x * x)) * pl; g.add(doos(w * .93, d * .7, L, kies(k, r), { rond: .018, pos: [x, -d * .35 + .012 * r(), 0] })); }
  return g;
}
/** boogpunten: punten op een liggende (ovale) boog */
export function boogpunten(R, y, van, tot, o = {}) { const p = [], n = o.n ?? Math.max(4, Math.ceil(Math.abs(tot - van) / .22)), [mx, mz] = (o.mid ?? RECHT)(y); for (let i = 0; i <= n; i++) { const a = van + (tot - van) * i / n; p.push([Math.sin(a) * R + mx, y + (o.golf ? o.golf(i / n) : 0), Math.cos(a) * R * (o.plat ?? 1) + mz]); } return p; }
export const liggendeboog = (R, y, van, tot, r, m, o = {}) => buis(boogpunten(R, y, van, tot, o), r, m, { stappen: o.stappen ?? 40 });
/** vloerrand(R, y, r, m): dichte ring rond een platform */
export const vloerrand = (R, y, r, m, o = {}) => { const [mx, mz] = (o.mid ?? RECHT)(y); return ring(R, r, m, { pos: [mx, y, mz], rot: [PI / 2, 0, 0], schaal: [1, o.plat ?? 1, o.hoog ?? 1], zijden: 48 }); };
/** schoren: kromme steunbalken van de muur (r0, y - diep) naar de rand van een platform (r1, y) */
export function schoren(n, r0, r1, y, diep, r, m, o = {}) { const g = new THREE.Group(), [mx, mz] = (o.mid ?? RECHT)(y), pl = o.plat ?? 1; for (let i = 0; i < n; i++) { let a = (i + (o.fase ?? .5)) / n * TAU; if (a > PI) a -= TAU; if (Math.abs(a) > 1.95) continue; const p = (R, h) => [Math.sin(a) * R + mx, y + h, Math.cos(a) * R * pl + mz]; g.add(buis([p(r0, -diep), p(r0 + (r1 - r0) * .35, -diep * .62), p(r1 * .97, -.07)], r, m)); if (o.knop) g.add(bol(r * 1.5, o.knop, { pos: p(r1 * .97, -.09) })); } return g; }
/** leuning(stijl, R, y, van, tot, { n, h, plat, mid, m, m2, knop }): borstwering langs een boog. stijl 'elf' (bladspijlen en spitsboogjes), 'zuil' (zuiltjes met knoppen), 'hek' (planken), 'ketting' (palen met touw). */
export function leuning(stijl, R, y, van, tot, o = {}) {
  const g = new THREE.Group(), n = o.n ?? Math.max(2, Math.round(Math.abs(tot - van) * R / .36)), h = o.h ?? .36, m = o.m ?? houtL, m2 = o.m2 ?? m, kn = o.knop ?? goud, k = { mid: o.mid, plat: o.plat };
  const op = (ding, a, dy, r = R) => { opRond(ding, a, r, y, k); ding.position.y += dy; g.add(ding); };
  for (let i = 0; i <= n; i++) {
    const a = van + (tot - van) * i / n, hoofd = i % (o.om ?? 2) === 0 || i === n;
    if (stijl === 'elf') { op(groep({}, cilinder(.032, .045, h * (hoofd ? 1.12 : .95), m, { zijden: 8, pos: [0, h * .5, 0] })), a, 0); if (hoofd) op(pers([[0, 0], [0, .26, .15, .08], [0, 0, -.15, .08]], .06, kn, { rand: .02 }), a, h * 1.02); }
    else if (stijl === 'zuil') { op(draai([[.075, 0], [.05, .06], [.075, h * .45], [.045, h * .85], [.07, h]], m, { zijden: 12, stappen: 14 }), a, 0); if (hoofd) op(groep({}, doos(.17, .08, .17, m2, { rond: .02, pos: [0, h + .05, 0] }), bol(.075, kn, { pos: [0, h + .15, 0] })), a, 0); }
    else if (stijl === 'hek') { op(doos(TAU * R / Math.round(TAU * R / .2) * .92, h * (1 + .14 * Math.sin(i * 2.7)), .07, m, { rond: .02, pos: [0, h * .5, 0] }), a, 0); }
    else if (stijl === 'ketting') { op(groep({}, cilinder(.05, .06, h * 1.15, m, { zijden: 8, pos: [0, h * .55, 0] }), bol(.07, kn, { pos: [0, h * 1.18, 0] })), a, 0); }
    if (i < n && stijl === 'elf') { const b = a + (tot - van) / n / 2, w = Math.abs(tot - van) / n * R; op(groep({}, ...[1, -1].map(s => buis([[s * w * .5, h * .12, 0], [s * w * .42, h * .55, 0], [0, h * .92, 0]], .02, m2))), b, 0); }
    if (i < n && stijl === 'ketting') { const a1 = van + (tot - van) * (i + 1) / n; g.add(buis(boogpunten(R, y + h, a, a1, { ...k, n: 6, golf: t => -.14 * Math.sin(PI * t) }), .026, m2)); }
  }
  if (stijl === 'elf' || stijl === 'zuil') g.add(liggendeboog(R, y + h, van, tot, stijl === 'elf' ? .042 : .055, m, k));
  if (stijl === 'elf') g.add(liggendeboog(R, y + h * .14, van, tot, .028, m2, k));
  if (stijl === 'hek') for (const q of [.28, .74]) g.add(liggendeboog(R + .05, y + h * q, van, tot, .032, m2, k));
  return g;
}

/* ---------- openingen ---------- */
const spitsboog = (b, h, k = .5) => [[-b / 2, 0], [b / 2, 0], [b / 2, h * k], [0, h, b * .46, h * .86], [-b / 2, h * k, -b * .46, h * .86]];
const rondboog = (b, h) => { const p = [[-b / 2, 0], [b / 2, 0]], y = h - b / 2; for (let i = 0; i <= 10; i++) { const a = PI * i / 10; p.push([Math.cos(a) * b / 2, y + Math.sin(a) * b / 2]); } return p; };
/** raam(b, h, { lijst, kleur, spijl, uit, spits, dorpel }): verlicht venster met lijst, kijkt naar +Z, voet op y = 0. */
export function raam(b, h, o = {}) {
  const f = o.spits === false ? rondboog : spitsboog, g = groep(o), lj = o.lijst ?? mat(0xe8e0cc, { ruw: .8 }), sp = o.spijl ?? houtD, d = o.dik ?? .1;
  g.add(pers(f(b * 1.34, h * 1.2), d, lj, { pos: [0, -h * .08, 0], rand: .02 }), pers(f(b, h), d * 1.25, o.uit ? donker : lichtgevend(o.kleur ?? warm, .8), { rand: .005, schaduw: false }));
  g.add(stok([0, 0, d * .66], [0, h * .95, d * .66], .015, sp), stok([-b / 2, h * .48, d * .66], [b / 2, h * .48, d * .66], .015, sp));
  if (o.dorpel !== false) g.add(doos(b * 1.6, .055, d * 1.9, lj, { rond: .015, pos: [0, -h * .08 - .02, .03] }));
  if (o.gloed !== false && !o.uit) { const l = gloed(o.kleur ?? warm, h * 2.1, .32, { kern: .001 }); l.position.set(0, h * .5, d); g.add(l); }
  return g;
}
/** deur(b, h, { kleur, lijst, beslag, spits }): plankendeur met beslag en ring. */
export function deur(b, h, o = {}) {
  const f = o.spits ? spitsboog : rondboog, g = groep(o), m = tinten(o.kleur ?? 0x8a5a33, 3, .1), bs = o.beslag ?? ijzerD;
  if (o.lijst) g.add(pers(f(b * 1.34, h * 1.14), .1, o.lijst, { rand: .02 }));
  g.add(pers(f(b, h), .13, m[0], { rand: .015 })); for (const x of [-.25, 0, .25]) g.add(stok([x * b, .02, .066], [x * b, h * (x ? .88 : .97), .066], .009, donker));
  for (const y of [.22, .62]) g.add(doos(b * .86, .05, .04, bs, { rond: .012, pos: [0, h * y, .07] }), ...[-.34, 0, .34].map(x => bol(.022, o.knop ?? goud, { pos: [x * b, h * y, .095] })));
  g.add(ring(.05, .015, o.knop ?? goud, { pos: [b * .26, h * .42, .09] })); return g;
}
/** valhek(b, h): donkere poort met een ijzeren hek ervoor */
export function valhek(b, h, o = {}) {
  const g = groep(o, pers(rondboog(b, h), .05, o.diep ?? donker, { rand: .005, schaduw: false })), n = 4; for (let i = 0; i < n; i++) { const x = (-.5 + (i + .5) / n) * b, top = h - b / 2 + Math.sqrt(Math.max(0, b * b / 4 - x * x)), v = o.op ?? .0; g.add(stok([x, h * v, .05], [x, top, .05], .026, ijzer), langs(kegel(.04, .1, ijzer, { pos: [x, h * v - .03, .05], zijden: 6 }), [0, -1, 0])); }
  for (let y = h * ((o.op ?? 0) + .16); y < h * .9; y += .2) { const half = y < h - b / 2 ? b / 2 : Math.sqrt(Math.max(0, b * b / 4 - (y - h + b / 2) ** 2)); g.add(stok([-half, y, .055], [half, y, .055], .022, ijzer)); } return g;
}
/** roosraam(r, kleuren): rond gebrandschilderd venster */
export function roosraam(r, kleuren, lijst, o = {}) {
  const g = groep(o, cilinder(r * 1.22, r * 1.22, .12, lijst, { rot: [PI / 2, 0, 0], zijden: 30 }), cilinder(r, r, .15, donker, { rot: [PI / 2, 0, 0], zijden: 30 }), ring(r * 1.05, r * .1, o.rand ?? goud, { pos: [0, 0, .07] })), n = 8;
  for (let i = 0; i < n; i++) { const a = i / n * TAU; g.add(bol(r * .24, lichtgevend(kleuren[i % kleuren.length], .75), { pos: [Math.cos(a) * r * .64, Math.sin(a) * r * .64, .08], schaal: [1, 1, .3], schaduw: false })); }
  g.add(bol(r * .3, lichtgevend(0xffe48a, .9), { pos: [0, 0, .08], schaal: [1, 1, .35], schaduw: false })); const l = gloed(0xffe9a0, r * 3.6, .4, { kern: .001 }); l.position.set(0, 0, .2); g.add(l); return g;
}

/* ---------- groen ---------- */
/** stam(punten, stralen, m, { ribbels, diep, draai, zaad }): boomstam of tak met ribbels in de bast. */
export function stam(punten, stralen, m, o = {}) {
  const c = new THREE.CatmullRomCurve3(punten.map(v3), false, 'centripetal'), N = o.stappen ?? punten.length * 8, M = o.zijden ?? 30, fr = c.computeFrenetFrames(N), pos = [], idx = [], rb = o.ribbels ?? 7, dp = o.diep ?? .1, dr = o.draai ?? 1.2, z = o.zaad ?? 0;
  for (let i = 0; i <= N; i++) { const u = i / N, p = c.getPointAt(u), s = u * (stralen.length - 1), k = Math.min(stralen.length - 2, Math.floor(s)), R = stralen[k] + (stralen[k + 1] - stralen[k]) * (s - k); for (let j = 0; j <= M; j++) { const a = j / M * TAU, g = R * (1 + dp * Math.sin(a * rb + u * dr * TAU + z) + dp * .5 * Math.sin(a * (rb - 3) - u * 5 + z * 2)), q = p.clone().addScaledVector(fr.normals[i], Math.cos(a) * g).addScaledVector(fr.binormals[i], Math.sin(a) * g); pos.push(q.x, q.y, q.z); if (i < N && j < M) { const e = i * (M + 1) + j; idx.push(e, e + 1, e + M + 1, e + 1, e + M + 2, e + M + 1); } } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const mm = m.clone(); mm.side = THREE.DoubleSide; return maas(geo, mm);
}
const bladGeo = pers([[0, -.5], [0, .55, .52, 0], [0, -.5, -.52, 0]], .16, donker, { rand: .06 }).geometry;
/** loof(rx, ry, rz, { n, blad, kleuren, zaad }): bladerkroon: een donkere bol vol losse blaadjes. */
export function loof(rx, ry, rz, o = {}) {
  const g = groep(o), r = willekeur(o.zaad ?? 5), k = o.kleuren, n = o.n ?? Math.round(70 * rx), s0 = o.blad ?? .2, X = new V3(), Y = new V3(), Z = new V3();
  g.add(bol(1, k[0], { schaal: [rx * .9, ry * .9, rz * .9] }));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + .5) / n * 1.8, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + .3 * r(); Z.set(Math.cos(a) * q, y, Math.sin(a) * q); if (Z.z < -.55 && y < .5) continue;
    const t = maas(bladGeo, k[Math.min(k.length - 1, Math.floor((.5 * (y + 1) * .7 + .45 * r()) * k.length))]), s = s0 * (.8 + .5 * r()); t.position.set(Z.x * rx, Z.y * ry, Z.z * rz);
    Y.set(.5 * (r() - .5), -1, .5 * (r() - .5)); Y.addScaledVector(Z, -Y.dot(Z) + .28).normalize(); X.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y).normalize(); t.quaternion.setFromRotationMatrix(mt.makeBasis(X, Y, Z)); t.scale.set(s, s * 1.15, s); g.add(t);
  }
  return g;
}
/** bladrank(punten, { n, blad, kleuren, r }): slingerende rank met echte blaadjes. */
export function bladrank(punten, o = {}) {
  const r = willekeur(o.zaad ?? 4), k = o.kleuren ?? tinten(0x4f9a3c, 4, .16), c = new THREE.CatmullRomCurve3(punten.map(v3)), g = groep({}, buis(punten, o.r ?? .025, o.stengel ?? stof(0x4a6b2c))), n = o.n ?? 12;
  for (let i = 0; i < n; i++) { const p = c.getPoint((i + .5) / n), s = (o.blad ?? .14) * (.8 + .5 * r()); g.add(maas(bladGeo, kies(k, r), { pos: [p.x + .1 * (r() - .5), p.y, p.z + .05], rot: [.4 * (r() - .5) - .2, .8 * (r() - .5), PI + (i % 2 ? .9 : -.9) + .5 * (r() - .5)], schaal: s })); if (o.bloem && i % 3 === 1) g.add(bol(s * .3, o.bloem, { pos: [p.x + .06, p.y + .05, p.z + .09] })); } return g;
}

/* ---------- klein goed ---------- */
export function ton(s, o = {}) { const g = groep({ pos: o.pos, rot: o.rot, schaal: s }), k = o.m ?? hout; g.add(draai([[.2, 0], [.255, .25], [.2, .5]], k, { zijden: 14, stappen: 10 }), cilinder(.19, .19, .02, o.deksel ?? houtL, { pos: [0, .5, 0], zijden: 14 })); for (const y of [.1, .4]) g.add(ring(.235, .02, o.band ?? ijzerD, { pos: [0, y, 0], rot: [PI / 2, 0, 0] })); for (let i = 0; i < 7; i++) { const a = -1.4 + i * .47; g.add(buis([[Math.sin(a) * .205, .02, Math.cos(a) * .205], [Math.sin(a) * .258, .25, Math.cos(a) * .258], [Math.sin(a) * .205, .48, Math.cos(a) * .205]], .008, houtD)); } return g; }
export function kist(b, h, d, o = {}) { const k = tinten(o.kleur ?? 0xa87442, 3, .1), g = groep({ pos: o.pos, rot: o.rot }, doos(b * .94, h * .96, d * .94, houtD, { rond: .02, pos: [0, h / 2, 0] })); for (let i = 0; i < 3; i++) g.add(doos(b, h * .28, d, k[i], { rond: .015, pos: [0, h * (.17 + .33 * i), 0] })); for (const s of [1, -1]) g.add(doos(.06, h * 1.03, d * 1.05, o.band ?? houtD, { rond: .015, pos: [s * b * .4, h / 2, 0] })); return g; }
export function zak(r, m, o = {}) { return groep({ pos: o.pos, rot: o.rot, schaal: o.schaal }, bol(r, m, { schaal: [1.35, .72, .95], pos: [0, r * .62, 0] }), ring(r * .16, r * .07, houtD, { pos: [r * 1.28, r * .66, 0], rot: [0, PI / 2, 0] }), bol(r * .2, m, { pos: [r * 1.42, r * .68, 0] })); }
export function kogels(lagen, r, m, o = {}) { const g = groep({ pos: o.pos, rot: o.rot }); for (let l = 0; l < lagen; l++) for (let i = 0; i < lagen - l; i++) for (let j = 0; j < lagen - l - i * 0; j++) if (j < lagen - l && i + 0 < lagen - l) g.add(bol(r, m, { pos: [(i - (lagen - l - 1) / 2) * r * 2, r + l * r * 1.45, (j - (lagen - l - 1) / 2) * r * 2] })); return g; }
/** tandwiel(R, n, d, m): tandwiel in het vlak XY, kijkt naar +Z */
export function tandwiel(R, n, d, m, o = {}) { const g = groep({ pos: o.pos, rot: o.rot }, ring(R * .78, R * .15, m, { schaal: [1, 1, d / R * 2.4], zijden: 28 }), cilinder(R * .24, R * .24, d * 1.4, o.naaf ?? m, { rot: [PI / 2, 0, 0], zijden: 14 }), bol(R * .13, o.knop ?? goud, { pos: [0, 0, d * .75] })); for (let i = 0; i < n; i++) { const a = i / n * TAU; g.add(doos(R * 1.35 / n * 1.9, R * .26, d, m, { rond: .015, pos: [Math.cos(a) * R * .97, Math.sin(a) * R * .97, 0], rot: [0, 0, a - PI / 2] })); } for (let i = 0; i < 4; i++) g.add(doos(R * 1.5, R * .15, d * .7, m, { rond: .01, rot: [0, 0, i * PI / 4] })); return g; }
/** ketel(r, vulling): ketel op pootjes; vulling = lichtgevende inhoud */
export function ketel(r, vul, o = {}) { const m = o.m ?? ijzerD, g = groep({ pos: o.pos, rot: o.rot }, draai([[r * .3, 0], [r * .85, r * .25], [r, r * .75], [r * .82, r * 1.25], [r * .95, r * 1.35]], m, { zijden: 20 }), ring(r * .92, r * .1, o.rand ?? m, { pos: [0, r * 1.33, 0], rot: [PI / 2, 0, 0] }), cilinder(r * .84, r * .84, .03, vul, { pos: [0, r * 1.22, 0], schaduw: false })); for (const a of [.6, 2.7, 4.6]) g.add(stok([Math.cos(a) * r * .5, r * .2, Math.sin(a) * r * .5], [Math.cos(a) * r * .8, -r * .25, Math.sin(a) * r * .8], r * .1, m)); return g; }
/** platte versierselen in het vlak XY (kijken naar +Z), maat s = halve hoogte */
export const teken = {
  blad: (s, m) => groep({}, pers([[0, -s], [0, s, s * .95, -.1 * s], [0, -s, -s * .95, -.1 * s]], .05, m, { rand: .015 }), stok([0, -s * 1.25, .03], [0, s * .6, .03], s * .06, m)),
  ster: (s, m) => ster(s, m, { punten: 5, binnen: .45, dikte: .06 }),
  maan: (s, m) => pers([[0, s], [0, -s, -s * 1.7, 0], [0, s, -s * .5, 0]], .06, m, { rand: .015, pos: [s * .35, 0, 0] }),
  hamer: (s, m) => groep({}, doos(s * 1.3, s * .6, .06, m, { rond: .015, pos: [0, s * .45, 0] }), doos(s * .26, s * 1.7, .05, m, { rond: .015, pos: [0, -s * .3, 0] })),
  zon: (s, m) => groep({}, cilinder(s * .5, s * .5, .07, m, { rot: [PI / 2, 0, 0], zijden: 20 }), ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * TAU / 8; return pers([[-s * .15, s * .58], [s * .15, s * .58], [0, s * (i % 2 ? .9 : 1.15)]], .05, m, { rand: .01, rot: [0, 0, a] }); })),
  kroon: (s, m) => pers([[-s, -s * .6], [s, -s * .6], [s * 1.1, s * .6], [s * .5, 0], [0, s * .8], [-s * .5, 0], [-s * 1.1, s * .6]], .06, m, { rand: .015 }),
  vlok: (s, m) => groep({}, ...[0, 1, 2, 3, 4, 5].map(i => groep({ rot: [0, 0, i * TAU / 6] }, stok([0, 0, 0], [0, s, 0], s * .09, m), stok([0, s * .55, 0], [s * .3, s * .85, 0], s * .07, m), stok([0, s * .55, 0], [-s * .3, s * .85, 0], s * .07, m)))),
  schicht: (s, m) => pers([[.1 * s, s], [-.55 * s, -.1 * s], [-.05 * s, -.1 * s], [-.25 * s, -s], [.55 * s, .2 * s], [.05 * s, .2 * s], [.45 * s, s]], .06, m, { rand: .01 }),
  bijl: (s, m) => groep({}, stok([0, -s, 0], [0, s, 0], s * .1, houtD), ...[1, -1].map(k => pers([[k * .05 * s, s * .75], [k * .75 * s, s * .95, k * .5 * s, s * .75], [k * .75 * s, -.05 * s, k * 1.0 * s, s * .45], [k * .05 * s, s * .2, k * .5 * s, s * .15]].map(p => p), .05, m, { rand: .01 }))),
  vlam: (s, m) => pers([[0, -s], [s * .75, -s * .2, s * .8, -s], [0, s, s * .5, s * .35], [-s * .75, -s * .2, -s * .5, s * .35], [0, -s, -s * .8, -s]], .06, m, { rand: .015 })
};
/** banier(b, h, { kleur, rand, teken, tekenmat, vorm }): hangend doek met zoom en embleem; hangt vanaf y = 0 omlaag en kijkt naar +Z. */
export function banier(b, h, o = {}) {
  const m = stof(o.kleur ?? 0x2f6ad0, { ruw: .8 }), r = o.rand ?? stof(0xff8c1c, { ruw: .65 }), g = groep({ pos: o.pos, rot: o.rot }), punt = o.vorm === 'punt' ? 1 : .78;
  const vorm = (k, d, mm) => pers([[-b / 2 * k, 0], [b / 2 * k, 0], [b / 2 * k, -h * (k < 1 ? .86 : .9)], [0, -h * (k < 1 ? punt - .07 : punt)], [-b / 2 * k, -h * (k < 1 ? .86 : .9)]], d, mm, { rand: d * .3 });
  g.add(vorm(1, .045, r), vorm(.76, .07, m), cilinder(.03, .03, b * 1.22, o.stok ?? houtD, { rot: [0, 0, PI / 2], zijden: 8 }), ...[1, -1].map(s => bol(.045, o.knop ?? goud, { pos: [s * b * .62, 0, 0] })));
  if (o.teken) { const t = teken[o.teken](b * .27, o.tekenmat ?? goud); t.position.set(0, -h * .4, .05); g.add(t); } return g;
}
/** schild(r, { kleur, rand, teken }): rond schild, kijkt naar +Z */
export function schild(r, o = {}) { const g = groep({ pos: o.pos, rot: o.rot }, bol(r, stof(o.kleur ?? 0x2f6ad0, { ruw: .6 }), { schaal: [1, 1, .28] }), ring(r * .97, r * .11, o.rand ?? zilver, {}), bol(r * .24, o.rand ?? zilver, { pos: [0, 0, r * .26], schaal: [1, 1, .6] })); if (o.kleur2) for (const a of [0, PI / 2]) g.add(doos(r * 1.8, r * .3, r * .2, stof(o.kleur2), { rond: .02, pos: [0, 0, r * .2], rot: [0, 0, a] })); return g; }
/** wapenschild: vorm met punt, kijkt naar +Z */
export function wapenschild(s, o = {}) { const v = k => [[-s * .8 * k, s * .8 * k], [s * .8 * k, s * .8 * k], [s * .8 * k, -.1 * s * k], [0, -s * 1.05 * k, s * .7 * k, -.75 * s * k], [-s * .8 * k, -.1 * s * k, -s * .7 * k, -.75 * s * k]], g = groep({ pos: o.pos, rot: o.rot }, pers(v(1), .08, o.rand ?? goud, { rand: .02 }), pers(v(.8), .12, stof(o.kleur ?? 0x2f6ad0, { ruw: .55 }), { rand: .02 })); if (o.teken) { const t = teken[o.teken](s * .45, o.tekenmat ?? goud); t.position.z = .07; g.add(t); } return g; }
export function zwaard(L, o = {}) { return groep({ pos: o.pos, rot: o.rot }, pers([[-.05, 0], [.05, 0], [.045, L * .85], [0, L], [-.045, L * .85]], .04, o.kling ?? zilver, { rand: .012 }), doos(.24, .05, .06, o.greep ?? goud, { rond: .02 }), stok([0, 0, 0], [0, -.16, 0], .028, houtD), bol(.045, o.greep ?? goud, { pos: [0, -.18, 0] })); }
export function speer(L, o = {}) { return groep({ pos: o.pos, rot: o.rot }, stok([0, 0, 0], [0, L, 0], .028, hout), pers([[-.075, 0], [0, -.06], [.075, 0], [0, .26]], .05, o.punt ?? zilver, { rand: .015, pos: [0, L + .02, 0] }), o.lint ? pers([[0, 0], [.2, -.05], [0, -.14]], .03, stof(o.lint), { pos: [.02, L - .04, 0] }) : null); }
/** lamp(s, { kleur, m }): hangende lantaarn, haakje in de oorsprong; geeft een gloed */
export function lamp(s, o = {}) { const m = o.m ?? ijzerD, k = o.kleur ?? 0xffcf66, g = groep({ pos: o.pos }, ring(.035 * s, .012 * s, m, { pos: [0, -.02 * s, 0] }), kegel(.13 * s, .11 * s, m, { pos: [0, -.1 * s, 0], zijden: 6 }), cilinder(.085 * s, .065 * s, .17 * s, lichtgevend(k, .95), { pos: [0, -.23 * s, 0], zijden: 6, schaduw: false }), cilinder(.08 * s, .05 * s, .05 * s, m, { pos: [0, -.33 * s, 0], zijden: 6 })), l = gloed(k, 1.0 * s, .5, { kern: .001 }); l.position.set(0, -.22 * s, .05); g.add(l); return g; }
/** spits(h, m, { top }): pinakel op een dak, voet op y = 0 */
export function spits(h, m, o = {}) { const g = groep({ pos: o.pos, rot: o.rot }, draai([[.09, 0], [.045, .06], [.08, .13], [.03, .22], [.02, h]], m, { zijden: 12, stappen: 18 }), bol(.06, m, { pos: [0, h * .55, 0] })); if (o.top) { const t = teken[o.top](o.maat ?? .15, o.topmat ?? m); t.position.y = h + (o.maat ?? .15) * .8; g.add(t); } else g.add(bol(.045, m, { pos: [0, h, 0] })); return g; }
/** treden(b, n, { d, h, m }): trapje naar voren, bovenste trede op h * n */
export function treden(b, n, m, o = {}) { const g = groep(o), h = o.trede ?? .1, d = o.diepte ?? .17; for (let i = 0; i < n; i++) g.add(blok(b * (1 + .13 * (n - 1 - i)), h * (i + 1), d * 1.05, m[i % m.length], { pos: [0, h * (i + 1) / 2, d * (n - 1 - i)] })); return g; }
/** grond(R, { plat, kleuren, zaad, gras }): platte tegels en keien rond de voet van een gebouw */
export function grond(R, o = {}) {
  const g = new THREE.Group(), r = willekeur(o.zaad ?? 9), pl = o.plat ?? .85, k = o.kleuren, n = o.n ?? 17;
  g.add(cilinder(R * .93, R * .97, .07, o.onder ?? k[0], { pos: [0, .03, 0], schaal: [1, 1, pl], zijden: 34 }));
  for (let i = 0; i < n; i++) { const a = (i + .35 * r()) / n * TAU, s = TAU * R / n; g.add(blok(s * (.86 + .1 * r()), .12 + .06 * r(), .26 + .08 * r(), kies(k, r), { pos: [Math.sin(a) * R * .92, .06, Math.cos(a) * R * .92 * pl], rot: [0, a, 0] })); }
  for (let i = 0; i < n - 4; i++) { const a = (i + .5) / (n - 4) * TAU, s = TAU * R * .7 / (n - 4); g.add(blok(s * .92, .1, .28, kies(k, r), { pos: [Math.sin(a) * R * .68, .07, Math.cos(a) * R * .68 * pl], rot: [0, a, 0] })); }
  return g;
}
/** pollen(plekken, h, kleuren): plukjes blad langs de voet */
export function pollen(plekken, h, k) { const g = new THREE.Group(); plekken.forEach(([x, z], i) => { for (let j = 0; j < 5; j++) { const a = j * 1.257 + i; g.add(maas(bladGeo, k[(i + j) % k.length], { pos: [x + Math.cos(a) * h * .3, .06 + h * .38, z + Math.sin(a) * h * .25], rot: [Math.sin(a) * .5, 0, -Math.cos(a) * .6], schaal: [h * .5, h * (j % 2 ? .8 : 1), h * .5] })); } }); return g; }
/** golfvlag(f, naam, b, h, { kleur, rand, punt }): wapperende vlag langs +X vanaf een stok in de oorsprong. Regelaar naam = fase 0..1. */
export function golfvlag(f, naam, b, h, o = {}) {
  const N = 16, g = new THREE.Group(), lagen = [[1, o.rand ?? stof(0xf5c236, { dubbel: true }), 0], [.66, o.kleur, .012]].map(([k, m, z]) => { const mm = m.clone(); mm.side = THREE.DoubleSide; const geo = new THREE.PlaneGeometry(1, 1, N, 4), x = maas(geo, mm); x.frustumCulled = false; g.add(x); return { geo, k, z, uv: geo.attributes.uv }; });
  f.regelaar(naam, 0, w => { for (const l of lagen) for (const kant of [0]) { const p = l.geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = l.uv.getX(i), v = l.uv.getY(i) - .5, taps = o.zwaluw ? 1 - .15 * u : 1 - .82 * u; let x = u * b * (l.k < 1 ? .86 : 1); if (o.zwaluw && u > .7) x -= (1 - Math.abs(v) * 2) * (u - .7) / .3 * b * .24; p.setXYZ(i, x, v * h * taps * l.k - .06 * b * u * u + .05 * b * u * Math.sin(TAU * (u * .9 - w) + 1), (.13 * b * u ** .7) * Math.sin(TAU * (u * 1.1 - w)) + l.z * 1.4); } p.needsUpdate = true; l.geo.computeVertexNormals(); } }); return g;
}
