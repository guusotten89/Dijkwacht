/* Dijkwacht renderpijplijn: bouwstenen voor de tweede groep vijanden.
   rafelrok (gerafelde rok of mantel), kroon, vlam, schedel, spin (acht poten), zwijn (rijdier), en het ijle spul voor spoken:
   doorzichtig materiaal op de effectlaag met eigen lampen (effectlicht) en een zachte randlijn in plaats van de gewone omlijning. */
import { THREE, Figuur, FX, DRAAI, TAU, bol, capsule, doos, cilinder, kegel, ring, draai, pers, groep, gloed, slang, kettingbotten, stof, leer, metaal, lichtgevend, mat } from './figuur.js';
import { stap, golf, sleutels, klem, uit, aan, zacht } from './animatie.js';
import { rol, tril } from './wezen.js';

const PI = Math.PI;
export const IVOOR = 0xefe8d4, BEEN = 0xd9cfb4, INKT = 0x1b2440;
function maas(geo, m, o = {}) {
  const x = new THREE.Mesh(geo, m); x.castShadow = o.schaduw !== false; x.receiveShadow = true;
  if (o.pos) x.position.set(...o.pos); if (o.rot) x.rotation.set(...o.rot);
  if (o.schaal != null) Array.isArray(o.schaal) ? x.scale.set(...o.schaal) : x.scale.setScalar(o.schaal);
  return x;
}

/* ---------- kleding en sieraden ---------- */
/** rafelrok(profiel, m, { tanden, diep, start, boog, zijden }): draaivorm rond Y met een gerafelde onderrand (rok, mantel, kraag).
    profiel = [[straal, hoogte], ...] van onder naar boven. De onderrand krijgt `tanden` punten die `diep` omlaag steken. Gebruik een dubbelzijdig materiaal. */
export function rafelrok(profiel, m, o = {}) {
  const lijn = new THREE.SplineCurve(profiel.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(o.stappen ?? 10), n = lijn.length;
  const Z = o.zijden ?? 54, start = o.start ?? 0, boog = o.boog ?? TAU, tanden = o.tanden ?? 9, diep = o.diep ?? .08, pos = [], idx = [], uv = [];
  for (let j = 0; j <= Z; j++) {
    const u = j / Z, a = start + boog * u, punt = 1 - Math.abs(((u * tanden) % 1) - .5) * 2, lang = .6 + .4 * Math.sin(u * tanden * 2.4 + 1);
    for (let i = 0; i < n; i++) {
      const zak = i === 0 ? -diep * punt * lang : i === 1 ? -diep * punt * lang * .3 : 0, r = lijn[i].x * (i === 0 ? 1 + .04 * punt : 1);
      pos.push(Math.sin(a) * r, lijn[i].y + zak, Math.cos(a) * r); uv.push(u * 2, i / (n - 1));
    }
  }
  for (let j = 0; j < Z; j++) for (let i = 0; i < n - 1; i++) { const p = j * n + i, q = p + n; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  return maas(geo, m, o);
}
/** kroon({ straal, punten, hoog, goud, steen, bol }): band met punten en stenen rond de Y-as, onderkant op y = 0. */
export function kroon(o = {}) {
  const R = o.straal ?? .3, n = o.punten ?? 6, h = o.hoog ?? .2, goud = o.goud ?? metaal(0xf5c838), dik = o.dik ?? R * .13, g = groep({});
  g.add(ring(R, dik, goud, { pos: [0, dik, 0], rot: [PI / 2, 0, 0] }), ring(R * .98, dik * .7, goud, { pos: [0, dik * 2.3, 0], rot: [PI / 2, 0, 0] }));
  for (let i = 0; i < n; i++) {
    const a = (i + (o.draai ?? 0)) * TAU / n, x = Math.sin(a) * R, z = Math.cos(a) * R, lang = h * (i % 2 ? .72 : 1);
    const punt = kegel(R * .2, lang, o.punt ?? goud, { pos: [x * 1.02, dik * 2 + lang / 2, z * 1.02], zijden: 8 }); punt.rotation.set(z * .28 / R, 0, -x * .28 / R); g.add(punt);
    if (o.bol !== false) g.add(bol(R * .09, goud, { pos: [x * 1.08, dik * 2 + lang * .98, z * 1.08] }));
    if (o.steen != null) { const b = (i + .5 + (o.draai ?? 0)) * TAU / n; g.add(bol(R * .11, lichtgevend(o.steen, .7), { pos: [Math.sin(b) * R * 1.06, dik * 1.5, Math.cos(b) * R * 1.06], schaduw: false })); }
  }
  return g;
}
/** vlam(fig, naam, { kleur, kern, punt, maat, gloed }): een vlam langs +Y die flakkert. In de pose: naam: fase (0..1 is een keer rond),
    naam + 'maat': grootte (standaard 1). Geeft de groep terug om aan een gewricht te hangen. */
export function vlam(fig, naam, o = {}) {
  const s = o.maat ?? 1, kern = new THREE.Color(o.kern ?? 0xfff3b0), midden = new THREE.Color(o.kleur ?? 0xff9a2a), punt = new THREE.Color(o.punt ?? 0xd9481c);
  const tong = (schaal, fase) => {
    const prof = [[.001, 0], [.085, .03], [.15, .13], [.135, .27], [.07, .42], [.001, .56]].map(p => new THREE.Vector2(p[0] * s * schaal, p[1] * s * schaal));
    const geo = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(16).map(p => new THREE.Vector2(Math.max(.0005, p.x), p.y)), 14), y = geo.attributes.position, kl = [], top = .56 * s * schaal;
    for (let i = 0; i < y.count; i++) { const t = y.getY(i) / top, c = t < .45 ? kern.clone().lerp(midden, t / .45) : midden.clone().lerp(punt, (t - .45) / .55); kl.push(c.r, c.g, c.b); }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(kl, 3));
    const m = maas(geo, new THREE.MeshBasicMaterial({ vertexColors: true }), { schaduw: false }); m.receiveShadow = false; m.userData.fase = fase; return m;
  };
  const tongen = [tong(1, 0), tong(.62, .37), tong(.5, .7)]; tongen[1].position.set(-.07 * s, 0, .05 * s); tongen[2].position.set(.08 * s, 0, -.03 * s);
  const halo = o.gloed === false ? null : gloed(o.kleur ?? 0xff9a2a, 1.3 * s * (o.gloed ?? 1), .42, { kern: .12 }); if (halo) halo.position.set(0, .22 * s, 0);
  const g = groep({}, tongen, halo);
  fig.regelaar(naam + 'maat', 1, () => {});
  fig.regelaar(naam, 0, (w, pose) => {
    const m = pose[naam + 'maat'] ?? 1; g.scale.setScalar(Math.max(.001, m)); g.visible = m > .02;
    for (const t of tongen) { const a = TAU * (w + t.userData.fase); t.scale.set(1 + .1 * Math.sin(2 * a), 1 + .2 * Math.sin(a + 1), 1 + .1 * Math.cos(2 * a)); t.rotation.set(.14 * Math.sin(a + 2), 0, .2 * Math.sin(a)); }
    if (halo) halo.material.uniforms.sterkte.value = .36 + .1 * Math.sin(TAU * w * 2);
  });
  return g;
}
/** schedel({ r, been, oog, gloei, tanden }): doodskop die naar +Z kijkt, middelpunt in de oorsprong. Geeft { kop, kaak } terug; kaak is een losse groep
    (scharnierpunt in zijn oorsprong) die je aan een eigen bot kunt hangen op [0, -r * .62, r * .12]. */
export function schedel(o = {}) {
  const r = o.r ?? .36, been = o.been ?? mat(IVOOR, { ruw: .78 }), inkt = mat(o.hol ?? 0x241f33, { ruw: 1 }), wit = mat(0xfffaf0, { ruw: .6 });
  const kop = groep({},
    bol(r, been, { schaal: [1, .95, 1.05] }),
    doos(r * 1.2, r * .6, r * .95, been, { rond: r * .22, pos: [0, -r * .6, r * .33] }),
    doos(r * 1.5, r * .16, r * .5, been, { rond: r * .07, pos: [0, -r * .2, r * .62] }),                      // jukbeenderen
    doos(r * .86, r * .17, r * .1, inkt, { rond: r * .03, pos: [0, -r * .86, r * .79], schaduw: false }));
  for (const s of [1, -1]) {
    kop.add(bol(r * .29, inkt, { pos: [s * r * .41, -r * .02, r * .9], schaal: [1, 1.12, .45], schaduw: false }));
    if (o.oog != null) kop.add(bol(r * .15, lichtgevend(o.oog, o.gloei ?? 1.5), { pos: [s * r * .4, -r * .03, r * .99], schaduw: false }));
  }
  kop.add(kegel(r * .11, r * .2, inkt, { pos: [0, -r * .4, r * 1.02], schaal: [1, 1, .45], zijden: 3, schaduw: false }));
  for (let i = 0; i < 4; i++) kop.add(doos(r * .15, r * .19, r * .1, wit, { rond: r * .03, pos: [(i - 1.5) * r * .205, -r * .85, r * .83], schaduw: false }));
  const kaak = groep({}, doos(r * 1.02, r * .27, r * .86, been, { rond: r * .1, pos: [0, -r * .44, r * .3] }), doos(r * .26, r * .3, r * .3, been, { rond: r * .08, pos: [0, -r * .5, r * .72] }));
  for (let i = 0; i < 3; i++) kaak.add(doos(r * .15, r * .15, r * .1, wit, { rond: r * .03, pos: [(i - 1) * r * .21, -r * .3, r * .74], schaduw: false }));
  return { kop, kaak };
}
/** botstuk(lengte, r, m): een bot langs -Y vanaf de oorsprong, met een knokkel aan de bovenkant. */
export function botstuk(lengte, r, m, knok = 1.55) {
  return groep({}, capsule(r, Math.max(.01, lengte - r), m, { pos: [0, -lengte / 2, 0] }), bol(r * knok, m, { schaal: [1, .85, 1] }));
}

/* ---------- ijl spul: doorzichtig, op de effectlaag ---------- */
/** ijl(kleur, { dekking, gloei, gloeikleur, dubbel, verloop }): doorzichtig belicht materiaal. verloop = gebruik de dekking per hoekpunt (kleurattribuut met vier getallen). */
export function ijl(kleur, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: kleur, roughness: o.ruw ?? .65, metalness: 0, envMapIntensity: .25, transparent: true, opacity: o.dekking ?? .82, depthWrite: false,
    side: o.dubbel ? THREE.DoubleSide : THREE.FrontSide, vertexColors: !!o.verloop });
  if (o.gloei) { m.emissive = new THREE.Color(o.gloeikleur ?? kleur); m.emissiveIntensity = o.gloei; }
  return m;
}
/** opFx(maas, volgorde): zet een onderdeel op de effectlaag (geen omlijning, geen schaduw); volgorde bepaalt wat over wat heen getekend wordt. */
export function opFx(m, volgorde = 0) { m.traverse(x => { x.layers.set(FX); x.castShadow = false; x.receiveShadow = false; x.renderOrder = volgorde; }); return m; }
/** effectlicht(fig): de lampen van het toneel nog een keer, maar dan voor de effectlaag (daar schijnen de gewone lampen niet). Een keer per figuur. */
export function effectlicht(fig, sterkte = 1) {
  const d = -DRAAI * PI / 180, lok = p => [p[0] * Math.cos(d) + p[2] * Math.sin(d), p[1], -p[0] * Math.sin(d) + p[2] * Math.cos(d)];
  for (const [kleur, kracht, plek] of [[0xfff0d8, 2.55, [-4.2, 7, 5.2]], [0x9db8ff, .75, [6, 2.5, 4]], [0xd6e4ff, 1.9, [4.5, 5, -6]]]) {
    const l = new THREE.DirectionalLight(kleur, kracht * sterkte); l.position.set(...lok(plek)); l.layers.set(FX); fig.wortel.add(l);
  }
  const lucht = new THREE.HemisphereLight(0xeef3ff, 0x4a5a86, .95 * sterkte); lucht.layers.set(FX); fig.wortel.add(lucht);
}
/** randlijn(maas, { kleur, dikte, dekking, volgorde }): een zachte lijn om een ijl onderdeel (omgekeerde huls), als vervanger van de omlijning.
    Heeft de vorm een attribuut 'dek' (dekking per hoekpunt), dan vervaagt de lijn mee. */
export function randlijn(bron, o = {}) {
  const metDek = !!bron.geometry.attributes.dek;
  const m = new THREE.ShaderMaterial({
    uniforms: { kleur: { value: new THREE.Color(o.kleur ?? 0x6f8aa8) }, dikte: { value: o.dikte ?? .035 }, dekking: { value: o.dekking ?? .9 } },
    vertexShader: (metDek ? 'attribute float dek;' : '') + 'uniform float dikte; varying float al; void main(){ al = ' + (metDek ? 'dek' : '1.') + '; gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normalize(normal) * dikte, 1.); }',
    fragmentShader: 'uniform vec3 kleur; uniform float dekking; varying float al; void main(){ float a = dekking * al; gl_FragColor = vec4(kleur * a, a); }',
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor
  });
  const huls = new THREE.Mesh(bron.geometry, m); huls.frustumCulled = false; huls.position.copy(bron.position); huls.quaternion.copy(bron.quaternion); huls.scale.copy(bron.scale);
  opFx(huls, o.volgorde ?? 0); bron.parent.add(huls); return huls;
}
/** spooklijf(fig, bot, { profiel, kleur, tanden, ... }): het lijf van een spook: een koepel die uitloopt in een golvende, gerafelde sluier die naar onderen vervaagt.
    Het middelpunt van het hoofd ligt in de oorsprong van het bot. Regelaar 'deining' (fase 0..1) laat de zoom golven, 'sleep' (0..1) trekt hem naar achteren. */
export function spooklijf(fig, bot, o = {}) {
  const prof = (o.profiel ?? [[.001, .42], [.2, .39], [.34, .27], [.4, .1], [.405, -.06], [.37, -.24], [.4, -.42], [.47, -.62], [.53, -.86], [.6, -1.1], [.7, -1.36]]).map(p => new THREE.Vector2(p[0], p[1]));
  const N = o.stappen ?? 30, M = o.zijden ?? 40, lijn = new THREE.SplineCurve(prof).getPoints(N), tanden = o.tanden ?? 7, golven = o.golven ?? 3;
  const pos = new Float32Array((N + 1) * (M + 1) * 3), kl = new Float32Array((N + 1) * (M + 1) * 4), dek = new Float32Array((N + 1) * (M + 1)), idx = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    const v = i / N, k = i * (M + 1) + j, a = Math.max(0, 1 - zacht(Math.max(0, (v - (o.vervaag ?? .5)) / (1 - (o.vervaag ?? .5)))) * (o.vervaagTot ?? .9));
    kl.set([1 - .12 * v, 1 - .06 * v, 1, a], k * 4); dek[k] = a;
    if (i < N && j < M) { const p = k, q = k + 1, r = k + M + 1; idx.push(p, r, q, q, r, r + 1); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(kl, 4)); geo.setAttribute('dek', new THREE.BufferAttribute(dek, 1)); geo.setIndex(idx);
  const lijf = new THREE.Mesh(geo, o.mat ?? ijl(o.kleur ?? 0xe9f4fb, { dekking: o.dekking ?? .84, verloop: true, gloei: .22, gloeikleur: 0xa8cff0 })); lijf.frustumCulled = false;
  fig.hang(bot, opFx(lijf, o.volgorde ?? 2)); randlijn(lijf, { volgorde: (o.volgorde ?? 2) - 1, kleur: o.lijn, dikte: o.lijndikte ?? .04, dekking: o.lijndekking ?? .85 });
  fig.regelaar('sleep', 0, () => {});
  fig.regelaar('deining', 0, (w, pose) => {
    const sleep = pose.sleep ?? 0;
    for (let i = 0; i <= N; i++) {
      const v = i / N, laag = Math.max(0, (v - .42) / .58), kr = laag ** 1.4;
      for (let j = 0; j <= M; j++) {
        const u = j / M, a = u * TAU, punt = 1 - Math.abs(((u * tanden) % 1) - .5) * 2;
        const r = lijn[i].x * (1 + .13 * kr * Math.sin(golven * a + TAU * w + 5 * v) + .05 * kr * Math.sin((golven + 2) * a - TAU * w));
        const y = lijn[i].y - (i === N ? .2 * punt : i === N - 1 ? .08 * punt : 0) + .04 * kr * Math.sin(2 * a + TAU * w);
        pos.set([Math.sin(a) * r + .05 * kr * Math.sin(TAU * w + 3 * v), y, Math.cos(a) * r - (.12 + .5 * sleep) * laag * laag], (i * (M + 1) + j) * 3);
      }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  });
  return lijf;
}

/* ---------- spin ---------- */
const ZIJDEN = [['L', 1], ['R', -1]];
/** spin({ kleur, dik, achter, ogen, tand, teken, stand }): spin met acht poten op ik-ketens. Gewrichten: lijf, kop, achter (achterlijf), kaakL/R,
    poot/knie/teen + nummer (0 = voorste) + L/R, ketens stap0L .. stap3R. Maten in eenheden: het lijf hangt op ongeveer .5, de poten spreiden tot .9. */
export function spin(o = {}) {
  const K = { lijf: 0x2f2640, kop: 0x3d3150, poot: 0x3a2f4a, band: 0x66527e, oog: 0xff5a8a, teken: 0xc06aff, tand: 0xfff3d6, ...o.kleur };
  const dik = o.dik ?? 1, A = o.achter ?? 1, f = new Figuur(), lijf = stof(K.lijf, { ruw: .7 }), kop = stof(K.kop, { ruw: .65 }), poot = leer(K.poot, { ruw: .5 }), band = leer(K.band, { ruw: .5 });
  const H = o.hoog ?? .5;
  f.bot('lijf', 'wortel', [0, H, 0]);
  f.bot('kop', 'lijf', [0, -.03, .4]);
  f.bot('achter', 'lijf', [0, .05, -.08]);
  // kopborststuk en kop met acht ogen
  f.hang('lijf', bol(.3, kop, { pos: [0, 0, .1], schaal: [1.08, .8, 1.25] }));
  f.hang('kop', bol(.23, kop, { pos: [0, 0, .04], schaal: [1.1, .92, 1] }));
  const om = (o.ogen ?? 1), oogmat = lichtgevend(K.oog, 1.25), wit = lichtgevend(0xffffff, 1);
  for (const s of [1, -1]) for (const [x, y, z, r] of [[.085, .1, .215, .062], [.175, .075, .15, .046], [.06, .175, .13, .036], [.2, .13, .04, .032]]) {
    f.hang('kop', bol(r * om, oogmat, { pos: [s * x, y, z + .04], schaduw: false }), bol(r * om * .32, wit, { pos: [s * x - r * .4, y + r * .55, z + .04 + r * .6], schaduw: false }));
  }
  // gifkaken en tasters
  for (const [z, s] of ZIJDEN) {
    f.bot('kaak' + z, 'kop', [s * .085, -.07, .2]);
    const t = (o.tand ?? 1);
    f.hang('kaak' + z, bol(.075 * t, poot, { pos: [0, -.02, .02], schaal: [1, 1.2, 1] }), kegel(.05 * t, .24 * t, mat(K.tand, { ruw: .4 }), { pos: [0, -.19 * t, .05], rot: [PI + .22, 0, 0], zijden: 10 }));
    f.hang('kop', capsule(.04 * dik, .13, band, { pos: [s * .2, -.1, .2], rot: [1.15, 0, -s * .25] }));
  }
  // achterlijf met banden, teken en spintepels
  const ar = .47 * A, ac = [0, .12 * A, -.5 * A];
  f.hang('achter', bol(ar, lijf, { pos: ac, schaal: [1, .9, 1.16] }));
  for (const [dz, kl] of [[-.2, band], [.12, band]]) { const R = Math.sqrt(Math.max(.01, 1 - (dz / 1.16) ** 2)) * ar; f.hang('achter', ring(R * 1.005, .028 * A, kl, { pos: [ac[0], ac[1], ac[2] + dz * ar], schaal: [1, .9, 1], boog: PI, rot: [0, 0, 0] })); }
  if (o.teken !== false) {
    const tk = lichtgevend(K.teken, .85);
    const ruit = pers([[0, .2 * A], [.12 * A, 0], [0, -.2 * A], [-.12 * A, 0]], .05, tk, { rand: .015, pos: [0, ac[1] + ar * .9 * .97, ac[2] - .02], rot: [-PI / 2 + .06, 0, 0], schaduw: false });
    f.hang('achter', ruit, bol(.05 * A, tk, { pos: [.2 * A, ac[1] + ar * .78, ac[2] + .12 * A], schaal: [1, .5, 1], schaduw: false }), bol(.05 * A, tk, { pos: [-.2 * A, ac[1] + ar * .78, ac[2] + .12 * A], schaal: [1, .5, 1], schaduw: false }));
  }
  f.hang('achter', kegel(.07 * A, .16 * A, poot, { pos: [0, ac[1] - .08 * A, ac[2] - ar * 1.16], rot: [-PI / 2 - .3, 0, 0] }));
  // poten
  const a = (o.boven ?? .56), b = (o.onder ?? .78), plek = o.stand ?? [[.6, .98], [.88, .42], [.9, -.2], [.66, -.8]], aanzet = [.27, .12, -.04, -.2];
  for (let i = 0; i < 4; i++) for (const [z, s] of ZIJDEN) {
    const n = i + z;
    f.bot('poot' + n, 'lijf', [s * .22, -.03, aanzet[i]], { soort: 'schouder', zijde: s });
    f.bot('knie' + n, 'poot' + n, [0, -a, 0], { soort: 'scharnier', richting: 1 });
    f.bot('teen' + n, 'knie' + n, [0, -b, 0]);
    f.ik('stap' + n, { boven: 'poot' + n, onder: 'knie' + n, eind: 'teen' + n, knik: [s * .25, 1, (i < 2 ? .12 : -.12)], standaard: true, rustplek: [s * plek[i][0], .035, plek[i][1]] });
    f.hang('poot' + n, bol(.085 * dik, poot), capsule(.066 * dik, a - .06, poot, { pos: [0, -a / 2, 0] }), cilinder(.074 * dik, .074 * dik, .1, band, { pos: [0, -a * .62, 0], zijden: 12 }));
    f.hang('knie' + n, bol(.088 * dik, band), cilinder(.064 * dik, .026 * dik, b, poot, { pos: [0, -b / 2, 0], zijden: 12 }), cilinder(.056 * dik, .048 * dik, .09, band, { pos: [0, -b * .42, 0], zijden: 12 }));
    f.hang('teen' + n, bol(.036 * dik, poot));
  }
  return f;
}
/** spinLoop(q, { pas, til, wip }): loopcyclus; de poten bewegen in twee groepen van vier (om en om), zoals bij een echte spin. */
export function spinLoop(q, o = {}) {
  const pas = o.pas ?? .44, til = o.til ?? .17, wip = o.wip ?? 1, pose = {};
  for (let i = 0; i < 4; i++) for (const [z, s] of ZIJDEN) pose['stap' + i + z] = stap(q + ((i + (s > 0 ? 0 : 1)) % 2) * .5 + i * .05, { pas, til: til * (i === 0 ? 1.25 : 1), steun: .5 });
  pose.lijf = { p: [.012 * wip * golf(q), .022 * wip * golf(q * 2, .1), 0], r: [.03 * wip * golf(q * 2, .2), .03 * wip * golf(q, .1), .045 * wip * golf(q)] };
  pose.achter = [.07 * wip * golf(q * 2, .35), .06 * wip * golf(q, .3), 0];
  pose.kop = [.05 * golf(q * 2, .25), -.05 * wip * golf(q, .1), 0];
  pose.kaakL = [0, 0, .12 + .1 * golf(q * 2)]; pose.kaakR = [0, 0, -.12 - .1 * golf(q * 2)];
  return pose;
}
/** spinBeet(q, { hef, sprong }): steigeren op de achterpoten, voorpoten omhoog, dan toehappen (raak op 4 / 9). */
export function spinBeet(q, o = {}) {
  const hef = o.hef ?? 1, spr = o.sprong ?? 1;
  return sleutels(q, [
    [0, { kaakL: [0, 0, .12], kaakR: [0, 0, -.12] }],
    [.26, { lijf: { p: [0, .12 * hef, -.16 * spr], r: [-.36 * hef, 0, 0] }, achter: [.3, 0, 0], kop: [-.25, 0, 0], kaakL: [-.2, 0, .7], kaakR: [-.2, 0, -.7],
      stap0L: [.05, .62 * hef, -.1], stap0R: [-.05, .7 * hef, -.05], stap1L: [0, .18 * hef, -.05], stap1R: [0, .22 * hef, -.05] }, uit],
    [.444, { lijf: { p: [0, -.07, .3 * spr], r: [.24, 0, 0] }, achter: [-.22, 0, 0], kop: [.32, 0, 0], kaakL: [.25, 0, -.05], kaakR: [.25, 0, .05],
      stap0L: [.02, .1, .36 * spr], stap0R: [-.02, .12, .4 * spr], stap1L: [0, 0, .08], stap1R: [0, 0, .08] }, aan],
    [.62, { lijf: { p: [0, -.05, .24 * spr], r: [.18, 0, 0] }, achter: [-.12, 0, 0], kop: [.2, 0, 0], kaakL: [.15, 0, .1], kaakR: [.15, 0, -.1],
      stap0L: [.02, 0, .3 * spr], stap0R: [-.02, 0, .32 * spr], stap1L: [0, 0, .05], stap1R: [0, 0, .05] }, uit],
    [1, { kaakL: [0, 0, .12], kaakR: [0, 0, -.12] }]]);
}

/** spinSterf(q, { hoog, dik, stand, sprong, van, tot }): de spin schrikt op, kiept op haar rug en krult de poten boven de buik; ze trekken nog even.
    hoog en stand zijn dezelfde waarden als bij spin(); tot is het moment waarop ze op haar rug ligt. */
export function spinSterf(q, o = {}) {
  const H = o.hoog ?? .5, stand = o.stand ?? [[.6, .98], [.88, .42], [.9, -.2], [.66, -.8]], van = o.van ?? .16, tot = o.tot ?? .62;
  const w = zacht(klem((q - van) / (tot + .1 - van))), t = tril(q, tot, 1, 5), op = Math.sin(PI * klem(q / (van * 2)));      // w = hoe ver de poten gekruld zijn, op = de schrik aan het begin
  const pose = { lijf: { p: [0, .08 * op, -.06 * op], r: [-.3 * op, 0, 0] }, achter: [.3 * op - .25 * w, 0, 0], kop: [-.3 * op + .3 * w, 0, .2 * w], kaakL: [-.2 * op, 0, .12 + .6 * op + .25 * w], kaakR: [-.2 * op, 0, -.12 - .6 * op - .25 * w],
    wortel: rol(q, { hoek: PI, lijf: H, dik: o.dik ?? H * .8, van, tot, sprong: o.sprong ?? H * .7 }) };
  for (let i = 0; i < 4; i++) for (const [z, s] of ZIJDEN) {
    const p = stand[i], k = (i + (s > 0 ? 0 : 1)) % 2 ? 1 : -1;
    pose['stap' + i + z] = { doel: [s * p[0] * (1 - .6 * w) + .05 * t * k, .035 + .12 * H * w + (i === 0 ? .5 * H * op : 0) + .06 * t * k, p[1] * (1 - .5 * w)], knik: [s * (.25 + .75 * w), 1 - 1.5 * w, i < 2 ? .12 : -.12] };
  }
  return pose;
}

/* ---------- rijzwijn ---------- */
/** zwijn(fig, { kleur, maat, hoog, slagtand, pantser, zadel }): voegt een zwijn toe aan een figuur. maat vergroot het hele dier (ook de hoogte).
    Gewrichten: zwijn (romp), zkop, zoor L/R, zadel (bovenop de rug),
    poot/knie/teen + VL, VR, AL, AR met ketens stapVL .. stapAR, en een krulstaart die nadeint. De romp ligt langs Z met het midden op hoogte `hoog`. */
export function zwijn(f, o = {}) {
  const K = { vacht: 0x7a5a40, rug: 0x5c4130, donker: 0x3a2a1c, snuit: 0xc08a7a, hoef: 0x2c241f, oog: 0xff5a3a, tand: 0xfff3d6, dek: 0x9a3f33, dekrand: 0xd9b25a, zadel: 0x5a3a22, ...o.kleur };
  const vacht = stof(K.vacht, { ruw: .85 }), rug = stof(K.rug, { ruw: .9 }), donker = stof(K.donker, { ruw: .9 }), hoef = leer(K.hoef), ivoor = mat(K.tand, { ruw: .4 });
  const m = o.maat ?? 1, T = o.slagtand ?? 1, eerder = new Set(Object.keys(f.g));
  f.bot('zwijn', 'wortel', [0, o.hoog ?? .8, 0]);
  f.bot('zkop', 'zwijn', [0, -.02, .66]);
  f.bot('zadel', 'zwijn', [0, .44, -.1]);
  // romp: ton met schoft en achterhand, borstels over de rug
  f.hang('zwijn', capsule(.42, .62, vacht, { rot: [PI / 2, 0, 0], schaal: [1, 1, 1.04] }), bol(.45, vacht, { pos: [0, .08, .34] }), bol(.41, vacht, { pos: [0, .02, -.42] }),
    bol(.34, rug, { pos: [0, .2, .05], schaal: [.8, .8, 2.1] }));
  for (const [z, y, h] of [[.62, .5, .26], [.47, .53, .3], [.32, .52, .28], [-.42, .43, .22], [-.57, .38, .2], [-.7, .3, .17]]) f.hang('zwijn', kegel(.08, h, donker, { pos: [0, y, z], rot: [-.55, 0, 0], zijden: 8 }));
  // kop met snuit, slagtanden, ogen en oren
  f.hang('zkop', bol(.33, vacht, { pos: [0, 0, .12], schaal: [.98, .98, 1.1] }), cilinder(.15, .2, .36, vacht, { pos: [0, -.12, .5], rot: [PI / 2, 0, 0] }),
    cilinder(.165, .165, .05, stof(K.snuit, { ruw: .6 }), { pos: [0, -.12, .69], rot: [PI / 2, 0, 0] }),
    bol(.032, mat(INKT), { pos: [.06, -.1, .715], schaduw: false }), bol(.032, mat(INKT), { pos: [-.06, -.1, .715], schaduw: false }),
    bol(.2, rug, { pos: [0, .2, .1], schaal: [1.1, .7, 1.2] }), kegel(.08, .24, donker, { pos: [0, .36, .1], rot: [-.5, 0, 0], zijden: 8 }));
  for (const [z, s] of ZIJDEN) {
    const tand = kegel(.058 * T, .3 * T, ivoor, { pos: [s * (.2 + .03 * T), -.13 + .11 * T, .5 + .04 * T], zijden: 10 }); tand.rotation.set(.45, 0, -s * .5);
    f.hang('zkop', tand, bol(.075 * T, vacht, { pos: [s * .17, -.17, .46] }));
    if (o.pantser) f.hang('zkop', ring(.05 * T, .022, metaal(0xf5c838), { pos: [s * (.2 + .03 * T) + s * .03, -.13 + .05 * T, .5 + .02 * T], rot: [PI / 2 - .45, 0, s * .5] }));
    f.hang('zkop', bol(.06, lichtgevend(K.oog, .9), { pos: [s * .205, .09, .34], schaduw: false }), bol(.022, lichtgevend(0xffffff, 1), { pos: [s * .2 - .025, .12, .385], schaduw: false }),
      doos(.17, .055, .09, donker, { rond: .02, pos: [s * .2, .168, .33], rot: [0, s * .5, -s * .38], schaduw: false }));
    f.bot('zoor' + z, 'zkop', [s * .2, .25, .0], { rust: [-.25, 0, -s * .6] });
    f.hang('zoor' + z, kegel(.105, .27, vacht, { pos: [0, .1, 0], schaal: [1, 1, .55], zijden: 10 }), kegel(.06, .17, stof(K.snuit), { pos: [0, .08, .035], schaal: [1, 1, .4], zijden: 8, schaduw: false }));
  }
  // poten
  for (const [n, x, z] of [['VL', .23, .4], ['VR', -.23, .4], ['AL', .23, -.44], ['AR', -.23, -.44]]) {
    f.bot('poot' + n, 'zwijn', [x, -.18, z], { soort: 'schouder', zijde: Math.sign(x) });
    f.bot('knie' + n, 'poot' + n, [0, -.3, 0], { soort: 'scharnier', richting: z > 0 ? -1 : 1 });
    f.bot('teen' + n, 'knie' + n, [0, -.3, 0]);
    f.ik('stap' + n, { boven: 'poot' + n, onder: 'knie' + n, eind: 'teen' + n, knik: [0, 0, z > 0 ? -1 : 1], vloer: true, standaard: true, rustplek: [x * 1.05 * m, .075 * m, z * m] });
    f.hang('poot' + n, capsule(.125, .26, vacht, { pos: [0, -.12, 0] })); f.hang('knie' + n, capsule(.088, .2, donker, { pos: [0, -.12, 0] }));
    f.hang('teen' + n, bol(.11, hoef, { schaal: [1, .75, 1.25], pos: [0, .01, .03] }));
  }
  // zadeldek en zadel
  if (o.zadel !== false) {
    const dek = stof(K.dek, { ruw: .8 }), rand = stof(K.dekrand, { ruw: .6 }), zl = leer(K.zadel);
    f.hang('zwijn', bol(.45, dek, { pos: [0, .01, -.1], schaal: [1.035, 1.035, .62] }), ring(.462, .03, rand, { pos: [0, .01, .17] }), ring(.458, .03, rand, { pos: [0, .01, -.37] }));
    f.hang('zadel', doos(.38, .1, .44, zl, { rond: .045, pos: [0, .02, 0] }), doos(.2, .17, .09, zl, { rond: .04, pos: [0, .09, .22] }), doos(.32, .2, .09, zl, { rond: .04, pos: [0, .1, -.22] }));
  }
  if (o.pantser) {      // ijzeren voorhoofdsplaat met stekel, schouderplaten en een bilplaat
    const ijzer = metaal(0x6a6f7a, { ruw: .45 }), goud = metaal(0xf5c838);
    f.hang('zkop', bol(.3, ijzer, { pos: [0, .13, .2], schaal: [1.04, .55, 1.1] }), kegel(.07, .26, ijzer, { pos: [0, .34, .3], rot: [.5, 0, 0], zijden: 8 }), bol(.045, goud, { pos: [.17, .24, .36] }), bol(.045, goud, { pos: [-.17, .24, .36] }));
    for (const [, s] of ZIJDEN) f.hang('zwijn', bol(.3, ijzer, { pos: [s * .3, .1, .36], schaal: [.52, .95, .9] }), kegel(.06, .2, ijzer, { pos: [s * .48, .2, .36], rot: [0, 0, -s * 1.3], zijden: 8 }), bol(.27, ijzer, { pos: [s * .27, .08, -.52], schaal: [.5, .85, .8] }), bol(.04, goud, { pos: [s * .43, .02, .5] }), bol(.04, goud, { pos: [s * .43, .2, .22] }));
  }
  const st = kettingbotten(f, 'zstaart', 'zwijn', [0, .16, -.82], 3, .1, { wijs: 1, rust: [-1.9, 0, 0], krul: [.9, .5] });
  f.hang(st[2], bol(.055, donker, { pos: [0, .12, 0] }));
  // alles op maat brengen: plekken van de gewrichten en de onderdelen die eraan hangen
  if (m !== 1) for (const n of Object.keys(f.g)) if (!eerder.has(n)) {
    const b = f.g[n]; b.position.multiplyScalar(m); f.info[n].rustP.copy(b.position);
    for (const k of b.children) if (f.g[k.name] !== k) { k.position.multiplyScalar(m); k.scale.multiplyScalar(m); }
  }
  f.ketting('zstaart', { schakels: st, wijs: 1, sleep: .12, wind: .2, golven: 2, windZ: 1.5, max: .7 });
  slang(f, st, { stralen: [.05, .045, .04, .03].map(x => x * m), mat: donker, punt: [0, .1 * m, 0] });
  return f;
}
/** zwijnDraf(q, { pas, til, wip, steun }): draf: de diagonale poten gaan samen, de romp wipt en de kop knikt. */
export function zwijnDraf(q, o = {}) {
  const pas = o.pas ?? .6, til = o.til ?? .2, steun = o.steun ?? .42, w = o.wip ?? 1, s = f => stap(f, { pas, til, steun });
  return { stapVL: s(q), stapAR: s(q + .06), stapVR: s(q + .5), stapAL: s(q + .56),
    zwijn: { p: [0, .05 * w * golf(q * 2, .08), 0], r: [.06 * w * golf(q * 2, .25), 0, .035 * w * golf(q)] },
    zkop: [.12 * w * golf(q * 2, .4), 0, -.03 * golf(q)], zoorL: [.2 * w * golf(q * 2, .55), 0, 0], zoorR: [.2 * w * golf(q * 2, .6), 0, 0] };
}
