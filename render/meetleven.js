#!/usr/bin/env node
/* Past de figuren van figuren/leven.js precies in hun cel: rendert ze klein, meet de rand en schrijft zoom en anker naar lib/leven-pas.js.   node meetleven.js [id ...] */
const fs = require('fs'), path = require('path'), { chromium } = require('/opt/npm-tools/node_modules/playwright'), sharp = require('/opt/npm-tools/node_modules/sharp');
(async () => {
  const doel = path.join(__dirname, 'lib', 'leven-pas.js'), wens = process.argv.slice(2), P = fs.existsSync(doel) ? JSON.parse(fs.readFileSync(doel, 'utf8').match(/\{[\s\S]*\}/)[0]) : {};
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage(); p.on('pageerror', e => console.error('FOUT', e.message)); await p.goto('file://' + path.join(__dirname, 'render.html') + '?mod=leven.js&meet=1'); await p.waitForFunction(() => window.klaar === true);
  for (const f of await p.evaluate(() => DW.lijst())) {
    const id = f.id.slice(6); if (wens.length && !wens.includes(id)) continue; const k = [1e9, 1e9, -1, -1], z = await p.evaluate(id => globalThis.LEVENZOOM[id], id);
    for (const n in f.anim) for (let i = 0; i < f.anim[n].beelden; i++) { const u = await p.evaluate(([a, n, i]) => DW.beeld(a, n, i, 1), [f.id, n, i]); const { data } = await sharp(Buffer.from(u.split(',')[1], 'base64')).raw().toBuffer({ resolveWithObject: true }); for (let y = 0; y < f.cel; y++) for (let x = 0; x < f.cel; x++) if (data[(y * f.cel + x) * 4 + 3] > 30) { if (x < k[0]) k[0] = x; if (y < k[1]) k[1] = y; if (x > k[2]) k[2] = x; if (y > k[3]) k[3] = y; } }
    const rand = 1.5, l = f.anker[0] - k[0] - rand, r = k[2] + 1 - f.anker[0] - rand, t = f.anker[1] - k[1] - rand, o = k[3] + 1 - f.anker[1] - rand, vrij = f.cel - 2 * (rand + 1.5), s = Math.min(vrij / (l + r), vrij / (t + o)), zoom = z * s;
    P[id] = [+zoom.toFixed(3), +(((rand + 1.5 + l * s) + (vrij - (l + r) * s) / 2) / f.cel).toFixed(3), +(((rand + 1.5 + t * s) + (vrij - (t + o) * s)) / f.cel).toFixed(3)]; if (k[0] <= 0 || k[1] <= 0 || k[2] >= f.cel - 1 || k[3] >= f.cel - 1) console.log('  te groot om te meten:', id); console.log(id, P[id].join(' '));
  }
  await b.close(); fs.writeFileSync(doel, '/* Gemaakt door meetleven.js: zoom en anker (deel van de cel) per figuur, zodat elk beeld precies in zijn cel past. */\nexport default ' + JSON.stringify(P).replace(/\],/g, '],\n') + ';\n');
})();
