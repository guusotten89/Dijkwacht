/* In de pagina: een gesimuleerde speler. stijl: { reactie: s tussen beslissingen, slim: 0..1, spreuk: kans, held: kans, held2: held sturen } */
(() => {
  const leeg = () => {};
  maakAchtergrond = () => null; piep = leeg; piepSoms = leeg; stof = leeg; knal = leeg; meld = leeg; bewaar = leeg; toonUitslag = leeg; stapWereld = leeg;
  if (typeof laadVijandBeelden === 'function') laadVijandBeelden = leeg;
  window.setTimeout0 = window.setTimeout;
  const kans = p => Math.random() < p, kies = a => a[Math.floor(Math.random() * a.length)];
  window.STIJL = {
    onhandig: { naam: 'onhandig', reactie: 6.5, slim: 0, spreuk: .06, held: .04, stuur: 0, lui: .3 },
    nieuw:  { naam: 'nieuw',  reactie: 3.5, slim: 0,   spreuk: .15, held: .12, stuur: 0 },
    gewoon: { naam: 'gewoon', reactie: 2.2, slim: .5,  spreuk: .35, held: .35, stuur: .15 },
    goed:   { naam: 'goed',   reactie: 1,   slim: 1,   spreuk: .8,  held: .8,  stuur: .5 }
  };
  const dekking = p => { let n = 0; for (const pad of G.paden) for (const q of pad.pts) if ((q.x - p.x) ** 2 + (q.y - p.y) ** 2 < 135 * 135) n++; return n; };
  function beslis(st, sp) {
    if (st.lui && G.wave > 0 && kans(st.lui)) return;
    const vrij = G.plekken.filter(p => !p.toren && p.eig === sp), eigen = G.torens.filter(t => t.plek.eig === sp), geld = G.goud[sp];
    const soorten = TORENVOLGORDE.filter(s => typeof torenOpen !== 'function' || torenOpen(s));
    // krachten van vierde-niveau torens
    if (typeof KRACHTEN !== 'undefined') {
      const kan = []; for (const t of eigen) if (t.spec) for (let i = 0; i < 3; i++) { const k = krachtKost(t, i); if (k != null && k <= geld && krachtVrij(t, i)) kan.push([t, i]); }
      if (kan.length && kans(.6)) { const [t, i] = kies(kan); koopKracht(t.plek, i); return; }
    }
    const B = G.bijz; if (B && sp === 0 && eigen.length >= 4 && !(st.lui)) {      // het bijzondere bouwwerk: eerst herstellen, dan uitbouwen
      const pr = bijzPrijs(B); if (pr != null && geld >= pr && kans(B.niv ? .5 : .35 + .5 * st.slim)) { bijzOmhoog(B); return; }
      const kan = B.niv ? [0, 1, 2].filter(i => B.kr[i] < 3 && geld >= B.d.kracht[i].kost[B.kr[i]]) : []; if (kan.length && kans(.4)) { bijzKoop(B, kies(kan)); return; }
    }
    const top = eigen.filter(t => topOpen(t) && geld >= TOP[t.soort][t.spec].kost); if (top.length) { naarTop(kies(top).plek); return; }
    const spec = eigen.filter(t => t.niv === 2 && geld >= SPEC[t.soort].kost && (vrijSpec(t.soort, 'a') || vrijSpec(t.soort, 'b'))); if (spec.length) { const t = kies(spec); specialiseer(t.plek, kies(['a', 'b'].filter(w => vrijSpec(t.soort, w)))); return; }
    const op = eigen.filter(t => t.niv < 2 && geld >= TORENS[t.soort].kost[t.niv + 1]);
    const bouwEerst = eigen.length < 4 ? .95 : .5;
    if (vrij.length && (kans(bouwEerst) || !op.length)) {
      if (!window.volg || window.volg.g !== G) window.volg = { g: G, soort: null };
      if (!volg.soort) { const tel = {}; for (const s of soorten) tel[s] = eigen.filter(t => t.soort === s).length;
        volg.soort = kans(st.slim) ? soorten.slice().sort((a, b) => tel[a] - tel[b] || (a === 'boog' ? -1 : 1))[0] : kies(soorten); if (volg.soort === 'kazerne' && tel.kazerne >= 3) volg.soort = 'boog'; }
      if (geld >= bouwPrijs(volg.soort)) { const plek = kans(st.slim) ? vrij.slice().sort((a, b) => dekking(b) - dekking(a))[0] : kies(vrij); bouw(plek, volg.soort); volg.soort = null; return; }
      if (eigen.length < 4) return;
    }
    if (op.length) verbeter((kans(st.slim) ? op.sort((a, b) => b.niv - a.niv)[0] : kies(op)).plek);
  }
  if (typeof bouwPrijs === 'undefined') window.bouwPrijs = s => TORENS[s].kost[0];
  window.speelPotje = function (modus, lvl, stijl, opties) {
    const o = opties || {}, st = STIJL[stijl]; startSpel(modus, lvl, o.proef); let verdiend = G.goud[0]; const gg = window.geefGoud0 || (window.geefGoud0 = geefGoud); geefGoud = n => { verdiend += n; gg(n); }; G.uitleg = null; const g = G; if (typeof stapUitleg === 'function') {}
    let tijd = 0, vast = 0; const lim = o.maxTijd || 2400;
    for (let b = 0; b < 8; b++) for (const sp of (G.coop ? [0, 1] : [0])) beslis(st, sp);
    roepWave();
    let vol = st.reactie;
    while (!g.klaar && tijd < lim) {
      stap(.05); tijd += .05; vol -= .05;
      if (vol <= 0) {
        vol = st.reactie * (.6 + Math.random() * .8);
        for (const sp of (g.coop ? [0, 1] : [0])) beslis(st, sp);
        const lev = g.vijanden.filter(e => !e.dood);
        if (lev.length) {
          const voor = lev.slice().sort((a, b) => (a.pad.len - a.afst) - (b.pad.len - b.afst))[0];
          for (const k of Object.keys(g.spreuk)) if (g.spreuk[k] <= 0 && kans(st.spreuk) && (k === 'versterking' || lev.length >= 4 || voor.d.baas)) spreekUit(k, voor.x + voor.dx * 25, voor.y + voor.dy * 25);
          if (g.held && kans(st.held)) heldKracht(g.held);
          if (g.held && !g.held.dood && !g.held.doel && kans(st.stuur)) { const q = puntOpPad(voor.pad, Math.min(voor.pad.len - 40, voor.afst + 60), 0); stuurHeld(g.held, q.x, q.y); }
        }
        if (o.haast && g.volgendeIn != null) roepWave();
      }
      if (o.stopWave && g.wave > o.stopWave) break;
    }
    return { gewonnen: !!(g.resultaat && g.resultaat.gewonnen), klaar: g.klaar, wave: g.wave, levens: g.levens, max: g.maxLevens, tijd: Math.round(tijd), sterren: g.resultaat ? g.resultaat.sterren : 0, kronen: g.resultaat ? g.resultaat.kronen : g.gebankt, goud: Math.round(g.goud[0]), verdiend: Math.round(verdiend), tor: [0, 1, 2, 3, 4].map(n => g.torens.filter(t => t.niv === n).length).join('/'), kr: g.torens.reduce((n, t) => n + t.kr.reduce((a, b) => a + b, 0), 0),
      rest: g.vijanden.slice(0, 4).map(e => e.t + ':' + Math.round(e.hp) + '/' + Math.round(e.max) + '@' + Math.round(e.afst / e.pad.len * 100)).join(' ') };
  };
  window.winkel = function () {      // kisten open, dan kronen uitgeven
    for (const s of ['hout', 'zilver', 'goud']) while (S.kisten[s] > 0) { S.kisten[s]--; const inh = KISTINHOUD[s]; S.kronen += ri(inh.kr[0], inh.kr[1]); for (let i = 0; i < inh.gratis; i++) { const op = gratisSporen(); if (op.length) { const x = kies(op); S.up[x.id] = U(x.id) + 1; } } }
    for (let i = 0; i < 40; i++) { const k = sterIds().filter(id => ST(id) < 5 && STERPRIJS[ST(id)] <= sterVrij() && (!/^held/.test(id) || id.startsWith('held-' + S.held))); if (!k.length) break; koopSter(kies(k)); }
    for (let i = 0; i < 400; i++) {
      if (kans(.35)) { const v = [].concat(...TORENVOLGORDE.map(vrijLijst)).filter(q => q.mag && q.prijs <= S.kronen); if (v.length) { ontgrendel(kies(v)); continue; } }
      const op = alleSporen().filter(x => U(x.id) < x.max && x.kost(U(x.id)) <= S.kronen); if (!op.length) break;
      op.sort((a, b) => a.kost(U(a.id)) - b.kost(U(b.id))); const x = kans(.5) ? op[0] : kies(op); S.kronen -= x.kost(U(x.id)); S.up[x.id] = U(x.id) + 1;
    }
  };
  window.reis = function (stijl, tot, graad, opSterren) {      // speelt zoals bedoeld: verlies je, dan eerst kronen sparen in de snelle ronde
    S = nieuwSave(); S.graad = graad; const uit = []; let snel = 0, tijd = 0, stijd = 0, klaar = 0;
    for (let l = 0; l < tot; l++) {
      let pog = 0, sn = 0, r;
      for (;;) { pog++; r = speelPotje('veldtocht', l, stijl); tijd += r.tijd; winkel(); if (r.gewonnen || pog >= 14) break; const q = speelPotje('snel', 0, stijl, { maxTijd: 2400 }); if (!G.klaar) einde(false); stijd += q.tijd; winkel(); snel++; sn++; }
      if (opSterren && r.gewonnen && S.sterren[l] < 3) { r = speelPotje('veldtocht', l, stijl); tijd += r.tijd; winkel(); }
      let som = 0; for (const s of alleSporen()) som += U(s.id);
      uit.push([l + 1, pog, sn, som, S.sterren[l], sterrenTotaal(), S.bestSnel]); if (S.sterren[l] === 0) break; klaar = l + 1;
    }
    return { stijl, graad, klaar, snel, uren: +(tijd / 3600).toFixed(1), suren: +(stijd / 3600).toFixed(1), uit };
  };
  window.proeven = function (stijl, levels, up, sters) {      // kans op ster 4 en 5 bij een gegeven aantal upgrades
    const u = []; for (const l of levels) for (const p of [4, 5]) { let w = 0, lv = 0, t = 0; const n = 3; for (let k = 0; k < n; k++) { S = nieuwSave(); S.sterren.fill(3, 0, l + 1); let nog = up(l), a = alleSporen(); while (nog-- > 0) { const s = gratisSporen(); if (!s.length) break; const x = kies(s); S.up[x.id] = U(x.id) + 1; } S.kronen = up(l) * 12; const v = () => [].concat(...TORENVOLGORDE.map(vrijLijst)).filter(q => q.mag && q.prijs <= S.kronen); let q; while ((q = v()).length) ontgrendel(kies(q)); S.kronen = 0; winkel(); const r = speelPotje('veldtocht', l, stijl, { proef: p }); w += r.gewonnen; lv += r.levens; t += r.tijd; } u.push((l + 1) + '*' + p + ':' + w + '/' + n + (w ? ' lv' + Math.round(lv / n) : ' w' + G.wave + '/' + G.waves.length) + ' ' + Math.round(t / n) + 's'); } return u.join(' | ');
  };
  window.carriere = function (stijl, tot, graad, maxPog) {
    S = nieuwSave(); if (graad != null && 'graad' in S) S.graad = graad;
    const uit = []; let snel = 0;
    for (let l = 0; l < tot; l++) {
      let pog = 0, r, w = [];
      do { pog++; r = speelPotje('veldtocht', l, stijl); w.push(r.gewonnen ? 'W' + r.levens : (r.klaar ? 'L' : 'VAST[' + r.rest + ']') + r.wave); winkel(); if (!r.gewonnen && pog % 2 === 0) { speelPotje('snel', 0, stijl, { maxTijd: 700 }); if (!G.klaar) einde(false); winkel(); snel++; } } while (!r.gewonnen && pog < (maxPog || 8));
      let som = 0; for (const s of alleSporen()) som += U(s.id);
      uit.push({ l: l + 1, pog, w: w.join(','), up: som, vr: Object.values(S.vrij).reduce((a, b) => a + b, 0), sp: Object.keys(S.vrij).filter(k => k.length < 10 && !/\d|top/.test(k)).length, vt: Object.keys(S.vrij).filter(k => /top/.test(k)).length, tijd: r.tijd, v: r.verdiend, tor: r.tor, kr: r.kr, rest: r.goud }); if (!r.gewonnen) break;
    }
    return { stijl, graad, snel, uit };
  };
})();
window.lek = function () {      // tik zonder ophouden op Roep wave, zonder iets te bouwen
  S = nieuwSave(); startSpel('snel', 0); const g = G, voor = g.goud[0]; let t = 0;
  for (let i = 0; i < 400; i++) roepWave(); const na = g.goud[0], w = g.wave, kr = g.gebankt;
  while (!g.klaar && t < 600) { roepWave(); stap(.05); t += .05; }
  return { goudVoor: voor, goudNa400Tikken: na, wave: w, kronenNa400: kr, eindWave: g.wave, gehaald: g.gehaald, kronen: g.gebankt, tijd: Math.round(t) };
};
window.krachtproef = function () {      // elke specialisatie met beide krachten op rang 3, met en zonder alle mijlpalen
  const uit = [];
  for (const vol of [0, 1]) for (const soort of TORENVOLGORDE) for (const sp of ['a', 'b']) {
    S = nieuwSave(); allesVrij(); S.sterren.fill(3); if (vol) for (const s of alleSporen()) S.up[s.id] = s.max;
    startSpel('snel', 0); G.uitleg = null; const g = G; g.goud[0] = 1e6; g.held = null;
    const pl = g.plekken.slice().sort((a, b) => Math.abs(a.x - 480) - Math.abs(b.x - 480)).slice(0, 2);
    for (const p of pl) { bouw(p, soort); while (p.toren.niv < 2) verbeter(p); specialiseer(p, sp); for (let r = 0; r < 3; r++) { koopKracht(p, 0); koopKracht(p, 1); koopKracht(p, 2); } naarTop(p); }
    let t = 0, bond = 0, vl = 0; roepWave(); while (!g.klaar && t < 500) { stap(.05); t += .05; bond = Math.max(bond, g.soldaten.filter(s => s.bond).length); vl = Math.max(vl, g.vliegers.length); }
    uit.push(soort + sp + (vol ? '+' : '') + ' wave ' + g.gehaald + ' bond ' + bond + ' vlieg ' + vl);
  }
  return uit.join(' | ');
};

window.allesVrij = function () { for (const t of TORENVOLGORDE) for (const w of ['a', 'b']) { S.vrij[t + '-' + w] = 1; S.vrij[t + '-' + w + '-top'] = 1; for (let i = 0; i < 3; i++) S.vrij[t + '-' + w + '-' + i] = 3; } };
