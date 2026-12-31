'use strict';
/* Dijkwacht: het zichtbare deel van de wereld. Het speelveld (960 x 540) past altijd helemaal in beeld; wat er op een brede telefoon links en rechts of op een iPad boven en onder overblijft, vult het landschap.
   Schermmaat is veldmaat bij zoom 1: ZICHT.l en ZICHT.t zijn de linker- en bovenrand (negatief), ZICHT.r en ZICHT.b rechts en onder; il, it, ir, ib zijn de randen die een camera-eiland of thuisbalk inneemt. */
const ZICHT = { l: 0, t: 0, r: W, b: H, il: 0, it: 0, ir: 0, ib: 0, gedraaid: false };
/* Als app op het beginscherm geeft iOS soms (na het opstarten of na het toetsenbord) geen randen en een te kleine hoogte door, terwijl de pagina wel het hele scherm beslaat. Dan gelden de maten van het toestel zelf. */
function appMaat() {
  if (!(window.navigator.standalone === true && window.top === window)) return null;
  const kort = Math.min(screen.width, screen.height), lang = Math.max(screen.width, screen.height), lig = innerWidth > innerHeight, b = lig ? lang : kort, h = lig ? kort : lang;
  return Math.abs(innerWidth - b) <= 3 && innerHeight <= h + 3 && innerHeight >= h - (kort < 600 ? 125 : 40) ? { b, h, lig, telefoon: kort < 600, bolle: kort < 600 && lang >= 780 } : null;
}
function randen() {      // veilige randen van het toestel in css-beeldpunten, ook voor de menu's (--vt, --vr, --vb, --vl)
  let e = document.getElementById('randen'); if (!e) { e = document.createElement('div'); e.id = 'randen'; e.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.append(e); }
  const c = getComputedStyle(e), n = v => parseFloat(v) || 0; let q = { t: n(c.paddingTop), r: n(c.paddingRight), b: n(c.paddingBottom), l: n(c.paddingLeft) };
  if (window.proefRanden) q = window.proefRanden;
  else if (!q.t && !q.l && window.top !== window && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1 && !document.fullscreenElement) {      // de app laat de pagina tot aan de schermrand lopen maar geeft geen randen door
    const kort = Math.min(screen.width, screen.height), lang = Math.max(screen.width, screen.height), lig = innerWidth > innerHeight, vol = innerHeight >= (lig ? kort : lang) - 3 && innerWidth >= (lig ? lang : kort) - 3;
    if (vol) q = kort < 600 ? (lig ? { t: 78, r: 59, b: 21, l: 59 } : { t: 112, r: 0, b: 34, l: 0 }) : { t: 78, r: 0, b: 20, l: 0 };
  }
  const app = window.proefRanden ? null : appMaat();
  let waas = 0;      // iOS legt bij de klok een waas over de pagina die nog zo'n 40 punten doorloopt; daar zetten we niets neer
  if (app) {
    if (app.bolle) { const inham = app.b >= 852 || app.h >= 852 ? 59 : 47; if (app.lig) { if (!q.l && !q.r) q.l = q.r = inham; q.b = Math.max(q.b, 20); } else { q.t = Math.max(q.t, inham); q.b = Math.max(q.b, 34); waas = 42; } }
    else if (!app.lig || !app.telefoon) { q.t = Math.max(q.t, app.telefoon ? 20 : 24); waas = app.telefoon ? 34 : 32; }
    q.t += waas;
  }
  document.documentElement.classList.toggle('waas', waas > 0);
  document.documentElement.style.setProperty('--ah', app ? app.h + 'px' : '100%');
  document.documentElement.classList.toggle('appbalk', !app && q.t >= 44 && innerWidth > innerHeight);
  for (const [k, v] of Object.entries(q)) document.documentElement.style.setProperty('--v' + k, v + 'px');
  return q;
}
/* Een rand van de kaart die net buiten de plaat valt: het laatste stuk gespiegeld, zodat er geen naad te zien is. */
function spiegelRanden(g, p) {
  const Z = ZICHT, K = KADER, sx = p.naturalWidth / K.b, sy = p.naturalHeight / K.h, l = K.x0 - Z.l, r = Z.r - K.x0 - K.b, t = K.y0 - Z.t, o = Z.b - K.y0 - K.h;
  if (l > 0) { const b = Math.min(l, K.b); g.save(); g.translate(K.x0, 0); g.scale(-1, 1); g.drawImage(p, 0, 0, b * sx, p.naturalHeight, 0, K.y0, b, K.h); g.restore(); }
  if (r > 0) { const b = Math.min(r, K.b); g.save(); g.translate(K.x0 + K.b, 0); g.scale(-1, 1); g.drawImage(p, p.naturalWidth - b * sx, 0, b * sx, p.naturalHeight, -b, K.y0, b, K.h); g.restore(); }
  if (t > 0) { const h = Math.min(t, K.h); g.save(); g.translate(0, K.y0); g.scale(1, -1); g.drawImage(p, 0, 0, p.naturalWidth, h * sy, K.x0, 0, K.b, h); g.restore(); }
  if (o > 0) { const h = Math.min(o, K.h); g.save(); g.translate(0, K.y0 + K.h); g.scale(1, -1); g.drawImage(p, 0, p.naturalHeight - h * sy, p.naturalWidth, h * sy, K.x0, -h, K.b, h); g.restore(); }
}
/* Rekent uit hoe het veld in een vak van vb bij vh past. Is het vak iets breder of hoger dan de plaat, dan groeit het beeld een fractie mee (hooguit 9 procent). Geeft de schaal (css-beeldpunten per veldpunt). */
function pasZicht(vb, vh, gedraaid) {
  const heel = Math.min(vb / W, vh / H), s = Math.min(heel * 1.09, Math.max(heel, vb / KADER.b, vh / KADER.h)), b = vb / s, h = vh / s, q = randen(), Z = ZICHT;
  Z.l = -(b - W) / 2; Z.r = Z.l + b; Z.t = -(h - H) / 2; Z.b = Z.t + h; Z.gedraaid = gedraaid;
  const [t, r, o, l] = gedraaid ? [q.r, q.b, q.l, q.t] : [q.t, q.r, q.b, q.l]; Z.il = (vh < 560 && !gedraaid && !window.proefRanden && window.top === window ? Math.min(l, 32) : l) / s; Z.ir = (vh < 560 && !gedraaid && !window.proefRanden && window.top === window ? Math.min(r, 32) : r) / s; Z.it = t / s; Z.ib = Math.max(0, o / s - 8);
  Z.balk = !gedraaid && t >= 44 && vb > 640 && !document.documentElement.classList.contains('waas');      // de knoppenbalk van de app ligt over het spel: onze bovenrij komt er precies tussen
  if (Z.balk) { Z.bl = 94 / s; Z.br = 204 / s; Z.it = Math.max(0, 46 / s - 30); }
  Z.lijst = !!window.proefLijst || (!gedraaid && innerWidth > innerHeight && window.top !== window && navigator.maxTouchPoints > 1 && innerHeight < Math.min(screen.width, screen.height) - 24 && innerWidth < Math.max(screen.width, screen.height) - 24);      // de app houdt een rand vrij
  legHud(); return s;
}
function legHud() {
  const Z = ZICHT, R = Z.r - Z.ir, T = Z.t + Z.it, L = Z.l + Z.il, B = Z.b - Z.ib, zet = (k, x, y) => { HUD[k].x = x; HUD[k].y = y; }, RR = Z.balk ? Z.r - Z.br + 10 : R;
  zet('pauze', RR - 54, T + 10); zet('snel', RR - 106, T + 10); zet('plus', RR - 158, T + 10); zet('min', RR - 210, T + 10);
  zet('versterking', L + 14, B - 76); zet('vuur', L + 86, B - 76); zet('held', L + 164, B - 76); zet('kracht', L + 236, B - 76); zet('wave', R - 166, B - 74);
}
const vulZicht = g => g.fillRect(ZICHT.l - 2, ZICHT.t - 2, ZICHT.r - ZICHT.l + 4, ZICHT.b - ZICHT.t + 4);
/* De ondergrond: de landschapsplaat van dit level. Valt het scherm nog buiten de plaat (heel brede vensters), dan loopt er een vergrote, donkere kopie achter. */
function tekenOndergrond(g) {
  const p = G.wereld.plaat ? haalPlaat('k' + plaatNr(G.L)) : null, Z = ZICHT, cover = (beeld, x, y, b, h) => { const f = Math.max((Z.r - Z.l) / b, (Z.b - Z.t) / h, 1) * 1.02, mx = W / 2, my = H / 2; g.drawImage(beeld, mx - (mx - x) * f, my - (my - y) * f, b * f, h * f); g.fillStyle = 'rgba(8,16,36,.45)'; vulZicht(g); };
  if (p && tekenGrond(g)) { G.plaatKlaar = true; G.levend = true; return; } if (G.levend) { G.levend = false; const d = GROND.doek; if (d) d.hidden = true; }
  if (p) {
    if (Z.l < KADER.x0 || Z.t < KADER.y0) spiegelRanden(g, p);
    g.drawImage(p, KADER.x0, KADER.y0, KADER.b, KADER.h); G.plaatKlaar = true; return;
  }
  if (G.wereld.plaat && !(PLATEN['k' + plaatNr(G.L)] || {}).weg) {      // nog aan het laden: rustige themakleur
    g.fillStyle = { gras: '#6fae48', zee: '#59b0bf', bos: '#3f7d49', dorp: '#a98e4c', jungle: '#3d8a5c', ijs: '#cfe0ee', stad: '#9a917f', vuur: '#4a4140' }[G.L.thema] || '#5f9f4a'; vulZicht(g);
    g.fillStyle = '#fff'; g.font = LETTER(22); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Het landschap wordt geladen', W / 2, H / 2); return;
  }
  if (!achtergrond) achtergrond = maakAchtergrond(G.L, G.paden, G.plekken, G.wereld);
  if (Z.l < -1 || Z.t < -1) cover(achtergrond, 0, 0, W, H); g.drawImage(achtergrond, 0, 0, W, H);
}
/* Houdt de app een rand vrij, dan loopt de kaart daar zacht in over: links, rechts en boven. */
function vervaagRand(g) {
  const Z = ZICHT, nr = G.wereld.plaat ? +plaatNr(G.L) : 0, k = nr && RANDKLEUR[nr - 1]; if (!Z.lijst || !k) return;
  const b = 46, h = 34, strook = (x0, y0, x1, y1, x, y, w, ho) => { const v = g.createLinearGradient(x0, y0, x1, y1); v.addColorStop(0, k); v.addColorStop(.25, k + 'c8'); v.addColorStop(.6, k + '50'); v.addColorStop(1, k + '00'); g.fillStyle = v; g.fillRect(x, y, w, ho); };
  strook(Z.l, 0, Z.l + b, 0, Z.l - 1, Z.t - 1, b + 1, Z.b - Z.t + 2); strook(Z.r, 0, Z.r - b, 0, Z.r - b, Z.t - 1, b + 1, Z.b - Z.t + 2); strook(0, Z.t, 0, Z.t + h, Z.l - 1, Z.t - 1, Z.r - Z.l + 2, h + 1);
}
