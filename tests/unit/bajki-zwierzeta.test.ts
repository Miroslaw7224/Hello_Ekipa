import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { misjaSchema, slowoKroku, tekstMowy } from "@/contexts/bc_missions/schemas";
import { sciezkaGlosuRoboczego, sciezkaOdglosu } from "@/lib/audio/sciezka";

const SWIETA = ["bajka-pokoj", "bajka-podworko", "bajka-kuchnia", "bajka-sanie"];
const bajki = readdirSync("content/missions")
  .map((f) => misjaSchema.parse(JSON.parse(readFileSync("content/missions/" + f, "utf8"))))
  .filter((m) => !SWIETA.includes(m.id));
const segmenty = (m: (typeof bajki)[number]) =>
  m.kroki.flatMap((k) => (k.typ === "kwestia" ? k.mowa : [...k.polecenie, ...(k.typ === "znajdz_i_powiedz" ? k.pochwala : [])]).map((s) => ({ ...s, postac: k.postac })));

describe("bajki o zwierzętach", () => {
  it("jest ich 15", () => expect(bajki).toHaveLength(15));

  it("każdy odgłos ma plik", () => {
    const nazwy = bajki.flatMap((m) => [...Object.values(m.przedmioty), ...m.kroki].flatMap((x) => x.odglos ?? []));
    expect([...new Set(nazwy)].filter((n) => !existsSync("public" + sciezkaOdglosu(n)))).toEqual([]);
  });

  it("dwie bajki nie mają tego samego polskiego zdania (od 4 słów)", () => {
    const gdzie = new Map<string, Set<string>>();
    for (const m of bajki)
      for (const s of segmenty(m).filter((x) => x.jez === "pl"))
        for (const zdanie of s.tekst.split(/(?<=[.!?:])\s+/)) {
          const z = zdanie.toLowerCase().replace(/[^\p{L} ]/gu, "").trim();
          if (z.split(/\s+/).length >= 4) gdzie.set(z, (gdzie.get(z) ?? new Set()).add(m.id));
        }
    expect([...gdzie].filter(([, w]) => w.size > 1).map(([z, w]) => z + ": " + [...w].join(", "))).toEqual([]);
  });

  it.each(bajki.map((m) => [m.id, m] as const))("%s: jakieś słowo wraca w późniejszym kroku (powtórka)", (_, m) => {
    const slowa = m.kroki.filter((k) => k.typ !== "kwestia").map((k) => tekstMowy(slowoKroku(k)).toLowerCase().replace(/[^a-z ]/g, ""));
    expect(slowa.length).toBeGreaterThan(new Set(slowa).size);
  });

  it("różne kwestie nie trafiają do jednego pliku nagrania (nazwa jest obcinana)", () => {
    const pliki = new Map<string, Set<string>>();
    for (const s of bajki.flatMap(segmenty)) {
      const p = sciezkaGlosuRoboczego(s.postac, s.tekst, s.jez);
      pliki.set(p, (pliki.get(p) ?? new Set()).add(s.tekst.toLowerCase().replace(/[^\p{L}]/gu, "")));
    }
    expect([...pliki].filter(([, t]) => t.size > 1)).toEqual([]);
  });
});
