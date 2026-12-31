// Schermafdrukken van de nieuwe schermen op drie formaten, verkleind tot collages in nieuw/.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const sharp = require('/opt/npm-tools/node_modules/sharp');
const FORMATEN = [['liggend', 844, 390], ['staand', 390, 844], ['ipad', 1180, 820]];
const welke = process.argv[2] ? process.argv[2].split(',') : null;
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const fouten = [];
  const shots = {};
  for (const [naam, w, h] of FORMATEN) {
    const page = await (await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })).newPage();
    page.on('pageerror', e => fouten.push(naam + ' PAGEERROR ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' | ')));
    await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(500);
    const zet = async () => page.evaluate(() => {
      localStorage.clear(); S = nieuwSave(); S.kronen = 1437; S.uitleg = 1;
      for (let i = 0; i < 12; i++) S.sterren[i] = 2 + (i % 2); S.uitd[0] = 1; S.uitd[3] = 1;
      S.helden = { wolter: 2300, ylva: 5800, morrin: 300 }; S.up = { boogSchade: 7, 'held-wolter-hp': 3, 'held-wolter-schade': 1, 'held-ylva-kracht': 4 };
      for (const t of ['k', 'r', 'v', 'kev', 'dw', 'vl', 'sj', 'tr', 'wo', 'b0', 'b1', 'b2', 'b3', 'sp', 'spk']) S.gezien[t] = 1;
      S.tel = { dood: 640, vroeg: 9, spec: 0b10110 }; S.bestSnel = 23; S.spreuk = 'vloed'; wolkGeweest = true; controleerPrestaties();
    });
    const klik = async (naamShot, f, wacht, scroll) => {
      if (welke && !welke.includes(naamShot)) return;
      await zet(); await page.evaluate(f); await page.waitForTimeout(wacht || 700);
      if (scroll) { await page.evaluate(scroll); await page.waitForTimeout(400); }
      const buf = await page.screenshot({ type: 'png' });
      (shots[naamShot] = shots[naamShot] || []).push({ naam, w, h, buf });
    };
    await klik('home', () => naar('home'), 600, () => { $('s-home').scrollTop = 9999; });
    await klik('klaar', () => { klaarModus = 'snel'; naar('klaar'); });
    await klik('kaart', () => { kaartKeuze = 4; naar('kaart'); }, 900, () => { $('s-kaart').scrollTop = 9999; });
    await klik('werkplaats-helden', () => naar('werkplaats'), 900, () => { const k = document.querySelectorAll('.tussenkop')[0]; $('s-werkplaats').scrollTop = k.offsetTop - 70; });
    await klik('boek', () => naar('boek'), 1500);
    await klik('boek-onder', () => naar('boek'), 600, () => { $('s-boek').scrollTop = 9999; });
    await klik('prestaties', () => naar('prestaties'));
    await klik('uitleg', () => { S.uitleg = 0; begin('veldtocht', 0); }, 900);
    await klik('uitleg3', () => { S.uitleg = 0; begin('veldtocht', 0); bouw(G.plekken[2], 'boog'); roepWave(); for (let i = 0; i < 60; i++) stap(.05); }, 900);
    await klik('vloed', () => { begin('veldtocht', 5); roepWave(); G.goud = [900, 0]; bouw(G.plekken[3], 'boog'); bouw(G.plekken[4], 'magie'); for (let i = 0; i < 300; i++) stap(.05); const e = G.vijanden[Math.floor(G.vijanden.length / 2)] || { x: 400, y: 300 }; spreekUit('vloed', e.x, e.y); for (let i = 0; i < 6; i++) stap(.05); G.pauze = true; G.richt = null; }, 900);
    await klik('pauze', () => { begin('veldtocht', 5); roepWave(); for (let i = 0; i < 40; i++) stap(.05); pauzeer(true); }, 500);
    await klik('uitslag', () => { begin('veldtocht', 12); G.wave = G.waves.length; G.wachtrij = []; G.vijanden = []; stap(.05); }, 1500);
    await page.close();
  }
  for (const [naam, lijst] of Object.entries(shots)) {
    const H = 420, delen = [];
    let x = 0;
    for (const s of lijst) { const w = Math.round(s.w * H / s.h); delen.push({ input: await sharp(s.buf).resize({ height: H }).toBuffer(), left: x, top: 0 }); x += w + 8; }
    await sharp({ create: { width: x, height: H, channels: 3, background: '#444' } }).composite(delen).jpeg({ quality: 78 }).toFile('/home/claude/test/nieuw/' + naam + '.jpg');
    for (const s of lijst) if (process.argv[3] === 'los') await sharp(s.buf).jpeg({ quality: 82 }).toFile('/home/claude/test/nieuw/' + naam + '-' + s.naam + '.jpg');
  }
  console.log(fouten.length ? 'FOUTEN:\n' + [...new Set(fouten)].join('\n') : 'geen paginafouten');
  await browser.close();
})();
