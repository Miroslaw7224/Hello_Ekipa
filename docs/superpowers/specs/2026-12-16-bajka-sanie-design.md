# Bajka 2: „Sanie Mikołaja” (prezenty dla Pipa i Mumbo)

Data: 2026-12-16 · Status: do zatwierdzenia (wersja po uwagach z recenzji, 2026-12-16) · Wspólne zasady i kryteria jakości: [wspólny dodatek](2026-12-16-bajki-wspolne-design.md)

## Po co

Wesoła noc nad latarnią: nad zaśnieżonym zboczem leci Mikołaj na saniach, a z sań wypadają prezenty dla Pipa i Mumbo. Dziecko uczy się 6 łatwych słów, a „czary” działają na niebie: im wyraźniej powie `up`, tym wyżej lecą sanie.

## Fabuła

Słychać dzwoneczki. Mikołaj leci przez księżyc, gubi czapkę, sanie podskakują nisko nad płotkiem i chcą wzlecieć wyżej. Dziecko pomaga im się wznieść, rozjaśnia gwiazdą drogę, a na końcu z sań spadają dwa prezenty, które Pip i Mumbo rozpakowują. Dziecko dostaje naklejkę.

## Cele i nie-cele

**Cele**
- 6 słów w tej kolejności: `Santa`, `moon`, `hat`, `up`, `star`, `gift`. Nowe: `Santa`, `moon`, `hat`, `up`; powtórka: `star`, `gift`. Łatwe dla 4–6 lat (`sleigh`, `reindeer` odpadły).
- Mikołaj to **obrazek** (sanie z reniferami), bez postaci i bez głosu. Dziecko może go wskazać.
- W scenie **Pip i Mumbo razem**; mówi ten, kogo wskazuje krok.
- Ok. 3–4 minuty, radosny nastrój od pierwszej sekundy.

**Nie-cele:** nowe wideo i głos Mikołaja, rozpoznawanie słów, warianty zakończeń.

**Anty-cele:** jak w specu misji świątecznej, plus: żadnego szeptu w ciemności, żadnego wrażenia wypadku (zob. kryteria jakości).

## Scena

- **Tło:** `niebo` (nowe, generuje użytkownik w Gemini, 4:3, styl jak `latarnia` i `podworko`): ciepłe granatowe niebo, duży księżyc po prawej, gwiazdy, ośnieżone zbocze z płotkiem na dole, w oddali światło latarni.
- **Pip** (lewy dół, x ok. 16%) i **Mumbo** (prawy dół, x ok. 80%), mniejsze niż w innych scenach (wys. ok. 40%), żeby zostało miejsce na niebo.
- **Elementy sceny:** `mikolaj-sanie` (nowy, cel słowa `Santa`), `ksiezyc` (strefa dotyku na tle, `moon`), `czapka-mikolaja` (jest, `hat`), `gwiazdka` (jest, zapala się na niebie, `star`), `prezent-pip` i `prezent-mumbo` (nowe, dwa kolory, `gift`), `naklejka-sanie` (nowa).

## Przebieg

Wzór pętli (nowe bajki): polskie polecenie → dotyk → polskie znaczenie i słowo, np. „W górę to up” → formuła zaklęcia i słowo → okno słuchania → efekt.

1. **Wejście (kwestia, Pip):** słychać dzwoneczki. „Słyszysz dzwoneczki? Ktoś wesoły leci nad latarnią!” Sanie wlatują na ekran.
2. **`Santa`:** „Dotknij Mikołaja!” → „Mikołaj po angielsku to Santa” → sanie robią wesołą pętlę.
3. **`moon`:** „Mikołaj leci przez księżyc! Dotknij księżyca!” → „Księżyc to moon” → księżyc rozbłyska.
4. **`hat`:** Mikołajowi spada czapka. „Znajdź czapkę!” → „Czapka to hat” → czapka wraca w górę do Mikołaja.
5. **`up` (powiedz):** sanie podskakują nad płotkiem i chcą wzlecieć. „W górę to up! Powiedz: up!” → sanie wznoszą się: już cichy głos je unosi, głośniejszy unosi wyżej i sypie iskry.
6. **`star`:** „Rozjaśnijmy Mikołajowi drogę! Dotknij gwiazdki!” → „Gwiazdka to star” → gwiazdka zapala się, sanie lecą w jej blasku.
7. **`gift` (kulminacja i finał):** z sań wypadają dwa prezenty i lądują przy Pipie i Mumbo. „Prezent po angielsku to gift. Powiedz: gift!” → dziecko dotyka prezentu Pipa, a po słowie otwiera się też prezent Mumbo. Pip i Mumbo cieszą się (`celebrate`), naklejka.

Przy złym dotyku i ciszy: jak w misji świątecznej. Polskie znaczenie słowa pada **przed** powtórzeniem, zawsze.

## Zmiany w grze (poza treścią)

- **Dwie postacie w scenie:** lista `postacie` w schemacie sceny (każda z `x` i `wys`), stary zapis jednej postaci dalej działa.
- **Nowe efekty przedmiotów** w `efektSchema`: `leci` (przelot po łuku), `spada` (z odbiciem), `wzlot` (od cichego głosu, bonus przy głośnym). CSS.
- Misja w `content/missions/bajka-sanie.json`, karta na ekranie wyboru.

## Zasoby do zrobienia

| Zasób | Jak | Uwagi |
| --- | --- | --- |
| `tla/niebo.jpg` | Gemini (użytkownik) | 4:3, 1600×1200 |
| `mikolaj-sanie` | FLUX (próba), ewentualnie Gemini | najtrudniejszy; sanie z reniferami w jednym obrazku |
| 2 prezenty | FLUX | różne kolory, jak `prezent` |
| `naklejka-sanie` | FLUX | okrągła |
| dzwoneczki | syntetyczny dźwięk w kodzie | jak pop/ding |
| głosy mp3 | `scripts/generuj-mp3.ts` | tylko za zgodą, najpierw `--sucho` |

## Testy

- Jednostkowe: schemat dwóch postaci (nowy i stary zapis), słownik (4 nowe, 2 powtórzone).
- E2E: pełne przejście w trybie szybkim.
- Ręcznie: zrzuty i skill `sprawdz-przedmioty`, potem mikrofon w Chrome: cichy i głośny głos przy `up`.

## Kolejność prac

1. Silnik: dwie postacie i efekty `leci`, `spada`, `wzlot` (z testami).
2. Tło od użytkownika, wygenerowanie i sprawdzenie przedmiotów.
3. JSON misji z zastępnikami, pozycje na zrzutach.
4. Głosy mp3 (za zgodą).

## Ryzyka

- `mikolaj-sanie` z FLUX może wyjść nieczytelny: wtedy Gemini albo sam Mikołaj bez reniferów.
- Dwie postacie i niebo na 4:3 mogą się ścisnąć: sprawdzamy na zrzutach 1024×768.
