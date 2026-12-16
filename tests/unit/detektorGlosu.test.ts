import { describe, expect, it } from "vitest";
import { stworzDetektor } from "@/lib/audio/detektorGlosu";
import { oknoSluchania, silaGlosu } from "@/lib/audio/oknoSluchania";

describe("detektor głosu", () => {
  it("nie liczy krótkiego szczytu jako mowy", () => {
    const d = stworzDetektor({ prog: 0.05, minMs: 200 });
    expect(d.probka(0.3, 0)).toBe(false);
    expect(d.probka(0.01, 50)).toBe(false);
    expect(d.probka(0.01, 200)).toBe(false);
  });

  it("uznaje mowę, gdy głośność trzyma się nad progiem min. czas", () => {
    const d = stworzDetektor({ prog: 0.05, minMs: 200 });
    let wynik = false;
    for (let t = 0; t <= 250; t += 50) wynik = d.probka(0.2, t);
    expect(wynik).toBe(true);
  });

  it("krótki dołek między sylabami nie przerywa mowy", () => {
    const d = stworzDetektor({ prog: 0.05, minMs: 200, tolerancjaMs: 80 });
    d.probka(0.2, 0);
    d.probka(0.2, 50);
    d.probka(0.01, 100); // dołek 50 ms
    d.probka(0.2, 150);
    expect(d.probka(0.2, 220)).toBe(true);
  });

  it("stuknięcie w ekran wstrzymuje nasłuch na 300 ms", () => {
    const d = stworzDetektor({ prog: 0.05, minMs: 100, blokadaPoDotykuMs: 300 });
    d.dotyk(1000);
    expect(d.probka(0.5, 1050)).toBe(false);
    expect(d.probka(0.5, 1250)).toBe(false);
    expect(d.probka(0.5, 1310)).toBe(false); // po blokadzie dopiero zaczyna liczyć
    expect(d.probka(0.5, 1420)).toBe(true);
  });
});

describe("siła głosu", () => {
  it("rośnie z głośnością od progu do ok. 6-krotności progu", () => {
    expect(silaGlosu(0.03, 0.05)).toBe(0);
    expect(silaGlosu(0.15, 0.05)).toBeCloseTo(0.4);
    expect(silaGlosu(0.9, 0.05)).toBe(1);
  });
});

describe("okno słuchania", () => {
  function swiat(poziomy: (t: number) => number) {
    let t = 0;
    return {
      detektor: stworzDetektor({ prog: 0.05, minMs: 150 }),
      poziom: () => poziomy(t),
      teraz: () => t,
      czekaj: async (ms: number) => {
        t += ms;
      },
    };
  }

  it("zwraca true, gdy ktoś mówi", async () => {
    const wynik = await oknoSluchania(swiat((t) => (t > 1000 ? 0.3 : 0)), 4000);
    expect(wynik.uslyszano).toBe(true);
    expect(wynik.sila).toBeGreaterThan(0.9);
  });

  it("zwraca false przy ciszy", async () => {
    expect(await oknoSluchania(swiat(() => 0.001), 4000)).toEqual({ uslyszano: false, sila: 0 });
  });
});
