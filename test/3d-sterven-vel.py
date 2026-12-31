# Contactvel van de sterfanimaties: per wezen een rij met alle sterfbeelden uit de sheet (groen veld, streepje op het anker).
# Gebruik: python3 3d-sterven-vel.py uit.png maat id id ...   (maat = beeldpunten per beeld; zonder ids: een vaste keuze van acht)
import json, subprocess, sys
from PIL import Image, ImageDraw
js = "const fs=require('fs');const s=fs.readFileSync('/home/claude/dijkwacht/sprites.js','utf8');console.log(JSON.stringify(new Function(s+';return SPRITES')()))"
S = json.loads(subprocess.check_output(['node', '-e', js]))
uit = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/test/3d-sterven.png'
M = int(sys.argv[2]) if len(sys.argv) > 2 else 150
ids = sys.argv[3:] or ['vij-k', 'vij-v', 'vij-kev', 'vij-vl', 'vij-sp', 'vij-sk', 'vij-ak', 'vij-b3']
anim = 'sterf'
if ids and '=' in ids[0]: anim = ids[0].split('=')[1]; ids = ids[1:]
rijen = [(i, S[i]) for i in ids if i in S and anim in S[i]['anim']]
K = max(d['anim'][anim][1] for _, d in rijen)
vel = Image.new('RGB', (K * M, len(rijen) * M), (104, 158, 82)); t = ImageDraw.Draw(vel)
for r, (id, d) in enumerate(rijen):
    im = Image.open('/home/claude/dijkwacht/' + d['src']).convert('RGBA'); c = d['cel']; rij, n, fps = d['anim'][anim]
    for i in range(n):
        b = im.crop((i * c, rij * c, (i + 1) * c, (rij + 1) * c)).resize((M, M), Image.LANCZOS)
        vel.paste(b, (i * M, r * M), b)
        ax, ay = d['anker'][0] * M / c, d['anker'][1] * M / c
        t.line((i * M + ax - 5, r * M + ay, i * M + ax + 5, r * M + ay), fill=(255, 255, 255), width=1)
        if d.get('eens', {}).get(anim) == i: t.rectangle((i * M + 2, r * M + 2, i * M + 9, r * M + 9), fill=(255, 210, 60))
    t.text((4, r * M + M - 13), id + ' ' + str(n) + '@' + str(fps), fill=(20, 30, 20))
vel.save(uit); print(uit, vel.size)
