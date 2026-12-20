# Pip: warstwy z see-through i kukiełka 2D

Stan na 2026-12-20. Ten plik zbiera, co robimy z animacją Pipa, jak i dlaczego, żeby kolejna sesja (inny model, inny agent) nie szukała wszystkiego od nowa. Aktualizuj go po każdym kroku.

## Cel

Pip ma wyglądać zawsze tak samo, nie znikać i nie przeskakiwać, ruszać się płynnie i zgodnie z mową (usta zgrane z nagraniem). 3D odpuszczone.

## Przeczytaj najpierw

- Skill procesu: `animacje-2d` (`~/projects/Brain_7224/NEXUS/Vault/Arsenal/Skills/animacje-2d/SKILL.md`). Wczytaj go przed każdą pracą nad Pipem.
- Lista problemów z poprzednich prób (GIF-y, klipy Flow, Blender, Meshy, kukiełka): `~/projects/Brain_7224/NEXUS/Vault/Knowledge/animacje-2d.md`.
- Narzędzia lokalne i ich pułapki: `~/tools/animacje-2d/README.md`.
- Spec i plan kukiełki (etap 1, próba): `docs/superpowers/specs/2026-12-20-pip-kukielka-2d-design.md`, `docs/superpowers/plans/2026-12-20-pip-kukielka-etap1-proba.md`.

## Decyzje użytkownika (2026-12-20)

- Kukiełka z pierwszej próby (`?kukielka=1`): „jest słabo” (łapa w połowie ruchu prosta, ucięty bark, usta tylko otwórz/zamknij).
- Wybrana droga: porządne warstwy z **see-through** (darmowe, lokalne), a nie dorysowywanie w Google Flow.
- Pozy łapy z innych obrazków Pipa z tej samej serii Flow (nie z Flow od nowa).
- Trzy stopklatki (łapa w dół, w połowie, w górze) zaakceptowane: „to ten sam Pip”. Poprawione: biała obwódka głowy i kreska na biodrach.
- Liczba kroków see-through zostaje 30 (bez skracania). Liczymy na swojej karcie, bez chmury.
- Następny krok (czeka na „wstawiaj do gry”): warstwy do kukiełki w grze, krótki ruch stanie → machanie → wskazanie.

## Materiał źródłowy

- Oryginały z Flow: `C:\Blender\pip_*.jpg` (w WSL `/mnt/c/Blender/`), 2720×1530, białe tło. Wszystkie z tej samej serii: postać w tym samym miejscu kadru, więc warstwy z różnych obrazków pasują do siebie co do piksela.
- Użyte: `pip_wave.jpg` (łapa w górze), `pip_mrugniecie.jpg` (obie łapy w dół, baza ciała), `pip_point.jpg` (łapa poziomo, wskazanie).
- Do zrobienia tak samo: `pip_think_lapa.jpg` (łapa przy policzku), `pip_celebrate.jpg` (obie łapy w górze).
- Stare warstwy `pip2_*`, stara kukiełka i `zloz-kukielke.mjs`: przeniesione do `archiwum/pip-kukielka-stare/` (nie używać: ucięte łapy, dziury).

## Jak to robimy (krok po kroku)

Skrypty pomocnicze: `scripts/see-through/` (Python, uruchamiane Pythonem z venv see-through, bo tam jest PIL).

```bash
ST=~/tools/animacje-2d/see-through
OUT=~/tools/animacje-2d/wyniki/2026-12-20-pip-wave   # albo nowy folder
# 1. Wycięcie postaci z kadru 2720x1530 (ten sam prostokąt 760,40,2080,1500 dla każdego obrazka = te same współrzędne warstw)
$ST/.venv/bin/python -I scripts/see-through/crop.py /mnt/c/Blender/pip_think_lapa.jpg /tmp/pip_think_lapa.png
# 2. Podział na warstwy (ok. 14-23 min na obrazek, szczyt 5,3 GB pamięci karty)
cd $ST && .venv/bin/python inference/scripts/inference_psd_quantized.py \
  --srcp /tmp/pip_think_lapa.png --save_dir $OUT --save_to_psd --resolution 1024 --no_group_offload
# 3. Arkusz warstw do obejrzenia / zbliżenie
$ST/.venv/bin/python -I scripts/see-through/sheet.py $OUT/pip_think_lapa arkusz.jpg handwear topwear tail legwear footwear head
$ST/.venv/bin/python -I scripts/see-through/zoom.py $OUT/pip_think_lapa/handwear.png zblizenie.jpg 180,250,880,760
# 4. Stopklatki póz na wspólnym ciele
$ST/.venv/bin/python -I scripts/see-through/pozy.py $OUT stopklatki.jpg
```

Wynik see-through: folder `<nazwa>/` z warstwami PNG 1024×1024 (`handwear`, `topwear`, `tail`, `legwear`, `footwear`, `head`, `face`, `ears`, oczy, usta…), `reconstruction.png` (złożenie), plus `<nazwa>.psd`.

## Jak składamy Pipa (`pozy.py`)

Kolejność od tyłu: ogon → nogi → buty → **łapa ruchoma** → tułów z kamizelką (`topwear`) → druga łapa → głowa.

- **Ciało** (ogon, nogi, buty, tułów, prawa łapa) zawsze z `pip_mrugniecie`. Tylko łapa ruchoma (lewa strona obrazka, `x < 500`) z obrazka danej pozy.
- **Łapa ruchoma pod kamizelką**: jej bark chowa się pod `topwear`, więc obrót o ±12° i nawet 30° nie robi szpary (test: `bark2.py`).
- **Głowa z oryginału** (`src_img.png` z `pip_wave`), nie z warstw głowy see-through. Maska = suma warstw głowy see-through z wypełnionymi dziurami, ucięta 30 px poniżej górnej krawędzi kamizelki, zwężona o 2 px, a półprzezroczyste jasne piksele brzegu wygaszone (inaczej biała obwódka).
- **Dół tułowia zmiękczony** (od y=705 w dół alfa zwężona i rozmyta), inaczej dolny kontur tułowia rysuje kreskę na biodrach.

## Co wyszło (oceny)

- Dobre: łapy na osobnych warstwach z zaokrąglonym barkiem, tułów pod kamizelką dorysowany, ogon, nogi i buty całe; trzy pozy pasują do siebie.
- Złe: **głowy z see-through** (pysk beżowy zamiast rudego, dziura w czole, brak uśmiechu) — nie używać. Rozdzielczość 1024 px: trochę miększe niż oryginał.
- Uwagi: poza „w połowie” ma palec wskazujący, nie otwartą dłoń (dobra do wskazywania, słaba jako środek machania). Łapy „w dół” mają ostry koniec u góry, schowany pod kamizelką; przy większym obrocie może wyjść.

## Pułapki (sprawdzone 2026-12-20)

- Karta RTX 4060 Laptop 8 GB; `nvidia-smi` jest w `/usr/lib/wsl/lib/`. see-through działa **tylko z `--no_group_offload`**: domyślnie pada `CUBLAS_STATUS_ALLOC_FAILED`, a `--cpu_offload` ma błąd „tensors on different devices”.
- Strażnik poleceń (dcg) blokuje `python -c "..."` i pętle `for` w shellu z przekierowaniem; skrypty zapisuj do pliku, a kolejne obrazki puszczaj po kolei osobnymi poleceniami.
- see-through dopełnia obrazek do kwadratu (białe pasy po bokach); wycinaj zawsze tym samym prostokątem, żeby warstwy z różnych obrazków się zgadzały.
- GPU = karta graficzna; CPU byłby wielokrotnie wolniejszy, chmura płatna.

## Gdzie co leży

- Wyniki see-through, stopklatki (`stopklatki2.jpg` = zaakceptowana wersja): `~/tools/animacje-2d/wyniki/2026-12-20-pip-wave/` (poza gitem).
- Kukiełka w grze: `src/features/misja/PipKukielka.tsx`, `lib/kukielka/`, `public/postacie/pip-kukielka/` (składa `scripts/see-through/kukielka.py KATALOG_WARSTW KATALOG_UST`). Domyślnie włączona (decyzja użytkownika: jedna, aktualna wersja), `?kukielka=0` wraca do klipów. Ma na razie stanie, machanie i mówienie. Lokalnie gra wymaga logowania.
- Nakładka uwag (klawisz `U`, tylko DEV): `src/features/misja/NakladkaUwag.tsx`, uwagi w `uwagi/`.
- Usta: Rhubarb (`~/tools/animacje-2d/rhubarb`), czasy słów: `~/tools/animacje-2d/slowa`.

## Usta (2026-12-20, zaakceptowane na filmie i wpięte do kukiełki)

- W grze: `usta.json` (robi `nagraj.py`, uruchom po każdej zmianie mp3; pilnuje test), łatki ust i oczu robi `kukielka.py` z obrazków `usta.py`.
- Szyja i kamizelka są brane z oryginału: see-through dorysowywał ciemny tył kołnierza i różową łatę zamiast szyi.

- `scripts/see-through/usta.py KATALOG` przekleja same usta z oryginałów Flow na jedną głowę (`pip_wave`); nos zostaje z bazy. Darmowe, bez see-through.
- X i A = zamknięte (ten sam obrazek), B = ściśnięte `pip_usta_otwarte`, C = `pip_usta_otwarte`, D = `pip_radosc`, E = `pip_zdziwienie`, F = pomniejszone „o”.
- Arkusz i próbny film z trzema nagraniami: `~/tools/animacje-2d/wyniki/2026-12-20-pip-usta/` (`arkusz.jpg`, `pip-mowi.mp4`), kopie w `C:\Blender\`. Kształty krótsze niż 70 ms scalone (`scripts/see-through/nagraj.py`; gra ma scalać tak samo).
## Pozy think i celebrate (w liczeniu)

- `pozy.py` ich jeszcze nie obsłuży: celebrate ma obie łapy w górze (prawa też z obrazka pozy), a w think łapa przy policzku musi być **nad** głową.

## Głosy (2026-12-20, zaakceptowane przez użytkownika)

- Wszystkie kwestie Pipa: ElevenLabs, głos „Pip (lis)” (`sAn2sEDXkZo3whDZbUb6`), model `eleven_v4`. Pojedyncze angielskie słowa nagrane w zdaniu „Let's say it together: …” i wycięte. Nie dogrywaj Pipa przez `generuj-mp3.ts` (inny głos).
- Po zmianie mp3: `scripts/see-through/nagraj.py`. Poprzednie nagrania: `archiwum/pip-glosy-przed-2026-12-20/`.

## Pozy w grze (2026-12-20)

- Stanie, mówienie, machanie, wskazanie (`point`), myślenie (`think`), radość (`celebrate`). Myślenie i radość zaakceptowane na stopklatkach.
- Wskazanie: w prawo i tylko przy kwestiach z „choinka” w nazwie nagrania (lustro łapy + zegarek).
- Rysunek „w połowie” (`lapa-pol`, palec w lewo) usunięty: migał przy machaniu. Każdy ruch podaje domyślne rysunki (`DOMYSLNE` w `ruchy.ts`), inaczej przy przejściu były dwie prawe łapy.
- Łapa wskazująca wysuwa się i chowa płynnie (250 ms, `lapaWskazujaca` w `ruchy.ts`); myślenie i radość nadal podmieniają prawą łapę od razu.
- Radość: obie łapy z rysunku `pip_celebrate` obracają się od dołu (`lapyRadosci`), płynnie w obie strony.
- Zegarek na łapie wskazującej: sam rysowany pasek (tarcza po niewidocznej stronie, decyzja użytkownika) (`kukielka.py`).
- Miny `happy` i `surprised`: łatki `oczy-radosc` i `oczy-zdziwienie` (czekają na ocenę).
- Brakuje: `listen` (brak rysunku); rzadkie `oops`, `bored`, `eat` też nie mają rysunków.

## Następne kroki

1. Po „wstawiaj do gry”: warstwy z `pozy.py` do `assets-zrodlowe/pip/` i do kukiełki; ruch stanie → machanie → wskazanie, pokazany użytkownikowi na zbliżeniach.
2. W tle see-through na `pip_think_lapa.jpg` i `pip_celebrate.jpg` (30 kroków).
3. Usta: arkusz kształtów A–F i X do akceptacji przed użyciem (skill `animacje-2d` § 7).
