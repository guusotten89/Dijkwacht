#!/usr/bin/env node
/* Bewegingsvel: de beelden van een of meer animaties groot naast elkaar, om houdingen te beoordelen.
     node kijk.js uit.png <id>=<anim,anim>[+<id>=<anim>...] [kolommen] [maat]      (maat = beeldpunten per beeld, standaard 256) */
const fs = require('fs'), path = require('path'), { chromium } = require('/opt/npm-tools/node_modules/playwright'), sharp = require('/opt/npm-tools/node_modules/sharp');
(async () => {
  const [uit, wat, kol = '6', maat = '256'] = process.argv.slice(2), K = +kol, M = +maat;      // wat = id=anim,anim+id=anim
  const modules = fs.readdirSync(path.join(__dirname, 'figuren')).filter(f => f.endsWith('.js') && !f.startsWith('_'));
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const page = await browser.newPage(); page.on('pageerror', e => console.error('PAGINAFOUT', e.message));
  await page.goto('file://' + path.join(__dirname, 'render.html') + '?mod=' + modules.join(',')); await page.waitForFunction(() => window.klaar === true);
  const alle = await page.evaluate(() => DW.lijst()), lagen = []; let n = 0;
  for (const deel of wat.split('+')) { const [id, anims] = deel.split('='), f = alle.find(x => x.id === id); for (const a of anims.split(',')) for (let i = 0; i < f.anim[a].beelden; i++, n++) {
    const url = await page.evaluate(([id, a, i]) => DW.beeld(id, a, i, 3), [id, a, i]);
    lagen.push({ input: await sharp(Buffer.from(url.split(',')[1], 'base64')).resize(M, M, { kernel: 'lanczos3' }).png().toBuffer(), left: (n % K) * M, top: Math.floor(n / K) * M });
  } }
  await browser.close();
  await sharp({ create: { width: K * M, height: Math.ceil(n / K) * M, channels: 4, background: { r: 111, g: 160, b: 78, alpha: 1 } } }).composite(lagen).png().toFile(uit);
  console.log(uit, K * M + 'x' + Math.ceil(n / K) * M);
})();
