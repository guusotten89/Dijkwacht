/* Grote landschappen voor de thema's dorp en stad: eilanden, water, bosmassa's, strakke velden en een monumentaal bouwwerk per kaart.
   groot(d, T, sf, C) geeft het thema voor een level met een eigen compositie (dorp-land.js en stad-land.js); sfeer() legt dat over het gewone thema heen.
   Een compositie C: { gras [4], zand [3], rots [3], pad [4], licht, na, regie, water: { kleuren, ... }, relief, klif: [{ poly, h, rand }], eiland: [[x, y, rx, ry]] (land in het water),
     velden: [{ poly | ell, soort, hoek, breed, kl }], bos: [{ poly | ell, bomen: [[soort, loof], ...], n, maat }], bomen: [[x, y, soort, loof, maat]], steenvlak(x, y, k) = 0..1, grond(o, x, y, k, s), verf(g, k), blik: { soort: f(k, x, y, r) }, extra(k), oever: 'kade' | 'natuur' } */
import * as THREE from 'three';
import { klem, mix, zacht, kleur, rng, KADER, W, H, TAU, E, SIN_ as SIN } from '../kern.js';
import { kei, varianten, samen } from '../hulp.js';
import * as D from './gras-delen.js';
import { Bouw, zetEen } from './dorp-delen.js';
const PI = Math.PI, m3 = D.m3, R = l => l.map(kleur);
export const LOOF = { fris: [0x2f6d3c, 0x4f9a44, 0x86c454, 0xc3e77a], zacht: [0x3c7a4a, 0x5ca254, 0x8ec862, 0xc8ea8a], diep: [0x1f5a48, 0x347a52, 0x63a35a, 0xa3cf6e], olijf: [0x4a6a42, 0x6f8d50, 0x9fb468, 0xd0d890], roze: [0xc04f7e, 0xee86ae, 0xffb6d0, 0xffe4ee], wit: [0xb890a8, 0xecccd8, 0xfff0f5, 0xffffff], kers: [0xa83468, 0xe05c92, 0xfa92b8, 0xffcadd], goud: [0xa8661c, 0xdc9a2c, 0xf8c84c, 0xffe88e], oranje: [0x9c3c14, 0xd8662a, 0xf6943c, 0xffc46a], rood: [0x7a1c1c, 0xb8342a, 0xe45a38, 0xff9460], nacht: [0x16384a, 0x24595e, 0x3f8070, 0x78b48c], lila: [0x4a2f7a, 0x7a52b4, 0xaa82dc, 0xdcc0ff], cipres: [0x1c4a3c, 0x2e6a48, 0x55905a, 0x94bc70], zilver: [0x46706a, 0x6f9a88, 0xa4c4a4, 0xdcead0] };

/* ---------- vormen: afstand tot een veelhoek, een keer uitgerekend op een raster ---------- */
export function vorm(k, o, naam) {      // o: { poly | ell: [[x, y, rx, ry], ...], ruw }; geeft f(x, y): positief = binnen, in veldpunten
  const key = '_v_' + naam; if (k[key]) return k[key]; const S = 4, X0 = KADER.x0 - 32, Y0 = KADER.y0 - 44, nx = Math.ceil((KADER.b + 70) / S) + 1, ny = Math.ceil((KADER.h + 160) / S) + 1, v = new Float32Array(nx * ny), rw = o.ruw ?? 9;
  for (let j = 0, q = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) {
    const x = X0 + i * S, y = Y0 + j * S; let m = -999;
    if (o.poly) { let a = 1e9, c = false; const P = o.poly; for (let z = 0, w = P.length - 1; z < P.length; w = z++) { const [ax, ay] = P[w], [bx, by] = P[z], dx = bx - ax, dy = by - ay, t = klem(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); a = Math.min(a, Math.hypot(x - ax - dx * t, y - ay - dy * t)); if ((by > y) !== (ay > y) && x < (ax - bx) * (y - by) / (ay - by) + bx) c = !c; } m = c ? a : -a; }
    for (const [mx, my, rx, ry] of o.ell ?? []) m = Math.max(m, (1 - Math.hypot((x - mx) / rx, (y - my) / ry)) * Math.min(rx, ry));
    v[q] = m + (rw ? (k.ruis.fbm(x / 34 + 70, y / 26 + 20, 2) - .5) * 2 * rw : 0);
  }
  return k[key] = (x, y) => { const fx = klem((x - X0) / S, 0, nx - 1.001), fy = klem((y - Y0) / S, 0, ny - 1.001), i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j, q = j * nx + i; return (v[q] * (1 - a) + v[q + 1] * a) * (1 - b) + (v[q + nx] * (1 - a) + v[q + nx + 1] * a) * b; };
}
const dicht = (k, x, y) => Math.min(k.pad(x, y), k.padDicht(x, y));
/** land in het water: eilanden uit de compositie en onder blikvangers worden echte grond met een oever */
function eilanden(k) { if (k._eil) return; k._eil = true; const k0 = k._kalm.bind(k); k._kalm0 = k0; k._kalm = () => 1; const l = k.thema.C.eiland ?? []; if (!l.length) return; const S = k.S; for (let j = 0; j < k.ny; j++) for (let i = 0; i < k.nx; i++) { const x = KADER.x0 + i * S, y = KADER.y0 + j * S, q = j * k.nx + i; if (k._nat[q] > 60) continue; for (const [mx, my, rx, ry, vk] of l) { const u = Math.abs(x - mx) / rx, w = Math.abs(y - my) / ry; const a = (1 - (vk ? Math.pow(Math.pow(u, vk) + Math.pow(w, vk), 1 / vk) : Math.hypot(u, w))) * Math.min(rx, ry) + (vk ? 0 : (k.ruis(x / 20 + 3, y / 16) - .5) * 9); if (a > k._nat[q]) k._nat[q] = a; } } }
const buitenBlik = (k, x, y) => { let m = 1; for (const b of k.blikvangers) m = Math.min(m, zacht(b.r * .82, b.r * 1.02, Math.hypot(x - b.x, (y - b.y) * 1.5))); return m; };
/** in welk veld ligt (x, y)? geeft [veld, diepte] */
function veldBij(k, x, y) { const l = k.thema.C.velden ?? []; for (let i = 0; i < l.length; i++) { const d = vorm(k, l[i], 'veld' + i)(x, y); if (d > -4) return [l[i], Math.min(d, dicht(k, x, y) - 36, k.plek(x, y) - 40, k.nat(x, y) - (l[i].oever ?? 20), buitenBlik(k, x, y) > .9 ? 99 : -9)]; } return null; }

/* ---------- velden: strak in de rij ---------- */
const VK = { tulp: [0x6f5236, 0x8a6a48], graan: [0xdc9c34, 0xf6c850], stoppel: [0xd8b050, 0xf0d480], wijn: [0x9a7a4c, 0xc8a870], lavendel: [0x7a5c8c, 0xa88cc0], kool: [0x6f5236, 0x8a6a48] };
function velden(k) {
  const C = k.thema.C, r = rng(k.d.zaad + 900), bl = (ks, v = 'tulp', o = {}) => varianten(3, z => D.bloemen({ zaad: z, vorm: v, kleuren: ks, n: 11, h: .42, r: .1, spreid: .3, ...o }));
  (C.velden ?? []).forEach((v, vi) => {
    if (v.soort === 'gazon' || v.soort === 'stoppel') return; const f = vorm(k, v, 'veld' + vi), h = v.hoek ?? 0, c = Math.cos(h), s = Math.sin(h), rij = v.breed ?? 15; let sets, stap, hoog = 9;
    if (v.soort === 'tulp') { sets = (v.kl ?? [[0xf0405a, 0xff7a8a], [0xffc83a, 0xffe07a], [0xffffff, 0xffe0ea]]).map(q => bl(q)); stap = 8.5; }
    else if (v.soort === 'lavendel') { sets = [bl([0x8a5ad0, 0xb488f4, 0x9a6ae0], 'aar', { n: 13, h: .5 })]; stap = 8; }
    else if (v.soort === 'graan') { sets = [varianten(5, z => D.graanpol({ zaad: z, h: .6, n: 18, kleuren: v.kl ?? [0xe8a836, 0xfcd25a, 0xffe894] }))]; stap = 9; hoog = 12; }
    else if (v.soort === 'wijn') { sets = [varianten(4, z => D.kruin([[-.24, .4, 0, .25, .28, .22], [.2, .42, .02, .27, .29, .22]], { kleuren: v.kl ?? [0x3f6e30, 0x629440, 0x96bf52, 0xcfe47c], n: 54, blad: .17, zaad: z }))]; stap = 11; hoog = 14; }
    else if (v.soort === 'gaard') { sets = [varianten(4, z => D.boom({ soort: v.boom ?? 'bloesem', zaad: z + 3, kleuren: LOOF[v.loof ?? 'roze'], vrucht: v.vrucht }))]; stap = v.stap ?? 40; hoog = 42; }
    else { sets = [[0, 1, 2].map(i => { const b = new Bouw(i + 5); b.bol(0, .1, 0, .17, 0x4f8f4a, { n: 7, m: 4, s: [1, .7, 1], k2: 0x9ad070 }); b.bol(0, .18, 0, .1, 0xb8e08a, { n: 6, m: 4 }); return b.klaar(); })]; stap = 9; }
    const l = sets.map(() => []), gaard = v.soort === 'gaard'; for (let q = -90; q < 90; q++) for (let u = -900; u < 900; u += stap) { if (v.soort === 'graan' && ((q % 13) + 13) % 13 >= 10) continue;
      const U = u + (gaard ? (q % 2) * stap / 2 : (r() - .5) * 2), Q = q * rij + (r() - .5) * 1.2, x = 480 + c * U - s * Q, y = 270 + (s * U + c * Q) * .56; if (x < KADER.x0 - 12 || x > KADER.x0 + KADER.b + 12 || y < KADER.y0 - 8 || y > KADER.y0 + KADER.h + 30) continue;
      if (f(x, y) < (gaard ? 10 : 3) || dicht(k, x, y) < (gaard ? 42 : 36) || k.plek(x, y) < 40 || k.nat(x, y) < (v.oever ?? 20) || !k.vrij(x, y, gaard ? 9 : 2, 0, { los: gaard }) || !D.zicht(k, x, y, gaard ? 14 : 4, hoog)) continue; const z = Math.abs(Math.floor(q / (v.per ?? 1))) % sets.length; l[z].push([x, y, (gaard ? .8 : .92) + r() * .2, Math.floor(r() * sets[z].length), gaard ? r() * TAU : -h + (r() - .5) * .3]); if (gaard) k.bezetten(x, y, 13); }
    sets.forEach((m, i) => k.instanties(m, l[i]));
  });
}

/* ---------- het thema ---------- */
export function groot(d, T, sf, C) {
  const G = R(C.gras), RK = C.rots ?? [0x8a7264, 0xc9ab8a, 0xf6e2be], Ro = R(RK), Zd = R(C.zand ?? [0xc8b084, 0xe6d2a4, 0xf8ebc8]), pk = C.pad ?? [0xb0985c, 0xc4a06a, 0xe8cd98, 0xfcefc8], P = { berm: kleur(pk[0]), donker: kleur(pk[1]), midden: kleur(pk[2]), licht: kleur(pk[3]) }, natG = kleur(C.oevergroen ?? C.gras[0]), kade = C.oever === 'kade';
  if (C.blikpos) for (const b of d.blikvangers) if (C.blikpos[b.soort]) [b.x, b.y, b.r] = C.blikpos[b.soort];
  const t = {
    C, sf, licht: { omgeving: .4, ...C.licht }, nabewerking: { lijn: .46, ao: .7, ...C.na }, rots: [RK[0], RK[2]], mos: C.gras[1], korrel: 5, steen: C.steen ?? [0xa89c88, 0xf2e8d2], lamplicht: C.lamplicht ?? 1, lampkracht: C.lampkracht ?? .5, rook: { uit: true },
    water: { diep: C.water?.diep ?? 15, peil: 4.5, ruw: .28, schilder(g, k) { const w = C.water; D.waterverf(g, k, { golven: [], koppen: 0, glans: 0xffffff, glansSterkte: .34, netjes: .6, stroom: .16, diepte: [16, 62], helder: .4, kant: .75, ...w }); if (w.verf) { g.save(); w.verf(g, k); g.restore(); } } },
    hoogte(x, y, k) {
      eilanden(k); let h = D.relief(k, x, y, { heuvel: 18, rand: 14, voor: 10, terras: 0, trede: 20, korrel: 230, helling: .7, oever: [8, 70], ...C.relief }) * k._kalm0(x, y); let kl = 0;
      (C.klif ?? []).forEach((q, i) => { const a = vorm(k, { poly: q.poly, ell: q.ell, ruw: q.ruw ?? 7 }, 'klif' + i)(x, y); kl = Math.max(kl, q.h * zacht(-(q.rand ?? 5), q.rand ?? 5, a) * zacht(28, 46, dicht(k, x, y)) * zacht(26, 40, k.plek(x, y))); }); if (kl > 0) { const Q = Math.min(zacht(26, 92, k.pad(x, y)), zacht(34, 96, k.plek(x, y)), k._kalm(x, y)); h = Math.max(h, kl / Math.max(Q, .02)); }
      return h;
    },
    grond(x, y, k, o) {
      const V = D.veld(k), n = k.ruis.fbm(x / 120, y / 78, 3), f = k.ruis.fbm(x / 9, y / 6.5, 3), b = k.ruis(x / 34 + 60, y / 22), kom = V.kom(x, y), zon = V.zon(x, y), hel = V.hel(x, y), h = V.h(x, y), w = k.nat(x, y), p = dicht(k, x, y);
      let q = klem((zacht(.24, .76, n) * .8 + (b - .5) * .22 + (f - .5) * .22 + klem(kom / 9, -1, 1) * .5 + zon * .5) * 1.4 + (C.helderheid ?? .5), 0, 2.999); const z = Math.floor(q); m3(o, G[z], G[z + 1], q - z); const s = { n, f, b, w, p, hel, h, zon, G };
      const vb = veldBij(k, x, y); if (vb && vb[1] > -4 && hel < 1.1) { const v = vb[0], kv = VK[v.soort], u = (-Math.sin(v.hoek ?? 0) * (x - 480) + Math.cos(v.hoek ?? 0) * (y - 270) / .56) / (v.breed ?? 15), st = .5 + .5 * Math.cos(u * TAU), e = zacht(-2, 2, vb[1] + (f - .5) * 5); if (kv) { v._k ??= R(v.aarde ?? kv); const maai = v.soort === 'graan' && ((Math.round(u) % 13) + 13) % 13 >= 10; const c = [0, 0, 0]; m3(c, v._k[0], v._k[1], st * .85 + (f - .5) * .3); if (maai) m3(c, c, [250, 224, 140], .7); m3(o, o, c, e); } else if (v.soort === 'gazon') m3(o, o, Math.floor(u) % 2 ? G[2] : G[1], e * .75); m3(o, o, G[0], (1 - zacht(1.5, 4.5, Math.abs(vb[1]))) * .5); }
      if (C.grond) C.grond(o, x, y, k, s); if (w < 60 && w > 0 && !kade) m3(o, o, natG, (1 - zacht(10, 60, w)) * .3);
      if (!kade && w < 18) { const zd = 1 - zacht(4, 14, w + (f - .5) * 9 + (b - .5) * 9); m3(o, o, Zd[1], zd * .95); m3(o, o, Zd[2], zd * zacht(3, 8, w) * .5); m3(o, o, Zd[0], zd * (1 - zacht(1, 5, w)) * .5); } if (w < 0) m3(o, o, Zd[0], zacht(0, 10, -w) * .6);
      if (hel > .95) { const c = [0, 0, 0]; D.rotswand(c, x, h, n, Ro, C.rotsmaat ?? [19, 8]); m3(o, o, c, zacht(1.05, 1.25, hel + (f - .5) * .45) * (w < 2 && kade ? 0 : 1)); }
      D.padverf(k, x, y, o, P, n, f); return o;
    },
    schilder(g, k) {
      const rg = l => l.map(c => `rgba(${kleur(c).map(Math.round).join(',')},.95)`), sv = (x, y) => C.steenvlak ? C.steenvlak(x, y, k) : 0, inV = (x, y) => { const v = veldBij(k, x, y); return v && v[1] > 0 && v[0].soort !== 'gazon'; };
      if (C.verf) { g.save(); C.verf(g, k); g.restore(); } D.padscherp(g, k, P); D.penseel(g, k, C.sprieten ?? 16000, { niet: (x, y) => inV(x, y) || sv(x, y) > .4 });
      if (C.bloem) D.spikkels(g, k, C.bloemn ?? 2600, rg(C.bloem), (x, y) => inV(x, y) || sv(x, y) > .3 ? 0 : zacht(.56, .7, k.ruis.fbm(x / 60 + 70, y / 42, 3)) * .9); D.keitjes(g, k, 2600, ['rgba(255,250,232,.8)', 'rgba(120,96,64,.35)', 'rgba(214,184,138,.8)']);
    },
    plekken(k) { D.fundamenten(k, { gras: C.gras.slice(1, 3), rand: C.plek?.[0] ?? 0xdcd2be, tegel: C.plek?.[1] ?? 0xf0e8d6, voeg: C.plek?.[2] ?? 0xc4ae88 }); },
    padrand(k) { D.padrand(k); }, brug(k, b) { C.brug ? C.brug(k, b) : D.steenbrug(k, b, { muur: C.brugmuur ?? 0xcabda4, dek: C.brugdek ?? 0xe8d9b8, lamp: C.lamp ? 0xffc060 : null }); },
    bouw(k) {
      const los = D.vast(k), r = k.r, sv = (x, y) => C.steenvlak ? C.steenvlak(x, y, k) : 0; D.waterrand(k); const bz = k.d.bijzonder; if (bz) { k.bezetten(bz.x, bz.y, 62); k.d.vrij = [...(k.d.vrij ?? []), [bz.x, bz.y, 50]]; } if (C.voor) C.voor(k); velden(k);
      const vb = (x, y) => { const v = veldBij(k, x, y); return v && v[1] > -6 && v[0].soort !== 'gazon' ? 1 : 0; };
      (C.bos ?? []).forEach((B, i) => { const f = vorm(k, B, 'bos' + i), M = B.bomen.flatMap(([s, l], j) => varianten(2, z => D.boom({ soort: s, zaad: z * 3 + j * 7 + i * 11, kleuren: LOOF[l] ?? l }))), st = B.struik === 0 ? null : varianten(3, z => D.boom({ soort: 'struik', zaad: z + i * 5, kleuren: LOOF[B.struik ?? B.bomen[0][1]] })); D.strooi(k, { maak: M, n: B.n ?? 2600, straal: B.straal ?? 15, breed: B.breed ?? 27, hoog: B.hoog ?? 60, schaal: B.maat ?? [.85, 1.3], waar: (x, y) => f(x, y) > 6 && !vb(x, y) && sv(x, y) < .5 ? 1 : 0, vrij: { dicht: B.dicht ?? .56, oever: 8 } }); if (st) D.strooi(k, { maak: st, n: 1500, straal: 7, hoog: 13, schaal: [.75, 1.25], waar: (x, y) => { const a = f(x, y); return a > -9 && a < 9 && !vb(x, y) && sv(x, y) < .5 ? .8 : 0; }, vrij: { dicht: .8 } }); });
      for (const [x, y, s, l, m = 1] of C.bomen ?? []) { if (!D.zicht(k, x, y, 12, 40 * m)) { console.warn('boom voor pad of plek', x, y); continue; } const g = samen(D.boom({ soort: s, zaad: 1 + Math.abs(Math.round(x)) % 9, kleuren: LOOF[l] })); k.zet(g, x, y, { schaal: m, draai: x }); g.traverse(q => { q.userData.wind = 1; }); k.bezetten(x, y, 15 * m); }
      if (C.extra) C.extra(k);
      if (!kade) {
        D.strooi(k, { maak: varianten(6, z => kei({ r: .5, zaad: z, kleuren: t.rots, mos: z % 2 ? C.gras[1] : undefined, plat: .8, hoekig: .8 })), n: 8000, straal: 7, hoog: 8, schaal: [.45, 1.35], waar: (x, y) => { const n = k.nat(x, y); return n > -8 && n < 7 ? .16 + .6 * zacht(.56, .66, k.ruis(x / 40 + 5, y / 30)) : 0; }, vrij: { water: true, dicht: .5, pad: 4 } });
        if (C.riet !== 0) { D.strooi(k, { maak: varianten(4, z => D.riet({ zaad: z, h: 1.05, kleuren: C.rietkleur })), n: 8000, straal: 4, hoog: 18, schaal: [.7, 1.15], waar: (x, y) => { const n = k.nat(x, y); return n > -9 && n < 6 ? zacht(.52, .62, k.ruis(x / 42, y / 32 + 9)) * (C.riet ?? .8) : 0; }, vrij: { water: true, dicht: .7, pad: 6 } }); const le = varianten(4, z => D.lelies({ zaad: z, kleur: C.lelie })), ll = []; for (let i = 0, n = 0; i < 1500 && n < (C.lelies ?? 26); i++) { const x = KADER.x0 + r() * KADER.b, y = KADER.y0 + r() * KADER.h, w = k.nat(x, y); if (w > -13 || w < -34 || k.ruis(x / 42, y / 32 + 9) < .48 || dicht(k, x, y) < 40 || !buitenBlik(k, x, y)) continue; ll.push([x, y, .9 + r() * .5, n++ % 4]); } le.forEach((m, i) => D.opWater(k, m, ll.filter(q => q[3] === i))); }
      }
      if (C.bloem) D.strooi(k, { maak: varianten(4, z => D.bloemen({ zaad: z, kleuren: C.bloem, n: 8, h: .3, r: .085, spreid: .36 })), n: C.bloemen ?? 1300, straal: 5, hoog: 5, schaal: [.8, 1.2], waar: (x, y) => sv(x, y) > .3 || vb(x, y) ? 0 : zacht(.6, .7, k.ruis.fbm(x / 60 + 70, y / 42, 3)) * .9, bezet: false });
      const gr = varianten(6, z => D.grasbos({ zaad: z, h: .32 + .05 * (z % 3), n: 20, kleuren: [C.gras[1], z % 2 ? C.gras[3] : C.gras[2]] })); D.strooi(k, { maak: gr, n: C.polletjes ?? 2000, straal: 3, hoog: 4, schaal: [.6, 1.1], waar: (x, y) => sv(x, y) > .3 || vb(x, y) ? 0 : .06 + .6 * zacht(.56, .72, k.ruis(x / 30 + 5, y / 22)), bezet: false, vrij: { pad: -2, los: true } });
      if ((C.klif ?? []).length) D.strooi(k, { maak: varianten(5, z => kei({ r: .6, zaad: z + 9, kleuren: t.rots, mos: z % 2 ? C.gras[1] : undefined, plat: .9, hoekig: .85 })), n: 5000, straal: 7, hoog: 9, schaal: [.45, 1.2], waar: (x, y) => D.veld(k).hel(x, y) < .5 && D.veld(k).hel(x, y - 7) > 1 && k.nat(x, y) > 6 ? .4 : 0, vrij: { dicht: .5, pad: 4 } });
      const lt = C.regie ?? {}, p = k.paden[0].pts; D.lichtregie(k, { schaduw: [.52, .6, .88], wolk: .3, rand: .4, warm: [1, .88, .62], stralen: .02, ...lt, vlekken: [...(lt.vlekken ?? []), [p[p.length >> 1][0], p[p.length >> 1][1], 420, lt.vlek ?? .04]] }); if (C.nevel) D.nevel(k, C.nevel.n, C.nevel);
      los(); D.padgras(k, gr, (x, y) => sv(x, y) < .3);
    },
    blikvangers: { ...T.blikvangers, ...C.blik }
  };
  t.uitgang = (k, u) => {      // de wachttorentjes schuiven langs de weg terug tot ze op het droge staan
    let best = null, bd = 1e9, pad = null; for (const p of k.paden) { if (p.opening != null) continue; p.pts.forEach((q, i) => { const a = Math.hypot(q[0] - u.x, q[1] - u.y); if (a < bd) { bd = a; best = i; pad = p.pts; } }); } let v = u; for (const st of [0, ...Array.from({ length: 40 }, (_, i) => (i % 2 ? -1 : 1) * (1 + (i >> 1)))]) { const i = klem(best + st, 1, pad.length - 2), [x, y] = pad[i], h = Math.atan2(pad[i + 1][1] - pad[i - 1][1], pad[i + 1][0] - pad[i - 1][0]), ok = [-1, 1].every(z => { const X = x - Math.sin(h) * 42 * z, Y = y + Math.cos(h) * 42 * z; return k.nat(X, Y) > 9 && k.plek(X, Y) > 44; }); if (ok) { v = st ? { x, y, hoek: h } : u; break; } } T.uitgang.call(t, k, v);
  }; if (C.fijn) t.fijn = C.fijn; if (C.uitgang) t.uitgang = C.uitgang; if (C.thema) Object.assign(t, C.thema); return t;
}
/** zetWater: zet een model met zijn nul op het maaiveld, ook als de bodem daar diep ligt; rook en lampen gaan mee. hoog in veldpunten */
export function zetWater(k, m, x, y, s = 1, draai = 0, hoog = 0) { const p = k.punt(x, y); return zetEen(k, m, x, y, s, draai, hoog - p.y * E * Math.cos(32 * PI / 180)); }
/** spiegeling in het water: zachte verticale vegen onder een gebouw. l: [[x, breedte, hoogte, kleur, kracht], ...] vanaf waterlijn y */
export function spiegeling(g, k, y, l, o = {}) { const r = rng(9); for (const [x, b, h, kl, a = .5] of l) { const c = kleur(kl).map(Math.round); for (let j = 0; j < h; j += 1.6) { const u = j / h, w = b * (1 - u * (o.spits ?? .3)), n = 2 + Math.floor(r() * 2); for (let i = 0; i < n; i++) { const X = x + (r() - .5) * w * .5 + Math.sin(j * .35 + x) * 1.6, L = w * (.35 + .5 * r()); if (k.nat(X, y + j) > -2) continue; g.strokeStyle = `rgba(${c},${a * (1 - u) ** .8 * (.35 + .5 * r())})`; g.lineWidth = 1.3; g.beginPath(); g.moveTo(X - L / 2, y + j); g.lineTo(X + L / 2, y + j); g.stroke(); } } } }
