# Szablon kolejności w bajce (spójny układ scen)

Stan na 2026-12-22. Źródło: przegląd bajki 1 („Czarodziejska choinka Pipa”) zrobiony przez autora i uwagi z 2026-12-22. Każda nowa bajka ma przejść ten szablon, żeby kolejność i wygląd nie były przypadkowe.
To jest specyfikacja: sprawdź ją w `content/missions/*.json` i w silniku (`src/features/misja/`), zanim uznasz, że bajka ją spełnia.

## Zasady (dla każdej bajki)

1. **Start sceny:** widać tylko główny przedmiot sceny (w bajce 1: choinka). Reszta pojawia się dopiero w swoim kroku. Główny przedmiot jest trochę mniejszy, żeby zostało miejsce na dodatki.
2. **Dotknięcie przedmiotu = tylko puls:** przedmiot na chwilę się powiększa i wraca w tym samym miejscu. Żadnego ruchu po ekranie, obrotu ani skoku.
3. **Jeden przedmiot na raz:** nowy przedmiot pojawia się dopiero po zakończeniu kwestii poprzedniego kroku. Nic nie pokazujemy „na zapas” (np. gwiazdka przed swoim krokiem).
4. **Przedmiot do przeniesienia:** od razu po dotknięciu przesuwa się prosto na swoje miejsce docelowe (`efektOdDotyku: "przenosi"`; w bajce 1: prezent pod choinkę, gwiazdka na czubek, dzwonek na gałąź). Bez łuku i obrotu; obiekt główny w tym czasie stoi w miejscu.
5. **Ozdoby nie czekają na koniec kroku:** trafiają na obiekt główny już po dotknięciu, przed pochwałą i słowem dziecka. Następny przedmiot nadal pojawia się dopiero w swoim kroku.
6. **Każdy pokazany przedmiot ma rolę w finale:** nic nie zostaje „luzem”. Po rozpoznaniu przedmiot ląduje w swoim miejscu końcowym.
7. **Finał:** po kwestii końcowej (bajka 1: **Merry Christmas**) wszystkie przedmioty stoją na swoich miejscach, a efekt końcowy (bajka 1: lampki) dochodzi dopiero po wypowiedzeniu frazy. Elementy rozmieszczone równo i nie nachodzą na siebie.

## Szablon kroku (wypełnij dla każdego przedmiotu)

| Krok | Co widać na starcie kroku | Reakcja po dotknięciu | Po zamknięciu tematu | Miejsce końcowe |
| --- | --- | --- | --- | --- |
| (nazwa słowa) | (które przedmioty już są) | puls / przeniesienie na miejsce | (np. wskakuje na obiekt główny) | (gdzie stoi w finale) |

## Bajka 1: Czarodziejska choinka Pipa (wzorzec)

| Krok | Co widać na starcie kroku | Reakcja po dotknięciu | Po zamknięciu tematu | Miejsce końcowe |
| --- | --- | --- | --- | --- |
| Christmas tree | tylko choinka (bez prezentu i dzwonka), nieco zmniejszona | puls choinki w miejscu | po zakończeniu kwestii pojawia się prezent | stoi na swoim miejscu |
| gift | choinka i prezent (bez gwiazdki) | prezent przenosi się pod choinkę; choinka się nie rusza | dopiero teraz pojawia się gwiazdka | pod choinką |
| star | choinka, prezent pod choinką, gwiazdka | gwiazdka przenosi się na czubek choinki | pojawia się dzwonek | na czubku choinki |
| bell | choinka z gwiazdką i prezentem, pojawia się dzwonek | dzwonek przenosi się na choinkę | dochodzą pozostałe dzwonki, łącznie ok. 5 sztuk | na choince (ok. 5 sztuk) |
| Merry Christmas | prezent pod choinką, gwiazdka na choince, dzwonki na choince | (kwestia końcowa, dziecko mówi frazę) | po frazie na choince pojawiają się lampki | lampki i dzwonki równo rozłożone, lampki nie nachodzą na dzwonki |

## Kontrola przed uznaniem bajki za gotową

- Na starcie jest tylko główny przedmiot (nic nie wystaje przed swoim krokiem)?
- Dotknięcie każdego przedmiotu daje tylko puls albo przeniesienie na miejsce docelowe?
- Przedmioty pojawiają się po jednym, po skończonej kwestii poprzedniego?
- Każdy rozpoznany przedmiot ma miejsce końcowe i tam trafia?
- Finał pokazuje wszystkie przedmioty na miejscach, a efekt końcowy dopiero po frazie końcowej?
- Rozmieszczenie ozdób jest równe i bez nakładania?
