#!/usr/bin/env node
/* kader.js id ...: per beeld van een sheet het gebruikte kader [links, boven, rechts, onder] (alfa > 40), om te zien welk beeld welke celrand raakt. */
const path = require('path'), fs = require('fs'), sharp = require('/opt/npm-tools/node_modules/sharp');
(async () => {
  const boek = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));
  for (const id of process.argv.slice(2)) {
    const m = boek[id], c = m.cel, { data, info } = await sharp(path.join(__dirname, '..', '..', 'dijkwacht', m.src)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    console.log(id, 'schaal', m.schaal, 'hoog', m.hoog);
    for (const [n, [rij, aantal]] of Object.entries(m.anim)) {
      const regels = [];
      for (let i = 0; i < aantal; i++) {
        let x0 = c, y0 = c, x1 = -1, y1 = -1;
        for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) if (data[((rij * c + y) * info.width + i * c + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        regels.push([x0, y0, x1, y1].join(',') + (x0 === 0 || y0 === 0 || x1 === c - 1 || y1 === c - 1 ? '!' : ''));
      }
      console.log('  ' + n.padEnd(7), regels.join('  '));
    }
  }
})();
