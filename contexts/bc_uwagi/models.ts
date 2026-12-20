/** Uwaga z nakładki deweloperskiej, gotowa do zapisu. */
export interface Uwaga {
  komentarz: string;
  /** Kadr ekranu z zaznaczeniem (data URL PNG); brak, gdy przeglądarka nie dała zrzutu karty. */
  obraz?: string;
  /** Stan bajki w chwili pauzy: misja, krok, klipy wideo, elementy w ramce. */
  kontekst: Record<string, unknown>;
}
