/* Controle: kloppen de ingangen van de tweede groep vijanden in manifest.json en sprites.js met de sheets op schijf? */
const fs = require('fs'), path = require('path'), sharp = require('/opt/npm-tools/node_modules/sharp'), vm = require('vm');
(async () => {
  const boek = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'render', 'manifest.json'), 'utf8')), ctx = {}; let goed = true;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'dijkwacht', 'sprites.js'), 'utf8') + ';this.S = SPRITES;', ctx);
  const defs = (await import(path.join(__dirname, '..', 'render', 'figuren', 'vijanden2.js'))).default;
  for (const id of ['vij-sj', 'vij-sp', 'vij-spk', 'vij-ru', 'vij-gh', 'vij-sk', 'vij-ak', 'vij-b4', 'vij-b5', 'vij-b6', 'vij-b7']) {
    const m = boek[id], s = ctx.S[id], f = path.join(__dirname, '..', 'dijkwacht', 'sprites', id + '.webp');
    if (!m || !s || !fs.existsSync(f)) { console.log(id, 'ONTBREEKT', !!m, !!s, fs.existsSync(f)); goed = false; continue; }
    const i = await sharp(f).metadata(), kol = Math.max(...Object.values(m.anim).map(a => a[1])), rij = Object.keys(m.anim).length, d = defs.find(x => x.id === id), wil = +(d.veld.hoogte / (d.veld.kruin * Math.cos(32 * Math.PI / 180) * 36 * (d.cel || 128) / 128 * (d.zoom || 1))).toFixed(4),
      klopt = i.width === kol * m.cel && i.height === rij * m.cel && JSON.stringify(m) === JSON.stringify(s) && m.cel === (d.cel || 128) && Math.abs(m.schaal - wil) < 1e-4 && Object.keys(d.anim).join() === Object.keys(m.anim).join();
    if (!klopt) goed = false;
    console.log(id.padEnd(8), 'cel', String(m.cel).padEnd(4), 'schaal', String(m.schaal).padEnd(7), 'hoog', String(m.hoog).padEnd(4), 'veld', (m.hoog * m.schaal).toFixed(0).padStart(3), (fs.statSync(f).size / 1024).toFixed(0).padStart(4) + ' kB', i.width + 'x' + i.height, Object.entries(m.anim).map(([n, a]) => n + ':' + a[1] + '@' + a[2]).join(' '), klopt ? '' : '  KLOPT NIET');
  }
  console.log(goed ? 'manifest klopt' : 'MANIFEST KLOPT NIET: render de eigen figuren opnieuw'); process.exit(goed ? 0 : 1);
})();
