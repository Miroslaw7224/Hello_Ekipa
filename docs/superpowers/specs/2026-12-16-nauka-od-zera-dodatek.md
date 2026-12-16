# Dodatek do specu: nauka od zera i „mowa jak czary”

Data: 2026-12-16 · Dotyczy: [prototyp-swiateczny-design.md](2026-12-16-prototyp-swiateczny-design.md) · Decyzja użytkownika (po pierwszym teście: „zwykłe powtarzanie, bez szału”).

## Zmiana założeń

1. **Dziecko zna 0 słów po angielsku.** Postać mówi po polsku: co robić i co to znaczy. Po angielsku pada tylko słowo do nauki (krótko, wyraźnie, dwa razy), a dziecko je powtarza. Długie angielskie zdania („Where is the tree? Show me!”) odpadają.
2. **Mowa jak czary.** Powiedzenie słowa daje widoczny skutek na ekranie; siła skutku zależy od głośności (mikrofon już ją mierzy; nic nie jest zapisywane). Pierwszy efekt: `snieg` (śnieżyca po słowie „snow”).
3. **Wzór pętli słowa:** polskie polecenie → dotyk → „Brawo! To jest [en] / Po angielsku … to [en] / Powiedz głośno: [en]” → okno słuchania → efekt → nagroda.

## Zrobione (próbka)

Format mowy: tekst (angielski) albo lista segmentów `{ jez: "pl"|"en", tekst }`; pliki mp3: angielskie `/glosy/<postac>/<nazwa>.mp3`, polskie `/glosy/<postac>/pl-<nazwa>.mp3`. Krok `znajdz_i_powiedz` ma pole `efekt`. Przerobiony tylko krok „snow”; reszta misji czeka na akceptację próbki.

## Do zrobienia po akceptacji próbki

Przerobić pozostałe pętle (bombki lecą na choinkę po słowie koloru, przeciąganie bombek, pierniczek i mleko, śmieszne reakcje Mumbo), polskie „Brawo!” w frazach nagrody, tłumaczenie znaczenia przy każdym słowie.
