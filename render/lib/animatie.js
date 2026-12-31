/* Dijkwacht renderpijplijn: hulpmiddelen voor animaties. Een animatie is een functie pose(q, fig) met q van 0 tot 1. */
export const TAU = Math.PI * 2;
export const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const zacht = t => t * t * (3 - 2 * t);                       // rustig begin en eind
export const uit = t => 1 - (1 - t) ** 3;                             // snel begin, rustig eind
export const aan = t => t * t * t;                                    // rustig begin, snel eind (uithalen)
export const veer = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; // schiet iets door en veert terug
export const recht = t => t;
export const golf = (q, fase = 0) => Math.sin(TAU * (q + fase));

const isIk = w => w && typeof w === 'object' && !Array.isArray(w) && w.doel;
/** meng(a, b, t): vloeiend tussen twee poses. Wat in een van beide ontbreekt telt als rust (nul). */
export function meng(a, b, t) {
  if (a === undefined || a === null) a = leeg(b);
  if (b === undefined || b === null) b = leeg(a);
  if (isIk(a) || isIk(b)) {
    if (!isIk(a)) return { ...b, g: (b.g ?? 1) * t };
    if (!isIk(b)) return { ...a, g: (a.g ?? 1) * (1 - t) };
    const r = (a.in || 'wortel') !== (b.in || 'wortel') ? { ...a, naar: { doel: b.doel, in: b.in }, mix: t } : { ...b, doel: meng(a.doel, b.doel, t) };
    r.g = meng(a.g ?? 1, b.g ?? 1, t);
    for (const k of ['knik', 'wijs', 'op', 'richt']) if (a[k] || b[k]) r[k] = meng(a[k] || b[k], b[k] || a[k], t);
    return r;
  }
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a) && Array.isArray(b)) { const r = []; for (let i = 0; i < Math.max(a.length, b.length); i++) r.push((a[i] || 0) + ((b[i] || 0) - (a[i] || 0)) * t); return r; }
  if (typeof a === 'object' && typeof b === 'object' && a && b && !Array.isArray(a) && !Array.isArray(b)) { const r = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) r[k] = meng(a[k], b[k], t); return r; }
  return t < .5 ? a : b;
}
function leeg(w) {
  if (typeof w === 'number') return 0;
  if (Array.isArray(w)) return w.map(() => 0);
  if (isIk(w)) return false;
  if (w && typeof w === 'object') { const r = {}; for (const k in w) r[k] = k === 's' ? 1 : leeg(w[k]); return r; }
  return w;
}
/** plus(a, b): tel pose b op bij pose a (bijvoorbeeld ademhaling boven op een houding). */
export function plus(a, b) {
  if (a === undefined || a === null || a === false) return b;
  if (b === undefined || b === null) return a;
  if (typeof a === 'number' && typeof b === 'number') return a + b;
  if (Array.isArray(a) && Array.isArray(b)) { const r = []; for (let i = 0; i < Math.max(a.length, b.length); i++) r.push((a[i] || 0) + (b[i] || 0)); return r; }
  if (isIk(a)) return { ...a, doel: b.doel ? plus(a.doel, b.doel) : Array.isArray(b) ? plus(a.doel, b) : a.doel };
  if (typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) { const r = { ...a }; for (const k in b) r[k] = k === 's' ? (a.s ?? 1) * b.s : plus(a[k], b[k]); return r; }
  return b;
}
/** sleutels(q, [[tijd, pose, overgang], ...]): sleutelhoudingen op vaste momenten; overgang (zacht, uit, aan, veer) geldt voor de weg naar die houding toe. */
export function sleutels(q, lijst) {
  if (q <= lijst[0][0]) return lijst[0][1];
  for (let i = 1; i < lijst.length; i++) if (q <= lijst[i][0]) { const a = lijst[i - 1], b = lijst[i]; return meng(a[1], b[1], (b[2] || zacht)((q - a[0]) / Math.max(1e-6, b[0] - a[0]))); }
  return lijst[lijst.length - 1][1];
}
/** puls(q, midden, breedte): 0..1..0 rond een moment (flits, veeg). */
export const puls = (q, midden, voor, na = voor) => q < midden ? zacht(klem((q - (midden - voor)) / voor)) : 1 - zacht(klem((q - midden) / na));

/** stap(fase, { pas, til, steun, zij }): de baan van een voet of poot in een loopcyclus, als [dx, dy, dz, kantel] voor een ik-keten.
    Tijdens de steunfase (deel steun van de cyclus) schuift de voet precies een pas naar achteren; daarna zwaait hij met een boogje naar voren.
    Voor vier poten: geef de diagonale paren dezelfde fase en het andere paar fase + 0.5. */
export function stap(fase, o = {}) {
  const L = o.pas ?? .44, til = o.til ?? .13, steun = o.steun ?? .5, u = ((fase % 1) + 1) % 1;
  if (u < steun) return [o.zij || 0, 0, L / 2 - L * (u / steun), 0];
  const s = (u - steun) / (1 - steun);
  return [o.zij || 0, til * Math.sin(Math.PI * s), -L / 2 + L * zacht(s), Math.sin(Math.PI * s) * (.75 * (1 - s) - .5 * s)];
}
/** loopbenen(q, { pas, til, wip, zwaai, draai, leun }): onderlijf van een loopcyclus op twee benen. Been R staat voor op q = 0, been L op q = 0.5.
    Voeten staan vast op de grond tijdens de steunfase (ze schuiven precies een pas naar achteren), dus de cyclus legt 2 x pas af. */
export function loopbenen(q, o = {}) {
  const wip = o.wip ?? .03, zw = o.heupzwaai ?? .025, dr = o.draai ?? .14, spoor = o.spoor ?? 0;
  return {
    stapR: stap(q, { ...o, zij: -spoor }), stapL: stap(q + .5, { ...o, zij: spoor }),
    heup: { p: [-zw * Math.sin(TAU * q), -(o.zak ?? .03) - wip * (1 + Math.cos(2 * TAU * q)) * .5, 0], r: [o.leun ?? .08, dr * Math.cos(TAU * q), .04 * Math.sin(TAU * q)] },
    romp: [.02, -1.7 * dr * Math.cos(TAU * q), -.03 * Math.sin(TAU * q)],
    hoofd: [-(o.leun ?? .08) * .6 + .02 * Math.cos(2 * TAU * q), .7 * dr * Math.cos(TAU * q), 0]
  };
}
/** adem(q, s): ademhaling als optelpose (borst rijst, schouders en hoofd deinen mee). */
export function adem(q, s = 1) {
  const a = Math.sin(TAU * q), b = Math.sin(TAU * (q - .12));
  return { heup: { p: [0, -.008 * s * (1 + a), 0] }, romp: { r: [-.022 * s * a, 0, 0], s: [1 + .018 * s * a, 1 + .012 * s * a, 1 + .03 * s * a] }, hoofd: [.03 * s * b, 0, 0], armL: [0, .03 * s * a, 0], armR: [0, .03 * s * a, 0] };
}

/* ---------- rennen (helden en soldaten) ---------- */
/** renstap(fase, { pas, steun, voor, til, hak }): de baan van een voet in een ren met zweeffase, als [d, dy, kantel]; d = plek langs de looprichting.
    Tijdens de steunfase (deel steun van de cyclus, kleiner dan een half) schuift de voet precies een pas naar achteren; de cyclus legt dus pas / steun af.
    De voet landt op de hak, rolt af, zet af op de tenen en zwaait met de hak omhoog weer naar voren. */
export function renstap(fase, o = {}) {
  const P = o.pas ?? .6, steun = o.steun ?? .3, voor = o.voor ?? .42, til = o.til ?? .2, hak = o.hak ?? .07, u = ((fase % 1) + 1) % 1;
  if (u < steun) { const s = u / steun; return [P * (voor - s), hak * s * s * s, -.28 * (1 - s) ** 2 + .75 * s * s * s]; }
  const s = (u - steun) / (1 - steun);
  return [P * (voor - 1 + zacht(s)), hak * (1 - s) ** 2 + til * Math.sin(Math.PI * Math.pow(s, .8)), .75 * (1 - s) ** 2 + .9 * Math.sin(Math.PI * Math.min(1, s * 1.6)) * (1 - s) - .28 * s * s];
}
/** renbenen(q, { pas, steun, til, wip, zak, leun, draai, richt, voetdraai, spoor }): onderlijf van een rencyclus. Been R landt op q = 0, been L op q = 0.5.
    richt = hoek (rad) van de looprichting ten opzichte van de kijkrichting van het model, naar de verre kant toe. Met de standaard van 30 graden lopen de voeten
    in beeld precies horizontaal, zoals de figuur in het spel beweegt; een voet die op de grond staat blijft dan op zijn plek in het veld.
    Afgelegde weg per cyclus (modeleenheden, in beeld horizontaal): pas / steun. */
export function renbenen(q, o = {}) {
  const steun = o.steun ?? .3, richt = o.richt ?? Math.PI / 6, sx = Math.sin(richt), cz = Math.cos(richt), dr = o.draai ?? .16, wip = o.wip ?? .06, leun = o.leun ?? .22, spoor = o.spoor ?? 0;
  const voet = (fase, zij) => { const [d, y, k] = renstap(fase, o); return [zij + d * sx, y, d * cz, k, o.voetdraai ?? .2]; };
  const top = (steun + .5) / 2;      // midden van de zweeffase
  return {
    stapR: voet(q, -spoor), stapL: voet(q + .5, spoor),
    heup: { p: [-.02 * Math.sin(TAU * q), -(o.zak ?? .07) + wip * Math.cos(2 * TAU * (q - top)), 0], r: [leun, dr * Math.cos(TAU * (q - .06)), .05 * Math.sin(TAU * q)] },
    romp: [.04 + .03 * Math.cos(2 * TAU * (q - top)), -1.6 * dr * Math.cos(TAU * (q - .06)), -.04 * Math.sin(TAU * q)],
    hoofd: [-leun * .75 + .03 * Math.cos(2 * TAU * (q - top - .08)), .6 * dr * Math.cos(TAU * (q - .06)), 0]
  };
}
/** renpas(o, veld): hoeveel veldpunten een rencyclus aflegt. veld = { hoogte, kruin } van de figuur (zie LEESMIJ, het manifestveld pas). */
export const renpas = (o, veld) => (o.pas ?? .6) / (o.steun ?? .3) * veld.hoogte / (veld.kruin * Math.cos(32 * Math.PI / 180));
