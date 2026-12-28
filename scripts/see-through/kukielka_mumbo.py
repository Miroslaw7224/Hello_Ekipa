"""Składa kukiełkę Mumbo do public/postacie/mumbo-kukielka/ z warstw see-through (układ 1024x1024).
Wszystko widoczne z oryginału Flow; see-through daje obrys łap i to, co zasłonięte.
Użycie (z katalogu repo, Python z venv see-through): kukielka_mumbo.py KATALOG_WARSTW KATALOG_UST"""
import json
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFilter

from wspolne import N, Kadr

B, U = sys.argv[1], sys.argv[2]
OUT = 'public/postacie/mumbo-kukielka/'
os.makedirs(OUT, exist_ok=True)
KADR = Kadr((705, 60, 2155, 1510))  # pełny kwadrat: łapy wyciągnięte w bok sięgają poza dawne 800–2060
L = lambda p, n: Image.open(os.path.join(B, 'mumbo_' + p, n + '.png')).convert('RGBA')
F = lambda p: KADR.obraz(f'assets-zrodlowe/mumbo/rysunki/mumbo_{p}.jpg')
zapisz = lambda im, n: im.save(OUT + n + '.png', optimize=True)
PUSTO = lambda: Image.new('L', (N, N), 0)
prog = lambda a, v=128: a.point(lambda x: 255 if x > v else 0)


def kolor(obraz, warunek):
    """Maska z pikseli spełniających warunek na (r, g, b)."""
    m = Image.new('L', obraz.size)
    m.putdata([255 if warunek(*p) else 0 for p in obraz.convert('RGB').getdata()])
    return m


fartuch = lambda o: kolor(o, lambda r, g, b: r > 185 and g < 95 and b < 90)


def tlo(o):
    """Białe tło dochodzące do brzegu kadru (białka oczu i podeszwy to nie tło)."""
    z = kolor(o, lambda r, g, b: min(r, g, b) > 232)
    ImageDraw.floodfill(z, (0, 0), 128)
    return z.point(lambda v: 255 if v == 128 else 0)


def bez_dziur(m):
    z = m.copy()
    ImageDraw.floodfill(z, (0, 0), 128)
    return z.point(lambda v: 0 if v == 128 else 255)


def glowa_maska():
    m = PUSTO()
    for p in ('baza', 'wave'):
        for n in ('head', 'face', 'ears', 'headwear', 'eyebrow', 'eyewhite', 'irides', 'eyelash', 'nose', 'mouth'):
            if os.path.exists(os.path.join(B, 'mumbo_' + p, n + '.png')):
                m = ImageChops.lighter(m, prog(L(p, n).getchannel('A'), 100))
    # powyżej brody w bazie nie ma nic poza głową (see-through gubi środek chustki)
    gora = ImageChops.invert(tlo(F('baza')))
    gora.paste(0, (0, KADR.punkt(0, 540)[1], N, N))
    m = bez_dziur(ImageChops.lighter(m.filter(ImageFilter.MaxFilter(5)), gora.filter(ImageFilter.MaxFilter(5))))
    m.paste(0, (0, KADR.punkt(0, 655)[1], N, N))
    return m.filter(ImageFilter.MinFilter(5))


GLOWA = glowa_maska()


def glowa():
    o = F('baza').convert('RGBA')
    o.putalpha(ImageChops.subtract(GLOWA, tlo(o).filter(ImageFilter.MaxFilter(3))).filter(ImageFilter.GaussianBlur(0.8)))
    return o


def polowa(m, lewa):
    m = m.copy()
    m.paste(0, (512, 0, N, N) if lewa else (0, 0, 512, N))
    return m


def z_oryginalu(poza, alfa):
    """Warstwa łapy: alfa z maski, kolory z oryginału wszędzie, gdzie nie zasłania go fartuch."""
    h = L(poza, 'handwear')
    o = F(poza)
    widac = ImageChops.subtract(alfa.filter(ImageFilter.MinFilter(3)), fartuch(o))
    h.paste(o, (0, 0), widac.filter(ImageFilter.GaussianBlur(0.7)))
    # zielona kropka między palcami w oryginale
    zielone = ImageChops.multiply(kolor(h, lambda r, g, b: g > r + 15 and g > b), alfa)
    h.paste(h.filter(ImageFilter.MedianFilter(9)), (0, 0), zielone.filter(ImageFilter.MaxFilter(5)))
    h.putalpha(alfa)
    return h


import math
import os
OFF = float(os.environ.get('KUK_OFF', '-4'))
STAW = {True: KADR.punkt(1205, 740), False: KADR.punkt(1545, 740)}  # bark lewej (po lewej na obrazku) i prawej łapy


def przytnij_do_ramienia(m, ramie, lewa):
    """Łapa z celebrate (bez warstwy z see-through): tylko część od stawu na zewnątrz, bez kawałków barku z kreskami."""
    jx, jy = STAW[lewa]
    cm = polowa(ramie, lewa)
    ys, xs = zip(*[(i // N, i % N) for i, v in enumerate(cm.getdata()) if v]) if cm.getbbox() else ((jy,), (jx,))
    hx, hy = sum(xs) / len(xs) - jx, sum(ys) / len(ys) - jy
    dl = (hx * hx + hy * hy) ** 0.5
    nx, ny = hx / dl, hy / dl
    ciecie = Image.new('L', (N, N), 0)
    ImageDraw.Draw(ciecie).polygon([(jx + nx * OFF - ny * 600, jy + ny * OFF + nx * 600), (jx + nx * OFF + ny * 600, jy + ny * OFF - nx * 600), (jx + nx * 600 + ny * 600, jy + ny * 600 - nx * 600), (jx + nx * 600 - ny * 600, jy + ny * 600 + nx * 600)], fill=255)
    return ImageChops.multiply(m, ciecie.filter(ImageFilter.GaussianBlur(2)))


def bez_czerwieni(m, o, lewa):
    """Okruchy czerwonego obrysu fartucha blisko stawu łapy (dostają się do warstwy łapy z oryginału)."""
    jx, jy = STAW[lewa]
    czerwien = kolor(o, lambda r, g, b: r - g > 85 and g < 62 and r > 120 and b < 60).filter(ImageFilter.MaxFilter(3))
    blisko = Image.new('L', (N, N), 0)
    ImageDraw.Draw(blisko).ellipse((jx - 120, jy - 120, jx + 120, jy + 120), fill=255)
    return ImageChops.subtract(m, ImageChops.multiply(czerwien, blisko))


def elewacja(maska, lewa):
    """Kąt łapy: 0 = zwisa, rośnie, gdy łapa idzie w górę na zewnątrz. Lewa dodatni (zgodnie z ruchem wskazówek), prawa ujemny."""
    jx, jy = STAW[lewa]
    ys, xs = zip(*[(i // N, i % N) for i, v in enumerate(polowa(maska, lewa).getdata()) if v > 128])
    cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
    kat = math.degrees(math.atan2((jx - cx) if lewa else (cx - jx), cy - jy))
    return round(kat if lewa else -kat)


def lapa_z_pozy(poza, lewa, maska=None):
    """Cała łapa z oryginału danej pozy razem z bokiem tułowia i barkiem obok niej (pacha jest zawsze narysowana, bo każda poza ma swój rysunek)."""
    o = F(poza)
    ramie = polowa(maska if maska is not None else L(poza, 'handwear').getchannel('A'), lewa)
    jx, jy = STAW[lewa]
    okno = Image.new('L', (N, N), 0)
    ImageDraw.Draw(okno).rectangle((0 if lewa else 512, jy - 170, 512 if lewa else N, jy + 130), fill=255)
    bok = ImageChops.multiply(okno, ImageChops.invert(ImageChops.lighter(tlo(o), ImageChops.lighter(fartuch(o), GLOWA))))
    bok = bok.filter(ImageFilter.MinFilter(15)).filter(ImageFilter.MaxFilter(15))  # otwarcie: bez cienkich pasków i kropek przy brzegu
    alfa = bez_czerwieni(ImageChops.lighter(ramie, bok), o, lewa)
    if maska is not None:
        alfa = ImageChops.subtract(alfa, tlo(o).filter(ImageFilter.MaxFilter(3)))
    w = z_oryginalu(poza, alfa) if maska is None else None
    if w is None:
        w = o.convert('RGBA')
        w.putalpha(alfa.filter(ImageFilter.GaussianBlur(0.7)))
    return w, elewacja(ramie, lewa)


def lapa_swieto(lewa):
    """see-through nie wydzielił łap w celebrate: maska = to, czym różni się od bazy, poza głową i fartuchem."""
    o = F('celebrate')
    poza_tulowiem = ImageChops.invert(prog(L('baza', 'topwear').getchannel('A')).filter(ImageFilter.MinFilter(9)))
    m = ImageChops.lighter(prog(ImageChops.difference(o, F('baza')).convert('L'), 30), poza_tulowiem)
    otwarte = m.filter(ImageFilter.MinFilter(25)).filter(ImageFilter.MaxFilter(25))
    m.paste(otwarte.crop((0, 455, N, N)), (0, 455))
    m = ImageChops.lighter(m, ImageChops.multiply(m.filter(ImageFilter.MaxFilter(41)), ImageChops.invert(ImageChops.lighter(tlo(o), ImageChops.lighter(fartuch(o), GLOWA)))))
    m = ImageChops.subtract(m, ImageChops.lighter(tlo(o), ImageChops.lighter(fartuch(o), GLOWA)))
    m.paste(0, (0, 600, N, N))
    m = polowa(m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3)), lewa)
    m = bez_dziur(m.filter(ImageFilter.MaxFilter(7))).filter(ImageFilter.MinFilter(7))
    m = przytnij_do_ramienia(m, prog(ImageChops.difference(o, F('baza')).convert('L'), 30), lewa)
    m = bez_czerwieni(m, o, lewa)
    w = o.convert('RGBA')
    w.putalpha(ImageChops.subtract(m, tlo(o).filter(ImageFilter.MaxFilter(3))).filter(ImageFilter.GaussianBlur(0.7)))
    return w, elewacja(m, lewa)


def nogi():
    c = Image.new('RGBA', (N, N))
    o = F('baza')
    for n in ('legwear', 'footwear'):
        c.alpha_composite(L('baza', n))
    a = c.getchannel('A')
    widac = ImageChops.subtract(a.filter(ImageFilter.MinFilter(5)), L('baza', 'topwear').getchannel('A'))
    c.paste(o, (0, 0), widac.filter(ImageFilter.GaussianBlur(1)))
    c.putalpha(a)
    return c


def tulow():
    """Fartuch z futrem pod łapami; widoczne z oryginału."""
    t = L('baza', 'topwear')
    a = t.getchannel('A')
    o = F('baza')
    zaslania = ImageChops.lighter(L('baza', 'handwear').getchannel('A').filter(ImageFilter.MaxFilter(7)),
                                  ImageChops.lighter(GLOWA, tlo(o)))
    widac = ImageChops.subtract(a.filter(ImageFilter.MinFilter(5)), zaslania)
    t.paste(o, (0, 0), widac.filter(ImageFilter.GaussianBlur(1)))
    # brzeg futra miękki, inaczej leży na łapach jako szara kreska; fartuch zostaje ostry
    czerwien = fartuch(o).filter(ImageFilter.MaxFilter(15))
    miekki = a.filter(ImageFilter.MinFilter(11)).filter(ImageFilter.GaussianBlur(3))
    t.putalpha(Image.composite(a, miekki, czerwien))
    return t


zapisz(Image.new('RGBA', (N, N)), 'pusta')
g = glowa()
obrys = g.getchannel('A').filter(ImageFilter.MinFilter(7))
baza = KADR.obraz(U + '/usta_X.jpg')
for k in 'BCDEF':
    zapisz(KADR.latka(KADR.obraz(f'{U}/usta_{k}.jpg'), baza, [(1255, 488, 1490, 614)], obrys), 'usta-' + k)
OCZY = [(1205, 260, 1345, 462), (1385, 260, 1545, 462)]
zapisz(KADR.latka(F('mrugniecie'), baza, OCZY, obrys), 'oczy-mrug')
for k in ('radosc', 'zdziwienie'):
    zapisz(KADR.latka(F(k), baza, OCZY, obrys), 'oczy-' + k)
zapisz(g, 'glowa')
zapisz(nogi(), 'nogi')
zapisz(tulow(), 'tulow')

# Zestawy rysunków łap: każda poza ma własny rysunek, kąt mierzony z maski łapy; obrót w grze tylko między sąsiednimi rysunkami.
ZESTAWY = {
    'lapa': (True, [('dol', 'baza'), ('w30', 'wave_30'), ('w60', 'wave_60'), ('w90', 'wave_90'), ('gora', 'wave')], 'lapa-'),
    'prawa': (False, [('zwykla', 'baza'), ('p30', 'point_30'), ('p60', 'point_60'), ('wskazuje', 'point')], 'reka-prawa-'),
    'lapaS': (True, [('c40', 'celebrate_40'), ('c80', 'celebrate_80'), ('c120', 'celebrate_120')], 'lapaS-'),
    'prawaS': (False, [('c40', 'celebrate_40'), ('c80', 'celebrate_80'), ('c120', 'celebrate_120')], 'prawaS-'),
}
WARIANTY, KATY = {}, {}
for czesc_id, (lewa, lista, przedrostek) in ZESTAWY.items():
    WARIANTY[czesc_id], KATY[czesc_id] = {}, {}
    for nazwa, poza in lista:
        w, kat = lapa_z_pozy(poza, lewa)
        plik = przedrostek + nazwa
        zapisz(w, plik)
        WARIANTY[czesc_id][nazwa] = plik + '.png'
        KATY[czesc_id][nazwa] = kat
for czesc_id, lewa in (('lapaS', True), ('prawaS', False)):
    w, kat = lapa_swieto(lewa)
    zapisz(bark_swieto(w, lewa) if False else w, ZESTAWY[czesc_id][2] + 'swieto')
    WARIANTY[czesc_id]['swieto'] = ZESTAWY[czesc_id][2] + 'swieto.png'
    KATY[czesc_id]['swieto'] = kat
w, _ = lapa_z_pozy('trzyma', True)
zapisz(w, 'lapa-trzyma')
WARIANTY['lapa']['trzyma'] = 'lapa-trzyma.png'
# kąty względem łapy zwisającej (0 = jak w bazie), bo Mumbo ma łapy wiszące lekko na zewnątrz
BAZA_KATA = {'lapa': KATY['lapa']['dol'], 'prawa': KATY['prawa']['zwykla']}
for czesc_id in KATY:
    b = BAZA_KATA['lapa' if czesc_id.startswith('lapa') else 'prawa']
    KATY[czesc_id] = {k: v - b for k, v in KATY[czesc_id].items()}
print('kąty łap:', KATY)
# think: łapa przy policzku leży nad głową, więc to osobna warstwa z pikselami oryginału
przod = F('think').convert('RGBA')
przod.putalpha(polowa(L('think', 'handwear').getchannel('A'), False).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.7)))
zapisz(przod, 'lapa-mysli')

# Kadr gry 540x540 jak u Pipa: 415 px wysokości, stopy w (290, 483).
czubek = g.getchannel('A').getbbox()[1]
sx0, _, sx1, dol = prog(L('baza', 'footwear').getchannel('A'), 100).getbbox()
skala = 415 / (dol - czubek)
STOPY = [(sx0 + sx1) // 2, dol]
SZYJA = list(KADR.punkt(1368, 630))
BARK, BARK_P = list(STAW[True]), list(STAW[False])
czesc = lambda i, rodzic, staw, kolejnosc, **reszta: {'id': i, **reszta, 'rodzic': rodzic, 'staw': staw, 'kolejnosc': kolejnosc}
rig = {
    'rozmiar': [540, 540],
    'kadr': {'skala': round(skala, 5), 'dx': round(290 - skala * STOPY[0], 2), 'dy': round(483 - skala * STOPY[1], 2)},
    'czesci': [
        czesc('tulow', None, STOPY, 5, plik='tulow.png'),
        czesc('nogi', None, STOPY, 2, plik='nogi.png'),
        czesc('lapa', 'tulow', BARK, 3, warianty={**WARIANTY['lapa'], 'brak': 'pusta.png'}, katWariantu={k: v for k, v in KATY['lapa'].items() if k != 'trzyma'}),  # „trzyma” bez kąta: wybiera je tylko poza
        czesc('lapaS', 'tulow', BARK, 3.1, warianty={**WARIANTY['lapaS'], 'brak': 'pusta.png'}, katWariantu=KATY['lapaS']),
        czesc('prawa', 'tulow', BARK_P, 4, warianty={**WARIANTY['prawa'], 'brak': 'pusta.png'}, katWariantu=KATY['prawa']),
        czesc('prawaS', 'tulow', BARK_P, 4.1, warianty={**WARIANTY['prawaS'], 'brak': 'pusta.png'}, katWariantu=KATY['prawaS']),
        czesc('przod', 'tulow', BARK_P, 9, warianty={'brak': 'pusta.png', 'mysli': 'lapa-mysli.png'}),
        czesc('glowa', 'tulow', SZYJA, 6, plik='glowa.png'),
        czesc('oczy', 'glowa', SZYJA, 7, warianty={'otwarte': 'pusta.png', 'zamkniete': 'oczy-mrug.png', 'radosc': 'oczy-radosc.png', 'zdziwienie': 'oczy-zdziwienie.png'}),
        czesc('usta', 'glowa', SZYJA, 8, warianty={'X': 'pusta.png', 'A': 'pusta.png', **{k: f'usta-{k}.png' for k in 'BCDEF'}}),
    ],
}
with open(OUT + 'rig.json', 'w') as f:
    json.dump(rig, f, indent=2)
    f.write('\n')

# czyste boki i arkusze gestów z OpenToonz (mumbo_gesty.py); bez tego przebudowa by je zgubiła
import mumbo_boki

mumbo_boki.do_rig(OUT)

# Stopklatki: pozy i miny złożone tak, jak rysuje gra (bez ruchu).
POZY = [('stoi', ['lapa-dol', 'reka-prawa-zwykla'], ()), ('macha', ['lapa-gora', 'reka-prawa-zwykla'], ('usta-C',)), ('wskazuje', ['lapa-dol', 'reka-prawa-wskazuje'], ()),
        ('mysli', ['lapa-dol'], ('lapa-mysli',)), ('cieszy', ['lapaS-swieto', 'prawaS-swieto'], ('oczy-radosc', 'usta-D')),
        ('trzyma', ['lapa-trzyma', 'reka-prawa-zwykla'], ()), ('mrugniecie', ['lapa-dol', 'reka-prawa-zwykla'], ('oczy-mrug',)),
        ('zdziwienie', ['lapa-dol', 'reka-prawa-zwykla'], ('oczy-zdziwienie', 'usta-E'))]
S = Image.new('RGB', (2400, 1200), (120, 170, 120))
for i, (nazwa, lapy, nad) in enumerate(POZY):
    c = Image.new('RGBA', (N, N))
    for n in ['nogi', *lapy, 'tulow', 'glowa', *nad]:
        c.alpha_composite(Image.open(OUT + n + '.png').convert('RGBA'))
    t = c.resize((600, 600), Image.LANCZOS)
    x, y = (i % 4) * 600, (i // 4) * 600
    S.paste(t, (x, y), t)
    ImageDraw.Draw(S).text((x + 10, y + 10), nazwa, fill='black', font_size=28)
S.save(U + '/stopklatki.jpg', quality=95)
