# Plan: prototyp świąteczny (etap 1)

Spec: [../specs/2026-12-16-prototyp-swiateczny-design.md](../specs/2026-12-16-prototyp-swiateczny-design.md). Cel: misja gotowa przed 24.12.2026, test lokalny w Chrome, potem (za zgodą) Vercel i iPad.

Zasady: TDD dla logiki (czyste funkcje), bez zapisu audio, bez wywołań OpenAI, bez czytania `.env*`. Zmiany testu architektury osobnym commitem.

## Kroki

1. **Szkielet**: Next 16 + React 19 + TS + Tailwind 4 + Zod 4 + Vitest + ESLint (konfiguracje z Monolith), układ `app/ contexts/ src/ lib/ content/ public/ scripts/ tests/`. Wynik: `npm run build` przechodzi.
2. **bc_missions**: `schemas` (Zod: kroki `kwestia`, `znajdz_i_powiedz`, `powiedz`, sceny, przedmioty, pozy), `models`, `repositories` (wczytanie JSON z `content/missions`), `services` (walidacja, krzyżowe sprawdzenie id), `router` + `app/api/missions/[id]/route.ts`. Testy jednostkowe.
3. **Treść**: `content/missions/swieta-2026.json` (12 pętli, 3 etapy).
4. **Grafiki**: skrypt `scripts/wytnij-grafiki.mjs` (sharp): arkusze póz → `public/postacie/{pip,mumbo}/<poza>.png`, przedmioty → `public/przedmioty/`, tła, food truck, wiewiórka. Brak pliku = zastępnik.
5. **Silnik misji** (czysta logika, testy): maszyna stanów kroku (kwestia → dotyk → pochwała → okno słuchania → nagroda / druga próba), bezczynność 6–8 s, ignorowanie dotyku w trakcie kwestii, tryb bez mikrofonu.
6. **Detektor głosu** (`lib/audio`): czysta funkcja „głośność trzyma się nad progiem 150–250 ms”, wstrzymanie 300 ms po dotyku, próg z localStorage; cienka warstwa Web Audio (`AudioContext`, `getUserMedia` z `autoGainControl:false`).
7. **Głos postaci**: odtwarzacz mp3 przez Web Audio, awaryjnie `speechSynthesis` (`en-US`, zegar awaryjny). Skrypt `scripts/generuj-mp3.mjs` jest napisany, ale **nie uruchamiany** bez zgody.
8. **UI** (`src/features/misja`): ekran startu ▶ (jeden dotyk: dźwięk + mikrofon), scena 4:3 w `100dvh×100vw`, postać z animacjami CSS, przedmioty, śnieg, ucho słuchania, naklejka, prośba o obrót w pionie, ukryty ekran testu mikrofonu (przytrzymaj 3 s).
9. **Weryfikacja**: vitest, lint, tsc, build, test architektury, przejście misji w Playwright z atrapą mikrofonu.
10. **NEXUS**: wpis `ekipa-hello` w rejestrze + karta projektu, CLAUDE.md repo z komendami.
11. **Poza planem (czeka na zgodę)**: mp3 z OpenAI, Vercel, test na iPadzie.
