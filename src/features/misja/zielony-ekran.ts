/**
 * Wycina zielone tło z klatki (RGBA, jak w ImageData): zieleń staje się przezroczysta, krawędzie miękko,
 * a zielony nalot na brzegach postaci jest usuwany (despill). Liczy się „zielonkawość” = g − max(r, b).
 */
export const PROG_DOLNY = 38;
export const PROG_GORNY = 78;

export function usunZielen(dane: Uint8ClampedArray): void {
  for (let i = 0; i < dane.length; i += 4) {
    const r = dane[i];
    const g = dane[i + 1];
    const b = dane[i + 2];
    const zielonosc = g - Math.max(r, b);
    if (g < 70 || zielonosc <= 8) continue; // wyraźnie nie-zielone (futro, fartuch, trampki)
    if (zielonosc >= PROG_GORNY) {
      dane[i + 3] = 0;
      continue;
    }
    if (zielonosc > PROG_DOLNY) {
      // strefa przejścia: im bardziej zielone, tym bardziej przezroczyste
      dane[i + 3] = Math.round(255 * (1 - (zielonosc - PROG_DOLNY) / (PROG_GORNY - PROG_DOLNY)));
    }
    dane[i + 1] = Math.min(g, Math.max(r, b) + 6); // despill: zielony nalot na krawędzi
  }
}
