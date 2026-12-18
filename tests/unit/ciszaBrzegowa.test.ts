import { describe, expect, it } from "vitest";
import { granicaMowy } from "@/lib/audio/ciszaBrzegowa";

describe("granicaMowy", () => {
  it("ucina ciszę na początku i na końcu, zostawia krótki zapas", () => {
    const sr = 1000;
    const k = new Float32Array(3000);
    for (let i = 1000; i < 1500; i++) k[i] = 0.5; // mowa od 1,0 s do 1,5 s
    const g = granicaMowy([k], sr);
    expect(g.od).toBeCloseTo(0.95, 2);
    expect(g.do).toBeCloseTo(1.62, 2);
  });

  it("nie wychodzi poza nagranie", () => {
    const k = new Float32Array(200).fill(0.5);
    expect(granicaMowy([k], 1000)).toEqual({ od: 0, do: 0.2 });
  });

  it("samo ciche nagranie zostaje całe", () => {
    expect(granicaMowy([new Float32Array(500)], 1000)).toEqual({ od: 0, do: 0.5 });
  });
});
