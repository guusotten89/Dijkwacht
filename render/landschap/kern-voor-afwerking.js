/* Dijkwacht landschapsmotor: bouwt een hele kaart als 3D-diorama en rendert die tot een plaat voor het spel. Lees ONTWERPGIDS.md.
   Maat: veldpunten (het speelveld is 960 x 540, x naar rechts, y naar beneden). 1 modeleenheid = 20 veldpunten, zelfde maat en camera als de torens (lib/gebouw.js).
   Een punt (x, y) op de grond staat in 3D op X = x / 20, Z = y / 20 / sin(HOEK); hoogte h (veldpunten op het scherm) = Y. De camera is orthografisch, dus alles valt precies op zijn plek. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FX, HOEK, gloed, mat, stof, TAU } from '../lib/figuur.js';
export { THREE, FX, TAU };

export const SIN_ = Math.sin(HOEK * Math.PI / 180);
export const W = 960, H = 540, E = 20, KADER = { x0: -130, y0: -100, b: 1220, h: 740 };      // KADER: de hele plaat, met rand voor brede telefoons en iPads
const th = HOEK * Math.PI / 180, SIN = Math.sin(th), COS = Math.cos(th);
export const klem = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, zacht = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/* ---------- toeval en ruis (vast per zaad) ---------- */
export function rng(zaad) { let s = (zaad * 2654435761) >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function ruis(zaad) {      // gladde ruis 0..1; ruis.fbm(x, y, lagen) voor gelaagde ruis. x en y in eigen maat (deel veldpunten door de gewenste korrel)
  const p = new Float32Array(65536), r = rng(zaad + 11); for (let i = 0; i < 65536; i++) p[i] = r();
  const f = (x, y) => { const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = (iy & 255) << 8, b = ((iy + 1) & 255) << 8, c = ix & 255, d = (ix + 1) & 255; return (p[a + c] * (1 - u) + p[a + d] * u) * (1 - v) + (p[b + c] * (1 - u) + p[b + d] * u) * v; };
  f.fbm = (x, y, n = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { s += a * f(x, y); t += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s / t; };
  return f;
}
export const kleur = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b].map(v => 255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055)); };      // hex -> [r, g, b] in sRGB 0..255

/* ---------- de kaart: gegevens, afstanden en plaatsen ---------- */
export class Kaart {
  constructor(d, thema, open) {      // d: gegevens uit het spel (data/<nr>.json), open: welke openingen (index) al open zijn
    this.d = d; this.thema = thema; this.r = rng(d.zaad * 7 + 3); this.ruis = ruis(d.zaad); this.scene = new THREE.Scene(); this.bezet = []; this.open = open || [];
    this.paden = d.paden; this.plekken = d.plekken; this.water = d.water || {}; this.blikvangers = d.blikvangers || []; this.openingen = d.openingen || [];
    this.isOpen = i => this.open.includes(i);
    // afstandsvelden op een raster van 4 veldpunten
    const S = this.S = 4, nx = this.nx = Math.ceil(KADER.b / S) + 1, ny = this.ny = Math.ceil(KADER.h / S) + 1; this._pad = new Float32Array(nx * ny).fill(999); this._dicht = new Float32Array(nx * ny).fill(999); this._nat = new Float32Array(nx * ny); this._plek = new Float32Array(nx * ny).fill(999);
    const stip = (veld, x, y, R) => { const i0 = Math.max(0, Math.floor((x - R - KADER.x0) / S)), i1 = Math.min(nx - 1, Math.ceil((x + R - KADER.x0) / S)), j0 = Math.max(0, Math.floor((y - R - KADER.y0) / S)), j1 = Math.min(ny - 1, Math.ceil((y + R - KADER.y0) / S)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const a = Math.hypot(KADER.x0 + i * S - x, KADER.y0 + j * S - y), k = j * nx + i; if (a < veld[k]) veld[k] = a; } };
    for (const p of this.paden) { const v = p.opening != null && !this.isOpen(p.opening) ? this._dicht : this._pad, q = p.pts, e = [q[0][0] - (q[1][0] - q[0][0]) * 0, q[0][1]]; for (let i = 0; i < q.length; i++) stip(v, q[i][0], q[i][1], 150);
      if (p.opening == null || p.uitRand) this._verleng(q, 0, (x, y) => stip(v, x, y, 150)); this._verleng(q, 1, (x, y) => stip(v, x, y, 150)); }
    for (const p of this.plekken) stip(this._plek, p[0], p[1], 150);
    const N = this._natVorm();
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) this._nat[j * nx + i] = N(KADER.x0 + i * S, KADER.y0 + j * S);
  }
  _verleng(q, eind, f) {      // paden die het veld in- of uitlopen gaan door tot de rand van de plaat
    const n = q.length, a = eind ? q[n - 1] : q[0], b = eind ? q[n - 4] : q[3], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, dx = (a[0] - b[0]) / l, dy = (a[1] - b[1]) / l;
    if (a[0] > 4 && a[0] < W - 4 && a[1] > 4 && a[1] < H - 4) return;
    for (let d = 3; d < 190; d += 5) f(a[0] + dx * d, a[1] + dy * d);
  }
  _natVorm() {      // afstand tot de waterkant: negatief = in het water
    const w = this.water, seg = (pts, x, y) => { let m = 1e9; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, t = klem(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), a = Math.hypot(x - ax - dx * t, y - ay - dy * t); if (a < m) m = a; } return m; };
    const binnen = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    const r = this.ruis, riv = (w.rivieren || []).map(q => ({ b: q.breed / 2, p: this._rek(q.pts) }));
    return (x, y) => {
      let m = 999; const golf = (r(x / 26 + 40, y / 26) - .5) * 7;
      for (const q of riv) m = Math.min(m, seg(q.p, x, y) - q.b);
      for (const [mx, my, rx, ry] of w.meren || []) { const e = Math.hypot((x - mx) / rx, (y - my) / ry); m = Math.min(m, (e - 1) * Math.min(rx, ry)); }
      if (w.zee) { const a = seg(w.zee.concat([w.zee[0]]), x, y); m = Math.min(m, binnen(w.zee, x, y) ? -a : a); }
      return m > 200 ? m : m + golf;
    };
  }
  _rek(q) { const a = q[0], b = q[1], c = q[q.length - 1], e = q[q.length - 2], rek = (p, o) => { const l = Math.hypot(p[0] - o[0], p[1] - o[1]) || 1; return [p[0] + (p[0] - o[0]) / l * 200, p[1] + (p[1] - o[1]) / l * 200]; }; const rand = p => p[0] < 0 || p[1] < 0 || p[0] > W || p[1] > H; return [...(rand(a) ? [rek(a, b)] : []), ...q, ...(rand(c) ? [rek(c, e)] : [])]; }
  _lees(v, x, y) { const fx = klem((x - KADER.x0) / this.S, 0, this.nx - 1.001), fy = klem((y - KADER.y0) / this.S, 0, this.ny - 1.001), i = Math.floor(fx), j = Math.floor(fy), u = fx - i, w = fy - j, k = j * this.nx + i; return (v[k] * (1 - u) + v[k + 1] * u) * (1 - w) + (v[k + this.nx] * (1 - u) + v[k + this.nx + 1] * u) * w; }
  /** afstand tot het midden van het dichtstbijzijnde pad (het pad zelf is 22 breed aan elke kant) */
  pad(x, y) { return this._lees(this._pad, x, y); }
  /** idem voor paden die nog dicht zijn (toon die als vaag, overwoekerd spoor) */
  padDicht(x, y) { return this._lees(this._dicht, x, y); }
  /** afstand tot het midden van de dichtstbijzijnde bouwplek (straal van de plek: 27 breed, 13 diep) */
  plek(x, y) { return this._lees(this._plek, x, y); }
  /** afstand tot de waterkant, negatief in het water */
  nat(x, y) { return this._lees(this._nat, x, y); }
  /** hoogte van de grond in veldpunten op het scherm (0 op pad en bouwplek) */
  hoogte(x, y) {
    const n = this.nat(x, y), rust = Math.min(zacht(26, 92, this.pad(x, y)), zacht(34, 96, this.plek(x, y)), this._kalm(x, y));
    let h = this.thema.hoogte ? this.thema.hoogte(x, y, this) * rust : 0;
    const p = Math.min(this.pad(x, y), 60); h -= 1.6 * (1 - zacht(17, 24, p));      // het pad ligt iets verzonken
    const diep = this.thema.water?.diep ?? 16, rand = this.thema.water?.rand ?? 1;
    if (n < 14) { const t = zacht(14, -10, n); h = mix(h, -diep, t * rand); }
    return h;
  }
  _kalm(x, y) { let m = 1; for (const b of this.blikvangers) m = Math.min(m, zacht(b.r * .75, b.r * 1.35, Math.hypot(x - b.x, (y - b.y) * 1.5))); for (const v of this.d.vrij || []) m = Math.min(m, zacht(v[2] * .8, v[2] * 1.8, Math.hypot(x - v[0], y - v[1]))); return m; }
  /** plek in 3D voor een veldpunt; dy = extra hoogte in veldpunten */
  punt(x, y, dy = 0) { return new THREE.Vector3(x / E, (this.hoogte(x, y) + dy) / E / COS, y / E / SIN); }
  /** is hier ruimte? straal = halve breedte, hoog = schermhoogte van het ding (dekt wat erachter ligt af). o: { water: true mag in het water, oever: afstand tot water, pad: extra ruimte, los: niet kijken naar andere dingen } */
  vrij(x, y, straal, hoog = 0, o = {}) {
    if (!o.water && this.nat(x, y) < straal * .6 + (o.oever ?? 8)) return false;
    if (Math.min(this.pad(x, y), this.padDicht(x, y)) < straal + 26 + (o.pad ?? 0) || this.plek(x, y) < straal * .9 + 33) return false;
    for (let t = 9; t < hoog; t += 9) for (const u of [-.7, 0, .7]) { const X = x + straal * u, Y = y - t; if (this.pad(X, Y) < 25 || this.plek(X, Y) < 24) return false; }
    if (this.padDicht(x, y - Math.min(hoog, 40) / 2) < 24) return false;
    for (const b of this.blikvangers) if (Math.hypot(x - b.x, (y - b.y) * 1.5) < b.r + straal) return false;
    for (const v of this.d.vrij || []) if (Math.hypot(x - v[0], y - v[1]) < v[2] + straal || (Math.abs(x - v[0]) < v[2] * .7 + straal * .6 && y > v[1] && y - hoog < v[1] - 4)) return false;
    if (!o.los) for (const b of this.bezet) if ((b[0] - x) ** 2 + ((b[1] - y) * 1.35) ** 2 < (b[2] + straal * (o.dicht ?? .8)) ** 2) return false;
    return true;
  }
  /** reserveer een cirkel */
  bezetten(x, y, straal) { this.bezet.push([x, y, straal]); }
  /** zet een object (Group of Mesh, 1 eenheid = 20 veldpunten) op de grond. o: { schaal, draai (rad), dy (extra hoogte), kantel } */
  zet(obj, x, y, o = {}) { obj.position.copy(this.punt(x, y, o.dy ?? 0)); if (o.draai != null) obj.rotation.y = o.draai; if (o.kantel) obj.rotation.z = o.kantel; if (o.schaal != null) obj.scale.setScalar(o.schaal); this.scene.add(obj); return obj; }
  /** strooi: zet veel exemplaren van een paar modellen neer (snel, met instanties).
      o: { maak: [model, ...] of functie(k, r) -> lijst, n: aantal pogingen, straal, hoog (bij schaal 1, veldpunten), schaal: [min, max], waar: (x, y) => kans 0..1, vrij: opties voor vrij(), kader: [x0, y0, x1, y1], draai: false = niet draaien, bezet: false = niet reserveren, kantel: max scheefstand, dy } -> lijst van [x, y, schaal, soort] */
  strooi(o) {
    const r = this.r, K = o.kader || [KADER.x0 - 10, KADER.y0 - 10, KADER.x0 + KADER.b + 10, KADER.y0 + KADER.h + 60], uit = [], [s0, s1] = o.schaal || [.85, 1.15], modellen = o.maak;
    for (let i = 0; i < o.n; i++) {
      const x = mix(K[0], K[2], r()), y = mix(K[1], K[3], r()), s = mix(s0, s1, r()), m = Math.floor(r() * modellen.length), k = r();
      if (o.waar && k > o.waar(x, y)) continue; if (!this.vrij(x, y, o.straal * s, (o.hoog || 0) * s, o.vrij)) continue;
      uit.push([x, y, s, m]); if (o.bezet !== false) this.bezetten(x, y, o.straal * s);
    }
    this.instanties(modellen, uit, o); return uit;
  }
  /** instanties: zet modellen neer op een gegeven lijst [x, y, schaal, soort, draai?] */
  instanties(modellen, lijst, o = {}) {
    const r = this.r, per = modellen.map(() => []); for (const q of lijst) { const p = this.punt(q[0], q[1], o.dy ?? 0), e = new THREE.Euler(o.kantel ? (r() - .5) * 2 * o.kantel : 0, q[4] ?? (o.draai === false ? 0 : r() * TAU), o.kantel ? (r() - .5) * 2 * o.kantel : 0), s = q[2]; per[q[3] || 0].push(new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(s, s, s))); }
    modellen.forEach((m, i) => { if (!per[i].length) return; m.updateMatrixWorld(true); const wind = o.wind ?? windvan(m); m.traverse(x => { if (!x.isMesh) return; const t = new THREE.InstancedMesh(x.geometry, x.material, per[i].length); t.castShadow = x.castShadow; t.receiveShadow = x.receiveShadow; t.layers.mask = x.layers.mask; t.frustumCulled = false; t.userData.wind = wind; const M = new THREE.Matrix4(); per[i].forEach((p, j) => t.setMatrixAt(j, M.multiplyMatrices(p, x.matrixWorld))); this.scene.add(t); }); });
  }
  /** een warm of koud licht in het landschap: gloed plus (op verzoek) een echte puntlamp. hoog = veldpunten boven de grond. Houd het aantal echte lampen onder de 8 */
  licht(x, y, hoog, kl, maat = 3, sterkte = .5, echt = 0) { const p = this.punt(x, y, hoog), g = gloed(kl, maat, sterkte, { kern: .001 }); g.position.copy(p); this.scene.add(g); if (echt) { const l = new THREE.PointLight(kl, echt, maat * 3, 1.6); l.position.copy(p); this.scene.add(l); } }
  /** waar een pad het water kruist: [{ x, y, hoek, lengte }] (midden, looprichting en overspanning in veldpunten) */
  bruggen() {
    const uit = []; for (const p of this.paden) { let a = -1; p.pts.forEach((q, i) => { const in_ = this.nat(q[0], q[1]) < 5; if (in_ && a < 0) a = i; if ((!in_ || i === p.pts.length - 1) && a >= 0) { const m = p.pts[(a + i) >> 1], s = p.pts[a], e = p.pts[i], b = { x: m[0], y: m[1], hoek: Math.atan2(e[1] - s[1], e[0] - s[0]), lengte: Math.hypot(e[0] - s[0], e[1] - s[1]) + 18, i0: Math.max(0, a - 2), i1: Math.min(p.pts.length - 1, i + 2), pad: p }; const aanleg = p.opening != null && this.openingen[p.opening].soort === 'boot' && a < 6; if (!aanleg && !uit.some(o => Math.hypot(o.x - b.x, o.y - b.y) < 26)) uit.push(b); a = -1; } }); }
    return uit;
  }
}

/** beweegt dit model in de wind? Alles met blad, halm of sprietvormen (dubbelzijdige vlakken) wel, stenen en hout niet. Zelf bepalen kan met model.userData.wind of strooi({ wind: 0 }) */
export function windvan(m) { if (m.userData.wind != null) return m.userData.wind; let d = 0, n = 0; m.traverse(x => { if (!x.isMesh || x.layers.mask === 1 << FX) return; const c = x.geometry.attributes.position.count; n += c; if (x.material.side === THREE.DoubleSide && !x.material.transparent) d += c; }); return n && d / n > .12 ? 1 : 0; }

/* ---------- grond en water ---------- */
const PX = 2.4;      // beeldpunten van het grondschilderij per veldpunt
export function bouwGrond(k) {
  const t = k.thema, st = 3, nx = Math.ceil((KADER.b + 60) / st) + 1, ny = Math.ceil((KADER.h + 150) / st) + 1, X0 = KADER.x0 - 30, Y0 = KADER.y0 - 40, pos = new Float32Array(nx * ny * 3), uv = new Float32Array(nx * ny * 2), idx = new Uint32Array((nx - 1) * (ny - 1) * 6);
  for (let j = 0, q = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) { const x = X0 + i * st, y = Y0 + j * st, p = k.punt(x, y); pos.set([p.x, p.y, p.z], q * 3); uv.set([(x - X0) / (nx - 1) / st, 1 - (y - Y0) / (ny - 1) / st], q * 2); }
  for (let j = 0, q = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; idx.set([a, a + nx, a + 1, a + 1, a + nx, a + nx + 1], q); q += 6; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeVertexNormals();
  const b = (nx - 1) * st, h = (ny - 1) * st, c = document.createElement('canvas'); c.width = Math.round(b * PX); c.height = Math.round(h * PX); const g = c.getContext('2d', { willReadFrequently: true });
  // eerst de grondkleur per beeldpunt (thema.grond geeft [r, g, b]), op halve maat berekend en opgerekt, daarna fijne korrel
  const hb = Math.round(c.width / 2), hh = Math.round(c.height / 2), kl = document.createElement('canvas'); kl.width = hb; kl.height = hh; const kg = kl.getContext('2d'), im = kg.createImageData(hb, hh), uitk = [0, 0, 0];
  for (let j = 0, q = 0; j < hh; j++) for (let i = 0; i < hb; i++, q += 4) { const x = X0 + i / hb * b, y = Y0 + j / hh * h, v = t.grond(x, y, k, uitk) || uitk; im.data[q] = v[0]; im.data[q + 1] = v[1]; im.data[q + 2] = v[2]; im.data[q + 3] = 255; }
  kg.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(kl, 0, 0, c.width, c.height);
  g.setTransform(PX, 0, 0, PX, -X0 * PX, -Y0 * PX); if (t.schilder) t.schilder(g, k);      // vrij schilderen in veldpunten: paden, bladeren, bloemen, scheuren
  g.setTransform(1, 0, 0, 1, 0, 0); const kor = t.korrel ?? 9; if (kor) { const d = g.getImageData(0, 0, c.width, c.height), r = rng(5); for (let i = 0; i < d.data.length; i += 4) { const n = (r() - .5) * kor; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } g.putImageData(d, 0, 0); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true;
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: t.ruw ?? .96, metalness: 0, envMapIntensity: .22 })); m.receiveShadow = true; m.castShadow = true; k.scene.add(m); k.grondCanvas = c;
}
export function bouwWater(k) {
  const w = k.thema.water || {}, heeft = (k.water.rivieren || []).length || (k.water.meren || []).length || k.water.zee; if (!heeft) return;
  const c = document.createElement('canvas'), Q = 2.2; c.width = Math.round(KADER.b * Q); c.height = Math.round((KADER.h + 60) * Q); const g = c.getContext('2d'), im = g.createImageData(c.width, c.height), on = kleur(w.ondiep ?? 0x7fdfe0), di = kleur(w.kleur ?? 0x2f8fc0), dd = kleur(w.donker ?? w.kleur ?? 0x1f6fa8), sch = kleur(w.schuim ?? 0xffffff), r = k.ruis, hel = w.helder ?? .55;
  for (let j = 0, q = 0; j < c.height; j++) for (let i = 0; i < c.width; i++, q += 4) {
    const x = KADER.x0 + i / Q, y = KADER.y0 + j / Q, n = -k.nat(x, y); if (n < -14) continue;
    const golf = r.fbm(x / 34, y / 15, 3), d = zacht(0, 30, n), D = zacht(34, 120, n); let R = [0, 1, 2].map(z => mix(mix(on[z], di[z], d), dd[z], D)); const lichtje = zacht(.6, .74, r(x / 13 + golf * 3, y / 5.2)) * .2 + (golf - .5) * .22; R = R.map(v => v * (1 + lichtje));
    const s1 = 1 - zacht(1.2, 3.4, Math.abs(n - 2.4 - (r(x / 9, y / 9) - .5) * 5)), s2 = (1 - zacht(.6, 2.2, Math.abs(n - 11 - (r(x / 14 + 9, y / 14) - .5) * 9))) * .5 * zacht(.42, .6, r(x / 20 + 3, y / 20)), s = klem((s1 * .9 + s2) * (w.schuimSterkte ?? 1), 0, 1);
    for (let z = 0; z < 3; z++) im.data[q + z] = mix(R[z], sch[z], s); im.data[q + 3] = 255 * klem(mix(mix(hel, .97, d), 1, s), 0, 1);
  }
  g.putImageData(im, 0, 0); if (w.schilder) { g.setTransform(Q, 0, 0, Q, -KADER.x0 * Q, -KADER.y0 * Q); w.schilder(g, k); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const geo = new THREE.PlaneGeometry(KADER.b / E, (KADER.h + 60) / E / SIN), Mx = w.gloei ? new THREE.MeshBasicMaterial({ map: tex, transparent: true }) : new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: true, roughness: w.ruw ?? .32, metalness: 0, envMapIntensity: .5 });
  const m = new THREE.Mesh(geo, Mx); m.rotation.x = -Math.PI / 2; m.position.set((KADER.x0 + KADER.b / 2) / E, -(w.peil ?? 5) / E / COS, (KADER.y0 + (KADER.h + 60) / 2) / E / SIN); m.receiveShadow = !w.gloei; m.renderOrder = 1; k.scene.add(m); k.waterVlak = m;
}

/* ---------- toneel: camera, licht en nabewerking ---------- */
export class Plaat {
  constructor(canvas, maat = 2, sup = 1.5) {
    this.maat = maat; this.sup = sup; const b = this.b = Math.round(KADER.b * maat * sup), h = this.h = Math.round(KADER.h * maat * sup);
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(b, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
    const pm = new THREE.PMREMGenerator(r); this.env = pm.fromScene(new RoomEnvironment(), .04).texture;
    const bw = KADER.b / E, bh = KADER.h / E; this.cam = new THREE.OrthographicCamera(-bw / 2, bw / 2, bh / 2, -bh / 2, 1, 190); const cx = (KADER.x0 + KADER.b / 2) / E, cz = (KADER.y0 + KADER.h / 2) / E / SIN; this.cam.position.set(cx, SIN * 95, cz + COS * 95); this.cam.lookAt(cx, 0, cz); this.cam.updateMatrixWorld();
    this.doel = new THREE.WebGLRenderTarget(b, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.doel.depthTexture = new THREE.DepthTexture(b, h); this.doel.depthTexture.type = THREE.UnsignedIntType;
    this.pass = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
      uniforms: { tK: { value: this.doel.texture }, tD: { value: this.doel.depthTexture }, px: { value: new THREE.Vector2(1 / b, 1 / h) }, ppe: { value: E * maat * sup }, lijn: { value: .5 }, ao: { value: .9 }, aoKleur: { value: new THREE.Vector3(.16, .18, .34) }, mist: { value: new THREE.Vector4(.8, .9, 1, 0) }, verz: { value: 1.08 }, contrast: { value: 1.06 }, tint: { value: new THREE.Vector3(1, 1, 1) }, zonhoek: { value: new THREE.Vector4(1, .93, .75, 0) } },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `precision highp float; varying vec2 u; uniform sampler2D tK, tD; uniform vec2 px; uniform float ppe, lijn, ao, verz, contrast; uniform vec3 aoKleur, tint; uniform vec4 mist, zonhoek;
        float D(vec2 o){ return texture2D(tD, u + o * px).r * 189.; }
        vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
        float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){
          vec3 c = srgb(clamp(texture2D(tK, u).rgb, 0., 1.)); float d = D(vec2(0.));
          // omlijning: waar een ding voor iets verders staat. Geen harde stripkleur maar een donkere tint van de kleur zelf
          float m = 0.; for (int i = 0; i < 4; i++) { float a = float(i) * .7853982; vec2 o = vec2(cos(a), sin(a)) * ppe * .045; m = max(m, 2. * d - D(o) - D(-o)); }
          c = mix(c, c * c * vec3(.42, .4, .55), smoothstep(.10, .55, m) * lijn);
          // omgevingsschaduw uit de diepte: in hoeken en onder kruinen
          float occ = 0., rot = h2(gl_FragCoord.xy) * 6.283; for (int i = 0; i < 20; i++) { float f = (float(i) + .5) / 20., a = rot + float(i) * 2.39996; vec2 o = vec2(cos(a), sin(a)) * sqrt(f) * ppe * .95; float v = d - D(o) + o.y / ppe * -1.6; occ += smoothstep(.05, .5, v) * (1. - smoothstep(1.2, 4.5, v)); } occ = clamp(occ / 20. * 1.35, 0., 1.) * ao;
          c = mix(c, c * (aoKleur + .42 * c), occ);
          // lucht: waas naar boven, warm zonlicht vanuit linksboven
          c = mix(c, mist.rgb, mist.a * smoothstep(.55, 1.05, u.y)); float z = pow(clamp(1. - length((u - vec2(.02, 1.02)) * vec2(1.25, 1.)) , 0., 1.), 1.6); c = 1. - (1. - c) * (1. - zonhoek.rgb * zonhoek.a * z);
          float g = dot(c, vec3(.3, .59, .11)); c = mix(vec3(g), c, verz); c = (c - .5) * contrast + .5; c *= tint;
          gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
        }` });
    this.ps = new THREE.Scene(); this.pc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.ps.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.pass));
  }
  licht(k) {
    const l = k.thema.licht || {}, s = k.scene; s.environment = this.env; s.environmentIntensity = l.omgeving ?? .45; const cx = (KADER.x0 + KADER.b / 2) / E, cz = (KADER.y0 + KADER.h / 2) / E / SIN, ri = new THREE.Vector3(...(l.richting ?? [-.62, .95, .5])).normalize();
    const zon = new THREE.DirectionalLight(l.zon ?? 0xfff0d2, l.sterkte ?? 2.7); zon.position.set(cx, 0, cz).addScaledVector(ri, 80); zon.target.position.set(cx, 0, cz); zon.castShadow = true; zon.shadow.mapSize.set(6144, 6144); Object.assign(zon.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 5, far: 170 }); zon.shadow.bias = -.0009; zon.shadow.normalBias = .06; zon.shadow.radius = l.zacht ?? 2.4;
    const vul = new THREE.DirectionalLight(l.vul ?? 0x9db8ff, l.vulSterkte ?? .55); vul.position.set(cx + 60, 30, cz + 40); vul.target.position.set(cx, 0, cz); const rand = new THREE.DirectionalLight(l.rand ?? 0xd6e4ff, l.randSterkte ?? .9); rand.position.set(cx + 40, 50, cz - 60); rand.target.position.set(cx, 0, cz);
    s.add(zon, zon.target, vul, vul.target, rand, rand.target, new THREE.HemisphereLight(l.lucht ?? 0xdcebff, l.bodem ?? 0x6a7a4a, l.hemel ?? 1.05));
    const n = k.thema.nabewerking || {}, u = this.pass.uniforms; u.lijn.value = Math.min(1, (n.lijn ?? .55) * 1.3); u.ao.value = n.ao ?? .7; if (n.aoKleur) u.aoKleur.value.set(...n.aoKleur); else u.aoKleur.value.set(.2, .22, .36); const m = n.mist ?? [.85, .93, 1, .16]; u.mist.value.set(...m); u.verz.value = n.verzadiging ?? 1.1; u.contrast.value = n.contrast ?? 1.05; u.tint.value.set(...(n.tint ?? [1, 1, 1])); u.zonhoek.value.set(...(n.zon ?? [1, .9, .66, .28]));
  }
  /** het bewegingsmasker, zelfde beeld als de plaat: rood = hoe ver dit punt meezwaait, groen = eigen maat per plant, blauw = water of lava */
  masker(k) {
    const r = this.renderer, wis = [], vert = `varying float h; varying float f; varying vec2 u; void main(){ vec4 q = vec4(position, 1.); vec3 o = vec3(0.);
      #ifdef USE_INSTANCING
        q = instanceMatrix * q; o = instanceMatrix[3].xyz;
      #endif
      h = (q.y - o.y) * ${(E * COS).toFixed(4)}; f = fract(sin(dot(floor(o.xz * 8.), vec2(12.9898, 78.233))) * 43758.5453); u = uv; gl_Position = projectionMatrix * modelViewMatrix * q; }`;
    const maak = (frag, side, map) => { const m = new THREE.ShaderMaterial({ side, uniforms: { t: { value: map || null } }, vertexShader: vert, fragmentShader: 'varying float h; varying float f; varying vec2 u; uniform sampler2D t; void main(){ ' + frag + ' }' }); wis.push(m); return m; };
    const stil = maak('gl_FragColor = vec4(0., 0., 0., 1.);', THREE.DoubleSide), wind = maak('gl_FragColor = vec4(1. - exp(-max(h, 0.) / 22.), f, 0., 1.);', THREE.DoubleSide), nat = k.waterVlak ? maak('if (texture2D(t, u).a < .3) discard; gl_FragColor = vec4(0., 0., 1., 1.);', THREE.FrontSide, k.waterVlak.material.map) : null, oud = [];
    k.scene.traverse(o => { if (o.isLight || o.isSprite) { oud.push([o, 'visible', o.visible]); if (o.isSprite) o.visible = false; return; } if (!o.isMesh) return; oud.push([o, 'material', o.material]); if (o === k.waterVlak) { o.material = nat; return; } if (o.material.transparent) { oud.push([o, 'visible', o.visible]); o.visible = false; return; } o.material = o.userData.wind ? wind : stil; });
    const om = k.scene.environment, sh = r.shadowMap.enabled; k.scene.environment = null; r.shadowMap.enabled = false; this.cam.layers.set(0); r.setRenderTarget(null); r.setClearColor(0x000000, 1); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.clear(); r.render(k.scene, this.cam); r.outputColorSpace = THREE.SRGBColorSpace; r.shadowMap.enabled = sh; k.scene.environment = om; for (const [o, n, v] of oud.reverse()) o[n] = v; wis.forEach(m => m.dispose());
  }
  render(k) {
    const r = this.renderer; k.scene.updateMatrixWorld(true); const q = new THREE.Quaternion(); k.scene.traverse(o => { if (o.userData.bord) { o.parent.getWorldQuaternion(q); o.quaternion.copy(q.invert().multiply(this.cam.quaternion)); } });
    r.setRenderTarget(this.doel); r.setClearColor(k.thema.leeg ?? 0x203040, 1); r.clear(); this.cam.layers.set(0); r.render(k.scene, this.cam); r.autoClear = false; this.cam.layers.set(FX); const bg = k.scene.environment; r.render(k.scene, this.cam); r.autoClear = true; r.setRenderTarget(null); r.render(this.ps, this.pc);
  }
}
/** de hele kaart: volgorde grond, water, bouwplekken, bruggen, in- en uitgangen, blikvangers, dan de aankleding */
export function bouwKaart(d, thema, basis, open) {
  const k = new Kaart(d, thema, open); bouwGrond(k); bouwWater(k);
  const doe = (naam, ...a) => (thema[naam] || basis[naam])(k, ...a);
  doe('plekken'); for (const b of k.bruggen()) doe('brug', b); d.uitgangen.forEach(u => doe('uitgang', u)); k.openingen.forEach((o, i) => doe('opening', o, k.isOpen(i), i));
  for (const b of k.blikvangers) { const f = (thema.blikvangers || {})[b.soort]; if (f) f(k, b.x, b.y, b.r); else console.warn('blikvanger ontbreekt: ' + thema.id + '/' + b.soort); }
  doe('padrand'); thema.bouw(k); return k;
}
