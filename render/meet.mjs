/* Controle zonder beeld: waar staan gewrichten in een pose?
     node meet.mjs <id> <anim> <q,q,..> <gewricht[:x,y,z]> ...        bijvoorbeeld: node meet.mjs held-wolter-1 aanval 0,.444 handR greepR:0,1.1,0
   Geeft per punt de plek in het model, de plek in een cel van 128 (beeldpunten, zonder zoom) en de diepte naar de camera (groter = dichterbij). */
import fs from 'fs';
import { HOEK, DRAAI } from './lib/figuur.js';
const defs = [];
for (const f of fs.readdirSync(new URL('./figuren/', import.meta.url)).filter(f => f.endsWith('.js'))) defs.push(...(await import('./figuren/' + f)).default);
const [id, anim, qs, ...namen] = process.argv.slice(2);
const d = defs.find(x => x.id === id); if (!d || !d.anim[anim]) { console.log('gebruik: node meet.mjs <id> <anim> <q,q> <gewricht> ...\nids:', defs.map(x => x.id).join(' ')); process.exit(1); }
const f = d.bouw(), a = d.anim[anim], h = HOEK * Math.PI / 180, dr = DRAAI * Math.PI / 180, ppu = 36;
for (const q of qs.split(',').map(Number)) {
  f.speel({ duur: a.beelden / a.fps, lus: !!a.lus, pose: a.pose, snelheid: a.snelheid }, q * a.beelden / a.fps);
  console.log('q=' + q);
  for (const n of namen) {
    const [g, lok] = n.split(':'), p = f.plek(g, lok ? lok.split(',').map(Number) : [0, 0, 0]);
    const x = p.x * Math.cos(dr) + p.z * Math.sin(dr), z = -p.x * Math.sin(dr) + p.z * Math.cos(dr);
    console.log('  ' + n.padEnd(22), 'model', p.toArray().map(v => v.toFixed(2).padStart(6)).join(' '), '  cel', (64 + ppu * x).toFixed(0).padStart(4), (112 - ppu * (p.y * Math.cos(h) - z * Math.sin(h))).toFixed(0).padStart(4), '  diepte', (p.y * Math.sin(h) + z * Math.cos(h)).toFixed(2));
  }
}
