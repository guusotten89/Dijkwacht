/* Bijzondere toren: de maanspiegel. Kring van oude stenen met een reusachtige kristallen lens in zilveren armen. */
import { THREE, TAU, bol, doos, cilinder, kegel, ring, draai, pers, buis, groep, gloed, stof, metaal, glans, lichtgevend, mat } from './figuur.js';
import { goud, goudD, zilver, ijzer, ijzerD, donker, tinten, blok, opRond, rondmuur, grond, vloerrand, stam, pollen, bladrank, teken } from './gebouw.js';
import { steen, mosplak, graspol, bloem, vlakmat, rots } from './bond-delen.js';
import { kristal, zweefdeeltjes, hoorn } from './bazen-delen.js';
import { Groot, sierteken, knip, straalring, vonken, plank, stok, langs, willekeur, klem, glad, mix, lus, eens, PI } from './bijzonder-delen.js';
import { sleutels, golf, puls, uit, aan, zacht } from './animatie.js';

const MAAN = 0xa8e4ff, DIEP = 0x2f62d8;
/** geslepen lens in het vlak XY met kleurverloop van binnen naar buiten; geeft { g, m } */
function lens(R, dof, barst) {
  const geo = new THREE.IcosahedronGeometry(1, 3), p = geo.attributes.position, k = [], r = willekeur(8), kern = new THREE.Color(dof ? 0xa9bcc4 : 0xe9fbff), mid = new THREE.Color(dof ? 0x7d95a5 : 0x7fd0ff), rand = new THREE.Color(dof ? 0x52667c : DIEP), c = new THREE.Color();
  for (let i = 0; i < p.count; i += 3) { const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, y = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3, q = Math.min(1, Math.hypot(x + .16, y - .18)) + .1 * (r() - .5); c.copy(kern).lerp(mid, glad(0, .5, q)).lerp(rand, glad(.45, 1, q)); if (r() < .12) c.lerp(kern, .5); for (let j = 0; j < 3; j++) k.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); geo.computeVertexNormals(); const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .14, metalness: .05, envMapIntensity: dof ? .4 : .9, emissive: new THREE.Color(0x3a8cff), emissiveIntensity: dof ? 0 : .28 });
  const x = new THREE.Mesh(geo, m); x.scale.set(R, R, R * .3); x.castShadow = x.receiveShadow = true; const g = groep({}, x), wit = lichtgevend(0xffffff, dof ? .1 : .8);
  if (!dof) g.add(buis([[-R * .72, R * .1, R * .235], [-R * .62, R * .42, R * .215], [-R * .36, R * .66, R * .21]], R * .05, wit, { schaduw: false }), bol(R * .06, wit, { pos: [-R * .1, R * .76, R * .19], schaduw: false }));
  if (barst) { const b = mat(0x20283c, { ruw: 1 }), lijn = (a, d = .028) => { const q = a.map(([u, v]) => [u * R, v * R, R * .31 * Math.sqrt(Math.max(0, 1 - u * u - v * v)) + .01]); for (let i = 0; i < q.length - 1; i++) g.add(stok(q[i], q[i + 1], d * (1 - .5 * i / q.length), b)); }; lijn([[.05, .1], [.2, .34], [.16, .56], [.36, .86]], .04); lijn([[.05, .1], [-.2, .02], [-.44, .16], [-.72, .08], [-.95, .2]], .04); lijn([[.05, .1], [.12, -.22], [-.02, -.45], [.12, -.72], [.05, -.96]], .04); lijn([[.2, .34], [.46, .3], [.72, .42]]); lijn([[.12, -.22], [.4, -.3], [.6, -.2], [.86, -.3]]); lijn([[-.44, .16], [-.52, .42], [-.7, .55]]); lijn([[-.02, -.45], [-.3, -.55], [-.42, -.78]]); }
  return { g, m };
}
/** ring om de lens met maanstanden */
function vatting(R, n) {
  const z = n > 0 ? zilver : metaal(0x7f8894, { ruw: .6 }), s = n > 1 ? goud : n ? zilver : metaal(0x7f8894, { ruw: .6 }), g = groep({}, ring(R * 1.07, R * .1, z, { zijden: 60, schaal: [1, 1, 1.5] }), ring(R * 1.17, R * .035, s, { zijden: 60, pos: [0, 0, R * .08] }), ring(R * .98, R * .03, s, { zijden: 60, pos: [0, 0, R * .14] })), k = n > 1 ? 8 : 4;
  for (let i = 0; i < k; i++) { const a = PI / 2 + i * TAU / k, x = Math.cos(a) * R * 1.09, y = Math.sin(a) * R * 1.09, r = R * (n > 1 ? .135 : .11), h = i / k, d = groep({ pos: [x, y, R * .13] }, cilinder(r * 1.2, r * 1.2, .12, s, { rot: [PI / 2, 0, 0], zijden: 20 }), cilinder(r, r, .15, mat(0x233463, { ruw: .5 }), { rot: [PI / 2, 0, 0], zijden: 20 })); if (n && h !== .5) d.add(pers([[0, r * .82], [0, -r * .82, r * 1.12, 0], [0, r * .82, r * 1.12 * (2 * Math.abs(h - .5) > .5 ? -(4 * Math.abs(h - .5) - 2) : 2 - 4 * Math.abs(h - .5)) * .98, 0]], .05, lichtgevend(0xf4fbff, .85), { rand: .005, pos: [0, 0, .08], rot: [0, 0, h > .5 ? PI : 0], schaduw: false })); g.add(d); }
  return g;
}
export function bouwMaan(n) {
  const f = new Groot(), wrak = n === 0, r = willekeur(4), st = [0x8d94a6, 0x7c8399, 0x9aa1b2].map(k => vlakmat(wrak ? new THREE.Color(k).lerp(new THREE.Color(0x7a7f6c), .5).getHex() : k)), teg = wrak ? tinten(0x7e8379, 5, .1) : tinten(0x8c93b4, 5, .08), tegL = wrak ? tinten(0x93978a, 4, .08) : tinten(0xc3c8de, 5, .05), sier = [ijzerD, zilver, goudD, goud][n], mos = tinten(0x5b8f3c, 4, .16), RL = [1.35, 1.35, 1.55, 1.78][n], RX = [2.45, 2.35, 2.5, 2.62][n], P = .8;
  // plateau in treden
  f.a(grond(RX + .42, { plat: P, kleuren: teg, zaad: 3, n: 25 }), rondmuur({ y: .04, h: .26, R0: 1.72, R1: 1.68, rij: .26, plat: P, kleuren: teg, zaad: 5 }), cilinder(1.7, 1.7, .06, tegL[1], { pos: [0, .3, 0], schaal: [1, 1, P], zijden: 44 }), rondmuur({ y: .32, h: .26, R0: 1.16, R1: 1.12, rij: .26, plat: P, kleuren: tegL, zaad: 6 }), cilinder(1.14, 1.14, .06, tegL[2], { pos: [0, .58, 0], schaal: [1, 1, P], zijden: 40 }));
  if (n > 1) f.a(vloerrand(1.72, .32, .045, sier, { plat: P }), vloerrand(1.15, .6, .04, sier, { plat: P })); if (n) for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; f.a(opRond(sierteken(i, .13, { kleur: MAAN, licht: .2 }), a, 1.74, .19, { plat: P })); }
  // staande stenen
  const RM = [], hs = [1.3, 2.35, 3.1, 3.2, 3.3, 2.15, 1.2], as = [-1.0, -1.55, -2.05, PI, 2.05, 1.55, 1.0];
  as.forEach((a, i) => {
    const h = hs[i] * [.8, .84, .95, 1.06][n], b = .62 + .12 * (i % 2), x = Math.sin(a) * RX, z = Math.cos(a) * RX * P, m = st[i % 3], voor = Math.abs(a) < 2 ? 0 : 1;
    if (wrak && (i === 1 || i === 4)) { if (i === 4) { f.a(knip(groep({ pos: [x - .5, .1, z + .1], rot: [.2, .4, -1.2] }, steen(b, h * .72, .42, m, { zaad: i + 2 })), .03)); f.a(mosplak(.7, .4, { pos: [x + .7, .55, z + .1] })); return; } f.a(steen(b, h * .4, .44, m, { zaad: i + 2, scheef: .5 }), 0); f.g.wortel.children.at(-1).position.set(x, 0, z); f.a(rots(.28, m, { zaad: 3, pos: [x - .1, .2, z + .5] })); return; }
    const g = groep({ pos: [x, -.05, z], rot: [wrak ? .06 * (i - 3) : 0, -a * .18 + (a > PI ? 0 : 0), (wrak ? [.16, 0, -.12, .1, 0, -.2, .12][i] : .02 * (3 - i))] }, steen(b, h, .44, m, { zaad: i + 2, taps: .72, scheef: i % 2 ? .22 : -.18 })); f.a(knip(g, .0));
    if (n || i === 3 || i === 5) { const s = sierteken(i + 1, .2 + .02 * n, { kleur: wrak ? 0x6fa8b8 : MAAN, sterkte: wrak ? .3 : 1, licht: wrak ? 0 : .35 }); s.position.set(0, h * .64, .23); g.add(s); s.traverse(q => { if (q.material?.uniforms) RM.push(q); }); }
    if (n > 1 && voor) { g.add(ring(.34, .04, sier, { pos: [0, h * .4, 0], rot: [PI / 2, 0, 0], schaal: [1.02, .72, 1] })); } if (n > 2 && !voor) { g.add(kristal(.13, .5, vlakmat(0x8fdcff, { gloei: .45, ruw: .2 }), { pos: [0, h * .93, 0] })); const l = gloed(MAAN, 1.1, .5, { kern: .001 }); l.position.set(0, h + .25, .1); g.add(l); }
    if (wrak || n === 1 && i % 2) g.add(mosplak(b * .9, .4, { pos: [0, h * .94, 0], zaad: i }), mosplak(b * .6, .24, { pos: [.1, h * .3, .2], rot: [1.3, 0, 0], zaad: i + 4 }));
  });
  if (wrak) {
    // gevallen lens tegen de sokkel
    const L = lens(RL, true, true), v = vatting(RL, 0); f.bot('lens', 'wortel', [.55, 1.18, 1.02], { rust: [-.42, -.22, -.35] }); f.hang('lens', L.g, v, mosplak(.8, .3, { pos: [.5, RL * 1.05, .02], rot: [0, 0, -.4] }), mosplak(.6, .3, { pos: [-.9, RL * .82, .05], rot: [0, 0, .7], zaad: 5 }), bladrank([[-1.4, -.2, .1], [-1.1, .3, .42], [-.6, .2, .5], [-.3, -.5, .5], [.2, -.9, .4]], { n: 14, blad: .2, r: .03, kleuren: mos })); knip(f.g.lens, .04);
    f.hang('lens', groep({ pos: [.3, .2, .42] })); f.licht('lens', [.05, .1, .5], MAAN, 1, 0); const gl = gloed(MAAN, 2.0, .25, { kern: .001 }); gl.position.set(.07, .13, .62); f.hang('lens', gl); f.regelaar('flauw', 0, w => { gl.material.uniforms.sterkte.value = .5 * w; gl.visible = w > .02; });
    const arm = metaal(0x808a98, { ruw: .6 }); f.a(hoorn([[-.9, .5, -.1], [-1.5, 1.0, 0], [-1.75, 1.8, .05], [-1.6, 2.5, .1]], [.2, .17, .14, .11], arm, { zijden: 14 }), langs(kegel(.1, .2, arm, { zijden: 5, pos: [-1.57, 2.6, .1] }), [.1, 1, 0]), hoorn([[1.0, .5, -.2], [1.5, .75, -.1], [1.8, 1.15, 0]], [.2, .17, .14], arm, { zijden: 14 }), knip(hoorn([[-2.2, .1, 1.3], [-1.5, .3, 1.75], [-.7, .22, 1.9], [-.35, .02, 1.85]], [.12, .15, .16, .17], arm, { zijden: 14 }), .02), bladrank([[-1.0, .5, .1], [-1.62, 1.1, .2], [-1.85, 1.7, .12], [-1.6, 2.2, .25]], { n: 12, blad: .2, r: .03, kleuren: mos }));
    for (const [x, z, b] of [[-1.2, .95, .7], [1.7, .9, .6], [-.2, 1.7, .5], [-2.3, .4, .5]]) f.a(mosplak(b, b * .7, { pos: [x, x === -1.2 ? .3 : .08, z] })); for (const [x, z, h] of [[-1.9, 1.0, .5], [2.2, 1.1, .55], [1.35, 1.6, .4], [-2.7, 0, .5], [-.9, 1.75, .42]]) f.a(graspol(h, { pos: [x, .05, z] })); f.a(bloem(.1, { kleur: 0xffffff, pos: [2.0, .05, 1.35] }), bloem(.09, { kleur: 0xcfd8ff, pos: [-2.05, .05, 1.3] })); for (const [x, z, h] of [[-.55, 1.95, .3], [1.9, 1.55, .24], [.1, 2.05, .2]]) f.a(kristal(.08, h, vlakmat(0x7fa8c0, { ruw: .3 }), { pos: [x, .05, z], rot: [.5, 0, x > 0 ? -.7 : .8] }));
    f.punt('licht', [.6, 1.3, 1.3]); return f.klaar();
  }
  // zilveren armen
  const LY = [0, 2.75, 3.25, 3.75][n], AR = RL * 1.3, voet = .58; for (const s of [1, -1]) {
    f.a(hoorn([[s * .35, voet - .05, 0], [s * .95, voet + .28, 0], [s * AR * .98, LY - RL * .85, 0], [s * AR * 1.04, LY, 0]], [.26, .24, .17, .14], zilver, { zijden: 16, stappen: 40, ribbels: n > 1 ? 7 : 0, diepte: .06 }), cilinder(.2, .2, .3, sier, { rot: [0, 0, PI / 2], pos: [s * AR * 1.0, LY, 0], zijden: 18 }), bol(.17, n > 1 ? lichtgevend(MAAN, 1) : sier, { pos: [s * (AR * 1.0 + .22), LY, 0], schaduw: false }));
    if (n > 1) { f.a(hoorn([[s * AR * 1.04, LY + .1, 0], [s * AR * 1.12, LY + RL * .5, 0], [s * AR * .92, LY + RL * 1.02, 0], [s * AR * .66, LY + RL * 1.22, 0]], [.12, .1, .07, .015], n > 2 ? goud : zilver, { zijden: 12, stappen: 30 })); f.licht('wortel', [s * (AR + .22), LY, .1], MAAN, .9, .5); }
    if (n > 2) f.a(hoorn([[s * AR * .8, LY - RL * .95, 0], [s * AR * 1.3, LY - RL * .8, .05], [s * AR * 1.42, LY - RL * .3, .05]], [.11, .08, .015], goud, { zijden: 10 }));
  }
  f.a(draai([[.62, 0], [.42, .12], [.3, .3], [.4, .48], [.2, .6]], zilver, { pos: [0, voet, 0], zijden: 24 }), ring(.42, .05, sier, { pos: [0, voet + .46, 0], rot: [PI / 2, 0, 0] })); if (n > 1) f.a(bol(.22, lichtgevend(MAAN, .9), { pos: [0, voet + .72, 0], schaduw: false }));
  // lens
  f.bot('lens', 'wortel', [0, LY, 0], { rust: [-.14, 0, 0] }); const L = lens(RL, false); f.hang('lens', L.g, vatting(RL, n)); if (n === 1) { const b = goud; const q = [[.3, .95], [.18, .55], [.3, .25], [.12, -.1]].map(([u, v]) => [u * RL, v * RL, RL * .31 * Math.sqrt(1 - u * u - v * v) + .01]); for (let i = 0; i < 3; i++) f.hang('lens', stok(q[i], q[i + 1], .03, b)); }
  if (n > 1) f.hang('lens', groep({ pos: [0, RL * 1.42, 0] }, teken.maan(RL * .24, n > 2 ? goud : zilver)));
  if (n > 2) { f.bot('baan', 'lens'); f.hang('baan', ring(RL * 1.36, .045, goud, { zijden: 70 }), ...[0, 1, 2, 3, 4].map(i => { const a = i * TAU / 5; return bol(i ? .12 : .2, i ? lichtgevend(0xffe9a8, .9) : lichtgevend(0xf2fbff, 1), { pos: [Math.cos(a) * RL * 1.36, Math.sin(a) * RL * 1.36, 0], schaduw: false }); })); }
  const hal = gloed(0x6fc0ff, RL * 4.2, .42, { kern: .001 }); hal.position.set(0, 0, -.6); f.hang('lens', hal); const fl = gloed(0xbfeeff, RL * 3, 0, { kern: .5, stralen: 8 }); fl.position.set(0, 0, RL * .5); f.hang('lens', fl); const vol = gloed(0xc8f2ff, RL * 2.5, 0, { kern: .7 }); vol.position.set(0, 0, RL * .45); f.hang('lens', vol);
  f.regelaar('vlam', 0, w => { L.m.emissiveIntensity = .28 + 1.0 * w; hal.material.uniforms.sterkte.value = Math.min(1, .42 + .5 * w); hal.scale.setScalar(RL * (4.2 + .7 * w)); fl.visible = vol.visible = w > .03; fl.scale.setScalar(RL * (2.2 + 2.6 * w)); fl.material.uniforms.sterkte.value = klem(w); vol.material.uniforms.sterkte.value = klem(w * .5); });
  f.regelaar('gloor', 0, w => RM.forEach((g, i) => { g.material.uniforms.sterkte.value = .3 + .2 * w * Math.sin(i * 1.7) + .3 * Math.max(0, w); }));
  straalring(f, 'straal', 'lens', { plek: [0, 0, RL * .4], richting: [0, 0, 1], kleur: 0x7fd8ff, van: RL * 1.0, tot: RL * .4, lengte: 2.6, dik: .07, n: 4 });
  // zwevende kristallen
  const zk = [0, 0, 4, 6][n]; for (let i = 0; i < zk; i++) { const b = 'zk' + i, m = vlakmat(i % 2 ? 0x8fe0ff : 0xb9a8ff, { ruw: .18, gloei: .5 }), s = .8 + .35 * (i % 3) / 2; f.bot(b, 'wortel', [0, 0, 0]); f.hang(b, groep({ rot: [0, .4, .14] }, langs(kegel(.13 * s, .34 * s, m, { pos: [0, .17 * s, 0], zijden: 6 }), [0, 1, 0]), langs(kegel(.13 * s, .26 * s, m, { pos: [0, -.13 * s, 0], zijden: 6 }), [0, -1, 0]))); f.licht(b, [0, 0, .06], i % 2 ? 0x8fe0ff : 0xb9a8ff, .9, .5); }
  f.regelaar('zweef', 0, w => { for (let i = 0; i < zk; i++) { const a = (i + w) / zk * TAU; f.g['zk' + i].position.set(Math.cos(a) * (RL * 1.25 + .65), LY - .9 + .5 * Math.sin(a * 2 + i * 0) * .6 + (i % 2 ? 0 : 0), Math.sin(a) * 1.35); } });
  zweefdeeltjes(f, 'stof', 5 + 3 * n, { kleuren: [0xbfeaff, 0xffffff, 0xcabfff], doos: [[-2.2, .6, -.8], [2.2, 2.6, 1.6]], stijg: 1.1, maat: .26, sterkte: .85 });
  if (n > 1) vonken(f, 'boog', 'wortel', [-1, 1].map(s => [[s * (AR + .22), LY, .1], [s * RX * .98, hs[1] * .9, .1]]), { zeldzaam: 1, kleur: 0xbfeaff, n: 6, zig: .1 }); else f.regelaar('boog', -1, () => {});
  f.a(pollen([[-2.2, 1.35], [2.05, 1.5], [.2, 2.25]], .3, tinten(0x5f9f4a, 4, .16))); f.punt('mond', [0, LY, RL * .4]); f.punt('licht', [0, LY, .2]); return f.klaar();
}
export function maanDefs(def) {
  const rust = n => q => ({ lens: [.03 * golf(q, .25), .09 * golf(q), 0], ...(n > 2 ? { baan: [0, 0, q * TAU / 5] } : {}), zweef: q, stof: q, gloor: .5 + .5 * golf(q), vlam: .05 + .05 * golf(q) });
  const slag = n => q => { const a = sleutels(q, [[0, [0, 0, 0]], [.3, [.0, -.55, 0], zacht], [.44, [.12, TAU + .5, 0], aan], [.62, [.12, TAU + .42, 0], uit], [.889, [0, TAU, 0], zacht]]), v = Math.max(.45 * glad(.05, .4, q) * (q < .444 ? 1 : 0), q < .444 ? 0 : 1.15 * (1 - glad(.5, .86, q))); return { ...rust(n)(q * .999), lens: a, vlam: v, straal: klem((q - .42) / .42), stofKracht: 1, gloor: 1 * puls(q, .45, .35, .4), boog: q > .2 && q < .7 ? Math.round(q * 9) : -1, ...(n > 2 ? { baan: [0, 0, q / .889 * TAU / 5 * 3] } : {}) }; };
  return [def('maanspiegel', 0, () => bouwMaan(0), { rust: lus(6, 4, q => ({ flauw: .5 + .5 * golf(q) })) }, { cel: 368 }), ...[1, 2, 3].map(n => def('maanspiegel', n, () => bouwMaan(n), { rust: lus(8, 6, rust(n)), aanval: eens(9, 12, 4, slag(n)) }, { cel: [0, 368, 400, 432][n] }))];
}
