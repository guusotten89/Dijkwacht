/* Dijkwacht: hulpdelen voor de monsters van Koningsstad (m-stad.js) en Asland (m-vuur.js).
   def (definitie met passende zoom, anker en looptempo), kaal en kleden (mensenskelet met eigen lijf), kijkers (ogen met oogleden), tekening (materiaal met getekend patroon),
   vel (gebogen papier), pufjes, spat en straal (rook, druppels en stralen met omlijning), beelden (sleutelhoudingen per beeldnummer), lopen (looppas plus eigen beweging). */
import { THREE, TAU, bol, capsule, doos, cilinder, kegel, ring, bolkap, draai, pers, groep, stof, leer, metaal, glans, lichtgevend, mat, v3 } from './figuur.js';
import { mens } from './mens.js';
import { sleutels, plus, loopbenen, golf, zacht, klem, uit, aan, recht } from './animatie.js';
import { oog, oogOp, langs } from './wezen.js';

const PI = Math.PI;
export const NUL = [0, 0, 0], EEN = [1, 1, 1], ZIJ = [['L', 1], ['R', -1]], INKT = 0x1b2440;
/** paar(fn): twee keer hetzelfde deel, links (s = 1) en rechts (s = -1). */
export const paar = fn => [1, -1].flatMap(s => fn(s, s > 0 ? 'L' : 'R'));

/** def(P, id, { hoogte, sp, weg, cel, bouw, anim }): P = tabel met [zoom, ankerX, ankerY, kruin] per id. weg = modeleenheden per loopcyclus; het looptempo volgt daaruit. */
export function def(P, id, o) {
  const cel = o.cel ?? (o.hoogte >= 60 ? 192 : 128), [zoom, ax, ay, kruin] = P[id] ?? [o.zoom ?? .8, .5, .8, 1.8], anim = {};
  for (const n in o.anim) {
    const a = { ...o.anim[n] };
    if (a.weg) a.fps = Math.round(klem(a.beelden * o.sp * .848 * kruin / (a.weg * o.hoogte), a.min ?? 7, a.max ?? 15) * 10) / 10;
    delete a.weg; delete a.min; delete a.max; anim[n] = a;
  }
  return { id: 'vij-' + id, cel, zoom, anker: [ax, ay], veld: { hoogte: o.hoogte, kruin }, bouw: () => o.bouw().klaar(), anim, toneel: { draai: o.draai ?? 47, ...(o.toneel || {}) }, kwaliteit: o.kwaliteit ?? 68 };
}
export const lus = (beelden, pose, o = {}) => ({ beelden, fps: 10, lus: true, pose, ...o });
export const eens = (beelden, raak, pose, o = {}) => ({ beelden, fps: o.fps ?? 11, raak: raak / beelden, pose, ...o });
/** beelden(n, [[beeldnummer, pose, overgang], ...]): sleutelhoudingen op beeldnummers. */
export const beelden = (n, lijst) => {
  const schaal = new Set(), een = new Set();      // wat in een houding ontbreekt telt voor meng als nul; een schaal of kracht hoort dan 1 te zijn
  for (const [, p] of lijst) for (const k in p) { if (p[k] && typeof p[k] === 'object' && !Array.isArray(p[k]) && p[k].s != null) schaal.add(k); if (/(Kracht|maat)$/.test(k)) een.add(k); }
  const vul = p => { const r = { ...p }; for (const k of schaal) { const w = Array.isArray(r[k]) ? { r: r[k] } : { ...(r[k] || {}) }, s = w.s ?? 1; w.s = Array.isArray(s) ? s : [s, s, s]; r[k] = w; } for (const k of een) r[k] ??= 1; return r; };
  const L = lijst.map(([i, p, o]) => [i / n, vul(p), o]); return q => sleutels(q, L);
};

/* ---------- mensenlijf ---------- */
const ALLES = ['romp', 'bekken', 'armen', 'handen', 'benen', 'voeten', 'hoofd'];
/** kaal(maat): alleen het skelet van mens(). De linkerhand wordt na de rechter opgelost, zodat hij een voorwerp in de rechterhand kan vasthouden (in: 'greepR'). */
export function kaal(maat, hou = []) { const f = mens({ maat, zonder: ALLES.filter(x => !hou.includes(x)) }), k = f.iks.grijpL; delete f.iks.grijpL; f.iks.grijpL = k; return f; }
/** armen(f, { dik, mouw, onder, hand, handr, manchet }): armen en handen in eigen dikte. */
export function armen(f, o) {
  const P = f.maten, [a, b] = o.dik ?? [.1, .09], hr = o.handr ?? .12;
  for (const [z, s] of ZIJ) {
    if (o.zijden && !o.zijden.includes(z)) continue;
    f.hang('arm' + z, bol(a * 1.12, o.mouw), capsule(a, P.arm, o.mouw, { pos: [0, -P.arm / 2, 0] }));
    f.hang('elleboog' + z, cilinder(b * .95, b * (o.wijd ?? 1.05), P.pols - .02, o.onder ?? o.mouw, { pos: [0, -(P.pols - .02) / 2, 0] }), bol(b * .98, o.onder ?? o.mouw));
    if (o.manchet) f.hang('elleboog' + z, ring(b * (o.wijd ?? 1.05), b * .3, o.manchet, { pos: [0, -P.pols + .05, 0], rot: [PI / 2, 0, 0] }));
    f.hang('hand' + z, bol(hr, o.hand, { pos: [0, -.03, 0], schaal: [.9, 1, 1] }), bol(hr * .42, o.hand, { pos: [-s * hr * .75, -.02, hr * .45] }));
  }
  return f;
}
/** benen(f, { dik, broek, been, schoen, voet: [breed, hoog, lang] }) */
export function benen(f, o) {
  const P = f.maten, [a, b] = o.dik ?? [.12, .1], V = o.voet ?? [.21, .13, .35];
  for (const [z] of ZIJ) {
    f.hang('been' + z, capsule(a, P.boven, o.broek, { pos: [0, -P.boven / 2, 0] }));
    f.hang('knie' + z, capsule(b, P.onder - .04, o.been ?? o.broek, { pos: [0, -(P.onder - .04) / 2, 0] }));
    if (o.schoen) f.hang('voet' + z, doos(V[0], V[1], V[2], o.schoen, { rond: Math.min(V[1] * .46, .07), pos: [0, V[1] / 2 - P.enkel, V[2] * .2] }), o.gesp ? doos(V[0] * .5, V[1] * .3, .05, o.gesp, { rond: .012, pos: [0, V[1] - P.enkel, V[2] * .42] }) : null);
  }
  return f;
}
/** lopen(q, o, extra): looppas van loopbenen, een kwartslag naar de camera, plus eigen poses (extra). */
export function lopen(q, o = {}, extra = {}) {
  const b = loopbenen(q, { pas: .4, til: .12, wip: .045, leun: .1, draai: .14, heupzwaai: .04, ...o });
  return { ...b, heup: plus(b.heup, { r: [0, o.keer ?? -.28, 0] }), hoofd: plus(b.hoofd, [0, -.18, 0]), ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k, (k === 'romp' || k === 'hoofd' || k === 'heup') && b[k] ? plus(b[k], v) : v])) };
}
/** sta(extra): vechthouding op twee benen. */
export const sta = (extra = {}) => ({ heup: { p: [0, -.04, 0], r: [.1, -.32, 0] }, romp: [.06, -.1, 0], hoofd: [-.08, -.18, 0], stapL: [.03, 0, .13, 0, .15], stapR: [-.04, 0, -.1, 0, -.4], ...extra });
/** grijp(plek, wijs, knik): hand naar een plek in modelruimte, het voorwerp wijst langs wijs. */
export const grijp = (doel, wijs, knik) => ({ doel, ...(wijs ? { wijs } : {}), knik: knik ?? [-1, -.5, -.5] });

/** extraarm(f, naam, zijde, plek, { boven, onder }): nog een arm aan de romp. Botten arm/elleboog/hand/greep + naam, keten grijp + naam (bijvoorbeeld naam '2R'). */
export function extraarm(f, naam, s, plek, o = {}) {
  const a = o.boven ?? .4, b = o.onder ?? .38;
  f.bot('arm' + naam, 'romp', plek, { soort: 'schouder', zijde: s }); f.bot('elleboog' + naam, 'arm' + naam, [0, -a, 0], { soort: 'scharnier', richting: -1 }); f.bot('hand' + naam, 'elleboog' + naam, [0, -b, 0]); f.bot('greep' + naam, 'hand' + naam, [0, -.03, 0], { rust: [PI / 2, 0, 0] });
  f.ik('grijp' + naam, { boven: 'arm' + naam, onder: 'elleboog' + naam, eind: 'hand' + naam, knik: [s * .9, -.4, -.3] });
  const [d1, d2] = o.dik ?? [.14, .13], hr = o.handr ?? .17;
  f.hang('arm' + naam, bol(d1 * 1.12, o.mouw), capsule(d1, a, o.mouw, { pos: [0, -a / 2, 0] })); f.hang('elleboog' + naam, bol(d2, o.onder_ ?? o.mouw), cilinder(d2 * .95, d2 * (o.wijd ?? 1.1), b - .04, o.onder_ ?? o.mouw, { pos: [0, -(b - .04) / 2, 0] }), o.manchet ? ring(d2 * (o.wijd ?? 1.1), d2 * .28, o.manchet, { pos: [0, -b + .06, 0], rot: [PI / 2, 0, 0] }) : null);
  f.hang('hand' + naam, bol(hr, o.hand, { pos: [0, -.03, 0], schaal: [.9, 1, 1] }), bol(hr * .42, o.hand, { pos: [-s * hr * .75, -.02, hr * .45] }));
  return f;
}
/** recht(f, bot, ouder): houd een bot altijd rechtop in de wereld, hoe zijn ouder ook draait (kaars, pannetje, domper). */
export function rechtop(f, bot, ouder, o = {}) {
  f.dynamisch.push(g => { const q = new THREE.Quaternion(), w = g.wortel.getWorldQuaternion(new THREE.Quaternion()); g.g[ouder].getWorldQuaternion(q); g.g[bot].quaternion.copy(q.invert().multiply(w)); if (o.rot) g.g[bot].rotateX(o.rot); g.g[bot].updateMatrixWorld(true); }); return f;
}

/* ---------- gezicht ---------- */
/** kijkers(f, bot, { x, y, z, r, blik, lid, zak, boos, wit, iris, pupil, gloei }): twee ogen met oogleden. zak = hoe ver het lid zakt (0..1), boos > 0 binnenhoek omlaag. */
export function kijkers(f, bot, o) {
  const uitv = [], c = o.midden ?? [0, 0, 0];
  for (const [, s] of ZIJ) {
    const r = Array.isArray(o.r) ? o.r[s > 0 ? 0 : 1] : o.r, e = oogOp(f, bot, [c[0] + s * o.x, o.y, o.z], r, o.blik ?? [-.42 + s * .12, .14, .9], { pupil: o.pupil ?? .5, wit: o.wit, iris: o.iris, gloei: o.gloei, spleet: o.spleet, glim: o.glim });
    if (o.lid) e.add(bolkap(r * 1.13, o.lid, { hoek: .6 + 1.05 * (o.zak ?? .5), rot: [.18, 0, -s * (o.boos ?? .2)] }));
    if (o.onderlid) e.add(bolkap(r * 1.1, o.onderlid, { hoek: .9, rot: [PI, 0, 0] }));
    uitv.push(e);
  }
  return uitv;
}

/* ---------- materiaal met tekening ---------- */
/** tekening(b, h, teken(ctx, b, h), o): standaardmateriaal met een getekend patroon (hout, baksteen, tekst op papier). */
export function tekening(b, h, teken, o = {}) {
  const c = document.createElement('canvas'); c.width = b; c.height = h; teken(c.getContext('2d'), b, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (o.herhaal) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.herhaal); }
  return new THREE.MeshStandardMaterial({ map: t, roughness: o.ruw ?? .88, metalness: o.metaal ?? 0, envMapIntensity: o.spiegel ?? .22, side: o.dubbel === false ? THREE.FrontSide : THREE.DoubleSide, ...(o.gloei ? { emissive: 0xffffff, emissiveMap: t, emissiveIntensity: o.gloei } : {}) });
}
/** papier(o): beschreven vel met regels, een kop en soms een rood stempel. */
export const papier = (o = {}) => tekening(96, 128, (x, b, h) => {
  x.fillStyle = o.kleur ?? '#efe3bd'; x.fillRect(0, 0, b, h); x.strokeStyle = o.rand ?? '#cdbd8c'; x.lineWidth = 6; x.strokeRect(0, 0, b, h);
  x.fillStyle = o.inkt ?? '#3a3560'; if (o.kop !== false) x.fillRect(b * .16, h * .1, b * .5, h * .07);
  for (let i = 0; i < (o.regels ?? 6); i++) x.fillRect(b * .16, h * (.26 + i * .1), b * (.66 - .2 * ((i * 7) % 3) / 2), h * .038);
  if (o.stempel) { x.strokeStyle = '#a8283a'; x.lineWidth = 7; x.save(); x.translate(b * .62, h * .74); x.rotate(-.35); x.strokeRect(-b * .24, -h * .08, b * .48, h * .16); x.restore(); }
}, { dubbel: true });
/** vel(b, h, m, { bocht, krul, plek }): gebogen vel papier in het XY-vlak; bocht = bolling over de breedte, krul = de onderrand krult naar +Z. */
export function vel(b, h, m, o = {}) {
  const g = new THREE.PlaneGeometry(b, h, 8, 10), p = g.attributes.position, d = o.dik ?? 0;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) / b * 2, y = p.getY(i) / h * 2; p.setZ(i, (o.bocht ?? .06) * x * x + (o.krul ?? 0) * Math.max(0, -y) ** 2 + (o.krulop ?? 0) * Math.max(0, y) ** 2 + d); }
  g.computeVertexNormals(); const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = true;
  if (o.pos) x.position.set(...o.pos); if (o.rot) x.rotation.set(...o.rot); return x;
}

/* ---------- losse deeltjes met omlijning ---------- */
const wil = i => { const a = Math.sin(i * 127.1 + 3.7) * 43758.5; return a - Math.floor(a); };
/** pufjes(f, naam, bot, { n, plek, richting, r, mat, zwaai, groei, vorm }): rook, vonken of druppels die in een lus wegdrijven. Regelaar naam = fase 0..1, naam + 'Kracht' = maat. */
export function pufjes(f, naam, bot, o = {}) {
  const n = o.n ?? 3, p = o.plek ?? NUL, ri = o.richting ?? [0, .7, 0], r = o.r ?? .1, lijst = Array.from({ length: n }, (_, i) => { const m = o.vorm ? o.vorm(i) : bol(1, Array.isArray(o.mat) ? o.mat[i % o.mat.length] : o.mat); f.hang(bot, m); return m; });
  f.regelaar(naam + 'Kracht', 1, () => {});
  f.regelaar(naam, 0, (w, pose) => lijst.forEach((m, i) => {
    const u = ((w * (o.rondes ?? 1) + i / n) % 1 + 1) % 1, k = (pose[naam + 'Kracht'] ?? 1) * (o.groei ? Math.sin(PI * Math.min(1, .12 + u * .95)) ** .6 * (.6 + .7 * u) : Math.min(1, u * 6) * (1 - u) ** .5) * r, zw = o.zwaai ?? .08;
    m.visible = k > r * .12; m.scale.setScalar(Math.max(.001, k));
    m.position.set(p[0] + ri[0] * u + zw * Math.sin(TAU * (u + wil(i))), p[1] + ri[1] * u - (o.val ?? 0) * u * u, p[2] + ri[2] * u + zw * Math.cos(TAU * (u * .7 + wil(i + 9))));
    if (o.tol) m.rotation.set(TAU * (u + wil(i)), TAU * wil(i + 4), TAU * u * o.tol);
  }));
  return f;
}
/** spat(f, naam, bot, { n, plek, richting, spreid, val, r, mat, vorm }): eenmalige uitbarsting; regelaar naam 0..1, op 0 en 1 onzichtbaar. */
export function spat(f, naam, bot, o = {}) {
  const n = o.n ?? 8, p = o.plek ?? NUL, ri = o.richting ?? [0, .6, .4], sp = o.spreid ?? .5, r = o.r ?? .07, lijst = Array.from({ length: n }, (_, i) => { const m = o.vorm ? o.vorm(i) : bol(1, Array.isArray(o.mat) ? o.mat[i % o.mat.length] : o.mat); f.hang(bot, m); return m; });
  f.regelaar(naam, 0, w => lijst.forEach((m, i) => {
    m.visible = w > .01 && w < .99; if (!m.visible) return; const a = i * 2.4, k = .35 + .65 * wil(i);
    m.position.set(p[0] + (ri[0] + Math.cos(a) * sp * k) * w, p[1] + (ri[1] + (wil(i + 5) - .3) * sp) * w - (o.val ?? .8) * w * w, p[2] + (ri[2] + Math.sin(a) * sp * k) * w);
    m.scale.setScalar(r * (.6 + .7 * wil(i + 2)) * Math.min(1, (1 - w) * 2.2)); if (o.tol) m.rotation.set(a + 6 * w, a, 8 * w * o.tol);
  }));
  return f;
}
/** straal(f, naam, bot, { plek, richting, lengte, dik, mat, val, n }): straal water, vuur of saus als een rij bollen. Regelaar 0..1: schiet uit en laat los. */
export function straal(f, naam, bot, o = {}) {
  const n = o.n ?? 9, p = v3(o.plek ?? NUL), ri = v3(o.richting ?? [0, 0, 1]).normalize(), L = o.lengte ?? 1, d = o.dik ?? .1, lijst = Array.from({ length: n }, (_, i) => { const m = bol(1, Array.isArray(o.mat) ? o.mat[i % o.mat.length] : o.mat, { schaduw: false }); f.hang(bot, m); return m; });
  f.regelaar(naam, 0, w => lijst.forEach((m, i) => {
    const kop = Math.min(1, w * 2.4), start = klem((w - .5) * 2.1), u = start + (kop - start) * (i + .3) / n; m.visible = w > .02 && w < .98 && kop > start; if (!m.visible) return;
    m.position.copy(p).addScaledVector(ri, L * u); m.position.y -= (o.val ?? .25) * u * u; m.position.x += .04 * Math.sin(i * 2.1 + w * 9) * u;
    const g = d * (.55 + (o.waaier ?? .9) * u) * (1 - .55 * start) * (.85 + .3 * wil(i)); m.scale.set(g, g, g * 1.15);
  }));
  return f;
}
/** nagels(punten, r, m): rij klinknagels of knopen. */
export const nagels = (punten, r, m) => punten.map(p => bol(r, m, { pos: p, schaduw: false }));
/** lakzegel(r, m, { oog }): klodder zegellak met een ingedrukt wapen, kijkt langs +Z. */
export function lakzegel(r, m = glans(0xa8283a, { ruw: .35 }), o = {}) {
  const g = groep({ pos: o.pos, rot: o.rot, schaal: o.schaal }, cilinder(r, r * 1.04, r * .34, m, { rot: [PI / 2, 0, 0] }), ring(r * .72, r * .12, m, { pos: [0, 0, r * .17] }));
  for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + .3, k = 1 + .14 * Math.sin(i * 5); g.add(bol(r * .3, m, { pos: [Math.cos(a) * r * .9 * k, Math.sin(a) * r * .9 * k, 0], schaal: [1, 1, .55] })); }
  if (o.wapen !== false) g.add(pers([[0, .4 * r], [.34 * r, 0], [0, -.42 * r], [-.34 * r, 0]], r * .2, m, { pos: [0, 0, r * .2] }));
  return g;
}
/** mond(b, h, d, { tanden, tong, donker }): open mond die langs +Z kijkt. */
export function mond(b, h, o = {}) {
  const g = groep({ pos: o.pos, rot: o.rot }, bol(1, mat(o.donker ?? 0x2a1420, { ruw: .8 }), { schaal: [b, h, .05], schaduw: false }));
  if (o.tong !== false) g.add(bol(1, mat(o.tong ?? 0xc4505a, { ruw: .5 }), { schaal: [b * .6, h * .4, .05], pos: [0, -h * .5, .02], schaduw: false }));
  const T = o.tanden ?? 0, tm = mat(0xfff8e6, { ruw: .45 });
  for (let i = 0; i < T; i++) { const x = (i - (T - 1) / 2) * b * 1.5 / T; g.add(doos(b * 1.25 / T, h * .42, .04, tm, { rond: .012, pos: [x, h * (.72 - .3 * (x / b) ** 2), .035], schaduw: false })); }
  return g;
}
export { mens, sleutels, plus, loopbenen, golf, zacht, klem, uit, aan, recht, oog, oogOp, langs };
