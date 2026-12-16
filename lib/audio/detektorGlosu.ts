export interface OpcjeDetektora {
  /** Próg głośności (RMS 0..1). */
  prog: number;
  /** Tyle ms głośność musi się trzymać nad progiem, żeby uznać, że to mowa. */
  minMs?: number;
  /** Tyle ms po dotyku ekranu nasłuch jest wstrzymany (stuknięcie palcem to nie mowa). */
  blokadaPoDotykuMs?: number;
  /** Krótkie dołki w głośności (przerwa między sylabami) do tylu ms nie przerywają mowy. */
  tolerancjaMs?: number;
}

export interface DetektorGlosu {
  /** Podaje próbkę głośności; zwraca true, gdy wykryto mowę. */
  probka(poziom: number, tMs: number): boolean;
  /** Dotknięto ekranu: wstrzymuje nasłuch na chwilę. */
  dotyk(tMs: number): void;
  reset(): void;
  ustawProg(prog: number): void;
  prog(): number;
}

export function stworzDetektor(opcje: OpcjeDetektora): DetektorGlosu {
  let prog = opcje.prog;
  const minMs = opcje.minMs ?? 200;
  const blokada = opcje.blokadaPoDotykuMs ?? 300;
  const tolerancja = opcje.tolerancjaMs ?? 80;
  let poczatek: number | null = null;
  let ostatniaGlosna = 0;
  let ostatniDotyk = -Infinity;

  return {
    probka(poziom, t) {
      if (t - ostatniDotyk < blokada) {
        poczatek = null;
        return false;
      }
      if (poziom > prog) {
        if (poczatek === null) poczatek = t;
        ostatniaGlosna = t;
        return t - poczatek >= minMs;
      }
      if (poczatek !== null && t - ostatniaGlosna > tolerancja) poczatek = null;
      return false;
    },
    dotyk(t) {
      ostatniDotyk = t;
      poczatek = null;
    },
    reset() {
      poczatek = null;
      ostatniaGlosna = 0;
    },
    ustawProg(p) {
      prog = p;
    },
    prog: () => prog,
  };
}
