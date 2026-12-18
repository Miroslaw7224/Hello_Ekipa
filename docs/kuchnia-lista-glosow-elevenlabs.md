# Kuchnia Mumbo: lista kwestii do wygenerowania (ElevenLabs)

Data: 2026-12-16 · Głos: **Mumbo** (ciepły, wesoły miś, mówi do 5-latka) · Razem: **19 plików mp3**

## Jak użyć

1. Wygeneruj każdą kwestię jednym głosem Mumbo (ten sam głos dla PL i EN).
2. Zapisz plik jako mp3 pod nazwą z ostatniej kolumny, w katalogu `public/glosy/mumbo/`.
3. Nazwy są ścisłe: gra szuka pliku po nazwie. Pierwsza nazwa jest celowo ucięta przy „pierni” (limit 60 znaków), nie poprawiaj jej.
4. Po wrzuceniu plików sprawdź: `npx tsx scripts/generuj-mp3.ts --sucho` ma wypisać pustą listę (nic do generowania).

## Wskazówki do generowania

- Polskie kwestie: naturalnie, z uśmiechem w głosie, jak do dziecka. Wykrzykniki to radość, nie krzyk.
- Angielskie słowa (car, train, boat, plane, bus): wyraźnie i trochę wolniej, bo dziecko jest początkujące. Kończą się „!” w tekście; dziecko ma je powtórzyć.
- Nie dodawaj nic od siebie (żadnych „dobrze”, „no to”): tekst ma być dokładnie taki jak w tabeli.
- Bez nagrywania głosu dziecka i bez wgrywania jego próbek (RODO).

## Lista

| # | Język | Tekst do powiedzenia | Plik w `public/glosy/` |
| --- | --- | --- | --- |
| 1 | PL | Cześć! Jestem Mumbo! Za chwilę przyjdą goście! Upieczemy pierniczki, które jeżdżą i latają! | `mumbo/pl-czesc-jestem-mumbo-za-chwile-przyjda-goscie-upieczemy-pierni.mp3` |
| 2 | PL | Pokaż pierniczek, który jest jak auto! | `mumbo/pl-pokaz-pierniczek-ktory-jest-jak-auto.mp3` |
| 3 | PL | Brawo! To jest auto. | `mumbo/pl-brawo-to-jest-auto.mp3` |
| 4 | EN | car! | `mumbo/car.mp3` |
| 5 | PL | Pokaż pierniczek, który jest jak pociąg! | `mumbo/pl-pokaz-pierniczek-ktory-jest-jak-pociag.mp3` |
| 6 | PL | Brawo! To jest pociąg. | `mumbo/pl-brawo-to-jest-pociag.mp3` |
| 7 | EN | train! | `mumbo/train.mp3` |
| 8 | PL | Pokaż pierniczek, który jest jak łódka! | `mumbo/pl-pokaz-pierniczek-ktory-jest-jak-lodka.mp3` |
| 9 | PL | Brawo! To jest łódka. | `mumbo/pl-brawo-to-jest-lodka.mp3` |
| 10 | EN | boat! | `mumbo/boat.mp3` |
| 11 | PL | Pokaż pierniczek, który jest jak samolot! | `mumbo/pl-pokaz-pierniczek-ktory-jest-jak-samolot.mp3` |
| 12 | PL | Brawo! To jest samolot. | `mumbo/pl-brawo-to-jest-samolot.mp3` |
| 13 | EN | plane! | `mumbo/plane.mp3` |
| 14 | PL | Pokaż pierniczek, który jest jak autobus! | `mumbo/pl-pokaz-pierniczek-ktory-jest-jak-autobus.mp3` |
| 15 | PL | Brawo! To jest autobus. | `mumbo/pl-brawo-to-jest-autobus.mp3` |
| 16 | EN | bus! | `mumbo/bus.mp3` |
| 17 | PL | Wszystkie pierniczki są upieczone! Zobacz, jak jadą w paradzie! | `mumbo/pl-wszystkie-pierniczki-sa-upieczone-zobacz-jak-jada-w-paradzie.mp3` |
| 18 | PL | Mam ochotę na pierniczek! Ojej, jeden ucieka! Złap go! | `mumbo/pl-mam-ochote-na-pierniczek-ojej-jeden-ucieka-zlap-go.mp3` |
| 19 | PL | Hurra! Goście mogą przychodzić. Oto Twoja naklejka! | `mumbo/pl-hurra-goscie-moga-przychodzic-oto-twoja-naklejka.mp3` |

## Uwaga

Pozostałe kwestie tej bajki (np. „Po angielsku:”, „Raz, dwa, trzy, powiedz:”, „Brawo!”, „cookie!”) już mają pliki z innych bajek, więc ich nie ma na liście.
Jeśli wybierzesz nowy głos także dla starych bajek, trzeba będzie nagrać od nowa wszystkie pliki Mumbo (wtedy poproś mnie o pełną listę).
