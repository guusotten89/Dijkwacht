import subprocess,json,sys,collections
# python3 tab.py "stijl:graad:aantal ..." -> per level gemiddeld aantal pogingen
taken=[];
for q in sys.argv[1].split():
    st,g,n=q.split(':')
    taken+= [f'carriere("{st}",24,{g},8)']*int(n)
o=subprocess.run(['node','run.js',json.dumps(taken),'3'],capture_output=True,text=True).stdout
d=collections.OrderedDict()
for l in o.splitlines():
    if 'PAGEERROR' in l or 'FOUT' in l: print(l[:300])
    if ' => ' not in l: continue
    t,r=l.split(' => ',1); r=json.loads(r); d.setdefault(t,[]).append(r['uit'])
for t,rs in d.items():
    rij=[]
    for i in range(24):
        v=[r[i] for r in rs if len(r)>i]
        if not v: rij.append('--'); continue
        p=sum(x['pog'] for x in v)/len(v); vast=sum('VAST' in x['w'] for x in v); weg=sum(not x['w'].split(',')[-1].startswith('W') for x in v)
        lv=sum(int(x['w'].split(',')[-1][1:]) for x in v if x['w'].split(',')[-1].startswith('W'))/max(1,len(v)-weg)
        rij.append(f"{p:.1f}/{lv:.0f}"+('!' if weg else '')+('V' if vast else ''))
    print(t,'einde up',[r[-1]['up'] for r in rs]); print('   ',' '.join(f"{i+1}:{x}" for i,x in enumerate(rij)))

print('level: verdiend goud, torens I/II/III/IV/V, krachtrangen, over  (eerste carriere per type)')
for t,rs in d.items():
    print(t); print('   ',' | '.join(f"{x['l']}: {x.get('v')} {x.get('tor')} k{x.get('kr')} r{x.get('rest')} vrij{x.get('vr')}(IV {x.get('sp')}, V {x.get('vt')}) up{x.get('up')}" for x in rs[0][::3]+rs[0][-1:]))
