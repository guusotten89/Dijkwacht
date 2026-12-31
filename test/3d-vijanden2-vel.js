/* Contactvel van de tweede groep vijanden: per wezen een groot beeld en alle animaties als rijen.
     node 3d-vijanden2-vel.js [uit.png]      (eerst in render/: node render.js --vel vij-sj vij-sp ... zodat vel/<id>-groot.png bestaat) */
const fs = require('fs'), path = require('path'), sharp = require('/opt/npm-tools/node_modules/sharp');
const R = path.join(__dirname, '..', 'render'), SPEL = path.join(__dirname, '..', 'dijkwacht');
const WIE = [['vij-sj', 'Veensjamaan'], ['vij-sp', 'Grotspin'], ['vij-spk', 'Spinnetje'], ['vij-ru', 'Zwijnruiter'], ['vij-gh', 'Dwaalspook'], ['vij-sk', 'Grafwachter'], ['vij-ak', 'Askrijger'],
  ['vij-b4', 'Spinnenmoeder'], ['vij-b5', 'Zwijnenhoofdman'], ['vij-b6', 'Moerasheks'], ['vij-b7', 'Grafkoning']];
(async () => {
  const uit = process.argv[2] || path.join(__dirname, '3d-vijanden2.png'), boek = JSON.parse(fs.readFileSync(path.join(R, 'manifest.json'), 'utf8')), lagen = [], tekst = []; let y = 0, B = 0;
  for (const [id, naam] of WIE) {
    const m = boek[id], cel = m.cel, s = cel > 192 ? 192 / cel : 1, tegel = Math.round(cel * s), namen = Object.keys(m.anim), groot = tegel * 2, hoog = Math.max(2, namen.length) * tegel, vel = path.join(SPEL, m.src);
    lagen.push({ input: await sharp(path.join(R, 'vel', id + '-groot.png')).resize(groot, groot, { kernel: 'lanczos3' }).png().toBuffer(), left: 0, top: y + Math.round((hoog - groot) / 2) });
    tekst.push(`<text x="8" y="${y + 20}" font-size="17" font-weight="bold">${id} ${naam}</text><text x="8" y="${y + 38}" font-size="13">cel ${cel}, veldhoogte ${Math.round(m.hoog * m.schaal)}, ${(fs.statSync(vel).size / 1024).toFixed(0)} kB</text>`);
    namen.forEach((a, r) => {
      const [rij, n, fps] = m.anim[a];
      tekst.push(`<text x="${groot + 4}" y="${y + r * tegel + 14}" font-size="12" fill-opacity=".75">${a} ${n} @ ${fps}${m.eens[a] != null ? ', raak ' + m.eens[a] : ''}</text>`);
      B = Math.max(B, groot + n * tegel);
      const top = y + r * tegel;
      lagen.push((async () => ({ input: await sharp(vel).extract({ left: 0, top: rij * cel, width: n * cel, height: cel }).resize(n * tegel, tegel, { kernel: 'lanczos3' }).png().toBuffer(), left: groot, top }))());
    });
    y += hoog + 6;
  }
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${B}" height="${y}" font-family="DejaVu Sans, sans-serif" fill="#1b2440">${tekst.join('')}</svg>`);
  await sharp({ create: { width: B, height: y, channels: 4, background: { r: 111, g: 160, b: 78, alpha: 1 } } }).composite([...(await Promise.all(lagen)), { input: svg, left: 0, top: 0 }]).png({ compressionLevel: 9 }).toFile(uit);
  console.log(uit, B + 'x' + y, (fs.statSync(uit).size / 1024).toFixed(0) + ' kB');
})();
