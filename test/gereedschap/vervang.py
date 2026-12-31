#!/usr/bin/env python3
"""Gerichte vervangingen in een bestand: leest het bestand vlak voor het schrijven, eist dat elk oud stuk precies een keer voorkomt.
Invoer op stdin: blokken  @@@ OUD / @@@ NIEUW / @@@ EINDE  (regels er tussen zijn de tekst, zonder afsluitende regelovergang)."""
import sys, re
pad = sys.argv[1]
ruw = sys.stdin.read()
blokken = re.findall(r'@@@ OUD\n(.*?)\n@@@ NIEUW\n(.*?)\n@@@ EINDE', ruw, re.S)
if not blokken: sys.exit('geen blokken gevonden')
tekst = open(pad, encoding='utf8').read()
mis = [i for i, (o, n) in enumerate(blokken) if tekst.count(o) != 1]
if mis:
    for i in mis: print('BLOK', i + 1, 'komt', tekst.count(blokken[i][0]), 'keer voor:', blokken[i][0][:110].replace('\n', '\\n'))
    sys.exit(1)
for o, n in blokken: tekst = tekst.replace(o, n)
open(pad, 'w', encoding='utf8').write(tekst)
print(pad, ':', len(blokken), 'vervangingen')
