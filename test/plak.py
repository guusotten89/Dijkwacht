import sys
from PIL import Image
uit,kol,s,*f=sys.argv[1:]; kol=int(kol); s=float(s)
ims=[Image.open(x).convert('RGB') for x in f]; ims=[i.resize((int(i.width*s),int(i.height*s))) for i in ims]
w=max(i.width for i in ims);h=max(i.height for i in ims); r=-(-len(ims)//kol)
o=Image.new('RGB',(w*kol,h*r)); [o.paste(i,((n%kol)*w,(n//kol)*h)) for n,i in enumerate(ims)]; o.save(uit)
