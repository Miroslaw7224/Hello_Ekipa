import { describe, expect, it } from "vitest";
import { Mikser, type Ruch } from "@/lib/kukielka/mikser";
import { RUCHY } from "@/lib/kukielka/ruchy";

const A: Ruch = () => ({ lapa: { kat: 0 }, glowa: { y: 0 } });
const B: Ruch = () => ({ lapa: { kat: 40 }, glowa: { y: 20 } });
const S: Ruch = (t) => ({ lapa: { kat: 15 * Math.sin(t / 300) }, glowa: { y: 3 * Math.sin(t / 500) } });
const KLATKA = 1000 / 60;
const MAX_Y = 0.01 * 415;
/** Skok = zmiana szybsza niż same gesty (najszybszy gest: ok. 5,4° na klatkę przy unoszeniu łapy). */
const MAX_KAT = 6 + 1e-6; // + błąd zaokrągleń

function losowy(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

/** Przebieg 6 s z przełączeniami w podanych chwilach; zwraca największe skoki między klatkami. */
function przebieg(ruchy: Ruch[], zmiany: number[]) {
  const m = new Mikser(ruchy[0], 0);
  let poprz = m.poza(0);
  let maxKat = 0, maxY = 0, nan = false, i = 1;
  for (let t = KLATKA; t < 6000; t += KLATKA) {
    while (zmiany.length && zmiany[0] <= t) { zmiany.shift(); m.ustaw(ruchy[i++ % ruchy.length], t); }
    const p = m.poza(t);
    for (const id of Object.keys(p)) {
      const dk = Math.abs((p[id].kat ?? 0) - (poprz[id]?.kat ?? 0));
      const dy = Math.abs((p[id].y ?? 0) - (poprz[id]?.y ?? 0));
      if (Number.isNaN(dk) || Number.isNaN(dy)) nan = true;
      maxKat = Math.max(maxKat, dk);
      maxY = Math.max(maxY, dy);
    }
    poprz = p;
  }
  return { maxKat, maxY, nan };
}

describe("kukiełka: mikser", () => {
  it("przełączenia w losowych chwilach nie dają skoku", () => {
    const los = losowy(7);
    for (let n = 0; n < 20; n++) {
      const zmiany = Array.from({ length: 5 }, () => los() * 6000).sort((a, b) => a - b);
      const w = przebieg([A, B, S, B, A, S], zmiany);
      expect(w.nan).toBe(false);
      expect(w.maxKat).toBeLessThanOrEqual(MAX_KAT);
      expect(w.maxY).toBeLessThanOrEqual(MAX_Y);
    }
  });
  it("trzy zmiany w 100 ms nie dają skoku", () => {
    const w = przebieg([A, B, A, B], [1000, 1033, 1066, 1100]);
    expect(w.maxKat).toBeLessThanOrEqual(MAX_KAT);
    expect(w.maxY).toBeLessThanOrEqual(MAX_Y);
  });
  it("prawdziwe ruchy (stanie, mówienie, machanie) przełączane bez skoku", () => {
    const w = przebieg([RUCHY.stanie, RUCHY.machanie, RUCHY.mowienie, RUCHY.machanie, RUCHY.stanie], [500, 1500, 1700, 3000, 4200]);
    expect(w.nan).toBe(false);
    expect(w.maxKat).toBeLessThanOrEqual(MAX_KAT);
    expect(w.maxY).toBeLessThanOrEqual(MAX_Y);
  });
});
