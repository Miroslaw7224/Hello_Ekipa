# Pip jako kukiełka 2D (zamiast klipów wideo) — design

Data: 2026-12-20. Projekt: Ekipa Hello. Status: po review agy (2026-12-20), poprawiony; wykonanie zlecone przez użytkownika („spec → review agy → wykonanie”).

## Po co

Dziś Pip to osobne klipy mp4 na pozę (talk, think, point, wave…), generowane w Google Flow i przełączane w `src/features/misja/Postac.tsx`.
Skutki, które użytkownik widzi i które go denerwują:

- **przeskoki** przy zmianie pozy: każdy klip ma inną pozę startową, a gra tnie z jednego na drugi (wyrównanie kadrów 2026-12-20 usunęło skoki położenia, ale nie cięcia ruchu);
- **inny wygląd** w różnych klipach (każdy klip to osobny obrazek z Flow: ogon raz z lewej, raz z prawej, inne uszy);
- **usta niezgrane z mową**: ruch ust jest wtopiony w klip `talk` i nie zależy od słów;
- filmy z Blendera odpadają, bo nie wiadomo, kiedy dziecko odpowie: postać musi umieć czekać dowolnie długo i ruszyć od razu.

Cel: **jedna postać złożona z części, animowana na żywo w przeglądarce**: zawsze ten sam wygląd, płynne przejścia między ruchami, usta zgrane z nagraniem, oddech i mruganie zawsze w tle.

## Decyzje użytkownika (2026-12-20)

- 2D, nie 3D. Bez kredytów i nowych kont bez zgody.
- Brakujące części postaci (np. kształty ust, zamknięte oczy, łapa w innej pozie) użytkownik dorabia w **Google Flow**.
- Postać ma być budowana jako postać, nie jako filmiki; filmy renderowane z Blendera odpadają (czas odpowiedzi dziecka jest nieznany).
- Darmowe narzędzia. Lip-sync przez **Rhubarb Lip Sync** (darmowy, licencja MIT).

## Decyzje wykonawcy (do sprawdzenia przez użytkownika)

- **Droga A: kukiełka w kodzie gry** (bez Spine/Rive/Blendera jako edytora). Powód: ruchy Pipa są proste (oddech, mruganie, mówienie, machanie, wskazywanie, myślenie, radość), całość zostaje w repo, każdy ruch da się zmierzyć testem, zero licencji. Plan B, gdy ruchy w kodzie okażą się za sztywne: Blender jako edytor + eksport glTF + odtwarzanie w grze (three.js, `AnimationMixer.crossFadeTo`).
- **Rysowanie: jeden `<canvas>` 2D** (bez PixiJS/WebGL). Pozycje części liczy w czystym JS kinematyka prosta (rodzic → dziecko: macierz obrotu/skali/przesunięcia), a pętla `requestAnimationFrame` rysuje obrazki w kolejności z `rig.json`. Powód (review agy): zagnieżdżony DOM tworzy konteksty nakładania (łamie z-index, np. łapa przed głową przy „think”), a podmiana `img.src` miga w Safari; canvas z wcześniej zdekodowanymi obrazkami nie ma tych problemów i jest tani na iPadzie mini 5 (kilkanaście `drawImage` na klatkę, bez `getImageData`). Cień jak dziś (`filter: drop-shadow` na canvasie).
- Bez siatek (mesh) w etapie 1; ogon z 2–3 segmentów obracanych z opóźnieniem daje miękki ruch. Mesh dopiero, gdy użytkownik uzna to za potrzebne.
- Tylko Pip. Mumbo zostaje na klipach wideo, dopóki Pip nie zda egzaminu.

## Jak to działa

### Części (assety)

Katalog `public/postacie/pip-kukielka/`: PNG z przezroczystością, jedna skala, ten sam styl. Minimum:

| Część | Pliki |
|---|---|
| tułów z nogami i kamizelką | `tulow.png` |
| głowa bez oczu i ust | `glowa.png` |
| oczy | `oczy-otwarte.png`, `oczy-zamkniete.png` (opcjonalnie `oczy-radosc.png`) |
| usta (wizemy Rhubarba) | `usta-A.png` … `usta-F.png`, `usta-X.png` (cisza/zamknięte); G i H opcjonalnie (mapowane na najbliższe) |
| uszy | `ucho-l.png`, `ucho-p.png` |
| ramię + przedramię z dłonią, lewe i prawe | `ramie-l.png`, `przedramie-l.png`, `ramie-p.png`, `przedramie-p.png` |
| dłoń wskazująca (wariant przedramienia) | `przedramie-p-wskazuje.png` |
| ogon w 2–3 segmentach | `ogon-1.png`, `ogon-2.png`, `ogon-3.png` |

Części zachodzą na siebie w stawach (zaokrąglone końce), żeby przy obrocie nie było dziur.
**Źródło:** jeden obrazek Pipa z przodu (np. klatka `talk`), rozcięty na warstwy; zasłonięte fragmenty i brakujące kształty (usta, zamknięte oczy, dłoń wskazująca) dorabia użytkownik w Google Flow na podstawie tego samego obrazka. Rozcięcie i wyrównanie robi skrypt (`sharp`, już w projekcie) z maskami narysowanymi raz; dokładny sposób rozcięcia zostaje wykonawcy.

`public/postacie/pip-kukielka/rig.json`: dla każdej części plik, rodzic, punkt zaczepienia (staw) w układzie rodzica, kolejność warstw (z-index). Walidacja przez zod przy wczytaniu.

### Poza, ruch, mieszanie

- **Poza** = zestaw wartości na część: kąt, przesunięcie x/y, skala osobno X i Y (squash & stretch przy radości, zdziwieniu, oddechu), wariant obrazka (np. oczy zamknięte, przedramię wskazujące).
- **Układ współrzędnych `rig.json`**: piksele obrazka źródłowego (wspólny kadr 540×540 jak dzisiejsze klipy po wyrównaniu); kukiełka skaluje się do wysokości kontenera tak jak dziś wideo (`wys`, `SKALA_WIDEA` w `Postac.tsx`), stopy w tym samym miejscu.
- **Ruch (gest)** = ścieżki klatek kluczowych w czasie (ms → poza części), z krzywymi ease; ruch zaczyna się i kończy w **pozie neutralnej** albo w pozie „trzymanej” (np. wskazanie trwa, dopóki trwa zdanie).
- **Mikser**: zmiana ruchu nie tnie; przez 200–300 ms miesza bieżącą pozę z nową (interpolacja z ease; kąty najkrótszą drogą w zakresie −180..180°). Zmiana w trakcie mieszania zaczyna nowe mieszanie od pozy aktualnie widocznej, więc nie ma skoku nawet przy szybkich zmianach.
- **Uszy i ogon**: tłumiona sprężyna (nie stałe opóźnienie), żeby ruch wtórny był miękki.
- **Czas pętli**: krok czasu na klatkę ucinany do 50 ms (po pauzie DEV, zmianie karty, zacięciu), żeby nic nie przeskoczyło.
- **Warstwy grające naraz**: (1) ciało — gest; (2) oddech — stałe, addytywne (tułów i głowa lekko w górę i w dół, okres ok. 3–4 s); (3) twarz — mruganie co 2–6 s losowo; (4) usta — wizemy z lip-syncu albo `X` w ciszy; (5) wtórny ruch — uszy i ogon z opóźnieniem względem głowy i tułowia.
- Wariant obrazka (np. przedramię zwykłe → wskazujące) przełącza się w środku mieszania, gdy część jest w ruchu (mniej widoczne niż na stojąco).

### Skąd gra wie, jaki ruch

Bez zmian w treści bajek: dalej `stan.poza` z kroków i plan ruchów z `content/ruchy.json` (`planDla` w `lib/ruchy/dobierzRuchy.ts`).
Nazwy klipów mapujemy na ruchy kukiełki: `idle`/`idle2` → stanie (oddech + mruganie, idle2 = lekkie rozejrzenie się), `talk` → mówienie (lekki ruch głowy), `think` → łapa pod brodą, `point` → wskazanie, `wave` → machanie, `happy`/`celebrate` → radość / obie łapy w górze, `listen`/`scan` → słuchanie (głowa przechylona), `surprised`, `oops`, `bored`, `eat` → odpowiednie ruchy (te mniej ważne mogą w etapie 1 mapować się na najbliższy istniejący).
**Zegar ruchów:** plan z `ruchy.plan` (`od` w ms nagrania) kukiełka czyta z tego samego zegara mowy co usta (niżej), a nie przez `setTimeout` jak `Postac.tsx` dziś. Dzięki temu pauza DEV (`suspend` dźwięku) zatrzymuje gesty i usta razem, bez rozjazdu.
`MIN_KLIP_MS` (900 ms, „bo nowe wideo miga”) działa w generatorze `content/ruchy.json` (`lib/ruchy/dobierzRuchy.ts`), więc dla Pipa jest już „wypalony” w pliku. Kukiełka go nie potrzebuje: w etapie 3 generator dostaje parametr na postać i `content/ruchy.json` jest generowany ponownie (bez wymuszonego przeplatania talk→think, jeśli okaże się zbędne).

### Usta (lip-sync)

- Skrypt `scripts/usta.mjs`: dla każdego mp3 Pipa z `public/glosy/pip/` → wav (`ffmpeg-static`, jest w projekcie) → **Rhubarb** z `-r phonetic --extendedShapes ""` (tylko A–F i X) → filtr: kształt krótszy niż ok. 70 ms łączony z sąsiednim (Rhubarb na polskim i wysokim głosie migocze) → **jeden plik** `content/usta/pip.json` (klucz = ścieżka nagrania, wartość = lista `{ od, do, ksztalt }` w sekundach), importowany jak `content/ruchy.json`, bez pobierania w trakcie gry. Uruchamiany ręcznie po zmianie nagrań, wynik w repo. Binarka Rhubarba (Linux x86_64, MIT) z wydania na GitHubie do `scripts/bin/` (w .gitignore).
- **Zegar mowy w `Dzwiek`**: przy `zrodlo.start()` zapisuje `{ klucz nagrania, startCtx = ctx.currentTime, odSek = g.od }` (zerowane w `onended` i `zatrzymaj`); metoda `pozycjaMowy(): { klucz, ms } | null` liczy `(ctx.currentTime − startCtx + odSek) · 1000`. `suspend` zatrzymuje `ctx.currentTime`, więc pauza zatrzymuje usta i gesty.
- **Przekazanie do kukiełki**: `Postac` nie zna dziś ani `Dzwiek`, ani nagrania (`Stan["ruchy"]` ma tylko `{ n, plan, startMs }`). Dokładamy: klucz nagrania w `Stan["ruchy"]` (z `naSegment` w `MisjaApp`) i dostęp do zegara (`pozycjaMowy`) przez React Context ustawiany w `MisjaApp`.
- **Bez mp3** (tryb `cisza`, synteza mowy `speechSynthesis`, brak wpisu w `pip.json`): proceduralne otwieranie i zamykanie ust (bez analizy głośności, synteza jej nie daje), dopóki `mowi` jest true.
- Lip-sync działa dla każdego `mowi = true`, niezależnie od pozy (dziś `gada` w `Postac.tsx` ogranicza plan do pozy idle i happy; dla ust tego ograniczenia nie ma).

### Integracja

- Nowy komponent `src/features/misja/PipKukielka.tsx` + logika w `lib/kukielka/` (poza, mikser, gesty, wizemy; czyste funkcje, bez DOM — testowalne).
- `Postac.tsx`: dla `postac === "pip"` renderuje kukiełkę zamiast warstw wideo, z tymi samymi propsami (`poza`, `mowi`, `ruchy`, `x`, `wys`). Przełącznik na czas przejścia: w trybie DEV opcja „kukiełka / wideo”, żeby porównać; po akceptacji kukiełka domyślnie, klipy wideo Pipa do `archiwum/`.
- Pauza deweloperska: gesty i usta stoją same (zegar dźwięku), a oddech, mruganie i sprężyny stoją, gdy `<html>` ma klasę `dev-pauza` (pętla sprawdza ją co klatkę).
- Wejście na scenę (`anim-wejscie`) zostaje na kontenerze.
- `Scena` odmontowuje `Postac` przy zmianie sceny (`key={stan.scena + p.postac}`): obrazki i `rig.json` w pamięci podręcznej modułu (raz zdekodowane), do czasu wczytania widać `idle.png`.
- Przy kukiełce `Postac` nie pobiera z góry klipów mp4 Pipa.
- Karty przygód (`Ekrany`) dalej pokazują statyczny `idle.png` (bez dźwięku i kukiełki).
- Poza `tasting` (`WIDEO.pip.tasting = "eat"`) mapuje się na ruch „jedzenie” albo najbliższy.

## Cele, nie-cele, anty-cele

- **Cele:** ten sam wygląd w każdej klatce; zero cięć przy zmianie ruchu; usta zgrane z mp3; dowolnie długie czekanie bez pętli, którą widać; płynnie na iPadzie mini 5.
- **Nie-cele (teraz):** Mumbo; edytor ruchów w UI; mesh; zmiana treści bajek i scenariusza ruchów; 3D; płatne narzędzia.
- **Anty-cele (porażka, nawet jeśli „działa”):** widoczne szwy lub dziury w stawach; postać wyglądająca jak kukiełka z tektury (sztywne, liniowe ruchy bez ease i bez ruchu wtórnego); spadek płynności na iPadzie; usta „kłapiące” niezależnie od słów.

## Jak sprawdzimy, że działa (sędzia)

1. **Ciągłość (test jednostkowy):** dla każdej pary ruchów A→B przy zmianie w losowej chwili różnica pozy między kolejnymi klatkami (60 fps) nie przekracza 2,5° kąta i 1% wysokości postaci przesunięcia; brak `NaN`; żadna część nie znika (zawsze jest obrazek).
2. **Usta (test jednostkowy):** dla `content/usta/pip/*.json` kształt ust w czasie t odpowiada przedziałowi z pliku; w ciszy `X`.
3. **Wygląd:** wszystkie części pochodzą z jednego zestawu plików; zbliżenia (głowa, stawy łap, ogon) w pełnej rozdzielczości oraz krótki film ruchu idle → wave → talk → point pokazane użytkownikowi; werdykt należy do niego (wykonawca wypisuje widoczne wady, nie ocenia „dobre”).
4. **Płynność:** w Chrome z dławieniem CPU 4× pętla mieści się w budżecie klatki (pomiar `performance`); przed archiwizacją klipów mp4 krótki test na prawdziwym iPadzie (za zgodą użytkownika), bo Safari ≠ Chrome.
5. **Na żywo:** użytkownik ogląda bajkę `bajka-pokoj` z nakładką uwag (klawisz U) i zgłasza miejsca; zero zgłoszeń „przeskok/znikanie” = zaliczone.

## Etapy (z bezpiecznikiem czasu)

1. **Próba (ok. 3 h, wyrzucalna):** 5–6 części wyciętych szybko z istniejącego kadru `talk` (tułów z nogami, głowa, oczy otwarte/zamknięte, 2–3 kształty ust, jedna łapa; bez Flow), kukiełka na scenie: oddech, mruganie, machanie z neutralnej i z powrotem, usta z ręcznie wpisanego pliku wizemów dla jednego mp3 (bez instalacji Rhubarba). Osobno, 15 min: Rhubarb na jednym polskim mp3 i ocena jakości. Egzamin: punkty 1 i 2 z „sędziego” + zbliżenia i krótki film dla użytkownika. Nie przeszło → stop i rozmowa (plan B: Blender + glTF).
2. **Assety z Flow:** użytkownik dorabia brakujące części według listy; skrypt wyrównuje je do `rig.json`.
3. **Ruchy:** wszystkie ruchy z mapowania, z ease i ruchem wtórnym.
4. **Lip-sync:** skrypt Rhubarba dla wszystkich nagrań Pipa + odczyt pozycji mowy w `Dzwiek`.
5. **Integracja i porównanie** (przełącznik DEV), potem kukiełka domyślnie; klipy do archiwum.

## Ryzyka

- **Rozcięcie obrazka**: zasłonięte fragmenty (ramię pod tułowiem, szyja pod głową) trzeba dorysować; bez tego dziury w stawach. Mitygacja: Flow + zakładki w stawach.
- **Spójność części z Flow**: każda generacja może mieć trochę inny styl (to ten sam problem co z klipami, w mniejszej skali). Mitygacja: dorabiać tylko małe części na bazie tego samego obrazka; odrzucać niespójne.
- **Rhubarb dla polskiego** w trybie phonetic bywa nieprecyzyjny; dla dziecka 5–6 lat wystarczy, poprawki ręczne w JSON przy pojedynczych słowach.
- **Sztywność ruchów w kodzie**: mitygacja ease, anticipation, ruch wtórny; gdy nie wystarczy — plan B.

## Zostawione wykonawcy

Format `rig.json` i ścieżek ruchu, krzywe ease, dokładne kąty póz, sposób wycinania warstw, wybór progów w testach (w granicach powyżej), nazwy plików pomocniczych.
