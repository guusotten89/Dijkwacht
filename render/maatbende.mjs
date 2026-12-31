import fs from 'fs';
const log=fs.readFileSync('/tmp/bende.log','utf8'),b=JSON.parse(fs.readFileSync('boek/m-bende.json')),uit={};
globalThis.document??={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>({addColorStop(){},data:[]}),set:()=>true}),width:0,height:0})};
const oud=JSON.parse(fs.readFileSync('lib/m-bende-maat.js','utf8').replace(/^export default /,'').replace(/;\s*$/,''));
let K={};try{const m=await import('./figuren/m-bende.js');for(const d of m.default){const f=d.bouw();let y=null;try{const g=f.wortel;const h=f.g.hoofd;if(h){g?.updateMatrixWorld?.(true);const e=h.matrixWorld.elements;y=e[13]+(f.kop?f.kop.c[1]+f.kop.r:0)}}catch(e){}K[d.id]=y??Object.keys(f).join()}}catch(e){console.log('import',e.message)}
for(const m of log.matchAll(/(vij-\S+)\s.*?(\d+)x\d+ .*?gebruikt (\d+),(\d+),(\d+),(\d+)/g)){const [,id,,x0,y0,x1,y1]=[m[0],m[1],0,+m[3],+m[4],+m[5],+m[6]],c=b[id].cel,k0=id.slice(4),z=(oud[k0]??[.72,.5,.8])[0],A=[(oud[k0]??[0,.5])[1]*c,(oud[k0]??[0,0,.8])[2]*c],w=x1-x0+1,h=y1-y0+1,k=Math.min((c-7)/w,(c-7)/h,1.75/z);
uit[k0]=[+(z*k).toFixed(2),+(((c-k*w)/2+k*(A[0]-x0))/c).toFixed(5),+(((c-k*h)/2+k*(A[1]-y0))/c).toFixed(5),typeof K[id]=='number'?+K[id].toFixed(2):null]}
console.log(JSON.stringify(K).slice(0,1500));fs.writeFileSync('/tmp/maat.json',JSON.stringify(uit));console.log(JSON.stringify(uit).slice(0,900));
