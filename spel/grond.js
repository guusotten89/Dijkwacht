'use strict';
/* Dijkwacht: het levende landschap. De plaat van een level wordt op een eigen doek (WebGL, onder het speldoek) getekend en leeft:
   bomen, struiken, gras en graan wiegen in windvlagen, water kabbelt en schittert, lava gloeit, wolkenschaduwen trekken over.
   Uit het masker en de rivierlijnen rekent grondOever een keer per kaart uit hoe ver elk stuk water van de oever ligt en waar het heen stroomt: daarmee rolt de branding, stroomt de rivier, ligt er een baan zonlicht of maanlicht en trilt de lucht boven lava.
   Lampen (vuur, ramen, kristal) komen uit levend.js en lichten het land zelf op.
   Wat hoe ver beweegt staat in het masker kaarten/vNN.webp (rood = uitslag, groen = eigen maat van de plant, blauw = water of lava), dat render/landschap samen met de plaat maakt.
   Kan een toestel dit niet, dan tekent zicht.js de plaat gewoon stilstaand. */
const GROND = { doek: null, gl: null, nr: '', klaar: false, mis: false, lappen: '', t0: 0 };
/* per land: [windkracht, 1 = water 2 = lava, wolkenschaduw, branding, glinsterbaan van zon of maan, hittetrilling, stroming in rivieren] */
const WIND = { gras: [1, 1, .5, .7, .8, 0, 1], zee: [1.25, 1, .5, 1, 1, 0, .8], bos: [.8, 1, .35, .5, .8, 0, .9], dorp: [.9, 1, .45, .5, .8, 0, .9], jungle: [.8, 1, .3, .6, .7, 0, 1.1], ijs: [.7, .8, .4, .5, 1, 0, .8], stad: [.75, .8, .4, .35, .9, 0, .7], vuur: [.9, 2, .25, .8, 0, 1, .4], as: [.9, 1, .3, .5, .6, .4, .8], wolk: [.8, 0, .5, 0, 0, 0, 0] };
const GROND_VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const GROND_FRAG = `#version 300 es
precision highp float; uniform sampler2D K, M, S, F; uniform vec4 mat, kader; uniform vec2 maat; uniform float t, wind, nat, wolk, vlaag; uniform vec4 windstoot, doe; uniform vec3 glans; uniform vec4 lamp[10]; uniform vec3 lampk[10]; uniform int lampn; out vec4 uit;      // S = [afstand tot de oever, hoort bij groot water, hitte, glinsterbaan], F = [langs de rivier, dwars, stroomrichting]
float h(vec2 p){ p = fract(p * vec2(.1031, .11369)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
vec2 sp(vec2 u){ return 1. - abs(1. - mod(u, 2.)); }      // buiten de plaat spiegelt het beeld
void main(){
  vec2 px = vec2(gl_FragCoord.x, maat.y - gl_FragCoord.y), f = (px - mat.zw) / mat.xy, u = sp((f - kader.xy) / kader.zw);
  vec3 m = texture(M, u).rgb; float d = max(0., m.r - .02);
  float g = n(f * vec2(.0065, .011) - t * vec2(.42, .1)) * .75 + n(f * .021 - t * vec2(.8, .2)) * .35;      // windvlagen die over het land rollen
  g = .35 + 1.25 * smoothstep(.25, .95, g) + vlaag; if (windstoot.w > 0.) g += windstoot.w * 1.8 * exp(-pow((distance(f, windstoot.xy) - windstoot.z) / 46., 2.));
  float a = d * 4.6 * wind, ph = m.g * 6.2832, w1 = sin(t * (1.25 + m.g * .5) + ph + f.x * .012), w2 = sin(t * 5.3 + ph * 2. + f.x * .33 + f.y * .27);
  vec2 v = vec2(a * (g * (.55 + .6 * w1) - .25) + d * g * w2 * .5, a * (.16 * g * w1 + .1) + d * w2 * .28);
  float W = smoothstep(.35, .75, m.b), T = 0.; vec3 extra = vec3(0.); vec2 st = vec2(0.); vec4 o = texture(S, u); float od = o.r * 64.;
  if (doe.z > 0. && W < .9) { float hi = texture(S, u + vec2(0., 9. / kader.w)).b * doe.z * (1. - W); if (hi > .02) v += hi * vec2(n(f * vec2(.085, .05) + vec2(0., t * 1.9)) - .5, (n(f * vec2(.07, .06) + vec2(5., t * 1.6)) - .5) * .6) * 3.4; }
  if (W > 0.) {
    vec2 q = f * vec2(.055, .1); float r1 = n(q + vec2(t * .32, t * .21)), r2 = n(q * 1.9 - vec2(t * .27, -t * .36));
    vec3 hk = nat > 1.5 ? textureLod(K, u, 3.5).rgb : vec3(1.); hk = mix(vec3(1., .5, .14), hk / max(.2, max(hk.r, max(hk.g, hk.b))), .75);      // de gloed heeft de kleur van deze lava
    vec4 fl = texture(F, u); T = length(fl.zw) * W * step(.001, doe.w); st = T > .01 ? fl.zw / max(.001, length(fl.zw)) : vec2(0.);
    if (nat < 1.5) { v += W * vec2(r1 - .5, (r2 - .5) * .8) * 5.2; float s = pow(max(0., 1. - abs(r1 - r2) * 3.2), 3.) * smoothstep(.45, .8, n(f * .017 + t * .06)); extra += W * (s * vec3(.17, .2, .19) + (r1 - .5) * vec3(.05, .07, .08)); }
    else { v += W * vec2(r1 - .5, r2 - .5) * 4.4; extra += W * .32 * hk * hk * (smoothstep(.45, .85, r1 * .6 + r2 * .5) - .25) ; }
    if (T > .01) {      // strepen die met de stroom mee trekken
      float sn = t * doe.w, q1 = n(vec2(fl.x * .02 - sn * .5, fl.y * .2)), q2 = n(vec2(fl.x * .052 - sn * 1.3, fl.y * .36 + 7.)), str = q1 * .58 + q2 * .5; T *= min(1., .35 + od / 14.);
      if (nat < 1.5) extra += T * (smoothstep(.6, .84, str) * vec3(.15, .175, .165) - smoothstep(.46, .22, str) * vec3(.07, .05, .025)); else extra += T * (smoothstep(.56, .85, str) * (.32 * hk + .05) - smoothstep(.46, .2, str) * .24 * hk);
    }
    float jn = n(f * .02) * 9. + n(f * .075) * 4. - 6.5, br = n(f * vec2(.13, .16) + vec2(t * .12, -t * .09));
    if (nat < 1.5) {
      float lik = 2.6 + 1.9 * sin(t * 1.15 + n(f * .028) * 7.); extra += W * smoothstep(2.1, .2, abs(od + (br - .5) * 3. - lik)) * step(.2, od) * .15 * smoothstep(.3, .6, br);      // kabbelt tegen elke oever
      float gr_ = o.g * doe.x * W; if (gr_ > .02) { float vl = n(f * vec2(.21, .27) + vec2(-t * .2, t * .16)) * .55 + n(f * .5 + t * .1) * .45; vec3 wk = mix(vec3(1.), textureLod(K, u, 5.).rgb, .35) ; for (int k = 0; k < 2; k++) {      // op groot water rolt de branding aan, breekt en loopt uit als vlokkig schuim
        float ph = fract(t * .075 + float(k) * .5 + n(f * .0065 + 3.) * .9), ee = od + jn - mix(36., 2., ph), kr = smoothstep(.03, .5, ph) * (1. - smoothstep(.86, 1., ph)), hier = smoothstep(.3, .55, n(f * .017 + float(k) * 7. - t * .03));
        float kam = smoothstep(3.4 + ph * 2., 0., abs(ee)) * smoothstep(.34, .62, vl + ph * .14), sleep = smoothstep(17. * ph + 3., 0., ee) * step(0., ee) * smoothstep(.5, .7, vl) * ph;
        extra += gr_ * kr * (wk * (kam * .34 * (.35 + .65 * hier) + sleep * .24) - smoothstep(5., 0., abs(ee + 5.)) * vec3(.06, .045, .03) * hier); } }
      float ba = o.a * doe.y; if (ba > .01) { float g1 = n(f * vec2(.07, .3) + vec2(t * .33, -t * .5)), g2 = n(f * vec2(.105, .43) - vec2(t * .4, t * .36)); extra += W * glans * (ba * .05 + min(1., ba * 1.5) * smoothstep(.6 - ba * .1, .8 - ba * .1, g1 * .5 + g2 * .5) * .62); }
    } else extra += W * doe.x * smoothstep(9., 0., od + (br - .5) * 5.) * .3 * hk * (.7 + .3 * sin(t * 1.3 + f.x * .02));
  }
  vec2 e = 1. / vec2(textureSize(K, 0)), s = u - v / kader.zw; vec3 c = texture(K, s).rgb;
  vec3 z = (texture(K, s + vec2(e.x, 0.)).rgb + texture(K, s - vec2(e.x, 0.)).rgb + texture(K, s + vec2(0., e.y)).rgb + texture(K, s - vec2(0., e.y)).rgb) * .25; c += (c - z) * .55;      // scherper
  vec3 ruim = textureLod(K, s, 5.5).rgb, dicht_ = textureLod(K, s, 3.).rgb; c += (c - ruim) * .3 + (c - dicht_) * .16;      // helderder: haalt de melkachtige waas weg en geeft diepte
  if (T > .02) {      // de rivier stroomt echt: het geschilderde water schuift in twee overlappende slagen met de stroom mee
    float p0 = fract(t * .8 * doe.w), p1 = fract(p0 + .5); vec2 sa = s - st * (p0 - .5) * 11. / kader.zw, sb = s - st * (p1 - .5) * 11. / kader.zw; float ma = smoothstep(.5, .9, texture(M, sa).b), mb = smoothstep(.5, .9, texture(M, sb).b);
    sa = mix(s, sa, ma); sb = mix(s, sb, mb); float fj = max(0., log2(float(textureSize(K, 0).x) / kader.z / mat.x)); vec3 ca = textureLod(K, sa, fj).rgb, cb = textureLod(K, sb, fj).rgb; ca += (ca - textureLod(K, sa, 2.2).rgb) * .45; cb += (cb - textureLod(K, sb, 2.2).rgb) * .45; vec3 cs = mix(ca, cb, abs(1. - 2. * p0)); cs += (cs - ruim) * .3; c = mix(c, cs, min(1., T * 1.4));
  }
  float gr = dot(c, vec3(.3, .59, .11)); c = mix(vec3(gr), c, 1.07);
  c *= 1. + d * (g - .85) * .2 + d * w2 * .035;      // halmen en bladeren lichten op als de vlaag eroverheen gaat
  c += extra; float wo = smoothstep(.5, .78, n(f * .0042 - t * vec2(.022, .006)) * .7 + n(f * .011 - t * vec2(.03, .01)) * .3); c *= 1. - wolk * wo * .34; c += c * (1. - wo) * wolk * .035;
  vec3 li = vec3(0.); for (int i = 0; i < 10; i++) { if (i >= lampn) break; vec2 q = (f - lamp[i].xy) * vec2(1., 1.22); float b = max(0., 1. - dot(q, q) / (lamp[i].z * lamp[i].z)); li += lampk[i] * b * b * lamp[i].w; } c += li * (c * 1.05 + .09);      // lampen
  uit = vec4(clamp(c, 0., 1.), 1.);
}`;
function grondStart() {
  if (GROND.gl || GROND.mis || typeof document === 'undefined') return GROND.gl;
  const doek = GROND.doek || document.getElementById('grond'); if (!doek) { GROND.mis = true; return null; }
  const gl = doek.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!gl) { GROND.mis = true; return null; }
  const bouw = (soort, bron) => { const s = gl.createShader(soort); gl.shaderSource(s, bron); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  try {
    const p = gl.createProgram(); gl.attachShader(p, bouw(gl.VERTEX_SHADER, GROND_VERT)); gl.attachShader(p, bouw(gl.FRAGMENT_SHADER, GROND_FRAG)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    GROND.u = {}; for (const n of ['K', 'M', 'mat', 'kader', 'maat', 't', 'wind', 'nat', 'wolk', 'vlaag', 'windstoot', 'S', 'F', 'doe', 'glans', 'lamp', 'lampk', 'lampn']) GROND.u[n] = gl.getUniformLocation(p, n); gl.uniform1i(GROND.u.K, 0); gl.uniform1i(GROND.u.M, 1); gl.uniform1i(GROND.u.S, 2); gl.uniform1i(GROND.u.F, 3);
    GROND.tex = [0, 1, 2, 3].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; });
  } catch (x) { GROND.mis = true; if (typeof console !== 'undefined') console.warn('landschap staat stil: ' + x.message); return null; }
  if (!GROND.doek) { doek.addEventListener('webglcontextlost', e => { e.preventDefault(); GROND.gl = null; GROND.nr = ''; GROND.klaar = false; GROND.weg = true; }); doek.addEventListener('webglcontextrestored', () => { GROND.weg = false; }); }
  GROND.doek = doek; GROND.gl = gl; return gl;
}
/** zet plaat en masker klaar; geopende ingangen worden in de plaat (en uit het masker) gewerkt */
function grondLaad(nr, open) {
  const sl = nr + ':' + open.join(); if (GROND.lappen === sl && GROND.klaar) return true; const K = haalPlaat('k' + nr), M = haalPlaat('v' + nr); if (!K || !M) return GROND.klaar && GROND.nr === nr;
  const gl = GROND.gl, laps = open.map(i => [haalPlaat('k' + nr + '-o' + i), ((KAARTLAP[+nr] || {}).lap || {})[i]]).filter(q => q[0] && q[1]); let k = K, m = M;
  if (laps.length) {
    const werk = (beeld, f) => { const c = document.createElement('canvas'); c.width = beeld.naturalWidth; c.height = beeld.naturalHeight; const g = c.getContext('2d'), s = c.width / KADER.b; g.drawImage(beeld, 0, 0); g.setTransform(s, 0, 0, s, -KADER.x0 * s, -KADER.y0 * s); for (const [b, l] of laps) f(g, b, l); return c; };
    k = werk(K, (g, b, l) => g.drawImage(b, l[0], l[1], l[2], l[3])); const zw = document.createElement('canvas'); m = werk(M, (g, b, l) => { zw.width = Math.ceil(l[2]); zw.height = Math.ceil(l[3]); const z = zw.getContext('2d'); z.drawImage(b, 0, 0, zw.width, zw.height); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#000'; z.fillRect(0, 0, zw.width, zw.height); g.drawImage(zw, l[0], l[1], l[2], l[3]); });
  }
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); [k, m].forEach((b, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, GROND.tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b); if (!i) gl.generateMipmap(gl.TEXTURE_2D); });
  grondOever(gl, m, k); GROND.nr = nr; GROND.lappen = sl; GROND.klaar = true; return true;
}
/** rekent op een raster van 4 veldpunten uit wat de shader over het water moet weten; lukt dat niet, dan blijft het water gewoon kabbelen */
function grondOever(gl, masker, plaat) {
  const N = 4, B = KADER.b / N, HH = KADER.h / N, n = B * HH, S = new Uint8Array(n * 4), F = new Float32Array(n * 4); GROND.glans = [1, .96, .84];
  try {
    const c = document.createElement('canvas'); c.width = B; c.height = HH; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(masker, 0, 0, B, HH); const M = g.getImageData(0, 0, B, HH).data; g.drawImage(plaat, 0, 0, B, HH); const K = g.getImageData(0, 0, B, HH).data;
    const veeg = d => { for (let y = 0, i = 0; y < HH; y++) for (let x = 0; x < B; x++, i++) { let v = d[i]; if (x) v = Math.min(v, d[i - 1] + 4); if (y) { v = Math.min(v, d[i - B] + 4); if (x) v = Math.min(v, d[i - B - 1] + 5.66); if (x < B - 1) v = Math.min(v, d[i - B + 1] + 5.66); } d[i] = v; } for (let y = HH - 1, i = n - 1; y >= 0; y--) for (let x = B - 1; x >= 0; x--, i--) { let v = d[i]; if (x < B - 1) v = Math.min(v, d[i + 1] + 4); if (y < HH - 1) { v = Math.min(v, d[i + B] + 4); if (x < B - 1) v = Math.min(v, d[i + B + 1] + 5.66); if (x) v = Math.min(v, d[i + B - 1] + 5.66); } d[i] = v; } return d; };
    const in_ = new Float32Array(n), uit = new Float32Array(n), ver = new Float32Array(n), kolom = new Float32Array(B); let r = 0, gg = 0, b = 0, alles = 0, nat = 0;
    for (let i = 0; i < n; i++) { const w = M[i * 4 + 2] / 255; in_[i] = w > .5 ? (w > .97 ? 1e4 : w * 4) : 0; uit[i] = w > .5 ? 0 : 1e4; const l = (K[i * 4] * .3 + K[i * 4 + 1] * .59 + K[i * 4 + 2] * .11) / 255; alles += l; if (w > .5) { r += K[i * 4]; gg += K[i * 4 + 1]; b += K[i * 4 + 2]; nat++; } }
    veeg(in_); veeg(uit); for (let i = 0; i < n; i++) ver[i] = in_[i] > 34 ? 0 : 1e4; veeg(ver); const groot = i => Math.max(0, Math.min(1, 1.25 - ver[i] / 52));
    for (let i = 0; i < n; i++) if (in_[i] > 8) kolom[i % B] += groot(i); let x0 = B / 2, best = 0; for (let x = 0; x < B; x++) { let s = 0; for (let k = -16; k <= 16; k++) s += kolom[x + k] || 0; s *= 1 - Math.abs(x / B - .5) * .7; if (s > best) { best = s; x0 = x; } } const sterk = Math.min(1, best / 600);
    for (let i = 0; i < n; i++) { const x = i % B, y = (i - x) / B, q = groot(i), dx = (x - x0 - (y - HH / 2) * .1) / 21; S[i * 4] = Math.min(255, in_[i] * 3.984); S[i * 4 + 1] = q * 255; S[i * 4 + 2] = Math.exp(-uit[i] / 17) * 255; S[i * 4 + 3] = q * sterk * Math.exp(-dx * dx) * 255; }
    if (nat) { r /= nat; gg /= nat; b /= nat; alles /= n; if (r > b * .95 && r > 95 || r > gg * 1.15 && alles > .26) GROND.glans = [1, .74, .4]; else if (alles < .3) GROND.glans = [.72, .84, 1]; }
    const L = typeof LEVEND !== 'undefined' && G ? LEVEND.lijnen(G.wereld) : [], d1 = new Float32Array(n).fill(1e4), d2 = new Float32Array(n).fill(1e4), wie = new Int16Array(n).fill(-1);
    L.forEach((l, li) => { for (const q of l.q) { const R = q.b * .5 + 14, i0 = Math.max(0, Math.floor((q.x - R - KADER.x0) / N)), i1 = Math.min(B - 1, Math.ceil((q.x + R - KADER.x0) / N)), j0 = Math.max(0, Math.floor((q.y - R - KADER.y0) / N)), j1 = Math.min(HH - 1, Math.ceil((q.y + R - KADER.y0) / N)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const X = (i + .5) * N + KADER.x0 - q.x, Y = (j + .5) * N + KADER.y0 - q.y, d = Math.hypot(X, Y), p = j * B + i; if (d > R) continue; const los = wie[p] !== li || Math.abs(q.s + li * 731 - F[p * 4]) > R + 10; if (d >= d1[p]) { if (los && d < d2[p]) d2[p] = d; continue; } if (los && wie[p] >= 0) d2[p] = d1[p]; d1[p] = d; wie[p] = li; const a = X * q.dx + Y * q.dy, e = Math.max(0, Math.min(1, q.s / 30, (l.len - q.s) / 30)) || (l.len > 60 ? .02 : 0); F[p * 4] = q.s + a + li * 731; F[p * 4 + 1] = Y * q.dx - X * q.dy; F[p * 4 + 2] = q.dx * e; F[p * 4 + 3] = q.dy * e; } } });
    for (let i = 0; i < n; i++) { const k = Math.max(0, Math.min(1, (d2[i] - d1[i]) / 14)); F[i * 4 + 2] *= k; F[i * 4 + 3] *= k; }
  } catch (x) { S.fill(0); F.fill(0); }
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, GROND.tex[2]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, B, HH, 0, gl.RGBA, gl.UNSIGNED_BYTE, S); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, GROND.tex[3]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, B, HH, 0, gl.RGBA, gl.FLOAT, F);
}
const LAMPPLEK = new Float32Array(40), LAMPKLEUR = new Float32Array(30);
/** tekent het levende landschap; geeft false als dat (nog) niet kan */
function tekenGrond(g) {
  if (GROND.mis || GROND.weg || !G.wereld.plaat || !grondStart()) return false;
  const nr = plaatNr(G.L), open = []; if (GROND.nr !== nr) GROND.klaar = false;
  (G.wereld.openingen || []).forEach((o, i) => { if (o.open && G.tijd - o.sinds - OPENSOORT[o.soort].breek > .4) open.push(i); });
  try { if (!grondLaad(nr, open)) return false; } catch (x) { GROND.mis = true; if (typeof console !== 'undefined') console.warn('landschap staat stil: ' + x.message); return false; }      // het toestel weigert de plaat als textuur: dan de stilstaande plaat
  const gl = GROND.gl, d = GROND.doek, c = g.canvas, f = GROND.maat || 1, b = Math.round(c.width * f), h = Math.round(c.height * f), a = g.getTransform(), W0 = WIND[G.L.wolk ? 'wolk' : G.L.thema === 'vuur' && !G.L.lava ? 'as' : G.L.thema] || WIND.gras, U = GROND.u;
  if (d.width !== b || d.height !== h) { d.width = b; d.height = h; } if (d.style.width !== c.style.width) d.style.width = c.style.width; if (d.style.height !== c.style.height) d.style.height = c.style.height; if (d.hidden) d.hidden = false;
  const nu = performance.now() / 1000, st = GROND.stoot; gl.viewport(0, 0, b, h); gl.uniform4f(U.mat, a.a * f, a.d * f, a.e * f, a.f * f); gl.uniform4f(U.kader, KADER.x0, KADER.y0, KADER.b, KADER.h); gl.uniform2f(U.maat, b, h); gl.uniform1f(U.t, nu % 3600);
  const lp = typeof LEVEND !== 'undefined' ? LEVEND.lampen(G.wereld, G.tijd, 10) : []; lp.forEach((l, i) => { LAMPPLEK.set([l.x, l.y, l.r, l.a], i * 4); LAMPKLEUR.set(l.k, i * 3); }); gl.uniform1i(U.lampn, lp.length); if (lp.length) { gl.uniform4fv(U.lamp, LAMPPLEK); gl.uniform3fv(U.lampk, LAMPKLEUR); }
  gl.uniform4f(U.doe, W0[3], W0[4], W0[5], W0[6]); gl.uniform3fv(U.glans, GROND.glans || [1, 1, 1]); gl.uniform1f(U.wind, W0[0]); gl.uniform1f(U.nat, W0[1]); gl.uniform1f(U.wolk, W0[2]); gl.uniform1f(U.vlaag, 0); const u = st ? nu - st.t : 9; gl.uniform4f(U.windstoot, st ? st.x : 0, st ? st.y : 0, u * 260, u < 2.2 ? (1 - u / 2.2) * st.k : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.restore(); return true;
}
/** een drukgolf door het landschap: ontploffing, geopende poort, grote spreuk. k = kracht 0..1 */
function grondStoot(x, y, k) { const o = GROND.stoot, nu = performance.now() / 1000; if (o && nu - o.t < .5 && o.k >= (k == null ? 1 : k)) return; GROND.stoot = { x, y, k: k == null ? 1 : k, t: performance.now() / 1000 }; }
