/* Dijkwacht: gedeelde bouwdelen voor het bestiarium (Onderburen en Vindersgilde). Eigen ontwerp.
   def (definitie met juiste looptijd), waggel, ram, prik, slaan (houdingen), mol en minimol (molfamilie), ogen met oogleden, klauwhanden, stro, spetters, kring. */
import { THREE, Figuur, TAU, bol, capsule, doos, cilinder, kegel, ring, bolkap, draai, pers, buis, groep, gloed, fxMat, stof, leer, metaal, glans, lichtgevend, mat } from './figuur.js';
import { mens, opHoofd } from './mens.js';
import { oogOp, hoorn, stok, langs, pluk, poot, totRust } from './wezen.js';
import { sleutels, stap, golf, klem, puls, zacht, uit, aan, recht } from './animatie.js';
import { willekeur } from './bazen-delen.js';

export const PI = Math.PI, ZIJ = [['L', 1], ['R', -1]], ROZE = 0xe79c92, IVOOR = 0xf4ead0;

/** def(id, { hoogte, sp, kruin, cel, zoom, bouw, cyc, loop, aanval, extra, rust }): cyc = afgelegde modeleenheden per loopcyclus; daaruit volgt de fps bij snelheid sp.
    aanval en extra: { pose, n, raak (beeldnummer), fps }. */
export function def(id, o) {
  const n = o.n ?? 8, veld = o.cyc ? o.cyc * o.hoogte / o.kruin * 1.02 : 0, per = o.per ?? klem(veld / o.sp, o.min ?? .42, o.max ?? 1.15);
  const eens = a => { const b = a.n ?? 8, r = (a.raak ?? 4) / b; return { beelden: b, fps: a.fps ?? 11, raak: r, pose: a.vrij ? a.pose : totRust(a.pose, b, r) }; };
  const anim = { loop: { beelden: n, fps: +(n / per).toFixed(1), lus: true, pose: o.loop, snelheid: o.snel ?? [0, 0, .9] } };
  for (const k of ['aanval', 'extra', 'rust']) if (o[k]) anim[k] = eens(o[k]);
  return { id: 'vij-' + id, cel: o.cel ?? 128, zoom: o.zoom ?? 1.4, kwaliteit: o.kwaliteit, anker: o.anker ?? [.5, .84375], veld: { hoogte: o.hoogte, kruin: o.kruin }, bouw: o.bouw, anim };
}

/* ---------- houdingen ---------- */
/** waggel(q, { pas, til, wip, zw, rol, knik, bot }): tweebenig waggelen van een bol lijf (poten L en R van poot()). */
export function waggel(q, o = {}) {
  const v = { pas: o.pas ?? .28, til: o.til ?? .11 }, s = Math.sin(TAU * q);
  return { stapR: stap(q, v), stapL: stap(q + .5, v), [o.bot ?? 'lijf']: { p: [-(o.zw ?? .04) * s, (o.wip ?? .05) * (1 - Math.cos(2 * TAU * q)) / 2, 0], r: [(o.leun ?? .04) + (o.knik ?? .05) * Math.cos(2 * TAU * q), (o.draai ?? .1) * Math.cos(TAU * q), (o.rol ?? .16) * s] } };
}
/** ram(bot, { ver, kant, op, terug }, voor, klap): een lijf haalt naar achteren uit en ramt naar voren; raak op .5. voor en klap = extra poses. */
export const ram = (bot, o = {}, voor = {}, klap = {}, basis = {}) => q => { const v = o.ver ?? .3, k = o.kant ?? .6; return sleutels(q, [
  [0, { ...basis, [bot]: { p: [0, 0, 0], r: [0, 0, 0] } }], [.3, { ...basis, [bot]: { p: [0, o.zak ?? -.05, -(o.terug ?? v * .5)], r: [-k * (o.hef ?? .5), 0, 0] }, ...voor }, uit],
  [.5, { ...basis, [bot]: { p: [0, o.op ?? .05, v], r: [k, 0, 0] }, ...klap }, aan], [.66, { ...basis, [bot]: { p: [0, (o.op ?? .05) * .5, v * .8], r: [k * .75, 0, 0] }, ...klap }, uit], [1, { ...basis, [bot]: { p: [0, 0, 0], r: [0, 0, 0] } }]]); };

/* ---------- gezicht ---------- */
/** loens(f, bot, plek, r, blik, { lid, dicht, onder }): groot oog met een ooglid (dicht 0..1) voor lui die tegen de zon knijpen. */
export function loens(f, bot, plek, r, blik, o = {}) {
  const e = oogOp(f, bot, plek, r, blik, { pupil: .58, ...o });
  if (o.lid) e.add(bolkap(r * 1.12, o.lid, { hoek: .5 + (o.dicht ?? .45) * 1.5, rot: [.2, 0, o.scheef ?? 0] }));
  if (o.onder) e.add(bolkap(r * 1.1, o.onder, { hoek: .85, rot: [PI - .15, 0, 0] }));
  return e;
}
/** ogenpaar(f, bot, [x, y, z], r, o): twee grote ogen naast elkaar; draai = hoeveel ze naar buiten kijken. */
export function ogenpaar(f, bot, p, r, o = {}) { for (const [, s] of ZIJ) loens(f, bot, [s * p[0] + (o.cx ?? 0), p[1], p[2]], r * (s > 0 ? 1 : o.scheel ?? 1), [s * (o.draai ?? .25) - (o.cam ?? .35), o.op ?? .12, 1], { ...o, scheef: s * (o.frons ?? 0) }); }
/** kijk(f, ry, rx, bot): draai het hoofd in de rusthouding een stukje naar de camera. */
export function kijk(f, ry = -.3, rx = 0, bot = 'hoofd') { const b = f.g[bot]; b.rotation.set(rx, ry, 0, 'YXZ'); f.info[bot].rustQ.copy(b.quaternion); return f; }

/* ---------- lijfdelen ---------- */
/** klauwhand(s, { huid, nagel, vingers }): enorme graafhand die in het verlengde van de arm (-Y) ligt, plat in het XY-vlak. */
export function klauwhand(s, o = {}) {
  const h = o.huid ?? stof(ROZE, { ruw: .7 }), n = o.nagel ?? mat(IVOOR, { ruw: .4 }), g = groep({ pos: o.pos }, bol(s, h, { pos: [0, -s * .7, 0], schaal: [1.12, 1, .55] })), k = o.vingers ?? 4;
  for (let i = 0; i < k; i++) { const a = (i - (k - 1) / 2) * .42, x = Math.sin(a), y = -Math.cos(a); g.add(stok([x * s * .7, -s * .7 + y * s * .5, 0], [x * s * 1.35, -s * .7 + y * s * 1.2, 0], s * .27, h), langs(kegel(s * .24, s * .8, n, { pos: [x * s * 1.75, -s * .7 + y * s * 1.68, 0], zijden: 9 }), [x, y, .25])); }
  return g;
}
/** plukken(rij van [plek, richting, r, h], mats): bosje haar, stro of gras. */
export const plukken = (lijst, mats, plat = .6) => lijst.map(([p, n, r, h], i) => pluk(r, h, mats[i % mats.length], { pos: [p[0] + n[0] * h * .35, p[1] + n[1] * h * .35, p[2] + n[2] * h * .35], naar: n, plat }));
/** waaier(n, h, r, mats, { uit, straal, zaad }): opstaande kuif van n plukken rond de oorsprong. */
export function waaier(n, h, r, mats, o = {}) {
  const w = willekeur(o.zaad ?? 3), l = [];
  for (let i = 0; i < n; i++) { const a = i * 2.4, u = Math.sqrt((i + .3) / n), R = (o.straal ?? .16) * u, k = (o.uit ?? .8) * u; const d = new THREE.Vector3(Math.cos(a) * k, 1, Math.sin(a) * k).normalize(); l.push([[Math.cos(a) * R, 0, Math.sin(a) * R], d.toArray(), r, h * (1.05 - .35 * u + .2 * w())]); }
  return groep({ pos: o.pos, rot: o.rot }, plukken(l, mats, o.plat));
}
/** madelief(r): bloemetje plat op zijn plek, normaal langs +Y. */
export function madelief(r, o = {}) { const g = groep({ pos: o.pos, rot: o.rot }), m = stof(o.kleur ?? 0xffffff, { ruw: .6 }); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.add(bol(r * .42, m, { pos: [Math.cos(a) * r * .62, 0, Math.sin(a) * r * .62], schaal: [1, .5, 1], schaduw: false })); } g.add(bol(r * .4, stof(o.hart ?? 0xf2c230), { pos: [0, r * .14, 0], schaduw: false })); return naarN(g, o.n); }
export function naarN(g, n) { if (n) g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...n).normalize()); return g; }
/** opEi(c, [rx, ry, rz], a, t): punt en normaal op een ei: a = hoek rond Y vanaf voren (+Z), t = hoek vanaf de top. */
export function opEi(c, r, a, t, uitw = 1) { const n = [Math.sin(a) * Math.sin(t), Math.cos(t), Math.cos(a) * Math.sin(t)]; return { p: [c[0] + n[0] * r[0] * uitw, c[1] + n[1] * r[1] * uitw, c[2] + n[2] * r[2] * uitw], n: new THREE.Vector3(n[0] / r[0], n[1] / r[1], n[2] / r[2]).normalize().toArray() }; }

/** snuit(f, bot, c, r, { vacht, licht, neus, lang, dik }): spitse molsnuit met grote roze neus en snorharen; c = midden van de kop, r = straal. */
export function snuit(f, bot, c, r, o = {}) {
  const L = o.lang ?? 1, v = o.vacht, y = c[1] - r * .16, z = c[2], D = o.dik ?? 1;
  f.hang(bot, hoorn([[0, y, z + r * .45], [0, y - r * .05, z + r * (.95 + .2 * L)], [0, y + r * .03, z + r * (1.05 + .55 * L)]], [r * .66 * D, r * .42 * D, r * .24 * D], v), bol(r * .27 * (o.neusmaat ?? 1), glans(o.neus ?? 0xf08f8f, { ruw: .35 }), { pos: [0, y + r * .08, z + r * (1.1 + .58 * L)] }));
  if (o.tand !== false) f.hang(bot, doos(r * .2, r * .26, r * .09, mat(0xfffbe8, { ruw: .4 }), { rond: .02, pos: [0, y - r * .5, z + r * (.98 + .14 * L)] }));
  if (o.haren !== false) for (const s of [1, -1]) for (const k of [-.25, .2]) f.hang(bot, stok([s * r * .3, y, z + r * (.98 + .25 * L)], [s * r * 1.05, y + r * k, z + r * (.95 + .2 * L)], r * .03, stof(o.haar ?? 0xe8dcd0), { schaduw: false }));
}
/** mol({ vacht, buik, maat, dik, hand, ... }): rechtopstaande mol op het mensenskelet: peervormig lijf, spitse snuit, graafhanden, roze voeten. */
export function mol(o = {}) {
  const V = stof(o.vacht ?? 0x5a4d52, { ruw: .8 }), B = stof(o.buik ?? 0x7d6d6e), H = stof(o.huid ?? ROZE, { ruw: .7 }), d = o.dik ?? 1;
  const f = mens({ maat: { heup: .36, spoor: .19, boven: .17, onder: .16, enkel: .05, romp: .5, schouder: .36, schouderH: .37, arm: .22, pols: .22, kop: .39, ...o.maat }, kleur: { huid: V, lijf: V, mouw: o.mouw ?? V, onderarm: o.onderarm ?? V, broek: o.broek ?? V, laars: V, been: o.been ?? V }, zonder: ['handen', 'hoofd', 'voeten', 'romp', 'bekken', ...(o.zonder ?? [])] });
  const h = f.maten.romp / .5; f.vacht = V; f.huid = H;
  f.hang('romp', draai([[.05, -.2], [.34 * d, -.16], [.45 * d, .02 * h], [.43 * d, .2 * h], [.33 * d, .4 * h], [.18 * d, .55 * h], [.02, .6 * h]], o.lijf ?? V, { schaal: [1, 1, .92] }));
  if (o.buik !== false && !o.lijf) f.hang('romp', bol(.36 * d, B, { pos: [0, .1 * h, .13 * d], schaal: [.92, 1.05 * h, .84] }));
  const c = f.kop.c, r = f.kop.r;
  f.hang('hoofd', bol(r, V, { pos: c, schaal: [1.02, .92, 1] }));
  snuit(f, 'hoofd', c, r, { vacht: V, ...o.snuit });
  if (o.oog !== false) ogenpaar(f, 'hoofd', [r * .42, c[1] + r * .38, c[2] + r * .72], r * (o.oog ?? .27), { lid: V, onder: V, dicht: .5, ...o.oogopties });
  for (const [z, s] of ZIJ) {
    f.hang('hoofd', bol(r * .2, H, { pos: [s * r * .92, c[1] + r * .32, c[2] - r * .12], schaal: [.5, 1, 1] }));
    f.hang('hand' + z, klauwhand(o.hand ?? .15, { huid: H }));
    if (o.voeten !== false) { f.hang('voet' + z, bol(.13, H, { pos: [0, .01, .06], schaal: [.95, .55, 1.4] })); for (const k of [-1, 0, 1]) f.hang('voet' + z, bol(.05, H, { pos: [k * .075, 0, .24 - Math.abs(k) * .02] })); }
  }
  return f;
}
/** minimol(f, naam, ouder, plek, s, { vacht, jas }): kleine zittende of hangende mol: botten <naam>, <naam>kop, <naam>armL/R, <naam>elleL/R (hand op -Y). */
export function minimol(f, naam, ouder, plek, s, o = {}) {
  const V = stof(o.vacht ?? 0x5a4d52, { ruw: .8 }), J = o.jas ?? stof(0x5f9e3a), H = stof(ROZE, { ruw: .7 }), r = .3 * s;
  f.bot(naam, ouder, plek, { rust: o.rust }); f.bot(naam + 'kop', naam, [0, .44 * s, .02 * s], { rust: [0, o.blik ?? -.35, 0] });
  f.hang(naam, draai([[.03, -.08], [.25, -.04], [.29, .1], [.23, .3], [.1, .44], [.01, .47]].map(p => [p[0] * s, p[1] * s]), J), bol(.05 * s, metaal(0xf5c838), { pos: [-.05 * s, .24 * s, .25 * s] }), bol(.05 * s, metaal(0xf5c838), { pos: [-.05 * s, .1 * s, .29 * s] }));
  const c = [0, r * .72, 0]; f.hang(naam + 'kop', bol(r, V, { pos: c, schaal: [1.02, .93, 1] })); snuit(f, naam + 'kop', c, r, { vacht: V, tand: o.tand ?? false, haren: false, ...o.snuit });
  if (o.ogen !== false) ogenpaar(f, naam + 'kop', [r * .42, c[1] + r * .36, r * .72], r * (o.oog ?? .3), { lid: V, dicht: .3, ...o.oogopties });
  for (const [z, t] of ZIJ) {
    f.bot(naam + 'arm' + z, naam, [t * .22 * s, .32 * s, .02 * s], { soort: 'schouder', zijde: t }); f.bot(naam + 'elle' + z, naam + 'arm' + z, [0, -.17 * s, 0], { soort: 'scharnier', richting: -1 });
    f.hang(naam + 'arm' + z, capsule(.075 * s, .15 * s, J, { pos: [0, -.08 * s, 0] })); f.hang(naam + 'elle' + z, capsule(.065 * s, .12 * s, J, { pos: [0, -.06 * s, 0] }), klauwhand(.095 * s, { huid: H, pos: [0, -.13 * s, 0] }));
    if (o.benen !== false) f.hang(naam, capsule(.085 * s, .16 * s, o.broek ?? V, { pos: [t * .2 * s, -.08 * s, .14 * s], rot: [.9, 0, t * .5] }), bol(.1 * s, o.laars ?? H, { pos: [t * .26 * s, -.2 * s, .25 * s], schaal: [.8, .8, 1.3] }));
  }
  f.kopvan = f.kopvan || {}; f.kopvan[naam] = { c, r }; return V;
}

/* ---------- voorwerpen ---------- */
/** riek(L, { ijzer, tanden }): hooiriek langs +Y met de greep in de oorsprong. */
export function riek(L, o = {}) {
  const hout = leer(o.hout ?? 0x9a6a3a, { ruw: .8 }), y = metaal(o.ijzer ?? 0xa86a4a, { ruw: .6 }), n = o.tanden ?? 3, b = o.breed ?? .2, d = o.dik ?? .04, t = o.lang ?? .34;
  const g = groep({}, cilinder(d, d * 1.1, L + .5, hout, { pos: [0, (L - .5) / 2, 0], zijden: 10 }), bol(d * 1.4, hout, { pos: [0, -.5, 0] }), cilinder(d * 1.35, d * 1.35, .1, y, { pos: [0, L - .02, 0], zijden: 10 }));
  for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * b; g.add(buis([[0, L, 0], [x * .8, L + .05, 0], [x, L + .14, 0], [x, L + .14 + t, .02]], d * .8, y, { stappen: 16 }), kegel(d * .85, .12, y, { pos: [x, L + .19 + t, .02], zijden: 8 })); }
  return g;
}
/** kaas(s): gele kaaspunt met gaten. */
export function kaas(s, o = {}) { const g = groep({ pos: o.pos, rot: o.rot }, pers([[-.5 * s, -.3 * s], [.6 * s, -.3 * s], [-.5 * s, .4 * s]], .42 * s, stof(0xffcf3a, { ruw: .5 }), { rand: .02 })); for (const [x, y] of [[-.3, -.08], [-.05, -.16], [.2, -.2], [-.32, .16]]) g.add(bol(.085 * s, stof(0xc98a1c), { pos: [x * s, y * s, .2 * s], schaal: [1, 1, .4], schaduw: false }), bol(.085 * s, stof(0xc98a1c), { pos: [x * s, y * s, -.2 * s], schaal: [1, 1, .4], schaduw: false })); return g; }
/** kring(f, naam, kleur, straal, { hoog, n }): uitdijende lichtkringen (helen, roepen, aura). Regelaar 0..1. */
export function kring(f, naam, kleur, straal = .8, o = {}) {
  const l = [0, 1].map(i => { const m = fxMat(kleur, 0), k = ring(1, .05, m, { rot: [PI / 2, 0, 0], pos: [0, (o.hoog ?? .04) + i * .02, 0], fx: true }); f.hang(o.bot ?? 'wortel', k); return [k, m, i]; });
  f.regelaar(naam, 0, w => { for (const [k, m, i] of l) { const u = klem(w * 1.25 - i * .25); k.visible = u > .02 && u < .99; k.scale.setScalar(straal * (.25 + .75 * u)); m.opacity = .9 * Math.sin(PI * u); } });
}
/** damp(f, naam, bot, plek, kleur, { n, hoog, maat, dx }): sliert wolkjes die in een lus opstijgt; regelaar naam = fase (0..1), naam + 'kracht'. */
export function damp(f, naam, bot, plek, kleur, o = {}) {
  const n = o.n ?? 3, l = Array.from({ length: n }, () => { const g = gloed(kleur, 1, 0, { kern: .001 }); f.hang(bot, g); return g; });
  f.regelaar(naam + 'kracht', 1, () => {});
  f.regelaar(naam, 0, (w, pose) => l.forEach((g, i) => { const u = ((w + i / n) % 1 + 1) % 1, k = pose[naam + 'kracht'] ?? 1; g.position.set(plek[0] + (o.dx ?? 0) * u + .05 * Math.sin(TAU * (u + i * .3)), plek[1] + (o.hoog ?? .6) * u, plek[2] + (o.dz ?? 0) * u); g.scale.setScalar((o.maat ?? .3) * (.5 + .9 * u) * (.6 + .4 * k)); g.material.uniforms.sterkte.value = Math.min(1, (o.sterkte ?? .8) * k * Math.sin(PI * Math.min(1, u * 1.05 + .04))); }));
}
/** kruimels(f, naam, mats, { n, plek, val, wijd, maat, achter }): brokjes die loskomen en achterblijven; regelaar naam = fase in een lus (onzichtbaar op 0). */
export function kruimels(f, naam, mats, o = {}) {
  const n = o.n ?? 2, w = willekeur(o.zaad ?? 5), l = Array.from({ length: n }, (_, i) => { const m = o.vorm ? o.vorm(i) : bol(o.maat ?? .06, mats[i % mats.length], { schaal: [1, .8, 1.1] }); f.hang('wortel', m); return [m, w() * 2 - 1, w()]; });
  f.regelaar(naam, -1, q => l.forEach(([m, a, b], i) => { const u = ((q + i / n) % 1 + 1) % 1, p = o.plek ?? [0, .4, 0], h = p[1] * (1 - Math.min(1, u * 1.9) ** 2) + (o.maat ?? .06) * .6; m.visible = q >= 0 && u < (o.tot ?? .8); m.position.set(p[0] + a * (o.wijd ?? .3), h, p[2] - (o.achter ?? .5) * u); m.rotation.set(u * 5, b * 6, 0); m.scale.setScalar(u > .6 ? Math.max(.05, 1 - (u - .6) * 4) : 1); }));
}
/** bloes(R, mats, rijen): schubben (dakpannen) in ringen om een as; rijen = [[straal, hoogte, aantal, kantel], ...]. */
export function schubben(rijen, mats, o = {}) {
  const g = groep({}), b = o.b ?? .2, h = o.h ?? .24, omtrek = [[-b / 2, h * .5], [b / 2, h * .5], [b / 2, -h * .22], [0, -h * .5, b / 2, -h * .5], [-b / 2, -h * .22, -b / 2, -h * .5]];
  rijen.forEach(([R, y, n, k], j) => { for (let i = 0; i < n; i++) { const a = (i + (j % 2) * .5) * TAU / n, t = pers(omtrek, o.dik ?? .06, mats[(i * 7 + j * 3) % mats.length], { rand: .02, pos: [Math.sin(a) * R, y, Math.cos(a) * R * (o.plat ?? .85)] }); t.rotation.set(-(k ?? .2), a, 0, 'YXZ'); g.add(t); } });
  return g;
}
export { sleutels, stap, golf, klem, puls, zacht, uit, aan, recht, willekeur };
