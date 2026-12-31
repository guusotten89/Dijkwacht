import subprocess,json,sys,collections
# python3 duizend.py <carrieres per stijl en gradatie> -> alle levels, alle gradaties; per potje geteld
n=int(sys.argv[1]); graden=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '0,1,2').split(',')]; ST=['onhandig','nieuw','gewoon','goed']; NM=['Rustig','Normaal','Zwaar']
taken=[f'carriere("{s}",50,{g},6)' for _ in range(n) for g in graden for s in ST]
o=subprocess.run(['node','run.js',json.dumps(taken),(sys.argv[3] if len(sys.argv)>3 else '4')],capture_output=True,text=True).stdout
open('duizend-ruw.txt','w').write(o); d=collections.defaultdict(list); pot=0; vast=0; snel=0; tijd=[]
for l in o.splitlines():
    if 'PAGEERROR' in l or 'FOUT' in l: print(l[:300])
    if ' => ' not in l: continue
    r=json.loads(l.split(' => ',1)[1]); d[(r['graad'],r['stijl'])].append(r); snel+=r['snel']
    for u in r['uit']: pot+=u['pog']; vast+=u['w'].count('VAST'); tijd.append(u['tijd'])
print('potjes veldtocht',pot,'| snelle rondes ertussen',snel,'| vastgelopen',vast,'| langste potje',max(tijd),'s, gemiddeld',sum(tijd)//len(tijd),'s')
for g in graden:
    print('==',NM[g],'  (per level: % eerste poging gewonnen / gemiddeld aantal pogingen; ! = iemand strandde)')
    for s in ST:
        rs=[r['uit'] for r in d[(g,s)]]; rij=[]
        for i in range(50):
            v=[r[i] for r in rs if len(r)>i]
            if not v: rij.append(f'{i+1}:--'); continue
            weg=sum(not x['w'].split(',')[-1].startswith('W') for x in v)
            (lambda t: rij.append(t) if not t.endswith(':100/1.0') else None)(f"{i+1}:{round(100*sum(x['w'].startswith('W') for x in v)/len(v))}/{sum(x['pog'] for x in v)/len(v):.1f}"+('!' if weg else ''))
        print(f"  {s:9} haalt alles {sum(len(r)==50 and r[-1]['w'].split(',')[-1].startswith('W') for r in rs)}/{len(rs)} | "+' '.join(rij)); print('            upgrades op level 10/20/30/40/50:',[round(sum(r[i]['up'] for r in rs if len(r)>i)/max(1,sum(len(r)>i for r in rs))) for i in (9,19,29,39,49)],' ontgrendeld',[round(sum(r[i]['vr'] for r in rs if len(r)>i)/max(1,sum(len(r)>i for r in rs))) for i in (9,19,29,39,49)], '# up op')
