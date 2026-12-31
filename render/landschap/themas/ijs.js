/* Thema ijs: De IJspieken. Een winterprentenboek: dikke sneeuw, blauwe gletsjers, bevroren meren en warme lichtjes.
   Zes sferen (dag, schemering, roze, noorderlicht, blizzard, meer); zie kiesSfeer. De blikvangers staan in ijs-delen.js naast de bouwstenen. */
import * as THREE from 'three';
import { rng, klem, mix, zacht, kleur, KADER, W, H, E, SIN_ as SIN, TAU } from '../kern.js';
import { basis, balk } from '../basis.js';
import { doos, bol, cilinder, kegel, ring, groep, stof, mat, leer, lichtgevend, gloed, fxMat } from '../../lib/figuur.js';
import { rondmuur, tinten, blok, lamp, stok, ton, kist, banier, ringkantelen, hout, houtD, houtL, ijzerD } from '../../lib/gebouw.js';
import { PI, HP, m3, hash, verloop, Raster, terrein, kliffen, plekjes, mesa, berg, kristal, kristalgroep, sneeuwspar, kaleboom, pegels, besneeuw, ingang, cel, schilderWater, lichtplas, langsPad, gloedkaart, zachteGloed, ijkStenen, samen, varianten, kei, graspol, C } from './ijs-delen.js';
import { blikvangers, taferelen, sneeuwhoop, lantaarn } from './ijs-delen.js';

import * as Gr from './ijs-groots.js';
import { waterrand } from './gras-delen.js';

/* ---------- sferen ---------- */
const SFEREN = {
  dag: { sn: [0xa9c6ee, 0xd3e3f8, 0xf0f5fb], pad: [0x8d7a6c, 0xb9a48f, 0xd6c5b0], boom: [[0x174a45, 0x2a7d68, 0x5db388], [0x1b4a55, 0x2f7f86, 0x6cbcae]], sneeuw: .75, lampen: .35, ijs: 0x8fd6ee, klif: [0x4f74ab, 0x86aede, 0xcbe5f7], kristal: [0x2f86d8, 0x7fd0f6, 0xf0feff], glans: 1,
    licht: { zon: 0xfff0d0, sterkte: 2.0, richting: [-.66, .8, .42], vul: 0x8fb4ff, vulSterkte: .35, rand: 0xe2efff, randSterkte: .5, lucht: 0xbdd6ff, bodem: 0x8fa6d8, hemel: 1.15, omgeving: .3 }, nabewerking: { zon: [1, .92, .7, .2], mist: [.84, .93, 1, .22], verzadiging: 1.18, contrast: 1.08, aoKleur: [.2, .32, .62], ao: .72, lijn: .5 } },
  schemering: { warm: true, sn: [0x7f9ddc, 0xb4cbf2, 0xe6effa], pad: [0x86716a, 0xbda18e, 0xe6ccaf], boom: [[0x17345a, 0x28598a, 0x5a93b4], [0x1a3f58, 0x2f6a80, 0x6aa8b0]], sneeuw: .8, lampen: 1, ijs: 0x7fb4ea, klif: [0x40508f, 0x7189c8, 0xb0c8f0], kristal: [0x4a5fd8, 0x8fa8ff, 0xf0f0ff], glans: .5,
    licht: { zon: 0xffb27a, sterkte: 1.75, richting: [-.95, .5, .34], vul: 0x7a9cff, vulSterkte: .45, rand: 0xffb0c8, randSterkte: .6, lucht: 0xa4ccff, bodem: 0x7c9cd4, hemel: 1.8, omgeving: .22 }, nabewerking: { zon: [1, .6, .36, .34], mist: [.66, .66, .96, .22], verzadiging: 1.12, contrast: 1.1, aoKleur: [.16, .18, .5], ao: .78, lijn: .5 } },
  roze: { sn: [0xb4b4ec, 0xecdcf0, 0xfff1ea], pad: [0x86706a, 0xb49c8a, 0xdcc6ac], boom: [[0x1f5a60, 0x3f8f88, 0x9cd0b4], [0x2a5270, 0x548aa0, 0xa8c8cc]], sneeuw: .9, lampen: .5, ijs: 0xa9c8f4, klif: [0x6a62ac, 0xa498dc, 0xecd0ec], kristal: [0xb060d0, 0xf0a0e0, 0xfff0fa], glans: .9, bloesem: true,
    licht: { zon: 0xffcfa6, sterkte: 2.1, richting: [-.88, .56, .36], vul: 0xa0a4ff, vulSterkte: .35, rand: 0xffd0d8, randSterkte: .6, lucht: 0xd4d4ff, bodem: 0xa8a0dc, hemel: 1.05, omgeving: .26 }, nabewerking: { zon: [1, .72, .5, .34], mist: [1, .86, .86, .3], verzadiging: 1.08, contrast: 1.07, aoKleur: [.34, .24, .58], ao: .72, lijn: .48 } },
  noorderlicht: { sn: [0x6d86c4, 0xa3badf, 0xdbe8f2], pad: [0x7d716c, 0xb5a596, 0xe4d6c0], boom: [[0x10304c, 0x1c5a6c, 0x3f9a94], [0x142a54, 0x26508a, 0x5088b8]], sneeuw: .8, lampen: .8, ijs: 0x66b8e0, klif: [0x2f4288, 0x5a7cc4, 0x9fd0ec], kristal: [0x18a890, 0x5ff0c8, 0xe8fff6], glans: .35, aurora: true,
    licht: { zon: 0xd8e8ff, sterkte: 1.45, richting: [-.5, .9, .4], vul: 0x50e8b8, vulSterkte: .6, rand: 0xb090ff, randSterkte: .8, lucht: 0x98b8f0, bodem: 0x6888b8, hemel: 1.5, omgeving: .2 }, nabewerking: { zon: [.2, 1, .6, .2], mist: [.3, .62, .8, .2], verzadiging: 1.06, contrast: 1.12, aoKleur: [.1, .16, .46], ao: .8, lijn: .5 } },
  blizzard: { sn: [0xa8b4d2, 0xcdd6e6, 0xeaeef4], pad: [0x7d746f, 0xa3988f, 0xc4b9ab], boom: [[0x2a4450, 0x446a74, 0x86a4a4], [0x34485c, 0x546e82, 0x90a8b4]], sneeuw: 1, lampen: 1, ijs: 0xa4c4dc, klif: [0x54647f, 0x8c9db8, 0xcdd9e6], kristal: [0x5a88c0, 0xa0c8e8, 0xf4fbff], glans: .2, storm: true,
    licht: { zon: 0xf2ecea, sterkte: 1.25, richting: [-.7, .8, .3], zacht: 5, vul: 0xa8b8e0, vulSterkte: .4, rand: 0xe0e8ff, randSterkte: .55, lucht: 0xd6e0f4, bodem: 0x98a6c8, hemel: 1.35, omgeving: .28 }, nabewerking: { zon: [1, .95, .9, .12], mist: [.86, .89, .95, .5], verzadiging: 1.08, contrast: 1.08, aoKleur: [.3, .36, .52], ao: .7, lijn: .46 } },
  meer: { sn: [0xa4cdee, 0xd2e9f8, 0xf0f8fc], pad: [0x8c7868, 0xbea48c, 0xe0ccb4], boom: [[0x17505a, 0x2a8488, 0x70c4b8], [0x1f5a50, 0x3a9078, 0x86cca4]], sneeuw: .7, lampen: .4, ijs: 0x58c4dc, klif: [0x2f86b8, 0x6cc6e4, 0xd0f4fc], kristal: [0x18a0c8, 0x6fe0f0, 0xf4ffff], glans: 1, ijsvlak: true,
    licht: { zon: 0xfff4dc, sterkte: 2.0, richting: [-.55, .85, .46], vul: 0x80d0ff, vulSterkte: .4, rand: 0xd8f6ff, randSterkte: .6, lucht: 0xb8e2ff, bodem: 0x80b4d0, hemel: 1.1, omgeving: .34 }, nabewerking: { zon: [1, .96, .8, .2], mist: [.82, .96, 1, .24], verzadiging: 1.2, contrast: 1.08, aoKleur: [.14, .36, .6], ao: .7, lijn: .5 } }
};
const VOLGORDE = ['dag', 'schemering', 'roze', 'noorderlicht', 'blizzard', 'meer'];      // level 31 tot en met 36
const OPNAAM = [[/storm|blizzard/i, 'blizzard'], [/noorderlicht|nacht/i, 'noorderlicht'], [/meer/i, 'meer'], [/dageraad|roze/i, 'roze'], [/blauwe|schemer|avond|lantaarn/i, 'schemering'], [/ochtend|zon/i, 'dag']];
/** welke sfeer: eerst d.sfeer (alleen voor proeven), dan de reiskaart (boven 800: de stralende winterdag), dan de naam van het level, anders het nummer */
export function kiesSfeer(d) { if (SFEREN[d.sfeer]) return d.sfeer; if (d.nr > 800 && d.nr < 900) return 'dag'; for (const [w, s] of OPNAAM) if (w.test(d.naam)) return s; return VOLGORDE[(d.nr + 5) % 6]; }

/* ---------- gedeelde rasters ---------- */
function maakTerrein(k) {
  return terrein(k, (x, y) => { const n = k.ruis.fbm(x / 190 + 3, y / 130 + 8, 3), rand = zacht(120, -80, Math.min(x, y * .9, W - x)), zuid = zacht(500, 640, y); return zacht(.36, .74, n) * 66 + rand * 50 - zuid * 40; }, { trede: 30, steil: .16 });
}
export default {
  id: 'ijs', steen: [0x6f7c94, 0xd2dcea], rots: [0x5a6e94, 0xb4c6de], sneeuw: 0xf2f8ff, hout: 0x94694a, muur: 0x9fb0cc, dak: 0x2f62c4, korrel: 5, ruw: .82, leeg: 0x9fb8dc,
  sfeer(d) { const naam = kiesSfeer(d), s = { ...SFEREN[naam], ...(Gr.GROOT[d.nr]?.over ?? {}) }; return { sf: { naam, ...s, S: s.sn.map(kleur), P: s.pad.map(kleur), I: kleur(s.ijs), K: s.klif.map(kleur) }, licht: s.licht, nabewerking: s.nabewerking, water: { diep: 11, peil: 4, ondiep: 0xbfeaf4, kleur: 0x3f9cc8, donker: 0x1f6aa6, ruw: .3, schilder: (g, k) => ijswater(g, k), ...waterVan(d) }, groot: Gr.GROOT[d.nr], ...(Gr.GROOT[d.nr]?.fijn ? { fijn: Gr.GROOT[d.nr].fijn } : {}) }; },
  hoogte(x, y, k) { if (!k._gevormd) Gr.vormWater(k); const T = maakTerrein(k), bult = (k.ruis.fbm(x / 34 + 9, y / 22 + 5, 2) - .5) * 7 * zacht(30, 60, T.M(x, y)); return T.hoogte(x, y) + bult; },
  grond(x, y, k, o) {
    const s = k.thema.sf, T = k.T, n = k.ruis.fbm(x / 70, y / 46, 3), f = k.ruis.fbm(x / 9, y / 6.5, 2), p = k.pad(x, y) + (f - .5) * 8, w = k.nat(x, y), h = T.h.op(x, y), hz = T.h.op(x, y + 6), hn = T.h.op(x, y - 6), hx = T.h.op(x - 6, y) - T.h.op(x + 6, y);
    m3(o, s.S[0], s.S[1], zacht(.24, .5, n + (f - .5) * .14)); m3(o, o, s.S[2], zacht(.46, .74, n + (f - .5) * .1) * .95);
    const rib = Math.sin((x * .16 + y * .62) + k.ruis(x / 30 + 80, y / 22) * 13); m3(o, o, rib > 0 ? s.S[2] : s.S[0], zacht(.45, 1, Math.abs(rib)) * (s.storm ? .3 : .17) * zacht(.35, .6, k.ruis(x / 90 + 7, y / 60)));      // windribbels
    if (s.ijsvlak || n < .4) { const v = zacht(s.ijsvlak ? .5 : .7, s.ijsvlak ? .56 : .75, k.ruis.fbm(x / 120 + 50, y / 70 + 20, 3)) * zacht(12, 1, Math.abs(h)); if (v > .01) { const [c, id] = cel(x / 34, y / 19, 3), sp = 1 - zacht(.015, .07, c); m3(o, o, s.I, v * (.5 + .25 * id)); m3(o, o, [255, 255, 255], v * (sp * .75 + zacht(.62, .8, k.ruis(x / 26 + y / 30, y / 40 - x / 60)) * .35)); } }
    const st = Math.max(0, hn - hz) + Math.abs(hx) * .6, wand = zacht(6, 12, st); if (wand > 0) m3(o, o, mix3(s.K, f), wand * .85); m3(o, o, s.S[0], zacht(5, 0, h) * zacht(3, 14, hn - h) * .55); m3(o, o, [255, 255, 255], zacht(3, 9, h - hz) * zacht(4, 0, hn - h) * .5);      // schaduw aan de voet, lichte rand bovenop
    if (p < 46) m3(o, o, s.S[2], (1 - zacht(28, 42, p)) * .5); if (p < 30) { m3(o, o, s.S[0], (1 - zacht(23, 29, p)) * .7); const c = 1 - zacht(17.5, 23, p); m3(o, o, s.P[0], c * .95); m3(o, o, s.P[1], c * (1 - zacht(12, 20, p))); m3(o, o, s.P[2], c * (1 - zacht(2, 15, p)) * (.35 + .75 * f)); m3(o, o, s.S[1], c * zacht(.6, .72, f) * .55); m3(o, o, s.P[0], c * (1 - zacht(1, 2.6, Math.abs(Math.abs(p) - 9 - (n - .5) * 6))) * .5); }
    const pd = k.padDicht(x, y); if (pd < 30 && p > 24) { m3(o, o, s.P[1], (1 - zacht(8, 25, pd + (f - .5) * 24)) * .4); m3(o, o, s.S[0], (1 - zacht(1, 3, Math.abs(pd - 20))) * .4); }
    for (const q of k.plekken) { const dx = x - q[0], dy = (y - q[1]) / .54; if (Math.abs(dx) > 38 || Math.abs(dy) > 38) continue; const d = Math.hypot(dx, dy); if (d < 38) { m3(o, o, s.S[0], (1 - zacht(30, 38, d)) * .5); m3(o, o, s.P[1], 1 - zacht(25, 30, d)); m3(o, o, s.P[2], (1 - zacht(12, 26, d)) * (.5 + .6 * f)); m3(o, o, s.P[0], (1 - zacht(.6, 1.6, Math.abs(d - 17))) * .35); break; } }
    if (w < 16) { m3(o, o, s.I, (1 - zacht(0, 15, w + (f - .5) * 6)) * .75); if (k.thema.groot) Gr.wand(k, x, y, w, o, f); else if (w < 2) m3(o, o, s.K[0], 1 - zacht(-6, 2, w)); }
    if (s.aurora) { const a = lint(x, y, k); const v = p < 26 || k.plek(x, y) < 31 && k.plekken.some(q => Math.hypot(x - q[0], (y - q[1]) / .54) < 31) ? .22 : 1; m3(o, o, [80, 255, 176], a[0] * .5 * v); m3(o, o, [196, 120, 255], a[1] * .42 * v); }
    return o;
  },
  schilder(g, k) {
    const s = k.thema.sf, r = rng(k.d.zaad + 71), T = k.T;
    for (let i = 0; i < 5200; i++) { const x = KADER.x0 + r() * KADER.b, y = KADER.y0 + r() * KADER.h, p = k.pad(x, y), a = r(), b = r(); if (k.nat(x, y) < 6) continue; if (p < 18) { g.fillStyle = a < .4 ? 'rgba(74,58,52,.32)' : a < .75 ? 'rgba(255,246,232,.5)' : 'rgba(240,248,255,.75)'; g.beginPath(); g.ellipse(x, y, .7 + b * 1.7, .5 + b * .9, 0, 0, TAU); g.fill(); } else if (p > 28 && a < .3) { g.fillStyle = `rgba(255,255,255,${.6 + .4 * b})`; g.beginPath(); g.arc(x, y, .35 + b * .55, 0, TAU); g.fill(); } }
    sporen(g, k, r); if (k.lampen === undefined) k.lampen = langsPad(k, { stap: 150 - 50 * s.lampen, uit: 33, zaad: 5, kans: s.lampen * .9, boven: 24 }); const warm = s.lampen > .7 ? .8 : .3; for (const [x, y] of k.lampen) lichtplas(g, x, y + 2, s.lampen > .7 ? 88 : 60, '255,170,80', warm);
    for (const b of k.blikvangers) if (['blokhut', 'ijskasteel'].includes(b.soort)) lichtplas(g, b.x, b.y + b.r * .42, b.r * 1.1, '255,176,96', warm * .8); else lichtplas(g, b.x, b.y + b.r * .3, b.r * 1.15, s.aurora ? '90,255,200' : '120,220,255', .22);
  },
  plekken(k) { ijkStenen();      // een kring van platte keien met een sneeuwmuts, half ingegraven
    const s = k.thema.sf, st = varianten(5, z => kei({ r: .22, plat: .62, zaad: z + 40, kleuren: [s.pad[0], 0xe4ddd6], sneeuw: z % 2 ? s.sn[2] : undefined, fijn: 2, diep: .3 })), l = [], r = rng(9); for (const [x, y] of k.plekken) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + .2; l.push([x + Math.cos(a) * 28.5, y + Math.sin(a) * 28.5 * .54, .8 + .5 * r(), Math.floor(r() * 5), r() * TAU]); } k.instanties(st, l);
  },
  padrand(k) {
    const s = k.thema.sf, r = rng(31), l = [], ho = []; const M = k.T.M; for (const p of k.paden) for (let i = 2; i < p.pts.length - 2; i++) for (const z of [-1, 1]) { const a = r(), b = r(), c = r(), [x, y] = p.pts[i], [x2, y2] = p.pts[i + 1], q = Math.hypot(x2 - x, y2 - y) || 1, w = 24 + b * 6, X = x - (y2 - y) / q * w * z, Y = y + (x2 - x) / q * w * z; if (p.opening != null && !k.isOpen(p.opening) || M(X, Y) < 22.5 || k.plek(X, Y) < 32 || k.nat(X, Y) < 7) continue; if (a < .16) l.push([X, Y, .5 + c * .9, Math.floor(c * 97) % 5, c * TAU]); else if (a < .5) ho.push([X + (X - x) * .16, Y + (Y - y) * .16, .5 + .7 * c, Math.floor(c * 71) % 4, c * TAU]); }
    k.instanties(varianten(5, z => kei({ r: .17, plat: .7, zaad: z + 20, kleuren: [0x6f7c94, 0xc6d0de], sneeuw: s.sn[2], fijn: 1, diep: .3 })), l); k.instanties(varianten(4, z => sneeuwhoop({ zaad: z, r: .42, h: .15, kl: s.sn })), ho);
  },
  brug(k, b) { if (k.thema.groot) return Gr.brug(k, b); basis.brug(k, b); const s = k.thema.sf, q = b.pad.pts, l = []; for (let i = b.i0; i < b.i1; i++) for (const z of [-1, 1]) { const [x, y] = q[i], [x2, y2] = q[i + 1], d = Math.hypot(x2 - x, y2 - y) || 1; l.push([x - (y2 - y) / d * 25 * z, y + (x2 - x) / d * 25 * z, .5 + .3 * hash(i, z), i % 3]); } k.instanties(varianten(3, z => sneeuwhoop({ zaad: z + 5, r: .34, h: .3, kl: s.sn })), l, { dy: 13 + 5 }); },
  uitgang(k, u) {      // twee wachttorens met een dikke sneeuwmuts, een vuurkorf en het blauwe vaandel
    const sf = k.thema.sf, mk = () => { const s = tinten(0x9fb0cc, 5, .1), g = groep({}, rondmuur({ R0: .74, R1: .62, h: 1.8, kleuren: s })); g.add(ringkantelen(.66, 8, s, { y: 1.8 }), kegel(.82, 1.1, stof(0x2f62c4), { pos: [0, 2.7, 0], zijden: 14 }), kegel(.62, .84, stof(sf.sn[2]), { pos: [0, 2.87, 0], zijden: 14 }), bol(.09, stof(0xf5c236), { pos: [0, 3.36, 0] }), banier(.5, .8, { kleur: 0x2f5fc8, rand: stof(0xf5c236), teken: 'vlok', tekenmat: stof(0xffffff), pos: [0, 1.62, .74] })); const h = sneeuwhoop({ zaad: 3, r: .95, h: .2, kl: sf.sn }); g.add(h); return samen(g); };
    for (const z of [-1, 1]) { const q = [0, 14, 28, 44, -16, -32, -50, -70].map(a => [u.x - Math.sin(u.hoek) * 43 * z + Math.cos(u.hoek) * a, u.y + Math.cos(u.hoek) * 43 * z + Math.sin(u.hoek) * a]).find(([a, b]) => k.T.M(a, b) > 33 && k.plek(a, b) > 40 && !k.plekken.some(p => Math.abs(p[0] - a) < 38 && b > p[1] - 14 && b < p[1] + 58) && k.nat(a, b) > 14); if (!q) continue; const [x, y] = q;      // schuif langs de weg tot hij geen bouwplek afdekt
       k.zet(mk(), x, y); k.licht(x, y, 30, 0xffb860, 2.4, .35); k.bezetten(x, y, 22); }
  },
  opening(k, o, open, i) {      // het standaardonderdeel, daarna een laag sneeuw erop
    const n = k.scene.children.length, s = k.thema.sf; if (o.soort === 'grot') ingang(k, o, open, s); else basis.opening(k, o, open, i); k.r = rng(k.d.zaad * 7 + 50 + i); ijkStenen(); if (o.soort !== 'grot') for (const m of k.scene.children.slice(n)) besneeuw(m, s.sn[2], .5, .95);
    k.instanties(varianten(3, z => sneeuwhoop({ zaad: z + 5, r: .6, h: .3, kl: s.sn })), [[-46, 12, 1, 0], [47, 10, 1.1, 1], [-60, -4, .8, 2], [61, -6, .8, 0]].map(([a, b, c, d]) => o.soort === 'grot' || o.soort === 'poort' ? [o.x + a, o.y + b, c, d, a] : [o.x + a * .3 - Math.sin(o.hoek) * a, o.y + b + Math.cos(o.hoek) * a, c, d, a]));
  },
  bouw(k) {
    const s = k.thema.sf, T = k.T, rand = (x, y) => Math.min(x, y, W - x, H - y), bos = (x, y) => zacht(.47, .6, k.ruis.fbm(x / 125 + 30, y / 85 + 4, 3) + zacht(90, -60, rand(x, y)) * .17 - (s.ijsvlak ? .07 : 0));
    if (k.thema.groot) { waterrand(k); Gr.opWater(k); }
    kliffen(k, varianten(5, z => mesa({ rx: .5 + .08 * (z % 3), rz: .42, h: 1, n: 12, M: 4, zaad: z + 3, kl: s.klif, kap: [s.sn[0], s.sn[2]], kapdik: .13, drup: .2, voet: 1.15, ribbel: .16 })).map((m, i) => i % 2 ? samen(groep({}, m, pegels([[-.42, .98, .36], [-.1, .97, .5], [.4, .98, .38]], { h: .34, stap: .1, zaad: i, kleur: 0xc4ecfd }))) : m), { stap: 17, min: 8 });
    if (s.aurora || s.lampen > .7) gloedkaart(k, g => { if (s.lampen > .7) for (const [x, y] of k.lampen) lichtplas(g, x, y + 3, 74, '255,140,50', .3, 'lighter'); }, s.aurora ? (x, y, u) => { const a = lint(x, y, k), v = (T.M(x, y) < 26 || k.plek(x, y) < 31 ? .3 : 1); u[0] = v * (10 * a[0] + 92 * a[1]); u[1] = v * (150 * a[0] + 40 * a[1]); u[2] = v * (98 * a[0] + 150 * a[1]); } : null);
    // bergtoppen aan de rand, met een krans van lagere rotsen
    const bg = varianten(3, z => berg({ r: 3.6, h: 4.6, zaad: z, kl: s.klif, sneeuw: [s.sn[0], s.sn[2]], sneeuwlijn: .12 })), kl = varianten(3, z => berg({ r: 1.7, h: 2.2, zaad: z + 5, n: 34, M: 12, kl: s.klif, sneeuw: [s.sn[0], s.sn[2]], sneeuwlijn: .2 }));
    k.strooi({ maak: bg, n: 700, straal: 58, hoog: 74, schaal: [.75, 1.25], waar: (x, y) => zacht(60, -30, rand(x, y)) * .7, vrij: { dicht: .55 } });
    k.strooi({ maak: kl, n: 700, straal: 27, hoog: 36, schaal: [.7, 1.2], waar: (x, y) => zacht(110, -20, rand(x, y)) * .3 + .01, vrij: { dicht: .55 } });
    taferelen(k);
    for (const [x, y] of k.lampen || []) { if (!k.vrij(x, y, 1, 14, { los: true, pad: -28 }) && k.plek(x, y) < 36) continue; k.zet(lantaarn(s), x, y); k.licht(x, y, 29, 0xffb450, 3.2, s.lampen > .7 ? .6 : .3); if (s.lampen > .7) k.licht(x, y, 12, 0xff9a3c, 9, .26); k.bezetten(x, y, 6); }
    const sp = [...varianten(5, z => sneeuwspar({ zaad: z, h: 3 + .35 * z, r: 1.02 + .06 * z, lagen: 6, kleuren: s.boom[z % 2], wit: [s.sn[0], s.sn[2]], sneeuw: s.sneeuw }))], klein = varianten(4, z => sneeuwspar({ zaad: z + 9, h: 1.5 + .2 * z, r: .62 + .05 * z, lagen: 4, kleuren: s.boom[z % 2], wit: [s.sn[0], s.sn[2]], sneeuw: s.sneeuw }));
    k.strooi({ maak: sp, n: 3400, straal: 17, hoog: 58, schaal: [.75, 1.3], waar: bos, vrij: { dicht: .58 } });
    k.strooi({ maak: klein, n: 1500, straal: 9, hoog: 28, schaal: [.7, 1.25], waar: (x, y) => .12 + .7 * bos(x, y), vrij: { dicht: .7 } });
    k.strooi({ maak: varianten(4, z => kaleboom({ zaad: z, h: 2.7, kleur: s.bloesem ? 0x6a4a5a : 0x5a4a50, kleur2: 0x9a8690, wit: s.sn[2] })), n: 240, straal: 13, hoog: 52, schaal: [.7, 1.1], waar: (x, y) => .5 * (1 - bos(x, y)) });
    k.strooi({ maak: varianten(5, z => kei({ r: .55, zaad: z, kleuren: [s.klif[0], s.klif[2]], sneeuw: s.sn[2], plat: .85 })), n: 420, straal: 11, hoog: 14, schaal: [.45, 1.5] });
    k.strooi({ maak: varianten(4, z => kristalgroep({ n: 5, r: .2, h: 1.2, zaad: z, kl: s.kristal })), n: 110, straal: 10, hoog: 20, schaal: [.6, 1.2], waar: () => .5 });
    k.strooi({ maak: varianten(5, z => sneeuwhoop({ zaad: z, r: .8, h: .26, kl: s.sn })), n: 900, straal: 12, hoog: 5, schaal: [.5, 1.4], waar: () => .6, vrij: { dicht: .6 } });
    k.strooi({ maak: varianten(3, z => bessenstruik(z, s)), n: 260, straal: 7, hoog: 9, schaal: [.7, 1.2], waar: (x, y) => .5 });
    k.strooi({ maak: varianten(4, z => graspol({ zaad: z, h: .42, n: 7, kleuren: s.storm ? [0x8f8674, 0xcabfa4] : [0x9a8a6a, 0xe2d2a4] })), n: 1100, straal: 3, hoog: 4, schaal: [.7, 1.3], waar: (x, y) => zacht(.5, .64, k.ruis.fbm(x / 50 + 20, y / 34, 2)), bezet: false, vrij: { pad: -3 } });
    if (s.storm) storm(k); if (s.aurora) aurora(k); zachteGloed(k); if (k.thema.groot?.soort === 'wolk') k.waterVlak = null;      // wolken rimpelen niet als water
  },
  blikvangers: { ...blikvangers, ijskasteel: (k, x, y, r) => k.d.nr === 36 ? Gr.ijspaleis(k, x, y, r) : blikvangers.ijskasteel(k, x, y, r), langschip: Gr.langschip, viaduct: Gr.viaduct, kristalgrot: Gr.kristalgrot }
};
function waterVan(d) { const q = Gr.GROOT[d.nr]; if (!q) return {}; if (q.vrij && !d._vr) { d._vr = true; d.vrij = [...(d.vrij || []), ...q.vrij]; } return { peil: q.peil ?? 5, diep: q.diep ?? 15, gloei: q.gloei, schilder: Gr.schilderWater }; }
const mix3 = (K, f) => [0, 1, 2].map(z => mix(K[0][z], K[2][z], klem(f * 1.2 - .1, 0, 1)));
/** noorderlicht op de sneeuw: twee golvende linten van licht -> [groen, paars] */
function lint(x, y, k) { const g = k.ruis(x / 240 + 5, 3.3) * 170 + k.ruis(x / 70 + 15, 7.7) * 34, a = y - 20 - g - x * .06, b = y - 260 - k.ruis(x / 220 + 35, 9.1) * 150 - k.ruis(x / 60 + 5, 1.7) * 30 + x * .05, str = .62 + .38 * k.ruis(x / 9, y / 120 + 3); return [Math.max(zacht(-16, 6, a) * zacht(110, 0, a), zacht(-12, 6, b) * zacht(90, 0, b) * .85) * str, Math.max(zacht(16, 60, a) * zacht(170, 70, a), zacht(12, 50, b) * zacht(140, 60, b)) * str]; }
/** voetsporen en sledesporen door de sneeuw */
function sporen(g, k, r) {
  const T = k.T; for (let q = 0; q < 9; q++) { let x = mix(-60, W + 60, r()), y = mix(0, H + 40, r()), a = r() * TAU; const slee = q % 3 === 0; for (let i = 0; i < 46; i++) { a += (r() - .5) * .22; const nx = x + Math.cos(a) * 6, ny = y + Math.sin(a) * 3.6; if (T.M(nx, ny) < 25 || k.nat(nx, ny) < 8 || k.plek(nx, ny) < 34 || Math.abs(T.h.op(nx, ny) - T.h.op(x, y)) > 2.5) { a += 1.3; continue; } g.fillStyle = g.strokeStyle = 'rgba(84,112,172,.5)'; if (slee) { g.lineWidth = 1.1; for (const z of [-3, 3]) { g.beginPath(); g.moveTo(x - Math.sin(a) * z, y + Math.cos(a) * z * .6); g.lineTo(nx - Math.sin(a) * z, ny + Math.cos(a) * z * .6); g.stroke(); } } else { const z = i % 2 ? 1.7 : -1.7; g.beginPath(); g.ellipse(x - Math.sin(a) * z, y + Math.cos(a) * z * .6, 1.5, .9, a, 0, TAU); g.fill(); } x = nx; y = ny; } }
}
/** half bevroren water: ijsschotsen met witte randen, barsten en open geulen */
function ijswater(g, k) {
  const s = k.thema.sf, op = [[0x8fd8ea], [0x2f86b8], [0x174f86]].map(([c]) => m3k(kleur(c), s.S[0], s.aurora || s.naam === 'schemering' ? .25 : 0)), ij = m3k(s.I, [255, 255, 255], .35), wit = s.S[2], r = k.ruis;
  schilderWater(g, k, (x, y, n, u) => {
    const w1 = r(x / 22, y / 14) * .5, [c, id] = cel(x / 30 + w1, y / 17 + w1, 11), [c2] = cel(x / 11 + w1, y / 7, 4), open = zacht(.44, .56, r.fbm(x / 80 + 11, y / 46 + 3, 2) + (id - .5) * .5 + zacht(8, 30, n) * .16 - .04), naad = 1 - zacht(.05 + open * .3, .11 + open * .34, c), rand = 1 - zacht(.0, .09, Math.abs(c - .13 - open * .34)), d = zacht(4, 40, n), f = r.fbm(x / 10, y / 6, 2);
    m3(u, op[0], op[1], d); m3(u, u, op[2], zacht(20, 70, n)); m3(u, u, [255, 255, 255], zacht(.7, .8, r(x / 9 + f * 3, y / 3.5)) * .35);      // open water
    const ys = [0, 0, 0]; m3(ys, ij, wit, zacht(.4, .7, f + (id - .5) * .3)); m3(ys, ys, s.I, zacht(.5, .3, r(x / 40 + 9, y / 24)) * .5); m3(ys, ys, [255, 255, 255], (1 - zacht(.02, .07, c2)) * .5); m3(u, ys, u, naad * zacht(2, 7, n)); m3(u, u, [255, 255, 255], rand * .7 * zacht(2, 7, n)); m3(u, u, wit, 1 - zacht(1, 7, n + (f - .5) * 5)); u[3] = 255 * klem((n + 9) / 6, 0, 1);
  });
}
const m3k = (a, b, t) => [0, 1, 2].map(z => mix(a[z], b[z], t));
/** struikje met rode bessen onder de sneeuw */
function bessenstruik(z, s) { const g = new THREE.Group(), r = rng(z * 5 + 2), rood = stof(z % 3 ? 0xd8302c : 0xe86a2c); g.add(kaleboom({ zaad: z + 20, h: .8, diepte: 2, kleur: 0x5a3c36, kleur2: 0x8a6456, wit: s.sn[2] })); for (let i = 0; i < 16; i++) { const a = r() * TAU, d = r() * .34; g.add(new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), rood)); g.children[g.children.length - 1].position.set(Math.cos(a) * d, .3 + r() * .42, Math.sin(a) * d); } return g; }
/** sneeuwjacht: lange witte vegen op de wind */
function storm(k) { const r = rng(k.d.zaad + 5), m = new THREE.Group(); const c = document.createElement('canvas'); c.width = 256; c.height = 32; const g = c.getContext('2d'), v = g.createRadialGradient(128, 16, 0, 128, 16, 16); g.setTransform(8, 0, 0, 1, -896, 0); v.addColorStop(0, 'rgba(255,255,255,.9)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 32); const t = new THREE.CanvasTexture(c); for (let i = 0; i < 150; i++) { const x = mix(KADER.x0, KADER.x0 + KADER.b, r()), y = mix(KADER.y0, KADER.y0 + KADER.h + 40, r()), rnd = zacht(200, -60, Math.min(x, y, W - x, H - y)), q = new THREE.Mesh(new THREE.PlaneGeometry(4 + 9 * r(), .12 + .5 * r()), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: .16 + .42 * rnd * r(), depthWrite: false })); q.position.copy(k.punt(x, y, 30)); q.quaternion.setFromEuler(new THREE.Euler(-32 * PI / 180, 0, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -.16 + (r() - .5) * .1)); q.layers.set(1); q.renderOrder = 6; m.add(q); } k.scene.add(m); }
/** het noorderlicht zelf: wapperende gordijnen boven de bovenrand van de plaat */
function aurora(k) {
  const mm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; void main(){ float s = .55 + .45 * sin(u.x * 90. + sin(u.x * 23.) * 4.); float a = smoothstep(0., .1, u.y) * pow(1. - u.y, 1.6) * s * smoothstep(0., .12, u.x) * smoothstep(1., .88, u.x); vec3 c = mix(vec3(.25, 1., .62), vec3(.62, .35, 1.), smoothstep(.1, .8, u.y)); gl_FragColor = vec4(c * a * 1.25, 1.); }' });
  for (const [x0, y0, b, h, z] of [[-40, 34, 560, 5.2, 1], [430, 6, 640, 5.6, 2]]) { const N = 60, pos = [], uv = [], idx = []; for (let i = 0; i <= N; i++) { const t = i / N, x = x0 + b * t, y = y0 + Math.sin(t * 9 + z) * 16 + Math.sin(t * 23) * 5, p = k.punt(x, y); p.y = 1.6 + .5 * Math.sin(t * 7 + z); pos.push(p.x, p.y, p.z, p.x + .5, p.y + h, p.z); uv.push(t, 0, t, 1); if (i < N) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = new THREE.Mesh(g, mm); m.layers.set(1); m.renderOrder = 7; m.frustumCulled = false; k.scene.add(m); }
}
