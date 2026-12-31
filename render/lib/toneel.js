/* Dijkwacht renderpijplijn: het toneel. Vaste camera, licht en omlijning voor alle figuren, zodat ze bij elkaar passen.
   Camera: orthografisch, HOEK graden boven de horizon. De figuur kijkt naar rechts en is 90 - DRAAI graden naar de camera gedraaid.
   Maat: PPU beeldpunten per modeleenheid bij een cel van 128; het anker (de grond tussen de voeten) ligt op (cel / 2, cel * 7 / 8). */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FX, HOEK, DRAAI } from './figuur.js';
export { HOEK, DRAAI };

export const PPU = 36, SUPER = 3, ANKER = [.5, .875], LIJNKLEUR = 0x1b2440;

export class Toneel {
  constructor(canvas, o = {}) {
    this.o = o; this.cel = o.cel || 128; this.sup = o.sup || SUPER;
    const maat = this.maat = this.cel * this.sup, ppu = (o.ppu || PPU) * this.cel / 128 * (o.zoom || 1);
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: true });
    r.setPixelRatio(1); r.setSize(maat, maat, false); r.setClearColor(0x000000, 0);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.NoToneMapping;
    const s = this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(new RoomEnvironment(), .04).texture;

    const ank = o.anker || ANKER, ax = ank[0] * this.cel, ay = ank[1] * this.cel, h = HOEK * Math.PI / 180;      // o.anker: eigen ankerpunt (deel van de cel) voor brede of lage figuren
    const cam = this.camera = new THREE.OrthographicCamera(-ax / ppu, (this.cel - ax) / ppu, ay / ppu, -(this.cel - ay) / ppu, 6, 34);
    cam.position.set(0, Math.sin(h) * 20, Math.cos(h) * 20); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();

    // hoofdlicht van linksboven (warm), koel vullicht van rechts, randlicht van achteren
    const hoofd = this.hoofdlicht = new THREE.DirectionalLight(0xfff0d8, 2.55); hoofd.position.set(-4.2, 7, 5.2); hoofd.castShadow = true;
    hoofd.shadow.mapSize.set(2048, 2048); Object.assign(hoofd.shadow.camera, { left: -3.4, right: 3.4, top: 4.6, bottom: -2.2, near: 1, far: 24 });
    hoofd.shadow.bias = -.0012; hoofd.shadow.normalBias = .035; hoofd.shadow.radius = 5;
    if (o.schaduw) {      // groot model (gebouw): ruimer schaduwveld en het licht verder weg, in dezelfde richting. Zonder deze optie verandert er niets.
      const sch = o.schaduw, ver = sch.ver || 1; hoofd.position.multiplyScalar(ver);
      if (sch.kaart) hoofd.shadow.mapSize.set(sch.kaart, sch.kaart);
      Object.assign(hoofd.shadow.camera, { left: sch.links ?? -3.4, right: sch.rechts ?? 3.4, top: sch.boven ?? 4.6, bottom: sch.onder ?? -2.2, near: 1, far: 24 * ver + (sch.diep || 0) });
      if (sch.zacht != null) hoofd.shadow.radius = sch.zacht;
    }
    const vul = new THREE.DirectionalLight(0x9db8ff, .75); vul.position.set(6, 2.5, 4);
    const rand = new THREE.DirectionalLight(0xd6e4ff, 1.9); rand.position.set(4.5, 5, -6);
    const lucht = new THREE.HemisphereLight(0xeef3ff, 0x4a5a86, .95);
    if (o.spiegellicht) for (const l of [hoofd, vul, rand]) l.position.x *= -1;      // voor sheets die het spel gespiegeld toont: dan komt het licht daar weer van links
    s.add(hoofd, hoofd.target, vul, rand, lucht);

    this.tafel = new THREE.Group(); this.tafel.rotation.y = (o.draai ?? DRAAI) * Math.PI / 180; s.add(this.tafel);

    // doelbuffer met diepte, daarna een pass die omlijnt en naar sRGB omzet
    const hf = r.capabilities.isWebGL2 && (r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float'));
    this.doel = new THREE.WebGLRenderTarget(maat, maat, { type: hf ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
    this.doel.depthTexture = new THREE.DepthTexture(maat, maat); this.doel.depthTexture.type = THREE.UnsignedIntType;
    const lijn = new THREE.Color(o.lijnkleur ?? LIJNKLEUR);
    this.pass = new THREE.ShaderMaterial({
      uniforms: {
        tKleur: { value: this.doel.texture }, tDiepte: { value: this.doel.depthTexture }, px: { value: 1 / maat },
        lijn: { value: new THREE.Vector3(lijn.r, lijn.g, lijn.b).multiplyScalar(1) },
        rBuiten: { value: (o.buiten ?? 1.5) * this.sup }, rBinnen: { value: (o.binnen ?? .8) * this.sup },
        d0: { value: (o.drempel ?? .035) / 28 }, d1: { value: (o.drempelVol ?? .16) / 28 }, binnenSterkte: { value: o.binnenSterkte ?? .85 }
      },
      vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `precision highp float; varying vec2 u; uniform sampler2D tKleur, tDiepte; uniform float px, rBuiten, rBinnen, d0, d1, binnenSterkte; uniform vec3 lijn;
        float D(vec2 o){ return texture2D(tDiepte, u + o * px).r; }
        vec3 srgb(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
        void main(){
          vec4 c = texture2D(tKleur, u); float d = D(vec2(0.));
          vec3 rgb = c.a > 0. ? srgb(clamp(c.rgb / c.a, 0., 1.)) : vec3(0.);
          float a = c.a;
          if (d < 1.) {      // binnenlijn: dit punt ligt verder weg dan zijn buren (rand van een deel dat ervoor zit)
            float m = 0.;
            for (int i = 0; i < 4; i++) { float h = float(i) * .7853982; vec2 o = vec2(cos(h), sin(h)) * rBinnen; m = max(m, 2. * d - D(o) - D(-o)); }
            rgb = mix(rgb, lijn, smoothstep(d0, d1, m) * binnenSterkte); a = 1.;
            gl_FragColor = vec4(rgb, 1.);
          } else {           // buitenlijn: achtergrond vlak naast de figuur
            float raak = 0.;
            for (int k = 1; k <= 3; k++) for (int i = 0; i < 12; i++) { float h = (float(i) + float(k) * .5) * .5235988; if (D(vec2(cos(h), sin(h)) * rBuiten * float(k) / 3.) < 1.) raak = 1.; }
            gl_FragColor = vec4(rgb * a, a) * (1. - raak) + vec4(lijn, 1.) * raak;
          }
        }`,
      depthTest: false, depthWrite: false
    });
    this.passScene = new THREE.Scene(); this.passCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.passScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.pass));
    this.figuur = null;
  }
  /** geschilderde stijl (toneeloptie verf): het licht valt in een paar duidelijke banden met koele schaduw en warme lichtkant, metaal krijgt een scherpe glans */
  verf(wortel) {
    wortel.traverse(k => { if (!k.isMesh) return; for (const m of Array.isArray(k.material) ? k.material : [k.material]) { if (!m.isMeshStandardMaterial || m.userData.verf) continue; m.userData.verf = 1; const met = m.metalness > .2;
      m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 basis = max(diffuseColor.rgb, vec3(.012)); float lb = dot(basis, vec3(.3, .55, .15)), lo = dot(outgoingLight, vec3(.3, .55, .15)), v = lo / lb;
        float b1 = smoothstep(${met ? '.30, .42' : '.40, .56'}, v), b2 = smoothstep(${met ? '.78, .90' : '.98, 1.14'}, v), b3 = smoothstep(${met ? '1.35, 1.6' : '1.75, 2.1'}, v); float t = mix(mix(mix(.40, .74, b1), 1.1, b2), ${met ? '1.95' : '1.42'}, b3); t = mix(t, clamp(v, .2, 1.5), .22);
        vec3 schaduw = mix(vec3(.72, .74, 1.18), vec3(1.), b1 * .55 + b2 * .45), warm = mix(vec3(1.), vec3(1.07, 1.03, .92), b2); float gr = dot(basis, vec3(.3, .55, .15)); basis = max(mix(vec3(gr), basis, 1.18), vec3(.008)); vec3 c = basis * t * schaduw * warm; ${met ? 'c = mix(c, vec3(1., .99, .95), b3 * .55);' : ''} outgoingLight = c + totalEmissiveRadiance; }\n#include <opaque_fragment>`); };
      m.customProgramCacheKey = () => 'verf' + met; m.needsUpdate = true; } });
  }
  zetFiguur(fig) {
    if (this.figuur) this.tafel.remove(this.figuur.wortel);
    if (fig && this.o.verf) this.verf(fig.wortel);
    this.figuur = fig; if (fig) { this.tafel.add(fig.wortel); this.tafel.updateMatrixWorld(true); }
  }
  render() {
    const r = this.renderer, cq = this.camera.quaternion, q = new THREE.Quaternion();
    this.scene.updateMatrixWorld(true);
    this.scene.traverse(o => { if (o.userData.bord) { o.parent.getWorldQuaternion(q); o.quaternion.copy(q.invert().multiply(cq)); } });
    r.setRenderTarget(this.doel); r.setClearColor(0x000000, 0); r.clear();
    this.camera.layers.set(0); r.render(this.scene, this.camera);
    r.autoClear = false; this.camera.layers.set(FX); r.render(this.scene, this.camera); r.autoClear = true;
    r.setRenderTarget(null); r.clear(); r.render(this.passScene, this.passCam);
  }
  /** beeldplek van een modelpunt in celpunten (voor controles). */
  beeldplek(v) { const p = v.clone().applyMatrix4(this.tafel.matrixWorld).project(this.camera); return [(p.x * .5 + .5) * this.cel, (1 - (p.y * .5 + .5)) * this.cel]; }
}
