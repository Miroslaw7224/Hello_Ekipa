import { describe, expect, it } from "vitest";
import { macierze, rigSchema, rozwiazWarianty, type Rig } from "@/lib/kukielka/kinematyka";

const rig: Rig = rigSchema.parse({
  rozmiar: [540, 540],
  czesci: [
    { id: "tulow", plik: "tulow.png", rodzic: null, staw: [290, 480], kolejnosc: 1 },
    { id: "glowa", plik: "glowa.png", rodzic: "tulow", staw: [295, 235], kolejnosc: 2 },
  ],
});
const zastosuj = ([a, b, c, d, e, f]: number[], [x, y]: number[]) => [a * x + c * y + e, b * x + d * y + f];

describe("kukiełka: kinematyka", () => {
  it("poza neutralna daje macierz jednostkową", () => {
    const m = macierze(rig, {});
    for (const id of ["tulow", "glowa"]) {
      m[id].forEach((v, i) => expect(v).toBeCloseTo([1, 0, 0, 1, 0, 0][i]));
    }
  });
  it("obrót tułowia przenosi staw głowy jak obrót punktu wokół stawu tułowia", () => {
    const m = macierze(rig, { tulow: { kat: 90 } });
    const [x, y] = zastosuj(m.glowa, [295, 235]);
    // (295,235) wokół (290,480) o 90° zgodnie z ruchem wskazówek (oś y w dół): (290 + 245, 480 + 5)
    expect(x).toBeCloseTo(535);
    expect(y).toBeCloseTo(485);
  });
  it("schemat odrzuca nieznanego rodzica", () => {
    expect(() => rigSchema.parse({ rozmiar: [1, 1], czesci: [{ id: "a", plik: "a.png", rodzic: "b", staw: [0, 0], kolejnosc: 0 }] })).toThrow();
  });
  it("łapa z dwoma rysunkami: wariant po kącie, obrót o resztę", () => {
    const r = rigSchema.parse({ rozmiar: [1, 1], czesci: [{ id: "lapa", warianty: { dol: "d.png", gora: "g.png" }, katWariantu: { dol: 0, gora: 127 }, rodzic: null, staw: [0, 0], kolejnosc: 0 }] });
    expect(rozwiazWarianty(r, { lapa: { kat: 20 } }).lapa).toEqual({ kat: 20, wariant: "dol" });
    expect(rozwiazWarianty(r, { lapa: { kat: 70 } }).lapa).toEqual({ kat: -57, wariant: "gora" });
    expect(rozwiazWarianty(r, { lapa: { kat: 137 } }).lapa).toEqual({ kat: 10, wariant: "gora" });
  });
});
