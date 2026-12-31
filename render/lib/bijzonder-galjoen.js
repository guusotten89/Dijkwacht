/* Bijzondere toren: het galjoen. Boeg naar +X, de spiegel (achterkant) iets naar de kijker gedraaid. Het schip ligt in het water: alles onder y = 0 is weggeknipt. */
import { THREE, TAU, bol, doos, cilinder, kegel, ring, draai, pers, buis, groep, gloed, stof, leer, metaal, glans, lichtgevend, mat, v3 } from './figuur.js';
import { goud, goudD, ijzer, ijzerD, hout, houtL, houtD, donker, tinten, raam, lamp, golfvlag, stam, brons, blok } from './gebouw.js';
import { hoorn } from './bazen-delen.js';
import { bladrank } from './gebouw.js';
import { mosplak, graspol } from './bond-delen.js';
import { Groot, knip, doek, css, zeil, driezeil, rookstoot, schuimrand, plank, stok, langs, willekeur, klem, glad, mix, lus, eens, PI } from './bijzonder-delen.js';
import { sleutels, golf, puls, uit, aan, zacht } from './animatie.js';

const X0 = -3.0, X1 = 2.75, ROOD = 0xb3262c, CREME = 0xf6e7c4;
/* de rompvorm */
const uX = x => (x - X0) / (X1 - X0);
const half = u => 1.0 * (u < .5 ? mix(.74, 1, glad(0, .5, u)) : Math.sqrt(Math.max(0, 1 - ((u - .5) / .5) ** 2.6)));
const boord = u => 1.12 + 1.05 * glad(.36, .3, u) * 1 + .35 * glad(.12, 0, u) + .42 * glad(.72, .78, u) + .28 * glad(.8, 1, u);
function romppunt(u, t, s, uitst = 0) {      // t: 0 onder water, 1 reling
  const H = boord(u), y = -1.2 + (H + 1.2) * t, w = klem((y + 1.2) / 2.2), b = half(u) * (.62 + .42 * Math.sin(Math.min(1, w) * PI * .5) - .1 * glad(1.3, 2.6, y)) + uitst * (u > .98 ? .3 : 1);
  return [X0 + (X1 - X0) * u + .62 * glad(.7, 1, u) * w * w - .32 * glad(.12, 0, u) * glad(.4, 2.6, y), y, s * b];
}
function strook(t0, t1, s, m, o = {}) {      // een gang planken; onderkant iets naar buiten, zodat er een schaduwlijn valt
  const N = 44, pos = [], idx = [], u0 = o.u0 ?? 0, u1 = o.u1 ?? 1, d = o.dik ?? .035;
  for (let i = 0; i <= N; i++) { const u = u0 + (u1 - u0) * i / N; pos.push(...romppunt(u, t0, s, 0), ...romppunt(u, t0, s, d), ...romppunt(u, t1, s, d * .25)); if (i < N) for (const k of [0, 1]) { const a = i * 3 + k; s > 0 ? idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4) : idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const q = g.toNonIndexed(); q.computeVertexNormals();
  g.computeVertexNormals(); const mm = m.clone(); mm.side = THREE.DoubleSide; const x = new THREE.Mesh(g, mm); x.castShadow = x.receiveShadow = true; return x;
}
/** reling of sierlijst langs de romp op hoogte t */
const lijst = (t, s, r, m, u0 = 0, u1 = 1, uitst = .03) => buis([...Array(25)].map((_, i) => romppunt(u0 + (u1 - u0) * i / 24, t, s, uitst)), r, m, { stappen: 70 });
function dekvlak(u0, u1, y, m) {      // dek van planken tussen twee plekken langs het schip
  const g = groep({}), n = 9; for (let k = 0; k < n; k++) { const z0 = -1 + 2 * k / n, z1 = -1 + 2 * (k + 1) / n, p = [], q = []; for (let i = 0; i <= 10; i++) { const u = u0 + (u1 - u0) * i / 10, H = boord(u), t = (y + 1.2) / (H + 1.2), [x, , b] = romppunt(u, Math.min(1, t), 1, -.03); p.push([x, -b * z1]); q.unshift([x, -b * z0]); } g.add(pers([...p, ...q], .06, m[k % m.length], { rand: .012, pos: [0, y, 0], rot: [-PI / 2, 0, 0] })); } return g;
}
function schot(u, y0, y1, m, kant) { const g = groep({}), n = 9, b = romppunt(u, .8, 1)[2] * .97, x = X0 + (X1 - X0) * u; for (let i = 0; i < n; i++) g.add(doos(.08, y1 - y0, 2 * b / n * .95, m[i % m.length], { rond: .015, pos: [x, (y0 + y1) / 2, -b + 2 * b * (i + .5) / n] })); return g; }

/* ---------- zeildoek ---------- */
const naden = (g, b, h, k, n = 5) => { g.strokeStyle = k; g.lineWidth = 2; g.setLineDash([7, 5]); for (let i = 1; i < n; i++) { g.beginPath(); g.moveTo(b * i / n, 0); g.lineTo(b * i / n, h); g.stroke(); } g.setLineDash([]); };
function zeepaardTeken(g, x, y, s, k) {      // embleem: gouden anker in een krans
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = g.fillStyle = k; g.lineCap = g.lineJoin = 'round';
  g.lineWidth = .17; g.beginPath(); g.moveTo(0, -.42); g.lineTo(0, .72); g.moveTo(-.34, -.2); g.lineTo(.34, -.2); g.stroke(); g.beginPath(); g.arc(0, -.6, .15, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(-.62, .2); g.bezierCurveTo(-.55, .62, -.25, .74, 0, .76); g.bezierCurveTo(.25, .74, .55, .62, .62, .2); g.stroke(); for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * .62, .02); g.lineTo(q * .8, .32); g.lineTo(q * .44, .3); g.fill(); }
  g.lineWidth = .1; for (const q of [-1, 1]) { g.beginPath(); g.arc(0, .1, 1.08, q > 0 ? -.9 : PI - .55, q > 0 ? .95 : PI + .9); g.stroke(); } g.restore();
}
const zeilMat = (soort, o = {}) => doek((g, b, h) => {
  const rood = css(ROOD), creme = css(CREME), gd = '#f2bd3a';
  g.fillStyle = soort === 'creme' ? creme : rood; g.fillRect(0, 0, b, h);
  if (soort === 'streep') { g.fillStyle = creme; for (let i = 0; i < 3; i++) g.fillRect(b * (.14 + i * .29), 0, b * .145, h); }
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(60,10,40,.28)'); v.addColorStop(.25, 'rgba(60,10,40,0)'); v.addColorStop(.75, 'rgba(255,220,150,.12)'); v.addColorStop(1, 'rgba(60,10,40,.2)'); g.fillStyle = v; g.fillRect(0, 0, b, h);
  naden(g, b, h, 'rgba(70,20,30,.3)');
  if (o.embleem) { g.fillStyle = soort === 'creme' ? rood : creme; g.beginPath(); g.arc(b / 2, h * .5, b * .3, 0, 7); g.fill(); g.strokeStyle = gd; g.lineWidth = b * .025; g.stroke(); zeepaardTeken(g, b / 2, h * .5, b * .2, soort === 'creme' ? gd : '#d99a1c'); }
  g.strokeStyle = o.goud ? gd : creme; g.lineWidth = b * .05; g.strokeRect(0, 0, b, h);
  if (o.lap) { g.fillStyle = '#d8b98a'; for (const [x, y, w, a] of o.lap) { g.save(); g.translate(x * b, y * h); g.rotate(a); g.fillRect(-w * b / 2, -w * b / 2, w * b, w * b); g.strokeStyle = '#6a4428'; g.lineWidth = 3; g.setLineDash([6, 5]); g.strokeRect(-w * b / 2 + 4, -w * b / 2 + 4, w * b - 8, w * b - 8); g.restore(); } }
  if (o.scheur) { g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; for (const [x, y, rx, ry] of o.scheur) { g.beginPath(); const r = willekeur(Math.round(x * 100) + 3); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, k = i % 2 ? 1 : .55 + .3 * r(); g.lineTo(x * b + Math.cos(a) * rx * b * k, y * h + Math.sin(a) * ry * h * k); } g.fill(); } g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 12; i++) g.lineTo(b * i / 12, h * (i % 2 ? .97 - .2 * ((i * 7) % 5) / 5 : .72 + .14 * ((i * 3) % 4) / 4)); g.lineTo(b, h); g.fill(); }
}, { b: 256, h: 256 });

/* ---------- boegbeeld ---------- */
function zeepaard(s, m, o = {}) {
  const g = groep(o), oogm = lichtgevend(0x8fe8ff, 1); g.scale.setScalar(s);
  g.add(hoorn([[-.75, -.62, 0], [-.38, -.62, 0], [-.05, -.42, 0], [.1, -.05, 0], [.02, .32, 0], [-.02, .6, 0], [.1, .86, 0]], [.08, .15, .21, .24, .18, .14, .13], m, { stappen: 44, ribbels: 12, diepte: .07, zijden: 16 }), bol(.19, m, { pos: [.16, .92, 0], schaal: [1.15, .95, .85] }), hoorn([[.22, .92, 0], [.46, .82, 0], [.66, .72, 0]], [.12, .075, .1], m, { zijden: 12 }));
  for (const [a, L, d] of [[1.75, .36, [.12, 1.05]], [2.2, .4, [-.02, 1.0]], [2.6, .42, [-.14, .84]], [2.9, .4, [-.18, .6]], [3.05, .36, [-.16, .36]]]) g.add(langs(kegel(.08, L, m, { zijden: 6, pos: [d[0] + Math.cos(a) * L * .4, d[1] + Math.sin(a) * L * .4, 0], schaal: [1, 1, .5] }), [Math.cos(a), Math.sin(a), 0]));
  for (const k of [1, -1]) { g.add(bol(.06, oogm, { pos: [.22, .98, k * .15], schaduw: false }), pers([[0, 0], [-.55, .32, -.2, .32], [-.42, .08], [-.5, -.1], [-.3, -.16], [0, -.16]], .06, m, { rand: .015, pos: [-.04, .12, k * .27], rot: [0, k * .35, 0] })); }
  return g;
}
/** kanon: loop langs +Z, het rolpaard eronder; de mond ligt op z = .62 */
function kanon(m, sier, s = 1) { return groep({ schaal: s }, cilinder(.1, .14, .8, m, { rot: [PI / 2, 0, 0], pos: [0, 0, .2], zijden: 16 }), ring(.115, .035, sier, { pos: [0, 0, .58] }), ring(.125, .025, sier, { pos: [0, 0, .2] }), cilinder(.075, .075, .03, donker, { rot: [PI / 2, 0, 0], pos: [0, 0, .615], zijden: 14 })); }

export function bouwGaljoen(n) {
  const f = new Groot(), wrak = n === 0, r = willekeur(12), S = [.95, .84, .9, .94][n], zeilen = [], sier = n === 1 ? brons : n === 0 ? ijzerD : goud;
  const H = wrak ? tinten(0x7d7166, 6, .16) : tinten([0, 0x9a6236, 0xa0632f, 0x8f5128][n], 6, .12), DK = wrak ? tinten(0x8c8172, 4, .12) : tinten(0xd0a265, 4, .08), top = wrak ? tinten(0x6b4a48, 3, .1) : tinten([0, 0x7e2f2c, 0x8a2529, 0x7f1c2a][n], 3, .06), band = wrak ? tinten(0x9c917c, 2, .1) : tinten([0, 0xe2c68e, 0xf0d9a4, 0xf6e4b6][n], 2, .03);
  f.bot('schip', 'wortel', wrak ? [.35, -.5, -.1] : [-.25, .05, -.25], { rust: wrak ? [-.2, .3, .16] : [0, .3, 0] }); f.groei('schip', S); f.bot('d', 'schip');
  const A = (...x) => f.hang('d', ...x);
  // huid: gangen van planken
  const T = 13; for (const s of [1, -1]) for (let i = 1; i < T; i++) { const t0 = i / T, t1 = (i + 1.02) / T, soort = i >= T - 2 ? top[i % 3] : (i === T - 5 || i === T - 6) ? band[i % 2] : H[(i * 5 + (s > 0 ? 0 : 2)) % H.length];
    if (wrak && s > 0 && (i === 6 || i === 7 || i === 8)) { A(strook(t0, t1, s, soort, { u0: 0, u1: [.36, .33, .4][i - 6] }), strook(t0, t1, s, soort, { u0: [.55, .6, .54][i - 6], u1: 1 })); continue; }
    if (wrak && s > 0 && i >= T - 2) { A(strook(t0, t1, s, soort, { u0: 0, u1: .27 }), strook(t0, t1, s, soort, { u0: i === T - 1 ? .5 : .42, u1: i === T - 1 ? .7 : .82 })); continue; }
    A(strook(t0, t1, s, soort)); }
  if (wrak) A(strook(5.6 / T, 10 / T, 1, mat(0x231d28, { ruw: 1 }), { u0: .3, u1: .64, dik: -.09 }));
  for (const s of [1, -1]) { if (!wrak || s < 0) A(lijst(1, s, .06, n > 1 ? goud : wrak ? DK[0] : houtL)); A(lijst((T - 2) / T, s, .042, sier, 0, 1, .05), lijst((T - 4) / T, s, .034, wrak ? H[0] : n > 1 ? goud : houtD, 0, 1, .05), lijst((T - 6) / T, s, .034, wrak ? H[0] : n > 1 ? goud : houtD, 0, 1, .05)); }
  // voorsteven
  const st = [...Array(9)].map((_, i) => { const p = romppunt(1, .25 + .75 * i / 8, 1); return [p[0] + .03, p[1], 0]; }); A(buis(st, .1, wrak ? H[1] : n > 1 ? goudD : houtD), buis([st[8], [st[8][0] + .1, st[8][1] + .2, 0]], .1, wrak ? H[1] : sier));
  // dekken en schotten
  A(dekvlak(.3, .78, .78, DK), dekvlak(.02, .325, 1.78, DK), dekvlak(.755, .985, 1.2, DK), schot(.325, .72, 1.86, H), schot(.757, .72, 1.27, H));
  if (!wrak) { const x = X0 + (X1 - X0) * .325 + .05; A(groep({ pos: [x, .82, -.28], rot: [0, PI / 2, 0] }, pers([[-.17, 0], [.17, 0], [.17, .5], [0, .68, .15, .66], [-.17, .5, -.15, .66]], .05, houtD, { rand: .01 })), raam(.26, .36, { pos: [x, 1.1, .35], rot: [0, PI / 2, 0], lijst: sier })); }
  // spiegel met galerij: naar -X gericht
  const u0 = romppunt(0, 1, 1), sp = groep({ pos: [X0 - .1, 0, 0], rot: [0, -PI / 2, .16] }), bo = boord(0), hb = romppunt(0, .8, 1)[2];
  const rand = k => [[-hb * .8 * k, -.6], [hb * .8 * k, -.6], [hb * 1.04 * k, .8], [hb * .92 * k, bo], [hb * .62 * k, bo + .42 * k, hb * .8, bo + .4], [0, bo + .62 * k, hb * .3, bo + .42], [-hb * .62 * k, bo + .42 * k, -hb * .3, bo + .42], [-hb * .92 * k, bo, -hb * .8, bo + .4], [-hb * 1.04 * k, .8]];
  sp.add(pers(rand(1), .16, n > 1 ? goud : wrak ? H[1] : houtL, { rand: .03, pos: [0, 0, -.02] }), pers(rand(.9), .12, top[0], { rand: .02, pos: [0, .04, .06] }));
  for (const [y, h, nn, bb] of [[.72, .4, 3, .36], [1.5, .5, 3, .4]]) for (let i = 0; i < nn; i++) sp.add(raam(bb, h, { pos: [(i - (nn - 1) / 2) * bb * 1.42, y, .13], lijst: wrak ? DK[1] : sier, uit: wrak, kleur: 0xffd470, dorpel: false, gloed: n > 1 && i === 1 }));
  sp.add(doos(hb * 2.1, .09, .3, sier, { pos: [0, 1.32, .16], rond: .03 }), doos(hb * 1.95, .08, .24, sier, { pos: [0, .56, .13], rond: .03 })); if (n > 1) { for (let i = 0; i < 6; i++) sp.add(draai([[.05, 0], [.03, .08], [.05, .16]], goud, { zijden: 8, pos: [(i - 2.5) * hb * .38, 1.36, .28] })); sp.add(doos(hb * 2.05, .05, .07, goud, { pos: [0, 1.55, .28], rond: .02 })); sp.add(bol(.17, goud, { pos: [0, bo + .22, .12], schaal: [1, 1, .4] }), ...[1, -1].map(k => buis([[k * .2, bo + .2, .12], [k * .45, bo + .24, .12], [k * .6, bo + .08, .12], [k * .48, bo - .02, .12]], .05, goud))); }
  A(sp);
  // lantaarns
  const lant = (x, y, z, s) => { const m = goud, g = groep({ pos: [x, y, z], schaal: s }, stok([0, -.3, 0], [0, 0, 0], .035, m), cilinder(.16, .11, .3, lichtgevend(0xffd868, 1), { zijden: 6, pos: [0, .18, 0], schaduw: false }), kegel(.21, .2, m, { zijden: 6, pos: [0, .43, 0] }), bol(.05, m, { pos: [0, .56, 0] }), cilinder(.17, .1, .06, m, { zijden: 6, pos: [0, .02, 0] }), ...[...Array(6)].map((_, i) => { const a = i * TAU / 6 + PI / 6; return stok([Math.cos(a) * .115, .03, Math.sin(a) * .115], [Math.cos(a) * .165, .33, Math.sin(a) * .165], .016, m); })); A(g); const l = gloed(0xffcf60, 1.7 * s, .6, { kern: .001 }); l.position.set(x, y + .18 * s, z + .1); A(l); };
  if (n) { lant(X0 - .52, bo + .95, 0, 1.15); if (n > 1) for (const z of [.62, -.62]) lant(X0 - .4, bo + .55, z, .8); if (n > 2) { lant(X0 + 1.85, 2.05, .93, .62); lant(X1 - .0, 2.15, .5, .62); } }
  // relingspijlen op het halfdek
  if (n) { const x = X0 + (X1 - X0) * .325; for (let i = 0; i < 6; i++) A(stok([x, 1.8, -.8 + .32 * i], [x, 2.13, -.8 + .32 * i], .028, sier)); A(stok([x, 2.13, -.85], [x, 2.13, .85], .04, houtL)); }
  // geschut
  const poorten = wrak ? [.12, .22, .72] : n === 1 ? [.13, .37, .5, .63] : [.1, .2, .37, .48, .59, .7], tP = 8.02 / T, vuur = [];
  poorten.forEach((u, i) => { const p = romppunt(u, tP, 1, .02), q = romppunt(u + .02, tP, 1, .02), a = Math.atan2(-(q[2] - p[2]), q[0] - p[0]), k = 'poort' + i; f.bot(k, 'd', p, { rust: [0, a, 0] });
    f.hang(k, doos(.4, .38, .07, wrak ? H[2] : sier, { rond: .02 }), doos(.29, .27, .09, mat(0x1c1620, { ruw: 1 }), { rond: .01 })); if (wrak) { if (i === 1) f.hang(k, groep({ pos: [0, .2, .06], rot: [.7, 0, .4] }, doos(.34, .3, .05, H[0], { pos: [0, -.12, .05] }))); return; }
    f.hang(k, groep({ pos: [0, .2, .05], rot: [-1.05, 0, 0] }, doos(.34, .32, .05, top[0], { rond: .015, pos: [0, -.15, .02] }), doos(.24, .22, .03, stof(CREME), { rond: .01, pos: [0, -.15, -.015] }))); f.bot('loop' + i, k); f.hang('loop' + i, kanon(n > 2 ? goudD : n > 1 ? brons : ijzer, sier, 1.12)); vuur.push(k); });
  if (n > 1) (n > 2 ? [.4, .5, .6] : [.42, .58]).forEach((u, i) => { const p = romppunt(u, 1, 1, -.02), k = 'dek' + i; f.bot(k, 'd', [p[0], 1.12, p[2] - .2]); f.bot('loopd' + i, k); f.hang('loopd' + i, kanon(goudD, goud, 1.0), doos(.26, .12, .4, houtD, { rond: .03, pos: [0, -.14, 0] })); vuur.push(k); });
  // boegbeeld en boegspriet
  const bx = romppunt(1, 1, 1); if (!wrak) { A(zeepaard([0, .82, .95, 1.1][n], n === 1 ? brons : goud, { pos: [bx[0] + [0, .3, .36, .42][n], bx[1] - .3, 0], rot: [0, 0, -.12] })); f.punt('boeg', [2.9, 1.2, .3]); }
  const bs0 = [bx[0] - .75, bx[1] - .15, 0], bs1 = [bx[0] + (wrak ? .35 : .85), bx[1] + (wrak ? .3 : 1.3), 0]; A(stok(bs0, bs1, .075, wrak ? H[3] : hout)); if (!wrak) A(ring(.09, .03, sier, { pos: [bs0[0] + 1.2, bs0[1] + .78, 0], rot: [0, PI / 2, .7] }), bol(.07, sier, { pos: bs1 }));
  // masten: naam, x, hoogte, zeilen [y van de ra, breedte, hoogte, soort]
  const mh = [0, 5.8, 6.4, 6.6][n], draaiing = .42, masthout = wrak ? H[4] : leer(0xa87444);
  const mast = (x, h, r0, zl, o = {}) => {
    A(stam([[x, .5, 0], [x - .04, h * .5, 0], [x - .1, h, 0]], [r0, r0 * .85, r0 * .55], masthout, { ribbels: 0, diep: 0, zijden: 14 })); for (const y of [1.6, h * .5, h * .72]) A(ring(r0 * 1.05, .03, sier, { pos: [x - .05, y, 0], rot: [PI / 2, 0, 0] }));
    zl.forEach(([y, b0, b1, hh, m, bl], i) => { const g = groep({ pos: [x + .1, y, .04], rot: [0, draaiing, 0] }); g.add(cilinder(.05, .05, b0 * 1.16, hout, { rot: [0, 0, PI / 2], zijden: 10, pos: [0, .04, 0] }), ...[1, -1].map(k => bol(.065, sier, { pos: [k * b0 * .58, .04, 0] }))); const z = zeil({ boven: b0, onder: b1, h: hh, bol: bl ?? .42, m }); g.add(z); zeilen.push(z); for (const k of [1, -1]) g.add(stok([k * b1 * .48, -hh, .05], [k * b1 * .3, -hh - .35, -.25], .012, stof(0xe8d9b0))); A(g); });
    if (o.nest) { const y = h * .745; A(cilinder(.36, .26, .3, tinten(0x94643a, 2)[0], { pos: [x - .07, y, 0], zijden: 12 }), ring(.36, .04, sier, { pos: [x - .07, y + .15, 0], rot: [PI / 2, 0, 0] }), ring(.27, .035, sier, { pos: [x - .07, y - .15, 0], rot: [PI / 2, 0, 0] })); }
    for (const k of [1, -1]) { const u = uX(x), yb = boord(u); for (const d of [-.32, 0, .32]) A(stok([x + d, yb, k * half(uX(x + d)) * .95], [x - .06, h * .72, k * .06], .016, stof(0x4a3a30))); for (let i = 1; i < 6; i++) { const t = i * .13, z = k * mix(half(u) * .95, .06, t); A(stok([x - .32 * (1 - t), mix(yb, h * .72, t), z], [x + .32 * (1 - t), mix(yb, h * .72, t), z], .012, stof(0x4a3a30))); } }
    if (o.vlag) { const g = golfvlag(f, 'vlag' + o.vlag, 1.15, .42, { kleur: stof(ROOD), rand: stof(0xf5c236), zwaluw: true }); g.position.set(x - .1, h + .15, 0); g.rotation.y = -.3; A(g, stok([x - .1, h - .1, 0], [x - .1, h + .42, 0], .03, sier), bol(.07, goud, { pos: [x - .1, h + .46, 0] })); }
  };
  if (wrak) {
    A(stam([[-.1, .5, 0], [-.16, 1.8, 0], [-.12, 2.6, .02]], [.17, .15, .15], masthout, { ribbels: 3 })); for (const [a, h] of [[0, .4], [1.3, .28], [2.6, .46], [3.9, .22], [5.2, .34]]) A(langs(kegel(.06, h, H[a > 2 ? 3 : 1], { zijden: 5, pos: [-.12 + Math.cos(a) * .08, 2.6 + h * .4, .02 + Math.sin(a) * .08] }), [Math.cos(a) * .2, 1, 0]));
    f.bot('ra', 'd', [-.12, 2.35, .1], { rust: [0, -.1, -.4] }); f.hang('ra', stam([[0, 0, 0], [1.3, .0, .1], [2.7, -.05, .15]], [.13, .11, .07], masthout, { ribbels: 0, diep: 0, zijden: 12 }));
    f.bot('doek', 'ra', [1.55, -.02, .12], { rust: [0, 0, .28] }); const z = zeil({ boven: 2.1, onder: 1.8, h: 1.75, bol: .22, schulp: .05, m: zeilMat('streep', { scheur: [[.3, .35, .13, .16], [.72, .55, .12, .22], [.52, .16, .07, .05]] }) }); f.hang('doek', z); zeilen.push(z); f.g.doek.children[0].rotation.x = .05;
    A(stok([-1.9, 1.6, 0], [-2.05, 3.1, .05], .1, masthout), langs(kegel(.08, .4, H[1], { zijden: 5, pos: [-2.05, 3.2, .05] }), [-.1, 1, .05]));
    for (const [u, y, b] of [[.16, 1.7, .5], [.5, 1.0, .5], [.86, 1.35, .42], [.27, 1.05, .35]]) { const p = romppunt(u, Math.min(1, (y + 1.2) / (boord(u) + 1.2)), 1, .02); A(mosplak(b, .3, { pos: [p[0], p[1], p[2] - .04], rot: [.9, 0, 0], zaad: Math.round(u * 50) })); }
    for (const [u, L] of [[.08, .9], [.3, .7], [.62, .75], [.76, .95]]) { const p = romppunt(u, 1, 1, .06), q = romppunt(u + .05, .8, 1, .1), w = romppunt(u + .02, .8 - .25 * L, 1, .08); A(bladrank([[p[0], p[1] + .05, p[2]], q, w], { zaad: Math.round(u * 90), n: 14, blad: .2, r: .03 })); }
    A(graspol(.5, { pos: [-2.4, 1.8, .3] }), graspol(.4, { pos: [.6, .8, .35] }), graspol(.42, { pos: [2.2, 1.25, .2] })); for (const [u, t] of [[.12, .56], [.2, .5], [.68, .52], [.75, .6], [.82, .5], [.9, .58]]) { const p = romppunt(u, t, 1, .03); A(kegel(.08, .1, stof(0xd9d2c0), { zijden: 7, pos: p, rot: [PI / 2, 0, 0] }), kegel(.055, .08, stof(0xc6bda8), { zijden: 7, pos: [p[0] + .12, p[1] - .08, p[2]], rot: [PI / 2, 0, 0] })); }
  } else {
    const streep = zeilMat('streep', { goud: n > 1, lap: n === 1 ? [[.7, .66, .2, .2]] : null }), rood = zeilMat('rood', { goud: n > 1, embleem: true }), cr = zeilMat('creme', { goud: n > 1, embleem: n > 2 }), rk = zeilMat('rood', { goud: n > 1 });
    if (n === 1) { mast(.55, mh, .16, [[mh * .86, 1.55, 2.0, 1.15, rk, .3], [mh * .62, 2.35, 2.55, 1.65, streep]], { nest: false, vlag: 1 }); mast(-1.75, mh * .72, .12, []); }
    else { mast(1.45, mh * .9, .15, n > 2 ? [[mh * .84, 1.2, 1.6, .95, rk, .28], [mh * .67, 1.8, 2.15, 1.25, cr], [mh * .45, 2.2, 2.3, 1.15, streep, .4]] : [[mh * .8, 1.45, 1.8, 1.1, rk, .3], [mh * .57, 2.0, 2.25, 1.55, streep]], {}); mast(-.15, mh, .18, n > 2 ? [[mh * .92, 1.35, 1.8, 1.0, streep, .3], [mh * .75, 2.1, 2.5, 1.45, rood, .45], [mh * .51, 2.55, 2.6, 1.2, cr, .4]] : [[mh * .88, 1.6, 2.1, 1.2, cr, .32], [mh * .65, 2.4, 2.65, 1.85, rood, .5]], { nest: true, vlag: 1 }); mast(-1.85, mh * .78, .13, [], { vlag: n > 2 ? 2 : 0 }); }
    // bezaan (driehoekig, langs het schip) en fokken
    const k = mh * .78, bz = driezeil([-1.35, k * .95, .12], [-3.1, 2.55, .2], [-1.55, 2.45, .2], n === 1 ? cr : streep, { bol: .3 }); zeilen.push(bz); A(bz, stok([-1.2, k * 1.03, .1], [-3.2, 2.5, .15], .05, hout));
    if (n === 1) A(stok([-1.75, .5, 0], [-1.75, k, 0], .1, masthout)); const ft = n === 1 ? [.62, mh * .8, .05] : [1.5, mh * .82, .05]; for (const [q, m] of [[1, cr], ...(n > 1 ? [[.6, rk]] : [])]) { const z = driezeil([ft[0] + .1, ft[1] * (q === 1 ? 1 : .86), .06], [mix(bs0[0], bs1[0], .55 * q + .1), bs0[1] + .6 * q + .25, .06], [mix(bs0[0], bs1[0], .4 + .6 * q), mix(bs0[1], bs1[1], .4 + .6 * q) + .06, .06], m, { bol: .22 }); zeilen.push(z); A(z); }
    A(stok(bs1, ft, .016, stof(0x4a3a30)));
    // klein goed aan dek
    A(groep({ pos: [-.75, .84, .15] }, doos(.5, .06, .5, houtD, { rond: .01 }), ...[-.12, .05, .2].map(q => doos(.04, .08, .5, hout, { pos: [q, 0, 0] }))));
    for (const [u, k2] of n > 1 ? [[.16, 0], [.24, 0], [.84, 1], [.91, 1]] : []) { const p = romppunt(u, .93, 1, .07); A(groep({ pos: p }, cilinder(.17, .17, .05, goud, { rot: [PI / 2, 0, 0], zijden: 18 }), cilinder(.13, .13, .07, stof(k2 ? CREME : 0x2f5a9a), { rot: [PI / 2, 0, 0], zijden: 18 }), bol(.05, goud, { pos: [0, 0, .04] }))); }
    // anker
    const an = romppunt(.88, .72, 1, .08); A(groep({ pos: an, rot: [0, -.55, 0] }, stok([0, .32, 0], [0, -.22, 0], .035, ijzerD), stok([-.14, .22, 0], [.14, .22, 0], .03, hout), buis([[-.22, -.06, 0], [-.14, -.24, 0], [0, -.28, 0], [.14, -.24, 0], [.22, -.06, 0]], .035, ijzerD), ring(.06, .02, ijzerD, { pos: [0, .38, 0] })));
  }
  f.wortel.updateMatrixWorld(true); knip(f.g.schip, .0);
  // meerpalen
  const paal = (x, z, h, m) => { f.a(knip(groep({ pos: [x, 0, z] }, cilinder(.13, .15, h + .5, m, { pos: [0, h / 2 - .25, 0], zijden: 12 }), cilinder(.14, .14, .03, wrak ? DK[2] : houtL, { pos: [0, h, 0], zijden: 12 }), ring(.145, .03, wrak ? H[0] : stof(0xe8d9b0), { pos: [0, h * .62, 0], rot: [PI / 2, 0, 0] }), ring(.145, .03, wrak ? H[0] : stof(0xe8d9b0), { pos: [0, h * .62 + .06, 0], rot: [PI / 2, .1, 0] })))); };
  paal(-3.25 * S, 1.5, .85, wrak ? H[2] : hout); paal(-2.6 * S, 1.95, .62, wrak ? H[3] : houtD);
  const cir = (x, z) => { const p = []; for (let i = 0; i < 10; i++) p.push([x + .15 * Math.cos(i / 10 * TAU), z + .15 * Math.sin(i / 10 * TAU)]); return p; };
  schuimrand(f, 'sp1', cir(-3.25 * S, 1.5), { breed: .16 }); schuimrand(f, 'sp2', cir(-2.6 * S, 1.95), { breed: .16 });
  // schuim langs de waterlijn
  const wl = []; for (let i = 0; i <= 24; i++) { const u = i / 24, p = romppunt(u, wrak ? .62 : 1.2 / (boord(u) + 1.2), 1); wl.push(p); } const ring2 = [...wl.map(p => [p[0], p[2]]), ...wl.slice(1, -1).reverse().map(p => [p[0], -p[2]])].map(([x, z]) => { const c = Math.cos(.3), s = Math.sin(.3); return [(x * c + z * s) * S + (wrak ? .35 : -.25), (-x * s + z * c) * S + (wrak ? -.1 : -.25)]; });
  schuimrand(f, 'schuim', ring2, { breed: .42 });
  f.regelaar('zeil', 0, (w, pose) => zeilen.forEach((z, i) => z.userData.zet(w + i * .21, pose.wind ?? 1))); f.regelaar('wind', 1, () => {});
  if (!wrak) { vuur.forEach((k, i) => rookstoot(f, 'rook' + i, k, { plek: [0, 0, .75], richting: [.12, .05, 1], lengte: 1.35, maat: .3, n: 6, zaad: i + 2, stijg: .5 })); f.vuur = vuur.length; f.puntIn('mond', 'poort' + Math.floor(poorten.length / 2), [0, 0, .7]); f.punt('licht', [-3.0 * S, 3.4 * S, .8]); f.poorten = poorten.length; }
  return f.klaar();
}
const vlaggen = q => ({ zeil: q, schuim: q, sp1: q, sp2: q + .3 });
export function galjoenDefs(def) {
  const rust = n => q => ({ d: { p: [0, .025 * golf(q), 0], r: [.022 * golf(q, .1), 0, .012 * golf(q, .3)] }, ...vlaggen(q), ...(n ? { vlag1: q } : {}), ...(n > 2 ? { vlag2: q } : {}) });
  const vuurpose = n => (q, f) => { const p = { ...rust(n)(0), vlag1: q, zeil: q, schuim: q }; if (n > 2) p.vlag2 = q; const aantal = f.vuur, ro = q < 4 / 9 ? .05 * zacht(klem(q / .4)) : -.2 * uit(klem((q - .444) / .14)) * (1 - zacht(klem((q - .56) / .33)));
    p.d = { p: [0, .02 + .04 * puls(q, .5, .1, .3), -.12 * puls(q, .5, .06, .35)], r: [ro, 0, 0] }; p.wind = 1 + .35 * puls(q, .55, .12, .3);
    for (let i = 0; i < aantal; i++) { const t = .444 + (i % 3) * .012, k = i < f.poorten ? 'loop' + i : 'loopd' + (i - f.poorten); p[k] = { p: [0, 0, .16 * zacht(klem(q / .36)) * (1 - glad(.8, .88, q)) - .42 * puls(q, t + .05, .05, .3)] }; p['rook' + i] = klem((q - t + .055) / .485); } return p; };
  return [def('galjoen', 0, () => bouwGaljoen(0), { rust: lus(6, 5, rust(0)) }, { cel: 384 }), ...[1, 2, 3].map(n => def('galjoen', n, () => bouwGaljoen(n), { rust: lus(8, 7, rust(n)), aanval: eens(9, 12, 4, vuurpose(n)) }, { cel: [0, 416, 448, 448][n], midden: .515 }))];
}
