'use strict';
/* Dijkwacht: schermen, werkplaats, kisten, back-up, opslag in het account en de spellus. */
let scherm = 'home', laatsteModus = 'snel', laatsteLevel = 0, laatsteProef = 0;
const SCHERMEN = ['home', 'kaart', 'klaar', 'werkplaats', 'kisten', 'boek', 'geheimen', 'prestaties', 'backup', 'spel'];
const getal = v => String(Number(v.toFixed(2))).replace('.', ',');
function el(tag, klas, tekst) { const e = document.createElement(tag); if (klas) e.className = klas; if (tekst != null) e.textContent = tekst; return e; }

/* De rand die de app om de pagina heen laat zien krijgt de kleur van de kaart, zodat het beeld doorloopt. */
function kleurRand() {
  const nr = scherm === 'spel' && G && G.wereld.plaat ? +plaatNr(G.L) : 0, k = nr && RANDKLEUR[nr - 1] || { home: '#141c3a', kaart: '#0f1a3c' }[scherm] || '';
  document.body.style.background = k; document.documentElement.style.backgroundColor = k; let m = document.querySelector('meta[name=theme-color]'); if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.append(m); } m.content = k || '#122650';
}
const kanVol = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), isVol = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function wisselVol() { const d = document.documentElement; try { const r = isVol() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (d.requestFullscreen || d.webkitRequestFullscreen).call(d); if (r && r.catch) r.catch(() => {}); } catch (e) { /* dit toestel staat het niet toe */ } }
function volKnoppen() { for (const id of ['b-vol', 'p-vol']) { $(id).hidden = !kanVol(); $(id).textContent = isVol() ? 'Volledig scherm uit' : 'Volledig scherm'; } }
function naar(naam) {
  scherm = naam; kleurRand();
  for (const s of SCHERMEN) $('s-' + s).hidden = s !== naam;
  if (naam === 'home') tekenHome();
  else if (naam === 'kaart') tekenKaart();
  else if (naam === 'werkplaats') tekenWerkplaats();
  else if (naam === 'kisten') tekenKisten();
  else if (naam === 'backup') tekenBackup();
  else if (naam === 'klaar') tekenKlaar();
  else if (naam === 'boek') tekenBoek();
  else if (naam === 'geheimen') tekenGeheimboek();
  else if (naam === 'prestaties') tekenPrestaties();
  if (naam !== 'spel') { const s = $('s-' + naam); if (s) s.scrollTop = 0; }
}

/* ---------- beginscherm ---------- */
function tekenHome() {
  $('h-kronen').textContent = S.kronen;
  const sterren = sterrenTotaal(), kisten = S.kisten.hout + S.kisten.zilver + S.kisten.goud;
  $('h-veld').textContent = sterren ? sterren + ' van ' + LEVELS.length * 5 + ' sterren' : 'Een reis van ' + LEVELS.length + ' levels door acht landen';
  $('h-snel').textContent = S.bestSnel ? 'Record: ' + S.bestSnel + ' waves' : 'Eindeloze waves, steeds meer kronen';
  $('h-coop').textContent = S.bestCoop ? 'Twee spelers, record: ' + S.bestCoop + ' waves' : 'Twee spelers op één scherm';
  let gekocht = 0; for (const s of alleSporen()) gekocht += U(s.id);
  for (const id of HELDVOLGORDE) for (const s of HELDSPOREN) gekocht += HU(id, s.id);
  $('h-ster').textContent = sterVrij(); $('h-werk').textContent = sterVrij() > 0 ? sterVrij() + (sterVrij() === 1 ? ' ster' : ' sterren') + ' om uit te geven' : gekocht ? gekocht + ' upgrades gekocht' : 'Upgrades voor torens, poppetjes en helden';
  const gezien = Object.keys(S.gezien).length;
  $('h-boek').textContent = gezien ? gezien + ' van ' + boekTypes().length + ' vijanden gezien' : 'Wie je al bent tegengekomen';
  const nieuw = wolkGeweest ? controleerPrestaties() : [], behaald = Object.keys(S.prestaties).length;      // pas boeken als de opslag in het account gelezen is
  if (nieuw.length) bewaar();
  $('h-prest').textContent = nieuw.length ? 'Nieuw: ' + nieuw.map(p => p.naam).join(', ') : behaald ? behaald + ' van ' + PRESTATIES.length + ' behaald' : 'Kleine doelen met een beloning';
  $('h-kronen').textContent = S.kronen;
  $('h-kist').textContent = kisten ? kisten + (kisten === 1 ? ' kist wacht op je' : ' kisten wachten op je') : 'Nog geen kisten';
  $('b-geluid').textContent = $('p-geluid').textContent = S.geluid ? 'Geluid staat aan' : 'Geluid staat uit';
  $('b-muziek').textContent = $('p-muziek').textContent = S.muziek ? 'Muziek staat aan' : 'Muziek staat uit';
  $('h-geheim').textContent = 'Geheimenboek: ' + gehTel() + ' van ' + GEHEIMEN.length;
  $('h-wolk').textContent = wolkKlaar ? 'Voortgang staat in je Claude-account' : 'Voortgang staat op dit toestel';
}

/* ---------- werkplaats ---------- */
let werkTab = 'boog';
const WERKTABS = () => TORENVOLGORDE.map(t => [t, TORENS[t].naam]).concat([['algemeen', 'De dijk'], ['helden', 'Helden'], ['spreuken', 'Boeren en spreuken']]);      // de laatste twee kosten sterren
function tekenWerkplaats() {
  $('w-kronen').textContent = S.kronen; $('w-sterren').textContent = sterVrij();
  const metSter = werkTab === 'helden' || werkTab === 'spreuken'; $('w-terug').hidden = !metSter || !sterUitgegeven();
  $('w-uitleg').textContent = metSter ? 'Hier betaal je met sterren uit de veldtocht. Je kunt ze altijd gratis terugnemen en anders verdelen.' : 'Hier betaal je met kronen. De snelle ronde levert de meeste op.' + (SPOREN[werkTab] ? ' Op stap 5, 15 en 25 van een spoor krijgt de toren er een nieuwe eigenschap bij.' : '');
  const tabs = $('w-tabs'); tabs.textContent = '';
  const kanIets = t => { if (t === 'spreuken') return STERSPOREN.some(s => ST(s.id) < 5 && STERPRIJS[ST(s.id)] <= sterVrij() && (!SPREUKEN[s.id] || spreukOpen(s.id))); if (t === 'helden') return HELDVOLGORDE.filter(heldOpen).some(h => HELDSPOREN.some(s => HU(h, s.id) < 5 && STERPRIJS[HU(h, s.id)] <= sterVrij())); if (SPOREN[t] && vrijLijst(t).some(q => q.mag && q.prijs <= S.kronen)) return true; const l = t === 'algemeen' ? ALGEMEEN.map(s => [s.id, s.max, kostAlg]) : SPOREN[t].map(s => [s.id, STAPPEN, kostSpoor]); return l.some(([id, max, k]) => U(id) < max && k(U(id)) <= S.kronen); };
  for (const [t, naam] of WERKTABS()) { const b = el('button', 'tab' + (t === 'helden' || t === 'spreuken' ? ' ster' + 'tab' : '') + (t === werkTab ? ' aan' : '') + (kanIets(t) ? ' kan' : ''), naam); b.setAttribute('aria-pressed', t === werkTab ? 'true' : 'false'); b.addEventListener('click', () => { werkTab = t; tekenWerkplaats(); }); tabs.append(b); }
  const lijst = $('w-lijst'); lijst.textContent = '';
  const kaart = (titel, teller, sporen, kostFn, max, soort, held) => {      // held: { id, onder, dicht } voor een heldkaart
    const k = el('div', 'tegel kaartje' + (held && held.dicht ? ' dicht' : '')), h = el('h3', '', titel);
    if (teller) h.append(el('small', '', teller)); k.append(h);
    if (held) k.append(el('p', 'onder', held.onder));
    const rijvak = el('div', 'kaartrij'), vak = el('div', 'sporen');
    if (soort) { const cv = el('canvas', 'voorbeeld'); cv.width = 300; cv.height = 330; cv.dataset.soort = soort; cv.setAttribute('aria-label', 'Zo ziet de ' + titel.toLowerCase() + ' er nu uit'); rijvak.append(cv); }
    if (held) { const cv = el('canvas', 'voorbeeld held'); cv.width = 300; cv.height = 330; cv.dataset.held = held.id; cv.setAttribute('aria-label', 'Zo ziet ' + titel + ' er nu uit'); rijvak.append(cv); }
    for (const s of sporen) {
      const l = held ? ST(s.id) : U(s.id), sp = el('div', 'spoor'), rij = el('div', 'rij'), links = el('span');
      links.append(el('b', '', s.naam)); if (s.wie) links.append(el('span', 'wie' + (s.wie === 'toren' ? '' : ' pop'), s.wie));
      rij.append(links, el('span', 'niv', l + '/' + max)); sp.append(rij);
      const m = el('div', 'meter' + (soort || held ? ' vijf' : '')), balkje = el('i'); balkje.style.width = (l / max * 100) + '%'; m.append(balkje); sp.append(m);
      const voet = el('div', 'rij'), nu = '+' + getal(l * s.per) + s.eenh;
      voet.append(el('span', 'eff', l >= max ? nu : nu + ' → +' + getal((l + 1) * s.per)));
      const kn = held ? sterKnop(s.id, s.naam, held.dicht) : el('button', 'koop');
      if (held) { /* sterKnop doet alles */ } else if (l >= max) { kn.className = 'koop vol'; kn.textContent = 'Vol'; kn.disabled = true; }
      else {
        const prijs = kostFn(l); kn.append(el('span', 'kroon'), document.createTextNode(prijs));
        kn.setAttribute('aria-label', s.naam + ' kopen voor ' + prijs + ' kronen');
        if (S.kronen < prijs || (held && held.dicht)) kn.classList.add('arm');
        if (held && held.dicht) kn.disabled = true;
        kn.addEventListener('click', () => {
          if (S.kronen < prijs || (held && held.dicht)) return;
          S.kronen -= prijs; S.up[s.id] = l + 1; bewaar(); geluidKlaar(); piep(660, .1, 'triangle', .05, 990); tekenWerkplaats();
        });
      }
      voet.append(kn); sp.append(voet);
      if (MIJLPALEN[s.id]) {      // de drie mijlpalen van dit spoor
        const ml = el('div', 'mijlen');
        MIJLPALEN[s.id].forEach(([naam, wat], i) => { const op = l >= MIJLSTAP[i], volgend = !op && (i === 0 || l >= MIJLSTAP[i - 1]), m2 = el('div', 'mijl' + (op ? ' op' : volgend ? ' volgend' : '')); m2.append(el('span', 'stap', op ? '✓' : String(MIJLSTAP[i])), el('span', 'mwat')); m2.lastChild.append(el('b', '', naam), document.createTextNode(' ' + wat)); ml.append(m2); });
        sp.append(ml);
      }
      vak.append(sp);
    }
    rijvak.append(vak); k.append(rijvak); lijst.append(k);
  };
  if (SPOREN[werkTab]) {
    const t = werkTab; kaart(TORENS[t].naam, upgradesVan(t) + '/100', SPOREN[t], kostSpoor, STAPPEN, t);
    const k = el('div', 'tegel kaartje'); k.append(el('h3', '', 'Niveau IV en V'), el('p', 'onder', 'Ontgrendel hier met kronen een van de twee wegen, de drie krachten per weg en als laatste niveau V. Wat open is, kun je in elk level met goud bouwen.'));
    const vak = el('div', 'wegen'), open = vrijLijst(t);
    const knop = (id, naam, klaar) => {
      const q = open.find(x => x.id === id), kn = el('button', 'koop');
      if (!q) { kn.className = 'koop vol'; kn.textContent = klaar; kn.disabled = true; return kn; }
      kn.append(el('span', 'kroon'), document.createTextNode(q.prijs)); kn.setAttribute('aria-label', naam + ' ontgrendelen voor ' + q.prijs + ' kronen');
      if (!q.mag) { kn.disabled = true; kn.classList.add('arm'); } else if (S.kronen < q.prijs) kn.classList.add('arm');
      kn.addEventListener('click', () => { if (!ontgrendel(q)) return; bewaar(); geluidKlaar(); piep(523, .1, 'triangle', .06); setTimeout(() => piep(784, .2, 'triangle', .06), 90); tekenWerkplaats(); });
      return kn;
    };
    const rij = (teken, naam, wat, kn, rang) => {
      const r = el('div', 'krachtrij'), cv = el('canvas'); cv.width = 72; cv.height = 72; const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); teken(g);
      const tx = el('span', 'ktekst'), kop = el('b', '', naam); if (rang != null) { const st = el('span', 'rangen'); st.setAttribute('aria-label', 'rang ' + rang + ' van 3'); for (let i = 0; i < 3; i++) st.append(el('i', i < rang ? 'aan' : '')); kop.append(st); }
      tx.append(kop, document.createTextNode(' ' + wat)); r.append(cv, tx, kn); return r;
    };
    for (const w of ['a', 'b']) {
      const d = SPEC[t][w], e = TOP[t][w], pad = t + '-' + w, v = el('div', 'weg' + (vrijSpec(t, w) ? '' : ' dicht'));
      const kop = el('div', 'wegkop'), kt = el('span', 'ktekst'); kt.append(el('b', 'wegnaam', 'IV · ' + d.naam), el('span', 'eff', d.wat)); kop.append(kt, knop(pad, d.naam, 'Open')); v.append(kop);
      KRACHTEN[t][w].forEach((q, i) => v.append(rij(g => krachtIcoon(g, q.id, 18, 18, 1.15), q.naam, q.wat, knop(pad + '-' + i, q.naam + ' rang ' + (vrijRang(t, w, i) + 1), 'Vol'), vrijRang(t, w, i))));
      const eis = open.find(x => x.id === pad + '-top');
      v.append(rij(g => icoon(g, 'kroon', 18, 18, 1.2), 'V · ' + e.naam, e.wat + (eis && !eis.mag ? '. Eerst alle drie de krachten' : ''), knop(pad + '-top', e.naam, 'Open')));
      vak.append(v);
    }
    k.append(vak); lijst.append(k);
  } else if (werkTab === 'helden') for (const id of HELDVOLGORDE) {
    const d = HELDEN[id], open = heldOpen(id), niv = heldNiveau(S.helden[id] || 0), som = HELDSPOREN.reduce((n, s) => n + HU(id, s.id), 0);
    kaart(d.naam, som + '/' + HELDSPOREN.length * HELDSTAPPEN, HELDSPOREN.map(s => Object.assign({}, s, { id: heldSpoorId(id, s.id) })), null, HELDSTAPPEN, null,
      { id, dicht: !open, onder: open ? d.titel + ' · niveau ' + niv + ' · ' + d.kracht.naam + ': ' + d.kracht.wat.toLowerCase() : d.titel + ' · win eerst level ' + (d.eis + 1) + ' om met ' + d.naam + ' te spelen' });
  } else if (werkTab === 'spreuken') tekenSterwinkel(lijst);
  else kaart('De dijk', '', ALGEMEEN, kostAlg, 10);
  tekenVoorbeelden(performance.now() / 1000);
}

function tekenVoorbeelden(tijd) {
  document.querySelectorAll('canvas.voorbeeld').forEach(cv => {
    const g = cv.getContext('2d'), soort = cv.dataset.soort, held = cv.dataset.held;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    if (held) {      // de gerenderde held in rust, met de trap die bij zijn niveau hoort
      g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#b9c98f'; ell(g, 75, 141, 52, 11); g.fill(); grondschaduw(g, 75, 141, 30, 7);
      tekenHeldPortret(g, held, heldNiveau(S.helden[held] || 0), 75, 141, held === 'ylva' ? 4.3 : 3.6, tijd);
      return;
    }
    g.setTransform(2.2, 0, 0, 2.2, 0, 0);
    g.fillStyle = '#8fbf5a'; ell(g, 68, 138, 62, 12); g.fill();
    tekenToren(g, { plek: { x: soort === 'kazerne' ? 54 : 68, y: 128 }, soort, niv: 2, hoek: -.45, flits: 0 }, tijd);
    if (soort === 'kazerne') tekenSoldaat(g, { x: 112, y: 143, rang: 0, hp: 1, max: 1, kijk: 1, fase: 0, vecht: Math.sin(tijd) > .6, loopt: false }, tijd);
  });
}

/* ---------- uitrusting: held en tweede spreuk kiezen, op de reiskaart en voor de snelle ronde en co-op ---------- */
let klaarModus = 'snel';
function toonUitrusting(plekId) {      // het ene keuzeblok verhuist naar het scherm dat open is
  const blok = $('uitrusting'), plek = $(plekId);
  if (blok.parentNode !== plek) plek.append(blok);
  tekenHeldkeuze(); tekenSpreukkeuze(); tekenGraad(plekId === 'k-plek');
}
function tekenGraad(zicht) {      // moeilijkheid van de veldtocht
  const vak = $('k-graad'); $('k-graadvak').hidden = !zicht; vak.textContent = '';
  GRADEN.forEach((d, i) => { const b = el('button', 'graadknop' + (S.graad === i ? ' gekozen' : '')); b.append(el('b', '', d.naam), el('i', '', d.wat)); b.setAttribute('aria-pressed', S.graad === i ? 'true' : 'false'); b.addEventListener('click', () => { S.graad = i; bewaar(); tekenKaart(); }); vak.append(b); });
}
function tekenSpreukkeuze() {
  const vak = $('k-spreuken'); vak.textContent = '';
  const plaatje = teken => { const cv = el('canvas'); cv.width = 88; cv.height = 88; const g = cv.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); teken(g); return cv; };
  const nu = gekozenSpreuk();
  for (const id of SPREUKVOLGORDE) {
    const d = SPREUKEN[id], open = spreukOpen(id), b = el('button', 'spreukknop' + (id === nu ? ' gekozen' : '') + (open ? '' : ' dicht')), t = el('span');
    t.append(el('b', '', d.naam), el('i', '', open ? d.wat + ', elke ' + Math.round(spreukCd(id)) + ' s' : 'Win eerst level ' + (d.eis + 1)));
    b.append(plaatje(g => { spreukIcoon(g, id, 22, 22, 1.3); }), t);
    b.setAttribute('aria-label', d.naam + (open ? (id === nu ? ', gekozen' : '') : ', nog dicht: win eerst level ' + (d.eis + 1)));
    b.setAttribute('aria-pressed', id === nu ? 'true' : 'false');
    if (open) b.addEventListener('click', () => { if (S.spreuk !== id) { S.spreuk = id; bewaar(); } tekenSpreukkeuze(); }); else b.disabled = true;
    vak.append(b);
  }
  const vast = el('div', 'vaste'); vast.append(plaatje(g => icoon(g, 'boeren', 22, 22, 1.3)), el('span', '', 'Boeren te hulp roepen kan altijd, elke 15 s.'));
  vak.append(vast);
}
function tekenKlaar() {
  const coop = klaarModus === 'coop', best = coop ? S.bestCoop : S.bestSnel;
  $('kl-titel').textContent = coop ? 'Samen op de bank' : 'Snelle ronde';
  $('kl-record').textContent = best ? 'Record: ' + best + ' waves' : 'Nog geen record';
  $('kl-wat').textContent = coop
    ? 'Twee spelers verdedigen samen Koningsbrug. Blauw en oranje bouwen elk op hun eigen plekken, met eigen goud. De held en de spreuken zijn van jullie samen.'
    : 'Eindeloze waves op Koningsbrug. Elke wave die je doorstaat levert kronen op en elke tiende een kist. Stoppen via pauze is innen.';
  toonUitrusting('kl-plek');
}

/* ---------- vijandenboek ---------- */
function vijTrekjes(d) {      // eigenschappen in gewone woorden
  const uit = [];
  if (d.baas || d.rol === 'minibaas') uit.push(['aanvoerder', 'baas']);
  if (d.vlieg) uit.push(['vliegt']);
  if (d.sp >= 60) uit.push(['snel']); else if (d.sp <= 20) uit.push(['traag']);
  if (!d.baas && d.hp >= 150) uit.push(['taai']);
  if (d.pantser >= .8) uit.push(['pijlen en zwaarden deren hem amper']); else if (d.pantser >= .4) uit.push(['gepantserd']); else if (d.pantser >= .1) uit.push(['licht gepantserd']);
  if (d.magie >= .5) uit.push(['bestand tegen magie']); else if (d.magie > 0) uit.push(['deels bestand tegen magie']);
  if (d.heelt) uit.push(['geneest anderen']);
  if (d.ijl) uit.push(['glipt langs soldaten']);
  if (d.koud) uit.push(['niet te vertragen']);
  if (d.vuurvast) uit.push(['brandt niet']);
  if (d.herrijs) uit.push(['staat weer op']);
  if (d.kroost) uit.push(['laat kroost achter']);
  if (d.roept) uit.push(['roept hulp op']);
  for (const [k, txt] of [['graaf', 'graaft onder je torens door'], ['onzichtbaar', 'onzichtbaar tot hij dichtbij is'], ['storm', 'ramt je voorste soldaat'], ['klimt', 'slaat bochten over'], ['schildmuur', 'halveert pijlen'], ['schild', 'vangt eerst een paar treffers op'], ['spuug', 'raakt van afstand'], ['verdoof', 'laat torens inslapen'], ['bevries', 'bevriest torens'], ['trek', 'sleurt soldaten weg'], ['ontplof', 'ontploft'], ['woede', 'wordt razend'], ['splitst', 'splitst zich'], ['regenereert', 'herstelt zich'], ['wissel', 'wisselt van zwakke plek'], ['dut', 'valt soms in slaap'], ['lokaas', 'trekt al het vuur aan'], ['dief', 'steelt goud'], ['steelt', 'pakt je soldaat zijn schild af']]) if (d[k]) uit.push([txt]);
  if (d.aura) uit.push([d.aura === 'snel' ? 'maakt anderen sneller' : 'beschermt anderen']);
  return uit;
}
function tekenBoek() {
  const lijst = $('bo-lijst'), types = boekTypes(), n = types.filter(t => S.gezien[t]).length, deel = t => VIJ[t].baas || VIJ[t].rol === 'minibaas' ? 'baas' : VIJ[t].land; lijst.textContent = '';
  const namen = Object.assign({}, Object.fromEntries(REGIOS.map(R => [R.id, R.naam])), { baas: 'De Aanvoerders' }); if (!namen[tekenBoek.deel]) tekenBoek.deel = G && G.L && G.L.thema && VOLKEN[G.L.thema] ? G.L.thema : THEMAVOLGORDE[Math.min(7, LEVELS[Math.max(0, S.sterren.findIndex(v => !v))].regio)];
  const tabs = $('bo-tabs'); tabs.textContent = ''; for (const [id, naam] of Object.entries(namen)) { const l = types.filter(t => deel(t) === id), z = l.filter(t => S.gezien[t]).length, b = el('button', id === tekenBoek.deel ? 'nu' : ''); b.append(el('b', '', naam), el('span', '', z + ' van ' + l.length)); b.setAttribute('aria-pressed', id === tekenBoek.deel); b.addEventListener('click', () => { tekenBoek.deel = id; tekenBoek(); }); tabs.append(b); }
  const nu = tekenBoek.deel, kop = (naam, verhaal) => { const h = el('div', 'bo-kop'); h.append(el('h3', '', naam), el('p', '', verhaal)); lijst.append(h); }; let stuk = '';
  $('bo-volk').textContent = BENDES[nu] ? '' : VOLKVERHAAL[nu]; $('bo-volk').hidden = !!BENDES[nu];
  for (const t of types) {
    if (deel(t) !== tekenBoek.deel) continue;
    const d = VIJ[t], gezien = !!S.gezien[t], bij = BENDES[nu] ? (d.bende ? 'bende' : 'volk') : '';
    if (bij !== stuk) { stuk = bij; if (bij === 'bende') kop(...BENDES[nu]); else kop(VOLKEN[nu], VOLKVERHAAL[nu]); }      // eerst de bende van het land, dan zijn wezens
    const k = el('div', 'tegel vijkaart' + (gezien ? '' : ' onbekend')), cv = el('canvas'), tekst = el('div', 'tekst');
    cv.width = 208; cv.height = 208; cv.dataset.vij = t; cv.dataset.gezien = gezien ? '1' : '';
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', gezien ? d.naam : 'Schim van een onbekende vijand');
    if (gezien) {
      const tr = el('div', 'trekjes'); for (const [txt, klas] of vijTrekjes(d)) tr.append(el('span', klas || '', txt));
      tekst.append(el('h3', '', d.naam)); if (tr.children.length) tekst.append(tr);
      tekst.append(el('span', 'cijfers', (d.baas ? '' : d.hp + ' levenspunten · ') + 'kost je ' + d.levens + (d.levens === 1 ? ' leven' : ' levens') + ' · ' + d.goud + ' goud'), el('span', 'tip', d.tip)); if (d.zin) tekst.append(el('span', 'zin', d.zin));
    } else tekst.append(el('h3', '', 'Onbekend'), el('span', 'tip', d.baas ? 'Een aanvoerder die je nog niet hebt ontmoet.' : 'Deze vijand ben je nog niet tegengekomen.'));
    k.append(cv, tekst); lijst.append(k);
  }
  $('bo-stand').textContent = n + ' van ' + types.length + ' gezien';
  tekenBoekBeelden(performance.now() / 1000);
}
function tekenBoekBeelden(tijd) {      // de figuren in beweging; alleen wat in beeld staat, een schim staat stil
  const hoogte = window.innerHeight;
  document.querySelectorAll('#bo-lijst canvas').forEach(cv => {
    const vak = cv.getBoundingClientRect(); if (vak.bottom < -40 || vak.top > hoogte + 40) return;
    const t = cv.dataset.vij, d = VIJ[t], gezien = !!cv.dataset.gezien, m = spriteInfo('vij-' + t), geladen = !!(m && spriteBeeld('vij-' + t));
    if (!gezien && cv.dataset.klaar === (geladen ? '2' : '1')) return;
    const g = cv.getContext('2d'), hoog = (geladen ? m.hoog * m.schaal : (d.hoog || d.r * 2 + 16)) + (d.vlieg ? 30 : 0), k = klem(76 / hoog, .7, 2.6), tt = gezien ? tijd : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 208, 208); g.setTransform(2 * k, 0, 0, 2 * k, 104, 178);
    tekenVijand(g, { t, d, x: 0, y: 0, dx: 1, dy: 0, afst: tt * d.sp, wiebel: 0, hp: 1, max: 1, blok: null, traag: 0, brand: 0, wit: 0, rust: 0, roep: 99, heel: 99, aanval: 9 }, tt);
    if (!gezien) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#39415a'; g.fillRect(0, 0, 208, 208); g.globalCompositeOperation = 'source-over'; cv.dataset.klaar = geladen ? '2' : '1'; }
  });
}

/* ---------- prestaties ---------- */
function tekenPrestaties() {
  if (controleerPrestaties().length) bewaar();
  $('pr-kronen').textContent = S.kronen;
  const lijst = $('pr-lijst'); lijst.textContent = ''; let n = 0;
  for (const p of PRESTATIES) {
    const klaar = !!S.prestaties[p.id], st = p.stand(), k = el('div', 'tegel prest' + (klaar ? ' behaald' : '')), t = el('div', 'tekst'), rij = el('div', 'rij');
    if (klaar) n++;
    const m = el('div', 'meter'), balkje = el('i'); balkje.style.width = (klaar ? 100 : klem(st[0] / st[1], 0, 1) * 100) + '%'; m.append(balkje);
    rij.append(el('span', '', klaar ? 'Behaald' : Math.min(st[0], st[1]) + ' van ' + st[1]), el('span', '', p.kr + ' kronen'));
    t.append(el('b', '', p.naam), el('span', 'wat', p.wat), m, rij); k.append(el('span', 'munt'), t); lijst.append(k);
  }
  $('pr-stand').textContent = n + ' van ' + PRESTATIES.length + ' behaald. Elke prestatie levert een keer kronen op.';
}

/* ---------- kisten ---------- */
const KISTKLEUR = { hout: '#a8703c', zilver: '#c3cad4', goud: '#f1c232' };
function tekenKisten(openSoort) {
  $('ki-kronen').textContent = S.kronen;
  const rij = $('ki-rij'); rij.textContent = '';
  for (const soort of ['hout', 'zilver', 'goud']) {
    const k = el('div', 'tegel kist' + (openSoort === soort ? ' open' : '')), doos = el('div', 'doos');
    doos.style.setProperty('--k', KISTKLEUR[soort]);
    k.append(doos, el('b', '', KISTNAAM[soort]), el('span', 'eff', S.kisten[soort] + ' in voorraad'));
    const kn = el('button', 'koop' + (S.kisten[soort] ? '' : ' arm'), 'Openen');
    if (S.kisten[soort]) kn.addEventListener('click', () => openKist(soort)); else kn.disabled = true;
    k.append(el('br'), kn); rij.append(k);
  }
}
function openKist(soort) {
  if (S.kisten[soort] <= 0) return;
  S.kisten[soort]--;
  const inh = KISTINHOUD[soort], kr = ri(inh.kr[0], inh.kr[1]), regels = [kr + ' kronen'];
  S.kronen += kr;
  for (let i = 0; i < inh.gratis; i++) {
    const open = gratisSporen();
    if (!open.length) { S.kronen += 50; regels.push('50 kronen extra'); continue; }
    const s = open[ri(0, open.length - 1)]; S.up[s.id] = U(s.id) + 1;
    regels.push('Gratis upgrade: ' + s.naam + ' naar niveau ' + U(s.id));
  }
  bewaar(); geluidKlaar(); piep(523, .12, 'triangle', .06); setTimeout(() => piep(784, .25, 'triangle', .06), 130);
  tekenKisten(soort);
  const buit = $('ki-buit'); buit.textContent = ''; for (const r of regels) buit.append(el('li', '', r));
  $('ki-vak').hidden = false;
}

/* ---------- back-up ---------- */
function tekenBackup() {
  let code = ''; try { code = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); } catch (e) { code = ''; }
  $('bk-uit').value = code; $('bk-kopie-uit').textContent = ''; $('bk-laad-uit').textContent = '';
  $('bk-status').textContent = wolkKlaar
    ? 'Je voortgang wordt bewaard in je Claude-account en volgt je naar je iPhone, iPad en Mac. Deze code is een extra reserve.'
    : 'Je voortgang wordt nu alleen op dit toestel bewaard. Met deze code zet je hem terug of over naar een ander toestel.';
}
function koppelBackup() {
  $('bk-kopie').addEventListener('click', () => {
    const uit = $('bk-kopie-uit'), veld = $('bk-uit');
    const mis = () => { veld.focus(); veld.select(); uit.textContent = 'Kopiëren lukte niet. De code is geselecteerd, kopieer hem zelf.'; };
    try { navigator.clipboard.writeText(veld.value).then(() => { uit.textContent = 'Gekopieerd'; }, mis); } catch (e) { mis(); }
  });
  let zeker = false;
  $('bk-laad').addEventListener('click', () => {
    const uit = $('bk-laad-uit'), ruw = $('bk-in').value.trim();
    let d = null; try { d = JSON.parse(decodeURIComponent(escape(atob(ruw)))); } catch (e) { d = null; }
    if (!d || typeof d !== 'object' || d.v !== 1) { uit.textContent = 'Dit is geen geldige code. Plak de hele code, zonder spaties ervoor of erna.'; zeker = false; return; }
    if (!zeker) { zeker = true; uit.textContent = 'Dit vervangt je huidige voortgang. Tik nog een keer om door te gaan.'; return; }
    zeker = false; S = schoonSave(d); bewaar(); $('bk-in').value = ''; tekenBackup(); $('bk-laad-uit').textContent = 'Voortgang teruggezet.';
  });
  $('bk-in').addEventListener('input', () => { zeker = false; });
  let wis = 0; $('bk-nul').addEventListener('click', () => {      // twee keer tikken binnen zes seconden
    if (Date.now() - wis > 6000) { wis = Date.now(); $('bk-nul-uit').textContent = 'Zeker weten? Tik nog een keer.'; return; }
    wis = 0; const g = S.geluid, m = S.muziek; S = nieuwSave(); S.geluid = g; S.muziek = m; tekenKaart.gekozen = false; kaartProef = 0; bewaar(); tekenBackup(); $('bk-nul-uit').textContent = 'Je begint weer bij level 1.';
  });
}

/* ---------- opslag in het account (db), met het toestel als reserve ---------- */
/* Schermmeting: welke maten geeft het toestel door, om het beeld passend te krijgen. Alleen getallen over het scherm, in je eigen voortgang. */
let meetDoc = null; const metingen = [];
function meetScherm(wanneer) {
  try {
    const v = window.visualViewport, e = document.getElementById('randen'), c = e ? getComputedStyle(e) : null, n = x => Math.round(parseFloat(x) || 0);
    metingen.push({ wanneer, tijd: Math.round(performance.now() / 1000), scherm, binnen: [innerWidth, innerHeight], buiten: [window.outerWidth, window.outerHeight], toestel: [screen.width, screen.height], beeld: v ? [Math.round(v.width), Math.round(v.height), Math.round(v.offsetTop)] : null, randen: c ? [n(c.paddingTop), n(c.paddingRight), n(c.paddingBottom), n(c.paddingLeft)] : null, hoek: screen.orientation ? screen.orientation.angle : window.orientation ?? null, vol: kanVol(), ingebed: window.top !== window, dpr: devicePixelRatio, gedraaid: ZICHT.gedraaid, ua: navigator.userAgent.slice(0, 160) });
    if (metingen.length > 14) metingen.shift(); if (meetDoc) meetDoc.set({ metingen: JSON.parse(JSON.stringify(metingen)), t: Date.now() }).catch(() => {});
  } catch (e) { /* meten is niet belangrijk */ }
}
let wolk = null, wolkKlaar = false, wolkBezig = false, wolkVuil = false, wolkGeweest = false;
async function wolkStart() {
  try { await wolkLees(); } finally { wolkGeweest = true; if (scherm === 'home') tekenHome(); }
}
async function wolkLees() {
  try {
    if (!self.claude || typeof self.claude.use !== 'function') return;
    const [db, user] = await Promise.all([self.claude.use('db'), self.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    wolk = db.doc('data/users/' + id + '/voortgang'); meetDoc = db.doc('data/users/' + id + '/schermmeting'); meetScherm('start');
    const snap = await wolk.get(), data = snap.exists ? snap.data() : null;
    if (!snap.exists && snap.metadata && snap.metadata.fromCache) return;   // onzeker of er iets staat: niets overschrijven
    if (data && (data.t || 0) > (S.t || 0)) {
      S = schoonSave(data);
      try { localStorage.setItem(SLEUTEL, JSON.stringify(S)); } catch (e) { /* geen lokale opslag */ }
    }
    wolkKlaar = true;
    if (!data || (data.t || 0) < (S.t || 0)) wolkBewaar();
    if (scherm !== 'spel') naar(scherm);
  } catch (e) { wolk = null; wolkKlaar = false; }
}
function wolkBewaar() {
  if (!wolkKlaar || !wolk) return;
  if (wolkBezig) { wolkVuil = true; return; }
  wolkBezig = true;
  const klaar = () => { wolkBezig = false; if (wolkVuil) { wolkVuil = false; wolkBewaar(); } };
  try { wolk.set(JSON.parse(JSON.stringify(S))).then(klaar, klaar); } catch (e) { klaar(); }
}

/* ---------- spelen ---------- */
function begin(modus, level, proef) {
  laatsteModus = modus; laatsteLevel = level || 0; laatsteProef = proef || 0;
  geluidKlaar();
  startSpel(modus, laatsteLevel, laatsteProef);
  if (modus === 'coop') meld('Blauw en oranje bouwen elk op hun eigen plekken, met eigen goud.', 5);
  else if (G.bijz) meld('In dit level staat een oud bouwwerk. Tik erop om het met goud te herstellen.', 6);
  $('pauze').hidden = true; $('uitslag').hidden = true;
  naar('spel'); pasAan(); meetScherm('level');
}
function pauzeer(aan) {
  if (!G || G.klaar) return;
  G.pauze = aan; $('pauze').hidden = !aan;
  if (aan) {
    const eind = G.L.eindeloos;
    const ud = G.proef === 4 ? ' ' + proefRegel(G.levelIdx).naam + '.' : '';
    $('p-tekst').textContent = eind ? 'Tot nu toe verdiend: ' + G.gebankt + ' kronen' + (G.kisten.length ? ' en ' + G.kisten.length + (G.kisten.length === 1 ? ' kist' : ' kisten') : '') + '. Stoppen is innen.' : G.L.naam + (G.proef === 5 ? ', de lange wave: ' + Math.round(100 * (G.wave ? proefVoortgang() : 0)) + '%.' : ', wave ' + Math.max(1, G.wave) + ' van ' + G.waves.length + '.') + ud + ' Stop je nu, dan houdt je held zijn ervaring.';
    $('p-stop').textContent = eind ? 'Stoppen en beloning innen' : 'Stoppen zonder beloning';
  }
}
function toonUitslag(r) {
  $('u-titel').textContent = r.titel;
  const st = $('u-sterren'); st.textContent = ''; st.hidden = !(G.modus === 'veldtocht' && r.gewonnen);
  if (!st.hidden) sterrenRij(st, G.levelIdx);
  const buit = $('u-buit'); buit.textContent = '';
  const kr = el('span', 'beurs'); kr.append(el('span', 'kroon'), document.createTextNode('+' + r.kronen + ' kronen')); buit.append(kr);
  const tel = {}; for (const k of r.kisten) tel[k] = (tel[k] || 0) + 1;
  for (const k of Object.keys(tel)) buit.append(el('span', '', tel[k] + ' × ' + KISTNAAM[k].toLowerCase()));
  $('u-regels').textContent = r.regels.join(' ');
  const volgende = G.modus === 'veldtocht' && r.gewonnen && G.levelIdx < LEVELS.length - 1;
  $('u-volgende').hidden = !volgende; $('u-proef').hidden = !(G.modus === 'veldtocht' && r.gewonnen && proefOpen(G.levelIdx) && !(S.proef[4][G.levelIdx] && S.proef[5][G.levelIdx]));
  $('u-kisten').hidden = !(S.kisten.hout + S.kisten.zilver + S.kisten.goud);
  $('u-kaart').hidden = G.modus !== 'veldtocht';
  $('pauze').hidden = true;
  setTimeout(() => { if (G && G.resultaat === r) $('uitslag').hidden = false; }, 900);
}

/* Het spel vult het hele scherm. Houd je een telefoon of iPad rechtop, dan ligt het spel een kwartslag gedraaid: draai het toestel en het staat goed, ook als het scherm zelf op slot staat. */
function pasAan() {
  randen();
  if (!canvas) return;
  const vak = $('s-spel'); if (vak.hidden) return;
  vak.classList.remove('gedraaid'); vak.style.width = vak.style.height = vak.style.transform = '';
  const b = vak.clientWidth, h = appMaat() ? vak.clientHeight : Math.min(vak.clientHeight || 1e9, window.innerHeight) || window.innerHeight; if (!b || !h) return;
  const draai = h > b * 1.05, vb = draai ? h : b, vh = draai ? b : h;
  if (draai) { vak.classList.add('gedraaid'); vak.style.width = vb + 'px'; vak.style.height = vh + 'px'; vak.style.transform = 'translateX(' + b + 'px) rotate(90deg)'; }
  vak.classList.toggle('laag', vh < 640);
  const s = pasZicht(vb, vh, draai), dpr = Math.min(window.devicePixelRatio || 1, FIJN[fijn]);
  canvas.style.width = vb + 'px'; canvas.style.height = vh + 'px'; canvas.width = Math.round(vb * dpr); canvas.height = Math.round(vh * dpr); schaal = s * dpr; if (G) klemCam();
}
let vorigeTijd = 0;
/* Loopt het toestel achter (gemiddeld onder de 40 beelden per seconde), dan tekent het spel een stap grover. Helpt dat niet, zoals in de energiespaarstand van een iPhone, dan gaat het terug en blijft het zo. */
const FIJN = [2.5, 1.9, 1.5, 1.2]; let fijn = 0, traagSom = 0, traagN = 0, vorigGem = 0, tempoVast = false;
function bewaakTempo(ms) {
  if (tempoVast) return;
  if (ms > 250) { traagSom = traagN = 0; return; }      // net terug uit de achtergrond
  traagSom += ms; if (++traagN < 90) return;
  const gem = traagSom / traagN; traagSom = traagN = 0;
  if (vorigGem && gem > vorigGem * .92) { fijn--; tempoVast = true; pasAan(); return; }
  vorigGem = 0;
  if (gem > 25 && fijn < FIJN.length - 1) { vorigGem = gem; fijn++; pasAan(); }
}
function lus(ts) {
  requestAnimationFrame(lus);
  const ms = ts - vorigeTijd || 0, dt = Math.min(.05, ms / 1000); vorigeTijd = ts;
  if (scherm === 'werkplaats') { tekenVoorbeelden(ts / 1000); return; }
  if (scherm === 'boek') { tekenBoekBeelden(ts / 1000); return; }
  if (scherm !== 'spel' || !G) return;
  if (!G.pauze && !G.klaar) for (let i = 0; i < G.snelheid; i++) stap(dt);
  teken();
  if (!G.pauze && !G.klaar) bewaakTempo(ms); if (G.deeltjes.length > 500) G.deeltjes.splice(0, G.deeltjes.length - 500);
}

/* ---------- opstarten ---------- */
function start(data) {
  if (start.gedaan) return; start.gedaan = true;
  laadLokaal();
  canvas = $('c'); ctx = canvas.getContext('2d');
  document.addEventListener('pointerdown', geluidKlaar, { passive: true });
  /* tikken, slepen (schuiven) en knijpen (zoomen) */
  const wijzers = new Map(); let sleep = null, knijp = null;
  const logisch = e => { const r = canvas.getBoundingClientRect(), Z = ZICHT, u = Z.gedraaid ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width, v = Z.gedraaid ? (r.right - e.clientX) / r.width : (e.clientY - r.top) / r.height; return { x: Z.l + u * (Z.r - Z.l), y: Z.t + v * (Z.b - Z.t) }; };
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (f) { /* niet erg */ }
    const p = logisch(e); wijzers.set(e.pointerId, p);
    if (wijzers.size === 1) sleep = { x0: p.x, y0: p.y, cx: G ? G.cam.x : 0, cy: G ? G.cam.y : 0, bewoog: false };
    else if (wijzers.size === 2 && G) { const [a, b] = [...wijzers.values()]; knijp = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: G.cam.z }; sleep = null; }
  });
  canvas.addEventListener('pointermove', e => {
    if (!wijzers.has(e.pointerId) || !G) return;
    const p = logisch(e); wijzers.set(e.pointerId, p);
    if (knijp && wijzers.size >= 2) { const [a, b] = [...wijzers.values()]; zoomNaar(knijp.z * Math.hypot(a.x - b.x, a.y - b.y) / knijp.d, (a.x + b.x) / 2, (a.y + b.y) / 2); }
    else if (sleep) {
      const dx = p.x - sleep.x0, dy = p.y - sleep.y0;
      if (!sleep.bewoog && Math.hypot(dx, dy) > 12) sleep.bewoog = true;
      if (sleep.bewoog && G.cam.z > 1) { G.cam.x = sleep.cx - dx / G.cam.z; G.cam.y = sleep.cy - dy / G.cam.z; klemCam(); }
    }
  });
  const los = e => {
    if (!wijzers.has(e.pointerId)) return;
    const p = wijzers.get(e.pointerId); wijzers.delete(e.pointerId);
    if (wijzers.size < 2) knijp = null;
    if (sleep && !sleep.bewoog && wijzers.size === 0 && e.type === 'pointerup') tik(p.x, p.y);
    if (wijzers.size === 0) sleep = null;
  };
  canvas.addEventListener('pointerup', los); canvas.addEventListener('pointercancel', los);
  canvas.addEventListener('wheel', e => { if (!G) return; e.preventDefault(); const p = logisch(e); zoomNaar(G.cam.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), p.x, p.y); }, { passive: false });
  document.querySelectorAll('[data-naar]').forEach(b => b.addEventListener('click', () => naar(b.dataset.naar)));
  document.querySelectorAll('[data-start]').forEach(b => b.addEventListener('click', () => begin(b.dataset.start, 0)));
  document.querySelectorAll('[data-klaar]').forEach(b => b.addEventListener('click', () => { klaarModus = b.dataset.klaar; naar('klaar'); }));
  $('kl-speel').addEventListener('click', () => begin(klaarModus, 0));
  const wisselGeluid = () => { S.geluid = !S.geluid; bewaar(); if (S.geluid) geluidKlaar(); else muziekStop(); tekenHome(); };
  const wisselMuziek = () => { S.muziek = !S.muziek; bewaar(); if (S.muziek) geluidKlaar(); else muziekStop(); tekenHome(); };
  $('b-muziek').addEventListener('click', wisselMuziek); $('p-muziek').addEventListener('click', wisselMuziek);
  $('b-geluid').addEventListener('click', wisselGeluid); $('p-geluid').addEventListener('click', wisselGeluid);
  $('p-verder').addEventListener('click', () => pauzeer(false));
  $('p-opnieuw').addEventListener('click', () => { bewaarTussenstand(); begin(laatsteModus, laatsteLevel, laatsteProef); });
  $('p-stop').addEventListener('click', () => { if (G.L.eindeloos && G.gebankt + G.kisten.length > 0) { G.pauze = false; einde(false); } else { bewaarTussenstand(); G = null; naar('home'); } });      // ook zonder beloning houdt de held zijn ervaring
  $('u-volgende').addEventListener('click', () => { kaartKeuze = laatsteLevel + 1; kaartProef = 0; begin('veldtocht', laatsteLevel + 1); });
  $('u-kaart').addEventListener('click', () => { kaartKeuze = Math.min(LEVELS.length - 1, laatsteLevel + (G && G.resultaat && G.resultaat.gewonnen && !laatsteProef ? 1 : 0)); kaartProef = 0; tekenKaart.gerold = false; G = null; naar('kaart'); });
  $('u-opnieuw').addEventListener('click', () => begin(laatsteModus, laatsteLevel, laatsteProef));
  $('u-proef').addEventListener('click', () => { kaartKeuze = laatsteLevel; kaartProef = S.proef[4][laatsteLevel] ? 5 : 4; tekenKaart.gerold = false; G = null; naar('kaart'); });
  $('w-terug').addEventListener('click', sterTerug);
  $('u-kisten').addEventListener('click', () => { G = null; naar('kisten'); });
  $('u-werk').addEventListener('click', () => { G = null; naar('werkplaats'); });
  $('u-home').addEventListener('click', () => { G = null; naar('home'); });
  koppelBackup();
  for (const id of ['b-vol', 'p-vol']) $(id).addEventListener('click', wisselVol); for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => { volKnoppen(); setTimeout(pasAan, 120); }); volKnoppen(); randen();
  for (const id of ['k-speel', 'k-speel2']) $(id).addEventListener('click', () => begin('veldtocht', kaartKeuze, kaartProef));
  let vorig = ''; const waak = () => { const q = randen(), a = appMaat(), k = [q.t, q.r, q.b, q.l, innerWidth, innerHeight, a ? a.h : 0].join(); if (vorig && k !== vorig) maat(); vorig = k; };      // iOS meldt een verandering van de randen niet altijd
  setInterval(waak, 1000); for (const t of [100, 400]) setTimeout(waak, t); document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(waak, 100); });
  document.addEventListener('focusout', () => setTimeout(() => { if (!/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName) && window.scrollY) window.scrollTo(0, 0); waak(); }, 150));
  window.addEventListener('scroll', () => { if (window.scrollY && !/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) window.scrollTo(0, 0); }, { passive: true });
  let meetKlok = 0; const maat = () => { pasAan(); if (scherm === 'kaart') tekenKaart(); clearTimeout(meetKlok); meetKlok = setTimeout(() => meetScherm('draai'), 700); }; window.addEventListener('resize', maat); window.addEventListener('orientationchange', () => setTimeout(maat, 250));
  document.addEventListener('visibilitychange', () => { if (document.hidden && scherm === 'spel' && G && !G.klaar && !G.pauze) pauzeer(true); });
  if (data && typeof data.inv === 'string') $('bk-in').value = data.inv;
  naar(data && SCHERMEN.includes(data.scherm) && data.scherm !== 'spel' ? data.scherm : 'home');
  requestAnimationFrame(lus);
  wolkStart();
  try { const h = self.claude && self.claude.hot; if (h && h.snapshot) h.snapshot(() => ({ scherm: scherm === 'spel' ? 'home' : scherm, inv: $('bk-in').value })); } catch (e) { /* zonder hot ook goed */ }
}
(function () {
  const h = self.claude && self.claude.hot;
  if (h && typeof h.ready === 'function') { try { h.ready(d => start(d || {})); } catch (e) { start({}); } setTimeout(() => start({}), 1500); }
  else start((h && h.data) || {});
})();
