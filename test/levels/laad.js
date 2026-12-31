// laadt het echte spel en start alle levels die er nu zijn
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] }), p = await b.newPage(); let f = 0; p.on('pageerror', e => { f++; console.log('FOUT', e.message, e.stack.split('\n')[1]); }); await p.route(/^https?:/, r => r.abort());
  await p.goto('file:///home/claude/dijkwacht/index.html'); await p.waitForTimeout(600);
  console.log(await p.evaluate(() => { const u = []; S.uitleg = 1; for (let i = 0; i < LEVELS.length; i++) try { startSpel('veldtocht', i); if (G.plekken.length !== G.L.plekken) u.push((i + 1) + ' plekken ' + G.plekken.length + '/' + G.L.plekken); } catch (e) { u.push((i + 1) + ' ' + e.message + e.stack.split('\n')[1]); } try { startSpel('snel', 0); } catch (e) { u.push('snel ' + e.message); } return 'PADEN ' + PADEN.length + ', LEVELS ' + LEVELS.length + ', opmerkingen: ' + (u.join('; ') || 'geen'); }));
  await p.waitForTimeout(1500); console.log('paginafouten', f); await b.close(); })();
