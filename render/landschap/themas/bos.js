/* Thema bos: Het Oude Woud. Zes sferen (lente, herfst, sprookje, naaldwoud, berken, schemering), gekozen op naam of nummer. */
import * as THREE from 'three';
import { rng, klem, mix, zacht, KADER, W, H, E, TAU, SIN_ } from '../kern.js';
import { loofboom, graspol } from '../hulp.js';
import { bol, doos, cilinder, kegel, ring, draai, buis, pers, groep, stof, leer, mat, lichtgevend, gloed } from '../../lib/figuur.js';
import { tinten, stam, stok, kegeldak, zadeldak, deur, raam, lamp, ton, kist, banier, blok, plankvloer, leuning, zwaard, schild, goud, zilver, ijzerD, houtD, houtL, hout } from '../../lib/gebouw.js';
import { basis, balk } from '../basis.js';
import * as D from './bos-delen.js';
import * as G_ from './bos-groot.js';
const { varianten, samen, kei, plant, eik, berk, spar, wilg, varen, breedblad, riet, lelie, klokjes, bloemen, kaarsen, zwam, zwamgroep, stronk, boomlijk, kroon, toefen, veld, dichtheid } = D;

export const struik = (z, kleuren, R = .55) => { const r = rng(z * 31), g = new THREE.Group(), l = []; for (let i = 0; i < 4; i++) { const a = i * 1.7 + r(), q = i ? R * .55 : 0, s = R * (i ? .62 : .85) * (.85 + .3 * r()); l.push([Math.cos(a) * q, s * .62, Math.sin(a) * q, s, s * .78, s]); } g.add(kroon(l, { zaad: z, kleuren, blad: .17, n: 24, spreid: .28 })); return g; };

const PI = Math.PI;

/* ---------- de zes sferen ---------- */
export const SFEREN = {
  lente: {
    steen: [0x8e8a7c, 0xe6dfcc], rots: [0x6f6c66, 0xc6c0b0], klif: [0x4d4c50, 0x858078, 0xc2b9a6], mos: 0x86b83c, mosK: [0x3a6e30, 0x5f963a, 0xa4c858],
    licht: { zon: 0xfff0c4, sterkte: 3.1, richting: [-.62, .82, .42], vul: 0xd0dcf0, vulSterkte: .55, lucht: 0xf6f2dc, bodem: 0x6a8a3a, hemel: 1.05, randSterkte: .8 },
    nabewerking: { zon: [1, .93, .62, .34], mist: [.86, .97, .92, .13], verzadiging: 1.0, contrast: 1.07, aoKleur: [.14, .24, .36], ao: .75, lijn: .5 },
    water: { ondiep: 0x8fe0c4, kleur: 0x3fa7b8, donker: 0x23789a, schuimSterkte: .6 }, val: [0x4aa8c8, 0x9adcea],
    verf: { gras: [0x35763a, 0x569a3c, 0x82ba48, 0xcfe070], strooisel: 0x6f7a38, strooi: .3, pad: [0xa98452, 0xdcbf8a, 0xf6e4b8], aarde: 0x7c7a3e, rots: 0x7d7a6a, zand: 0xd9cc98, bosdonker: 0x2c6636 }, blad: [0xd8e88a, 0xfff0d8],
    kruin: [[0x1f5a34, 0x3b8a36, 0x72ba3e, 0xb4e058, 0xecf79a], [0x2a6a38, 0x529c34, 0x92cc42, 0xd0ec66, 0xf8fcae], [0x1c5240, 0x2f7c44, 0x5ea848, 0x9cd45a, 0xdcf08c]], bloem: [0xffffff, 0xfff0a0, 0xffc4dc], rankbloem: 0xffffff,
    relief: { trap: [[.52, 34], [.68, 42]], noord: .15, zijkant: .06 }, dichtp: { van: .45, rand: .24 },
  },
  herfst: {
    steen: [0x8c8276, 0xe8dcc6], rots: [0x6d6460, 0xc4b6a4], klif: [0x514548, 0x8c7a70, 0xcdb69a], mos: 0xa09a38, mosK: [0x6a6a2a, 0xa89038, 0xdcb850],
    licht: { zon: 0xffdf9c, sterkte: 3.2, richting: [-.74, .66, .4], vul: 0xb0b8ff, vulSterkte: .5, lucht: 0xffe9d0, bodem: 0x9a6a3a, hemel: .95, rand: 0xffd8b0, randSterkte: .9 },
    fijn: { film: .7 }, nabewerking: { zon: [1, .84, .55, .24], mist: [1, .9, .74, .16], verzadiging: .98, contrast: 1.06, aoKleur: [.3, .17, .3], ao: .7, lijn: .5 },
    water: { ondiep: 0x8ed2c0, kleur: 0x3d8fa6, donker: 0x285f80, schuimSterkte: .6 }, val: [0x4a9ab4, 0x9ad4de],
    verf: { gras: [0x5c7c38, 0x8c9a40, 0xc0b250, 0xead46e], strooisel: 0xc9702a, strooi: .5, pad: [0xa07848, 0xdcb880, 0xfae2b2], aarde: 0x94602e, rots: 0x8a7468, zand: 0xd8bf8c, bosdonker: 0x8a4a24 }, blad: [0xe8902a, 0xd0481e, 0xf4c23a, 0xa8381c], bladKans: .95, bladPad: .55, halm: [0x8a6a24, 0xf0d870],
    kruin: [[0x7a2a1c, 0xb8421c, 0xe06a24, 0xf89c3a, 0xffd070], [0x8a4a14, 0xc87a1c, 0xeeaa2c, 0xfcd04c, 0xfff09a], [0x6a1c24, 0xa02a24, 0xd04a30, 0xf07a4c, 0xffb888], [0x5a5a20, 0x8a8428, 0xbcac34, 0xe4cc4c, 0xfaec8a]], varen: [0x8a5a20, 0xc88a30, 0xecc45c], breed: [0x6a7a2a, 0xa8a03a, 0xdcc860], riet: [0x8a7a34, 0xc0a448, 0xeed688], bloem: [0xc86ae0, 0xffffff, 0xff8a4a], rankbloem: 0xffe08a, elf: [0x8a5a20, 0xd8942c, 0xf8c84a, 0xffe894, 0xffffe0], reus: [0x8a3a18, 0xd06a1c, 0xf49c2c, 0xffc84c, 0xfff09a], hutdak: 0x8a5a34,
    relief: { trap: [[.5, 30], [.65, 44]], noord: .16, zijkant: .07 }, dichtp: { van: .46, rand: .26 },
  },
  sprookje: {
    steen: [0x7c8a8e, 0xdce8e2], rots: [0x566670, 0xa8b8b4], klif: [0x35444e, 0x61767a, 0xa4b8a8], mos: 0x58b07a, mosK: [0x246a56, 0x4aa474, 0x9ce09a],
    licht: { zon: 0xfff2dc, sterkte: 2.7, richting: [-.5, .95, .35], vul: 0x8cb8ff, vulSterkte: .7, lucht: 0xd8ecf0, bodem: 0x3a6a6a, hemel: 1.0, rand: 0x9ce4ff, randSterkte: 1.0 },
    fijn: { film: .7 }, nabewerking: { zon: [1, .97, .82, .24], mist: [.66, .86, .94, .16], verzadiging: 1.02, contrast: 1.07, aoKleur: [.08, .22, .36], ao: .85, lijn: .5 },
    water: { ondiep: 0x86ecd4, kleur: 0x2f9cae, donker: 0x1c5f86, schuimSterkte: .5 }, val: [0x3aa8b8, 0x94e8e0],
    verf: { gras: [0x2a6a50, 0x468f58, 0x78b464, 0xc0e08a], strooisel: 0x3a5a50, strooi: .35, pad: [0x9a8860, 0xe0cc98, 0xfff0c8], aarde: 0x4a6a4c, rots: 0x5a7074, zand: 0xb0c49c, bosdonker: 0x164a50, lampen: null }, blad: [0x9ae8c0, 0x4a7a60], halm: [0x1c5a4c, 0xa0e8a0],
    kruin: [[0x0f3f44, 0x1f6a5a, 0x3c9a6c, 0x7ccc84, 0xc8f4ac], [0x143a50, 0x23627a, 0x3f949a, 0x84ccb8, 0xd0f8dc], [0x1f4a3a, 0x387848, 0x68aa54, 0xa8d870, 0xe4faa4]], varen: [0x1c6a58, 0x3fa878, 0xa4eca4], breed: [0x1f6a5a, 0x3f9a7a, 0x94dca0], bloem: [0xd8f8ff, 0xb8a0ff, 0xffffff], rankbloem: 0xc8fff4, schors: 0x5a5450, zwamK: [0x46d8f0, 0xd8fdff, 0x46d8f0], elf: [0x1f5a6a, 0x3f9a9a, 0x8ae0cc, 0xd0fff0, 0xffffff],
    relief: { trap: [[.51, 32], [.67, 46]], noord: .16, zijkant: .07, golf: 16 }, dichtp: { van: .48, rand: .24 },
  },
  naald: {
    steen: [0x808488, 0xe0e2de], rots: [0x5e6670, 0xb8bcbe], klif: [0x434a58, 0x747c88, 0xbcc0c2], mos: 0x7fa044, mosK: [0x3a6a3a, 0x6c9a42, 0xa8c860],
    licht: { zon: 0xfff2d8, sterkte: 3.0, richting: [-.6, .8, .45], vul: 0xb8ccf0, vulSterkte: .6, lucht: 0xeef0ea, bodem: 0x5a6a4a, hemel: 1.0, randSterkte: 1.0 },
    nabewerking: { zon: [1, .92, .7, .3], mist: [.8, .92, 1, .32], verzadiging: 1.08, contrast: 1.06, aoKleur: [.12, .2, .4], ao: .75, lijn: .5 },
    water: { ondiep: 0x9ae6e6, kleur: 0x3a9ccc, donker: 0x1f6aa6, schuimSterkte: .85 }, val: [0x4aa0d0, 0x9adaf4],
    verf: { gras: [0x4a7a3c, 0x729a42, 0x98b84e, 0xd2d876], strooisel: 0x96683c, strooi: .7, pad: [0x9c7e54, 0xd8bc8a, 0xf6e4bc], aarde: 0x806440, rots: 0x7a8088, zand: 0xccc8b0, bosdonker: 0x4a4a30 }, blad: [0x9a6430, 0x7a4a28], bladKans: .55,
    kruin: [[0x12383a, 0x1f5a48, 0x3c8058, 0x7cb468, 0xcce08c], [0x163a48, 0x285f60, 0x4a8c74, 0x8cc08c, 0xd4eaa4], [0x1c4030, 0x35683c, 0x5c9446, 0x9cc45c, 0xe4ec94]], bloem: [0xc890f4, 0xffffff, 0xf49ac8], rankbloem: 0xe4d0ff, naald: true, reus: [0x1c4030, 0x35683c, 0x5c9446, 0x9cc45c, 0xe4ec94], schors: 0x7a4c38, hutdak: 0x6a7a4a,
    relief: { trap: [[.49, 42], [.63, 52]], noord: .18, zijkant: .09 }, dichtp: { van: .43, rand: .26 },
  },
  berken: {
    steen: [0x96928c, 0xf0eade], rots: [0x7a7678, 0xd2ccc4], klif: [0x5c5a62, 0x969298, 0xd8d0c6], mos: 0xa2c04a, mosK: [0x5a8a34, 0x96bc44, 0xd6e470],
    licht: { zon: 0xfff4d4, sterkte: 3.1, richting: [-.58, .86, .44], vul: 0xd8def4, vulSterkte: .55, lucht: 0xf8f4e4, bodem: 0x8a9a4a, hemel: 1.1, randSterkte: .8 },
    nabewerking: { zon: [1, .95, .74, .34], mist: [.96, .96, .88, .24], verzadiging: 1.08, contrast: 1.04, aoKleur: [.24, .26, .42], ao: .65, lijn: .45 },
    water: { ondiep: 0xa4e8dc, kleur: 0x58b4d0, donker: 0x3585b4, schuimSterkte: .5 }, val: [0x5ab0d4, 0xa4e0f0],
    verf: { gras: [0x6a9a3c, 0x92b844, 0xb8d056, 0xf0ea82], strooisel: 0xb09a4a, strooi: .3, pad: [0xb09060, 0xe4cc9c, 0xfcf0cc], aarde: 0x9a8a4a, rots: 0x9a958e, zand: 0xe4d8b0, bosdonker: 0x6a8a3c }, blad: [0xf4e05a, 0xfff4b0], bladKans: .25,
    kruin: [[0x5a7a28, 0x8aae34, 0xbcd648, 0xe6f070, 0xfffcb4], [0xa89c30, 0xd8c83c, 0xf4e050, 0xfcf088, 0xfffcd0], [0x3f7a34, 0x6ea63e, 0xa4d050, 0xd8ee78, 0xf8ffb8]], bloem: [0xffffff, 0xf890c0, 0xffd83a], rankbloem: 0xffffff, schors: 0x9a8468,
    relief: { trap: [[.56, 28], [.72, 30]], noord: .13, zijkant: .05, golf: 18 }, dichtp: { van: .47, rand: .2 },
  },
  schemer: {
    steen: [0x8c8498, 0xf0e2d8], rots: [0x5c5872, 0xa89cae], klif: [0x3a3658, 0x68608a, 0xb09cb0], mos: 0x5a8a6a, mosK: [0x2c5a5a, 0x4e8a6c, 0x98c07c],
    licht: { zon: 0xffb27c, sterkte: 2.3, richting: [-.7, .72, .34], vul: 0x6a7cff, vulSterkte: 1.0, lucht: 0xa8a0f0, bodem: 0x4a4a7a, hemel: 1.15, rand: 0xb48cff, randSterkte: 1.2 },
    nabewerking: { zon: [1, .58, .36, .45], mist: [.66, .5, .82, .3], verzadiging: 1.14, contrast: 1.08, aoKleur: [.14, .1, .42], ao: .8, lijn: .5 },
    water: { ondiep: 0x8ac8e0, kleur: 0x5a72c8, donker: 0x3a3f94, schuim: 0xffe4e4, schuimSterkte: .6 }, val: [0x5a70c8, 0xa8b0f0],
    verf: { gras: [0x2f5a58, 0x4a7a5c, 0x6a9660, 0xa8b468], strooisel: 0x4a4460, strooi: .4, pad: [0x86805c, 0xd2ce90, 0xfaf6bc], aarde: 0x584a5c, rots: 0x5e5878, zand: 0xc0a49c, bosdonker: 0x24304e, lampen: k => lantaarns(k), lampkracht: 1.0, lamp: 0xffb050 }, blad: [0x8a6a9a, 0xd8a07a], halm: [0x24484c, 0xb8d088],
    kruin: [[0x1a2850, 0x2c4a6a, 0x487a78, 0x8caa70, 0xf0c080], [0x28205a, 0x46407c, 0x6a6c92, 0xa89c98, 0xffbc8c], [0x16344a, 0x285e58, 0x4c8a64, 0x96b468, 0xf4d480]], varen: [0x1f4a50, 0x3f7c68, 0x9cc08a], breed: [0x24505a, 0x467c6c, 0x94b888], bloem: [0xe8d8ff, 0xb090ff, 0xffb4d0], rankbloem: 0xffd8f0, nacht: true, schors: 0x5a4654, zwamK: [0xff9a5a, 0xffecc8, 0xff9a5a], elf: [0x3a3a7a, 0x6a6ab4, 0xa8a4e4, 0xe0d8ff, 0xffffff], kringK: [0xd84a5a, 0xf0a050, 0xb86ad0, 0xe07a40],
    relief: { trap: [[.51, 34], [.67, 44]], noord: .16, zijkant: .07 }, dichtp: { van: .47, rand: .25 },
  },
};
const VOLG = ['lente', 'herfst', 'sprookje', 'naald', 'berken', 'schemer'], NAAM = { lente: /lente|hyacint|klok|bloesem|groen/i, herfst: /herfst|roest|goud|rood|vlammend|blader/i, sprookje: /mist|dwaal|nevel|zwam|sprook|heks|fluister|elf|toverk/i, naald: /naald|dennen|spar|hars|houthak|wolf/i, berken: /berk|zilver|wit/i, schemer: /schemer|nacht|lantaarn|maan|avond|vuurvlieg|duister|donker/i };
export function kiesSfeer(d) { if (d.nr > 800) return 'lente'; if (d.sfeer) return VOLG[(d.sfeer - 1) % 6]; for (const n of VOLG) if (NAAM[n].test(d.naam || '')) return n; return VOLG[(d.nr - 1) % 6]; }

/* lantaarns langs het pad (schemering): vaste plekken, zodat de grond er alvast warm oplicht */
export function lantaarns(k) {
  if (k._lamp) return k._lamp; const l = []; for (const p of k.paden) { if (p.opening != null) continue; let s = 40; for (let i = 2; i < p.pts.length - 2; i++) { const [x, y] = p.pts[i], [a, b] = p.pts[i + 1], q = Math.hypot(a - x, b - y) || 1; s += q; if (s < 105) continue; let klaar = false; for (const z of [-1, 1]) { const X = x - (b - y) / q * 33 * z, Y = y + (a - x) / q * 33 * z; if (X < 10 || X > W - 10 || D.padAlle(k, X, Y) < 31 || k.plek(X, Y) < 38 || k.nat(X, Y) < 12 || D.ruimte(k, X, Y, 5, 40) < 26 || k.blikvangers.some(b => Math.hypot(X - b.x, (Y - b.y) * 1.5) < b.r) || l.some(m => Math.hypot(m[0] - X, m[1] - Y) < 70)) continue; l.push([X, Y, 74]); klaar = true; break; } if (klaar) s = 0; } } return k._lamp = l;
}

/* ---------- blikvangers ---------- */
const V3 = THREE.Vector3, { ruimte, wortelstam, ranken, vlek, poel, vuur, bast } = D;

/** bouwplaats: groep, zet-hulp en vrije hoogte H (eenheden) voor een blikvanger */
export function plaats(k, x, y, r, breed = .7) {
  const g = new THREE.Group(), rn = rng(k.d.zaad * 3 + Math.round(x)), H = (z = 0, b = r * breed, X = 0) => (ruimte(k, x + X * E, y + z * E * SIN_, b) - 3) / 17;
  return { g, rn, R: r / E, H, zet(m, X, Y, Z, s = 1, a = 0) { const c = m.clone(); c.position.set(X, Y, Z); c.rotation.y = a; Array.isArray(s) ? c.scale.set(...s) : c.scale.setScalar(s); g.add(c); return c; }, klaar(o = {}) { const m = samen(g); k.zet(m, x, y, o); k.bezetten(x, y, r * .92); return m; } };
}
/** krans van klein groen rond een blikvanger: varens, blad, bloemen, stenen op een ovaal */
export function krans(p, k, R, n, o = {}) {
  const s = k.thema.s, l = [...varianten(3, z => varen({ zaad: z, kleuren: s.varen, l: .6 })), ...varianten(2, z => breedblad({ zaad: z, kleuren: s.breed })), ...varianten(3, z => bloemen({ zaad: z, kleuren: s.bloem ?? [0xffffff, 0xfff0a0] })), ...varianten(2, z => kei({ r: .28, zaad: z + 30, kleuren: [s.klif[0], s.klif[2]], mos: s.mos, fijn: 2 }))];
  for (let i = 0; i < n; i++) { const a = i / n * TAU + p.rn() * .3, q = R * (.88 + .16 * p.rn()); if (o.open && Math.abs(Math.atan2(Math.cos(a), Math.sin(a))) < o.open) continue; p.zet(l[Math.floor(p.rn() * l.length)], Math.cos(a) * q, 0, Math.sin(a) * q * (o.diep ?? .95), .8 + p.rn() * .6, p.rn() * 6); }
}
const los = (k, x, y, X, Y, Z, kl, maat, st) => { const l = gloed(kl, maat, st, { kern: .001 }); l.position.copy(k.punt(x, y)).add(new V3(X, Y, Z)); k.scene.add(l); };

const blikvangers = {
  /* de reuzenboom: duizend jaar oud, met een verlichte holte tussen de wortels, een schommel, lantaarns in de takken en een bron */
  reuzenboom(k, x, y, r) {
    const p = plaats(k, x, y, r), { g, rn, R, zet } = p, s = k.thema.s, H = Math.min(9.6, p.H(-.3, r * .95)), kl = s.reus ?? s.kruin[0], q = klem(H / 9.6, .42, 1), sch = klem(R / 4, .6, 1.3) * (q < 1 ? mix(.72, 1, q) : 1), h = 4.3 * q, T = groep({ schaal: sch, pos: [0, 0, -.5] }), bk = s.schors ?? 0x6e5038; g.add(vlek(R * .95, R * .85, s.verf.bosdonker, { kleur2: s.mosK[1], dekking: .55 }));
    const st = wortelstam(h, 1.12, .82, { kleur: bk, zaad: 5, zijden: 44, stappen: 26, ribbels: 9, wortels: 11, wortel: 1.05, open: .42, buig: .5, draai: .35 }), t = st.userData.top; T.add(st);
    const w = []; const Rk = 4 * mix(.8, 1, q); for (let i = 0; i < 26; i++) { const e = mix(-.05, .95, (i * .618) % 1), c = Math.sqrt(1 - e * e), a = i * 2.39996, sz = mix(.8, 1.4, rn()); w.push([t[0] + Math.cos(a) * c * Rk * .86, h + 1.1 + e * 2.7 * q, t[2] - .5 + Math.sin(a) * c * Rk * .62, sz, sz * .7, sz]); } w.push([t[0], h + 1.3, t[2] - .5, 2.2, 1.5 * q, 2]);
    for (const c of w.slice(0, 13)) { const m = [(t[0] + c[0]) / 2, mix(h, c[1], .3), (t[2] + c[2]) / 2]; T.add(stam([[t[0] * .7, h * .8, t[2] * .7], m, [c[0], c[1], c[2]]], [.42, .27, .1], bast(bk), { zijden: 9, stappen: 10, ribbels: 4 })); }
    const Kr = groep({ schaal: sch, pos: [0, 0, -.5] }, kroon(w, { kleuren: kl, blad: .34, n: 17, zaad: 3, spreid: .24, ruig: .16 }));
    // hangende ranken langs de onderrand van de kroon
    T.add(ranken(w.slice(0, 26).filter(c => c[2] > -.6).flatMap(c => [0, 1, 2].map(() => [c[0] + (rn() - .5) * c[3] * 1.4, c[1] - c[4] * .7, c[2] + c[5] * (.4 + .4 * rn()), .5 + rn() * 1.3])), { kleuren: kl.slice(0, 4), bloem: s.rankbloem ?? 0xfff0c0 }));
    // de holte: spitsboog met warm licht, drempel en twee zwammen als wachters
    const hol = groep({ pos: [t[0] * .1, 0, 1.56], rot: [-.2, 0, 0] }, pers([[-.42, 0], [.42, 0], [.36, .8], [0, 1.5, .34, 1.25], [-.36, .8, -.34, 1.25]], .16, mat(0x2a1810), { rand: .05 }), pers([[-.3, .03], [.3, .03], [.25, .74], [0, 1.28, .22, 1.08], [-.25, .74, -.22, 1.08]], .2, lichtgevend(0xffc458, .85), { rand: .02, schaduw: false }), stam([[-.52, 0, .05], [-.5, .8, .05], [0, 1.62, .06], [.5, .8, .05], [.52, 0, .05]], [.13, .1, .12, .1, .13], bast(bk), { zijden: 8, stappen: 20 })); T.add(hol); const gl = gloed(0xffc060, 3.4, .55, { kern: .001 }); gl.position.set(0, .8, 2); T.add(gl);
    const tr = tinten(s.steen[1], 4, .08); for (let i = 0; i < 4; i++) T.add(blok(1.25 - i * .12, .14, .42, tr[i], { pos: [Math.sin(i) * .12, .05, 1.95 + i * .42] }));
    for (const [X, Z, hh] of [[-.95, 1.95, .62], [1.0, 1.9, .5], [-1.45, 1.6, .4]]) T.add(groep({ pos: [X, 0, Z] }, zwam({ h: hh, r: hh * .62, hoed: s.zwamK?.[0] ?? 0xd0452e, stip: s.zwamK?.[1] ?? 0xfff2dc, gloei: s.zwamK?.[2] })));
    // houtzwammen als wenteltrap om de stam
    for (let i = 0; i < 9; i++) { const a = -1.1 + i * .3, Y = 1.25 + i * .28 * q; T.add(bol(.3, stof(i % 2 ? 0xe8b878 : 0xf4d8a4), { pos: [t[0] * Y / h + Math.sin(a) * 1.0, Y, t[2] * Y / h + Math.cos(a) * 1.0], schaal: [1, .22, .8] })); }
    for (let i = 0; i < 12; i++) { const a = rn() * TAU; if (Math.sin(a) > .6) continue; T.add(bol(.3 + .2 * rn(), stof(s.mosK[i % 3 ? 1 : 2]), { pos: [Math.cos(a) * 1.5, .35, Math.sin(a) * 1.5], schaal: [1.3, .4, 1] })); }
    // lantaarns en schommel
    for (const [X, Z, L] of [[-2.3, 1.7, 1.0], [2.0, 1.9, .8], [-1.1, 2.3, .7], [3.0, .6, 1.1], [-3.1, .5, .9]]) { const Y = h + .5; T.add(stok([X, Y, Z], [X, Y - L, Z], .02, houtD)); const l = lamp(1.35, { kleur: 0xffd070 }); l.position.set(X, Y - L, Z); T.add(l); }
    const sx = 2.05, sy = h + .3; T.add(stok([sx - .3, sy, 1.2], [sx - .3, .62, 1.5], .022, houtL), stok([sx + .3, sy, 1.2], [sx + .3, .62, 1.5], .022, houtL), doos(.78, .07, .28, hout, { pos: [sx, .6, 1.5], rot: [.1, 0, 0] }));
    g.add(T); if (R > 3) { const v = poel(.95, .8, { ondiep: s.water.ondiep, kleur: s.water.kleur, donker: s.water.donker, zaad: 7 }); v.position.set(-R * .62, .05, R * .42); g.add(v); const kk = varianten(3, z => kei({ r: .24, zaad: z, kleuren: [s.klif[0], s.klif[2]], mos: s.mos, fijn: 2 })); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU; zet(kk[i % 3], -R * .62 + Math.cos(a) * .98, 0, R * .42 + Math.sin(a) * .84, .7 + rn() * .6, rn() * 6); } }
    krans(p, k, R * .96, 30, { open: .35 }); p.klaar(); k.zet(samen(groep({}, Kr), { schaduw: false }), x, y);
  },

  waterval(k, x, y, r) {
    const s = k.thema.s; if (r >= 110) return G_.grootval(k, x, y, r); D.waterval(k, x, y, r, { steen: s.klif, mos: s.mosK, water: { ...s.water, val: s.val }, regenboog: s.nacht ? false : .32, planten({ zet, g, R, mag, trap, zf, rn, x0, wv, pz, prx, prz }) {
      const va = varianten(3, z => varen({ zaad: z, kleuren: s.varen, l: .62 })), bl = varianten(3, z => bloemen({ zaad: z, kleuren: s.bloem ?? [0xffffff, 0xfff0a0] })), br = varianten(2, z => breedblad({ zaad: z, kleuren: s.breed })), rt = varianten(3, z => D.riet({ zaad: z, l: .9, kleuren: s.riet })), bs = varianten(3, z => { const c = new THREE.Group(); c.add(kroon([[0, .3, 0, .42, .34, .4], [.3, .22, .1, .3, .24, .3], [-.26, .2, .14, .28, .22, .28]], { kleuren: s.kruin[z % s.kruin.length], blad: .16, n: 26, zaad: z })); return samen(c); }), bo = varianten(2, z => s.naald || z === 2 && s.naaldmix ? spar({ zaad: z, h: 2.6, r: .75, kleuren: s.kruin[0] }) : eik({ zaad: z + 3, r: .85, h: .7, kleuren: s.kruin[z % s.kruin.length], bollen: 6 })), hang = [];
      let nb = 0; for (const [X, h, Z] of trap) { if (Math.abs(X - x0) < wv * 1.5) continue; const q = rn(); if (q < .16) zet(bs[nb % 3], X, h - .06, Z, .8 + rn() * .5, rn() * 6); else if (q < .34) zet(va[nb % 3], X, h, Z, .7 + rn() * .4, rn() * 6); else if (q < .44) zet(bl[nb % 3], X, h, Z, 1.1, rn() * 6); if (nb < 7 && q > .5 && Math.abs(X) > R * .32 && mag(X, Z, h + 3)) { zet(bo[nb % 2], X, h - .1, Z, .8 + rn() * .45, rn() * 6); nb++; } if (zf(X) - Z < .7 && h > .9 && rn() < .75) hang.push([X + (rn() - .5) * .3, h, Z + .5, Math.min(h * .8, .5 + rn() * 1.3)]); }
      g.add(ranken(hang, { kleuren: s.kruin[0].slice(1), bloem: s.rankbloem })); for (let i = 0; i < 26; i++) { const a = PI * (.02 + .96 * i / 25), q = 1.1 + rn() * .2, X = Math.cos(a) * prx * q, Z = pz + Math.sin(a) * prz * q; if (Math.abs(Math.cos(a)) < .22 && rn() < .6) continue; zet([...va, ...br, ...bl][Math.floor(rn() * 8)], X, 0, Z, .8 + rn() * .5, rn() * 6); } for (let i = 0; i < 7; i++) { const a = i < 4 ? .25 + i * .16 : PI - .2 - (i - 4) * .18; zet(rt[i % 3], Math.cos(a) * prx * .94, 0, pz + Math.sin(a) * prz * .94, .8 + rn() * .3, i); } const le = varianten(2, z => D.lelie({ zaad: z, bloem: z % 2 ? [0xf08ab8, 0xfff0f6] : null, n: 4 })); zet(le[0], prx * .55, .06, pz + prz * .3, 1); zet(le[1], -prx * .5, .06, pz + prz * .45, .9);
    } });
  },

  /* de houthakkers: blokhut met mosdak, houtstapels, zaagbok, hakblok met bijl, kar met stammen, waslijn en kampvuur */
  houthakkers(k, x, y, r) {
    const p = plaats(k, x, y, r), { g, rn, R, zet } = p, s = k.thema.s, f = R / 3.7, L = tinten(0x9a6a3c, 5, .14), kop = stof(0xe2bd84), kopD = stof(0xb98a50); g.add(vlek(R * .98, R * .85, 0xb89460, { kleur2: 0x8c6a42, dekking: .85 }));
    const balkje = (l, q, m) => groep({}, cilinder(q, q, l, m, { rot: [0, 0, PI / 2], zijden: 10 }), cilinder(q * .82, q * .82, l + .02, kop, { rot: [0, 0, PI / 2], zijden: 10 }), cilinder(q * .4, q * .4, l + .03, kopD, { rot: [0, 0, PI / 2], zijden: 8 }));
    // hut
    const hut = groep({ pos: [-.95 * f, 0, -1.15 * f], rot: [0, .5, 0], schaal: Math.min(f, p.H(-1.7, 40, -1) / 3.6) }), B = 2.3, Dp = 2.6, h = 1.35; for (let i = 0; i < 7; i++) { const Y = .1 + i * .195, m = L[i % 5], ex = i % 2 ? .22 : .08; for (const z of [-1, 1]) { hut.add(groep({ pos: [0, Y, z * Dp / 2] }, balkje(B + ex * 2, .11, m)), groep({ pos: [z * B / 2, Y + .09, 0], rot: [0, PI / 2, 0] }, balkje(Dp + ex * 2, .11, L[(i + 2) % 5]))); } } hut.add(doos(B - .1, h, Dp - .1, houtD, { pos: [0, h / 2, 0] }));
    const dk = s.hutdak ?? 0x7a8a44; hut.add(groep({ pos: [0, h + .05, 0] }, zadeldak(B, Dp, 1.25, { kleuren: tinten(dk, 6, .16), over: .34, gevel: L[1], nok: stof(0x6a4a2c), soort: 'lei', windveer: houtD, kruis: .3 }))); for (let i = 0; i < 9; i++) hut.add(bol(.22 + .14 * rn(), stof(s.mosK[1 + i % 2]), { pos: [(rn() - .2) * 1.0, 0, (rn() - .5) * 2.4], schaal: [1.2, .3, 1] })); hut.children.slice(-9).forEach(c => { const u = Math.abs(c.position.x); c.position.y = h + .2 + 1.25 * (1 - u / (B / 2)); });
    hut.add(deur(.62, 1.05, { kleur: 0x6a4426, lijst: houtD, pos: [-.4, 0, Dp / 2 + .12] }), raam(.38, .42, { spits: false, lijst: houtD, pos: [.55, .55, Dp / 2 + .12] }), raam(.44, .42, { spits: false, lijst: houtD, pos: [B / 2 + .14, .55, .2], rot: [0, PI / 2, 0] }), raam(.3, .34, { spits: false, lijst: houtD, pos: [0, h + .3, Dp / 2 + .06] })); hut.add(blok(.9, .12, .4, stof(0x9a948a), { pos: [-.4, .04, Dp / 2 + .4] }));
    const sch = tinten(0x9a938a, 4, .12); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) hut.add(blok(.27, .23, .27, sch[(i * 3 + j) % 4], { pos: [-B / 2 - .16 + (j % 2) * .26 - .1, .12 + i * .23 * 1.02, -.5 + Math.floor(j / 2) * .26] })); hut.add(blok(.68, .12, .68, sch[0], { pos: [-B / 2 - .13, 2.2, -.37] })); g.add(hut);
    for (let i = 0; i < 4; i++) los(k, x, y, (-1.95 - i * .16) * f, 2.6 + i * .42, (-.9 - i * .1) * f, 0xf4f0ea, 1.0 + i * .5, .2 - i * .03);
    // houtstapels
    const stapel = (n, lg, q) => { const c = new THREE.Group(); for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) c.add(groep({ pos: [0, q + i * q * 1.74, (j - (n - i - 1) / 2) * q * 2.02], rot: [rn() * 6, 0, 0] }, balkje(lg * (.94 + .1 * rn()), q, L[(i * 2 + j) % 5]))); return c; }; const S1 = stapel(4, 1.7, .19); S1.position.set(1.75 * f, 0, -1.5 * f); S1.rotation.y = -.95; g.add(S1); const S2 = stapel(3, 1.25, .14); S2.position.set(.75 * f, 0, -2.1 * f); S2.rotation.y = -1.2; g.add(S2);
    // zaagbok met half doorgezaagde stam
    const zb = groep({ pos: [1.55 * f, 0, .55 * f], rot: [0, -.35, 0] }); for (const X of [-.4, .4]) zb.add(stok([X, 0, -.3], [X, .85, .3], .05, hout), stok([X, 0, .3], [X, .85, -.3], .05, hout)); zb.add(stok([-.4, .3, 0], [.4, .3, 0], .04, hout), groep({ pos: [0, .68, 0] }, balkje(1.7, .17, L[2]))); zb.add(groep({ pos: [.12, .92, .0], rot: [0, 0, .06] }, doos(.03, .2, 1.3, zilver, { pos: [0, 0, 0], rond: .01 }), stok([0, -.05, .68], [0, .3, .68], .04, houtL), stok([0, -.05, -.68], [0, .3, -.68], .04, houtL))); g.add(zb);
    // hakblok met bijl en kloofhout
    g.add(groep({ pos: [.15 * f, 0, .95 * f] }, stronk({ h: .42, r: .3, zaad: 2 }), stok([.05, .5, 0], [.55, 1.0, .1], .035, houtL), pers([[-.05, .1], [.12, .16], [.14, -.16], [-.05, -.08]], .07, zilver, { pos: [.08, .52, .0], rot: [0, 0, -.8] }))); for (let i = 0; i < 11; i++) { const a = rn() * TAU, q = .5 + rn() * .5; g.add(groep({ pos: [.15 * f + Math.cos(a) * q, .06, .95 * f + Math.sin(a) * q], rot: [0, rn() * 6, 0] }, pers([[-.08, -.05], [.08, -.05], [0, .09]], .36, i % 2 ? kop : L[i % 5]))); }
    // kampvuur met zitstammen en ketel
    g.add(groep({ pos: [-1.3 * f, 0, 1.35 * f] }, vuur(.95), stok([-.45, 0, 0], [-.35, 1.0, 0], .03, houtD), stok([.45, 0, 0], [.35, 1.0, 0], .03, houtD), stok([-.4, .95, 0], [.4, .95, 0], .028, houtD), draai([[.02, 0], [.17, .06], [.18, .2], [.14, .27]], ijzerD, { pos: [0, .5, 0], zijden: 14, stappen: 8 }))); for (const [X, Z, a] of [[-2.15, 1.2, 1.3], [-1.2, 2.15, .1], [-.55, 1.75, -.9]]) g.add(groep({ pos: [X * f, .16, Z * f], rot: [0, a, 0] }, balkje(.95, .16, L[3])));
    // kar met boomstammen
    const kar = groep({ pos: [1.6 * f, 0, 1.9 * f], rot: [0, .3, 0] }, doos(1.7, .1, .8, L[1], { pos: [0, .46, 0] })); for (const X of [-.5, .55]) for (const z of [-1, 1]) kar.add(ring(.3, .05, houtD, { pos: [X, .3, z * .47], zijden: 20 }), cilinder(.07, .07, .12, ijzerD, { pos: [X, .3, z * .47], rot: [PI / 2, 0, 0], zijden: 8 }), ...[0, 1, 2].map(i => doos(.56, .045, .035, houtL, { pos: [X, .3, z * .47], rot: [0, 0, i * PI / 3] }))); for (const [Y, Z] of [[.67, -.2], [.67, .2], [.98, 0]]) kar.add(groep({ pos: [0, Y, Z] }, balkje(1.9, .18, L[Math.round(Y * 10) % 5]))); kar.add(stok([.85, .45, .2], [1.6, .15, .2], .04, houtL), stok([.85, .45, -.2], [1.6, .15, -.2], .04, houtL)); g.add(kar);
    // waslijn
    if (p.H(.2, 20, -2.6) > 1.5) { const a = [-3.1 * f, 1.35, -.2 * f], b = [-2.0 * f, 1.35, .62 * f]; g.add(stok([a[0], 0, a[2]], a, .04, houtD), stok([b[0], 0, b[2]], b, .04, houtD), stok(a, b, .012, houtL)); [0xf4f0e4, 0xe0a840, 0x5aa89a].forEach((c, i) => { const u = .22 + i * .28; g.add(groep({ pos: [mix(a[0], b[0], u), 1.08, mix(a[2], b[2], u)], rot: [0, -.64, 0] }, pers([[-.16, .26], [.16, .26], [.17, -.24], [0, -.2], [-.17, -.26]], .03, stof(c, { dubbel: true })))); }); }
    for (const [X, Z, h2] of [[3.0, .1, .3], [2.9, 1.1, .22], [.4, 2.7, .3], [-3.0, 1.9, .24], [2.7, -1.0, .4]]) g.add(groep({ pos: [X * f, 0, Z * f] }, stronk({ h: h2, r: .26, zaad: Math.round(X * 9), mos: s.mos }))); g.add(ton(1.1, { pos: [.62 * f, 0, -.75 * f] }), kist(.5, .4, .42, { pos: [-.15 * f, 0, .2 * f], rot: [0, .4, 0] })); krans(p, k, R * 1.0, 26, { open: .3 }); p.klaar();
  },

  /* de elfenpoort: twee verstrengelde zilverbomen vormen een spitsboog met een vlies van licht, op een rond terras met lampen */
  elfenpoort(k, x, y, r) {
    const p = plaats(k, x, y, r), { g, rn, R, zet } = p, s = k.thema.s, q = klem(Math.min(R / 3.3, p.H(-.6, r * .6) / 5.6), .5, 1.25), T = groep({ schaal: q, pos: [0, 0, -.35 * R / 3.3] }), wit = s.nacht ? 0xc8c4e4 : 0xe6e0d0, st = tinten(wit, 5, .07), zb = stof(0xd4d2c4, { ruw: .6 }), kl = s.elf ?? [0x2f6a58, 0x57a07c, 0x9ad4a4, 0xd8f4cc, 0xffffff];
    // terras: drie ringen stenen
    for (const [Rr, h, n] of [[2.95, .14, 30], [2.3, .3, 24], [1.7, .46, 18]]) { T.add(cilinder(Rr * .97, Rr, h, st[2], { pos: [0, h / 2 - .02, .1], zijden: 40 })); for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU; T.add(blok(TAU * Rr / n * .94, h * 1.0, .32, st[i % 5], { pos: [Math.sin(a) * (Rr - .1), h / 2, Math.cos(a) * (Rr - .1) + .1], rot: [0, a, 0] })); } } for (let i = 0; i < 14; i++) { const a = i * 2.4, d = .42 * Math.sqrt(i); T.add(blok(.42, .05, .36, st[(i * 2) % 5], { pos: [Math.cos(a) * d, .47, .1 + Math.sin(a) * d], rot: [0, rn() * 6, 0] })); }
    // de boog van twee bomen
    for (const z of [-1, 1]) { const m = z < 0 ? zb : stof(0xc8c0b0, { ruw: .6 }); T.add(stam([[z * 1.55, .2, 0], [z * 1.62, 1.4, .05 * z], [z * 1.38, 2.7, 0], [z * .75, 3.9, -.05 * z], [-z * .12, 4.75, 0], [-z * .75, 5.25, 0]], [.36, .26, .22, .18, .12, .05], m, { zijden: 16, stappen: 40, ribbels: 5, diep: .14, draai: 1.6 })); T.add(stam([[z * 1.95, .1, .25], [z * 1.42, 1.0, .3], [z * 1.78, 1.9, -.12], [z * 1.2, 2.9, .22], [z * .95, 3.6, -.1], [z * .2, 4.45, .12]], [.17, .13, .11, .09, .07, .03], m, { zijden: 9, stappen: 40, ribbels: 3 })); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + z; T.add(stam([[z * 1.55 + Math.cos(a) * .2, .55, Math.sin(a) * .2], [z * 1.55 + Math.cos(a) * .55, .5, Math.sin(a) * .5], [z * 1.55 + Math.cos(a) * 1.05, .22, Math.sin(a) * .85]], [.15, .11, .04], m, { zijden: 7, stappen: 6 })); } }
    // vlies van licht
    const c = document.createElement('canvas'); c.width = c.height = 256; const cg = c.getContext('2d'), v = cg.createRadialGradient(128, 140, 6, 128, 128, 150); v.addColorStop(0, '#ffffff'); v.addColorStop(.16, '#d8fff6'); v.addColorStop(.42, '#58d4dc'); v.addColorStop(.72, '#2f7cd0'); v.addColorStop(1, '#3a3aa8'); cg.fillStyle = v; cg.fillRect(0, 0, 256, 256); for (let i = 0; i < 46; i++) { cg.strokeStyle = `rgba(255,255,255,${.1 + rn() * .35})`; cg.lineWidth = 1 + rn() * 3; const a0 = rn() * TAU, rr = 12 + rn() * 118; cg.beginPath(); for (let j = 0; j < 14; j++) { const a = a0 + j * .12, d = rr - j * 2.2; cg.lineTo(128 + Math.cos(a) * d, 132 + Math.sin(a) * d); } cg.stroke(); } const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const sh = pers([[-1.3, .45], [1.3, .45], [1.32, 1.6], [0, 4.45, 1.15, 3.3], [-1.32, 1.6, -1.15, 3.3]], .02, stof(0xffffff), { rand: 0 }), uvp = sh.geometry.attributes.position, uv = sh.geometry.attributes.uv; for (let i = 0; i < uvp.count; i++) uv.setXY(i, (uvp.getX(i) + 1.6) / 3.2, (uvp.getY(i) - .3) / 4.3); sh.material = new THREE.MeshStandardMaterial({ map: tx, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .4, transparent: true, opacity: .93, roughness: .4 }); sh.castShadow = false; T.add(sh);
    for (const [Y, m, a] of [[2.0, 6.0, .32], [.9, 4.4, .22]]) { const l = gloed(0x7af0ea, m, a, { kern: .001 }); l.position.set(0, Y, .5); T.add(l); }
    // kroon van zilverblad, gouden bladeren en hanglampjes
    const w = []; for (let i = 0; i < 11; i++) { const u = i / 10, a = PI * u, sz = .5 + .3 * Math.sin(a) + .12 * rn(); w.push([Math.cos(a) * 1.75, 3.2 + Math.sin(a) * 1.75, -.25 + (rn() - .5) * .5, sz, sz * .8, sz]); } T.add(kroon(w, { kleuren: kl, blad: .24, n: 20, zaad: 6, spreid: .3, ruig: .25 })); T.add(ranken(w.flatMap(c2 => [0, 1].map(() => [c2[0] * 1.02 + (rn() - .5) * .5, c2[1] - c2[4] * .6, .35, .5 + rn() * .9])).filter(c2 => Math.abs(c2[0]) > .9), { kleuren: kl.slice(0, 4), bloem: 0xffffff }));
    T.add(pers([[0, -.5], [0, .5, .46, -.05], [0, -.5, -.46, -.05]], .12, goud, { rand: .04, pos: [0, 4.6, .22] }), bol(.13, lichtgevend(0xa8fff4, 1.1), { pos: [0, 4.56, .33] })); for (const z of [-1, 1]) for (const [X, Y] of [[1.5, 2.3], [1.12, 3.3]]) T.add(pers([[0, -.28], [0, .28, .26, 0], [0, -.28, -.26, 0]], .07, goud, { rand: .02, pos: [z * X, Y, .3], rot: [0, 0, z * .5] }));
    // zuiltjes met kristallampen op de rand van het terras
    for (const a of [-2.2, -1.25, -.62, .62, 1.25, 2.2]) { const X = Math.sin(a) * 2.5, Z = Math.cos(a) * 2.35 + .1; T.add(groep({ pos: [X, .16, Z] }, draai([[.17, 0], [.1, .12], [.075, .7], [.14, .86]], st[1], { zijden: 12, stappen: 12 }), D.kei({ r: .001, fijn: 0 }), new THREE.Mesh(new THREE.OctahedronGeometry(.16), lichtgevend(0x8af4ec, 1)))); const kr = T.children[T.children.length - 1].children[2]; kr.position.y = 1.08; kr.scale.y = 1.6; const l = gloed(0x7af0ea, 1.5, .5, { kern: .001 }); l.position.set(X, 1.25, Z); T.add(l); }
    g.add(vlek(R * 1.0, R * .9, s.mosK[1], { kleur2: s.mosK[2], dekking: .6 }), T); for (let i = 0; i < 4; i++) zet(samen(groep({}, blok(.62, .08, .4, st[i % 5]))), Math.sin(i * 1.4) * .16, .04, (2.75 + i * .5) * q, 1, rn() * .5); krans(p, k, R * .98, 34, { open: .3 }); p.klaar(); for (let i = 0; i < 16; i++) { const a = rn() * TAU, d = rn() * 2.2; los(k, x, y, Math.cos(a) * d, .8 + rn() * 4 * q, .6 + rn(), 0xdffffa, .22 + rn() * .25, .95); }
  },

  /* de zwammenkring: een heksenkring van reuzenpaddenstoelen rond een offersteen met een blauwe vlam, en een bewoonde zwam met deur, raampjes en schoorsteen */
  zwammenkring(k, x, y, r) {
    const p = plaats(k, x, y, r), { g, rn, R, zet } = p, s = k.thema.s, f = R / 3.1, G = s.zwamK?.[2], H = p.H(-1.2, r * .55), hoed = s.kringK ?? [0xd23c28, 0xe8a03a, 0xb84a8a, 0xd8582c], stip = 0xfff4e0; g.add(vlek(R * 1.0, R * .92, s.mosK[1], { kleur2: s.mosK[2], dekking: .8 }), vlek(R * .5, R * .45, s.mosK[2], { kleur2: s.verf.gras[3], dekking: .7 }));
    // het zwamhuis
    const q = klem(H / 5, .55, 1.1) * f, hs = groep({ pos: [-.1 * f, 0, -1.35 * f], schaal: q }), steel = stof(0xf2e6cc); hs.add(draai([[1.2, 0], [1.06, .25], [.92, 1.0], [.86, 1.9], [.98, 2.6]], steel, { zijden: 34 }), draai([[.7, 2.55], [1.2, 2.4], [1.6, 2.32]], stof(0xe4cfa4), { zijden: 40, stappen: 8 }), draai([[.9, 1.62], [1.32, 1.42], [1.02, 1.74]], steel, { zijden: 34, stappen: 8 }));
    hs.add(draai([[1.56, 2.3], [1.68, 2.4], [1.62, 2.8], [1.2, 3.5], [.6, 3.95], [.001, 4.1]], mat(hoed[0], { ruw: .45 }), { zijden: 44, stappen: 26 })); for (let i = 0; i < 17; i++) { const u = [.32, .32, .32, .62, .62, .62, .62, .62, .88, .88, .88, .88, .88, .88, .88, 0, .32][i], a = i * 2.39996, X = 1.62 * u, Y = 4.1 - Math.pow(u, 2.1) * 1.62 + (u > .8 ? .08 : .02); hs.add(bol(.13 + .09 * rn(), stof(stip), { pos: [Math.cos(a) * X, Y - .03, Math.sin(a) * X], schaal: [1.1, .55, 1.1] })); }
    hs.add(deur(.62, 1.05, { kleur: 0x4f7a3c, lijst: houtD, pos: [-.1, .05, 1.0], rot: [-.09, 0, 0] }), raam(.3, .36, { spits: false, lijst: houtD, pos: [-.76, .75, .66], rot: [0, -.8, 0] }), raam(.3, .36, { spits: false, lijst: houtD, pos: [.72, .75, .7], rot: [0, .75, 0] }), raam(.32, .4, { spits: false, lijst: houtD, pos: [.42, 2.82, 1.42], rot: [-.35, .28, 0] })); const l = lamp(1.2); l.position.set(.46, 1.5, 1.12); hs.add(l, stok([.3, 1.52, .75], [.48, 1.54, 1.14], .025, houtD)); for (let i = 0; i < 3; i++) hs.add(blok(.75 - i * .02, .1, .34, stof(0xa8a498), { pos: [Math.sin(i * 2) * .08, .03, 1.25 + i * .36] })); hs.add(groep({ pos: [-.8, 3.2, -.1], rot: [0, 0, .12] }, cilinder(.16, .18, .85, stof(0x9a7a64), { zijden: 10, pos: [0, .25, 0] }), kegel(.27, .2, stof(0x5a4438), { pos: [0, .8, 0], zijden: 10 }))); g.add(hs);
    // de kring
    const n = 11; for (let i = 0; i < n; i++) { const a = PI * -.1 + i / (n - 1) * PI * 1.2, X = Math.cos(a) * 2.5 * f, Z = Math.sin(a) * 2.0 * f - .05, h0 = [1.25, .8, .7, .5, .55, .5, .5, .6, .85, .95, 1.35][i], hh = Math.min(h0 * f, p.H(Z, 14, X) / 1.35), kl = hoed[i % hoed.length]; if (Math.abs(X) < .5 * f) continue; g.add(groep({ pos: [X, 0, Z], rot: [0, rn() * 6, 0] }, zwam({ h: hh, r: hh * (.6 + .12 * rn()), hoed: G ? [0x4fdcec, 0xa88aff, 0x5af0b8][i % 3] : kl, stip: G ? 0xe4ffff : stip, stippen: 10, zaad: i, gloei: G ? 0x7ae8f0 : null, lamel: G ? 0xc8fbff : null, buig: (rn() - .5) * .25, kraag: true, zijden: 22, dik: .22 }))); if (G) { const c = gloed([0x4fdcec, 0xa88aff, 0x5af0b8][i % 3], hh * 2.4, .4, { kern: .001 }); c.position.set(X, hh, Z + .3); g.add(c); } const kz = zwamgroep({ n: 3, h: .28, r: .15, zaad: i, hoed: kl, stip }); kz.position.set(X * 1.12, 0, Z * 1.1 + .25); g.add(kz); }
    // offersteen met vlam
    const st = tinten(s.steen[0], 4, .1), al = groep({ pos: [1.15 * f, 0, 1.0 * f], schaal: .85 }, blok(1.05, .3, .8, st[0], { pos: [0, .14, 0] }), blok(1.3, .16, 1.0, st[2], { pos: [0, .36, 0], rot: [0, .06, 0] }), draai([[.1, 0], [.3, .1], [.33, .2]], zilver, { pos: [0, .44, 0], zijden: 18, stappen: 8 }), draai([[.001, 0], [.17, .16], [.09, .4], [.001, .62]], lichtgevend(0x6ae8ff, 1.1), { pos: [0, .54, 0], zijden: 12, stappen: 10 })); const bl = gloed(0x6ae8ff, 3, .6, { kern: .001 }); bl.position.set(0, .85, .1); al.add(bl); g.add(al); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, m = zwam({ h: .13 + rn() * .08, r: .09, hoed: 0xf8f0dc, steel: 0xffffff, zijden: 7 }); m.position.set(1.15 * f + Math.cos(a) * .95 * f, 0, 1.0 * f + Math.sin(a) * .8 * f); g.add(m); }
    krans(p, k, R * 1.0, 32, { open: .3 }); p.klaar(); for (let i = 0; i < 12; i++) los(k, x, y, (rn() - .5) * 4 * f, .5 + rn() * 2.4, rn() * 2 * f, 0xe8fff0, .25, .85); for (let i = 0; i < 3; i++) los(k, x, y, -.95 * q - .1 * i, 4.5 * q + i * .35, -1.5 * f, 0xf4f0ea, .7 + i * .4, .2);
  },

  /* de boomhutten: drie oude bomen met hutten op platforms, touwbruggen, ladders, takel en lantaarns */
  boomhutten(k, x, y, r) {
    const p = plaats(k, x, y, r), { g, rn, R, zet } = p, s = k.thema.s, f = R / 4, H = p.H(-1.2, r * .8), v = klem(H / 7.2, .5, 1.1), bk = s.schors ?? 0x6e5038, pl = tinten(0xb08450, 5, .12), dk = tinten(s.hutdak2 ?? 0xb98a44, 6, .14); g.add(vlek(R * .98, R * .85, s.verf.bosdonker, { kleur2: s.mosK[1], dekking: .5 }));
    const B = [[-2.35 * f, .15 * f, 2.1 * v, 1.12], [.25 * f, -1.35 * f, 3.0 * v, 1.25], [2.4 * f, .35 * f, 1.75 * v, 1.08]], top = [];
    B.forEach(([X, Z, h, P], i) => {
      const T = groep({ pos: [X, 0, Z] }), st = wortelstam(h + 2.3 * v, .52, .3, { kleur: bk, zaad: i + 3, zijden: 20, stappen: 16, ribbels: 6, wortels: 7, buig: .25 }), t = st.userData.top; T.add(st);
      // platform met schoren, planken en leuning
      T.add(plankvloer(P, { y: h, kleuren: pl })); for (let j = 0; j < 7; j++) { const a = -1.9 + j * .63; T.add(stok([Math.sin(a) * .4, h - .85, Math.cos(a) * .4], [Math.sin(a) * P * .92, h - .1, Math.cos(a) * P * .92], .05, houtD)); } T.add(leuning('hek', P - .04, h, -1.55, -.38, { h: .36, m: pl[1], m2: houtD, n: 7 }), leuning('hek', P - .04, h, .38, 1.55, { h: .36, m: pl[2], m2: houtD, n: 7 }));
      // hut: planken wand, deur, raam en rieten kegeldak
      const Rh = P * .62; for (let j = 0; j < 17; j++) { const a = -1.95 + j * .244; T.add(doos(TAU * Rh / 25, 1.0, .07, pl[(j * 3) % 5], { pos: [Math.sin(a) * Rh, h + .5, -.12 + Math.cos(a) * Rh], rot: [0, a, 0], rond: .015 })); } T.add(cilinder(Rh * .95, Rh * .95, 1, houtD, { pos: [0, h + .5, -.12] }), deur(.4, .74, { kleur: 0x5a3a22, lijst: houtD, pos: [-.12, h, Rh - .08] }), raam(.24, .26, { spits: false, lijst: houtD, pos: [Math.sin(.85) * Rh, h + .42, -.12 + Math.cos(.85) * (Rh + .03)], rot: [0, .85, 0] })); T.add(groep({ pos: [0, 0, -.12] }, kegeldak({ y: h + .95, R: P * 1.02, h: 1.15, kleuren: dk, soort: 'blad', rijen: 7, kern: houtD })), bol(.09, goud, { pos: [0, h + 2.12, -.12] }));
      const la = lamp(1.1); la.position.set(P * .78, h + .74, P * .55); T.add(stok([P * .74, h, P * .52], [P * .78, h + .78, P * .55], .03, houtD), la);
      // kroon erachter en erboven
      const w = toefen(rn, t[0], h + 2.75 * v, t[2] - .85, 1.55 * f, { plat: .72, n: 9, laag: -.1 }); T.add(kroon(w, { kleuren: s.kruin[i % s.kruin.length], blad: .28, n: 16, zaad: i + 2 })); T.add(ranken(w.slice(1).flatMap(c => [0, 1].map(() => [c[0] + (rn() - .5) * c[3], c[1] - c[4] * .6, c[2] + c[5] * .6, .4 + rn() * .8])).filter(c => Math.abs(c[0]) > .7), { kleuren: s.kruin[0].slice(0, 4), bloem: s.rankbloem })); g.add(T); top.push([X, h, Z, P]);
    });
    // touwbruggen
    const brug = (a, b, zak) => { const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, A = [a[0] + ux * a[3] * .96, a[1], a[2] + uz * a[3] * .96], C2 = [b[0] - ux * b[3] * .96, b[1], b[2] - uz * b[3] * .96], n = 11, hk = -Math.atan2(uz, ux), pt = (u, h, z) => [mix(A[0], C2[0], u) - uz * z, mix(A[1], C2[1], u) - Math.sin(u * PI) * zak + h, mix(A[2], C2[2], u) + ux * z]; for (let i = 0; i < n; i++) { const [X, Y, Z] = pt((i + .5) / n, 0, 0); g.add(doos(L * .055, .06, .56, pl[i % 5], { pos: [X, Y, Z], rot: [0, hk, 0], rond: .01 })); } for (const z of [-.28, .28]) { g.add(buis([0, .25, .5, .75, 1].map(u => pt(u, .42, z)), .022, houtL), buis([0, .25, .5, .75, 1].map(u => pt(u, .02, z)), .022, houtL)); for (let i = 1; i < 8; i++) g.add(stok(pt(i / 8, 0, z), pt(i / 8, .42, z), .011, houtL)); } }; brug(top[0], top[1], .3); brug(top[1], top[2], .35);
    // ladders, takel en grondgoed
    const ladder = (X, Z, h, kant) => { const L = groep({ pos: [X, 0, Z] }); for (const z of [-.17, .17]) L.add(stok([z, 0, .42], [z, h + .3, 0], .032, houtL)); for (let i = 1; i < h / .24; i++) { const u = i * .24 / (h + .3); L.add(stok([-.17, i * .24, .42 * (1 - u)], [.17, i * .24, .42 * (1 - u)], .026, hout)); } g.add(L); }; ladder(top[0][0] + .05, top[0][2] + top[0][3] * .98, top[0][1]); ladder(top[2][0] - .1, top[2][2] + top[2][3] * .98, top[2][1]);
    { const [X, h, Z, P] = top[2], bx = X + P + .35; g.add(stok([X + P * .5, h + .1, Z + .3], [X + P * .5, h + 1.2, Z + .3], .045, houtD), stok([X + P * .5, h + 1.15, Z + .3], [bx, h + 1.05, Z + .4], .04, houtD), stok([bx - .05, h + 1.05, Z + .4], [bx - .05, .75, Z + .4], .014, houtL), ton(.7, { pos: [bx - .05, .42, Z + .4] })); }
    g.add(groep({ pos: [.1 * f, 0, 1.35 * f] }, vuur(.85))); for (const [X, Z, a] of [[-.75, 1.4, 1.4], [.3, 2.15, .2], [.95, 1.15, -1.2]]) g.add(groep({ pos: [X * f, .14, Z * f], rot: [0, a, 0] }, cilinder(.14, .14, .9, pl[0], { rot: [0, 0, PI / 2], zijden: 10 }))); g.add(kist(.42, .36, .36, { pos: [-1.35 * f, 0, 1.6 * f], rot: [0, .5, 0] }), ton(.95, { pos: [-1.0 * f, 0, -.1 * f] })); g.add(banier(.5, .95, { kleur: 0x2f6ad0, rand: goud, teken: 'blad', pos: [.25 * f, 3.0 * v - .06, -1.35 * f + 1.28] }));
    krans(p, k, R * .98, 30, { open: .3 }); p.klaar();
  }
};

const thema = {
  id: 'bos', korrel: 7, hout: 0x8a6238, dak: 0x3f6fd0, muur: 0xb8b4a4,
  sfeer(d) { const n = kiesSfeer(d), s = SFEREN[n], gg = G_.GROOT[d.nr]; s.grondF ??= D.grondverf(s.verf); return { s, sfeernaam: n, ...(s.fijn ? { fijn: s.fijn } : {}), steen: s.steen, rots: s.rots, mos: s.mos, licht: s.licht, nabewerking: s.nabewerking, water: { rand: 1, ...s.water, ...(gg ? { schilder: G_.waterschilder, diep: gg.diep ?? 16, peil: gg.peil ?? 5 } : {}) }, brug: gg ? G_.brug : null, plekken: gg ? G_.plekken : null, dichtp: s.dichtp, grond: s.grondF }; },
  hoogte(x, y, k) { if (G_.van(k) && !k._rond) G_.rond(k); return D.relief(k, k.thema.s.relief)(x, y); },
  grond() {},
  schilder(g, k) { const s = k.thema.s; G_.bloemgrond(g, k); D.schilderen(g, k, { blad: s.blad, bladKans: s.bladKans, bladPad: s.bladPad, halmDonker: s.halm?.[0], halmLicht: s.halm?.[1] }); },
  bouw(k) {
    const s = k.thema.s, n = k.thema.sfeernaam, d = dichtheid(k), v = veld(k), r = k.r;
    if (G_.van(k)) G_.waterrand(k); D.klifrand(k, { kleuren: s.klif, mos: s.mosK, nat: G_.van(k)?.kloof ? -16 : 5, ...(G_.van(k)?.kloof ? { stap: 5, steil: 1.1 } : {}) }); G_.bloemzee(k);
    verhaal(k, s); AANKLEDING[n](k, { s, d, v, r });
  },
  uitgang, opening, padrand: D.padrand,
  blikvangers: { ...blikvangers, wereldboom: G_.wereldboom, reuzenzwammen: G_.reuzenzwammen }
};
export default thema;

/* ---------- gedeelde aankleding ---------- */
const pakG = (k, s, o = {}) => {      // onderbegroeiing die elk bos heeft: varens, stenen, hout, gras, oever
  const d = dichtheid(k), v = veld(k), vl = (a, b, m = 40, z = 70) => (x, y) => zacht(a, b, k.ruis.fbm(x / m + z, y / (m * .72), 3));
  plant(k, { maak: varianten(5, z => kei({ r: .62, zaad: z, kleuren: [s.klif[0], s.klif[2]], mos: s.mos, hoekig: .7 })), n: 420, straal: 13, hoog: 15, schaal: [.35, 1.5], waar: (x, y) => .12 + .5 * zacht(.3, .9, v.hel(x, y)) + .2 * d(x, y), groep: [3, 26], steil: 1.6 });
  plant(k, { maak: varianten(3, z => boomlijk({ zaad: z, l: 2 + z * .35, mos: [s.mosK[0], s.mosK[1]], kleur: o.bast ?? 0x6b4a30 })), n: 110, straal: 24, hoog: 15, schaal: [.75, 1.05], waar: (x, y) => .3 });
  plant(k, { maak: varianten(3, z => stronk({ zaad: z, h: .3 + z * .1, mos: s.mos, kleur: o.bast ?? 0x6b4a30 })), n: 80, straal: 12, hoog: 11, schaal: [.8, 1.25] });
  if (o.struik) plant(k, { maak: varianten(4, z => struik(z, o.struik[z % o.struik.length])), n: o.struiken ?? 520, straal: 12, hoog: 16, schaal: [.7, 1.5], waar: (x, y) => .2 + .5 * d(x, y), groep: [3, 24] });
  plant(k, { maak: varianten(5, z => varen({ zaad: z, kleuren: s.varen, l: .7 })), n: o.varens ?? 620, straal: 9, hoog: 9, schaal: [.7, 1.5], waar: (x, y) => vl(.46, .62, 58, 20)(x, y) * .8 + .15 * d(x, y), groep: [5, 26], vrij: { dicht: .55 } });
  plant(k, { maak: varianten(3, z => breedblad({ zaad: z, kleuren: s.breed })), n: 300, straal: 7, hoog: 5, schaal: [.7, 1.4], waar: (x, y) => .25, groep: [3, 14] });
  plant(k, { maak: varianten(5, z => graspol({ zaad: z, n: 11, dik: 1.2, h: .42, kleuren: o.gras ?? [s.verf.gras[0], s.verf.gras[3]] })), n: 5600, straal: 3, hoog: 3, schaal: [.6, 1.25], bezet: false, vrij: { pad: -5, los: true }, steil: 1.2 });
  oever(k, s, o);
};
export function oever(k, s, o = {}) {
  const st = varianten(5, z => kei({ r: .34, zaad: z + 11, plat: .7, kleuren: [s.klif[0], s.klif[2]], mos: s.mos, fijn: 2 })), rand = (a, b) => (x, y) => { const w = k.nat(x, y); return w > a && w < b ? 1 : 0; }, vr = { water: true, dicht: .45 };
  plant(k, { maak: st, n: 5200, straal: 6, hoog: 5, schaal: [.45, 1.6], waar: (x, y) => rand(-5, 9)(x, y) * .55, vrij: vr, steil: 3 }); plant(k, { maak: st, n: 1500, straal: 7, hoog: 0, schaal: [.6, 1.3], waar: (x, y) => rand(-17, -6)(x, y) * .3, vrij: { ...vr, pad: 8 }, steil: 3, dy: 9 });
  plant(k, { maak: varianten(4, z => riet({ zaad: z, l: 1.05, kleuren: s.riet })), n: 2600, straal: 6, hoog: 20, schaal: [.7, 1.2], waar: (x, y) => rand(-3, 10)(x, y) * zacht(.5, .6, k.ruis(x / 40 + 9, y / 30)) * .9, vrij: vr, steil: 3 });
  if (G_.van(k)?.kloof) return;
  const lz = varianten(4, z => lelie({ zaad: z, bloem: z % 2 ? (o.lelie ?? [0xf08ab8, 0xffe6f0]) : null })), l = []; for (let i = 0; i < 1500 && l.length < 60; i++) { const r = rng(k.d.zaad * 5 + i * 3), x = mix(KADER.x0, KADER.x0 + KADER.b, r()), y = mix(KADER.y0, KADER.y0 + KADER.h, r()), w = k.nat(x, y); if (w > -9 || w < -40 || D.padAlle(k, x, y) < 38 || k.blikvangers.some(b => Math.hypot(x - b.x, (y - b.y) * 1.5) < b.r)) continue; if (l.some(q => Math.hypot(q[0] - x, q[1] - y) < 17)) continue; l.push([x, y, .7 + r() * .5]); }
  D.zetAlle(k, lz, l.map(([x, y, q], i) => [i, new THREE.Vector3(x / E, -5 / E / D.COS_ + .02, y / E / SIN_), i, [q, q, q]]));
}
export const bomenin = (k, maak, o = {}) => { const d0 = dichtheid(k), bo = G_.van(k)?.bomen ?? 1, d = (x, y) => d0(x, y) * bo; if (o.reus !== false && !o.waar) plant(k, { maak, n: 260, straal: o.straal ?? 25, hoog: o.hoog ?? 74, schaal: [1.45, 1.9], waar: (x, y) => zacht(.55, .95, d(x, y)) * .8, vrij: { dicht: .7, oever: 4 }, soort: o.soort, steil: 1.1 }); return plant(k, { maak, n: o.n ?? 2600, straal: o.straal ?? 25, hoog: o.hoog ?? 74, schaal: o.schaal ?? [.75, 1.25], waar: o.waar ?? ((x, y) => d(x, y) * (o.kans ?? 1)), vrij: { dicht: o.dicht ?? .68, oever: 4 }, soort: o.soort, steil: 1.1 }); };
export const strepen = (k, n, zaad = 1) => { const r = rng(k.d.zaad * 5 + zaad), l = []; for (let i = 0; i < 400 && l.length < n; i++) { const x = -60 + r() * 1080, y = 90 + r() * 470; if (dichtheid(k)(x, y) > .5 || l.some(q => Math.abs(q[0] - x) < 60)) continue; const b = 34 + r() * 40; l.push([x, y, b, 330 + r() * 120, .7 + r() * .5], [x + b * .8, y + 12, b * .35, 300, .8]); } return l; };
export const plekjes = (k, a, b, m = 46, z = 70) => (x, y) => zacht(a, b, k.ruis.fbm(x / m + z, y / (m * .72) + z, 3));

const AANKLEDING = {
  lente(k, { s, d, v }) {
    const [G1, G2, G3] = s.kruin;
    const m = [...varianten(3, z => eik({ zaad: z, r: 1.55, h: 1.3, kleuren: [G1, G2, G3][z - 1], bollen: 9 })), ...varianten(3, z => eik({ zaad: z + 5, r: 1.3, h: 1.6, plat: 1.05, kleuren: [G2, G1, G3][z - 1], stam: 0x7c6a58, bollen: 8 })), ...varianten(1, z => eik({ zaad: 21, r: 1.1, h: 1, bollen: 7, kleuren: [0xa85a78, 0xd884a4, 0xf4b0c8, 0xffd8e4, 0xfff4f4], stam: 0x5a4038 }))];
    bomenin(k, m, { soort: (x, y, r) => r() < .05 ? 6 : Math.floor(r() * 6) }); bomenin(k, varianten(3, z => wilg({ zaad: z, r: 1.35, h: 1.5, kleuren: [0x3a7a34, 0x6aa83c, 0xa4d24c, 0xdcec7c] })), { n: 3500, waar: (x, y) => { const w = k.nat(x, y); return w > 14 && w < 46 ? .5 : 0; }, straal: 28, hoog: 62, schaal: [.7, 1] });
    plant(k, { maak: varianten(5, z => klokjes({ zaad: z })), n: 5200, straal: 5, hoog: 5, schaal: [.8, 1.3], waar: (x, y) => plekjes(k, .5, .58, 80, 12)(x, y) * .95, bezet: false, groep: [4, 14], vrij: { los: false, dicht: .3 } });
    plant(k, { maak: varianten(5, z => bloemen({ zaad: z, kleuren: [[0xffffff], [0xffffff, 0xffe9f2], [0xffe04a], [0xffffff], [0xf8a8d0, 0xffd0e4]][z - 1], bladen: 6 })), n: 1900, straal: 5, hoog: 4, schaal: [.7, 1.15], waar: plekjes(k, .54, .66, 44, 90), bezet: false, groep: [4, 14] });
    pakG(k, s, { struik: [G2, G1, [0x2a6a38, 0x5a9c3c, 0xe8f0d8, 0xffffff]], bast: 0x6b5238 }); D.bundels(k, strepen(k, 6), 0xfff2b0, .17); D.vliegjes(k, 70, 0xfff6c0, { maat: .3, sterkte: .7, waar: (x, y) => 1 - d(x, y) });
  },
  herfst(k, { s, d }) {
    const P = s.kruin;
    bomenin(k, [...varianten(4, z => eik({ zaad: z, r: 1.55, h: 1.3, kleuren: P[z - 1], bollen: 9, stam: 0x5a3c30 })), ...varianten(4, z => eik({ zaad: z + 7, r: 1.2, h: 1.6, plat: 1.1, kleuren: P[(z + 1) % 4], stam: 0x4e3a36, bollen: 7 })), ...varianten(1, z => spar({ zaad: z, h: 4.4, r: 1.15, kleuren: [0x1f3f38, 0x35624a, 0x6a9458, 0xb8c878] }))], { soort: (x, y, r) => { const q = k.ruis.fbm(x / 95 + 50, y / 70, 2), w = q < .42 ? 1 : q < .52 ? 0 : q < .62 ? 2 : 3; return r() < .07 ? 8 : r() < .72 ? w + (r() < .5 ? 4 : 0) : Math.floor(r() * 8); } });
    plant(k, { maak: varianten(4, z => zwamgroep({ zaad: z, hoed: z % 2 ? 0xd03a24 : 0xb87a3c, stip: z % 2 ? 0xfff6e8 : null, h: .34, r: .2 })), n: 230, straal: 7, hoog: 7, schaal: [.7, 1.3] });
    plant(k, { maak: varianten(4, z => bloemen({ zaad: z, kleuren: [[0xc86ae0, 0xe49cf0], [0xf8c84a], [0xff8a4a], [0xffffff]][z - 1] })), n: 900, straal: 5, hoog: 4, schaal: [.7, 1.1], waar: plekjes(k, .56, .68), bezet: false, groep: [4, 13] });
    pakG(k, s, { struik: [P[1], P[2], P[3]], bast: 0x5a3e30, gras: [0x9a7a2c, 0xf0dc78] }); D.bundels(k, strepen(k, 6), 0xffd890, .2);
    D.vliegjes(k, 60, 0xffd080, { maat: .35, sterkte: .6 });
  },
  sprookje(k, { s, d }) {
    const P = s.kruin;
    bomenin(k, [...varianten(4, z => eik({ zaad: z, r: 1.6, h: 1.7, dik: .42, kleuren: P[z % 3], bollen: 9, stam: 0x4e4a48, wortels: 7 })), ...varianten(2, z => eik({ zaad: z + 9, r: 1.25, h: 2.1, dik: .3, plat: .7, kleuren: P[z % 3], stam: 0x5a5450, wortels: 6 }))], { hoog: 80 });
    const gl = [[0x46d8f0, 0xc8fbff], [0x9a78ff, 0xe4d4ff], [0x4af0b0, 0xd4ffe8]]; const zw = plant(k, { maak: varianten(6, z => zwamgroep({ zaad: z, n: 4 + z % 3, h: .5 + .14 * (z % 3), r: .24, gloei: gl[z % 3][0], hoed: gl[z % 3][0], stip: gl[z % 3][1], lamel: gl[z % 3][1] })), n: 420, straal: 9, hoog: 12, schaal: [.7, 1.6], waar: (x, y) => .25 + .4 * d(x, y), groep: [2, 20] });
    zw.filter((_, i) => i % 2 === 0).slice(0, 70).forEach(([x, y, q, m]) => k.licht(x, y, 8, gl[(m + 1) % 3][0], 2.6 * q, .42));
    plant(k, { maak: varianten(4, z => bloemen({ zaad: z, kleuren: [[0xd8f8ff], [0xb8a0ff, 0xe0d0ff], [0xffffff], [0x8af0e0]][z - 1], hart: 0xfff8c0 })), n: 1500, straal: 5, hoog: 4, schaal: [.7, 1.15], waar: plekjes(k, .52, .64), bezet: false, groep: [4, 14] });
    pakG(k, s, { struik: [P[0], P[2]], bast: 0x4e4640, varens: 900 });
    D.nevel(k, { kleur: 0xd0f4f0, sterkte: G_.van(k) ? .13 : .3, lagen: [.35, .9, 1.6] }); D.bundels(k, strepen(k, 5), 0xc8ffe4, .15); D.vliegjes(k, 120, [0xa0fff0, 0xe0d0ff, 0xfff8c0], { maat: .45, sterkte: .85 });
  },
  naald(k, { s, d }) {
    const P = s.kruin;
    bomenin(k, [...varianten(6, z => spar({ zaad: z, h: 4.2 + (z % 3) * .7, r: 1.12 + (z % 2) * .16, kleuren: P[z % 3], lagen: 9 + z % 3 })), ...varianten(1, z => berk({ zaad: 4, h: 3, r: .85, kleuren: [0x6a7a24, 0xa4a82c, 0xe0cc44, 0xfcec84] }))], { straal: 19, hoog: 88, n: 3600, schaal: [.6, 1.25], dicht: .62, soort: (x, y, r) => r() < .04 ? 6 : Math.floor(r() * 6) });
    plant(k, { maak: varianten(4, z => kaarsen({ zaad: z, kleuren: z % 2 ? [0x9a5ad8, 0xc890f4] : [0xe05aa0, 0xf49ac8], h: .8 })), n: 500, straal: 6, hoog: 13, schaal: [.7, 1.1], waar: plekjes(k, .54, .62, 60, 33), groep: [5, 16] });
    plant(k, { maak: varianten(4, z => klokjes({ zaad: z, h: .26, n: 10, kleuren: [0xa85ac0, 0xc87ad8, 0xe4a4ec] })), n: 2600, straal: 5, hoog: 3, schaal: [.8, 1.2], waar: plekjes(k, .54, .62, 66, 5), bezet: false, groep: [5, 13] });
    pakG(k, s, { struik: [P[2], [0x24503a, 0x3f7a4a, 0x6a9c5a, 0xa8c878]], bast: 0x6a4a38, struiken: 320 }); D.nevel(k, { kleur: 0xeaf4ff, sterkte: .3, lagen: [.5, 1.3], waar: (x, y) => zacht(260, -60, y) }); D.bundels(k, strepen(k, 5), 0xfff0c8, .16);
  },
  berken(k, { s, d }) {
    const P = s.kruin;
    bomenin(k, [...varianten(4, z => berk({ zaad: z, h: 3.4 + z * .15, r: 1, kleuren: P[z % 3], bollen: 9 })), ...varianten(3, z => berk({ zaad: z + 6, stammen: 2 + z % 2, h: 3.2, r: .92, kleuren: P[z % 3] }))], { straal: 17, hoog: 72, n: 4200, dicht: .74, schaal: [.8, 1.3] });
    plant(k, { maak: varianten(4, z => kaarsen({ zaad: z, kleuren: [[0xe85a9c, 0xf890c0], [0xffffff, 0xffe0f0], [0xc870e0, 0xe0a0f4], [0xf0709c, 0xffb4cc]][z - 1] })), n: 520, straal: 6, hoog: 14, schaal: [.75, 1.15], waar: plekjes(k, .52, .62, 60, 33), groep: [6, 18] });
    plant(k, { maak: varianten(5, z => bloemen({ zaad: z, kleuren: [[0xffffff], [0xffffff], [0xffd83a], [0x8ab4ff, 0xb8d0ff], [0xffffff, 0xffc8dc]][z - 1], bladen: 7 })), n: 3400, straal: 5, hoog: 4, schaal: [.7, 1.2], waar: plekjes(k, .47, .6), bezet: false, groep: [5, 15] });
    pakG(k, s, { struik: [P[2], [0x5a8a34, 0x9ac044, 0xf0e8f0, 0xffffff]], bast: 0xd8cfc0, struiken: 300 }); D.bundels(k, strepen(k, 6), 0xfff8d0, .17); D.vliegjes(k, 80, 0xffffe0, { maat: .28, sterkte: .8 });
  },
  schemer(k, { s, d }) {
    const P = s.kruin;
    bomenin(k, [...varianten(4, z => eik({ zaad: z, r: 1.6, h: 1.4, kleuren: P[z % 3], bollen: 9, stam: 0x4a3a4c })), ...varianten(3, z => spar({ zaad: z, h: 4.6, r: 1.15, kleuren: P[z % 3], stam: 0x3a2c3c }))], { soort: (x, y, r) => r() < .3 ? 4 + Math.floor(r() * 3) : Math.floor(r() * 4) });
    const pal = samen(lantaarnpaal()); D.zetAlle(k, [pal], lantaarns(k).map(([x, y], i) => [0, k.punt(x, y), i % 2 ? .3 : PI - .3, [1, 1, 1]])); lantaarns(k).forEach(([x, y], i) => { k.licht(x + (i % 2 ? 7 : -7), y, 27, 0xffb850, 4.6, .55); k.bezetten(x, y, 8); });
    plant(k, { maak: varianten(3, z => zwamgroep({ zaad: z, n: 5, h: .42, r: .2, gloei: 0xffa060, hoed: 0xff9a5a, stip: 0xffe8c0, lamel: 0xffe0b0 })), n: 110, straal: 8, hoog: 9, schaal: [.7, 1.3] }).slice(0, 34).forEach(([x, y, q]) => k.licht(x, y, 7, 0xff9a50, 2 * q, .35));
    plant(k, { maak: varianten(4, z => bloemen({ zaad: z, kleuren: [[0xe8d8ff], [0xb090ff, 0xd8c4ff], [0xffffff], [0xffb4d0]][z - 1], hart: 0xfff0a0 })), n: 1500, straal: 5, hoog: 4, schaal: [.7, 1.15], waar: plekjes(k, .52, .64), bezet: false, groep: [4, 14] });
    pakG(k, s, { struik: [P[0], P[2]], bast: 0x4a3a44 }); D.nevel(k, { kleur: 0xc8a8e8, sterkte: .26, lagen: [.4, 1.1] }); D.vliegjes(k, 210, [0xffe070, 0xfff0a0, 0xd8ff80], { maat: .5, sterkte: 1 });
  }
};
export function lantaarnpaal() { const h = stof(0x5a4034), g = new THREE.Group(); g.add(buis([[0, 0, 0], [.03, .7, 0], [-.02, 1.35, 0], [.1, 1.72, 0], [.38, 1.78, 0]], .055, h), buis([[0, 1.2, 0], [.14, 1.42, 0], [.24, 1.74, 0]], .03, h), kegel(.16, .22, h, { pos: [0, .08, 0], zijden: 8 })); const l = lamp(1.25); l.position.set(.36, 1.74, 0); l.traverse(x => { if (x.userData.bord) x.visible = false; }); g.add(l); return g; }

/* uitgang: twee wachters van levend hout met een blauw bladdak en het blauwe vaandel */
function uitgang(k, u) {
  const s = k.thema.s, maak = sch => { const g = new THREE.Group(), bk = s.schors ?? 0x7a5a3c; g.add(D.wortelstam(2.0, .46, .4, { kleur: bk, zaad: 4, zijden: 16, wortels: 7, buig: 0 }), plankvloer(.66, { y: 2.05, kleuren: tinten(0xb08450, 4, .1) }), ...[-2.3, -.8, .8, 2.3].map(a => stok([Math.sin(a) * .5, 2.05, Math.cos(a) * .5], [Math.sin(a) * .5, 2.75, Math.cos(a) * .5], .045, houtD)), kegeldak({ y: 2.68, R: .92, h: 1.05, kleuren: tinten(0x3a6ad8, 6, .16), soort: 'blad', rijen: 6 }), bol(.09, goud, { pos: [0, 3.78, 0] }), banier(.5, .95, { kleur: 0x2f62cc, rand: goud, teken: 'blad', pos: [0, 1.95, .56] })); const l = lamp(1.1); l.position.set(0, 2.72, .2); g.add(l); g.scale.setScalar(sch); const q = new THREE.Group(); q.add(g); return samen(q); };
  for (const z of [-1, 1]) { const x = u.x - Math.sin(u.hoek) * 44 * z, y = u.y + Math.cos(u.hoek) * 44 * z; if (k.pad(x, y) < 33 || k.plek(x, y) < 34) continue; const h = D.ruimte(k, x, y, 15, 90), sch = Math.min(1, (h - 2) / 66); if (sch < .5) continue; k.zet(maak(sch), x, y); k.bezetten(x, y, 20); (k._zicht ??= []).push([x, y - 8, 15]); }
}
/* kleine taferelen: tekenen van leven op open plekjes */
function verhaal(k, s) {
  const kl = tinten(0x9a6a3c, 4, .13), st = tinten(s.steen[0], 4, .12), G = (...a) => groep({}, ...a);
  const t = [
    () => { const g = G(kei({ r: .55, plat: .7, zaad: 6, kleuren: [s.klif[1], s.klif[2]], mos: s.mos })); const z = zwaard(1.15); z.position.set(.05, 1.45, 0); z.rotation.z = PI - .16; g.add(z); g.add(schild(.3, { kleur: 0x2f6ad0, rand: zilver, pos: [.62, .24, .3], rot: [-.5, .5, 0] })); return g; },      // het vergeten zwaard
    () => { const g = G(D.vuur(.9)); for (const [x, z, a] of [[-.85, .1, 1.4], [.1, .85, .05], [.85, .15, -1.3]]) g.add(groep({ pos: [x, .13, z], rot: [0, a, 0] }, cilinder(.13, .13, .8, kl[1], { rot: [0, 0, PI / 2], zijden: 10 }), cilinder(.1, .1, .82, stof(0xe0bc84), { rot: [0, 0, PI / 2], zijden: 10 }))); g.add(ton(.7, { pos: [-.75, 0, -.55] })); return g; },
    () => { const g = G(cilinder(.5, .54, .5, st[1], { pos: [0, .25, 0], zijden: 18 }), cilinder(.4, .4, .03, lichtgevend(0x3a90b0, .25), { pos: [0, .46, 0], zijden: 18 })); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; g.add(blok(.28, .2, .2, st[i % 4], { pos: [Math.sin(a) * .47, .52, Math.cos(a) * .47], rot: [0, a, 0] }), blok(.29, .22, .12, st[(i + 2) % 4], { pos: [Math.sin(a + .2) * .51, .22, Math.cos(a + .2) * .51], rot: [0, a + .2, 0] })); } for (const x of [-.5, .5]) g.add(stok([x, .4, 0], [x, 1.35, 0], .045, houtD)); g.add(stok([-.55, 1.12, 0], [.55, 1.12, 0], .06, houtL), stok([0, 1.12, 0], [0, .85, 0], .015, houtL), draai([[.08, 0], [.11, .18]], hout, { pos: [0, .7, 0], zijden: 10 }), kegeldak({ y: 1.28, R: .78, h: .55, kleuren: tinten(s.hutdak ?? 0x9a6a3c, 5, .14), soort: 'blad', rijen: 4 })); return g; },      // de put
    () => { const g = groep({ rot: [0, .4, 0] }), kr = groep({ pos: [0, .42, 0], rot: [0, 0, -.42] }, doos(1.3, .08, .75, kl[0]), doos(1.3, .28, .06, kl[1], { pos: [0, .16, .36] }), doos(1.3, .28, .06, kl[2], { pos: [0, .16, -.36] }), doos(.06, .28, .75, kl[3], { pos: [-.64, .16, 0] })); g.add(kr, ring(.32, .05, houtD, { pos: [-.35, .34, .48], zijden: 18 }), ring(.32, .05, houtD, { pos: [.95, .05, .5], rot: [PI / 2 - .1, 0, 0], zijden: 18 })); for (let i = 0; i < 3; i++) g.add(doos(.58, .045, .035, houtL, { pos: [-.35, .34, .48], rot: [0, 0, i * PI / 3] }), doos(.58, .045, .035, houtL, { pos: [.95, .05, .5], rot: [PI / 2 - .1, 0, i * PI / 3] })); for (let i = 0; i < 9; i++) g.add(bol(.09, stof([0xd8402c, 0xe8a030, 0x9ac040][i % 3]), { pos: [.75 + (i % 4) * .15, .08, -.25 + (i % 3) * .2 + i * .02] })); g.add(kist(.36, .3, .32, { pos: [.7, 0, -.6], rot: [0, .5, 0] })); return g; },      // omgevallen appelkar
    () => { const g = new THREE.Group(); for (const [x, z, h] of [[-.55, 0, 1], [.05, -.25, 1.15], [.6, .08, .92]]) { g.add(doos(.44, .07, .4, houtD, { pos: [x, .26, z] }), stok([x - .15, 0, z], [x - .15, .24, z], .03, houtD), stok([x + .15, 0, z], [x + .15, .24, z], .03, houtD)); for (let i = 0; i < 5; i++) g.add(draai([[.22 * (1 - i * .16) * h, 0], [.25 * (1 - i * .17) * h, .07], [.2 * (1 - i * .17) * h, .13]], stof(i % 2 ? 0xd8a848 : 0xe8c068), { pos: [x, .3 + i * .115 * h, z], zijden: 16, stappen: 6 })); g.add(cilinder(.05, .05, .05, stof(0x3a2818), { pos: [x, .42, z + .22 * h], rot: [PI / 2, 0, 0], zijden: 8 })); } return g; },      // bijenkorven
    () => { const g = new THREE.Group(); g.add(pers([[-.75, -.55], [.75, -.5], [.7, .55], [-.7, .5]], .03, stof(0xf4ece0), { rot: [-PI / 2, 0, 0], pos: [0, .04, 0] })); for (let i = 0; i < 4; i++) g.add(doos(1.42, .02, .1, stof(0xd0483a), { pos: [0, .062, -.4 + i * .27] }), doos(.12, .021, 1.0, stof(0xd0483a), { pos: [-.5 + i * .33, .063, 0] })); g.add(draai([[.16, 0], [.24, .22]], stof(0xb88848), { pos: [.32, .06, -.2], zijden: 14 }), ring(.2, .02, stof(0x8a5e30), { pos: [.32, .28, -.2], zijden: 16 }), draai([[.001, 0], [.07, .02], [.07, .16], [.03, .22], [.03, .3]], stof(0x3f7a4a), { pos: [-.3, .06, -.15], zijden: 10 }), bol(.09, stof(0xe0a850), { pos: [-.05, .12, .2], schaal: [1.5, .8, 1] }), bol(.07, stof(0xd8402c), { pos: [.2, .13, .2] }), bol(.07, stof(0xd8402c), { pos: [.35, .3, -.2] })); return g; },      // vergeten picknick
    () => { const g = new THREE.Group(); let y = 0; [.42, .33, .26, .2, .14, .09].forEach((q, i) => { g.add(bol(q, stof([s.steen[0], s.klif[2], s.steen[1]][i % 3]), { pos: [Math.sin(i * 2) * .05, y + q * .5, Math.cos(i * 3) * .04], schaal: [1.15, .55, 1] })); y += q * .98; }); return g; },      // steenmannetje
    () => { const g = new THREE.Group(), z = tinten(s.steen[1], 4, .08); for (const x of [-.72, .72]) for (let i = 0; i < (x < 0 ? 6 : 4); i++) g.add(blok(.36, .27, .36, z[(i * 3) % 4], { pos: [x + (i % 2) * .03, .13 + i * .265, 0] })); for (let i = 0; i < 4; i++) { const a = PI - i * .36; g.add(blok(.3, .3, .34, z[i], { pos: [Math.cos(a) * .72, 1.62 + Math.sin(a) * .7, 0], rot: [0, 0, a - PI / 2] })); } g.add(blok(.34, .27, .36, z[1], { pos: [.35, .1, .65], rot: [.3, .5, 0] }), blok(.3, .25, .36, z[2], { pos: [1.15, .1, .4], rot: [0, .9, .2] })); g.add(D.ranken([[-.72, 1.6, .2, 1.1], [-.4, 2.1, .2, .8], [-.6, 1.9, .2, 1.2], [.72, 1.05, .2, .8]], { kleuren: s.kruin[0].slice(0, 4), bloem: s.rankbloem })); return g; },      // ruïneboog
    () => { const g = G(stok([0, 0, 0], [.03, 1.35, 0], .055, houtD)); [[1.12, .16, 1], [.86, -.12, -1]].forEach(([y, a, z], i) => g.add(pers([[-.36, -.1], [.28, -.1], [.42, 0], [.28, .1], [-.36, .1]], .06, kl[i], { pos: [z * .16, y, .07], rot: [0, z < 0 ? PI : 0, a] }))); const l = lamp(1.2); l.position.set(-.2, 1.3, .04); g.add(stok([0, 1.3, 0], [-.24, 1.32, .04], .02, houtD), l, kei({ r: .2, zaad: 3, kleuren: [s.klif[1], s.klif[2]], mos: s.mos })); return g; }      // wegwijzer
  ];
  const r = rng(k.d.zaad + 9), n = k.d.nr > 800 ? 9 : 7, l = D.zoekplekken(k, n, 17, 32, { uit: 125 }), van = Math.floor(r() * t.length); l.forEach(([x, y], i) => { const nr = (van + i * 2) % t.length, m = samen(t[nr]()); k.zet(m, x, y, { draai: nr === 0 || nr === 7 ? (r() - .5) * .5 : (r() - .5) * .9, schaal: 1.05 }); });
}

/* opening: de bres krijgt hier een schuin gezette palissade met dwarsbalken en braam, zodat hij van opzij leesbaar is; de rest is standaard */
export function opening(k, o, open, i) {
  (k._zicht ??= []).push([o.x, o.y + 12, o.soort === 'poort' ? 68 : 48]); k.bezetten(o.x, o.y, 34);
  if (o.soort !== 'bres') return basis.opening(k, o, open, i);
  const s = k.thema.s, h = tinten(k.thema.hout, 5, .14), g = new THREE.Group(), nx = -Math.sin(o.hoek), ny = Math.cos(o.hoek), px = o.x + Math.cos(o.hoek) * 24, py = o.y + Math.sin(o.hoek) * 24, sx = Math.cos(o.hoek) * Math.abs(ny) * .42, r = rng(k.d.zaad + 4), paal = (j, dy = 0) => k.punt(px + nx * j * 8.6 + sx * j * 8, py + ny * j * 8.6, dy);
  for (let j = -5; j <= 5; j++) { const gat = open && Math.abs(j) < 3; if (gat) { if (j % 2) continue; const q = groep({}, cilinder(.17, .2, 1.5, h[(j + 9) % 5], { pos: [0, .75, 0], zijden: 9 })); q.rotation.set(1.4, j * 1.3, .2); q.position.copy(paal(j, 3)); q.position.x += (j < 0 ? -1 : 1) * .9 * Math.abs(nx) ; q.position.z += (j < 0 ? -1.4 : 1.1) * Math.abs(ny); g.add(q); continue; } const hh = 1.75 + r() * .35, q = groep({}, cilinder(.2, .23, hh, h[(j + 9) % 5], { pos: [0, hh / 2, 0], zijden: 9 }), kegel(.2, .38, stof(0xd8b078), { pos: [0, hh + .18, 0], zijden: 9 }), ring(.215, .03, stof(0xc8b088), { pos: [0, hh * .72, 0], rot: [PI / 2, 0, 0], zijden: 12 })); q.position.copy(paal(j)); q.rotation.z = (r() - .5) * .1; g.add(q); }
  for (const [a, b] of open ? [[-5, -3], [3, 5]] : [[-5, 5]]) for (const y of [9, 24]) { const A = paal(a, y), B = paal(b, y); A.x += .16; B.x += .16; A.z += .14; B.z += .14; g.add(balk(A, B, .1, .16, h[2])); } k.scene.add(samen(g));
}
