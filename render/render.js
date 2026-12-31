#!/usr/bin/env node
/* Dijkwacht renderpijplijn. Rendert de 3D-figuren uit figuren/*.js tot spritesheets voor het spel.
     node render.js                    alles opnieuw
     node render.js held-wolter-1      een figuur (of meer; een deel van de naam mag ook: held-wolter)
     node render.js --lijst            toon welke figuren er zijn
     node render.js --vel held-ylva    schrijf ook een contactvel naar vel/<id>.png
     node render.js --precies vij-k    alleen precies deze ids (zonder --precies pakt vij-k ook vij-kev en vij-ko)
   Uitvoer: ../dijkwacht/sprites/<id>.webp en ../dijkwacht/sprites.js (manifest als globale constante SPRITES). */
const fs = require('fs'), path = require('path');
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const sharp = require('/opt/npm-tools/node_modules/sharp');
const HIER = __dirname, SPEL = path.join(HIER, '..', 'dijkwacht'), UIT = path.join(SPEL, 'sprites'), BOEK = path.join(HIER, 'manifest.json');
const KWALITEIT = 80, ALFA = 70, SUPER = 3;

async function main() {
  const arg = process.argv.slice(2), vlag = new Set(arg.filter(a => a.startsWith('--'))), wens = arg.filter(a => !a.startsWith('--'));
  const modules = fs.readdirSync(path.join(HIER, 'figuren')).filter(f => f.endsWith('.js') && !f.startsWith('_')).sort();
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const page = await browser.newPage(); let fout = false;
  page.on('pageerror', e => { fout = true; console.error('PAGINAFOUT', e.message, (e.stack || '').split('\n').slice(1, 3).join(' ')); });
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') { const t = m.text(); if (!/GPU stall|swiftshader|Automatic fallback/i.test(t)) console.error('  [pagina] ' + t); } });
  await page.goto('file://' + path.join(HIER, 'render.html') + '?mod=' + modules.join(','));
  await page.waitForFunction(() => window.klaar === true, null, { timeout: 60000 }).catch(() => { fout = true; });
  if (fout) { await browser.close(); process.exit(1); }
  const alle = await page.evaluate(() => DW.lijst());
  if (vlag.has('--lijst')) { for (const f of alle) console.log(f.id.padEnd(22), 'cel', f.cel, Object.entries(f.anim).map(([n, a]) => n + ':' + a.beelden + '@' + a.fps).join(' ')); await browser.close(); return; }
  const doen = wens.length ? alle.filter(f => wens.some(w => f.id === w || (!vlag.has('--precies') && f.id.startsWith(w)))) : alle;      // --precies: alleen de genoemde ids, geen begin van een naam
  if (!doen.length) { console.error('Geen figuur gevonden voor: ' + wens.join(', ')); await browser.close(); process.exit(1); }
  fs.mkdirSync(UIT, { recursive: true });
  const boek = fs.existsSync(BOEK) ? JSON.parse(fs.readFileSync(BOEK, 'utf8')) : {};

  for (const f of doen) {
    const t0 = Date.now(), cel = f.cel, namen = Object.keys(f.anim), kolommen = Math.max(...namen.map(n => f.anim[n].beelden));
    const lagen = [], waarschuw = []; let hoog = 0; const kader = [cel, cel, 0, 0];
    for (let rij = 0; rij < namen.length; rij++) {
      const a = f.anim[namen[rij]];
      for (let i = 0; i < a.beelden; i++) {
        const url = await page.evaluate(([id, n, i, s]) => DW.beeld(id, n, i, s), [f.id, namen[rij], i, SUPER]);
        const ruw = Buffer.from(url.split(',')[1], 'base64'), klein = sharp(ruw).resize(cel, cel, { kernel: 'lanczos3' });
        if (vlag.has('--vel') && rij === 0 && i === 0) fs.writeFileSync(path.join(HIER, 'vel', f.id + '-groot.png'), ruw);
        const { data } = await klein.clone().raw().toBuffer({ resolveWithObject: true });
        let rand = false, top = cel;
        for (let y = 0; y < cel; y++) for (let x = 0; x < cel; x++) {
          const al = data[(y * cel + x) * 4 + 3];
          if (al > 40) { if (y < top) top = y; if (x === 0 || y === 0 || x === cel - 1 || y === cel - 1) rand = true; if (x < kader[0]) kader[0] = x; if (y < kader[1]) kader[1] = y; if (x > kader[2]) kader[2] = x; if (y > kader[3]) kader[3] = y; }
        }
        if (rand) waarschuw.push(namen[rij] + ' ' + i);
        if (rij === 0 && i === 0) hoog = f.anker[1] - top;
        lagen.push({ input: await klein.png().toBuffer(), left: i * cel, top: rij * cel });
      }
    }
    const vel = sharp({ create: { width: kolommen * cel, height: namen.length * cel, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(lagen);
    const png = await vel.png().toBuffer(), doel = path.join(UIT, f.id + '.webp');
    await sharp(png).webp({ quality: f.kwaliteit ?? KWALITEIT, alphaQuality: ALFA, effort: 6 }).toFile(doel);      // kwaliteit in de definitie: eigen waarde voor grote sheets
    if (vlag.has('--vel')) await sharp({ create: { width: kolommen * cel, height: namen.length * cel, channels: 4, background: { r: 104, g: 158, b: 82, alpha: 1 } } }).composite([{ input: png }]).png().toFile(path.join(HIER, 'vel', f.id + '.png'));
    const eens = {}; for (const n of namen) if (!f.anim[n].lus) eens[n] = +((f.anim[n].raak ?? .5) * f.anim[n].beelden).toFixed(2);
    boek[f.id] = { src: 'sprites/' + f.id + '.webp', cel, anker: f.anker, schaal: f.schaal, hoog, anim: Object.fromEntries(namen.map((n, r) => [n, [r, f.anim[n].beelden, f.anim[n].fps]])), eens };
    if (f.punten) boek[f.id].punt = await page.evaluate(([id, s]) => DW.punten(id, s), [f.id, f.schaal]);      // ankerpunten voor het spel (gebouwen): veldpunten vanaf het anker
    if (f.pas) boek[f.id].pas = +(+f.pas).toFixed(2);      // veldpunten per loopcyclus: het spel speelt de loop af op afgelegde afstand (spriteLoopTijd in sprite.js)
    console.log(f.id.padEnd(22), (fs.statSync(doel).size / 1024).toFixed(0).padStart(4) + ' kB', kolommen * cel + 'x' + namen.length * cel, ((Date.now() - t0) / 1000).toFixed(1) + ' s', 'gebruikt ' + kader.join(','), waarschuw.length ? '  LET OP, raakt de celrand: ' + waarschuw.join(', ') : '');
  }
  await browser.close();
  for (const id of Object.keys(boek)) if (!fs.existsSync(path.join(SPEL, boek[id].src))) delete boek[id];
  fs.writeFileSync(BOEK, JSON.stringify(boek, null, 1));
  const regels = Object.keys(boek).sort().map(id => "  '" + id + "': " + JSON.stringify(boek[id]).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'"));
  fs.writeFileSync(path.join(SPEL, 'sprites.js'), "'use strict';\n/* Dijkwacht: manifest van de gerenderde figuren. Gemaakt door render/render.js, niet met de hand bewerken.\n   anim: naam -> [rij, aantal beelden, beelden per seconde]. eens: animaties die een keer spelen, met het raakbeeld (het beeld waarop de klap valt; raaktijd = raakbeeld / fps).\n   anker: het punt tussen de voeten in de cel. schaal: veldpunten per beeldpunt. hoog: hoogte van de figuur in rust boven het anker (beeldpunten). */\nconst SPRITES = {\n" + regels.join(',\n') + '\n};\n');
  if (fout) process.exit(1);
}
main().catch(e => { console.error(e); process.exit(1); });
