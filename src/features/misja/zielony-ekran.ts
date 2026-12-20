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

export const SZARE_DOLNY = 8;
export const SZARE_GORNY = 22;

/** Tło klipu z lewego górnego rogu klatki (kolor jednolitego tła z renderu). */
function tloZRogu(dane: Uint8ClampedArray): [number, number, number] {
  return [dane[0], dane[1], dane[2]];
}

/**
 * Wycina jednolite szare tło (klipy z Blendera): piksel bliski kolorowi tła staje się przezroczysty, krawędzie miękko.
 * Kolor tła bierze z rogu klatki, więc działa przy dowolnej szarości.
 */
export function usunSzare(dane: Uint8ClampedArray, szer?: number): void {
  const [tr, tg, tb] = tloZRogu(dane);
  for (let i = 0; i < dane.length; i += 4) {
    const r = dane[i];
    const g = dane[i + 1];
    const b = dane[i + 2];
    // kolor pikseli „prawie szarych” (ciemne trampki, kontury) wyróżnia nasycenie, nie odległość od szarości tła
    const nasycenie = Math.max(r, g, b) - Math.min(r, g, b);
    const odl = Math.max(Math.abs(r - tr), Math.abs(g - tg), Math.abs(b - tb), nasycenie * 1.5);
    if (odl <= SZARE_DOLNY) dane[i + 3] = 0;
    else if (odl < SZARE_GORNY) dane[i + 3] = Math.round((255 * (odl - SZARE_DOLNY)) / (SZARE_GORNY - SZARE_DOLNY));
  }
  if (szer) zmiekczSzaryBrzeg(dane, szer, [tr, tg, tb]);
}

/** Udział postaci w pikselu pierwszego pierścienia brzegu (reszta to szare tło wymieszane przez wygładzanie krawędzi). */
const BRZEG_UDZIAL = 0.55;
const BRZEG_ALFA_2 = 225;

/**
 * Szara obwódka: pierwszy pierścień pikseli przy przezroczystości to mieszanka postaci z tłem.
 * Odejmujemy z niego szarość tła (kolor bliżej futra) i robimy go półprzezroczystym; drugi pierścień lekko przygaszamy.
 */
function zmiekczSzaryBrzeg(dane: Uint8ClampedArray, szer: number, tlo: [number, number, number]): void {
  const n = dane.length / 4;
  const wys = n / szer;
  // tło „na zewnątrz”: przezroczyste piksele połączone z brzegiem klatki; dziury w środku (jasne oczy) zostają nietknięte
  const alfa = new Uint8Array(n).fill(255);
  const stos: number[] = [];
  for (let p = 0; p < n; p++) {
    const x = p % szer;
    const y = (p - x) / szer;
    if ((x === 0 || y === 0 || x === szer - 1 || y === wys - 1) && dane[p * 4 + 3] < 128) {
      alfa[p] = 0;
      stos.push(p);
    }
  }
  while (stos.length) {
    const p = stos.pop()!;
    const x = p % szer;
    for (const q of [x > 0 ? p - 1 : -1, x < szer - 1 ? p + 1 : -1, p - szer, p + szer]) {
      if (q < 0 || q >= n || alfa[q] === 0 || dane[q * 4 + 3] >= 128) continue;
      alfa[q] = 0;
      stos.push(q);
    }
  }
  const przyPrzezroczystym = (p: number, a: Uint8Array) => {
    const x = p % szer;
    const y = (p - x) / szer;
    return (x > 0 && a[p - 1] < 128) || (x < szer - 1 && a[p + 1] < 128) || (y > 0 && a[p - szer] < 128) || (y < wys - 1 && a[p + szer] < 128);
  };
  const pierscien1 = new Uint8Array(n);
  for (let p = 0; p < n; p++) {
    if (alfa[p] === 0 || dane[p * 4 + 3] < 128 || !przyPrzezroczystym(p, alfa)) continue;
    pierscien1[p] = 1;
    const i = p * 4;
    for (let k = 0; k < 3; k++) dane[i + k] = (dane[i + k] - (1 - BRZEG_UDZIAL) * tlo[k]) / BRZEG_UDZIAL;
    dane[i + 3] = Math.min(dane[i + 3], Math.round(255 * BRZEG_UDZIAL));
  }
  // drugi pierścień: sąsiad pierwszego
  const pomocnicza = new Uint8Array(n);
  for (let p = 0; p < n; p++) pomocnicza[p] = pierscien1[p] || alfa[p] === 0 ? 0 : 255;
  for (let p = 0; p < n; p++) {
    if (pomocnicza[p] === 0 || !przyPrzezroczystym(p, pomocnicza)) continue;
    dane[p * 4 + 3] = Math.min(dane[p * 4 + 3], BRZEG_ALFA_2);
  }
}

/** Wybiera wycinacz po kolorze rogu klatki: zielone tło (Mumbo, stare klipy) albo szare (nowe klipy Pipa). */
export function usunTlo(dane: Uint8ClampedArray, szer?: number): void {
  const [r, g, b] = tloZRogu(dane);
  const zielone = g - Math.max(r, b) > 30;
  if (zielone) usunZielen(dane, szer);
  else usunSzare(dane, szer);
}
