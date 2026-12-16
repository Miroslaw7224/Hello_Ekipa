---
name: sprawdz-przedmioty
description: 'Use after generating or fixing item graphics in public/przedmioty (npm run flux, npm run grafiki) or when asked to "sprawdź przedmioty", "obejrzyj obrazki", "czy są dziurki / białe ślady / cienie". Makes contact sheets on magenta and dark backgrounds and checks them visually for cut-out defects. Meant to run in a cheap model (haiku). Not for judging art style or for characters and backgrounds.'
---

# Sprawdzanie przedmiotów wzrokowo

Po wycięciu tła wady widać dopiero na kolorowym tle. Na białym lub szarym znikają. Dlatego robimy arkusze na **magencie** (przezroczystość robi się różowa) i na ciemnym tle.

## Kroki
1. Zrób arkusze (po 6 przedmiotów, można podać nazwy po przecinku):
   `node scripts/podglad-przedmiotow.mjs <katalog-tymczasowy> [nazwa,nazwa]`
   Skrypt wypisze, co jest w którym arkuszu. Katalog daj w scratchpadzie, nie w `public/`.
2. Dla każdego arkusza obejrzyj trzy pliki (arkusz „gora” jest celowo ucięty do górnych 35%, więc ucięcie to nie wada): `arkusz-N-magenta.png`, `arkusz-N-ciemny.png`, `arkusz-N-gora.png` (górne 35%: pętle, kokardy, zawieszki).
3. Wypisz wady według listy niżej. Jedna linia na wadę: `nazwa: wada`. Gdy wad nie ma: `nazwa: ok`.
4. Nie poprawiaj sam. Raport wraca do agenta głównego, który zdecyduje.

## Lista wad (z prawdziwych poprawek 2026-12-16)
- **Białe dziurki**: biel w zamkniętych oczkach (pętla zawieszki, środek kokardy). Na magencie powinno być różowo. Poprawka: ramka w `scripts/ramki-dziurek.json`.
- **Cień lub plama pod spodem**: szara lub jasna elipsa pod przedmiotem (osobny kawałek). Poprawka: wyższy próg w `czysc()` w `scripts/flux.mjs`.
- **Białe lub jasne obwódki** wokół krawędzi na magencie.
- **Ślady tła w środku**: np. białe plamki w liściach, których nie ma w oryginale.
- **Gałązki, liście lub inne przedmioty** doklejone z tła (bombki bez słowa „glass ball” w opisie je łapały).
- **Uszkodzony kształt**: oderwana nakrętka, urwana część, dwa przedmioty zlane w jeden (dzwonek z dzwonkiem).
- **Przycięcie**: obrazek ucięty przy krawędzi.
- **Biała plama lub pole pod przedmiotem**: jasny prostokąt albo plama na ziemi (food truck). Poprawka: opis „floating, no ground, no shadow” i próg w `czysc()`.
- **Przedmiot nie wygląda jak to, co nazwa mówi**: dzwonek jak kopuła bez kulki w środku, ostrokrzew z okrągłymi liśćmi jak laur. Oceń kształt przy jednej nazwie, nie tylko wycięcie.
- **Zły kolor wobec nazwy**: śnieżynka ma być śnieżno-biała, bez niebieskiej wypełnionej bryły i brązowej obwódki. Oglądaj białe przedmioty na ciemnoniebieskim tle, bo na różowym i jasnym giną.
- **Ozdoba nieładna**: grube białe kropki na bombce, pochylony lub krzywy kształt, nakrętka w złym miejscu. Różne bombki mają mieć różne kształty (kula, serce, gwiazda, romb).
- **Niepewność = wada**: gdy nie jesteś pewien, zapisz `nazwa: wada?` z opisem, a nie `ok`. Haiku raz uznał dziurki w kokardzie za część rysunku.

Białe kropki, paski, szron i połyski, które należą do wzoru, to nie wada. Biel wewnątrz bombki, prezentu albo pierniczka bywa zamierzona: oceń, czy pasuje do rysunku.

## W scenie (zrzuty z gry)
Pojedynczy przedmiot na arkuszu może być czysty, a w scenie i tak źle wyglądać. Zrób zrzuty (serwer `npm run dev` musi działać na porcie 3200; dla podwórka dodaj `--podworko` do startu):
`npm run zrzuty -- <katalog-tymczasowy>`
Powstają: `00-start`, po jednym zrzucie przy wejściu do każdej sceny, `...-w-trakcie` i `koniec` (z naklejką). Wymiar 1024x768 jak iPad mini w poziomie. Obejrzyj je i zgłoś:
- przedmiot za duży lub za mały względem postaci i tła, albo wystający poza kadr;
- przedmioty, które się nakładają lub zasłaniają postać;
- jasną obwódkę lub plamę widoczną na tle sceny (na zrzucie widać ją inaczej niż na magencie);
- postać ucięta, w złym miejscu albo bez wideo (nieruchomy obrazek tam, gdzie powinno grać wideo);
- naklejka lub licznik zasłaniają ważną część sceny.
Kwadratowe ramki lub „tofu” w miejscu iskier (✨) i ikon emoji to brak czcionki emoji w headless Chromium, nie wada gry. Duży przedmiot po zamianie grafiki zwykle znaczy inne proporcje obrazka, więc popraw `szer` w odpowiednim pliku `content/missions/bajka-*.json` (szer to szerokość, wysoki wąski przedmiot wychodzi wtedy za duży).
Zrzut to jedna klatka, więc ruchu i animacji nie ocenisz: nie pisz, że animacja jest zła. Skrypt nie ma przeglądarki „na żywo”, haiku ogląda tylko pliki PNG.

## Jak uruchomić tanim modelem
Zleć to subagentowi z `model: "haiku"` (Agent). W prompcie podaj: ścieżkę tego pliku, listę nazw i że raport ma mieć format `nazwa: wada` albo `nazwa: ok`. Wynik i tak zerknij sam w jednym arkuszu magenta, bo mały model potrafi przeoczyć cienkie obwódki, białe plamy pod przedmiotem i zły kształt (to wszystko przeoczył w pierwszym teście).
