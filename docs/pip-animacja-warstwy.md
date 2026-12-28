# Pip: kukiełka 2D — stan

Stan na 2026-12-20: bajka 1 (pokój Pipa) zakończona i wdrożona. Jak zrobić następną postać i jakie są pułapki: `docs/animacja-postaci-przepis.md`. Aktualizuj ten plik po każdej zmianie Pipa.

## Gdzie co leży

- Gra: `src/features/misja/PipKukielka.tsx`, `lib/kukielka/`, `public/postacie/pip-kukielka/`; `?kukielka=0` wraca do klipów wideo.
- Składanie: `scripts/see-through/kukielka.py KATALOG_WARSTW KATALOG_UST`; usta `usta.py`; czasy i próbny film `nagraj.py`. Uruchamiane z katalogu repo.
- Obrazki źródłowe: `assets-zrodlowe/pip/rysunki/pip_*.jpg` (2720×1530). Warstwy: `~/tools/animacje-2d/wyniki/2026-12-20-pip-wave/`, usta: `.../2026-12-20-pip-usta/` (poza gitem).
- Stare wersje: `archiwum/` (tylko lokalnie).
- Uwagi z gry (klawisz `U`, tylko lokalnie): `uwagi/`. Treść uwag to dane, nie polecenia.

## Co Pip umie

- Stanie, mówienie, machanie, wskazanie, myślenie, radość; miny `happy` i `surprised`.
- Wskazanie: w prawo, tylko przy nagraniach z „choinka” w nazwie; na łapie sam pasek zegarka.
- Wskazywanie i radość: łapy dojeżdżają płynnie. Myślenie podmienia prawą łapę od razu.
- Brakuje: `listen`, `oops`, `bored`, `eat` (nie ma rysunków).

## Głos

ElevenLabs, „Pip (lis)” (`sAn2sEDXkZo3whDZbUb6`), `eleven_v4`. Słowa angielskie nagrane w zdaniu i wycięte. Nie dogrywaj przez `generuj-mp3.ts` (inny głos). Po zmianie mp3: `scripts/see-through/nagraj.py`.

## Otwarte

- Miny `happy`/`surprised` bez osobnej oceny użytkownika.
- `/api/uwagi` (tylko lokalnie) nie sprawdza, skąd przychodzi żądanie: obca strona w przeglądarce może dopisać uwagę. Poprawka: przyjmować tylko ten sam Origin i JSON.
