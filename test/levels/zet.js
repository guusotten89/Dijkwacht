// zet de PADEN uit nieuw.js in paden.js; de rest van paden.js blijft staan
const fs = require('fs'), f = '/home/claude/dijkwacht/paden.js', s = fs.readFileSync(f, 'utf8'), n = fs.readFileSync(__dirname + '/nieuw.js', 'utf8').trimEnd() + '\n';
const a = s.indexOf('const PADEN = ['), b = s.indexOf('];\n', a) + 3; fs.writeFileSync(f, s.slice(0, a) + n + s.slice(b)); new Function(n + 'return PADEN')();
console.log('gezet', new Function(n + 'return PADEN')().length);
