# Bajka 1: „Kuchnia Mumbo” (pierniczki w kształcie pojazdów)

Data: 2026-12-16 · Status: do zatwierdzenia (wersja po uwagach z recenzji, 2026-12-16) · Wspólne zasady i kryteria jakości: [wspólny dodatek](2026-12-16-bajki-wspolne-design.md)

## Po co

Druga misja po świątecznej: dziecko (4–6 lat) uczy się 5 krótkich słów o pojazdach, „czarując” ich pierniczkowe kształty do pieca. Ta sama pętla co w misji świątecznej, ale każde słowo ma własną reakcję i bajka ma cel oraz kulminację.

## Fabuła

Mumbo przygotowuje świąteczny stół dla przyjaciół i chce, żeby pierniczki były wyjątkowe: jak pojazdy, którymi zjeżdżają się goście. Każdy upieczony pierniczek „budzi się do życia” po swojemu. Na końcu wszystkie jadą w **paradzie po stole**, a Mumbo kruszy jednego, który mu „ucieka” spod łyżki. Dziecko dostaje naklejkę.

## Cele i nie-cele

**Cele**
- 5 nowych słów, jedno- lub dwusylabowych: `car`, `train`, `boat`, `plane`, `bus`. Na końcu znane `cookie` (powtórka, nie liczy się do 5).
- **Kolejność:** `car`, `train`, `boat`, `plane`, `bus`. Podobnie brzmiące słowa (`train` i `plane`; `boat` i `bus`) nie stoją obok siebie.
- Jedna scena, jedna postać (Mumbo), ok. 3–4 minuty.
- Każde słowo ma inną, widoczną reakcję, żeby pętla się nie powtarzała.

**Nie-cele:** rozpoznawanie słów (tylko „czy coś powiedział”), nowe nagrania wideo, ciągnięcie i dopasowywanie.

**Anty-cele:** jak w specu misji świątecznej, plus nic, co straszy (zob. kryteria jakości we wspólnym dodatku).

## Scena

- **Tło:** `kuchnia` (`public/tla/kuchnia.jpeg` od użytkownika, do zmniejszenia do 1600×1200 jpg): piec po prawej, stół i krzesła po lewej, półki, okno ze śniegiem, środek pusty.
- **Mumbo:** środek-prawa (x ok. 58%), żeby nie zasłaniać pieca i stołu. Pozycje do ustalenia na zrzutach.
- **`stolnica`** (nowy przedmiot): wolno stojący drewniany stół roboczy z jasną mąką i rozwałkowanym ciastem, na środku podłogi. Na niej leżą kształty z ciasta (cel dotyku).
- **5 pierniczków-pojazdów** (nowe przedmioty, każdy z innym kolorem lukru i wyraźnym kształtem, żeby nie zlewały się z brązem): `pierniczek-auto`, `-pociag`, `-lodka`, `-samolot`, `-autobus`.
- **`piec`** (strefa dotyku, bez obrazka): tu leci zebrany pierniczek; piec ma ciepły blask z iskierkami.
- **`naklejka-pierniczki`** (nowa): nagroda.

## Przebieg

Wzór pętli (nowe bajki): polskie polecenie → dotyk → polskie znaczenie i słowo, np. „Auto po angielsku to car” → formuła zaklęcia i słowo → okno słuchania → efekt → reakcja pierniczka.

1. **Wejście (kwestia):** Mumbo: „Za chwilę przyjdą goście! Upieczemy pierniczki, które jeżdżą i latają!”
2.–6. **Pięć pojazdów**, kolejność jak wyżej. Po powiedzeniu słowa pierniczek leci do pieca, piec rozbłyska, po chwili pierniczek wraca upieczony na stół po lewej i reaguje po swojemu:
   - `car`: toczy się i „trąbi” (krótki, wesoły dźwięk),
   - `train`: puszcza kłąb pary i jedzie wzdłuż stołu,
   - `boat`: kołysze się jak na fali,
   - `plane`: robi rundkę nad stołem,
   - `bus`: otwiera drzwi i wyskakuje z niego mały pierniczek-ludzik.
7. **Finał (kulminacja):** pięć pierniczków jedzie w paradzie po stole. Mumbo próbuje zjeść jednego, a ten mu „ucieka”. Mumbo: „Pierniczek po angielsku to cookie. Powiedz: cookie!” → naklejka.

Przy złym dotyku i ciszy: jak w misji świątecznej (powtórzenie polecenia, mruganie celu, po drugiej próbie nagroda). Polskie znaczenie słowa pada **przed** powtórzeniem, zawsze.

## Zmiany w grze (poza treścią)

- Efekt `piec` (nazwa w `efektSchema`): ciepły blask i iskierki. Działa już od cichego głosu (próg pomiaru), głośniej daje więcej iskier. **Bez** agresywnych płomieni.
- Krótkie animacje reakcji pierniczków (CSS) i parada końcowa.
- Misja w `content/missions/bajka-kuchnia.json`, karta na ekranie wyboru.

## Zasoby do zrobienia

| Zasób | Jak | Uwagi |
| --- | --- | --- |
| `tla/kuchnia.jpg` | jest (zmniejszyć) | 4:3, styl jak pokój Pipa |
| `stolnica` | FLUX | stół roboczy z mąką i ciastem, bez cienia |
| 5 pierniczków-pojazdów | FLUX | różne kolory lukru, spójny styl z pierniczkiem-ludzikiem |
| `naklejka-pierniczki` | FLUX | okrągła, jak `naklejka-choinka` |
| dźwięki (trąbka, para) | syntetyczne w kodzie | jak pop/ding |
| głosy mp3 | `scripts/generuj-mp3.ts` | tylko za zgodą, najpierw `--sucho` |

Po wygenerowaniu przedmiotów: skill `sprawdz-przedmioty`.

## Testy

- Jednostkowe: schemat misji; słownik (5 nowych + `cookie`); każdy obrazek istnieje.
- E2E: pełne przejście w trybie szybkim (`?szybko=1`).
- Ręcznie: `npm run zrzuty` i skill `sprawdz-przedmioty`, potem mikrofon w Chrome (sprawdzić też cichy głos).

## Kolejność prac

1. Zmniejszyć tło, wpisy w słowniku.
2. Wygenerować i sprawdzić przedmioty.
3. JSON misji z zastępnikami, efekt `piec`, reakcje pierniczków.
4. Pozycje i rozmiary na zrzutach.
5. Głosy mp3 (za zgodą).
