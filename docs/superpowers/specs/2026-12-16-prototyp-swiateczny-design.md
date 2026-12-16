# Prototyp świąteczny: misja z Pipem i Mumbo (etap 1)

Data: 2026-12-16 · Plan ogólny: [docs/plan.md](../../plan.md) · Status: do zatwierdzenia

## Po co

Jedna misja świąteczna dla syna (5 lat), żeby na prawdziwym dziecku sprawdzić pomysł Ekipy Hello przed budową MVP.

**Miara sukcesu (decyzja użytkownika z planu):** po świętach syn pamięta 5–6 słów z misji i sam ich używa.
Sprawdza to użytkownik, rozmawiając z synem. Technicznym sędzią jest przejście całej misji w Safari na iPadzie
bez zacięcia i z działającym mikrofonem.

**Termin:** gra gotowa na iPadzie przed Wigilią (24.12.2026). Grafiki dostarcza użytkownik w trakcie, więc kod
nie może na nie czekać.

## Cele, nie-cele, anty-cele

**Cele**
- Jedna misja ok. 10 minut, w której syn mówi po angielsku co najmniej 15 razy.
- Działa na **iPadzie mini 5 w Safari**, w poziomie, wyłącznie dotykiem i głosem, bez czytania.
- Misja opisana w pliku JSON: nowe kwestie i kroki dopisuje się bez programowania.
- Szkielet repo zgodny z Monolith (konteksty `bc_*`), żeby MVP rosło na tym samym układzie.

**Nie-cele (etap 1)**
- Logowanie, Supabase, panel rodzica, profile dzieci, zapis postępu na serwerze.
- PWA (instalacja na ekranie domowym), Sentry, Storybook, Rive, mapa wyspy, kolekcja.
- Rozpoznawanie, *jakie* słowo padło.

**Anty-cele (porażka, nawet gdy działa)**
- Głos dziecka opuszcza iPada albo jest gdziekolwiek zapisywany.
- Syn musi coś przeczytać albo utyka na ekranie bez podpowiedzi głosem.
- Kara za błąd: brak nagrody, licznik błędów, „źle”. Po drugiej próbie nagroda zawsze.
- Postać reaguje na samo klikanie zamiast na to, że syn spróbował powiedzieć słowo.

## Decyzje użytkownika (z rozmowy 2026-12-16)

1. **Urządzenie:** iPad mini 5, Safari. Stąd: mikrofon wymaga `https://`, więc test na iPadzie idzie przez
   wdrożenie (Vercel), a nie przez adres z sieci domowej.
2. **Sprawdzanie mowy:** tylko „czy dziecko coś powiedziało” (głośność z mikrofonu, Web Audio API, liczone na
   iPadzie). Bez rozpoznawania słów, bez wysyłania audio, bez nagrywania.
3. **Głosy postaci:** OpenAI TTS wygenerowane **raz** do plików mp3 skryptem, odtwarzane z plików.
   Generowanie tylko za osobną zgodą użytkownika (koszt). Klucz `OPENAI_API_KEY` użytkownik wpisuje sam do
   `.env.local`; agent tego pliku nie czyta. Do czasu wygenerowania mp3 aplikacja mówi głosem przeglądarki
   (`speechSynthesis`).
4. **Grafiki:** użytkownik robi je w Gemini. Do tego czasu zastępniki (proste kształty z podpisem).
5. **Dwie sceny:** pokój z choinką w latarni (Pip) i ośnieżone podwórko przy latarni (Mumbo z food truckiem).
   Na podwórku jedna wiewiórka jako „winowajca” fabuły, bez nowych słów o zwierzętach.

## Fabuła i przebieg misji

Szkic kwestii; ostateczne brzmienie siedzi w JSON i można je zmieniać bez kodu.

0. **Start:** ekran bazy, jeden wielki przycisk ▶. Dotyk odblokowuje dźwięk w Safari i prosi o mikrofon.
1. **Pokój z choinką (Pip).** Pip wchodzi z boku: „Hello! I'm Pip!”. Alarm: „Oh no! The Christmas balls are gone!”.
   Pętle słów: **tree**, **gift** („What's in the box?” — w prezencie jest gwiazdka), **star**, **bell**.
   Pip skanuje ślady przy oknie (`scan`): „Footprints! Let's go outside!”.
2. **Podwórko (Mumbo).** Ślady w śniegu, wiewiórka zerka zza zaspy i ucieka, w śniegu leżą bombki.
   Pętle: **snow** (syn dotyka zaspy albo śnieżynki), bombki po kolorach **red**, **green**, **gold**, **blue**.
   Mumbo przy food trucku: „Yummy!”, pętle **cookie** i **milk** (Mumbo podkrada pierniczek — `tasting`).
3. **Powrót do pokoju.** Bombki wracają na choinkę, zapala się gwiazdka, wszyscy mówią „**Merry Christmas!**”.
   Ekipa świętuje, syn dostaje naklejkę z choinką.

Razem 12 pętli mowy plus kilka „Say it again!”, co daje 15–20 wypowiedzi.

### Pętla jednego słowa (ok. 30 s)

1. Postać mówi polecenie (`talk`): „Where is the tree? Show me!”.
2. Syn dotyka przedmiotu → przedmiot podskakuje i błyszczy. Dotyk w złe miejsce: nic złego się nie dzieje,
   postać po chwili powtarza polecenie i przedmiot delikatnie mruga (podpowiedź).
3. Postać (`happy`): „Yes! Tree! Say it with me: tree!”.
4. Okno słuchania (ok. 4 s, widoczne jako pulsujące ucho). Nasłuch startuje **po** zakończeniu kwestii postaci,
   żeby jej własny głos nie liczył się jako odpowiedź.
5. Głos wykryty → `happy`, nagroda (np. bombka się zapala). Cisza → `oops`, „Let's try again!”, drugie okno.
   Po drugim oknie nagroda zawsze.

### Brak mikrofonu

Gdy syn (albo Safari) odmówi mikrofonu, misja idzie dalej: okno słuchania kończy się jak cisza i po drugiej próbie
jest nagroda. Gra nigdy nie utyka.

## Ekran

Poziomo, proporcje 4:3 (iPad mini 5: 1024×768 punktów). Trzy warstwy, ruszają się tylko postacie i przedmioty:

| Warstwa | Zawartość | Ruch |
| --- | --- | --- |
| Tło | `tlo-latarnia`, `tlo-podworko` | brak, na podwórku padający śnieg (CSS) |
| Przedmioty | choinka, gwiazdka, prezent, dzwonek, pierniczek, mleko, śnieżynka, 4 bombki, wiewiórka, food truck | podskok / błysk po dotknięciu |
| Postać | Pip lub Mumbo z gotowych póz, czapka Mikołaja / ostrokrzew jako osobna warstwa | podmiana póz plus ruch |

Animacje postaci (kod, bez Rive): `idle` oddech i mrugnięcie, `talk` przełączanie `talk`/`idle` co ok. 0,15 s
w czasie kwestii, `happy` podskok, `oops` przechylenie, wejście z boku ekranu.
Cele dotyku duże (co najmniej ok. 120 punktów). Żadnego tekstu potrzebnego do grania.

## Zasoby graficzne

- Pozy: arkusze z `C:\Users\miro7\Downloads\Ekipa\` (Pip i Mumbo, po 8 póz na arkuszu 4×2, białe tło, JPEG).
  Kolejność póz na arkuszu Pipa: górny rząd `idle`, `happy`, `surprised`, `oops`; dolny rząd `talk`, `wave`, `scan`, `bored`.
  Arkusz Mumbo w tej samej kolejności, z `tasting` zamiast `scan`.
  Wycięte pozy (z usuniętym białym tłem) trafiają do `public/` w repo.
- Świąteczne: tła `tlo-latarnia` (jest), `tlo-podworko`, przedmioty z promptów, `ostrokrzew`, `czapka-mikolaja` (z arkusza przedmiotów), `naklejka-choinka`,
  wiewiórka, food truck. Użytkownik wrzuca je do `Downloads\Ekipa\swieta\`.
- Brak pliku = zastępnik. Podmiana pliku nie wymaga zmian w kodzie (ścieżki w JSON misji).

## Technologia i szkielet

Stack i konfiguracja jak w Monolith: Next.js 16 (App Router) + React 19 + TypeScript, Tailwind CSS 4, Zod 4,
Vitest, Playwright, ESLint. Konfiguracje kopiowane z Monolith, nie z English Agent (inne wersje).

Układ katalogów jak w Monolith (ADR-021 tam): `app/` (strony, `app/api/**/route.ts` tylko re-eksport),
`contexts/bc_<nazwa>/` z pięcioma plikami (`router`, `schemas`, `models`, `services`, `repositories`),
`src/features/` (UI), `lib/` (infrastruktura), `content/missions/` (JSON misji), `public/` (grafiki i mp3),
`scripts/`, `tests/`, `docs/`. Pierwszy kontekst: `bc_missions` (wczytanie i walidacja misji).
UI importuje z kontekstu tylko `schemas`. Uproszczona kopia testu architektury z Monolith pilnuje tych reguł.

Z English Agent kopiowane jest tylko wywołanie OpenAI TTS (`/v1/audio/speech`), przeniesione do skryptu
generującego mp3. Reszta listy z planu (Supabase, RLS, PWA, Sentry) czeka na MVP.

Projekt trafia też do bazy NEXUS: wpis `ekipa-hello` w `Vault/Projects/_registry.yaml` i folder
`Vault/Projects/ekipa-hello/` (`index.md`, `state.md`, `tasks.md`, `bugs.md`), a `CLAUDE.md` repo odsyła do karty.

## Decyzje budującego (moje, do sprawdzenia przy czytaniu)

- **Ekran testu mikrofonu dla rodzica:** ukryty za bramką „przytrzymaj 3 sekundy” w rogu ekranu startu. Pokazuje
  pasek głośności na żywo i suwak progu; próg zapisuje się w pamięci przeglądarki iPada. Dzięki temu próg da się
  ustawić na prawdziwym iPadzie bez nowego wdrożenia.
- **Echo głośnika:** mikrofon nie słucha, gdy postać mówi. Okno słuchania startuje ok. 0,3 s po końcu kwestii.
- **Głosy:** głos przeglądarki działa od pierwszego dnia, więc mp3 nie blokują testu lokalnego. Mp3 generuję po
  teście lokalnym, przed pierwszą grą syna, za osobną zgodą.
- **Lista słów:** wiążąca jest lista z tego specu (12 pętli), nie szkic z `plan.md`.

## Wymagania techniczne Safari (z recenzji agy, przyjęte jako moje decyzje)

- **Dźwięk:** w dotyku ▶ jeden `AudioContext` tworzony i wznawiany synchronicznie; mp3 grane przez Web Audio;
  `resume()` przy każdym dotyku. `speechSynthesis` odblokowany pustą wypowiedzią w tym samym dotyku,
  zawsze z `lang = 'en-US'`, a koniec kwestii pilnuje też zegar awaryjny (gdy `onend` nie przyjdzie).
- **Wykrywanie głosu:** mikrofon z `autoGainControl: false`, `echoCancellation` i `noiseSuppression` włączone;
  głos liczy się dopiero, gdy głośność trzyma się nad progiem ok. 150–250 ms; 300 ms po dotyku ekranu nasłuch
  jest wstrzymany (stuknięcie palcem to nie mowa).
- **Wznowienie:** po wyjściu z Safari lub zablokowaniu iPada gra przy powrocie sprawdza dźwięk i mikrofon
  i wznawia je; gdy się nie da, działa jak bez mikrofonu.
- **Bez mikrofonu:** zamiast „cisza → oops → druga próba” jedno krótsze okno i od razu nagroda, żeby dziecko
  nie słyszało „Let's try again!” po każdym słowie. Dyskretna ikonka informuje rodzica, że mikrofon nie działa.
- **Bezczynność:** gdy syn nic nie dotyka przez ok. 6–8 s, postać powtarza polecenie, a cel mruga. Dotyki w trakcie
  kwestii postaci i okna słuchania są ignorowane.
- **Typy kroków w JSON:** co najmniej `znajdz_i_powiedz` (dotyk + mowa), `powiedz` (sama mowa, np.
  „Merry Christmas!”, „Say it again!”) i `kwestia` (postać mówi, bez zadania).
- **Ekran:** scena 4:3 skalowana w `100dvh × 100vw` (pasek Safari zabiera wysokość);
  `touch-action: manipulation`, bez zaznaczania tekstu, bez menu przytrzymania, bez przewijania.
  W pionie prośba o obrót iPada (ikonka).
- **Braki plików:** brak PNG → zastępnik; brak mp3 → głos przeglądarki.
- **Mp3 przed testem na synu:** głos przeglądarki tylko do testu lokalnego; przed pierwszą grą syna generuję mp3
  (za zgodą użytkownika).

## Prywatność

Audio z mikrofonu jest analizowane w pamięci (sama głośność) i od razu porzucane. Nic nie jest nagrywane,
zapisywane ani wysyłane. Aplikacja nie zbiera żadnych danych o dziecku.

## Zostawione budującemu

- Wycinanie póz z arkuszy i usuwanie białego tła (skrypt albo ręcznie); lepsze wycinki od użytkownika zastąpią je.
- Próg głośności i kalibracja szumu tła; dokładne czasy okien słuchania.
- Pozycje przedmiotów i czapek na scenie; jeśli czapka źle leży na którejś pozie, można ją na tej pozie pominąć.
- Głosy OpenAI dla Pipa i Mumbo (różne), przejście między scenami, wygląd zastępników i ekranu startu.
- Czy misja jest ładowana przez API (`bc_missions/router`), czy importowana statycznie.

## Wdrożenie

Najpierw test lokalny: `npm run dev` na laptopie, w Chrome na `localhost` (tam mikrofon działa bez `https://`).
Użytkownik sprawdza misję lokalnie. Dopiero potem, za jego osobną zgodą, wdrożenie na Vercel i test na iPadzie
(decyzja użytkownika z 2026-12-16).
