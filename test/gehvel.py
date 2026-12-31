# contactvel van geh-figuren: python3 gehvel.py uit.png schaal id id ...
import sys
from PIL import Image
uit,s,ids=sys.argv[1],float(sys.argv[2]),sys.argv[3:]
ims=[Image.open(f'/home/claude/render/vel/geh-{i}.png').convert('RGB') for i in ids]
ims=[i.resize((int(i.width*s),int(i.height*s))) for i in ims]
# leg naast elkaar in rijen van max 1500 breed
rows=[];cur=[];w=0
for i in ims:
    if w+i.width>1560 and cur: rows.append(cur);cur=[];w=0
    cur.append(i);w+=i.width+6
rows.append(cur)
B=max(sum(i.width+6 for i in r) for r in rows);H=sum(max(i.height for i in r)+6 for r in rows)
o=Image.new('RGB',(B,H),(30,30,30));y=0
for r in rows:
    x=0
    for i in r:o.paste(i,(x,y));x+=i.width+6
    y+=max(i.height for i in r)+6
o.save(uit)
