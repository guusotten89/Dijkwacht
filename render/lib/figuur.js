/* Dijkwacht renderpijplijn: bouwstenen voor gestileerde 3D-figuren.
   Modelruimte: +Y omhoog, +Z vooruit (de kijkrichting van de figuur), +X is de linkerkant van de figuur.
   Op het toneel kijkt de figuur naar rechts en is hij 30 graden naar de camera gedraaid:
   kant R (x < 0) is dan de camerakant, kant L (x > 0) de verre kant. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE };

const V3 = THREE.Vector3, Q = THREE.Quaternion;
/* Camerastand (ook gebruikt door toneel.js): HOEK graden boven de horizon; de figuur is DRAAI graden om zijn as gedraaid (90 - DRAAI naar de camera toe). */
export const HOEK = 32, DRAAI = 60;
/** richting naar de camera in modelruimte: handig om wapens met hun brede kant naar de kijker te houden. */
export const NAAR_CAMERA = (() => { const h = HOEK * Math.PI / 180, d = DRAAI * Math.PI / 180; return [-Math.cos(h) * Math.sin(d), Math.sin(h), Math.cos(h) * Math.cos(d)]; })();
export const TAU = Math.PI * 2;
export const v3 = a => new V3(a[0], a[1], a[2]);

/* ---------- materialen ---------- */
const matVoorraad = new Map();
/** mat(kleur, { ruw, metaal, spiegel, gloei, gloeikleur, dubbel, vlak }) geeft een gedeeld MeshStandardMaterial. */
export function mat(kleur, o = {}) {
  const sleutel = kleur + JSON.stringify(o);
  if (matVoorraad.has(sleutel)) return matVoorraad.get(sleutel);
  const m = new THREE.MeshStandardMaterial({
    color: kleur, roughness: o.ruw ?? .72, metalness: o.metaal ?? 0,
    envMapIntensity: o.spiegel ?? (o.metaal ? 1.15 : .3), side: o.dubbel ? THREE.DoubleSide : THREE.FrontSide, flatShading: !!o.vlak
  });
  if (o.gloei) { m.emissive = new THREE.Color(o.gloeikleur ?? kleur); m.emissiveIntensity = o.gloei; }
  matVoorraad.set(sleutel, m);
  return m;
}
export const stof = (k, o) => mat(k, { ruw: .9, spiegel: .18, ...o });           // doek, wol, haar
export const leer = (k, o) => mat(k, { ruw: .58, spiegel: .3, ...o });
export const metaal = (k, o) => mat(k, { ruw: .42, metaal: .55, spiegel: .6, ...o });   // staal, goud: glans zonder spiegelbol
export const glans = (k, o) => mat(k, { ruw: .16, spiegel: .9, ...o });          // ogen, glas, edelsteen
export const lichtgevend = (k, sterkte = 1.4, o) => mat(k, { ruw: .35, gloei: sterkte, ...o });

/* Effectlaag (laag 1): doorzichtige gloed en flitsen. Die krijgen geen omlijning en werpen geen schaduw. */
export const FX = 1;
const gloedGeo = new THREE.PlaneGeometry(1, 1);
/** Een zachte lichtvlek die altijd naar de camera kijkt. sterkte 0..1, kern = fel middelpunt. */
export function gloed(kleur, maat = 1, sterkte = .7, o = {}) {
  const m = new THREE.ShaderMaterial({
    uniforms: { kleur: { value: new THREE.Color(kleur) }, sterkte: { value: sterkte }, kern: { value: o.kern ?? .25 }, stralen: { value: o.stralen ?? 0 } },
    vertexShader: 'varying vec2 u; void main(){ u = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec3 kleur; uniform float sterkte, kern, stralen; varying vec2 u;
      void main(){ float r = length(u); float a = smoothstep(1., 0., r); a = a * a;
        if (stralen > 0.) { float h = atan(u.y, u.x); a *= .55 + .45 * pow(abs(cos(h * stralen * .5)), 6.); a += .6 * smoothstep(1., 0., r) * pow(abs(cos(h * stralen * .5)), 40.); }
        float k = smoothstep(kern, 0., r);
        vec3 c = mix(kleur, vec3(1.), k * .85); float al = clamp((a + k) * sterkte, 0., 1.);
        gl_FragColor = vec4(c * al, al * .9); }`,
    transparent: true, depthWrite: false, depthTest: o.diepte !== false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor
  });
  const p = new THREE.Mesh(gloedGeo, m); p.scale.setScalar(maat); p.layers.set(FX); p.userData.bord = true; p.userData.maat = maat; p.renderOrder = 5;
  return p;
}
/** Doorzichtig effectmateriaal voor vegen en schokgolven (laag 1). */
export function fxMat(kleur, dekking = .6) {
  return new THREE.MeshBasicMaterial({ color: kleur, transparent: true, opacity: dekking, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: false });
}

/* ---------- vormen ---------- */
function plaats(m, o = {}) {
  if (o.pos) m.position.set(...o.pos);
  if (o.rot) m.rotation.set(...o.rot);
  if (o.schaal != null) Array.isArray(o.schaal) ? m.scale.set(...o.schaal) : m.scale.setScalar(o.schaal);
  if (o.naam) m.name = o.naam;
  if (o.fx) { m.layers.set(FX); m.castShadow = false; m.receiveShadow = false; }
  return m;
}
function vorm(geo, m, o) { const x = new THREE.Mesh(geo, m); x.castShadow = !(o && o.schaduw === false); x.receiveShadow = true; return plaats(x, o); }
export const bol = (r, m, o) => vorm(new THREE.SphereGeometry(r, 28, 20), m, o);
/** capsule langs Y; lengte is het rechte stuk, de bolle einden komen er bij. */
export const capsule = (r, lengte, m, o) => vorm(new THREE.CapsuleGeometry(r, lengte, 8, 20), m, o);
export const doos = (b, h, d, m, o = {}) => vorm(new RoundedBoxGeometry(b, h, d, 4, Math.min(o.rond ?? .04, b / 2, h / 2, d / 2)), m, o);
export const cilinder = (rBoven, rOnder, h, m, o = {}) => vorm(new THREE.CylinderGeometry(rBoven, rOnder, h, o.zijden ?? 24, 1, !!o.open), m, o);
export const kegel = (r, h, m, o = {}) => vorm(new THREE.ConeGeometry(r, h, o.zijden ?? 24), m, o);
export const ring = (R, r, m, o = {}) => vorm(new THREE.TorusGeometry(R, r, 10, o.zijden ?? 32, o.boog ?? TAU), m, o);
/** bolstuk: een uitsnede van een bolschil. lengte = [van, tot] rond de as (0 = recht naar voren, +Z), breedte = [van, tot] vanaf de bovenpool (rad). */
export function bolstuk(r, m, lengte, breedte, o) { return vorm(new THREE.SphereGeometry(r, 24, 16, Math.PI / 2 + lengte[0], lengte[1] - lengte[0], breedte[0], breedte[1] - breedte[0]), m, o); }
/** bolkap: een stuk bolschil (kap, helm, kom). hoek = hoe ver de schil vanaf de pool naar beneden loopt (rad), opening = uitsparing rond +Z (rad). */
export function bolkap(r, m, o = {}) {
  const gat = o.opening ?? 0;
  return vorm(new THREE.SphereGeometry(r, 32, 20, Math.PI / 2 + gat / 2, TAU - gat, o.van ?? 0, o.hoek ?? Math.PI / 2), m, o);
}
/** draaivorm (lathe) rond Y. profiel = [[straal, hoogte], ...] van onder naar boven; standaard vloeiend gemaakt. */
export function draai(profiel, m, o = {}) {
  let p = profiel.map(q => new THREE.Vector2(Math.max(q[0], .0001), q[1]));
  if (o.glad !== false && p.length > 2) p = new THREE.SplineCurve(p).getPoints(o.stappen ?? 28).map(q => new THREE.Vector2(Math.max(q.x, .0001), q.y));
  return vorm(new THREE.LatheGeometry(p, o.zijden ?? 32, o.start ?? 0, o.boog ?? TAU), m, o);
}
/** omtrek (2D) naar THREE.Shape. punten = [[x,y], ...]; een punt [x, y, cx, cy] maakt een kromme via het stuurpunt (cx, cy). */
export function omtrek(punten) {
  const s = new THREE.Shape(); s.moveTo(punten[0][0], punten[0][1]);
  for (let i = 1; i < punten.length; i++) { const q = punten[i]; q.length > 2 ? s.quadraticCurveTo(q[2], q[3], q[0], q[1]) : s.lineTo(q[0], q[1]); }
  s.closePath(); return s;
}
/** pers (extrude): een platte omtrek met dikte langs Z, gecentreerd, met afgeronde rand. */
export function pers(punten, dikte, m, o = {}) {
  const s = punten.isShape ? punten : omtrek(punten), rand = o.rand ?? Math.min(.02, dikte * .45);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, dikte - 2 * rand), bevelEnabled: rand > 0, bevelThickness: rand, bevelSize: rand, bevelSegments: 2, curveSegments: 14 });
  g.translate(0, 0, -(dikte - 2 * rand) / 2);
  return vorm(g, m, o);
}
/** buis langs een vloeiende lijn door 3D-punten. */
export function buis(punten, r, m, o = {}) {
  const lijn = new THREE.CatmullRomCurve3(punten.map(v3), !!o.gesloten, 'catmullrom', .5);
  return vorm(new THREE.TubeGeometry(lijn, o.stappen ?? punten.length * 6, r, 10, !!o.gesloten), m, o);
}
/** sterpunten voor pers(): n punten, buitenstraal R, binnenstraal r. */
export function sterpunten(n, R, r) { const p = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + Math.PI / 2, s = i % 2 ? r : R; p.push([Math.cos(a) * s, Math.sin(a) * s]); } return p; }
export const ster = (R, m, o = {}) => pers(sterpunten(o.punten ?? 4, R, R * (o.binnen ?? .38)), o.dikte ?? R * .35, m, { rand: R * .08, ...o });
export function groep(o, ...kinderen) { const g = new THREE.Group(); for (const k of kinderen.flat()) if (k) g.add(k); return plaats(g, o); }
/** richt(obj, { x, y, z }): draai een onderdeel zo dat zijn eigen assen langs de gegeven richtingen (in de ruimte van zijn ouder) liggen. Twee assen volstaan. */
export function richt(obj, as) {
  let x = as.x && v3(as.x).normalize(), y = as.y && v3(as.y).normalize(), z = as.z && v3(as.z).normalize();
  if (!x) x = new V3().crossVectors(y, z).normalize(); if (!y) y = new V3().crossVectors(z, x).normalize(); if (!z) z = new V3().crossVectors(x, y).normalize();
  obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); return obj;
}

/* ---------- het skelet ---------- */
const E = new THREE.Euler(), q1 = new Q(), q2 = new Q(), a1 = new V3(), a2 = new V3(), a3 = new V3();
const X_AS = new V3(1, 0, 0);
const gewaarschuwd = new Set();

export class Figuur {
  constructor() {
    this.wortel = new THREE.Group(); this.wortel.name = 'wortel';
    this.g = { wortel: this.wortel };            // gewrichten op naam
    this.info = { wortel: { soort: 'vrij', zijde: 1, richting: 1, rustP: new V3(), rustQ: new Q() } };
    this.iks = {}; this.kettingen = []; this.regelaars = {}; this.dynamisch = []; this.maten = {};
  }
  /** bot(naam, ouder, plek, { soort, zijde, richting, rust })
      soort 'vrij'      pose = [rx, ry, rz] (volgorde Y, X, Z) of { r: [..], p: [dx, dy, dz], s: schaal }
      soort 'schouder'  pose = [zwaai, spreid, draai]: zwaai > 0 is naar voren, spreid > 0 van het lijf af, draai > 0 naar binnen. Het bot wijst in rust omlaag.
      soort 'scharnier' pose = buiging (rad); richting -1 buigt naar voren (elleboog), +1 naar achteren (knie).
      rust = [rx, ry, rz] of as = { y: [..], z: [..] } legt de rusthouding vast (zie richt). */
  bot(naam, ouder, plek = [0, 0, 0], o = {}) {
    if (!this.g[ouder]) throw new Error('bot ' + naam + ': ouder ' + ouder + ' bestaat niet');
    const b = new THREE.Group(); b.name = naam; b.position.set(...plek); if (o.rust) b.rotation.set(...o.rust);
    this.g[ouder].add(b); this.g[naam] = b;
    if (o.as) richt(b, o.as);
    this.info[naam] = { soort: o.soort || 'vrij', zijde: o.zijde || 1, richting: o.richting || 1, rustP: b.position.clone(), rustQ: b.quaternion.clone() };
    return b;
  }
  /** hang(gewricht, ...onderdelen): maak onderdelen vast aan een gewricht. */
  hang(naam, ...dingen) { if (!this.g[naam]) throw new Error('hang: gewricht ' + naam + ' bestaat niet'); for (const d of dingen.flat(3)) if (d) this.g[naam].add(d); return this; }
  /** ik(naam, { boven, onder, eind, knik, vloer, standaard }): een keten van twee botten die een doel grijpt.
      knik = richting (modelruimte) waarheen knie of elleboog wijst. vloer = het eindgewricht blijft vlak ten opzichte van de grond.
      standaard = staat altijd aan, met de rustplek als doel (benen). Pose: [dx, dy, dz, kantel, draai] vanaf de rustplek,
      of { doel: [x, y, z], in: 'gewricht', g: gewicht 0..1, knik: [..] }, of false om de keten los te laten (dan gelden de gewone hoeken).
      Stand van het eindgewricht: wijs: [dx, dy, dz] laat de +Z van de hand (de as van het wapen) die kant op wijzen (modelruimte), met op: [..] als
      richting voor de +Y van de hand (standaard naar de camera, zodat een kling zijn brede kant toont); of richt: [rx, ry, rz]; voeten: kantel, draai. */
  ik(naam, o) { this.iks[naam] = { ...o, knik: v3(o.knik || [0, 0, 1]) }; return this; }
  /** ketting(naam, { schakels, traag, sleep, max, wijs, waai, wind, golven }): botten die nadeinen (cape, pluim, vlecht, staart).
      wijs -1 = hangt omlaag langs -Y, +1 = staat omhoog langs +Y. sleep = uitwijking per eenheid snelheid, traag = vertraging per schakel (s). */
  ketting(naam, o) { this.kettingen.push({ naam, traag: .045, sleep: .16, max: .75, wijs: -1, waai: 0, wind: 0, golven: 1, ...o }); return this; }
  /** regelaar(naam, standaard, fn): een eigen knop in de pose, bijvoorbeeld trek van de boogpees of de sterkte van een flits. */
  regelaar(naam, standaard, fn) { this.regelaars[naam] = { standaard, fn }; return this; }

  klaar() {      // rustplekken van de ik-ketens vastleggen
    this.wortel.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(this.wortel.matrixWorld).invert();
    for (const k of Object.values(this.iks)) {
      k.rust = k.rustplek ? v3(k.rustplek) : new V3().setFromMatrixPosition(this.g[k.eind].matrixWorld).applyMatrix4(inv);
      k.a = this.g[k.onder].position.length(); k.b = this.g[k.eind].position.length();
      k.u0 = this.g[k.onder].position.clone().normalize(); k.v0 = this.g[k.eind].position.clone().normalize();
    }
    return this;
  }

  /** zet(pose): alle gewrichten naar rust en dan de pose toepassen (hoeken, regelaars, ik). */
  zet(pose = {}) {
    for (const n in this.g) { const b = this.g[n], i = this.info[n]; b.position.copy(i.rustP); b.quaternion.copy(i.rustQ); b.scale.setScalar(1); }
    for (const n in pose) {
      const w = pose[n];
      if (this.iks[n] || this.regelaars[n] || w == null || n === 'demp') continue;      // demp: { ketting: 0..1 } dempt het nadeinen, zie speel
      const b = this.g[n], i = this.info[n];
      if (!b) { if (!gewaarschuwd.has(n)) { gewaarschuwd.add(n); console.warn('pose: onbekend gewricht of regelaar "' + n + '"'); } continue; }
      if (i.soort === 'schouder') { E.set(-w[0], -i.zijde * (w[2] || 0), i.zijde * (w[1] || 0), 'XZY'); b.quaternion.multiply(q1.setFromEuler(E)); }
      else if (i.soort === 'scharnier') { b.quaternion.multiply(q1.setFromAxisAngle(X_AS, i.richting * w)); }
      else {
        const r = Array.isArray(w) ? w : w.r;
        if (r) { E.set(r[0] || 0, r[1] || 0, r[2] || 0, 'YXZ'); b.quaternion.multiply(q1.setFromEuler(E)); }
        if (w.p) b.position.add(a1.set(w.p[0], w.p[1], w.p[2]));
        if (w.s != null) Array.isArray(w.s) ? b.scale.set(...w.s) : b.scale.setScalar(w.s);
      }
    }
    for (const n in this.regelaars) { const r = this.regelaars[n]; r.fn(pose[n] ?? r.standaard, pose); }
    this.wortel.updateMatrixWorld(true);
    for (const n in this.iks) {
      const k = this.iks[n]; let w = pose[n];
      if (w === undefined) w = k.standaard ? [0, 0, 0] : false;
      if (!w) continue;
      this._los(k, Array.isArray(w) ? { doel: [k.rust.x + (w[0] || 0), k.rust.y + (w[1] || 0), k.rust.z + (w[2] || 0)], kantel: w[3], draai: w[4] } : w);
    }
    this.wortel.updateMatrixWorld(true);
    return this;
  }

  _los(k, w) {      // twee botten naar een doel (analytisch), in wereldruimte
    const g = w.g ?? 1; if (g <= 0) return;
    const B = this.g[k.boven], O = this.g[k.onder], Ei = this.g[k.eind];
    const T = v3(w.doel).applyMatrix4(this.g[w.in || 'wortel'].matrixWorld);
    if (w.naar && w.mix > 0) T.lerp(v3(w.naar.doel).applyMatrix4(this.g[w.naar.in || 'wortel'].matrixWorld), w.mix);
    const A = new V3().setFromMatrixPosition(B.matrixWorld);
    const wq = this.wortel.getWorldQuaternion(new Q()), schaal = this.wortel.getWorldScale(new V3()).x;
    const a = k.a * schaal, b = k.b * schaal;
    const naar = T.clone().sub(A); let d = naar.length(); const dn = naar.clone().normalize();
    d = Math.min(Math.max(d, Math.abs(a - b) + 1e-4), (a + b) * .9995);
    const knik = (w.knik ? v3(w.knik) : k.knik.clone()).applyQuaternion(wq);
    const dwars = knik.sub(dn.clone().multiplyScalar(knik.dot(dn))).normalize();
    const cosA = (a * a + d * d - b * b) / (2 * a * d), sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const Ep = A.clone().add(dn.clone().multiplyScalar(a * cosA)).add(dwars.clone().multiplyScalar(a * sinA));     // knie of elleboog
    const Tp = A.clone().add(dn.clone().multiplyScalar(d));
    const dirB = Ep.clone().sub(A).normalize(), dirO = Tp.clone().sub(Ep).normalize();
    const oq = B.parent.getWorldQuaternion(new Q());
    const los = teken => {
      const qa = new Q().setFromUnitVectors(k.u0.clone().applyQuaternion(oq), dirB).multiply(oq);      // u0 ligt nu langs dirB
      const as = new V3().crossVectors(dirB, dirO).multiplyScalar(teken); if (as.lengthSq() < 1e-10) as.copy(dwars).cross(dirB); as.normalize();
      const x1 = new V3(1, 0, 0).applyQuaternion(qa), rol = Math.atan2(new V3().crossVectors(x1, as).dot(dirB), x1.dot(as));
      const qb = new Q().setFromAxisAngle(dirB, rol).multiply(qa);
      const lok = dirO.clone().applyQuaternion(qb.clone().invert());
      const hoek = Math.atan2(lok.z, lok.y) - Math.atan2(k.v0.z, k.v0.y);
      return { qb, hoek: Math.atan2(Math.sin(hoek), Math.cos(hoek)) };
    };
    let r = los(1); const wil = this.info[k.onder].richting;
    if (Math.sign(r.hoek) !== wil && Math.abs(r.hoek) > 1e-4) r = los(-1);
    const qB = oq.clone().invert().multiply(r.qb), qO = new Q().setFromAxisAngle(X_AS, r.hoek);
    if (g < 1) { B.quaternion.slerp(qB, g); O.quaternion.slerp(qO, g); } else { B.quaternion.copy(qB); O.quaternion.copy(qO); }
    // stand van het eindgewricht (voet, hand met wapen) ten opzichte van het model in plaats van de onderarm
    let stand = null;
    if (w.wijs) {
      const z = v3(w.wijs).normalize(), op = v3(w.op || NAAR_CAMERA), x = new V3().crossVectors(op, z);
      if (x.lengthSq() < 1e-6) x.crossVectors(new V3(0, 0, 1), z); x.normalize();
      stand = new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, new V3().crossVectors(z, x), z));
    } else if (w.richt) { E.set(w.richt[0] || 0, w.richt[1] || 0, w.richt[2] || 0, 'YXZ'); stand = new Q().setFromEuler(E); }
    else if (k.vloer) { E.set(w.kantel || 0, w.draai || 0, 0, 'YXZ'); stand = new Q().setFromEuler(E); }
    if (stand) {
      B.updateWorldMatrix(true, true);
      const doel = O.getWorldQuaternion(new Q()).invert().multiply(wq).multiply(stand);
      if (g < 1) Ei.quaternion.slerp(doel, g); else Ei.quaternion.copy(doel);
    }
    B.updateWorldMatrix(false, true);
  }

  /** speel(anim, t): zet de figuur op tijd t (s) van een animatie { duur, lus, pose(q, fig), snelheid }, met nadeinende kettingen. */
  speel(anim, t) {
    const duur = anim.duur, fase = tt => anim.lus ? ((tt / duur) % 1 + 1) % 1 : Math.min(1, Math.max(0, tt / duur));
    const plekken = new Map(), h = Math.min(.03, duur / 24);
    const meet = tt => {
      const sl = Math.round(tt * 1e4); if (plekken.has(sl)) return plekken.get(sl);
      this.zet(anim.pose(fase(tt), this));
      const r = {}; for (const k of this.kettingen) r[k.naam] = new V3().setFromMatrixPosition(this.g[k.schakels[0]].matrixWorld);
      plekken.set(sl, r); return r;
    };
    const snel = [];
    for (const k of this.kettingen) {
      const lijst = [];
      for (let i = 0; i < k.schakels.length; i++) { const tt = t - (i + .5) * k.traag; lijst.push(meet(tt)[k.naam].clone().sub(meet(tt - h)[k.naam]).divideScalar(h)); }
      snel.push(lijst);
    }
    const q = fase(t), pose = anim.pose(q, this);
    this.zet(pose);
    const wq = this.wortel.getWorldQuaternion(new Q()), schaal = this.wortel.getWorldScale(new V3()).x;
    const vaart = anim.snelheid ? v3(anim.snelheid).applyQuaternion(wq).multiplyScalar(schaal) : null;
    this.kettingen.forEach((k, ki) => {
      let oq = this.g[k.schakels[0]].parent.getWorldQuaternion(new Q());
      const kracht = (pose.demp && pose.demp[k.naam]) ?? 1;
      k.schakels.forEach((naam, i) => {
        const b = this.g[naam], v = snel[ki][i].clone(); if (vaart) v.add(vaart);
        v.divideScalar(schaal).applyQuaternion(q2.copy(oq).multiply(b.quaternion).invert());
        const stijf = (k.stijf ? k.stijf[Math.min(i, k.stijf.length - 1)] : 1) * kracht;
        let rx = -k.wijs * k.sleep * v.z * stijf, rz = k.wijs * k.sleep * v.x * stijf;
        if (k.waai) rx += k.waai * Math.max(0, -v.y) * stijf;      // doek bolt op als het lijf zakt
        if (k.wind && anim.lus) { const w = Math.sin(TAU * (k.golven * q - i * .17)) * k.wind * stijf; rx += w; rz += w * (k.windZ ?? .4); }
        rx = Math.max(-k.max, Math.min(k.max, rx)); rz = Math.max(-k.max, Math.min(k.max, rz));
        E.set(rx, 0, rz, 'XYZ'); b.quaternion.multiply(q1.setFromEuler(E));
        oq = oq.clone().multiply(b.quaternion);
      });
    });
    this.wortel.updateMatrixWorld(true);
    for (const d of this.dynamisch) d(this);
    return pose;
  }
  /** plek van een gewricht in modelruimte (handig bij het ontwerpen en controleren). */
  plek(naam, lokaal = [0, 0, 0]) { return v3(lokaal).applyMatrix4(this.g[naam].matrixWorld).applyMatrix4(new THREE.Matrix4().copy(this.wortel.matrixWorld).invert()); }
}

/* ---------- vormen die een ketting volgen ---------- */
function kettingpunten(fig, schakels, extra) {
  const inv = new THREE.Matrix4().copy(fig.wortel.matrixWorld).invert(), p = [], dw = [], nm = [];
  for (const n of schakels) {
    const m = new THREE.Matrix4().multiplyMatrices(inv, fig.g[n].matrixWorld);
    p.push(new V3().setFromMatrixPosition(m)); dw.push(new V3().setFromMatrixColumn(m, 0).normalize()); nm.push(new V3().setFromMatrixColumn(m, 2).normalize());
  }
  if (extra) { const n = schakels[schakels.length - 1], m = new THREE.Matrix4().multiplyMatrices(inv, fig.g[n].matrixWorld); p.push(v3(extra).applyMatrix4(m)); dw.push(dw[dw.length - 1].clone()); nm.push(nm[nm.length - 1].clone()); }
  return { p, dw, nm };
}
const tussen = (lijst, u) => { const n = lijst.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i; return lijst[i] + (lijst[i + 1] - lijst[i]) * f; };
/** lint(fig, schakels, { breedtes, bol, mat, punt, dikte }): een doek (cape, vaandel, sjerp) dat de botten van een ketting volgt.
    breedtes = halve breedte per schakel, bol = hoe ver het midden naar achteren bolt, punt = plek van de onderrand in het laatste bot. */
export function lint(fig, schakels, o) {
  const N = o.stappen ?? 14, M = o.kolommen ?? 9, geo = new THREE.BufferGeometry();
  const pos = new Float32Array((N + 1) * (M + 1) * 3), idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, o.mat); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; fig.wortel.add(mesh);
  const rand = o.rand ?? 0;
  fig.dynamisch.push(() => {
    const { p, dw, nm } = kettingpunten(fig, schakels, o.punt), lijn = new THREE.CatmullRomCurve3(p, false, 'centripetal');
    const n = p.length - 1;
    for (let i = 0; i <= N; i++) {
      const u = i / N, c = lijn.getPoint(u), k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k;
      const x = dw[k].clone().lerp(dw[k + 1], f).normalize(), z = nm[k].clone().lerp(nm[k + 1], f).normalize();
      const br = tussen(o.breedtes, u), bolling = o.bol ? tussen(Array.isArray(o.bol) ? o.bol : [o.bol, o.bol], u) : 0;
      for (let j = 0; j <= M; j++) {
        const s = j / M * 2 - 1, golf = rand && i === N ? Math.cos(s * Math.PI * (o.schulpen ?? 3)) * rand : 0;
        const q = c.clone().addScaledVector(x, s * br).addScaledVector(z, -bolling * (1 - s * s) + (o.plooi ? Math.cos(s * Math.PI * 3) * o.plooi * u : 0));
        if (golf) q.addScaledVector(lijn.getTangent(1), golf);
        pos.set([q.x, q.y, q.z], (i * (M + 1) + j) * 3);
      }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  });
  return mesh;
}
/** slang(fig, schakels, { stralen, mat, punt, vorm }): een taps toelopende buis langs een ketting (pluim, vlecht, staart, hoedpunt).
    stralen = dikte per schakel, vorm = [zijwaarts, voor-achter] om de doorsnede plat te maken, punt = uiteinde in het laatste bot. */
export function slang(fig, schakels, o) {
  const N = o.stappen ?? 14, M = o.zijden ?? 12, geo = new THREE.BufferGeometry();
  const pos = new Float32Array(((N + 1) * (M + 1) + 2) * 3), idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const kop = (N + 1) * (M + 1), staart = kop + 1;
  for (let j = 0; j < M; j++) { idx.push(kop, j + 1, j); idx.push(staart, N * (M + 1) + j, N * (M + 1) + j + 1); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, o.mat); mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false; fig.wortel.add(mesh);
  fig.dynamisch.push(() => {
    const { p, dw } = kettingpunten(fig, schakels, o.punt), lijn = new THREE.CatmullRomCurve3(p, false, 'centripetal');
    const n = p.length - 1; let vorigX = null;
    for (let i = 0; i <= N; i++) {
      const u = i / N, c = lijn.getPoint(u), t = lijn.getTangent(u), k = Math.min(n - 1, Math.floor(u * n)), f = u * n - k;
      let x = dw[k].clone().lerp(dw[k + 1], f); x.addScaledVector(t, -x.dot(t)); if (x.lengthSq() < 1e-6) x = vorigX || new V3(1, 0, 0); x.normalize(); vorigX = x;
      const y = new V3().crossVectors(t, x), r = tussen(o.stralen, u), vx = o.vorm ? o.vorm[0] : 1, vy = o.vorm ? o.vorm[1] : 1;
      for (let j = 0; j <= M; j++) { const a = j / M * TAU, q = c.clone().addScaledVector(x, Math.cos(a) * r * vx).addScaledVector(y, Math.sin(a) * r * vy); pos.set([q.x, q.y, q.z], (i * (M + 1) + j) * 3); }
      if (i === 0) pos.set([c.x - t.x * r * .6, c.y - t.y * r * .6, c.z - t.z * r * .6], kop * 3);
      if (i === N) pos.set([c.x + t.x * r * 1.2, c.y + t.y * r * 1.2, c.z + t.z * r * 1.2], staart * 3);
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  });
  return mesh;
}
/** kettingbotten(fig, naam, ouder, plek, n, lengte, rust): maak n botten achter elkaar; geeft de namen terug. wijs -1 = elk bot hangt onder het vorige. */
export function kettingbotten(fig, naam, ouder, plek, n, lengte, o = {}) {
  const namen = [], wijs = o.wijs ?? -1;
  for (let i = 0; i < n; i++) {
    const nm = naam + (i + 1), len = Array.isArray(lengte) ? lengte[i - 1] : lengte;
    fig.bot(nm, i ? namen[i - 1] : ouder, i ? [0, wijs * len, 0] : plek, { rust: i ? (o.krul ? [o.krul[0] || 0, 0, o.krul[1] || 0] : undefined) : o.rust });
    namen.push(nm);
  }
  return namen;
}

/* ---------- effecten ---------- */
/** spoor(fig, naam, pose, gewricht, van, tot, q0, q1): een veeg die precies de baan van een wapen volgt (laag 1, zonder omlijning).
    pose = de posefunctie van de animatie, van/tot = twee punten in het gewricht (voet en punt van de kling), q0..q1 = het stuk van de animatie.
    In de pose zet je daarna naam: q; de kop van de veeg loopt dan met het wapen mee. Zonder die waarde is de veeg onzichtbaar. */
export function spoor(fig, naam, pose, gewricht, van, tot, q0, q1, o = {}) {
  const N = o.stappen ?? 28, pos = [], uu = [], vv = [], idx = [];
  const inv = new THREE.Matrix4(); fig.regelaar(naam, -1, () => {});
  for (let i = 0; i <= N; i++) {
    const q = q0 + (q1 - q0) * i / N; fig.zet(pose(q, fig)); inv.copy(fig.wortel.matrixWorld).invert();
    const a = v3(van).applyMatrix4(fig.g[gewricht].matrixWorld).applyMatrix4(inv), b = v3(tot).applyMatrix4(fig.g[gewricht].matrixWorld).applyMatrix4(inv);
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z); uu.push(q, q); vv.push(0, 1);
    if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  fig.zet({});
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('q', new THREE.Float32BufferAttribute(uu, 1)); geo.setAttribute('v', new THREE.Float32BufferAttribute(vv, 1)); geo.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    uniforms: { kleur: { value: new THREE.Color(o.kleur ?? 0xffffff) }, kop: { value: -1 }, staart: { value: o.staart ?? (q1 - q0) * .8 }, dekking: { value: o.dekking ?? .8 } },
    vertexShader: 'attribute float q, v; varying float fq, fv; void main(){ fq = q; fv = v; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 kleur; uniform float kop, staart, dekking; varying float fq, fv; void main(){ float a = fq <= kop ? smoothstep(kop - staart, kop, fq) : 0.; a *= a * dekking * smoothstep(0., .55, fv) * (.55 + .45 * smoothstep(.75, 1., fv)); gl_FragColor = vec4(kleur * a, a); }',
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor
  });
  const mesh = new THREE.Mesh(geo, m); mesh.layers.set(FX); mesh.frustumCulled = false; mesh.renderOrder = 4; fig.wortel.add(mesh);
  fig.regelaar(naam, -1, w => { m.uniforms.kop.value = w; mesh.visible = w > q0 && w < q1 + m.uniforms.staart.value; if (w > q1) { m.uniforms.kop.value = q1; m.uniforms.dekking.value = (o.dekking ?? .8) * Math.max(0, 1 - (w - q1) / m.uniforms.staart.value); } else m.uniforms.dekking.value = o.dekking ?? .8; });
  return mesh;
}
/** staaf tussen twee punten (pees, touw, ketting); zetStaaf verplaatst hem. */
export function staaf(r, m, o) { const s = vorm(new THREE.CylinderGeometry(r, r, 1, 8), m, o); s.userData.staaf = true; return s; }
export function zetStaaf(s, a, b) { const A = v3(a), B = v3(b), d = B.clone().sub(A); s.position.copy(A).addScaledVector(d, .5); s.scale.set(1, Math.max(1e-4, d.length()), 1); s.quaternion.setFromUnitVectors(new V3(0, 1, 0), d.normalize()); return s; }
