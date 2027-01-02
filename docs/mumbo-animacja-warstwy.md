# Mumbo: warstwy (stan 2026-12-20)

Przepis: `animacja-postaci-przepis.md`. Wyniki see-through: `~/tools/animacje-2d/wyniki/2026-12-20-mumbo-wave/`.

- Kadr wszystkich obrazków: `(800,60,2060,1510)` z `assets-zrodlowe/mumbo/rysunki/mumbo_*.jpg` (`crop.py` w katalogu wyników).
- Policzone: baza, wave, point, think, celebrate, trzyma (PSD + PNG warstw w `mumbo_<poza>/`).
- Na zbliżeniu dobre: łapy (z zaokrąglonym barkiem) i tułów z futrem pod łapami w baza, wave, point, think, trzyma.
- **Brak w celebrate:** warstwa łap (`handwear`) jest pusta, tułów to sam fartuch. Łapy wyciąć z oryginału (różnica względem bazy), tułów wziąć z bazy. Nie sprawdzone w praktyce.
- Głowę, chustkę i wszystko widoczne brać z oryginału.
- Decyzja użytkownika (2026-12-20): Mumbo pokazuje łapą tylko jedną najważniejszą rzecz w bajce (`point` wskazuje w prawo obrazka). Którą rzecz w której bajce: jeszcze nie spisane.
- Złożone: `scripts/see-through/kukielka_mumbo.py` → `public/postacie/mumbo-kukielka/` (usta: `usta.py mumbo KATALOG`; wspólne funkcje w `wspolne.py`). Pip po zmianie wychodzi identyczny co do bajtu.
- Wzrost Mumbo = Pip w kadrze kukiełki (414 px: kokarda chustki → podeszwy u Mumbo, czubki uszu → podeszwy u Pipa). Życzenie użytkownika.
- **Przy włączaniu do gry** zrównać też `postacWys` w scenach (dziś Mumbo 62, Pip 64) i `wys` w `Ekrany.tsx` (60 i 64).
- 2026-12-20: użytkownik przyjął stopklatki (A). `usta.json` i próbny film gotowe (`nagraj.py mumbo KATALOG`, `C:\Blender\mumbo_mowi.mp4`), użytkownik przyjął („pasuje”). Następny krok: włączenie do gry (komponent, `ruchy.ts`, rozmiar w scenach). Po zmianie głosu policzyć od nowa.
- **W grze** (lokalnie, niezacommitowane): `PipKukielka` bierze postać; stare klipy wideo usunięte 2027-01-02. Rozmiar w scenach zrównany (64). Wskazuje tylko wiewiórkę w bajce 2.
- Bajka 2 (`bajka-podworko`): nowe głosy „Mumbo (miś)” `at5nw5fs6S0OTilmNohk`, `eleven_v4`, 2026-12-20; stare w `archiwum/mumbo-glosy-przed-2026-12-20/`. Frazy (Brawo, Super…) są wspólne z bajkami 3 i 4.
- Nie sprawdzone w przeglądarce (lokalna gra wymaga logowania); test e2e zaktualizowany, nieuruchomiony.
- 2026-12-28: bajki 3 (sanie) i 4 (kuchnia): dograne 34 brakujące kwestie Mumbo tym samym głosem (słowa angielskie wycięte ze zdania „Say it: …”), `usta.json` uzupełniony. Czasy słów (`slowa.json`) i ruchy (`ruchy.json`) dla nowych kwestii policzone tego samego dnia; stare wpisy dla niezmienionych nagrań zostawione bez zmian (scalanie po kluczach, bo pełne przeliczenie zmienia przyjęte gesty, np. `mumbo/pl-och-psotna-wiewiorka-bawila-sie-naszymi-bombkami-i-porozrzuc…` traci wskazanie). `cookie.mp3` i `pl-brawo-to-jest-pierniczek.mp3` też nagrane nowym głosem; w `public/glosy/mumbo/` nie ma już starego.
- 2026-12-28: testy (184) i e2e (12) przeszły, bajki 3 i 4 przejrzane w grze na klatkach (lokalnie z pustymi `GRA_*`). Nie sprawdzone: odsłuch, płynność przejść klatka po klatce (klatki co ok. 150 ms), ocena użytkownika, iPad. Widać: łapa przy myśleniu pojawia się i znika skokiem (tak działa kod gry).
- Znane wady w ruchu (ok. 0,25 s przejścia): postrzępiony bark, gdy łapy idą w górę (`cieszy`), i dwie ciemne kreski przy barku na początku wskazania.
- Koszt głosów bajki 2: ok. 310 kredytów. Próbki do odsłuchu: `assets-zrodlowe/mumbo/glosy/`. Czasy angielskich słów w `slowa.json` są umowne (0–600 ms).
- 2026-12-20, „cieszy” sprawdzone klatka po klatce (kod gry → `radosc.ts` w scratchpadzie, 40 klatek): łapa w `celebrate` przycięta do ramienia od stawu, okrągły zapas barku 52 px. Zostaje: w pierwszej klatce unoszenia i ostatniej opuszczania łapy zmieniają kształt skokiem (opuszczona pięść → otwarta dłoń), ok. 16 ms.
- **Rozwiązane 2026-12-21:** dziury w pachach znikły po przejściu na osobne rysunki łap co ok. 15–40° (zestawy `lapa`, `prawa`, `lapaS`, `prawaS` w `rig.json`; kąty mierzone z masek łap względem łapy zwisającej). Łapa obraca się tylko między sąsiednimi rysunkami. Przy składaniu `scripts/see-through/kukielka_mumbo.py`.
- Kadr dla nowych póz to pełny kwadrat `(705,60,2155,1510)`: łapy w bok (`wave_90` sięga x=703) wychodziły poza dawny `(800,60,2060,1510)`; trzy pozy policzone drugi raz.
- Znane drobiazgi: maleńki jasny klin przy pasku w `celebrate_80`, krótki pasek boku przy fartuchu w machaniu.
- Decyzja 2026-12-20: wariant A: osiem póz pośrednich z Flow (wave 30/60/90, point 30/60, celebrate 40/80/120), polecenia w `assets-zrodlowe/mumbo/prompty/mumbo_prompty_posrednie.txt`. Po dostarczeniu: ten sam kadr (800,60,2060,1510), see-through, rig z osobnymi rysunkami łapy i bokiem tułowia na każdą pozę.
- Kąty łap i stawy barków sprawdzone tylko na klatkach z kodu gry, nie w przeglądarce.
- Wady na zbliżeniu: cienkie ciemne kreski przy bokach w `cieszy`, miękki brzeg futra pod łapami, lekkie ślady na pysku przy ustach E i F.
- Składanie Mumbo to osobny skrypt, bo logika jest inna (fartuch, łapy z różnicy obrazków, brak ogona i zegarka). Skrypty importują `wspolne.py`, więc nie uruchamiać ich z `python -I`.
- Stopklatki i arkusz ust czekają na akceptację: `assets-zrodlowe/mumbo/rysunki/mumbo_stopklatki.jpg`, `mumbo_usta_arkusz.jpg`.
- Jeszcze nie zrobione: `usta.json` i próbny film (`nagraj.py` jest pod Pipa), `PipKukielka.tsx`/`Postac.tsx`, kąty łap w `ruchy.ts` (nowy wariant `trzyma`), łyżka.

## Gesty z OpenToonz (2026-12-22, pozy zaakceptowane)

Machanie, radość i wskazywanie to arkusze klatek (`machanie`, `radosc`, `wskazywanie` w `rig.json`), jak u Pipa. Kodu gry nie zmieniano.

Przebudowa (z katalogu repo): `~/tools/animacje-2d/see-through/.venv/bin/python scripts/see-through/mumbo_gesty.py`

1. `mumbo_toonz.py [wsk]`: tekstura = obie łapy (`lapaS-c80`, `prawaS-c80`, w wariancie `wsk` prawa to `reka-prawa-wskazuje`), bark dorobiony z przekroju ramienia. **Siatkę i punkty szkieletu (9) generuje skrypt**, bez klikania w OpenToonz (kopia sceny rąk Pipa z podmienionymi ścieżkami i punktami). Siatka musi być jednym kawałkiem, inaczej OpenToonz nic nie zgina.
2. Kąty kości są w `mumbo_gesty.py`; render przez `~/tools/opentoonz/ot.py` (24 → 12 klatek/s).
3. Klatka arkusza = same łapy. Trzy pierwsze to istniejące rysunki (opuszczona, w połowie), dalej siatka. Łapa, która się nie rusza, zostaje oryginalnym rysunkiem.
4. `mumbo_boki.py`: warstwy były robione pod opuszczone łapy, więc powstają `tulow-czysty.png` (bez poszarpanych boków), `bok.png` (gładki bok pod łapami) i `nogi-czyste.png` (bez pazurków). Oryginały zostają. Wywołuje to też `kukielka_mumbo.py`.

Kopia kukiełki sprzed zmiany: `archiwum/mumbo-kukielka-przed-toonz-2026-12-22/` (poza repo).
