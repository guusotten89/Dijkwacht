'use strict';
/* Dijkwacht: de padindelingen. Elk level heeft zijn eigen kaart; elk pad is een lijst punten van begin tot eind.
   Waar paden samenvallen gebruiken ze exact dezelfde punten. Pad 0 is altijd vanaf het begin open (de held en de eindbaas gebruiken het).
   velden: naam, thema, plekken (aantal bouwplaatsen), paden, blikvangers (naam, of [naam, x, y] voor een eigen plek), plekkenXY (vaste bouwplaatsen),
   water: rivieren [{ pts, breed }], meren [[x, y, rx, ry]], zeevlak (veelhoek die buiten het veld doorloopt; in thema vuur is water lava),
   openingen: [{ pad, wave, soort: 'boot' | 'grot' | 'poort' | 'bres' }]: dat pad gaat pas vanaf die wave open. */
const PADEN = [
  /* ===== De Groene Heuvels (1 tot 6) ===== */
  /* 1 een rustige dubbele bocht tussen de klaprozen */
  { naam: 'Klaprooshoek', thema: 'gras', plekken: 14, blikvangers: ['molen', 'boerderij'],
    paden: [[[-30, 170], [150, 165], [290, 200], [340, 310], [450, 395], [600, 375], [660, 260], [750, 170], [870, 200], [990, 215]]] },
  /* 2 van boven, met een wijde boog langs de lavendel, naar rechts */
  { naam: 'Lavendelpad', thema: 'gras', plekken: 14, blikvangers: ['akker', 'reuzeneik'],
    paden: [[[560, -30], [540, 90], [420, 160], [270, 150], [160, 230], [200, 350], [340, 390], [490, 330], [640, 290], [780, 340], [990, 350]]] },
  /* 3 van beneden naar boven over de bloesemheuvel */
  { naam: 'Bloesemheuvel', thema: 'gras', plekken: 14, blikvangers: ['steencirkel', 'vijver'],
    paden: [[[600, 570], [600, 450], [720, 370], [790, 250], [697, 157], [540, 180], [476, 315], [330, 370], [180, 330], [154, 203], [258, 117], [290, -30]]] },
  /* 4 een weg over de beek; halverwege legt er een boot aan */
  { naam: 'Weidebeek', thema: 'gras', plekken: 15, blikvangers: ['molen', 'akker'],
    rivieren: [{ pts: [[740, -130], [725, -20], [700, 120], [712, 270], [695, 410], [710, 560], [700, 670]], breed: 36 }],
    paden: [
      [[-30, 130], [141, 118], [235, 225], [218, 339], [307, 423], [453, 358], [470, 240], [551, 181], [705, 175], [830, 210], [877, 324], [990, 360]],
      [[698, 385], [580, 425], [453, 358], [470, 240], [551, 181], [705, 175], [830, 210], [877, 324], [990, 360]]],
    openingen: [{ pad: 1, wave: 5, soort: 'boot' }] },
  /* 5 twee ingangen uit het oosten, samen de avond tegemoet */
  { naam: 'Gouden Avondveld', thema: 'gras', plekken: 15, blikvangers: ['boerderij', 'vijver'],
    paden: [
      [[990, 210], [870, 220], [780, 300], [720, 400], [590, 420], [490, 350], [420, 240], [290, 190], [180, 260], [120, 360], [-30, 380]],
      [[830, -30], [800, 80], [670, 130], [540, 180], [420, 240], [290, 190], [180, 260], [120, 360], [-30, 380]]] },
  /* 6 de weg splitst en loopt aan twee kanten om het meer */
  { naam: 'Leeuwerikmeer', thema: 'gras', plekken: 15, blikvangers: [['steencirkel', 615, 278], ['reuzeneik', 815, 120], 'molen'],
    meren: [[420, 275, 80, 42]],
    paden: [
      [[990, 300], [871, 299], [780, 230], [660, 140], [510, 120], [370, 170], [261, 277], [148, 288], [-30, 280]],
      [[990, 300], [871, 299], [768, 382], [616, 437], [460, 420], [341, 367], [261, 277], [148, 288], [-30, 280]]] },
  /* ===== De Zilverkust (7 tot 12) ===== */
  /* 7 een slinger langs de lagune, de zee ligt in het zuiden */
  { naam: 'Schelpenlagune', thema: 'zee', plekken: 15, blikvangers: [['scheepswrak', 450, 470], 'vissersdorp'],
    zeevlak: [[-200, 800], [-200, 440], [0, 430], [140, 455], [290, 470], [430, 440], [560, 470], [700, 480], [840, 440], [960, 415], [1160, 420], [1160, 800]],
    paden: [[[-30, 330], [110, 330], [200, 230], [330, 150], [470, 190], [520, 310], [640, 380], [780, 340], [830, 220], [760, 110], [770, -30]]] },
  /* 8 de haven in het oosten; daar komt later een schip aan */
  { naam: 'Zilverhaven', thema: 'zee', plekken: 16, blikvangers: [['haven', 795, 175], ['vuurtoren', 835, 45]],
    zeevlak: [[1160, -200], [860, -200], [850, 0], [880, 130], [835, 270], [850, 400], [790, 540], [800, 800], [1160, 800]],
    paden: [
      [[180, -30], [190, 90], [310, 160], [450, 130], [590, 150], [670, 260], [600, 370], [460, 390], [330, 330], [190, 300], [100, 370], [-30, 390]],
      [[870, 320], [740, 350], [600, 370], [460, 390], [330, 330], [190, 300], [100, 370], [-30, 390]]],
    openingen: [{ pad: 1, wave: 5, soort: 'boot' }] },
  /* 9 de kaap onder de noordelijke zee; schepen landen in de storm */
  { naam: 'Stormkaap', thema: 'zee', plekken: 16, blikvangers: [['vuurtoren', 885, 150], ['rotsboog', 240, 130]],
    zeevlak: [[-200, -200], [-200, 90], [0, 100], [160, 80], [300, 120], [450, 125], [600, 90], [760, 100], [900, 130], [1160, 110], [1160, -200]],
    paden: [
      [[-30, 220], [110, 210], [220, 270], [270, 380], [400, 420], [520, 350], [562, 236], [690, 190], [790, 270], [780, 390], [690, 470], [690, 570]],
      [[380, 90], [407, 207], [562, 236], [690, 190], [790, 270], [780, 390], [690, 470], [690, 570]]],
    openingen: [{ pad: 1, wave: 5, soort: 'boot' }] },
  /* 10 een landtong met water aan twee kanten, van noord naar zuid */
  { naam: 'Meeuwentong', thema: 'zee', plekken: 16, blikvangers: [['scheepswrak', 750, 420], 'strandfort'],
    zeevlak: [[-200, -200], [140, -200], [160, 60], [120, 200], [170, 330], [150, 450], [200, 560], [190, 690], [800, 690], [790, 560], [840, 430], [800, 310], [860, 180], [850, 60], [880, -200], [1160, -200], [1160, 800], [-200, 800]],
    paden: [
      [[330, -30], [333, 82], [445, 157], [596, 154], [690, 240], [620, 352], [468, 316], [328, 296], [291, 383], [409, 496], [420, 570]],
      [[760, -30], [741, 75], [690, 240], [620, 352], [468, 316], [328, 296], [291, 383], [409, 496], [420, 570]]] },
  /* 11 twee wegen boven een diepe baai in de zuidoosthoek */
  { naam: 'Parelbaai', thema: 'zee', plekken: 16, blikvangers: [['haven', 725, 325], ['vissersdorp', 76, 320]],
    zeevlak: [[1160, 800], [480, 800], [530, 560], [610, 460], [720, 420], [800, 350], [900, 300], [1160, 280]],
    paden: [
      [[-30, 160], [121, 166], [203, 236], [220, 360], [350, 410], [480, 337], [500, 220], [620, 130], [760, 180], [990, 190]],
      [[370, -30], [360, 90], [203, 236], [220, 360], [350, 410], [480, 337], [500, 220], [620, 130], [760, 180], [990, 190]],
      [[650, 470], [570, 420], [480, 337], [500, 220], [620, 130], [760, 180], [990, 190]]],
    openingen: [{ pad: 2, wave: 6, soort: 'boot' }] },
  /* 12 twee wegen naar de westkust, en een landing in de rug */
  { naam: 'Vloedwacht', thema: 'zee', plekken: 17, blikvangers: [['vuurtoren', 220, 60], 'strandfort', 'rotsboog'],
    zeevlak: [[-200, -200], [190, -200], [170, 40], [130, 170], [160, 290], [130, 400], [180, 520], [170, 800], [-200, 800]],
    paden: [
      [[990, 330], [860, 340], [760, 260], [640, 190], [510, 230], [480, 350], [360, 410], [250, 330], [270, 200], [380, 110], [390, -30]],
      [[700, 570], [690, 450], [590, 390], [480, 350], [360, 410], [250, 330], [270, 200], [380, 110], [390, -30]],
      [[110, 380], [180, 375], [250, 330], [270, 200], [380, 110], [390, -30]]],
    openingen: [{ pad: 2, wave: 6, soort: 'boot' }] },
  /* ===== Het Oude Woud (13 tot 18) ===== */
  /* 13 van de bosrand omlaag door de hyacinten en weer omhoog; de palissade in het zuidwesten houdt niet eeuwig */
  { naam: 'Hyacintenlaan', thema: 'bos', plekken: 17, blikvangers: ['houthakkers', 'zwammenkring'],
    paden: [
      [[250, -30], [240, 90], [150, 180], [140, 290], [240, 380], [380, 400], [510, 350], [640, 390], [760, 330], [800, 210], [720, 110], [700, -30]],
      [[36, 410], [130, 415], [240, 380], [380, 400], [510, 350], [640, 390], [760, 330], [800, 210], [720, 110], [700, -30]]],
    openingen: [{ pad: 1, wave: 4, soort: 'bres' }] },
  /* 14 de weg splitst in het herfstbos en komt over twee bruggen weer samen */
  { naam: 'Roestbladwoud', thema: 'bos', plekken: 17, blikvangers: ['waterval', 'boomhutten'],
    rivieren: [{ pts: [[560, -130], [545, -20], [530, 110], [545, 230], [525, 350], [540, 460], [530, 560], [545, 670]], breed: 36 }],
    paden: [
      [[-30, 290], [90, 290], [180, 240], [253, 138], [402, 136], [475, 215], [595, 232], [690, 150], [800, 165], [872, 265], [990, 280]],
      [[-30, 290], [90, 290], [180, 340], [243, 413], [383, 412], [460, 340], [590, 345], [690, 410], [789, 363], [872, 265], [990, 280]]] },
  /* 15 in de mist loopt de weg een rondje om de oude boom en kruist zichzelf */
  { naam: 'Dwaalnevel', thema: 'bos', plekken: 17, blikvangers: ['reuzenboom', 'zwammenkring'],
    paden: [[[-30, 220], [120, 230], [260, 290], [400, 330], [550, 340], [690, 290], [730, 170], [620, 100], [480, 120], [410, 220], [400, 330], [400, 450], [400, 570]]] },
  /* 16 twee wegen raken elkaar in het naaldwoud en gaan weer uiteen */
  { naam: 'Dennenpas', thema: 'bos', plekken: 18, blikvangers: ['houthakkers', 'elfenpoort'],
    paden: [
      [[990, 140], [860, 130], [740, 170], [640, 270], [500, 260], [390, 160], [260, 120], [120, 160], [-30, 170]],
      [[990, 390], [860, 400], [740, 370], [640, 270], [500, 260], [380, 340], [250, 350], [120, 390], [-30, 390]]] },
  /* 17 twee wegen en maar een brug tussen de berken */
  { naam: 'Berkenbrug', thema: 'bos', plekken: 18, blikvangers: ['waterval', 'boomhutten'],
    rivieren: [{ pts: [[490, -130], [500, -20], [520, 130], [500, 280], [515, 420], [495, 560], [505, 670]], breed: 38 }],
    paden: [
      [[-30, 130], [148, 136], [261, 157], [310, 260], [416, 284], [513, 285], [610, 290], [696, 197], [800, 135], [890, 210], [849, 320], [745, 385], [660, 465], [650, 570]],
      [[-30, 380], [105, 393], [202, 372], [310, 260], [416, 284], [513, 285], [610, 290], [696, 197], [800, 135], [890, 210], [849, 320], [745, 385], [660, 465], [650, 570]]] },
  /* 18 het hart van het woud: twee wegen in de schemering en een grot in het noorden */
  { naam: 'Schemerhart', thema: 'bos', plekken: 18, blikvangers: ['reuzenboom', 'elfenpoort'],
    paden: [
      [[420, 570], [401, 462], [290, 400], [155, 331], [178, 205], [307, 140], [430, 200], [510, 320], [657, 342], [773, 305], [835, 165], [990, 150]],
      [[-30, 390], [80, 380], [155, 331], [178, 205], [307, 140], [430, 200], [510, 320], [657, 342], [773, 305], [835, 165], [990, 150]],
      [[590, 120], [586, 227], [657, 342], [773, 305], [835, 165], [990, 150]]],
    openingen: [{ pad: 2, wave: 6, soort: 'grot' }] },
  /* ===== De Zeven Dorpen (19 tot 24) ===== */
  /* 19 een hoefijzer om het dorp in bloei */
  { naam: 'Bloesemdorp', thema: 'dorp', plekken: 18, blikvangers: ['dorpsplein', 'boomgaard'],
    paden: [[[380, 570], [370, 460], [232, 369], [169, 257], [260, 140], [410, 100], [560, 110], [697, 166], [760, 280], [690, 390], [580, 450], [570, 570]]] },
  /* 20 heen en weer tussen de velden; in het westen staat een zwakke palissade */
  { naam: 'Oogstfeest', thema: 'dorp', plekken: 19, blikvangers: ['markt', 'herberg'],
    paden: [
      [[330, -30], [340, 90], [476, 140], [601, 106], [720, 150], [737, 231], [635, 294], [505, 286], [360, 270], [250, 290], [234, 366], [324, 426], [470, 435], [552, 473], [570, 570]],
      [[40, 330], [134, 359], [234, 366], [324, 426], [470, 435], [552, 473], [570, 570]]],
    openingen: [{ pad: 1, wave: 5, soort: 'bres' }] },
  /* 21 onder de beek door en weer terug, langs de watermolen */
  { naam: 'Molenwetering', thema: 'dorp', plekken: 19, blikvangers: ['watermolen', 'kerk'],
    rivieren: [{ pts: [[-150, 300], [100, 290], [300, 270], [500, 285], [700, 265], [900, 290], [1110, 270]], breed: 38 }],
    paden: [
      [[-30, 150], [120, 140], [240, 180], [290, 275], [350, 380], [480, 420], [610, 380], [670, 268], [720, 160], [840, 120], [990, 140]],
      [[510, -30], [500, 90], [390, 150], [290, 275], [350, 380], [480, 420], [610, 380], [670, 268], [720, 160], [840, 120], [990, 140]]] },
  /* 22 over de brug kiezen ze elk hun eigen uitgang */
  { naam: 'Herfstkruising', thema: 'dorp', plekken: 19, blikvangers: [['watermolen', 470, 115], 'herberg'],
    rivieren: [{ pts: [[560, -130], [545, -20], [530, 130], [545, 290], [525, 430], [540, 560], [530, 670]], breed: 38 }],
    paden: [
      [[380, -30], [364, 85], [220, 142], [126, 215], [170, 340], [311, 371], [432, 297], [593, 274], [700, 190], [810, 130], [990, 150]],
      [[-30, 380], [68, 372], [170, 340], [311, 371], [432, 297], [593, 274], [696, 380], [830, 400], [900, 318], [990, 290]]] },
  /* 23 een strik van straten bij lantaarnlicht, met een oude poort in het oosten */
  { naam: 'Lantaarndorp', thema: 'dorp', plekken: 19, blikvangers: ['markt', 'kerk'],
    paden: [
      [[360, 570], [370, 420], [480, 290], [580, 180], [700, 160], [770, 250], [720, 370], [600, 390], [480, 290], [350, 180], [300, 80], [300, -30]],
      [[890, 180], [860, 300], [720, 370], [600, 390], [480, 290], [350, 180], [300, 80], [300, -30]]],
    openingen: [{ pad: 1, wave: 6, soort: 'poort' }] },
  /* 24 drie wegen door de wijnheuvels, twee uitgangen */
  { naam: 'Wijnheuvels', thema: 'dorp', plekken: 20, blikvangers: ['dorpsplein', 'boomgaard'],
    paden: [
      [[-30, 160], [120, 160], [240, 230], [260, 350], [390, 420], [553, 383], [650, 300], [790, 310], [870, 390], [990, 390]],
      [[370, -30], [380, 85], [240, 230], [260, 350], [390, 420], [553, 383], [650, 300], [790, 310], [870, 390], [990, 390]],
      [[990, 120], [877, 96], [732, 190], [590, 110], [470, 190], [472, 290], [553, 383], [560, 570]]] },
  /* ===== De Smaragdwildernis (25 tot 30) ===== */
  /* 25 over de kreek naar het westen; de kreek is bevaarbaar */
  { naam: 'Varenkreek', thema: 'jungle', plekken: 20, blikvangers: ['waterval', 'kampement'],
    rivieren: [{ pts: [[380, -130], [420, 60], [480, 190], [515, 290], [480, 420], [530, 540], [520, 670]], breed: 44 }],
    paden: [
      [[990, 200], [870, 190], [760, 130], [630, 150], [570, 260], [450, 320], [310, 290], [200, 200], [90, 150], [-30, 150]],
      [[486, 435], [385, 425], [310, 290], [200, 200], [90, 150], [-30, 150]]],
    openingen: [{ pad: 1, wave: 5, soort: 'boot' }] },
  /* 26 een slakkenhuis van orchideeen: naar binnen en dwars weer naar buiten */
  { naam: 'Orchideeënkrul', thema: 'jungle', plekken: 20, blikvangers: ['reuzenbloem', 'standbeeld'],
    paden: [
      [[400, -30], [440, 80], [562, 134], [664, 232], [632, 340], [510, 410], [361, 423], [300, 300], [379, 228], [500, 240], [664, 232], [820, 270], [990, 270]],
      [[130, 190], [167, 281], [300, 300], [379, 228], [500, 240], [664, 232], [820, 270], [990, 270]]],
    openingen: [{ pad: 1, wave: 6, soort: 'grot' }] },
  /* 27 van boven om het mangrovemeer heen, naar het oosten */
  { naam: 'Mangrovemeer', thema: 'jungle', plekken: 20, blikvangers: ['totemkring', 'reuzenbloem'],
    meren: [[440, 272, 105, 58], [840, 190, 60, 32]],
    paden: [
      [[200, -30], [196, 87], [248, 176], [401, 154], [535, 120], [650, 190], [700, 310], [840, 350], [990, 330]],
      [[200, -30], [196, 87], [248, 176], [210, 324], [277, 407], [440, 430], [580, 390], [700, 310], [840, 350], [990, 330]]] },
  /* 28 twee wegen over de mistige stroom, naar het westen */
  { naam: 'Mistwaterpad', thema: 'jungle', plekken: 21, blikvangers: [['standbeeld', 860, 300], 'waterval', 'kampement'],
    rivieren: [{ pts: [[520, -130], [530, 60], [500, 200], [490, 340], [450, 450], [470, 560], [450, 670]], breed: 46 }],
    paden: [
      [[990, 130], [854, 123], [730, 180], [690, 300], [561, 369], [425, 321], [380, 190], [221, 131], [119, 171], [88, 284], [-30, 330]],
      [[650, 570], [640, 470], [561, 369], [425, 321], [380, 190], [221, 131], [119, 171], [88, 284], [-30, 330]]] },
  /* 29 de ring om de tempel: de een loopt linksom, de ander rechtsom, en ze komen elkaar tegen */
  { naam: 'Lianenstad', thema: 'jungle', plekken: 21, blikvangers: ['tempel', 'standbeeld'],
    paden: [
      [[480, -30], [482, 62], [348, 150], [230, 236], [260, 350], [390, 420], [539, 401], [689, 339], [820, 370], [990, 380]],
      [[480, -30], [482, 62], [661, 164], [724, 227], [689, 339], [539, 401], [390, 420], [260, 350], [110, 370], [-30, 350]],
      [[870, 150], [850, 260], [689, 339], [539, 401], [390, 420], [260, 350], [110, 370], [-30, 350]]],
    openingen: [{ pad: 2, wave: 7, soort: 'poort' }] },
  /* 30 alles loopt door elkaar rond het eiland in het moeras */
  { naam: 'Schemermoeras', thema: 'jungle', plekken: 21, blikvangers: ['tempel', 'totemkring'],
    meren: [[610, 300, 48, 30], [865, 268, 46, 26]],
    paden: [
      [[990, 160], [852, 144], [752, 218], [745, 328], [636, 421], [524, 385], [457, 234], [347, 196], [220, 270], [150, 380], [-30, 400]],
      [[540, -30], [563, 83], [752, 218], [745, 328], [636, 421], [524, 385], [457, 234], [347, 196], [200, 130], [-30, 160]],
      [[990, 400], [903, 392], [745, 328], [636, 421], [524, 385], [457, 234], [347, 196], [220, 270], [150, 380], [-30, 400]]] },
  /* ===== De IJspieken (31 tot 36) ===== */
  /* 31 twee bulten door de verse sneeuw, en een grot die later openvriest */
  { naam: 'Winterochtend', thema: 'ijs', plekken: 21, blikvangers: ['blokhut', 'ijsgrot'],
    paden: [
      [[680, 570], [688, 443], [790, 360], [800, 230], [697, 136], [528, 132], [429, 209], [428, 341], [332, 400], [193, 352], [120, 230], [-30, 190]],
      [[620, 240], [600, 350], [480, 430], [332, 400], [193, 352], [120, 230], [-30, 190]]],
    openingen: [{ pad: 1, wave: 6, soort: 'grot' }] },
  /* 32 een lus van beneden sluit aan op de bergweg */
  { naam: 'Blauwe Pas', thema: 'ijs', plekken: 22, blikvangers: ['gletsjer', 'ijskasteel'],
    paden: [
      [[-30, 120], [96, 123], [269, 165], [348, 226], [397, 321], [490, 380], [591, 313], [659, 191], [783, 145], [844, 187], [870, 310], [990, 360]],
      [[430, 570], [410, 460], [282, 410], [189, 352], [164, 227], [269, 165], [348, 226], [397, 321], [490, 380], [591, 313], [659, 191], [783, 145], [844, 187], [870, 310], [990, 360]]] },
  /* 33 twee bruggen over de kloof bij zonsopkomst, en een grot in de oostwand */
  { naam: 'Dageraadkloof', thema: 'ijs', plekken: 22, blikvangers: [['ijswaterval', 400, 30], 'ijsgrot'],
    rivieren: [{ pts: [[320, -130], [340, -20], [365, 130], [335, 270], [345, 410], [325, 560], [340, 670]], breed: 46 }],
    paden: [
      [[990, 130], [861, 132], [740, 190], [710, 310], [583, 379], [477, 293], [434, 190], [318, 136], [196, 181], [170, 285], [260, 380], [420, 430], [520, 480], [530, 570]],
      [[870, 250], [840, 350], [735, 410], [583, 379], [477, 293], [434, 190], [318, 136], [196, 181], [170, 285], [260, 380], [420, 430], [520, 480], [530, 570]]],
    openingen: [{ pad: 1, wave: 5, soort: 'grot' }] },
  /* 34 twee wegen kruisen onder het noorderlicht */
  { naam: 'Noorderlichtveld', thema: 'ijs', plekken: 22, blikvangers: ['kristalveld', 'gletsjer'],
    paden: [
      [[-30, 150], [138, 128], [270, 170], [350, 260], [480, 292], [605, 330], [700, 420], [830, 390], [874, 283], [990, 240]],
      [[590, -30], [631, 62], [735, 95], [774, 193], [712, 253], [605, 240], [480, 292], [390, 390], [240, 417], [140, 340], [-30, 320]]] },
  /* 35 heen en terug door de sneeuwstorm; ze komen van twee kanten en breken in het zuiden door */
  { naam: 'Witte Storm', thema: 'ijs', plekken: 22, blikvangers: ['blokhut', 'ijswaterval'],
    paden: [
      [[-30, 130], [120, 130], [270, 160], [410, 142], [565, 121], [705, 191], [740, 291], [640, 370], [490, 350], [340, 310], [212, 319], [-30, 340]],
      [[990, 390], [880, 400], [760, 410], [640, 370], [490, 350], [340, 310], [212, 319], [-30, 340]],
      [[470, 500], [417, 431], [340, 310], [212, 319], [-30, 340]]],
    openingen: [{ pad: 2, wave: 7, soort: 'bres' }] },
  /* 36 om het bevroren meer: twee wegen die elkaar tegemoet lopen */
  { naam: 'Slapend IJsmeer', thema: 'ijs', plekken: 23, blikvangers: [['kristalveld', 60, 400], 'ijskasteel'],
    meren: [[470, 275, 140, 66]],
    paden: [
      [[130, -30], [150, 90], [300, 140], [470, 120], [640, 130], [770, 220], [760, 340], [640, 420], [600, 570]],
      [[-30, 250], [110, 260], [200, 350], [330, 420], [480, 430], [640, 420], [760, 340], [880, 300], [990, 310]],
      [[890, 120], [870, 220], [760, 340], [640, 420], [600, 570]]],
    openingen: [{ pad: 2, wave: 7, soort: 'grot' }] },
  /* ===== Koningsstad Oudburg (37 tot 43) ===== */
  /* 37 rechte straten en ruime hoeken door de buitenwijk */
  { naam: 'Lindenwijk', thema: 'stad', plekken: 23, blikvangers: ['marktplein', 'ruine'],
    paden: [[[-30, 380], [120, 380], [200, 300], [200, 180], [300, 110], [430, 120], [480, 230], [480, 350], [580, 430], [710, 400], [750, 290], [750, 170], [850, 110], [990, 110]]] },
  /* 38 een drukke oversteek bij de kade, en schepen op de vaart */
  { naam: 'Kadekwartier', thema: 'stad', plekken: 23, blikvangers: ['stadspoort', 'marktplein'],
    rivieren: [{ pts: [[490, -130], [500, -20], [485, 120], [500, 260], [480, 390], [495, 560], [485, 670]], breed: 50 }],
    paden: [
      [[-30, 150], [110, 150], [218, 206], [226, 323], [310, 395], [420, 394], [494, 394], [638, 384], [707, 317], [699, 168], [817, 113], [990, 140]],
      [[340, -30], [340, 80], [218, 206], [226, 323], [310, 395], [420, 394], [494, 394], [638, 384], [707, 317], [860, 310], [990, 350]],
      [[488, 200], [390, 210], [343, 313], [420, 394], [494, 394], [638, 384], [707, 317], [699, 168], [817, 113], [990, 140]]],
    openingen: [{ pad: 2, wave: 6, soort: 'boot' }] },
  /* 39 langs de werkplaatsen: een weg erin, twee eruit, en een zwakke schutting in het zuiden */
  { naam: 'Smedenwijk', thema: 'stad', plekken: 23, blikvangers: ['kathedraal', 'ruine'],
    paden: [
      [[990, 350], [870, 360], [770, 290], [700, 180], [570, 140], [470, 220], [440, 340], [320, 400], [200, 340], [190, 220], [250, 120], [260, -30]],
      [[990, 350], [870, 360], [770, 290], [700, 180], [570, 140], [470, 220], [440, 340], [320, 400], [170, 390], [-30, 390]],
      [[650, 490], [560, 415], [440, 340], [320, 400], [200, 340], [190, 220], [250, 120], [260, -30]]],
    openingen: [{ pad: 2, wave: 6, soort: 'bres' }] },
  /* 40 twee vleugels ontmoeten elkaar onder de klokkentoren; de oude poort staat op springen */
  { naam: 'Klokkenwijk', thema: 'stad', plekken: 24, blikvangers: ['kathedraal', 'paleistuin'],
    paden: [
      [[-30, 390], [114, 392], [189, 307], [175, 185], [272, 117], [400, 182], [481, 286], [478, 384], [400, 470], [390, 570]],
      [[990, 390], [861, 388], [798, 307], [736, 243], [671, 140], [560, 158], [481, 286], [478, 384], [560, 470], [570, 570]],
      [[900, 180], [874, 285], [798, 307], [736, 243], [671, 140], [560, 158], [481, 286], [478, 384], [400, 470], [390, 570]]],
    openingen: [{ pad: 2, wave: 6, soort: 'poort' }] },
  /* 41 de tuinen van het paleis, met een vijver en een tuinpoort */
  { naam: 'Rozenhoven', thema: 'stad', plekken: 24, blikvangers: [['kasteel', 285, 345], ['paleistuin', 480, 508]],
    meren: [[625, 283, 44, 26]],
    paden: [
      [[990, 170], [860, 170], [780, 269], [700, 380], [554, 392], [470, 304], [400, 180], [252, 133], [159, 202], [120, 335], [-30, 370]],
      [[740, -30], [731, 89], [630, 160], [520, 190], [400, 180], [252, 133], [159, 202], [120, 335], [-30, 370]],
      [[890, 290], [821, 373], [700, 380], [554, 392], [470, 304], [400, 180], [252, 133], [159, 202], [120, 335], [-30, 370]]],
    openingen: [{ pad: 2, wave: 7, soort: 'poort' }] },
  /* 42 twee wegen onder de muur door waaieren uit naar drie uitgangen */
  { naam: 'Muurwacht', thema: 'stad', plekken: 24, blikvangers: ['stadspoort', 'ruine'],
    paden: [
      [[-30, 280], [139, 258], [218, 144], [370, 129], [458, 228], [590, 280], [700, 190], [830, 140], [990, 150]],
      [[370, 570], [361, 446], [237, 377], [139, 258], [218, 144], [370, 129], [458, 228], [590, 280], [700, 360], [830, 390], [990, 370]],
      [[-30, 280], [139, 258], [218, 144], [370, 129], [458, 228], [480, 370], [595, 445], [610, 570]]] },
  /* 43 alles draait met de klok mee om het kasteel op het plein */
  { naam: 'Koningsplein', thema: 'stad', plekken: 24, blikvangers: [['kasteel', 440, 266], 'stadspoort'],
    paden: [
      [[-30, 250], [120, 240], [220, 160], [340, 136], [490, 120], [620, 160], [709, 246], [651, 378], [531, 411], [420, 460], [410, 570]],
      [[780, -30], [790, 100], [709, 246], [651, 378], [531, 411], [380, 390], [250, 330], [130, 370], [-30, 390]],
      [[890, 250], [870, 350], [770, 420], [651, 378], [531, 411], [380, 390], [250, 330], [130, 370], [-30, 390]]],
    openingen: [{ pad: 2, wave: 7, soort: 'poort' }] },
  /* ===== Het Asland (44 tot 50), water is hier lava ===== */
  /* 44 de eerste as valt: een sleutelgat van oost naar oost, en een grot in het westen */
  { naam: 'Eerste As', thema: 'vuur', plekken: 25, blikvangers: ['drakenskelet', 'obsidiaan'],
    paden: [
      [[990, 170], [870, 160], [761, 224], [630, 260], [520, 190], [430, 110], [330, 130], [270, 240], [320, 350], [410, 400], [559, 406], [697, 380], [838, 377], [990, 370]],
      [[110, 170], [130, 290], [210, 390], [410, 400], [559, 406], [697, 380], [838, 377], [990, 370]]],
    openingen: [{ pad: 1, wave: 6, soort: 'grot' }] },
  /* 45 twee lavastromen, twee wegen, vier bruggen */
  { naam: 'Lavadelta', thema: 'vuur', plekken: 25, blikvangers: ['lavaval', 'zwartfort'],
    rivieren: [{ pts: [[300, -130], [310, 60], [290, 200], [330, 350], [310, 460], [330, 670]], breed: 44 }, { pts: [[690, -130], [670, 60], [650, 210], [670, 330], [650, 450], [670, 670]], breed: 44 }],
    paden: [
      [[990, 350], [890, 359], [775, 285], [650, 210], [515, 198], [440, 290], [330, 350], [210, 320], [150, 200], [-30, 170]],
      [[990, 130], [875, 126], [758, 153], [650, 210], [515, 198], [440, 290], [330, 350], [180, 390], [-30, 380]]] },
  /* 46 over het zwarte glas; er breekt een ader open */
  { naam: 'Glasvlakte', thema: 'vuur', plekken: 25, blikvangers: [['drakenskelet', 880, 310], 'obsidiaan'],
    paden: [
      [[-30, 390], [90, 370], [144, 264], [241, 169], [410, 140], [507, 218], [501, 338], [570, 430], [700, 400], [740, 270], [830, 170], [990, 170]],
      [[680, -30], [660, 90], [507, 218], [501, 338], [570, 430], [700, 400], [740, 270], [830, 170], [990, 170]],
      [[290, 335], [305, 408], [434, 472], [570, 430], [700, 400], [740, 270], [830, 170], [990, 170]]],
    openingen: [{ pad: 2, wave: 6, soort: 'grot' }] },
  /* 47 vier wegen, een brug, een uitgang; de zuidelijke palissade houdt het langst */
  { naam: 'Zwavelpoort', thema: 'vuur', plekken: 25, blikvangers: ['geisers', 'zwartfort'],
    rivieren: [{ pts: [[620, -130], [610, -20], [590, 120], [605, 280], [585, 420], [600, 560], [590, 670]], breed: 44 }],
    paden: [
      [[-30, 140], [131, 144], [236, 206], [300, 300], [414, 301], [496, 276], [604, 276], [700, 270], [774, 148], [870, 152], [923, 246], [990, 300]],
      [[-30, 390], [126, 396], [300, 300], [414, 301], [496, 276], [604, 276], [700, 270], [774, 148], [870, 152], [923, 246], [990, 300]],
      [[330, -30], [335, 70], [417, 149], [496, 276], [604, 276], [700, 270], [774, 148], [870, 152], [923, 246], [990, 300]],
      [[370, 500], [428, 391], [496, 276], [604, 276], [700, 270], [774, 148], [870, 152], [923, 246], [990, 300]]],
    openingen: [{ pad: 3, wave: 8, soort: 'bres' }] },
  /* 48 de gloeiende kloof snijdt het veld schuin door */
  { naam: 'Kristalkloof', thema: 'vuur', plekken: 26, blikvangers: ['lavaval', 'geisers'],
    rivieren: [{ pts: [[-150, 250], [60, 258], [220, 280], [390, 300], [540, 240], [690, 195], [830, 130], [960, 40], [1110, 0]], breed: 44 }],
    paden: [
      [[-30, 170], [110, 160], [240, 165], [345, 205], [390, 305], [440, 410], [584, 415], [689, 349], [690, 190], [640, 80], [640, -30]],
      [[990, 400], [860, 400], [689, 349], [584, 415], [440, 410], [290, 400], [130, 390], [-30, 390]],
      [[880, 220], [850, 310], [689, 349], [584, 415], [440, 410], [290, 400], [130, 390], [-30, 390]]],
    openingen: [{ pad: 2, wave: 7, soort: 'grot' }] },
  /* 49 de vuurstorm draait in het rond: vier wegen, een lus, twee uitgangen */
  { naam: 'Vuurstorm', thema: 'vuur', plekken: 26, blikvangers: [['vulkaan', 515, 520], 'zwartfort'],
    paden: [
      [[-30, 170], [130, 160], [288, 197], [405, 299], [550, 390], [700, 370], [721, 247], [634, 150], [490, 170], [405, 299], [340, 410], [360, 570]],
      [[350, -30], [324, 78], [288, 197], [405, 299], [550, 390], [700, 370], [721, 247], [634, 150], [490, 170], [405, 299], [340, 410], [360, 570]],
      [[700, 570], [690, 480], [700, 370], [721, 247], [634, 150], [490, 170], [405, 299], [270, 350], [140, 390], [-30, 380]],
      [[885, 180], [882, 293], [814, 326], [721, 247], [634, 150], [490, 170], [405, 299], [270, 350], [140, 390], [-30, 380]]],
    openingen: [{ pad: 3, wave: 7, soort: 'grot' }] },
  /* 50 alle wegen draaien om de vuurberg */
  { naam: 'Hart van de Vuurberg', thema: 'vuur', plekken: 26, blikvangers: [['vulkaan', 480, 285], 'lavaval'],
    rivieren: [{ pts: [[482, 330], [470, 390], [490, 470], [475, 560], [480, 670]], breed: 40 }],
    paden: [
      [[-30, 150], [110, 140], [220, 190], [337, 172], [464, 131], [630, 182], [676, 315], [609, 400], [498, 443], [350, 420], [230, 380], [120, 320], [-30, 320]],
      [[180, -30], [200, 64], [337, 172], [464, 131], [630, 182], [676, 315], [609, 400], [626, 500], [680, 570]],
      [[840, 160], [842, 261], [781, 307], [676, 315], [609, 400], [498, 443], [350, 420], [230, 380], [120, 320], [-30, 320]],
      [[912, 400], [800, 410], [609, 400], [498, 443], [350, 420], [230, 380], [120, 320], [-30, 320]]],
    openingen: [{ pad: 2, wave: 5, soort: 'grot' }, { pad: 3, wave: 9, soort: 'bres' }] }
];
/* Koningsbrug (snelle ronde en samen): twee wegen naar de brug; later komen er een boot en een oude poort bij. */
const KONINGSBRUG = { naam: 'Koningsbrug', thema: 'stad', plekken: 22, blikvangers: ['kasteel', 'stadspoort'],
  rivieren: [{ pts: [[680, -130], [665, -20], [640, 130], [655, 280], [640, 420], [655, 560], [645, 670]], breed: 46 }],
  paden: [
    [[-30, 140], [141, 125], [237, 158], [276, 277], [396, 320], [521, 260], [650, 286], [770, 280], [847, 189], [990, 150]],
    [[-30, 390], [130, 390], [276, 277], [396, 320], [521, 260], [650, 286], [770, 280], [860, 370], [990, 380]],
    [[644, 405], [540, 430], [407, 407], [396, 320], [521, 260], [650, 286], [770, 280], [847, 189], [990, 150]],
    [[480, 110], [470, 200], [521, 260], [650, 286], [770, 280], [860, 370], [990, 380]]],
  openingen: [{ pad: 2, wave: 5, soort: 'boot' }, { pad: 3, wave: 10, soort: 'poort' }] };

/* Welke paden zijn op wave n open? Paden zonder opening altijd. */
const openingVan = (L, pi) => (L.openingen || []).find(o => o.pad === pi);
function openPaden(L, n, aantal) { const uit = []; for (let i = 0; i < aantal; i++) { const o = openingVan(L, i); if (!o || n >= o.wave) uit.push(i); } return uit; }
/* Hang een padindeling aan een level: paden, plekken, openingen en zo nodig rivier en vulkaan. */
function metPaden(L, P) {
  L.paden = P.paden; L.plekken = P.plekken; L.openingen = P.openingen || []; if (P.plekkenXY) L.plekkenXY = P.plekkenXY;
  L.wereld = Object.assign({}, L.wereld); if (P.rivier) L.wereld.rivier = P.rivier; if (P.vulkaan) L.wereld.vulkaan = P.vulkaan;
  for (const v of ['rivieren', 'meren', 'zeevlak']) if (P[v]) L.wereld[v] = P[v]; L.lava = L.thema === 'vuur' && !P.koel; L.wolk = !!P.wolk; if (P.leven) L.leven = P.leven; if (P.bijzonder) L.bijzonder = P.bijzonder;
  return L;
}

/* ---------- bouwplaatsen ----------
   Kiest plekken op tactische waarde: hoeveel pad een toren daar raakt. Binnenbochten en stroken tussen twee padstukken scoren vanzelf hoog,
   en wat al gedekt is telt steeds minder, zodat ook de in- en uitgangen aan bod komen. Een level kan met plekkenXY eigen plekken opgeven. */
const PLEKAFSTAND = 70, PLEKBEREIK = 122;
function plekVrij(paden, nat, x, y) {
  if (x < 46 || x > W - 46 || y < 104 || y > H - 40) return false;
  if (y > 430 && (x < 334 || x > 760)) return false;      // onder de knoppen linksonder en rechtsonder bouw je niet
  if (nat && nat(x, y, 30)) return false;
  for (const p of paden) for (const q of p.pts) if ((q.x - x) ** 2 + (q.y - y) ** 2 < 47 * 47) return false;
  return true;
}
const PLEKKENMEER = 1.6, NAUW = 62;      // na de hoofdplekken komen er nog zoveel bij, om de blikvangers heen
function maakPlekken(paden, aantal, nat, L, w) {
  if (L && L.bijzonder) { const n0 = nat, b = L.bijzonder; nat = (x, y, m) => n0(x, y, m) || Math.hypot(x - b.x, (y - b.y) * 1.15) < 66 || Math.abs(x - b.x) < 44 && y < b.y && y > b.y - 60; }      // rond een bijzondere toren komt geen gewone bouwplaats
  const uit = [], ver = (x, y) => uit.every(q => (q.x - x) ** 2 + (q.y - y) ** 2 >= PLEKAFSTAND * PLEKAFSTAND);
  const neem = (x, y) => uit.push({ x: Math.round(x), y: Math.round(y), toren: null, eig: 0, nr: 0 });
  for (const [x, y] of (L && L.plekkenXY) || []) if (uit.length < aantal && ver(x, y)) neem(x, y);
  const vk = L && L.wereld && Array.isArray(L.wereld.vulkaan) ? L.wereld.vulkaan : null, mond = [];
  ((L && L.openingen) || []).forEach(o => { const a = paden[o.pad].pts[0]; mond.push([a.x, a.y - (o.soort === 'grot' || o.soort === 'poort' ? 34 : 0), 78]); });      // vrije ruimte voor grot, poort en boot
  const M = [];                                            // meetpunten langs elk pad
  paden.forEach((p, pi) => { const later = L && openingVan(L, pi); for (let d = 10; d < p.len; d += 15) { const q = puntOpPad(p, d); if (q.x > 6 && q.x < W - 6 && q.y > 30 && q.y < H - 6) M.push({ x: q.x, y: q.y, w: (p.len - d < 300 ? 1.35 : d < 200 ? .7 : 1) * (later ? .8 : 1), n: 0 }); } });
  const kand = [];
  for (let y = 104; y <= H - 40; y += 7) for (let x = 46; x <= W - 46; x += 7) {
    if (!plekVrij(paden, nat, x, y) || mond.some(m => (m[0] - x) ** 2 + (m[1] - y) ** 2 < m[2] * m[2])) continue;
    if (vk && Math.abs(vk[0] - x) < 122 && y > vk[1] - 130 && y < vk[1] + 34) continue;
    const raakt = M.filter(m => (m.x - x) ** 2 + (m.y - y) ** 2 < PLEKBEREIK * PLEKBEREIK); if (raakt.length < 6) continue;
    if (!raakt.some(m => (m.x - x) ** 2 + (m.y - y) ** 2 < 72 * 72)) continue;      // pal langs het pad, ook voor de kazerne
    kand.push({ x, y, raakt });
  }
  while (uit.length < aantal) {
    let best = null, bw = 0;
    for (const k of kand) {
      if (k.weg || (k.weg = !ver(k.x, k.y))) continue;
      let s = 0; for (const m of k.raakt) s += m.w / (1 + .75 * m.n);
      if (uit.some(q => Math.abs(q.y - k.y) < 9 && Math.abs(q.x - k.x) < 74)) s *= 1.1;      // liever een nette rij van twee of drie
      if (s > bw) { bw = s; best = k; }
    }
    if (!best) break;
    best.weg = true; for (const m of best.raakt) m.n++; neem(best.x, best.y);
  }
  let blik = null;
  if (L && L.thema && typeof plaatsBlikvangers === 'function') {
    blik = plaatsBlikvangers(L, paden, uit, nat, (w && w.openingen) || []); const doel = Math.round(aantal * PLEKKENMEER);
    const vrij = (x, y) => uit.every(q => Math.hypot(q.x - x, (q.y - y) * 1.06) >= NAUW) && blik.every(b => Math.hypot(b.x - x, (b.y - y) * 1.35) - 28 - (y < b.y && Math.abs(b.x - x) < b.r * .7 ? 14 : 0) >= b.r * .9);
    const extra = []; for (let y = 92; y <= H - 34; y += 6) for (let x = 40; x <= W - 40; x += 6) {
      if (!plekVrij(paden, nat, x, y) || mond.some(m => (m[0] - x) ** 2 + (m[1] - y) ** 2 < m[2] * m[2]) || !vrij(x, y)) continue;
      const raakt = M.filter(m => (m.x - x) ** 2 + (m.y - y) ** 2 < PLEKBEREIK * PLEKBEREIK); if (raakt.length < 5) continue;
      let d = 1e9; for (const m of raakt) d = Math.min(d, Math.hypot(m.x - x, m.y - y)); if (d > 96) continue; extra.push({ x, y, raakt, d });
    }
    while (uit.length < doel) {
      let best = null, bw = 0; for (const k of extra) { if (k.weg || (k.weg = !vrij(k.x, k.y))) continue; let s = 0; for (const m of k.raakt) s += m.w / (1 + .75 * m.n); s *= k.d < 66 ? 1.25 : 1; let buur = 1e9; for (const q of uit) buur = Math.min(buur, Math.hypot(q.x - k.x, q.y - k.y)); if (buur < 72) s *= 1.15; if (s > bw) { bw = s; best = k; } }
      if (!best) break; best.weg = true; for (const m of best.raakt) m.n++; neem(best.x, best.y);
    }
  }
  uit.sort((a, b) => a.x + a.y * .2 - b.x - b.y * .2);
  const lijst = uit.map((q, i) => (q.nr = i, q)); lijst.blik = blik; return lijst;
}
