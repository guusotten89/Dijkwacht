/* Dijkwacht renderpijplijn: bouwstenen voor de veldheren (de grote bazen).
   Vormen: hoorn (taps toelopende buis), schakels en hangketting, schedel, kroon, kristal, pegel, zwam, wolk (wol), bontrand.
   Effecten (laag 1, zonder omlijning): zweefdeeltjes (sintels, sporen, sneeuw), slierten (schaduw of adem), aura. */
import { THREE, bol, cilinder, kegel, ring, groep, gloed, kettingbotten, stof, metaal, mat, TAU, FX, v3, NAAR_CAMERA } from './figuur.js';

const V3 = THREE.Vector3;
function zetPlek(m, o = {}) {
  if (o.pos) m.position.set(...o.pos);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.schaal != null) Array.isArray(o.schaal) ? m.scale.set(...o.schaal) : m.scale.setScalar(o.schaal);
  return m;
}
/** willekeur(zaad): een vaste reeks getallen tussen 0 en 1, zodat een figuur bij elke render hetzelfde is. */
export function willekeur(zaad) {
  let s = zaad >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const tussen = (lijst, u) => { const n = lijst.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return lijst[i] + (lijst[i + 1] - lijst[i]) * f; };

/** hoorn(punten, stralen, m, { ribbels, diepte, plat, stappen, zijden }): een taps toelopende buis langs een vloeiende lijn (hoorn, klauw, wortel, slagtand).
    stralen = dikte van begin tot eind, ribbels = aantal ringen over de lengte, plat = [zijwaarts, voor-achter] maakt de doorsnede plat. */
export function hoorn(punten, stralen, m, o = {}) {
  const lijn = new THREE.CatmullRomCurve3(punten.map(v3), false, 'centripetal'), N = o.stappen ?? Math.max(14, punten.length * 7), M = o.zijden ?? 12;
  const fr = lijn.computeFrenetFrames(N, false), pos = [], idx = [], vx = o.plat ? o.plat[0] : 1, vy = o.plat ? o.plat[1] : 1;
  for (let i = 0; i <= N; i++) {
    const u = i / N, c = lijn.getPointAt(u), X = fr.normals[i], Y = fr.binormals[i];
    let r = tussen(stralen, u); if (o.ribbels) r *= 1 + (o.diepte ?? .1) * Math.sin(u * o.ribbels * TAU);
    for (let j = 0; j <= M; j++) { const a = j / M * TAU, x = Math.cos(a) * r * vx, y = Math.sin(a) * r * vy; pos.push(c.x + X.x * x + Y.x * y, c.y + X.y * x + Y.y * y, c.z + X.z * x + Y.z * y); }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const p0 = lijn.getPointAt(0), t0 = fr.tangents[0], p1 = lijn.getPointAt(1), t1 = fr.tangents[N], kop = pos.length / 3, r0 = stralen[0] * .5, r1 = stralen[stralen.length - 1] * 1.4;
  pos.push(p0.x - t0.x * r0, p0.y - t0.y * r0, p0.z - t0.z * r0, p1.x + t1.x * r1, p1.y + t1.y * r1, p1.z + t1.z * r1);
  for (let j = 0; j < M; j++) { idx.push(kop, j + 1, j); idx.push(kop + 1, N * (M + 1) + j, N * (M + 1) + j + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; mesh.receiveShadow = true;
  return zetPlek(mesh, o);
}
/** krulpunten(o): punten van een krul (ramshoorn) in het vlak YZ die naar buiten schroeft. Begint bovenaan, draait naar achteren, omlaag en weer naar voren.
    o: midden [x, y, z], straal [begin, eind], hoek [begin, eind] (rad), uit = hoe ver de krul over zijn lengte opzij loopt (x), n = aantal punten. */
export function krulpunten(o) {
  const n = o.n ?? 14, p = [], [R0, R1] = o.straal, [a0, a1] = o.hoek, c = o.midden;
  for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + (a1 - a0) * t, R = R0 + (R1 - R0) * t; p.push([c[0] + (o.uit || 0) * t * t, c[1] + R * Math.cos(a), c[2] - R * Math.sin(a)]); }
  return p;
}
/** schakels(punten, { maat, mat }): een ketting van ringen langs een vloeiende lijn (stilstaand, bijvoorbeeld over een harnas gedrapeerd). */
export function schakels(punten, o = {}) {
  const lijn = new THREE.CatmullRomCurve3(punten.map(v3), false, 'centripetal'), R = o.maat ?? .075, n = Math.max(2, Math.round(lijn.getLength() / (R * 1.9)));
  const g = new THREE.Group(), m = o.mat ?? metaal(0x6a7488, { ruw: .5 }), X = new V3(1, 0, 0), q = new THREE.Quaternion(), rol = new THREE.Quaternion();
  for (let i = 0; i < n; i++) {
    const u = (i + .5) / n, s = ring(R, R * .3, m, { zijden: 12 });
    s.position.copy(lijn.getPointAt(u)); q.setFromUnitVectors(X, lijn.getTangentAt(u).normalize()); rol.setFromAxisAngle(X, (i % 2 ? Math.PI / 2 : 0) + (o.rol ?? .5));
    s.quaternion.copy(q).multiply(rol); s.scale.set(1.3, .85, 1); g.add(s);
  }
  return zetPlek(g, o);
}
/** hangketting(fig, naam, bot, plek, n, lengte, { maat, mat, sleep, max, rust, wind }): een ketting die nadeint; geeft de botten terug (hang iets aan het laatste, op [0, -lengte, 0]). */
export function hangketting(fig, naam, bot, plek, n, lengte, o = {}) {
  const botten = kettingbotten(fig, naam, bot, plek, n, lengte, { wijs: -1, rust: o.rust });
  fig.ketting(naam, { schakels: botten, wijs: -1, sleep: o.sleep ?? .18, traag: o.traag ?? .05, max: o.max ?? .8, wind: o.wind ?? 0, stijf: o.stijf ?? [.6, 1, 1.3, 1.5] });
  const R = o.maat ?? lengte * .3, m = o.mat ?? metaal(0x6a7488, { ruw: .5 });
  if (o.kaal) return botten;
  botten.forEach(b => { for (let k = 0; k < 2; k++) fig.hang(b, ring(R, R * .3, m, { zijden: 12, pos: [0, -lengte * (.25 + .5 * k), 0], rot: [0, k ? Math.PI / 2 : 0, 0], schaal: [.85, 1.3, 1] })); });
  return botten;
}
/** schedel(maat, m): een schedeltje, gezicht naar +Z, oorsprong in het midden. */
export function schedel(s = 1, m, o = {}) {
  const been = m ?? stof(0xece4cc, { ruw: .6 }), inkt = mat(0x1b2440, { ruw: .9 });
  const g = groep({ schaal: s },
    bol(.2, been, { pos: [0, .04, 0], schaal: [1, .95, 1.08] }),
    cilinder(.13, .1, .13, been, { pos: [0, -.14, .06], zijden: 10 }),
    bol(.066, inkt, { pos: [-.078, .03, .17], schaal: [1, 1.15, .6], schaduw: false }), bol(.066, inkt, { pos: [.078, .03, .17], schaal: [1, 1.15, .6], schaduw: false }),
    bol(.03, inkt, { pos: [0, -.055, .2], schaal: [.8, 1.2, .5], schaduw: false }),
    cilinder(.105, .105, .03, inkt, { pos: [0, -.165, .085], zijden: 10, schaduw: false }));
  if (o.ogen) for (const x of [-.078, .078]) g.add(bol(.03, mat(o.ogen, { ruw: .35, gloei: 1.4 }), { pos: [x, .03, .2], schaduw: false }));
  return zetPlek(g, o.pos || o.rot ? { pos: o.pos, rot: o.rot } : {});
}
/** kroon(R, { mat, punten, hoog, punt, parel, steen }): open kroon met punten, de voet op y = 0. */
export function kroon(R, o = {}) {
  const goud = o.mat ?? metaal(0xf5c838, { dubbel: true }), n = o.punten ?? 5, h = o.hoog ?? R * .55, ph = o.punt ?? R * .75, g = new THREE.Group();
  g.add(cilinder(R, R * .9, h, goud, { pos: [0, h / 2, 0], open: true }), ring(R * .92, h * .16, goud, { pos: [0, h * .1, 0], rot: [Math.PI / 2, 0, 0] }), ring(R, h * .13, goud, { pos: [0, h * .95, 0], rot: [Math.PI / 2, 0, 0] }));
  for (let i = 0; i < n; i++) {
    const a = (i + (o.draai ?? 0)) / n * TAU, x = Math.sin(a) * R * .96, z = Math.cos(a) * R * .96;
    const p = kegel(R * .27, ph, o.puntmat ?? goud, { pos: [x, h + ph / 2 - .01, z], zijden: 4 }); p.rotation.y = a + Math.PI / 4; g.add(p);
    if (o.parel) g.add(bol(R * .12, o.parel, { pos: [x, h + ph + R * .04, z] }));
    if (o.steen) { const b = a + Math.PI / n, s = bol(R * .14, o.steen, { pos: [Math.sin(b) * R * .98, h * .5, Math.cos(b) * R * .98], schaal: [1, 1, .6] }); s.rotation.y = b; g.add(s); }
  }
  return zetPlek(g, o);
}
/** kristal(r, h, m): zeskantig kristal met een punt, de voet op de oorsprong, langs +Y. Gebruik een materiaal met vlak: true. */
export function kristal(r, h, m, o = {}) {
  return zetPlek(groep({}, cilinder(r, r * .68, h * .55, m, { pos: [0, h * .275, 0], zijden: o.zijden ?? 6 }), kegel(r, h * .45, m, { pos: [0, h * .775, 0], zijden: o.zijden ?? 6 })), o);
}
/** pegel(r, h, m): ijspegel die omlaag hangt vanaf de oorsprong. */
export const pegel = (r, h, m, o = {}) => zetPlek(groep({}, kegel(r, h, m, { pos: [0, -h / 2, 0], rot: [Math.PI, 0, 0], zijden: o.zijden ?? 6 })), o);
/** zwam(r, { hoog, hoed, steel, stip }): paddenstoeltje, de voet op de oorsprong. */
export function zwam(r, o = {}) {
  const h = o.hoog ?? r * 1.3, g = groep({}, cilinder(r * .3, r * .4, h, o.steel ?? stof(0xf2e8cf), { pos: [0, h / 2, 0], zijden: 10 }), bol(r, o.hoed ?? stof(0xc8502a, { ruw: .5 }), { pos: [0, h, 0], schaal: [1, .62, 1] }));
  if (o.stip) for (const [a, t] of [[.4, .5], [2.4, .7], [4.3, .55], [1.2, 1.0]]) g.add(bol(r * .16, o.stip, { pos: [Math.sin(a) * Math.sin(t) * r * .98, h + Math.cos(t) * r * .62, Math.cos(a) * Math.sin(t) * r * .98], schaal: [1, .5, 1], schaduw: false }));
  return zetPlek(g, o);
}
/** wolk(rx, ry, rz, n, mats, { maat, onder, filter, zaad }): bollen wol of bont verspreid over een ei-vorm (de bovenkant, tot `onder` onder het midden). */
export function wolk(rx, ry, rz, n, mats, o = {}) {
  const rnd = willekeur(o.zaad ?? 3), g = new THREE.Group(), gouden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i + .5) / n * (1 + (o.onder ?? .2)), r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * gouden;
    const p = [Math.cos(a) * r * rx, y * ry, Math.sin(a) * r * rz], s = (o.maat ?? .3) * (.82 + .4 * rnd());
    if (o.filter && !o.filter(p)) continue;
    g.add(bol(s, mats[i % mats.length], { pos: p, schaal: [1, .88, 1] }));
  }
  return zetPlek(g, o);
}
/** bontrand(rx, rz, n, m, { dik, zaad, boog: [van, tot] }): een krans van plukken (bontkraag, manen) in het vlak y = 0; hoek 0 = voor (+Z). */
export function bontrand(rx, rz, n, m, o = {}) {
  const rnd = willekeur(o.zaad ?? 7), g = new THREE.Group(), [a0, a1] = o.boog ?? [0, TAU], dik = o.dik ?? .16, mats = Array.isArray(m) ? m : [m];
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (i + .5 * rnd()) / n, r = dik * (.85 + .4 * rnd());
    g.add(bol(r, mats[i % mats.length], { pos: [Math.sin(a) * rx, (rnd() - .5) * dik * .5, Math.cos(a) * rz], schaal: [1, .85 + .25 * rnd(), 1] }));
  }
  return zetPlek(g, o);
}

/** vachtrand(rx, rz, n, mats, { dik, lang, uit, boog, zaad }): een rafelige rand van bontplukken die omlaag en naar buiten wijzen (kraag, zoom van een vacht); hoek 0 = voor (+Z). */
export function vachtrand(rx, rz, n, mats, o = {}) {
  const rnd = willekeur(o.zaad ?? 5), g = new THREE.Group(), [a0, a1] = o.boog ?? [0, TAU], dik = o.dik ?? .16, lang = o.lang ?? dik * 2.2, uit = o.uit ?? .7, Y = new V3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (i + .5 + .5 * (rnd() - .5)) / n, d = dik * (.85 + .35 * rnd()), l = lang * (.8 + .45 * rnd()), m = mats[i % mats.length];
    const p = groep({}, bol(d, m, { schaal: [1, .8, 1] }), kegel(d * .92, l, m, { pos: [0, l / 2, 0], zijden: 8 }));
    p.position.set(Math.sin(a) * rx, (rnd() - .5) * dik * .4, Math.cos(a) * rz);
    p.quaternion.setFromUnitVectors(Y, new V3(Math.sin(a) * uit + (rnd() - .5) * .3, -1, Math.cos(a) * uit + (rnd() - .5) * .3).normalize()); g.add(p);
  }
  return zetPlek(g, o);
}
/** liggend(R, r, m, boog, draai, { pos, schaal }): een liggende ringboog (zoom, rand) gecentreerd op de voorkant (+Z); draai = PI legt hem achter. schaal werkt in modelassen. */
export function liggend(R, r, m, boog = TAU, draai = 0, o = {}) {
  return zetPlek(groep({}, ring(R, r, m, { rot: [Math.PI / 2, 0, Math.PI / 2 - boog / 2 + draai], boog })), o);
}

/* ---------- effecten (laag 1) ---------- */
/** zweefdeeltjes(fig, naam, n, { kleuren, doos, stijg, zwerf, maat, sterkte, kern, zaad, bot, extra }): (extra = aantal deeltjes dat pas verschijnt als de kracht boven 1 komt)
    lichtjes die rondzweven: sintels (stijg > 0), sneeuw (stijg < 0), sporen.
    doos = [[x0, y0, z0], [x1, y1, z1]]: waar ze beginnen (in het bot, standaard het model). Regelaar naam = fase 0..1 (een hele lus), naam + 'Kracht' = sterkte. */
export function zweefdeeltjes(fig, naam, n, o = {}) {
  const rnd = willekeur(o.zaad ?? 11), lijst = [], kleuren = o.kleuren ?? [0xffb040], [a, b] = o.doos ?? [[-1, 0, -1], [1, 2, 1]], ouder = o.bot ? fig.g[o.bot] : fig.wortel;
  for (let i = 0; i < n; i++) {
    const s = gloed(kleuren[i % kleuren.length], 1, 0, { kern: o.kern ?? .3 }); ouder.add(s);
    lijst.push({ s, extra: i >= n - (o.extra ?? 0), p: [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * rnd()), fase: rnd(), rondes: rnd() < .35 ? 2 : 1, stijg: (o.stijg ?? 1) * (.7 + .6 * rnd()), zw: (o.zwerf ?? .15) * (.5 + rnd()), h: rnd() * TAU, maat: (o.maat ?? .2) * (.65 + .7 * rnd()) });
  }
  fig.regelaar(naam + 'Kracht', 1, () => {});
  fig.regelaar(naam, 0, (w, pose) => {
    const kr = pose[naam + 'Kracht'] ?? (o.kracht ?? 1);
    for (const d of lijst) {
      const u = ((w * d.rondes + d.fase) % 1 + 1) % 1, al = Math.sin(Math.PI * u) ** .7 * (d.extra ? Math.min(1.3, Math.max(0, kr - 1) * 1.6) : Math.min(1.6, kr));
      d.s.position.set(d.p[0] + Math.sin(TAU * u + d.h) * d.zw, d.p[1] + d.stijg * u * (.7 + .3 * Math.min(2, kr)), d.p[2] + Math.cos(TAU * u + d.h) * d.zw);
      d.s.scale.setScalar(d.maat * (.55 + .45 * al)); d.s.material.uniforms.sterkte.value = Math.min(1, (o.sterkte ?? .9) * al); d.s.visible = al > .04;
    }
  });
  return lijst;
}
/** slierten(fig, naam, lijst, { kleur, punt }): wapperende slierten (schaduw, rook, adem) die uit een bot opstijgen. Elke sliert: { bot, plek, richting, lengte, breedte, golf, fase, rondes, kleur, punt }.
    Regelaar naam = fase 0..1 (een lus), naam + 'Kracht' = dekking en lengte (0 = weg), naam + 'Sleep' = hoe ver de punten naar achteren buigen (lopen). */
export function slierten(fig, naam, lijst, o = {}) {
  const C = v3(NAAR_CAMERA), N = 16, items = [];
  for (const w of lijst) {
    const geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * 6), uu = [], vv = [], idx = [];
    for (let i = 0; i <= N; i++) { uu.push(i / N, i / N); vv.push(-1, 1); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('u', new THREE.Float32BufferAttribute(uu, 1)); geo.setAttribute('v', new THREE.Float32BufferAttribute(vv, 1)); geo.setIndex(idx);
    const m = new THREE.ShaderMaterial({
      uniforms: { kleur: { value: new THREE.Color(w.kleur ?? o.kleur ?? 0x2a0f3c) }, punt: { value: new THREE.Color(w.punt ?? o.punt ?? 0x7a3ab0) }, dekking: { value: 0 } },
      vertexShader: 'attribute float u, v; varying float fu, fv; void main(){ fu = u; fv = v; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 kleur, punt; uniform float dekking; varying float fu, fv; void main(){ float a = dekking * smoothstep(0., .1, fu) * pow(1. - fu, 1.15) * (1. - fv * fv); vec3 c = mix(kleur, punt, fu); gl_FragColor = vec4(c * a, a); }',
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor
    });
    const mesh = new THREE.Mesh(geo, m); mesh.layers.set(FX); mesh.frustumCulled = false; mesh.renderOrder = 3; fig.wortel.add(mesh);
    items.push({ w, pos, geo, m, mesh });
  }
  let fase = 0, kracht = 1, sleep = 0;
  fig.regelaar(naam + 'Kracht', 1, () => {}); fig.regelaar(naam + 'Sleep', 0, () => {});
  fig.regelaar(naam, 0, (x, pose) => { fase = x; kracht = pose[naam + 'Kracht'] ?? (o.kracht ?? 1); sleep = pose[naam + 'Sleep'] ?? 0; });
  fig.dynamisch.push(() => {
    for (const it of items) {
      const w = it.w, basis = fig.plek(w.bot, w.plek || [0, 0, 0]), L = (w.lengte ?? 1) * (.6 + .4 * Math.min(2, kracht)), ri = v3(w.richting || [0, 1, 0]).normalize();
      const zij = new V3().crossVectors(ri, C).normalize(), B = w.breedte ?? .16, amp = w.golf ?? .18, h = (w.fase ?? 0) * TAU, rondes = w.rondes ?? 1;
      const punt = s => basis.clone().addScaledVector(ri, L * s).addScaledVector(zij, Math.sin(TAU * (1.25 * s - fase * rondes) + h) * amp * s).addScaledVector(C, Math.cos(TAU * (.9 * s - fase * rondes) + h) * amp * .35 * s).add(new V3(0, 0, -sleep * s * s * L));
      for (let i = 0; i <= N; i++) {
        const s = i / N, c = punt(s), t = punt(Math.min(1, s + .03)).sub(punt(Math.max(0, s - .03))).normalize(), d = new V3().crossVectors(t, C).normalize(), br = B * (.5 + 1.2 * s - 1.5 * s * s);
        it.pos.set([c.x - d.x * br, c.y - d.y * br, c.z - d.z * br, c.x + d.x * br, c.y + d.y * br, c.z + d.z * br], i * 6);
      }
      it.geo.attributes.position.needsUpdate = true; it.m.uniforms.dekking.value = Math.min(1, (w.dekking ?? o.dekking ?? .75) * kracht); it.mesh.visible = kracht > .03;
    }
  });
  return items;
}
/** aura(fig, naam, bot, kleur, maat, sterkte, { achter, pos }): zachte gloed achter de figuur (wordt door het lijf afgedekt). Regelaar naam = sterkte (1 = gewoon). */
export function aura(fig, naam, bot, kleur, maat, sterkte, o = {}) {
  const g = gloed(kleur, maat, sterkte, { kern: o.kern ?? .001 }), c = NAAR_CAMERA, d = o.achter ?? 1.5, p = o.pos ?? [0, 0, 0];
  g.position.set(p[0] - c[0] * d, p[1] - c[1] * d, p[2] - c[2] * d); g.renderOrder = 1; fig.hang(bot, g);
  fig.regelaar(naam, 1, w => { g.scale.setScalar(maat * (.85 + .15 * w)); g.material.uniforms.sterkte.value = Math.min(1, sterkte * w); g.visible = w > .02; });
  return g;
}
/** lichtpunt(fig, naam, bot, plek, kleur, maat, sterkte, o): een gloed op een bot met een regelaar voor de sterkte (flits, klap, oplichtend oog). */
export function lichtpunt(fig, naam, bot, plek, kleur, maat, sterkte = 0, o = {}) {
  const g = gloed(kleur, maat, sterkte, o); g.position.set(...plek); fig.hang(bot, g);
  fig.regelaar(naam, sterkte, w => { g.visible = w > .02; g.scale.setScalar(maat * (.6 + .4 * Math.min(2, w))); g.material.uniforms.sterkte.value = Math.min(1, w); });
  return g;
}
