/* Dijkwacht renderpijplijn: gedeelde bouwstenen voor de volken van de jungle (Kalenderkikkers) en het ijs (Winterslapers).
   def (definitie met passende zoom en anker uit de gemeten maten in m-jungle-ijs-maat.js), ogen met oogleden, kikker, marmot, slaapmuts, veelgebruikte poses en kleine effecten.
   Maten opnieuw bepalen: open render.html met &meten=1 (dan staat elke figuur klein in een ruime cel) en meet de buitenranden. */
import { THREE, Figuur, FX, TAU, NAAR_CAMERA, bol, capsule, doos, cilinder, kegel, ring, draai, bolkap, buis, pers, groep, gloed, slang, kettingbotten, staaf, zetStaaf, stof, leer, metaal, glans, lichtgevend, mat } from './figuur.js';
import { mens } from './mens.js';
import { sleutels, plus, loopbenen, stap, golf, puls, klem, uit, aan, zacht, recht } from './animatie.js';
import { stok, langs, tand, pluk, staart, totRust } from './wezen.js';
import MAAT from './m-jungle-ijs-maat.js';

export const PI = Math.PI, NUL = [0, 0, 0], ZIJ = [['L', 1], ['R', -1]], INKT = 0x1b2440;
export const METEN = new URLSearchParams(globalThis.location?.search || '').has('meten');
const V3 = THREE.Vector3, Qn = THREE.Quaternion;

/* ---------- definitie ---------- */
/** def(id, hoogte, sp, bouw, anim, o): maakt de definitie; zoom, anker en schaal volgen uit de gemeten maten [links, rechts, boven, onder, hoogte van het rustbeeld] in eenheden.
    anim = { loop: [beelden, pose, afgelegde weg in eenheden of { fps }], aanval: [beelden, pose, fps, raakbeeld], extra: idem, ... }; o.H = eigen maat voor de hoogte (vliegers). */
export function def(id, hoogte, sp, bouw, anim, o = {}) {
  const cel = o.cel ?? (hoogte >= 60 ? 192 : 128), k = 36 * cel / 128, m = MAAT[id], rand = 3; let zoom = 1, anker = [.5, .7], schaal = .5, H = 2;
  if (METEN) zoom = o.meet ?? .5;
  else if (m) {
    const [l, r, b, d, h, w] = m, vrij = cel - 2 * rand; H = o.H ?? h;
    if (w && o.r) hoogte = Math.min(hoogte, +((o.breed ?? 3.4 * o.r + 16) * H / w).toFixed(1));      // lage, brede dieren: de breedte begrenst de maat (r = straal in het spel), anders vullen ze het hele pad
    zoom = Math.min(vrij / (k * (l + r)), vrij / (k * (b + d)));
    anker = [Math.round(rand + (vrij - (l + r) * zoom * k) / 2 + l * zoom * k) / cel, Math.round(cel - rand - (vrij - (b + d) * zoom * k) / 2 - d * zoom * k) / cel]; zoom *= .985;
    schaal = +(hoogte / (H * k * zoom)).toFixed(4);
  }
  const A = {};
  for (const n in anim) {
    const [beelden, pose, a, raak] = anim[n];
    if (n === 'loop') { const fps = typeof a === 'object' ? a.fps : Math.round(klem(beelden * sp / (a * .87 * hoogte / H), 6, 20)); A[n] = { beelden, fps, lus: true, pose, snelheid: o.snelheid }; }
    else if (raak === undefined && n === 'rust') A[n] = { beelden, fps: a, lus: true, pose };
    else A[n] = { beelden, fps: a, raak: raak / beelden, pose };
  }
  return { id: 'vij-' + id, cel, zoom, anker, schaal, kwaliteit: o.k ?? (cel > 128 ? 62 : 72), bouw, anim: A };
}

/* ---------- materiaal en vorm ---------- */
export const nat = (k, o) => mat(k, { ruw: .3, spiegel: .65, ...o });              // natte huid, blad
export const wol = (k, o) => stof(k, { ruw: .95, ...o });
export const steenm = (k, o) => mat(k, { ruw: .92, spiegel: .15, ...o });
export const goud = (k = 0xe0b040, o) => mat(k, { ruw: .34, metaal: .3, spiegel: .75, gloei: .1, ...o });
export const ijsm = (k = 0xa8dcf0, o) => mat(k, { ruw: .12, spiegel: 1.1, vlak: true, gloei: .12, ...o });
export const ei = (rx, ry, rz, m, o) => bol(1, m, { ...o, schaal: [rx, ry, rz] });
/** plek op een ei: hoek vanaf recht vooruit (+ = verre kant), hoogte als hoek boven de evenaar. */
export const opE = (c, r, h, v, u = 1) => [c[0] + r[0] * Math.sin(h) * Math.cos(v) * u, c[1] + r[1] * Math.sin(v) * u, c[2] + r[2] * Math.cos(h) * Math.cos(v) * u];
export const lijnE = (c, r, pt, dik, m, u = 1.0, o) => buis(pt.map(([h, v]) => opE(c, r, h, v, u)), dik, m, { schaduw: false, ...o });
/** hang iets aan een bot dat in de rusthouding langs een richting in modelruimte kijkt (+Z van het ding). */
export function kijkt(f, bot, ding, plek, blik) {
  f.wortel.updateMatrixWorld(true); ding.position.set(...plek);
  ding.quaternion.copy(f.g[bot].getWorldQuaternion(new Qn()).invert().multiply(f.wortel.getWorldQuaternion(new Qn()))).multiply(new Qn().setFromUnitVectors(new V3(0, 0, 1), new V3(...blik).normalize()));
  f.hang(bot, ding); return ding;
}
/** kijker(f, bot, plek, r, blik, { iris, wit, pupil, lid, lidkl, frons, spleet, gloei }): groot levendig oog met iris, pupil, glimlicht en eventueel een ooglid (lid 0..1). */
export function kijker(f, bot, plek, r, blik, o = {}) {
  const w = o.gloei ? lichtgevend(o.wit ?? 0xffffff, o.gloei) : glans(o.wit ?? 0xffffff, { ruw: .3 }), p = o.pupil ?? .5, g = groep({}, bol(r, w, { schaduw: false }));
  const dop = (R, hoek, m, x = 1) => bolkap(R, m, { hoek, rot: [PI / 2, 0, 0], schaal: [x, 1, 1], schaduw: false });      // schijf die om de oogbol ligt
  if (o.iris != null) g.add(dop(r * 1.035, Math.min(1.15, p * 1.75), glans(o.iris, { ruw: .3 })));
  g.add(dop(r * 1.075, p * 1.12, glans(INKT), o.spleet ? .42 : 1), bol(r * .25, lichtgevend(0xffffff, .9), { pos: [-r * .3, r * .4, r * .92], schaduw: false }));
  if (o.lid) g.add(bolkap(r * 1.12, stof(o.lidkl ?? 0x888888, { dubbel: true, ruw: .6 }), { hoek: .75 + .85 * o.lid, rot: [.42, 0, o.frons ?? 0] }));
  return kijkt(f, bot, g, plek, blik);
}
/** dicht(f, bot, plek, r, blik, huid): slapend oog, een bolling met een streepje. */
export function dicht(f, bot, plek, r, blik, huid, o = {}) {
  return kijkt(f, bot, groep({}, bol(r, huid, { schaduw: false }), ring(r * .72, r * .17, mat(INKT, { ruw: .7 }), { rot: [0, 0, PI], boog: PI, pos: [0, r * .2, r * .72], schaduw: false })), plek, blik);
}

/* ---------- kikker ---------- */
/** kikkerkop(f, bot, R, K, o): brede kop met bolle ogen bovenop en een mond van oor tot oor. Regelaar mond 0..1 = hoe ver hij open staat. K = { huid, buik, donker } materialen, iris en lidkl kleuren. */
export function kikkerkop(f, bot, R, K, o = {}) {
  const c = o.c ?? [0, R * .66, .04], r = [R * 1.2, R * .74, R], blik = o.blik ?? [-.25, .08, 1];
  f.hang(bot, ei(...r, K.huid, { pos: c }), ei(R * 1.13, R * .55, R * .97, K.buik, { pos: [c[0], c[1] - R * .22, c[2] + R * .03] }),
    lijnE(c, r, [[-1.5, .16], [-1.2, -.06], [-.7, -.2], [0, -.25], [.7, -.2], [1.2, -.06], [1.5, .16]], R * .045, mat(o.mondkl ?? 0x123c2c, { ruw: .7 }), 1.0),
    ...[1, -1].map(s => bol(R * .05, mat(0x123c2c), { pos: opE(c, r, s * .16, .22, 1.0), schaduw: false })));
  if (o.blos != null) for (const s of [1, -1]) f.hang(bot, ei(R * .17, R * .11, R * .08, stof(o.blos), { pos: opE(c, r, s * 1.0, .1, .98), rot: [0, s * 1.0, 0] }));
  for (const [z, s] of ZIJ) {
    f.hang(bot, bol(R * .4, K.huid, { pos: [c[0] + s * R * .62, c[1] + R * .56, c[2] + R * .2] }));
    kijker(f, bot, [c[0] + s * R * .64, c[1] + R * .66, c[2] + R * .36], R * (o.oog ?? .35), [blik[0] + s * .22, blik[1], blik[2]], { iris: K.iris ?? 0xe0a020, pupil: .46, lid: o.lid, lidkl: o.lidkl ?? K.lidkl ?? 0x10603f, frons: (o.frons ?? 0) * s });
  }
  const bek = ei(R * .5, R * .34, R * .3, mat(0x5a1430, { ruw: .7 }), { pos: [c[0], c[1] - R * .24, c[2] + R * .78], schaduw: false }); f.hang(bot, bek);
  f.regelaar('mond', 0, w => { bek.visible = w > .04; bek.scale.set(R * (.3 + .3 * w), R * .4 * Math.max(.05, w), R * .3); });
  f.kikc = c; f.kikr = r;
}
/** zwemvoet(d, m): platte voet met drie bolle tenen, wijst naar +Z. */
export const zwemvoet = (d, m, m2 = m) => groep({}, ei(d * .95, d * .45, d * 1.2, m, { pos: [0, 0, d * .5] }), ...[-.6, 0, .6].flatMap(h => [stok([0, 0, d * .4], [Math.sin(h) * d * 2, -d * .1, Math.cos(h) * d * 2.1], d * .36, m), bol(d * .5, m2, { pos: [Math.sin(h) * d * 2.05, -d * .08, Math.cos(h) * d * 2.15], schaal: [1, .7, 1] })]));
/** kikker(o): rechtopstaande kikker op het mensenskelet (dezelfde gewrichten en ketens). */
export function kikker(o = {}) {
  const K = { huid: nat(0x178a5a), buik: nat(0xe8dcb4), donker: nat(0x10603f), iris: 0xe0a020, ...o.K }, R = o.kop ?? .42;
  const f = mens({ maat: { heup: .37, spoor: .19, boven: .21, onder: .21, romp: .36, schouder: .27, schouderH: .27, arm: .21, pols: .21, kop: R, ...o.maat }, kleur: { huid: K.huid, lijf: K.huid, broek: K.huid, laars: K.huid }, zonder: ['hoofd', 'handen', 'voeten', 'romp'] });
  const b = o.buik ?? 1; f.K = K;
  f.hang('romp', ei(.33 * b, .3, .28 * b, K.huid, { pos: [0, .17, 0] }), ei(.27 * b, .26, .2 * b, K.buik, { pos: [0, .14, .11 * b] }));
  for (const [z, s] of ZIJ) {
    f.hang('hand' + z, bol(.085, K.huid), ...[-.5, 0, .5].map(h => bol(.055, o.tenen ?? K.huid, { pos: [Math.sin(h) * .11, -.1, Math.cos(h) * .03 + .02] })));
    f.hang('voet' + z, zwemvoet(.11, K.huid, o.tenen ?? K.huid));
    f.hang('been' + z, bol(.15, K.huid, { pos: [0, -.05, 0], schaal: [.9, 1.1, 1.1] }));
  }
  kikkerkop(f, 'hoofd', R, K, o.gezicht);
  return f;
}

/* ---------- marmot ---------- */
/** marmot(o): mollige marmot op het mensenskelet. K = { vacht, licht, donker } materialen; slaap: 'L', 'R', 'beide' of niets = welke ogen dicht zijn; frons; zonder = lijf weglaten (voor passagiers alleen de kop: marmotkop). */
export function marmotkop(f, bot, R, K, o = {}) {
  const c = o.c ?? [0, R * .8, .02], r = [R * 1.06, R * .94, R], slaap = o.slaap ?? '', blik = o.blik ?? [-.3, .05, 1];
  f.hang(bot, ei(...r, K.vacht, { pos: c }), ei(R * .62, R * .42, R * .4, K.licht, { pos: [c[0], c[1] - R * .3, c[2] + R * .78] }), ei(R * .2, R * .14, R * .14, mat(0x3a2430, { ruw: .35 }), { pos: [c[0], c[1] - R * .12, c[2] + R * 1.14], schaduw: false }),
    doos(R * .36, R * .36, R * .12, mat(0xfff8e0, { ruw: .4 }), { rond: R * .04, pos: [c[0], c[1] - R * .6, c[2] + R * 1.1], schaduw: false }),
    ...[1, -1].map(s => ei(R * .3, R * .26, R * .2, K.licht, { pos: opE(c, r, s * .95, -.3, .9) })));
  for (const [z, s] of ZIJ) {
    f.hang(bot, groep({ pos: [c[0] + s * R * .78, c[1] + R * .7, c[2] - R * .12], rot: [0, s * .4 - .2, 0] }, bol(R * .3, K.donker ?? K.vacht, { schaal: [1, 1, .5] }), bol(R * .2, K.licht, { pos: [0, 0, R * .09], schaal: [1, 1, .4] })));
    const p = opE(c, r, s * .5, .22, .86), bl = [blik[0] + s * .3, blik[1], blik[2]];
    if (slaap === 'beide' || slaap === z) dicht(f, bot, p, R * .25, bl, K.vacht); else kijker(f, bot, p, R * .31, bl, { pupil: .55, lid: o.lid, lidkl: K.lidkl ?? 0x8a6240, frons: s * (o.frons ?? 0) });
  }
  const bek = ei(1, 1, 1, mat(0x5a1c2c, { ruw: .7 }), { pos: [c[0], c[1] - R * .55, c[2] + R * .95], schaduw: false }); f.hang(bot, bek);
  const nm = o.mond ?? 'mond'; f.regelaar(nm, o.open ?? 0, w => { bek.visible = w > .04; bek.scale.set(R * (.18 + .2 * w), R * Math.max(.02, .36 * w), R * .22); });
}
export function marmot(o = {}) {
  const K = { vacht: stof(0xa87a50), licht: stof(0xe8cfa8), donker: stof(0x7a5230), ...o.K }, R = o.kop ?? .4;
  const f = mens({ maat: { heup: .33, spoor: .18, boven: .17, onder: .18, romp: .42, schouder: .3, schouderH: .32, arm: .21, pols: .2, kop: R, buik: 1.12, ...o.maat }, kleur: { huid: K.vacht, lijf: o.lijf ?? K.vacht, mouw: o.mouw ?? K.vacht, onderarm: K.vacht, hand: K.donker, broek: o.broek ?? K.vacht, been: K.vacht, laars: o.laars ?? K.donker }, zonder: ['hoofd', ...(o.zonder ?? [])] });
  f.K = K; f.hang('hoofd'); marmotkop(f, 'hoofd', R, K, { c: [0, R * .8, .04], ...o.gezicht });
  if (o.staart !== false) f.hang('heup', langs(capsule(.1, .2, K.donker, { pos: [0, .02, -.34] }), [0, .5, -1]));
  return f;
}
/** slaapmuts(f, naam, bot, plek, r, { kleur, band, kwast, n, lengte, rust, strepen }): slappe slaapmuts met kwast die nadeint. */
export function slaapmuts(f, naam, bot, plek, r, o = {}) {
  const n = o.n ?? 4, L = o.lengte ?? r * .62, m = wol(o.kleur ?? 0x2c4a7c), st = [r * 1.02, r * .92, r * .66, r * .42, r * .2].slice(0, n + 1);
  const b = kettingbotten(f, naam, bot, plek, n, L, { wijs: 1, rust: o.rust ?? [-.35, 0, .1], krul: o.krul ?? [-.75, .12] });
  f.ketting(naam, { schakels: b.slice(1), wijs: 1, sleep: o.sleep ?? .13, traag: .05, max: .7, wind: o.wind ?? .12, windZ: .7, stijf: [.6, 1, 1.3] });
  slang(f, b, { stralen: st, mat: m, punt: [0, L, 0], zijden: 18, stappen: 16 });
  f.hang(b[0], ring(r * .98, r * .2, wol(o.band ?? 0xf4ead8), { rot: [PI / 2, 0, 0], pos: [0, r * .02, 0] }));
  if (o.strepen != null) for (let i = 1; i < n; i++) f.hang(b[i], ring(st[i] * 1.0, r * .09, wol(o.strepen), { rot: [PI / 2, 0, 0] }));
  f.hang(b[n - 1], bol(o.kwastr ?? r * .32, wol(o.kwast ?? 0xf4ead8), { pos: [0, L * 1.15, 0] })); return b;
}

/* ---------- poses ---------- */
/** klap(sta, haal, raak, na, o): aanval van 8 beelden met raakbeeld 4; het laatste beeld is weer de vechthouding. */
export const klap = (sta, haal, raak, na, o = {}) => { const n = o.n ?? 8, r = (o.raak ?? 4) / n; return totRust(q => sleutels(q, [[0, sta], [r * .6, haal, o.op ?? uit], [r, raak, o.neer ?? aan], [r + (1 - r) * .36, na ?? raak, uit], [1, sta]]), n, r); };
/** met(pose, extra): voeg regelaars toe die niet gemengd worden: extra is een functie van q. */
export const met = (pose, extra) => (q, f) => ({ ...pose(q, f), ...extra(q) });
export const loop2 = (q, o = {}) => { const b = loopbenen(q, { pas: .34, til: .1, wip: .04, spoor: .02, ...o }), z = o.zwaai ?? .5; return { ...b, armR: [-z * Math.cos(TAU * q), o.spreid ?? .15, 0], armL: [z * Math.cos(TAU * q), o.spreid ?? .15, 0], elleboogL: o.elleboog ?? .5, elleboogR: o.elleboog ?? .5, hoofd: plus(b.hoofd, o.hoofd ?? [0, -.25, 0]) }; };
/** hup(q, { pas, hoog }): kikkersprong met beide benen: hurken, afzetten, zweven, landen. Geeft heup, stapL/R en de fase w (0 = grond, 1 = hoogste punt). */
export function hup(q, o = {}) {
  const P = o.pas ?? .5, H = o.hoog ?? .3, van = .28, w = q < van ? 0 : Math.sin(PI * (q - van) / (1 - van)), hurk = q < van ? Math.sin(PI * q / van) : 0, z = q < van ? P / 2 - P * zacht(q / van) * .0 - P * (q / van) : -P / 2 + P * zacht((q - van) / (1 - van));
  const v = s => [s * .03, w * H * 1.0, z * .5 + (s > 0 ? .05 : -.02), q > van ? .7 * Math.sin(TAU * (q - van) / (1 - van)) : 0];
  return { w, hurk, heup: { p: [0, w * H - .1 * hurk, 0], r: [.12 + .15 * hurk - .1 * w, 0, 0] }, stapL: v(1), stapR: v(-1), hoofd: [-.12 * w + .1 * hurk, -.25, 0] };
}

/* ---------- effecten en losse deeltjes ---------- */
/** spuit(f, naam, bot, van, naar, mats, { n, r, boog, spreid }): vaste druppels, kooltjes of eieren die van `van` naar `naar` vliegen (met omlijning). Regelaar 0..1; op 0 en 1 weg. */
export function spuit(f, naam, bot, van, naar, mats, o = {}) {
  const n = o.n ?? 6, L = [], A = new V3(...van), B = new V3(...naar);
  for (let i = 0; i < n; i++) { const b = o.vorm ? o.vorm(i) : bol((o.r ?? .09) * (1 - .5 * i / n), mats[i % mats.length], { schaduw: false }); b.visible = false; f.hang(bot, b); L.push(b); }
  f.regelaar(naam, 0, w => L.forEach((b, i) => {
    const u = klem(w * (1 + (o.rij ?? .5)) - i / n * (o.rij ?? .5), 0, 1); b.visible = w > .01 && u > .02 && u < .985; if (!b.visible) return;
    b.position.lerpVectors(A, B, u); b.position.y += (o.boog ?? .15) * 4 * u * (1 - u); const s = (o.spreid ?? .1) * u; b.position.x += Math.cos(i * 2.4) * s; b.position.y += Math.sin(i * 2.4) * s;
    if (o.draai) b.rotation.set(w * 9 + i, w * 5 + i, 0);
  })); return L;
}
/** licht(f, naam, bot, plek, kleur, maat, sterkte, o): zachte gloed; regelaar = sterkte 0..1 (standaard o.rust). */
export function licht(f, naam, bot, plek, kleur, maat, sterkte = .7, o = {}) {
  const g = gloed(kleur, maat, 0, { kern: o.kern ?? .1, stralen: o.stralen }); g.position.set(...plek); f.hang(bot, g);
  f.regelaar(naam, o.rust ?? 0, w => { g.visible = w > .02; g.scale.setScalar(maat * (.7 + .3 * w)); g.material.uniforms.sterkte.value = sterkte * Math.min(1.3, w); }); return g;
}
/** tong(f, naam, bot, van, richting, lengte, r, m): tong die uitschiet; regelaar 0..1 = hoe ver. */
export function tong(f, naam, bot, van, richting, lengte, r, m, o = {}) {
  const s = staaf(r, m), p = o.punt ?? bol(r * 1.9, m), d = new V3(...richting).normalize(); f.hang(bot, s, p);
  f.regelaar(naam, o.rust ?? 0, w => { const L = lengte * w, e = [van[0] + d.x * L, van[1] + d.y * L - (o.zak ?? 0) * (1 - w) * .3, van[2] + d.z * L]; s.visible = p.visible = w > .02; if (s.visible) { zetStaaf(s, van, e); p.position.set(...e); } });
}
/** nootjes(f, naam, bot, plek, kleur, o): muzieknoten die opstijgen (met omlijning). Regelaar 0..1 rond; -1 = weg. */
export function noten(f, naam, bot, plek, m, o = {}) {
  const n = o.n ?? 3, s = o.maat ?? 1, L = [];
  for (let i = 0; i < n; i++) { const g = groep({}, ei(.075 * s, .055 * s, .05 * s, m, { rot: [0, 0, .4] }), stok([.06 * s, .02 * s, 0], [.06 * s, .24 * s, 0], .022 * s, m), stok([.06 * s, .24 * s, 0], [.15 * s, .16 * s, 0], .028 * s, m)); f.hang(bot, g); L.push(g); }
  f.regelaar(naam, -1, w => L.forEach((g, i) => { const u = ((w + i / n) % 1 + 1) % 1; g.visible = w >= 0 && u > .04 && u < .96; if (!g.visible) return; const r = o.uit ?? .5; g.position.set(plek[0] - .1 * i + .08 * Math.sin(TAU * (u + i * .3)), plek[1] + (o.hoog ?? .5) * u, plek[2] + r * u); g.scale.setScalar(.6 + .5 * Math.sin(PI * u)); g.rotation.set(0, -.6, .25 * Math.sin(TAU * u)); }));
}
/** grondring(f, naam, kleur, maat): lichtkring over de grond (aura, roepen). Regelaar 0..1. */
export function grondring(f, naam, kleur, maat, o = {}) {
  const L = [0, 1].map(i => { const m = new THREE.MeshBasicMaterial({ color: kleur, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), r = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 40), m); r.rotation.x = -PI / 2; r.position.y = .03; r.layers.set(FX); f.hang('wortel', r); return [r, m]; });
  f.regelaar(naam, 0, w => L.forEach(([r, m], i) => { const u = klem(w * 1.3 - .3 * i, 0, 1); r.visible = u > .02 && u < .99; r.scale.setScalar(maat * (.25 + .75 * uit(u))); m.opacity = .75 * (1 - u); }));
}
export { THREE, Figuur, FX, TAU, NAAR_CAMERA, bol, capsule, doos, cilinder, kegel, ring, draai, bolkap, buis, pers, groep, gloed, slang, kettingbotten, staaf, zetStaaf, stof, leer, metaal, glans, lichtgevend, mat, mens, sleutels, plus, loopbenen, stap, golf, puls, klem, uit, aan, zacht, recht, stok, langs, tand, pluk, staart, totRust };
