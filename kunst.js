'use strict';
/* Dijkwacht: al het tekenwerk. Stijl: donkere omlijning, vlakke kleur, een schaduwtoon en een lichtje. */
const TAU = 6.2832;
function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function ell(g, x, y, rx, ry) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); }
function poly(g, p) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); }
function vul(g, f, s, lw) {
  if (f) { g.fillStyle = f; g.fill(); }
  if (s !== null) { g.strokeStyle = s || LIJN; g.lineWidth = lw || 2; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
}
function grondschaduw(g, x, y, rx, ry) { g.fillStyle = 'rgba(20,30,15,.28)'; ell(g, x, y, rx, ry); g.fill(); }
function lijn(g, x1, y1, x2, y2, kleur, lw) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = kleur; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); }

/* ---------- poppetjes ---------- */
function poppetje(g, x, y, o) {
  /* o: {lijf, hoed:'kap'|'punt'|'muts'|'helm'|'pluim'|'stro', hoedkleur, s} ; (x,y) = voeten */
  const s = o.s || 1;
  g.save(); g.translate(x, y); g.scale(s * (o.kijk || 1), s);
  if (o.cape) { poly(g, [-3.5, -10.5, -9.5, .5, -2, -1.5]); vul(g, o.cape, LIJN, 1.4); }
  rr(g, -4.5, -11, 9, 11, 3.5); vul(g, o.lijf, LIJN, 1.6);
  if (o.rand) { lijn(g, -4, -3.4, 4, -3.4, o.rand, 1.5); lijn(g, 0, -10, 0, -4, o.rand, 1.1); }
  ell(g, 0, -15, 5, 4.6); vul(g, '#f3cfa6', LIJN, 1.6);
  g.fillStyle = LIJN; ell(g, 2, -15.4, .9, 1.1); g.fill();
  if (o.baard) { g.beginPath(); g.moveTo(-1.5, -13.2); g.quadraticCurveTo(2.5, -13 + o.baard * 3.4, 5.6, -13.4); g.closePath(); vul(g, '#ffffff', LIJN, 1.1); }
  const hk = o.hoedkleur || o.lijf;
  if (o.hoed === 'kap') { poly(g, [-5.5, -16, 0, -25, 5.5, -16]); vul(g, hk, LIJN, 1.6); }
  else if (o.hoed === 'punt') { poly(g, [-7, -17.5, 1, -31, 7, -17.5]); vul(g, hk, LIJN, 1.6); ell(g, 1, -31, 1.8, 1.8); vul(g, '#ffe27a', LIJN, 1); }
  else if (o.hoed === 'muts') { g.beginPath(); g.arc(0, -17, 5.4, Math.PI, 0); g.closePath(); vul(g, hk, LIJN, 1.6); }
  else if (o.hoed === 'helm' || o.hoed === 'pluim') {
    g.beginPath(); g.arc(0, -16.5, 5.6, Math.PI, 0); g.closePath(); vul(g, o.helmkleur || '#aeb7c4', LIJN, 1.6);
    lijn(g, -5.6, -16.5, 5.6, -16.5, LIJN, 1.6);
    if (o.hoed === 'pluim') { g.beginPath(); g.moveTo(0, -22); g.quadraticCurveTo(-7, -30, -9, -22); vul(g, '#e2473d', LIJN, 1.4); }
  } else if (o.hoed === 'stro') { ell(g, 0, -18.5, 8, 2.6); vul(g, '#e6c66a', LIJN, 1.4); g.beginPath(); g.arc(0, -19, 4.2, Math.PI, 0); g.closePath(); vul(g, '#e6c66a', LIJN, 1.4); }
  for (let i = 0; i < (o.veren || 0); i++) { g.save(); g.translate(-3 - i * 2.2, -20 - i * .6); g.rotate(-.5 - i * .25); g.beginPath(); g.ellipse(0, -5, 1.5, 5.4, 0, 0, TAU); vul(g, i ? '#ffd24a' : '#ffffff', LIJN, .9); g.restore(); }
  if (o.ster) { ell(g, 1.4, -23.5, 1.5, 1.5); vul(g, '#ffe27a', LIJN, .7); }
  g.restore();
}

/* Soldaten als gerenderde figuur (sprites.js). Welk sheet: de boer van de versterking, een van de twee specialisaties (gewoon of rijk),
   of een van de zes trappen: bouwniveau van de kazerne (0 tot 2) plus 0 tot 3 voor de gekochte sporen harnas, taaiheid en zwaardkunst samen. */
function soldaatSprite(s) {
  if (s.beeld) return SPRITES[s.beeld] ? s.beeld : 'soldaat-5';
  if (s.bond) return 'bond-' + (s.b.beeld || s.bond);
  if (s.tijdelijk) return s.ridder ? 'soldaat-3' : 'soldaat-boer';      // op de hoogste rang komen de boeren in harnas
  const som = trap('kazHarnas') + trap('kazHp') + trap('kazSchade'), extra = som >= 13 ? 3 : som >= 7 ? 2 : som >= 2 ? 1 : 0;
  if (s.spec) return 'soldaat-' + (s.spec === 'a' ? 'paladijn-' : 'berserker-') + (extra >= 2 ? 1 : 0);
  return 'soldaat-' + Math.min(5, (s.rang || 0) + extra);
}
function soldaatSlag(s, nu) {      // true op het moment van de klap. De uithaal begint zo vroeg dat het raakbeeld van de animatie op de klap valt (zie heldSlag).
  const raak = typeof spriteRaak === 'function' ? spriteRaak(soldaatSprite(s), 'aanval') : 0, aanloop = Math.min(raak, (s.slag || 1) * .6);
  if (!s.haalUit) {
    if (s.cd > aanloop) return false;
    if (s.cd < aanloop - .05) s.cd = aanloop;      // eerste klap na aankomst: ook dan eerst uithalen
    s.haalUit = true; s.slagT = nu + Math.max(0, s.cd) - raak;
  }
  if (s.cd > 0) return false;
  s.haalUit = false;
  return true;
}
function tekenSoldaatSprite(g, s, tijd) {      // false = beeld nog niet geladen, dan volgt de getekende soldaat
  if (typeof tekenSprite !== 'function') return false;
  const id = soldaatSprite(s); if (!spriteBeeld(id)) return false;
  const m = (1 + (s.tijdelijk ? 0 : trap('kazHp')) * .03) * (s.groot ? 1.35 : 1), duur = spriteDuur(id, 'aanval');
  let anim = 'rust', t = tijd + (s.fase || 0) * .31, sinds = 9;
  if (s.slagT != null) sinds = tijd - s.slagT;
  else if (s.vecht) sinds = (tijd + (s.fase || 0)) % Math.max(duur + .15, s.slag || 1);      // voorbeeld in het bouwmenu: daar loopt geen gevecht
  const mk = spriteInfo(id); if (s.schietT != null && mk.anim.schiet && tijd - s.schietT < spriteDuur(id, 'schiet')) { anim = 'schiet'; t = tijd - s.schietT; }
  else if (sinds >= 0 && sinds < duur) { anim = 'aanval'; t = sinds; }
  else if (s.loopt) { const inf = spriteInfo(id); anim = 'loop'; t = inf.pas && s.gelopen ? s.gelopen / (inf.pas * m) * spriteDuur(id, 'loop') + (s.fase || 0) * .05 : tijd + (s.fase || 0) * .13; }      // de pasjes volgen de afgelegde weg, zodat de voeten niet glijden
  grondschaduw(g, s.x, s.y + 1, (s.bond ? s.b.maat : 7) * m, (s.bond ? s.b.maat * .37 : 2.6) * m);
  if (!tekenSprite(g, id, anim, t, s.x, s.y, s.kijk || 1, m)) return false;
  const info = spriteInfo(id);
  if (s.hp < s.max) balk(g, s.x, s.y - Math.max(30, info.hoog * info.schaal * m + 5), 16, s.hp / s.max, '#58c063');
  if (!s.tijdelijk && !s.spec && s.rang < 2) spriteBeeld('soldaat-' + Math.min(5, +id.slice(8) + 1));      // de volgende trap alvast laden
  return true;
}
function tekenSoldaat(g, s, tijd) {
  if (s.dood) return;
  if (tekenSoldaatSprite(g, s, tijd)) return;
  if (s.bond) { tekenBondTerugval(g, s); if (s.hp < s.max) balk(g, s.x, s.y - 30, 16, s.hp / s.max, '#58c063'); return; }
  const stap = s.loopt ? Math.sin(tijd * 16 + s.fase) * 1.6 : 0, x = s.x, y = s.y + Math.abs(stap) * -.8;
  grondschaduw(g, s.x, s.y + 1, 7, 2.6);
  const kijk = s.kijk || 1, slag = s.vecht ? Math.sin(tijd * 9 + s.fase) : -.6;
  const harnas = s.tijdelijk ? 0 : trap('kazHarnas'), taai = s.tijdelijk ? 0 : trap('kazHp'), scherp = s.tijdelijk ? 0 : trap('kazSchade'), m = 1 + taai * .035;
  g.save(); g.translate(x, y); g.scale(kijk * m, m);
  if (s.tijdelijk) { g.save(); g.translate(5, -8); g.rotate(.5 + slag * .5); lijn(g, 0, 4, 0, -15, '#7a5230', 2); for (const d of [-3, 0, 3]) lijn(g, d, -15, d, -20, '#8d97a5', 1.6); g.restore(); }
  else {
    const lang = 12 + scherp * 1.3, staal = scherp >= 5 ? '#ffe27a' : scherp >= 3 ? '#9fd0ff' : '#dfe6ee';
    g.save(); g.translate(5, -8); g.rotate(.3 + slag * .9);
    if (scherp >= 4) { g.strokeStyle = scherp >= 5 ? 'rgba(255,220,120,.55)' : 'rgba(150,210,255,.5)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -lang); g.stroke(); }
    lijn(g, 0, 2, 0, -lang, LIJN, 3.6 + scherp * .2); lijn(g, 0, 2, 0, -lang, staal, 2.2 + scherp * .2); lijn(g, -3 - scherp * .2, 0, 3 + scherp * .2, 0, scherp >= 2 ? '#e6c230' : '#8a5a33', 2.2); g.restore();
  }
  g.restore();
  const rang = s.tijdelijk ? 0 : Math.min(2, Math.max(s.rang, taai >= 4 ? 2 : taai >= 2 ? 1 : 0));
  const kleur = s.tijdelijk ? '#b98a4a' : s.spec === 'a' ? '#f4f0e4' : s.spec === 'b' ? '#b0301f' : harnas >= 5 ? '#e6c230' : harnas >= 3 ? '#aeb7c4' : ['#5f7fb8', '#3f63b0', '#27489a'][s.rang];
  poppetje(g, x, y, { lijf: kleur, hoed: s.tijdelijk ? 'stro' : ['muts', 'helm', 'pluim'][rang], hoedkleur: '#8a5a33', helmkleur: s.spec === 'a' ? '#e6c230' : s.spec === 'b' ? '#5a3a2a' : taai >= 5 ? '#e6c230' : null, rand: s.spec === 'a' || (harnas >= 4 && harnas < 5) ? '#e6c230' : null, cape: s.spec === 'a' ? '#3f5aa8' : null, kijk, s: m });
  if (s.spec === 'b') { for (const d of [-1, 1]) { g.save(); g.translate(x + d * 4.5 * m, y - 20 * m); g.rotate(d * .5); poly(g, [-1.4, 0, 0, -6 * m, 1.4, 0]); vul(g, '#fff8e0', LIJN, 1); g.restore(); } }
  if (!s.tijdelijk && (s.rang > 0 || harnas >= 1)) {
    const sk = harnas >= 5 ? '#f1c232' : harnas >= 3 ? '#3f5aa8' : harnas >= 2 ? '#c9ced6' : harnas >= 1 && s.rang === 0 ? '#9a6c3c' : s.rang > 1 ? '#e6c230' : '#c9ced6', sr = 4 + harnas * .35;
    g.save(); g.translate(x - 4 * kijk * m, y - 6 * m); ell(g, 0, 0, sr, sr * 1.25); vul(g, sk, LIJN, 1.4); if (harnas >= 3) { ell(g, 0, 0, 1.5, 1.5); vul(g, '#e6c230', null); } if (harnas >= 4) { g.strokeStyle = '#e6c230'; g.lineWidth = 1; ell(g, 0, 0, sr - 1.3, sr * 1.25 - 1.5); g.stroke(); } g.restore();
  }
  if (s.hp < s.max) balk(g, x, y - 30, 16, s.hp / s.max, '#58c063');
}

function balk(g, x, y, w, f, kleur) {
  rr(g, x - w / 2 - 1, y - 1, w + 2, 5, 2.5); g.fillStyle = 'rgba(20,20,30,.75)'; g.fill();
  rr(g, x - w / 2, y, Math.max(1.5, w * klem(f, 0, 1)), 3, 1.5); g.fillStyle = kleur; g.fill();
}

/* ---------- projectielen en effecten ---------- */
const gloedCache = {};
function gloedBeeld(kleur) {      // zachte lichtvlek, een keer getekend en daarna hergebruikt
  let c = gloedCache[kleur]; if (c) return c;
  c = gloedCache[kleur] = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, kleur); gr.addColorStop(.3, kleur + 'aa'); gr.addColorStop(1, kleur + '00'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  return c;
}
function gloedOp(g, kleur, x, y, s, alfa) { if (alfa <= 0 || s <= 0) return; g.globalAlpha = Math.min(1, alfa); g.drawImage(gloedBeeld(kleur), x - s, y - s, s * 2, s * 2); g.globalAlpha = 1; }

/* tekenSchot: wat de schutters van de bendes werpen of schieten: pijl, pijltje, kogel, mes, bal (sneeuw), flacon of vuur */
function tekenSchot(g, p) {
  const h = p.hoek || 0, draai = (p.draai = (p.draai || 0) + .35); g.save(); g.translate(p.x, p.y);
  if (p.schot === 'pijl' || p.schot === 'pijltje') { const l = p.schot === 'pijl' ? 1 : .7; g.rotate(h); g.scale(l, l); lijn(g, -9, 0, 6, 0, '#1b2440', 3.6); lijn(g, -9, 0, 6, 0, '#c79a5a', 1.8); g.beginPath(); g.moveTo(11, 0); g.lineTo(5, -3); g.lineTo(5, 3); g.closePath(); vul(g, '#dfe6ee', LIJN, 1); lijn(g, -10, -2.4, -7, 0, p.schot === 'pijl' ? '#f2ead8' : '#d9509a', 1.6); lijn(g, -10, 2.4, -7, 0, p.schot === 'pijl' ? '#f2ead8' : '#d9509a', 1.6); }
  else if (p.schot === 'kogel') { g.rotate(h); lijn(g, -16, 0, -3, 0, 'rgba(255,226,150,.65)', 2.6); ell(g, 0, 0, 2.8, 2.8); vul(g, '#3a4150', LIJN, 1); }
  else if (p.schot === 'mes') { g.rotate(h + draai * 2); g.beginPath(); g.moveTo(8, 0); g.lineTo(0, -2.2); g.lineTo(-1, 2.2); g.closePath(); vul(g, '#e8eef6', LIJN, 1); lijn(g, -1, 0, -6, 0, '#5a3a22', 2.6); }
  else if (p.schot === 'bal') { ell(g, 0, 0, 6, 6); vul(g, '#eef7ff', LIJN, 1.4); ell(g, -1.8, -2, 2, 1.6); g.fillStyle = '#fff'; g.fill(); }
  else if (p.schot === 'flacon') { g.rotate(draai); ell(g, 0, 1.5, 4.6, 4.6); vul(g, '#9fe04a', LIJN, 1.3); g.fillStyle = '#dfeef0'; g.fillRect(-1.5, -6, 3, 4); }
  else { const k = 1 + .15 * Math.sin(draai * 5); g.rotate(h); g.globalCompositeOperation = 'lighter'; ell(g, -6, 0, 9 * k, 5 * k); g.fillStyle = 'rgba(255,110,20,.5)'; g.fill(); g.globalCompositeOperation = 'source-over'; ell(g, 0, 0, 5.4 * k, 5 * k); g.fillStyle = '#ff7a1a'; g.fill(); ell(g, 1, 0, 3, 2.8); g.fillStyle = '#ffe9a0'; g.fill(); }
  g.restore();
}
function tekenProjectiel(g, p, tijd) {
  if (p.soort === 'bom' && p.t < 0) return;
  if (p.soort === 'raket') { tekenRaket(g, p, tijd); return; }
  if (p.soort === 'spuug' && p.schot) { tekenSchot(g, p); return; }
  if (p.soort === 'spuug') { g.save(); g.globalAlpha = .9; ell(g, p.x, p.y, 4.2, 4.2); vul(g, p.kleur || '#9fe04a', LIJN, 1.4); g.globalAlpha = .5; ell(g, p.x - Math.cos(p.hoek || 0) * 6, p.y - Math.sin(p.hoek || 0) * 6, 2.6, 2.6); g.fillStyle = p.kleur || '#9fe04a'; g.fill(); g.restore(); return; }
  if (p.pegel) { tekenPegel(g, p); return; }
  if (p.soort === 'pijl' && p.bijl) { g.save(); g.translate(p.x, p.y); g.rotate(tijd * 18); lijn(g, -6, 0, 6, 0, LIJN, 3.4); lijn(g, -6, 0, 6, 0, '#8a5a33', 1.8); poly(g, [2, -1, 4, -7, 9, -5, 8, 1]); vul(g, '#dfe6ee', LIJN, 1.1); g.restore(); return; }
  if (p.soort === 'pijl') {
    g.save(); g.translate(p.x, p.y); g.rotate(p.hoek || 0);
    const ps = trap('boogSchade'), veer = p.crit ? '#ff9a7a' : '#ffffff'; if (p.groot) g.scale(1.5, 1.5);
    lijn(g, -38, 0, -10, 0, 'rgba(255,255,255,' + (p.groot ? .2 : .12) + ')', p.groot ? 3.4 : 2.6); lijn(g, -25, 0, -12, 0, 'rgba(255,255,255,' + (p.groot ? .55 : .3) + ')', p.groot ? 1.8 : 1.2);
    lijn(g, -9, 0, 5, 0, LIJN, 3.2); lijn(g, -9, 0, 5, 0, '#8a5a33', 1.6);
    poly(g, [5, -2.6 - ps * .25, 10 + ps * .5, 0, 5, 2.6 + ps * .25]); vul(g, ps >= 4 ? '#ffd24a' : ps >= 2 ? '#ffb07a' : '#dfe6ee', LIJN, 1);
    poly(g, [-6.5, 0, -10, -3.4, -13, -3.4, -9.5, 0]); vul(g, veer, LIJN, .8); poly(g, [-6.5, 0, -10, 3.4, -13, 3.4, -9.5, 0]); vul(g, veer, LIJN, .8);
    g.restore();
  } else if (p.soort === 'bol') {
    const kern = p.storm ? '#ffe27a' : p.ijs ? '#d8f0ff' : '#8fdcff', dl = p.doel, a = dl ? Math.atan2(dl.y - p.y, dl.x - p.x) : 0;
    for (let i = 3; i >= 1; i--) gloedOp(g, kern, p.x - Math.cos(a) * i * 7, p.y - Math.sin(a) * i * 7, 10 - i * 1.8, .5 - i * .11);
    gloedOp(g, kern, p.x, p.y, 15, .95);
    g.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) { const b = tijd * 9 + i * TAU / 3; ell(g, p.x + Math.cos(b) * 7.5, p.y + Math.sin(b) * 4.6, 1.2, 1.2); g.fill(); }
    g.save(); g.translate(p.x, p.y); g.rotate(tijd * 6); poly(g, [-5.6, 0, -1.3, -1.3, 0, -5.6, 1.3, -1.3, 5.6, 0, 1.3, 1.3, 0, 5.6, -1.3, 1.3]); g.fill(); g.restore();
  } else if (p.soort === 'bom') {
    const f = klem(p.t / p.duur, 0, 1), plek = q => [p.sx + (p.tx - p.sx) * q, p.sy + (p.ty - p.sy) * q, Math.sin(q * Math.PI) * 90];
    const [gx, gy, hoog] = plek(f);
    grondschaduw(g, gx, gy + 2, 6 - hoog * .03, 2.4);
    for (let i = 4; i >= 1; i--) { const q = f - i * .045; if (q < 0) continue; const [rx, ry, rh] = plek(q); g.globalAlpha = .36 - i * .07; ell(g, rx, ry - rh - 8, 2.6 + i * 1.2, 2.6 + i * 1.2); g.fillStyle = '#e2dcd2'; g.fill(); }
    g.globalAlpha = 1;
    const by = gy - hoog - 8;
    if (p.beeldje) for (let i = 3; i >= 1; i--) { const q = f - i * .022; if (q < 0) continue; const [rx, ry, rh] = plek(q); g.globalAlpha = .3 - i * .07; tekenBijzBom(g, p, rx, ry - rh - 8, p.t + (p.lo % 7) - i * .02); } g.globalAlpha = 1;      // bewegingsonscherpte
    if (p.beeldje) { tekenBijzBom(g, p, gx, by, p.t + (p.lo % 7)); g.globalAlpha = 1; return; }
    ell(g, gx, by, 6.2, 6.2); vul(g, '#2f3138'); g.strokeStyle = '#4a4f58'; g.lineWidth = 1.4; g.beginPath(); g.arc(gx, by, 4, .5, 2.2); g.stroke();
    ell(g, gx - 2.2, by - 2.4, 1.9, 1.4); g.fillStyle = 'rgba(255,255,255,.45)'; g.fill();
    rr(g, gx + 1.6, by - 8, 3.4, 3, 1); vul(g, '#5a5048', LIJN, 1); lijn(g, gx + 3.3, by - 8, gx + 5, by - 11, '#c9a878', 1.2);
    gloedOp(g, '#ffb03a', gx + 5, by - 11.5, 7, .7);
    g.save(); g.translate(gx + 5, by - 11.5); g.rotate(tijd * 20); const s = 2.4 + Math.sin(tijd * 40); poly(g, [-s, 0, -.7, -.7, 0, -s, .7, -.7, s, 0, .7, .7, 0, s, -.7, .7]); g.fillStyle = '#fff6c0'; g.fill(); g.restore();
  } else if (p.soort === 'meteoor' && p.t >= 0) {
    const f = klem(p.t / p.duur, 0, 1), x = p.tx - (1 - f) * 120, y = p.ty - (1 - f) * 330, R = p.straal * (1 - f * .3);
    g.fillStyle = 'rgba(255,90,40,' + (.08 + f * .14).toFixed(2) + ')'; ell(g, p.tx, p.ty, R, R * .42); g.fill();
    g.strokeStyle = 'rgba(255,90,40,.6)'; g.lineWidth = 2; g.setLineDash([7, 5]); g.lineDashOffset = -tijd * 30; ell(g, p.tx, p.ty, R, R * .42); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
    gloedOp(g, '#ff8a2a', x, y, 26, .8);
    for (let i = 6; i >= 0; i--) { g.globalAlpha = .15 * (7 - i); const wb = Math.sin(tijd * 30 + i) * 1.4; ell(g, x - i * 6.6 + wb, y - i * 18, 11.5 - i * 1.4, 11.5 - i * 1.4); g.fillStyle = i < 2 ? '#ffe27a' : i < 4 ? '#ff9a3a' : '#e8521a'; g.fill(); }
    g.globalAlpha = 1; ell(g, x, y, 9, 9); vul(g, '#ffb03a', '#a8401a', 2);
    ell(g, x - 2.4, y - 2.6, 2.6, 2); g.fillStyle = '#fff0a0'; g.fill(); ell(g, x + 3, y + 2.4, 2, 1.6); g.fillStyle = '#c8501a'; g.fill();
  }
}
function tekenDeeltje(g, d) {
  const f = klem(d.leven / d.max, 0, 1);
  if (d.soort === 'bliksem') {
    g.globalAlpha = f;
    for (const [kleur, lw] of [['rgba(255,240,150,.5)', 7], [d.kleur, 2.6], ['#ffffff', 1.1]]) { g.strokeStyle = kleur; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(d.x, d.y); for (let i = 1; i < 5; i++) { const q = i / 5; g.lineTo(d.x + (d.x2 - d.x) * q + Math.sin(i * 7.3 + d.x) * 7, d.y + (d.y2 - d.y) * q + Math.cos(i * 5.1 + d.y) * 7); } g.lineTo(d.x2, d.y2); g.stroke(); }
    gloedOp(g, '#fff6a0', d.x2, d.y2, 16, f * .9);
  } else if (d.soort === 'ring') {
    const R = d.r * (1.15 - f), boem = d.kleur === '#fff2c0';
    if (boem) {                                           // ontploffing: vuurbal, stralen en een schokgolf
      const u = 1 - f, s = d.r * (.2 + u * .34);
      gloedOp(g, '#ffb03a', d.x, d.y - 4, d.r * (.5 + u * .5), f * .9);
      g.globalAlpha = Math.min(1, f * 1.5); ell(g, d.x, d.y - s * .35, s, s * .82); g.fillStyle = '#ff7a2a'; g.fill();
      for (let i = 0; i < 5; i++) { const a = i * 1.256 + d.x; ell(g, d.x + Math.cos(a) * s * .7, d.y - s * .35 + Math.sin(a) * s * .5, s * .42, s * .36); g.fill(); }
      ell(g, d.x, d.y - s * .4, s * .66, s * .54); g.fillStyle = '#ffd24a'; g.fill();
      if (f > .45) { ell(g, d.x, d.y - s * .45, s * .34, s * .28); g.fillStyle = '#fffbe0'; g.fill(); }
      g.strokeStyle = '#fff2c0'; g.lineWidth = 2.2; g.lineCap = 'round';
      for (let i = 0; i < 7; i++) { const a = i * .898 + d.y, r0 = d.r * (.25 + u * .5), r1 = r0 + d.r * .22 * f; g.beginPath(); g.moveTo(d.x + Math.cos(a) * r0, d.y - 3 + Math.sin(a) * r0 * .6); g.lineTo(d.x + Math.cos(a) * r1, d.y - 3 + Math.sin(a) * r1 * .6); g.stroke(); }
    }
    g.globalAlpha = f * f * .2; g.fillStyle = d.kleur; ell(g, d.x, d.y, R, R * .5); g.fill();
    g.globalAlpha = f; g.strokeStyle = d.kleur; g.lineWidth = 3.2 * f + 1; ell(g, d.x, d.y, R, R * .5); g.stroke();
    g.globalAlpha = f * .4; g.lineWidth = 1.4; ell(g, d.x, d.y, R * .74, R * .37); g.stroke();
  } else if (d.soort === 'rook') {
    const R = d.r * (1.6 - f);
    g.globalAlpha = f * .5; g.fillStyle = '#231c18'; ell(g, d.x + 1, d.y + 1.6, R, R * .94); g.fill();
    g.globalAlpha = f * .62; g.fillStyle = d.kleur; ell(g, d.x, d.y, R * .95, R * .88); g.fill(); ell(g, d.x + R * .5, d.y + R * .2, R * .5, R * .46); g.fill(); ell(g, d.x - R * .55, d.y + R * .25, R * .44, R * .4); g.fill();
    g.globalAlpha = f * .28; g.fillStyle = '#ffffff'; ell(g, d.x - R * .3, d.y - R * .34, R * .42, R * .32); g.fill();
  } else if (d.soort === 'munt') {
    const oud = d.max - d.leven, y = d.y + 190 * oud * oud, b = Math.abs(Math.cos(d.leven * 13 + d.x));
    g.globalAlpha = Math.min(1, f * 4); ell(g, d.x, y, d.r * b + .7, d.r); vul(g, '#f1c232', '#8a6a12', 1.1); ell(g, d.x - b, y - 1, 1.2 * b + .2, 1.4); g.fillStyle = '#fff0a0'; g.fill();
  } else if (d.soort === 'vonk') {
    const oud = d.max - d.leven, y = d.y + 120 * oud * oud, l = .045;
    g.globalAlpha = f; g.strokeStyle = d.kleur; g.lineWidth = d.r; g.lineCap = 'round'; g.beginPath(); g.moveTo(d.x, y); g.lineTo(d.x - d.vx * l, y - (d.vy + 240 * oud) * l); g.stroke();
  } else if (d.soort === 'plons') {
    const oud = d.max - d.leven, y = d.y + 210 * oud * oud;
    g.globalAlpha = Math.min(1, f * 2.5); ell(g, d.x, y, d.r, d.r * 1.3); vul(g, d.kleur, 'rgba(40,80,120,.7)', .8);
  } else {
    const R = d.r * (.4 + f * .6), snel = Math.hypot(d.vx || 0, d.vy || 0);
    g.globalAlpha = Math.min(1, f * 1.6);
    if (snel > 55 && R < 4.2) { g.strokeStyle = d.kleur; g.lineWidth = R * 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - d.vx * .035, d.y - d.vy * .035); g.stroke(); }
    ell(g, d.x, d.y, R, R); g.fillStyle = d.kleur; g.fill();
    if (R > 2.2) { g.strokeStyle = 'rgba(43,29,20,.35)'; g.lineWidth = .9; g.stroke(); g.globalAlpha *= .6; g.fillStyle = '#ffffff'; ell(g, d.x - R * .3, d.y - R * .3, R * .36, R * .3); g.fill(); }
  }
  g.globalAlpha = 1;
}

/* ---------- pictogrammen ---------- */
function icoon(g, soort, x, y, m, kleur) {
  g.save(); g.translate(x, y); g.scale(m || 1, m || 1);
  const k = kleur || INKT; g.strokeStyle = k; g.fillStyle = k; g.lineWidth = 2.6; g.lineCap = 'round'; g.lineJoin = 'round';
  if (soort === 'boog') { g.beginPath(); g.arc(-4, 0, 11, -1.2, 1.2); g.stroke(); lijn(g, -9, 0, 9, 0, k, 2.4); poly(g, [9, -4, 14, 0, 9, 4]); g.fillStyle = k; g.fill(); }
  else if (soort === 'magie') { poly(g, [0, -13, 4, -4, 13, 0, 4, 4, 0, 13, -4, 4, -13, 0, -4, -4]); g.fill(); }
  else if (soort === 'mortier') { ell(g, -1, 3, 9, 9); g.fill(); lijn(g, 5, -5, 9, -10, k, 2.4); ell(g, 10, -12, 2.4, 2.4); g.fillStyle = ORANJE; g.fill(); }
  else if (soort === 'kazerne') { g.beginPath(); g.moveTo(-10, -11); g.lineTo(10, -11); g.lineTo(10, 1); g.quadraticCurveTo(10, 10, 0, 14); g.quadraticCurveTo(-10, 10, -10, 1); g.closePath(); g.fill(); lijn(g, 0, -7, 0, 9, ROOM, 2.4); lijn(g, -6, -1, 6, -1, ROOM, 2.4); }
  else if (soort === 'op') { poly(g, [0, -13, 12, 1, 5, 1, 5, 12, -5, 12, -5, 1, -12, 1]); g.fill(); }
  else if (soort === 'verkoop') { ell(g, 0, 0, 12, 12); g.fillStyle = '#e6b422'; g.fill(); g.strokeStyle = '#8a6a12'; g.stroke(); lijn(g, -5, 0, 5, 0, '#8a6a12', 3); }
  else if (soort === 'vlag') { lijn(g, -7, 13, -7, -13, k, 2.6); poly(g, [-7, -13, 11, -8, -7, -2]); g.fillStyle = ORANJE; g.fill(); g.strokeStyle = k; g.lineWidth = 1.6; g.stroke(); }
  else if (soort === 'hart') { g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-16, -3, -8, -14, 0, -6); g.bezierCurveTo(8, -14, 16, -3, 0, 9); g.fillStyle = '#e2473d'; g.fill(); g.strokeStyle = '#7a1f1a'; g.lineWidth = 1.8; g.stroke(); }
  else if (soort === 'munt') { ell(g, 0, 0, 9, 9); g.fillStyle = '#f1c232'; g.fill(); g.strokeStyle = '#8a6a12'; g.lineWidth = 1.8; g.stroke(); ell(g, 0, 0, 4.6, 4.6); g.strokeStyle = '#b8901c'; g.lineWidth = 1.4; g.stroke(); }
  else if (soort === 'kroon') { poly(g, [-10, 7, -11, -6, -5, 0, 0, -9, 5, 0, 11, -6, 10, 7]); g.fillStyle = ORANJE; g.fill(); g.strokeStyle = '#8a4a08'; g.lineWidth = 1.8; g.stroke(); }
  else if (soort === 'boeren') { for (const d of [-6, 6]) { ell(g, d, -6, 4.4, 4.4); g.fill(); rr(g, d - 5, -1, 10, 12, 4); g.fill(); } }
  else if (soort === 'vuur') { g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(12, -3, 11, 13, 0, 13); g.bezierCurveTo(-11, 13, -10, 2, -4, -3); g.bezierCurveTo(-3, 2, 1, 1, 0, -14); g.fillStyle = '#ff7a2a'; g.fill(); g.strokeStyle = '#8a2a0a'; g.lineWidth = 1.8; g.stroke(); ell(g, 0, 6, 3.6, 5); g.fillStyle = '#ffe27a'; g.fill(); }
  else if (soort === 'pauze') { rr(g, -8, -9, 5.5, 18, 2); g.fill(); rr(g, 2.5, -9, 5.5, 18, 2); g.fill(); }
  g.restore();
}
