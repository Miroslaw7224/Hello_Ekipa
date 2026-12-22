"""Skleja klatki k*.png z katalogu w jeden arkusz (z podpisami). Użycie (venv see-through): arkusz.py KATALOG [kolumny] [x0,y0,x1,y1 przycięcie w % kadru]"""
import glob
import os
import sys

from PIL import Image, ImageDraw

kat = sys.argv[1]
kol = int(sys.argv[2]) if len(sys.argv) > 2 else 6
pliki = sorted(glob.glob(os.path.join(kat, 'k*.png')))
obrazy = []
for f in pliki:
    im = Image.open(f).convert('RGB')
    if len(sys.argv) > 3:
        x0, y0, x1, y1 = [float(v) / 100 for v in sys.argv[3].split(',')]
        im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    obrazy.append((os.path.basename(f)[1:-4], im))
w, h = obrazy[0][1].size
wiersze = (len(obrazy) + kol - 1) // kol
S = Image.new('RGB', (kol * w, wiersze * h), 'white')
for i, (nazwa, im) in enumerate(obrazy):
    S.paste(im, ((i % kol) * w, (i // kol) * h))
    ImageDraw.Draw(S).text(((i % kol) * w + 6, (i // kol) * h + 6), nazwa, fill='black', font_size=22)
S.save(os.path.join(kat, 'arkusz.png'))
print(S.size)
