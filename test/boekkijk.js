const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--allow-file-access-from-files']});
for(const [w,h] of [[1180,820],[393,852],[852,393]]){const p=await(await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1})).newPage();
p.on('pageerror',e=>console.log('FOUT',e.message,(e.stack||'').split('\n')[1]));await p.route(/^https?:/,r=>r.abort());await p.goto('file:///home/claude/dijkwacht/index.html');await p.waitForTimeout(500);
await p.screenshot({path:`/home/claude/test/bo-${w}-h.png`});
await p.evaluate(()=>{for(const t in VIJ)if(t!=='bz4')S.gezien[t]=1;tekenBoek.deel='zee';naar('boek')});await p.waitForTimeout(1200);await p.screenshot({path:`/home/claude/test/bo-${w}-m.png`});
await p.evaluate(()=>{naar('geheimen')});await p.waitForTimeout(700);await p.screenshot({path:`/home/claude/test/bo-${w}-g.png`});
console.log(w,await p.evaluate(()=>document.documentElement.scrollWidth));}await b.close()})();
