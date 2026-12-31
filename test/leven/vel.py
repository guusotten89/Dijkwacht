# contactvel: python3 vel.py uit.png schaal id id ...  toont elke animatierij op groen, schaal x beeldpunten van het blad
import json,sys
from PIL import Image,ImageDraw
uit,s=sys.argv[1],float(sys.argv[2]);ids=sys.argv[3:]
M=json.load(open('/home/claude/render/manifest.json'));ids=[i for i in M if i.startswith('leven-') and (not ids or any(i=='leven-'+w for w in ids))]
rij=[];x=y=h=0;W=1800;plaats=[]
for i in ids:
    im=Image.open('/home/claude/dijkwacht/'+M[i]['src']).convert('RGBA');im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS)
    if x+im.width>W and x>0:x=0;y+=h+16;h=0
    plaats.append((i,im,x,y));x+=im.width+8;h=max(h,im.height)
v=Image.new('RGBA',(W,y+h+16),(112,165,82,255));d=ImageDraw.Draw(v)
for i,im,x,y in plaats: v.alpha_composite(im,(x,y+12));d.text((x+2,y),i[6:],fill='white')
v.convert('RGB').save(uit)
