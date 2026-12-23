# Ekipa Hello: cztery bajki (opis i treść)

Stan na 2026-12-18 (kolejność scen i kwestie bajek 2–4 wyrównane do bajki 1 wg `docs/szablon-kolejnosci-bajki.md`). Gra do nauki angielskiego dla dzieci 5–6 lat (iPad mini 5, Safari). Termin: 24.12.2026.
Uruchomienie lokalne: `npm run dev`, potem `http://127.0.0.1:3200/`. Tryb szybki do testów: `/?szybko=1`.

**Jak czytać:** zwykły tekst = polski, **pogrubiony** = angielski (słowo do nauki). Każde nowe słowo ma stały rytm: polskie polecenie → dotyk → „Brawo! X po angielsku to **x**. Powiedz: **x!**" → okno słuchania (2 próby, nagroda zawsze) → efekt na ekranie.

## Przegląd

| # | Tytuł | Postać | Słowa do nauki | Głosy mp3 |
| --- | --- | --- | --- | --- |
| 1 | Czarodziejska choinka Pipa | Pip | Christmas tree, gift, star, bell, Merry Christmas | są (OpenAI) |
| 2 | Zaginione bombki Mumbo | Mumbo | snow, red, green, yellow, blue | są (OpenAI) |
| 3 | Piernikowe pojazdy Mumbo | Mumbo | car, train, boat, plane, bus, cookie | brak, czekają na akceptację kwestii |
| 4 | Latające sanie Mikołaja | Pip i Mumbo | Santa, moon, hat, up, star, gift | brak, czekają na akceptację kwestii |

Wspólne dla wszystkich bajek: ekran wyboru z czterema kartami (tło: latarnia i morze), naklejka-nagroda na końcu (dotknięcie wraca do wyboru bajek), pomoc po złym dotyku i ciszy (powtórzenie polecenia, mruganie celu, po drugiej próbie nagroda), nagrody w kolejności „Brawo!", „Super!", „Świetnie!", „Hurra!".

---

## 1. Czarodziejska choinka Pipa

Pip i ciemna choinka w pokoju: dziecko rozświetla ją czarami i dodaje ozdoby.

- Plik misji: `content/missions/bajka-pokoj.json`
- Scena(y): `pokoj` (tło `/tla/latarnia.jpg`)
- Słowa do nauki: **Christmas tree**, **gift**, **star**, **bell**, **Merry Christmas**
- Przedmioty: choinka, prezent, gwiazdka, dzwonek, czerwona bombka, zielona bombka, żółta bombka, niebieska bombka, gwiazdka na czubku

### Przebieg

1. **Pip** mówi: Cześć! Jestem Pip!
2. **Pip** mówi: Jutro Wigilia, a nasza choinka jest jeszcze ciemna. Rozświetlimy ją czarami!
3. **Pip** (polecenie): Pokaż, gdzie jest choinka!
   - dziecko dotyka: `choinka`
   - **Pip** (pochwała): Brawo! To jest choinka. Po angielsku: **Christmas tree**. Powiedz: **Christmas tree!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot podskakuje
4. **Pip** (polecenie): Pokaż prezent!
   - dziecko dotyka: `prezent`
   - **Pip** (pochwała): Brawo! To jest prezent. Po angielsku: **gift**. Powiedz: **gift!**
   - dziecko mówi słowo do mikrofonu
   - efekt: od razu po dotknięciu: prezent przenosi się pod choinkę
5. **Pip** (polecenie): Coś się błyszczy! Pokaż gwiazdkę!
   - dziecko dotyka: `gwiazdka`
   - **Pip** (pochwała): Brawo! To jest gwiazdka. Po angielsku: **star**. Powiedz: **star!**
   - dziecko mówi słowo do mikrofonu
   - efekt: od razu po dotknięciu: gwiazdka przenosi się na czubek choinki
6. **Pip** (polecenie): Słyszę dzwoneczek! Pokaż dzwonek!
   - dziecko dotyka: `dzwonek`
   - **Pip** (pochwała): Brawo! To jest dzwonek. Po angielsku: **bell**. Powiedz: **bell!**
   - dziecko mówi słowo do mikrofonu
   - efekt: od razu po dotknięciu: dzwonek przenosi się na choinkę
7. **Pip** (polecenie): Wesołych Świąt po angielsku to **Merry Christmas!**. Powiedz: **Merry Christmas!** → dziecko mówi
8. **Pip** mówi: Patrz, choinka świeci! Dziękuję za pomoc! Oto Twoja naklejka! → *naklejka-nagroda*

---

## 2. Zaginione bombki Mumbo

Mumbo na zaśnieżonym podwórku z latarnią: psotna wiewiórka rozrzuciła bombki, dziecko pomaga je zebrać.

- Plik misji: `content/missions/bajka-podworko.json`
- Scena(y): `podworko` (tło `/tla/podworko.jpg`)
- Słowa do nauki: **snow**, **red**, **green**, **yellow**, **blue**
- Przedmioty: czerwona bombka, zielona bombka, żółta bombka, niebieska bombka, wiewiórka, śnieg na ziemi (strefa dotyku)

### Przebieg

Na starcie widać tylko śnieg na ziemi (strefa dotyku); bombki pojawiają się po jednej, w swoim kroku, a wiewiórka dopiero w finale.

1. **Mumbo** mówi: Cześć! Jestem Mumbo! Zobacz, małe ślady na śniegu!
2. **Mumbo** mówi: Och! Psotna wiewiórka bawiła się naszymi bombkami i porozrzucała je po śniegu. Pomóż mi je zebrać!
3. **Mumbo** (polecenie): Zimno! Pokaż, gdzie jest śnieg!
   - dziecko dotyka: `snieg-ziemia`
   - **Mumbo** (pochwała): Brawo! To jest śnieg. Po angielsku: **snow**. Powiedz: **snow!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: śnieżyca na całej scenie
4. **Mumbo** (polecenie, pojawia się czerwona bombka): Pokaż czerwoną bombkę!
   - dziecko dotyka: `bombka-red`
   - **Mumbo** (pochwała): Brawo! To jest kolor czerwony. Po angielsku: **red**. Powiedz: **red!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot odlatuje do licznika
5. **Mumbo** (polecenie, pojawia się zielona bombka): Pokaż zieloną bombkę!
   - dziecko dotyka: `bombka-green`
   - **Mumbo** (pochwała): Brawo! To jest kolor zielony. Po angielsku: **green**. Powiedz: **green!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot odlatuje do licznika
6. **Mumbo** (polecenie, pojawia się żółta bombka): Pokaż żółtą bombkę!
   - dziecko dotyka: `bombka-yellow`
   - **Mumbo** (pochwała): Brawo! To jest kolor żółty. Po angielsku: **yellow**. Powiedz: **yellow!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot odlatuje do licznika
7. **Mumbo** (polecenie, pojawia się niebieska bombka): Pokaż niebieską bombkę!
   - dziecko dotyka: `bombka-blue`
   - **Mumbo** (pochwała): Brawo! To jest kolor niebieski. Po angielsku: **blue**. Powiedz: **blue!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot odlatuje do licznika
8. **Mumbo** mówi (pojawia się wiewiórka, bez dotyku): Hurra! Wszystkie bombki wróciły! Wiewiórka macha nam ogonkiem. Oto Twoja naklejka! → *naklejka-nagroda*

---

## 3. Piernikowe pojazdy Mumbo

Mumbo piecze pierniczki w kształcie pojazdów dla gości; każdy pojazd budzi się do życia po swojemu, na końcu jest parada.

- Plik misji: `content/missions/bajka-kuchnia.json`
- Scena(y): `kuchnia` (tło `/tla/kuchnia.jpg`)
- Słowa do nauki: **car**, **train**, **boat**, **plane**, **bus**, **cookie**
- Przedmioty: stół z ciastem, pierniczek, piec (strefa dotyku), pierniczek ludzik

### Przebieg

Na starcie widać tylko stół z ciastem; pierniczki pojawiają się po jednym, w swoim kroku.

1. **Mumbo** mówi: Cześć! Jestem Mumbo!
2. **Mumbo** mówi: Za chwilę przyjdą goście! Upieczemy pierniczki, które jeżdżą i latają!
3. **Mumbo** (polecenie, pojawia się pierniczek-auto): Pokaż pierniczek, który jest jak auto!
   - dziecko dotyka: `pierniczek-auto`
   - **Mumbo** (pochwała): Brawo! To jest auto. Po angielsku: **car**. Powiedz: **car!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: blask pieca z iskierkami, pierniczek reaguje po swojemu
4. **Mumbo** (polecenie, pojawia się pierniczek-pociąg): Pokaż pierniczek, który jest jak pociąg!
   - dziecko dotyka: `pierniczek-pociag`
   - **Mumbo** (pochwała): Brawo! To jest pociąg. Po angielsku: **train**. Powiedz: **train!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: blask pieca z iskierkami, pierniczek reaguje po swojemu
5. **Mumbo** (polecenie, pojawia się pierniczek-łódka): Pokaż pierniczek, który jest jak łódka!
   - dziecko dotyka: `pierniczek-lodka`
   - **Mumbo** (pochwała): Brawo! To jest łódka. Po angielsku: **boat**. Powiedz: **boat!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: blask pieca z iskierkami, pierniczek reaguje po swojemu
6. **Mumbo** (polecenie, pojawia się pierniczek-samolot): Pokaż pierniczek, który jest jak samolot!
   - dziecko dotyka: `pierniczek-samolot`
   - **Mumbo** (pochwała): Brawo! To jest samolot. Po angielsku: **plane**. Powiedz: **plane!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: blask pieca z iskierkami, pierniczek reaguje po swojemu
7. **Mumbo** (polecenie, pojawia się pierniczek-autobus): Pokaż pierniczek, który jest jak autobus!
   - dziecko dotyka: `pierniczek-autobus`
   - **Mumbo** (pochwała): Brawo! To jest autobus. Po angielsku: **bus**. Powiedz: **bus!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: blask pieca z iskierkami, pierniczek reaguje po swojemu
8. **Mumbo** mówi (pojawia się pierniczek ludzik): Wszystkie pierniczki są upieczone! Zobacz, jak jadą w paradzie!
9. **Mumbo** (polecenie): Mam ochotę na pierniczek! Ojej, jeden ucieka! Złap go!
   - dziecko dotyka: `pierniczek`
   - **Mumbo** (pochwała): Brawo! To jest pierniczek. Po angielsku: **cookie**. Powiedz: **cookie!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: parada pierniczków po stole
10. **Mumbo** mówi: Hurra! Goście mogą przychodzić. Oto Twoja naklejka! → *naklejka-nagroda*

---

## 4. Latające sanie Mikołaja

Pip i Mumbo nocą nad latarnią: Mikołaj leci na saniach, gubi czapkę, sanie wznoszą się, a z nich spadają prezenty.

- Plik misji: `content/missions/bajka-sanie.json`
- Scena(y): `niebo` (tło `/tla/niebo.jpg`)
- Słowa do nauki: **Santa**, **moon**, **hat**, **up**, **star**, **gift**
- Przedmioty: Mikołaj w saniach, księżyc (strefa dotyku), czapka, gwiazdka, prezent Pipa, prezent Mumbo, Mikołaj bez czapki

### Przebieg

1. **Pip** mówi: Cześć! Słyszysz dzwoneczki? Ktoś wesoły leci nad latarnią!
2. **Mumbo** (polecenie): Pokaż Mikołaja!
   - dziecko dotyka: `mikolaj-sanie`
   - **Mumbo** (pochwała): Brawo! To jest Mikołaj. Po angielsku: **Santa**. Powiedz: **Santa!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot skacze z radości
3. **Pip** (polecenie): Mikołaj leci przez księżyc! Pokaż księżyc!
   - dziecko dotyka: `ksiezyc`
   - **Pip** (pochwała): Brawo! To jest księżyc. Po angielsku: **moon**. Powiedz: **moon!**
   - dziecko mówi słowo do mikrofonu
4. **Mumbo** mówi: Ojej, Mikołajowi spadła czapka! Gdzie jest?
5. **Mumbo** (polecenie): Pokaż czapkę!
   - dziecko dotyka: `czapka-mikolaja`
   - **Mumbo** (pochwała): Brawo! To jest czapka. Po angielsku: **hat**. Powiedz: **hat!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot leci po łuku na swoje miejsce
6. **Pip** (polecenie): Sanie chcą wzlecieć wyżej! Pokaż sanie!
   - dziecko dotyka: `mikolaj-sanie`
   - **Pip** (pochwała): Brawo! Sanie lecą w górę. Po angielsku: **up**. Powiedz: **up!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: sanie wznoszą się (głośniejszy głos = wyżej)
7. **Mumbo** (polecenie): Rozjaśnijmy Mikołajowi drogę! Pokaż gwiazdkę!
   - dziecko dotyka: `gwiazdka`
   - **Mumbo** (pochwała): Brawo! To jest gwiazdka. Po angielsku: **star**. Powiedz: **star!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot podskakuje
8. **Pip** (polecenie, pojawia się tylko prezent Pipa): Z sań spada prezent! Pokaż prezent Pipa!
   - dziecko dotyka: `prezent-pip`
   - **Pip** (pochwała): Brawo! To jest prezent. Po angielsku: **gift**. Powiedz: **gift!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po dotknięciu: przedmiot spada i odbija się
9. **Mumbo** (polecenie, pojawia się prezent Mumbo): A teraz prezent dla Mumbo! Pokaż prezent!
   - dziecko dotyka: `prezent-mumbo-wysoko`
   - **Mumbo** (pochwała): Brawo! To jest prezent. Powiedz: **gift!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po dotknięciu: przedmiot spada i odbija się
10. **Pip** mówi: Hurra! Dostałem prezent od Mikołaja!
11. **Mumbo** mówi: A ja też! Oto Twoja naklejka! → *naklejka-nagroda*

---

## Wspólne frazy (wszystkie bajki)

- Po dobrej odpowiedzi: Brawo! / Super! / Świetnie! / Hurra!
- Gdy cicho lub zły dotyk: Spróbujmy jeszcze raz! Powiedz: (słowo)
- Po próbie bez słowa: Dobra próba!

## Co jeszcze nie jest gotowe

- Głosy mp3 do Kuchni i Sań (do wygenerowania w ElevenLabs po Twojej akceptacji kwestii; lista Kuchni: `docs/kuchnia-lista-glosow-elevenlabs.md`; w teście gra czyta je głosem przeglądarki). Brakujących plików łącznie: 42.
- Mikołaj z czapką do bajki Sań w wersji z Gemini; obrazek „bez czapki" już jest.
- Drobne wady grafik do przejrzenia (obrys naklejki z pierniczkami, pociąg, kropki na pierniczku, okruch przy mleku).
- Tryb deweloperski (plan: `docs/superpowers/specs/2026-12-16-tryb-deweloperski-design.md`).
- Test na żywo z mikrofonem w Chrome, potem (za osobną zgodą) Vercel i iPad.
