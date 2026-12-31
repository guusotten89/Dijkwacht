import subprocess,json,sys
n=int(sys.argv[1]);ST=sys.argv[2].split(',');G=sys.argv[3].split(',')
o=subprocess.run(['node','run.js',json.dumps([f'reis("{s}",50,{g},{sys.argv[4] if len(sys.argv)>4 else 0})' for _ in range(n) for g in G for s in ST]),'2'],capture_output=True,text=True).stdout
for l in o.splitlines():
    if ' => ' not in l: print(l[:300]);continue
    r=json.loads(l.split(' => ',1)[1]);print(r['stijl'],r['graad'],'klaar',r['klaar'],'snelle rondes',r['snel'],'uur veld',r['uren'],'uur snel',r['suren'])
    print('   per level keer verloren:',' '.join(f"{u[0]}:{u[1]-1}" for u in r['uit'] if u[1]>1));print('   upgrades/sterren op 10,20,30,40,50:',[(u[3],u[5],u[6]) for u in r['uit'] if u[0]%10==0])
