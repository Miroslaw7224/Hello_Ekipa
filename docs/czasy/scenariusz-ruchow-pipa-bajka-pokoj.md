# Scenariusz ruchów Pipa: „Czarodziejska choinka Pipa” (do animacji w Blenderze)

Źródła: czasy słów z nagrań (Whisper, `docs/czasy/slowa.json`) i harmonogram klipów (`content/ruchy.json`). Czas liczony od początku każdego nagrania, w sekundach. Ruchy odpowiadają klipom gry: **wave** = macha ręką, otwarty uśmiech; **talk** = mówi: lekki ruch głowy i pyszczka, spokojny oddech; **think** = zamyślenie: głowa lekko w bok, łapa przy brodzie; **point** = wskazuje łapą na przedmiot, patrzy na niego; **happy** = radość: podskok, uśmiech, ogon macha; **celebrate** = świętowanie: ręce w górę, podskoki; **listen** = słucha: przechyla głowę, uszy do przodu; **idle** = spokojne stanie, oddech.
Uwaga: kolumna „słowa” to to, co usłyszał Whisper, więc bywa przekręcona (np. „foinka” = „choinka”); liczą się czasy.
Przerwy między nagraniami w kroku: ok. 0,3 s ciszy (postać wraca do `idle`).

## Krok 1: kwestia (poza kroku: wave)

**Nagranie 1** (pl): „Cześć! Jestem Pip!”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Cześć! | wave |
| 1–2 s | Jestem | wave |
| 2–3 s | Pip. | wave |

Łącznie ok. 3.1 s.

## Krok 2: kwestia (poza kroku: idle)

**Nagranie 1** (pl): „Jutro Wigilia, a nasza choinka jest jeszcze ciemna. Rozświetlimy ją czarami!”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Jutro Wigilia, | talk |
| 1–2 s | a nasza | talk |
| 2–3 s | foinka jest | talk |
| 3–4 s | jeszcze ciemna. | talk |
| 4–5 s | Rozsztyjmy | think |
| 5–6 s | ją czarami! | think |
| 6–7 s | … | think |
| 7–8 s | … | think |

Łącznie ok. 7.4 s.

## Krok 3: polecenie (poza kroku: idle)

**Nagranie 1** (pl): „Pokaż, gdzie jest choinka!”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Pokaż, gdzie | point |
| 1–2 s | jest choinka. | point |
| 2–3 s | … | point |

Łącznie ok. 2.6 s.

## Krok 3: pochwała (poza kroku: happy)

**Nagranie 1** (pl): „Brawo! To jest choinka.”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Brawo! To | happy |
| 1–2 s | jest choinka. | point |
| 2–3 s | … | point |

**Nagranie 2** (pl): „Po angielsku:”

| sekunda | słowa | ruch |
|---|---|---|
| 3–4 s | Po angielsku? | think |
| 4–5 s | … | think |
| 5–6 s | … | think |

**Nagranie 3** (en): „Christmas tree”
- brak nagrania i czasów (gra czyta syntezatorem); zaplanuj ok. 1 s, ruch: talk

**Nagranie 4** (pl): „Powiedz:”

| sekunda | słowa | ruch |
|---|---|---|
| 7–8 s | Podjesz. | talk |

**Nagranie 5** (en): „Christmas tree!”
- brak nagrania i czasów (gra czyta syntezatorem); zaplanuj ok. 1 s, ruch: talk

Łącznie ok. 9.4 s.

## Krok 4: polecenie (poza kroku: idle)

**Nagranie 1** (pl): „Pokaż prezent!”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Pokaż prezent. | point |
| 1–2 s | … | point |

Łącznie ok. 1.5 s.

## Krok 4: pochwała (poza kroku: happy)

**Nagranie 1** (pl): „Brawo! To jest prezent.”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Brawo! | happy |
| 1–2 s | To jest prezent! | point |
| 2–3 s | … | point |

**Nagranie 2** (pl): „Po angielsku:”

| sekunda | słowa | ruch |
|---|---|---|
| 3–4 s | Po angielsku? | think |
| 4–5 s | … | think |
| 5–6 s | … | think |

**Nagranie 3** (en): „gift”

| sekunda | słowa | ruch |
|---|---|---|
| 6–7 s | Gift. | talk |

**Nagranie 4** (pl): „Powiedz:”

| sekunda | słowa | ruch |
|---|---|---|
| 6–7 s | Podjesz. | talk |

**Nagranie 5** (en): „gift!”

| sekunda | słowa | ruch |
|---|---|---|
| 7–8 s | Gift. | talk |

Łącznie ok. 8.1 s.

## Krok 5: polecenie (poza kroku: idle)

**Nagranie 1** (pl): „Coś się błyszczy! Pokaż gwiazdkę!”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Coś się błyszczy! | surprised |
| 1–2 s | … | surprised |
| 2–3 s | Pokaż gwiazdkę! | point |
| 3–4 s | … | point |

Łącznie ok. 3.8 s.

## Krok 5: pochwała (poza kroku: happy)

**Nagranie 1** (pl): „Brawo! To jest gwiazdka.”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Brawo! To | happy |
| 1–2 s | jest gwiazdka! | happy |
| 2–3 s | … | happy |

**Nagranie 2** (pl): „Po angielsku:”

| sekunda | słowa | ruch |
|---|---|---|
| 3–4 s | Po angielsku? | think |
| 4–5 s | … | think |
| 5–6 s | … | think |

**Nagranie 3** (en): „star”

| sekunda | słowa | ruch |
|---|---|---|
| 6–7 s | Thank you. | talk |
| 7–8 s | … | talk |
| 8–9 s | … | talk |
| 9–10 s | … | talk |
| 10–11 s | … | talk |
| 11–12 s | … | talk |
| 12–13 s | … | talk |
| 13–14 s | … | talk |
| 14–15 s | … | talk |
| 15–16 s | … | talk |
| 16–17 s | … | talk |
| 17–18 s | … | talk |
| 18–19 s | … | talk |
| 19–20 s | … | talk |
| 20–21 s | … | talk |
| 21–22 s | … | talk |
| 22–23 s | … | talk |
| 23–24 s | … | talk |
| 24–25 s | … | talk |
| 25–26 s | … | talk |
| 26–27 s | … | talk |
| 27–28 s | … | talk |
| 28–29 s | … | talk |
| 29–30 s | … | talk |
| 30–31 s | … | talk |
| 31–32 s | … | talk |
| 32–33 s | … | talk |
| 33–34 s | … | talk |
| 34–35 s | … | talk |
| 35–36 s | … | talk |

**Nagranie 4** (pl): „Powiedz:”

| sekunda | słowa | ruch |
|---|---|---|
| 36–37 s | Podjesz. | talk |

**Nagranie 5** (en): „star!”

| sekunda | słowa | ruch |
|---|---|---|
| 37–38 s | Thank you. | talk |
| 38–39 s | … | talk |
| 39–40 s | … | talk |
| 40–41 s | … | talk |
| 41–42 s | … | talk |
| 42–43 s | … | talk |
| 43–44 s | … | talk |
| 44–45 s | … | talk |
| 45–46 s | … | talk |
| 46–47 s | … | talk |
| 47–48 s | … | talk |
| 48–49 s | … | talk |
| 49–50 s | … | talk |
| 50–51 s | … | talk |
| 51–52 s | … | talk |
| 52–53 s | … | talk |
| 53–54 s | … | talk |
| 54–55 s | … | talk |
| 55–56 s | … | talk |
| 56–57 s | … | talk |
| 57–58 s | … | talk |
| 58–59 s | … | talk |
| 59–60 s | … | talk |
| 60–61 s | … | talk |
| 61–62 s | … | talk |
| 62–63 s | … | talk |
| 63–64 s | … | talk |
| 64–65 s | … | talk |
| 65–66 s | … | talk |
| 66–67 s | … | talk |

Łącznie ok. 67.1 s.

## Krok 6: polecenie (poza kroku: idle)

**Nagranie 1** (pl): „Słyszę dzwoneczek! Pokaż dzwonek!”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Słyszę dzwoneczek. | listen |
| 1–2 s | … | listen |
| 2–3 s | Polkaż dzwonek. | point |
| 3–4 s | … | point |

Łącznie ok. 3.7 s.

## Krok 6: pochwała (poza kroku: happy)

**Nagranie 1** (pl): „Brawo! To jest dzwonek.”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Brawo! | happy |
| 1–2 s | To jest dzwonek! | point |
| 2–3 s | … | point |

**Nagranie 2** (pl): „Po angielsku:”

| sekunda | słowa | ruch |
|---|---|---|
| 3–4 s | Po angielsku? | think |
| 4–5 s | … | think |
| 5–6 s | … | think |

**Nagranie 3** (en): „bell”

| sekunda | słowa | ruch |
|---|---|---|
| 6–7 s | Bell | talk |
| 7–8 s | … | talk |

**Nagranie 4** (pl): „Powiedz:”

| sekunda | słowa | ruch |
|---|---|---|
| 7–8 s | Podjesz. | talk |

**Nagranie 5** (en): „bell!”

| sekunda | słowa | ruch |
|---|---|---|
| 8–9 s | Bell | talk |
| 9–10 s | … | talk |

Łącznie ok. 9.7 s.

## Krok 7: polecenie (poza kroku: idle)

**Nagranie 1** (pl): „Wesołych Świąt po angielsku to”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Wesołych Świąt | think |
| 1–2 s | po angielsku | think |
| 2–3 s | to... | think |
| 3–4 s | … | think |
| 4–5 s | … | think |

**Nagranie 2** (en): „Merry Christmas!”

| sekunda | słowa | ruch |
|---|---|---|
| 4–5 s | Merry Christmas! | talk |
| 5–6 s | … | talk |
| 6–7 s | … | talk |

**Nagranie 3** (pl): „Powiedz:”

| sekunda | słowa | ruch |
|---|---|---|
| 7–8 s | Podjesz. | talk |

**Nagranie 4** (en): „Merry Christmas!”

| sekunda | słowa | ruch |
|---|---|---|
| 8–9 s | Merry Christmas! | talk |
| 9–10 s | … | talk |
| 10–11 s | … | talk |

Łącznie ok. 10.3 s.

## Krok 8: kwestia (poza kroku: celebrate)

**Nagranie 1** (pl): „Patrz, choinka świeci! Dziękuję za pomoc! Oto Twoja naklejka!”

| sekunda | słowa | ruch |
|---|---|---|
| 0–1 s | Patrz, | celebrate |
| 1–2 s | choinka świeci. | celebrate |
| 2–3 s | Dziękuję | celebrate |
| 3–4 s | za pomoc. Oto | celebrate |
| 4–5 s | twoja naklejka. | celebrate |
| 5–6 s | … | celebrate |
| 6–7 s | … | celebrate |

Łącznie ok. 6.4 s.
