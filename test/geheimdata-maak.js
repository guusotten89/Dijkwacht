/* Maakt dijkwacht/geheimdata.js uit ontwerp/geheimen.json (plus de gemeten plekken in /home/claude/test/geheimplekken.json). node geheimdata-maak.js */
const fs = require('fs'), d = JSON.parse(fs.readFileSync('/home/claude/ontwerp/geheimen.json', 'utf8')), PL = '/home/claude/test/geheimplekken.json';
/* bijstellingen op de json: punten die in de plaat net ergens anders blijken te zitten (gezien op de kaarten zelf) */
let plekkenHand = {}, BIJ = {}; try { BIJ = JSON.parse(fs.readFileSync('/home/claude/test/geheimbij.json', 'utf8')); } catch (e) {}
const tekst = s => s == null ? s : s.replace(/ruine/g, 'ruïne').replace(/pinguin/g, 'pinguïn').replace(/drieennegentig/g, 'drieënnegentig').replace(/[\u2013\u2014~]/g, ',').replace(/\s+/g, ' ');
const plek = p => [p.bij.replace('blikvanger:', '@'), p.dx, p.dy];
const par = q => { const o = {}; for (const [k, v] of Object.entries(q || {})) { if (k === 'naar') o.naar = plek(v); else if (k === 'neem') o.neem = { lv: v.level, plek: plek(v.plek), beeld: v.beeld }; else if (k === 'punten') o.punten = v.map(p => Array.isArray(p) ? p : plek(p)); else o[k] = v; } return o; };
const uit = d.geheimen.map(g => { const o = { id: g.id, lv: g.level || 0, naam: tekst(g.naam), hint: tekst(g.hint), fluister: tekst(g.fluister), graad: g.graad, s: g.soort, plek: plek(g.plek) };
  if (g.par) o.par = par(g.par); if (g.delen) o.delen = g.delen.map(q => { const e = { lv: q.level, plek: plek(q.plek), par: par(q.par), zegt: tekst(q.zegt) }; if (q.noot) { e.noot = q.noot; e.kleur = q.kleur; } return e; });
  o.vondst = tekst(g.vondst); o.kr = g.beloning.kronen; if (g.beloning.goud) o.goud = g.beloning.goud; if (g.beloning.kist) o.kist = g.beloning.kist; if (g.oud) o.oud = g.oud;
  if (g.id === 'groot-lied') o.lv = 1; const b = BIJ[g.id]; if (b) { if (b.plek) o.plek = b.plek; if (b.par) Object.assign(o.par, b.par); if (b.delen) for (const [i, w] of Object.entries(b.delen)) { if (w.plek) o.delen[i].plek = w.plek; if (w.par) Object.assign(o.delen[i].par, w.par); } } return o; });
try { Object.assign(plekkenHand = {}, JSON.parse(fs.readFileSync('/home/claude/test/geheimhand.json', 'utf8'))); } catch (e) {}
const js = v => JSON.stringify(v).replace(/"([a-zA-Z_][a-zA-Z0-9_]*)":/g, '$1:').replace(/"((?:[^"\\'])*)"/g, "'$1'");
let plekken = {}; try { plekken = JSON.parse(fs.readFileSync(PL, 'utf8')); } catch (e) {} Object.assign(plekken, plekkenHand);
fs.writeFileSync('/home/claude/dijkwacht/geheimdata.js', `'use strict';
/* Dijkwacht: de zestig geheimen als gegevens. Gemaakt uit ontwerp/geheimen.json door test/geheimdata-maak.js; de motor staat in geheimen.js.
   lv = level (of de levels in delen), s = soort (een van de twaalf), plek = [bij, dx, dy] ('@naam' is een blikvanger), par = de knoppen van de soort, kr en goud = beloning.
   GEHOUD: bij welk nieuw geheim een oude vondst hoort. GEHPLEK: vooraf gemeten vrije plekken in de platen (geen boom, pad, water of bouwplek); klopt er een niet meer, dan zoekt geheimen.js zelf een nieuwe. */
const GEHEIMEN = [
${uit.map(o => '  ' + js(o)).join(',\n')}
];
const GEHOUD = ${js(Object.fromEntries(d.oud.map(o => [o.id, o.hoortBij])))};
const GEHPLEK = ${js(plekken)};
`);
console.log(uit.length, 'geheimen,', Object.keys(plekken).length, 'plekken,', fs.statSync('/home/claude/dijkwacht/geheimdata.js').size, 'bytes');
