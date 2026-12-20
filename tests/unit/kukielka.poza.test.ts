import { describe, expect, it } from "vitest";
import { ease, katMiedzy, mieszaj } from "@/lib/kukielka/poza";

describe("kukiełka: poza", () => {
  it("ease ma końce 0 i 1 i środek 0.5", () => {
    expect(ease(0)).toBe(0);
    expect(ease(1)).toBe(1);
    expect(ease(0.5)).toBeCloseTo(0.5);
  });
  it("kąt idzie najkrótszą drogą przez 180°", () => {
    expect(Math.abs(katMiedzy(170, -170, 0.5))).toBeCloseTo(180);
    expect(katMiedzy(10, 30, 0.5)).toBeCloseTo(20);
  });
  it("miesza pola, brakujące są neutralne, wariant przełącza się w połowie", () => {
    const a = { glowa: { kat: 0 }, oczy: { wariant: "otwarte" } };
    const b = { glowa: { kat: 10, sy: 2 }, oczy: { wariant: "zamkniete" } };
    expect(mieszaj(a, b, 0.5).glowa).toEqual({ kat: 5, x: 0, y: 0, sx: 1, sy: 1.5 });
    expect(mieszaj(a, b, 0.49).oczy.wariant).toBe("otwarte");
    expect(mieszaj(a, b, 0.5).oczy.wariant).toBe("zamkniete");
  });
});
