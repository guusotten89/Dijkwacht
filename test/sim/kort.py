import sys,json
for l in sys.stdin:
    if '=>' not in l: 
        if 'proxy' not in l and l.strip(): print(l[:600].rstrip())
        continue
    t,r=l.split(' => ',1)
    try: d=json.loads(r)
    except Exception: print(t); print('  '+r.strip().replace(' | ','\n  ')); continue
    if 'uit' in d: print(t,'| snel',d['snel'],'|',' '.join(f"{u['l']}:{u['pog']}({u['w']};up{u['up']})" for u in d['uit']))
    else: print(t,d)
