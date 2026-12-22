import { describe, expect, it } from "vitest";
import { pozycjaPoPrzewinieciu } from "@/lib/audio/przewin";

describe("przewijanie kwestii", () => {
  it("przesuwa o podaną liczbę sekund w obie strony", () => {
    expect(pozycjaPoPrzewinieciu(2, 1, 0.1, 5)).toBeCloseTo(3);
    expect(pozycjaPoPrzewinieciu(2, -1, 0.1, 5)).toBeCloseTo(1);
  });
  it("nie wychodzi przed początek mowy ani za jej koniec", () => {
    expect(pozycjaPoPrzewinieciu(0.5, -3, 0.1, 5)).toBe(0.1);
    expect(pozycjaPoPrzewinieciu(4.9, 3, 0.1, 5)).toBeCloseTo(4.95);
  });
});
