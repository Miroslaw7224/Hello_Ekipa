# Aplikacja do nauki angielskiego dla dzieci – plan wstępny

Dec 16, 2026 · @Mirosław Baczkowski

## Założenia

Aplikacja uczy angielskiego dzieci w wieku 5–6 lat przez misje z ekipą zwierzaków z wyspy. Dziecko dołącza do drużyny i pomaga rozwiązywać problemy słówkami po angielsku. Powstaje jako osobna aplikacja (repo `Ekipa_Hello`); wybrane moduły (OpenAI TTS/STT, Supabase, PWA, RODO) są kopiowane z English Agent.

- **Przygoda, nie słodkość** — dla 5–6-latka liczy się misja i drużyna, do której się dołącza. Postacie zabawne i odważne, nie „bobasowe”.
- **Zero czytania dla dziecka** — wszystko przez głos, obrazek i animację, duże przyciski.
- **Sesje ok. 10 minut** — krótkie zdania zamiast pojedynczych słówek (np. „I like red apples”), pierwsze litery jako dodatek.
- **Nagroda za próbę, nie za dokładność** — rozpoznawanie mowy i dźwięków u dzieci jest zawodne, więc liczy się, że dziecko spróbowało.
- **Rywalizacja tylko z samym sobą** — własne rekordy i stopnie w ekipie, bez porównywania z innymi dziećmi.
- **Dwie strefy** — Dziecko (zabawa) i Rodzic (postęp, ustawienia) za bramką rodzicielską, np. „przytrzymaj 3 sekundy”.
- **Płaci rodzic** — postęp dziecka musi być dla niego widoczny.

## Ekipa z Wyspy

Sześć zwierzaków różnych gatunków tworzy ekipę ratunkową z bazą w latarni morskiej. Każdy ma swoją specjalność, gadżet i temat słówek, a dziecko dołącza do drużyny jako nowy członek.

| Imię | Zwierzę | Rola | Strój / gadżet | Temat | Powiedzonko | Status grafiki |
| --- | --- | --- | --- | --- | --- | --- |
| Pip | lis | zwiadowca, tropiciel | turkusowa kamizelka, skaner kolorów na prawym nadgarstku | Kolory | „What's this?” | Gotowy |
| Mumbo | niedźwiadek | kucharz, największy w ekipie | pomidorowy fartuch, bandana z węzłem na czubku głowy, drewniana łyżka, później food truck | Jedzenie | „Yummy!” | Gotowy |
| Bongo | królik | dźwiękowiec | wielki głośnik, radio | Dźwięki | „Clap, clap!” | Do zrobienia |
| Lulu | sowa | opiekunka zwierząt | mini helikopter | Zwierzęta | „Hello, friend!” | Do zrobienia |
| Wobi | kangur | trener, sportowiec | trampoliny, skuter | Ruch i ciało | „Oops! Let's try again!” | Do zrobienia |
| Tiki | żółw | nieśmiały wynalazca | łódź podwodna | Zabawki, morze | „Can I play too?” | Do zrobienia |

**Charaktery**

- **Pip** — ciekawski i niecierpliwy, zaczyna przygody i wpada na pomysły. Uczy, że warto pytać i próbować.
- **Mumbo** — dobroduszny łakomczuch, najpierw je, potem myśli (podkrada jedzenie). Uczy dzielenia się i przepraszania.
- **Bongo** — głośny, roześmiany, ciągle wystukuje rytm. Uczy, że czasem trzeba być cicho i słuchać.
- **Lulu** — ciepła i opiekuńcza gaduła, godzi pokłóconych. Uczy troski i czekania na swoją kolej.
- **Wobi** — pogodny niezdara, myli się, ale się nie poddaje. Uczy, że błąd to nic złego.
- **Tiki** — cichy obserwator z najlepszymi pomysłami. Uczy odwagi i przyjmowania innych do zabawy.

**Świat i misje**

- **Baza:** latarnia morska z alarmem misji i ekranem mapy wyspy.
- **Dziecko jest nowym członkiem ekipy** — dostaje odznakę i zdobywa kolejne stopnie.
- **Każda sesja to misja** — coś się dzieje na wyspie, a zadania po angielsku to kolejne kroki akcji. Problem zawsze rozwiązuje dziecko.
- **Start z Pipem i Mumbo** — reszta dołącza w fabule, co daje powód do aktualizacji.

**Przykładowe misje**

- Burza rozsypała owoce po wyspie. Pip tropi je po kolorach („Find the red one!”), a Mumbo zbiera je do food trucka („Put the banana in!”).
- Radio Bongo łapie dziwne dźwięki. Dziecko je naśladuje i klaszcze w rytmie, żeby złapać sygnał.
- Lulu szuka zagubionych zwierzątek: „Where is the baby duck?”.
- Wobi zgubił części stroju przed zawodami. Dziecko szuka ich, nazywając części ciała.
- Tiki boi się wypłynąć łodzią podwodną. Ekipa i dziecko dodają mu odwagi słówkami.

**Zasady wyglądu**

- **Wspólny styl** — wzorem jest gotowy Pip: czysty wektor, wyraźny kontur, płaskie kolory z delikatnym cieniem.
- **Elementy ekipy** — odznaka z latarnią i granatowe trampki u każdego. Do tego jeden własny kolor stroju na postać.
- **Różne gatunki i sylwetki** — każdy rozpoznawalny po samym kształcie.
- **Bez kopiowania znanych bajek** — żadnych podobnych mundurów, pojazdów, haseł ani bazy.
- **Uniwersalnie** — postacie bez stereotypów płci i bez symboli jednego kraju, emocje pokazane miną i ruchem.
- **Pod Rive** — futro wygładzone (2–3 kępki), gadżety (skaner, łyżka) jako osobne elementy przypinane do łapy.

**Komplet grafik dla każdej postaci**

1. Grafika główna w dynamicznej pozie.
2. Arkusz min — 8 stanów: `idle`, `happy`, `surprised`, `oops`, `talk`, `wave`, stan specjalny (np. `scan`, `tasting`), `bored`. Pozy bez gadżetów, jeśli generator je psuje.
3. Arkusz obrotu — przód, 3/4, bok, tył, na jednej linii i tej samej wysokości.

## Pierwsza lekcja: Święta z Pipem i Mumbo

Prototyp na święta 2026 — jedna misja dla syna, żeby sprawdzić pomysł na prawdziwym dziecku. Grają tylko Pip i Mumbo; kolejni członkowie ekipy dołączają, jeśli się przyjmie.

**Zasada: nauka to rdzeń, animacja to opakowanie.** Postać reaguje na to, co dziecko powiedziało, a nie na samo klikanie. W 10-minutowej misji dziecko mówi co najmniej 15–20 razy. Miara sukcesu: po świętach syn pamięta 5–6 słów i sam ich używa.

**Fabuła:** Pip melduje, że ze świątecznej choinki w latarni zniknęły bombki. Dziecko pomaga je odnaleźć i ozdobić choinkę, a Mumbo piecze pierniczki.

**Pętla jednego zadania (ok. 30 s): pokaż, potem powtórz**

1. Pip (`talk`): „Where is the Christmas tree? Show me!”
2. Dziecko dotyka choinki — choinka podskakuje i błyszczy.
3. Pip (`happy`): „Yes! Tree! Say it with me: tree!”
4. Dziecko mówi „tree”.
5. Reakcja: `happy` i bombka zapala się na choince. Przy nieudanej próbie `oops` i „Let's try again!”, po drugiej próbie nagroda zawsze.

**Słowa (6–8 pętli):** tree, star, gift, bell, cookie, milk, snow; kolory bombek red, green, gold, blue; zwroty „Merry Christmas!” i „What's in the box?”. Na koniec ekipa świętuje, a dziecko dostaje naklejkę z choinką.

**Ekran = 3 warstwy (ruszają się tylko postacie)**

| Warstwa | Co to jest | Animacja |
| --- | --- | --- |
| Tło | świąteczny pokój w latarni, jeden obraz | brak, ewentualnie padający śnieg |
| Przedmioty | choinka, prezent, gwiazda, bombki, pierniczek — osobne PNG z przezroczystym tłem | podskok lub błysk po dotknięciu |
| Postać | Pip lub Mumbo z gotowych póz, świąteczne czapki jako osobna warstwa | podmiana póz plus prosty ruch |

**Animacja postaci na start (kod, bez Rive):** `idle` — oddech i mrugnięcie; `talk` — przełączanie `talk`/`idle` co ok. 0,15 s, gdy gra głos; `happy` — podskok; `oops` — przechylenie głowy; wejście z boku ekranu.

**Misja jako dane, nie kod:** plik JSON z krokami (kto mówi, poza, kwestia, typ zadania, słowo). Nową misję dopisuje się bez programowania.

**Do zrobienia**

- [ ] Lista słów i kwestii Pipa i Mumbo
- [ ] Pętla mowy: postać mówi, dziecko powtarza, reakcja (backend English Agent)
- [ ] Grafiki w Gemini: Pip w czapce Mikołaja, Mumbo z gałązką ostrokrzewu, tło, 7–8 przedmiotów
- [ ] Głosy 10–15 kwestii (Gemini TTS lub nagranie)
- [ ] Komponent postaci i silnik misji czytający JSON

## Strefa dziecka

Cztery ekrany, po których dziecko porusza się samo, bez czytania.

1. **Baza w latarni (start)**
   - Ulubiony członek ekipy wita dziecko głosem, w tle gra alarm nowej misji.
   - Jeden wielki przycisk „Na misję!” (▶).
   - Odznaka i stopień dziecka w rogu, obok wejście do kolekcji.
2. **Mapa wyspy**
   - Rejony tematyczne, każdy z członkiem ekipy jako gospodarzem.
   - Zablokowane rejony szare, odblokowane kolorowe.
   - Postęp pokazany gwiazdkami, bez cyfr.
3. **Misja dnia (ok. 10 minut)**
   - Krótka scenka: co się stało na wyspie i kto potrzebuje pomocy.
   - 3–4 zadania jako kroki misji, w rytmie spokojne → głośne → spokojne.
   - Na koniec ekipa świętuje, a dziecko dostaje nagrodę i punkty do stopnia.
4. **Kolekcja**
   - Naklejki, dodatki do bazy, nowe pojazdy i gadżety ekipy.
   - Daje powód, żeby wracać następnego dnia.

## Pula zadań

Sześć typów zadań, a nudzie zapobiega zmienna treść: to samo „Nakarm Mumbo” z owocami, lodami czy rybą to dla dziecka trzy różne gry.

| Zadanie | Przykład | Jak sprawdzane | Etap |
| --- | --- | --- | --- |
| Pokaż mi | „Where is the dog?” — dziecko dotyka obrazka | dotyk | MVP |
| Nakarm Mumbo | „I want a banana” — przeciągnięcie do buzi | dotyk | MVP |
| Klaśnij | „Clap three times!” | skok głośności (Web Audio API) | MVP |
| Powiedz mi | Lulu pokazuje kota, dziecko mówi „cat” | rozpoznawanie mowy, nagroda za próbę | MVP (od prototypu) |
| Naśladuj dźwięk | „What does the cow say?” | wykrycie dowolnego dźwięku we właściwym momencie | v2 |
| Piosenka / ruch | „Jump! Touch your nose!” | bez sprawdzania | v3 |

## Strefa rodzica

Trzy zakładki za bramką rodzicielską, pokazujące rodzicowi, za co płaci.

1. **Postęp**
   - Lista znanych słówek z ikonkami.
   - Dni z rzędu i minuty w tygodniu.
   - Krótkie podsumowanie, np. „W tym tygodniu: 8 nowych słówek”.
2. **Ustawienia**
   - Dzienny limit czasu.
   - Zgody na mikrofon (później kamerę), z jasną informacją, że nagrania zostają na urządzeniu (RODO).
   - Profile dla kilku dzieci.
3. **Subskrypcja i konto**

## Technologia

Nowe repo `Ekipa_Hello` (Next.js + TypeScript), jeden deploy. English Agent to Next.js bez osobnego backendu, więc nie ma gotowego serwera do podpięcia: z English Agent kopiuje się wybrane moduły i wzorce, a sam English Agent zostaje bez zmian.

| Warstwa | Rozwiązanie | Źródło |
| --- | --- | --- |
| Backend | Next.js route handlers (bez osobnego FastAPI) | wzorce z English Agent |
| Głos postaci | synteza mowy (TTS), głosy nagrane raz do plików | kod TTS skopiowany z English Agent |
| Rozpoznawanie mowy | STT, łagodna ocena | kod STT skopiowany z English Agent |
| Dane i postęp | Supabase: `children`, `words`, `sessions`, `task_results`, `rewards` | rozbudowa |
| Front | Next.js jako PWA, pod tablet | nowy |
| Animacje | Start: gotowe pozy PNG plus CSS / Framer Motion (podmiana póz, oddech, podskok). Docelowo Rive — postacie reagują na zdarzenia, gadżety jako osobne elementy (eksport bez logo w planie Cadet, ok. 9 USD/mies.) | nowy |
| Misje | pliki JSON z krokami, silnik w Next.js je odtwarza | nowy |
| Grafiki | Gemini (postacie, tła, przedmioty), wycinanie tła: remove.bg lub Photopea | subskrypcja Gemini Pro |
| Klaskanie | Web Audio API, na urządzeniu | nowy |
| Dźwięki | YAMNet, na urządzeniu | później |
| Ruch | MediaPipe (kamera, tylko lokalnie) | później |

## Co przenieść z English Agent

Kopiujemy i dopasowujemy, bez wspólnej zależności między repo:

- wywołania OpenAI (TTS, STT) i `promptLoader`; Realtime raczej niepotrzebny
- klient Supabase, wzorzec RLS, eksport i usuwanie konta (RODO)
- limity i rate limiting z `DemoStore`, jeśli powstanie tryb demo
- konfiguracja PWA, Sentry, Vitest, Playwright, CI, husky
- logika SM-2 uproszczona do „Mądrych powtórek” (1, 3, 7 dni)
- słownictwo z `data/flashcards/A1` (kolory, jedzenie, zwierzęta) po przycięciu do poziomu 5-latka

Nie przenosimy: poziomów CEFR, testu poziomującego, gramatyki, QA Panelu, czatu nauczyciela.

## Etapy

1. **Prototyp świąteczny (grudzień 2026)** — jedna misja z Pipem i Mumbo, statyczna scena, animacje z kodu, test na synu.
2. **MVP** — Pip i Mumbo, 2 rejony wyspy, zadania Pokaż mi, Powiedz mi, Nakarm Mumbo i Klaśnij, prosty panel rodzica.
3. **v2** — Naśladuj dźwięk, kolekcja nagród, przejście na Rive; kolejni członkowie ekipy dołączają po jednym na sezon (zima Bongo, wiosna Lulu, lato Wobi i Tiki).
4. **v3** — piosenki i ruch, nowe wyspy co tydzień, ewentualnie rozpoznawanie ruchu z kamery.

## Pomysły na rozwój

Najmocniejszy pomysł to misja dla rodzica: przenosi słówka z tabletu do prawdziwego życia i pokazuje rodzicowi, że aplikacja działa.

| Pomysł | Na czym polega | Co daje |
| --- | --- | --- |
| Misja dla rodzica | po sesji jedno zadanie na dziś, np. przy kolacji „What color is your cup?” | nauka w realnym życiu, rodzic widzi efekt i nie rezygnuje z subskrypcji |
| Bajka na dobranoc | krótka historyjka opowiadana przez członka ekipy, z dzisiejszymi słówkami | powtórka w spokojnej porze, rytuał dnia |
| Mądre powtórki | słówka wracają po 1, 3 i 7 dniach | trwałe zapamiętywanie bez nudy |
| Ekipa zna imię dziecka | postacie zwracają się po imieniu lub ksywce | silniejsza więź z ekipą |
| Wydarzenia sezonowe | Święta, Halloween, lato: nowe słówka i dekoracje bazy | powód do powrotu, aplikacja „żyje” |
| Karty do wydruku | rodzic drukuje obrazki ze słówkami tygodnia | zabawa poza ekranem, dobre wrażenie u rodziców |
| Dyplom | dyplom do wydruku po ukończeniu wyspy | duma dziecka, coś do pokazania dziadkom |
| Tryb rodzeństwa | dwoje dzieci gra razem na zmianę | więcej rodzin, mniej kłótni o tablet |
| Tryb offline | sesje dnia dostępne bez internetu (np. w samochodzie) | wygoda, mniej zapytań do API |

## Koszty i cena

Szacunkowy koszt API to poniżej 1 USD na dziecko miesięcznie, więc subskrypcja za 20–30 zł daje zdrową marżę. To przybliżenie — przed startem trzeba je policzyć na logach z English Agent, bo ceny API się zmieniają.

- **Głosy postaci** — nagrane raz i odtwarzane z plików, koszt prawie zerowy.
- **Rozpoznawanie mowy** — główny koszt, ale dziecko mówi krótkie fragmenty, więc to około godziny nagrań miesięcznie.
- **Serwer i Supabase** — koszt stały, rozłożony na wszystkich użytkowników.

**Narzędzia:** grafiki w Gemini (subskrypcja Pro już jest), animacje na start z kodu za darmo. Rive Cadet (ok. 9 USD/mies.) dopiero przy pełnej aplikacji, ElevenLabs Starter (ok. 6 USD/mies.) opcjonalnie na lepsze głosy.

## Prywatność i RODO

Głos dziecka to dane osobowe, więc aplikacja podlega RODO nawet bez kamery. Przed startem politykę prywatności powinien sprawdzić specjalista od RODO.

- **Konto i zgoda rodzica** — w Polsce dziecko poniżej 16 lat samo zgody nie daje.
- **Bez przechowywania nagrań** — audio idzie do rozpoznania mowy i znika; zapisywany jest tylko wynik (np. „cat — zaliczone”).
- **Umowa z dostawcą API** — umowa powierzenia danych, brak trenowania na nagraniach, sprawdzone miejsce przechowywania danych (transfer poza UE to osobny temat).
- **Minimum danych o dziecku** — imię lub ksywka i wiek, bez nazwisk i zdjęć.
