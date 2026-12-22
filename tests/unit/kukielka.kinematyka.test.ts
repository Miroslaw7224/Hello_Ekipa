import { describe, expect, it } from "vitest";
import { macierze, przenikanie, rigSchema, rozwiazWarianty, type Rig } from "@/lib/kukielka/kinematyka";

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

describe("przenikanie rysunków łapy", () => {
  const czesc = { id: "lapa", rodzic: null, staw: [0, 0] as [number, number], kolejnosc: 1, warianty: { dol: "d.png", gora: "g.png" }, katWariantu: { dol: 0, gora: 120 }, mieszanie: 14 };
  const poza = (kat: number) => rozwiazWarianty({ rozmiar: [1, 1], czesci: [czesc] }, { lapa: { kat } });
  it("daleko od progu rysuje jeden rysunek", () => {
    expect(przenikanie(czesc, poza(10))).toBeNull();
    expect(przenikanie(czesc, poza(110))).toBeNull();
  });
  it("na progu oba rysunki po połowie, a wagi zawsze dają 1", () => {
    const r = przenikanie(czesc, poza(60))!;
    expect(r.map((x) => x.wariant)).toEqual(["dol", "gora"]);
    expect(r[0].alfa).toBeCloseTo(0.5);
    for (let k = 40; k <= 80; k++) {
      const m = przenikanie(czesc, poza(k));
      if (m) expect(m.reduce((s, x) => s + x.alfa, 0)).toBeCloseTo(1);
    }
  });
  it("bez pola mieszanie zostaje twarda podmiana", () => {
    expect(przenikanie({ ...czesc, mieszanie: undefined }, poza(60))).toBeNull();
  });
});

describe("rysunek ustawiony ręcznie poza listą kątów zostaje", () => {
  const r: Rig = rigSchema.parse({ rozmiar: [1, 1], czesci: [{ id: "reka", rodzic: null, staw: [0, 0], kolejnosc: 1, warianty: { a: "a.png", b: "b.png", brak: "p.png" }, katWariantu: { a: 0, b: 40 } }] });
  it("brak nie jest nadpisany rysunkiem z kąta, a pozostałe są wybierane po kącie", () => {
    expect(rozwiazWarianty(r, { reka: { wariant: "brak", kat: 30 } }).reka.wariant).toBe("brak");
    expect(rozwiazWarianty(r, { reka: { kat: 30 } }).reka.wariant).toBe("b");
    expect(rozwiazWarianty(r, { reka: { kat: 10 } }).reka.wariant).toBe("a");
  });
});
