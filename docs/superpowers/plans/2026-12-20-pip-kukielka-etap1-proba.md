# Pip kukiełka 2D — etap 1 (próba) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development (recommended) or executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Wyrzucalna próba: Pip z kilku części wyciętych z `talk.mp4`, rysowany na canvasie, z oddechem, mruganiem, ustami z zegara mowy i jednym gestem (machanie) z płynnym mieszaniem; włączany w DEV parametrem `?kukielka=1`.

**Architecture:** Czyste funkcje w `lib/kukielka/` (matematyka póz, mikser, ruchy, usta, kinematyka) testowane w Vitest; jeden komponent `PipKukielka.tsx` z pętlą rAF rysującą części na `<canvas>`. Części i `rig.json` robi jednorazowy skrypt `sharp` z klatek `talk.mp4`. Zegar mowy z `Dzwiek`.

**Tech Stack:** TypeScript, React 19, Canvas 2D, Vitest, sharp, ffmpeg-static (bez nowych zależności).

**Spec:** `docs/superpowers/specs/2026-12-20-pip-kukielka-2d-design.md`

## Global Constraints

- Bez nowych zależności npm; bez kredytów; bez Rhubarba w tym etapie (usta: zegar mowy + proceduralnie).
- Mumbo i klipy wideo bez zmian; kukiełka tylko gdy `?kukielka=1` (domyślnie stare wideo).
- Ciągłość: ≤ 2,5° kąta i ≤ 1% wysokości postaci przesunięcia między kolejnymi klatkami 60 fps; brak `NaN`.
- Mieszanie 250 ms z ease; kąty najkrótszą drogą (−180..180°); krok czasu pętli ucięty do 50 ms.
- Oddech: okres 3,5 s; mruganie co 2–6 s, trwa ok. 150 ms.
- Pauza DEV (`dev-pauza` na `<html>`) zatrzymuje pętlę; zegar mowy staje razem z `suspend`.
- Architektura: `lib/` nie importuje `contexts/` ani `src/`; `fs` tylko w skryptach.

## Review Focus

- Zmiana gestu w środku mieszania (np. mowa → machanie → mowa w 100 ms) — test w Task 2.
- Bardzo długie czekanie (minuty) bez zmian: liczby nie rosną bez końca (czas modulo okres) — test w Task 3.
- Brak zegara mowy (tryb cisza, synteza): usta proceduralne, nie zamrożone — test w Task 3.
- Zmiana sceny odmontowuje komponent: obrazki z pamięci modułu, bez mignięcia — Task 6 (ręcznie, ciągłość w zrzucie).
- Kąt przechodzący przez 180° (np. 170° → −170°) idzie krótszą drogą — test w Task 1.

---

### Task 1: Matematyka pozy

**Files:** Create `lib/kukielka/poza.ts`; Test `tests/unit/kukielka.poza.test.ts`

**Interfaces — Produces:**
- `type Czesc = { kat: number; x: number; y: number; sx: number; sy: number; wariant?: string }`
- `type Poza = Record<string, Partial<Czesc>>` (brak pola = neutralne: 0,0,0,1,1)
- `ease(t: number): number` (easeInOutCubic, 0..1)
- `katMiedzy(a: number, b: number, t: number): number` (najkrótsza droga)
- `mieszaj(a: Poza, b: Poza, t: number): Poza` (wariant: z `b` od t ≥ 0.5)

- [ ] Test: `katMiedzy(170, -170, 0.5)` ≈ 180 (lub −180); `mieszaj({glowa:{kat:0}}, {glowa:{kat:10}}, 0.5).glowa.kat` = 5; brakujące pola = neutralne; wariant przełącza się w 0.5.
- [ ] Run `npx vitest run tests/unit/kukielka.poza.test.ts` → FAIL; implementacja; → PASS.

### Task 2: Mikser

**Files:** Create `lib/kukielka/mikser.ts`; Test `tests/unit/kukielka.mikser.test.ts`

**Interfaces — Consumes:** Task 1. **Produces:**
- `type Ruch = (tMs: number) => Poza` (czas od startu ruchu)
- `class Mikser { constructor(start: Ruch, tMs: number); ustaw(ruch: Ruch, tMs: number, mieszanieMs = 250): void; poza(tMs: number): Poza }` — przy `ustaw` zapamiętuje aktualnie widoczną pozę (zamrożoną) i miesza ją z nowym ruchem przez `mieszanieMs` z `ease`.

- [ ] Test ciągłości: dla par ruchów testowych (stała poza A, stała poza B z kątem 40° i y +20, ruch sinus) przełączanie w losowych chwilach (seed stały), także trzy zmiany w 100 ms; próbki co 1000/60 ms: `|Δkat| ≤ 2.5`, `|Δy| ≤ 0.01 · 415`, brak `NaN`.
- [ ] FAIL → implementacja → PASS.

### Task 3: Ruchy, oddech, mruganie, usta

**Files:** Create `lib/kukielka/ruchy.ts`; Test `tests/unit/kukielka.ruchy.test.ts`

**Interfaces — Consumes:** Task 1–2. **Produces:**
- `RUCHY: Record<"stanie" | "mowienie" | "machanie", Ruch>` (machanie: łapa w górę ok. 400 ms, macha 3× ±20°, trzyma do końca; stanie/mowienie: drobne ruchy głowy)
- `oddech(tMs: number): Poza` (addytywnie: tułów sy 1→1.012, głowa y −2 px; okres 3500 ms; liczone z `tMs % 3500`)
- `class Mruganie { constructor(los: () => number); oczy(tMs: number): "otwarte" | "zamkniete" }` (przerwa 2000–6000 ms, zamknięte 150 ms)
- `usta(mowa: { ms: number } | null, mowi: boolean, tMs: number): "zamkniete" | "male" | "duze"` — z zegarem: proceduralnie z `ms` (sylaby ok. 180 ms, deterministyczne); bez zegara, gdy `mowi`: z `tMs`; gdy nie mówi: `zamkniete`.
- `zKlipu(klip: string): keyof typeof RUCHY` (wave → machanie, talk/think/point/… → mowienie, idle* → stanie)

- [ ] Testy: oddech okresowy i skończony dla tMs = 1e9; mruganie: w 60 s co najmniej 8 i najwyżej 31 mrugnięć, każde 150 ms; usta: nie mówi → `zamkniete`; mówi bez zegara → w 2 s występują co najmniej 2 różne kształty; `zKlipu("wave") === "machanie"`; ciągłość machania jak w Task 2.
- [ ] FAIL → implementacja → PASS.

### Task 4: Części i rig z `talk.mp4`

**Files:** Create `scripts/wytnij-kukielke.mjs`, `public/postacie/pip-kukielka/*.png`, `public/postacie/pip-kukielka/rig.json`

**Interfaces — Produces:** `rig.json`: `{ rozmiar: [540, 540], czesci: [{ id, plik | warianty: Record<string,string>, rodzic: string | null, staw: [x, y], kolejnosc: number }] }` w pikselach kadru 540×540 (obrazki części mają pełny kadr 540×540, więc staw rodzica i dziecka jest w tym samym układzie). Części: `tulow` (z nogami i ogonem, bez głowy i prawej łapy; dziura po łapie zamalowana sąsiednimi pikselami), `lapa` (łapa z prawej strony obrazka, staw w barku), `glowa` (z zakładką na szyi, usta zamknięte), `oczy` (warianty `otwarte`, `zamkniete` — łaty z klatek 0 i 30), `usta` (warianty `zamkniete`, `male`, `duze` — łaty z klatek 0, 6, 24 wyrównane do klatki 0).

- [ ] Uruchom `node scripts/wytnij-kukielke.mjs` → pliki powstają; zrzut złożenia wszystkich części w pozie neutralnej różni się od klatki 0 średnio o < 3 poziomy jasności (skrypt wypisuje wynik).
- [ ] Zbliżenia (głowa, bark) do oceny użytkownika.

### Task 5: Kinematyka

**Files:** Create `lib/kukielka/kinematyka.ts`; Test `tests/unit/kukielka.kinematyka.test.ts`

**Interfaces — Produces:** `type Rig` (jak `rig.json`, schemat zod `rigSchema`); `macierze(rig: Rig, poza: Poza): Record<string, DOMMatrixInit-like [a,b,c,d,e,f]>` — obrót i skala wokół stawu, potem przesunięcie, złożone z rodzicem.

- [ ] Testy: poza neutralna → macierz jednostkowa dla każdej części; obrót `tulow` o 90° przesuwa punkt stawu `glowa` dokładnie tak, jak obrót punktu wokół stawu tułowia; `rigSchema` odrzuca brakującego rodzica.
- [ ] FAIL → implementacja → PASS.

### Task 6: Komponent, zegar mowy, przełącznik

**Files:** Create `src/features/misja/PipKukielka.tsx`; Modify `lib/audio/dzwiek.ts` (zegar mowy), `src/features/misja/Postac.tsx` (`?kukielka=1` dla Pipa), `src/features/misja/MisjaApp.tsx` (Context zegara)

**Interfaces — Consumes:** Task 1–5. **Produces:** `Dzwiek.pozycjaMowy(): { klucz: string; ms: number } | null`; `ZegarMowy` (React Context z `() => { klucz; ms } | null`).

- [ ] `Dzwiek`: zapis `{ klucz, startCtx, odSek }` przy `zrodlo.start`, zerowanie w `onended`/`zatrzymaj`; test jednostkowy z atrapą `ctx.currentTime`.
- [ ] `PipKukielka`: wczytuje `rig.json` i obrazki raz na moduł; canvas o rozmiarze kadru; rAF: dt ≤ 50 ms, stoi przy `dev-pauza`; mikser dostaje ruch z `zKlipu` (plan z `ruchy.plan` czytany zegarem mowy, bez `setTimeout`); dokłada oddech, oczy, usta; rysuje części według `macierze` i `kolejnosc`; cień jak `PostacWideo`.
- [ ] `Postac.tsx`: Pip + `?kukielka=1` → `PipKukielka`; bez prefetchu mp4.
- [ ] `npx tsc --noEmit`, `npm run lint`, `npx vitest run` → bez nowych błędów (stary `edycja.test.ts` od mp3 pomijamy w ocenie).
- [ ] Egzamin dla użytkownika: zbliżenia + krótki film idle → wave → talk z `?kukielka=1`; wypisane wady; decyzja użytkownika.
