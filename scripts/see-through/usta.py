"""Kształty ust Pipa dla Rhubarba (A-F, X): same usta z oryginałów Flow przeklejone na jedną głowę (pip_wave).
Użycie: usta.py pip|mumbo KATALOG_WYJSCIA  ->  usta_<litera>.jpg (cały kadr 2720x1530) + arkusz.jpg"""
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ZR = os.path.join(os.path.dirname(__file__), '../../assets-zrodlowe/')
# box: usta od spodu nosa do brody; nos zostaje z bazy, inaczej drga. przymknij: (x0, x1, górna warga, dół).
# dziubek: (pole małego „o”, próbka kremowego futra, środek, próg zieleni). arkusz: kadr głowy.
USTAWIENIA = {
    'pip': dict(baza='pip_wave', box=(1200, 522, 1512, 682), nos=(1308, 490, 1394, 550), przymknij=(1270, 1444, 580, 646),
                dziubek=((1322, 570, 1392, 634), (1295, 625), (1356, 614), 195), arkusz=(1110, 280, 1610, 780)),
    'mumbo': dict(baza='mumbo_baza', box=(1255, 488, 1490, 614), nos=(1310, 430, 1420, 505), przymknij=(1262, 1482, 536, 602),
                  dziubek=((1336, 538, 1398, 596), (1318, 578), (1366, 558), 150), box_o=(1250, 490, 1495, 612), arkusz=(1120, 210, 1620, 710)),
}
postac, out = sys.argv[1], sys.argv[2]
C = USTAWIENIA[postac]
os.makedirs(out, exist_ok=True)
wczytaj = lambda n: Image.open(f'{ZR}{postac}/rysunki/{n}.jpg').convert('RGB')
baza = wczytaj(C['baza'])
BOX, NOS = C['box'], C['nos']


def maska(BOX=BOX):
    m = Image.new('L', baza.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((BOX[0] + 8, BOX[1] + 6, BOX[2] - 8, BOX[3] - 6), radius=35, fill=255)
    ImageDraw.Draw(m).ellipse(NOS, fill=0)
    return m.filter(ImageFilter.GaussianBlur(5))


def przeklej(dawca, box=BOX):
    return Image.composite(dawca, baza, maska(box))


def przymknij(obraz, ile):
    """Ściska usta w pionie względem górnej wargi."""
    x0, x1, kotwica, dol = C['przymknij']
    lata = obraz.crop((x0, kotwica, x1, dol))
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
    """Mniejsze 'O': kółko ze zdziwienia pomniejszone, reszta to kremowe futro."""
    pole, probka, srodek, prog = C['dziubek']
    lata = o.crop(pole)
    krem = o.getpixel(probka)
    m = lata.getchannel('G').point(lambda v: 255 if v < prog else 0).filter(ImageFilter.MaxFilter(5))
    czysty = o.copy()
    czysty.paste(Image.new('RGB', lata.size, krem), pole[:2], m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2)))
    s = (round(lata.width * ile), round(lata.height * ile))
    czysty.paste(lata.resize(s, Image.LANCZOS), (srodek[0] - s[0] // 2, srodek[1] - s[1] // 2),
                 m.resize(s, Image.LANCZOS).filter(ImageFilter.GaussianBlur(1)))
    return czysty


otwarte = wczytaj(postac + '_usta_otwarte')
o = przeklej(wczytaj(postac + '_zdziwienie'), C.get('box_o', BOX))
ksztalty = {
    'X': baza,
    'A': baza,
    'B': przymknij(otwarte, 0.5),
    'C': przeklej(otwarte),
    'D': przeklej(wczytaj(postac + '_radosc')),
    'E': o,
    'F': dziubek(o, 0.65),
}
opis = {'X': 'X cisza', 'A': 'A  m b p', 'B': 'B lekko', 'C': 'C otwarte', 'D': 'D szeroko', 'E': 'E  o', 'F': 'F  u'}
arkusz = Image.new('RGB', (2000, 1000), 'white')
for i, (k, im) in enumerate(ksztalty.items()):
    im.save(os.path.join(out, 'usta_' + k + '.jpg'), quality=97)
    t = im.crop(C['arkusz']).copy()
    ImageDraw.Draw(t).text((12, 12), opis[k], fill=(0, 0, 0), font_size=34)
    arkusz.paste(t, ((i % 4) * 500, (i // 4) * 500))
arkusz.save(os.path.join(out, 'arkusz.jpg'), quality=95)
