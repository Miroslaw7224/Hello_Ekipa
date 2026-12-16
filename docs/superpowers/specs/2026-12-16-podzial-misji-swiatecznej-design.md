# Podział misji świątecznej na dwie bajki

Data: 2026-12-16 · Status: do zatwierdzenia (decyzja użytkownika: podział) · Źródło: recenzja agy w roli autora bajek 4–6 lat · Kryteria: [wspólny dodatek](2026-12-16-bajki-wspolne-design.md)

## Po co

Misja świąteczna miała 13 słów i ok. 17 pętli, czyli za dużo dla dziecka 4–6 lat (kryteria: 5–6 słów, 3–4 minuty). Dzielimy ją na **dwie samodzielne bajki**; razem z nowymi (Kuchnia, Sanie) gra ma cztery.

## Bajka „Pokój Pipa” (`bajka-pokoj`)

Pip rozświetla czarami ciemną choinkę przed Wigilią. 5 pętli: `tree`, `gift`, `star`, `bell`, `Merry Christmas`.

- `tree`: choinka rozbłyska i podskakuje; `gift`: prezent skacze, z niego wyłania się gwiazdka; `star`: gwiazdka leci na czubek choinki; `bell`: dzwonek leci na choinkę; `Merry Christmas`: zaklęcie kończące.
- Finał: choinka z bombkami i gwiazdką świeci, naklejka z choinką. Brak wątku z bombkami z podwórka.
- `Merry Christmas` ma polskie znaczenie przed powtórzeniem: „Wesołych Świąt po angielsku to Merry Christmas”.

## Bajka „Podwórko Mumbo” (`bajka-podworko`)

Psotna wiewiórka porozrzucała bombki po śniegu; Mumbo prosi o pomoc. 5 pętli: `snow`, `red`, `green`, `yellow`, `blue`.

- Wiewiórka zostaje w fabule jako psotnica (ciepło, bez „powstrzymać”), ale **bez słowa `squirrel`**.
- Bombki wpadają do licznika po powiedzeniu koloru; każde polecenie wprost („Pokaż czerwoną bombkę!”).
- Finał: wszystkie bombki wróciły, wiewiórka macha ogonkiem, nowa naklejka z bombkami.

## Co wypada

- Słowa `squirrel` (za trudne, sprzeczne z zasadą „bez nowych słów o zwierzętach”) i `food truck` (anglicyzm, nienaturalne tłumaczenie).
- Wątek jedzenia (pierniczek, mleko, food truck) rozbijał fabułę. `cookie` wraca w finale Kuchni; `milk` czeka na własną bajkę (w słowniku jako zapasowe).
- Trzy kroki „powiedz” z listami 3–4 obcych słów naraz (łamały zasadę „polskie znaczenie przed powtórzeniem”) i suche „tree!”.
- Stare pliki misji i grafiki zostają w repo (`assets-zrodlowe/_stare/`, grafiki w `public/`), gdyby słowa wróciły.

## Formuła zaklęcia

Obie bajki używają „Raz, dwa, trzy, powiedz: X!” zamiast „Powiedz razem ze mną: X!” (zasada 8 wspólnego dodatku).

## Zmiany w grze

- Dwa pliki misji: `content/missions/bajka-pokoj.json`, `content/missions/bajka-podworko.json`. Stary `swieta-2026.json` przenosimy do `assets-zrodlowe/_stare/`.
- Ekran wyboru dostaje kartę z każdej misji (testid `start` i `start-podworko` bez zmian). Stan gry zależy od wybranej misji.
- `scripts/generuj-mp3.ts` czyta wszystkie misje; nowe teksty mają brak mp3 do czasu generowania (za zgodą). Do tego czasu mówi głos przeglądarki.
- Testy: jednostkowe i e2e przepisane na dwie misje.
- Nowy przedmiot: `naklejka-bombki` (FLUX).
