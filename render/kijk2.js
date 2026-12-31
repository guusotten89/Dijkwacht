#!/usr/bin/env node
/* Losse beelden groot naast elkaar: node kijk2.js uit.png kolommen maat id:anim:beeld id:anim:beeld ...   (maat = beeldpunten per vak; elke cel wordt daarin gepast) */
const fs = require('fs'), path = require('path'), { chromium } = require('/opt/npm-tools/node_modules/playwright'), sharp = require('/opt/npm-tools/node_modules/sharp');
(async () => {
  const [uit, kol, maat, ...wat] = process.argv.slice(2), K = +kol, M = +maat;
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const page = await browser.newPage(); page.on('pageerror', e => console.error('PAGINAFOUT', e.message));
  await page.goto('file://' + path.join(__dirname, 'render.html') + '?mod=vijanden2.js'); await page.waitForFunction(() => window.klaar === true);
  const lagen = []; let n = 0;
  for (const w of wat) { const [id, a, i] = w.split(':');
    const url = await page.evaluate(([id, a, i]) => DW.beeld(id, a, i, 3), [id, a, +i]);
    lagen.push({ input: await sharp(Buffer.from(url.split(',')[1], 'base64')).resize(M, M, { kernel: 'lanczos3' }).png().toBuffer(), left: (n % K) * M, top: Math.floor(n / K) * M }); n++; }
  await browser.close();
  await sharp({ create: { width: K * M, height: Math.ceil(n / K) * M, channels: 4, background: { r: 111, g: 160, b: 78, alpha: 1 } } }).composite(lagen).png().toFile(uit);
  console.log(uit, K * M + 'x' + Math.ceil(n / K) * M);
})();
