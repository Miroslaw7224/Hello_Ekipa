# Wspólny dodatek do dwóch nowych bajek

Data: 2026-12-16 · Status: do zatwierdzenia · Dotyczy: [Kuchnia Mumbo](2026-12-16-bajka-kuchnia-design.md) i [Sanie Mikołaja](2026-12-16-bajka-sanie-design.md)

## Kryteria jakości obu bajek

Źródło: recenzja agy w roli autora bajek edukacyjnych dla 4–6 latków (2026-12-16). Wszystkie poniższe punkty są wymaganiami, nie życzeniami.

1. **Fabuła ma cel, kulminację i radosny koniec.** Dziecko wie, po co to robi, a na końcu jest najlepszy moment (parada pierniczków, otwarte prezenty), po którym nic już nie gasi nastroju.
2. **Pętle się różnią.** Każde słowo ma własną reakcję na ekranie; sześć identycznych powtórzeń odpada.
3. **Nic nie straszy.** Ciepłe światło i wesołe dźwięki; żadnego szeptu w ciemności, wypadków ani groźnego ognia (w piecu blask z iskierkami).
4. **Polskie znaczenie przed powtórzeniem.** Zawsze: „Auto po angielsku to car”, „W górę to up”. Dziecko nie zgaduje, co powtarza.
5. **„Czary” działają od cichego głosu.** Głośność daje bonus (więcej iskier, wyżej), ale nie jest warunkiem; nieśmiałe dziecko nie dostaje słabej reakcji.
6. **Dobór słów:** krótkie (1–2 sylaby), bez słów brzmiących podobnie obok siebie, bez słów trudnych do wymówienia.
7. **Czas 3–4 minuty** (6 pętli to realnie tyle; nie wydłużamy sztucznie).
8. **Rytm zaklęcia** (decyzja użytkownika, 2026-12-16): stała krótka formuła, którą postać mówi tuż przed słowem: „Raz, dwa, trzy, powiedz: car!”. Dotyczy nowych bajek; zmiana misji świątecznej (dwie pierwsze bajki) zależy od recenzji i osobnej decyzji.
9. Wiek 4–6: słowa po jednym, bez czytania, duże cele dotyku, nagroda po drugiej próbie.

Ogólnie: **5–6 słów w bajce, co najmniej 3 nowe**; po angielsku pada tylko słowo do nauki ([dodatek „nauka od zera”](2026-12-16-nauka-od-zera-dodatek.md)); każde słowo ma przedmiot lub miejsce do dotknięcia (albo „czary” po powiedzeniu).

## Uwagi z recenzji agy i co z nimi zrobiono

| Uwaga | Decyzja |
| --- | --- |
| 6 identycznych pętli w Kuchni nudzi | przyjęta: reakcje pierniczków są różne, jest parada |
| 6 słów w Kuchni za dużo, mylące `b`-słowa | przyjęta: 5 słów, podobne nie sąsiadują (potwierdzone przez użytkownika) |
| Kuchnia: 7 słów łamie limit | przyjęta: 5 nowych + `cookie` jako powtórka w finale |
| Brak celu i kulminacji w Kuchni | przyjęta: goście i parada po stole |
| W Saniach `star` po `gift` gasi finał | przyjęta: `star` przed `gift`, `gift` jako finał |
| Brak polskiego tłumaczenia przed powtórzeniem | przyjęta: zasada 4 |
| „Blat na podłodze” nielogiczny, pierniczki zlewają się z brązem | przyjęta: wolno stojąca stolnica, kolorowe lukry |
| 6 pętli to 3–4 minuty | przyjęta: zasada 7, specy poprawione |
| Sztywna fraza „Brawo! To jest X” | przyjęta częściowo: tłumaczenie + rytm zaklęcia „Raz, dwa, trzy, powiedz: X!” w nowych bajkach (zasada 8) |
| Głośność może zniechęcić ciche dziecko | przyjęta: zasada 5 |
| Szept w ciemności i „za nisko” mogą wystraszyć | przyjęta: dzwoneczki i podskakiwanie nad płotkiem |
| Agresywny ogień w piecu | przyjęta: ciepły blask z iskierkami |

## Baza słów i przedmiotów

Dziś słowa siedzą tylko w misji. Wprowadzamy plik `content/slownik.json`:

```json
{ "id": "train", "en": "train", "pl": "pociąg", "obraz": "/przedmioty/pierniczek-pociag.png", "bajki": ["bajka-kuchnia"], "nowe_w": "bajka-kuchnia" }
```

- `nowe_w`: bajka, w której słowo pojawia się pierwszy raz (kolejność bajek: misja świąteczna, kuchnia, sanie).
- Wpisy na start: 13 słów z misji świątecznej (`tree`, `gift`, `star`, `bell`, `snow`, `red`, `green`, `yellow`, `blue`, `squirrel`, `cookie`, `milk`, `food truck`) plus 9 nowych z obu bajek.
- **Test jednostkowy** (osobny commit od kodu, jak w projekcie): każde słowo w misjach jest w słowniku; każdy `obraz` istnieje w `public/`; każda bajka ma 5–6 słów, co najmniej 3 nowe i żadnych dwóch podobnie brzmiących obok siebie (lista par do ręcznego przeglądu).
- Polskie tłumaczenie służy do polskich kwestii postaci i do panelu rodzica (później).

| Bajka | Nowe | Powtórka |
| --- | --- | --- |
| Misja świąteczna | 13 (stan obecny) | — |
| Kuchnia Mumbo | `car`, `train`, `boat`, `plane`, `bus` | `cookie` (finał) |
| Sanie Mikołaja | `Santa`, `moon`, `hat`, `up` | `star`, `gift` |

## Ekran wyboru przygody

Dziś start pokazuje dwie karty (pokój Pipa, podwórko Mumbo) jednej misji. Po zmianie: cztery karty, w tym dwie nowe misje w osobnych plikach JSON. Wybór karty ładuje odpowiednią misję. Karta pokazuje tło i postać (obrazek, jak teraz). Cztery karty mieszczą się w poziomie na iPadzie; jeśli nie, 2×2.

## Silnik: zmiany wspólne

1. **Wiele misji:** `bc_missions` wczytuje plik wskazany przez id misji (dziś jeden plik).
2. **Dwie postacie w scenie** (Sanie): schemat `postacie`, zgodność wsteczna z `postac`.
3. **Nowe efekty** w `efektSchema`: `piec` (Kuchnia), `leci`, `spada`, `wzlot` (Sanie). CSS, zależne od głośności tam, gdzie to „czary”.
4. Nowe kwestie → nowe mp3, dopiero za zgodą (OpenAI TTS kosztuje; najpierw `--sucho`).

Zmiana testu architektury, jeśli będzie potrzebna, idzie osobnym commitem.

## Co NIE jest tu zrobione

Wdrożenie na Vercel i test na iPadzie (osobna zgoda), panel rodzica ze słownikiem, powtórki słów między bajkami, nowe wideo Mikołaja.

## Kolejność całości

1. Słownik i jego test.
2. Silnik: wiele misji, ekran wyboru.
3. Bajka Kuchnia (prostsza: jedna postać, jeden nowy efekt).
4. Bajka Sanie (silnik dwóch postaci i efektów lotu).
5. Głosy mp3 obu bajek, test na żywo.
