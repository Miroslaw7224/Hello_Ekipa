"""Przygotowuje scenę OpenToonz z łapami Mumbo na wzór Pipa (jedna siatka, szkielet 9 punktów), bez klikania w programie.
Tekstura = obie łapy z pozy celebrate_80 (lapaS-c80, prawaS-c80) z okrągłym barkiem schowanym pod tułowiem. Siatka = regularne trójkąty.
Scena = kopia sceny rąk Pipa z podmienionym obrazem, siatką i punktami szkieletu. Zapisuje tylko pliki mumbo_* w C:\\OpenToonzWork.
Wariant "wsk" ma w prawej łapie rysunek z wyciągniętym palcem (jak pip_rece_wsk).
Użycie (z katalogu repo, Python z PIL): mumbo_toonz.py [wsk]"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

W = Path('/mnt/c/OpenToonzWork')
KUK = 'public/postacie/mumbo-kukielka/'
WZOR = W / 'sceny' / 'pip_rece-k_wsk.tnz'
N, KROK = 1024, 22
# punkty szkieletu w pikselach warstw (1024): środek klatki, potem bark, łokieć, nadgarstek, czubek łapy (lewa, prawa)
SZKIELET = [(473, 500), (353, 480), (228, 462), (135, 415), (70, 345), (593, 480), (718, 462), (811, 415), (876, 345)]
WSK = sys.argv[1:] == ['wsk']
NAZWA = 'mumbo_rece_wsk' if WSK else 'mumbo_rece'
PRAWA = 'reka-prawa-wskazuje.png' if WSK else 'prawaS-c80.png'
if WSK:
    SZKIELET[6:] = [(718, 475), (800, 448), (900, 372)]
DLONIE = (SZKIELET[4], (850, 420) if WSK else SZKIELET[8])
CIECIE = (312, 634)  # x, do którego bierzemy rysunek łapy (lewa, prawa)
BARK_DL = 68  # długość dorobionego barku
DLON_R = 78


def lapa(plik, lewa):
    """Łapa ucięta przed barkiem (dalej w rysunku z pozy są resztki szelek i bok tułowia), a bark dorobiony
    przez przeciągnięcie przekroju ramienia w stronę tułowia, z zaokrąglonym końcem chowanym pod fartuchem."""
    o = Image.open(KUK + plik).convert('RGBA')
    x = CIECIE[0] if lewa else CIECIE[1]
    okno = Image.new('L', (N, N), 0)
    ImageDraw.Draw(okno).rectangle((0, 0, x - 1, N) if lewa else (x, 0, N, N), fill=255)
    o.putalpha(ImageChops.multiply(o.getchannel('A'), okno))
    kol = x - 2 if lewa else x + 1
    przekroj = o.crop((kol, 0, kol + 1, N))
    ys = [y for y in range(360, 620) if przekroj.getpixel((0, y))[3] > 128]
    gora, dol = ys[0], ys[-1]
    if not lewa:
        # po prawej pod łapą zostaje okruch boku tułowia, a przy samym cięciu kontur ma schodek
        ImageDraw.Draw(o).rectangle((x, dol + 3, x + 80, N), fill=(0, 0, 0, 0))
        przekroj = o.crop((x + 10, 0, x + 11, N))
        ys = [y for y in range(360, 620) if przekroj.getpixel((0, y))[3] > 128]
        gora, dol = ys[0], ys[-1]
        ImageDraw.Draw(o).rectangle((0, 0, x + 9, N), fill=(0, 0, 0, 0))
        x += 10
    dalej = przekroj.resize((BARK_DL, N))
    koniec = Image.new('L', (N, N), 0)
    lewy = x - BARK_DL
    ImageDraw.Draw(koniec).ellipse((lewy, gora - 2, lewy + 2 * BARK_DL, dol + 2), fill=255)
    # góra zostaje prosta aż pod szelkę, żeby kontur barku nie urywał się przed tułowiem
    ImageDraw.Draw(koniec).rectangle((lewy, gora - 2, lewy + 2 * BARK_DL, (gora + dol) // 2), fill=255)
    bark = Image.new('RGBA', (N, N))
    bark.paste(dalej, (x if lewa else x - BARK_DL, 0))
    bark.putalpha(ImageChops.multiply(bark.getchannel('A'), koniec))
    bark.alpha_composite(o)
    return bark


tekstura = Image.alpha_composite(lapa('lapaS-c80.png', True), lapa(PRAWA, False))
kl = W / 'klatki' / NAZWA
kl.mkdir(parents=True, exist_ok=True)
tekstura.save(kl / f'{NAZWA}_zam.0001.png')

# siatka: komórki kwadratowe tam, gdzie jest rysunek (z zapasem), plus most przez klatkę, żeby całość była spójna
maska = tekstura.getchannel('A').point(lambda v: 255 if v > 8 else 0).filter(ImageFilter.MaxFilter(13))
ImageDraw.Draw(maska).rectangle((340, 462, 606, 505), fill=255)
punkty, nr, sciany = [], {}, []


def punkt(i, j):
    if (i, j) not in nr:
        nr[i, j] = len(punkty)
        punkty.append((i * KROK, j * KROK))
    return nr[i, j]


for j in range(N // KROK):
    for i in range(N // KROK):
        if maska.crop((i * KROK, j * KROK, (i + 1) * KROK, (j + 1) * KROK)).getbbox():
            a, b, c, d = punkt(i, j), punkt(i + 1, j), punkt(i + 1, j + 1), punkt(i, j + 1)
            sciany += [(a, d, c), (a, c, b)]
# tylko kawałek z klatką: osobny okruch w siatce sprawia, że OpenToonz nie odkształca niczego
glowny = {nr[473 // KROK, 484 // KROK]}
for _ in range(len(punkty)):
    nowe = {v for s in sciany if glowny & set(s) for v in s} - glowny
    if not nowe:
        break
    glowny |= nowe
sciany = [s for s in sciany if s[0] in glowny]
numer = {v: i for i, v in enumerate(sorted(glowny))}
punkty = [punkty[v] for v in sorted(glowny)]
sciany = [tuple(numer[v] for v in s) for s in sciany]
krawedzie = {}


def krawedz(a, b):
    k = (min(a, b), max(a, b))
    return krawedzie.setdefault(k, len(krawedzie))


F = [(krawedz(a, b), krawedz(b, c), krawedz(c, a)) for a, b, c in sciany]


def sztywny(px, py):
    """Klatka i dłonie sztywne (1e4), ramiona giętkie (1)."""
    dlon = any((px - x) ** 2 + (py - y) ** 2 < DLON_R ** 2 for x, y in DLONIE)
    return 10000 if dlon or CIECIE[0] + 66 < px < CIECIE[1] - 66 else 1


plaskie = lambda listy: ' '.join(str(v) for t in listy for v in t)
(kl / f'{NAZWA}_zam.0001.mesh').write_text(
    '<header>\n  <version>\n    1 19 \n  </version>\n  <dpi>\n    53.3333 53.3333 \n  </dpi>\n  </header>\n<mesh>\n'
    f"  <V>\n    {len(punkty)} {plaskie((x - 512, 512 - y) for x, y in punkty)} \n  </V>\n"
    f"  <E>\n    {len(krawedzie)} {plaskie(krawedzie)} \n  </E>\n"
    f"  <F>\n    {len(F)} {plaskie(F)} \n  </F>\n"
    f"  <rigidities>\n    {len(punkty)} {' '.join(str(sztywny(x, y)) for x, y in punkty)} \n  </rigidities>\n"
    '  </mesh>\n', encoding='utf-8')

t = WZOR.read_text(encoding='utf-8')
katalog = 'C:\\\\OpenToonzWork\\\\klatki\\\\'
for stare, nowe in (('pip_rece_wsk\\\\pip_rece_wsk_zam', f'{NAZWA}\\\\{NAZWA}_zam'), ('pip_korpus_sym\\\\pip_korpus_sym_zam..mesh', f'{NAZWA}\\\\{NAZWA}_zam..mesh')):
    assert stare in t, stare
    t = t.replace(stare, nowe)
poczatek, koniec = t.index('<Skeletons>'), t.index('</Skeletons>')
blok, licznik = t[poczatek:koniec], iter(SZKIELET)


def pozycja(m):
    x, y = next(licznik)
    return f'{m.group(1)}{(x - 512) / 2.25:.5f} {(512 - y) / 2.25:.5f} {m.group(2)}'


blok, ile = re.subn(r'(<pos>\s*)[-\d.]+ [-\d.]+\s*(</pos>)', pozycja, blok)
assert ile == 9, ile
(W / 'sceny' / f'{NAZWA}-k.tnz').write_text(t[:poczatek] + blok + t[koniec:], encoding='utf-8')
print(f'siatka: {len(punkty)} punktów, {len(F)} trójkątów; scena {NAZWA}-k')
