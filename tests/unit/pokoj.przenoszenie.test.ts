import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { misjaSchema } from "@/contexts/bc_missions/schemas";
import { stanOdKroku, wykonajKrok, type Io, type Stan } from "@/src/features/misja/runner";

const m = misjaSchema.parse(JSON.parse(readFileSync("content/missions/bajka-pokoj.json", "utf8")));

describe("bajka-pokoj: przedmiot przenosi się od razu po dotknięciu", () => {
  it.each([
    ["prezent", "prezent-pod"],
    ["gwiazdka", "choinka-gwiazdka"],
    ["dzwonek", "dzwonek-1"],
  ])("%s stoi na miejscu %s już w chwili pochwały, a iskry lecą tam", async (cel, dokad) => {
    const i = m.kroki.findIndex((k) => k.typ === "znajdz_i_powiedz" && k.cel === cel);
    const k = m.kroki[i];
    if (k.typ !== "znajdz_i_powiedz") throw new Error("zły krok");
    let stan: Stan = stanOdKroku(m, i);
    let wChwiliPochwaly: Stan | null = null;
    const io: Io = {
      async mow(_p, mowa) {
        if (mowa === k.pochwala) wChwiliPochwaly = stan;
      },
      stan(z) {
        stan = { ...stan, ...(typeof z === "function" ? z(stan) : z) };
      },
      async czekajNaDotyk() {
        return cel;
      },
      async sluchaj() {
        return { uslyszano: true, sila: 0.5 };
      },
      mikrofon: () => true,
      async pauza() {},
      przerwano: () => false,
    };
    await wykonajKrok(m, k, io, { n: 0 });
    expect(wChwiliPochwaly!.widoczne).toContain(dokad);
    expect(wChwiliPochwaly!.widoczne).not.toContain(cel);
    expect(stan.iskry?.id).toBe(dokad);
  });
});
