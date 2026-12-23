# Przepis: kukiełka 2D z mową (dla Mumbo i następnych postaci)

Spisane po Pipie (2026-12-20). Stan Pipa: `docs/pip-animacja-warstwy.md`. Przed pracą wczytaj skill `animacje-2d`.

## Krok 0: obrazki od użytkownika (bez nich nie zaczynaj)

Wszystkie z **jednej serii** w Google Flow, z tą samą referencją: ten sam kadr, skala i linia podłogi, białe tło, PNG/JPG w pełnej rozdzielczości, w `C:\Blender\mumbo_*.jpg`. Sprawdź nałożeniem, że głowy pokrywają się co do piksela.

| Obrazek | Po co |
|---|---|
| `baza` — stoi, łapy opuszczone, usta zamknięte, oczy otwarte | ciało i głowa |
| `mrugniecie` — oczy zamknięte | mrugnięcie |
| `usta_otwarte`, `radosc` (szeroko), `zdziwienie` („o”) | usta C, D, E; miny |
| `wave` — łapa w górze, otwarta dłoń | machanie |
| `point` — wskazuje **w stronę, gdzie w scenie stoi cel** | wskazanie (u Pipa było w złą stronę i trzeba było robić lustro) |
| `think` — łapa przy policzku | myślenie |
| `celebrate` — obie łapy w górze | radość |

Nie zamawiaj póz „w połowie ruchu”: ruch robi obrót rysunku od dołu. Przedmioty na łapie (zegarek, bransoletka) opisz w poleceniu: z której strony je widać w każdej pozie.

## Kroki

1. **Spis celów w scenach**: po której stronie stoi każdy przedmiot i co postać ma pokazywać (Pip: tylko choinkę). Zapytaj użytkownika.
2. **Kadr**: jeden prostokąt wycięcia dla wszystkich obrazków (`scripts/see-through/crop.py`).
3. **see-through** na obrazkach z inną łapą (ok. 15–25 min sztuka, po kolei, w tle):
   `cd ~/tools/animacje-2d/see-through && .venv/bin/python inference/scripts/inference_psd_quantized.py --srcp PLIK.png --save_dir KATALOG --save_to_psd --resolution 1024 --no_group_offload`
4. **Składanie** (wzór: `scripts/see-through/kukielka.py`). Kolejność od tyłu: ogon, nogi, łapa ruchoma, druga łapa, tułów, głowa, oczy, usta, łapa przed twarzą.
5. **Z see-through bierz tylko to, co było zasłonięte** (bark pod kamizelką, bok tułowia). Wszystko widoczne (kolory, kreski, szyja, kamizelka, głowa) bierz z oryginału.
6. **Usta i oczy jako łatki** na jednej głowie (piksele różne od bazy, przycięte do obrysu głowy). Arkusz ust A–F i X oraz próbny film (`usta.py`, `nagraj.py`) pokaż do akceptacji.
7. **Stopklatki** wszystkich póz i min pokaż użytkownikowi przed wstawieniem do gry.
8. **Głos**: jedna postać = jeden głos ElevenLabs, wszystkie kwestie od nowa za jednym razem. Pojedyncze słowa nagraj w zdaniu i wytnij po znacznikach słów. Cenę sprawdź przez `estimate_only`. Stare mp3 przenieś do `archiwum/`.
9. **Czasy ust**: `nagraj.py` → `usta.json`; po każdej zmianie mp3 od nowa (pilnuje test).
10. **Sprawdzenie w grze klatka po klatce** (nagranie płótna przez `requestAnimationFrame` w Playwright, arkusz klatek przy zmianach ruchu), potem uwagi użytkownika z nakładki `U`.

## Pułapki (wszystkie, które wyszły przy Pipie)

**Rysunek**
- see-through psuje głowę (inny kolor pyska, dziura w czole, brak uśmiechu), przygasza kolory, rozmywa detale (zegarek), dorysowuje ciemny tył kołnierza i różową „łatę” zamiast szyi.
- Łapa położona na kamizelce zamiast pod nią zasłania znaczek.
- Dolny kontur tułowia rysuje kreskę na biodrach (zmiękczyć alfę); jasne półprzezroczyste piksele dają białą obwódkę.
- Łatka ust większa niż głowa łapie fragmenty kamizelki (drobne niebieskie śmieci pod brodą).
- Łatka obejmująca nos sprawia, że nos drga.
- Lustro łapy przenosi też przedmioty na złą rękę.

**Ruch**
- Rysunek „w połowie” z palcem w lewo migał przy machaniu jako osobna poza.
- Mikser trzyma wariant rysunku poprzedniego ruchu do połowy przejścia: **każdy ruch musi podawać wszystkie warianty** (`DOMYSLNE` w `ruchy.ts`), inaczej są dwie prawe łapy.
- Podmiana rysunku łapy bez ruchu = skok. Łapa ma dojechać obrotem (250 ms) w obie strony (`lapaWskazujaca`, `lapyRadosci`).
- Mrugnięcie jako cała głowa zamyka usta w pół słowa.
- Usta z udawanego rytmu sylab wyglądają jak atak.
- Gest ręką przy każdym przedmiocie, w dodatku w złą stronę, przeszkadza: pokazywać tylko wybrane cele.

**Sposób pracy**
- Nie włączaj w grze niedokończonej wersji „na próbę”: użytkownik widzi ją jako cofnięcie.
- Jedna wersja: pracujemy na aktualnej grze, stare pliki od razu do `archiwum/` (ignorowane przez git; repo jest publiczne).
- Ocena na zbliżeniu i w ruchu, nie na małych klatkach. Najpierw sprawdź sam, potem proś użytkownika.
- Po zmianie obrazków: `Ctrl+F5`.

**Narzędzia i maszyna**
- Karta 8 GB: tylko `--no_group_offload`; nie uruchamiaj `slowa` (whisper na karcie), gdy liczy see-through.
- Brak systemowego `ffmpeg`: użyj `imageio_ffmpeg` z `~/tools/animacje-2d/venv`.
- Strażnik poleceń blokuje `mv` z gwiazdką na ścieżkach domowych: przenoś pliki pojedynczo, ścieżkami od `~/`.
- Lokalna gra wymaga logowania (dane podaje użytkownik; nie zapisuj ich w plikach).

## Co w kodzie jest jeszcze tylko pod Pipa

Stan 2026-12-20: `usta.py` ma ustawienia per postać, wspólne funkcje są w `wspolne.py`, Mumbo składa `kukielka_mumbo.py`. Pod Pipa zostały `nagraj.py`, komponent i `ruchy.ts`. Lista sprzed Mumbo:

- `kukielka.py`: nazwy `pip_*`, prostokąt wycięcia, ramki oczu i ust, wielokąt szyi, stawy barków, nadgarstek i pasek zegarka, ścieżka wyjścia.
- `usta.py`, `nagraj.py`: te same ramki i tylko `public/glosy/pip`.
- `PipKukielka.tsx` i `Postac.tsx`: katalog `pip-kukielka`, włączanie tylko dla `pip`.
- `ruchy.ts`: kąty łap i reguła „wskazuj tylko choinkę”.

Najmniejsza droga: ustawienia postaci (ramki, stawy, nazwy) w jednym pliku na postać, a skrypty i komponent czytają go po nazwie. Nie kopiuj skryptów dla Mumbo.

## Gesty łap z OpenToonz (sprawdzone na Pipie i Mumbo)

Dla następnej postaci zacznij od `scripts/see-through/mumbo_gesty.py` (opis: `mumbo-animacja-warstwy.md`, „Gesty z OpenToonz”). Potrzebne: rysunek obu łap rozłożonych na boki, czyste rysunki łap w spoczynku i tułów, który dobrze wygląda bez łap. Pozy pokaż jako stopklatki i w dużym powiększeniu (pachy, szelki, biodra) zanim trafią do gry.

## Mumbo: co już jest

Są tylko klipy `assets-zrodlowe/mumbo/*.mp4` i nagrania `public/glosy/mumbo/`. Obrazków źródłowych w `C:\Blender` nie ma, więc krok 0 jest pierwszy. Klipów wideo nie tnij na części (słaba jakość).
