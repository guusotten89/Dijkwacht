/* Bijzondere toren: de stormmolen. Reuzenmolen op een ronde stenen voet, bliksemafleiders met vonken, een werparm met molensteen. */
import { THREE, FX, fxMat, TAU, bol, capsule, doos, cilinder, kegel, ring, draai, pers, buis, groep, stof, leer, metaal, lichtgevend, mat } from './figuur.js';
import { goud, goudD, zilver, ijzer, ijzerD, koper, brons, hout, houtL, houtD, donker, tinten, blok, opRond, rondmuur, kegeldak, plankvloer, vloerrand, schoren, leuning, raam, deur, boogstenen, grond, pollen, lamp, bladrank, stam, banier, teken, tandwiel, treden } from './gebouw.js';
import { mosplak, graspol } from './bond-delen.js';
import { Groot, knip, doek, css, vonken, rookstoot, plank, stok, langs, willekeur, klem, glad, mix, lus, eens, PI } from './bijzonder-delen.js';
import { sleutels, golf, puls, uit, aan, zacht, recht } from './animatie.js';

const CYAAN = 0x8fe4ff;
const wiekdoek = (n, kapot) => doek((g, b, h) => {
  g.fillStyle = kapot ? '#b9ad94' : '#fbf0d2'; g.fillRect(0, 0, b, h); g.fillStyle = kapot ? '#7f8a86' : n > 2 ? '#1f7f9c' : '#2f8fa6'; for (const y of n > 1 ? [.12, .4, .68] : [.2, .62]) g.fillRect(0, h * y, b, h * .13);
  const v = g.createLinearGradient(0, 0, b, 0); v.addColorStop(0, 'rgba(40,50,90,.3)'); v.addColorStop(.35, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(120,80,40,.18)'); g.fillStyle = v; g.fillRect(0, 0, b, h);
  if (n > 2) { g.fillStyle = '#f5c236'; g.beginPath(); const s = b * .26, x = b / 2, y = h * .31; for (const [p, q] of [[.1, 1], [-.55, -.1], [-.05, -.1], [-.25, -1], [.55, .2], [.05, .2], [.45, 1]]) g.lineTo(x + p * s, y - q * s * 1.3); g.fill(); }
  g.strokeStyle = 'rgba(90,60,40,.45)'; g.lineWidth = 3; g.setLineDash([9, 7]); g.strokeRect(6, 6, b - 12, h - 12);
  if (kapot) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; const r = willekeur(kapot); for (const [x, y, a] of [[.6, .25, .3], [.25, .55, .28], [.8, .75, .36]]) { g.beginPath(); for (let i = 0; i < 11; i++) { const q = i / 11 * TAU, k = i % 2 ? 1 : .5 + .3 * r(); g.lineTo(x * b + Math.cos(q) * a * b * k, y * h + Math.sin(q) * a * h * .5 * k); } g.fill(); } g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 8; i++) g.lineTo(b * i / 8, h * (.95 - .3 * r())); g.lineTo(b, h); g.fill(); }
}, { b: 128, h: 384 });
/** een wiek langs +Y vanaf de naaf */
function wiek(L, m, o = {}) {
  const g = groep({}), b = o.b ?? .66, y0 = .55, h = o.hout ?? leer(0x8a5a34), s = o.sier ?? goud, n = o.sporten ?? 7;
  g.add(plank([0, 0, 0], [0, L, 0], .15, .11, h), plank([b, y0, .1], [b * 1.05, L * .98, .1], .06, .06, h)); for (let i = 0; i <= n; i++) if (!(o.kapot && (i * 5 + 1) % 3 === 0)) { const y = mix(y0, L * .97, i / n); g.add(plank([-.02, y, .07], [b * 1.04, y, .13], .05, .05, h)); }
  const z = new THREE.PlaneGeometry(b * .94, L * .96 - y0, 6, 10), p = z.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (b * .94) + .5; p.setZ(i, .17 + .1 * Math.sin(PI * x)); } z.computeVertexNormals(); const x = new THREE.Mesh(z, m); x.position.set(b * .52, (y0 + L * .97) / 2, 0); x.castShadow = x.receiveShadow = true; g.add(x);
  if (!o.kapot) { g.add(langs(kegel(.1, .28, s, { zijden: 6, pos: [0, L + .1, 0] }), [0, 1, 0]), ring(.1, .03, s, { pos: [0, .62, 0], rot: [PI / 2, 0, 0] }), bol(.06, s, { pos: [b * 1.05, L * .99, .1] })); if (o.vonk) g.add(bol(.1, lichtgevend(CYAAN, 1), { pos: [0, L + .3, 0], schaduw: false })); }
  return g;
}
/** bliksemafleider: koperen staaf met spoel en gloeiende bol */
function afleider(h, s = 1, o = {}) { const g = groep({ pos: o.pos, rot: o.rot }), m = o.m ?? koper; g.add(cilinder(.035 * s, .055 * s, h, ijzerD, { pos: [0, h / 2, 0], zijden: 10 })); for (let i = 0; i < (o.spoel ?? 4); i++) g.add(ring(.13 * s * (1 - i * .08), .035 * s, m, { pos: [0, h * .42 + i * .11 * s, 0], rot: [PI / 2, 0, 0] })); g.add(draai([[.12, 0], [.05, .05], [.09, .1], [.03, .16]], m, { schaal: s, pos: [0, h - .06, 0], zijden: 12 }), bol(.14 * s, o.uit ? ijzer : lichtgevend(CYAAN, 1), { pos: [0, h + .18 * s, 0], schaduw: false })); return g; }
export function molensteen(r, m, o = {}) { const g = groep(o, cilinder(r, r, r * .42, m[0], { zijden: 26 }), cilinder(r * .26, r * .26, r * .46, donker, { zijden: 12 }), ring(r * .99, r * .07, ijzerD, { rot: [PI / 2, 0, 0] })); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; for (const y of [1, -1]) g.add(plank([Math.cos(a) * r * .32, y * r * .215, Math.sin(a) * r * .32], [Math.cos(a + .35) * r * .9, y * r * .215, Math.sin(a + .35) * r * .9], r * .07, r * .03, m[1])); } return g; }

export function bouwMolen(n) {
  const f = new Groot(), wrak = n === 0, sier = [ijzerD, brons, goudD, goud][n], r = willekeur(5);
  const st = wrak ? tinten(0x7c7f84, 6, .14) : tinten(0x8f95ad, 6, .1), stL = wrak ? tinten(0x959689, 4, .1) : tinten(0xc6c9d8, 5, .06), lei = wrak ? tinten(0x5b6672, 6, .16) : tinten([0, 0x4a6f9c, 0x3a62a0, 0x2f55a0][n], 6, .14), kap = wrak ? tinten(0x8a6a52, 5, .16) : tinten([0, 0xc06a34, 0xd0732f, 0xdb7a2c][n], 5, .13), mos = tinten(0x5b8f3c, 4, .16);
  const V = [1.35, 1.45, 1.6, 1.7][n], R = [1.45, 1.42, 1.5, 1.56][n], LB = [2.55, 2.45, 2.75, 3.0][n], Y1 = V + LB, Rg = R + .34, pl = .86;
  f.a(grond(R + .5, { plat: .82, kleuren: st, zaad: 4, n: 19 }), rondmuur({ y: .04, h: V - .04, R0: R + .1, R1: R - .12, rij: .27, plat: pl, kleuren: st, zaad: 7 }), rondmuur({ y: V - .22, h: .2, R0: R + .02, R1: R + .04, rij: .2, plat: pl, kleuren: stL, zaad: 3 }));
  f.a(opRond(deur(.62, 1.0, { kleur: wrak ? 0x5f4a3a : 0x2f6f86, lijst: stL[1], beslag: sier, knop: sier }), -.42, R + .02, .08, { plat: pl }), opRond(treden(.8, 2, stL), -.42, R + .12, .02, { plat: pl }));
  if (n > 1) f.a(opRond(groep({}, tandwiel(.34, 11, .1, brons, { pos: [0, 0, 0] }), tandwiel(.2, 8, .09, goudD, { pos: [.46, -.16, .02] })), .42, R + .08, V * .52, { plat: pl }));
  // romp met leien, hoekbalken
  const rv = t => 1.0 - .36 * t - .05 * Math.sin(PI * t), RB = R * .84;
  f.a(kegeldak({ y: V, R: RB, h: LB, kleuren: lei, soort: 'lei', vorm: rv, plat: .92, rijen: Math.round(LB / .2), zaad: 11 }));
  for (const [y, t] of [[V + .06, 0], [V + LB * .5, .5], [V + LB * .97, .97]]) f.a(vloerrand(RB * rv(t) + .05, y, .06, wrak ? houtD : sier, { plat: .92 }));
  const op = (q, t, d, uitst = .05) => opRond(d, q, RB * rv(t) + uitst, V + LB * t, { plat: .92, kantel: -.12 });
  f.a(op(-.32, .2, raam(.36, .56, { lijst: stL[2], uit: wrak, spits: false })), op(.5, .52, raam(.3, .46, { lijst: stL[2], uit: wrak, spits: false })));
  if (!wrak) f.a(op(-.75, .5, raam(.26, .4, { lijst: stL[2], spits: false })));
  // galerij
  f.a(plankvloer(Rg, { y: V + .04, plat: pl, kleuren: wrak ? tinten(0x7b6a56, 4, .14) : tinten(0xb98850, 4, .08) }), vloerrand(Rg, V - .02, .06, wrak ? houtD : sier, { plat: pl }), schoren(14, R - .1, Rg, V - .04, .5, .05, wrak ? houtD : hout, { plat: pl, knop: wrak ? null : sier }));
  if (wrak) f.a(leuning('hek', Rg - .06, V + .04, -1.5, -.62, { plat: pl, h: .34, m: hout, m2: houtD }), leuning('hek', Rg - .06, V + .04, .9, 1.4, { plat: pl, h: .3, m: hout, m2: houtD })); else f.a(leuning(n > 1 ? 'zuil' : 'ketting', Rg - .06, V + .04, -1.95, 1.95, { plat: pl, h: .32, m: n > 1 ? stL[1] : hout, m2: n > 1 ? sier : leer(0xd8c090), knop: sier }));
  // kap: bolle koperen helm
  const YK = Y1 - .02, RK = RB * .84, kapvorm = t => (1 - t ** 2.1) * (1 + .22 * Math.sin(PI * Math.min(1, t * 1.6))) * .96 + .02;
  f.bot('kap', 'wortel', wrak ? [.62, YK - .28, .32] : [0, YK, 0], { rust: wrak ? [.35, .3, -.72] : [0, 0, 0] });
  f.hang('kap', kegeldak({ y: 0, R: RK, h: wrak ? 1.0 : 1.35, kleuren: kap, soort: 'rond', vorm: kapvorm, rijen: 8, rand: sier, randdik: .07, zaad: 5 }));
  if (wrak) { f.a(rondmuur({ y: Y1 - .1, h: .16, R0: RB * .62, R1: RB * .58, kleuren: tinten(0x4b4038, 3), plat: .92 })); for (const [a, h] of [[-1.3, .9], [-.7, 1.25], [-.1, .7], [2.6, 1.1], [3.4, .8]]) f.a(plank([Math.sin(a) * .5, Y1 - .1, Math.cos(a) * .45], [Math.sin(a) * .34, Y1 + h, Math.cos(a) * .3], .11, .08, kap[1] && leer(0x6d5540))); }
  else { f.hang('kap', draai([[.14, 0], [.07, .1], [.12, .22], [.04, .34], [.03, .5]], sier, { pos: [0, 1.3, 0], zijden: 14 }), raam(.3, .34, { pos: [-.44, .3, .86], rot: [-.2, -.5, 0], spits: false, lijst: sier })); f.hang('kap', afleider(.85, 1.15, { pos: [0, 1.55, 0], m: sier })); f.licht('kap', [0, 2.6, .1], CYAAN, 1.5, .55); if (n > 1) for (const s of [1, -1]) { f.hang('kap', afleider(.62, .85, { pos: [s * .72, .62, .1], rot: [0, 0, -s * .5], spoel: 3, m: sier })); f.licht('kap', [s * 1.12, 1.35, .15], CYAAN, 1, .5); } }
  // wieken
  const NY = Y1 + .42, NZ = RK + .42, W = [2.4, 2.35, 2.55, 2.75][n], aantal = n > 1 ? 6 : 4;
  if (!wrak) {
    f.bot('as', 'wortel', [0, NY, 0], { rust: [-.1, 0, 0] }); f.hang('as', cilinder(.13, .17, NZ + .1, houtD, { rot: [PI / 2, 0, 0], pos: [0, 0, NZ / 2] })); f.bot('rad', 'as', [0, 0, NZ]); const m = wiekdoek(n);
    for (let i = 0; i < aantal; i++) { const g = wiek(W, m, { b: n > 1 ? .7 : .72, sier, vonk: n > 2 }); g.rotation.z = -i * TAU / aantal; f.hang('rad', g); if (n > 2) { const a = i * TAU / aantal; f.licht('rad', [Math.sin(a) * (W + .3), Math.cos(a) * (W + .3), .05], CYAAN, .75, .5); } }
    f.hang('rad', cilinder(.3, .36, .3, houtD, { rot: [PI / 2, 0, 0], zijden: aantal * 2, pos: [0, 0, .05] }), cilinder(.25, .3, .14, sier, { rot: [PI / 2, 0, 0], pos: [0, 0, .24] }), n > 2 ? bol(.2, lichtgevend(CYAAN, .95), { pos: [0, 0, .32], schaal: [1, 1, .7], schaduw: false }) : bol(.17, sier, { pos: [0, 0, .32], schaal: [1, 1, .7] })); if (n > 1) f.hang('rad', ring(1.0, .035, sier, { pos: [0, 0, .1] })); if (n > 2) f.licht('rad', [0, 0, .5], CYAAN, 1.5, .6);
    const van = [[[0, NY + 2.0, .1], [1.0, NY + .7, .4]], [[0, NY + 2.0, .1], [-1.0, NY + .7, .4]], [[1.1, NY + .8, .4], [1.7, NY - 1.4, 1.2]]]; vonken(f, 'vonk', 'wortel', n > 1 ? van : [[[0, NY + 1.95, .1], [.7, NY + .5, .6]]], { zeldzaam: 3, n: 7, zig: .1 });
    vonken(f, 'storm', 'wortel', [...van, [[-1.1, NY + .8, .4], [-1.8, NY - 1.2, 1.2]], [[-1.7, V + .9, .8], [-.6, V + .2, 1.6]], [[1.7, V + 1, .8], [.7, V + .2, 1.6]]].slice(0, 3 + n), { zeldzaam: 1, zaad: 8, r: .06, n: 7, zig: .1 });
    if (n > 1) for (const q of n > 2 ? [-1.35, -.95, .95] : [-1.2]) { const x = Math.sin(q) * (Rg - .05), z = Math.cos(q) * (Rg - .05) * pl; f.a(afleider(1.05, 1, { pos: [x, V + .05, z], m: sier })); f.licht('wortel', [x, V + 1.28, z + .1], CYAAN, 1.05, .5); }
    const wm = fxMat(0xe8f8ff, 0), wz = [[1.2, 0], [1.75, 2.2], [2.3, 4.1], [2.62, 1.1]].map(([q, h]) => { const x = new THREE.Mesh(new THREE.RingGeometry(q * W / 2.75 - .07, q * W / 2.75 + .07, 40, 1, h, 1.7), wm); x.layers.set(FX); x.position.z = .4; f.hang('as', x); x.position.z = NZ + .35; return x; }); f.regelaar('waas', 0, (w, pose) => { wm.opacity = .75 * w; wz.forEach((x, i) => { x.visible = w > .02; x.rotation.z = (pose.rad?.[2] ?? 0) * (1 - .12 * i); }); });
  } else {
    const m = wiekdoek(1, 4), m2 = wiekdoek(1, 9), g = wiek(2.5, m, { kapot: true, hout: houtD }), g2 = wiek(2.1, m2, { kapot: true, hout: houtD });
    f.bot('hang', 'wortel', [-.5, Y1 + .1, 1.0], { rust: [.05, 0, PI + .28] }); f.hang('hang', g, cilinder(.16, .2, .5, houtD, { rot: [PI / 2, 0, 0], pos: [0, 0, -.2] })); g2.position.set(2.35, -.1, .7); g2.rotation.set(-.35, -.3, .5); f.a(knip(g2, .02));
    for (const [q, t, s] of [[.15, .38, 1.1], [-.62, .72, .8], [.8, .22, .7]]) { const p = [...Array(9)].map((_, i) => { const a = i / 9 * TAU, k = s * .3 * (i % 2 ? 1 : .68 + .2 * r()); return [Math.cos(a) * k, Math.sin(a) * k * 1.25]; }); f.a(op(q, t, groep({}, pers(p, .06, donker, { rand: .01 }), ...[-.12, .1].map(x => plank([x * s * 2, -.35 * s, .03], [x * s * 1.4, .34 * s, .03], .07, .04, houtD))), .07)); }
    for (const [q, h, z] of [[-1.05, 1.5, 3], [.95, 1.9, 5], [.2, .9, 7]]) f.a(bladrank([0, .33, .66, 1].map((u, i) => { const y = .1 + h * u, R2 = R + .08 - .1 * u, a = q + .12 * Math.sin(i * 2.2); return [Math.sin(a) * R2, y, Math.cos(a) * R2 * pl]; }), { zaad: z, n: 16, blad: .22, kleuren: mos, r: .03 }));
    for (const [x, y, z, b] of [[-.9, V + .06, 1.05, .6], [1.1, V + .06, .85, .5], [-1.6, .1, .9, .5], [1.25, .12, 1.3, .6]]) f.a(mosplak(b, b * .7, { pos: [x, y, z] })); f.a(blok(.36, .24, .3, st[1], { pos: [1.5, .12, 1.5], rot: [0, .5, .1] }), blok(.3, .22, .26, st[3], { pos: [-1.9, .11, 1.1], rot: [0, .9, 0] }), graspol(.45, { pos: [-1.55, .05, 1.35] }), graspol(.4, { pos: [.65, .05, 1.65] }), graspol(.4, { pos: [.3, Y1 + .05, .5] }));
    f.a(molensteen(.5, [st[2], st[0]], { pos: [.35, .36, 1.75], rot: [1.15, 0, .15] }));
  }
  // werparm met molensteen
  if (!wrak) {
    const px = R + .38, py = 1.42, pz = .62, AL = [0, 1.75, 1.9, 2.05][n], bh = n > 1 ? leer(0x7a4a2a) : hout;
    f.a(cilinder(.62, .68, .16, st[2], { pos: [px, .06, pz], schaal: [1, 1, .8] }), vloerrand(.62, .14, .04, sier, { mid: () => [px, pz], plat: .8 })); for (const z of [-.3, .3]) f.a(plank([px - .45, .1, pz + z * 1.3], [px, py + .1, pz + z], .14, .12, bh), plank([px + .45, .1, pz + z * 1.3], [px, py + .1, pz + z], .14, .12, bh), cilinder(.15, .15, .1, sier, { rot: [PI / 2, 0, 0], pos: [px, py, pz + z * 1.25] }), bol(.07, sier, { pos: [px, py, pz + z * 1.5] })); f.a(cilinder(.08, .08, .8, ijzerD, { rot: [PI / 2, 0, 0], pos: [px, py, pz] }));
    f.bot('arm', 'wortel', [px, py, pz], { rust: [0, 0, -.72] }); f.hang('arm', plank([-.75, 0, 0], [AL, 0, 0], .2, .2, bh), ring(.13, .04, sier, { pos: [.5, 0, 0], rot: [0, PI / 2, 0] }), ring(.13, .04, sier, { pos: [AL * .75, 0, 0], rot: [0, PI / 2, 0] }), doos(.52, .5, .5, ijzerD, { pos: [-.85, -.22, 0], rond: .06 }), doos(.56, .1, .54, sier, { pos: [-.85, -.06, 0], rond: .03 }), ...[1, -1].map(k => buis([[AL - .12, 0, k * .1], [AL + .02, .06, k * .32], [AL + .12, .28, k * .4]], .05, sier)), doos(.5, .07, .55, sier, { pos: [AL, .1, 0], rond: .03 }));
    f.bot('steen', 'arm', [AL + .02, .42, 0], { rust: [.25, 0, .15] }); f.hang('steen', molensteen([0, .42, .48, .54][n], [stL[1], st[4]]));
    if (n > 1) { f.hang('steen', ring([0, 0, .5, .56][n], .045, sier, { rot: [PI / 2, 0, 0] })); f.licht('steen', [0, .1, .1], CYAAN, 1.5, n > 2 ? .4 : .2); }
    f.punt('mond', [px - .3, py + AL * .95, pz]); f.a(lamp(1.1, { pos: [-R * .62, V - .12, R * .82], m: sier })); f.punt('licht', [0, NY + 2.1, .1]);
  }
  f.a(pollen([[-1.75, .85], [1.0, 1.55], [-.9, 1.5]], .3, mos));
  return f.klaar();
}
export function molenDefs(def) {
  const stap = n => TAU / (n > 1 ? 6 : 4), ROOK = 0;
  const rust = n => q => ({ rad: [0, 0, -stap(n) * q], arm: [0, 0, .015 * golf(q)], vonk: Math.round(q * 8) });
  const slag = n => q => { const w = q < 4 / 9 ? aan(q / .444) * .9 : .9 + 1.6 * uit((q - .444) / .445), rond = n > 1 ? 2.5 : 2.5, d = Math.min(1, q / .889), draaiing = Math.round(rond * TAU / stap(n)) * stap(n) * (d < .5 ? 2 * d * d : 1 - 2 * (1 - d) ** 2);
    const a = sleutels(q, [[0, 0], [.2, -.1, uit], [.45, 1.95, aan], [.58, 2.35, uit], [.889, 0, zacht]]); return { rad: [0, 0, -draaiing], arm: [0, 0, a], steen: { s: q < .4 ? 1 : q < .72 ? .001 : glad(.7, .88, q) }, storm: q > .15 && q < .8 ? Math.round(q * 9) : -1, waas: puls(q, .45, .3, .35), vonk: Math.round(q * 9) % 9 }; };
  return [def('stormmolen', 0, () => bouwMolen(0), { rust: lus(6, 5, q => ({ hang: [.02 * golf(q, .2), 0, .05 * golf(q)] })) }, { cel: 400 }), ...[1, 2, 3].map(n => def('stormmolen', n, () => bouwMolen(n), { rust: lus(8, 6, rust(n)), aanval: eens(9, 12, 4, slag(n)) }, { cel: [0, 416, 432, 448][n], midden: .44 }))];
}
