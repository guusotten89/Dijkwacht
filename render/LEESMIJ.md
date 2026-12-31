# Dijkwacht renderpijplijn

Echte 3D-modellen (three.js) worden in headless Chrome gerenderd tot spritesheets met doorzichtige achtergrond. Het spel speelt die af met `tekenSprite` (dijkwacht/sprite.js).

## Opdrachten

```
cd /home/claude/render
node render.js                     # alles opnieuw renderen
node render.js held-wolter-1       # een figuur; een begin van de naam mag ook (held-wolter, held)
node render.js --lijst             # welke figuren er zijn
node render.js --vel held-ylva     # schrijft ook vel/<id>.png en vel/<id>-groot.png
node vel.js uit.png [--anim=loop,aanval] id id ...        # contactvel: groot rustbeeld plus rijen beelden (na render.js --vel)
node kijk.js uit.png id=aanval,kracht+id2=loop 9 170      # bewegingsvel: beelden groot naast elkaar (kolommen, beeldpunten per beeld)
node meet.mjs held-wolter-1 aanval 0,.444 handR greepR:0,1.1,0   # zonder beeld: waar staat een gewricht of punt in de cel
```

Uitvoer: `../dijkwacht/sprites/<id>.webp` en `../dijkwacht/sprites.js` (globale constante `SPRITES`). `manifest.json` hier onthoudt alle figuren, zodat een deelrender de rest laat staan. Een figuur waarvan het webp-bestand weg is verdwijnt bij de volgende render uit het manifest.

Een sheet kost ongeveer 4 seconden. Kwaliteit staat bovenin render.js (`KWALITEIT`, `ALFA`).

## Mappen

| Bestand | Wat |
|---|---|
| `lib/figuur.js` | materialen, vormen, de klasse `Figuur` (skelet, ik, kettingen, regelaars), lint en slang, effecten |
| `lib/mens.js` | `mens()` de mensachtige basisfiguur, `gezicht()`, `opHoofd()` |
| `lib/uitrusting.js` | zwaard, schild, boog met pees en pijl, pijlkoker, staf, helm, pluim, cape, riem, punthoed, kap, veer, schouderstuk |
| `lib/wezen.js` | bouwstenen voor wezens die geen mens zijn: `oog`, `oogOp`, `tand`, `pluk`, `hoorn`, `stok`, `langs`, `knots`, `poot` (met ik), `staart`, `vleugel`, en de loopjes `draf`, `veelpoot`, `slag` (zie Andere wezens) |
| `lib/animatie.js` | overgangen, `sleutels`, `meng`, `plus`, `adem`, `loopbenen`, `stap`, `puls` |
| `lib/toneel.js` | camera, licht, omlijning (alle figuren delen dit, zodat ze bij elkaar passen) |
| `figuren/*.js` | de figuren zelf; elk bestand exporteert een lijst. Bestanden die met `_` beginnen worden overgeslagen |
| `figuren/_proef.js`, `figuren/_voorbeeld.js` | voorbeelden om van af te kijken: kale mens, een viervoeter met staart, en het soldaatvoorbeeld hieronder (alle drie getest) |
| `pagina.js`, `render.html` | de pagina die in Chrome draait; `render.js` stuurt hem aan |

## Camera en maat (vaste afspraken)

- Modelruimte: +Y omhoog, +Z vooruit (kijkrichting), +X is de linkerkant van de figuur. Een mens is ongeveer 2 eenheden hoog.
- De figuur kijkt in beeld naar rechts en is 30 graden naar de camera gedraaid (`DRAAI` = 60). Kant R (x < 0) is de camerakant, kant L de verre kant. Zet dus wat je wilt zien in de hand aan de camerakant of houd het naar voren.
- Camera: orthografisch, 32 graden boven de horizon (`HOEK`). Het spel spiegelt het beeld voor links; het licht komt dan van rechts.
- Licht: warm hoofdlicht van linksboven met zachte schaduw, koel vullicht van rechts, randlicht van achteren. Geen grondschaduw in de sprite, die tekent het spel.
- Omlijning: donkerblauw (#1b2440), buitenlijn 1,5 beeldpunt, binnenlijnen waar een deel voor een ander deel zit. Effecten op laag 1 (gloed, veeg) krijgen geen lijn.
- Cel: standaard 128 x 128, anker (de grond tussen de voeten) op (cel / 2, cel x 7 / 8), dus (64, 112). 36 beeldpunten per eenheid bij cel 128; `zoom` in de definitie vergroot de figuur binnen de cel als er ruimte over is. Er wordt op 3 x gerenderd en met Lanczos verkleind.
- De helden gebruiken cel 192: ze staan anderhalf keer zo groot op het veld als een soldaat en houden zo dezelfde scherpte. Gewone figuren: 128. Veldheren: 192 of 256.
- render.js meldt per figuur welk deel van de cel gebruikt is en waarschuwt als een beeld de celrand raakt. Verklein dan `zoom` of de uithaal.

## Het manifest (dijkwacht/sprites.js)

```js
const SPRITES = {
  'held-wolter-1': { src: 'sprites/held-wolter-1.webp', cel: 192, anker: [96, 168], schaal: 0.3552, hoog: 121,
    anim: { rust: [0, 6, 5], loop: [1, 8, 18], aanval: [2, 9, 12], kracht: [3, 8, 12] },   // naam: [rij, aantal beelden, beelden per seconde]
    eens: { aanval: 4, kracht: 2 } }                                                       // speelt een keer; het getal is het raakbeeld
};
```

`schaal` = veldpunten per beeldpunt (volgt uit `veld: { hoogte, kruin }`: de kruin op `kruin` eenheden komt `hoogte` veldpunten boven de voeten). `hoog` = hoogte van het rustbeeld boven het anker in beeldpunten (handig voor een levensbalk). Animaties die niet in `eens` staan herhalen.

In het spel: `tekenSprite(g, id, anim, tijd, x, y, kijk, maat)` geeft `false` als het beeld er nog niet is; teken dan de oude figuur. `spriteDuur(id, anim)` en `spriteRaak(id, anim)` geven seconden. Start een aanvalsanimatie `spriteRaak` seconden voor de klap, dan valt het raakbeeld op de klap (zie `heldSlag` in helden.js).

## Vijanden

De koppeling staat in `dijkwacht/vijanden.js` (`tekenVijand`, `vijAnimatie`). Voor elk type uit `VIJ` (data.js) probeert het spel de sprite `vij-<type>` (bijvoorbeeld `vij-k`, `vij-b4`, `vij-ko`). Bestaat die niet of is het beeld nog niet geladen, dan tekent het de oude vectorfiguur; dat blijft dus altijd werken.

| Animatie | Soort | Wanneer |
|---|---|---|
| `loop` | lus, verplicht | lopen. De tijd is `e.afst / d.sp`: bij de gewone snelheid loopt de animatie op ware snelheid, een vertraagde vijand stapt langzamer en een stilstaande staat stil. Kies beelden en fps zo dat een cyclus bij de snelheid `sp` (veldpunten per seconde) past. Voor zwevers en vliegers (`VIJZWEEF` in vijanden.js: dw, vl, gh) loopt de lus op de klok, ook als ze stilstaan |
| `aanval` | een keer, met `raak` | de vijand is geblokkeerd door een soldaat of held en slaat. Het raakbeeld valt precies op de klap (`e.aanval` telt af; na de klap loopt de doorzwaai verder vanaf `e.slagT`). Tussen twee klappen zit 1,1 s; houd de animatie korter (rond 0,7 tot 0,9 s). **Beeld 0 is de vechthouding**: dat beeld houdt het spel vast als de vijand stilstaat en niet uithaalt (wachten op de soldaat, tussen twee klappen, verlamd) |
| `rust` | lus, optioneel | stilstaan zonder uithaal (wachten op de soldaat, tussen twee klappen, verlamd), in plaats van het vastgehouden eerste aanvalsbeeld. Loopt op de klok |
| `rust` bij herrijzers | lus of een keer | bij types met `herrijs` in data.js (sk, b7) is `rust` het neerliggen bij `e.rust > 0`. Als lus loopt hij op de klok. Als eenmalige animatie loopt de tijd van 0 tot 2,2 s (zo lang ligt hij): maak hem dan 2,2 s lang, bijvoorbeeld instorten, liggen, opstaan. Wil een herrijzer ook een stilstaande lus, noem die dan `sta` |
| `herrijs` | een keer, optioneel | opstaan van een herrijzer: speelt het laatste stuk van het neerliggen en eindigt precies op het moment dat `e.rust` op nul staat |
| `extra` | een keer, met `raak`, optioneel | eigen handeling van types met `roept` of `heelt` in data.js. Het raakbeeld valt op het moment dat de hulp verschijnt of de genezing valt (`e.daadT`); heeft voorrang op de aanval |

- Maat: `veld: { hoogte, kruin }` in de definitie. Stem `hoogte` af op de vectorfiguur (die is ongeveer `d.hoog` of `d.r * 2 + 16` min een paar punten hoog, inclusief ruimte voor de levensbalk; de verlamd-sterretjes uit helden.js staan op die hoogte). De levensbalk komt op `hoog x schaal` uit het manifest boven de voeten, het brandvlammetje op ongeveer 60 procent daarvan.
- Kijkrichting volgt `e.dx` (het spel spiegelt). Het spel tekent de grondschaduw (straal `d.r`), de vertraagring, het vlammetje, de levensbalk en de witte flits bij een treffer (in de vorm van het beeld zelf). Zet dus geen schaduw of balk in de sprite.
- Vliegers (`d.vlieg`): het spel tekent het anker 26 veldpunten boven de grond en laat het licht deinen, met de schaduw op de grond. Zet het lijf van een vlieger dus vlak boven het anker (y rond 0,3 tot 0,6) en houd de vleugelslag binnen de cel.
- Beelden laden vooruit: `laadVijandBeelden()` laadt bij het begin van een level en tijdens het spelen de types uit de wachtrij en de volgende golf, met hun kroost en opgeroepen hulp.
- Let op bij renderen: `node render.js vij-k` neemt alles wat met die naam begint, dus ook vij-kev en vij-ko. Geef bij twijfel de volledige lijst van je eigen figuren.
- `vijHoogte(e)` in vijanden.js geeft de hoogte van de getekende figuur in veldpunten (sprite of tekening), voor effecten die boven een vijand moeten staan.
- Velden die spel.js hiervoor bijhoudt: `e.slagT` (G.tijd van de laatste klap) en `e.daadT` (G.tijd van de laatste keer roepen of helen).

## Een figuur toevoegen

Maak een bestand in `figuren/` dat een lijst exporteert:

```js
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
```

- `pose(q, fig)` krijgt q van 0 tot 1 en geeft een pose terug: een object met per gewricht de hoeken. Wat ontbreekt staat in rust. Beeld i toont q = i / beelden.
- `raak` is het deel van de animatie waarop de klap valt. Kies het zo dat `raak x beelden` een heel getal is (bijvoorbeeld 4 / 9 bij 9 beelden): dan begint precies op de klap een nieuw beeld.
- `snelheid` (modeleenheden per seconde, vooruit) laat capes en pluimen bij het lopen naar achteren wapperen.
- Trappen of varianten: maak `bouw` afhankelijk van een getal en zet meer definities in de lijst (zie helden.js).

## Poses

| Soort gewricht | Pose | Betekenis |
|---|---|---|
| vrij (heup, romp, hoofd, hand en eigen botten) | `[rx, ry, rz]` of `{ r, p, s }` | draaiing (volgorde Y, X, Z), verplaatsing, schaal. ry > 0 draait naar de verre kant, ry < 0 naar de camera |
| schouder (armL/R, beenL/R) | `[zwaai, spreid, draai]` | zwaai > 0 naar voren, spreid > 0 van het lijf af, draai > 0 naar binnen |
| scharnier (elleboog, knie) | getal | buiging in radialen |
| ik-keten (stapL/R, grijpL/R) | `[dx, dy, dz, kantel, draai]` of `{ doel, in, wijs, op, knik, g }` | voet of hand naar een plek. `in` = gewricht waarin `doel` is uitgedrukt (standaard het model). `wijs` = richting van het wapen (de +Z van de hand), `op` = richting voor de +Y van de hand |
| regelaar (trek, pijl, flits, veeg, ...) | getal | eigen knop van een onderdeel |

- Benen staan altijd op ik: `stapL: [0, 0, .15]` zet de voet 15 cm naar voren en de knie buigt vanzelf. Voeten die je niet verplaatst blijven op hun plek, ook als de heup beweegt. Zo glijden voeten niet.
- Voor een wapenhand is `grijpR: { doel: [x, y, z], wijs: [dx, dy, dz] }` het makkelijkst: je zegt waar de hand is en waarheen de kling wijst. Zonder `op` draait de kling zijn brede kant naar de camera.
- `sleutels(q, [[tijd, pose, overgang], ...])` loopt vloeiend langs sleutelhoudingen; ook ik-doelen in verschillende ruimtes mengen goed.
- Kettingen (cape, pluim, vlecht, baard, hoedpunt, staart) deinen vanzelf na op de beweging van het lijf. Met `demp: { cape: 0.5 }` in de pose demp je er een.

## Bouwstenen in het kort

- Materialen: `stof`, `leer`, `metaal`, `glans`, `lichtgevend`, of `mat(kleur, { ruw, metaal, gloei, dubbel })`.
- Vormen: `bol`, `capsule`, `doos` (afgerond), `cilinder`, `kegel`, `ring`, `bolkap`, `bolstuk`, `draai` (draaivorm, profiel van onder naar boven), `pers` (platte omtrek met dikte), `buis`, `ster`, `groep`. Elke vorm neemt `{ pos, rot, schaal }`.
- Open schalen (rok, mouw, kap) hebben `dubbel: true` nodig.
- `f.bot(naam, ouder, plek, { soort, zijde, richting, rust, as })`, `f.hang(gewricht, ...delen)`, `f.ik(...)`, `f.ketting(...)`, `f.regelaar(naam, standaard, fn)`.
- `kettingbotten`, `lint` (doek langs een ketting) en `slang` (buis langs een ketting).
- Effecten: `gloed(kleur, maat, sterkte)` en `spoor(...)` (veeg die de baan van een wapen volgt).

## Andere wezens

`Figuur` kent geen mens: je maakt zelf botten. `lib/wezen.js` heeft daar bouwstenen voor (voorbeelden in `figuren/vijanden1.js`):

- `poot(f, naam, ouder, heup, voet, { boven, onder, knik, dik, mat, dij })`: poot van twee botten met een ik-keten `stap<naam>` die altijd aan staat; de teen blijft op zijn rustplek op de grond. `knik` is de kant waarheen de knie wijst: `[0, 0, -1]` voor een voorpoot, `[0, 0, 1]` voor een achterpoot, `[zijde, 1, 0]` voor een insect.
- `draf(q, { pas, til, steun })` geeft de poses voor vier poten met de namen VL, VR, AL, AR (diagonale paren tegelijk). `veelpoot(q, paren, { pas, til })` doet hetzelfde voor zes of acht poten met de namen L1, R1, L2, R2, ... (buren wisselen af).
- `staart(f, naam, ouder, plek, { n, lengte, stralen, rust, krul, wind })`: staart, voelspriet of sliert die nadeint en in een lus zacht golft.
- `vleugel(f, 'L' of 'R', ouder, plek, { arm, hand, koorde })` met `slag(q, { midden, uitslag, vouw })`: vleugel van twee delen met vlieghuid en vingers, en een vleugelslag waarbij de tip achterloopt.
- `oog(r, { wit, iris, pupil, spleet, gloei })` kijkt langs +Z; `oogOp(f, bot, plek, r, blik)` hangt een oog aan een bot en laat het langs `blik` (modelruimte) kijken. `tand`, `pluk` (vachtpluk, stekel, oor), `hoorn(punten, stralen, mat)` (krom en taps), `stok(van, tot, r, mat)`, `langs(vorm, richting)` en `knots({ lengte, dik, punten })`.
- Een lijf dat buigt (slak, worm, vlam): botten achter elkaar met `slang(f, botten, { stralen, vorm })` eroverheen; in de pose draai je de botten. Zie de Slijkkruiper en het Dwaallicht.
- Zwevend: geen ik-ketens, het lijfbot op hoogte met een golf in de pose; het spel tekent de grondschaduw. Vliegend: zie Vijanden voor de hoogte van het anker.
- Wat aan de camerakant (x < 0) of ver naar voren op de grond staat komt lager in beeld dan het anker. Onder het anker is maar een achtste van de cel vrij: brede of lange wezens hebben daarom een grotere cel of een kleinere `zoom` nodig (render.js waarschuwt als een beeld de rand raakt).

## Valkuilen

- Dunne dingen verdwijnen op klein formaat. Maak wapens en pezen dikker dan in het echt.
- De camera kijkt van boven: zet ogen en vizier hoog op het hoofd en houd hoedranden klein, anders zie je geen gezicht.
- Wat aan de verre kant (L) zit valt achter het lijf weg, tenzij je het naar voren houdt.
- Een draaiing van de romp naar de verre kant (ry > 0) toont de rug. Houd klappen open naar de camera.
- Op `file://` maakt een getekende sprite het canvas "tainted": pixels teruglezen (`getImageData`) geeft dan een fout. Het spel doet dat nergens. Tests die het wel doen starten Chrome met `--allow-file-access-from-files`.

## Eigen troepen (soldaten en torenbemanning)

- `figuren/soldaten.js`: `soldaat-0` tot `soldaat-5` (zes trappen), `soldaat-paladijn-0/1`, `soldaat-berserker-0/1`, `soldaat-boer`. Animaties rust, loop, aanval, sterf. Het spel kiest het sheet in `soldaatSprite` (dijkwacht/kunst.js).
- `figuren/torenvolk.js`: drie volken. Elfen `toren-schutter-0/1/2/scherp/kruis`, tovenaars `toren-magier-0/1/2/storm/vries`, dwergen `toren-kanonnier-0/1/2/bombarde/vuurpot` en `toren-lader-1/2`. De kazerne (soldaten.js) blijft menselijk. Animaties rust en aanval (raakbeeld = het schot). Het spel kiest het sheet in `torenvolkSprite` (dijkwacht/torens.js).
- `lib/uitrusting-volken.js`: puntoren, elfenhaar, bladkroon, elfenboog; tovenaarshoed, langebaard, knoeststaf (bot `kristal`, regelaar `flits`), lantaarn, boek; dwergneus, rondeoren, vlechtbaard, ijzerkap, leerkap, stofbril; `leden` (armen en benen in eigen dikte) en `verzet` (zet een houding van het mensenlijf om naar een langer of korter lijf).
- `lib/uitrusting-troepen.js`: knots, bijl, strijdhamer, hooivork, rondschild, kruisboog, lontstok, fakkel, kanonskogel, openhelm, ketelhoed, muts, strohoed, puntmuts, klauwstaf, haardos, snor, kinbaard, hoorns, schort, hesje, rokje, naad en opRomp.
- Het kristal van de torenmagiër tekent het spel zelf (kleur en maat volgen het spoor magSchade) op de plek van het bot `kristal` boven de staf. Die plekken staan per beeld in `STAFTOP` in dijkwacht/torens.js. Veranderen de houdingen of de staf van de magiër, draai dan `node staftop.mjs` en plak de regel in torens.js.
- Zorg dat het laatste beeld van een aanval weer de rusthouding is (laatste sleutel op (beelden - 1) / beelden), dan springt de figuur niet bij de overgang naar rust.

## Bondgenoten

- `figuren/bondgenoten.js`: `bond-wolf/ever/beer/ijsgolem/storm/vuurgeest/reus` (loop, aanval, rust) en de vliegers `bond-draak`, `bond-valk` (loop, aanval). Beeld 0 en het laatste beeld van de aanval zijn de vechthouding. Lopers hebben `pas` in het manifest (veldpunten per loopcyclus).
- `lib/bond-delen.js`: steen, rots, rune, mos, planten, rugdoek, band, halsdoek, veervleugel, bliksem, vuurstoot, klapring, totem, vaandel, takkenkrans.
- `kruin` in de definitie is de gemeten hoogte van het rustbeeld; verander je een figuur in hoogte, bepaal hem dan opnieuw: hoog / (36 x cel / 128 x zoom x cos 32).

## Torens in 3D

- `figuren/torens3d.js`: `gebouw-<soort>-<stand>` met soort boog, magie, mortier, kazerne en stand 0, 1, 2 (niveau 1 tot 3), a, b (niveau 4), a5, b5 (niveau 5). Bouwstenen in `lib/gebouw.js` (muren van losse stenen, pannendaken, vloeren, leuningen, ramen, deuren, bomen, vaandels, klein goed).
- Maat: 1 eenheid = 20 veldpunten breed en 17 hoog, 70 beeldpunten per eenheid (`PPE`). Het anker is het midden van de voet; het spel zet dat 8 veldpunten onder `t.plek.y`.
- Lagen: `f.a(...)` hangt in de achterlaag, `f.v(...)` in de voorlaag (borstwering). Animaties `achter` en `voor` zijn elk een stilstaand beeld uit hetzelfde model. Zet in de voorlaag alleen wat echt voor de bemanning staat. De kazerne heeft alleen `achter`.
- `punten: true` met `f.punt(naam, [x, y, z])` zet ankerpunten als `punt` in het manifest (veldpunten vanaf het anker): `volk` (voeten van de bemanning), `vlag`, `vlam`, `rook`, `gloei`, `loop`. De posities van de bemanning staan ook met de hand in `TORENVOLK` in dijkwacht/torens.js: verschuif je een vloer, werk die tabel dan bij met de waarden `volk`.
- `deel-loop-<stand>`: de loop van de mortier, los (anker = draaipunt), zodat het spel hem kan laten terugslaan en zwenken. `deel-<soort>`: gekochte upgrades, een rij per onderdeel met drie rijkdomstrappen (beeld 0, 1, 2; stap 1, 3 en 5 van `trap()`); plekken in `DEELPLEK`. `deel-vlag-<kleur>`, `deel-vlam`, `deel-kristal`: kleine lussen.
- `HOOG` in torens3d.js is de ruimte in de cel per gebouw; verhoog die waarde als render.js meldt dat een beeld de rand raakt.
- Bekijken: `python3 /home/claude/test/3d-torens-vel.py uit.png 2.8 boog magie` (contactvel met bemanning) en `node /home/claude/test/3d-torens.js uit.png 2.5 0 3 boog-a5,magie-2` (in het spel).

## Bijzondere torens

- `figuren/bijzonder.js` (lijst) met per soort een bouwer in `lib/bijzonder-<soort>.js`: galjoen, molen, maan, vuurwerk, boom, draak, koning, smidse, elfenhal. Gedeelde hulp in `lib/bijzonder-delen.js`, soldaten in `lib/bijzonder-volk.js` (`bijz-elf`, `bijz-elf-2`, `bijz-matroos`).
- Per toren `bijz-<soort>-0` (kapot, alleen `rust`) en `-1`, `-2`, `-3` (`rust` lus van 8, `aanval` eens van 9 met raakbeeld 4). 52 beeldpunten per eenheid, dus schaal 0.3846. `punt.mond` = herkomst van het schot, `punt.licht`, `punt.rook` (smidse), `punt.volk` (elfenhal).
- Renderen: `flock /tmp/render.lock node render.js --mod=bijzonder --precies --vel <ids>` en daarna `node samen.js`. Snel losse beelden bekijken zonder sheet: `flock /tmp/render.lock node hulp/kijkbijz.js uit.png 2 3 bijz-galjoen-3:aanval:4 ...`.
- Een heel deel groter of kleiner maken: `f.groei(bot, maat)`. Rechtstreeks `scale` op een bot zetten werkt niet, want `zet()` zet elk bot terug op schaal 1.
- Tekens op steen: `sierteken()` (maanfasen, sterren, golfjes, vlam). Geen runen gebruiken.
