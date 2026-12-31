#!/usr/bin/env node
/* Contactvel om renders te beoordelen: per figuur een groot rustbeeld en rijen met de beelden van de animaties.
     node vel.js uit.png [--anim=loop,aanval] [--schaal=1] id id ...      (eerst: node render.js --vel id ...) */
const fs = require('fs'), path = require('path'), sharp = require('/opt/npm-tools/node_modules/sharp');
(async () => {
  const arg = process.argv.slice(2), uit = arg.shift(), opt = Object.fromEntries(arg.filter(a => a.startsWith('--')).map(a => a.slice(2).split('=')));
  const ids = arg.filter(a => !a.startsWith('--')), boek = JSON.parse(fs.readFileSync(path.join(__dirname, 'manifest.json'), 'utf8'));
  const anims = (opt.anim || 'loop,aanval,kracht').split(','), lagen = []; let y = 0, B = 0;
  for (const id of ids) {
    const m = boek[id], cel = m.cel, groot = cel * anims.length, vel = path.join(__dirname, '..', 'dijkwacht', m.src);
    lagen.push({ input: await sharp(path.join(__dirname, 'vel', id + '-groot.png')).resize(groot, groot, { kernel: 'lanczos3' }).png().toBuffer(), left: 0, top: y });
    let r = 0;
    for (const a of anims) {
      const [rij, n] = m.anim[a];
      lagen.push({ input: await sharp(vel).extract({ left: 0, top: rij * cel, width: n * cel, height: cel }).png().toBuffer(), left: groot, top: y + r * cel });
      B = Math.max(B, groot + n * cel); r++;
    }
    y += groot;
  }
  let beeld = sharp({ create: { width: B, height: y, channels: 4, background: { r: 111, g: 160, b: 78, alpha: 1 } } }).composite(lagen).png();
  const buf = await beeld.toBuffer(), s = +(opt.schaal || 1);
  await (s !== 1 ? sharp(buf).resize(Math.round(B * s)) : sharp(buf)).png().toFile(uit);
  console.log(uit, Math.round(B * s) + 'x' + Math.round(y * s));
})();
