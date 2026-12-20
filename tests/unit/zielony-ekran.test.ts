import { describe, expect, it } from "vitest";
import { usunTlo, usunZielen } from "@/src/features/misja/zielony-ekran";

const px = (r: number, g: number, b: number) => new Uint8ClampedArray([r, g, b, 255]);

describe("wycinanie zielonego tła", () => {
  it("zielone tło staje się przezroczyste", () => {
    const d = px(25, 225, 35);
    usunZielen(d);
    expect(d[3]).toBe(0);
  });

  it.each([
    ["futro", [190, 120, 50]],
    ["fartuch", [220, 70, 50]],
    ["trampek", [40, 60, 110]],
    ["kremowa podeszwa", [240, 225, 190]],
    ["biel oka", [255, 255, 255]],
    ["ciemny kontur", [60, 30, 20]],
  ])("kolor postaci (%s) zostaje nieprzezroczysty", (_nazwa, [r, g, b]) => {
    const d = px(r, g, b);
    usunZielen(d);
    expect(d[3]).toBe(255);
  });

  it("krawędź (mieszanka zieleni i brązu) jest częściowo przezroczysta, bez zielonego nalotu", () => {
    const d = px(110, 170, 60);
    usunZielen(d);
    expect(d[3]).toBeGreaterThan(0);
    expect(d[3]).toBeLessThan(255);
    expect(d[1]).toBeLessThanOrEqual(Math.max(d[0], d[2]) + 6);
  });

  it("z szerokością klatki znika oliwkowy brzeg przy przezroczystości, a ciemny kontur zostaje", () => {
    // wiersz: zieleń | oliwka | ciemny kontur | futro
    const d = new Uint8ClampedArray([25, 225, 35, 255, 100, 110, 40, 255, 60, 30, 20, 255, 190, 120, 50, 255]);
    usunZielen(d, 4);
    expect(d[3]).toBe(0);
    expect(d[7]).toBe(0);
    expect(d[11]).toBe(255);
    expect(d[15]).toBe(255);
  });
});

describe("usunTlo (szare tło klipów z Blendera)", () => {
  it("szare tło z rogu staje się przezroczyste, a futro i ciemne niebieskie trampki zostają", () => {
    // piksele: tło (rożek), tło, rude futro, ciemnoniebieski trampek
    const d = new Uint8ClampedArray([87, 87, 87, 255, 88, 86, 87, 255, 230, 120, 40, 255, 60, 75, 105, 255]);
    usunTlo(d);
    expect(d[3]).toBe(0);
    expect(d[7]).toBe(0);
    expect(d[11]).toBe(255);
    expect(d[15]).toBe(255);
  });

  it("zielone tło dalej wycina jak dotąd", () => {
    const d = new Uint8ClampedArray([25, 195, 44, 255, 230, 120, 40, 255]);
    usunTlo(d);
    expect(d[3]).toBe(0);
    expect(d[7]).toBe(255);
  });
  it("z szerokością klatki szary brzeg przy przezroczystości mięknie i traci szarość", () => {
    // wiersz: tło | brzeg (pół na pół futro i tło) | futro | futro
    const tlo = [87, 87, 87];
    const brzeg = [158, 98, 58];
    const futro = [230, 110, 30];
    const d = new Uint8ClampedArray([...tlo, 255, ...brzeg, 255, ...futro, 255, ...futro, 255]);
    usunTlo(d, 4);
    expect(d[3]).toBe(0);
    expect(d[7]).toBeGreaterThan(60);
    expect(d[7]).toBeLessThan(200);
    expect(d[4]).toBeGreaterThan(brzeg[0]); // kolor brzegu bliżej futra, nie szarości
    expect(d[15]).toBe(255); // futro dalej od brzegu bez zmian
    expect([...d.slice(12, 15)]).toEqual(futro);
  });
});
