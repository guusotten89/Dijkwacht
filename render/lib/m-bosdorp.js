/* Dijkwacht: gedeelde hulpdelen voor de monsters van het Oude Woud (figuren/m-bos.js) en de Zeven Dorpen (figuren/m-dorp.js).
   Maten:    maker (definitie met passend tempo; zoom en kruin staan per id in m-bosdorp-maat.js).
   Gezicht:  opEi, kijkers, brauwen, lijn, mond, wangen, snorpunt.
   Lijf:     pop (rond lijf met twee ik-benen en armen), armen, schoen, handje.
   Bewegen:  waggel, tik (uithaal met raak op de helft), zwaai.
   Effecten: pufjes, noten, straalring, lampje. */
import { Figuur, THREE, bol, capsule, doos, cilinder, kegel, ring, draai, pers, buis, groep, gloed, slang, kettingbotten, stof, leer, metaal, glans, lichtgevend, mat, TAU, v3 } from './figuur.js';
import { sleutels, meng, stap, golf, klem, uit, aan, zacht } from './animatie.js';
import { oog, poot, langs, hoorn, stok, totRust, wolkjes } from './wezen.js';

export const PI = Math.PI, NUL = [0, 0, 0], ZIJ = [['L', 1], ['R', -1]], INKT = 0x1b2440;
const V3 = THREE.Vector3;

/* ---------- definities ---------- */
/** maker(MAAT)(id, hoogte, sp, o): o = { cel, n, weg, fps, bouw, loop, vaart, aanval, extra, rust, fpsA, nA }. weg = eenheden die een loopcyclus aflegt; daaruit volgt het tempo. */
export const maker = MAAT => (id, hoogte, sp, o) => {
  const [zoom, kruin] = MAAT[id] ?? [o.zoom ?? 1, o.kruin ?? 2], cel = o.cel ?? (hoogte >= 60 ? 192 : 128), n = o.n ?? 8, vp = hoogte / kruin;
  const fps = o.fps ?? Math.round(klem(n * sp / (Math.max(.05, o.weg) * vp), 6, 24)), anim = { loop: { beelden: n, fps, lus: true, pose: o.loop, snelheid: o.vaart ?? [0, 0, Math.min(1.6, sp / vp * .8)] } };
  const eens = (pose, nA, fA) => ({ beelden: nA, fps: fA, raak: .5, pose: totRust(pose, nA, .5) });
  if (o.aanval) anim.aanval = eens(o.aanval, o.nA ?? 8, o.fpsA ?? 10);
  if (o.extra) anim.extra = eens(o.extra, o.nE ?? 8, o.fpsE ?? 9);
  return { id: 'vij-' + id, cel, zoom, veld: { hoogte, kruin }, kwaliteit: o.kwaliteit ?? (cel > 128 ? 70 : 78), anker: o.anker, bouw: o.bouw, anim };
};
/** tik(sta, heen, raak, na, tijden): pose voor een klap: aanloop, raak op de helft, terugveren, vechthouding. */
export const tik = (sta, heen, raak, na, t = {}) => q => sleutels(q, [[0, sta], [t.heen ?? .3, { ...sta, ...heen }, uit], [.5, { ...sta, ...raak }, aan], [t.na ?? .68, na ? { ...sta, ...na } : meng({ ...sta, ...raak }, sta, .3), uit], [1, sta]]);

/* ---------- gezicht op een ei ---------- */
/** punt op een ei: hoek h rond de as vanaf recht vooruit (+ is de verre kant), hoogte v als hoek boven de evenaar. */
export const opEi = (c, r, h, v, u = 1) => [c[0] + r[0] * Math.sin(h) * Math.cos(v) * u, c[1] + r[1] * Math.sin(v) * u, c[2] + r[2] * Math.cos(h) * Math.cos(v) * u];
/** kijkers(f, bot, c, r, { h, v, maat, wit, iris, pupil, blik, schaal }): twee levendige ogen op een ei; blik = [opzij naar de camera, omhoog]. */
export function kijkers(f, bot, c, r, o = {}) {
  const h = o.h ?? .42, v = o.v ?? .2, m = o.maat ?? .1, b = o.blik ?? [.12, 0], g = [];
  for (const [, s] of ZIJ) { const e = oog(m, { wit: o.wit, iris: o.iris, pupil: o.pupil ?? .56, gloei: o.gloei, spleet: o.spleet, pos: opEi(c, r, s * h + (o.mid ?? 0), v, o.uit ?? .93), rot: [-v * .5 - b[1], s * h * .75 - b[0], 0], schaal: o.schaal ?? [1, 1.12, .7] }); f.hang(bot, e); g.push(e); }
  return g;
}
/** lijn(c, r, [[h, v], ...], dik, m): buisje over het oppervlak van een ei. */
export const lijn = (c, r, p, dik, m, u = 1) => buis(p.map(([h, v]) => opEi(c, r, h, v, u)), dik, m, { schaduw: false });
export const mond = (c, r, o = {}) => { const b = o.breed ?? .3, v = o.v ?? -.25, k = o.bocht ?? .12; return lijn(c, r, [[-b, v + k], [-b * .5, v + k * .25], [0, v], [b * .5, v + k * .25], [b, v + k]].map(([h, y]) => [h + (o.mid ?? 0), y]), o.dik ?? .022, mat(o.kleur ?? 0x3a1f1a, { ruw: .8 }), o.u ?? 1); };
export const brauwen = (c, r, o = {}) => ZIJ.map(([, s]) => { const h = o.h ?? .42, v = o.v ?? .55, b = o.breed ?? .2, fr = o.frons ?? .1, md = o.mid ?? 0; return lijn(c, r, [[s * (h - b) + md, v - fr], [s * h + md, v + .03], [s * (h + b) + md, v - .02 + fr * .2]], o.dik ?? .032, stof(o.kleur ?? 0x3a2a1c), 1.02); });
export const wangen = (c, r, k, o = {}) => ZIJ.map(([, s]) => { const p = opEi(c, r, s * (o.h ?? .8), o.v ?? -.08, .97), b = bol(o.maat ?? .07, stof(k), { pos: p, schaal: [1, .75, .5], schaduw: false }); b.rotation.y = s * (o.h ?? .8); return b; });
/** snorpunt(m, { breed, dik, hang, krul }): snor uit twee krullen, middelpunt in de oorsprong, kijkt langs +Z. */
export const snorpunt = (m, o = {}) => { const b = o.breed ?? .3, d = o.dik ?? .06, h = o.hang ?? .06, k = o.krul ?? .1; return groep({ pos: o.pos, rot: o.rot, schaal: o.schaal }, ZIJ.map(([, s]) => hoorn([[0, 0, 0], [s * b * .35, -h * .8, .01], [s * b * .7, -h, -.02], [s * b, -h + k * .5, -.05], [s * b * 1.06, -h + k, -.05]], [d, d * 1.1, d * .8, d * .55, d * .3], m))); };

/* ---------- lijf ---------- */
/** armen(f, ouder, { x, y, z, boven, onder, dik, mat, matOnder, hand, handmat, spreid }): armen met dezelfde namen als mens(): arm, elleboog, hand, greep en de keten grijp. */
export function armen(f, ouder, o = {}) {
  for (const [z, s] of ZIJ) {
    if (o.kant && o.kant !== z) continue;
    const a = o.boven ?? .2, b = o.onder ?? .18, d = o.dik ?? .055;
    f.bot('arm' + z, ouder, [s * o.x, o.y, o.z ?? 0], { soort: 'schouder', zijde: s });
    f.bot('elleboog' + z, 'arm' + z, [0, -a, 0], { soort: 'scharnier', richting: -1 });
    f.bot('hand' + z, 'elleboog' + z, [0, -b, 0]); f.bot('greep' + z, 'hand' + z, [0, -.02, 0], { rust: [PI / 2, 0, 0] });
    f.ik('grijp' + z, { boven: 'arm' + z, onder: 'elleboog' + z, eind: 'hand' + z, knik: [s * .7, -.55, -.75] });
    f.hang('arm' + z, capsule(d * 1.08, a, o.mat, { pos: [0, -a / 2, 0] })); f.hang('elleboog' + z, capsule(d, b, o.matOnder ?? o.mat, { pos: [0, -b / 2, 0] }));
    if (o.hand !== 0) f.hang('hand' + z, bol(o.hand ?? d * 1.5, o.handmat ?? o.mat, { pos: [0, -.02, 0] }));
  }
}
/** pop({ h, been, arm }): figuur met een lijfbot op hoogte h, twee benen (ketens stapL/R) en armen. been = { x, y, boven, onder, dik, mat, matOnder, voet, teen(zijde), vx, vz } */
export function pop(o) {
  const f = o.f ?? new Figuur(), B = o.been; if (!f.g.lijf) f.bot('lijf', 'wortel', [0, o.h, 0]);
  if (B) for (const [z, s] of ZIJ) poot(f, z, 'lijf', [s * B.x, B.y ?? 0, B.z ?? 0], [s * (B.vx ?? B.x), B.voet ?? .05, B.vz ?? 0], { boven: B.boven, onder: B.onder, knik: B.knik ?? [s * .25, 0, 1], dik: B.dik, mat: B.mat, matOnder: B.matOnder, matTeen: B.matTeen, dij: B.dij, teen: B.teen ? B.teen(s) : undefined });
  if (o.arm) armen(f, o.arm.ouder ?? 'lijf', o.arm);
  return f;
}
/** schoen(b, h, l, m, { punt, zool, gesp }): schoen met de enkel in de oorsprong op hoogte `hak`; punt = krul aan de neus. */
export const schoen = (b, h, l, m, o = {}) => { const y = -(o.hak ?? .05); return groep({}, doos(b, h, l, m, { rond: Math.min(b, h) * .45, pos: [0, y + h / 2, l * .18] }), o.zool ? doos(b * 1.05, h * .3, l * 1.04, o.zool, { rond: h * .13, pos: [0, y + h * .15, l * .18] }) : null,
  o.punt ? hoorn([[0, y + h * .5, l * .55], [0, y + h * .55, l * .55 + o.punt * .6], [0, y + h * .55 + o.punt * .5, l * .55 + o.punt * .95], [0, y + h * .5 + o.punt * .85, l * .55 + o.punt * .8]], [h * .45, h * .34, h * .22, h * .1], m) : null, o.bal ? bol(o.bal, o.balmat ?? m, { pos: [0, y + h * .55, l * .72] }) : null); };

/* ---------- bewegen ---------- */
/** waggel(q, { pas, til, wip, rol, draai, leun, arm, steun, zak }): lopen voor pop(): been R staat voor op q = 0. */
export function waggel(q, o = {}) {
  const a = o.arm ?? .5, c = Math.cos(TAU * q), s = Math.sin(TAU * q), v = { pas: o.pas ?? .3, til: o.til ?? .08, steun: o.steun ?? .5 }, wip = o.wip ?? .03;
  const r = { stapR: stap(q, v), stapL: stap(q + .5, v), lijf: { p: [-(o.zij ?? .02) * s, -(o.zak ?? .02) - wip * (1 + Math.cos(2 * TAU * q)) * .5, 0], r: [o.leun ?? .06, (o.kijk ?? -.12) + (o.draai ?? .12) * c, (o.rol ?? .1) * s] } };
  if (a) Object.assign(r, { armR: [-a * c + (o.voor ?? .1), o.spreid ?? .2, 0], armL: [a * c + (o.voor ?? .1), o.spreid ?? .2, 0], elleboogR: o.buig ?? .5, elleboogL: o.buig ?? .5 });
  return r;
}
/** in lijf: handdoel dat met een bot meebeweegt */
export const naar = (doel, wijs, o = {}) => ({ doel, in: o.in ?? 'lijf', ...(wijs ? { wijs } : {}), ...(o.knik ? { knik: o.knik } : {}), ...(o.op ? { op: o.op } : {}) });

/* ---------- effecten en klein goed ---------- */
export const pufjes = wolkjes;
/** noot(m, s): muzieknoot (als vorm met omlijning) */
export const noot = (m, s = 1, o = {}) => groep(o, bol(.075 * s, m, { schaal: [1.25, .85, .7], schaduw: false }), stok([.075 * s, 0, 0], [.075 * s, .28 * s, 0], .02 * s, m, { schaduw: false }), stok([.075 * s, .28 * s, 0], [.18 * s, .2 * s, 0], .026 * s, m, { schaduw: false }));
/** zwerf(f, naam, dingen, baan): losse dingen die verschijnen, een baan volgen en weer verdwijnen; regelaar naam 0..1 (0 en 1 onzichtbaar), baan(i, u) geeft { p, s, r }. */
export function zwerf(f, naam, dingen, baan, o = {}) {
  for (const d of dingen) { d.visible = false; f.hang(o.bot ?? 'wortel', d); }
  f.regelaar(naam, 0, w => dingen.forEach((d, i) => { const u = o.lus ? ((w + i / dingen.length) % 1 + 1) % 1 : w - (o.na ?? 0) * i, z = o.lus ? w !== 0 || o.altijd : u > .01 && u < .99; d.visible = !!z; if (!z) return; const b = baan(i, u); d.position.set(...b.p); d.scale.setScalar(Math.max(.001, b.s ?? 1)); if (b.r) d.rotation.set(...b.r); d.visible = (b.s ?? 1) > .05; }));
}
/** gloeibol(f, naam, bot, plek, kleur, maat, o): zachte gloed met een regelaar voor de sterkte */
export function gloeibol(f, naam, bot, plek, kleur, maat, sterkte = 0, o = {}) { const g = gloed(kleur, maat, sterkte, { kern: o.kern ?? .1, stralen: o.stralen, diepte: o.diepte }); g.position.set(...plek); f.hang(bot, g); f.regelaar(naam, sterkte, w => { g.visible = w > .01; g.scale.setScalar(maat * (.7 + .4 * Math.min(1.4, w))); g.material.uniforms.sterkte.value = Math.min(1, w); }); return g; }
/** blad met nerf, voet in de oorsprong, langs +Y, kijkt naar +Z */
export const blaadje = (L, b, m, nerf, o = {}) => groep(o, pers([[0, 0], [0, L, b * 1.2, L * .42], [0, 0, -b * 1.2, L * .42]], o.dik ?? .04, m, { rand: .014 }), nerf ? stok([0, L * .06, (o.dik ?? .04) * .5], [0, L * .8, (o.dik ?? .04) * .5], L * .025, nerf, { schaduw: false }) : null);
/** esdoornblad / getand herfstblad */
export const herfstblad = (L, m, o = {}) => groep(o, pers([[0, 0], [.18, .1], [.42, .06], [.34, .26], [.52, .44], [.26, .5], [.24, .74], [.1, .68], [0, 1], [-.1, .68], [-.24, .74], [-.26, .5], [-.52, .44], [-.34, .26], [-.42, .06], [-.18, .1]].map(p => [p[0] * L, p[1] * L]), o.dik ?? .04, m, { rand: .012 }), stok([0, -L * .2, 0], [0, L * .1, 0], L * .035, m));
/** plooikraag(R, { n, dik, m, hoog }): molensteenkraag rond Y */
export const plooikraag = (R, m, o = {}) => { const n = o.n ?? 14, g = groep(o); for (let i = 0; i < n; i++) { const a = i * TAU / n; g.add(bol(1, m, { pos: [Math.sin(a) * R, (i % 2 ? 1 : -1) * (o.golf ?? .02), Math.cos(a) * R], schaal: [R * 3.4 / n * .5 + .02, o.hoog ?? .05, R * .3], rot: [0, a, 0] })); } return g; };
export const vaan = (b, h, m, o = {}) => pers([[0, 0], [b, h * .1], [b * .72, h * .5], [b, h * .9], [0, h]], .03, m, { rand: .01, ...o });
/** eikelpop(f, bot, s, o): de kop en het lijf van een Eikelpage op een bot, voet van de eikel op y = 0 (ook voor ruiters) */
export function eikel(f, bot, s = 1, o = {}) {
  const c = [0, .36 * s, 0], R = [.31 * s, .38 * s, .31 * s], g = mat(o.kleur ?? 0xc08a42, { ruw: .32, spiegel: .6 }), nap = stof(0x7a5a34), nap2 = stof(0x94703f), gb = groep({ pos: [0, 0, 0] });
  gb.add(draai([[.001, -.05], [.06, 0], [.2, .1], [.3, .28], [.315, .45], [.27, .62], [.15, .7], [.001, .72]].map(p => [p[0] * s, p[1] * s]), g));
  const hoed = groep({ pos: [0, .57 * s, -.04 * s], rot: [-.26, 0, o.scheef ?? .2], schaal: s * .88 }, draai([[.0, -.02], [.36, -.03], [.39, .04], [.34, .15], [.2, .25], [.001, .28]], nap), stok([0, .26, 0], [.03, .38, -.02], .035, nap2));
  for (let j = 0; j < 3; j++) for (let i = 0; i < 11 - j * 2; i++) { const a = i * TAU / (11 - j * 2) + j * .3, r = [.38, .33, .22][j], y = [.045, .14, .22][j]; hoed.add(bol(.058, j % 2 ? nap : nap2, { pos: [Math.sin(a) * r, y, Math.cos(a) * r], schaal: [1, .75, 1] })); }
  gb.add(hoed); f.hang(bot, gb);
  kijkers(f, bot, c, R, { h: .4, v: .1, maat: .085 * s, blik: [.12, 0] });
  f.hang(bot, ...brauwen(c, R, { h: .4, v: .42, breed: .16, frons: -.1, dik: .022 * s, kleur: 0x5a3f2b }), mond(c, R, { v: -.42, breed: .24, bocht: .1, dik: .018 * s }), ...wangen(c, R, 0xe08a5a, { h: .82, v: -.16, maat: .055 * s }), bol(.045 * s, mat(0xd89c50, { ruw: .4 }), { pos: opEi(c, R, 0, -.12, 1.05), schaduw: false }));
  return { c, R, hoed };
}
export { sleutels, meng, stap, golf, klem, uit, aan, zacht, poot, langs, hoorn, stok, oog, totRust, wolkjes };
