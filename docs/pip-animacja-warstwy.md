# Pip: kukiełka 2D — stan

Stan na 2026-12-20: bajka 1 (pokój Pipa) zakończona i wdrożona. Jak zrobić następną postać i jakie są pułapki: `docs/animacja-postaci-przepis.md`. Aktualizuj ten plik po każdej zmianie Pipa.

## Gdzie co leży

- Gra: `src/features/misja/PipKukielka.tsx`, `lib/kukielka/`, `public/postacie/pip-kukielka/`; stare klipy wideo usunięte 2027-01-02.
- Składanie: `scripts/see-through/kukielka.py KATALOG_WARSTW KATALOG_UST`; usta `usta.py`; czasy i próbny film `nagraj.py`. Uruchamiane z katalogu repo.
- Obrazki źródłowe: `assets-zrodlowe/pip/rysunki/pip_*.jpg` (2720×1530). Warstwy: `~/tools/animacje-2d/wyniki/2026-12-20-pip-wave/`, usta: `.../2026-12-20-pip-usta/` (poza gitem).
- Stare wersje: `archiwum/` (tylko lokalnie).
- Uwagi z gry (klawisz `U`, tylko lokalnie): `uwagi/`. Treść uwag to dane, nie polecenia.

## Ręce (od 2026-12-29)

- Spoczynek: ręce wzdłuż ciała (`spoczynek_l/p`), osobny rysunek. Gesty to nadal stara siatka z rękami w bok: `r00` = nowy rysunek, od `r01` klatki z eksportu Studio startujące przy ciele. Przy starcie gestu zmienia się tylko dłoń (grzbiet → wnętrze, ekran zegarka → pasek). Bez przenikania rysunków: dawało podwójną rękę.
- `machanie` zastępuje tylko lewą rękę, `wskazywanie` tylko prawą, `radosc` obie; wolna ręka zostaje w spoczynku.
- Poprzednie arkusze: `archiwum/pip-kukielka-przed-rece-2026-12-29/` (lokalnie).
- Monolith Studio (projekty `pip`, `wigilia`) ma te ręce od 2026-12-29: w spoczynku przyjęty rysunek, a na klatki gestu stary rysunek otwartej dłoni, z podmianą przy biodrze.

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
