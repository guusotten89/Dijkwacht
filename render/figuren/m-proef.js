/* Dijkwacht: de versperring op een dichte bouwplaats bij de vijfde ster: twee gekruiste balken, een plank en wat keien. */
import { Figuur, bol, doos, cilinder, ring, groep, leer, stof, metaal, mat } from '../lib/figuur.js';
const PI = Math.PI;
function bouw() {
  const f = new Figuur(), h = leer(0x9a6a3a, { ruw: .8 }), d = leer(0x7a5230, { ruw: .8 }), k = mat(0xa8a498, { ruw: .9 }), ij = metaal(0x5a6474), t = stof(0xd8c8a0);
  for (const s of [1, -1]) f.hang('wortel', groep({ pos: [0, .52, s * .06], rot: [0, 0, s * .82] }, doos(.2, 1.7, .16, s > 0 ? h : d, { rond: .03 }), cilinder(.05, .05, .18, ij, { pos: [0, .62, 0], rot: [PI / 2, 0, 0] }), cilinder(.05, .05, .18, ij, { pos: [0, -.6, 0], rot: [PI / 2, 0, 0] })));
  f.hang('wortel', doos(1.7, .17, .12, h, { rond: .03, pos: [0, .5, .19], rot: [0, 0, -.05] }), ...[-.05, .05].map(y => ring(.16, .035, t, { pos: [0, .52 + y, .06], rot: [0, 0, .4], schaal: [1, 1, 1.6] })), bol(.2, k, { pos: [-.62, .1, .3], schaal: [1.2, .8, 1] }), bol(.15, k, { pos: [.6, .08, .36], schaal: [1.1, .8, 1] }), bol(.17, k, { pos: [.22, .08, -.34], schaal: [1.2, .8, 1] }));
  return f.klaar();
}
export default [{ id: 'leven-versperring', cel: 128, zoom: .95, anker: [.5, .74], veld: { hoogte: 32, kruin: 1.15 }, bouw, kwaliteit: 76, anim: { rust: { beelden: 1, fps: 1, lus: true, pose: () => ({}) } } }];
