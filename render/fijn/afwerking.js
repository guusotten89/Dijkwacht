/* Afwerking van de landschapsplaten: hemellicht (HDR), vlakke spiegeling in water en ijs, licht door blad heen, zonnebundels, grote en kleine omgevingsschaduw en filmische kleur.
   kern.js roept dit aan; per thema bij te stellen met thema.fijn = { spiegel, doorschijn, bundel, hemel, film, ver } (elk 0..1.5, standaard 1). */
import * as THREE from 'three';
const lin = c => new THREE.Color(c);

/* ---------- HDR hemel: gekleurde lucht met een felle zon en zachte wolken, als omgevingslicht voor alle materialen ---------- */
export function hemel(renderer, l, richting) {
  const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    uniforms: { lucht: { value: lin(l.lucht ?? 0xdcebff) }, bodem: { value: lin(l.bodem ?? 0x6a7a4a) }, zon: { value: lin(l.zon ?? 0xfff0d2) }, vul: { value: lin(l.vul ?? 0x9db8ff) }, ri: { value: richting } },
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 v; uniform vec3 lucht, bodem, zon, vul, ri;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.98, 78.23, 37.71))) * 43758.5); } float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
      void main(){ vec3 d = normalize(v); float b = d.y, z = max(dot(d, ri), 0.); vec3 top = mix(lucht, vul * vec3(.55, .75, 1.1), .55), kim = mix(lucht, zon, .45) * 1.25;
        vec3 c = b > 0. ? mix(kim, top, pow(b, .55)) : mix(kim * .6, bodem * .55, smoothstep(0., -.25, b)); float w = smoothstep(.5, .78, n(d * 3.4) * .65 + n(d * 7.3) * .35) * smoothstep(.02, .3, b); c = mix(c, vec3(1.7) * mix(vec3(1.), zon, .3), w * .7);
        c += zon * (pow(z, 14.) * 1.1 + pow(z, 420.) * 34.); gl_FragColor = vec4(c * .55, 1.); }` });
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 48, 32), m)); const t = pm.fromScene(s, .015, .1, 60).texture; m.dispose(); return t;
}

/* ---------- licht door blad heen: aan de schaduwkant gloeit een blad na in een warmere, vollere tint ---------- */
export const ZON = { ri: { value: new THREE.Vector3() }, kl: { value: new THREE.Color() }, s: { value: 1 } };
export function doorschijn(scene, sterkte) {
  ZON.s.value = sterkte; scene.traverse(o => { if (!o.isMesh || !o.userData.wind) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (!m.isMeshStandardMaterial || m.userData.fijn) continue; m.userData.fijn = 1; const oud = m.onBeforeCompile, sl = m.customProgramCacheKey();
    m.onBeforeCompile = function (q, r) { oud.call(this, q, r); q.uniforms.zRi = ZON.ri; q.uniforms.zKl = ZON.kl; q.uniforms.zS = ZON.s; q.fragmentShader = 'uniform vec3 zRi, zKl; uniform float zS;\n' + q.fragmentShader.replace('#include <opaque_fragment>', `{ float zn = dot(normal, zRi), za = smoothstep(.35, -.75, zn), zr = pow(1. - clamp(abs(dot(normal, vec3(0., 0., 1.))), 0., 1.), 2.); outgoingLight += pow(diffuseColor.rgb, vec3(.86)) * vec3(1.12, 1.08, .62) * zKl * (za * .30 + zr * .16) * zS; }\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'fijn|' + sl; m.needsUpdate = true; } });
}

/* ---------- vlakke spiegeling: de kaart nog een keer, gezien van onder het water, en die prent met rimpels in het water gelegd ---------- */
export function spiegel(P, k, sterkte) {
  const w = k.waterVlak; if (!w || !w.material.isMeshStandardMaterial || !(sterkte > 0)) return null; const y = w.position.y, r = P.renderer, b = Math.round(P.b / 2), h = Math.round(P.h / 2);
  const T = P.spiegeldoel ||= new THREE.WebGLRenderTarget(b, h, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const c = P.cam.clone(), S = new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * y, 0, 0, 1, 0, 0, 0, 0, 1);      // spiegel de wereld in het watervlak; x omklappen houdt de driehoeken rechtsom
  c.matrixAutoUpdate = false; c.matrixWorldAutoUpdate = false; const F = new THREE.Matrix4().makeScale(-1, 1, 1); c.matrixWorld.copy(S).multiply(P.cam.matrixWorld).multiply(F); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.near = P.cam.near; c.far = P.cam.far; c.updateProjectionMatrix();
  const M = new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse), zicht = w.visible, kl = r.getClearColor(new THREE.Color()).clone(), al = r.getClearAlpha(), klip = r.clippingPlanes; w.visible = false; r.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -y - .06)]; r.setRenderTarget(T); r.setClearColor(0x000000, 0); r.clear(); c.layers.set(0); const uit = []; k.scene.traverse(o => { if (o.isMesh && o.visible && o.material.transparent) { o.visible = false; uit.push(o); } }); r.render(k.scene, c); uit.forEach(o => { o.visible = true; }); r.clippingPlanes = klip; w.visible = zicht; r.setRenderTarget(null); r.setClearColor(kl, al);
  const m = w.material, u = { sT: { value: T.texture }, sM: { value: M }, sS: { value: sterkte }, sL: { value: lin((k.thema.licht || {}).lucht ?? 0xdcebff) } }; m.onBeforeCompile = q => { Object.assign(q.uniforms, u); q.vertexShader = 'varying vec3 sW;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n sW = (modelMatrix * vec4(position, 1.)).xyz;');
    q.fragmentShader = 'varying vec3 sW; uniform sampler2D sT; uniform mat4 sM; uniform float sS; uniform vec3 sL;\n' + q.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 p = sW; float g1 = sin(p.z * 5.1 + sin(p.x * 1.3) * 1.7), g2 = sin(p.z * 11.7 + p.x * 2.1 + sin(p.x * 3.7) * .8); p.x += g1 * .055 + g2 * .03; p.z += g2 * .05;
      vec4 e = sM * vec4(p, 1.); vec2 o = e.xy * .5 + .5; vec4 a = vec4(0.); for (int i = -3; i <= 3; i++) a += texture2D(sT, o + vec2(float(i) * .0006, float(i) * .0011)) * (i == 0 ? .28 : .12); a.rgb = min(a.rgb, vec3(1.4));
      float schuim = smoothstep(.72, .95, min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))); outgoingLight = mix(outgoingLight, a.rgb / max(a.a, .001) * mix(vec3(.92), normalize(diffuseColor.rgb + .2) * 1.55, .45), clamp(a.a, 0., 1.) * .46 * sS * (1. - schuim * .8)); }\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => 'spiegel'; m.needsUpdate = true; return T;
}

/* ---------- de laatste gang: omlijning, twee maten omgevingsschaduw, zonnebundels langs de echte schaduwen, waas en filmische kleur ---------- */
export const FRAG = `precision highp float; precision highp sampler2D; varying vec2 u; uniform sampler2D tK, tD, tS; uniform vec2 px; uniform float ppe, lijn, ao, verz, contrast, bundel, film, ver; uniform vec3 aoKleur, tint, zonkl, oog; uniform vec4 mist, zonhoek; uniform mat4 zM, cM; uniform vec2 half_;
  float D(vec2 o){ return texture2D(tD, u + o * px).r * 189.; }
  vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
  float h2(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  float uitpak(vec4 v){ return dot(v, vec4(1., 1. / 256., 1. / 65536., 1. / 16777216.) * vec4(255. / 256.)); }
  float zonlicht(vec3 p){ vec4 q = zM * vec4(p, 1.); vec3 s = q.xyz / q.w; if (s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1.) return 1.; return step(s.z - .002, uitpak(texture2D(tS, s.xy))); }
  void main(){
    vec3 c = max(texture2D(tK, u).rgb, vec3(0.)); float d = D(vec2(0.)), ko = h2(gl_FragCoord.xy);
    { float L = max(c.r, max(c.g, c.b)), K = .9; if (L > K) { float n = K + (1. - K) * (1. - exp(-(L - K) / (1. - K))); c = mix(c * n / L, vec3(n), (1. - exp(-(L - K) * .6)) * .12); } }      // felle plekken rollen zacht af in plaats van wit uit te bijten
    c = srgb(clamp(c, 0., 1.));
    float m = 0.; for (int i = 0; i < 4; i++) { float a = float(i) * .7853982; vec2 o = vec2(cos(a), sin(a)) * ppe * .045; m = max(m, 2. * d - D(o) - D(-o)); } c = mix(c, c * c * vec3(.42, .4, .55), smoothstep(.10, .55, m) * lijn);
    float occ = 0., rot = ko * 6.283; for (int i = 0; i < 20; i++) { float f = (float(i) + .5) / 20., a = rot + float(i) * 2.39996; vec2 o = vec2(cos(a), sin(a)) * sqrt(f) * ppe * .95; float v = d - D(o) + o.y / ppe * -1.6; occ += smoothstep(.05, .5, v) * (1. - smoothstep(1.2, 4.5, v)); } occ = clamp(occ / 20. * 1.35, 0., 1.) * ao;
    float wijd = 0.; for (int i = 0; i < 22; i++) { float f = (float(i) + .5) / 22., a = rot * 1.7 + float(i) * 2.39996; vec2 o = vec2(cos(a), sin(a)) * sqrt(f) * ppe * 3.4; float v = d - D(o) + o.y / ppe * -1.6; wijd += smoothstep(.4, 2.4, v) * (1. - smoothstep(6., 13., v)); } wijd = clamp(wijd / 22. * 1.25 - .06, 0., 1.) * ao * ver;      // grote massa's (bosrand, kasteel) staan zo steviger op de grond
    c = mix(c, c * (aoKleur + .42 * c), occ); c = mix(c, c * (aoKleur * .9 + .5), wijd * .62);
    if (bundel > 0.) {      // loop van de grond naar de camera en tel hoeveel van die lucht in de zon ligt
      vec4 w = cM * vec4((u.x * 2. - 1.) * half_.x, (u.y * 2. - 1.) * half_.y, -(1. + d), 1.); float in_ = 0., som = 0.; for (int i = 0; i < 26; i++) { float s = (float(i) + ko) / 26. * 11.; vec3 p = w.xyz + oog * s; float g = exp(-max(p.y, 0.) * .16); in_ += zonlicht(p) * g; som += g; } in_ /= som;
      float donker = 1. - dot(c, vec3(.3, .59, .11)); c = 1. - (1. - c) * (1. - zonkl * bundel * in_ * (1. - in_) * 4. * smoothstep(.3, .8, donker) * .2); }
    c = mix(c, mist.rgb, mist.a * smoothstep(.55, 1.05, u.y)); float z = pow(clamp(1. - length((u - vec2(.02, 1.02)) * vec2(1.25, 1.)) , 0., 1.), 1.6); c = 1. - (1. - c) * (1. - zonhoek.rgb * zonhoek.a * z);
    float g = dot(c, vec3(.3, .59, .11)); c = mix(vec3(g), c, verz); c = (c - .5) * contrast + .5; c *= tint;
    { float l = dot(c, vec3(.3, .59, .11)); vec3 sch = c * mix(vec3(1.), normalize(aoKleur + .25) * 1.62, .5), hoog = c * mix(vec3(1.), normalize(zonkl + .8) * 1.72, .22); vec3 e = mix(sch, c, smoothstep(.0, .42, l)); e = mix(e, hoog, smoothstep(.5, .95, l)); e = mix(e, e * e * (3. - 2. * e), .2); float eg = dot(e, vec3(.3, .59, .11)), sa = max(e.r, max(e.g, e.b)) - min(e.r, min(e.g, e.b)); e = mix(vec3(eg), e, 1. + .12 * (1. - sa)); c = mix(c, e, film); }      // koele schaduwen, warme lichten, lichte S-lijn
    gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }`;
