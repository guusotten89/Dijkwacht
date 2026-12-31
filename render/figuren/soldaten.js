/* Dijkwacht: de soldaten van de kazerne. Eigen ontwerp.
   soldaat-0 .. soldaat-5: zes trappen in oplopende rijkdom (rekruut met knots, wachter, schildknecht, krijger, gardist, dijkridder).
   soldaat-paladijn-0/1 en soldaat-berserker-0/1: de twee specialisaties van het vierde bouwniveau, elk gewoon en rijk.
   soldaat-boer: de tijdelijke versterking (boer met hooivork).
   Het wapen zit in de hand aan de camerakant (R), het schild aan de verre kant (L) en wordt naar voren gehouden. */
import { THREE, bol, bolkap, bolstuk, capsule, doos, cilinder, kegel, ring, draai, pers, buis, ster, groep, gloed, spoor, stof, leer, metaal, glans, lichtgevend, mat, TAU } from '../lib/figuur.js';
import { mens, gezicht, opHoofd } from '../lib/mens.js';
import { zwaard, schild, pluim, cape, riem, schouderstuk, GOUD, STAAL, DONKERSTAAL, LEER, HOUT } from '../lib/uitrusting.js';
import { knots, bijl, strijdhamer, hooivork, rondschild, openhelm, ketelhoed, muts, strohoed, haardos, snor, kinbaard, hoorns, opRomp, naad, hesje, rokje } from '../lib/uitrusting-troepen.js';
import { sleutels, meng, plus, adem, loopbenen, renbenen, renpas, golf, puls, klem, zacht, uit, aan, veer as veert, recht } from '../lib/animatie.js';
import { omval } from '../lib/wezen.js';
import { rondeoren } from '../lib/uitrusting-volken.js';

const PI = Math.PI, BLAUW = 0x2f58a8, ROOD = 0xd8402f, ROOM = 0xf0e6cc;

/* ================= houdingen: wapen rechts, schild (of vrije hand) links ================= */
/* Rennen: de soldaat stormt met 105 veldpunten per seconde over het veld. De ren heeft een zweeffase; het spel speelt hem af op afgelegde afstand
   (manifestveld pas, zie renpas), zodat een voet die op de grond staat op zijn plek in het veld blijft. De cyclus begint met het linkerbeen voor, net als de rusthouding. */
const REN = { pas: .6, steun: .3, til: .2, wip: .07, leun: .26, draai: .18 }, LOOPSNELHEID = 105;
/* Sneuvelen: de klap slaat de soldaat achterover. Het hele figuur kantelt om zijn voeten (omval, gewricht wortel) en schuift daarbij naar voren, zodat hij midden boven het anker blijft liggen. */
/* Het raakbeeld van sterf (4 van de 7) is het moment waarop hij de grond raakt: het spel maakt dan een stofwolkje. Het laatste beeld blijft staan terwijl het spel de figuur laat vervagen. */
const VAL = { van: 0, tot: 4 / 7, schok: .14, stuit: .07, dik: .27, draai: .12, schuif: [0, 0, .78] };
/* raakflits: een ster op de plek waar het wapen raakt (regelaar klap, effectlaag). */
function raakflits(f, bot, plek, maat = 1, kleur = 0xfff6d8) {
  const ster = gloed(kleur, 1, 0, { stralen: 4, kern: .22 }); ster.position.set(...plek); ster.visible = false; f.hang(bot, ster);
  f.regelaar('klap', 0, w => { ster.visible = w > .02; ster.scale.setScalar((.28 + .5 * w) * maat); ster.material.uniforms.sterkte.value = Math.min(1, w * 1.2); });
}
function wapenPoses(vrij) {      // vrij = linkerhand zonder schild
  const L = (doel, wijs, op) => vrij ? { doel: [doel[0] + .1, doel[1] - .1, doel[2] - .16], knik: [1, -.8, -.2] } : { doel, wijs, op: op || [0, 1, 0], knik: [1, -.8, -.2] };
  const R = (doel, wijs, knik, op) => ({ doel, wijs, knik: knik || [-1, -.5, -.5], ...(op ? { op } : {}) });
  const STA = {
    heup: { p: [0, -.04, 0], r: [.02, -.3, 0] }, romp: [.05, -.15, 0], hoofd: [-.1, .4, 0],
    stapL: [.03, 0, .15, 0, .15], stapR: [-.05, 0, -.12, 0, -.5],
    grijpR: R([-.5, 1.0, -.02], [-.28, .9, -.33]), grijpL: L([.2, .9, .42], [-.5, .1, .85])
  };
  return {
    STA,
    rust: q => plus(plus(STA, adem(q, 1)), { grijpR: [0, .012 * golf(q, -.1), 0], grijpL: [0, .01 * golf(q, -.15), 0] }),
    loop: q0 => {
      const q = q0 + .5, b = renbenen(q, REN), c = Math.cos(TAU * (q - .06)), w = REN.wip * Math.cos(2 * TAU * (q - .4));
      return { ...b, heup: plus(b.heup, { r: [0, -.25, 0] }), hoofd: plus(b.hoofd, [0, .32, 0]),
        grijpR: R([-.5 + .02 * golf(q), .96 + w, .04 - .2 * c], [-.34, .86, -.36 - .2 * c]),
        grijpL: L([.2, .9 + w, .46 + .1 * c], [-.5, .1, .85]) };
    },
    /* De houw blijft in het vlak van het beeld: geheven achter het hoofd, over de top, en gestrekt naar voren op borsthoogte. Het lijf blijft open naar de camera. */
    aanval: q => ({ ...sleutels(q, [
      [0, STA],
      [.22, { heup: { p: [0, -.06, -.08], r: [-.04, -.5, 0] }, romp: [-.12, -.35, 0], hoofd: [.04, .78, 0], stapL: [.03, 0, .13, 0, .15], stapR: [-.05, 0, -.14, 0, -.5],
        grijpR: R([-.5, 1.5, -.38], [-.2, .45, -.87], [-1, .3, -.3]), grijpL: L([.3, .95, .36], [-.3, .1, .95]) }, uit],
      [.35, { heup: { p: [0, -.05, .02], r: [.03, -.42, 0] }, romp: [.0, -.3, 0], hoofd: [0, .66, 0], stapL: [.03, .07, .24, -.2, .1], stapR: [-.05, 0, -.14, 0, -.5],
        grijpR: R([-.52, 1.64, .14], [.16, .98, .0], [-1, -.1, -.5]), grijpL: L([.36, .92, .28], [-.15, .1, 1]) }, aan],
      [.444, { heup: { p: [0, -.1, .12], r: [.1, -.32, 0] }, romp: [.16, -.26, 0], hoofd: [-.1, .5, 0], stapL: [.03, 0, .32, 0, .1], stapR: [-.05, 0, -.12, .25, -.5],
        grijpR: R([-.42, 1.03, .64], [.36, -.15, .92], [-1, -.3, -.2]), grijpL: L([.3, .86, .2], [-.42, .1, .9]) }, recht],
      [.6, { heup: { p: [0, -.12, .13], r: [.12, -.3, 0] }, romp: [.2, -.22, 0], hoofd: [-.12, .46, 0], stapL: [.03, 0, .32, 0, .1], stapR: [-.05, 0, -.12, .3, -.5],
        grijpR: R([-.36, .78, .66], [.42, -.5, .76], [-1, -.3, -.2]), grijpL: L([.3, .85, .18], [-.42, .1, .9]) }, uit],
      [.8, { heup: { p: [0, -.06, .03], r: [.05, -.3, 0] }, romp: [.08, -.18, 0], hoofd: [-.08, .42, 0], stapL: [.03, 0, .2, 0, .12], stapR: [-.05, 0, -.12, 0, -.5],
        grijpR: R([-.46, .84, .22], [-.05, .6, .78]), grijpL: L([.24, .9, .34], [-.46, .1, .88]) }, zacht],
      [.885, STA]]), veeg: q, klap: puls(q, .444, .035, .2) }),
    sterf: q => ({ ...sleutels(q, [
      [0, { heup: { p: [0, -.02, -.06], r: [-.25, -.35, 0] }, romp: [-.3, -.3, .08], hoofd: [-.32, .5, 0], stapL: [.03, .12, .3, -.5, .15], stapR: [-.05, 0, -.2, 0, -.5],
        grijpR: R([-.72, 1.42, -.2], [-.6, .75, -.2], [-1, .2, -.4]), grijpL: L([.5, 1.2, .3], [.2, .4, .9]) }],
      [.3, { heup: { p: [0, .03, 0], r: [-.12, -.1, 0] }, romp: [-.15, 0, 0], hoofd: [.3, .1, 0], stapL: [.05, .22, .3, -.6, .1], stapR: [-.05, .1, .12, -.4, -.3],
        grijpR: R([-.8, 1.3, .12], [-.7, .6, .3], [-1, .2, -.4]), grijpL: L([.66, 1.3, .25], [.3, .3, .9]) }, zacht],
      [4 / 7, { heup: { p: [0, 0, 0], r: [.05, 0, 0] }, romp: [-.05, 0, 0], hoofd: [.2, -.3, 0], stapL: [.06, 0, .3, -.5, .3], stapR: [-.08, 0, .22, -.5, -.4],
        grijpR: R([-.74, 1.0, .22], [-.5, .8, .3], [-1, -.3, -.4], [0, .3, 1]), grijpL: L([.34, 1.0, .46], [-.1, .3, .95]) }, aan],
      [.857, { heup: { p: [0, 0, 0], r: [0, 0, 0] }, romp: [-.06, 0, 0], hoofd: [.1, -.55, 0], stapL: [.06, 0, .04, -.2, .4], stapR: [-.08, 0, .03, -.28, -.5],
        grijpR: R([-.7, .95, -.06], [-.45, .88, .05], [-1, -.5, -.2], [0, 0, 1]), grijpL: L([.2, .9, .3], [-.1, .25, .96]) }, uit]]),
      wortel: omval(q, { ...VAL, schuif: [.14, 0, .78] }) })
  };
}
const MET_SCHILD = wapenPoses(false), ZONDER_SCHILD = wapenPoses(true);

/* ================= de zes trappen ================= */
function bouwSoldaat(trap) {
  const goud = metaal(GOUD), staal = metaal(STAAL), donker = metaal(DONKERSTAAL, { ruw: .4 }), malie = metaal(0x8792a3, { ruw: .58, metaal: .55 }), bruin = leer(0x7a4a22), donkerleer = leer(0x5a3a22);
  const blauw = stof(BLAUW, { ruw: .78 }), blauwD = stof(BLAUW, { ruw: .78, dubbel: true }), room = stof(ROOM, { ruw: .6 });
  const sier = trap >= 4 ? goud : donker, haar = [0x9a6a30, 0x6b4526, 0x4a3320, 0xb07a3a, 0x6b4526, 0x8a5a2c][trap];
  const K = [
    { lijf: stof(0x7f9bd0), mouw: stof(0x7f9bd0), onderarm: bruin, broek: stof(0x6b5a44), been: donkerleer, laars: donkerleer },
    { lijf: stof(0x3f63b0), mouw: stof(0x3f63b0), onderarm: bruin, broek: stof(0x5a4a3a), been: bruin, laars: donkerleer },
    { lijf: malie, mouw: malie, onderarm: bruin, hand: bruin, broek: malie, been: bruin, laars: donkerleer },
    { lijf: staal, mouw: malie, onderarm: staal, hand: donker, broek: malie, been: staal, laars: donker },
    { lijf: staal, mouw: staal, onderarm: staal, hand: donker, broek: malie, been: staal, laars: donker },
    { lijf: staal, mouw: staal, onderarm: staal, hand: donker, broek: staal, been: staal, laars: donker }
  ][trap];
  const f = mens({ kleur: K });
  gezicht(f, { wenkbrauw: haar, frons: .14, mond: 0xb0603a, oogmaat: 1.06, browdik: 1.1, blos: trap === 0 ? 0xf0a890 : null });
  if (trap < 2 || trap === 3) rondeoren(f, stof(0xf3cfa6), { maat: .1, hoek: 1.12, uit: 1.07 });      // ronde mensenoren (de andere helmen bedekken de oren)
  const c = f.kop.c, r = f.kop.r;

  if (trap === 0) {            // rekruut: leren wambuis over een blauw hemd, leren kapje, knots
    f.hang('romp', hesje(leer(0xa87844, { ruw: .7 })), riem({ mat: donkerleer, gesp: donker, straal: .325, plat: .84 }),
      naad([[0, .46], [0, .3], [0, .1]], .014, room, .034), ring(.2, .05, stof(0x7f9bd0), { pos: [0, .535, 0], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] }));
    for (const y of [.18, .28, .38]) f.hang('romp', doos(.1, .022, .02, room, { rond: .008, pos: opRomp(0, y, .03), schaduw: false }));
    f.hang('heup', rokje(leer(0xa87844, { ruw: .7, dubbel: true }), { lang: .2, wijd: .36 }), doos(.13, .15, .09, donkerleer, { rond: .03, pos: [-.27, -.06, .12] }));
    haardos(f, haar, { pony: .5, bakkebaard: true });
    muts(f, { kleur: leer(0x9a6c3c), rand: leer(0x5a3a22), diep: .86, omslag: .042, schuin: -.2 });
    f.hang('elleboogL', ring(.094, .024, donkerleer, { pos: [0, -.14, 0], rot: [PI / 2, 0, 0] }));
    f.hang('greepR', knots({ lengte: .62 }));
  } else if (trap === 1) {     // wachter: doorgestikt blauw wambuis, ijzeren kap, kort zwaard en een houten rondschild
    f.hang('romp', riem({ mat: donkerleer, gesp: donker, straal: .31, plat: .84 }), ring(.2, .055, stof(0x2f4e96), { pos: [0, .535, 0], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] }));
    for (const x of [-.15, 0, .15]) f.hang('romp', naad([[x * .8, .5], [x, .3], [x, .08]], .012, stof(0x2a4688), .006));
    f.hang('heup', rokje(stof(0x3f63b0, { dubbel: true }), { lang: .22, wijd: .36 }));
    haardos(f, haar, { bakkebaard: true });
    openhelm(f, { voor: .98, open: 1.5, diep: 1.4, rand: donker, knop: donker });
    f.hang('greepR', zwaard({ lengte: .6, breedte: .15, goud: donker }));
  } else if (trap === 2) {     // schildknecht: maliënkolder met blauwe wapenrok, helm met neusstuk
    f.hang('romp', hesje(blauw), riem({ gesp: donker, straal: .325, plat: .84 }), naad([[-.17, .4], [0, .24], [.17, .4]], .03, room, .03));
    f.hang('heup', rokje(blauwD, { lang: .26 }));
    openhelm(f, { voor: 1.06, open: 1.02, diep: 2.0, neus: true, rand: donker });
    f.hang('greepR', zwaard({ lengte: .72, goud: donker }));
  } else {                     // krijger, gardist, dijkridder: plaatharnas in oplopende rijkdom
    f.hang('romp', riem({ gesp: trap >= 4 ? goud : donker, straal: .31, plat: .84 }), ring(.2, .06, staal, { pos: [0, .535, 0], rot: [PI / 2, 0, 0], schaal: [1, .85, 1] }),
      naad([[-.17, .42], [0, .26], [.17, .42]], .028, trap >= 5 ? goud : room, .008));
    if (trap >= 5) f.hang('romp', naad([[-.12, .3], [0, .16], [.12, .3]], .024, goud, .008));
    f.hang('heup', rokje(blauwD, { lang: .27 }));
    if (trap >= 4) f.hang('heup', ring(.37, .022, goud, { pos: [0, -.265, 0], rot: [PI / 2, 0, 0], schaal: [1, .86, 1] }));
    for (const [z, s] of [['L', 1], ['R', -1]]) {
      f.hang('arm' + z, schouderstuk(s, { rand: sier, straal: [.15, .168, .185][trap - 3], knop: trap >= 5 ? goud : null }));
      if (trap >= 4) f.hang('elleboog' + z, bol(.085, staal, { pos: [0, .01, -.03] }), cilinder(.12, .098, .11, staal, { pos: [0, -.15, 0] }), ring(.12, .02, goud, { pos: [0, -.1, 0], rot: [PI / 2, 0, 0] }));
      f.hang('knie' + z, bol(.09, trap >= 5 ? goud : staal, { pos: [0, -.01, .07], schaal: [1, 1.1, .8] }));
    }
    if (trap === 3) ketelhoed(f, { rand: donker, hoek: .8, luifel: .62, schuin: -.36 });      // hoog op het hoofd en achterover, zodat het gezicht van boven zichtbaar blijft
    else {
      openhelm(f, { voor: 1.08, open: .8, diep: 2.2, rand: goud, kam: trap >= 5 ? goud : staal });
      const pm = trap >= 5 ? 1.12 : .72;
      pluim(f, 'pluim', 'hoofd', [0, c[1] + r * .96, -.1], { n: 4, lengte: .17 * pm, stralen: [.07, .17, .2, .17, .06].map(x => x * pm), kleur: ROOD });
    }
    if (trap >= 5) { cape(f, 'cape', 'romp', [0, .5, -.2], { lengte: .17, kleur: ROOD, breedtes: [.24, .33, .39, .42, .43] }); f.hang('romp', bol(.055, goud, { pos: [-.17, .5, .13] }), bol(.055, goud, { pos: [.17, .5, .13] })); }
    f.hang('greepR', zwaard({ lengte: [.8, .86, .95][trap - 3], goud: trap >= 4 ? goud : donker, gloei: trap >= 5 ? 0xbfe4ff : null, kling: trap >= 5 ? metaal(0xeaf6ff, { ruw: .2, gloei: .22, gloeikleur: 0x8fd0ff }) : undefined }));
  }
  if (trap >= 1) {
    f.bot('schild', 'handL', [0, -.02, .06]);
    f.hang('schild', trap === 1 ? rondschild({ straal: .3, veld: 0xa87844, planken: true, knop: donker })
      : trap === 2 ? rondschild({ straal: .35, veld: BLAUW, rand: staal, kruis: ROOM, knop: staal })
      : schild({ breed: [.6, .66, .74][trap - 3], hoog: [.74, .8, .94][trap - 3], veld: BLAUW, band: ROOM, rand: trap >= 4 ? goud : donker, knop: trap >= 4 ? goud : staal, klinknagels: trap >= 5 ? goud : null }));
  }
  const P = trap ? MET_SCHILD : ZONDER_SCHILD, top = trap === 0 ? .78 : [0, .78, .9, .98, 1.04, 1.13][trap];
  raakflits(f, 'greepR', [0, top * .82, 0], trap >= 5 ? 1.15 : 1, trap >= 5 ? 0xe6f4ff : 0xfff6d8);
  f.klaar();
  spoor(f, 'veeg', P.aanval, 'greepR', [0, .2, 0], [0, top, 0], .22, .6, { kleur: trap >= 5 ? 0xd8efff : 0xffffff, dekking: trap >= 3 ? 1 : .9, staart: .22 });
  return f;
}

/* ================= paladijn: wit en goud, strijdhamer, hoog schild, blauwe mantel ================= */
function bouwPaladijn(rijk) {
  const goud = metaal(GOUD), licht = metaal(0xe6ebf2, { ruw: .32 }), donker = metaal(DONKERSTAAL, { ruw: .4 }), wit = stof(0xf4f0e4, { ruw: .7 }), witD = stof(0xf4f0e4, { ruw: .7, dubbel: true }), malie = metaal(0x9aa4b4, { ruw: .55, metaal: .55 });
  const f = mens({ kleur: { lijf: licht, mouw: licht, onderarm: licht, hand: donker, broek: malie, been: licht, laars: licht } });
  gezicht(f, { wenkbrauw: 0xc9a05a, frons: .08, mond: 0xb0603a, oogmaat: 1.06 });
  const c = f.kop.c, r = f.kop.r;
  f.hang('romp', hesje(wit), riem({ mat: stof(0x3f5aa8, { ruw: .6 }), gesp: goud, straal: .325, plat: .84 }),
    naad([[0, .46], [0, .14]], .03, goud, .03), naad([[-.13, .34], [.13, .34]], .03, goud, .03));
  f.hang('heup', rokje(witD, { lang: .3, wijd: .38 }), ring(.38, .024, goud, { pos: [0, -.295, 0], rot: [PI / 2, 0, 0], schaal: [1, .86, 1] }));
  for (const [z, s] of [['L', 1], ['R', -1]]) {
    f.hang('arm' + z, schouderstuk(s, { mat: rijk ? goud : licht, rand: goud, straal: rijk ? .185 : .17, knop: rijk ? metaal(0xfff0c0) : null }));
    f.hang('elleboog' + z, cilinder(.12, .098, .11, licht, { pos: [0, -.15, 0] }), ring(.12, .02, goud, { pos: [0, -.1, 0], rot: [PI / 2, 0, 0] }));
    f.hang('knie' + z, bol(.09, goud, { pos: [0, -.01, .07], schaal: [1, 1.1, .8] }));
  }
  openhelm(f, { staal: metaal(0xf0c444, { ruw: .35 }), voor: 1.08, open: .82, diep: 2.2, rand: metaal(0xfff0c0, { ruw: .3 }), kam: metaal(0xfff0c0, { ruw: .3 }) });
  const pm = rijk ? 1.1 : .78;
  pluim(f, 'pluim', 'hoofd', [0, c[1] + r * .96, -.1], { n: 4, lengte: .17 * pm, stralen: [.07, .17, .2, .17, .06].map(x => x * pm), kleur: 0xffffff });
  cape(f, 'cape', 'romp', [0, .5, -.2], { lengte: rijk ? .225 : .19, kleur: 0x3f5aa8 });
  f.hang('romp', bol(.055, goud, { pos: [-.17, .5, .13] }), bol(.055, goud, { pos: [.17, .5, .13] }));
  f.hang('greepR', strijdhamer({ lengte: .8, goud, gloei: rijk ? 0xfff0b0 : null }));
  f.bot('schild', 'handL', [0, -.02, .06]);
  const sb = .7, sh = rijk ? .98 : .9;
  f.hang('schild', schild({ breed: sb, hoog: sh, veld: 0xf4f0e4, rand: goud, knop: goud, klinknagels: rijk ? goud : null }),
    doos(.07, sh * .66, .03, goud, { rond: .012, pos: [0, -sh * .02, .066] }), doos(sb * .62, .07, .03, goud, { rond: .012, pos: [0, sh * .21, .066] }));
  const klap = gloed(0xfff2c0, 1, 0, { stralen: 6, kern: .2 }); klap.position.set(-.05, .8, 0); f.hang('greepR', klap);
  f.regelaar('klap', 0, w => { klap.visible = w > .02; klap.scale.setScalar(.45 + (rijk ? 1.25 : .95) * w); klap.material.uniforms.sterkte.value = Math.min(1, w); });
  f.klaar();
  spoor(f, 'veeg', MET_SCHILD.aanval, 'greepR', [0, .3, 0], [0, .98, 0], .22, .6, { kleur: 0xfff0c0, dekking: 1, staart: .22 });
  return f;
}

/* ================= berserker: twee bijlen, gehoornde kap, bont ================= */
const B_R = (doel, wijs, knik) => ({ doel, wijs, knik: knik || [-1, -.5, -.5] }), B_L = (doel, wijs, knik) => ({ doel, wijs, knik: knik || [1, -.5, -.5] });
const B_STA = {
  heup: { p: [0, -.09, 0], r: [.1, -.28, 0] }, romp: [.14, -.12, 0], hoofd: [-.18, .38, 0],
  stapL: [.07, 0, .18, 0, .15], stapR: [-.09, 0, -.14, 0, -.5],
  grijpR: B_R([-.56, .92, .06], [-.4, .85, -.2]), grijpL: B_L([.44, .96, .34], [.3, .9, .2])
};
const B_REN = { pas: .64, steun: .28, til: .23, wip: .085, leun: .36, draai: .22 };
const BERSERKER = {
  rust: q => plus(plus(B_STA, adem(q, 1.5)), { grijpR: [0, .02 * golf(q, -.1), 0], grijpL: [0, .02 * golf(q, .15), 0], heup: { p: [0, -.012 * golf(q, .2), 0] } }),
  loop: q0 => {
    const q = q0 + .5, b = renbenen(q, B_REN), c = Math.cos(TAU * (q - .06)), w = B_REN.wip * Math.cos(2 * TAU * (q - .39));
    return { ...b, heup: plus(b.heup, { r: [0, -.22, 0] }), hoofd: plus(b.hoofd, [0, .3, 0]),
      grijpR: B_R([-.56, .98 + w, -.02 - .26 * c], [-.4, .8, -.35 - .25 * c]),
      grijpL: B_L([.44, 1.02 + w, .22 + .24 * c], [.3, .85, .1 + .28 * c]) };
  },
  aanval: q => ({ ...sleutels(q, [
    [0, B_STA],
    [.18, { heup: { p: [0, -.08, -.07], r: [-.05, -.6, 0] }, romp: [-.14, -.4, 0], hoofd: [.06, .8, 0], stapL: [.07, 0, .16, 0, .15], stapR: [-.09, 0, -.14, 0, -.5],
      grijpR: B_R([-.44, 1.52, -.32], [-.25, .45, -.85], [-1, .3, -.3]), grijpL: B_L([.5, 1.05, .2], [.5, .8, -.2]) }, uit],
    [.3, { heup: { p: [0, -.1, .03], r: [.06, -.15, 0] }, romp: [.1, .08, 0], hoofd: [0, .15, 0], stapL: [.07, .06, .26, -.2, .1], stapR: [-.09, 0, -.14, 0, -.5],
      grijpR: B_R([-.62, 1.3, .16], [-.45, .65, .6], [-1, -.2, -.5]), grijpL: B_L([.5, 1.3, -.05], [.4, .6, -.65], [1, .3, -.3]) }, aan],
    [.375, { heup: { p: [0, -.13, .1], r: [.16, -.05, 0] }, romp: [.32, .12, 0], hoofd: [-.16, .22, 0], stapL: [.07, 0, .32, 0, .1], stapR: [-.09, 0, -.14, .25, -.5],
      grijpR: B_R([-.2, .92, .64], [.3, -.42, .85], [-1, -.3, -.2]), grijpL: B_L([.46, 1.45, -.12], [.35, .5, -.75], [1, .3, -.3]) }, recht],
    [.56, { heup: { p: [0, -.14, .11], r: [.18, -.3, 0] }, romp: [.36, -.3, 0], hoofd: [-.18, .55, 0], stapL: [.07, 0, .32, 0, .1], stapR: [-.09, 0, -.14, .3, -.5],
      grijpR: B_R([-.4, .62, .3], [.1, -.5, .6], [-1, -.3, -.2]), grijpL: B_L([.18, .95, .68], [-.35, -.4, .85], [1, -.3, -.2]) }, aan],
    [.76, { heup: { p: [0, -.11, .05], r: [.12, -.3, 0] }, romp: [.2, -.2, 0], hoofd: [-.14, .45, 0], stapL: [.07, 0, .24, 0, .12], stapR: [-.09, 0, -.14, 0, -.5],
      grijpR: B_R([-.52, .78, .12], [-.2, .5, .3]), grijpL: B_L([.3, .8, .55], [-.1, .2, .9]) }, uit],
    [.87, B_STA]]), veeg: q, veegL: q }),
  sterf: q => ({ ...sleutels(q, [
    [0, { heup: { p: [0, -.02, -.06], r: [-.28, -.3, 0] }, romp: [-.32, -.25, .1], hoofd: [-.36, .45, 0], stapL: [.07, .14, .32, -.5, .15], stapR: [-.09, 0, -.2, 0, -.5],
      grijpR: B_R([-.74, 1.46, -.2], [-.6, .75, -.25], [-1, .2, -.4]), grijpL: B_L([.66, 1.5, .0], [.5, .8, -.2], [1, .2, -.4]) }],
    [.3, { heup: { p: [0, .03, 0], r: [-.12, -.1, 0] }, romp: [-.15, 0, 0], hoofd: [.3, .1, 0], stapL: [.07, .24, .3, -.6, .1], stapR: [-.07, .1, .12, -.4, -.3],
      grijpR: B_R([-.82, 1.3, .12], [-.75, .55, .3], [-1, .2, -.4]), grijpL: B_L([.8, 1.34, .1], [.75, .6, .2], [1, .2, -.4]) }, zacht],
    [4 / 7, { heup: { p: [0, 0, 0], r: [.05, 0, 0] }, romp: [-.05, 0, 0], hoofd: [.2, -.3, 0], stapL: [.08, 0, .32, -.5, .3], stapR: [-.1, 0, .24, -.5, -.4],
      grijpR: { ...B_R([-.76, 1.02, .24], [-.5, .8, .3], [-1, -.3, -.4]), op: [0, .3, 1] }, grijpL: { ...B_L([.74, 1.1, .24], [.5, .8, .3], [1, -.3, -.4]), op: [0, .3, 1] } }, aan],
    [.857, { heup: { p: [0, 0, 0], r: [0, 0, 0] }, romp: [-.06, 0, 0], hoofd: [.1, -.55, 0], stapL: [.09, 0, .04, -.2, .45], stapR: [-.11, 0, .03, -.28, -.55],
      grijpR: { ...B_R([-.72, .96, -.06], [-.5, .86, .05], [-1, -.5, -.2]), op: [0, 0, 1] }, grijpL: { ...B_L([.72, 1.04, -.04], [.55, .83, .05], [1, -.5, -.2]), op: [0, 0, 1] } }, uit]]),
    wortel: omval(q, { ...VAL, schuif: [.05, 0, 1.0] }) })
};
function bouwBerserker(rijk) {
  const ijzer = metaal(0x6f7888, { ruw: .5 }), donkerleer = leer(0x4a2e1c), bont = stof(0x6b4a2c, { ruw: 1 }), rood = stof(0xb0301f, { ruw: .8 }), goud = metaal(GOUD), huid = stof(0xf0c49a);
  const f = mens({ kleur: { lijf: rood, mouw: huid, onderarm: donkerleer, broek: stof(0x4a3a30), been: stof(0x6b4a2c, { ruw: 1 }), laars: donkerleer }, maat: { buik: 1.1 } });
  gezicht(f, { wenkbrauw: 0x9a6a2c, frons: .34, browdik: 1.5, browmaat: 1.15, mond: 0x8a3a2a, oogmaat: 1.0 });
  const c = f.kop.c, r = f.kop.r;
  for (const s of [1, -1]) f.hang('hoofd', doos(.03, .15, .02, stof(0x2f58a8), { rond: .01, pos: opHoofd(f, s * .78, -.12, 1.0), rot: [0, s * .78, s * .25], schaduw: false }));      // strepen op de wangen
  kinbaard(f, 0xc9984a, { lengte: .1, breed: .8 });      // korte stoppelbaard en wild blond haar: een mens, geen dwerg
  haardos(f, 0xc9984a, { achter: 2.25, opening: 2.1, bakkebaard: true }); f.hang('hoofd', bol(.3, stof(0xc9984a, { ruw: .8 }), { pos: [0, c[1] - .24, -.2], schaal: [1.15, 1.1, .6] }));
  // gehoornde kap van leer met een ijzeren band
  f.hang('hoofd', groep({ pos: c }, bolkap(r + .036, rijk ? ijzer : donkerleer, { hoek: 1.0, schaal: [1, .97, 1] }), ring((r + .036) * Math.sin(.98) + .004, .034, rijk ? goud : ijzer, { pos: [0, (r + .036) * Math.cos(.98) * .97, 0], rot: [PI / 2, 0, 0] })));
  f.g.hoofd.children[f.g.hoofd.children.length - 1].rotation.x = -.14;
  hoorns(f, { maat: rijk ? 1.2 : 1 });
  // rood hes, brede riem, bontkraag, armbanden
  f.hang('romp', riem({ mat: donkerleer, gesp: rijk ? goud : ijzer, straal: .335, plat: .84, dik: .055 }), buis([[-.26, .5, .1], [-.1, .38, .26], [.1, .2, .285], [.26, .06, .23]], .034, donkerleer));
  for (const [x, y, z, m] of [[-.3, .5, .02, .17], [-.15, .53, .14, .15], [.02, .54, .17, .15], [.18, .53, .13, .15], [.31, .5, .02, .17], [.2, .53, -.14, .16], [0, .54, -.18, .17], [-.2, .53, -.14, .16]]) f.hang('romp', bol(m, bont, { pos: [x, y, z], schaal: [1, .7, 1] }));
  f.hang('heup', rokje(stof(0xb0301f, { ruw: .8, dubbel: true }), { lang: .22, wijd: .39 }), rokje(stof(0x6b4a2c, { ruw: 1, dubbel: true }), { lang: .3, wijd: .385, start: 1.9, boog: 2.5 }));
  for (const z of ['L', 'R']) {
    f.hang('arm' + z, ring(.105, .026, rijk ? goud : ijzer, { pos: [0, -.14, 0], rot: [PI / 2, 0, 0] }));
    f.hang('knie' + z, ring(.125, .04, bont, { pos: [0, -.02, 0], rot: [PI / 2, 0, 0] }));
  }
  const blad = rijk ? metaal(0xe9eef5, { ruw: .2 }) : metaal(0xc3ccd8, { ruw: .3 });
  f.hang('greepR', bijl({ lengte: .68, baard: rijk ? .36 : .3, blad, punt: rijk, band: rijk ? goud : undefined }));
  f.hang('greepL', bijl({ lengte: .62, baard: rijk ? .33 : .27, blad, punt: rijk, band: rijk ? goud : undefined }));
  f.regelaar('veegL', -1, () => {});
  f.klaar();
  spoor(f, 'veeg', BERSERKER.aanval, 'greepR', [-.1, .3, 0], [-.3, .78, 0], .18, .5, { kleur: rijk ? 0xffd8a0 : 0xffffff, dekking: .9, staart: .2 });
  spoor(f, 'veegL', BERSERKER.aanval, 'greepL', [-.1, .28, 0], [-.28, .72, 0], .38, .66, { kleur: rijk ? 0xffd8a0 : 0xffffff, dekking: .9, staart: .2 });
  return f;
}

/* ================= boer: strohoed, klompen en een hooivork ================= */
const V_L = af => ({ doel: [0, af, 0], in: 'greepR', knik: [1, -.8, -.2] });
const V_STA = {
  heup: { p: [0, -.04, 0], r: [.03, -.35, 0] }, romp: [.06, -.2, 0], hoofd: [-.08, .5, 0],
  stapL: [.03, 0, .16, 0, .15], stapR: [-.05, 0, -.13, 0, -.5],
  grijpR: { doel: [-.3, .8, -.15], wijs: [.45, .4, .8], knik: [-1, -.3, -.6] }, grijpL: V_L(.5)
};
const V_REN = { pas: .58, steun: .3, til: .2, wip: .075, leun: .24, draai: .16 };
const BOER = {
  rust: q => plus(plus(V_STA, adem(q, 1.1)), { grijpR: [0, .014 * golf(q, -.1), 0] }),
  loop: q0 => {
    const q = q0 + .5, b = renbenen(q, V_REN), c = Math.cos(TAU * (q - .06)), w = V_REN.wip * Math.cos(2 * TAU * (q - .4));
    return { ...b, heup: plus(b.heup, { r: [0, -.3, 0] }), hoofd: plus(b.hoofd, [0, .36, 0]),
      grijpR: { doel: [-.3, .8 + w, -.13 - .1 * c], wijs: [.45, .42 + .06 * c, .78], knik: [-1, -.3, -.6] }, grijpL: V_L(.5) };
  },
  aanval: q => sleutels(q, [
    [0, V_STA],
    [.22, { heup: { p: [0, -.07, -.08], r: [0, -.6, 0] }, romp: [-.06, -.4, 0], hoofd: [0, .85, 0], stapL: [.03, 0, .14, 0, .15], stapR: [-.05, 0, -.15, 0, -.5],
      grijpR: { doel: [-.36, .86, -.42], wijs: [.36, .22, .9], knik: [-1, -.2, -.7] }, grijpL: V_L(.58) }, uit],
    [.375, { heup: { p: [0, -.1, .12], r: [.14, -.2, 0] }, romp: [.3, -.05, 0], hoofd: [-.2, .3, 0], stapL: [.03, 0, .32, 0, .1], stapR: [-.05, 0, -.15, .25, -.5],
      grijpR: { doel: [-.16, .92, .3], wijs: [.22, -.02, .97], knik: [-1, -.4, -.3] }, grijpL: V_L(.36) }, aan],
    [.55, { heup: { p: [0, -.1, .13], r: [.15, -.18, 0] }, romp: [.32, -.02, 0], hoofd: [-.2, .28, 0], stapL: [.03, 0, .32, 0, .1], stapR: [-.05, 0, -.15, .28, -.5],
      grijpR: { doel: [-.15, .9, .33], wijs: [.22, -.08, .97], knik: [-1, -.4, -.3] }, grijpL: V_L(.36) }, veert],
    [.72, { heup: { p: [0, -.06, .03], r: [.06, -.3, 0] }, romp: [.1, -.15, 0], hoofd: [-.1, .45, 0], stapL: [.03, 0, .2, 0, .12], stapR: [-.05, 0, -.13, 0, -.5],
      grijpR: { doel: [-.28, .82, -.05], wijs: [.4, .28, .87], knik: [-1, -.3, -.6] }, grijpL: V_L(.46) }, zacht],
    [.87, V_STA]]),
  sterf: q => ({ ...sleutels(q, [      // de hooivork vliegt omhoog en komt naast hem neer
    [0, { heup: { p: [0, -.02, -.06], r: [-.25, -.35, 0] }, romp: [-.3, -.3, .08], hoofd: [-.32, .5, 0], stapL: [.03, .12, .3, -.5, .15], stapR: [-.05, 0, -.2, 0, -.5],
      grijpR: { doel: [-.6, 1.35, -.1], wijs: [.1, .9, .4], knik: [-1, .2, -.4] }, armL: [-.6, .9, 0], elleboogL: .4 }],
    [.3, { heup: { p: [0, .03, 0], r: [-.12, -.1, 0] }, romp: [-.15, 0, 0], hoofd: [.3, .1, 0], stapL: [.05, .22, .3, -.6, .1], stapR: [-.05, .1, .12, -.4, -.3],
      grijpR: { doel: [-.78, 1.3, .12], wijs: [-.3, .9, .3], knik: [-1, .2, -.4] }, armL: [.6, 1.2, 0], elleboogL: .3 }, zacht],
    [4 / 7, { heup: { p: [0, 0, 0], r: [.05, 0, 0] }, romp: [-.05, 0, 0], hoofd: [.2, -.3, 0], stapL: [.06, 0, .3, -.5, .3], stapR: [-.08, 0, .22, -.5, -.4],
      grijpR: { doel: [-.72, 1.0, .2], wijs: [-.3, .9, .25], knik: [-1, -.3, -.4] }, armL: [.5, 1.25, 0], elleboogL: .3 }, aan],
    [.857, { heup: { p: [0, 0, 0], r: [0, 0, 0] }, romp: [-.06, 0, 0], hoofd: [.1, -.55, 0], stapL: [.06, 0, .04, -.2, .4], stapR: [-.08, 0, .03, -.28, -.5],
      grijpR: { doel: [-.68, .82, -.08], wijs: [-.2, .97, .04], knik: [-1, -.5, -.2], op: [0, 0, 1] }, armL: [.1, 1.15, 0], elleboogL: .35 }, uit]]),
    wortel: omval(q, { ...VAL, schuif: [.05, 0, .98] }) })
};
function bouwBoer() {
  const bruin = stof(0xb98a4a, { ruw: .9 }), klomp = leer(0xe8c45a, { ruw: .5 });
  const f = mens({ kleur: { lijf: bruin, mouw: stof(0xe8dcc0), onderarm: stof(0xe8dcc0), broek: stof(0x4f6590), been: stof(0x4f6590), laars: klomp } });
  gezicht(f, { wenkbrauw: 0x8a5a2c, frons: .16, mond: 0xb0603a, oogmaat: 1.06, blos: 0xf0a890 });
  haardos(f, 0x8a5a2c, { pony: .5, bakkebaard: true }); rondeoren(f, stof(0xf3cfa6), { maat: .1, hoek: 1.12, uit: 1.07 });
  strohoed(f);
  f.hang('romp', hesje(bruin, { uit: .012 }), riem({ mat: leer(0x5a3a22), gesp: metaal(DONKERSTAAL), straal: .32, plat: .84 }),
    ring(.21, .06, stof(0xcf4034, { ruw: .7 }), { pos: [0, .53, 0], rot: [PI / 2, 0, 0], schaal: [1, .88, 1] }), kegel(.09, .16, stof(0xcf4034, { ruw: .7 }), { pos: opRomp(.03, .44, .03), rot: [PI, 0, .1] }),
    buis([[-.2, .5, .17], [-.19, .3, .26], [-.19, .08, .25]], .028, leer(0x6b4526)), buis([[.2, .5, .17], [.19, .3, .26], [.19, .08, .25]], .028, leer(0x6b4526)));
  f.hang('heup', rokje(stof(0xb98a4a, { ruw: .9, dubbel: true }), { lang: .2, wijd: .36 }));
  for (const z of ['L', 'R']) f.hang('voet' + z, kegel(.075, .16, klomp, { pos: [0, .04, .27], rot: [PI / 2 - .5, 0, 0], zijden: 10 }));
  f.hang('greepR', hooivork({ lengte: .95 }));
  return f.klaar();
}

/* ================= de lijst ================= */
/* loop: het manifestveld pas zegt hoeveel veldpunten een rencyclus aflegt; het spel speelt de loop af op afgelegde afstand. De fps hoort bij de gewone snelheid. */
/* kijk: hoofd iets naar de camera en omhoog, zodat het gezicht onder helm of hoed leesbaar is (bij sterven niet: daar is het hoofd al los gezet). */
const kijk = pose => q => plus(pose(q), { hoofd: [-.07, -.3, 0] });
const soldaat = (id, bouw, P, o = {}) => {
  const veld = { hoogte: o.hoogte ?? 23, kruin: 2.02 }, pas = renpas(o.ren ?? REN, veld);
  return {
    id, cel: 128, zoom: o.zoom ?? 1.2, veld, bouw, pas, kwaliteit: o.kwaliteit,
    anim: {
      rust: { beelden: 4, fps: 4, lus: true, pose: kijk(P.rust) },
      loop: { beelden: 8, fps: +(8 * LOOPSNELHEID / pas).toFixed(2), lus: true, pose: kijk(P.loop), snelheid: [0, 0, 2.6] },
      aanval: { beelden: o.beelden ?? 9, fps: o.fps ?? 14, raak: o.raak ?? 4 / 9, pose: kijk(P.aanval) },
      sterf: { beelden: 7, fps: 11, raak: 4 / 7, pose: P.sterf }
    }
  };
};
export default [
  ...[0, 1, 2, 3, 4, 5].map(t => soldaat('soldaat-' + t, () => bouwSoldaat(t), t ? MET_SCHILD : ZONDER_SCHILD, { zoom: t >= 5 ? 1.02 : t >= 4 ? 1.16 : 1.2, kwaliteit: t >= 5 ? 76 : undefined })),
  ...[0, 1].map(rk => soldaat('soldaat-paladijn-' + rk, () => bouwPaladijn(rk), MET_SCHILD, { hoogte: 24, zoom: rk ? 1 : 1.03, kwaliteit: 77 })),
  ...[0, 1].map(rk => soldaat('soldaat-berserker-' + rk, () => bouwBerserker(rk), BERSERKER, { hoogte: 24, zoom: 1.03, beelden: 8, fps: 16, raak: 3 / 8, ren: B_REN })),
  soldaat('soldaat-boer', bouwBoer, BOER, { hoogte: 22.5, zoom: 1.04, beelden: 8, fps: 13, raak: 3 / 8, ren: V_REN })
];
