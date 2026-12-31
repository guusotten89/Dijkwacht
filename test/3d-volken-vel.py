# Contactvel van de vier volken (elfen, tovenaars, dwergen, mensen): per figuur het rustbeeld groot en de aanval op celmaat. Uitvoer: 3d-volken.png
#   eerst in /home/claude/render: node render.js --vel toren- en node render.js --vel soldaat-
import json
from PIL import Image, ImageDraw, ImageFont
R = '/home/claude/render/'; boek = json.load(open(R + 'manifest.json'))
K = [('ELFEN', ['toren-schutter-0', 'toren-schutter-1', 'toren-schutter-2', 'toren-schutter-scherp', 'toren-schutter-kruis']),
     ('TOVENAARS', ['toren-magier-0', 'toren-magier-1', 'toren-magier-2', 'toren-magier-storm', 'toren-magier-vries']),
     ('DWERGEN', ['toren-kanonnier-0', 'toren-kanonnier-1', 'toren-kanonnier-2', 'toren-kanonnier-bombarde', 'toren-kanonnier-vuurpot', 'toren-lader-1', 'toren-lader-2']),
     ('MENSEN', ['soldaat-0', 'soldaat-1', 'soldaat-2', 'soldaat-3', 'soldaat-4', 'soldaat-5', 'soldaat-paladijn-1', 'soldaat-berserker-1', 'soldaat-boer'])]
G, C, B = 300, 128, 2720
letter = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17); kop = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
vel = Image.new('RGBA', (B, 4 * (G + 40)), (111, 160, 78, 255)); t = ImageDraw.Draw(vel)
for r, (naam, ids) in enumerate(K):
    y = r * (G + 40); t.rectangle((0, y, B, y + 34), fill=(27, 36, 64, 255)); t.text((10, y + 2), naam, font=kop, fill=(255, 226, 122, 255)); w = B // len(ids)
    for i, id in enumerate(ids):
        x = i * w; m = boek[id]; sheet = Image.open('/home/claude/dijkwacht/' + m['src']).convert('RGBA'); n = min(G, w)
        gr = Image.open(R + 'vel/' + id + '-groot.png').convert('RGBA').resize((G, G), Image.LANCZOS); vel.alpha_composite(gr.crop(((G - n) // 2, 0, (G - n) // 2 + n, G)), (x, y + 38))
        rij, aantal, _ = m['anim']['aanval']; raak = int(m['eens']['aanval'])
        if w > 500:
            for k, b in enumerate([max(0, raak - 1), raak]):
                vel.alpha_composite(sheet.crop((b * 128, rij * 128, b * 128 + 128, rij * 128 + 128)), (x + G - 30 + k * 125, y + 150))
        t.text((x + 8, y + 40), id, font=letter, fill=(27, 36, 64, 255))
vel.convert('RGB').save('/home/claude/test/3d-volken.png'); print(vel.size)
