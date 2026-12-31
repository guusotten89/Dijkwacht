/* Controle zonder beeld: is elke lus naadloos? Meet per lus de grootste verplaatsing van een hoekpunt tussen opeenvolgende beelden; de stap van het laatste beeld terug naar het eerste mag niet groter zijn dan de rest. */
import { THREE } from './lib/figuur.js';
const defs = (await import('./figuren/vijanden2.js')).default;
for (const d of defs) for (const [n, a] of Object.entries(d.anim)) {
  if (!a.lus) continue;
  const f = d.bouw(), an = { duur: a.beelden / a.fps, lus: true, pose: a.pose, snelheid: a.snelheid }, beelden = [];
  for (let i = 0; i <= a.beelden; i++) {
    f.speel(an, i / a.fps); const p = [], inv = new THREE.Matrix4().copy(f.wortel.matrixWorld).invert(), v = new THREE.Vector3();
    f.wortel.traverse(o => { if (!o.isMesh || o.userData.bord) return; const pos = o.geometry.attributes.position, m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), st = Math.max(1, Math.floor(pos.count / 40)); for (let j = 0; j < pos.count; j += st) { v.fromBufferAttribute(pos, j).applyMatrix4(m); p.push(v.x, v.y, v.z); } });
    beelden.push(p);
  }
  const stap = (x, y) => { let m = 0; for (let k = 0; k < x.length; k += 3) m = Math.max(m, Math.hypot(x[k] - y[k], x[k + 1] - y[k + 1], x[k + 2] - y[k + 2])); return m; };
  const st = []; for (let i = 0; i < a.beelden; i++) st.push(stap(beelden[i], beelden[i + 1]));
  const sluit = stap(beelden[0], beelden[a.beelden]);
  console.log(d.id.padEnd(8), n.padEnd(5), 'stappen', st.map(x => x.toFixed(2)).join(' '), '| beeld 0 tegenover beeld ' + a.beelden + ':', sluit.toFixed(4), sluit > .002 ? ' NIET NAADLOOS' : '');
}
