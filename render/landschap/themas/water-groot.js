/* Groot water voor gras en bos: spiegeling van de oever, een zonnebaan, een nevelzee en een veelhoek met afstand. */
import { KADER, klem, mix, zacht, kleur, ruis } from '../kern.js';
const Q = 2.2;
/** rond(k): maakt oevers ronder en grilliger (hoeken weg, kleine inhammen), maar laat het water bij paden, bruggen en ingangen waar het was. Een keer per kaart, voor de grond gebouwd wordt. */
export function rond(k) {
  if (k._rond) return; k._rond = true; const nx = k.nx, ny = k.ny, a = k._nat, R = 4; let v = Float32Array.from(a); const t = new Float32Array(v.length);
  for (let n = 0; n < 2; n++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let e = -R; e <= R; e++) s += v[j * nx + klem(i + e, 0, nx - 1)]; t[j * nx + i] = s / (2 * R + 1); } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let e = -R; e <= R; e++) s += t[klem(j + e, 0, ny - 1) * nx + i]; v[j * nx + i] = s / (2 * R + 1); } }
  for (let j = 0, q = 0; j < ny; j++) for (let i = 0; i < nx; i++, q++) { const x = KADER.x0 + i * k.S, y = KADER.y0 + j * k.S, w = zacht(38, 66, Math.min(k._pad[q], k._dicht[q])); if (w <= 0) continue; a[q] = mix(a[q], Math.min(a[q] + 9, v[q] - 4.5 + (k.ruis(x / 38 + 70, y / 30 + 12) - .5) * 15), w); }
}
/** veelhoek(poly, k): afstand tot de rand, positief binnen; met een zachte golf in de rand */
export function veelhoek(poly, k, golf = 9) {
  return (x, y) => { let c = false, m = 1e9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; const dx = xj - xi, dy = yj - yi, t = klem(((x - xi) * dx + (y - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1), a = Math.hypot(x - xi - dx * t, y - yi - dy * t); if (a < m) m = a; } return (c ? m : -m) + (k.ruis(x / 48 + 14, y / 36 + 5) - .5) * golf * 2; };
}
/** spiegel(g, k, o): tekent over het water de weerspiegeling van wat er op de noordoever staat, plus een lichtbaan.
    o: { kleuren: [donker, licht], hoog: [min, max] in veldpunten, sterkte, baan: { x, y0, y1, breed, kleur, sterkte }, waas: { kleur, sterkte } } */
export function spiegel(g, k, o) {
  const c = g.canvas, w = c.width, h = c.height, t = g.getTransform(); const im = g.getImageData(0, 0, w, h), D = im.data, A = kleur(o.kleuren[0]), B = kleur(o.kleuren[1]), r = k.ruis, b = o.baan, bk = b ? kleur(b.kleur) : null, f = ruis(k.d.zaad + 9), wa = o.waas ? kleur(o.waas.kleur) : null;
  for (let i = 0; i < w; i++) { const x = KADER.x0 + i / Q; let oever = -400;
    for (let j = 0; j < h; j++) { const y = KADER.y0 + j / Q, q = (j * w + i) * 4; if (D[q + 3] < 8 || k.nat(x, y) > 0) { oever = y; continue; }
      const n = -k.nat(x, y), rim = (f(x / 26, y / 2.1) - .5) * 15 * zacht(4, 60, y - oever), X = x + rim, kop = mix(o.hoog[0], o.hoog[1], f(X / 15 + 4, 3) * .55 + f(X / 47 + 9, 7) * .45), d = y - oever; let a = oever > -399 || o.boven ? (1 - zacht(kop * .55, kop, d + (f(x / 6, y / 1.6) - .5) * 14)) * (o.sterkte ?? .5) * zacht(3, 16, n) : 0; a *= .55 + .45 * zacht(.32, .5, f(x / 19 + 30, y / 1.9 + 11));
      const u = klem(d / kop + (f(X / 7, 40) - .5) * .7, 0, 1); for (let z = 0; z < 3; z++) D[q + z] = mix(D[q + z], mix(A[z], B[z], u), a);
      if (b) { const v = klem((y - b.y0) / (b.y1 - b.y0), 0, 1), br = mix(b.breed * .5, b.breed, v), e = Math.abs(x - mix(b.x, b.x1 ?? b.x, v)) / br, s = (1 - zacht(.1, 1, e)) * zacht(.5 - .12 * (1 - e), .62, f(x / 13 + 5, y / 2.2 + 60)) * (b.sterkte ?? .6) * zacht(6, 24, n) * (y > b.y0 ? 1 : 0); for (let z = 0; z < 3; z++) D[q + z] = mix(D[q + z], bk[z], klem(s, 0, 1)); }
      if (wa) { const s = zacht(o.waas.y0 ?? 300, o.waas.y1 ?? -80, y) * o.waas.sterkte; for (let z = 0; z < 3; z++) D[q + z] = mix(D[q + z], wa[z], s); }
    } }
  g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(im, 0, 0); g.setTransform(t);
}
