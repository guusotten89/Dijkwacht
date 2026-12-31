'use strict';
/* Dijkwacht: gerenderde figuren (spritesheets uit render/) laden en tekenen. Het manifest staat in sprites.js (SPRITES).
   Beelden laden pas als een figuur voor het eerst getekend wordt. Zolang een beeld er niet is (of mislukt) geeft tekenSprite
   false terug en tekent de aanroeper zijn getekende figuur, dus het spel werkt ook zonder de map sprites. */
const SPRITEBEELD = {};
function spriteInfo(id) { return (typeof SPRITES !== 'undefined' && SPRITES[id]) || null; }
function spriteBeeld(id) {      // het geladen beeld, of null als het er (nog) niet is
  const m = spriteInfo(id); if (!m || typeof Image === 'undefined') return null;
  let b = SPRITEBEELD[id];
  if (!b) {
    b = SPRITEBEELD[id] = { img: new Image(), klaar: false, mis: false, wacht: [] };
    b.img.onload = () => { b.klaar = b.img.naturalWidth > 0; b.mis = !b.klaar; for (const f of b.wacht.splice(0)) if (b.klaar) f(); };
    b.img.onerror = () => { b.mis = true; b.wacht.length = 0; };
    b.img.src = m.src;
  }
  return b.klaar ? b.img : null;
}
function spriteStraks(id, fn) { if (spriteBeeld(id)) return; const b = SPRITEBEELD[id]; if (b && !b.mis) b.wacht.push(fn); }      // roep fn aan zodra het beeld binnen is
function spriteDuur(id, anim) { const m = spriteInfo(id), a = m && m.anim[anim]; return a ? a[1] / a[2] : 0; }                    // lengte van een animatie in seconden
function spriteRaak(id, anim) { const m = spriteInfo(id); return m && m.eens && m.eens[anim] != null ? m.eens[anim] / m.anim[anim][2] : 0; }      // seconden van het begin tot het raakbeeld
/* tekenSprite(g, id, anim, tijd, x, y, kijk, maat): teken het beeld dat bij tijd (seconden sinds het begin van de animatie) hoort, met het anker
   (de grond tussen de voeten) op x, y. Lopende animaties (rust, loop) herhalen; animaties uit 'eens' (aanval, kracht) blijven op hun laatste beeld staan.
   kijk < 0 spiegelt; maat vermenigvuldigt de schaal uit het manifest. Geeft false terug als er niets getekend is. */
function tekenSprite(g, id, anim, tijd, x, y, kijk, maat) {
  const m = spriteInfo(id), img = m && spriteBeeld(id); if (!img) return false;
  const a = m.anim[anim] || m.anim.rust; if (!a) return false;
  let i = Math.floor((tijd || 0) * a[2] + 1e-6); const n = a[1];
  i = m.eens && anim in m.eens ? Math.max(0, Math.min(n - 1, i)) : ((i % n) + n) % n;
  const s = m.schaal * (maat || 1), c = m.cel;
  g.save(); g.translate(x, y); g.scale(kijk < 0 ? -s : s, s);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(img, i * c, a[0] * c, c, c, -m.anker[0], -m.anker[1], c, c);
  g.restore();
  return true;
}
