/* Meet waar het bot 'kristal' van de torenmagiër in elk beeld staat, in veldpunten ten opzichte van de voeten (kijkrichting rechts).
   Uitvoer: de tabel STAFTOP voor dijkwacht/torens.js. Draai dit opnieuw als de houdingen in figuren/torenvolk.js veranderen:  node staftop.mjs */
import { HOEK, DRAAI } from './lib/figuur.js';
import lijst from './figuren/torenvolk.js';
const d = lijst.find(x => x.id === 'toren-magier-0'), f = d.bouw(), h = HOEK * Math.PI / 180, dr = DRAAI * Math.PI / 180;
const perEenheid = d.veld.hoogte / (d.veld.kruin * Math.cos(h)), uit = {};
for (const naam of Object.keys(d.anim)) {
  const a = d.anim[naam]; uit[naam] = [];
  for (let i = 0; i < a.beelden; i++) {
    f.speel({ duur: a.beelden / a.fps, lus: !!a.lus, pose: a.pose }, i / a.fps);
    const p = f.plek('kristal'), x = p.x * Math.cos(dr) + p.z * Math.sin(dr), z = -p.x * Math.sin(dr) + p.z * Math.cos(dr);
    uit[naam].push([+(x * perEenheid).toFixed(1), +(-(p.y * Math.cos(h) - z * Math.sin(h)) * perEenheid).toFixed(1)]);
  }
}
console.log('const STAFTOP = ' + JSON.stringify(uit).replace(/"/g, '') + ';');
