/* Dijkwacht renderpijplijn: bouwstenen voor wezens die geen mens zijn.
   Vormen:   oog (oogbol met pupil en glimlichtje), oogOp (oog aan een bot met een vaste blik), tand, langs (richt een vorm), stok (staaf tussen twee punten), hoorn (taps en krom), pluk (vachtpluk), knots (knuppel met punten).
   Lijf:     poot (twee botten met ik-keten die de voet op de grond houdt), staart (ketting die nadeint), vleugel (arm en hand met vlieghuid).
   Loopjes:  draf (viervoeter), veelpoot (zes of acht poten), slag (vleugelslag).
   Sterven:  omval en rol (pose voor het gewricht 'wortel': het hele wezen valt om of rolt op zijn rug), wolkjes (rook of stof als effect), tril, totRust.
   Alles volgt de afspraken van figuur.js: +Y omhoog, +Z vooruit, +X de verre kant (L), -X de camerakant (R). */
import { THREE, bol, capsule, cilinder, kegel, pers, ring, groep, gloed, slang, kettingbotten, stof, leer, metaal, glans, lichtgevend, mat, TAU } from './figuur.js';
import { stap } from './animatie.js';

const V3 = THREE.Vector3, OP = new V3(0, 1, 0);

/** langs(vorm, richting): draai een vorm zo dat zijn +Y langs de richting wijst (kegels, capsules en cilinders liggen langs +Y). */
export function langs(vorm, richting) { vorm.quaternion.setFromUnitVectors(OP, new V3(richting[0], richting[1], richting[2]).normalize()); return vorm; }

/** stok(van, tot, r, materiaal): capsule tussen twee punten (botje, vinger, spriet). */
export function stok(van, tot, r, m, o) {
  const a = new V3(...van), d = new V3(...tot).sub(a), c = capsule(r, Math.max(.001, d.length()), m, o);
  c.position.copy(a).addScaledVector(d, .5); return langs(c, d.toArray());
}
/** hoorn(punten, stralen, materiaal): kromme, taps toelopende hoorn of slagtand langs een rij punten; stralen per punt. */
export function hoorn(punten, stralen, m) {
  const g = groep({});
  for (let i = 0; i < punten.length - 1; i++) {
    const a = new V3(...punten[i]), d = new V3(...punten[i + 1]).sub(a), c = cilinder(stralen[i + 1], stralen[i], d.length(), m, { zijden: 14 });
    c.position.copy(a).addScaledVector(d, .5); g.add(langs(c, d.toArray()));
    if (i) g.add(bol(stralen[i], m, { pos: punten[i] }));
  }
  return g;
}
/** oog(r, { wit, iris, pupil, spleet, glim, gloei, pos, rot, schaal }): oogbol die langs +Z kijkt. wit = kleur van de bol (ook voor gekleurde ogen),
    pupil = maat van de pupil (deel van r), spleet = smalle pupil, gloei = de bol geeft licht. */
export function oog(r, o = {}) {
  const wit = o.gloei ? lichtgevend(o.wit ?? 0xffffff, o.gloei) : glans(o.wit ?? 0xffffff, { ruw: .3 }), p = o.pupil ?? .55;
  return groep({ pos: o.pos, rot: o.rot, schaal: o.schaal },
    bol(r, wit, { schaduw: false }),
    p > 0 ? bol(r * p, glans(o.iris ?? 0x1b2440), { pos: [0, 0, r * (1 - .42 * p * .6)], schaal: [o.spleet ? .45 : 1, 1, .42], schaduw: false }) : null,
    o.glim === false ? null : bol(r * .22, lichtgevend(0xffffff, .9), { pos: [-r * .34, r * .4, r * .86], schaduw: false }));
}
/** oogOp(f, bot, plek, r, blik, o): hang een oog aan een bot en laat het in de rusthouding langs blik (modelruimte) kijken, hoe het bot ook gedraaid staat. */
export function oogOp(f, bot, plek, r, blik, o = {}) {
  f.wortel.updateMatrixWorld(true);
  const e = oog(r, o), Q = THREE.Quaternion; e.position.set(...plek);
  e.quaternion.copy(f.g[bot].getWorldQuaternion(new Q()).invert().multiply(f.wortel.getWorldQuaternion(new Q()))).multiply(new Q().setFromUnitVectors(new V3(0, 0, 1), new V3(...blik).normalize()));
  f.hang(bot, e); return e;
}
/** tand(r, h, { pos, naar, mat }): puntige tand of klauw; naar = richting van de punt (standaard omlaag). */
export function tand(r, h, o = {}) {
  const t = kegel(r, h, o.mat ?? mat(0xfff8e0, { ruw: .45 }), { zijden: 10, pos: o.pos, schaal: o.schaal });
  return langs(t, o.naar ?? [0, -1, 0]);
}
/** pluk(r, h, materiaal, { pos, naar, plat }): vachtpluk of stekel, een platte kegel die langs naar wijst. */
export function pluk(r, h, m, o = {}) {
  const t = kegel(r, h, m, { zijden: o.zijden ?? 8, pos: o.pos, schaal: [1, 1, o.plat ?? .6] });
  return langs(t, o.naar ?? [0, 1, 0]);
}
/** knots({ lengte, dik, hout, kop, punten, ijzer, banden }): knuppel langs +Y met de greep in de oorsprong (hang hem aan greepL of greepR). */
export function knots(o = {}) {
  const L = o.lengte ?? .8, dik = o.dik ?? .17, hout = leer(o.hout ?? 0x6b4526, { ruw: .8 }), kop = leer(o.kop ?? 0x7a5230, { ruw: .85 }), ijzer = o.ijzer ?? metaal(0xc9ced6), ky = L - dik * .55;
  const g = groep({},
    cilinder(dik * .42, dik * .26, L, hout, { pos: [0, L / 2 - .14, 0], zijden: 12 }), bol(dik * .34, hout, { pos: [0, -.15, 0] }),
    bol(dik, kop, { pos: [0, ky, 0], schaal: [1, 1.4, 1] }), bol(dik * .62, leer(o.licht ?? 0x94683e, { ruw: .85 }), { pos: [-dik * .42, ky + dik * .35, dik * .32], schaal: [1, 1.3, 1] }),
    o.banden === false ? null : ring(dik * .5, dik * .1, ijzer, { pos: [0, ky - dik * 1.15, 0], rot: [Math.PI / 2, 0, 0] }));
  const n = o.punten ?? 5;
  for (let i = 0; i < n; i++) {
    const h = i * 2.4 + .5, y = (i / Math.max(1, n - 1) - .45) * 1.5, r = [Math.cos(h) * Math.sqrt(Math.max(.05, 1 - (y * .62) ** 2)), y * .62, Math.sin(h) * Math.sqrt(Math.max(.05, 1 - (y * .62) ** 2))];
    g.add(tand(dik * .26, dik * .78, { mat: ijzer, pos: [r[0] * dik * 1.08, ky + r[1] * dik * 1.5, r[2] * dik * 1.08], naar: [r[0], r[1] * .8, r[2]] }));
  }
  g.add(tand(dik * .26, dik * .7, { mat: ijzer, pos: [0, ky + dik * 1.5, 0], naar: [0, 1, 0] }));
  return g;
}

/** poot(f, naam, ouder, heup, voet, { boven, onder, knik, richting, dik, mat, matOnder, matTeen, teen, dij }): een poot van twee botten.
    heup = plek in de ouder, voet = rustplek van de teen in modelruimte. Maakt de botten poot<naam>, knie<naam>, teen<naam> en de ik-keten stap<naam>,
    die altijd aan staat: de teen blijft op zijn plek op de grond en de knie buigt vanzelf. knik = kant waarheen de knie wijst (modelruimte):
    [0, 0, 1] voor een achterpoot, [0, 0, -1] voor een voorpoot, [zijde, 1, 0] voor een insectenpoot. dik = [boven, onder, teen] stralen. */
export function poot(f, naam, ouder, heup, voet, o = {}) {
  const zijde = Math.sign(heup[0]) || 1, boven = o.boven ?? .24, onder = o.onder ?? .24, dik = o.dik ?? [.09, .07, .09], m = o.mat ?? stof(0x8a6a4a), mo = o.matOnder ?? m;
  f.bot('poot' + naam, ouder, heup, { soort: 'schouder', zijde });
  f.bot('knie' + naam, 'poot' + naam, [0, -boven, 0], { soort: 'scharnier', richting: o.richting ?? ((o.knik ? o.knik[2] : 1) < 0 ? -1 : 1) });
  f.bot('teen' + naam, 'knie' + naam, [0, -onder, 0]);
  f.ik('stap' + naam, { boven: 'poot' + naam, onder: 'knie' + naam, eind: 'teen' + naam, knik: o.knik ?? [0, 0, 1], vloer: true, standaard: true, rustplek: voet });
  f.hang('poot' + naam, capsule(dik[0], boven, m, { pos: [0, -boven / 2, 0] }), o.dij ? bol(o.dij, m, { pos: [0, -boven * .15, 0], schaal: [.8, 1.15, 1.1] }) : null);
  f.hang('knie' + naam, capsule(dik[1], onder, mo, { pos: [0, -onder / 2, 0] }));
  f.hang('teen' + naam, o.teen === undefined ? bol(dik[2], o.matTeen ?? mo, { schaal: [1, .62, 1.35], pos: [0, 0, dik[2] * .3] }) : o.teen);
  return f;
}
/** staart(f, naam, ouder, plek, { n, lengte, stralen, mat, rust, krul, sleep, wind, golven, windZ, max, stijf, vorm }): staart, spriet of sliert
    die nadeint op de beweging van het lijf en in een lus zacht golft. Geeft de botnamen terug (naam1, naam2, ...). rust = stand van het eerste bot,
    krul = extra draaiing per volgend bot. Een bot wijst langs zijn +Y: rust [-1.5, 0, 0] wijst naar achteren, [1, 0, 0] schuin naar voren. */
export function staart(f, naam, ouder, plek, o = {}) {
  const n = o.n ?? 4, len = o.lengte ?? .16, botten = kettingbotten(f, naam, ouder, plek, n, len, { wijs: 1, rust: o.rust ?? [-1.4, 0, 0], krul: o.krul ?? [-.2, 0] });
  f.ketting(naam, { schakels: botten, wijs: 1, sleep: o.sleep ?? .12, traag: o.traag ?? .045, max: o.max ?? .7, wind: o.wind ?? .1, golven: o.golven ?? 1, windZ: o.windZ ?? 1.2, stijf: o.stijf });
  slang(f, botten, { stralen: o.stralen ?? [.08, .07, .05, .02], mat: o.mat ?? stof(0x8a6a4a), punt: [0, len, 0], vorm: o.vorm, zijden: o.zijden, stappen: o.stappen ?? 16 });
  return botten;
}
/** vleugel(f, 'L' of 'R', ouder, plek, { arm, hand, koorde, huid, vinger, klauw, dik, rust }): vleermuis- of drakenvleugel uit twee delen met vlieghuid
    en vingers. Maakt de botten vleugel<z> (schouder) en vleugeltip<z> (pols). De vleugel ligt in rust vlak, de spanwijdte langs X, de voorrand naar +Z.
    Pose: vleugelL [0, veeg, hoek] met hoek > 0 omhoog; voor R de tekens omgekeerd. Gebruik slag(q) voor een vleugelslag. */
export function vleugel(f, z, ouder, plek, o = {}) {
  const s = z === 'L' ? 1 : -1, a = o.arm ?? .45, b = o.hand ?? .55, k = o.koorde ?? .5, dik = o.dik ?? .03;
  const huid = o.huid ?? mat(0x7b4f9c, { ruw: .65 }), vinger = o.vinger ?? mat(0x4a2c66, { ruw: .6 });
  f.bot('vleugel' + z, ouder, plek, { rust: o.rust });
  f.bot('vleugeltip' + z, 'vleugel' + z, [s * a, 0, 0]);
  const vlak = punten => pers(punten.map(p => p.length > 2 ? [s * p[0], p[1], s * p[2], p[3]] : [s * p[0], p[1]]), dik, huid, { rand: dik * .3, rot: [Math.PI / 2, 0, 0] });      // omtrek (spanwijdte, koorde) plat in het XZ-vlak
  const T = [[b, .1 * k], [b * .8, -.72 * k], [b * .4, -.98 * k]];      // vingertoppen
  f.hang('vleugel' + z, vlak([[0, .24 * k], [a, .3 * k], [a, -.86 * k], [0, -.74 * k, a * .5, -.46 * k]]),
    stok([0, .012, .06 * k], [s * a, .012, .1 * k], dik * 1.25, vinger));
  f.hang('vleugeltip' + z, vlak([[0, .3 * k], [T[0][0], T[0][1]], [T[1][0], T[1][1], b * .74, -.2 * k], [T[2][0], T[2][1], b * .52, -.56 * k], [0, -.86 * k, b * .16, -.66 * k]]),
    ...T.map(t => stok([0, .012, .08 * k], [s * t[0] * .97, .012, t[1] * .97], dik * .8, vinger)),
    o.klauw === false ? null : tand(dik * 1.5, dik * 5, { pos: [0, .02, .34 * k], naar: [s * .2, .5, 1] }));
  return f;
}

/* ---------- loopjes ---------- */
/** draf(q, { pas, til, steun, achter, verzet }): viervoeter in draf, de diagonale paren tegelijk. Geeft de ik-poses stapVL, stapVR, stapAL, stapAR
    (poten gemaakt met poot() en de namen VL, VR, AL, AR). achter = eigen pas of til voor de achterpoten, verzet = hoeveel de achterpoten later zijn. */
export function draf(q, o = {}) {
  const v = { pas: o.pas ?? .36, til: o.til ?? .1, steun: o.steun ?? .5 }, a = { ...v, ...(o.achter || {}) }, d = o.verzet ?? 0;
  return { stapVL: stap(q, v), stapAR: stap(q + d, a), stapVR: stap(q + .5, v), stapAL: stap(q + .5 + d, a) };
}
/** veelpoot(q, paren, { pas, til, steun, golf }): looppas voor zes of acht poten met de namen L1, R1, L2, R2, ... (van voor naar achter).
    Buren wisselen elkaar af (bij zes poten de bekende driepoot); golf verschuift elk volgend paar een beetje. */
export function veelpoot(q, paren, o = {}) {
  const r = {}, v = { pas: o.pas ?? .26, til: o.til ?? .08, steun: o.steun ?? .5 };
  for (let i = 1; i <= paren; i++) { r['stapL' + i] = stap(q + (i % 2) * .5 + i * (o.golf ?? 0), v); r['stapR' + i] = stap(q + ((i + 1) % 2) * .5 + i * (o.golf ?? 0), v); }
  return r;
}
/** slag(q, { midden, uitslag, vouw, knik, veeg }): vleugelslag voor vleugels van vleugel(). q = 0 is de bovenste stand; de vleugeltip loopt achter. */
export function slag(q, o = {}) {
  const h = (o.midden ?? .3) + (o.uitslag ?? .7) * Math.cos(TAU * q), t = (o.vouw ?? .45) * Math.cos(TAU * (q - .22)) - (o.knik ?? .1), veeg = (o.veeg ?? .15) * Math.sin(TAU * q);
  return { vleugelL: [0, -veeg, h], vleugelR: [0, veeg, -h], vleugeltipL: [0, 0, t], vleugeltipR: [0, 0, -t] };
}

/* ---------- sterven en overgangen ----------
   Een sterfanimatie heet 'sterf' (een keer, 6 tot 10 beelden). Het spel speelt haar af op de plek waar de vijand viel en laat het laatste beeld vervagen.
   raak is hier het moment waarop het lijf de grond raakt (het spel maakt dan een stofwolkje; een herrijzer ligt vanaf dat beeld in zijn hoop).
   De pose mag het gewricht 'wortel' gebruiken: { r, p, s } draait, verplaatst en schaalt het hele wezen om het anker (de grond tussen de voeten). */
const klem01 = x => Math.min(1, Math.max(0, x)), glad = t => t * t * (3 - 2 * t);
function valhoek(q, o) {      // kantelhoek: de klap brengt hem uit balans, het vallen versnelt, hij veert een keer na
  const van = o.van ?? .2, tot = o.tot ?? .6, hoek = o.hoek ?? 1.5, schok = o.schok ?? .08, stuit = o.stuit ?? .08;
  if (q < van) return schok * Math.sin(Math.PI / 2 * q / Math.max(1e-6, van));
  if (q < tot) { const u = (q - van) / (tot - van); return schok + (hoek - schok) * u * u; }
  return hoek * (1 - stuit * Math.sin(Math.PI * klem01((q - tot) / Math.max(1e-6, 1 - tot) * 2.5)));
}
/** omval(q, { naar, hoek, van, tot, schok, stuit, draai, dik, schuif, sprong }): pose voor 'wortel' waarmee een rechtopstaand wezen omvalt.
    naar: 'achter' (standaard), 'voor', 'ver' (van de camera af) of 'camera'. van..tot = het stuk van de animatie waarin hij valt; tot is het moment van de klap op de grond.
    draai = hoe ver hij daarbij om zijn as draait (rad; < 0 naar de camera, dan valt hij achterover van de camera weg en blijft hij binnen de cel).
    dik = halve dikte van het lijf (zo hoog ligt het midden als hij plat ligt), schuif = [x, y, z] verplaatsing aan het eind, sprong = hoogte van een sprongetje onderweg. */
export function omval(q, o = {}) {
  const h = valhoek(q, o), w = klem01(h / (o.hoek ?? 1.5)), naar = o.naar ?? 'achter', tot = o.tot ?? .6;
  const r = naar === 'achter' ? [-h, 0, 0] : naar === 'voor' ? [h, 0, 0] : naar === 'ver' ? [0, 0, -h] : [0, 0, h];
  r[1] = (o.draai ?? 0) * glad(klem01(q / tot));
  const s = o.schuif || [0, 0, 0], sp = (o.sprong ?? 0) * Math.sin(Math.PI * klem01(q / tot));
  return { r, p: [s[0] * w, s[1] * w + (o.dik ?? 0) * Math.sin(Math.min(h, Math.PI / 2)) + sp, s[2] * w] };
}
/** rol(q, { hoek, kant, lijf, dik, van, tot, sprong, draai, schuif }): pose voor 'wortel' waarmee een dier op zijn zij (hoek rond 1.4) of op zijn rug (hoek PI) rolt
    en boven het anker blijft liggen. kant 1 = over de verre kant (buik en poten komen naar de camera), -1 = over de camerakant.
    lijf = hoogte van het midden van het lijf in rust, dik = halve dikte van het lijf (zo hoog ligt het midden na de rol). */
export function rol(q, o = {}) {
  const hoek = o.hoek ?? Math.PI, h = valhoek(q, { stuit: .05, schok: .05, ...o, hoek }), L = o.lijf ?? .4, dik = o.dik ?? .25, w = klem01(h / hoek), k = o.kant ?? 1;
  const tot = o.tot ?? .6, sp = (o.sprong ?? .15) * Math.sin(Math.PI * klem01(q / tot)), c = L + (dik - L) * glad(w), s = o.schuif || [0, 0, 0];
  return { r: [0, (o.draai ?? 0) * glad(klem01(q / tot)), -k * h], p: [-k * L * Math.sin(h) + s[0] * w, c - L * Math.cos(h) + sp + s[1] * w, s[2] * w] };
}
/** tril(q, vanaf, sterkte, tempo): stuiptrekking die na `vanaf` begint en uitdooft (voor poten en sprieten van een dier dat op zijn rug ligt). */
export const tril = (q, vanaf = .6, sterkte = 1, tempo = 5) => q < vanaf ? 0 : sterkte * Math.sin(TAU * tempo * (q - vanaf)) * (1 - klem01((q - vanaf) / (1 - vanaf))) ** .7;
/** wolkjes(f, naam, kleur, { n, plek, maat, hoog, spreid, sterkte, bot, kern }): rook, stof of sporen als effect (laag 1, zonder omlijning).
    Regelaar `naam` van 0 tot 1: de wolkjes dijen uit, stijgen en vervagen; op 0 en 1 zijn ze weg. */
export function wolkjes(f, naam, kleur, o = {}) {
  const n = o.n ?? 5, plek = o.plek ?? [0, .3, 0], maat = o.maat ?? .6, hoog = o.hoog ?? .5, spreid = o.spreid ?? .5, st = o.sterkte ?? .8;
  const lijst = Array.from({ length: n }, () => { const g = gloed(kleur, maat, 0, { kern: o.kern ?? 0 }); g.visible = false; f.hang(o.bot ?? 'wortel', g); return g; });
  f.regelaar(naam, 0, w => lijst.forEach((g, i) => {
    const a = i * 2.4 + .7, u = klem01(w * (1 + .2 * (i % 3)) - .07 * (i % 2)), r = spreid * (.2 + .8 * Math.sqrt(u));
    g.visible = w > .01 && u > .01 && u < .995;
    g.position.set(plek[0] + Math.cos(a) * r, plek[1] + hoog * u * (.5 + .5 * ((i * 7) % 5) / 4), plek[2] + Math.sin(a) * r * .8);
    g.scale.setScalar(maat * (.45 + .9 * u)); g.material.uniforms.sterkte.value = st * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** .7;
  }));
  return lijst;
}
/** totRust(pose, beelden, raak): laat een eenmalige animatie op haar laatste beeld precies in de eindhouding (q = 1) uitkomen, zonder het raakbeeld te verschuiven.
    Zo springt de figuur niet als het spel daarna het eerste beeld (de vechthouding) vasthoudt. */
export const totRust = (pose, beelden, raak = .5) => { const eind = (beelden - 1) / beelden; return (q, fig) => pose(q <= raak || eind <= raak ? q : Math.min(1, raak + (q - raak) * (1 - raak) / (eind - raak)), fig); };
