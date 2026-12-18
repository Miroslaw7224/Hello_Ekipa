# Plan: wdrożenie na Vercel i instalacja na iPadzie z loginem i hasłem

Data: 2026-12-18 · Status: plan do zatwierdzenia (nic jeszcze nie zrobiono; wdrożenie i test na iPadzie tylko za osobną zgodą, zob. `CLAUDE.md`) · Termin: gra na iPadzie przed 24.12.2026.

## Cel i miara sukcesu

Syn uruchamia grę z ikony na ekranie głównym iPada mini 5, a obcy nie wejdzie na adres bez loginu i hasła. Sprawdzenie (sędzia):

1. `curl -I https://<adres>/` bez ciasteczka zwraca przekierowanie na `/logowanie` (nie treść gry); `/api/missions/bajka-pokoj` bez logowania zwraca 401.
2. Po zalogowaniu na iPadzie bajka 1 przechodzi od początku do naklejki: dźwięk gra, mikrofon pyta o zgodę raz, postać się rusza.
3. Po dodaniu do ekranu głównego i uruchomieniu z ikony gra działa bez paska Safari i nie prosi o logowanie przez co najmniej tydzień.

## Ustalone fakty (z kodu i dokumentów)

- Vercel Hobby jest darmowy dla użytku osobistego i niekomercyjnego; prywatne repo na koncie osobistym (`Miroslaw7224/Hello_Ekipa`) wdraża się bez Pro. Repo organizacji wymagałoby Pro. Zweryfikuj w panelu Vercel przy pierwszym imporcie.
- Mikrofon w Safari wymaga HTTPS, Vercel je daje (spec prototypu: test na iPadzie idzie przez wdrożenie).
- `public/` waży ok. 47 MB (wideo postaci ~1 MB na klip, mp3, grafiki); to mieści się w limitach Hobby.
- Misje czytane są z plików (`content/missions/*.json`) przez `fs` w `contexts/bc_missions/repositories.ts`; na Vercelu pliki spoza `public/` trzeba jawnie dołączyć do funkcji (zob. krok 2).
- Zapis z Redakcji (`PUT /api/missions/<id>/edycja` i zapis pozycji) jest na produkcji celowo zablokowany (403). Edycja bajek zostaje lokalna: po zmianie bajki w Redakcji idzie commit i push, a Vercel sam wdraża.
- Hasło na całym wdrożeniu (Vercel Password Protection) nie jest w darmowym planie, a „Vercel Authentication” wymaga konta Vercel na iPadzie. Dlatego logowanie robimy sami (to mój wybór, krok 1).

## Decyzje do podjęcia przez Ciebie

| # | Decyzja | Moja rekomendacja |
| --- | --- | --- |
| 1 | Jedno wspólne konto (login i hasło z ustawień Vercel) czy kilka kont w bazie | **Jedno konto z ustawień.** Prosto, bez bazy, zmiana hasła = zmiana ustawienia i nowe wdrożenie |
| 2 | Czy iPad ma działać bez internetu (pamięć podręczna, service worker) | **Nie w tej wersji.** Pierwsze wejście wymaga internetu, potem pliki są w pamięci Safari; pełny tryb offline to osobny etap |

## Kroki

### 0. Przygotowanie repo (ok. 15 min)
- Zacommituj zmiany w bajkach (3 pliki z zapisami z Redakcji) i scal gałąź `feat/bajki-kuchnia-sanie` do `main` przez pull request (Vercel wdraża produkcję z `main`, gałąź daje tylko podgląd).
- Zdecyduj o brakujących nagraniach (44 kwestie czytane syntezatorem). Nie blokuje wdrożenia; syntezator na iPadzie brzmi inaczej niż na komputerze, więc sprawdź go na iPadzie.

### 1. Logowanie loginem i hasłem (ok. 2–3 godz., TDD)
- `proxy.ts` (Next 16): przepuszcza tylko `/logowanie`, `/api/logowanie`, `/_next/*`, `/icon.svg`, `/manifest.webmanifest`, `/apple-icon.png`; reszta bez ważnego ciasteczka → przekierowanie na `/logowanie` (strony) albo 401 (`/api/*`).
- Strona `/logowanie`: dwa pola (login, hasło), duże, czytelne, po polsku; błąd „Zły login lub hasło”.
- `POST /api/logowanie`: porównanie w stałym czasie (`timingSafeEqual`), krótkie opóźnienie przy błędzie, ciasteczko `httpOnly; Secure; SameSite=Lax; Max-Age=30 dni` z podpisem HMAC (Web Crypto, działa w `proxy.ts`). Dane w ustawieniach Vercel: `GRA_LOGIN`, `GRA_HASLO`, `GRA_SESJA_SEKRET` (długi losowy ciąg). Nic z tego nie trafia do repo ani do kodu klienta; plików `.env` nie czytam, wpisujesz je sam.
- Kontekst `bc_logowanie` w układzie projektu (pięć plików); test architektury bez zmian.
- Testy (Vitest, osobny commit): zły i dobry login, podpis ciasteczka, ciasteczko z podmienioną treścią odrzucone, ścieżki otwarte vs chronione.
- Dane dziecka: logowanie nie zbiera nic o dziecku; głos nadal nie opuszcza iPada (CLAUDE.md, RODO).

### 2. Ustawienia produkcyjne (ok. 1 godz.)
- `next.config.mjs`: `outputFileTracingIncludes` dla tras `/api/missions/**` z `./content/**`; sprawdź w `.next/server/app/api/missions/[id]/route.js.nft.json`, że pliki misji są na liście.
- Nagłówki `Cache-Control: public, max-age=31536000, immutable` dla `/postacie`, `/glosy`, `/przedmioty`, `/tla` (szybsze ładowanie klipów po pierwszym razie).
- Region funkcji: `fra1` (Frankfurt, najbliżej). Node 22.
- `.vercelignore`: `assets-zrodlowe/`, `archiwum/`, `docs/`, `test-results/`, `public/probki/` (próbki głosów nie są potrzebne w grze).

### 3. PWA, żeby ikona działała jak aplikacja (ok. 1–2 godz.)
- `app/manifest.ts`: nazwa „Ekipa Hello”, `display: standalone`, `start_url: /`, kolory z gry; ikony 192 i 512 px oraz `app/apple-icon.png` 180×180 (grafika Pipa; ikonę przygotowujesz Ty albo wycinam z `idle.png` za Twoją zgodą).
- W `app/layout.tsx`: `appleWebApp: { capable: true, title: "Ekipa Hello", statusBarStyle: "black-translucent" }` i `viewport` bez powiększania (`userScalable: false`).
- Bez service workera w tej wersji (decyzja 2).

### 4. Sprawdzenie lokalne przed wdrożeniem (ok. 1 godz.)
- `npm run build` i `npm start` (nie `dev`), potem `npx playwright test` przeciw buildowi. Sprawdź: bez logowania nic nie wchodzi, po logowaniu bajka przechodzi do końca, tryb deweloperski (kod 7242) nie zapisuje (403).
- `npx tsc --noEmit`, `npm run lint`, `npm run test:run` zielone.

### 5. Vercel (ok. 30 min)
1. vercel.com → logowanie przez GitHub (konto osobiste `Miroslaw7224`) → Add New → Project → `Hello_Ekipa`.
2. Framework: Next.js (wykrywa sam), gałąź produkcyjna `main`, Node 22.
3. Environment Variables (Production i Preview): `GRA_LOGIN`, `GRA_HASLO`, `GRA_SESJA_SEKRET`.
4. Deploy. Adres `https://<projekt>.vercel.app`. Wdrożenia podglądu z gałęzi mają ochronę Vercel domyślnie.
5. Sprawdź sędziego nr 1 (`curl`) i wejście w przeglądarce.

### 6. iPad mini 5 (ok. 20 min, przy synu nie, sam)
1. Safari → adres z kroku 5 → zaloguj się.
2. Udostępnij → „Dodaj do ekranu początkowego” → Dodaj.
3. Uruchom z ikony, obróć poziomo, dotknij ▶: zgoda na mikrofon, dźwięk, przejdź bajkę 1.
4. Jeśli mikrofon w trybie ikony nie działa (iOS bywa kapryśny), zostań przy zwykłej karcie Safari: gra ma wtedy ten sam kod, a próg głośności ustawisz suwakiem w teście mikrofonu (przytrzymanie w rogu 3 s).
5. Opcjonalnie „Dostęp z przewodnikiem” (Ustawienia → Dostępność), żeby syn nie wychodził z gry.

### 7. Wycofanie i zmiany
- Błąd po wdrożeniu: Vercel → Deployments → poprzednie wdrożenie → „Instant Rollback”.
- Nowa bajka lub poprawka tekstu: edycja w Redakcji → commit i push → Vercel wdraża sam (ok. 1–2 min).
- Zmiana hasła: nowa wartość `GRA_HASLO` w ustawieniach → Redeploy (stare ciasteczka przestaną działać po zmianie `GRA_SESJA_SEKRET`).

## Ryzyka

| Ryzyko | Co robię |
| --- | --- |
| Pliki misji nie trafiają do funkcji Vercel (bajki się nie wczytują) | krok 2 + sprawdzenie w `.nft.json` + test `curl` po wdrożeniu |
| Mikrofon w trybie ikony na iPadzie | krok 6 pkt 4: zwykła karta Safari jako plan awaryjny |
| Syntezator zamiast nagrań brzmi słabo na iPadzie | ocena na iPadzie; nagrania ElevenLabs/OpenAI za Twoją zgodą |
| Zablokowane wdrożenie z powodu autora commitów (zgłaszane przy CLI) | wdrażamy przez połączenie GitHub, nie przez `vercel` CLI |
| Za mało czasu do 24.12 | kroki 1–2 i 5–6 wystarczą do wejścia z loginem w karcie Safari; PWA (krok 3) można dołożyć po |

## Czego ten plan nie obejmuje

Własna domena, tryb offline, konta dla wielu dzieci, panel rodzica, monitoring (Sentry). Wszystko to osobne etapy.

## Szacunek

Razem ok. 7–9 godzin pracy, w tym 1–2 godziny Twoje (Vercel i iPad). Kolejność: 0 → 1 → 2 → 4 → 5 → 6, a krok 3 po sprawdzeniu, że logowanie działa.
