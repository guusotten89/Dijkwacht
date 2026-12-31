'use strict';
/* Dijkwacht: de landschapsplaten. Elke kaart is een vooraf gerenderd 3D-landschap (kaarten/k01.webp, gemaakt met render/landschap), breder dan het speelveld zodat het elk scherm vult.
   Dit bestand kent de thema's, plaatst de blikvangers, geeft de kaartgegevens aan de renderpijplijn (kaartGegevens) en laadt de platen in het spel. */
const KADER = { x0: -130, y0: -100, b: 1220, h: 740 };
const THEMAS = {      // palet: de oude getekende achtergrond, alleen nog als een plaat ontbreekt. blik: welke blikvangers er zijn, met hun straal in veldpunten
  gras:   { naam: 'De Groene Heuvels',  palet: 'weide',  blik: { molen: 62, boerderij: 74, akker: 78, reuzeneik: 66, steencirkel: 62, vijver: 66 } },
  zee:    { naam: 'De Zilverkust',      palet: 'weide',  blik: { vuurtoren: 58, vissersdorp: 84, scheepswrak: 74, haven: 84, rotsboog: 70, strandfort: 78 } },
  bos:    { naam: 'Het Oude Woud',      palet: 'woud',   blik: { reuzenboom: 80, waterval: 84, houthakkers: 74, elfenpoort: 66, zwammenkring: 62, boomhutten: 80 } },
  dorp:   { naam: 'De Zeven Dorpen',    palet: 'herfst', blik: { dorpsplein: 88, kerk: 72, watermolen: 74, markt: 78, herberg: 72, boomgaard: 76 } },
  jungle: { naam: 'De Smaragdwildernis', palet: 'moeras', blik: { tempel: 90, waterval: 84, totemkring: 62, kampement: 72, reuzenbloem: 62, standbeeld: 66 } },
  ijs:    { naam: 'De IJspieken',       palet: 'sneeuw', blik: { ijskasteel: 88, ijswaterval: 82, gletsjer: 86, blokhut: 68, ijsgrot: 72, kristalveld: 66 } },
  stad:   { naam: 'Koningsstad Oudburg', palet: 'herfst', blik: { kasteel: 98, kathedraal: 84, stadspoort: 80, marktplein: 80, paleistuin: 78, ruine: 70 } },
  vuur:   { naam: 'Het Asland',         palet: 'as',     blik: { vulkaan: 98, lavaval: 80, zwartfort: 86, obsidiaan: 66, geisers: 66, drakenskelet: 80 } }
};
const THEMAVOLGORDE = Object.keys(THEMAS);

/* Blikvangers krijgen vanzelf de ruimste plek die nog vrij is (L.blikvangers: ['molen', ['boerderij', x, y]]); ze mogen half buiten het speelveld liggen, daar ziet een iPad of brede telefoon ze helemaal. */
function plaatsBlikvangers(L, paden, plekken, nat, openingen) {
  const uit = [], blik = THEMAS[L.thema].blik;
  for (const b of L.blikvangers || []) {
    const soort = Array.isArray(b) ? b[0] : b, r = Array.isArray(b) && b[3] || blik[soort]; if (!r) continue;
    if (Array.isArray(b) && b.length > 2) { uit.push({ soort, x: b[1], y: b[2], r }); continue; }
    let best = null, bw = -1e9;
    for (let y = -30; y <= H + 40; y += 14) for (let x = -50; x <= W + 50; x += 14) {
      if (x > W - 230 && y > H - 90 || x < 330 && y > H - 90) continue;      // niet achter de knoppen
      let m = 1e9; for (const p of paden) for (let i = 0; i < p.pts.length; i += 2) { const q = p.pts[i], dx = q.x - x, dy = (q.y - y) * 1.35 + (q.y < y ? r * .5 : 0) * 0; m = Math.min(m, Math.hypot(dx, dy) - 24 - (q.y < y && Math.abs(dx) < r * .8 ? 22 : 0)); }
      for (const q of plekken) m = Math.min(m, Math.hypot(q.x - x, (q.y - y) * 1.35) - 28 - (q.y < y && Math.abs(q.x - x) < r * .7 ? 14 : 0)); for (const q of uit) m = Math.min(m, Math.hypot(q.x - x, (q.y - y) * 1.35) - q.r); for (const o of openingen) m = Math.min(m, Math.hypot(o.x - x, o.y - 25 - y) - 62);
      if (nat(x, y, r * .5)) m -= 60; if (m < r * .72) continue;
      const mid = 1 - Math.hypot((x - W / 2) / W, (y - H / 2) / H), w = Math.min(m, r * 1.15) + mid * 46 - (y < 40 ? 16 : 0); if (w > bw) { bw = w; best = { soort, x, y, r: Math.round(Math.min(r, m)) }; }
    }
    if (best) uit.push(best);
  }
  return uit;
}
/* Alles wat de renderpijplijn van een kaart moet weten. */
function kaartVan(L, nr) {
  const paden = L.paden.map(maakPad), w = maakWereld(L, paden), plekken = maakPlekken(paden, L.plekken, w.nat, L, w), n = v => Math.round(v * 10) / 10; vulWereld(w, paden, plekken);
  const oi = i => { const k = (L.openingen || []).findIndex(o => o.pad === i); return k < 0 ? null : k; }, uitg = [];
  for (const p of paden) { const q = puntOpPad(p, p.len - 56); if (!uitg.some(u => Math.hypot(u.x - q.x, u.y - q.y) < 40)) uitg.push({ x: n(q.x), y: n(q.y), hoek: n(Math.atan2(q.dy, q.dx) * 100) / 100 }); }
  return { nr, naam: L.naam, thema: L.thema, zaad: L.zaad, paden: paden.map((p, i) => ({ pts: p.pts.map(a => [n(a.x), n(a.y)]), opening: oi(i) })), plekken: plekken.map(q => [q.x, q.y]),
    water: { rivieren: (L.wereld.rivieren || []).map(r => ({ breed: r.breed, pts: r.pts })), meren: L.wereld.meren || [], zee: L.wereld.zeevlak || null }, blikvangers: w.blikvangers || [],
    openingen: (w.openingen || []).map(o => { const q = puntOpPad(o.p, 4); let dr = 0; while (dr < o.p.len && w.nat(puntOpPad(o.p, dr).x, puntOpPad(o.p, dr).y, 0)) dr += 3; return { soort: o.soort, pad: o.pad, x: n(o.x), y: n(o.y), hoek: +Math.atan2(q.dy, q.dx).toFixed(3), droog: dr }; }),
    bijzonder: L.bijzonder || null, uitgangen: uitg, vrij: (w.vrijhouden || []).map(v => [n(v.x), n(v.y), n(v.r)]) };
}
function kaartGegevens() { const uit = []; LEVELS.concat([EINDELOOS]).forEach((L, i) => { if (L.thema) uit.push(kaartVan(L, i + 1)); }); return uit; }

/* ---------- laden in het spel ---------- */
const PLATEN = {};
const plaatNr = L => { const i = LEVELS.indexOf(L); return String((i < 0 ? LEVELS.length : i) + 1).padStart(2, '0'); };
function haalPlaat(naam) {      // geeft het beeld als het er is; laadt het anders (en onthoudt wat ontbreekt)
  let p = PLATEN[naam]; if (!p && typeof Image !== 'undefined') { p = PLATEN[naam] = new Image(); p.decoding = 'async'; p.onerror = () => { p.weg = true; }; p.src = 'kaarten/' + naam + '.webp'; const open = Object.keys(PLATEN).filter(n => n[0] === 'k'); if (open.length > 5) for (const n of open.slice(0, open.length - 5)) if (!(G && n.startsWith('k' + plaatNr(G.L)))) delete PLATEN[n]; }
  return p && p.complete && p.naturalWidth ? p : null;
}
