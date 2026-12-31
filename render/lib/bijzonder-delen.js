/* Dijkwacht renderpijplijn: bouwstenen voor de bijzondere torens (figuren/bijzonder.js).
   Maat als bij torens3d.js: 1 eenheid = 20 veldpunten breed en 17 hoog, +Z kijkt naar de kijker, +X rechts, anker = midden van de voet op de grond.
   Groot       Figuur met a(), punt() (ankerpunten voor het spel) en licht().
   knip        knipt alles onder y weg (schip in het water, steen half in de grond).
   doek, zeil  beschilderd doek (canvas) en een bollend zeil dat erop hangt.
   rookstoot, sterrenregen, straalring, schuimrand   effecten met een regelaar 0..1. */
import { THREE, Figuur, FX, TAU, bol, capsule, doos, cilinder, kegel, ring, pers, buis, groep, gloed, stof, leer, metaal, lichtgevend, mat, v3 } from './figuur.js';
import { willekeur } from './bazen-delen.js';
import { stok, langs } from './wezen.js';

const V3 = THREE.Vector3, PI = Math.PI;
export const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), zacht = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
export const glad = (a, b, x) => zacht(klem((x - a) / (b - a)));

export class Groot extends Figuur {
  constructor() { super(); this.punten = {}; }
  a(...d) { return this.hang('wortel', ...d); }
  punt(naam, ...plekken) { (this.punten[naam] ??= []).push(...plekken.map(v3)); return this; }
  /** ankerpunt uit een plek in een bot (rusthouding) */
  puntIn(naam, bot, lokaal = [0, 0, 0]) { this.wortel.updateMatrixWorld(true); (this.punten[naam] ??= []).push(this.plek(bot, lokaal)); return this; }
  /** maat van een heel deel: zet() stelt botten elke keer terug op schaal 1, daarom hangt het bot in een eigen groep. Werkt ook voor ik-ketens eronder (zie klaar). */
  groei(naam, s) { const b = this.g[naam], g = new THREE.Group(); g.position.copy(b.position); g.scale.setScalar(s); b.parent.add(g); g.add(b); b.position.set(0, 0, 0); this.info[naam].rustP.set(0, 0, 0); this.maatS = s; return this; }
  klaar() { super.klaar(); if (this.maatS) for (const k of Object.values(this.iks)) { k.a *= this.maatS; k.b *= this.maatS; } return this; }
  licht(bot, plek, kleur, maat, sterkte = .45, kern = .001) { const g = gloed(kleur, maat, sterkte, { kern }); g.position.set(...plek); this.hang(bot, g); return g; }
}

/* ---------- wegknippen onder een hoogte ---------- */
const geknipt = new Map();
export function knipmat(m, y = 0) {
  const s = m.uuid + y; if (geknipt.has(s)) return geknipt.get(s);
  const c = m.clone(); c.onBeforeCompile = q => {
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying float wY;').replace('#include <project_vertex>', '#include <project_vertex>\nwY = (modelMatrix * vec4(transformed, 1.)).y;');
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float wY;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (wY < ' + y.toFixed(3) + ') discard;');
  }; c.customProgramCacheKey = () => 'knip' + y; geknipt.set(s, c); return c;
}
export function knip(ding, y = 0) { ding.traverse(x => { if (x.isMesh && x.layers.mask !== 1 << FX) x.material = knipmat(x.material, y); }); return ding; }

/* ---------- beschilderd doek ---------- */
/** doek(teken(g, b, h), { b, h, ruw, gloei }): materiaal met een geschilderde canvas; wat doorzichtig blijft wordt een gat. */
export function doek(teken, o = {}) {
  const c = document.createElement('canvas'); c.width = o.b ?? 256; c.height = o.h ?? 256; const g = c.getContext('2d'); teken(g, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (o.herhaal) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.herhaal); }
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: o.ruw ?? .88, metalness: 0, envMapIntensity: .18, side: THREE.DoubleSide, alphaTest: o.gat === false ? 0 : .5 });
  if (o.gloei) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = t; m.emissiveIntensity = o.gloei; } return m;
}
/** hex naar css */ export const css = k => '#' + k.toString(16).padStart(6, '0');
/** zeil({ boven, onder, h, bol, m, nx, ny }): zeil dat vanaf y = 0 omlaag hangt, bolt naar +Z. zet(golf 0..1, wind) buigt het. */
export function zeil(o) {
  const nx = o.nx ?? 14, ny = o.ny ?? 14, geo = new THREE.PlaneGeometry(1, 1, nx, ny), m = new THREE.Mesh(geo, o.m), uv = geo.attributes.uv; m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  const zet = (fase = 0, wind = 1) => {
    const p = geo.attributes.position, h = o.h;
    for (let i = 0; i < p.count; i++) {
      const s = uv.getX(i) * 2 - 1, t = 1 - uv.getY(i), b = mix(o.boven, o.onder, t) / 2, rek = Math.max(0, 1 - s * s);
      const rim = .035 * h * Math.sin(TAU * (t * 1.1 - fase) + s * 2.2) * t * (o.slap ?? .6);
      p.setXYZ(i, s * b * (1 - .06 * Math.sin(PI * t) * wind) + (o.scheef ?? 0) * t, -t * h + (o.schulp ?? .1) * h * rek * t * t, (o.bol ?? .3) * wind * Math.pow(rek, .6) * Math.sin(PI * (.06 + .78 * t)) + rim);
    } p.needsUpdate = true; geo.computeVertexNormals();
  }; zet(); m.userData.zet = zet; return m;
}
/** driezeil(a, b, c, m, bol): fok of bezaan tussen drie hoeken (a top, b en c onder), bolt naar +Z; uv: a boven. */
export function driezeil(a, b, c, m, o = {}) {
  const n = o.n ?? 12, A = v3(a), B = v3(b), C = v3(c), pos = [], uv = [], idx = [], rij = [];
  for (let i = 0; i <= n; i++) { rij.push(pos.length / 3); for (let j = 0; j <= i; j++) { pos.push(0, 0, 0); uv.push(i ? j / i : .5, 1 - i / n); } }
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { idx.push(rij[i] + j, rij[i + 1] + j, rij[i + 1] + j + 1); if (j < i) idx.push(rij[i] + j, rij[i + 1] + j + 1, rij[i] + j + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const x = new THREE.Mesh(geo, m), N = new V3().crossVectors(B.clone().sub(A), C.clone().sub(A)).normalize(); if (N.z < 0) N.negate(); x.castShadow = x.receiveShadow = true; x.frustumCulled = false;
  const zet = (fase = 0, wind = 1) => { let k = 0; const p = geo.attributes.position, q = new V3(); for (let i = 0; i <= n; i++) for (let j = 0; j <= i; j++) { const t = i / n, s = i ? j / i : .5; q.copy(A).lerp(B.clone().lerp(C, s), t).addScaledVector(N, (o.bol ?? .25) * wind * 4 * s * (1 - s) * Math.sin(PI * Math.min(1, t * .85 + .05)) + .03 * t * Math.sin(TAU * (t + s - fase))); p.setXYZ(k++, q.x, q.y, q.z); } p.needsUpdate = true; geo.computeVertexNormals(); };
  zet(); x.userData.zet = zet; return x;
}

/* ---------- effecten ---------- */
const wolkGeo = (() => {
  const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position, v = new V3(), h = [];
  for (let i = 0; i < 16; i++) { const y = 1 - (i + .5) / 8, q = Math.sqrt(1 - Math.min(1, y * y)), a = i * 2.4; h.push(new V3(Math.cos(a) * q, y, Math.sin(a) * q)); }
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); let b = 0; for (const k of h) b = Math.max(b, v.dot(k)); v.multiplyScalar(.78 + .22 * glad(.72, 1, b) ** .6); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); const nn = g.attributes.normal, n = new Float32Array(p.count * 3), w = new V3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize().multiplyScalar(1.2).add(w.fromBufferAttribute(nn, i)).normalize(); n.set([v.x, v.y, v.z], i * 3); } g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); return g;
})();
export const wolkje = (r, m, o = {}) => { const x = new THREE.Mesh(wolkGeo, m); x.castShadow = x.receiveShadow = true; x.scale.setScalar(r); if (o.pos) x.position.set(...o.pos); if (o.schaal) x.scale.set(r * o.schaal[0], r * o.schaal[1], r * o.schaal[2]); if (o.rot) x.rotation.set(...o.rot); return x; };
/** rookstoot(f, naam, bot, { plek, richting, lengte, maat, n, warm, rook, spreid, stijg }): dikke rookwolk met omlijning: eerst vuur, dan rook. Regelaar 0..1, op 0 en 1 weg. */
export function rookstoot(f, naam, bot, o = {}) {
  const n = o.n ?? 8, r = willekeur(o.zaad ?? 3), P = v3(o.plek ?? [0, 0, 0]), R = v3(o.richting ?? [0, 0, 1]).normalize(), L = o.lengte ?? 1, M = o.maat ?? .3, wm = new THREE.Color(o.warm ?? 0xffb52e), rk = [new THREE.Color(o.rook ?? 0xf1ece2), new THREE.Color(o.rook2 ?? 0xc9c6cc)], zij = new V3().crossVectors(R, Math.abs(R.y) > .9 ? new V3(1, 0, 0) : new V3(0, 1, 0)).normalize(), op = new V3().crossVectors(zij, R), L0 = [];
  for (let i = 0; i < n; i++) { const m = mat(0xffffff, { ruw: .95, spiegel: .1 }).clone(); m.emissive = new THREE.Color(o.gloed ?? 0xff9a20); const b = new THREE.Mesh(wolkGeo, m); b.rotation.set(r() * 6, r() * 6, r() * 6); f.hang(bot, b); L0.push({ b, m, ver: .25 + .75 * ((i + .6) / n), a: i * 2.4 + r(), uit: (o.spreid ?? .35) * (.4 + .8 * r()), g: .7 + .6 * r(), t: .28 * i / n, k: i % 2 }); }
  const fl = gloed(o.flits ?? 0xffd860, 1, 0, { kern: .5, stralen: 7 }); fl.position.copy(P).addScaledVector(R, M * .6); f.hang(bot, fl);
  f.regelaar(naam, 0, w => {
    const aan = w > .01 && w < .99; fl.visible = aan && w < .45; fl.scale.setScalar(M * (3 + 7 * w)); fl.material.uniforms.sterkte.value = klem(1.15 - w * 2.6);
    for (const d of L0) {
      const u = klem((w * 1.02 - d.t * .5) / (1 - d.t * .5)); d.b.visible = aan && u > .01 && u < .985; if (!d.b.visible) continue; const uit = 1 - (1 - u) ** 3;
      d.b.position.copy(P).addScaledVector(R, L * d.ver * uit).addScaledVector(zij, Math.cos(d.a) * d.uit * uit * L).addScaledVector(op, Math.sin(d.a) * d.uit * uit * L * .7).add(new V3(0, (o.stijg ?? .3) * u * u, 0));
      d.b.scale.setScalar(M * d.g * (.35 + 1.0 * Math.min(1, u * 2.6)) * Math.pow(1 - u, .55) * 1.25); const h = klem(1 - u * 3.2 + (1 - d.ver) * .2); d.m.color.copy(rk[d.k]).lerp(wm, h); d.m.emissiveIntensity = h * 1.1;
    }
  });
}
/** schoorsteenrook(f, naam, bot, plek, { n, hoog, maat, kleur, drift }): lus van opstijgende rookpluimpjes met omlijning. Regelaar 0..1 = een lus. */
export function schoorsteenrook(f, naam, bot, plek, o = {}) {
  const n = o.n ?? 4, m = [mat(o.kleur ?? 0xd9d6dc, { ruw: .95 }), mat(o.kleur2 ?? 0xb9b6c2, { ruw: .95 })], L = [...Array(n)].map((_, i) => { const b = wolkje(1, m[i % 2], { rot: [i, i * 2, i * 3] }); b.castShadow = false; f.hang(bot, b); return b; });
  f.regelaar(naam, 0, w => L.forEach((b, i) => { const u = ((w + i / n) % 1 + 1) % 1, s = (o.maat ?? .28) * Math.sin(PI * Math.pow(u, .6)) * (.75 + .5 * u); b.visible = s > .03; b.position.set(plek[0] + (o.drift ?? .5) * u * u + .06 * Math.sin(TAU * u + i), plek[1] + (o.hoog ?? 1.4) * u, plek[2]); b.scale.setScalar(Math.max(.01, s)); }));
}
/** sterrenregen(f, naam, bot, plek, kleuren, { maat, n }): vuurwerkbloem: lichtende bolletjes met staarten die uit elkaar spatten. Regelaar 0..1. */
export function sterrenregen(f, naam, bot, plek, kleuren, o = {}) {
  const n = o.n ?? 14, M = o.maat ?? 1, P = v3(plek), L = [...Array(n)].map((_, i) => { const y = 1 - (i + .5) / n * 2, q = Math.sqrt(1 - y * y), a = i * 2.4, m = lichtgevend(kleuren[i % kleuren.length], 1), d = new V3(Math.cos(a) * q, y, Math.sin(a) * q * .6), s = langs(kegel(.5, 3.2, m, { zijden: 8, schaduw: false }), d.clone().negate().toArray()), g = groep({}, bol(.62, lichtgevend(0xfff6d8, 1), { schaduw: false })); s.position.copy(d).multiplyScalar(-1.5); g.add(s); f.hang(bot, g); return { g, d }; });
  const l = gloed(kleuren[0], 1, 0, { kern: .35, stralen: 9 }); l.position.copy(P); f.hang(bot, l);
  f.regelaar(naam, 0, w => { const aan = w > .01 && w < .99, u = 1 - (1 - w) ** 3; l.visible = aan; l.scale.setScalar(M * (1.4 + 2 * u)); l.material.uniforms.sterkte.value = (1 - w) * .95; for (const { g, d } of L) { g.visible = aan; g.position.copy(P).addScaledVector(d, M * u).add(new V3(0, -.35 * M * w * w, 0)); g.scale.setScalar(Math.max(.001, .15 * M * (1 - w) ** .5)); } });
}
/** straalring(f, naam, bot, { plek, richting, kleur, van, tot, dik, lengte }): lichtringen die langs een richting wegschieten. Regelaar 0..1. */
export function straalring(f, naam, bot, o = {}) {
  const R = v3(o.richting ?? [0, 0, 1]).normalize(), P = v3(o.plek ?? [0, 0, 0]), n = o.n ?? 3, m = lichtgevend(o.kleur ?? 0x9fe8ff, 1), q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), R), L = [...Array(n)].map(() => { const x = ring(1, o.dik ?? .06, m, { schaduw: false, zijden: 40 }); x.quaternion.copy(q); f.hang(bot, x); return x; });
  f.regelaar(naam, 0, w => L.forEach((x, i) => { const u = klem(w * (1 + .16 * (n - 1)) - i * .16); x.visible = u > .02 && u < .97; x.position.copy(P).addScaledVector(R, (o.lengte ?? 1.5) * u); const s = mix(o.van ?? .3, o.tot ?? 1, u); x.scale.set(s, s, 1 - u); }));
}
/** schuimrand(f, naam, punten [[x, z]], { breed, kleur, y, sterkte }): zachte schuimstrook rond een vorm in het water. Regelaar = fase 0..1. */
export function schuimrand(f, naam, punten, o = {}) {
  const n = punten.length, B = o.breed ?? .35, geo = new THREE.BufferGeometry(), pos = new Float32Array((n + 1) * 9), al = [], idx = [], y = o.y ?? .02; let cx = 0, cz = 0; for (const [x, z] of punten) { cx += x / n; cz += z / n; }
  for (let i = 0; i <= n; i++) { al.push(1, .95, 0); if (i < n) { const a = i * 3; idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3, a + 1, a + 2, a + 4, a + 2, a + 5, a + 4); } }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('al', new THREE.Float32BufferAttribute(al, 1)); geo.setIndex(idx);
  const m = new THREE.ShaderMaterial({ uniforms: { kleur: { value: new THREE.Color(o.kleur ?? 0xf4fcff) }, st: { value: o.sterkte ?? .85 } }, vertexShader: 'attribute float al; varying float a; void main(){ a = al; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform vec3 kleur; uniform float st; varying float a; void main(){ float k = smoothstep(0., .5, a) * st; gl_FragColor = vec4(kleur * k, k); }', transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
  const x = new THREE.Mesh(geo, m); x.layers.set(FX); x.frustumCulled = false; x.renderOrder = 1; f.hang(o.bot ?? 'wortel', x);
  f.regelaar(naam, 0, w => {
    for (let i = 0; i <= n; i++) {
      const [px, pz] = punten[i % n], [ax, az] = punten[(i + n - 1) % n], [bx, bz] = punten[(i + 1) % n]; let nx = bz - az, nz = ax - bx; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; if (nx * (px - cx) + nz * (pz - cz) < 0) { nx = -nx; nz = -nz; }
      const u = i / n, k = B * (.62 + .3 * Math.sin(TAU * (5 * u + w)) + .22 * Math.sin(TAU * (11 * u - w) + 1)); pos.set([px - nx * .07, y, pz - nz * .07, px + nx * k * .42, y, pz + nz * k * .42, px + nx * k, y, pz + nz * k], i * 9);
    } geo.attributes.position.needsUpdate = true;
  });
}
/** plank(van, tot, b, d, m): plat stuk hout tussen twee punten */
export function plank(van, tot, b, d, m, o = {}) { const a = v3(van), r = v3(tot).sub(a), x = doos(b, r.length(), d, m, { rond: o.rond ?? Math.min(b, d) * .25 }); x.position.copy(a).addScaledVector(r, .5); x.quaternion.setFromUnitVectors(new V3(0, 1, 0), r.normalize()); if (o.draai) x.rotateY(o.draai); return x; }
/** sierteken(soort, maat, { kleur, sterkte, licht }): eigen gloeiend siertekentje, kijkt langs +Z. 0 maansikkel, 1 vierpuntsster, 2 golfjes, 3 volle maan met ring, 4 vijfster met stip, 5 halve maan met ster, 6 vlammetje. */
export function sierteken(soort, s, o = {}) {
  const m = lichtgevend(o.kleur ?? 0x9fe0ff, o.sterkte ?? 1), g = groep({ pos: o.pos, rot: o.rot }), z = { schaduw: false }, d = s * .3, st = (n, R, r, x = 0, y = 0) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i * PI / n + PI / 2, q = i % 2 ? r : R; p.push([Math.cos(a) * q + x, Math.sin(a) * q + y]); } return pers(p, d, m, { rand: s * .03, ...z }); }, k = soort % 7;
  const sikkel = (R, x = 0) => pers([[x + R * .25, R], [x + R * .25, -R, x - R * 1.75, 0], [x + R * .25, R, x - R * .35, 0]], d, m, { rand: s * .03, ...z });
  if (k === 0) g.add(sikkel(s * .55, s * .12)); else if (k === 1) g.add(st(4, s * .62, s * .17)); else if (k === 2) for (const y of [.26, -.02, -.3]) g.add(buis([-.5, -.3, -.1, .1, .3, .5].map((x, i) => [x * s, y * s + (i % 2 ? .1 : -.06) * s, 0]), s * .07, m, z));
  else if (k === 3) g.add(ring(s * .46, s * .07, m, z), bol(s * .22, m, { schaal: [1, 1, .5], ...z })); else if (k === 4) g.add(st(5, s * .58, s * .25)); else if (k === 5) g.add(sikkel(s * .55, 0), st(4, s * .28, s * .09, s * .32, 0)); else g.add(pers([[0, -.5 * s], [.36 * s, -.12 * s, .38 * s, -.5 * s], [0, .6 * s, .26 * s, .2 * s], [-.36 * s, -.12 * s, -.26 * s, .2 * s], [0, -.5 * s, -.38 * s, -.5 * s]], d, m, { rand: s * .03, ...z }));
  if (o.licht !== 0) { const l = gloed(o.kleur ?? 0x9fe0ff, s * 1.9, o.licht ?? .3, { kern: .001 }); l.position.set(0, 0, d); g.add(l); } return g;
}
export { stok, langs, willekeur, V3, PI };
export const lus = (beelden, fps, pose) => ({ beelden, fps, lus: true, pose }), eens = (beelden, fps, raakbeeld, pose) => ({ beelden, fps, raak: raakbeeld / beelden, pose });
/** vonken(f, naam, bot, bogen [[van, tot], ...], { kleur, r, zig }): springende bliksembogen. Regelaar = nummer van het beeld (elk beeld een andere tak), onder 0 = uit. */
export function vonken(f, naam, bot, bogen, o = {}) {
  const r = willekeur(o.zaad ?? 21), K = o.soorten ?? 4, L = bogen.map(([a, b], j) => [...Array(K)].map((_, k) => {
    const A = v3(a), B = v3(b), D = B.clone().sub(A), n = o.n ?? 5, z = (o.zig ?? .16) * D.length(), p = [...Array(n + 1)].map((_, i) => A.clone().addScaledVector(D, i / n).add(i && i < n ? new V3((r() - .5) * z * 2, (r() - .5) * z * 2, (r() - .5) * z) : new V3()).toArray()), g = groep({}), m = lichtgevend(o.kleur ?? 0x9fe6ff, 1), m2 = lichtgevend(0xffffff, 1);
    for (let i = 0; i < n; i++) g.add(stok(p[i], p[i + 1], (o.r ?? .045) * (1 - .5 * i / n), i % 2 ? m : m2, { schaduw: false })); const l = gloed(o.licht ?? 0x6fd0ff, D.length() * 1.3, .55, { kern: .001 }); l.position.copy(A).addScaledVector(D, .5); g.add(l); f.hang(bot, g); return g;
  }));
  f.regelaar(naam, -1, w => L.forEach((v, j) => v.forEach((g, k) => { const i = Math.round(w); g.visible = i >= 0 && (o.vol ? true : (i * 7 + j * 3) % (o.zeldzaam ?? 2) === 0) && (i + j) % K === k; })));
}
