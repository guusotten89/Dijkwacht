const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
  const p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('LOG', m.text()));
  await p.goto('file:///home/claude/render/proef.html'); await p.waitForTimeout(1500);
  console.log(await p.evaluate(() => window.klaar));
  const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/png'));
  require('fs').writeFileSync('proef.png', Buffer.from(d.split(',')[1], 'base64'));
  await b.close();
})();
