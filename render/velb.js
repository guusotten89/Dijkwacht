const fs=require('fs'),path=require('path'),sharp=require('/opt/npm-tools/node_modules/sharp');
(async()=>{const [uit,mod,kol,...ids]=process.argv.slice(2),b=JSON.parse(fs.readFileSync(`boek/${mod}.json`));const K=+kol,G=170,L=[];let i=0;
for(const id of ids){const m=b[id],c=m.cel,vel=path.join('..','dijkwacht',m.src),x=(i%K)*(G+3*120),y=Math.floor(i/K)*(G+6);
const p=path.join('vel',id+'-groot.png');if(fs.existsSync(p))L.push({input:await sharp(p).resize(G,G).png().toBuffer(),left:x,top:y});
let k=0;for(const [a,f] of [['loop',1],['aanval',1],['aanval',4],['loop',5],['extra',4],['sterf',5]]){if(!m.anim[a]||k>5){k++;continue}const [r,n]=m.anim[a];const im=await sharp(vel).extract({left:Math.min(f,n-1)*c,top:r*c,width:c,height:c}).resize(116,116,{fit:'cover'}).extract({left:0,top:16,width:116,height:85}).png().toBuffer();L.push({input:im,left:x+G+(k%3)*118,top:y+Math.floor(k/3)*86});k++}
i++}
await sharp({create:{width:K*(G+360),height:Math.ceil(i/K)*(G+6),channels:4,background:{r:111,g:160,b:78,alpha:1}}}).composite(L).png().toFile(uit)})();
