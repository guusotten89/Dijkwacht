# python3 opkaart.py uit.png kaart x0 y0 id:anim:beeld:x:y ... : sprites op ware grootte op een echte kaart (2.4 beeldpunten per veldpunt), 400x260 veldpunten
from PIL import Image, ImageDraw; import re,sys
uit,k,x0,y0,*L=sys.argv[1:]; x0=int(x0); y0=int(y0); D='/home/claude/dijkwacht/'; s=open(D+'sprites.js').read(); Z=2.4*1.6
def info(i):
    r=re.search(r"^\s*'"+re.escape(i)+r"': \{src:'([^']+)',cel:(\d+),anker:\[(\d+),(\d+)\],schaal:([\d.]+),hoog:[\d.]+,anim:\{(.*?)\}",s,re.M); return r[1],int(r[2]),int(r[3]),int(r[4]),float(r[5]),dict((a,int(b)) for a,b in re.findall(r"(\w+):\[(\d+)",r[6]))
m=Image.open(D+f'kaarten/k{int(k):02d}.webp').convert('RGB'); f=m.width/1220; B,H=400,260
o=m.crop([int(v*f) for v in(x0+130,y0+100,x0+130+B,y0+100+H)]).resize((int(B*Z),int(H*Z)),Image.LANCZOS); d=ImageDraw.Draw(o,'RGBA')
for l in sorted(L,key=lambda q:float(q.split(':')[4])):
    i,a,n,x,y=l.split(':'); src,c,ax,ay,sc,an=info(i); x=(float(x))*Z; y=(float(y))*Z; r=an.get(a,0)
    d.ellipse((x-8*Z,y-3*Z,x+8*Z,y+3*Z),fill=(10,15,40,90)); im=Image.open(D+src).convert('RGBA').crop((int(n)*c,r*c,int(n)*c+c,r*c+c)); im=im.resize((int(c*sc*Z),)*2,Image.LANCZOS); o.paste(im,(int(x-ax*sc*Z),int(y-ay*sc*Z)),im)
o.save(uit)
