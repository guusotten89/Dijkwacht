/* Dijkwacht renderpijplijn: de pagina die in headless Chrome draait. render.js stuurt hem aan via window.DW. */
import { Toneel, PPU, HOEK, ANKER } from './lib/toneel.js';
import { THREE } from './lib/figuur.js';

const vraag = new URLSearchParams(location.search), defs = {};
for (const m of (vraag.get('mod') || '').split(',').filter(Boolean)) {
  const mod = await import('./figuren/' + m);
  for (const d of mod.default) { if (defs[d.id]) throw new Error('dubbel figuur-id ' + d.id); defs[d.id] = d; }
}
const tonelen = {}; let open = null;
function toneel(cel, sup, zoom, anker, spiegel, extra) {      // extra: eigen toneelopties van een figuur (def.toneel), bijvoorbeeld een ruimer schaduwveld voor gebouwen
       // spiegel: licht van de andere kant, voor sheets die het spel gespiegeld toont
  const sl = cel + 'x' + sup + 'x' + zoom + (anker ? 'x' + anker.join('_') : '') + (spiegel ? 'xs' : '') + (extra ? JSON.stringify(extra) : '');
  if (!tonelen[sl]) {
    for (const k of Object.keys(tonelen)) {      // hooguit een toneel tegelijk: te veel WebGL-contexten geeft lege beelden
      const t = tonelen[k]; try { t.renderer.dispose(); t.renderer.forceContextLoss(); t.renderer.domElement.remove(); } catch (e) {} delete tonelen[k];
    }
    const c = document.createElement('canvas'); document.body.append(c); tonelen[sl] = new Toneel(c, { ...(extra || {}), cel, sup, zoom, anker, spiegellicht: !!spiegel });
  }
  return tonelen[sl];
}
function pak(id, sup) {
  const d = defs[id]; if (!d) throw new Error('onbekende figuur ' + id);
  const t = toneel(d.cel || 128, sup || 3, d.zoom || 1, d.anker, d.spiegellicht, d.toneel);      // d.anker: [x, y] als deel van de cel, standaard ANKER
  if (!open || open.id !== id || open.t !== t) { const fig = d.bouw(); fig.klaar(); t.zetFiguur(fig); open = { id, t, fig, d }; }
  return open;
}
const animatie = (d, naam) => { const a = d.anim[naam]; if (!a) throw new Error(d.id + ' heeft geen animatie ' + naam); return { duur: a.beelden / a.fps, lus: !!a.lus, pose: a.pose, snelheid: a.snelheid }; };

window.DW = {
  lijst: () => Object.values(defs).map(d => {
    const cel = d.cel || 128, ppu = PPU * cel / 128 * (d.zoom || 1), veld = d.veld || { hoogte: 24, kruin: 2 }, ank = d.anker || ANKER;
    return {
      id: d.id, cel, anker: [Math.round(ank[0] * cel), Math.round(ank[1] * cel)], kwaliteit: d.kwaliteit ?? null, pas: d.pas ?? null, punten: !!d.punten,
      schaal: d.schaal ?? +(veld.hoogte / (veld.kruin * Math.cos(HOEK * Math.PI / 180) * ppu)).toFixed(4),
      anim: Object.fromEntries(Object.entries(d.anim).map(([n, a]) => [n, { beelden: a.beelden, fps: a.fps, lus: !!a.lus, raak: a.raak ?? null }]))
    };
  }),
  /** een beeld als PNG (data-url) op sup x de celmaat */
  beeld(id, naam, i, sup) {
    const o = pak(id, sup), a = o.d.anim[naam];
    o.fig.speel(animatie(o.d, naam), i / a.fps); o.t.render();
    return o.t.renderer.domElement.toDataURL('image/png');
  },
  /** ankerpunten van een figuur die ze opgeeft (def.punten: true en fig.punten = { naam: [Vector3 in modelruimte, ...] }): veldpunten ten opzichte van het anker */
  punten(id, schaal) {
    const o = pak(id), uit = {}, ank = o.d.anker || ANKER, ax = ank[0] * o.t.cel, ay = ank[1] * o.t.cel;
    o.fig.zet({}); const lijst = o.fig.punten || {};
    for (const n in lijst) uit[n] = lijst[n].map(p => { const c = o.t.beeldplek(p); return [+((c[0] - ax) * schaal).toFixed(1), +((c[1] - ay) * schaal).toFixed(1)]; });
    return uit;
  },
  /** controle: celplekken van gewrichten op moment q van een animatie */
  meet(id, naam, q, namen) {
    const o = pak(id), an = animatie(o.d, naam); o.fig.speel(an, q * an.duur);
    const r = {}; for (const n of namen) { const [g, ...lok] = n.split(':'); const p = o.fig.plek(g, lok.length ? lok[0].split(',').map(Number) : [0, 0, 0]); r[n] = { model: p.toArray().map(x => +x.toFixed(3)), cel: o.t.beeldplek(p).map(x => +x.toFixed(1)) }; }
    return r;
  }
};
window.klaar = true;
