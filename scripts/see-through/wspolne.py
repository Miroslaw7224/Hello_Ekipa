"""Wspólne dla skryptów kukiełek: przejście z oryginału Flow na układ warstw see-through."""
from PIL import Image, ImageChops, ImageFilter

N = 1024


class Kadr:
    def __init__(self, prostokat):
        """Ten sam prostokąt co w crop.py danej postaci, dopełniony bokami do kwadratu."""
        self.prostokat = prostokat
        x0, y0, x1, y1 = prostokat
        self.bok = y1 - y0
        self.margines = (self.bok - (x1 - x0)) // 2

    def obraz(self, sciezka):
        k = Image.new('RGB', (self.bok, self.bok), 'white')
        k.paste(Image.open(sciezka).convert('RGB').crop(self.prostokat), (self.margines, 0))
        return k.resize((N, N), Image.LANCZOS)

    def punkt(self, x, y):
        x0, y0 = self.prostokat[0] - self.margines, self.prostokat[1]
        return (round((x - x0) * N / self.bok), round((y - y0) * N / self.bok))

    def latka(self, obraz, wzor, pola, obrys):
        """Tylko piksele różne od głowy bazowej, w podanych polach (współrzędne oryginału) i wewnątrz głowy."""
        d = ImageChops.difference(obraz, wzor).convert('L').point(lambda v: 255 if v > 18 else 0)
        m = Image.new('L', d.size, 0)
        for x0, y0, x1, y1 in pola:
            pole = self.punkt(x0, y0) + self.punkt(x1, y1)
            m.paste(d.crop(pole), pole[:2])
        wynik = obraz.convert('RGBA')
        wynik.putalpha(ImageChops.multiply(m.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)), obrys))
        return wynik
