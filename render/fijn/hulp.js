/* Dijkwacht landschap: bouwstenen voor natuur en aankleding. Alles in modeleenheden (1 = 20 veldpunten), voet op y = 0. Zie ook ../lib/gebouw.js (muren, daken, ramen, deuren, tonnen, kisten, vlaggen, lampen) en ../lib/figuur.js. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FX, TAU, mat, stof, leer, groep } from '../lib/figuur.js';
import { rng, ruis, klem, mix, zacht } from './kern.js';
const V3 = THREE.Vector3, C = c => new THREE.Color(c);
const vmat = new Map(); export const kleurmat = (ruw = .85, o = {}) => { const s = ruw + JSON.stringify(o); if (!vmat.has(s)) vmat.set(s, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: ruw, metalness: 0, envMapIntensity: o.spiegel ?? .22, flatShading: !!o.vlak, side: o.dubbel ? THREE.DoubleSide : THREE.FrontSide })); const m = vmat.get(s); if (o.dubbel && !m.userData.eigen) { m.userData.eigen = true; m.onBeforeCompile = z => { z.fragmentShader = z.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); }; } return m; };      // dubbelzijdig blad houdt zijn eigen normaal, anders wordt de helft zwart
/** samen(model): smelt een Group van losse meshes tot een paar meshes (per soort materiaal), nodig voor alles wat je met strooi() vaak neerzet. Gloeiende en doorzichtige delen blijven los. */
export function samen(g, o = {}) {
  g.updateMatrixWorld(true); const per = new Map(), uit = new THREE.Group();
  g.traverse(x => {
    if (!x.isMesh) return; const m = x.material; if (m.transparent || m.isShaderMaterial || m.emissiveIntensity > 0 && m.emissive && m.emissive.getHex() || x.layers.mask === 1 << FX || m.map) { const c = x.clone(); c.matrix.copy(x.matrixWorld); c.matrix.decompose(c.position, c.quaternion, c.scale); uit.add(c); return; }
    let q = x.geometry.index ? x.geometry.toNonIndexed() : x.geometry.clone(); for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(n)) q.deleteAttribute(n); if (!q.attributes.normal || m.flatShading) q.computeVertexNormals(); q.applyMatrix4(x.matrixWorld);
    if (x.matrixWorld.determinant() < 0) { const p = q.attributes.position.array, nn = q.attributes.normal.array; for (let i = 0; i < p.length; i += 9) for (let z = 0; z < 3; z++) { let t = p[i + 3 + z]; p[i + 3 + z] = p[i + 6 + z]; p[i + 6 + z] = t; t = nn[i + 3 + z]; nn[i + 3 + z] = nn[i + 6 + z]; nn[i + 6 + z] = t; } }
    if (!(m.vertexColors && q.attributes.color)) { const n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([m.color.r, m.color.g, m.color.b], i * 3); q.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    const s = (m.roughness < .5 ? .4 : .88) + '|' + (m.metalness > .3 ? 1 : 0) + '|' + (m.side === THREE.DoubleSide ? 1 : 0); if (!per.has(s)) per.set(s, []); per.get(s).push(q);
  });
  for (const [s, l] of per) { const [ruw, met, dub] = s.split('|').map(Number), mt = met ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: ruw, metalness: .5, envMapIntensity: .6 }) : kleurmat(ruw, { dubbel: !!dub }), x = new THREE.Mesh(mergeGeometries(l), mt); x.castShadow = o.schaduw !== false; x.receiveShadow = true; uit.add(x); }
  return uit;
}
/* ---------- blad ---------- */
/** bladwolk(vlakken, o): losse blaadjes op een lijst ellipsoiden [[x, y, z, rx, ry, rz], ...] als een enkele mesh, van donker onderin naar licht bovenin.
    o: { n (blaadjes per eenheid oppervlak, standaard 26), blad (lengte .24), breed (.6), kleuren: [donker, midden, licht, top], zaad, hang (0 = plat op de kroon, 1 = hangend), spreid } */
export function bladwolk(vlakken, o = {}) {
  const r = rng(o.zaad ?? 1), ks = (o.kleuren ?? [0x2c6b2f, 0x4a9a3e, 0x7cc654, 0xb6e27a]).map(C), pos = [], nor = [], col = [], L = o.blad ?? .24, B = (o.breed ?? .6) * L, k = new THREE.Color(); let y0 = 1e9, y1 = -1e9; for (const v of vlakken) { y0 = Math.min(y0, v[1] - v[4]); y1 = Math.max(y1, v[1] + v[4]); }
  const kern = []; const X = new V3(), Y = new V3(), N = new V3(), P = new V3();
  for (const [cx, cy, cz, rx, ry, rz] of vlakken) {
    const n = Math.round((o.n ?? 26) * 4 * Math.pow((Math.pow(rx * ry, 1.6) + Math.pow(rx * rz, 1.6) + Math.pow(ry * rz, 1.6)) / 3, 1 / 1.6) * 3.14 / 2);
    { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const h = klem((cy + p.getY(i) * ry - y0) / (y1 - y0), 0, 1); k.copy(ks[0]).multiplyScalar(.55 + .45 * h); a.set([k.r, k.g, k.b], i * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); g.scale(rx * .86, ry * .86, rz * .86); g.translate(cx, cy, cz); kern.push(g); }
    for (let i = 0; i < n; i++) {
      const y = 1 - (i + .5) / n * 1.86, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + r() * .5; N.set(Math.cos(a) * q, y, Math.sin(a) * q); P.set(cx + N.x * rx, cy + N.y * ry, cz + N.z * rz); if (vlakken.some(v => v[0] !== cx && ((P.x - v[0]) / v[3]) ** 2 + ((P.y - v[1]) / v[4]) ** 2 + ((P.z - v[2]) / v[5]) ** 2 < .72)) continue;
      const s = .75 + .55 * r(); N.x /= rx; N.y /= ry; N.z /= rz; N.normalize(); Y.set((r() - .5) * 1.1, -1, (r() - .5) * 1.1); Y.addScaledVector(N, -Y.dot(N) + .32 - (o.hang ?? 0) * .3).normalize(); X.crossVectors(Y, N).normalize();
      const h = klem((P.y - y0) / (y1 - y0), 0, 1), u = klem(h * .72 + r() * .36 + N.y * .12 - N.z * -.05, 0, .999) * (ks.length - 1), z = Math.floor(u); k.copy(ks[z]).lerp(ks[Math.min(ks.length - 1, z + 1)], u - z);
      const l = L * s, b = B * s, top = [P.x - Y.x * l * .45, P.y - Y.y * l * .45, P.z - Y.z * l * .45], pt = [P.x + Y.x * l * .6 + N.x * .02, P.y + Y.y * l * .6, P.z + Y.z * l * .6 + N.z * .02], m = [P.x + N.x * l * .1, P.y + N.y * l * .1, P.z + N.z * l * .1], li = [P.x - X.x * b * .5, P.y - X.y * b * .5, P.z - X.z * b * .5], re = [P.x + X.x * b * .5, P.y + X.y * b * .5, P.z + X.z * b * .5];
      for (const t of [[top, li, m], [li, pt, m], [top, m, re], [m, pt, re]]) for (const v of t) { pos.push(...v); const nn = [N.x * .75 + (v === li ? -X.x : v === re ? X.x : 0) * .35, N.y * .75 + .2, N.z * .75 + (v === li ? -X.z : v === re ? X.z : 0) * .35]; nor.push(...nn); const f = v === pt ? 1.1 : v === top ? .86 : 1; col.push(k.r * f, k.g * f, k.b * f); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const uit = new THREE.Group();
  const a = new THREE.Mesh(g, kleurmat(.8, { dubbel: true })), b = new THREE.Mesh(mergeGeometries(kern.map(q => q.index ? q.toNonIndexed() : q)), kleurmat(.95)); for (const m of [a, b]) { m.castShadow = true; m.receiveShadow = true; uit.add(m); } return uit;
}
/** stamvorm(h, r0, r1, o): stam met wortelvoet en lichte bocht. o: { kleur, buig, zaad, wortels } */
export function stamvorm(h, r0, r1, o = {}) {
  const r = rng(o.zaad ?? 3), N = 9, M = 9, pos = [], idx = [], col = [], a0 = r() * TAU, bu = o.buig ?? .12, k = C(o.kleur ?? 0x7a5232), k2 = C(o.kleur2 ?? o.kleur ?? 0x7a5232).multiplyScalar(.62);
  for (let i = 0; i <= N; i++) { const u = i / N, R = mix(r0, r1, u) + r0 * .9 * Math.pow(1 - u, 7), cx = Math.cos(a0) * bu * u * u * h, cz = Math.sin(a0) * bu * u * u * h; for (let j = 0; j <= M; j++) { const a = j / M * TAU, g = R * (1 + .16 * Math.sin(a * (o.wortels ?? 5) + a0) * (1 - u * .6)); pos.push(cx + Math.cos(a) * g, u * h, cz + Math.sin(a) * g); const c = (Math.sin(a * 7 + u * 3) > 0 ? k : k2); col.push(c.r, c.g, c.b); if (i < N && j < M) { const e = i * (M + 1) + j; idx.push(e, e + M + 1, e + 1, e + 1, e + M + 1, e + M + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, kleurmat(.92, { dubbel: true })); m.castShadow = m.receiveShadow = true; m.userData.top = [Math.cos(a0) * bu * h, h, Math.sin(a0) * bu * h]; return m;
}
/** loofboom({ h stamhoogte, r kroonstraal, kleuren, stam, zaad, blad, vorm: 'rond' | 'breed' | 'hoog' }) */
export function loofboom(o = {}) {
  const h = o.h ?? 1.1, R = o.r ?? 1.15, r = rng(o.zaad ?? 1), g = new THREE.Group(), st = stamvorm(h + R * .4, R * .17, R * .1, { kleur: o.stam, zaad: o.zaad }), [tx, , tz] = st.userData.top, v = { rond: [1, .92], breed: [1.3, .72], hoog: [.86, 1.25] }[o.vorm ?? 'rond'], w = [[tx, h + R * .75 * v[1], tz, R * v[0], R * v[1], R * v[0]]]; g.add(st);
  for (let i = 0; i < (o.bollen ?? 5); i++) { const a = i / (o.bollen ?? 5) * TAU + r(), q = R * (.5 + .16 * r()), z = R * .68 * v[0]; w.push([tx + Math.cos(a) * z, h + R * v[1] * (.42 + .75 * r()), tz + Math.sin(a) * z, q, q * .85, q]); } g.add(bladwolk(w, { blad: .26, ...o, n: o.dicht ?? 22 })); return g;
}
/** den({ h, r, kleuren, sneeuw: 0..1, zaad, lagen }): spar met hangende takken in lagen */
export function den(o = {}) {
  const h = o.h ?? 3.2, R = o.r ?? 1, n = o.lagen ?? 6, r = rng(o.zaad ?? 1), pos = [], col = [], ks = (o.kleuren ?? [0x1f4f3a, 0x2f7350, 0x57a56c]).map(C), wit = C(o.sneeuwkleur ?? 0xf4f9ff), k = new THREE.Color(), g = new THREE.Group();
  g.add(stamvorm(h * .5, R * .13, R * .09, { kleur: o.stam ?? 0x5e4130, buig: 0, zaad: o.zaad }));
  for (let l = 0; l < n; l++) { const u = l / n, y = h * (.17 + .83 * u), q = R * (1 - u * .86) * (.93 + .14 * r()), hh = h / n * 1.75, m = Math.max(7, Math.round(15 * (1 - u * .55))), a0 = r() * 9;
    for (let i = 0; i < m; i++) { const a = a0 + i / m * TAU, da = TAU / m * .62, z = q * (.84 + .3 * r()), top = [0, y + hh * .62, 0], pt = [Math.cos(a) * z, y - hh * (.2 + .1 * r()), Math.sin(a) * z], li = [Math.cos(a - da) * z * .66, y + hh * .06, Math.sin(a - da) * z * .66], re = [Math.cos(a + da) * z * .66, y + hh * .06, Math.sin(a + da) * z * .66], mi = [Math.cos(a) * z * .6, y + hh * .22, Math.sin(a) * z * .6], ond = [Math.cos(a) * z * .35, y - hh * .22, Math.sin(a) * z * .35];
      for (const [t, f] of [[[top, mi, li], .8], [[top, re, mi], 1], [[li, mi, pt], .9], [[mi, re, pt], 1.08], [[li, pt, ond], .45], [[pt, re, ond], .45]]) t.forEach(v => { pos.push(...v); const uu = klem(u * .55 + (v === pt ? .35 : v === mi ? .16 : 0) + r() * .1, 0, .999) * (ks.length - 1), zz = Math.floor(uu); k.copy(ks[zz]).lerp(ks[zz + 1], uu - zz); if (o.sneeuw && f > .5 && (v === mi || v === top || r() < o.sneeuw * .7)) k.lerp(wit, klem(o.sneeuw * (v === pt ? .55 : 1.05), 0, 1)); col.push(k.r * f, k.g * f, k.b * f); }); } }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); { const N = new Float32Array(pos.length); for (let i = 0; i < pos.length; i += 3) { const l = Math.hypot(pos[i], pos[i + 2]) || 1; N.set([pos[i] / l * .75, .62, pos[i + 2] / l * .75], i); } q.setAttribute('normal', new THREE.BufferAttribute(N, 3)); } const m = new THREE.Mesh(q, kleurmat(.86, { dubbel: true })); m.castShadow = m.receiveShadow = true; g.add(m); return g;
}
/* ---------- steen ---------- */
/** rots({ r, plat, kleuren: [donker, licht], mos, sneeuw, zaad, hoekig }): gebeitelde kei met lichte bovenkant; mos of sneeuw (kleur) op de vlakken die omhoog kijken */
export function kei(o = {}) {
  const R = o.r ?? 1, z = o.zaad ?? 1, f = ruis(z), g0 = new THREE.IcosahedronGeometry(R, o.fijn ?? 3), p = g0.attributes.position, h = o.hoekig ?? .5, v = new V3(), r = rng(z), vl = Array.from({ length: 11 }, () => { const n = new V3(r() - .5, r() * .9 - .3, r() - .5).normalize(); return [n, R * (.62 + .3 * r())]; });
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [n, d] of vl) { const a = v.dot(n); if (a > d) v.addScaledVector(n, (d - a) * (.4 + h)); } const q = 1 + (f.fbm(v.x / R * 2 + 5, v.y / R * 2 + v.z / R * 1.7 + 9, 3) - .5) * .28; v.multiplyScalar(q); p.setXYZ(i, v.x, v.y * (o.plat ?? .8), v.z); }
  g0.computeVertexNormals(); const n = g0.attributes.normal, col = new Float32Array(p.count * 3), a = C((o.kleuren ?? [0x6f7480, 0xb6bac2])[0]), b = C((o.kleuren ?? [0x6f7480, 0xb6bac2])[1]), m = o.mos != null ? C(o.mos) : null, s = o.sneeuw != null ? C(o.sneeuw) : null, k = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const ny = n.getY(i), q = f.fbm(p.getX(i) * 3 / R + 20, p.getZ(i) * 3 / R + p.getY(i) * 3 / R, 3); k.copy(a).lerp(b, klem(.32 + ny * .5 + (q - .5) * .9, 0, 1)); const bed = zacht(.45, .75, ny + (q - .5) * .7); if (m) k.lerp(m, bed * .9); if (s) k.lerp(s, zacht(.3, .55, ny + (q - .5) * .5)); col.set([k.r, k.g, k.b], i * 3); }
  g0.setAttribute('color', new THREE.BufferAttribute(col, 3)); const x = new THREE.Mesh(g0, kleurmat(.9, { vlak: !!o.vlak })); x.castShadow = x.receiveShadow = true; x.position.y = R * (o.plat ?? .8) * (o.diep ?? .45); const g = new THREE.Group(); g.add(x); return g;
}
/** graspol({ h, n, kleuren, zaad, breed }): bosje grassprieten */
export function graspol(o = {}) {
  const r = rng(o.zaad ?? 1), h = o.h ?? .4, n = o.n ?? 9, ks = (o.kleuren ?? [0x3f7a2e, 0x86c24c]).map(C), pos = [], col = [], nor = []; for (let i = 0; i < n; i++) { const a = r() * TAU, d = r() * (o.breed ?? .22), l = h * (.6 + .6 * r()), x = Math.cos(a) * d, z = Math.sin(a) * d, ux = Math.cos(a) * l * .5, uz = Math.sin(a) * l * .5, w = .045 * (o.dik ?? 1), px = -Math.sin(a) * w, pz = Math.cos(a) * w, A = [x - px, 0, z - pz], B = [x + px, 0, z + pz], M1 = [x + ux * .3 - px * .8, l * .6, z + uz * .3 - pz * .8], M2 = [x + ux * .3 + px * .8, l * .6, z + uz * .3 + pz * .8], T = [x + ux, l, z + uz]; for (const [v, q] of [[A, 0], [B, 0], [M2, .6], [A, 0], [M2, .6], [M1, .6], [M1, .6], [M2, .6], [T, 1]]) { pos.push(...v); nor.push(ux * .5, 1, uz * .5 + .3); const c = ks[0].clone().lerp(ks[1], q); col.push(c.r, c.g, c.b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(g, kleurmat(.9, { dubbel: true })); m.castShadow = o.schaduw === true; m.receiveShadow = true; const u = new THREE.Group(); u.add(m); return u;
}
/** bloempol({ kleuren: [..], n, h, zaad, r }): plukje bloemen op stelen */
export function bloempol(o = {}) {
  const r = rng(o.zaad ?? 1), g = graspol({ h: (o.h ?? .34) * .8, n: 7, zaad: o.zaad, kleuren: o.groen }), ks = o.kleuren ?? [0xffffff, 0xffd84a, 0xff8fb0], R = o.r ?? .085; const l = []; for (let i = 0; i < (o.n ?? 6); i++) { const a = r() * TAU, d = r() * .3, y = (o.h ?? .34) * (.7 + .5 * r()), k = C(ks[Math.floor(r() * ks.length)]); for (let j = 0; j < 5; j++) { const b = j / 5 * TAU, q = new THREE.SphereGeometry(R * .62, 5, 4); q.scale(1, .5, 1); q.translate(Math.cos(a) * d + Math.cos(b) * R * .8, y, Math.sin(a) * d + Math.sin(b) * R * .8); verf(q, k); l.push(q); } const h = new THREE.SphereGeometry(R * .45, 5, 4); h.translate(Math.cos(a) * d, y + R * .25, Math.sin(a) * d); verf(h, C(o.hart ?? 0xffd23a)); l.push(h); }
  const m = new THREE.Mesh(mergeGeometries(l.map(q => q.toNonIndexed())), kleurmat(.8)); m.receiveShadow = true; g.add(m); return g;
}
export function verf(geo, k) { const n = geo.attributes.position.count, a = new Float32Array(n * 3), c = k.isColor ? k : C(k); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); geo.deleteAttribute('uv'); return geo; }
/** varianten(n, f): n modellen met zaad 1..n, elk meteen samengesmolten: varianten(4, z => loofboom({ zaad: z })) */
export const varianten = (n, f) => Array.from({ length: n }, (_, i) => samen(f(i + 1, i)));
