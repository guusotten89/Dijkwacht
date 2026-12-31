# Contactvel van de 3D-torens met bemanning.  python3 3d-torens-vel.py uit.png [schaal px per veldpunt] [soort ...]
import json, subprocess, sys
from PIL import Image
js="const fs=require('fs');console.log(JSON.stringify(new Function(fs.readFileSync('/home/claude/dijkwacht/sprites.js','utf8')+';return SPRITES')()))"
S=json.loads(subprocess.check_output(['node','-e',js])); D='/home/claude/dijkwacht/'
uit=sys.argv[1]; Z=float(sys.argv[2]) if len(sys.argv)>2 else 2.8; soorten=sys.argv[3:] or ['boog','magie','mortier','kazerne']
STANDEN=['0','1','2','a','a5','b','b5']; B=78; H=142
VOLK={'boog':dict(zip(STANDEN,['schutter-0','schutter-1','schutter-2','schutter-scherp','schutter-scherp','schutter-kruis','schutter-kruis'])),'magie':dict(zip(STANDEN,['magier-0','magier-1','magier-2','magier-storm','magier-storm','magier-vries','magier-vries'])),'mortier':dict(zip(STANDEN,['kanonnier-0','kanonnier-1','kanonnier-2','kanonnier-bombarde','kanonnier-bombarde','kanonnier-vuurpot','kanonnier-vuurpot']))}
cache={}
def beeld(id,an,i=0):
    d=S[id]; im=cache.setdefault(id,Image.open(D+d['src']).convert('RGBA')); c=d['cel']; r=d['anim'][an][0]; return im.crop((i*c,r*c,(i+1)*c,(r+1)*c))
def plak(vel,id,an,x,y,i=0,spiegel=False):
    if id not in S or an not in S[id]['anim']: return
    d=S[id]; b=beeld(id,an,i); k=d['schaal']*Z; w=round(d['cel']*k)
    if spiegel: b=b.transpose(Image.FLIP_LEFT_RIGHT)
    b=b.resize((w,w),Image.LANCZOS); vel.alpha_composite(b,(round(x*Z-d['anker'][0]*k),round(y*Z-d['anker'][1]*k)))
rij=[100 if s=='mortier' else 112 if s=='kazerne' else 128 for s in soorten]
vel=Image.new('RGBA',(round(B*7*Z),round((sum(rij)+10*len(rij))*Z)),(108,158,82,255)); y=0
for s,h in zip(soorten,rij):
    y+=h+10
    for i,st in enumerate(STANDEN):
        id='gebouw-%s-%s'%(s,st)
        if id not in S: continue
        x=B*(i+.5); yy=y-14; p=S[id].get('punt',{})
        plak(vel,id,'achter',x,yy)
        for q in p.get('vlam',[]): plak(vel,'deel-vlam','rust',x+q[0],yy+q[1])
        if s=='mortier': q=p['loop'][0]; plak(vel,'deel-loop-'+st,'rust',x+q[0],yy+q[1]); plak(vel,id,'voor',x,yy)
        for k,q in enumerate(sorted(p.get('volk',[]),key=lambda q:q[1])):
            v=VOLK[s][st]
            if s=='mortier' and q[0]>0: plak(vel,'toren-lader-'+('2' if i>1 else '1'),'rust',x+q[0],yy+q[1],0,True)
            else: plak(vel,'toren-'+v,'rust',x+q[0],yy+q[1])
            if s=='magie': plak(vel,'deel-kristal','k'+str(min(5,i)),x+q[0]+9,yy+q[1]-26.4)
        if s!='mortier': plak(vel,id,'voor',x,yy)
        for q in p.get('vlag',[]): plak(vel,'deel-vlag-'+({'boog':'groen','mortier':'rood','kazerne':'oranje'}[s]),'rust',x+q[0],yy+q[1],i%6)
vel.convert('RGB').save(uit); print(vel.size)
