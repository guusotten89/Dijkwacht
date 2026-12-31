'use strict';
/* Dijkwacht: spelregels, simulatie, HUD en besturing. */
let G = null, achtergrond = null, canvas = null, ctx = null, schaal = 1;

/* ---------- paden en bouwplaatsen ---------- */
function maakPad(ruw) {
  const P = ruw.map(p => ({ x: p[0], y: p[1] })), pts = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let s = 0; s < 14; s++) {
      const t = s / 14, t2 = t * t, t3 = t2 * t;
      pts.push({
        x: .5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y: .5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
      });
    }
  }
  pts.push(P[P.length - 1]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return { pts, cum, len: cum[cum.length - 1] };
}
function puntOpPad(p, afst, start) {
  let i = start || 0; afst = klem(afst, 0, p.len);
  while (i < p.pts.length - 2 && afst > p.cum[i + 1]) i++;
  const a = p.pts[i], b = p.pts[i + 1], L = (p.cum[i + 1] - p.cum[i]) || 1, f = (afst - p.cum[i]) / L;
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, dx: (b.x - a.x) / L, dy: (b.y - a.y) / L, seg: i };
}
function dichtstOpPad(x, y) {
  let best = null, bd = 1e9;
  for (const p of G.paden) for (const q of p.pts) { const d = Math.hypot(q.x - x, q.y - y) + (p.dicht ? 40 : 0); if (d < bd) { bd = d; best = q; } }      // een nog gesloten pad telt pas mee als er niets anders in de buurt is
  return { x: best.x, y: best.y, afstand: Math.hypot(best.x - x, best.y - y) };
}
/* maakPlekken staat in paden.js */

/* ---------- waves ---------- */
/* stoten: van een lijstje soorten naar een lange wave met ritme. Elke soort komt in meerdere stoten van een handvol man, de soorten wisselen elkaar af,
   en elke stoot kiest zijn eigen ingang. Een op de vier waves is een stormloop: een lange stroom van een soort. De laatste wave is het zwaarst.
   Meer man betekent ieder wat minder taai en minder goud; L.menigte zegt hoeveel meer man. */
function stoten(groepen, open, nieuw, n, L, rng) {
  const licht = t => ['vechter', 'snel', 'zwerm', undefined].includes(VIJ[t].rol) && VIJ[t].kost < 90 && !VIJ[t].vlieg, storm = !nieuw && n > 2 && n % 4 === 3 && n !== L.waves, groot = groepen.filter(q => licht(q.t)).sort((a, b) => b.n - a.n)[0];
  const slot = !L.eindeloos && n === L.waves ? 1.35 : 1, rijen = groepen.map(q => {
    let M = 1; const ruim = (L.menigte || 1.5) * (n === 1 ? .8 : 1);
    if (licht(q.t)) M = ruim * (storm ? (q === groot ? 1.9 : .5) : 1); else if (q.n > 1) M = 1 + (ruim - 1) * .5;
    const man = Math.max(1, Math.round(q.n * M * slot)), deel = man / slot / q.n, d = licht(q.t) ? Math.pow(deel, storm && q === groot ? .8 : .9) : deel, stoot = licht(q.t) ? (storm && q === groot ? 10 : 4 + Math.floor(rng() * 4)) : 2, uit = [];
    for (let over = man; over > 0;) { const k = over <= stoot + 1 ? over : stoot; uit.push({ t: q.t, n: k, goudM: (q.goudM || 1) / deel, hp: q.hp / d, gat: licht(q.t) ? Math.max(.42, Math.min(1.1, VIJ[q.t].gat * .62)) : Math.min(3.2, VIJ[q.t].gat * .8) }); over -= k; }
    return uit;
  });
  const volg = []; rijen.sort((a, b) => VIJ[a[0].t].kost - VIJ[b[0].t].kost);      // om en om, het lichte volk voorop en het zware erachteraan
  const max = Math.max(...rijen.map(r => r.length)); for (let k = 0; k < max; k++) for (const r of rijen) { const plek = r.length === max ? k : k - Math.floor((max - r.length) / 2); if (r[plek]) volg.push(r[plek]); }
  const lengte = l => l.reduce((a, q) => a + Math.max(.8, (q.n - 1) * q.gat) + 2.6, 0), minst = L.eindeloos ? Math.min(22, 8 + n) : Math.min(38, 7 + 2.1 * n), gevolg = L.types.filter(q => !q[2] && q[1] <= n && VIJ[q[0]].bende && licht(q[0]) && VIJ[q[0]].rol === 'vechter' && !VIJ[q[0]].schot && !VIJ[q[0]].ontplof).map(q => q[0]).slice(0, 3);      // een korte wave krijgt gevolg: gewone bendeleden tussen de zware jongens door
  for (let k = 0; gevolg.length && lengte(volg) < minst && k < 14; k++) { const m = 5 + Math.floor(rng() * 4), t = gevolg[(k + n) % gevolg.length]; volg.splice(Math.min(volg.length, 1 + k * 2), 0, { t, n: m, goudM: .35, hp: .5, gat: Math.max(.5, Math.min(1.1, VIJ[t].gat * .7)) }); }
  let t = 0; volg.forEach((q, k) => { q.start = t; q.pad = k === 0 && nieuw ? nieuw.pad : open[(k + n) % open.length]; t += Math.max(.8, (q.n - 1) * q.gat) + (storm ? 1.2 : 2.4 + rng() * 1.6); if (open.length > 1 && !storm) t -= Math.min(2.2, q.n * q.gat * .35); });      // met meer ingangen lopen de stoten wat door elkaar
  volg.duur = Math.max(...volg.map(q => q.start + q.n * q.gat)); return volg;
}

function maakWave(n, L, rng, aantalPaden, factor) {
  const budget = (L.b0 + L.b1 * n + (L.b2 || 0) * n * n) * (factor || 1);
  let kan = L.types.filter(t => n >= t[1] && !t[2] && VIJ[t[0]].kost <= budget * .8).map(t => t[0]); if (!kan.length) kan = L.types.filter(t => n >= t[1] && !t[2]).map(t => t[0]);      // t[2]: een minibaas, komt alleen op zijn eigen wave
  const keuze = L.types.filter(t => t[1] === n && n > 1).map(t => t[0]);
  const soorten = Math.min(kan.length, Math.max(keuze.length + (keuze.some(t => VIJ[t].bende) ? 0 : 1), n < 2 ? 1 : n < 5 ? 2 : n < 9 ? 3 : 4));      // minstens een soort is van de bende
  let pogingen = 0;
  while (keuze.length < soorten && pogingen++ < 60) {
    const wil = rng() < (keuze.some(q => VIJ[q].bende) ? .8 : 1), soort = kan.filter(t => !!VIJ[t].bende === wil), uitlijst = soort.length ? soort : kan, t = uitlijst[Math.floor(Math.max(rng(), rng()) * uitlijst.length)];      // ruim twee derde is mens: de bende van het land
    if (!keuze.includes(t)) keuze.push(t);
  }
  const open = openPaden(L, n, aantalPaden), nieuw = (L.openingen || []).find(o => o.wave === n);      // alleen paden die op deze wave open zijn
  let groepen = keuze.map((t, i) => {
    const wicht = t => VIJ[t].vlieg ? .5 : t === L.types[0][0] ? 2 : VIJ[t].rol === 'zwerm' || VIJ[t].dief ? .55 : VIJ[t].schot ? .75 : 1.4, deel = budget * wicht(t) / keuze.reduce((s, q) => s + wicht(q), 0), aantal = Math.max(1, Math.round(deel / VIJ[t].kost)), hp = Math.max(.4, Math.min(1, deel * 1.7 / VIJ[t].kost));      // een zwaargewicht die eigenlijk te duur is voor deze wave komt alleen, en wat zwakker
    const troep = VIJ[t].bende && !VIJ[t].vlieg && aantal > 1 && ['vechter', 'snel', 'zwerm'].includes(VIJ[t].rol) ? 1.7 : 1, man = VIJ[t].bende ? Math.round(aantal * troep) : Math.min(aantal, 9), M = man / aantal;      // een bende komt als troep: meer man, ieder wat minder taai en met minder goud op zak; een zwerm wezens blijft klein, maar is dan taaier
    return { t, n: man, goudM: 1 / M, gat: Math.min(VIJ[t].gat / M, 24 / man), start: i * 3.5, pad: open[(i + n) % open.length], hp: hp / M };
  });
  groepen = stoten(groepen, open, nieuw, n, L, rng);
  if (L.baas && n === L.waves) groepen.push({ t: L.baasType || 'ko', n: 1, gat: 1, start: Math.max(9, groepen.duur * .55), pad: 0, hp: L.baasHp || 1, levens: L.baasLevens });
  if (L.eindeloos && n % 15 === 0) { const rij = ['bg8', 'bz8', 'bb8', 'bd8', 'bj8', 'bi8', 'bs8', 'ko'], t = rij[(n / 15 - 1) % rij.length]; groepen.push({ t, n: 1, gat: 1, start: Math.max(6, groepen.duur * .5), pad: open[n / 15 % open.length], hp: 2000 / VIJ[t].hp, levens: 5 }); }      // om de vijftien waves een aanvoerder
  return groepen;
}

/* opDeGrond: hetzelfde level zonder vliegers, voor een proef met torens die niet omhoog kunnen schieten */
const vliegtIets = t => { const d = VIJ[t]; return !!d.vlieg || !!(d.kroost && VIJ[d.kroost.t].vlieg) || !!(d.roept && VIJ[d.roept.t].vlieg); };
function opDeGrond(L) { const types = L.types.filter(t => !vliegtIets(t[0])); return Object.assign(Object.create(L), { types }); }

/* ---------- een potje starten ---------- */
function startSpel(modus, levelIdx, proef) {      // proef: 4 (alleen bepaalde torens) of 5 (de lange wave), zie sterren.js
  const L = modus === 'veldtocht' ? LEVELS[levelIdx] : EINDELOOS, coop = modus === 'coop';
  const paden = L.paden.map(maakPad), wereld = maakWereld(L, paden); let plekken = maakPlekken(paden, L.plekken, wereld.nat, L, wereld);
  vulWereld(wereld, paden, plekken);
  if (modus !== 'veldtocht' || !PROEF[proef]) proef = 0; const PR = PROEF[proef] || {}, regel = proef === 4 ? proefRegel(levelIdx) : null;
  if (coop) plekken.forEach((p, i) => { p.eig = i % 2; });
  const rng = zaadRng(L.zaad * 97 + 5), graad = modus === 'veldtocht' ? GRADEN[S.graad] || GRADEN[1] : GRADEN[1], start = Math.round(L.goud * graad.goud * (PR.goud || 1)) + V('algGoud'); let dicht = [];
  if (PR.plekken) [plekken, dicht] = minderPlekken(plekken, PR.plekken, zaadRng(L.zaad * 31 + 9));
  const maxLevens = proef ? PR.levens : (modus === 'veldtocht' ? 20 : 15) + U('algLevens');
  G = {
    modus, levelIdx, L, coop, proef, dicht, torensMag: regel ? regel.t : null, proefHp: proef ? proefHp(proef, levelIdx) : 1, paden, plekken, wereld, rng, tijd: 0, snelheid: 1, pauze: false, klaar: false,
    levens: maxLevens, maxLevens, goud: coop ? [Math.round(start * .7), Math.round(start * .7)] : [start, 0],
    graad, vijanden: [], soldaten: [], projectielen: [], deeltjes: [], teksten: [], torens: [], vliegers: [], plassen: [], resten: [], kraters: [],
    wave: 0, waves: null, wachtrij: [], volgendeIn: null, volgendeMax: 1,
    spreuk: { versterking: 0, [gekozenSpreuk()]: 0 }, spreuk2: gekozenSpreuk(), fx: [], telling: { torenPiek: 0, spreuken: 0, vroeg: 0 }, uitleg: null, richt: null, menu: null, rally: null,
    held: null, heldKies: false, heldFx: [], straks: [],
    cam: { z: 1, x: 0, y: 0 }, buit: L.buit || 1, gebankt: 0, gehaald: 0, kisten: [], gezien: {}, toast: null, schud: 0, rood: 0, resultaat: null
  };
  if (modus === 'veldtocht') { G.waves = []; const LP = regel && regel.grond ? opDeGrond(L) : proef === 5 ? Object.assign(Object.create(L), { waves: proefWaves(L) }) : L; for (let n = 1; n <= LP.waves; n++) G.waves.push(maakWave(n, LP, rng, paden.length, 1)); }
  G.held = maakHeld(); G.bijz = maakBijzonder(L);
  if (modus === 'veldtocht' && levelIdx === 0 && !S.uitleg && !proef) G.uitleg = { stap: 0, t: 0, sla: null };
  if (typeof laadVijandBeelden === 'function') laadVijandBeelden();      // gerenderde vijanden van de eerste golf alvast laden
  achtergrond = typeof document !== 'undefined' && !wereld.plaat ? maakAchtergrond(L, paden, plekken, wereld) : null;
  meld(proef === 4 ? 'Vierde ster: ' + regel.naam.toLowerCase() + '. Je hebt ' + PR.levens + ' levens.' : proef === 5 ? 'Vijfde ster: zodra je begint, blijven ze komen. Je hebt ' + PR.levens + ' levens.' : L.naam + (modus === 'veldtocht' ? ': ' + L.waves + ' waves' : coop ? ': samen zo ver mogelijk' : ': hoe ver kom je?'), 3.5);
  return G;
}
function meld(txt, duur, vast) {      // vast: een belangrijke melding (nieuwe ingang) die niet meteen overschreven wordt; wat erna komt wacht op zijn beurt
  const m = { txt, t: duur || 3, max: duur || 3, vast: !!vast };
  if (G.toast && G.toast.vast && !vast) { G.toastNa = m; return; }
  G.toast = m;
}
function geefGoud(n) { if (G.coop) { G.goud[0] += n / 2; G.goud[1] += n / 2; } else G.goud[0] += n; }

function golfVan(n) {      // de groepen van wave n; in de snelle ronde wordt alleen de eerstvolgende wave vooruit gemaakt (voor de tekens bij de ingangen)
  if (!G.L.eindeloos) return G.waves[n - 1];
  if (!G.golven) G.golven = {};
  return G.golven[n] || (G.golven[n] = maakWave(n, G.L, G.rng, G.paden.length, G.coop ? 1.4 : 1));
}
function startWave() {
  G.wave++; const n = G.wave, eind = G.L.eindeloos, groepen = golfVan(n), wacht = openIngangen(n);
  G.waveSinds = G.tijd; if (G.golven) delete G.golven[n - 1];
  const hpM = eind ? Math.pow(1.045 + .0016 * (n - 1), n - 1) : G.L.hp * G.proefHp * Math.min(G.graad.hpMax || 9, G.graad.hp + (G.graad.hpPer || 0) * (G.levelIdx || 0)) * (1 + 0.03 * (n - 1));
  let duur = 0;
  for (const gr of groepen) {
    const start = gr.start + (wacht[gr.pad] || 0);      // even wachten tot de nieuwe ingang echt open is
    for (let i = 0; i < gr.n; i++) G.wachtrij.push({ op: G.tijd + start + i * gr.gat, t: gr.t, pad: gr.pad, hpM: hpM * (gr.hp || 1), levens: gr.levens, golf: n, goudM: gr.goudM });
    duur = Math.max(duur, start + gr.n * gr.gat);
  }
  G.wachtrij.sort((a, b) => a.op - b.op);
  const laatste = !eind && n >= G.waves.length;
  G.volgendeIn = laatste ? null : G.proef === 5 ? Math.max(4, duur * .8) : duur + (eind ? 4 : 11);      // de lange wave: de volgende groep loopt al terwijl de vorige nog binnenkomt
  G.volgendeMax = G.volgendeIn || 1;
  piep(330, .12, 'triangle', .05, 520);
}
/* Eerder roepen mag als de lopende wave helemaal op het veld staat en er geen vijand van een oudere wave meer loopt: nooit meer dan twee waves tegelijk door vroeg te roepen. */
function magRoepen() { return G.wave === 0 || G.proef !== 5 && (G.volgendeIn != null && !G.wachtrij.length && !G.vijanden.some(e => !e.dood && e.golf < G.wave)); }
function stapBank() {      // snelle ronde: een wave telt en levert pas kronen op als al zijn vijanden van het veld zijn
  while (G.gehaald < G.wave) { const n = G.gehaald + 1; if (G.wachtrij.some(w => w.golf === n) || G.vijanden.some(e => !e.dood && e.golf === n)) return; G.gehaald = n; bankWave(n); }
}
function roepWave() {
  if (G.klaar) return;
  if (G.wave === 0) { startWave(); return; }
  if (G.proef === 5 && G.wave > 0) return;
  if (!magRoepen()) { if (G.volgendeIn != null) meld('Eerst moet de vorige wave verslagen zijn.', 2); return; }
  const bonus = Math.min(40, Math.ceil(G.volgendeIn));
  geefGoud(bonus);
  for (const k of Object.keys(G.spreuk)) G.spreuk[k] = Math.max(0, G.spreuk[k] - G.volgendeIn);
  if (G.held) G.held.krachtCd = Math.max(0, G.held.krachtCd - G.volgendeIn);      // de heldkracht telt net zo mee af als de spreuken
  S.tel.vroeg++; G.telling.vroeg++;
  G.teksten.push({ x: (HUD.wave.x + 76) / G.cam.z + G.cam.x, y: (HUD.wave.y - 10) / G.cam.z + G.cam.y, txt: '+' + bonus, kleur: '#ffd24a', leven: 1.2 });
  startWave();
}
function bankWave(w) {
  G.gebankt += Math.round(kronenVoorWave(w) * (1 + V('algKroon') / 100));
  if (w % 10 === 0) {
    const soort = w >= 30 ? 'goud' : w >= 20 ? 'zilver' : 'hout';
    G.kisten.push(soort); meld('Wave ' + w + ' gehaald: ' + KISTNAAM[soort].toLowerCase() + ' verdiend!', 4);
    piep(660, .25, 'triangle', .06, 990);
  }
}

/* ---------- torens ---------- */
function torenStat(t) {
  const D = TORENS[t.soort], n = Math.min(t.niv, 2), sp = t.spec, uit = { bereik: D.bereik[n] };
  if (t.soort === 'boog') { uit.m = 1 + V('boogSchade') / 100; uit.bereik *= 1 + V('boogBereik') / 100; uit.tempo = D.tempo[n] / (1 + V('boogTempo') / 100); }
  else if (t.soort === 'magie') { uit.m = 1 + V('magSchade') / 100; uit.bereik *= 1 + V('magBereik') / 100; uit.tempo = D.tempo[n] / (1 + V('magTempo') / 100); }
  else if (t.soort === 'mortier') { uit.m = 1 + V('morSchade') / 100; uit.straal = D.straal[n] * (1 + V('morStraal') / 100); uit.tempo = D.tempo[n] / (1 + V('morTempo') / 100); }
  else { uit.hp = D.hp[n] * (1 + V('kazHp') / 100); uit.m = 1 + V('kazSchade') / 100; uit.pantser = Math.min(.8, D.pantser[n] + V('kazHarnas') / 100); uit.terug = 10 * (1 - V('kazOproep') / 100); }
  uit.schade = D.schade[n];
  if (sp) {
    if (t.soort === 'boog') { if (sp === 'a') { uit.m *= 3.2; uit.tempo = 1.5 / (1 + V('boogTempo') / 100); uit.bereik *= 1.35; uit.groot = true; } else { uit.m *= .85; uit.tempo = .26 / (1 + V('boogTempo') / 100); uit.bereik *= 1.05; } }
    else if (t.soort === 'magie') { if (sp === 'a') { uit.keten = 3; uit.m *= 1.15; } else { uit.vries = 2; uit.plons = 44; } }
    else if (t.soort === 'mortier') { if (sp === 'a') { uit.straal *= 1.5; uit.m *= 1.6; uit.tempo *= 1.2; } else { uit.brandExtra = 12; uit.straal *= 1.1; uit.tempo *= .78; } }
    else if (t.soort === 'kazerne') { if (sp === 'a') { uit.hp *= 1.8; uit.pantser = Math.min(.85, uit.pantser + .2); uit.heelt = true; } else { uit.m *= 2.2; uit.slag = .6; uit.hp *= 1.1; } }
  }
  if (t.niv >= 4) {      // niveau V: de eindvorm van het gekozen pad
    if (t.soort === 'boog') { if (sp === 'a') { uit.m *= 1.35; uit.bereik *= 1.1; uit.door2 = true; } else uit.waaier = 3; }
    else if (t.soort === 'magie') { if (sp === 'a') { uit.keten = 6; uit.m *= 1.4; } else { uit.m *= 1.5; uit.plons = 62; uit.winter = true; } }
    else if (t.soort === 'mortier') { if (sp === 'a') { uit.m *= 1.55; uit.straal *= 1.2; uit.verdoof = .7; } else uit.salvo = 3; }
    else if (sp === 'a') { uit.hp *= 1.5; uit.pantser = Math.min(.88, uit.pantser + .05); uit.m *= 1.4; } else { uit.m *= 1.35; uit.hp *= 1.3; uit.rond = true; }
  }
  return uit;
}
/* Niveau V komt vrij als alle drie de krachten van het pad gekocht zijn (rang I of hoger). */
const topOpen = t => t.niv === 3 && vrijTop(t.soort, t.spec) && t.kr.every(r => r > 0);
function naarTop(plek) {
  const t = plek.toren; if (!t || !topOpen(t)) return false;
  const d = TOP[t.soort][t.spec]; if (G.goud[plek.eig] < d.kost) return false;
  G.goud[plek.eig] -= d.kost; t.niv = 4; t.betaald += d.kost;
  if (t.soort === 'kazerne') { t.soldaten.push(nieuweSoldaat(t, t.soldaten.length)); G.soldaten.push(t.soldaten[t.soldaten.length - 1]); werkSoldatenBij(t, true); }
  stof(plek.x, plek.y - 30, '#ffe27a', 34); ring(plek.x, plek.y, 90, '#ffe27a', .8); G.schud = Math.max(G.schud, .2);
  meld(d.naam + ': ' + d.wat.toLowerCase() + '.', 3.5); piep(523, .12, 'triangle', .07); setTimeout(() => piep(659, .12, 'triangle', .07), 110); setTimeout(() => piep(1047, .35, 'triangle', .07), 220);
  return true;
}
const nieuweSoldaat = (t, i) => ({ toren: t, x: t.plek.x, y: t.plek.y + 8, dood: false, doel: null, cd: 0, fase: i * 2.1, kijk: 1 });
function bouw(plek, soort) {
  const kost = bouwPrijs(soort);
  if (plek.toren || !torenOpen(soort) || G.goud[plek.eig] < kost ) return false;
  G.goud[plek.eig] -= kost;
  const t = { plek, soort, niv: mijl(GOEDKOOP[soort], 2) ? 1 : 0, cd: .3, kr: [0, 0, 0], kcd: [1, 1, 1], betaald: kost, hoek: 0, flits: 0, soldaten: [], rally: null };
  plek.toren = t; G.torens.push(t); G.telling.torenPiek = Math.max(G.telling.torenPiek, G.torens.length);
  if (soort === 'kazerne') {
    const q = dichtstOpPad(plek.x, plek.y); t.rally = { x: q.x, y: q.y };
    for (let i = 0; i < (mijl('kazOproep', 1) ? 4 : 3); i++) { const s = nieuweSoldaat(t, i); t.soldaten.push(s); G.soldaten.push(s); }
    werkSoldatenBij(t, true);
  }
  stof(plek.x, plek.y + 8, '#d8c9a8', 10); piep(180, .12, 'square', .05, 90);
  return true;
}
function werkSoldatenBij(t, vol) {
  const st = torenStat(t), plekjes = [[-13, -7], [13, -7], [0, 10], [2, -18], [-22, 6]];
  t.soldaten.forEach((s, i) => {
    s.max = st.hp; if (vol || s.hp > s.max) s.hp = s.max;
    s.schade = st.schade; s.m = st.m; s.pantser = st.pantser; s.rang = Math.min(2, t.niv); s.terugtijd = st.terug; s.slag = st.slag || 1; s.heelt = !!st.heelt; s.rond = !!st.rond; s.spec = t.spec || null;
    s.hx = t.rally.x + plekjes[i][0]; s.hy = t.rally.y + plekjes[i][1];
  });
}
function verbeter(plek) {
  const t = plek.toren; if (!t || t.niv >= 2) return false;
  const kost = TORENS[t.soort].kost[t.niv + 1];
  if (G.goud[plek.eig] < kost) return false;
  G.goud[plek.eig] -= kost; t.niv++; t.betaald += kost;
  if (t.soort === 'kazerne') werkSoldatenBij(t, true);
  stof(plek.x, plek.y, '#ffe27a', 12); piep(440, .15, 'triangle', .06, 880);
  return true;
}
function specialiseer(plek, keuze) {
  const t = plek.toren; if (!t || t.niv !== 2 || !vrijSpec(t.soort, keuze)) return false;
  const kost = SPEC[t.soort].kost; if (G.goud[plek.eig] < kost) return false;
  G.goud[plek.eig] -= kost; t.niv = 3; t.spec = keuze; t.betaald += kost;
  S.tel.spec |= 1 << (TORENVOLGORDE.indexOf(t.soort) * 2 + (keuze === 'b' ? 1 : 0));      // voor de prestatie Bouwmeester
  if (t.soort === 'kazerne') werkSoldatenBij(t, true);
  if (typeof spriteBeeld === 'function') for (const b of { boogA: ['valk'], magieA: ['storm'], magieB: ['ijsgolem'], boogB: ['ever'], mortierB: ['vuurgeest', 'draak'], kazerneA: ['beer', 'reus'], kazerneB: ['wolf'] }[t.soort + keuze.toUpperCase()] || []) spriteBeeld('bond-' + b);
  stof(plek.x, plek.y - 20, '#ffe27a', 22); meld(SPEC[t.soort][keuze].naam + ': ' + SPEC[t.soort][keuze].wat.toLowerCase() + '.', 3); piep(523, .12, 'triangle', .06); setTimeout(() => piep(784, .25, 'triangle', .06), 120);
  return true;
}
function verkoop(plek) {
  const t = plek.toren; if (!t) return;
  G.goud[plek.eig] += Math.round(t.betaald * .6);
  for (const s of G.soldaten) if (s.toren === t || s.heer === t) { if (s.doel && s.doel.blok === s) s.doel.blok = null; s.weg = true; }
  G.torens.splice(G.torens.indexOf(t), 1); plek.toren = null;
  stof(plek.x, plek.y + 6, '#d8c9a8', 12); piep(300, .12, 'square', .04, 150);
}

/* ---------- vechten ---------- */
function maakVijand(t, padIdx, hpM, levens, afst, golf) {
  const d = VIJ[t], e = { t, d, hpM, golf: golf || G.wave, zwak: 0, hp: d.hp * hpM, max: d.hp * hpM, pad: typeof padIdx === 'number' ? G.paden[padIdx] : padIdx, afst: afst || 0, roep: d.roept ? d.roept.elke : 0, rust: 0, seg: 0, x: 0, y: 0, dx: 1, dy: 0,
    zij: rnd(-9, 9), kostLevens: levens || d.levens, blok: null, traag: 0, brand: 0, brandDps: 0, aanval: .6, heel: 2.5, dood: false, wiebel: Math.random() * TAU, wit: 0 };
  zetVijand(e); monsterBegin(e); G.vijanden.push(e);
  if (!G.gezien[t]) { G.gezien[t] = true; S.gezien[t] = 1; if (G.wave > 1 || t !== 'bg1') meld(d.naam + ': ' + d.tip, 4.5); }
  return e;
}
/* een skelet kruipt uit de grond: gat, groene gloed en opspattende aarde */
function opstaan(e, na) { e.opT = G.tijd + (na || 0); grafgat(e.x, e.y); stof(e.x, e.y, '#7a5a3a', 12); G.deeltjes.push({ soort: 'ring', x: e.x, y: e.y, r: 24, kleur: '#7dff5a', leven: .7, max: .7, vx: 0, vy: 0 }); piepSoms('graf', 90, .35, 'sawtooth', .035, 200); }
function zetVijand(e) {
  const q = puntOpPad(e.pad, e.afst, e.seg);
  e.seg = q.seg; e.dx = q.dx; e.dy = q.dy; e.x = q.x - q.dy * e.zij; e.y = q.y + q.dx * e.zij;
}
function raak(e, schade, soort, bron, door) {      // door = deel van pantser of magieweerstand dat genegeerd wordt (0 tot 1)
  if (e.dood || e.rust > 0 || e.weggedoken && soort !== 'waar') return;
  const d = e.d, dicht = 1 - (door || 0), pz = (e.wisselt ? d.magie : d.pantser) || 0, mg = (e.wisselt ? d.pantser : d.magie) || 0;
  if (soort === 'fys') schade *= 1 - pz * dicht;
  else if (soort === 'mag') schade *= 1 - mg * dicht;
  else if (soort === 'exp') schade *= 1 - pz / 2 * dicht;
  if (e.zwak > 0) schade *= 1.12;
  schade = monsterSchade(e, schade, soort);
  e.hp -= schade; e.wit = .08;
  if (e.hp <= 0 && d.herrijs && !e.herrezen) {      // staat een keer weer op
    e.herrezen = true; e.hp = e.max * .5; e.rust = 2.2; e.brand = 0; if (e.blok) { e.blok.doel = null; e.blok = null; }
    stof(e.x, e.y - d.r, '#efe8d4', 8); return;
  }
  if (e.hp <= 0) {
    e.dood = true; if (e.blok) { e.blok.doel = null; e.blok = null; }
    if (d.kroost) for (let i = 0; i < d.kroost.n; i++) maakVijand(d.kroost.t, e.pad, e.hpM, null, Math.max(0, e.afst - i * 9), e.golf);
    const buit = d.goud * (e.goudM || 1) * (e.deel ? .3 : 1) * G.buit * (1 + V('algBuit') / 100);
    geefGoud(buit); S.tel.dood++; valNa(e); laatRest(e, true); monsterDood(e);
    G.teksten.push({ x: e.x, y: e.y - d.r * 2 - 6, txt: '+' + Math.max(1, Math.round(buit)), kleur: '#ffd24a', leven: .9 });
    stof(e.x, e.y - d.r, e.t === 'dw' ? '#9ffff0' : '#cfd8a8', d.baas ? 26 : 7);
    if (d.baas) { G.schud = .5; piep(90, .6, 'sawtooth', .08, 40); } else piepSoms('dood', 520, .06, 'triangle', .03, 260);
  }
}
function stof(x, y, kleur, n) {
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = rnd(20, 90); G.deeltjes.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, r: rnd(2, 5), kleur, leven: rnd(.3, .6), max: .6 }); }
}
function knal(x, y, straal) {
  G.deeltjes.push({ soort: 'ring', x, y, r: straal, kleur: '#fff2c0', leven: .35, max: .35, vx: 0, vy: 0 });
  for (let i = 0; i < 6; i++) G.deeltjes.push({ soort: 'rook', x: x + rnd(-14, 14), y: y + rnd(-8, 4), vx: rnd(-12, 12), vy: rnd(-34, -12), r: rnd(7, 12), kleur: i % 2 ? '#5a5048' : '#8a7a6a', leven: rnd(.5, .9), max: .9 });
  stof(x, y, '#ffb03a', 9); G.schud = Math.max(G.schud, .12); if (typeof grondStoot === 'function') grondStoot(x, y, Math.min(1, straal / 100));
}
function ontplof(x, y, straal, lo, hi, m, brand, bom) {
  knal(x, y, straal); krater(x, y, straal);
  const eigen = bom && bom.toren, rand = eigen && mijl('morSchade', 0) ? 1 : .7, door = eigen && mijl('morSchade', 2) ? .7 : 0;
  for (const e of G.vijanden) {
    if (e.dood) continue;
    const dd = Math.hypot(e.x - x, e.y - y);
    if (dd <= straal + e.d.r * .5) {
      raak(e, ri(lo, hi) * m * (dd < straal * .5 ? 1 : rand), 'exp', null, door);
      if (brand) brandt(e, brand);
    }
  }
  piepSoms('knal', 110, .22, 'sawtooth', .07, 45);
}

function stapToren(t, dt) {
  if (t.flits > 0) t.flits -= dt * 4;
  if (torenStil(t, dt)) return;
  stapKrachten(t, dt);
  if (t.soort === 'kazerne') { kazerneExtra(t, dt); return; }
  t.cd -= dt * (t.haalUit ? 1 : (t.razend > 0 ? 2 : 1) * (t.moed > 0 ? 1.4 : 1)); if (t.cd > (t.haalUit ? 0 : t.aanloop || 0)) return;      // aanloop: zoveel seconden voor het schot begint de bemanning aan de uithaal (torenHaalUit in torens.js)
  const st = torenStat(t), R2 = st.bereik * st.bereik, x = t.plek.x, y = t.plek.y;
  let doel = null, bestRest = 1e9;
  for (const e of G.vijanden) {
    if (e.dood || e.rust > 0 || e.weggedoken || (t.soort === 'mortier' && e.d.vlieg)) continue;
    if ((e.x - x) ** 2 + (e.y - y) ** 2 > R2) continue;
    const rest = e.pad.len - e.afst - (e.d.lokaas ? 1e6 : 0); if (rest < bestRest) { bestRest = rest; doel = e; }
  }
  if (!doel) { if (t.haalUit) { t.haalUit = false; t.schotT = -9; } t.cd = (t.aanloop || 0) + .1; return; }
  if (!t.haalUit && torenHaalUit(t, doel, st.tempo, G.tijd)) return;      // de bemanning haalt uit; het schot valt als cd op nul staat (velden haalUit, aanloop, schotT, schotVorig, wie)
  t.haalUit = false;
  t.cd = st.tempo; t.flits = 1; t.hoek = Math.atan2(doel.y - (y - 40), doel.x - x);
  const mond = torenMond(t);      // waar staf, boog of loop echt zit
  const lo = st.schade[0], hi = st.schade[1];
  if (t.soort === 'boog') {
    const crit = Math.random() < V('boogCrit') / 100, pijl = { toren: t, soort: 'pijl', x: x + mond[0], y: y + mond[1], doel, snel: st.groot ? 620 : 430, schade: ri(lo, hi) * st.m * (crit ? 2 : 1), crit, type: 'fys', groot: st.groot };
    G.projectielen.push(pijl); perkSchot(t, doel, pijl); if (st.door2) pijl.door2 = true;
    if (st.waaier) bijPunt(x, y, st.bereik, true).filter(e => e !== doel).slice(0, st.waaier - 1).forEach(e => G.projectielen.push(Object.assign({}, pijl, { doel: e })));
    piepSoms('pijl', 900, .04, 'triangle', .02, 500);
  } else if (t.soort === 'magie') {
    const bol = { toren: t, soort: 'bol', x: x + mond[0], y: y + mond[1], doel, snel: 300, schade: ri(lo, hi) * st.m, type: 'mag', vloek: V('magVloek') + (st.vries || 0), keten: (st.keten || 0) + (mijl('magBereik', 2) ? 1 : 0), plons: st.plons, ijs: !!st.vries, storm: !!st.keten };
    G.projectielen.push(bol); perkSchot(t, doel, bol);
    piepSoms('bol', 700, .12, 'sine', .035, 1200);
  } else {
    const duur = .85, vooruit = doel.blok ? 0 : doel.d.sp * (doel.traag > 0 ? .65 : 1) * duur, q = puntOpPad(doel.pad, doel.afst + vooruit, 0);
    t.teller = (t.teller || 0) + 1;
    if (mijl('morTempo', 1) && Math.random() < .15) t.cd = .45;
    for (let b = 1; b < (st.salvo || 1); b++) G.projectielen.push({ toren: t, soort: 'bom', sx: x + mond[0], sy: y + mond[1], tx: q.x + rnd(-44, 44), ty: q.y + rnd(-26, 26), t: -b * .16, duur, straal: st.straal * .85, lo, hi, m: st.m * .7, brand: V('morBrand') + (st.brandExtra || 0) });
    G.projectielen.push({ verdoof: st.verdoof, toren: t, soort: 'bom', sx: x + mond[0], sy: y + mond[1], tx: q.x - q.dy * doel.zij, ty: q.y + q.dx * doel.zij, t: 0, duur, straal: st.straal, lo, hi, m: st.m * (mijl('morSchade', 1) && t.teller % 4 === 0 ? 2 : 1), brand: V('morBrand') + (st.brandExtra || 0) });
    piepSoms('schot', 160, .1, 'square', .05, 70);
  }
}

function soldaatKlap(s, e) {      // klap van een kazernesoldaat of boer, met de mijlpalen van de zwaardkunst
  const eigen = !!s.toren; let sch = ri(s.schade[0], s.schade[1]) * s.m;
  if (eigen && mijl('kazSchade', 2) && e.hp < e.max * .4) sch *= 2;
  const om = s.rond ? .7 : eigen && mijl('kazSchade', 1) ? .4 : 0; if (om) for (const o of bijPunt(e.x, e.y, s.rond ? 44 : 34)) if (o !== e) raak(o, sch * om, 'fys');
  raak(e, sch, 'fys');
}
function vijandKlap(e, s) {      // een vijand slaat een soldaat, dier of held
  const eigen = !!s.toren; let sch = ri(e.d.schade[0], e.d.schade[1]) * (1 - (s.pantser || 0));
  if (eigen && mijl('kazHarnas', 0) && Math.random() < .15) { G.teksten.push({ x: s.x, y: s.y - 34, txt: 'Blok!', kleur: '#dfe6ee', leven: .6 }); return; }
  s.hp -= sch;
  if (eigen && mijl('kazHarnas', 1)) raak(e, sch * .5 + 2, 'waar');
  if (s.hp <= 0 && eigen && mijl('kazHarnas', 2) && !s.gered) { s.gered = true; s.hp = s.max * .35; ring(s.x, s.y, 22, '#fff0a0', .4); }
}
function stapSoldaat(s, dt) {
  if (s.dood) { if (s.tijdelijk) { s.weg = true; return; } s.terug -= dt; if (s.terug <= 0) { s.dood = false; s.gered = false; s.hp = s.max; s.x = s.toren.plek.x; s.y = s.toren.plek.y + 8; } return; }
  if (s.ttl != null) { s.ttl -= dt; if (s.ttl <= 0) { if (s.doel) s.doel.blok = null; s.doel = null; s.weg = true; stof(s.x, s.y - 8, '#e6c66a', 5); return; } }
  if (s.doel && (s.doel.dood || s.doel.weg || s.doel.blok !== s)) s.doel = null;
  if (!s.doel) {
    let best = null, bd = (s.zoek || 52) ** 2;
    for (const e of G.vijanden) { if (e.dood || e.d.vlieg || e.d.ijl || e.rust > 0 || e.blok || e.los > G.tijd || e.weggedoken && !e.d.onzichtbaar || e.lucht > 0) continue; const d = (e.x - s.hx) ** 2 + (e.y - s.hy) ** 2; if (d < bd) { bd = d; best = e; } }
    if (best) { s.doel = best; best.blok = s; }
  }
  if (s.moed > 0) s.moed -= dt;
  if (s.mars) marsStap(s, dt);
  let tx = s.hx, ty = s.hy; s.vecht = false;
  if (s.doel) { tx = s.doel.x + s.doel.dx * (s.doel.d.r + 6); ty = s.doel.y + s.doel.dy * (s.doel.d.r + 6); }
  const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy);
  s.loopt = d > 3;
  if (s.loopt) { const v = Math.min(d, (s.sp || 105) * dt); s.gelopen = (s.gelopen || 0) + v; s.x += dx / d * v; s.y += dy / d * v; s.kijk = dx >= 0 ? 1 : -1; }
  if (s.doel && d < 9) {
    s.vecht = true; s.kijk = s.doel.x >= s.x ? 1 : -1; s.cd -= dt * (s.moed > 0 ? 1.4 : 1);
    if (soldaatSlag(s, G.tijd)) { s.cd = s.slag || 1; if (s.bond) bondKlap(s, s.doel); else soldaatKlap(s, s.doel); piepSoms('zwaard', 1400, .03, 'square', .012, 900); }      // soldaatSlag (kunst.js): uithaal van de gerenderde figuur, velden haalUit en slagT
  } else {
    if (s.haalUit) { s.haalUit = false; s.slagT = -9; }      // doel kwijt tijdens de uithaal: geen klap
    if (!s.doel && s.hp < s.max) s.hp = Math.min(s.max, s.hp + s.max * .08 * dt);
  }
  if (!s.dood && s.hp < s.max && s.toren && mijl('kazHp', 0)) s.hp = Math.min(s.max, s.hp + s.max * .03 * dt);
  if (s.heelt && s.hp < s.max) s.hp = Math.min(s.max, s.hp + s.max * .035 * dt);
}

function stapVijand(e, dt) {
  if (e.wit > 0) e.wit -= dt;
  if (e.zwak > 0) e.zwak -= dt;
  if (e.opT != null && G.tijd < e.opT + 1.1) { if (Math.random() < .5) stof(e.x + rnd(-8, 8), e.y + 1, '#6a5038', 1); return; }      // kruipt nog uit de grond
  if (e.rust > 0) { e.rust -= dt; return; }
  if (e.d.roept) { e.roep -= dt; if (e.roep <= 0) { e.roep = e.d.roept.elke; e.daadT = G.tijd; const graf = e.d.roept.t === 'bv1', vooraan = graf ? 18 : -14; for (let i = 0; i < e.d.roept.n; i++) { const m = maakVijand(e.d.roept.t, e.pad, e.hpM * .8 / (e.d.baas ? Math.max(1, G.L.baasHp || 1) : 1), null, klem(e.afst + vooraan + (graf ? i * 15 : -i * 9), 0, e.pad.len - 30), e.golf); m.goudM = graf ? .25 : undefined; if (graf) opstaan(m, i * .18); } if (!graf) G.deeltjes.push({ soort: 'ring', x: e.x, y: e.y, r: 34, kleur: '#ffe0a0', leven: .5, max: .5, vx: 0, vy: 0 }); } }
  if (e.traag > 0) e.traag -= dt;
  if (e.brand > 0) { e.brand -= dt; raakStil(e, e.brandDps * dt); if (e.dood) return; }
  if (e.d.heelt) {
    e.heel -= dt;
    if (e.heel <= 0) {
      e.heel = 4; e.daadT = G.tijd; let iets = false;
      for (const o of G.vijanden) if (!o.dood && o !== e && !o.d.heelt && o.hp < o.max && (o.x - e.x) ** 2 + (o.y - e.y) ** 2 < 85 * 85) { o.hp = Math.min(o.max, o.hp + o.max * .18); iets = true; }
      if (iets) G.deeltjes.push({ soort: 'ring', x: e.x, y: e.y, r: 85, kleur: '#7dff8f', leven: .5, max: .5, vx: 0, vy: 0 });
    }
  }
  if (e.verlamd > 0) { e.verlamd -= dt; return; }      // verlamd door een schildstoot
  const tempo = monsterTempo(e, dt); if (tempo < 0) return;
  if (e.blok) {
    const s = e.blok;
    if (!(G.tijd < e.vastTot)) { if (e.vastHp != null && e.vastAfst > e.afst - 30 && e.hp > e.vastHp - e.max * .04) { e.los = G.tijd + 5; s.doel = null; e.blok = null; e.vastHp = null; stof(e.x, e.y - 6, '#fff2c0', 8); return; } e.vastTot = G.tijd + 25; e.vastHp = e.hp; e.vastAfst = e.afst; }      // een patstelling buiten bereik van de torens: hij breekt los
    if (s.dood || s.weg) e.blok = null;
    else {
      if (Math.hypot(s.x - e.x, s.y - e.y) < e.d.r + 16) {
        e.aanval -= dt;
        if (e.aanval <= 0) {
          e.aanval = 1.1; e.slagT = G.tijd; vijandKlap(e, s); if (e.dood) return;      // slagT: moment van de klap, voor de gerenderde figuur (vijanden.js)
          if (s.hp <= 0) { s.dood = true; s.doel = null; e.blok = null; s.terug = s.toren && mijl('kazHp', 1) && Math.random() < .25 ? .8 : s.terugtijd || 10; laatRest(s, false); stof(s.x, s.y - 8, '#c9ced6', 6); }
        }
      }
      return;
    }
  }
  e.afst += e.d.sp * (e.traag > 0 ? .65 : 1) * tempo * dt;
  if (e.afst >= e.pad.len) {
    e.dood = true; e.weg = true; monsterDoor(e); G.levens -= e.kostLevens; G.rood = .5; G.schud = Math.max(G.schud, .25);
    piep(140, .3, 'sawtooth', .08, 70);
    return;
  }
  zetVijand(e);
}
function raakStil(e, schade) {      // schade zonder flits of pantser (brand)
  e.hp -= schade;
  if (e.hp <= 0 && !e.dood) { e.hp = 1; raak(e, 5, 'waar'); }
}

function stapProjectiel(p, dt) {
  if (p.soort === 'raket') { stapRaket(p, dt); return; }
  if (p.soort === 'spuug') { stapSpuug(p, dt); return; }
  if (p.soort === 'pijl' || p.soort === 'bol') {
    const e = p.doel, ty = e.y - (e.d.vlieg ? 26 : e.d.r);
    if (e.dood) { p.weg = true; return; }
    const dx = e.x - p.x, dy = ty - p.y, d = Math.hypot(dx, dy), v = p.snel * dt;
    p.hoek = Math.atan2(dy, dx);
    if (d <= v + 5) {
      p.weg = true; const voor = e.hp, sch = perkVoor(p, e); raak(e, sch, p.type, null, p.door); perkNa(p, e); if (p.held) heldTreffer(p.held, e, voor);
      if (p.crit) G.teksten.push({ x: e.x, y: ty - 10, txt: 'Raak!', kleur: '#fff', leven: .7 });
      if (p.vloek && !e.dood && !e.d.koud) e.traag = Math.max(e.traag, p.vloek);
      if (p.soort === 'bol') stof(e.x, ty, p.storm ? '#fff6a0' : '#bff3ff', 5);
      if (p.keten) {                                  // bliksem springt over
        let van = e; const gehad = [e];
        for (let i = 0; i < p.keten; i++) {
          let best = null, bd = 95 * 95;
          for (const o of G.vijanden) { if (o.dood || o.rust > 0 || gehad.includes(o)) continue; const dd = (o.x - van.x) ** 2 + (o.y - van.y) ** 2; if (dd < bd) { bd = dd; best = o; } }
          if (!best) break;
          G.deeltjes.push({ soort: 'bliksem', x: van.x, y: van.y - van.d.r, x2: best.x, y2: best.y - best.d.r, kleur: '#fff6a0', leven: .22, max: .22, vx: 0, vy: 0 });
          raak(best, p.schade * .6, 'mag'); gehad.push(best); van = best;
        }
        piepSoms('bliksem', 1600, .09, 'sawtooth', .03, 300);
      }
      if (p.plons) {                                  // vorst slaat om zich heen
        G.deeltjes.push({ soort: 'ring', x: e.x, y: e.y, r: p.plons, kleur: '#cfeeff', leven: .35, max: .35, vx: 0, vy: 0 });
        for (const o of G.vijanden) if (!o.dood && o !== e && (o.x - e.x) ** 2 + (o.y - e.y) ** 2 < p.plons * p.plons) { raak(o, p.schade * .5, 'mag'); if (!o.dood && !o.d.koud) o.traag = Math.max(o.traag, p.vloek); }
      }
    } else { p.x += dx / d * v; p.y += dy / d * v; }
  } else if (p.soort === 'bom') {
    p.t += dt; if (p.t >= p.duur) { p.weg = true; ontplof(p.tx, p.ty, p.straal, p.lo, p.hi, p.m, p.brand, p); bomNa(p); if (p.na) bijzNa(p); }
  } else if (p.soort === 'meteoor') {
    p.t += dt; if (p.t >= p.duur) { p.weg = true; ontplof(p.tx, p.ty, p.straal, p.lo, p.hi, p.m, 0); if (p.smeul) plas('lava', p.tx, p.ty, 34, 4, 14); }
  }
}

/* ---------- spreuken ---------- */
function spreekUit(soort, x, y) {
  if (!(soort in G.spreuk) || G.spreuk[soort] > 0) return false;
  if (soort === 'versterking') {
    const q = dichtstOpPad(x, y);
    if (q.afstand > 70) { meld('Tik op of naast het pad om boeren te plaatsen.', 2.5); return false; }
    const r = ST('boeren'), leven = 45 * (r >= 1 ? 1.4 : 1) * (r >= 5 ? 2 : 1), m = r >= 3 ? 1.6 : 1, rij = r >= 4 ? [-24, -8, 8, 24] : r >= 2 ? [-18, 0, 18] : [-11, 11];
    for (const o of rij) {
      const s = { tijdelijk: true, ridder: r >= 5, x: q.x + o, y: q.y - 30, hx: q.x + o, hy: q.y + rnd(-5, 5), hp: leven, max: leven, schade: [2, 5], m, pantser: r >= 5 ? .35 : 0, dood: false, doel: null, cd: 0, ttl: r >= 4 ? 32 : 20, fase: Math.random() * 6, kijk: 1, rang: 0 };
      G.soldaten.push(s);
    }
    stof(q.x, q.y, '#e6c66a', 10); piep(520, .15, 'triangle', .05, 780);
  } else if (soort === 'vloed') {      // springvloed: spoelt grondvijanden een eind terug over hun pad en vertraagt ze
    const q = dichtstOpPad(x, y);
    if (q.afstand > 70) { meld('Tik op of naast het pad waar de vloed moet komen.', 2.5); return false; }
    const r = ST('vloed'), R = r >= 3 ? 128 : 96, golf = later => {
      for (const e of G.vijanden) {
        if (e.dood || e.d.vlieg || e.rust > 0 || (e.x - q.x) ** 2 + (e.y - q.y) ** 2 > R * R) continue;
        if (e.blok) { e.blok.doel = null; e.blok = null; }
        e.afst = Math.max(0, e.afst - (e.d.baas ? 28 : 105) * (r >= 1 ? 1.3 : 1) * later); e.seg = 0; zetVijand(e);
        if (!e.d.koud) e.traag = Math.max(e.traag, r >= 4 ? 9 : 5);
        if (r >= 4) verlam(e, .8);
        raak(e, r >= 2 ? 60 : 20, 'waar');
      }
      G.fx.push({ soort: 'vloed', x: q.x, y: q.y, t: 0, duur: .9, r: R });
      stof(q.x, q.y - 4, '#bfe9ff', 16); piep(300, .5, 'sine', .06, 90);
    };
    golf(1); if (r >= 5) G.straks.push({ op: G.tijd + 1.6, f: () => golf(.7) });
  } else if (soort === 'reus') {
    const q = dichtstOpPad(x, y); if (q.afstand > 70) { meld('Tik op of naast het pad waar de reus moet opstaan.', 2.5); return false; }
    const r = ST('reus'), kracht = .8 * (r >= 3 ? 1.5 : 1), taai = .8 * (r >= 1 ? 1.4 : 1);
    for (const o of r >= 5 ? [-20, 20] : [0]) roepBond('reus', q.x + o, q.y, { m: kracht, hp: taai, ttl: r >= 2 ? 37 : 25, thuis: { x: q.x + o, y: q.y } });
    G.schud = Math.max(G.schud, .25); for (const e of bijPunt(q.x, q.y, r >= 4 ? 90 : 60)) { verlam(e, 1.2); if (r >= 4) raak(e, 80, 'exp'); } if (r >= 4) ring(q.x, q.y, 90, '#d8c9a8', .5); piep(80, .6, 'sawtooth', .07, 40);
  } else if (soort === 'tijd') {
    const r = ST('tijd'), duur = 4 + (r >= 1 ? 1 : 0) + (r >= 3 ? 1 : 0); for (const e of G.vijanden) if (levend(e)) { verlam(e, duur); if (r >= 4) e.zwak = Math.max(e.zwak, 10); }
    if (r >= 2) for (const t of G.torens) t.moed = Math.max(t.moed || 0, duur);
    if (r >= 5) { G.spreuk.versterking *= .5; if (G.held) G.held.krachtCd *= .5; }
    G.fx.push({ soort: 'stil', x: 0, y: 0, t: 0, duur }); piep(900, .9, 'sine', .05, 120);
  } else {
    const r = ST('vuur'), n = [4, 5, 5, 7, 7, 11][r], wijd = r >= 5 ? 54 : 38;
    for (let i = 0; i < n; i++) G.projectielen.push({ soort: 'meteoor', tx: x + rnd(-wijd, wijd), ty: y + rnd(-wijd * .7, wijd * .7), t: -i * (r >= 3 ? .15 : .22), duur: .45, straal: r >= 5 ? 66 : 56, lo: 45, hi: 75, m: r >= 2 ? 1.3 : 1, smeul: r >= 4 });
    piep(240, .5, 'sawtooth', .05, 120);
  }
  G.spreuk[soort] = spreukCd(soort); G.richt = null; G.telling.spreuken++; if (typeof geheimSpreuk === 'function') geheimSpreuk(soort, x, y);
  return true;
}
const spreukCd = k => (k === 'versterking' ? 15 : SPREUKEN[k].cd) * (1 - .06 * ST('kalm'));

const spreukVak = k => k === 'versterking' ? HUD.versterking : HUD.vuur;      // de tweede spreuk (vuurregen of springvloed) staat op de plek van de vuurknop
function tekenVloedIcoon(g, x, y, m) {
  g.save(); g.translate(x, y); g.scale(m, m); g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-13, 10); g.bezierCurveTo(-14, -3, -6, -13, 4, -12); g.bezierCurveTo(11, -11, 13, -4, 8, -2); g.bezierCurveTo(4, -1, 2, -5, 5, -7); g.bezierCurveTo(-2, -7, -4, 2, 2, 6); g.bezierCurveTo(6, 8.5, 10, 8, 13, 10); g.closePath();
  g.fillStyle = '#3f8fd0'; g.fill(); g.strokeStyle = '#143a6a'; g.lineWidth = 1.8; g.stroke();
  g.beginPath(); g.moveTo(-9, 6); g.quadraticCurveTo(-9, -3, -3, -8); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; g.stroke();
  g.restore();
}
function tekenFx(g) {      // spreukeffecten op het veld (wereldcoordinaten)
  for (const f of G.fx) if (f.soort !== 'vloed') tekenKrachtFx(g, f); else {
    const q = f.t / f.duur, a = 1 - q;
    g.save(); g.translate(f.x, f.y); g.scale(1, .55);
    g.globalAlpha = .5 * a; g.fillStyle = '#4f9fd0'; g.beginPath(); g.arc(0, 0, f.r * (.35 + .65 * q), 0, TAU); g.fill();
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = a * (1 - i * .25); g.strokeStyle = i ? '#bfe9ff' : '#ffffff'; g.lineWidth = 5 - i * 1.2; g.setLineDash([18, 9]); g.lineDashOffset = i * 13 + q * 40;
      g.beginPath(); g.arc(0, 0, f.r * Math.min(1, q * 1.25 + .1) * (1 - i * .2), 0, TAU); g.stroke();
    }
    g.setLineDash([]); g.lineDashOffset = 0; g.restore(); g.globalAlpha = 1;
  }
}

/* ---------- uitleg in het eerste level: een paar korte stappen, een keer, zonder het spel stil te zetten ---------- */
const UITLEG = [
  { txt: 'Tik op een bouwplaats en kies een toren.', klaar: () => G.torens.length > 0, wijs: () => { const p = G.plekken.find(q => !q.toren); return p ? veldpunt(p.x, p.y - 8) : null; } },
  { txt: 'Tik op Start wave 1 als je klaar bent.', klaar: () => G.wave > 0, wijs: () => ({ x: HUD.wave.x + HUD.wave.w / 2, y: HUD.wave.y }) },
  { txt: 'Genoeg goud? Tik op een toren om hem te verbeteren.', max: 45, klaar: () => G.torens.some(t => t.niv > 0), wijs: () => { const t = G.torens[0]; return t ? veldpunt(t.plek.x, t.plek.y - 62) : null; } },
  { txt: 'Tik op het portret van je held en dan op het pad.', max: 30, klaar: () => !!(G.held && G.held.onderweg), wijs: () => ({ x: HUD.held.x + HUD.held.w / 2, y: HUD.held.y }) },
  { txt: 'Tik op een spreuk linksonder en dan op het pad.', max: 30, klaar: () => G.telling.spreuken > 0, wijs: () => ({ x: HUD.versterking.x + HUD.versterking.w + 5, y: HUD.versterking.y }) },
  { txt: 'Roep de volgende wave eerder op voor extra goud.', max: 30, klaar: () => G.telling.vroeg > 0 || (G.wave > 0 && G.volgendeIn == null), wijs: () => G.volgendeIn != null ? { x: HUD.wave.x + HUD.wave.w / 2, y: HUD.wave.y } : null }
];
const veldpunt = (x, y) => ({ x: (x - G.cam.x) * G.cam.z, y: (y - G.cam.y) * G.cam.z });      // veld naar scherm
function uitlegKlaar() { G.uitleg = null; if (!S.uitleg) { S.uitleg = 1; bewaar(); } }
function stapUitleg(dt) {
  const u = G.uitleg, s = UITLEG[u.stap];
  if (!s) { uitlegKlaar(); return; }
  u.t += dt;
  if (s.klaar() || (s.max && u.t > s.max)) { u.stap++; u.t = 0; if (u.stap >= UITLEG.length) uitlegKlaar(); }
}
function tekenUitleg(g) {
  const u = G.uitleg, s = UITLEG[u.stap]; if (!s) return;
  const y = (G.richt || G.rally || G.heldKies) ? 146 : 102, kop = 'Uitleg ' + (u.stap + 1) + ' van ' + UITLEG.length;
  g.textBaseline = 'middle'; g.textAlign = 'left';
  g.font = LETTER(14); const wk = g.measureText(kop).width; g.font = LETTER(18, 700); const wt = g.measureText(s.txt).width; g.font = LETTER(15); const ws = g.measureText('Sla over').width;
  const w = 16 + wk + 12 + wt + 18 + ws + 22, x = W / 2 - w / 2;
  g.globalAlpha = Math.min(1, u.t * 3 + .15);
  paneel(g, x, y, w, 40);
  g.fillStyle = '#ffd9a0'; g.font = LETTER(14); g.fillText(kop, x + 16, y + 21);
  g.fillStyle = ROOM; g.font = LETTER(18, 700); g.fillText(s.txt, x + 16 + wk + 12, y + 21);
  const sx = x + w - ws - 24; u.sla = { x: sx - 6, y: y - 6, w: ws + 30, h: 52 };
  rr(g, sx, y + 7, ws + 16, 26, 8); g.fillStyle = 'rgba(244,236,216,.16)'; g.fill(); g.strokeStyle = 'rgba(244,236,216,.6)'; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = ROOM; g.font = LETTER(15); g.fillText('Sla over', sx + 8, y + 21);
  g.globalAlpha = 1;
  const p = s.wijs && s.wijs(); if (!p) return;
  const dans = Math.abs(Math.sin(G.tijd * 4)) * 9, py = Math.max(64, p.y) - 6 - dans;      // een dansende pijl boven het doel
  poly(g, [p.x - 13, py - 20, p.x + 13, py - 20, p.x, py]); vul(g, ORANJE, INKT, 3);
  rr(g, p.x - 5, py - 36, 10, 18, 3); vul(g, ORANJE, INKT, 3); rr(g, p.x - 3.5, py - 24, 7, 8, 0); g.fillStyle = ORANJE; g.fill();
}
function bewaarTussenstand() {      // bij stoppen of opnieuw beginnen via pauze: de ervaring van de held en wat er verder geteld is gaat niet verloren
  if (!G || G.klaar) return;
  if (G.held) S.helden[G.held.id] = Math.max(S.helden[G.held.id] || 0, Math.round(G.held.xp));
  controleerPrestaties(); bewaar();
}

/* ---------- een tik van de klok ---------- */
function stap(dt) {
  if (!G || G.klaar) return;
  G.tijd += dt;
  if (G.volgendeIn != null) { G.volgendeIn -= dt; if (G.volgendeIn <= 0) startWave(); }
  while (G.wachtrij.length && G.wachtrij[0].op <= G.tijd) { const w = G.wachtrij.shift(); maakVijand(w.t, w.pad, w.hpM, w.levens, 0, w.golf).goudM = w.goudM || 1; }
  for (const k of Object.keys(G.spreuk)) if (G.spreuk[k] > 0) G.spreuk[k] = Math.max(0, G.spreuk[k] - dt);
  for (const f of G.fx) f.t += dt;
  if (G.fx.length) G.fx = G.fx.filter(f => f.t < f.duur);
  if (G.straks.length) { const nu = G.straks.filter(q => q.op <= G.tijd); if (nu.length) { G.straks = G.straks.filter(q => q.op > G.tijd); for (const q of nu) q.f(); } }
  if (G.uitleg) stapUitleg(dt);
  for (const e of G.vijanden) if (!e.dood) stapVijand(e, dt);
  for (const s of G.soldaten) if (!s.weg) stapSoldaat(s, dt);
  if (G.held) stapHeld(G.held, dt);
  for (const t of G.torens) stapToren(t, dt); stapBijzonder(G.bijz, dt);
  for (const v of G.vliegers) stapVlieger(v, dt);
  if (G.plassen.length) stapPlassen(dt);
  stapWereld(G.wereld, dt);
  for (const p of G.projectielen) stapProjectiel(p, dt);
  stapHeldFx(dt);
  for (const d of G.deeltjes) { d.leven -= dt; d.x += d.vx * dt; d.y += d.vy * dt; if (!d.soort) d.vy += 160 * dt; }
  for (const t of G.teksten) { t.leven -= dt; t.y -= 26 * dt; }
  G.vijanden = G.vijanden.filter(e => !e.dood);
  G.soldaten = G.soldaten.filter(s => !s.weg);
  if (G.kraters && G.kraters.length) G.kraters = G.kraters.filter(k => G.tijd - k.t < k.duur);
  if (G.resten.length) G.resten = G.resten.filter(r => G.tijd - r.t < r.duur);
  if (G.vliegers.length) G.vliegers = G.vliegers.filter(v => !v.weg);
  G.projectielen = G.projectielen.filter(p => !p.weg);
  if (G.L.eindeloos) stapBank();
  G.deeltjes = G.deeltjes.filter(d => d.leven > 0);
  G.teksten = G.teksten.filter(t => t.leven > 0);
  if (G.toast) { G.toast.t -= dt; if (G.toast.t <= 0) { G.toast = G.toastNa || null; G.toastNa = null; } }
  if (G.schud > 0) G.schud -= dt;
  if (G.rood > 0) G.rood -= dt;
  if (G.levens <= 0) { G.levens = 0; einde(false); }
  else if (G.modus === 'veldtocht' && G.wave >= G.waves.length && !G.wachtrij.length && !G.vijanden.length) einde(true);
}

function einde(gewonnen) {
  if (G.klaar) return;
  G.klaar = true;
  const r = { gewonnen, regels: [], kronen: 0, kisten: [], sterren: 0 };
  if (G.modus === 'veldtocht') {
    const i = G.levelIdx, basis = G.L.kronen * G.graad.kr * (1 + V('algKroon') / 100);
    r.proef = G.proef;
    if (gewonnen && G.proef) {
      const eerste = !S.proef[G.proef][i]; S.proef[G.proef][i] = 1; r.nieuw = eerste ? 1 : 0;
      r.kronen = Math.round(basis * .25); if (eerste) r.kisten.push(G.proef === 5 ? 'goud' : 'zilver');
      r.titel = (G.proef === 5 ? 'Vijfde' : 'Vierde') + ' ster gehaald'; r.regels.push(eerste ? 'Een extra ster om in de werkplaats uit te geven.' : 'Deze ster had je al.');
    } else if (gewonnen) {
      const verloren = G.maxLevens - G.levens; r.sterren = verloren <= 0 ? 3 : G.levens >= G.maxLevens * .6 ? 2 : 1;
      const eerste = S.sterren[i] === 0, voor = S.sterren[i];
      r.kronen = Math.round(basis * (eerste ? 1 : .25));
      if (r.sterren === 3 && voor < 3) r.kisten.push(G.L.baas ? 'zilver' : 'hout');
      S.sterren[i] = Math.max(voor, r.sterren); r.nieuw = S.sterren[i] - voor;
      r.titel = G.L.naam + ' is veilig'; if (!eerste) r.regels.push('Herhaling: een kwart van de kronen.');
      if (r.nieuw) r.regels.push(r.nieuw + (r.nieuw === 1 ? ' nieuwe ster' : ' nieuwe sterren') + ' om uit te geven.');
      if (r.sterren < 3) r.regels.push(verloren + (verloren === 1 ? ' leven' : ' levens') + ' verloren. Drie sterren krijg je zonder verlies.'); else if (voor < 3) r.regels.push('De vierde en vijfde ster van dit level zijn nu open.');
      if (G.uitleg) { G.uitleg = null; S.uitleg = 1; }
    } else {
      r.kronen = G.proef ? 0 : Math.round(basis * .25 * Math.max(0, G.wave - 1) / G.waves.length);
      r.titel = 'De dijk is gebroken';
      r.regels.push(G.proef === 5 ? 'Je kwam tot ' + Math.round(100 * proefVoortgang()) + '% van de lange wave.' : 'Je kwam tot wave ' + G.wave + ' van ' + G.waves.length + '. In de snelle ronde verdien je kronen voor sterkere torens.');
    }
  } else {
    const gehaald = G.gehaald, sleutel = G.coop ? 'bestCoop' : 'bestSnel';
    r.kronen = G.gebankt; r.kisten = G.kisten.slice();
    r.titel = gehaald + (gehaald === 1 ? ' wave' : ' waves') + ' standgehouden';
    if (gehaald > S[sleutel]) { S[sleutel] = gehaald; r.regels.push('Nieuw record!'); }
    else r.regels.push('Record: ' + S[sleutel] + ' waves.');
  }
  if (G.held) {
    S.helden[G.held.id] = Math.round(G.held.xp);
    if (G.held.niv > G.held.nivStart) r.regels.push(G.held.d.naam + ' steeg naar niveau ' + G.held.niv + '.');
  }
  S.kronen += r.kronen;
  for (const k of r.kisten) S.kisten[k]++;
  r.prestaties = controleerPrestaties();
  for (const p of r.prestaties) r.regels.push('Prestatie: ' + p.naam + ' (' + p.kr + ' kronen).');
  bewaar();
  G.resultaat = r;
  if (gewonnen) { piep(523, .15, 'triangle', .07); setTimeout(() => piep(659, .15, 'triangle', .07), 150); setTimeout(() => piep(784, .3, 'triangle', .07), 300); }
  else piep(200, .6, 'sawtooth', .06, 60);
  if (typeof toonUitslag === 'function') toonUitslag(r);
}

/* ---------- tekenen ---------- */
const HUD = {
  pauze: { x: W - 54, y: 10, w: 44, h: 44 }, snel: { x: W - 106, y: 10, w: 44, h: 44 }, plus: { x: W - 158, y: 10, w: 44, h: 44 }, min: { x: W - 210, y: 10, w: 44, h: 44 },
  versterking: { x: 14, y: H - 76, w: 62, h: 62 }, vuur: { x: 86, y: H - 76, w: 62, h: 62 },
  held: { x: 164, y: H - 76, w: 62, h: 62 }, kracht: { x: 236, y: H - 76, w: 62, h: 62 },
  wave: { x: W - 166, y: H - 74, w: 152, h: 60 }
};
const LETTER = (px, w) => (w || 800) + ' ' + px + 'px "Alegreya Sans", "Trebuchet MS", system-ui, sans-serif';
const binnen = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function teken() {
  const g = ctx; if (!G || !g) return;
  g.setTransform(schaal, 0, 0, schaal, -ZICHT.l * schaal, -ZICHT.t * schaal);
  g.save();
  if (G.schud > 0) g.translate(rnd(-3, 3) * G.schud * 4, rnd(-3, 3) * G.schud * 4);
  g.scale(G.cam.z, G.cam.z); g.translate(-G.cam.x, -G.cam.y);
  tekenOndergrond(g);
  tekenWereldOnder(g, G.wereld, G.tijd);
  if (G.kraters.length) tekenKraters(g, G.tijd);
  if (G.plassen.length) tekenPlassen(g, G.tijd);
  if (G.dicht.length) tekenVersperringen(g);
  if (G.coop) for (const p of G.plekken) { g.strokeStyle = SPELER[p.eig]; g.lineWidth = 3; ell(g, p.x, p.y, 28, 15); g.stroke(); }
  const sel = G.menu && G.menu.plek;
  if (sel) {
    const R = sel.bijz ? (sel.bijz.niv ? bijzStat(sel.bijz).R : 0) : sel.toren ? torenStat(sel.toren).bereik : 0;
    if (R) { g.fillStyle = 'rgba(255,255,255,.12)'; g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.setLineDash([8, 7]); ell(g, sel.x, sel.y, R, R * .92); g.fill(); g.stroke(); g.setLineDash([]); }
  }
  if (G.bijz && G.bijz.troep.length && (sel && sel.bijz || G.rally === G.bijz)) icoon(g, 'vlag', G.bijz.rally.x + 6, G.bijz.rally.y - 12, .8);
  for (const t of G.torens) if (t.soort === 'kazerne' && (sel === t.plek || G.rally === t)) { icoon(g, 'vlag', t.rally.x + 6, t.rally.y - 12, .8); }
  const lijst = [];
  for (const t of G.torens) lijst.push({ y: t.plek.y + 5, f: () => { tekenToren(g, t, G.tijd); tekenTorenStil(g, t, G.tijd); } });
  if (G.bijz) lijst.push({ y: G.bijz.plek.y + 5, f: () => tekenBijzonder(g, G.bijz, G.tijd) });
  for (const s of G.soldaten) if (!s.dood) lijst.push({ y: s.y, f: () => tekenSoldaat(g, s, G.tijd) });
  if (G.held) lijst.push({ y: G.held.y, f: () => tekenHeld(g, G.held, G.tijd) });
  for (const r of G.resten) lijst.push({ y: r.y - 6, f: () => tekenRest(g, r, G.tijd) });
  for (const v of G.vliegers) lijst.push({ y: v.y + 60, f: () => tekenVlieger(g, v, G.tijd) });
  for (const e of G.vijanden) lijst.push({ y: e.y + (e.d.vlieg ? 40 : 0), f: () => tekenVijand(g, e, G.tijd) });
  for (const o of wereldObjecten(g, G.wereld, G.tijd)) lijst.push(o);
  lijst.sort((a, b) => a.y - b.y);
  for (const o of lijst) o.f();
  for (const p of G.projectielen) tekenProjectiel(g, p, G.tijd);
  for (const d of G.deeltjes) tekenDeeltje(g, d);
  tekenHeldFx(g, G.tijd);
  tekenFx(g);
  tekenWereldBoven(g, G.wereld, G.tijd);
  tekenIngangTekens(g, G.wereld, G.tijd);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const t of G.teksten) { g.globalAlpha = Math.min(1, t.leven * 2.5); g.font = LETTER(17); g.lineWidth = 4; g.strokeStyle = 'rgba(20,20,40,.85)'; g.strokeText(t.txt, t.x, t.y); g.fillStyle = t.kleur; g.fillText(t.txt, t.x, t.y); }
  g.globalAlpha = 1;
  if (G.menu) tekenMenu(g);
  g.restore();
  if (G.rood > 0) { g.fillStyle = 'rgba(200,30,20,' + (G.rood * .5) + ')'; vulZicht(g); }
  if (G.richt) {
    g.fillStyle = 'rgba(10,20,45,.28)'; vulZicht(g);
    paneel(g, W / 2 - 190, ZICHT.t + ZICHT.it + 104, 380, 36); g.fillStyle = ROOM; g.font = LETTER(18); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(G.richt === 'vuur' ? 'Tik waar de vuurregen moet vallen' : G.richt === 'vloed' ? 'Tik op het pad waar de vloed moet komen' : G.richt === 'reus' ? 'Tik op het pad waar de reus moet opstaan' : 'Tik op het pad om boeren te plaatsen', W / 2, ZICHT.t + ZICHT.it + 123);
  }
  if (G.rally) { paneel(g, W / 2 - 190, ZICHT.t + ZICHT.it + 104, 380, 36); g.fillStyle = ROOM; g.font = LETTER(18); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Tik op het pad voor het nieuwe verzamelpunt', W / 2, ZICHT.t + ZICHT.it + 123); }
  if (G.heldKies && G.held) { paneel(g, W / 2 - 190, ZICHT.t + ZICHT.it + 104, 380, 36); g.fillStyle = ROOM; g.font = LETTER(18); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Tik waar ' + G.held.d.naam + ' heen moet lopen', W / 2, ZICHT.t + ZICHT.it + 123); }
  vervaagRand(g);
  tekenHud(g);
  if (G.menu) tekenMenuUitleg(g);
  if (G.uitleg) tekenUitleg(g);
}
function paneel(g, x, y, w, h) { rr(g, x, y, w, h, 10); g.fillStyle = 'rgba(22,40,84,.9)'; g.fill(); g.strokeStyle = 'rgba(244,236,216,.85)'; g.lineWidth = 2; g.stroke(); }
function knop(g, r, actief) { rr(g, r.x, r.y, r.w, r.h, 12); g.fillStyle = actief ? ORANJE : ROOM; g.fill(); g.strokeStyle = DELFTS; g.lineWidth = 3; g.stroke(); rr(g, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 8); g.strokeStyle = 'rgba(31,63,122,.35)'; g.lineWidth = 1.5; g.stroke(); }

function tekenHud(g) {
  g.textBaseline = 'middle'; g.textAlign = 'left';
  let x = 0; g.save(); g.translate(ZICHT.balk ? ZICHT.l + ZICHT.bl : ZICHT.l + ZICHT.il + 10, ZICHT.t + ZICHT.it);
  const vak = (w, teken) => { paneel(g, x, 10, w, 40); teken(x); x += w + 8; };
  vak(86, x0 => { icoon(g, 'hart', x0 + 22, 31, 1); g.fillStyle = ROOM; g.font = LETTER(22); g.fillText(String(G.levens), x0 + 42, 31); });
  const beurs = i => vak((G.coop ? 104 : 96) + 13 * Math.max(0, String(Math.floor(G.goud[i])).length - 3), x0 => {
    if (G.coop) { rr(g, x0 + 5, 15, 8, 30, 4); g.fillStyle = SPELER[i]; g.fill(); }
    icoon(g, 'munt', x0 + (G.coop ? 30 : 22), 30, 1.1); g.fillStyle = ROOM; g.font = LETTER(22); g.fillText(String(Math.floor(G.goud[i])), x0 + (G.coop ? 46 : 40), 31);
  });
  beurs(0); if (G.coop) beurs(1);
  const eind = G.L.eindeloos, wtxt = eind ? 'Wave ' + Math.max(1, G.wave) : G.proef === 5 ? 'Lange wave ' + Math.round(100 * (G.wave ? proefVoortgang() : 0)) + '%' : 'Wave ' + Math.max(1, G.wave) + '/' + G.waves.length;
  g.font = LETTER(20); const ww = g.measureText(wtxt).width + 26 + (eind ? 78 : 0);
  vak(ww, x0 => {
    g.fillStyle = ROOM; g.font = LETTER(20); g.fillText(wtxt, x0 + 13, 31);
    if (eind) { const kx = x0 + ww - 66; icoon(g, 'kroon', kx, 30, .85); g.fillStyle = '#ffd9a0'; g.fillText(String(G.gebankt), kx + 15, 31); }
  });
  g.restore();
  knop(g, HUD.pauze); icoon(g, 'pauze', HUD.pauze.x + 22, HUD.pauze.y + 22, 1);
  knop(g, HUD.plus, false); lijn(g, HUD.plus.x + 13, HUD.plus.y + 22, HUD.plus.x + 31, HUD.plus.y + 22, INKT, 4); lijn(g, HUD.plus.x + 22, HUD.plus.y + 13, HUD.plus.x + 22, HUD.plus.y + 31, INKT, 4);
  knop(g, HUD.min, false); lijn(g, HUD.min.x + 13, HUD.min.y + 22, HUD.min.x + 31, HUD.min.y + 22, G.cam.z > 1.01 ? INKT : '#a9a294', 4);
  knop(g, HUD.snel, G.snelheid > 1); g.fillStyle = INKT; g.font = LETTER(20); g.textAlign = 'center'; g.fillText(G.snelheid > 1 ? '2x' : '1x', HUD.snel.x + 22, HUD.snel.y + 23);
  for (const k of ['versterking', G.spreuk2]) {
    const r = spreukVak(k), cd = G.spreuk[k], max = spreukCd(k);
    knop(g, r, G.richt === k);
    spreukIcoon(g, k, r.x + r.w / 2, r.y + r.h / 2, 1.5);
    if (cd > 0) {
      g.save(); rr(g, r.x, r.y, r.w, r.h, 12); g.clip(); g.fillStyle = 'rgba(15,25,55,.72)'; g.fillRect(r.x, r.y + r.h * (1 - cd / max), r.w, r.h * cd / max); g.restore();
      g.fillStyle = '#fff'; g.font = LETTER(20); g.textAlign = 'center'; g.fillText(String(Math.ceil(cd)), r.x + r.w / 2, r.y + r.h / 2);
    }
  }
  tekenHeldHud(g);
  if (G.wave === 0 || G.volgendeIn != null && G.proef !== 5) {
    const r = HUD.wave, puls = G.wave === 0 ? Math.sin(G.tijd * 5) > 0 : false;
    knop(g, r, G.wave === 0 && puls);
    g.textAlign = 'center'; g.fillStyle = INKT;
    if (G.wave === 0) { g.font = LETTER(22); g.fillText(G.proef === 5 ? 'Laat ze komen' : 'Start wave 1', r.x + r.w / 2, r.y + r.h / 2 + 1); }
    else {
      const mag = magRoepen(); if (!mag) { rr(g, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 10); g.fillStyle = 'rgba(150,145,135,.55)'; g.fill(); g.fillStyle = '#4a463e'; }
      g.font = LETTER(18); g.fillText(mag ? 'Roep wave ' + (G.wave + 1) : 'Wave ' + (G.wave + 1), r.x + r.w / 2, r.y + 20);
      g.font = LETTER(15, 700); if (mag) g.fillStyle = '#8a4a08'; g.fillText(mag ? Math.ceil(G.volgendeIn) + ' s  ·  +' + Math.min(40, Math.ceil(G.volgendeIn)) + ' goud' : 'komt over ' + Math.ceil(G.volgendeIn) + ' s', r.x + r.w / 2, r.y + 41);
      rr(g, r.x + 10, r.y + r.h - 9, (r.w - 20) * klem(G.volgendeIn / G.volgendeMax, 0, 1), 3, 1.5); g.fillStyle = ORANJE; g.fill();
    }
  }
  if (G.toast && !(G.menu && G.menu.gekozen)) {
    const a = Math.min(1, G.toast.t * 2, (G.toast.max - G.toast.t) * 4 + .1);
    g.globalAlpha = klem(a, 0, 1); g.font = LETTER(18, 700); const w = Math.min(W - 380, g.measureText(G.toast.txt).width + 36);
    paneel(g, W / 2 - w / 2, ZICHT.t + ZICHT.it + 58, w, 38); g.fillStyle = ROOM; g.textAlign = 'center'; g.fillText(G.toast.txt, W / 2, ZICHT.t + ZICHT.it + 78, w - 24); g.globalAlpha = 1;
  }
}

/* ---------- bouwmenu ---------- */
function openMenu(plek) {
  const kn = [], t = plek.toren, voeg = (dx, dy, soort, kost, actie, label, extra) => { const k = Object.assign({ x: klem(plek.x + dx, 36, W - 36), y: klem(plek.y - 6 + dy, 96, H - 40), r: 28, soort, kost, actie, label }, extra); kn.push(k); };
  if (!t) {
    [[-48, -50], [48, -50], [-48, 50], [48, 50]].forEach((o, i) => { const s = TORENVOLGORDE[i]; if (torenOpen(s)) voeg(o[0], o[1], s, bouwPrijs(s), () => bouw(plek, s), TORENS[s].naam); });
  } else {
    if (t.niv < 2) voeg(0, -66, 'op', TORENS[t.soort].kost[t.niv + 1], () => verbeter(plek), 'Verbeter');
    else if (t.niv === 2) for (const [k, dx] of [['a', -58], ['b', 58]]) { const d = SPEC[t.soort][k]; voeg(dx, -64, k === 'a' ? 'specA' : 'specB', SPEC[t.soort].kost, () => specialiseer(plek, k), d.naam, { slot: !vrijSpec(t.soort, k), uitleg: d.wat + '. Krachten: ' + KRACHTEN[t.soort][k].map(q => q.naam.toLowerCase()).join(', ') }); }
    else KRACHTEN[t.soort][t.spec].forEach((k, i) => { const r = t.kr[i], kost = krachtKost(t, i); voeg([-76, 76, -76][i], [-60, -60, 24][i], 'kracht', kost || 0, () => koopKracht(plek, i), k.naam, { kracht: k.id, rang: r, slot: kost != null && !krachtVrij(t, i), vol: kost == null, uitleg: k.wat + (kost == null ? ' (hoogste rang)' : r ? ' (naar rang ' + (r + 1) + ')' : '') }); });
    if (t.niv === 3) { const d = TOP[t.soort][t.spec], open = topOpen(t); voeg(0, -92, 'top', d.kost, () => naarTop(plek), 'Niveau V', { slot: !vrijTop(t.soort, t.spec), dicht: !open, uitleg: d.naam + ': ' + d.wat.toLowerCase() + (open || !vrijTop(t.soort, t.spec) ? '' : '. Koop eerst alle drie de krachten') }); }
    voeg(0, 62, 'verkoop', -Math.round(t.betaald * .6), () => verkoop(plek), 'Verkoop');
    if (t.soort === 'kazerne') voeg(76, 24, 'vlag', 0, () => { G.rally = t; }, 'Verplaats');
  }
  // knoppen die door de rand van het veld over elkaar vallen, schuiven uit elkaar
  for (let ronde = 0; ronde < 12; ronde++) for (const a of kn) for (const b of kn) if (a !== b) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d < 59) { const m = (59 - d) / 2; a.x = klem(a.x - dx / d * m, 36, W - 36); b.x = klem(b.x + dx / d * m, 36, W - 36); a.y = klem(a.y - dy / d * m, 96, H - 40); b.y = klem(b.y + dy / d * m, 96, H - 40); } }
  G.menu = { plek, knoppen: kn, gekozen: null, titel: t ? (t.spec ? SPEC[t.soort][t.spec].naam : TORENS[t.soort].naam + ' ' + ['I', 'II', 'III'][t.niv]) + (t.niv === 4 ? ' V' : '') : 'Bouwen' };
}
function tekenMenu(g) {
  const m = G.menu, p = m.plek, geld = G.goud[p.eig];
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeStyle = G.coop ? SPELER[p.eig] : '#fff'; g.lineWidth = 3; ell(g, p.x, p.y, 31, 17); g.stroke();
  for (const k of m.knoppen) {
    const kan = !k.vol && !k.dicht && !k.slot && (k.kost <= 0 || geld >= k.kost), kies = m.gekozen === k;
    grondschaduw(g, k.x, k.y + 4, 27, 27);
    ell(g, k.x, k.y, k.r, k.r); g.fillStyle = kies ? '#ffd9a0' : k.vol ? '#ffe9a8' : kan ? ROOM : '#b9b4a8'; g.fill(); g.strokeStyle = kies ? ORANJE : G.coop ? SPELER[p.eig] : DELFTS; g.lineWidth = kies ? 4.5 : 3.5; g.stroke();
    if (k.soort === 'kracht') { krachtIcoon(g, k.kracht, k.x, k.y - 6, .95, !kan && !k.vol); for (let i = 0; i < 3; i++) { ell(g, k.x - 8 + i * 8, k.y - 21, 2.7, 2.7); g.fillStyle = i < k.rang ? ORANJE : 'rgba(27,36,64,.3)'; g.fill(); } }
    else if (k.soort === 'specA' || k.soort === 'specB') icoon(g, 'op', k.x, k.y - 5, .95, kan ? (k.soort === 'specA' ? '#1f5fb0' : '#b0301f') : '#6f6a60');
    else if (k.soort === 'top') { icoon(g, 'kroon', k.x, k.y - 6, 1.15); if (k.dicht) { g.globalAlpha = .55; ell(g, k.x, k.y, k.r - 2, k.r - 2); g.fillStyle = '#b9b4a8'; g.fill(); g.globalAlpha = 1; } }
    else icoon(g, k.soort, k.x, k.y - (k.kost ? 5 : 0), .95, kan ? INKT : '#6f6a60');
    if (k.kost || k.vol || kies) {
      const txt = k.slot ? 'Op slot' : kies ? 'Koop' : k.vol ? 'Vol' : (k.kost < 0 ? '+' : '') + Math.abs(k.kost);
      g.font = LETTER(k.slot ? 13 : 15); const w = g.measureText(txt).width + 14;
      rr(g, k.x - w / 2, k.y + 13, w, 19, 9); g.fillStyle = kies && !k.slot ? ORANJE : kan || k.vol ? DELFTS : '#5a5650'; g.fill();
      g.fillStyle = k.kost < 0 ? '#ffe27a' : (kan || kies || k.vol ? '#fff' : '#d9b0a8'); g.fillText(txt, k.x, k.y + 23);
    }
    if (k.uitleg && !m.gekozen) { g.font = LETTER(13); g.lineWidth = 3.4; g.strokeStyle = 'rgba(15,25,55,.9)'; g.lineJoin = 'round'; g.strokeText(k.label, k.x, k.y - 37); g.fillStyle = '#fff'; g.fillText(k.label, k.x, k.y - 37); }
  }
}
function tekenMenuUitleg(g) {      // uitlegbalk bij een aangetikte keuze, in schermcoordinaten; nog een tik koopt
  const k = G.menu && G.menu.gekozen; if (!k) return;
  g.font = LETTER(18, 800); const w1 = g.measureText(k.label).width; g.font = LETTER(16, 600); const w2 = g.measureText(k.uitleg).width, w = Math.min(W - 40, Math.max(w1, w2) + 40), x = W / 2 - w / 2;
  paneel(g, x, ZICHT.t + ZICHT.it + 58, w, 56); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd9a0'; g.font = LETTER(18, 800); g.fillText(k.label + (k.slot ? ' · ontgrendel in de werkplaats' : k.vol ? '' : ' · ' + k.kost + ' goud'), W / 2, ZICHT.t + ZICHT.it + 76, w - 24); g.fillStyle = ROOM; g.font = LETTER(16, 600); g.fillText(k.uitleg, W / 2, ZICHT.t + ZICHT.it + 98, w - 24);
}

/* ---------- besturing ---------- */
function tik(x, y) {
  if (!G || G.klaar) return;
  if (typeof geheimAanraking === 'function') geheimAanraking();
  if (binnen(HUD.pauze, x, y)) { pauzeer(true); return; }
  if (G.pauze) return;
  if (binnen(HUD.snel, x, y)) { G.snelheid = G.snelheid > 1 ? 1 : 2; return; }
  if ((G.wave === 0 || G.volgendeIn != null) && binnen(HUD.wave, x, y)) { G.menu = null; roepWave(); return; }
  if (G.uitleg && G.uitleg.sla && binnen(G.uitleg.sla, x, y)) { uitlegKlaar(); return; }
  for (const k of ['versterking', G.spreuk2]) if (binnen(spreukVak(k), x, y)) {
    G.menu = null; G.rally = null; G.heldKies = false;
    if (k === 'tijd') { spreekUit('tijd', 0, 0); return; }
    G.richt = (G.richt === k || G.spreuk[k] > 0) ? null : k; return;
  }
  if (heldHudVrij()) {
    if (binnen(HUD.held, x, y)) { kiesHeld(); return; }
    if (binnen(HUD.kracht, x, y)) { heldKracht(G.held); return; }
  }
  if (binnen(HUD.plus, x, y)) { zoomNaar(G.cam.z * 1.5, W / 2, H / 2); return; }
  if (binnen(HUD.min, x, y)) { zoomNaar(G.cam.z / 1.5, W / 2, H / 2); return; }
  x = x / G.cam.z + G.cam.x; y = y / G.cam.z + G.cam.y;        // vanaf hier wereldcoordinaten
  if (G.richt) { spreekUit(G.richt, x, y); return; }
  if (G.rally) {
    const t = G.rally, q = dichtstOpPad(x, y);
    if (t.bijz) { if (q.afstand < 60 && Math.hypot(q.x - t.plek.x, q.y - t.plek.y) <= 190) bijzVerplaats(t, q.x, q.y); else meld('Te ver weg. Kies een punt dichterbij op het pad.', 2.5); G.rally = null; return; }
    if (q.afstand < 60 && Math.hypot(q.x - t.plek.x, q.y - t.plek.y) <= TORENS.kazerne.bereik[0] + 30) { t.rally = { x: q.x, y: q.y }; werkSoldatenBij(t, false); }
    else meld('Te ver van de kazerne. Kies een punt dichterbij op het pad.', 2.5);
    G.rally = null; return;
  }
  if (G.menu) {
    for (const k of G.menu.knoppen) if (Math.hypot(k.x - x, k.y - y) <= k.r + 5) {
      const plek = G.menu.plek;
      if (k.uitleg && G.menu.gekozen !== k) { G.menu.gekozen = k; return; }      // eerst de uitleg, een tweede tik koopt
      if (k.vol) return;
      if (k.slot) { meld('Ontgrendel dit eerst met kronen in de werkplaats.', 3); return; }
      if (k.dicht) { meld('Koop eerst alle drie de krachten van dit pad.', 2.5); return; }
      if (k.uitleg && G.goud[plek.eig] < k.kost) { meld('Daar heb je nog niet genoeg goud voor.', 2); return; }
      k.actie(); G.menu = null;
      if (plek.bijz) { openBijzMenu(plek.bijz); return; }
      if ((k.soort === 'op' || k.uitleg) && plek.toren) openMenu(plek);
      return;
    }
    G.menu = null;
  }
  if (heldTik(x, y)) return;
  if (typeof geheimTik === 'function' && geheimTik(x, y)) return;
  let raak = null, ver = 34;      // de dichtstbijzijnde bouwplek; een toren kun je ook op zijn lijf aantikken
  for (const p of G.plekken) { let d = Math.hypot(p.x - x, p.y - y); if (p.toren) for (const h of [18, 36]) d = Math.min(d, Math.hypot(p.x - x, p.y - h - y) + 6); if (d < ver) { ver = d; raak = p; } }
  if (G.bijz && (ver > 20 || raak && !raak.toren && y < G.bijz.plek.y - 30) && bijzRaak(G.bijz, x, y)) { openBijzMenu(G.bijz); return; }
  if (raak) { openMenu(raak); return; }
  tikWereld(G.wereld, x, y);
}

/* ---------- zoomen en schuiven ---------- */
function klemCam() { const c = G.cam, Z = ZICHT, f = 1 - 1 / c.z; c.x = klem(c.x, Z.l * f, Z.r * f); c.y = klem(c.y, Z.t * f, Z.b * f); }
function zoomNaar(z, sx, sy) {
  const c = G.cam, wx = sx / c.z + c.x, wy = sy / c.z + c.y;
  c.z = klem(z, 1, 3); if (c.z < 1.04) c.z = 1;
  c.x = wx - sx / c.z; c.y = wy - sy / c.z; klemCam();
}

/* ---------- geluid ---------- */
let ac = null; const laatstePiep = {};
function geluidKlaar() {
  if (!S.geluid) return;
  try { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (A) ac = new A(); } if (ac && ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; }
  muziekStart();
}

/* ---------- muziek: een eigen avonturendeuntje in a-klein, 16 maten, gespeeld met de synthesizer van de browser ---------- */
const MUZ = {
  bpm: 116,
  akk: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62], [57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59],
        [48, 52, 55], [55, 59, 62], [57, 60, 64], [52, 55, 59], [53, 57, 60], [48, 52, 55], [50, 53, 57], [57, 60, 64]],
  mel: [69, 0, 72, 76, 0, 74, 72, 71,  69, 0, 65, 69, 72, 0, 69, 0,  67, 0, 72, 76, 79, 0, 76, 74,  74, 0, 71, 67, 71, 74, 0, 0,
        76, 0, 81, 0, 79, 76, 74, 72,  74, 72, 69, 0, 72, 0, 77, 0,  76, 74, 71, 0, 74, 0, 79, 0,  76, 0, 80, 0, 83, 0, 76, 0,
        79, 0, 76, 72, 76, 79, 0, 76,  74, 0, 71, 74, 79, 0, 74, 0,  72, 0, 69, 72, 76, 0, 81, 0,  79, 0, 76, 71, 76, 0, 0, 0,
        81, 0, 77, 72, 77, 81, 0, 77,  79, 0, 76, 72, 76, 0, 79, 0,  77, 76, 74, 0, 76, 0, 71, 0,  69, 0, 0, 0, 69, 72, 76, 0]
};
const muz = { timer: null, stap: 0, tijd: 0, uit: null };
function muziekStart() {
  if (!ac || !S.geluid || !S.muziek || muz.timer) return;
  try { muz.uit = ac.createGain(); muz.uit.gain.value = .55; muz.uit.connect(ac.destination); } catch (e) { return; }
  muz.tijd = 0; muz.timer = setInterval(muziekPlan, 110);
}
function muziekStop() { if (muz.timer) { clearInterval(muz.timer); muz.timer = null; } if (muz.uit) { try { muz.uit.disconnect(); } catch (e) { /* al los */ } muz.uit = null; } }
function muzNoot(midi, t, duur, golf, vol) {
  const o = ac.createOscillator(), v = ac.createGain();
  o.type = golf; o.frequency.setValueAtTime(440 * Math.pow(2, (midi - 69) / 12), t);
  v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .012); v.gain.exponentialRampToValueAtTime(.0001, t + duur);
  o.connect(v); v.connect(muz.uit); o.start(t); o.stop(t + duur + .03);
}
function muzTik(t, duur, vol, hoog) {
  const n = Math.floor(ac.sampleRate * duur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), v = ac.createGain();
  s.buffer = buf; f.type = hoog ? 'highpass' : 'bandpass'; f.frequency.value = hoog ? 6500 : 1700; v.gain.value = vol;
  s.connect(f); f.connect(v); v.connect(muz.uit); s.start(t);
}
function muziekPlan() {
  if (!ac || ac.state !== 'running' || !muz.uit) return;
  if (typeof document !== 'undefined' && document.hidden) { muz.tijd = 0; return; }
  if (!S.geluid || !S.muziek) { muziekStop(); return; }
  const d = 60 / MUZ.bpm / 2, strijd = !!(G && !G.klaar && !G.pauze && (G.vijanden.length || G.wachtrij.length));
  if (muz.tijd < ac.currentTime) muz.tijd = ac.currentTime + .06;
  try {
    while (muz.tijd < ac.currentTime + .4) {
      const i = muz.stap % 128, maat = i >> 3, k = i & 7, t = muz.tijd, a = MUZ.akk[maat], m = MUZ.mel[i];
      if (m) { let lang = 1; while (k + lang < 8 && !MUZ.mel[i + lang]) lang++; muzNoot(m, t, d * lang * .92, 'square', .05); muzNoot(m + 12, t, d * .5, 'triangle', .022); }
      if (k === 0 || k === 4) muzNoot(a[0] - 12, t, d * 1.8, 'triangle', .13);
      if (k === 3 || k === 7) muzNoot(a[2] - 12, t, d * .9, 'triangle', .09);
      if (k % 2 === 1) muzNoot(a[(k >> 1) % 3] + 12, t, d * .8, 'sine', .035);
      if (strijd) {
        if (k === 0 || k === 5) { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + .13); v.gain.setValueAtTime(.24, t); v.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(v); v.connect(muz.uit); o.start(t); o.stop(t + .18); }
        if (k === 2 || k === 6) muzTik(t, .1, .1, false);
        muzTik(t, .03, k % 2 ? .035 : .02, true);
      }
      muz.stap++; muz.tijd += d;
    }
  } catch (e) { muziekStop(); }
}
function piep(f, duur, golf, vol, glij) {
  if (!ac || !S.geluid || ac.state !== 'running') return;
  try {
    const o = ac.createOscillator(), v = ac.createGain(), nu = ac.currentTime;
    o.type = golf || 'square'; o.frequency.setValueAtTime(f, nu);
    if (glij) o.frequency.exponentialRampToValueAtTime(glij, nu + duur);
    v.gain.setValueAtTime(vol || .04, nu); v.gain.exponentialRampToValueAtTime(.0001, nu + duur);
    o.connect(v); v.connect(ac.destination); o.start(nu); o.stop(nu + duur + .02);
  } catch (e) { /* geluid is bijzaak */ }
}
function piepSoms(naam, f, duur, golf, vol, glij) {
  const nu = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  if (nu - (laatstePiep[naam] || 0) < 90) return;
  laatstePiep[naam] = nu; piep(f, duur, golf, vol, glij);
}
