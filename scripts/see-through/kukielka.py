"""Składa kukiełkę Pipa do public/postacie/pip-kukielka/ z warstw see-through (układ 1024x1024 z crop.py).
Ciało z pip_mrugniecie, łapa ruchoma z trzech obrazków, głowa z oryginału pip_wave, usta i oczy jako łatki.
Użycie (z katalogu repo, Python z venv see-through): kukielka.py KATALOG_WARSTW KATALOG_UST"""
import json
import math
import os
import sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

from wspolne import Kadr

B, U = sys.argv[1], sys.argv[2]
DODATKOWE = sys.argv[3:]  # katalogi z pozami pośrednimi rąk (pip_wave_60/90, pip_celebrate_50/90)
OUT = 'public/postacie/pip-kukielka/'
N = 1024
katalog_pozy = lambda p: next((b for b in [*DODATKOWE, B] if os.path.isdir(os.path.join(b, p))), B)
ma_poze = lambda p: os.path.isdir(os.path.join(katalog_pozy(p), p))
L = lambda p, n: Image.open(os.path.join(katalog_pozy(p), p, n + '.png')).convert('RGBA')
zapisz = lambda im, n: im.save(OUT + n + '.png', optimize=True)


KADR = Kadr((760, 40, 2080, 1500))
nowy_kadr, latka = KADR.obraz, KADR.latka


def reka(p, lewa, oryginal):
    h = L(p, 'handwear')
    h.paste((0, 0, 0, 0), (500, 0, N, N) if lewa else (0, 0, 500, N))
    # kolory z oryginału tam, gdzie łapy nie zakrywa kamizelka (zegarek i kreski)
    a = h.getchannel('A')
    widac = ImageChops.subtract(a.filter(ImageFilter.MinFilter(3)), L(p, 'topwear').getchannel('A').filter(ImageFilter.MaxFilter(5)))
    h.paste(nowy_kadr('/mnt/c/Blender/' + oryginal + '.jpg'), (0, 0), widac.filter(ImageFilter.GaussianBlur(0.7)))
    h.putalpha(a)
    return h


def cialo(*nazwy):
    c = Image.new('RGBA', (N, N))
    for n in nazwy:
        c.alpha_composite(L('pip_mrugniecie', n))
    return c


def tulow():
    """Dół tułowia zmiękczony, inaczej jego kontur rysuje kreskę na biodrach."""
    t = L('pip_mrugniecie', 'topwear')
    a = t.getchannel('A')
    e = a.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(2))
    a2 = a.copy()
    a2.paste(e.crop((0, 705, N, N)), (0, 705))
    t.putalpha(a2)
    # Kolory i kreski z oryginału wszędzie, gdzie kamizelki nic nie zasłania (see-through je przygasza i rozmywa).
    widac = ImageChops.subtract(a.filter(ImageFilter.MinFilter(5)), L('pip_mrugniecie', 'handwear').getchannel('A').filter(ImageFilter.MaxFilter(7)))
    t.paste(nowy_kadr('/mnt/c/Blender/pip_mrugniecie.jpg'), (0, 0), widac.filter(ImageFilter.GaussianBlur(1)))
    t.putalpha(a2)
    # Szyja z oryginału: see-through dorysował tu ciemny tył kołnierza i różową łatę zamiast szyi.
    pole = Image.new('L', (N, N), 0)
    ImageDraw.Draw(pole).polygon([(383, 432), (407, 405), (465, 398), (523, 405), (547, 432), (545, 450), (508, 498), (424, 498), (380, 453)], fill=255)
    t.paste((0, 0, 0, 0), (398, 385, 532, 436))
    szyja = L('pip_baza', 'src_img')
    szyja.putalpha(pole.filter(ImageFilter.GaussianBlur(1.5)))
    t.alpha_composite(szyja)
    return t


def glowa():
    """Oryginalna głowa; maska = suma warstw głowy see-through z zalanymi dziurami, bez białej obwódki."""
    src = L('pip_baza', 'src_img')
    m = Image.new('L', (N, N), 0)
    for n in ('head', 'face', 'ears', 'eyebrow', 'eyewhite', 'irides', 'eyelash', 'nose', 'mouth', 'front hair', 'back hair'):
        p = os.path.join(B, 'pip_baza', n + '.png')
        if os.path.exists(p):
            m = ImageChops.lighter(m, Image.open(p).getchannel('A').point(lambda v: 255 if v > 100 else 0))
    gora_kamizelki = L('pip_baza', 'topwear').getchannel('A').point(lambda v: 255 if v > 128 else 0).getbbox()[1]
    m = m.filter(ImageFilter.MaxFilter(5))
    ImageDraw.floodfill(m, (0, 0), 128)
    m = m.point(lambda v: 0 if v == 128 else 255)
    m.paste(0, (0, gora_kamizelki + 30, N, N))
    m = m.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(0.8))
    sa, ma = src.load(), m.load()
    for y in range(N):
        for x in range(N):
            if 0 < ma[x, y] < 255 and min(sa[x, y][:3]) > 200:
                ma[x, y] = 0
    src.putalpha(m)
    return src


NADGARSTEK = (737, 440)
g = glowa()
obrys = g.getchannel('A').filter(ImageFilter.MinFilter(7))
baza = nowy_kadr(U + '/usta_X.jpg')
for k in 'BCDEF':
    zapisz(latka(nowy_kadr(f'{U}/usta_{k}.jpg'), baza, [(1200, 522, 1512, 682)], obrys), 'usta-' + k)
mrug = nowy_kadr('/mnt/c/Blender/pip_mrugniecie.jpg')
zapisz(latka(mrug, baza, [(1175, 300, 1315, 515), (1405, 300, 1545, 515)], obrys), 'oczy-mrug')
for k in ('radosc', 'zdziwienie'):
    mina = nowy_kadr(f'/mnt/c/Blender/pip_{k}.jpg')
    zapisz(latka(mina, baza, [(1175, 300, 1315, 515), (1405, 300, 1545, 515)], obrys), 'oczy-' + k)
zapisz(Image.new('RGBA', (N, N)), 'pusta')
zapisz(g, 'glowa')
zapisz(cialo('tail'), 'ogon')
zapisz(cialo('legwear', 'footwear'), 'nogi')
zapisz(tulow(), 'tulow')
zapisz(reka('pip_mrugniecie', False, 'pip_mrugniecie'), 'reka-prawa')
zapisz(reka('pip_celebrate', False, 'pip_celebrate'), 'reka-prawa-swieto')
# Wskazanie w prawo (na choinkę): lustro wskazującej łapy. Tarcza zegarka jest po drugiej stronie, widać sam pasek.
lustro = Image.new('RGBA', (N, N))
lustro.paste(reka('pip_point', True, 'pip_point').transpose(Image.FLIP_LEFT_RIGHT), (930 - (N - 1), 0))
# pasek przez całą grubość łapy (w poprzek jej osi), przycięty do obrysu
KIERUNEK = math.radians(17)  # łapa wznosi się w prawo
os_x, os_y = math.cos(KIERUNEK), -math.sin(KIERUNEK)
obrys_lapy = lustro.getchannel('A')
pion = [y for y in range(360, 540) if obrys_lapy.getpixel((NADGARSTEK[0], y)) > 128]
sx, sy = NADGARSTEK[0], (pion[0] + pion[-1]) / 2


def pas(szer):
    m = Image.new('L', (N * 4, N * 4), 0)
    rog = lambda a, b: ((sx + os_x * a - os_y * b) * 4, (sy + os_y * a + os_x * b) * 4)
    ImageDraw.Draw(m).polygon([rog(-szer, -60), rog(szer, -60), rog(szer, 60), rog(-szer, 60)], fill=255)
    return ImageChops.multiply(m.resize((N, N), Image.LANCZOS), obrys_lapy)


lustro.paste((38, 22, 16), (0, 0), pas(11))
lustro.paste((88, 82, 66), (0, 0), pas(8))
zapisz(lustro, 'reka-prawa-wskazuje')
# think: łapa przy policzku leży nad głową, więc to osobna warstwa z pikselami oryginału
mysli = reka('pip_think_lapa', False, 'pip_think_lapa').getchannel('A').filter(ImageFilter.MinFilter(3))
przod = nowy_kadr('/mnt/c/Blender/pip_think_lapa.jpg').convert('RGBA')
przod.putalpha(mysli.filter(ImageFilter.GaussianBlur(0.7)))
zapisz(przod, 'lapa-mysli')
POZY_LAPY = [('dol', 'pip_mrugniecie', 'pip_mrugniecie'), ('gora', 'pip_baza', 'pip_wave'), ('swieto', 'pip_celebrate', 'pip_celebrate')]
if ma_poze('pip_wave_60'):  # pozy pośrednie: bez nich podmiana dol ↔ gora przy 60° daje skok (zob. uwagi animacje-2d)
    POZY_LAPY += [('w60', 'pip_wave_60', 'pip_wave_60'), ('w90', 'pip_wave_90', 'pip_wave_90')]
for nazwa, p, o in POZY_LAPY:
    zapisz(reka(p, True, o), 'lapa-' + nazwa)


def elewacja_lapy(plik):
    """Kąt łapy: 0 = zwisa pionowo, rośnie w górę na zewnątrz (z środka ciężkości maski względem barku)."""
    a = Image.open(OUT + plik).convert('RGBA').getchannel('A').point(lambda v: 255 if v > 128 else 0)
    pts = [(x, y) for y in range(N) for x in range(N) if a.getpixel((x, y)) and x < 370]
    cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
    return math.degrees(math.atan2(370 - cx, cy - 500))


KATY_LAPY = {k: elewacja_lapy(f'lapa-{k}.png') for k, _, _ in POZY_LAPY if k != 'swieto'}
KATY_LAPY = {k: round(v - KATY_LAPY['dol'], 1) for k, v in KATY_LAPY.items()}
if ma_poze('pip_wave_60'):
    przesuniecie = 107 - KATY_LAPY['gora']
    KATY_LAPY['gora'] = 107  # = KAT_MACHANIA w lib/kukielka/ruchy.ts: u góry machanie rysuje ten rysunek bez obrotu
print('kąty lewej ręki (względem opuszczonej):', KATY_LAPY)

# Radość: osobne rysunki obu rąk co kilkadziesiąt stopni (jak u Mumbo: lapaS i prawaS), kąt mierzony z maski względem ręki zwisającej.
RADOSC = [('c50', 'pip_celebrate_50'), ('c90', 'pip_celebrate_90')] if ma_poze('pip_celebrate_50') else []
WAR_S, KAT_S = {'lapaS': {}, 'prawaS': {}}, {'lapaS': {}, 'prawaS': {}}


def elewacja_prawej(plik):
    a = Image.open(OUT + plik).convert('RGBA').getchannel('A').point(lambda v: 255 if v > 128 else 0)
    pts = [(x, y) for y in range(N) for x in range(N) if a.getpixel((x, y)) and x > 545]
    cx, cy = sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)
    return -math.degrees(math.atan2(cx - 545, cy - 505))


if RADOSC:
    baza_lewa, baza_prawa = elewacja_lapy('lapa-dol.png'), elewacja_prawej('reka-prawa.png')
    for k, p in RADOSC + [('swieto', 'pip_celebrate')]:
        if k != 'swieto':
            zapisz(reka(p, True, p), 'lapaS-' + k)
            zapisz(reka(p, False, p), 'prawaS-' + k)
        pl = 'lapaS-' + k if k != 'swieto' else 'lapa-swieto'
        pp = 'prawaS-' + k if k != 'swieto' else 'reka-prawa-swieto'
        WAR_S['lapaS'][k], WAR_S['prawaS'][k] = pl + '.png', pp + '.png'
        KAT_S['lapaS'][k] = round(elewacja_lapy(pl + '.png') - baza_lewa, 1)
        KAT_S['prawaS'][k] = round(elewacja_prawej(pp + '.png') - baza_prawa, 1)
    print('kąty radości:', KAT_S)


# Machanie: klatki całej, niepociętej ręki wyginanej w Blenderze siatką z kośćmi (arkusz z arkusz_machania.py);
# cięcie rysunku w łokciu i nadgarstku dawało widoczne szwy konturu.
GESTY_ARKUSZE = [(g, json.load(open(OUT + g + '.json'))) for g in ('machanie', 'radosc', 'wskazywanie', 'spoczynek_l', 'spoczynek_p') if os.path.exists(OUT + g + '.json')]

# Kadr gry 540x540: Pip 415 px wysokości, stopy w (290, 483).
czubek = g.getchannel('A').getbbox()[1]
stopy_x0, _, stopy_x1, dol = L('pip_mrugniecie', 'footwear').getchannel('A').point(lambda v: 255 if v > 100 else 0).getbbox()
skala = 415 / (dol - czubek)
STOPY = [(stopy_x0 + stopy_x1) // 2, dol]
SZYJA, BARK, NASADA = [465, 420], [370, 500], [560, 760]
czesc = lambda i, rodzic, staw, kolejnosc, **reszta: {'id': i, **reszta, 'rodzic': rodzic, 'staw': staw, 'kolejnosc': kolejnosc}
lapka = {**{k: f'lapa-{k}.png' for k, _, _ in POZY_LAPY}, 'brak': 'pusta.png'}
rig = {
    'rozmiar': [540, 540],
    'kadr': {'skala': round(skala, 5), 'dx': round(290 - skala * STOPY[0], 2), 'dy': round(483 - skala * STOPY[1], 2)},
    'czesci': [
        czesc('tulow', None, STOPY, 5, plik='tulow.png'),
        czesc('ogon', 'tulow', NASADA, 1, plik='ogon.png'),
        czesc('nogi', None, STOPY, 2, plik='nogi.png'),
        czesc('lapa', 'tulow', BARK, 3, warianty=lapka, katWariantu=KATY_LAPY if ma_poze('pip_wave_60') else {'dol': 0, 'gora': 120}),
        *([czesc('lapaS', 'tulow', BARK, 3.1, warianty={**WAR_S['lapaS'], 'brak': 'pusta.png'}, katWariantu=KAT_S['lapaS']),
           czesc('prawaS', 'tulow', [545, 505], 4.1, warianty={**WAR_S['prawaS'], 'brak': 'pusta.png'}, katWariantu=KAT_S['prawaS'])] if RADOSC else []),
        *[czesc(g, 'tulow', BARK, 3.02 + 0.001 * i, plik=m['plik'], arkusz={k: v for k, v in m.items() if k != 'plik'}) for i, (g, m) in enumerate(GESTY_ARKUSZE)],
        czesc('prawa', 'tulow', [545, 505], 4, warianty={'zwykla': 'reka-prawa.png', 'swieto': 'reka-prawa-swieto.png', 'brak': 'pusta.png', 'wskazuje': 'reka-prawa-wskazuje.png'}),
        czesc('przod', 'tulow', [650, 500], 9, warianty={'brak': 'pusta.png', 'mysli': 'lapa-mysli.png'}),
        czesc('glowa', 'tulow', SZYJA, 6, plik='glowa.png'),
        czesc('oczy', 'glowa', SZYJA, 7, warianty={'otwarte': 'pusta.png', 'zamkniete': 'oczy-mrug.png', 'radosc': 'oczy-radosc.png', 'zdziwienie': 'oczy-zdziwienie.png'}),
        czesc('usta', 'glowa', SZYJA, 8, warianty={'X': 'pusta.png', 'A': 'pusta.png', **{k: f'usta-{k}.png' for k in 'BCDEF'}}),
    ],
}
with open(OUT + 'rig.json', 'w') as f:
    json.dump(rig, f, indent=2)
    f.write('\n')
print('kadr', rig['kadr'])

# Stopklatki do sprawdzenia: cztery stany złożone tak, jak rysuje gra (bez ruchu).
S = Image.new('RGB', (2400, 600), (120, 170, 120))
for i, (lapa, usta, oczy) in enumerate((('dol', None, False), ('dol', 'C', False), ('gora', 'D', False), ('dol', None, True))):
    c = Image.new('RGBA', (N, N))
    for n in ['ogon', 'nogi', 'lapa-' + lapa, 'reka-prawa', 'tulow', 'glowa'] + (['oczy-mrug'] if oczy else []) + (['usta-' + usta] if usta else []):
        c.alpha_composite(Image.open(OUT + n + '.png').convert('RGBA'))
    t = c.resize((600, 600), Image.LANCZOS)
    S.paste(t, (i * 600, 0), t)
S.save(U + '/kukielka.jpg', quality=95)
