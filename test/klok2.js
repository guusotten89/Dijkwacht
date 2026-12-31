const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--no-proxy-server'] });
 const c = await b.newContext({ viewport: { width: 393, height: 793 }, screen: { width: 393, height: 852 }, deviceScaleFactor: 2, hasTouch: true, serviceWorkers: 'block', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)' }); await c.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true })); await c.route(/fonts\./, r => r.abort());
 const p = await c.newPage(); p.on('pageerror', e => console.log('FOUT', e.message)); await p.goto('http://localhost:8124/'); await p.waitForTimeout(1200);
 console.log(await p.evaluate(() => { const r = s => { const q = document.querySelector(s).getBoundingClientRect(); return s + ' ' + Math.round(q.top) + '..' + Math.round(q.bottom); }; return [r('#s-home h1'), r('#s-home .uitzicht'), r('#s-home'), r('#s-home .voet')].join(' | '); }));
 await p.screenshot({ path: '/home/claude/test/klok-h.png', fullPage: true }); await b.close(); })();
