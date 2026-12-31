/* Dijkwacht renderpijplijn: bouwstenen voor de bondgenoten (opgeroepen beesten) en de Oerkring.
   Steen:    vlakmat, rots (hoekige kei), steen (ruwe zuil of blok, voet op y = 0), rune (gloeiend teken), mosplak, graspol, bloem, klimop.
   Tuig:     rugdoek (gebogen dek met oranje bies), band (riem om een lijf langs Z), halsdoek.
   Wezens:   veervleugel (vogelvleugel met dezelfde botnamen als vleugel, dus slag() werkt), bliksem (zigzagschicht).
   Effecten: vuurstoot (vlammende adem), klapring (schokgolf op de grond).
   Hout:     totem, vaandel, takkenkrans. */
import { THREE, FX, TAU, bol, capsule, doos, cilinder, kegel, ring, pers, buis, groep, gloed, fxMat, stof, leer, metaal, lichtgevend, mat, v3 } from './figuur.js';
import { stok, pluk, tand, langs } from './wezen.js';
import { willekeur } from './bazen-delen.js';

const V3 = THREE.Vector3, PI = Math.PI;
export const BLAUW = 0x2f6ad0, BLAUWD = 0x234f9e, ORANJE = 0xff8c1c, RUNE = 0x5fd0ff;
function maas(geo, m, o = {}) {
  const x = new THREE.Mesh(geo, m); x.castShadow = o.schaduw !== false; x.receiveShadow = true;
  if (o.pos) x.position.set(...o.pos); if (o.rot) x.rotation.set(...o.rot);
  if (o.schaal != null) Array.isArray(o.schaal) ? x.scale.set(...o.schaal) : x.scale.setScalar(o.schaal);
  return x;
}
/* vaste ruis per plek, zodat dubbele hoekpunten samen verschuiven en er geen kieren vallen */
const ruisOp = (x, y, z, zaad) => { const s = Math.sin(Math.round(x * 997) * 12.9898 + Math.round(y * 997) * 78.233 + Math.round(z * 997) * 37.719 + zaad * 4.137) * 43758.5453; return s - Math.floor(s) - .5; };
function verruw(geo, ruis, zaad) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + ruis * ruisOp(x, y, z, zaad), y + ruis * ruisOp(y, z, x, zaad + 7), z + ruis * ruisOp(z, x, y, zaad + 13)); }
  geo.computeVertexNormals(); return geo;
}

/* ---------- steen ---------- */
/** vlakmat(kleur, o): materiaal met zichtbare vlakken (steen, ijs, kristal). */
export const vlakmat = (k, o) => mat(k, { ruw: .88, spiegel: .2, vlak: true, ...o });
/** rots(r, m, { zaad, ruis, detail, pos, rot, schaal }): hoekige kei. */
export const rots = (r, m, o = {}) => maas(verruw(new THREE.IcosahedronGeometry(r, o.detail ?? 1), r * (o.ruis ?? .28), o.zaad ?? 1), m, o);
/** steen(b, h, d, m, { zaad, ruis, taps, scheef, delen }): ruwe zuil of blok, de voet op y = 0; taps = breedte boven ten opzichte van onder, scheef = schuine bovenkant. */
export function steen(b, h, d, m, o = {}) {
  const n = o.delen ?? [2, Math.max(2, Math.round(h / Math.max(b, d) * 2)), 2], geo = new THREE.BoxGeometry(b, h, d, ...n), p = geo.attributes.position, t = o.taps ?? .75;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const u = y / h + .5, hoek = Math.abs(x) > b * .49 && Math.abs(z) > d * .49 ? .84 : 1, k = (1 + (t - 1) * u) * hoek;
    if (u > .99) { y += (o.scheef ?? .12) * b * (x / b) * 2; if (hoek < 1 || Math.abs(x) > b * .49 || Math.abs(z) > d * .49) y -= Math.min(b, d) * .14; }
    p.setXYZ(i, x * k, y + h / 2, z * k);
  }
  return maas(verruw(geo, Math.min(b, d) * (o.ruis ?? .2), o.zaad ?? 1), m, o);
}
/** rune(soort, maat, { kleur, sterkte, dik, licht }): gloeiend teken uit rechte halen, kijkt langs +Z, middelpunt in de oorsprong. soort 0..5 (eigen tekens). */
const TEKENS = [
  [[0, -.5, 0, .5], [0, .1, .32, .42], [0, .1, -.32, .42]],                                  // spriet
  [[-.25, -.5, -.25, .5], [-.25, .5, .28, .15], [.28, .15, -.25, -.12]],                      // vaan
  [[0, .5, .3, 0], [.3, 0, 0, -.5], [0, -.5, -.3, 0], [-.3, 0, 0, .5]],                       // ruit
  [[-.28, .5, .22, .12], [.22, .12, -.22, -.12], [-.22, -.12, .28, -.5]],                     // schicht
  [[-.28, -.5, 0, .15], [.28, -.5, 0, .15], [0, .15, 0, .5], [-.3, .28, .3, .28]],            // drager
  [[-.3, .4, 0, .05], [.3, .4, 0, .05], [0, .05, 0, -.5], [-.22, -.25, .22, -.25]]            // kelk
];
export function rune(soort, s, o = {}) {
  const m = lichtgevend(o.kleur ?? RUNE, o.sterkte ?? 1.0), d = (o.dik ?? .13) * s, g = groep({ pos: o.pos, rot: o.rot });
  for (const [x0, y0, x1, y1] of TEKENS[soort % TEKENS.length]) g.add(stok([x0 * s, y0 * s, 0], [x1 * s, y1 * s, 0], d / 2, m, { schaduw: false }));
  if (o.licht !== 0) { const l = gloed(o.kleur ?? RUNE, s * 1.9, o.licht ?? .3, { kern: .001 }); l.position.set(0, 0, d); g.add(l); g.userData.licht = l; }
  return g;
}
/** mosplak(b, d, { zaad, n, kleuren }): plak mos van platte bollen, de onderkant op y = 0. */
export function mosplak(b, d, o = {}) {
  const r = willekeur(o.zaad ?? 2), g = groep({ pos: o.pos, rot: o.rot, schaal: o.schaal }), k = (o.kleuren ?? [0x4c8a3a, 0x67a848, 0x3d7434]).map(c => stof(c)), n = o.n ?? 7;
  for (let i = 0; i < n; i++) { const a = i * 2.4, u = Math.sqrt((i + .4) / n), s = Math.min(b, d) * (.3 + .16 * r()); g.add(bol(s, k[i % k.length], { pos: [Math.cos(a) * u * b * .42, s * .12, Math.sin(a) * u * d * .42], schaal: [1.15, .5 + .2 * r(), 1.05] })); }
  return g;
}
/** graspol(h, { kleur, n }): pluk gras of varen, de voet op y = 0. */
export function graspol(h, o = {}) {
  const g = groep({ pos: o.pos, rot: o.rot }), m = stof(o.kleur ?? 0x6fb544), m2 = stof(o.kleur2 ?? 0x4f9238), n = o.n ?? 5;
  for (let i = 0; i < n; i++) { const a = i * TAU / n + (o.draai ?? .4), l = h * (i % 2 ? .75 : 1); g.add(pluk(h * .17, l, i % 2 ? m2 : m, { pos: [Math.cos(a) * h * .2, l * .42, Math.sin(a) * h * .2], naar: [Math.cos(a) * .55, 1, Math.sin(a) * .55], plat: .5 })); }
  return g;
}
/** bloem(r, { kleur, hart, steel }): bloemetje op een steel. */
export function bloem(r, o = {}) {
  const h = o.steel ?? r * 1.6, m = stof(o.kleur ?? ORANJE, { ruw: .6 }), g = groep({ pos: o.pos, rot: o.rot }, stok([0, 0, 0], [0, h, 0], r * .2, stof(0x4f9238)));
  for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.add(bol(r * .5, m, { pos: [Math.cos(a) * r * .55, h, Math.sin(a) * r * .55], schaal: [1, .55, 1] })); }
  g.add(bol(r * .36, stof(o.hart ?? 0xffe27a), { pos: [0, h + r * .18, 0] })); return g;
}
/** klimop(punten, { zaad, blad, n }): rank met blaadjes langs een lijn. */
export function klimop(punten, o = {}) {
  const r = willekeur(o.zaad ?? 4), g = groep({}, buis(punten, .022, stof(0x3f6b2c))), lijn = new THREE.CatmullRomCurve3(punten.map(v3)), n = o.n ?? 10, k = [stof(0x4f9a3c), stof(0x79bd4c), stof(0x3d7a32)];
  for (let i = 0; i < n; i++) { const p = lijn.getPoint((i + .5) / n), s = (o.blad ?? .075) * (.8 + .5 * r()); g.add(bol(s, k[i % 3], { pos: [p.x + (r() - .5) * .12, p.y + (r() - .5) * .08, p.z + .02], schaal: [1, .8, .45] })); }
  return g;
}

/* ---------- tuig ---------- */
/** rugdoek(r, lang, hoek, { mat, bies, voor, achter }): dek dat om een lijf langs Z ligt; hoek = hoe ver het om het lijf slaat (rad), voor en achter = straal aan elke kant. */
export function rugdoek(r, lang, hoek, o = {}) {
  const rv = (o.voor ?? 1) * r, ra = (o.achter ?? 1) * r, m = o.mat ?? stof(BLAUW, { dubbel: true, ruw: .75 }), geo = new THREE.CylinderGeometry(rv, ra, lang, 26, 3, true, PI - hoek / 2, hoek); geo.rotateX(PI / 2);
  const pt = [], N = 10, op = (a, z, R) => [Math.sin(a) * R, -Math.cos(a) * R, z];
  for (let i = 0; i <= N; i++) pt.push(op(PI - hoek / 2 + hoek * i / N, lang / 2, rv)); for (let i = 1; i < 4; i++) pt.push(op(PI + hoek / 2, lang / 2 - lang * i / 4, rv + (ra - rv) * i / 4));
  for (let i = 0; i <= N; i++) pt.push(op(PI + hoek / 2 - hoek * i / N, -lang / 2, ra)); for (let i = 1; i < 4; i++) pt.push(op(PI - hoek / 2, -lang / 2 + lang * i / 4, ra + (rv - ra) * i / 4));
  return groep({ pos: o.pos, rot: o.rot, schaal: o.schaal }, maas(geo, m), buis(pt, o.dik ?? r * .085, o.bies ?? stof(ORANJE, { ruw: .6 }), { gesloten: true, stappen: 110 }));
}
/** band(r, breed, { mat, rand, plat }): riem om een lijf langs Z, met smalle randjes. */
export function band(r, breed, o = {}) {
  const g = groep({ pos: o.pos, rot: o.rot, schaal: o.schaal }, cilinder(r, r, breed, o.mat ?? leer(BLAUW), { rot: [PI / 2, 0, 0], zijden: 30 }));
  if (o.rand !== false) for (const s of [1, -1]) g.add(ring(r, breed * .16, o.randmat ?? leer(ORANJE), { pos: [0, 0, s * breed / 2] }));
  return g;
}
/** halsdoek(R, { punt, dik, pos, rot, schaal }): doek om een nek (as langs Y), met een driehoekige punt aan de voorkant (+Z) en een oranje bies. */
export function halsdoek(R, o = {}) {
  const m = stof(o.kleur ?? BLAUW, { ruw: .75 }), b = stof(o.bies ?? ORANJE, { ruw: .6 }), d = o.dik ?? R * .3, p = o.punt ?? R * 1.5, w = R * .95;
  return groep({ pos: o.pos, rot: o.rot, schaal: o.schaal }, ring(R, d, m, { rot: [PI / 2, 0, 0], schaal: [1, 1, 1.15] }),
    groep({ pos: [0, -d * .3, R * 1.02], rot: [-(o.hang ?? .22), 0, 0] }, pers([[-w, 0], [w, 0], [0, -p]], d * .7, b, { rand: d * .2 }), pers([[-w * .72, .015], [w * .72, .015], [0, -p * .7]], d * .95, m, { rand: d * .2 })));
}

/* ---------- vleugel met veren ---------- */
/** veervleugel(f, 'L' of 'R', ouder, plek, { arm, hand, koorde, dek, veer, punt }): vogelvleugel. Botten vleugel<z> en vleugeltip<z>, net als bij vleugel(), dus slag() werkt. */
export function veervleugel(f, z, ouder, plek, o = {}) {
  const s = z === 'L' ? 1 : -1, a = o.arm ?? .4, b = o.hand ?? .42, k = o.koorde ?? .4, dek = o.dek ?? stof(0xb06a34), veer = o.veer ?? stof(0x7a4726), punt = o.punt ?? stof(0x3d2a20), licht = o.licht ?? stof(0xf0d7a6);
  f.bot('vleugel' + z, ouder, plek, { rust: o.rust }); f.bot('vleugeltip' + z, 'vleugel' + z, [s * a, 0, 0]);
  const pen = (x, y, lang, breed, h, m) => { const g = groep({ pos: [x, y, 0], rot: [0, -s * h, 0] }, bol(1, m, { pos: [0, 0, -lang * .5], schaal: [breed, .016, lang * .56] }), bol(1, punt, { pos: [0, -.002, -lang * .87], schaal: [breed * .8, .017, lang * .2] })); return g; };
  f.hang('vleugel' + z, bol(1, dek, { pos: [s * a * .5, .015, -.02 * k], schaal: [a * .62, .05, k * .3] }), ...[0, 1, 2, 3].map(i => pen(s * a * (.12 + .27 * i), -.012 - .004 * i, k * (.95 + .03 * i), .085 * (a / .4), .04 * i, i % 2 ? veer : dek)),
    ...[0, 1, 2, 3].map(i => bol(1, licht, { pos: [s * a * (.12 + .26 * i), .02, -k * .3], schaal: [.06, .025, k * .16] })));
  f.hang('vleugeltip' + z, bol(1, dek, { pos: [s * b * .3, .015, -.01], schaal: [b * .42, .042, k * .24] }), ...[0, 1, 2, 3, 4].map(i => pen(s * b * (.06 + .13 * i), -.012 - .004 * i, k * (1.05 + .1 * i), .072 * (b / .42), .22 + .29 * i, i % 2 ? dek : veer)));
  return f;
}
/** bliksem(punten, r, { kleur, sterkte }): zigzagschicht die naar de punt smaller wordt. */
export function bliksem(punten, r, o = {}) {
  const g = groep({ pos: o.pos, rot: o.rot }), m = lichtgevend(o.kleur ?? 0xfff07a, o.sterkte ?? 1.1), n = punten.length - 1;
  for (let i = 0; i < n; i++) { const p = new V3(...punten[i]), d = new V3(...punten[i + 1]).sub(p), r0 = r * (1 - .8 * i / n), r1 = r * (1 - .8 * (i + 1) / n), c = cilinder(r1, r0, d.length() * 1.04, m, { zijden: 6, schaduw: false }); c.position.copy(p).addScaledVector(d, .5); g.add(langs(c, d.toArray())); if (i) g.add(bol(r0 * 1.02, m, { pos: punten[i], schaduw: false })); }
  return g;
}

/* ---------- effecten (laag 1) ---------- */
/** vuurstoot(f, naam, bot, { plek, richting, lengte, breed }): vlammende adem. Regelaar naam 0..1: de vlammen schieten naar buiten en doven; op 0 en 1 zijn ze weg. */
export function vuurstoot(f, naam, bot, o = {}) {
  const p0 = v3(o.plek ?? [0, 0, 0]), ri = v3(o.richting ?? [0, 0, 1]).normalize(), L = o.lengte ?? 1, B = o.breed ?? .5, n = o.n ?? 11, r = willekeur(o.zaad ?? 9), lijst = [];
  const zij = new V3().crossVectors(ri, new V3(0, 1, 0)).normalize(), op = new V3().crossVectors(zij, ri);
  for (let i = 0; i < n; i++) { const a = gloed(i % 3 === 2 ? 0xff4a14 : 0xff8a1e, 1, 0, { kern: .001 }), k = gloed(i % 2 ? 0xffd24a : 0xffe89a, 1, 0, { kern: i < 6 ? .3 : .001 }); a.renderOrder = 5; k.renderOrder = 6; f.hang(bot, a, k); lijst.push({ a, k, x: (r() - .5) * 2, y: (r() - .5) * 2, m: .8 + .5 * r() }); }
  const tong = [0, 1, 2, 3, 4, 5, 6].map(i => { const binnen = i % 2, t = groep({}, bol(.5, lichtgevend(binnen ? 0xffd23c : i % 4 ? 0xff5a18 : 0xff8a1c, .95), { schaal: [.62, 1, .62], schaduw: false }), langs(kegel(.3, .75, lichtgevend(binnen ? 0xffd23c : i % 4 ? 0xff5a18 : 0xff8a1c, .95), { pos: [0, .52, 0], zijden: 14, schaduw: false }), [0, 1, 0])); t.traverse(x => { x.receiveShadow = false; }); f.hang(bot, t); return { t, a: i * 2.4, uit: .25 + .75 * ((i * 5) % 7) / 6 }; });      // vaste vlamtongen, met omlijning
  f.regelaar(naam + 'Tong', 0, (_, pose) => { const w = pose[naam] ?? 0; tong.forEach((d, i) => {
    const u = Math.min(1, w * 2.1) * (i + 1) / tong.length, leeft = Math.max(0, 1 - Math.max(0, w - .35 - .3 * i / tong.length) * 3.2), m = B * (.32 + .55 * u) * Math.min(1, w * 6) * leeft; d.t.visible = m > .22 * B; if (!d.t.visible) return;
    const h = d.a + w * 5, br = B * .5 * u * d.uit; d.t.position.copy(p0).addScaledVector(ri, L * u * .92).addScaledVector(zij, Math.cos(h) * br).addScaledVector(op, Math.sin(h) * br);
    d.t.scale.setScalar(m); langs(d.t, ri.clone().addScaledVector(zij, Math.cos(h) * .4 * d.uit).addScaledVector(op, Math.sin(h) * .4 * d.uit + .1).toArray()); }); });
  f.regelaar(naam, 0, w => lijst.forEach((d, i) => {
    const u = Math.min(1, w * 1.9) * (i + .7) / n, doof = Math.max(0, Math.min(1, (1 - w) * 2.6 - (i / n < w - .45 ? .8 : 0))), zicht = w > .01 && w < .99 && doof > .02;
    d.a.visible = d.k.visible = zicht; if (!zicht) return;
    const br = B * u * .42, q = p0.clone().addScaledVector(ri, L * u).addScaledVector(zij, d.x * br).addScaledVector(op, d.y * br + .06 * L * u * w), m = B * (.5 + .85 * u) * d.m;
    d.a.position.copy(q); d.k.position.copy(q); d.a.scale.setScalar(m * 1.35); d.k.scale.setScalar(m * (.95 - .35 * u));
    d.a.material.uniforms.sterkte.value = doof; d.k.material.uniforms.sterkte.value = doof * (1 - .45 * u);
  }));
}
/** klapring(f, naam, plek, kleur, { maat }): schokgolf en stof op de grond. Regelaar 0..1. */
export function klapring(f, naam, plek, kleur, o = {}) {
  const m = fxMat(kleur, 0), r = new THREE.Mesh(new THREE.RingGeometry(.72, 1, 40), m), M = o.maat ?? .7; r.rotation.x = -PI / 2; r.position.set(...plek); r.layers.set(FX); f.hang('wortel', r);
  const stofjes = [0, 1, 2, 3, 4, 5].map(i => { const g = gloed(o.stof ?? 0xe6dcc2, .4, 0, { kern: 0 }); f.hang('wortel', g); return g; });
  f.regelaar(naam, 0, w => { const aan = w > .01 && w < .99; r.visible = aan; r.scale.setScalar(M * (.3 + .8 * w)); m.opacity = .75 * (1 - w);
    stofjes.forEach((g, i) => { const a = i * TAU / 6 + .3; g.visible = aan; g.position.set(plek[0] + Math.cos(a) * M * (.3 + .6 * w), plek[1] + .05 + .22 * w, plek[2] + Math.sin(a) * M * (.3 + .6 * w)); g.scale.setScalar(M * (.4 + .5 * w)); g.material.uniforms.sterkte.value = .7 * (1 - w); }); });
}

/* ---------- hout ---------- */
/** totem(h, r, koppen, { zaad }): beschilderde houten paal met dierenkoppen (van onder naar boven): 'beer', 'arend', 'wolf'. De voet op y = 0, kijkt naar +Z. */
export function totem(h, r, koppen, o = {}) {
  const hout = leer(0xa06a3a, { ruw: .8 }), houtD = leer(0x6f4526, { ruw: .85 }), bl = stof(BLAUW, { ruw: .7 }), or = stof(ORANJE, { ruw: .7 }), wit = stof(0xf6ecd2), inkt = mat(0x1b2440, { ruw: .8 }), geel = stof(0xffc83a);
  const g = groep({ pos: o.pos, rot: o.rot, schaal: o.schaal }, cilinder(r * .86, r, h, hout, { pos: [0, h / 2, 0], zijden: 16 })), n = koppen.length, st = h / (n + .25);
  koppen.forEach((k, i) => {
    const y = st * (i + .68), R = r * (1.24 - .06 * i), kl = [bl, or, wit][(i + (o.kleur ?? 0)) % 3], c = groep({ pos: [0, y, 0] });
    c.add(doos(R * 2, st * .74, R * 1.9, kl === wit ? hout : kl, { rond: R * .38 }), ring(R * 1.02, R * .13, houtD, { pos: [0, -st * .44, 0], rot: [PI / 2, 0, 0] }));
    for (const s of [1, -1]) {
      c.add(bol(R * .27, wit, { pos: [s * R * .45, st * .13, R * .9], schaal: [1, 1, .5] }), bol(R * .14, inkt, { pos: [s * R * .42, st * .12, R * 1.04], schaal: [1, 1, .5], schaduw: false }), doos(R * .62, R * .15, R * .2, houtD, { rond: R * .05, pos: [s * R * .46, st * .27, R * .95], rot: [0, 0, s * .3] }));
      if (k === 'arend') c.add(pers([[0, st * .26], [s * R * 1.75, st * .5], [s * R * 1.6, st * .12], [s * R * 1.25, -st * .02], [0, -st * .2]], R * .22, bl, { pos: [s * R * .75, 0, -R * .1] }), pers([[0, st * .06], [s * R * 1.35, st * .22], [s * R * 1.0, -st * .02], [0, -st * .16]], R * .28, or, { pos: [s * R * .75, 0, -R * .08] }));
      if (k === 'wolf') c.add(pluk(R * .34, R * .9, kl, { pos: [s * R * .6, st * .48, 0], naar: [s * .2, 1, 0], plat: .6 }));
      if (k === 'beer') c.add(bol(R * .36, kl === wit ? hout : kl, { pos: [s * R * .85, st * .38, 0], schaal: [1, 1, .6] }));
    }
    if (k === 'arend') c.add(langs(kegel(R * .3, R * .85, geel, { pos: [0, -st * .06, R * 1.15], zijden: 10 }), [0, -.45, 1]));
    else c.add(doos(R * .85, st * .26, R * .6, wit, { rond: R * .16, pos: [0, -st * .12, R * 1.0] }), bol(R * .16, inkt, { pos: [0, -st * .02, R * 1.32], schaduw: false }), ...[-.24, .24].map(x => tand(R * .09, R * .24, { pos: [x * R, -st * .27, R * 1.2] })));
    g.add(c);
  });
  return g;
}
/** vaandel(b, h, { teken, wapper, pos, rot }): hangend doek met zwaluwstaart, oranje rand en een klauwafdruk; hangt vanaf y = 0 omlaag en kijkt naar +Z. */
export function vaandel(b, h, o = {}) {
  const doek = o.kleur ?? BLAUW, m = stof(doek, { ruw: .8 }), r = stof(o.rand ?? ORANJE, { ruw: .65 }), wit = stof(0xfff3d6), g = groep({ pos: o.pos, rot: o.rot });
  const vorm = (k, d, mm, z) => pers([[-b / 2 * k, 0], [b / 2 * k, 0], [b / 2 * k, -h * (k < 1 ? .9 : 1)], [0, -h * (k < 1 ? .74 : .8)], [-b / 2 * k, -h * (k < 1 ? .9 : 1)]], d, mm, { rand: d * .3, pos: [0, 0, z || 0] });
  g.add(vorm(1, b * .09, r), vorm(.74, b * .13, m), cilinder(b * .07, b * .07, b * 1.25, leer(0x6b4526), { rot: [0, 0, PI / 2], zijden: 10 }));
  if (o.teken !== false) { const y = -h * .4, z = b * .075; g.add(bol(b * .15, wit, { pos: [0, y - b * .05, z], schaal: [1.1, .9, .3], schaduw: false }), ...[-.2, -.07, .07, .2].map((x, i) => bol(b * .062, wit, { pos: [x * b * 1.05, y + b * (i % 3 ? .17 : .1), z], schaal: [1, 1.25, .4], schaduw: false }))); }
  return g;
}
/** takkenkrans(rx, rz, hoog, n, { zaad }): nest van takken, de onderkant op y = 0. */
export function takkenkrans(rx, rz, hoog, n, o = {}) {
  const r = willekeur(o.zaad ?? 6), k = [0x8a5f38, 0x6d4628, 0xa87c4c, 0x59391f].map(c => leer(c, { ruw: .85 })), g = groep({ pos: o.pos });
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, y = hoog * ((i + .5) / n), uit = .82 + .26 * (y / hoog) + .1 * (r() - .5), half = .34 + .22 * r(), t = r() * .3 - .15;
    const p = b => [Math.cos(b) * rx * uit, y + (b - a) * t, Math.sin(b) * rz * uit], e = o.steek ?? .12;
    const van = p(a - half), tot = p(a + half); tot[0] *= 1 + e * r(); tot[2] *= 1 + e * r(); tot[1] += .06 * r();
    g.add(stok(van, tot, .028 + .018 * r(), k[i % 4]));
  }
  return g;
}
