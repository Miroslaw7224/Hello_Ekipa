"""Arkusz klatek gestu Pip z renderów OpenToonz (baza: tułów i obie ręce jedną siatką z kośćmi, scena pip_korpus_sym).

Wejście: katalog z klatkami r00..rNN.png (unoszenie z ręki opuszczonej) i f00..fNN.png (pętla gestu), każda w kadrze 1024x1024 warstw Pip
(ten sam układ co tulow.png). Wyjście: public/postacie/pip-kukielka/NAZWA.png (klatki obok siebie w jednej ramce) i NAZWA.json, które
kukielka.py dopisuje do rig.json jako część NAZWA. Klatki powstają z siatki, której obrazem są same ręce (bez tułowia, korpus_rece.png), a nieruchomy tułów gry leży na wierzchu.

Użycie (z katalogu Ekipa_Hello, Python z PIL i numpy):
  arkusz_machania.py KATALOG NAZWA [--ukryj lapa,prawa] [--skala 0.75] [--pol l|p] [--spoczynek]
    --ukryj      części rigu, które arkusz zastępuje (domyślnie lapa)
    --skala      klatki zapisane w mniejszej skali (limit Safari: canvas poniżej 16,7 mln pikseli)
    --pol        tylko lewa (l) albo prawa (p) połowa kadru (oś symetrii x=466), np. spoczynek jednej ręki
    --spoczynek  jedna klatka (r00), część rysowana, gdy żaden gest jej nie zastępuje
    --postac     pip (domyślnie) albo mumbo (katalog wyjściowy i oś); klatki Mumbo składa mumbo_gesty.py
"""
import argparse
import glob
import json
import os

import numpy as np
from PIL import Image

OUT = 'public/postacie/pip-kukielka/'
OS_X = 466  # środek tułowia (x), oś symetrii
p = argparse.ArgumentParser()
p.add_argument('katalog')
p.add_argument('nazwa')
p.add_argument('--ukryj', default='lapa')
p.add_argument('--skala', type=float, default=1.0)
p.add_argument('--pol', choices=['l', 'p'])
p.add_argument('--spoczynek', action='store_true')
p.add_argument('--postac', choices=['pip', 'mumbo'], default='pip')
a = p.parse_args()
if a.postac == 'mumbo':
    OUT, OS_X = 'public/postacie/mumbo-kukielka/', 473

unoszenie = sorted(glob.glob(os.path.join(a.katalog, 'r[0-9][0-9].png')))
petla = sorted(glob.glob(os.path.join(a.katalog, 'f[0-9][0-9].png')))
if a.spoczynek:
    unoszenie, petla = unoszenie[:1], unoszenie[:1]


def wczytaj(sciezka):
    arr = np.array(Image.open(sciezka).convert('RGBA'))
    if a.pol == 'l':
        arr[:, OS_X:, 3] = 0
    elif a.pol == 'p':
        arr[:, :OS_X, 3] = 0
    return Image.fromarray(arr)


klatki = [wczytaj(s) for s in (unoszenie if a.spoczynek else unoszenie + petla)]
ramki = [k.getchannel('A').getbbox() for k in klatki if k.getchannel('A').getbbox()]
x0, y0 = max(0, min(r[0] for r in ramki) - 2), max(0, min(r[1] for r in ramki) - 2)
x1, y1 = min(1024, max(r[2] for r in ramki) + 2), min(1024, max(r[3] for r in ramki) + 2)
w, h = x1 - x0, y1 - y0
sw, sh = max(1, round(w * a.skala)), max(1, round(h * a.skala))
kolumny = 8 if len(klatki) > 1 else 1
wiersze = (len(klatki) + kolumny - 1) // kolumny
arkusz = Image.new('RGBA', (kolumny * sw, wiersze * sh), (0, 0, 0, 0))
for i, k in enumerate(klatki):
    kadr = k.crop((x0, y0, x1, y1))
    if a.skala != 1.0:
        kadr = kadr.resize((sw, sh), Image.LANCZOS)
    arkusz.paste(kadr, ((i % kolumny) * sw, (i // kolumny) * sh))
arkusz.save(OUT + a.nazwa + '.png', optimize=True)
meta = {'plik': a.nazwa + '.png', 'ukryj': a.ukryj.split(','), 'x': x0, 'y': y0, 'w': w, 'h': h, 'skala': a.skala, 'kolumny': kolumny,
        'unoszenie': len(unoszenie), 'petla': len(petla)}
if a.spoczynek:
    meta['spoczynek'] = True
with open(OUT + a.nazwa + '.json', 'w') as f:
    json.dump(meta, f, indent=2)
    f.write('\n')
print(a.nazwa, meta, arkusz.size, f'{arkusz.size[0] * arkusz.size[1] / 1e6:.1f} Mpx')
