"""Czyste boki Mumbo na czas gestów z uniesionymi łapami.
Warstwy kukiełki były robione pod opuszczone łapy: tułów ma rozmyty, poszarpany bok, a w nogach zostały pazurki łapy.
Zwraca: bok (gładkie futro z konturem, rysowane POD łapami), tułów bez starych boków, nogi bez pazurków."""
import json
import os

from PIL import Image, ImageChops, ImageDraw

N, S = 1024, 4  # S: nadpróbkowanie dla gładkich brzegów
KONTUR = (84, 24, 8, 255)


def krzywa(p, n=24):
    """Gładka linia przez punkty (Catmull-Rom)."""
    q = [p[0], *p, p[-1]]
    w = []
    for a, b, c, d in zip(q, q[1:], q[2:], q[3:]):
        for i in range(n):
            t = i / n
            w.append(tuple(0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return w + [p[-1]]


duze = lambda pts: [(x * S, y * S) for x, y in pts]


def wielokat(pts):
    m = Image.new('L', (N * S, N * S), 0)
    ImageDraw.Draw(m).polygon(duze(pts), fill=255)
    return m.resize((N, N), Image.LANCZOS)


# (zewnętrzny kontur boku, brzeg fartucha od szelki w dół) dla lewej i prawej strony obrazka
LEWA = ([(356, 452), (341, 508), (328, 562), (309, 618), (305, 629)], [(365, 452), (362, 498), (349, 540), (331, 582), (314, 608), (308, 624)])
PRAWA = ([(594, 452), (606, 508), (619, 562), (637, 620), (641, 630)], [(588, 452), (581, 500), (589, 540), (603, 576), (621, 603), (638, 626)])


def bok(tulow):
    w = Image.new('RGBA', (N * S, N * S))
    d = ImageDraw.Draw(w)
    for (zewn, fartuch), x in ((LEWA, 352), (PRAWA, 594)):
        futro = tulow.getpixel((x, 505))[:3] + (255,)
        linia = krzywa(zewn)
        d.polygon(duze(linia + [(fartuch[-1][0], fartuch[-1][1])] + fartuch[::-1][1:]), fill=futro)
        d.line(duze(linia), fill=KONTUR, width=4 * S, joint='curve')
    return w.resize((N, N), Image.LANCZOS)


def tulow_bez_bokow(tulow):
    # brzeg fartucha z zapasem 4 px: zakrywa strzępy w rysunkach łap, które leżą pod nim
    prawy = [(x + 4, y) for x, y in PRAWA[1]]
    lewy = [(x - 4, y) for x, y in LEWA[1]]
    zostaje = wielokat([(355, 300), (592, 300), (592, 452), *prawy[1:], (700, 632), (700, N), (250, N), (250, 632), *lewy[:0:-1], (357, 452)])
    w = tulow.copy()
    w.putalpha(ImageChops.multiply(tulow.getchannel('A'), zostaje))
    return w


def nogi_bez_pazurow(nogi):
    """Prawa noga: pazurki opuszczonej łapy zastępuje gładki kontur uda."""
    linia = krzywa([(638, 660), (649, 694), (655, 728), (657, 764), (655, 802)])
    obszar = wielokat([(600, 660), (700, 660), (700, 802), (600, 802)])
    nowe = Image.new('RGBA', (N * S, N * S))
    d = ImageDraw.Draw(nowe)
    d.polygon(duze([(618, 660), *linia, (618, 802)]), fill=nogi.getpixel((622, 725))[:3] + (255,))
    d.line(duze(linia), fill=KONTUR, width=4 * S, joint='curve')
    latka = nogi.copy()
    latka.paste((0, 0, 0, 0), (618, 660, 700, 802))
    latka.alpha_composite(nowe.resize((N, N), Image.LANCZOS))
    return Image.composite(latka, nogi, obszar)


def do_rig(out='public/postacie/mumbo-kukielka/'):
    """Dopisuje do rig.json czyste boki i arkusze gestów (mumbo_gesty.py). Oryginały tulow.png i nogi.png zostają,
    więc można uruchamiać wiele razy."""
    tulow = Image.open(out + 'tulow.png').convert('RGBA')
    nogi = Image.open(out + 'nogi.png').convert('RGBA')
    bok(tulow).save(out + 'bok.png', optimize=True)
    tulow_bez_bokow(tulow).save(out + 'tulow-czysty.png', optimize=True)
    nogi_bez_pazurow(nogi).save(out + 'nogi-czyste.png', optimize=True)
    with open(out + 'rig.json', encoding='utf-8') as f:
        rig = json.load(f)
    czesci = [c for c in rig['czesci'] if c['id'] != 'bok' and 'arkusz' not in c]
    wg = {c['id']: c for c in czesci}
    wg['tulow']['plik'], wg['nogi']['plik'] = 'tulow-czysty.png', 'nogi-czyste.png'
    staw = wg['lapa']['staw']
    czesci.append({'id': 'bok', 'plik': 'bok.png', 'rodzic': 'tulow', 'staw': staw, 'kolejnosc': 2.9})
    for i, gest in enumerate(('machanie', 'radosc', 'wskazywanie')):
        if os.path.exists(out + gest + '.json'):
            with open(out + gest + '.json', encoding='utf-8') as f:
                meta = json.load(f)
            plik = meta.pop('plik')
            czesci.append({'id': gest, 'plik': plik, 'rodzic': 'tulow', 'staw': staw, 'kolejnosc': 3.02 + 0.001 * i, 'arkusz': meta})
    rig['czesci'] = czesci
    with open(out + 'rig.json', 'w', encoding='utf-8') as f:
        json.dump(rig, f, indent=2, ensure_ascii=False)
        f.write('\n')
