"""Obcina z rysunków uniesionej łapy Mumbo pasek boku tułowia przy fartuchu (szpikulec poniżej pachy).
Pasek należy do tułowia, więc przy obrocie łapy (machanie) wystawał poza fartuch i chodził razem z nią.
Idempotentne; po każdym składaniu kukiełki (kukielka_mumbo.py) uruchom jeszcze raz.
Użycie (z katalogu repo, Python z venv see-through): obetnij_bok.py"""
from PIL import Image, ImageDraw

KATALOG = 'public/postacie/mumbo-kukielka/'
# (plik, prostokąt do wyczyszczenia: x0, y0, x1, y1 w układzie 1024x1024)
OBCIECIA = [('lapa-gora.png', (300, 535, 400, 700))]
for plik, prostokat in OBCIECIA:
    im = Image.open(KATALOG + plik).convert('RGBA')
    a = im.getchannel('A')
    ImageDraw.Draw(a).rectangle(prostokat, fill=0)
    im.putalpha(a)
    im.save(KATALOG + plik, optimize=True)
