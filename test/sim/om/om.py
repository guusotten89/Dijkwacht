import re
B='/home/claude/dijkwacht/'; T=lambda n: open('/home/claude/test/sim/om/'+n).read()
uit={}
def lees(p): return uit.get(p) or open(B+p).read()
def ed(p,l):
    s=lees(p)
    for a,b in l:
        assert s.count(a)==1,(p,s.count(a),a[:110]); s=s.replace(a,b)
    uit[p]=s
def sub(p,pat,rep,n=1):
    s=lees(p); s,c=re.subn(pat,lambda m:rep,s,flags=re.S); assert c==n,(p,c,pat[:80]); uit[p]=s
sub('data.js',r",\n  kring:   \{ naam: 'Oerkring'.*?\n\};\nconst torenOpen[^\n]*\n","\n};\n")
sub('data.js',r",\n  kring:   \{ kost: 300[^\n]*\n\};","\n};")
s=lees('data.js'); a=s.index("/* Krachten: elke"); b=s.index("/* Bondgenoten die"); uit['data.js']=s[:a]+T('krachten-data.txt')+s[b:]
sub('data.js',r",\n  kring: \[\n    \{ id: 'kriRoep'.*?\n  \]\n\};","\n};")
sub('data.js',r",\n  kriRoep: \[\[.*?\n\};","\n};")
ed('data.js',[("'mortier', 'kring'];","'mortier'];"),("'Bouw alle tien specialisaties een keer', kr: 80, stand: () => [bits(S.tel.spec), 10]","'Bouw alle acht specialisaties een keer', kr: 80, stand: () => [bits(S.tel.spec & 255), 8]"),
("  for (const sp of alleSporen()) { const l = getal(d.up","  for (const id of ['kriRoep', 'kriBand', 'kriHuid', 'kriMacht']) { const l = getal(d.up && d.up[id], STAPPEN); for (let i = 0; i < l; i++) s.kronen += kostSpoor(i); }      // deze sporen bestaan niet meer: kronen terug\n  for (const sp of alleSporen()) { const l = getal(d.up")])
ed('krachten.js',[("bondgenoten, de Oerkring, de krachten","bondgenoten, de krachten"),(", kring: 'kriRoep' };"," };"),("const i = l[0].id === id ? 0 : l[1].id === id ? 1 : -1;","const i = l.findIndex(k => k.id === id);"),
("t.kr || [0, 0]","t.kr || [0, 0, 0]"),("t.kcd || [1, 1]","t.kcd || [1, 1, 1]"),("t.kcd[0] -= dt; t.kcd[1] -= dt;","for (let i = 0; i < 3; i++) t.kcd[i] -= dt;"),
("  if (t.razend > 0) t.razend -= dt;","  if (t.razend > 0) t.razend -= dt;\n  if (t.moed > 0) t.moed -= dt;"),("dier: !!o.dier, groot","groot"),
("const rg = rang(t, 'broed'), sch = (26 + 12 * rg)","const rg = rang(t, 'draak'), sch = (22 + 15 * rg)"),("(trosbom, lavaplas, tweede ei, drakenbrul)","(trosbom, lavaplas)"),
("/* ---------- gevallen figuren",T('raket.txt')+"/* ---------- gevallen figuren"),("wolven: 'poot', broed: 'ei',","wolven: 'poot',"),
("bijl: 'bijl', brul: 'wind', beving: 'steen', doorns: 'doorn' }","bijl: 'bijl', reus: 'steen', wortels: 'doorn', pegels: 'pegel', onweer: 'flits', raket: 'raket', draak: 'draak', ever: 'poot', kreet: 'hoorn' }")])
sub('krachten.js',r"/\* ---------- de Oerkring ---------- \*/.*?(?=/\* ---------- krachten van het vierde)","")
sub('krachten.js',r"function tekenKring\(g, t, tijd\) \{.*?\n\}\n","")
sub('krachten.js',r"  if \(s\.dier && mijl\('kriMacht', \d\)[^\n]*\n","",2)
sub('krachten.js',r"  const brul = rang\(t, 'brul'\);\n[^\n]*\n","")
sub('krachten.js',r"    else if \(k\.id === 'beving'\)[^\n]*\n    else if \(k\.id === 'doorns'\)[^\n]*\n",T('krachten-stap.txt'))
sub('krachten.js',r"  else if \(groep === 'ei'\)[^\n]*\n",T('iconen.txt'))
ed('spel.js',[("|| !torenOpen(soort)) return false;",") return false;"),("kr: [0, 0], kcd: [1, 1],","kr: [0, 0, 0], kcd: [1, 1, 1],"),("  if (t.soort === 'kring') { stapKring(t, dt); return; }\n",""),("  else if (t.soort === 'kring') kringStat(t, uit, n);\n",""),
("(t.razend > 0 && !t.haalUit ? 2 : 1);","(t.haalUit ? 1 : (t.razend > 0 ? 2 : 1) * (t.moed > 0 ? 1.4 : 1));"),
("  if (t.soort === 'kring') for (const s of G.soldaten) if (s.heer === t && s.bron === 'kring' && s.ttl > 6) s.ttl = 6;\n",""),
("mortierB: ['vuurgeest'], kazerneA: ['beer'], kazerneB: ['wolf'], kringA: ['draak', 'wolf'], kringB: ['reus'] }","boogB: ['ever'], mortierB: ['vuurgeest', 'draak'], kazerneA: ['beer', 'reus'], kazerneB: ['wolf'] }"),
("if (s.tijdelijk) { if (s.dier && mijl('kriHuid', 2)) { ring(s.x, s.y, 60, '#ffd9a0', .4); for (const e of bijPunt(s.x, s.y, 60)) verlam(e, 1.3); } s.weg = true; return; }","if (s.tijdelijk) { s.weg = true; return; }"),
("((s.toren && mijl('kazHp', 0)) || (s.dier && mijl('kriHuid', 0)))","s.toren && mijl('kazHp', 0)"),("  if ((eigen && mijl('kazHarnas', 1)) || (s.dier && mijl('kriHuid', 1))) raak","  if (eigen && mijl('kazHarnas', 1)) raak"),
("? 1 : -1; s.cd -= dt;\n","? 1 : -1; s.cd -= dt * (s.moed > 0 ? 1.4 : 1);\n"),("  if (s.mars) marsStap(s, dt);","  if (s.moed > 0) s.moed -= dt;\n  if (s.mars) marsStap(s, dt);"),
("  if (p.soort === 'pijl' || p.soort === 'bol') {","  if (p.soort === 'raket') { stapRaket(p, dt); return; }\n  if (p.soort === 'pijl' || p.soort === 'bol') {"),
("voeg(i ? 42 : -42, -64, 'kracht',","voeg([-66, 0, 66][i], [-46, -84, -46][i], 'kracht',"),("    else if (k.soort === 'kring') krachtIcoon(g, 'beer', k.x, k.y - 6, 1, !kan);\n",""),
("KRACHTEN[t.soort][k].map(q => q.naam).join(' en ')","KRACHTEN[t.soort][k].map(q => q.naam.toLowerCase()).join(', ')"),("const kan = !k.dicht && !k.vol","const kan = !k.vol")])
sub('spel.js',r"    \[\[-62, -30\], \[0, -66\][^\n]*\n","    [[-48, -50], [48, -50], [-48, 50], [48, 50]].forEach((o, i) => { const s = TORENVOLGORDE[i]; voeg(o[0], o[1], s, bouwPrijs(s), () => bouw(plek, s), TORENS[s].naam); });\n")
sub('spel.js',r"    if \(k\.dicht\) \{ rr\(g[^\n]*\n","")
ed('torens.js',[("  if (t.soort === 'kring') { tekenKring(g, t, tijd); return; }\n","")])
sub('ui.js',r"    if \(!torenOpen\(t\)\)[^\n]*\n","")
ed('ui.js',[("Elke weg heeft twee krachten van drie rangen","Elke weg heeft drie krachten van drie rangen")])
ed('kunst.js',[("  if (p.soort === 'pijl' && p.bijl)","  if (p.soort === 'raket') { tekenRaket(g, p, tijd); return; }\n  if (p.pegel) { tekenPegel(g, p); return; }\n  if (p.soort === 'pijl' && p.bijl)")])
for p,s in uit.items(): open(B+p,'w').write(s)
print('klaar',list(uit))
