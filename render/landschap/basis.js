/* Standaardonderdelen die elk thema mag vervangen: plekken, brug, uitgang, opening, padrand. */
import * as THREE from 'three';
import { E, SIN_ as SIN, rng, klem, mix, zacht, TAU } from './kern.js';
import { doos, cilinder, kegel, bol, groep, stof, mat } from '../lib/figuur.js';
import { tinten, blok, rondmuur, ringkantelen, kegeldak, banier, ton, rots as steentje, stok, hout, houtD, houtL } from '../lib/gebouw.js';
import { samen, kei, varianten } from './hulp.js';
const PI = Math.PI;
export const basis = {
  /* bouwplekken: een ring veldkeien om een aangestampt vlak (de grond eronder schildert het thema) */
  plekken(k) {
    const t = k.thema.steen ?? [0x8d8a84, 0xd8d3c8], st = varianten(5, z => kei({ r: .2, plat: .66, zaad: z + 40, kleuren: t, fijn: 2, diep: .3 })), l = [], r = rng(9);
    for (const [x, y] of k.plekken) { const n = 13; for (let i = 0; i < n; i++) { const a = i / n * TAU + .2; l.push([x + Math.cos(a) * 28, y + Math.sin(a) * 28 * .54, .85 + .5 * r(), Math.floor(r() * 5)]); } }
    k.instanties(st, l);
  },
  brug(k, b) {
    const hk = tinten(k.thema.hout ?? 0x9a6a3c, 5, .14), don = stof(0x5a3b24), g = new THREE.Group(), q = b.pad.pts, n = b.i1 - b.i0, P = [];
    for (let i = b.i0; i <= b.i1; i++) P.push(q[i]);
    let d = 0, vol = 0; const L = []; for (let i = 1; i < P.length; i++) { const s = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); vol += s; } const lees = a => { let s = 0; for (let i = 1; i < P.length; i++) { const e = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s + e >= a || i === P.length - 1) { const u = klem((a - s) / (e || 1), 0, 1); return [mix(P[i - 1][0], P[i][0], u), mix(P[i - 1][1], P[i][1], u), Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0])]; } s += e; } };
    const boog = a => Math.sin(klem(a / vol, 0, 1) * PI) * 3.2, plank = (a, kl) => { const [x, y, h] = lees(a), dx = -Math.sin(h), dy = Math.cos(h), A = v(x + dx * 23, y + dy * 23, boog(a)), B = v(x - dx * 23, y - dy * 23, boog(a)); return balk(A, B, .15, .27, kl); };
    const v = (x, y, u) => new THREE.Vector3(x / E, (u + 1.5) / E / COS, y / E / SIN), COS = Math.cos(32 * PI / 180);
    for (let a = 2, i = 0; a < vol; a += 6.2, i++) g.add(plank(a, hk[(i * 3) % 5]));
    for (const z of [-1, 1]) { let vorig = null; for (let a = 1; a <= vol; a += Math.max(14, vol / Math.max(2, Math.round(vol / 20)))) { const [x, y, h] = lees(a), px = x - Math.sin(h) * 25 * z, py = y + Math.cos(h) * 25 * z, voet = v(px, py, boog(a) - 5), kop = v(px, py, boog(a) + 13); g.add(balk(voet, kop, .24, .24, hk[1])); if (vorig) { g.add(balk(vorig.clone().add(new THREE.Vector3(0, -.12, 0)), kop.clone().add(new THREE.Vector3(0, -.12, 0)), .13, .13, hk[3])); } vorig = kop; } }
    k.scene.add(samen(g));
  },
  /* uitgang: twee wachttorentjes met het blauwe vaandel, een aan elke kant van het pad */
  uitgang(k, u) {
    const mk = () => { const s = tinten(k.thema.muur ?? 0xb9b4aa, 5, .1), g = groep({}, rondmuur({ R0: .66, R1: .58, h: 1.7, kleuren: s })); g.add(ringkantelen(.6, 8, s, { pos: [0, 1.72, 0] })); g.add(kegel(.74, .95, stof(k.thema.dak ?? 0x2f62c4), { pos: [0, 2.5, 0], zijden: 14 }), bol(.09, stof(0xf5c236), { pos: [0, 3.02, 0] })); g.add(doos(.42, .62, .06, stof(0x2f5fc8), { pos: [0, 1.02, .6] }), doos(.24, .24, .07, stof(0xffffff), { pos: [0, 1.08, .61], rot: [0, 0, PI / 4] })); return samen(g); };
    for (const z of [-1, 1]) { const x = u.x - Math.sin(u.hoek) * 42 * z, y = u.y + Math.cos(u.hoek) * 42 * z; if (k.pad(x, y) < 33) continue; k.zet(mk(), x, y); k.bezetten(x, y, 20); }
  },
  /* opening: een ingang die pas later opengaat. open = false: nog dicht. o: { soort: 'boot' | 'grot' | 'poort' | 'bres', x, y, hoek (looprichting) } */
  opening(k, o, open) {
    const kl = k.thema.rots ?? [0x5f6470, 0xaab0ba], mos = k.thema.mos;
    if (o.soort === 'grot') {
      const l = []; for (let i = 0; i < 9; i++) { const a = PI * (.02 + .96 * i / 8); l.push([o.x + Math.cos(a) * 46, o.y - 8 - Math.sin(a) * 22, 1.05 + .35 * Math.sin(i * 5), i % 4]); } l.push([o.x - 22, o.y - 42, 1.5, 1], [o.x + 20, o.y - 44, 1.6, 2], [o.x, o.y - 62, 1.7, 0]);
      k.instanties(varianten(4, z => kei({ r: 1.1, plat: 1.15, zaad: z + 60, kleuren: kl, mos, sneeuw: k.thema.sneeuw, diep: .5 })), l); const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0x0b0a12 })); m.scale.set(1.5, 1.75, .9); k.zet(m, o.x, o.y - 18);
      k.instanties(varianten(4, z => kei({ r: .62, plat: .95, zaad: z + 80, kleuren: kl, diep: .4 })), open ? [[o.x - 34, o.y + 10, .7, 0], [o.x + 36, o.y + 8, .8, 1], [o.x - 44, o.y + 18, .5, 2], [o.x + 46, o.y + 20, .45, 3]] : [[o.x - 20, o.y - 2, 1.1, 0], [o.x + 19, o.y - 3, 1.1, 1], [o.x, o.y + 2, 1.15, 2], [o.x - 10, o.y - 16, 1.2, 3], [o.x + 11, o.y - 17, 1.1, 0], [o.x, o.y - 32, 1.1, 1]]); if (open) k.licht(o.x, o.y - 6, 14, 0xffa040, 4, .3);
    } else if (o.soort === 'poort') {
      const s = tinten(k.thema.muur ?? 0xa9a49a, 5, .1), g = new THREE.Group(), b = (B, H, D, x, y, z, m) => g.add(blok(B, H, D, m, { pos: [x, y, z] })); let i = 0;
      for (const z of [-1, 1]) for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) b(.62, .5, .9, z * (1.75 + x * .6), .25 + y * .5, 0, s[(i++ * 3) % 5]); for (let x = 0; x < 9; x++) b(.6, .52, .95, -2.4 + x * .6, 3.24, 0, s[(i++ * 2) % 5]); for (let x = 0; x < 5; x++) b(.5, .45, .9, -2.4 + x * 1.2, 3.72, 0, s[(i++) % 5]);
      g.add(doos(2.9, 2.9, .3, mat(0x120f16), { pos: [0, 1.5, -.5] })); const h = tinten(0x7a4f2c, 4, .14);
      if (!open) { for (let x = 0; x < 6; x++) g.add(doos(.46, 2.8, .16, h[x % 4], { pos: [-1.2 + x * .48, 1.42, .2], rond: .03 })); for (const y of [.7, 2.1]) g.add(doos(2.8, .16, .1, stof(0x343a48), { pos: [0, y, .32] })); } else for (const z of [-1, 1]) for (let x = 0; x < 2; x++) g.add(doos(.46, 2.3 - x * .9, .16, h[x + 1], { pos: [z * (1.25 - x * .1), 1.1 - x * .4, .7 + x * .35], rot: [.2, z * -1.1, z * .12], rond: .03 }));
      k.zet(samen(g), o.x, o.y - 14); if (open) k.licht(o.x, o.y - 6, 20, 0xffa040, 4, .25);
    } else if (o.soort === 'bres') {
      const h = tinten(k.thema.hout ?? 0x9a6a3c, 5, .14), g = new THREE.Group(), nx = -Math.sin(o.hoek), ny = Math.cos(o.hoek), px = o.x + Math.cos(o.hoek) * 26, py = o.y + Math.sin(o.hoek) * 26;
      for (let i = -7; i <= 7; i++) { const gat = open && Math.abs(i) < 4, x = px + nx * i * 8.4, y = py + ny * i * 8.4, p = k.punt(x, y, 0), paal = groep({}, cilinder(.19, .21, 1.9, h[(i + 9) % 5], { pos: [0, .95, 0], zijden: 9 }), kegel(.19, .36, h[(i + 8) % 5], { pos: [0, 2.06, 0], zijden: 9 })); if (gat) { if (i % 2) continue; paal.rotation.set(1.35, i, .2); p.y += .15; paal.scale.setScalar(.7); } else paal.rotation.z = Math.sin(i * 7) * .07; paal.position.copy(p); g.add(paal); }
      k.scene.add(samen(g));
    } else if (o.soort === 'boot') {      // steiger waar het schip aanlegt; het schip zelf tekent het spel
      const h = tinten(k.thema.hout ?? 0x9a6a3c, 5, .14), g = new THREE.Group(), dx = Math.cos(o.hoek), dy = Math.sin(o.hoek); for (let a = 4; a < o.droog + 14; a += 6) { const A = k.punt(o.x + dx * a - dy * 17, o.y + dy * a + dx * 17), B = k.punt(o.x + dx * a + dy * 17, o.y + dy * a - dx * 17); A.y = B.y = .06; g.add(balk(A, B, .13, .27, h[Math.round(a / 6) % 5])); } for (const a of [5, o.droog + 8]) for (const z of [-1, 1]) { const A = k.punt(o.x + dx * a - dy * 19 * z, o.y + dy * a + dx * 19 * z); A.y = -.5; g.add(balk(A, A.clone().setY(.75), .24, .24, h[2])); } k.scene.add(samen(g));
    }
  },
  /* padrand: losse keitjes langs het pad */
  padrand(k) {
    const st = varianten(5, z => kei({ r: .15, plat: .7, zaad: z + 20, kleuren: k.thema.steen ?? [0x8d8a84, 0xd8d3c8], fijn: 1, diep: .3 })), l = [], r = rng(31);
    for (const p of k.paden) { if (p.opening != null && !k.isOpen(p.opening)) continue; for (let i = 2; i < p.pts.length - 2; i++) for (const z of [-1, 1]) { if (r() > .3) continue; const [x, y] = p.pts[i], [a, b] = p.pts[i + 1], s = Math.hypot(a - x, b - y) || 1, w = 21 + r() * 7, X = x - (b - y) / s * w * z, Y = y + (a - x) / s * w * z; if (k.pad(X, Y) < 20 || k.nat(X, Y) < 6) continue; l.push([X, Y, .5 + r() * .9, Math.floor(r() * 5)]); } }
    k.instanties(st, l);
  }
};
/** balk(a, b, dik, breed, materiaal): balk tussen twee punten in de ruimte (THREE.Vector3) */
export function balk(a, b, dik, breed, m) { const d = b.clone().sub(a), x = doos(breed, d.length(), dik, m, { rond: .03 }); x.position.copy(a).addScaledVector(d, .5); const Y = d.clone().normalize(), Z = Math.abs(Y.y) > .8 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0), X = new THREE.Vector3().crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y); x.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); return x; }
