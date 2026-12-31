#!/usr/bin/env node
/* rand.js id anim beeld: welke beeldpunten liggen tegen de onder- en bovenrand van een cel (x-bereik en kleur), om de boosdoener te vinden. */
const path = require('path'), fs = require('fs'), sharp = require('/opt/npm-tools/node_modules/sharp');
(async () => {
  const [id, anim, beeld] = process.argv.slice(2), boek = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8')), m = boek[id], c = m.cel, [rij] = m.anim[anim];
  const { data, info } = await sharp(path.join(__dirname, '..', '..', 'dijkwacht', m.src)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => { const o = ((rij * c + y) * info.width + beeld * c + x) * 4; return [data[o], data[o + 1], data[o + 2], data[o + 3]]; };
  for (const y of [0, 1, 2, 4, 8, c - 12, c - 8, c - 4, c - 2, c - 1]) { let x0 = -1, x1 = -1, som = [0, 0, 0, 0], n = 0; for (let x = 0; x < c; x++) { const p = px(x, y); if (p[3] > 40) { if (x0 < 0) x0 = x; x1 = x; n++; for (let k = 0; k < 4; k++) som[k] += p[k]; } } console.log('y', y, n ? 'x ' + x0 + '..' + x1 + ' n ' + n + ' kleur ' + som.map(v => Math.round(v / n)).join(',') : '-'); }
  for (const x of [0, 1, 4, c - 4, c - 1]) { let y0 = -1, y1 = -1, n = 0; for (let y = 0; y < c; y++) if (px(x, y)[3] > 40) { if (y0 < 0) y0 = y; y1 = y; n++; } console.log('x', x, n ? 'y ' + y0 + '..' + y1 + ' n ' + n : '-'); }
})();
