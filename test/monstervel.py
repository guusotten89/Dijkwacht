from PIL import Image
import glob,json,sys
ids=[]
for f in sys.argv[2:]:
    b=json.load(open(f'/home/claude/render/boek/m-{f}.json')); ids+=[(k,v) for k,v in sorted(b.items()) if k.startswith('vij-') or f=='geheim']
W=11; n=len(ids); u=Image.new('RGB',(W*160,((n-1)//W+1)*160),(104,158,82))
for i,(k,v) in enumerate(ids):
    im=Image.open('/home/claude/dijkwacht/'+v['src']).convert('RGBA'); c=v['cel']; r=im.crop((0,0,c,c)).resize((160,160)); u.paste(r,((i%W)*160,(i//W)*160),r)
u.save(sys.argv[1]); print(n)
