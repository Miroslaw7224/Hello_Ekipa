# Ekipa Hello: cztery bajki (opis i treść)

Stan na 2026-12-16 (wieczór). Gra do nauki angielskiego dla dzieci 5–6 lat (iPad mini 5, Safari). Termin: 24.12.2026.
Uruchomienie lokalne: `npm run dev`, potem `http://127.0.0.1:3200/`. Tryb szybki do testów: `/?szybko=1`.

**Jak czytać:** zwykły tekst = polski, **pogrubiony** = angielski (słowo do nauki). Każde nowe słowo ma stały rytm: polskie polecenie → dotyk → „Brawo! X po angielsku to **x**. Raz, dwa, trzy, powiedz: **x!**" → okno słuchania (2 próby, nagroda zawsze) → efekt na ekranie.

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
   - **Pip** (pochwała): Brawo! To jest choinka. Po angielsku: **Christmas tree**. Raz, dwa, trzy, powiedz: **Christmas tree!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot podskakuje
4. **Pip** (polecenie): Pokaż prezent!
   - dziecko dotyka: `prezent`
   - **Pip** (pochwała): Brawo! To jest prezent. Po angielsku: **gift**. Raz, dwa, trzy, powiedz: **gift!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot skacze z radości
5. **Pip** (polecenie): Coś się błyszczy! Pokaż gwiazdkę!
   - dziecko dotyka: `gwiazdka`
   - **Pip** (pochwała): Brawo! To jest gwiazdka. Po angielsku: **star**. Raz, dwa, trzy, powiedz: **star!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot odlatuje do licznika
6. **Pip** (polecenie): Słyszę dzwoneczek! Pokaż dzwonek!
   - dziecko dotyka: `dzwonek`
   - **Pip** (pochwała): Brawo! To jest dzwonek. Po angielsku: **bell**. Raz, dwa, trzy, powiedz: **bell!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot odlatuje do licznika
7. **Pip** (polecenie): Wesołych Świąt po angielsku to **Merry Christmas!**. Raz, dwa, trzy, powiedz: **Merry Christmas!** → dziecko mówi
8. **Pip** mówi: Patrz, choinka świeci! Dziękuję za pomoc! Oto Twoja naklejka! → *naklejka-nagroda*

---

## 2. Zaginione bombki Mumbo

Mumbo na zaśnieżonym podwórku z latarnią: psotna wiewiórka rozrzuciła bombki, dziecko pomaga je zebrać.

- Plik misji: `content/missions/bajka-podworko.json`
- Scena(y): `podworko` (tło `/tla/podworko.jpg`)
- Słowa do nauki: **snow**, **red**, **green**, **yellow**, **blue**
- Przedmioty: czerwona bombka, zielona bombka, żółta bombka, niebieska bombka, wiewiórka, śnieg na ziemi (strefa dotyku)

### Przebieg

1. **Mumbo** mówi: Cześć! Jestem Mumbo! Zobacz, małe ślady na śniegu!
2. **Mumbo** mówi: Och! Psotna wiewiórka bawiła się naszymi bombkami i porozrzucała je po śniegu. Pomóż mi je zebrać!
3. **Mumbo** (polecenie): Zimno! Pokaż, gdzie jest śnieg!
   - dziecko dotyka: `snieg-ziemia`
   - **Mumbo** (pochwała): Brawo! To jest śnieg. Po angielsku: **snow**. Raz, dwa, trzy, powiedz: **snow!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: śnieżyca na całej scenie
4. **Mumbo** (polecenie): Pokaż czerwoną bombkę!
   - dziecko dotyka: `bombka-red`
   - **Mumbo** (pochwała): Brawo! To jest kolor czerwony. Po angielsku: **red**. Raz, dwa, trzy, powiedz: **red!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot odlatuje do licznika
5. **Mumbo** (polecenie): Pokaż zieloną bombkę!
   - dziecko dotyka: `bombka-green`
   - **Mumbo** (pochwała): Brawo! To jest kolor zielony. Po angielsku: **green**. Raz, dwa, trzy, powiedz: **green!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot odlatuje do licznika
6. **Mumbo** (polecenie): Pokaż żółtą bombkę!
   - dziecko dotyka: `bombka-yellow`
   - **Mumbo** (pochwała): Brawo! To jest kolor żółty. Po angielsku: **yellow**. Raz, dwa, trzy, powiedz: **yellow!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot odlatuje do licznika
7. **Mumbo** (polecenie): Pokaż niebieską bombkę!
   - dziecko dotyka: `bombka-blue`
   - **Mumbo** (pochwała): Brawo! To jest kolor niebieski. Po angielsku: **blue**. Raz, dwa, trzy, powiedz: **blue!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot odlatuje do licznika
8. **Mumbo** mówi: Hurra! Wszystkie bombki wróciły! Wiewiórka macha nam ogonkiem. Oto Twoja naklejka! → *naklejka-nagroda*

---

## 3. Piernikowe pojazdy Mumbo

Mumbo piecze pierniczki w kształcie pojazdów dla gości; każdy pojazd budzi się do życia po swojemu, na końcu jest parada.

- Plik misji: `content/missions/bajka-kuchnia.json`
- Scena(y): `kuchnia` (tło `/tla/kuchnia.jpg`)
- Słowa do nauki: **car**, **train**, **boat**, **plane**, **bus**, **cookie**
- Przedmioty: stół z ciastem, pierniczek, piec (strefa dotyku), pierniczek ludzik

### Przebieg

1. **Mumbo** mówi: Cześć! Jestem Mumbo! Za chwilę przyjdą goście! Upieczemy pierniczki, które jeżdżą i latają!
2. **Mumbo** (polecenie): Pokaż pierniczek, który jest jak auto!
   - dziecko dotyka: `pierniczek-auto`
   - **Mumbo** (pochwała): Brawo! To jest auto. Po angielsku: **car**. Raz, dwa, trzy, powiedz: **car!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: blask pieca z iskierkami, pierniczek reaguje po swojemu
3. **Mumbo** (polecenie): Pokaż pierniczek, który jest jak pociąg!
   - dziecko dotyka: `pierniczek-pociag`
   - **Mumbo** (pochwała): Brawo! To jest pociąg. Po angielsku: **train**. Raz, dwa, trzy, powiedz: **train!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: blask pieca z iskierkami, pierniczek reaguje po swojemu
4. **Mumbo** (polecenie): Pokaż pierniczek, który jest jak łódka!
   - dziecko dotyka: `pierniczek-lodka`
   - **Mumbo** (pochwała): Brawo! To jest łódka. Po angielsku: **boat**. Raz, dwa, trzy, powiedz: **boat!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: blask pieca z iskierkami, pierniczek reaguje po swojemu
5. **Mumbo** (polecenie): Pokaż pierniczek, który jest jak samolot!
   - dziecko dotyka: `pierniczek-samolot`
   - **Mumbo** (pochwała): Brawo! To jest samolot. Po angielsku: **plane**. Raz, dwa, trzy, powiedz: **plane!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: blask pieca z iskierkami, pierniczek reaguje po swojemu
6. **Mumbo** (polecenie): Pokaż pierniczek, który jest jak autobus!
   - dziecko dotyka: `pierniczek-autobus`
   - **Mumbo** (pochwała): Brawo! To jest autobus. Po angielsku: **bus**. Raz, dwa, trzy, powiedz: **bus!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: blask pieca z iskierkami, pierniczek reaguje po swojemu
7. **Mumbo** mówi: Wszystkie pierniczki są upieczone! Zobacz, jak jadą w paradzie!
8. **Mumbo** (polecenie): Mam ochotę na pierniczek! Ojej, jeden ucieka! Złap go!
   - dziecko dotyka: `pierniczek`
   - **Mumbo** (pochwała): Brawo! To jest pierniczek. Po angielsku: **cookie**. Raz, dwa, trzy, powiedz: **cookie!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: parada pierniczków po stole
9. **Mumbo** mówi: Hurra! Goście mogą przychodzić. Oto Twoja naklejka! → *naklejka-nagroda*

---

## 4. Latające sanie Mikołaja

Pip i Mumbo nocą nad latarnią: Mikołaj leci na saniach, gubi czapkę, sanie wznoszą się, a z nich spadają prezenty.

- Plik misji: `content/missions/bajka-sanie.json`
- Scena(y): `niebo` (tło `/tla/niebo.jpg`)
- Słowa do nauki: **Santa**, **moon**, **hat**, **up**, **star**, **gift**
- Przedmioty: Mikołaj w saniach, księżyc (strefa dotyku), czapka, gwiazdka, prezent Pipa, prezent Mumbo, Mikołaj bez czapki

### Przebieg

1. **Pip** mówi: Cześć! Słyszysz dzwoneczki? Ktoś wesoły leci nad latarnią!
2. **Mumbo** (polecenie): Dotknij Mikołaja!
   - dziecko dotyka: `mikolaj-sanie`
   - **Mumbo** (pochwała): Brawo! Mikołaj po angielsku to **Santa**. Raz, dwa, trzy, powiedz: **Santa!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot skacze z radości
3. **Pip** (polecenie): Mikołaj leci przez księżyc! Dotknij księżyca!
   - dziecko dotyka: `ksiezyc`
   - **Pip** (pochwała): Brawo! Księżyc po angielsku to **moon**. Raz, dwa, trzy, powiedz: **moon!**
   - dziecko mówi słowo do mikrofonu
4. **Mumbo** mówi: Ojej, Mikołajowi spadła czapka! Gdzie jest?
5. **Mumbo** (polecenie): Znajdź czapkę!
   - dziecko dotyka: `czapka-mikolaja`
   - **Mumbo** (pochwała): Brawo! Czapka po angielsku to **hat**. Raz, dwa, trzy, powiedz: **hat!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot leci po łuku na swoje miejsce
6. **Pip** (polecenie): Sanie chcą wzlecieć wyżej! Dotknij sań!
   - dziecko dotyka: `mikolaj-sanie`
   - **Pip** (pochwała): Brawo! W górę po angielsku to **up**. Raz, dwa, trzy, powiedz: **up!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: sanie wznoszą się (głośniejszy głos = wyżej)
7. **Mumbo** (polecenie): Rozjaśnijmy Mikołajowi drogę! Dotknij gwiazdki!
   - dziecko dotyka: `gwiazdka`
   - **Mumbo** (pochwała): Brawo! Gwiazdka po angielsku to **star**. Raz, dwa, trzy, powiedz: **star!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po słowie: przedmiot podskakuje
8. **Pip** (polecenie): Z sań spadają prezenty! Dotknij prezentu Pipa!
   - dziecko dotyka: `prezent-pip`
   - **Pip** (pochwała): Brawo! Prezent po angielsku to **gift**. Raz, dwa, trzy, powiedz: **gift!**
   - dziecko mówi słowo do mikrofonu
   - efekt: po dotknięciu: przedmiot spada i odbija się
9. **Mumbo** (polecenie): A teraz prezent dla Mumbo! Dotknij prezentu!
   - dziecko dotyka: `prezent-mumbo-wysoko`
   - **Mumbo** (pochwała): Brawo! Raz, dwa, trzy, powiedz: **gift!**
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
