/* Controle zonder beeld voor vijanden2: bouwt elke figuur, speelt elk beeld af en meldt de omvang (in celpunten) en fouten.
     node proef2.mjs [begin van id] */
import { HOEK, DRAAI, THREE } from './lib/figuur.js';
const defs = (await import('./figuren/vijanden2.js')).default, wens = process.argv[2] || '';
const h = HOEK * Math.PI / 180, dr = DRAAI * Math.PI / 180;
for (const d of defs.filter(x => x.id.startsWith(wens))) {
  try {
    const f = d.bouw(), cel = d.cel || 128, ppu = 36 * cel / 128 * (d.zoom || 1), ax = cel / 2, ay = cel * 7 / 8; let uit = [];
    for (const [n, a] of Object.entries(d.anim)) {
      let k = [1e9, 1e9, -1e9, -1e9];
      for (let i = 0; i < a.beelden; i++) {
        f.speel({ duur: a.beelden / a.fps, lus: !!a.lus, pose: a.pose, snelheid: a.snelheid }, i / a.fps);
        const inv = new THREE.Matrix4().copy(f.wortel.matrixWorld).invert(), v = new THREE.Vector3();
        f.wortel.traverse(o => { if (!o.isMesh || o.userData.bord) return; let zicht = true; for (let p = o; p; p = p.parent) if (!p.visible) zicht = false; if (!zicht) return;
          const pos = o.geometry.attributes.position, m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), stap = Math.max(1, Math.floor(pos.count / 150));
          for (let j = 0; j < pos.count; j += stap) { v.fromBufferAttribute(pos, j).applyMatrix4(m); if (!isFinite(v.x + v.y + v.z)) throw new Error('NaN in ' + n + ' beeld ' + i);
            const x = v.x * Math.cos(dr) + v.z * Math.sin(dr), z = -v.x * Math.sin(dr) + v.z * Math.cos(dr), px = ax + ppu * x, py = ay - ppu * (v.y * Math.cos(h) - z * Math.sin(h));
            k = [Math.min(k[0], px), Math.min(k[1], py), Math.max(k[2], px), Math.max(k[3], py)]; } });
      }
      uit.push(n + ' ' + k.map(x => x.toFixed(0)).join(',') + (k[0] < 3 || k[1] < 3 || k[2] > cel - 3 || k[3] > cel - 3 ? ' !!RAND' : ''));
    }
    console.log(d.id.padEnd(8), 'cel', cel, '|', uit.join(' | '));
  } catch (e) { console.log(d.id, 'FOUT', e.stack.split('\n').slice(0, 4).join('\n   ')); }
}
