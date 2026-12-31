# Ontwerpgids voor de landschappen van Dijkwacht

Elke kaart van het spel is een plaat: een heel 3D-landschap (three.js, headless Chrome) dat we een keer renderen naar 2440 x 1480 beeldpunten. Het spel tekent er torens, vijanden en soldaten overheen. Jij bent landschapsontwerper: **iedere kaart moet een plek zijn waar je zou willen wonen of waar je van onder de indruk bent**. Niet een veld met wat bomen, maar een compositie met een verhaal.

## Wat mooi is (hier word je op beoordeeld)

1. **Compositie.** Een duidelijke blikvanger, een rustige speelzone, een rijke lijst eromheen. Groepeer: een bos heeft een rand, een kern en een open plek; niets is gelijkmatig uitgestrooid. Drie groottes door elkaar (groot, midden, klein).
2. **Hoogte.** Heuvels, terrassen, kliffen met een duidelijke lichte bovenkant en donkere wand. Hoogteverschil aan de randen en tussen de paden maakt het verschil tussen een kleed en een landschap.
3. **Licht en kleur.** Een eigen palet per thema met een warme en een koele kant, een accentkleur die spaarzaam terugkomt, lange zachte schaduwen, een plek waar het licht op valt. Verzadigd en helder, nooit grauw. De grond zelf heeft kleurverloop (zon en schaduw, droog en vochtig).
4. **Water** met een oever: kiezels, riet, lelies, schuim, stroomversnellingen, ondieptes.
5. **Verhaal en detail.** Tekenen van leven: een waslijn, een kampvuur, een omgevallen kar, een ladder tegen een boom, voetsporen, een vergeten zwaard. Iemand die inzoomt vindt overal iets.
6. **Afwisseling binnen het thema.** Elke kaart krijgt een eigen gezicht: gebruik `k.d.nr`, `k.d.zaad` en vooral `k.d.naam` om sfeer, bomenmix, seizoen, tijd van de dag, bloemkleur en reliëf te variëren (bijvoorbeeld een ochtendkaart met lage nevel, een kaart vol lavendel, een kaart in de schemering met lantaarns). Zes kaarten van een thema mogen niet op elkaar lijken.
7. **Leesbaarheid blijft heilig.** Pad en bouwplekken springen er altijd uit: lichter en rustiger dan de omgeving. Niets hoogs voor (ten zuiden van) een pad of bouwplek; `k.vrij()` en `k.strooi()` bewaken dat als je `hoog` eerlijk opgeeft. Vijanden en torens staan er straks bovenop, dus het pad zelf heeft geen grote voorwerpen.

Eigen ontwerp: geen gebouwen, figuren of plaatsen uit bestaande spellen, films of boeken. Geen tekst in beeld. Geen mensen of dieren (die leven in het spel zelf).

## Werken

```
cd /home/claude/render/landschap
node kaart.js --proef 911 912          # snelle proef naar proef/k911.png (1220 x 740, ongeveer 6 s per kaart)
node kaart.js --proef --groot --veld 911   # volle maat, alleen het speelveld (1920 x 1080), om details te beoordelen
node kaart.js --proef --open 912       # met alle latere ingangen open (grot, poort, bres, boot)
node kaart.js --proef --thema bos      # alle echte levels van het thema (zolang die er niet zijn: de proefkaarten)
```
Proefkaarten met alle zes blikvangers: gras 911 912, zee 921 922, bos 931 932, dorp 941 942, jungle 951 952, ijs 961 962, stad 971 972, vuur 981 982. De echte levels (1 tot 50) komen in `data/` zodra de levelontwerper klaar is.
**Kijk na elke stap naar het plaatje** (Read op de png) en wees streng. Er zijn maar 2 processorkernen voor alle ontwerpers samen: render een of twee kaarten tegelijk, geen hele reeksen tussendoor. Pagina's sluiten vanzelf.

Bestanden: `themas/<thema>.js` is van jou (mag importeren uit een eigen `themas/<thema>-delen.js`). `themas/gras.js` is het voorbeeld van de aanpak (basisversie, de ontwerper van gras bouwt hem uit). `kern.js`, `basis.js`, `hulp.js` en `lib/` zijn gedeeld: **niet wijzigen**; mist er iets, maak het in je eigen bestand of vervang het onderdeel in je thema. Een echte fout in de motor meld je in je eindverslag met de oplossing.

## Maat en camera

Plaatsen geef je in veldpunten: het speelveld is x 0 tot 960, y 0 tot 540 (y naar beneden). De plaat is groter: x -130 tot 1090, y -100 tot 640. Die rand ziet een iPhone links en rechts en een iPad boven en onder, dus ontwerp hem net zo mooi. De knoppen van het spel liggen linksonder (x < 330, y > 455), rechtsonder (x > 760, y > 455) en in een strook boven (y < 50): zet daar niets belangrijks, maar het blijft landschap.
Modellen bouw je in eenheden: **1 eenheid = 20 veldpunten**, voet op y = 0, voorkant naar +Z (naar de kijker). Camera 32 graden boven de horizon, orthografisch. Ter vergelijking: een soldaat is 1,2 eenheid hoog, een toren van de speler 4 tot 6, een boom 2 tot 4, een huis 3 tot 5. De straal `r` van een blikvanger is in veldpunten (r = 80 is 8 eenheden breed); schaal je model naar r (hij kan kleiner uitvallen dan gevraagd).

## Een thema

```js
export default {
  id: 'bos',
  steen: [donker, licht], rots: [donker, licht], mos: kleur, sneeuw: kleur, hout: kleur, muur: kleur, dak: kleur,   // kleuren voor de standaardonderdelen in basis.js
  licht: { zon, sterkte, richting: [x, y, z], zacht, vul, vulSterkte, rand, randSterkte, lucht, bodem, hemel, omgeving },
  nabewerking: { zon: [r, g, b, sterkte], mist: [r, g, b, sterkte], verzadiging, contrast, tint, lijn, ao, aoKleur },
  water: { ondiep, kleur, donker, schuim, schuimSterkte, helder, diep (hoe diep de bedding), peil, gloei: true voor lava, schilder(g, k) },
  hoogte(x, y, k) { return veldpunten },          // reliëf; wordt vanzelf vlak bij pad, bouwplek en blikvanger
  grond(x, y, k, uit) { uit[0..2] = sRGB 0..255 },  // kleur per punt: gras, pad, oever, rotswand
  schilder(g, k) {},                                // optioneel: met canvas 2D verder schilderen op de grond, in veldpunten
  bouw(k) {},                                       // de aankleding
  blikvangers: { molen(k, x, y, r) {}, ... },       // alle zes van je thema
  plekken(k) {}, brug(k, b) {}, uitgang(k, u) {}, opening(k, o, open, i) {}, padrand(k) {}   // optioneel: vervangt het standaardonderdeel uit basis.js
};
```
Per kaart afwijken: geef het thema een functie `sfeer(d)` (d = de kaartgegevens met nr, naam, zaad) die een object teruggeeft dat over het thema heen gaat, bijvoorbeeld `{ licht: {...}, nabewerking: {...}, water: {...}, seizoen: 'herfst' }`; in de andere functies lees je die waarden via `k.thema`.

Hulp van `k`: `k.r()` toeval, `k.ruis(x, y)` en `k.ruis.fbm(x, y, lagen)`, `k.pad(x, y)` (0 = midden pad, 22 = rand), `k.padDicht`, `k.plek`, `k.nat` (negatief = water), `k.hoogte`, `k.vrij(x, y, straal, hoog, opties)`, `k.bezetten`, `k.zet(model, x, y, { schaal, draai, dy })`, `k.strooi({ maak, n, straal, hoog, schaal, waar, vrij, ... })`, `k.instanties(modellen, lijst)`, `k.punt(x, y, dy)` (Vector3), `k.licht(x, y, hoog, kleur, maat, sterkte, echt)`, `k.bruggen()`, `k.paden`, `k.plekken`, `k.water`, `k.blikvangers`, `k.openingen`, `k.d` (alle gegevens). Lees `kern.js` voor de details.
Bouwstenen: `hulp.js` (`bladwolk`, `loofboom`, `den`, `stamvorm`, `kei`, `graspol`, `bloempol`, `varianten`, `samen`), `../lib/gebouw.js` (muren van losse stenen, kegeldak, zadeldak, dakvlak, ramen, deuren, tonnen, kisten, banieren, lampen, `loof`, `bladrank`, `stam`), `../lib/figuur.js` (`doos`, `bol`, `cilinder`, `kegel`, `draai`, `pers`, `buis`, `groep`, `stof`, `leer`, `metaal`, `glans`, `lichtgevend`, `gloed`).

Let op:
- Alles wat je vaak neerzet eerst door `samen()` (dat doet `varianten` al). Anders wordt het traag.
- Dubbelzijdig blad met eigen normalen: gebruik `kleurmat(ruw, { dubbel: true })` uit hulp.js, anders wordt de helft zwart.
- `hoog` bij `strooi` is de hoogte op het scherm in veldpunten bij schaal 1 (ongeveer modelhoogte x 17).
- Een blikvanger mag de grond eronder zelf vormen (eigen rots, plein, akker, vijver als mesh vlak boven y = 0). Hij bepaalt ook wat er direct omheen staat; `k.bezetten` houdt strooigoed weg.
- Geen `Math.random()`: gebruik `k.r()` of `rng(zaad)`, zodat een kaart en zijn openingslap precies gelijk zijn.
- Houd een kaart onder ongeveer 6 miljoen driehoeken en 15 seconden.

## Afwerking (afwerking.js, geldt vanzelf voor elke kaart)
HDR hemel als omgevingslicht, vlakke spiegeling in water en ijs, licht door blad heen, zonnebundels langs echte schaduwen, omgevingsschaduw in twee maten, filmische kleur met koele schaduwen en warme lichten.
Per thema of sfeer bij te stellen met `fijn: { spiegel, doorschijn, bundel, film, ver }` (0 tot 1.5, standaard 1). Wit wast niet meer uit, dus laat mist, zon en stralen eerder iets zachter dan harder.
