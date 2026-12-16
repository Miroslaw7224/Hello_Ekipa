import type { DetektorGlosu } from "./detektorGlosu";

export interface WejsciaOkna {
  detektor: DetektorGlosu;
  poziom: () => number;
  teraz: () => number;
  czekaj: (ms: number) => Promise<void>;
  /** Próg głośności (do przeliczenia siły głosu). */
  prog?: number;
  /** Co ile ms próbkować. */
  krokMs?: number;
}

export interface WynikOkna {
  uslyszano: boolean;
  /** Siła głosu 0..1 (0 = cisza, 1 = bardzo głośno); tylko liczba, nic nie jest zapisywane. */
  sila: number;
}

/** Siła głosu 0..1 z najgłośniejszej próbki: od progu (0) do ok. 6-krotności progu (1). */
export function silaGlosu(szczyt: number, prog: number): number {
  if (szczyt <= prog) return 0;
  return Math.min(1, (szczyt - prog) / (prog * 5));
}

/** Słucha przez `ms`; wynik to tylko „czy ktoś mówił” i jak głośno. */
export async function oknoSluchania(w: WejsciaOkna, ms: number): Promise<WynikOkna> {
  const krok = w.krokMs ?? 50;
  const prog = w.prog ?? 0.04;
  w.detektor.reset();
  const start = w.teraz();
  let szczyt = 0;
  let uslyszano = false;
  while (w.teraz() - start < ms) {
    const p = w.poziom();
    szczyt = Math.max(szczyt, p);
    if (w.detektor.probka(p, w.teraz())) {
      uslyszano = true;
      // jeszcze chwilę słuchamy, żeby złapać szczyt słowa (siła efektu)
      const doKonca = w.teraz() + 400;
      while (w.teraz() < doKonca) {
        await w.czekaj(krok);
        szczyt = Math.max(szczyt, w.poziom());
      }
      break;
    }
    await w.czekaj(krok);
  }
  return { uslyszano, sila: uslyszano ? Math.max(0.3, silaGlosu(szczyt, prog)) : 0 };
}
