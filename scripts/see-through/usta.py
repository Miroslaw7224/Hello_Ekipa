"""Kształty ust Pipa dla Rhubarba (A-F, X): same usta z oryginałów Flow przeklejone na jedną głowę (pip_wave).
Użycie: usta.py KATALOG_WYJSCIA  ->  usta_<litera>.jpg (cały kadr 2720x1530) + arkusz.jpg"""
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ZR = '/mnt/c/Blender/'
out = sys.argv[1]
os.makedirs(out, exist_ok=True)
wczytaj = lambda n: Image.open(ZR + n + '.jpg').convert('RGB')
baza = wczytaj('pip_wave')
BOX = (1200, 522, 1512, 682)
NOS = (1308, 490, 1394, 550)  # nos zostaje z bazy, inaczej drga  # usta: od spodu nosa do brody


def maska():
    m = Image.new('L', baza.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((BOX[0] + 8, BOX[1] + 6, BOX[2] - 8, BOX[3] - 6), radius=35, fill=255)
    ImageDraw.Draw(m).ellipse(NOS, fill=0)
    return m.filter(ImageFilter.GaussianBlur(5))


def przeklej(dawca):
    return Image.composite(dawca, baza, maska())


def przymknij(obraz, ile, kotwica=580):
    """Ściska usta w pionie względem górnej wargi."""
    x0, x1 = 1270, 1444
    lata = obraz.crop((x0, kotwica, x1, 646))
    w, h = lata.size
    mala = lata.resize((w, round(h * ile)), Image.LANCZOS)
    wynik = baza.copy()
    m = Image.new('L', mala.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((8, -20, w - 8, mala.size[1] - 4), radius=24, fill=255)
    wynik.paste(mala, (x0, kotwica), m.filter(ImageFilter.GaussianBlur(3)))
    gora = Image.new('L', baza.size, 0)
    gora.paste(255, (0, 0, baza.size[0], kotwica))
    return Image.composite(przeklej(obraz), wynik, ImageChops.multiply(gora, maska()))


def dziubek(o, ile):
    """Mniejsze 'O': kółko z pip_zdziwienie pomniejszone, reszta to kremowe futro."""
    pole = (1322, 570, 1392, 634)
    lata = o.crop(pole)
    krem = o.getpixel((1295, 625))
    m = lata.getchannel('G').point(lambda v: 255 if v < 195 else 0).filter(ImageFilter.MaxFilter(5))
    czysty = o.copy()
    czysty.paste(Image.new('RGB', lata.size, krem), pole[:2], m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2)))
    s = (round(lata.width * ile), round(lata.height * ile))
    srodek = (1356, 614)
    czysty.paste(lata.resize(s, Image.LANCZOS), (srodek[0] - s[0] // 2, srodek[1] - s[1] // 2),
                 m.resize(s, Image.LANCZOS).filter(ImageFilter.GaussianBlur(1)))
    return czysty


otwarte = wczytaj('pip_usta_otwarte')
o = przeklej(wczytaj('pip_zdziwienie'))
ksztalty = {
    'X': baza,
    'A': baza,
    'B': przymknij(otwarte, 0.5),
    'C': przeklej(otwarte),
    'D': przeklej(wczytaj('pip_radosc')),
    'E': o,
    'F': dziubek(o, 0.65),
}
opis = {'X': 'X cisza', 'A': 'A  m b p', 'B': 'B lekko', 'C': 'C otwarte', 'D': 'D szeroko', 'E': 'E  o', 'F': 'F  u'}
arkusz = Image.new('RGB', (2000, 1000), 'white')
for i, (k, im) in enumerate(ksztalty.items()):
    im.save(os.path.join(out, 'usta_' + k + '.jpg'), quality=97)
    t = im.crop((1110, 280, 1610, 780)).copy()
    ImageDraw.Draw(t).text((12, 12), opis[k], fill=(0, 0, 0), font_size=34)
    arkusz.paste(t, ((i % 4) * 500, (i // 4) * 500))
arkusz.save(os.path.join(out, 'arkusz.jpg'), quality=95)
