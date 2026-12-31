/* node hulp/kijkbijz.js uit.png sup kolommen id:anim:beeld ... : snelle blik op losse beelden van figuren/${process.env.MODULE||"m-volk"}.js, zonder sheet of manifest */
const path = require('path'), { chromium } = require('/opt/npm-tools/node_modules/playwright'), sharp = require('/opt/npm-tools/node_modules/sharp'), H = path.join(__dirname, '..');
(async () => {
  const [uit, sup, kol, ...lijst] = process.argv.slice(2), maat = +(process.env.MAAT || 1);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage(); let fout = false;
  p.on('pageerror', e => { fout = true; console.error('FOUT', e.message, (e.stack || '').split('\n').slice(1, 4).join(' ')); }); p.on('console', m => { const t = m.text(); if (/error|warn/.test(m.type()) && !/GPU stall|swiftshader|fallback/i.test(t)) console.error('[p]', t.slice(0, 600)); });
  await p.goto('file://' + path.join(H, 'render.html') + `?mod=${process.env.MODULE||"m-volk"}.js`); await p.waitForFunction(() => window.klaar === true, null, { timeout: 60000 }).catch(() => { fout = true; }); if (fout) { await b.close(); process.exit(1); }
  const defs = Object.fromEntries((await p.evaluate(() => DW.lijst())).map(d => [d.id, d])), T = [];
  for (const l of lijst) { const [id, an, i] = l.split(':'), t0 = Date.now(), url = await p.evaluate(([a, b, c, s]) => DW.beeld(a, b, c, s), [id, an || 'rust', +(i || 0), +sup]); const c = Math.round(defs[id].cel * maat); T.push({ c, buf: await sharp(Buffer.from(url.split(',')[1], 'base64')).resize(c, c, { kernel: 'lanczos3' }).png().toBuffer() }); console.log(l, defs[id].cel, Date.now() - t0 + 'ms'); }
  const C = Math.max(...T.map(t => t.c)), K = +kol, g = process.env.GROND ? process.env.GROND.split(',').map(Number) : [111, 160, 78];
  await sharp({ create: { width: K * C, height: Math.ceil(T.length / K) * C, channels: 4, background: { r: g[0], g: g[1], b: g[2], alpha: 1 } } }).composite(T.map((t, i) => ({ input: t.buf, left: (i % K) * C + (C - t.c >> 1), top: Math.floor(i / K) * C + C - t.c }))).png().toFile(uit); await b.close();
})();
