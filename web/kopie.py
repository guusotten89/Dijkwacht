import os,re,shutil
D='/tmp/bron'
def kop(bron,doel,ext,skip=()):
    for d,ds,fs in os.walk(bron):
        ds[:]=[x for x in ds if x not in ('node_modules','.git','uit')+tuple(skip)]
        for f in fs:
            p=os.path.join(d,f)
            if f.endswith(ext) and os.path.getsize(p)<3e6:
                q=os.path.join(D,doel,os.path.relpath(p,bron)); os.makedirs(os.path.dirname(q),exist_ok=True); shutil.copy2(p,q)
kop('/home/claude/dijkwacht','spel',('.js','.html','.webp','.json'),('kaarten',)); os.makedirs(D+'/spel/kaarten',exist_ok=True); shutil.copy2('/home/claude/dijkwacht/kaarten/lijst.js',D+'/spel/kaarten/')
kop('/home/claude/render','render',('.js','.mjs','.html','.md','.json'),('proef',))
kop('/home/claude/test','test',('.js','.mjs','.html','.py'))
for d,ds,fs in os.walk(D):
    for f in fs:
        p=os.path.join(d,f)
        if '/.git' in p or f.endswith(('.webp','.png')): continue
        s=open(p,errors='ignore').read()
        for m in re.finditer(r'guus|otten89|erasmus|\bnmi|nexyz|gmail|2c524937|8b86a3ae|c94b98|sk-ant|password|kingdom rush',s,re.I): print(p,repr(s[max(0,m.start()-30):m.end()+30])[:110])
