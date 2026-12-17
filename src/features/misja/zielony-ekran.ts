/**
 * Wycina zielone tło z klatki (RGBA, jak w ImageData): zieleń staje się przezroczysta, krawędzie miękko,
 * a zielony nalot na brzegach postaci jest usuwany (despill). Liczy się „zielonkawość” = g − max(r, b).
 * Z podaną szerokością klatki dodatkowo czyści brzeg: oliwkowy piksel przy przezroczystości (mieszanka zieleni z ciemnym konturem) znika.
 */
export const PROG_DOLNY = 38;
export const PROG_GORNY = 78;

export function usunZielen(dane: Uint8ClampedArray, szer?: number): void {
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
      dane[i + 3] = Math.round(
        255 * (1 - (zielonosc - PROG_DOLNY) / (PROG_GORNY - PROG_DOLNY)),
      );
    }
    dane[i + 1] = Math.min(g, Math.max(r, b) + 6); // despill: zielony nalot na krawędzi
  }
  if (szer) czyscBrzeg(dane, szer);
}

/** Piksel przy (prawie) przezroczystym sąsiedzie: oliwkę (g ≥ r − 12 i g > b + 15) usuwamy, resztę pozbawiamy zielonego nalotu. */
function czyscBrzeg(dane: Uint8ClampedArray, szer: number): void {
  const n = dane.length / 4;
  const wys = n / szer;
  const alfa = new Uint8Array(n);
  // trzy przebiegi: kompresja wideo rozmywa zielone halo na kilka pikseli
  for (let przebieg = 0; przebieg < 3; przebieg++) {
    for (let p = 0; p < n; p++) alfa[p] = dane[p * 4 + 3];
    for (let p = 0; p < n; p++) {
      if (alfa[p] === 0) continue;
      const x = p % szer;
      const y = (p - x) / szer;
      const brzeg =
        (x > 0 && alfa[p - 1] < 128) ||
        (x < szer - 1 && alfa[p + 1] < 128) ||
        (y > 0 && alfa[p - szer] < 128) ||
        (y < wys - 1 && alfa[p + szer] < 128);
      if (!brzeg) continue;
      const i = p * 4;
      const r = dane[i];
      const g = dane[i + 1];
      const b = dane[i + 2];
      if (g >= r - 12 && g > b + 15) dane[i + 3] = 0;
      else dane[i + 1] = Math.min(g, Math.max(r, b));
    }
  }
}
