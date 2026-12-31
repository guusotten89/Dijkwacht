/* node exporteer.js : leest de levels uit het spel en schrijft data/<nr>.json (paden, bouwplekken, water, blikvangers, openingen, uitgangen, vrij te houden plekken) */
const fs = require('fs'), path = require('path'); const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }), p = await b.newPage(); p.on('pageerror', e => console.error('FOUT', e.message)); await p.route(/^https?:/, r => r.abort()); await p.goto('file://' + path.join(__dirname, '../../dijkwacht/index.html')); await p.waitForTimeout(300);
  const l = await p.evaluate(() => kaartGegevens()); const D = path.join(__dirname, 'data'); for (const f of fs.readdirSync(D)) if (/^\d+\.json$/.test(f) && parseInt(f) < 800 && !l.some(d => d.nr === parseInt(f))) fs.unlinkSync(path.join(D, f));
  let n = 0; for (const d of l) { const f = path.join(D, d.nr + '.json'), t = JSON.stringify(d); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== t) { fs.writeFileSync(f, t); n++; } } console.log(l.length + ' kaarten, ' + n + ' gewijzigd'); await b.close();
})();
