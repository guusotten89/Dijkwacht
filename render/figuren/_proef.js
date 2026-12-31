/* Voorbeelden om van af te kijken. Bestanden die met een streepje beginnen slaat render.js over;
   haal het streepje weg (of kopieer een figuur naar een eigen bestand) om ze te renderen.
   proef-mens: de kale basisfiguur. proef-dier: een viervoeter met staart, om te laten zien dat de bouwer niet aan mensen vastzit. */
import { Figuur, bol, capsule, kegel, stof, glans, slang, kettingbotten } from '../lib/figuur.js';
import { mens, gezicht } from '../lib/mens.js';
import { adem, loopbenen, stap, plus, golf, sleutels, uit, aan } from '../lib/animatie.js';

const bouwMens = () => gezicht(mens({ kleur: { lijf: 0x3f6fb5 } }), { wenkbrauw: 0x6b4526, mond: 0x9a4a3a }).klaar();

function bouwDier() {
  const f = new Figuur(), vacht = stof(0x8a6a4a), donker = stof(0x5a4030);
  f.bot('lijf', 'wortel', [0, .6, 0]);
  f.bot('kop', 'lijf', [0, .14, .46]);
  f.hang('lijf', capsule(.3, .5, vacht, { rot: [Math.PI / 2, 0, 0] }));
  f.hang('kop', bol(.27, vacht, { pos: [0, .06, .12] }), kegel(.13, .3, donker, { pos: [0, -.02, .42], rot: [Math.PI / 2, 0, 0] }),
    bol(.05, glans(0x1b2440), { pos: [.13, .14, .32] }), bol(.05, glans(0x1b2440), { pos: [-.13, .14, .32] }),
    kegel(.08, .18, donker, { pos: [.16, .32, .08] }), kegel(.08, .18, donker, { pos: [-.16, .32, .08] }));
  for (const [n, x, z] of [['VL', .2, .3], ['VR', -.2, .3], ['AL', .2, -.3], ['AR', -.2, -.3]]) {
    f.bot('poot' + n, 'lijf', [x, -.1, z], { soort: 'schouder', zijde: Math.sign(x) });
    f.bot('knie' + n, 'poot' + n, [0, -.24, 0], { soort: 'scharnier', richting: z > 0 ? -1 : 1 });      // voorpoten knikken naar voren, achterpoten naar achteren
    f.bot('teen' + n, 'knie' + n, [0, -.24, 0]);
    f.ik('stap' + n, { boven: 'poot' + n, onder: 'knie' + n, eind: 'teen' + n, knik: [0, 0, z > 0 ? -1 : 1], vloer: true, standaard: true, rustplek: [x, .05, z] });
    f.hang('poot' + n, capsule(.09, .24, vacht, { pos: [0, -.12, 0] })); f.hang('knie' + n, capsule(.075, .2, donker, { pos: [0, -.1, 0] })); f.hang('teen' + n, bol(.1, donker, { schaal: [1, .6, 1.3], pos: [0, 0, .03] }));
  }
  const st = kettingbotten(f, 'staart', 'lijf', [0, .12, -.5], 3, .16, { wijs: 1, rust: [-1.2, 0, 0], krul: [-.3, 0] });
  f.ketting('staart', { schakels: st, wijs: 1, sleep: .15, wind: .12, golven: 2, windZ: 2 });
  slang(f, st, { stralen: [.09, .08, .06, .02], mat: donker, punt: [0, .16, 0] });
  return f.klaar();
}
const dierLoop = q => ({ stapVL: stap(q, { pas: .36, til: .1 }), stapAR: stap(q, { pas: .36, til: .1 }), stapVR: stap(q + .5, { pas: .36, til: .1 }), stapAL: stap(q + .5, { pas: .36, til: .1 }),
  lijf: { p: [0, -.03 + .02 * golf(q * 2), 0], r: [.03 * golf(q * 2, .1), 0, .03 * golf(q)] }, kop: [.08 * golf(q * 2, .2), 0, 0] });
const dierBeet = q => sleutels(q, [[0, {}], [.3, { lijf: { p: [0, -.06, -.1], r: [-.15, 0, 0] }, kop: [-.3, 0, 0] }, uit], [.45, { lijf: { p: [0, -.02, .2], r: [.15, 0, 0] }, kop: [.35, 0, 0] }, aan], [1, {}]]);

export default [
  { id: 'proef-mens', veld: { hoogte: 24, kruin: 2 }, bouw: bouwMens, anim: {
    rust: { beelden: 4, fps: 5, lus: true, pose: q => adem(q) },
    loop: { beelden: 8, fps: 14, lus: true, pose: q => plus(loopbenen(q), { armR: [-.5 * Math.cos(q * 6.283), .05, 0], armL: [.5 * Math.cos(q * 6.283), .05, 0] }) } } },
  { id: 'proef-dier', veld: { hoogte: 16, kruin: 1.05 }, bouw: bouwDier, anim: {
    rust: { beelden: 4, fps: 5, lus: true, pose: q => ({ lijf: { p: [0, -.01 * (1 + golf(q)), 0] }, kop: [.04 * golf(q, -.1), 0, 0] }) },
    loop: { beelden: 8, fps: 14, lus: true, pose: dierLoop, snelheid: [0, 0, 1.5] },
    aanval: { beelden: 8, fps: 12, raak: .45, pose: dierBeet } } }
];
