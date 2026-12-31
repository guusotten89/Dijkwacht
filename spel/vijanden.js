'use strict';
/* Dijkwacht: vijanden vol detail. Elke tekening staat met de voeten op (0,0) en kijkt naar rechts. b = loopbeweging (-1..1). */
/* ---------- gerenderde vijanden (sprites.js, gemaakt door render/) ----------
   Heeft het manifest een figuur 'vij-<type>' en is het beeld geladen, dan tekent tekenVijand die; zolang het beeld onderweg is staat er een schim.
   Animaties in een vijandsheet: loop (verplicht, lus), aanval (een keer, met raakbeeld; het eerste beeld is de vechthouding), rust (lus: stilstaan;
   bij een herrijzer het neerliggen bij e.rust > 0), herrijs (een keer: opstaan aan het eind daarvan), sta (lus: stilstaan, voor herrijzers) en extra
   (een keer, met raakbeeld: roepen of helen).
   Zie render/LEESMIJ.md onder Vijanden. */
const VIJRUST = 2.2;                           // zo lang ligt een herrijzer (zie raak in spel.js)
const vijSprite = e => 'vij-' + e.t;
function vijHoogte(e) {      // hoogte van de figuur boven zijn voeten in veldpunten (voor levensbalk en effecten)
  const m = typeof spriteInfo === 'function' && spriteInfo(vijSprite(e));
  return m && spriteBeeld(vijSprite(e)) ? m.hoog * m.schaal : (e.d.hoog || e.d.r * 2 + 16) - 4;
}
/* laadVijandBeelden(types): beelden alvast laden zodat een vijand niet eerst als tekening verschijnt. Zonder lijst: wie er in de wachtrij staat
   en wie er in de volgende golf komt, met hun kroost en opgeroepen hulp. */
function laadVijandBeelden(types) {
  if (typeof spriteBeeld !== 'function' || typeof SPRITES === 'undefined') return;
  const gehad = {}, doe = t => { const d = VIJ[t]; if (!d || gehad[t]) return; gehad[t] = 1; spriteBeeld('vij-' + t); if (d.kroost) doe(d.kroost.t); if (d.roept) doe(d.roept.t); };
  if (types) { for (const t of types) doe(t); return; }
  if (typeof G === 'undefined' || !G) return;
  for (const w of G.wachtrij || []) doe(w.t);
  for (const n of [G.wave - 1, G.wave]) for (const gr of (G.waves && G.waves[n]) || []) doe(gr.t);
}
let vijLaadKlok = -9;
/* vijAnimatie: welke animatie bij de toestand van de vijand hoort en het moment daarin (s). Het derde getal is 1 als hij een stilstaand beeld vasthoudt. */
function vijAnimatie(e, tijd, id, m) {
  const A = m.anim, d = e.d, eens = m.eens || {}, wiebel = e.wiebel || 0;
  if (e.rust > 0 && (A.rust || A.herrijs)) {      // een herrijzer ligt neer; het opstaan eindigt precies als hij weer meedoet
    const op = A.herrijs ? spriteDuur(id, 'herrijs') : 0;
    if (op && e.rust <= op) return ['herrijs', op - e.rust, 0];
    if (A.rust) return ['rust', 'rust' in eens ? VIJRUST - e.rust : tijd + wiebel, 0];
  }
  if (A.extra && (d.roept || d.heelt)) {      // roepen of helen: het raakbeeld valt op het moment zelf
    const raak = spriteRaak(id, 'extra'), teller = d.roept ? e.roep : e.heel;
    if (e.daadT != null && tijd >= e.daadT && tijd - e.daadT < spriteDuur(id, 'extra') - raak) return ['extra', raak + tijd - e.daadT, 0];
    if (teller <= raak && !(e.rust > 0)) return ['extra', raak - teller, 0];
  }
  if (A.extra && !d.roept && !d.heelt && e.daadT != null) {      // schieten, werpen, betoveren of trekken: eerst richten, dan het schot
    const raak = spriteRaak(id, 'extra'), na = tijd - e.daadT, voor = d.spuug && na < 4 ? (e.spuugIn || 0) - tijd : 9;
    if (na >= 0 && na < spriteDuur(id, 'extra') - raak) return ['extra', raak + na, 0];
    if (voor >= 0 && voor <= raak && e.blok == null) return ['extra', raak - voor, 0];
  }
  const zweeft = d.vlieg, lus = zweeft ? tijd + wiebel : (e.afst || 0) / d.sp + wiebel;      // lopen: de pas volgt de afgelegde weg, dus traag = langzamer en stilstaan = stil
  if (e.blok && A.aanval && !(e.verlamd > 0)) {
    const raak = spriteRaak(id, 'aanval'), s = e.blok;
    if (e.slagT != null && tijd >= e.slagT && tijd - e.slagT < spriteDuur(id, 'aanval') - raak) return ['aanval', raak + tijd - e.slagT, 0];      // doorzwaai na de klap
    if (e.aanval <= raak && Math.hypot(s.x - e.x, s.y - e.y) < d.r + 16) return ['aanval', Math.max(0, raak - e.aanval), 0];                      // uithaal: het raakbeeld valt op de klap
  }
  if (e.blok || e.verlamd > 0) {      // staat stil
    if (zweeft) return ['loop', lus, 0];
    if (A.sta) return ['sta', tijd + wiebel, 0];
    if (A.rust && !d.herrijs && !('rust' in eens)) return ['rust', tijd + wiebel, 0];
    return A.aanval ? ['aanval', 0, 1] : ['loop', lus, 1];
  }
  return ['loop', lus, 0];
}
const vijFlitsDoek = {};
function vijFlits(g, id, m, anim, t, x, y, kijk, sy, sterkte) {      // witte flits bij een treffer in de vorm van het beeld zelf
  const c = m.cel; let doek = vijFlitsDoek[c];
  if (!doek) { doek = vijFlitsDoek[c] = document.createElement('canvas'); doek.width = doek.height = c; }
  const o = doek.getContext('2d'); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, c, c);
  if (!tekenSprite(o, id, anim, t, m.anker[0], m.anker[1], 1, 1 / m.schaal)) return;
  o.globalCompositeOperation = 'source-atop'; o.fillStyle = '#fff'; o.fillRect(0, 0, c, c);
  g.save(); g.translate(x, y); g.scale(kijk * m.schaal, m.schaal * sy); g.globalAlpha = sterkte; g.drawImage(doek, -m.anker[0], -m.anker[1]); g.restore();
}
function tekenVijandSprite(g, e, tijd, x, y, kijk) {      // false = geen beeld (nog niet geladen of niet gemaakt): teken dan de vectorfiguur
  if (typeof tekenSprite !== 'function') return false;
  const id = vijSprite(e), m = spriteInfo(id); if (!m || !spriteBeeld(id)) return false;
  const [anim, t, stil] = vijAnimatie(e, tijd, id, m), sy = stil ? 1 + .012 * Math.sin(tijd * 4 + (e.wiebel || 0)) : 1;      // een vastgehouden beeld ademt licht
  g.save(); g.translate(x, y); g.scale(1, sy);
  const ok = tekenSprite(g, id, anim, t, 0, 0, kijk, e.maat || 1);
  g.restore();
  if (ok && e.wit > 0) vijFlits(g, id, m, anim, t, x, y, kijk, sy, .6);
  return ok;
}

function tekenVijand(g, e, tijd) {
  const d = e.d, bob = Math.sin(tijd * 9 + e.wiebel), kijk = e.dx >= 0 ? 1 : -1;
  let x = e.x, y = e.y;
  if (tijd - vijLaadKlok > 1 || tijd < vijLaadKlok) { vijLaadKlok = tijd; laadVijandBeelden(); }
  if (e.graaft) { ell(g, x, y + 2, d.r * 1.15, d.r * .5); g.fillStyle = 'rgba(60,40,24,.55)'; g.fill(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + tijd * 5; ell(g, x + Math.cos(a) * d.r * .7, y - 2 + Math.sin(a) * d.r * .26 - Math.abs(Math.sin(tijd * 11 + i)) * 4, d.r * .32, d.r * .26); g.fillStyle = i % 2 ? '#8a6a45' : '#a5835a'; g.fill(); } return; }
  const vaag = e.weggedoken; if (vaag) { g.save(); g.globalAlpha = .13 + .07 * Math.sin(tijd * 5 + e.wiebel); }
  tekenVijandHeel(g, e, tijd, d, bob, kijk, x, y); if (vaag) g.restore();
}
function tekenVijandHeel(g, e, tijd, d, bob, kijk, x, y) {
  if (e.lucht) y -= e.lucht;
  if (e.a_snel && e.a_snel > G.tijd) { g.save(); g.globalAlpha = .5; ell(g, x, e.y + 1, d.r * 1.1, d.r * .45); g.strokeStyle = '#ffd76a'; g.lineWidth = 1.6; g.stroke(); g.restore(); }
  if (e.a_pantser && e.a_pantser > G.tijd) { g.save(); g.globalAlpha = .55; ell(g, x, e.y + 1, d.r * 1.2, d.r * .5); g.strokeStyle = '#9fc4ff'; g.lineWidth = 2; g.stroke(); g.restore(); }
  if (d.vlieg) { grondschaduw(g, x, y + 2, 9, 3.4); y -= 26 + bob * 3; }
  else grondschaduw(g, x, y + 2, d.r * .95, d.r * .36);
  let hoog = (d.hoog || d.r * 2 + 16) - 4, vlam = d.r;      // bovenkant van de figuur en de plek van het vlammetje, boven de voeten
  const op = e.opT != null ? (tijd - e.opT) / 1.1 : 1;
  if (op < 1) {      // een skelet werkt zich uit de grond omhoog
    if (op <= 0) return; const m = spriteInfo(vijSprite(e)), H = m ? m.hoog * m.schaal : 26, u = 1 - Math.pow(1 - op, 2);
    g.save(); g.beginPath(); g.rect(x - 40, y - 80, 80, 81); g.clip(); tekenVijandSprite(g, e, tijd, x + Math.sin(tijd * 34) * (1 - op) * 1.3, y + H * (1 - u), kijk); g.restore();
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .55 * (1 - op); const v = g.createLinearGradient(0, y, 0, y - 34); v.addColorStop(0, 'rgba(110,255,90,.8)'); v.addColorStop(1, 'rgba(110,255,90,0)'); g.fillStyle = v; g.beginPath(); g.moveTo(x - 8, y); g.lineTo(x - 13, y - 34); g.lineTo(x + 13, y - 34); g.lineTo(x + 8, y); g.fill(); g.restore(); return;
  }
  if (tekenVijandSprite(g, e, tijd, x, y, kijk)) { const m = spriteInfo(vijSprite(e)); hoog = m.hoog * m.schaal + 3; vlam = Math.max(d.r * .8, hoog * .62); }
  else {
    g.save(); g.translate(x, y); g.globalAlpha *= .55; ell(g, 0, -hoog * .4, d.r * .62, hoog * .4); g.fillStyle = '#2c2620'; g.fill(); ell(g, 0, -hoog * .82, d.r * .42, d.r * .45); g.fill(); g.restore();      // het beeld is nog onderweg
  }
  if (e.schild > 0) {      // een klein schildje met de treffers die hij nog opvangt, naast de levensbalk
    const sx = x - (d.baas ? 32 : Math.max(18, d.r * 2) / 2 + 6), sy = y - hoog - 3, deel = e.schild / e.schildMax; g.beginPath(); g.moveTo(sx - 4, sy - 4); g.lineTo(sx + 4, sy - 4); g.lineTo(sx + 4, sy); g.quadraticCurveTo(sx + 3.4, sy + 4, sx, sy + 5.6); g.quadraticCurveTo(sx - 3.4, sy + 4, sx - 4, sy); g.closePath(); g.fillStyle = '#20304e'; g.fill(); g.save(); g.clip(); g.fillStyle = '#8fc6ff'; g.fillRect(sx - 5, sy + 6 - 10.5 * deel, 10, 11); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(sx - 5, sy - 5, 5, 11); g.restore(); g.strokeStyle = LIJN; g.lineWidth = 1.2; g.stroke();
    if (e.wit > 0) { g.save(); g.globalAlpha = .7; g.strokeStyle = '#dff0ff'; g.lineWidth = 1.6; g.beginPath(); g.arc(x + kijk * 3, y - hoog * .5, hoog * .5, -1.1 + (kijk < 0 ? Math.PI : 0), 1.1 + (kijk < 0 ? Math.PI : 0)); g.stroke(); g.restore(); }
  }
  if (e.traag > 0) { g.strokeStyle = 'rgba(150,220,255,.9)'; g.lineWidth = 2; ell(g, x, e.y + 1, d.r, d.r * .4); g.stroke(); }
  if (e.brand > 0) { const f = Math.sin(tijd * 20 + e.wiebel) * 2; poly(g, [x - 4, y - vlam, x, y - vlam - 11 - f, x + 4, y - vlam]); vul(g, '#ff9a2a', '#c9401a', 1.2); }
  if ((e.hp < e.max || e.schild > 0) && !(e.rust > 0)) balk(g, x, y - hoog - 4, d.baas ? 54 : Math.max(18, d.r * 2), e.hp / e.max, d.baas ? '#e2473d' : '#e2643d');
}
