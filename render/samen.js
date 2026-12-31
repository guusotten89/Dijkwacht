/* node samen.js : voegt manifest.json en boek/*.json samen tot dijkwacht/sprites.js */
const fs = require('fs'), path = require('path'), HIER = __dirname, SPEL = path.join(HIER, '..', 'dijkwacht');
const boek = JSON.parse(fs.readFileSync(path.join(HIER, 'manifest.json'))); for (const f of fs.readdirSync(path.join(HIER, 'boek'))) if (f.endsWith('.json')) Object.assign(boek, JSON.parse(fs.readFileSync(path.join(HIER, 'boek', f))));
for (const id of Object.keys(boek)) if (!fs.existsSync(path.join(SPEL, boek[id].src))) delete boek[id];
const regels = Object.keys(boek).sort().map(id => "  '" + id + "': " + JSON.stringify(boek[id]).replace(/"(\w+)":/g, '$1:').replace(/"/g, "'"));
fs.writeFileSync(path.join(SPEL, 'sprites.js'), "'use strict';\n/* Dijkwacht: manifest van de gerenderde figuren. Gemaakt door render/render.js, niet met de hand bewerken.\n   anim: naam -> [rij, aantal beelden, beelden per seconde]. eens: animaties die een keer spelen, met het raakbeeld (het beeld waarop de klap valt; raaktijd = raakbeeld / fps).\n   anker: het punt tussen de voeten in de cel. schaal: veldpunten per beeldpunt. hoog: hoogte van de figuur in rust boven het anker (beeldpunten). */\nconst SPRITES = {\n" + regels.join(',\n') + '\n};\n');
console.log(Object.keys(boek).length + ' figuren');
