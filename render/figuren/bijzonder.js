/* Dijkwacht renderpijplijn: de bijzondere torens. Per soort 'bijz-<soort>-0' (kapot, alleen rust) en -1, -2, -3 (rust en aanval).
   Renderen: flock /tmp/render.lock node render.js --mod=bijzonder --precies --vel <ids>, daarna node samen.js. Snel kijken: node hulp/kijkbijz.js uit.png 1 4 bijz-galjoen-3:aanval:4
   Maat: 1 eenheid = 20 veldpunten breed en 17 hoog, PPE beeldpunten per eenheid. fig.punten: mond (herkomst van het schot), licht. */
import { galjoenDefs } from '../lib/bijzonder-galjoen.js';

import { molenDefs } from '../lib/bijzonder-molen.js';

import { maanDefs } from '../lib/bijzonder-maan.js';

import { vuurwerkDefs } from '../lib/bijzonder-vuurwerk.js';

import { boomDefs } from '../lib/bijzonder-boom.js';

import { draakDefs } from '../lib/bijzonder-draak.js';

import { koningDefs } from '../lib/bijzonder-koning.js';

import { smidseDefs } from '../lib/bijzonder-smidse.js';

import { elfenhalDefs } from '../lib/bijzonder-elfenhal.js';
import { volkDefs } from '../lib/bijzonder-volk.js';

const PPE = 52, SCHADUW = { links: -6.4, rechts: 6.4, boven: 9.4, onder: -5, ver: 2, kaart: 4096, zacht: 4, diep: 6 };
/** def(soort, niveau, bouw, anim, { cel, laag, midden, ppe, kwaliteit }): laag = beeldpunten onder het anker, midden = plek van het anker over de breedte */
const def = (soort, n, bouw, anim, o = {}) => { const cel = o.cel ?? 448, p = o.ppe ?? PPE; return { id: 'bijz-' + soort + '-' + n, cel, zoom: p / (36 * cel / 128), anker: [o.midden ?? .5, (cel - (o.laag ?? 72)) / cel], schaal: +(20 / p).toFixed(4), punten: true, toneel: { draai: 0, schaduw: SCHADUW, buiten: 1.3, binnen: .62 }, bouw, kwaliteit: o.kwaliteit ?? (soort === 'ijsdraak' || soort === 'stenenkoning' ? [84, 84, 82, 80] : soort === 'maanspiegel' ? [78, 70, 60, 48] : [78, 74, 68, 62])[n], anim }; };
export default [...galjoenDefs(def), ...molenDefs(def), ...maanDefs(def), ...vuurwerkDefs(def), ...boomDefs(def), ...draakDefs(def), ...koningDefs(def), ...smidseDefs(def), ...elfenhalDefs(def), ...volkDefs()];
