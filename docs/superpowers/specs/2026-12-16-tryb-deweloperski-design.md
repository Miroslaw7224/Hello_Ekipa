# Tryb deweloperski (przewijanie scen bez odpowiadania dziecka)

Data: 2026-12-16 · Status: plan do zatwierdzenia (nic jeszcze nie zrobione)

## Po co

Test bajki do końca trwa kilka minut, bo trzeba dotykać celów i mówić słowa do mikrofonu. Przy sprawdzaniu wyglądu, kwestii i efektów to strata czasu. Tryb deweloperski ma pozwolić **przeskoczyć do dowolnej sceny lub kroku** i **obejrzeć bajkę bez odpowiadania**, a postacie mówią normalnie (prawdziwe głosy, normalne tempo).

To nie jest `?szybko=1`: tamten tryb skraca też głosy i pauzy (pod testy automatyczne). Tryb deweloperski ma głosy w normalnym tempie.

## Zachowanie

1. **Włączenie:** `?dev=1` w adresie (np. `/?dev=1`). Bez parametru gra wygląda i działa jak dotąd; dziecko nie widzi niczego nowego.
2. **Panel deweloperski** (mały, w rogu, półprzezroczysty, nad sceną, nie zasłania celów):
   - lista kroków bajki (numer, typ, słowo lub początek kwestii) z podświetleniem bieżącego;
   - przyciski ⏮ poprzedni krok, ⏭ następny krok, ⏩ do końca bajki;
   - przełącznik **„pomijaj odpowiedzi dziecka”** (domyślnie włączony w trybie dev).
3. **Pomijanie odpowiedzi dziecka (przy włączonym przełączniku):**
   - polecenie postaci jest wypowiedziane normalnie (głos mp3 albo głos przeglądarki);
   - dotyk celu jest zaliczany **automatycznie** (bez czekania);
   - okno słuchania jest pomijane: bez mikrofonu, bez 👂, od razu nagroda;
   - pochwała, słowo do nauki i **efekt na ekranie** (piec, lot sań, spadanie prezentów, iskry) działają normalnie, bo właśnie je chcemy oglądać.
4. **Skok do kroku:** wybór kroku z listy przerywa bieżący bieg i startuje bajkę od tego kroku ze stanem sceny „jakby poprzednie już się odbyły” (silnik ma to gotowe: `stanOdKroku` i `uruchomMisje(m, io, od)`).
5. **Skok do sceny:** klik w nazwę sceny skacze do jej pierwszego kroku (`pierwszyKrokSceny`).

## Zmiany w kodzie (szkic, najmniejsze możliwe)

- `app/page.tsx`: odczyt `?dev=1`, przekazanie `dev` do `MisjaApp`.
- `runner.ts`: opcja `pomijajDziecko` w `Io` (lub w `uruchomMisje`): w `znajdzCel` zwraca od razu cel kroku, w `petlaMowy` od razu woła `nagroda(…, uslyszano: true)`. Reszta bez zmian.
- `MisjaApp.tsx`: panel dev, przerywanie i wznawianie bajki od kroku (flaga `przerwano` jest już w `Io`; potrzebny licznik „generacji” biegu, żeby stary bieg nie dokończył się po skoku).
- Nowy mały komponent `PanelDev.tsx` w `src/features/misja/`.

## Testy

- Jednostkowe: `uruchomMisje` z `pomijajDziecko` przechodzi bajkę bez dotyków i bez okna słuchania, a efekty (np. `wzlot`, `piec`) i pochwały nadal się wykonują; start od kroku N daje ten sam stan co po przejściu kroków 0…N−1.
- E2E: `?dev=1`, skok do ostatniego kroku Sań, naklejka widoczna, bez klikania przedmiotów.

## Bezpieczeństwo i wdrożenie

- Panel działa tylko z `?dev=1`. Na Vercelu (gdy będzie wdrożenie) trzeba zdecydować, czy tryb zostaje: tani wariant to zostawić (parametr jest nieznany dziecku), ostrożny to wyłączyć w produkcji zmienną środowiskową. **Decyzja do podjęcia przed wdrożeniem.**
- Nic z głosu dziecka nie jest zapisywane (RODO): tryb dev tylko pomija mikrofon.

## Otwarte pytania do użytkownika

1. Czy panel ma być także na iPadzie (dotykowy, duże przyciski), czy tylko w Chrome na komputerze? Rekomendacja: ten sam panel, mały i do ukrycia kliknięciem.
2. Czy w trybie dev wystarczy skok do **kroku**, czy też chcesz zmieniać **bajkę** bez wracania do menu? Rekomendacja: wystarczy krok i scena; bajkę wybiera się z menu jak zwykle.
3. Czy tryb dev ma zostać po wdrożeniu (zob. wyżej)?

## Kolejność prac

1. Test jednostkowy `pomijajDziecko` i opcja w silniku.
2. Skok do kroku (generacja biegu) i panel.
3. Test e2e, zrzut panelu do oceny wyglądu.
