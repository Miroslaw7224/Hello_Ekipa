"""Gesty Mumbo (machanie, radość, wskazywanie) od sceny OpenToonz do kukiełki w grze.
1. mumbo_toonz.py robi scenę z siatką i szkieletem (wariant zwykły i z palcem), 2. OpenToonz zgina ją kątami z tego pliku,
3. klatki łap = istniejące rysunki na początku ruchu + klatki siatki, 4. arkusz_machania.py pakuje arkusz, 5. mumbo_boki.do_rig.
Użycie (z katalogu repo, Python z PIL i numpy): mumbo_gesty.py"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

import mumbo_boki

TU = Path(__file__).parent
KUK = 'public/postacie/mumbo-kukielka/'
W = Path('/mnt/c/OpenToonzWork')
OT = Path.home() / 'tools' / 'opentoonz' / 'ot.py'
N, OS = 1024, 473  # OS: środek tułowia (x)

# kąty kości 2-4 (lewa łapa): [klatka, stopnie]; spoczynek 80 / 10 / 4, ujemne unoszą. Prawa (6-8) ma znaki odwrotne.
STOI = {2: [[0, 80]], 3: [[0, 10]], 4: [[0, 4]]}
MACHA_UP = {2: [[0, 80], [2, 80], [18, -10], [26, -3]], 3: [[0, 10], [8, 9], [16, -2], [26, -10]], 4: [[0, 4], [10, 4], [20, 0], [26, 0]]}
MACHA_PETLA = {2: [[3, -4], [15, -1], [27, -4], [39, -1], [51, -4]], 3: [[6, -10], [18, 12], [30, -10], [42, 12], [54, -10]], 4: [[0, 8], [12, -8], [24, 8], [36, -8], [48, 8], [59, -6]]}
RADOSC_UP = {2: [[0, 80], [2, 80], [18, -30], [26, -23]], 3: [[0, 10], [8, 8], [16, -6], [26, -10]], 4: [[0, 4], [10, 4], [20, -4], [26, 0]]}
RADOSC_PETLA = {2: [[3, -28], [9, -19], [15, -28], [21, -19], [27, -28], [33, -19], [39, -28]], 3: [[6, -18], [12, 0], [18, -18], [24, 0], [30, -18], [36, 0], [42, -18]], 4: [[3, 9], [9, -9], [15, 9], [21, -9], [27, 9], [33, -9], [39, 9]]}
# wskazywanie zapisane od razu w znakach prawej łapy (kości 6-8)
WSK_UP = {6: [[0, -80], [2, -80], [18, -21], [26, -25]], 7: [[0, -10], [8, -9], [16, 6], [26, 3]], 8: [[0, -4], [10, -4], [20, 2], [26, 0]]}
WSK_PETLA = {6: [[6, -25], [12, -20], [18, -25], [24, -20], [30, -25]], 7: [[6, 3], [12, 6], [18, 3], [24, 6], [30, 3]], 8: [[6, 0], [12, 4], [18, 0], [24, 4], [30, 0]]}
prawa = lambda k: {i + 4: [[f, -v] for f, v in a] for i, a in k.items()}


def ot(*a):
    subprocess.run(['python3', str(OT), *map(str, a)], check=True, stdout=subprocess.DEVNULL)


def render(scena, nazwa, kosci, od, do):
    spec = W / 'animacje' / f'{nazwa}.json'
    spec.write_text(json.dumps({'latwo': True, 'szkielety': [{'kosci': {str(i): {'Angle': a} for i, a in kosci.items()}}]}))
    ot('kosci', scena, spec, '--wyjscie', nazwa + '_k')
    ot('izoluj', nazwa + '_k', 3, 4, '--wyjscie', nazwa)
    ot('render', nazwa, '--od', od, '--do', do, '--co', 2)
    return [Image.open(f).convert('RGBA') for f in sorted((W / 'render' / nazwa).glob('*.png'))]


def rysunek(n):
    return Image.open(KUK + n + '.png').convert('RGBA')


def lustro(im):
    w = Image.new('RGBA', (N, N))
    w.paste(im.transpose(Image.FLIP_LEFT_RIGHT), (2 * OS - (N - 1), 0))
    return w


def polowa(im, lewa):
    w = im.copy()
    w.paste((0, 0, 0, 0), (OS, 0, N, N) if lewa else (0, 0, OS, N))
    return w


def zloz(*warstwy):
    w = Image.new('RGBA', (N, N))
    for x in warstwy:
        w.alpha_composite(x)
    return w


def bez_kropki(im):
    """W rysunku lapa-w60 jest dziurka przy barku."""
    p = Image.new('RGBA', (N, N))
    ImageDraw.Draw(p).ellipse((336, 496, 346, 506), fill=im.getpixel((333, 501)))
    p.alpha_composite(im)
    return p


def arkusz(nazwa, poczatek, unoszenie, petla, ukryj):
    kat = W / 'klatki' / 'mumbo_gesty' / nazwa
    kat.mkdir(parents=True, exist_ok=True)
    for f in kat.glob('*.png'):
        f.unlink()
    for i, f in enumerate(poczatek + unoszenie):
        f.save(kat / f'r{i:02d}.png')
    for i, f in enumerate(petla):
        f.save(kat / f'f{i:02d}.png')
    subprocess.run([sys.executable, str(TU / 'arkusz_machania.py'), str(kat), nazwa, '--postac', 'mumbo', '--ukryj', ukryj, '--skala', '0.875'], check=True)


def main():
    for wariant in ([], ['wsk']):
        subprocess.run([sys.executable, str(TU / 'mumbo_toonz.py'), *wariant], check=True)
    lapy = [rysunek('lapa-dol'), rysunek('lapa-w30'), bez_kropki(rysunek('lapa-w60'))]
    rece = [rysunek('reka-prawa-zwykla'), rysunek('reka-prawa-p30'), rysunek('reka-prawa-p60')]

    # pierwsze 5 klatek siatki to łapa jeszcze przy tułowiu: tam grają rysunki
    u = render('mumbo_rece-k', 'mumbo_wave_up', {**MACHA_UP, **prawa(STOI)}, 1, 27)[5:]
    p = render('mumbo_rece-k', 'mumbo_wave_loop', {**MACHA_PETLA, **prawa(STOI)}, 7, 30)
    arkusz('machanie', lapy, [polowa(f, True) for f in u], [polowa(f, True) for f in p], 'lapa')

    u = render('mumbo_rece-k', 'mumbo_joy_up', {**RADOSC_UP, **prawa(RADOSC_UP)}, 1, 27)[5:]
    p = render('mumbo_rece-k', 'mumbo_joy_loop', {**RADOSC_PETLA, **prawa(RADOSC_PETLA)}, 7, 30)
    start = [zloz(lapy[0], rece[0]), zloz(lapy[1], lustro(lapy[1])), zloz(lapy[2], lustro(lapy[2]))]
    arkusz('radosc', start, u, p, 'lapa,prawa')

    u = render('mumbo_rece_wsk-k', 'mumbo_wsk_up', {**STOI, **WSK_UP}, 1, 27)[5:]
    p = render('mumbo_rece_wsk-k', 'mumbo_wsk_loop', {**STOI, **WSK_PETLA}, 7, 30)
    arkusz('wskazywanie', rece[:2], [polowa(f, False) for f in u], [polowa(f, False) for f in p], 'prawa')

    mumbo_boki.do_rig(KUK)


if __name__ == '__main__':
    main()
