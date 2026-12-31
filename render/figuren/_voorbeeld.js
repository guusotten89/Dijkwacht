/* Het voorbeeld uit LEESMIJ.md, zodat het aantoonbaar werkt. */
import { stof, leer, metaal, bol } from '../lib/figuur.js';
import { mens, gezicht } from '../lib/mens.js';
import { zwaard, schild, helm } from '../lib/uitrusting.js';
import { sleutels, plus, adem, loopbenen, uit, aan } from '../lib/animatie.js';

function bouw() {
  const f = mens({ kleur: { lijf: 0x3f6fb5, broek: 0x5a4a3a } });      // skelet plus lijf
  gezicht(f, { wenkbrauw: 0x6b4526 });
  f.hang('greepR', zwaard({ lengte: .7 }));                             // uitrusting aan een gewricht
  return f.klaar();                                                     // altijd afsluiten met klaar()
}
const STA = { stapL: [.02, 0, .1], stapR: [-.02, 0, -.08], armR: [.2, .1, 0], elleboogR: 1.2 };
export default [{
  id: 'soldaat-1', cel: 128, zoom: 1, veld: { hoogte: 23, kruin: 2 }, bouw,
  anim: {
    rust:   { beelden: 4, fps: 5,  lus: true, pose: q => plus(STA, adem(q)) },
    loop:   { beelden: 8, fps: 14, lus: true, pose: q => ({ ...loopbenen(q), armR: [-.5 * Math.cos(6.283 * q), .1, 0] }), snelheid: [0, 0, 1.5] },
    aanval: { beelden: 8, fps: 12, raak: .5, pose: q => sleutels(q, [[0, STA], [.3, { ...STA, armR: [2.2, .3, 0] }, uit], [.5, { ...STA, armR: [.9, 0, 0], romp: [.2, .3, 0] }, aan], [1, STA]]) }
  }
}];
