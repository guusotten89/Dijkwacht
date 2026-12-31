# Contactvel van de eigen troepen: per rij een groot rustbeeld en de beelden van de aanval. Uitvoer: /home/claude/test/3d-troepen.png
#   python3 3d-troepen-vel.py      (eerst in /home/claude/render: node render.js --vel soldaat en node render.js --vel toren)
import json
from PIL import Image, ImageDraw, ImageFont
R = '/home/claude/render/'; boek = json.load(open(R + 'manifest.json'))
KOLOMMEN = [
    ['soldaat-0', 'soldaat-3', 'soldaat-5', 'soldaat-paladijn-1', 'soldaat-berserker-0', 'soldaat-berserker-1', 'soldaat-boer', 'toren-lader-2'],
    ['toren-schutter-0', 'toren-schutter-2', 'toren-schutter-kruis', 'toren-magier-0', 'toren-magier-2', 'toren-magier-storm', 'toren-kanonnier-0', 'toren-kanonnier-2']]
GROOT, KLEIN, N = 256, 192, 9
B = GROOT + N * KLEIN; H = GROOT
vel = Image.new('RGBA', (B * len(KOLOMMEN), H * max(len(k) for k in KOLOMMEN)), (111, 160, 78, 255))
try: letter = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
except Exception: letter = ImageFont.load_default()
teken = ImageDraw.Draw(vel)
for k, kolom in enumerate(KOLOMMEN):
    for r, id in enumerate(kolom):
        m = boek[id]; cel = m['cel']; x0, y0 = k * B, r * H
        groot = Image.open(R + 'vel/' + id + '-groot.png').convert('RGBA').resize((GROOT, GROOT), Image.LANCZOS)
        vel.alpha_composite(groot, (x0, y0))
        sheet = Image.open('/home/claude/dijkwacht/' + m['src']).convert('RGBA'); rij, n, fps = m['anim']['aanval']
        kies = list(range(n)) if n <= N else [round(i * (n - 1) / (N - 1)) for i in range(N)]
        for i, b in enumerate(kies):
            beeld = sheet.crop((b * cel, rij * cel, (b + 1) * cel, (rij + 1) * cel)).resize((KLEIN, KLEIN), Image.LANCZOS)
            vel.alpha_composite(beeld, (x0 + GROOT + i * KLEIN, y0 + (H - KLEIN) // 2))
            if abs(b - m['eens']['aanval']) < .01: teken.rectangle((x0 + GROOT + i * KLEIN + 4, y0 + H - 12, x0 + GROOT + (i + 1) * KLEIN - 4, y0 + H - 6), fill=(255, 226, 122, 255))      # het raakbeeld
        teken.text((x0 + 8, y0 + 6), id, font=letter, fill=(27, 36, 64, 255))
vel.convert('RGB').save('/home/claude/test/3d-troepen.png'); print(vel.size)
klein = vel.convert('RGB'); klein.thumbnail((1990, 1990)); klein.save('/tmp/troepen-k.jpg', quality=86); print(klein.size)
