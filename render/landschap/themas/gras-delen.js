/* Bouwstenen voor de thema's gras en zee: relief, grondschildering, water, bomen, akkers, licht en klein goed.
   Maat: 1 eenheid = 20 veldpunten, voet op y = 0, voorkant naar +Z. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { E, SIN_ as SIN, KADER, W, H, rng, ruis, klem, mix, zacht, kleur, TAU } from '../kern.js';
import { FX, doos, cilinder, kegel, bol, ring, groep, stof, mat, buis, draai, pers, lichtgevend } from '../../lib/figuur.js';
import { tinten, blok, stok, ton, kist, zak, lamp, hout, houtD, houtL } from '../../lib/gebouw.js';
import { samen, kei, varianten, graspol, kleurmat, stamvorm, verf } from '../hulp.js';
import { balk } from '../basis.js';
const V3 = THREE.Vector3, C = c => new THREE.Color(c), PI = Math.PI, COS = Math.cos(32 * PI / 180);
export { PI, COS, balk };

/* ---------- zicht en ruimte ---------- */
/** zicht: is een ding van `hoog` veldpunten op (x, y) nergens voor een pad, bouwplek of blikvanger te zien? Houdt anders dan k.vrij rekening met de hoogte van de heuvel. */
export function zicht(k, x, y, straal, hoog, marge = 25, breed = straal) {
  const h = Math.max(0, k.hoogte(x, y));
  for (let t = Math.min(h, 6); t < h + hoog; t += 8) for (const u of [-.85, -.4, 0, .4, .85]) { const X = x + (t - h > hoog * .3 ? breed : straal) * u, Y = y - t; if (k.pad(X, Y) < marge || k.padDicht(X, Y) < marge - 4 || k.plek(X, Y) < marge) return false; }
  for (const b of k.blikvangers) for (let t = 0; t < h + hoog; t += 10) if (Math.hypot(x - b.x, (y - t - b.y) * 1.6) < b.r * .72 && y > b.y) return false;
  return true;
}
/** strooi met zicht-controle */
export function strooi(k, o) { const w = o.waar, hg = o.hoog || 0; return k.strooi({ ...o, waar: (x, y) => { const p = w ? w(x, y) : 1; if (p <= 0) return 0; return zicht(k, x, y, o.straal, hg, o.marge, o.breed) ? p : 0; } }); }
/** ruimteBoven: hoeveel veldpunten een gebouw op (x, y) omhoog mag zonder een pad of bouwplek te raken */
export function ruimteBoven(k, x, y, half, max = 300) { for (let t = 12; t < max; t += 6) for (const u of [-1, -.5, 0, .5, 1]) if (k.pad(x + u * half, y - t) < 25 || k.padDicht(x + u * half, y - t) < 25 || k.plek(x + u * half, y - t) < 27) return t; return max; }

/* ---------- relief ---------- */
/** relief(k, x, y, o): glooiende heuvels met naar keuze terrassen, begrensd zodat een helling nooit een pad of plek verbergt.
    o: { heuvel, rand, voor (hoogte onderrand), trede, terras 0..1, korrel, oever } */
export function relief(k, x, y, o) {
  if (!k._fijn) verfijn(k);
  const p = Math.min(k.pad(x, y), k.padDicht(x, y)), vr = Math.max(0, Math.min(p - 34, k.plek(x, y) - 38)); if (vr <= 0) return 0;
  const kalm = k._kalm(x, y); if (kalm <= 0) return 0; let wijd = 1; for (const b of k.blikvangers) wijd = Math.min(wijd, zacht(b.r * .9, b.r * 2.7, Math.hypot(x - b.x, (y - b.y) * 1.35)));
  const n = k.ruis.fbm(x / (o.korrel ?? 190) + 3, y / (o.korrel ?? 190) * 1.4 + 8, 3), rand = zacht(70, -70, Math.min(x, y, W - x)) * (1 - .75 * zacht(H - 90, H + 60, y)), voor = zacht(H - 20, H + 60, y) * (1 - zacht(H + 60, H + 150, y));
  let h = zacht(.32, .78, n) * (o.heuvel ?? 60) + rand * (o.rand ?? 50) + voor * (o.voor ?? 18); if (o.extra) h += o.extra(x, y, n);
  h = Math.min(h, vr * (o.helling ?? .62)); const nat = k.nat(x, y); h *= zacht(o.oever?.[0] ?? 6, o.oever?.[1] ?? 60, nat) * (o.wijd === false ? 1 : .15 + .85 * wijd);
  const s = o.trede ?? 22, f = h / s, i = Math.floor(f), t = f - i, T = (i + .12 * t + .88 * zacht(o.steil ?? .74, .98, t)) * s; h = mix(h, T, klem((o.terras ?? .5) * zacht(.34, .56, k.ruis(x / 170 + 20, y / 120 + 3)) * 1.25, 0, 1));
  // de motor maakt de grond nog eens vlak bij paden (rust); dat rekenen we hier terug, zodat onze eigen begrenzing telt
  const R = Math.min(zacht(26, 92, k.pad(x, y)), zacht(34, 96, k.plek(x, y)), kalm); return h * kalm / Math.max(R, .06);
}
/** veld(k): eenmalig raster met hoogte, helling, zonlicht en kom (negatief) of bult (positief), voor de grondschildering */
export function veld(k) {
  if (k._veld) return k._veld; const S = 4, X0 = KADER.x0 - 32, Y0 = KADER.y0 - 44, nx = Math.ceil((KADER.b + 70) / S) + 1, ny = Math.ceil((KADER.h + 160) / S) + 1, h = new Float32Array(nx * ny), hel = new Float32Array(nx * ny), zon = new Float32Array(nx * ny), kom = new Float32Array(nx * ny);
  for (let j = 0, q = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) h[q] = k.hoogte(X0 + i * S, Y0 + j * S);
  const L = (i, j) => h[klem(j, 0, ny - 1) * nx + klem(i, 0, nx - 1)];
  for (let j = 0, q = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) { const dx = (L(i + 1, j) - L(i - 1, j)) / 2 / S, dy = (L(i, j + 1) - L(i, j - 1)) / 2 / S; hel[q] = Math.hypot(dx, dy); zon[q] = klem(dx * .9 - dy * .5, -1, 1); kom[q] = h[q] - (L(i + 5, j) + L(i - 5, j) + L(i, j + 5) + L(i, j - 5) + L(i + 3, j + 3) + L(i - 3, j - 3) + L(i + 3, j - 3) + L(i - 3, j + 3)) / 8; }
  const lees = v => (x, y) => { const fx = klem((x - X0) / S, 0, nx - 1.001), fy = klem((y - Y0) / S, 0, ny - 1.001), i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j, q = j * nx + i; return (v[q] * (1 - a) + v[q + 1] * a) * (1 - b) + (v[q + nx] * (1 - a) + v[q + nx + 1] * a) * b; };
  return k._veld = { h: lees(h), hel: lees(hel), zon: lees(zon), kom: lees(kom) };
}

/* ---------- lappendeken van akkers ---------- */
/** vakken(k, o): verdeelt het land in onregelmatige percelen. o: { maat: [b, h], kies(r, x, y) -> soort, vrij } -> f(x, y) = { c: vak, rand: afstand tot de perceelgrens, in: 0..1 (1 = midden in de akker, 0 = berm) } */
export function vakken(k, o) {
  const [mb, mh] = o.maat ?? [175, 120], r = rng(k.d.zaad * 13 + 5), nx = Math.ceil(KADER.b / mb) + 3, ny = Math.ceil((KADER.h + 60) / mh) + 3, cel = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = KADER.x0 + (i - .7 + (j % 2) * .4 + (r() - .5) * .5) * mb, y = KADER.y0 + (j - .7 + (r() - .5) * .5) * mh; cel.push({ x, y, i, j, zaad: r(), tint: r(), hoek: (r() - .5) * 1.5 + (r() < .3 ? PI / 2 : 0), soort: o.kies(r, x, y) }); }
  const S = 3, bx = Math.ceil((KADER.b + 80) / S) + 1, by = Math.ceil((KADER.h + 160) / S) + 1, X0 = KADER.x0 - 36, Y0 = KADER.y0 - 44, id = new Int16Array(bx * by), id2 = new Int16Array(bx * by), ra = new Float32Array(bx * by);
  for (let j = 0, q = 0; j < by; j++) for (let i = 0; i < bx; i++, q++) {
    const x = X0 + i * S, y = Y0 + j * S, wx = x + (k.ruis(x / 70 + 9, y / 70) - .5) * 46, wy = y + (k.ruis(x / 70, y / 70 + 31) - .5) * 40, ci = Math.floor((x - KADER.x0) / mb + .7), cj = Math.floor((y - KADER.y0) / mh + .7); let a = 1e9, b = 1e9, ia = 0, ib = 0;
    for (let v = Math.max(0, cj - 2); v <= Math.min(ny - 1, cj + 2); v++) for (let u = Math.max(0, ci - 2); u <= Math.min(nx - 1, ci + 2); u++) { const c = cel[v * nx + u], d = Math.hypot((wx - c.x) / mb, (wy - c.y) / mh); if (d < a) { b = a; ib = ia; a = d; ia = v * nx + u; } else if (d < b) { b = d; ib = v * nx + u; } }
    id[q] = ia; id2[q] = ib; ra[q] = (b - a) * .5 * Math.min(mb, mh) * 1.1;
  }
  const f = (x, y) => { const fx = klem((x - X0) / S, 0, bx - 1.001), fy = klem((y - Y0) / S, 0, by - 1.001), i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j, q = j * bx + i, n = Math.round(fy) * bx + Math.round(fx); f.rand = (ra[q] * (1 - a) + ra[q + 1] * a) * (1 - b) + (ra[q + bx] * (1 - a) + ra[q + bx + 1] * a) * b; f.c = cel[id[n]]; f.buur = cel[id2[n]]; f.in = zacht(4, 9, f.rand) * zacht(o.vrij ?? 56, (o.vrij ?? 56) + 10, Math.min(k.pad(x, y), k.padDicht(x, y))) * zacht(56, 64, k.plek(x, y)) * zacht(16, 26, k.nat(x, y)) * (k._kalm(x, y) > .9 ? 1 : 0); return f; };
  f.cellen = cel; return f;
}

/* ---------- schilderen ---------- */
export const m3 = (o, a, b, t) => { for (let i = 0; i < 3; i++) o[i] = a[i] + (b[i] - a[i]) * t; };
/** padverf: het zandpad met karrensporen, lichte rug en een rafelige grasrand. ps = { donker, midden, licht } (rgb) */
export function padverf(k, x, y, o, ps, n, f) {
  const p = k.pad(x, y) + (f - .5) * 8 + (n - .5) * 5;
  if (p < 34) { m3(o, o, ps.berm, (1 - zacht(22, 28, p)) * .5); const c = o.grof === false ? 0 : 1 - zacht(20.5, 23.5, p); if (c > 0) { m3(o, o, ps.midden, c); m3(o, o, ps.licht, c * (1 - zacht(8, 19, p)) * (.72 + .5 * (f - .3))); m3(o, o, ps.donker, c * (1 - zacht(1.5, 4.5, Math.abs(k.pad(x, y) - 9.5 - (n - .5) * 2))) * (.12 + .25 * f)); m3(o, o, ps.donker, c * zacht(17, 22, p) * .55); } }
  const d = k.padDicht(x, y); if (d < 32 && p > 24) m3(o, o, ps.midden, (1 - zacht(9, 27, d + (f - .5) * 30)) * .5);
}
/** strepen: korte penseelstreken in de kleur van de grond zelf, dat geeft de geschilderde look. n = aantal */
export function penseel(g, k, n, o = {}) {
  const r = rng(k.d.zaad + 77), im = g.getImageData(0, 0, g.canvas.width, g.canvas.height), Q = 2.4, X0 = KADER.x0 - 30, Y0 = KADER.y0 - 40, V = veld(k);
  for (let i = 0; i < n; i++) {
    const x = KADER.x0 - 10 + r() * (KADER.b + 20), y = KADER.y0 - 20 + r() * (KADER.h + 90), p = Math.min(k.pad(x, y), k.padDicht(x, y)), w = k.nat(x, y); if (p < 26 || w < 10 || V.hel(x, y) > 1.1 || o.niet && o.niet(x, y)) continue;
    const q = (Math.floor((y - Y0) * Q) * im.width + Math.floor((x - X0) * Q)) * 4, l = r() < .52 ? 1.16 + r() * .16 : .8 + r() * .08, R = im.data[q] * l, G = im.data[q + 1] * l, B = im.data[q + 2] * (l > 1 ? 1.02 : l * 1.06); g.strokeStyle = `rgba(${R | 0},${G | 0},${B | 0},.5)`; g.lineWidth = .6 + r() * .7; g.lineCap = 'round'; const s = 2.2 + r() * 3.6, a = (r() - .5) * 2.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + a * .2, y - s * .6, x + a, y - s); g.stroke();
  }
}
/** keitjes: platte stenen en grind op het pad, met lichtje en schaduw */
export function keitjes(g, k, n, kl) { const r = rng(k.d.zaad + 5); for (let i = 0; i < n; i++) { const x = KADER.x0 + r() * KADER.b, y = KADER.y0 + r() * KADER.h, p = k.pad(x, y), q = r(), u = r(), a = (r() - .5) * .6, w = r(); if (p > 20 || k.nat(x, y) < 6) continue; const s = q < .13 ? 2 + u * 2.2 : .6 + u * 1.1, e = s * .62; g.fillStyle = kl[1]; g.beginPath(); g.ellipse(x + s * .2, y + e * .45, s, e, a, 0, TAU); g.fill(); g.fillStyle = kl[w < .5 ? 0 : 2]; g.beginPath(); g.ellipse(x, y, s, e, a, 0, TAU); g.fill(); } }
/** spikkels: geschilderde bloemen of blaadjes in de verte; waar(x, y) = kans, kleuren als css */
export function spikkels(g, k, n, kleuren, waar, maat = [.7, 1.6]) { const r = rng(k.d.zaad + n), V = veld(k); for (let i = 0; i < n; i++) { const x = KADER.x0 + r() * KADER.b, y = KADER.y0 + r() * (KADER.h + 60), u = r(); if (u > waar(x, y) || Math.min(k.pad(x, y), k.padDicht(x, y)) < 27 || k.nat(x, y) < 9 || V.hel(x, y) > 1) continue; const s = mix(maat[0], maat[1], r()); g.fillStyle = 'rgba(20,50,20,.22)'; g.beginPath(); g.ellipse(x + .5, y + s * .7, s, s * .6, 0, 0, TAU); g.fill(); g.fillStyle = kleuren[Math.floor(r() * kleuren.length)]; g.beginPath(); g.ellipse(x, y, s, s * .72, 0, 0, TAU); g.fill(); } }

/** waterverf(g, k, o): schildert het wateroppervlak per beeldpunt: heldere ondiepte, zonnenetjes, diepte, stroomstrepen en (zee) brekende golven.
    o: { zee: true, kleuren: [oever, ondiep, midden, diep], schuim, golven: [afstand, ...], netjes 0..1, glans: kleur, glansSterkte, stroom 0..1, diepte: [a, b], helder } */
export function waterverf(g, k, o) {
  const c = g.canvas, Q = 2.2, w = c.width, h = c.height, im = g.createImageData(w, h), K = o.kleuren.map(kleur), sch = kleur(o.schuim ?? 0xffffff), gl = kleur(o.glans ?? 0xffffff), r = k.ruis, [d0, d1] = o.diepte ?? [22, 90], rgb = [0, 0, 0], net = (x, y) => { const a = Math.abs(r(x, y) - .5) * 2, b = Math.abs(r(x * 1.4 + 50, y * 1.4 + 20) - .5) * 2; return Math.pow(1 - Math.min(a, b), 7); };
  for (let j = 0, q = 0; j < h; j++) for (let i = 0; i < w; i++, q += 4) {
    const x = KADER.x0 + i / Q, y = KADER.y0 + j / Q, n = -k.nat(x, y); if (n < -14) continue;
    const golf = r.fbm(x / 60 + 5, y / 34, 3), m = n + (golf - .5) * d0 * .9; m3(rgb, K[0], K[1], zacht(-2, d0 * .5, m)); m3(rgb, rgb, K[2], zacht(d0 * .4, d0 * 1.5, m)); m3(rgb, rgb, K[3], zacht(d0 * 1.4, d1, m));
    const plek = zacht(.55, .75, r.fbm(x / 44 + 90, y / 26 + 7, 3)); if (o.rif) m3(rgb, rgb, kleur_(o.rif), plek * zacht(16, 40, n) * (1 - zacht(d1 * .7, d1 * 1.3, n)) * (.22 + .4 * r.fbm(x / 7, y / 4.4, 2)));
    const wx = x / 13 + golf * 3, wy = y / 7.5 + golf * 2, nt = net(wx, wy) * (1 - zacht(d0 * .7, d1 * .62, n)) * (o.netjes ?? .5), gli = zacht(.62, .9, r(x / 15 + golf * 6, y / 2.7 + golf * 3)) * zacht(d0 * .3, d0 * 1.4, n) * (o.glansSterkte ?? .35); m3(rgb, rgb, gl, klem(nt * .55 + gli, 0, .9));
    if (o.stroom) { const st = zacht(.6, .8, r(n / 2.6 + golf * 4, (x + y * 1.7) / 40)); m3(rgb, rgb, gl, st * o.stroom * zacht(3, 9, n)); }
    // schuim: een kantrand aan de oever en brekende golven
    const kant = r(x / 6.5, y / 5), kr = 1 - zacht(.7, 2.6, Math.abs(n - 2.2 - (kant - .5) * 6)); let s = kr * zacht(.3, .55, r(x / 24 + 4, y / 18)) * (o.kant ?? .9);
    for (const a of o.golven || []) { const breuk = zacht(.42, .64, r(x / 30 + a, y / 24 + a * .3)) * (a > 25 ? .72 : 1), af = n - a - (r(x / 74 + a, y / 60) - .5) * (9 + a * .3) - 2.4 * (kant - .5); if (af > -12 && af < 14) { const kant2 = zacht(.25, .6, r(x / 3.4, y / 2.8)), kam = (1 - zacht(.3, 1.8 + a * .008, Math.abs(af))) * (.55 + .45 * kant2), sluier = af < 0 ? zacht(-11, 0, af) * .42 * kant2 * zacht(.3, .7, r(x / 7 + 7, y / 5)) : 0; s = Math.max(s, (kam * .8 + sluier) * breuk); if (af > 0) { const sd = (1 - zacht(1, 12, af)) * breuk * .24; for (let z = 0; z < 3; z++) rgb[z] *= 1 - sd * [1, .55, .4][z]; } } }
    if (o.koppen && n > 24) { const kx = x / 30 + golf * 2.5, ky = y / 10 + golf * 3, c0 = r(kx, ky), c1 = r(kx, ky - .34), kop = zacht(.66, .8, c0) * zacht(.0, .12, c0 - c1); s = Math.max(s, kop * o.koppen * zacht(24, 50, n) * (.5 + .5 * zacht(.3, .6, r(x / 3.6, y / 2.6)))); const dal = zacht(.62, .75, c1) * o.koppen * .3; for (let z = 0; z < 3; z++) rgb[z] *= 1 - dal * [.6, .4, .28][z]; }
    s = klem(s, 0, 1); for (let z = 0; z < 3; z++) im.data[q + z] = mix(rgb[z], sch[z], s); im.data[q + 3] = 255 * klem(Math.max(mix(o.helder ?? .5, .98, zacht(0, d0 * .9, n)), s), 0, 1) * zacht(-9, 0, n);
  }
  g.putImageData(im, 0, 0);
}
const kv = new Map(), kleur_ = c => { if (!kv.has(c)) kv.set(c, kleur(c)); return kv.get(c); };

/* ---------- licht over het hele beeld ---------- */
/** lichtregie(k, o): wolkenschaduw, donkere randen en een warme lichtvlek over de hele plaat. o: { schaduw: [r,g,b] (kleur van de schaduw), wolk 0..1, rand 0..1, warm: [r,g,b], vlekken: [[x, y, straal, sterkte], ...], stralen 0..1 } */
export function lichtregie(k, o = {}) {
  const vs = 'varying vec2 p; void main(){ p = vec2(position.x * .5 + .5, .5 - position.y * .5) * vec2(1220., 740.) + vec2(-130., -100.); gl_Position = vec4(position.xy, 0., 1.); }', ns = 'float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1.)), f.x), f.y); } float fb(vec2 q){ return n(q) * .55 + n(q * 2.1 + 7.) * .3 + n(q * 4.3 + 3.) * .15; }';
  const zet = (fs, u, src, dst, orde) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: 'precision highp float; varying vec2 p; ' + ns + fs, transparent: true, depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: src, blendDst: dst })); m.frustumCulled = false; m.layers.set(FX); m.renderOrder = orde; k.scene.add(m); };
  const s = o.schaduw ?? [.5, .58, .8], z = k.d.zaad % 50;
  zet(`uniform vec3 s; uniform float w, r, z; void main(){ float c = smoothstep(.5, .64, fb(p / vec2(330., 230.) + z)); float e = length((p - vec2(480., 262.)) / vec2(640., 400.)); float v = smoothstep(.72, 1.22, e); float m = clamp(c * w * smoothstep(.3, .8, e) + v * r, 0., 1.); gl_FragColor = vec4(mix(vec3(1.), s, m), 1.); }`, { s: { value: new V3(...s) }, w: { value: o.wolk ?? .5 }, r: { value: o.rand ?? .55 }, z: { value: z } }, THREE.DstColorFactor, THREE.ZeroFactor, 2);
  const vl = (o.vlekken ?? []).slice(0, 6); while (vl.length < 6) vl.push([0, 0, 1, 0]);
  zet(`uniform vec3 k; uniform vec4 v[6]; uniform float st, z; void main(){ float a = 0.; for (int i = 0; i < 6; i++) { float d = length((p - v[i].xy) * vec2(1., 1.45)) / v[i].z; a += v[i].w * pow(max(0., 1. - d), 1.7); } vec2 q = p - vec2(-420., -520.); float hoek = atan(q.y, q.x), af = length(q); float s = smoothstep(.5, .85, n(vec2(hoek * 26. + z, 1.))) * (.6 + .4 * n(vec2(hoek * 70., 4.))); s *= smoothstep(1350., 560., af) * st; gl_FragColor = vec4(k * (a + s), 0.); }`, { k: { value: new V3(...(o.warm ?? [1, .8, .45])) }, v: { value: vl.map(q => new THREE.Vector4(...q)) }, st: { value: o.stralen ?? 0 }, z: { value: z } }, THREE.OneFactor, THREE.OneFactor, 6);
}
/** nevel(k, n, o): lage banken mist boven de grond. o: { kleur, sterkte, waar(x, y), maat } */
export function nevel(k, n, o = {}) {
  const r = rng(k.d.zaad + 91), geo = new THREE.PlaneGeometry(1, 1), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { c: { value: C(o.kleur ?? 0xf3f0ff) }, s: { value: o.sterkte ?? .3 } }, vertexShader: 'varying vec2 u; varying vec2 w; void main(){ u = uv * 2. - 1.; vec4 q = modelMatrix * vec4(position, 1.); w = q.xy; gl_Position = projectionMatrix * viewMatrix * q; }',
    fragmentShader: 'uniform vec3 c; uniform float s; varying vec2 u, w; float h(vec2 q){ return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 q){ vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1.)), f.x), f.y); } void main(){ float a = smoothstep(1., .1, length(u)); a *= .55 + .7 * n(w * vec2(.5, 1.4)) * n(w * vec2(1.3, 3.)) ; gl_FragColor = vec4(c * a * s, a * s * .62); }' });
  let i = 0, p = 0; while (i < n && p++ < n * 12) { const x = KADER.x0 + r() * KADER.b, y = KADER.y0 + r() * KADER.h; if (o.waar && r() > o.waar(x, y)) continue; i++; const q = new THREE.Mesh(geo, m), b = mix(...(o.maat ?? [9, 20]), r()); q.scale.set(b, b * (.16 + .1 * r()), 1); q.position.copy(k.punt(x, y, 10)); q.userData.bord = true; q.layers.set(FX); q.renderOrder = 4; k.scene.add(q); }
}

/* ---------- bomen ---------- */
/** kruin(lobben, o): een volle, zachte bladerkroon: bobbelige bollen met een vacht van grotere blaadjes. lobben = [[x, y, z, rx, ry?, rz?], ...]
    o: { kleuren: [schaduw, midden, licht, top], zaad, blad (lengte), n (blaadjes per lob), bult } */
export function kruin(lobben, o = {}) {
  const ks = (o.kleuren ?? [0x2f6b33, 0x4a8f3a, 0x76b945, 0xa9d95e]).map(C), r = rng(o.zaad ?? 1), f = ruis((o.zaad ?? 1) + 5), L = o.blad ?? .26, pos = [], nor = [], col = [], k = new THREE.Color(), v = new V3(), N = new V3(), X = new V3(), Y = new V3(), P = new V3();
  const lob = lobben.map(q => [q[0], q[1], q[2], q[3], q[4] ?? q[3] * .88, q[5] ?? q[3]]); let y0 = 1e9, y1 = -1e9; for (const q of lob) { y0 = Math.min(y0, q[1] - q[4]); y1 = Math.max(y1, q[1] + q[4]); }
  const verfje = u => { u = klem(u, 0, .999) * (ks.length - 1); const z = Math.floor(u); return k.copy(ks[z]).lerp(ks[z + 1], u - z); };
  for (const [cx, cy, cz, rx, ry, rz] of lob) {
    const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; const D = [], cl = [];
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const b = f.fbm(v.x * 2.6 + cx * 3 + 20, v.y * 2.6 + v.z * 2.1 + cz * 3 + 20, 2), s = 1 + (b - .5) * (o.bult ?? .42); D.push([cx + v.x * rx * s, cy + v.y * ry * s, cz + v.z * rz * s]); const hh = (cy + v.y * ry - y0) / (y1 - y0); verfje(.02 + hh * .62 + v.y * .16 + (b - .5) * .55); cl.push([k.r, k.g, k.b]); N.set(v.x / rx, v.y / ry + .12, v.z / rz).normalize(); nor.push(N.x, N.y, N.z); }
    for (let i = 0; i < p.count; i++) { pos.push(...D[i]); col.push(...cl[i]); }
    const n = Math.round((o.n ?? 46) * Math.pow(rx * ry, .8) * 1.6);
    for (let i = 0; i < n; i++) {
      const y = 1 - (i + .5) / n * 1.7, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + r() * .8; N.set(Math.cos(a) * q, y, Math.sin(a) * q); const b = f.fbm(N.x * 2.6 + cx * 3 + 20, N.y * 2.6 + N.z * 2.1 + cz * 3 + 20, 2), s = 1 + (b - .5) * (o.bult ?? .42); P.set(cx + N.x * rx * s, cy + N.y * ry * s, cz + N.z * rz * s);
      if (lob.some(w => w[0] !== cx && ((P.x - w[0]) / w[3]) ** 2 + ((P.y - w[1]) / w[4]) ** 2 + ((P.z - w[2]) / w[5]) ** 2 < .85)) continue;
      N.set(N.x / rx, N.y / ry, N.z / rz).normalize(); Y.set((r() - .5) * 1.4, -1, (r() - .5) * 1.4); Y.addScaledVector(N, -Y.dot(N) + .5).normalize(); X.crossVectors(Y, N).normalize(); const l = L * (.75 + .6 * r()), w = l * .33;
      verfje(.1 + (P.y - y0) / (y1 - y0) * .62 + N.y * .16 + (b - .5) * .4 + (r() - .4) * .24); const A = [P.x - Y.x * l * .5, P.y - Y.y * l * .5, P.z - Y.z * l * .5], T = [P.x + Y.x * l * .55, P.y + Y.y * l * .55, P.z + Y.z * l * .55], li = [P.x - X.x * w + N.x * .03, P.y - X.y * w + N.y * .03, P.z - X.z * w + N.z * .03], re = [P.x + X.x * w + N.x * .03, P.y + X.y * w + N.y * .03, P.z + X.z * w + N.z * .03];
      for (const t of [[A, li, T], [A, T, re]]) for (const u of t) { pos.push(...u); nor.push(N.x, N.y + .12, N.z); const z = u === T ? 1.07 : .96; col.push(k.r * z, k.g * z, k.b * z); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Mesh(g, kleurmat(.86, { dubbel: true })); m.castShadow = m.receiveShadow = true; const u = new THREE.Group(); u.add(m); return u;
}
/** boom({ soort, zaad, kleuren, stam, maat }): eik, linde, populier, cipres, berk, bloesem, parasol, wilg, struik */
export function boom(o = {}) {
  const r = rng((o.zaad ?? 1) * 31 + 7), g = new THREE.Group(), s = o.soort ?? 'eik', w = [], j = (a, b) => a + (b - a) * r(), z = o.zaad ?? 1, krans = (n, R, y, a, b, plat = .85) => { const a0 = r() * TAU; for (let i = 0; i < n; i++) { const h = a0 + i / n * TAU + j(-.25, .25), q = j(a, b); w.push([Math.cos(h) * R, y + j(-.12, .12), Math.sin(h) * R, q, q * plat, q]); } };
  let stam = null;
  if (s === 'eik') { stam = stamvorm(1.5, .24, .16, { kleur: o.stam ?? 0x7a5636, zaad: z, buig: .1 }); krans(5, .8, 1.5, .62, .8); krans(4, .45, 2.05, .62, .76); w.push([0, 2.45, 0, .66]); }
  else if (s === 'linde') { stam = stamvorm(1.3, .17, .11, { kleur: o.stam ?? 0x7a5636, zaad: z, buig: .06 }); krans(4, .48, 1.35, .55, .66); krans(3, .34, 1.95, .5, .62); w.push([0, 2.5, 0, .5, .56]); }
  else if (s === 'populier') { stam = stamvorm(1, .13, .08, { kleur: o.stam ?? 0x8a7355, zaad: z, buig: 0 }); for (let i = 0; i < 6; i++) { const u = i / 5; w.push([j(-.06, .06), .85 + u * 2.9, j(-.06, .06), .46 * Math.sin(.65 + u * 2.15) + .07, .52]); } }
  else if (s === 'cipres') { stam = stamvorm(.6, .1, .07, { kleur: o.stam ?? 0x6a4c34, zaad: z, buig: 0 }); for (let i = 0; i < 6; i++) { const u = i / 5; w.push([0, .55 + u * 2.7, 0, .36 * Math.pow(1 - u * .86, .7) + .02, .5 - u * .1]); } }
  else if (s === 'berk') { stam = stamvorm(1.9, .11, .06, { kleur: o.stam ?? 0xf0ece2, kleur2: 0xb9b2a8, zaad: z, buig: .1 }); krans(3, .42, 1.6, .42, .52); krans(3, .3, 2.15, .36, .46); w.push([0, 2.65, 0, .36, .42]); }
  else if (s === 'bloesem') { stam = stamvorm(1.1, .17, .1, { kleur: o.stam ?? 0x5e4034, zaad: z, buig: .22 }); krans(5, .68, 1.32, .5, .64, .8); krans(3, .32, 1.8, .5, .6, .8); }
  else if (s === 'parasol') { stam = stamvorm(2.3, .15, .1, { kleur: o.stam ?? 0x9a6440, zaad: z, buig: .16 }); const [tx, , tz] = stam.userData.top; krans(6, .82, 2.42, .52, .64, .5); krans(3, .34, 2.62, .56, .64, .55); for (const q of w) { q[0] += tx; q[2] += tz; } }
  else if (s === 'wilg') { stam = stamvorm(1.7, .27, .17, { kleur: o.stam ?? 0x7d6446, zaad: z, buig: .12 }); krans(5, .75, 2.0, .6, .72, .8); w.push([0, 2.4, 0, .8, .6]); const p = [], c = [], n = [], ks = (o.kleuren ?? [0x55812f, 0x86b045, 0xb5d663, 0xd9ec8c]).map(C); for (let i = 0; i < 230; i++) { const a = r() * TAU, R = j(.9, 1.42), y = j(1.75, 2.35), l = j(.8, 1.75) * (R / 1.4), x = Math.cos(a) * R, zz = Math.sin(a) * R, dx = -Math.sin(a) * .045, dz = Math.cos(a) * .045; for (let q = 0; q < 6; q++) { const A = y - l * q / 6, B = y - l * (q + 1.25) / 6, uit = (1 + .1 * q / 6); const v = [[x * uit - dx, A, zz * uit - dz], [x * uit + dx, A, zz * uit + dz], [x * uit * 1.02 + (r() - .5) * .08, B, zz * uit * 1.02]]; const t = ks[1 + Math.floor(r() * 2.99)]; for (const e of v) { p.push(...e); n.push(Math.cos(a) * .7, .55, Math.sin(a) * .7); const d = .72 + .32 * (1 - q / 6) + .1 * r(); c.push(t.r * d, t.g * d, t.b * d); } } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(q, kleurmat(.86, { dubbel: true })); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  else if (s === 'struik') { krans(4, .3, .26, .28, .38); w.push([0, .45, 0, .36]); }
  else if (s === 'haag') { for (let i = -2; i <= 2; i++) w.push([i * .34, .32 + j(-.03, .05), j(-.05, .05), .28, .36, .3]); }
  if (stam) g.add(stam); g.add(kruin(w, { ...o, n: o.n ?? 40 })); if (o.vrucht) { const l = []; for (let i = 0; i < 26; i++) { const q = w[Math.floor(r() * w.length)], a = r() * TAU, y = j(-.7, .5), t = Math.sqrt(1 - y * y), e = new THREE.SphereGeometry(.075, 6, 5); e.translate(q[0] + Math.cos(a) * t * q[3] * 1.04, q[1] + y * (q[4] ?? q[3]) * 1.04, q[2] + Math.sin(a) * t * q[3] * 1.04); verf(e, C(o.vrucht)); l.push(e.toNonIndexed()); } const m = new THREE.Mesh(mergeGeometries(l), kleurmat(.6)); m.castShadow = true; g.add(m); }
  return g;
}
/** knotwilg: dikke knoestige stam met een pruik van rechte takken (langs sloten) */
export function knotwilg(o = {}) { const r = rng((o.zaad ?? 1) * 17), g = groep({}, stamvorm(1.05, .27, .24, { kleur: 0x8a7252, zaad: o.zaad, buig: .1, wortels: 6 })), l = []; for (let i = 0; i < 6; i++) { const a = i * 1.05; l.push([Math.cos(a) * .2, 1.12 + r() * .1, Math.sin(a) * .2, .2]); } g.add(kruin(l, { kleuren: [0x5a4a34, 0x7a6848, 0x94835e, 0xa9976e], n: 0, zaad: o.zaad })); const ks = o.kleuren ?? [0x5d8b35, 0x93bd4c, 0xc4e07a], p = [], c = [], n = []; for (let i = 0; i < 95; i++) { const a = r() * TAU, d = Math.sqrt(r()), L = .75 + .5 * r(), x = Math.cos(a) * d, z = Math.sin(a) * d; for (let q = 1; q < 9; q++) { const u = q / 8, px = x * (.2 + u * .75), py = 1.1 + L * u * (1 - .28 * d * u), pz = z * (.2 + u * .75), s = .1 + .03 * r(), b = r() * TAU, e = C(ks[Math.min(2, Math.floor(u * 1.6 + r() * 1.2))]); for (const v of [[px, py - s, pz], [px + Math.cos(b) * s, py + s * .6, pz + Math.sin(b) * s], [px - Math.cos(b) * s * .4, py + s * 1.2, pz - Math.sin(b) * s * .4]]) { p.push(...v); n.push(x * .7, .75, z * .7); c.push(e.r, e.g, e.b); } } } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const m = new THREE.Mesh(q, kleurmat(.86, { dubbel: true })); m.castShadow = m.receiveShadow = true; g.add(m); return g; }

/* ---------- laag groen ---------- */
/** losse driehoekjes met kleur en normaal: snelle bouwer voor bloemen, halmen en riet */
export class Blaadjes { constructor() { this.p = []; this.n = []; this.c = []; } drie(a, b, c, n, k, f = [1, 1, 1]) { [a, b, c].forEach((v, i) => { this.p.push(...v); this.n.push(...n); this.c.push(k.r * f[i], k.g * f[i], k.b * f[i]); }); } spriet(x, z, h, dx, dz, w, k0, k1) { const l = Math.hypot(dx, dz) || 1, px = -dz / l * w, pz = dx / l * w, n = [dx * .3, 1, dz * .3 + .25], m = k0.clone().lerp(k1, .55); const v = [[x - px, 0, z - pz], [x + px, 0, z + pz], [x + dx * .35 + px * .8, h * .62, z + dz * .35 + pz * .8], [x + dx * .35 - px * .8, h * .62, z + dz * .35 - pz * .8], [x + dx, h, z + dz]], c = [k0, k0, m, m, k1]; for (const t of [[0, 1, 2], [0, 2, 3], [3, 2, 4]]) for (const i of t) { this.p.push(...v[i]); this.n.push(...n); this.c.push(c[i].r, c[i].g, c[i].b); } } mesh(schaduw = true) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); const m = new THREE.Mesh(q, kleurmat(.88, { dubbel: true })); m.castShadow = schaduw; m.receiveShadow = true; const g = new THREE.Group(); g.add(m); return g; } }
/** grasbos: volle pol met gebogen halmen */
export function grasbos(o = {}) { const r = rng((o.zaad ?? 1) * 13 + 3), b = new Blaadjes(), [a0, a1] = (o.kleuren ?? [0x467f2e, 0x8fc64f]).map(C), R = o.breed ?? .3, h = o.h ?? .42; for (let i = 0; i < (o.n ?? 26); i++) { const a = r() * TAU, d = Math.sqrt(r()) * R, l = h * (.55 + .6 * r()) * (1.15 - d / R * .4), u = .1 + .5 * d / R; b.spriet(Math.cos(a) * d, Math.sin(a) * d, l, Math.cos(a) * l * u, Math.sin(a) * l * u, .032 * (o.dik ?? 1), a0, a1.clone().multiplyScalar(.85 + .3 * r())); } return b.mesh(o.schaduw ?? false); }
/** bloemen: een plukje open bloemen op steeltjes. vorm: 'open' (margriet, klaproos), 'tulp', 'aar' (lavendel, lupine), 'zon' (zonnebloem) */
export function bloemen(o = {}) {
  const r = rng((o.zaad ?? 1) * 29 + 1), b = new Blaadjes(), ks = (o.kleuren ?? [0xffffff]).map(C), groen = C(o.groen ?? 0x4f8a35), gl = C(o.groenL ?? 0x7fb548), hart = C(o.hart ?? 0xffcf3a), h0 = o.h ?? .34, R = o.r ?? .1, sp = o.spreid ?? .32, v = o.vorm ?? 'open';
  for (let i = 0; i < (o.n ?? 8); i++) {
    const a = i * 2.4 + r(), d = Math.sqrt((i + .4) / (o.n ?? 8)) * sp, x = Math.cos(a) * d, z = Math.sin(a) * d, h = h0 * (.75 + .5 * r()), k = ks[Math.floor(r() * ks.length)].clone().multiplyScalar(.92 + .14 * r()), dx = (r() - .5) * .1, dz = (r() - .5) * .1; b.spriet(x, z, h, dx, dz, .018, groen, gl); if (o.blad !== 0) for (let j = 0; j < (o.blad ?? 2); j++) { const q = r() * TAU; b.spriet(x, z, h * (.45 + .3 * r()), Math.cos(q) * .13, Math.sin(q) * .13, .03, groen, gl); }
    const cx = x + dx, cz = z + dz;
    if (v === 'open' || v === 'zon') { const n = v === 'zon' ? 9 : 5, kx = (r() - .5) * .5, kz = .45 + (r() - .5) * .4, N = new V3(kx, 1, kz).normalize(), U = new V3(1, 0, 0).addScaledVector(N, -N.x).normalize(), Q = new V3().crossVectors(N, U), P = (e, q, u = 0) => [cx + (U.x * Math.cos(q) + Q.x * Math.sin(q)) * e + N.x * u, h + (U.y * Math.cos(q) + Q.y * Math.sin(q)) * e + N.y * u, cz + (U.z * Math.cos(q) + Q.z * Math.sin(q)) * e + N.z * u], nn = [N.x * .6, .9, N.z * .6]; for (let j = 0; j < n; j++) { const q = j / n * TAU, w = PI / n * .92; b.drie(P(0, 0), P(R * .85, q - w, .02), P(R * 1.12, q, .035), nn, k, [.8, 1, 1.05]); b.drie(P(0, 0), P(R * 1.12, q, .035), P(R * .85, q + w, .02), nn, k, [.8, 1.05, .93]); } const hr = R * (v === 'zon' ? .46 : .3); for (let j = 0; j < 6; j++) b.drie(P(0, 0, .06), P(hr, j / 6 * TAU, .04), P(hr, (j + 1) / 6 * TAU, .04), nn, hart, [1.15, .9, .9]); }
    else if (v === 'tulp') { for (let j = 0; j < 6; j++) { const q = j / 6 * TAU, w = PI / 5, l = h + R * 1.9; b.drie([cx + Math.cos(q - w) * R * .75, h + R * .5, cz + Math.sin(q - w) * R * .75], [cx + Math.cos(q + w) * R * .75, h + R * .5, cz + Math.sin(q + w) * R * .75], [cx + Math.cos(q) * R * .62, l, cz + Math.sin(q) * R * .62], [Math.cos(q) * .7, .6, Math.sin(q) * .7], k, [.86, .86, 1.12]); b.drie([cx, h, cz], [cx + Math.cos(q + w) * R * .8, h + R * .55, cz + Math.sin(q + w) * R * .8], [cx + Math.cos(q - w) * R * .8, h + R * .55, cz + Math.sin(q - w) * R * .8], [Math.cos(q) * .8, .2, Math.sin(q) * .8], k, [.7, .86, .86]); } }
    else if (v === 'aar') { const l = o.aar ?? h * .55; for (let j = 0; j < 7; j++) { const u = j / 7, y = h - l * .1 + l * u, s = R * (1 - u * .62) * (.8 + .4 * r()), q = r() * TAU, kk = k.clone().multiplyScalar(.82 + .3 * u); for (let e = 0; e < 3; e++) { const w = q + e * TAU / 3; b.drie([cx + Math.cos(w) * s, y, cz + Math.sin(w) * s], [cx + Math.cos(w + 2.1) * s * .5, y + s * .3, cz + Math.sin(w + 2.1) * s * .5], [cx, y + s * 1.7, cz], [Math.cos(w) * .5, .8, Math.sin(w) * .5], kk); } } }
  } return b.mesh(o.schaduw ?? false);
}
/** graanpol: staand graan met zware aren */
export function graanpol(o = {}) { const r = rng((o.zaad ?? 1) * 7), b = new Blaadjes(), k0 = C(o.kleuren?.[0] ?? 0xb98a35), k1 = C(o.kleuren?.[1] ?? 0xf0cb66), kt = C(o.kleuren?.[2] ?? 0xffe596); for (let i = 0; i < (o.n ?? 16); i++) { const x = (r() - .5) * .62, z = (r() - .5) * .5, h = (o.h ?? .55) * (.85 + .3 * r()), dx = .06 + r() * .08, dz = (r() - .5) * .08; b.spriet(x, z, h, dx, dz, .02, k0, k1); for (let j = 0; j < 3; j++) { const y = h + j * .055, q = r() * TAU, s = .05; b.drie([x + dx + Math.cos(q) * s, y - .02, z + dz + Math.sin(q) * s], [x + dx - Math.cos(q) * s, y, z + dz - Math.sin(q) * s], [x + dx + j * .02, y + .1, z + dz], [.1, 1, .3], kt, [.85, .95, 1.1]); } } return b.mesh(false); }
/** riet met pluimen of lisdodden */
export function riet(o = {}) { const r = rng((o.zaad ?? 1) * 11), b = new Blaadjes(), k0 = C(o.kleuren?.[0] ?? 0x4d7a35), k1 = C(o.kleuren?.[1] ?? 0xa9c65a), s = C(0x7a4a26), h = o.h ?? 1; for (let i = 0; i < 17; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .32, l = h * (.6 + .55 * r()), x = Math.cos(a) * d, z = Math.sin(a) * d, dx = Math.cos(a) * .22 * l * r() + .05, dz = Math.sin(a) * .2 * l * r(); b.spriet(x, z, l, dx, dz, .034, k0, k1); if (i % 4 === 0) for (let j = 0; j < 4; j++) { const q = j * PI / 2; b.drie([x + dx * .8 + Math.cos(q) * .045, l * .78, z + dz * .8 + Math.sin(q) * .045], [x + dx * .8 + Math.cos(q + PI / 2) * .045, l * .78, z + dz * .8 + Math.sin(q + PI / 2) * .045], [x + dx * .9, l * 1.08, z + dz * .9], [Math.cos(q), .4, Math.sin(q)], s, [.9, 1, 1.25]); } } return b.mesh(true); }
/** lelies: drijvende bladeren met hier en daar een bloem (dy: op het wateroppervlak zetten) */
export function lelies(o = {}) { const r = rng((o.zaad ?? 1) * 19), b = new Blaadjes(), g = [0x4d9a45, 0x6cb84e, 0x3f8a48].map(C), w = C(o.kleur ?? 0xffd9ec); for (let i = 0; i < 5; i++) { const x = (r() - .5) * 1.1, z = (r() - .5) * 1.1, R = .16 + .12 * r(), a0 = r() * TAU, k = g[i % 3]; for (let j = 0; j < 9; j++) { const q = a0 + j / 9 * (TAU - .5), e = a0 + (j + 1) / 9 * (TAU - .5); b.drie([x, .03, z], [x + Math.cos(q) * R, .045, z + Math.sin(q) * R], [x + Math.cos(e) * R, .045, z + Math.sin(e) * R], [0, 1, .1], k, [.82, 1.05, 1.05]); } if (i % 2 === 0) for (let e = 0; e < 2; e++) for (let j = 0; j < 7; j++) { const q = j / 7 * TAU + e * .4, s = .13 - e * .035; b.drie([x + Math.cos(q - .35) * .04, .06, z + Math.sin(q - .35) * .04], [x + Math.cos(q + .35) * .04, .06, z + Math.sin(q + .35) * .04], [x + Math.cos(q) * s, .13 + e * .06, z + Math.sin(q) * s], [0, 1, .2], w, [.8, .8, 1.08]); } } return b.mesh(false); }

/* ---------- lijnen in het land ---------- */
/** looplijn(k, punten, stap): punten met vaste stap langs een lijn -> [[x, y, hoek], ...] */
export function looplijn(pts, stap) { const uit = []; let rest = 0; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay), h = Math.atan2((by - ay) / SIN, bx - ax); let s = rest; for (; s < l; s += stap) uit.push([mix(ax, bx, s / l), mix(ay, by, s / l), h]); rest = s - l; } return uit; }
/** hekwerk(k, pts, o): houten hek langs een lijn, volgt de grond. Slaat over waar het een pad, plek of water raakt. */
export function hekwerk(k, pts, o = {}) { const h = tinten(o.kleur ?? 0xa87c4c, 4, .14), g = new THREE.Group(), l = looplijn(pts, o.stap ?? 17); let v = null; l.forEach(([x, y], i) => { if (k.pad(x, y) < 31 || k.padDicht(x, y) < 28 || k.plek(x, y) < 36 || k.nat(x, y) < 8 || !o.los && !zicht(k, x, y, 4, 12)) { v = null; return; } const p = k.punt(x, y), t = p.clone(); t.y += .68; p.y -= .1; g.add(balk(p, t, .13, .13, h[i % 4])); if (v) for (const u of [.32, .56]) { const a = v.clone(), b = p.clone(); a.y += .1 + u + .03 * Math.sin(i * 3); b.y += .1 + u; g.add(balk(a, b, .06, .11, h[(i + 1) % 4])); } v = p; k.bezetten(x, y, 7); }); if (g.children.length) k.scene.add(samen(g)); }
/** stapelmuur(k, pts, o): muurtje van gestapelde veldstenen langs een lijn */
export function stapelmuur(k, pts, o = {}) { const s = varianten(6, z => kei({ r: .22, plat: .75, zaad: z + 200, fijn: 1, kleuren: o.kleuren ?? [0x9a9284, 0xe0d8c6], mos: z % 3 ? undefined : o.mos, diep: .6 })), a = [], b = [], r = rng(8 + pts.length); for (const [x, y] of looplijn(pts, 6)) { if (k.pad(x, y) < 31 || k.padDicht(x, y) < 28 || k.plek(x, y) < 36 || k.nat(x, y) < 8 || !zicht(k, x, y, 4, 9)) continue; a.push([x + (r() - .5) * 2, y - 1.5, 1 + r() * .35, Math.floor(r() * 6)], [x + (r() - .5) * 2, y + 1.8, 1 + r() * .35, Math.floor(r() * 6)]); b.push([x + 3, y, .95 + r() * .35, Math.floor(r() * 6)]); k.bezetten(x, y, 6); } k.instanties(s, a); k.instanties(s, b, { dy: 5.2 }); }

/* ---------- stenen brug ---------- */
export function steenbrug(k, b, o = {}) {
  const s = tinten(o.muur ?? 0xb8ac98, 6, .1), d = tinten(o.dek ?? 0xd8c8a4, 5, .08), g = new THREE.Group(), q = b.pad.pts, P = []; for (let i = b.i0; i <= b.i1; i++) P.push(q[i]); let vol = 0; for (let i = 1; i < P.length; i++) vol += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  const lees = a => { let e0 = 0; for (let i = 1; i < P.length; i++) { const e = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (e0 + e >= a || i === P.length - 1) { const u = klem((a - e0) / (e || 1), 0, 1); return [mix(P[i - 1][0], P[i][0], u), mix(P[i - 1][1], P[i][1], u), Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; } e0 += e; } }, boog = a => Math.sin(klem(a / vol, 0, 1) * PI) * 3.4, r = rng(4), v = (a, z, u) => { const [x, y, h] = lees(a); return [new V3((x - Math.sin(h) * z) / E, (u + boog(a)) / E / COS, (y + Math.cos(h) * z) / E / SIN), Math.atan2(Math.sin(h) / SIN, Math.cos(h))]; };
  const zet = (B, H_, D, m, a, z, u) => { const [p, h] = v(a, z, u), x = blok(B, H_, D, m, {}); x.position.copy(p); x.rotation.y = -h; g.add(x); return x; };
  const dw = Math.abs(Math.cos(lees(vol / 2)[2])), uitz = 46 / 5 / 20 / mix(SIN, 1, 1 - dw);
  for (let a = 2, i = 0; a < vol; a += 7.4, i++) for (let z = -2; z <= 2; z++) zet(.36, .2, uitz * 1.0, d[(i * 3 + z * 7 + 70) % 5], a + (z % 2 ? 1.6 : 0), z * 9.2, 1.1 + r() * .5);
  for (const z of [-1, 1]) { for (let a = 0, i = 0; a <= vol; a += 8, i++) { zet(.42, .34, .34, s[(i * 5) % 6], a, z * 25, 4.6); zet(.46, .13, .42, s[(i * 5 + 2) % 6], a + 1, z * 25, 8.6); } for (const a of [0, vol]) { zet(.56, 1.0, .56, s[1], a, z * 25.5, 7); zet(.68, .16, .68, s[4], a, z * 25.5, 15.5); const [p] = v(a, z * 25.5, 17.5), c = bol(.17, s[2]); c.position.copy(p); g.add(c); }
    if (z > 0 && dw > .5) for (let a = 5, i = 0; a < vol - 3; a += 7.5, i++) { const u = klem((a / vol - .5) / .38, -1, 1), top = -1.5 - 12 * (1 - Math.sqrt(Math.max(0, 1 - u * u))); for (let y = 1; y > -12; y -= 5) if (y > top - 12 * 0 && (Math.abs(u) > .98 || y > -2)) zet(.37, .25, .3, s[(i * 3 + Math.round(y + 20)) % 6], a, z * 25, y); } }
  k.scene.add(samen(g)); if (o.lamp) for (const a of [0, vol]) for (const z of [-1, 1]) { const [x, y, h] = lees(a); k.licht(x - Math.sin(h) * 25 * z, y + Math.cos(h) * 25 * z, 20, o.lamp, 1.8, .55); }
}
/** bouwplek: een rond fundament van bleke tegels met een opsluitband; licht en rustig, zodat de speler ze meteen ziet */
export function fundamenten(k, o = {}) {
  const maak = z => { const g = new THREE.Group(), r = rng(z * 5), s = tinten(o.rand ?? 0xcfc6b2, 6, .1), t = tinten(o.tegel ?? 0xe6dcc4, 6, .06); g.add(cilinder(1.3, 1.36, .1, stof(o.voeg ?? 0xb59f78), { pos: [0, .04, 0], zijden: 40 })); const n = 17; for (let i = 0; i < n; i++) { const a = (i + r() * .2) / n * TAU; g.add(blok(TAU * 1.36 / n * .94, .2 + .05 * r(), .27, s[Math.floor(r() * 6)], { pos: [Math.sin(a) * 1.35, .09, Math.cos(a) * 1.35], rot: [0, a, 0] })); } for (const [R, m] of [[1.0, 11], [.62, 7]]) for (let i = 0; i < m; i++) { const a = (i + .3 * z + r() * .15) / m * TAU; if (r() < .1) continue; g.add(blok(TAU * R / m * .9, .08, .35, t[Math.floor(r() * 6)], { pos: [Math.sin(a) * R, .085, Math.cos(a) * R], rot: [0, a, 0] })); } g.add(cilinder(.38, .4, .07, t[2], { pos: [0, .1, 0], zijden: 9 })); return samen(g, { schaduw: true }); };
  const m = [1, 2, 3].map(maak); k.instanties(m, k.plekken.map((p, i) => [p[0], p[1], 1, i % 3, i * 1.7]));
  const gr = varianten(4, z => grasbos({ zaad: z + 60, h: .3, n: 14, breed: .2, kleuren: o.gras })), r = rng(12), l = []; for (const [x, y] of k.plekken) for (let i = 0; i < 9; i++) { const a = r() * TAU; l.push([x + Math.cos(a) * 31.5, y + Math.sin(a) * 31.5 * .54, .7 + .5 * r(), i % 4]); } k.instanties(gr, l);
}
/** opWater(k, model, lijst [x, y, schaal]): zet iets drijvend op het wateroppervlak */
export function opWater(k, model, l, dy = 0) { const Y = -(k.thema.water.peil ?? 5) / E / COS + dy; for (const q of l) { const m = model.clone(); m.position.set(q[0] / E, Y, q[1] / E / SIN); m.rotation.y = q[4] ?? q[0]; m.scale.setScalar(q[2] ?? 1); k.scene.add(m); } }
/** pompoen met rank en blad */
export function pompoen(o = {}) { const r = rng((o.zaad ?? 1) * 9), g = new THREE.Group(), n = 1 + (o.zaad ?? 1) % 2; for (let i = 0; i < n; i++) { const R = .3 - i * .09, x = i * .42, k = [0xf08a24, 0xe56f1c, 0xf7a63a][(o.zaad + i) % 3]; for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; { const q = new THREE.Mesh(new THREE.SphereGeometry(R * .55, 8, 6), stof(k)); q.castShadow = q.receiveShadow = true; q.position.set(x + Math.cos(a) * R * .55, R * .62, Math.sin(a) * R * .55); q.scale.set(.8, 1.05, .8); g.add(q); }; } g.add(stok([x, R, 0], [x + .06, R * 1.65, .03], .04, stof(0x6a7a34))); } const b = new Blaadjes(), k0 = C(0x4a7a2c), k1 = C(0x86a844); for (let i = 0; i < 16; i++) { const a = r() * TAU, d = .3 + r() * .4; b.spriet(Math.cos(a) * d, Math.sin(a) * d, .22, Math.cos(a) * .25, Math.sin(a) * .25, .1, k0, k1); } g.add(b.mesh(true)); return g; }
/** rotswand(o, x, h, n, kl): kleur van een steile wand: gestapelde brokken met een lichte bovenrand en donkere naden. kl = [donker, midden, licht] (rgb) */
const hs = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export function rotswand(o, x, h, n, kl, maat = [15, 9]) {
  const u = x / maat[0] + n * 1.2, v = h / maat[1] + n * 1.5, iu = Math.floor(u), iv = Math.floor(v); let a = 9, b = 9, q = 0, vy = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const cu = iu + i, cv = iv + j, dx = cu + .2 + .6 * hs(cu, cv) - u, dy = cv + .2 + .6 * hs(cu + 9, cv + 5) - v, d = Math.max(Math.abs(dx) * .9 + Math.abs(dy) * .35, Math.abs(dy) * 1.05); if (d < a) { b = a; a = d; q = hs(cu + 3, cv + 17); vy = -dy; } else if (d < b) b = d; }
  const t = .25 + q * .45 + klem(vy, -.5, .5) * .8; m3(o, kl[0], kl[1], klem(t * 2, 0, 1)); m3(o, o, kl[2], klem(t * 2 - 1, 0, 1)); const naad = 1 - zacht(.03, .16, b - a); for (let i = 0; i < 3; i++) o[i] *= 1 - naad * [.42, .4, .3][i]; return o;
}

/** padscherp(g, k, ps): schildert het pad nog eens op volle fijnheid, met een scherpe gerafelde graskant, een schaduwrandje en fijn grind. Aanroepen in schilder(). */
export function padscherp(g, k, ps, o = {}) {
  const c = g.canvas, Q = 2.4, X0 = KADER.x0 - 30, Y0 = KADER.y0 - 40, im = g.getImageData(0, 0, c.width, c.height), D = im.data, B = 8, v = [0, 0, 0], r = rng(3), half = o.half ?? 22.5;
  for (let bj = 0; bj < c.height; bj += B) for (let bi = 0; bi < c.width; bi += B) {
    if (k.pad(X0 + (bi + 4) / Q, Y0 + (bj + 4) / Q) > half + 9) continue;
    for (let j = bj; j < Math.min(c.height, bj + B); j++) for (let i = bi; i < Math.min(c.width, bi + B); i++) {
      const x = X0 + i / Q, y = Y0 + j / Q, p0 = k.pad(x, y); if (p0 > half + 6) continue; const f = k.ruis(x / 2.3, y / 1.7) * .6 + k.ruis(x / 6 + 9, y / 4.4) * .4, n = k.ruis.fbm(x / 34, y / 24 + 5, 2), p = p0 + (f - .5) * 6.5 + (n - .5) * 5, a = 1 - zacht(half - .35, half + .35, p); if (a <= 0) continue;
      m3(v, ps.midden, ps.licht, (1 - zacht(6, 19, p)) * (.55 + .7 * (n - .2))); const pm = p0 > 14 ? p0 : (k.pad(x + 3.4, y) + k.pad(x - 3.4, y) + k.pad(x, y + 3) + k.pad(x, y - 3) + p0) / 5, spoor = 1 - zacht(1, 4, Math.abs(pm - 9.6 - (n - .5) * 3)); m3(v, v, ps.donker, spoor * (.18 + .3 * f)); m3(v, v, ps.donker, zacht(half - 4.2, half - .3, p) * .75); const kor = 1 + (r() - .5) * .09 + (f - .5) * .1; const q = (j * c.width + i) * 4; for (let z = 0; z < 3; z++) D[q + z] = mix(D[q + z], v[z] * kor, a);
    }
  }
  g.putImageData(im, 0, 0);
}

/** reiskaart(d): laat de weg van een reiskaart (nr boven 800) rustig en waterpas doorlopen tot voorbij de rand van de plaat, zodat platen naast elkaar aansluiten */
export function reiskaart(d) { if (d.doorgetrokken) return; d.doorgetrokken = true; for (const p of d.paden) { const q = p.pts, n = q.length, L = q[0], M = q[3], R_ = q[n - 1], S_ = q[n - 4], sl = (L[1] - M[1]) / Math.max(1, Math.abs(L[0] - M[0])), sr = (R_[1] - S_[1]) / Math.max(1, Math.abs(R_[0] - S_[0])); if (L[0] > -25 || R_[0] < 985) continue; for (let a = 8; a <= 120; a += 8) { const e = a * Math.exp(-a / 16); q.unshift([L[0] - a, L[1] + sl * e]); q.push([R_[0] + a, R_[1] + sr * e]); } } }

/** waterrand(k): de waterspiegel ligt iets lager dan de grond, waardoor bovenaan de plaat een strook bodem te zien was; verleng hem voorbij de bovenrand */
export function waterrand(k) { const m = k.waterVlak; if (!m) return; const p = m.geometry.attributes.position, u = m.geometry.attributes.uv, extra = 16 / E / SIN, h = m.geometry.parameters.height; for (let i = 0; i < p.count; i++) if (u.getY(i) > .5) { p.setY(i, p.getY(i) + extra); u.setY(i, 1 + extra / h); } p.needsUpdate = u.needsUpdate = true; }

/** deelt(k, p, x, y): loopt dit stuk van een later pad over een pad dat er al is? Dan hoeft de rand niet nog eens */
const deelt = (k, p, x, y) => p.opening != null && k.paden.some(q => q.opening == null && q.pts.some(t => Math.hypot(t[0] - x, t[1] - y) < 15));
/** vast(k): tijdens het aankleden tellen dichte en open paden even zwaar, zodat een kaart met en zonder geopende ingang precies dezelfde bomen, boten en bloemen heeft (het spel legt alleen een lap over het verschil). Geeft een functie terug die de echte paden herstelt. */
export function vast(k) { const p = k._pad, d = k._dicht, m = new Float32Array(p.length); for (let i = 0; i < m.length; i++) m[i] = Math.min(p[i], d[i]); k._pad = k._dicht = m; return () => { k._pad = p; k._dicht = d; }; }
/** padgras: graspolletjes die over de padrand hangen; pinnen(x, y) = false waar geen gras groeit. Eigen toeval per pad. */
export function padgras(k, modellen, pinnen) { const l = []; k.paden.forEach((p, n) => { if (p.opening != null && !k.isOpen(p.opening)) return; const r = rng(n * 17 + 60); for (let i = 1; i < p.pts.length - 1; i++) for (const z of [-1, 1]) for (let e = 0; e < 2; e++) { const [x, y] = p.pts[i], [a, b] = p.pts[i + 1], q = Math.hypot(a - x, b - y) || 1, w = 23.5 + r() * 4, u = r(), X = x + (a - x) * u - (b - y) / q * w * z, Y = y + (b - y) * u + (a - x) / q * w * z, s = .4 + r() * .45, m = Math.floor(r() * modellen.length), weg = r(), dr = r() * TAU; if (k.pad(X, Y) < 22.5 || k.nat(X, Y) < 8 || k.plek(X, Y) < 30 || deelt(k, p, x, y) || weg < (!pinnen || pinnen(X, Y) ? .32 : .85)) continue; l.push([X, Y, s, m, dr]); } }); k.instanties(modellen, l); }
/** padrand: keitjes langs het pad, met eigen toeval per pad */
export function padrand(k) { const st = varianten(5, z => kei({ r: .15, plat: .7, zaad: z + 20, kleuren: k.thema.steen, fijn: 1, diep: .3 })), l = []; k.paden.forEach((p, n) => { if (p.opening != null && !k.isOpen(p.opening)) return; const r = rng(n * 13 + 31); for (let i = 2; i < p.pts.length - 2; i++) for (const z of [-1, 1]) { const kans = r(), w = 21.5 + r() * 6.5, s = .5 + r() * .9, m = Math.floor(r() * 5), dr = r() * TAU; if (kans > .3) continue; const [x, y] = p.pts[i], [a, b] = p.pts[i + 1], q = Math.hypot(a - x, b - y) || 1, X = x - (b - y) / q * w * z, Y = y + (a - x) / q * w * z; if (k.pad(X, Y) < 20 || k.nat(X, Y) < 6 || deelt(k, p, x, y)) continue; l.push([X, Y, s, m, dr]); } }); k.instanties(st, l); }

/** verfijn(k): de motor stempelt de padafstand alleen op de punten van het pad; waar die ver uit elkaar liggen (tot 18 veldpunten) krijgt het pad schulpjes. Hier vullen we de stukken ertussen in. */
export function verfijn(k) { k._fijn = true; const S = k.S, R = 60; for (const p of k.paden) { const v = p.opening != null && !k.isOpen(p.opening) ? k._dicht : k._pad, q = p.pts; for (let i = 1; i < q.length; i++) { const [ax, ay] = q[i - 1], [bx, by] = q[i], dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy; if (l2 < 9) continue; const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - R - KADER.x0) / S)), i1 = Math.min(k.nx - 1, Math.ceil((Math.max(ax, bx) + R - KADER.x0) / S)), j0 = Math.max(0, Math.floor((Math.min(ay, by) - R - KADER.y0) / S)), j1 = Math.min(k.ny - 1, Math.ceil((Math.max(ay, by) + R - KADER.y0) / S)); for (let j = j0; j <= j1; j++) for (let e = i0; e <= i1; e++) { const x = KADER.x0 + e * S, y = KADER.y0 + j * S, t = klem(((x - ax) * dx + (y - ay) * dy) / l2, 0, 1), a = Math.hypot(x - ax - dx * t, y - ay - dy * t), z = j * k.nx + e; if (a < v[z]) v[z] = a; } } } }
