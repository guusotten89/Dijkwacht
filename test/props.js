const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1500, height: 900 }, deviceScaleFactor: 1 })).newPage();
  const fouten = [];
  page.on('pageerror', e => fouten.push('PAGEERROR ' + e.message));
  await page.goto('file:///home/claude/dijkwacht/index.html'); await page.waitForTimeout(400);
  await page.evaluate(() => {
    const c = document.createElement('canvas'); c.width = 1500; c.height = 900; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999';
    document.body.appendChild(c); const g = c.getContext('2d');
    const lijst = [['kampvuur', 'weide'], ['tent', 'weide'], ['hek', 'weide'], ['wegwijzer', 'weide'], ['hooiberg', 'weide'], ['put', 'weide'], ['kar', 'weide', { v: 0 }], ['kar', 'weide', { v: 1 }], ['kar', 'weide', { v: 2 }], ['ton', 'weide'], ['stronk', 'weide', { v: 1 }], ['stam', 'weide'],
      ['lantaarn', 'weide'], ['hut', 'weide'], ['hut', 'avond', { licht: true }], ['steiger', 'weide', { lang: 22 }], ['netrek', 'weide'], ['sloep', 'weide'], ['ijskristal', 'sneeuw'], ['sneeuwpop', 'sneeuw'], ['iglo', 'sneeuw'], ['stalagmiet', 'grot'], ['mijnkar', 'grot', { v: 1 }], ['ertshoop', 'grot'],
      ['mijningang', 'grot'], ['rails', 'grot', { lang: 62, dy: .26 }], ['yurt', 'steppe', { v: 0 }], ['yurt', 'steppe', { v: 1 }], ['vaandel', 'steppe'], ['ribben', 'steppe'], ['totem', 'steppe'], ['paalhut', 'moeras'], ['riet', 'moeras'], ['vlonder', 'moeras', { n: 6 }], ['graf', 'herfst', { v: 0 }], ['graf', 'herfst', { v: 1 }],
      ['graf', 'herfst', { v: 2 }], ['beeld', 'herfst'], ['zuil', 'herfst'], ['pompoen', 'herfst'], ['vogelverschrikker', 'herfst'], ['obelisk', 'as'], ['schedel', 'as'], ['spies', 'as'], ['lavapoel', 'as', { rx: 18, ry: 8 }], ['runen', 'woud'], ['menhir', 'woud', { v: 0 }], ['menhir', 'woud', { v: 1 }],
      ['uilboom', 'woud'], ['loof', 'weide', { v: 0, k: 0 }], ['loof', 'weide', { v: 1, k: 1 }], ['loof', 'herfst', { v: 2, k: 1 }], ['den', 'sneeuw'], ['rots', 'weide', { v: 1 }], ['zwam', 'woud'], ['struik', 'weide'], ['hek', 'herfst', { n: 7, ijzer: true }]];
    const kol = 12, cw = 125, ch = 178;
    lijst.forEach(([soort, pal, o], i) => {
      const x = (i % kol) * cw, y = Math.floor(i / kol) * ch, bio = BIOOM[pal];
      g.fillStyle = bio.gras[0]; g.fillRect(x, y, cw - 2, ch - 2);
      g.save(); g.translate(x + (soort === 'hek' ? 20 : cw / 2), y + (soort === 'steiger' || soort === 'runen' ? 80 : ch - 30)); g.scale(2.4, 2.4);
      tekenProp(g, Object.assign({ x: 0, y: 0, soort, m: 1, v: 0, k: 0 }, o), bio); g.restore();
      g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.fillText(soort, x + 4, y + 12);
    });
    // effecten
    const y0 = 5 * ch - 170 + 178; 
  });
  await page.screenshot({ path: '/home/claude/test/land/props.png' });
  console.log(fouten.length ? fouten.join('\n') : 'geen fouten');
  await browser.close();
})();
