import sys; from PIL import Image, ImageDraw
uit,kol,b=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); f=sys.argv[4:]; h=b*9//16
im=Image.new('RGB',(kol*b,((len(f)+kol-1)//kol)*h))
for i,p in enumerate(f): im.paste(Image.open(p).convert('RGB').resize((b,h),Image.LANCZOS),((i%kol)*b,(i//kol)*h))
im.save(uit,quality=88)
