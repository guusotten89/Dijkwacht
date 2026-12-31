'use strict';
/* Dijkwacht: het levende landschap. De plaat van een level wordt op een eigen doek (WebGL, onder het speldoek) getekend en leeft:
   bomen, struiken, gras en graan wiegen in windvlagen, water kabbelt en schittert, lava gloeit, wolkenschaduwen trekken over.
   Wat hoe ver beweegt staat in het masker kaarten/vNN.webp (rood = uitslag, groen = eigen maat van de plant, blauw = water of lava), dat render/landschap samen met de plaat maakt.
   Kan een toestel dit niet, dan tekent zicht.js de plaat gewoon stilstaand. */
const GROND = { doek: null, gl: null, nr: '', klaar: false, mis: false, lappen: '', t0: 0 };
const WIND = { gras: [1, 1, .5], zee: [1.25, 1, .5], bos: [.8, 1, .35], dorp: [.9, 1, .45], jungle: [.8, 1, .3], ijs: [.7, .8, .4], stad: [.75, .8, .4], vuur: [.9, 2, .25] };      // [windkracht, 1 = water 2 = lava, wolkenschaduw]
const GROND_VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const GROND_FRAG = `#version 300 es
precision highp float; uniform sampler2D K, M; uniform vec4 mat, kader; uniform vec2 maat; uniform float t, wind, nat, wolk, vlaag; uniform vec4 windstoot; out vec4 uit;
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
  float W = smoothstep(.35, .75, m.b); vec3 extra = vec3(0.);
  if (W > 0.) {
    vec2 q = f * vec2(.055, .1); float r1 = n(q + vec2(t * .32, t * .21)), r2 = n(q * 1.9 - vec2(t * .27, -t * .36));
    if (nat < 1.5) { v += W * vec2(r1 - .5, (r2 - .5) * .8) * 5.2; float s = pow(max(0., 1. - abs(r1 - r2) * 3.2), 3.) * smoothstep(.45, .8, n(f * .017 + t * .06)); extra += W * (s * vec3(.17, .2, .19) + (r1 - .5) * vec3(.05, .07, .08)); }
    else { v += W * vec2(r1 - .5, r2 - .5) * 4.4; extra += W * vec3(.34, .13, .02) * (smoothstep(.45, .85, r1 * .6 + r2 * .5) - .25) ; }
  }
  vec2 e = 1. / vec2(textureSize(K, 0)), s = u - v / kader.zw; vec3 c = texture(K, s).rgb;
  vec3 z = (texture(K, s + vec2(e.x, 0.)).rgb + texture(K, s - vec2(e.x, 0.)).rgb + texture(K, s + vec2(0., e.y)).rgb + texture(K, s - vec2(0., e.y)).rgb) * .25; c += (c - z) * .55;      // scherper
  vec3 ruim = textureLod(K, s, 5.5).rgb, dicht_ = textureLod(K, s, 3.).rgb; c += (c - ruim) * .3 + (c - dicht_) * .16;      // helderder: haalt de melkachtige waas weg en geeft diepte
  float gr = dot(c, vec3(.3, .59, .11)); c = mix(vec3(gr), c, 1.07);
  c *= 1. + d * (g - .85) * .2 + d * w2 * .035;      // halmen en bladeren lichten op als de vlaag eroverheen gaat
  c += extra; float wo = smoothstep(.5, .78, n(f * .0042 - t * vec2(.022, .006)) * .7 + n(f * .011 - t * vec2(.03, .01)) * .3); c *= 1. - wolk * wo * .34; c += c * (1. - wo) * wolk * .035;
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
    GROND.u = {}; for (const n of ['K', 'M', 'mat', 'kader', 'maat', 't', 'wind', 'nat', 'wolk', 'vlaag', 'windstoot']) GROND.u[n] = gl.getUniformLocation(p, n); gl.uniform1i(GROND.u.K, 0); gl.uniform1i(GROND.u.M, 1);
    GROND.tex = [0, 1].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, i ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; });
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
  GROND.nr = nr; GROND.lappen = sl; GROND.klaar = true; return true;
}
/** tekent het levende landschap; geeft false als dat (nog) niet kan */
function tekenGrond(g) {
  if (GROND.mis || GROND.weg || !G.wereld.plaat || !grondStart()) return false;
  const nr = plaatNr(G.L), open = []; if (GROND.nr !== nr) GROND.klaar = false;
  (G.wereld.openingen || []).forEach((o, i) => { if (o.open && G.tijd - o.sinds - OPENSOORT[o.soort].breek > .4) open.push(i); });
  if (!grondLaad(nr, open)) return false;
  const gl = GROND.gl, d = GROND.doek, c = g.canvas, f = GROND.maat || 1, b = Math.round(c.width * f), h = Math.round(c.height * f), a = g.getTransform(), W0 = WIND[G.L.thema] || WIND.gras, U = GROND.u;
  if (d.width !== b || d.height !== h) { d.width = b; d.height = h; } if (d.style.width !== c.style.width) d.style.width = c.style.width; if (d.style.height !== c.style.height) d.style.height = c.style.height; if (d.hidden) d.hidden = false;
  const nu = performance.now() / 1000, st = GROND.stoot; gl.viewport(0, 0, b, h); gl.uniform4f(U.mat, a.a * f, a.d * f, a.e * f, a.f * f); gl.uniform4f(U.kader, KADER.x0, KADER.y0, KADER.b, KADER.h); gl.uniform2f(U.maat, b, h); gl.uniform1f(U.t, nu % 3600);
  gl.uniform1f(U.wind, W0[0]); gl.uniform1f(U.nat, W0[1]); gl.uniform1f(U.wolk, W0[2]); gl.uniform1f(U.vlaag, 0); const u = st ? nu - st.t : 9; gl.uniform4f(U.windstoot, st ? st.x : 0, st ? st.y : 0, u * 260, u < 2.2 ? (1 - u / 2.2) * st.k : 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.restore(); return true;
}
/** een drukgolf door het landschap: ontploffing, geopende poort, grote spreuk. k = kracht 0..1 */
function grondStoot(x, y, k) { const o = GROND.stoot, nu = performance.now() / 1000; if (o && nu - o.t < .5 && o.k >= (k == null ? 1 : k)) return; GROND.stoot = { x, y, k: k == null ? 1 : k, t: performance.now() / 1000 }; }
