'use strict';
/* Dijkwacht: vaste gegevens en savegame. Alle maten in logische pixels (960 x 540). */
const W = 960, H = 540;
const INKT = '#1b2440', ROOM = '#f4ecd8', DELFTS = '#1f3f7a', ORANJE = '#ef8a17', LIJN = '#2b1d14';
const SPELER = ['#2f6fd6', '#ef8a17'];
const $ = id => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const klem = (v, a, b) => Math.max(a, Math.min(b, v));
function zaadRng(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Vijanden. kost = gewicht in het wavebudget, gat = seconden tussen twee van dezelfde soort. */
const VIJ = {
  k:   { naam: 'Slijkkruiper',  hp: 22,   sp: 36, goud: 3,   kost: 6,   gat: 0.9,  schade: [1, 4],   levens: 1, r: 10, tip: 'Zwak, maar ze komen met velen.' },
  r:   { naam: 'Moerasrat',     hp: 30,   sp: 62, goud: 5,   kost: 9,   gat: 0.55, schade: [1, 3],   levens: 1, r: 8,  tip: 'Snel. Houd ze tegen met soldaten.' },
  v:   { naam: 'Veenknecht',    hp: 85,   sp: 28, goud: 10,   kost: 18,  gat: 1.4,  schade: [4, 8],   levens: 1, pantser: 0.2, r: 12, tip: 'Taai en licht gepantserd.' },
  kev: { naam: 'Schildkever',   hp: 170,  sp: 25, goud: 23,  kost: 38,  gat: 2.1,  schade: [6, 10],  levens: 2, pantser: 0.65, r: 13, tip: 'Zwaar pantser. Magie en mortieren helpen.' },
  dw:  { naam: 'Dwaallicht',    hp: 75,   sp: 46, goud: 12,  kost: 22,  gat: 1.1,  schade: [2, 6],   levens: 1, magie: 0.7, r: 9, tip: 'Bestand tegen magie. Gebruik pijlen.' },
  vl:  { naam: 'Rietvleermuis', hp: 60,   sp: 50, goud: 14,  kost: 26,  gat: 1.2,  schade: [0, 0],   levens: 1, vlieg: true, r: 10, tip: 'Vliegt over soldaten heen. Alleen bogen en magiërs raken hem.' },
  sj:  { naam: 'Veensjamaan',   hp: 110,  sp: 27, goud: 22,  kost: 36,  gat: 3.2,  schade: [3, 6],   levens: 1, magie: 0.4, heelt: true, r: 11, tip: 'Geneest vijanden om zich heen. Schakel hem eerst uit.' },
  tr:  { naam: 'Moerastrol',    hp: 820,  sp: 19, goud: 95,  kost: 150, gat: 6,    schade: [20, 40], levens: 3, pantser: 0.1, r: 18, tip: 'Enorm sterk. Bundel je vuur.' },
  wo:  { naam: 'IJswolf',       hp: 62,   sp: 80, goud: 8,   kost: 15,  gat: 0.7,  schade: [3, 6],   levens: 1, koud: true, r: 12, hoog: 34, tip: 'Razendsnel en niet te vertragen.' },
  sp:  { naam: 'Grotspin',      hp: 130,  sp: 40, goud: 20,  kost: 34,  gat: 1.8,  schade: [5, 9],   levens: 1, kroost: { t: 'spk', n: 3 }, r: 12, hoog: 32, tip: 'Barst open in drie spinnetjes als ze sneuvelt.' },
  spk: { naam: 'Spinnetje',     hp: 16,   sp: 66, goud: 2,   kost: 3,   gat: 0.4,  schade: [1, 2],   levens: 1, r: 6, hoog: 18, tip: 'Klein, snel en met velen.' },
  ru:  { naam: 'Zwijnruiter',   hp: 150,  sp: 66, goud: 19,  kost: 32,  gat: 1.6,  schade: [7, 12],  levens: 2, pantser: 0.2, r: 14, hoog: 54, tip: 'Snelle ruiter. Zet soldaten vooraan.' },
  gh:  { naam: 'Dwaalspook',    hp: 95,   sp: 36, goud: 17,  kost: 28,  gat: 1.6,  schade: [0, 0],   levens: 1, pantser: 0.9, ijl: true, r: 11, hoog: 44, tip: 'Glipt langs soldaten en lacht om pijlen. Alleen magie raakt hem goed.' },
  sk:  { naam: 'Grafwachter',   hp: 140,  sp: 30, goud: 18,  kost: 30,  gat: 1.7,  schade: [6, 11],  levens: 1, pantser: 0.45, herrijs: true, r: 11, hoog: 48, tip: 'Staat een keer weer op. Versla hem twee keer.' },
  ak:  { naam: 'Askrijger',     hp: 230,  sp: 30, goud: 38,  kost: 60,  gat: 2.6,  schade: [12, 20], levens: 2, pantser: 0.4, magie: 0.4, vuurvast: true, r: 15, hoog: 60, tip: 'Gloeiend harnas: brand deert hem niet.' },
  b0:  { naam: 'Krabbenkoning', hp: 4500, sp: 15, goud: 300, kost: 900, gat: 1, schade: [30, 50], levens: 6, pantser: 0.55, r: 26, hoog: 62, baas: true, tip: 'Een pantser als een schild. Gebruik magie.' },
  b1:  { naam: 'Reuzenram',     hp: 4500, sp: 24, goud: 300, kost: 900, gat: 1, schade: [30, 50], levens: 6, pantser: 0.15, r: 26, hoog: 66, baas: true, tip: 'Hij stormt door. Houd hem op met soldaten.' },
  b2:  { naam: 'Zwammenvorst',  hp: 4500, sp: 14, goud: 300, kost: 900, gat: 1, schade: [30, 50], levens: 6, magie: 0.3, roept: { t: 'k', n: 3, elke: 7 }, r: 24, hoog: 78, baas: true, tip: 'Strooit slijkkruipers uit zijn hoed.' },
  b3:  { naam: 'IJsreus',       hp: 5200, sp: 13, goud: 320, kost: 900, gat: 1, schade: [40, 60], levens: 6, pantser: 0.3, koud: true, roept: { t: 'wo', n: 2, elke: 9 }, r: 24, hoog: 84, baas: true, tip: 'Roept ijswolven en is niet te vertragen.' },
  b4:  { naam: 'Spinnenmoeder', hp: 4500, sp: 16, goud: 300, kost: 900, gat: 1, schade: [30, 50], levens: 6, roept: { t: 'spk', n: 4, elke: 6 }, kroost: { t: 'sp', n: 2 }, r: 26, hoog: 70, baas: true, tip: 'Blijft spinnetjes leggen. Mortieren ruimen ze op.' },
  b5:  { naam: 'Zwijnenhoofdman', hp: 4500, sp: 26, goud: 320, kost: 900, gat: 1, schade: [35, 55], levens: 6, pantser: 0.3, r: 26, hoog: 100, baas: true, tip: 'De snelste veldheer. Bouw diep in het pad.' },
  b6:  { naam: 'Moerasheks',    hp: 4200, sp: 14, goud: 320, kost: 900, gat: 1, schade: [20, 40], levens: 6, magie: 0.6, heelt: true, roept: { t: 'gh', n: 1, elke: 8 }, r: 22, hoog: 80, baas: true, tip: 'Geneest haar leger en roept spoken. Pijlen en mortieren!' },
  b7:  { naam: 'Grafkoning',    hp: 4500, sp: 14, goud: 340, kost: 900, gat: 1, schade: [35, 55], levens: 6, pantser: 0.45, herrijs: true, roept: { t: 'sk', n: 1, elke: 8 }, r: 22, hoog: 96, baas: true, tip: 'Staat weer op en wekt grafwachters.' },
  ko:  { naam: 'Schaduwvorst', hoog: 90,    hp: 4500, sp: 13, goud: 600, kost: 900, gat: 1,    schade: [40, 70], levens: 20, pantser: 0.3, magie: 0.3, r: 24, baas: true, tip: 'Een veldheer van de schaduw. Alles op hem!' }
};

/* Torens: drie bouwniveaus per potje (met goud), los van de permanente upgrades (met kronen). */
const TORENS = {
  boog:    { naam: 'Elfentoren',   kost: [70, 110, 160],  bereik: [140, 155, 172], schade: [[4, 6], [7, 11], [10, 16]],   tempo: [0.8, 0.6, 0.5], soort: 'fys' },
  magie:   { naam: 'Tovenaarstoren', kost: [100, 160, 240], bereik: [130, 142, 155], schade: [[9, 17], [23, 43], [40, 74]], tempo: [1.5, 1.5, 1.5], soort: 'mag' },
  mortier: { naam: 'Dwergenmortier',    kost: [125, 220, 320], bereik: [150, 160, 172], schade: [[8, 15], [20, 40], [30, 60]], tempo: [3, 3, 3], straal: [48, 52, 58], soort: 'exp' },
  kazerne: { naam: 'Kazerne',      kost: [70, 110, 160],  bereik: [120, 120, 120], hp: [50, 100, 150], schade: [[1, 3], [3, 4], [6, 10]], pantser: [0, 0.15, 0.3], soort: 'fys' }
};
/* Vierde bouwniveau: per toren een keuze uit twee specialisaties. */
const SPEC = {
  boog:    { kost: 230, a: { naam: 'Elfenjagers', wat: 'Ver bereik, zware treffers' }, b: { naam: 'Kruisboogwacht', wat: 'Razendsnel vuur' } },
  magie:   { kost: 300, a: { naam: 'Stormtoren', wat: 'Bliksem springt over' }, b: { naam: 'Vriestoren', wat: 'Bevriest een groep' } },
  mortier: { kost: 320, a: { naam: 'Bombarde', wat: 'Enorme klap' }, b: { naam: 'Vuurpot', wat: 'Snel en brandend' } },
  kazerne: { kost: 230, a: { naam: 'Paladijnen', wat: 'Taai en zelfhelend' }, b: { naam: 'Berserkers', wat: 'Snelle, harde klappen' } }
};
/* Niveau V: de eindvorm van een pad. Te koop zodra alle drie de krachten van dat pad minstens rang I hebben. De werking staat in torenStat (spel.js) en krachten.js. */
const TOP = {
  boog:    { a: { naam: 'Koningsjagers', wat: 'Drie meesterjagers; elke pijl gaat door naar een tweede vijand', kost: 420 }, b: { naam: 'Pijlenwaaier', wat: 'Schiet op drie vijanden tegelijk', kost: 420 } },
  magie:   { a: { naam: 'Oog van de storm', wat: 'Bliksem springt over naar zes vijanden en slaat harder in', kost: 500 }, b: { naam: 'Eeuwige winter', wat: 'Alles binnen bereik loopt voortdurend traag en krijgt vorstschade', kost: 500 } },
  mortier: { a: { naam: 'Donderbus', wat: 'Reusachtige klap die vijanden verdooft', kost: 540 }, b: { naam: 'Hart van de vulkaan', wat: 'Vuurt drie gloeiende bommen per keer', kost: 540 } },
  kazerne: { a: { naam: 'Orde van het licht', wat: 'Een extra paladijn, en iedereen is veel taaier', kost: 420 }, b: { naam: 'Stormloop', wat: 'Een extra berserker, en elke klap raakt de hele groep', kost: 420 } }
};
/* Krachten: op niveau IV kies je een van twee paden; elk pad heeft drie krachten van drie rangen, te koop met goud tijdens een potje. De werking staat in krachten.js. */
const KRACHTEN = {
  boog: {
    a: [{ id: 'valk', naam: 'Jachtvalk', wat: 'Een valk duikt op vijanden, ook op vliegers', kost: [120, 110, 110] }, { id: 'hartschot', naam: 'Hartschot', wat: 'Elke 9 s een schot dwars door elk pantser', kost: [140, 120, 120] }, { id: 'wortels', naam: 'Grijpwortels', wat: 'Wortels schieten op en houden vijanden vast', kost: [120, 100, 100] }],
    b: [{ id: 'salvo', naam: 'Pijlenstorm', wat: 'Elke 9 s een regen van pijlen op de groep', kost: [130, 120, 120] }, { id: 'ever', naam: 'Everzwijn', wat: 'De elfen roepen een everzwijn dat het pad op stormt', kost: [140, 130, 130] }, { id: 'net', naam: 'Vangnet', wat: 'Een net houdt een groepje vijanden vast', kost: [110, 90, 90] }] },
  magie: {
    a: [{ id: 'stormgeest', naam: 'Stormgeest', wat: 'Roept een geest op die met bliksem vecht', kost: [170, 150, 150] }, { id: 'onweer', naam: 'Onweer', wat: 'Bliksem slaat in op de sterkste vijanden', kost: [160, 140, 140] }, { id: 'wervel', naam: 'Wervelwind', wat: 'Blaast vijanden een eind terug', kost: [150, 120, 120] }],
    b: [{ id: 'golem', naam: 'IJsgolem', wat: 'Een golem van ijs verspert de weg', kost: [170, 150, 150] }, { id: 'pegels', naam: 'Pegelregen', wat: 'Scherpe ijspegels vallen op het pad', kost: [150, 130, 130] }, { id: 'vorst', naam: 'Vorstgolf', wat: 'Alles in de buurt staat stil', kost: [160, 130, 130] }] },
  mortier: {
    a: [{ id: 'raket', naam: 'Raketten', wat: 'De dwergen vuren raketten af die hun doel zelf zoeken', kost: [160, 150, 150] }, { id: 'tros', naam: 'Trosbom', wat: 'Elke bom valt uiteen in kleine bommen', kost: [150, 140, 140] }, { id: 'vaatjes', naam: 'Kruitvaatjes', wat: 'De dwergen leggen vaatjes kruit op het pad', kost: [130, 110, 110] }],
    b: [{ id: 'draak', naam: 'Vuurdraak', wat: 'Uit de smidse vliegt een jonge draak die vuur spuwt', kost: [220, 170, 170] }, { id: 'vuurgeest', naam: 'Vuurgeesten', wat: 'Vuurwezentjes rennen op vijanden af en ontploffen', kost: [140, 130, 130] }, { id: 'lava', naam: 'Lavaplas', wat: 'Elke inslag laat gloeiende lava achter', kost: [150, 130, 130] }] },
  kazerne: {
    a: [{ id: 'beer', naam: 'Strijdbeer', wat: 'Een gepantserde beer vecht mee', kost: [160, 140, 140] }, { id: 'reus', naam: 'Steenreus', wat: 'Een oude reus van steen verspert de weg', kost: [210, 170, 170] }, { id: 'licht', naam: 'Helend licht', wat: 'Geneest alle troepen en brandt vijanden', kost: [120, 100, 100] }],
    b: [{ id: 'wolven', naam: 'Wolvenroedel', wat: 'Twee wolven jagen mee', kost: [140, 130, 130] }, { id: 'bijl', naam: 'Werpbijlen', wat: 'Berserkers gooien bijlen, ook naar vliegers', kost: [110, 100, 100] }, { id: 'kreet', naam: 'Strijdkreet', wat: 'Alle torens en troepen dichtbij vechten even sneller', kost: [130, 110, 110] }] }
};
/* Bondgenoten die opgeroepen kunnen worden. zoek = hoe ver ze een vijand zien, sp = loopsnelheid, slag = seconden tussen klappen. */
const BOND = {
  wolf:      { naam: 'Strijdwolf',  hp: 70,  schade: [5, 9],   slag: .7,  sp: 120, zoek: 75, pantser: 0,   maat: 9 },
  ever:      { naam: 'Everzwijn',   hp: 130, schade: [8, 13],  slag: .9,  sp: 95,  zoek: 70, pantser: .15, maat: 10 },
  beer:      { naam: 'Strijdbeer',  hp: 280, schade: [18, 28], slag: 1.1, sp: 78,  zoek: 70, pantser: .25, maat: 14, versuft: .15 },
  golem:     { naam: 'IJsgolem',    hp: 420, schade: [16, 26], slag: 1.3, sp: 60,  zoek: 70, pantser: .4,  maat: 15, koud: 2, beeld: 'ijsgolem' },
  storm:     { naam: 'Stormgeest',  hp: 180, schade: [22, 36], slag: 1.2, sp: 90,  zoek: 85, pantser: .5,  maat: 11, mag: true, keten: 2 },
  vuurgeest: { naam: 'Vuurgeest',   hp: 30,  schade: [40, 60], slag: 1,   sp: 135, zoek: 150, pantser: 0,  maat: 7, klap: 44 },
  reus:      { naam: 'Steenreus',   hp: 900, schade: [35, 55], slag: 1.6, sp: 46,  zoek: 72, pantser: .45, maat: 19, rond: 52 }
};
const TORENVOLGORDE = ['boog', 'kazerne', 'magie', 'mortier'];

/* Permanente upgrades: vier sporen van 25 stappen per torentype = 100 per type. */
const STAPPEN = 25;
const SPOREN = {
  boog: [
    { id: 'boogSchade', naam: 'Scherpere pijlen', wie: 'toren', per: 3, eenh: '% schade' },
    { id: 'boogBereik', naam: 'Hogere uitkijk', wie: 'toren', per: 1.2, eenh: '% bereik' },
    { id: 'boogTempo', naam: 'Vlugge vingers', wie: 'elf', per: 1.8, eenh: '% schietsnelheid' },
    { id: 'boogCrit', naam: 'Voltreffer', wie: 'elf', per: 1.4, eenh: '% kans op dubbele schade' }
  ],
  magie: [
    { id: 'magSchade', naam: 'Sterkere bezwering', wie: 'toren', per: 3, eenh: '% schade' },
    { id: 'magBereik', naam: 'Kristallen spits', wie: 'toren', per: 1.2, eenh: '% bereik' },
    { id: 'magTempo', naam: 'Vloeiende gebaren', wie: 'tovenaar', per: 1.8, eenh: '% tempo' },
    { id: 'magVloek', naam: 'Vertragende vloek', wie: 'tovenaar', per: 0.08, eenh: ' s vertraging per treffer' }
  ],
  mortier: [
    { id: 'morSchade', naam: 'Zwaarder kruit', wie: 'toren', per: 3, eenh: '% schade' },
    { id: 'morStraal', naam: 'Bredere klap', wie: 'toren', per: 1.4, eenh: '% ontploffingsstraal' },
    { id: 'morTempo', naam: 'Geoliede lader', wie: 'dwerg', per: 1.8, eenh: '% herlaadtempo' },
    { id: 'morBrand', naam: 'Brandend kruit', wie: 'dwerg', per: 0.9, eenh: ' brandschade per seconde' }
  ],
  kazerne: [
    { id: 'kazOproep', naam: 'Snelle oproep', wie: 'toren', per: 2, eenh: '% kortere terugkeertijd' },
    { id: 'kazHarnas', naam: 'Stevig harnas', wie: 'toren', per: 1.2, eenh: '% extra pantser' },
    { id: 'kazHp', naam: 'Taaie soldaten', wie: 'soldaat', per: 4, eenh: '% levenspunten' },
    { id: 'kazSchade', naam: 'Zwaardkunst', wie: 'soldaat', per: 4, eenh: '% schade' }
  ]
};
/* Mijlpalen: op stap 5, 15 en 25 van een spoor krijgt de toren er een nieuwe eigenschap bij. mijl(id, n) = is mijlpaal n (0, 1, 2) gehaald? */
const MIJLSTAP = [5, 15, 25];
const MIJLPALEN = {
  boogSchade: [['Pantserpunt', 'Pijlen negeren een kwart van het pantser'], ['Dubbelschot', 'Elk vierde schot raakt ook een tweede vijand'], ['Zilveren punten', 'De helft meer schade tegen veldheren']],
  boogBereik: [['Adelaarsoog', 'Een kwart meer schade tegen vliegers'], ['Eerste salvo', 'Een derde meer schade tegen ongedeerde vijanden'], ['Afketser', 'Pijlen springen door naar een tweede vijand']],
  boogTempo: [['Licht hout', 'Elfentorens kosten 15% minder'], ['Jachtroes', 'Na een voltooide jacht even dubbel zo snel'], ['Oude elfen', 'Elfentorens beginnen op niveau II']],
  boogCrit: [['Gifpunt', 'Voltreffers vergiftigen'], ['Knieschot', 'Voltreffers vertragen'], ['Genadeschot', 'Bijna verslagen vijanden vallen meteen']],
  magSchade: [['Runenbreuk', 'Negeert een kwart van de magieweerstand'], ['Naschok', 'De klap raakt ook wie ernaast loopt'], ['Ontrafeling', 'Kleine kans om een vijand in een keer op te lossen']],
  magBereik: [['Spokenlicht', 'Een derde meer schade tegen spoken'], ['Tweelingbol', 'Elke derde keer vliegt er een tweede bol'], ['Boogontlading', 'Bollen springen over naar een tweede vijand']],
  magTempo: [['Oude boeken', 'Tovenaarstorens kosten 15% minder'], ['Manavloed', 'Na een overwinning meteen weer klaar'], ['Aartstovenaars', 'Tovenaarstorens beginnen op niveau II']],
  magVloek: [['Zwakte', 'Vervloekte vijanden krijgen 12% meer schade'], ['Verstening', 'Kans om een vijand even te verstenen'], ['Verbanning', 'Kans om een vijand terug te sturen']],
  morSchade: [['Schrapnel', 'Ook aan de rand volle schade'], ['Zware granaat', 'Elke vierde bom doet dubbele schade'], ['Vestingbreker', 'Bommen negeren het meeste pantser']],
  morStraal: [['Modderregen', 'Inslagen vertragen'], ['Schokgolf', 'Kans om te verlammen'], ['Scherven', 'Elke bom valt uiteen in drie kleintjes']],
  morTempo: [['Smeedwerk', 'Mortieren kosten 15% minder'], ['Dubbele lading', 'Kans om meteen nog eens te vuren'], ['Meesterdwergen', 'Mortieren beginnen op niveau II']],
  morBrand: [['Lang vuur', 'Brand duurt twee seconden langer'], ['Smeulplek', 'Elke inslag laat een smeulende plek achter'], ['Kettingbrand', 'Brandende vijanden ontploffen als ze vallen']],
  kazOproep: [['Vrijwilligers', 'Kazernes kosten 15% minder'], ['Vierde man', 'Elke kazerne krijgt een vierde soldaat'], ['Oude garde', 'Kazernes beginnen op niveau II']],
  kazHarnas: [['Schildmuur', 'Kans om een klap helemaal te blokken'], ['Stekelharnas', 'Aanvallers krijgen een deel van hun klap terug'], ['Onverzettelijk', 'Overleeft de eerste dodelijke klap']],
  kazHp: [['Tweede adem', 'Soldaten genezen ook tijdens het vechten'], ['Weer overeind', 'Kans om na een val meteen op te staan'], ['Kazernewolf', 'Bij elke kazerne vecht een wolf mee']],
  kazSchade: [['Speerworp', 'Soldaten gooien speren, ook naar vliegers'], ['Rondslag', 'Klappen raken ook wie ernaast staat'], ['Doorstoot', 'Dubbele schade tegen gewonde vijanden']]
};
const mijl = (id, n) => (S.up[id] | 0) >= MIJLSTAP[n];
const ALGEMEEN = [
  { id: 'algGoud', naam: 'Gevulde schatkist', per: 15, eenh: ' extra startgoud', max: 10 },
  { id: 'algBuit', naam: 'Rijke buit', per: 2, eenh: '% meer goud per vijand', max: 10 },
  { id: 'algLevens', naam: 'Hogere dijk', per: 1, eenh: ' extra levens', max: 10 },
  { id: 'algKroon', naam: 'Goede naam', per: 4, eenh: '% meer kronen', max: 10 }
];
/* Moeilijkheid van de veldtocht: levenspunten van vijanden, startgoud en kronen. De snelle ronde is altijd gelijk, zodat records eerlijk blijven. */
const GRADEN = [
  { naam: 'Rustig', wat: 'Vijanden zijn zwakker, je krijgt iets minder kronen', hp: .68, goud: 1.25, kr: .85 },
  { naam: 'Normaal', wat: 'Zoals het bedoeld is', hp: 1, goud: 1, kr: 1 },
  { naam: 'Zwaar', wat: 'Taaie vijanden, minder goud, veel meer kronen', hp: 1.3, goud: .9, kr: 1.5, hpPer: .035, hpMax: 1.75 }
];
/* Heldupgrades: vier sporen van vijf rangen per held, te koop met sterren (sterren.js). In de savegame staan ze in S.st onder 'held-<held>-<spoor>'. */
const HELDSTAPPEN = 5;
const HELDSPOREN = [
  { id: 'hp', naam: 'Taai gestel', per: 10, eenh: '% levenspunten' },
  { id: 'schade', naam: 'Harde hand', per: 10, eenh: '% schade' },
  { id: 'kracht', naam: 'Vlotte kracht', per: 6, eenh: '% kortere afteltijd van de kracht' },
  { id: 'terug', naam: 'Snel herstel', per: 8, eenh: '% sneller weer op de been' }
];
const kostHeldOud = l => 25 + 15 * l + 3 * l * l;      // wat een heldstap vroeger in kronen kostte, voor de teruggave in schoonSave
const heldSpoorId = (held, spoor) => 'held-' + held + '-' + spoor;
/* Spreuken: boeren roepen kan altijd; de tweede spreuk kies je zelf. eis = level dat je eerst moet winnen (-1 = meteen). */
const SPREUKEN = {
  vuur: { naam: 'Vuurregen', wat: 'Vier vuurbollen op een plek naar keuze', cd: 60, eis: -1 },
  vloed: { naam: 'Springvloed', wat: 'Een vloedgolf spoelt vijanden een eind terug en vertraagt ze', cd: 45, eis: 2 },
  reus: { naam: 'Steenreus', wat: 'Een steenreus staat op en verspert 25 s de weg', cd: 70, eis: 4 },
  tijd: { naam: 'Stilstand', wat: 'De tijd staat 4 s stil voor alle vijanden', cd: 75, eis: 8 }
};
const SPREUKVOLGORDE = ['vuur', 'vloed', 'reus', 'tijd'];
const kostSpoor = l => Math.round(10 + 3 * l + 0.55 * l * l);
const kostAlg = l => 30 + 22 * l + 4 * l * l;
function alleSporen() {
  const uit = [];
  for (const t of TORENVOLGORDE) for (const s of SPOREN[t]) uit.push(Object.assign({ max: STAPPEN, kost: kostSpoor }, s));
  for (const s of ALGEMEEN) uit.push(Object.assign({ kost: kostAlg }, s));
  return uit;
}

/* Levels. types: [soort, eerste wave]. budget per wave = b0 + b1*n (+ b2*n*n). */
const AANTAL_LEVELS = 50;
const OUDELEVELS = [
  { naam: 'Havenbaai', zaad: 11, palet: 'weide', wereld: { zee: true, kanon: true, schapen: 4, molen: true, vis: true }, goud: 270, plekken: 8, waves: 7, b0: 28, b1: 18, hp: 1, kronen: 60,
    types: [['k', 1], ['v', 3], ['r', 5]],
    paden: [[[-30, 170], [150, 170], [290, 230], [300, 350], [430, 420], [600, 400], [660, 290], [640, 180], [780, 140], [990, 190]]] },
  { naam: 'Zwammenwoud', zaad: 23, palet: 'woud', wereld: { rivier: [[600, -20], [590, 140], [625, 300], [600, 440], [620, 560]], trol: true, kikker: true, vis: true, boten: 'rivier' }, goud: 300, plekken: 9, waves: 9, b0: 38, b1: 22, hp: 1, kronen: 90,
    types: [['k', 1], ['v', 1], ['r', 2], ['kev', 4], ['sj', 7]],
    paden: [[[-30, 400], [130, 400], [220, 300], [160, 180], [300, 130], [450, 180], [470, 320], [380, 430], [560, 470], [720, 400], [740, 250], [860, 200], [990, 260]]] },
  { naam: 'Oudburg', zaad: 37, palet: 'herfst', wereld: { ruines: 6, trol: true, kanon: true }, goud: 340, plekken: 10, waves: 10, b0: 45, b1: 25, hp: 1.1, kronen: 130,
    types: [['k', 1], ['v', 1], ['r', 1], ['vl', 3], ['dw', 5], ['kev', 6]],
    paden: [
      [[-30, 150], [180, 150], [330, 220], [470, 290], [620, 290], [760, 220], [860, 300], [990, 300]],
      [[-30, 440], [170, 440], [320, 380], [470, 290], [620, 290], [760, 220], [860, 300], [990, 300]]] },
  { naam: 'Dwaalmoeras', zaad: 41, palet: 'moeras', wereld: { poelen: 5, kikker: true, trol: true, vis: true }, goud: 380, plekken: 10, waves: 11, b0: 55, b1: 28, hp: 1.2, kronen: 180,
    types: [['v', 1], ['r', 1], ['kev', 2], ['vl', 3], ['sj', 4], ['dw', 5], ['tr', 8]],
    paden: [[[990, 130], [800, 130], [700, 220], [800, 320], [700, 420], [520, 420], [430, 300], [520, 180], [380, 120], [230, 180], [250, 330], [150, 430], [-30, 430]]] },
  { naam: 'Vuurberg', zaad: 59, palet: 'as', wereld: { rivier: [[575, -20], [560, 150], [585, 280], [560, 420], [590, 560]], vulkaan: [770, 172], kanon: true, vis: true }, goud: 420, plekken: 11, waves: 12, b0: 70, b1: 32, hp: 1.3, kronen: 260, baas: true,
    types: [['v', 1], ['kev', 1], ['r', 1], ['dw', 2], ['vl', 3], ['sj', 4], ['tr', 6]],
    paden: [
      [[-30, 130], [200, 130], [330, 200], [330, 330], [470, 400], [640, 380], [740, 270], [880, 270], [990, 270]],
      [[-30, 470], [150, 470], [300, 440], [470, 400], [640, 380], [740, 270], [880, 270], [990, 270]]] }
];
const EINDELOOS = { naam: 'Koningsbrug', zaad: 77, palet: 'avond', wereld: { rivier: [[655, -20], [640, 150], [660, 300], [635, 430], [650, 560]], boten: 'rivier', trol: true, kanon: true, schapen: 3, kikker: true, vis: true }, goud: 400, plekken: 12, b0: 26, b1: 12, b2: 1, eindeloos: true,
  types: [['k', 1], ['r', 2], ['v', 3], ['kev', 5], ['vl', 6], ['dw', 7], ['sj', 9], ['tr', 11], ['wo', 13], ['sp', 15], ['ru', 17], ['sk', 20], ['ak', 23]],
  paden: [
    [[-30, 140], [170, 140], [300, 210], [440, 200], [560, 280], [700, 330], [820, 260], [990, 260]],
    [[-30, 440], [170, 440], [300, 380], [430, 400], [560, 280], [700, 330], [820, 260], [990, 260]]] };

/* Geheimen: verstopt in de wereld, elk een keer 15 kronen waard. */
const EIEREN = [
  { id: 'trol', naam: 'de slapende trol' }, { id: 'kanon', naam: 'het fortkanon' }, { id: 'boot', naam: 'de vracht van de schipper' },
  { id: 'schaap', naam: 'het gouden schaap' }, { id: 'kikker', naam: 'de kikkerprins' }, { id: 'vis', naam: 'de springende vis' },
  { id: 'kraai', naam: 'de kraaien van Oudburg' }, { id: 'vulkaan', naam: 'de wakkere vulkaan' }, { id: 'molen', naam: 'de dolle molen' },
  { id: 'kabR0', naam: 'de kabouter van de Groene Heuvels' }, { id: 'kabR1', naam: 'de kabouter van de Zilverkust' }, { id: 'kabR2', naam: 'de kabouter van het Oude Woud' }, { id: 'kabR3', naam: 'de kabouter van de Zeven Dorpen' },
  { id: 'kabR4', naam: 'de kabouter van de Smaragdwildernis' }, { id: 'kabR5', naam: 'de kabouter van de IJspieken' }, { id: 'kabR6', naam: 'de kabouter van Oudburg' }, { id: 'kabR7', naam: 'de kabouter van het Asland' }, { id: 'kabE', naam: 'de kabouter van de Koningsbrug' }
];
/* Prestaties: stand() geeft [nu, doel]; behaald zodra nu >= doel. Elke prestatie levert een keer kronen op. */
const besteHeld = () => Math.max(...HELDVOLGORDE.map(id => typeof heldNiveau === 'function' ? heldNiveau(S.helden[id] || 0) : 1));
const bits = n => { let c = 0; for (; n; n >>= 1) c += n & 1; return c; };
const PRESTATIES = [
  { id: 'eerste', naam: 'Eerste wacht', wat: 'Win je eerste level', kr: 20, stand: () => [S.sterren.filter(s => s > 0).length, 1] },
  { id: 'veldheer', naam: 'Veldheer geveld', wat: 'Versla een veldheer in de veldtocht', kr: 30, stand: () => [LEVELS.filter((L, i) => L.baas && S.sterren[i] > 0).length, 1] },
  { id: 'ster15', naam: 'Sterrenjager', wat: 'Verzamel 15 sterren', kr: 40, stand: () => [sterrenTotaal(), 15] },
  { id: 'ster36', naam: 'Halverwege de hemel', wat: 'Verzamel 125 sterren', kr: 80, stand: () => [sterrenTotaal(), 125] },
  { id: 'ster72', naam: 'Smetteloos', wat: 'Haal alle 250 sterren', kr: 200, stand: () => [sterrenTotaal(), AANTAL_LEVELS * 5] },
  { id: 'einde', naam: 'Het licht keert terug', wat: 'Versla de Schaduwvorst', kr: 150, stand: () => [S.sterren[AANTAL_LEVELS - 1] > 0 ? 1 : 0, 1] },
  { id: 'snel20', naam: 'Volhouder', wat: 'Houd 20 waves stand in de snelle ronde', kr: 50, stand: () => [S.bestSnel, 20] },
  { id: 'snel40', naam: 'Onwrikbaar', wat: 'Houd 40 waves stand in de snelle ronde', kr: 120, stand: () => [S.bestSnel, 40] },
  { id: 'samen15', naam: 'Schouder aan schouder', wat: 'Houd samen 15 waves stand', kr: 50, stand: () => [S.bestCoop, 15] },
  { id: 'held5', naam: 'Leerling af', wat: 'Breng een held naar niveau 5', kr: 40, stand: () => [besteHeld(), 5] },
  { id: 'held10', naam: 'Levende legende', wat: 'Breng een held naar niveau 10', kr: 120, stand: () => [besteHeld(), 10] },
  { id: 'jager', naam: 'Dijkbewaker', wat: 'Versla 1000 vijanden', kr: 50, stand: () => [S.tel.dood, 1000] },
  { id: 'haast', naam: 'Ongeduldig', wat: 'Roep 25 keer een wave eerder op', kr: 40, stand: () => [S.tel.vroeg, 25] },
  { id: 'bouwmeester', naam: 'Bouwmeester', wat: 'Bouw alle acht specialisaties een keer', kr: 80, stand: () => [bits(S.tel.spec & 255), 8] },
  { id: 'speurder', naam: 'Speurneus', wat: 'Vind 10 geheimen', kr: 60, stand: () => [Object.keys(S.eieren).length, 10] },
  { id: 'kenner', naam: 'Kenner van het kwaad', wat: 'Vul het hele Vijandenboek', kr: 80, stand: () => { const l = boekTypes(); return [l.filter(t => S.gezien[t]).length, l.length]; } },
  { id: 'uitdager', naam: 'Uitdager', wat: 'Haal 8 keer de vierde ster', kr: 80, stand: () => [S.proef[4].filter(Boolean).length, 8] },
  { id: 'uitd24', naam: 'Meester van de dijk', wat: 'Haal alle 50 keer de vijfde ster', kr: 200, stand: () => [S.proef[5].filter(Boolean).length, AANTAL_LEVELS] }
];
function controleerPrestaties() {      // boekt nieuwe prestaties bij (kronen erbij) en geeft ze terug; bewaren doet de aanroeper
  const nieuw = [];
  for (const p of PRESTATIES) {
    if (S.prestaties[p.id]) continue;
    let st; try { st = p.stand(); } catch (e) { continue; }
    if (st[0] >= st[1]) { S.prestaties[p.id] = 1; S.kronen += p.kr; nieuw.push(p); }
  }
  return nieuw;
}
const kronenVoorWave = w => Math.round(7 + 2.4 * Math.min(w, 60));      // de snelle ronde is de geldmotor: hoe verder je komt, hoe meer elke wave oplevert
const KISTNAAM = { hout: 'Houten kist', zilver: 'Zilveren kist', goud: 'Gouden kist' };
const KISTINHOUD = { hout: { kr: [20, 40], gratis: 0 }, zilver: { kr: [60, 100], gratis: 1 }, goud: { kr: [140, 200], gratis: 2 } };
const gratisSporen = () => { const l = alleSporen().filter(s => U(s.id) < s.max).sort((a, b) => a.kost(U(a.id)) - b.kost(U(b.id))); return l.slice(0, Math.max(3, Math.ceil(l.length / 3))); };      // een gratis upgrade zit altijd bij de goedkoopste stappen

/* ---------- savegame ---------- */
const SLEUTEL = 'dijkwacht-save-v1';
const HELDVOLGORDE = ['wolter', 'ylva', 'morrin'];      // de helden zelf staan in helden.js
function nieuwSave() {
  return { v: 1, kronen: 0, up: {}, sterren: new Array(AANTAL_LEVELS).fill(0), kisten: { hout: 0, zilver: 0, goud: 0 }, bestSnel: 0, bestCoop: 0, geluid: true, muziek: true, eieren: {}, helden: {}, held: HELDVOLGORDE[0],
    gezien: {}, uitleg: 0, spreuk: SPREUKVOLGORDE[0], graad: 1, uitd: new Array(AANTAL_LEVELS).fill(0), prestaties: {}, vrij: {}, tel: { dood: 0, vroeg: 0, spec: 0 }, sporen: {}, tas: {}, st: {}, proef: { 4: new Array(AANTAL_LEVELS).fill(0), 5: new Array(AANTAL_LEVELS).fill(0) }, t: 0 };      // sporen en tas: de zestig geheimen (geheimen.js)
}
/* Velden van latere datum (gezien, uitleg, spreuk, uitd, prestaties, tel en de heldsporen in up) ontbreken in oude saves; schoonSave vult ze aan. */
function schoonSave(d) {
  const s = nieuwSave();
  if (!d || typeof d !== 'object') return s;
  const getal = (v, max) => (typeof v === 'number' && isFinite(v) && v >= 0) ? Math.min(Math.floor(v), max) : 0;
  s.kronen = getal(d.kronen, 1e9);
  for (const id of ['kriRoep', 'kriBand', 'kriHuid', 'kriMacht']) { const l = getal(d.up && d.up[id], STAPPEN); for (let i = 0; i < l; i++) s.kronen += kostSpoor(i); }      // deze sporen bestaan niet meer: kronen terug
  for (const sp of alleSporen()) { const l = getal(d.up && d.up[sp.id], sp.max); if (l) s.up[sp.id] = l; }
  if (Array.isArray(d.sterren)) s.sterren = s.sterren.map((_, i) => getal(d.sterren[i], 3));
  for (const k of Object.keys(s.kisten)) s.kisten[k] = getal(d.kisten && d.kisten[k], 9999);
  s.bestSnel = getal(d.bestSnel, 1e6); s.bestCoop = getal(d.bestCoop, 1e6);
  for (const e of EIEREN.concat(typeof GEHEIMEN !== 'undefined' ? GEHEIMEN : [])) if (d.eieren && d.eieren[e.id]) s.eieren[e.id] = 1;
  if (d.sporen && typeof d.sporen === 'object') for (const k of Object.keys(d.sporen).slice(0, 240)) if (/^[a-z0-9-]{1,24}$/.test(k)) { const v = getal(d.sporen[k], 65535); if (v) s.sporen[k] = v; }
  for (const v of ['sleutel', 'zaadje', 'kaas', 'ei']) if (d.tas && d.tas[v]) s.tas[v] = 1;
  for (const id of HELDVOLGORDE) { const xp = getal(d.helden && d.helden[id], 1e7); if (xp) s.helden[id] = xp; }
  if (HELDVOLGORDE.includes(d.held)) s.held = d.held;
  if (d.st && typeof d.st === 'object') for (const id of sterIds()) { const r = getal(d.st[id], 5); if (r) s.st[id] = r; }
  else {      // helden, boeren en spreuken koop je nu met sterren: wat er aan kronen in zat komt terug
    for (const id of HELDVOLGORDE) for (const sp of HELDSPOREN) { const l = getal(d.up && d.up[heldSpoorId(id, sp.id)], 10); for (let i = 0; i < l; i++) s.kronen += kostHeldOud(i); }
    for (const id of ['algVersterking', 'algVuur', 'algSpreuk', 'algBond']) { const l = getal(d.up && d.up[id], 10); for (let i = 0; i < l; i++) s.kronen += kostAlg(i); }
  }
  for (const p of [4, 5]) if (d.proef && Array.isArray(d.proef[p])) s.proef[p] = s.proef[p].map((_, i) => d.proef[p][i] ? 1 : 0);
  for (const t of Object.keys(VIJ)) if (d.gezien && d.gezien[t]) s.gezien[t] = 1;
  if (!d.gezien && typeof LEVELS !== 'undefined') {      // oude save: wie een level won, heeft de vijanden daarvan gezien
    const zie = t => { const v = VIJ[t]; if (!v || s.gezien[t]) return; s.gezien[t] = 1; if (v.kroost) zie(v.kroost.t); if (v.roept) zie(v.roept.t); };
    LEVELS.forEach((L, i) => { if (s.sterren[i] > 0) { for (const t of L.types) zie(t[0]); if (L.baas) zie(L.baasType); } });
  }
  s.uitleg = (d.uitleg || s.sterren[0] > 0) ? 1 : 0;      // wie het eerste level al won, krijgt de uitleg niet meer
  if (SPREUKEN[d.spreuk]) s.spreuk = d.spreuk;
  if (GRADEN[d.graad]) s.graad = d.graad;
  if (Array.isArray(d.uitd)) s.uitd = s.uitd.map((_, i) => d.uitd[i] ? 1 : 0);
  for (const p of PRESTATIES) if (d.prestaties && d.prestaties[p.id]) s.prestaties[p.id] = 1;
  if (d.vrij && typeof d.vrij === 'object') for (const t of TORENVOLGORDE) for (const w of ['a', 'b']) if (d.vrij[t + '-' + w]) {
    s.vrij[t + '-' + w] = 1; for (let i = 0; i < 3; i++) { const r = getal(d.vrij[t + '-' + w + '-' + i], 3); if (r) s.vrij[t + '-' + w + '-' + i] = r; }
    if (d.vrij[t + '-' + w + '-top']) s.vrij[t + '-' + w + '-top'] = 1;
  }
  s.tel.dood = getal(d.tel && d.tel.dood, 1e9); s.tel.vroeg = getal(d.tel && d.tel.vroeg, 1e9); s.tel.spec = getal(d.tel && d.tel.spec, 1023);
  s.geluid = d.geluid !== false; s.muziek = d.muziek !== false; s.t = getal(d.t, 1e15);
  return s;
}
let S = nieuwSave();
const U = id => S.up[id] | 0;
/* Ontgrendelen: niveau IV, elke rang van de krachten en niveau V koop je eenmalig met kronen in de werkplaats. Pas daarna kun je ze in een level met goud bouwen. */
const VRIJPRIJS = { spec: 120, rang: [50, 120, 220], top: 600 };
const vrijSpec = (t, w) => !!S.vrij[t + '-' + w];
const vrijRang = (t, w, i) => S.vrij[t + '-' + w + '-' + i] | 0;
const vrijTop = (t, w) => !!S.vrij[t + '-' + w + '-top'];
function vrijLijst(t) {      // wat er voor deze toren nu te ontgrendelen valt: { id, w, prijs, mag }
  const u = [];
  for (const w of ['a', 'b']) {
    const o = vrijSpec(t, w); if (!o) u.push({ id: t + '-' + w, w, prijs: VRIJPRIJS.spec, mag: true });
    for (let i = 0; i < 3; i++) { const r = vrijRang(t, w, i); if (r < 3) u.push({ id: t + '-' + w + '-' + i, w, i, prijs: VRIJPRIJS.rang[r], mag: o }); }
    if (!vrijTop(t, w)) u.push({ id: t + '-' + w + '-top', w, top: true, prijs: VRIJPRIJS.top, mag: o && [0, 1, 2].every(i => vrijRang(t, w, i) > 0) });
  }
  return u;
}
function ontgrendel(q) { if (!q.mag || S.kronen < q.prijs) return false; S.kronen -= q.prijs; S.vrij[q.id] = (S.vrij[q.id] | 0) + 1; return true; }
const HU = (held, spoor) => S.st[heldSpoorId(held, spoor)] | 0;      // niveau van een heldspoor
const spreukOpen = id => !!SPREUKEN[id] && (SPREUKEN[id].eis < 0 || S.sterren[SPREUKEN[id].eis] > 0);
const gekozenSpreuk = () => spreukOpen(S.spreuk) ? S.spreuk : SPREUKVOLGORDE[0];
function laadLokaal() {
  try { const r = localStorage.getItem(SLEUTEL); if (r) S = schoonSave(JSON.parse(r)); } catch (e) { /* zonder opslag spelen kan ook */ }
}
function bewaar() {
  S.t = Date.now();
  try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { /* idem */ }
  if (typeof wolkBewaar === 'function') wolkBewaar();
}
const trap = id => Math.floor(U(id) / 5);      // elke vijfde stap is zichtbaar op toren of poppetje (0 t/m 5)
function upgradesVan(soort) { return SPOREN[soort].reduce((n, s) => n + U(s.id), 0); }
