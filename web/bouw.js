/* node bouw.js : maakt van het spel (../dijkwacht) de webapp in uit/ voor GitHub Pages */
const fs = require('fs'), path = require('path'), crypto = require('crypto'); const BRON = path.join(__dirname, '../dijkwacht'), UIT = path.join(__dirname, 'uit');
fs.mkdirSync(UIT, { recursive: true }); for (const f of fs.readdirSync(UIT)) if (f !== '.git') fs.rmSync(path.join(UIT, f), { recursive: true }); fs.cpSync(BRON, UIT, { recursive: true });
for (const f of ['icoon-180.png', 'icoon-192.png', 'icoon-512.png', 'web.js']) fs.copyFileSync(path.join(__dirname, f), path.join(UIT, f)); fs.writeFileSync(path.join(UIT, '.nojekyll'), '');
{ const tel = d => fs.readdirSync(d).reduce((n, f) => { if (f === '.git') return n; const p = path.join(d, f), t = fs.statSync(p); return n + (t.isDirectory() ? tel(p) : t.size); }, 0), GROOTTE = Math.round(tel(UIT) / 1048576), w = path.join(UIT, 'web.js'); fs.writeFileSync(w, fs.readFileSync(w, 'utf8').replace('45 MB', GROOTTE + ' MB')); }
let h = fs.readFileSync(path.join(UIT, 'index.html'), 'utf8'); const zet = (a, b) => { if (h.split(a).length !== 2) throw new Error('niet gevonden: ' + a); h = h.replace(a, b); };
h = h.replace(/<meta name="claude:search"[^>]*>\n/, ''); zet('<title>Dijkwacht</title>', `<title>Dijkwacht</title>
<meta name="description" content="Dijkwacht, een eigen tower defense spel met 50 levels.">
<meta name="robots" content="noindex">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Dijkwacht">
<link rel="manifest" href="app.webmanifest">
<link rel="apple-touch-icon" href="icoon-180.png">
<link rel="icon" href="icoon-192.png">`);
zet('    <footer class="voet">', '    <p id="web-tip" hidden></p>\n    <footer class="voet">'); zet('<script src="ui.js"></script>', '<script src="ui.js"></script>\n<script src="web.js"></script>');
zet('/* Startscherm: het uitzicht', '#web-tip{margin:0 auto;padding:9px 16px;border-radius:10px;background:rgba(15,26,60,.86);color:#fff;font-weight:700;text-align:center}\n/* Startscherm: het uitzicht'); fs.writeFileSync(path.join(UIT, 'index.html'), h);
fs.writeFileSync(path.join(UIT, 'app.webmanifest'), JSON.stringify({ name: 'Dijkwacht', short_name: 'Dijkwacht', lang: 'nl', start_url: './', scope: './', id: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], orientation: 'any', background_color: '#141c3a', theme_color: '#141c3a', icons: [{ src: 'icoon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icoon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] }, null, 1));
fs.writeFileSync(path.join(UIT, 'README.md'), '# Dijkwacht\n\nEen eigen tower defense spel voor iPhone en iPad. Open de pagina in Safari en kies Deel, Zet op beginscherm.\n');
const L = {}, loop = d => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (f === '.git') continue; if (fs.statSync(p).isDirectory()) loop(p); else { const r = path.relative(UIT, p).split(path.sep).join('/'); if (!/^(sw\.js|README\.md|\.nojekyll)$/.test(r)) L[r] = crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 10); } } }; loop(UIT);
const kern = Object.keys(L).filter(p => /\.(js|html|webmanifest)$/.test(p) || p === 'kaft.webp'); let sw = fs.readFileSync(path.join(__dirname, 'sw.bron.js'), 'utf8').replace('/*LIJST*/{}', JSON.stringify(L)).replace('/*KERN*/[]', JSON.stringify(kern)); fs.writeFileSync(path.join(UIT, 'sw.js'), sw); console.log(Object.keys(L).length + ' bestanden');
