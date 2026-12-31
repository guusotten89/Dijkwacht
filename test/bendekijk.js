const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--allow-file-access-from-files','--use-gl=swiftshader','--enable-unsafe-swiftshader']}),p=await(await b.newContext({viewport:{width:1180,height:820},deviceScaleFactor:1})).newPage();
p.on('pageerror',e=>console.log('FOUT',e.message,(e.stack||'').split('\n')[1]));await p.route(/^https?:/,r=>r.abort());await p.goto('file:///home/claude/dijkwacht/index.html');await p.waitForTimeout(400);
for(const [i,w,z] of [[4,5,1],[10,5,1],[28,7,1],[34,8,1],[41,9,1],[48,11,1]]){
 await p.evaluate(([i,w])=>{document.querySelectorAll('.scherm').forEach(s=>s.classList&&s.id);S.uitleg=1;S.level=50;begin('veldtocht',i);
  G.goud=[9999,0];const ss=['boog','magie','mortier','kazerne'];G.plekken.forEach((q,k)=>{if(k%2===0){try{bouw(q,ss[k/2%4]);verbeter(q)}catch(e){}}});
  laadVijandBeelden();G.wave=w-1;startWave();for(let k=0;k<11/.05;k++){stap(.05);G.levens=20}G.pauze=false},[i,w]);
 await p.waitForTimeout(2500);await p.screenshot({path:`/home/claude/test/bk-${i+1}.png`})}
await p.evaluate(()=>{for(const t in VIJ)if(t!=='bg7')S.gezien[t]=1;});await b.close()})();
