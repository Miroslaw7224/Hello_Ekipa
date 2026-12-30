import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";
import { wczytajMisje } from "@/contexts/bc_missions/services";

/** Kolejność bajek: od niej zależy pole `nowe_w`. */
const BAJKI = ["bajka-pokoj", "bajka-podworko", "bajka-kuchnia", "bajka-sanie"];

const wpisSchema = z.strictObject({
  id: z.string().regex(/^[a-z-]+$/),
  en: z.string().min(1),
  pl: z.string().min(1),
  obraz: z.string().startsWith("/").optional(),
  bajki: z.array(z.enum(BAJKI)).min(1),
  nowe_w: z.enum(BAJKI),
  /** Ile razy słowo pada w tekstach wszystkich bajek. */
  razy: z.number().int().min(1),
});

const slownik = z.array(wpisSchema).parse(JSON.parse(readFileSync("content/slownik.json", "utf8")));

/** Angielskie słowa z tekstów bajki, z powtórzeniami. */
const cwiczone = new Map<string, string[]>();

function angielskie(wartosc: unknown): string[] {
  if (typeof wartosc !== "object" || wartosc === null) return [];
  if ("jez" in wartosc && "tekst" in wartosc) return wartosc.jez === "en" ? [String(wartosc.tekst).replace(/[!.?]+$/, "")] : [];
  return Object.values(wartosc).flatMap(angielskie);
}

beforeAll(async () => {
  for (const id of BAJKI) {
    const { kroki } = (await wczytajMisje(id)).tresc;
    cwiczone.set(id, angielskie(kroki));
  }
});

describe("słownik", () => {
  it("nie ma dwóch wpisów o tym samym słowie ani id", () => {
    expect(new Set(slownik.map((w) => w.en)).size).toBe(slownik.length);
    expect(new Set(slownik.map((w) => w.id)).size).toBe(slownik.length);
  });

  it("ma każde słowo z bajek", () => {
    const znane = new Set(slownik.map((w) => w.en));
    expect([...cwiczone.values()].flat().filter((s) => !znane.has(s))).toEqual([]);
  });

  it("wskazuje te bajki, w których słowo naprawdę pada", () => {
    for (const w of slownik) {
      const wBajkach = BAJKI.filter((id) => cwiczone.get(id)!.includes(w.en));
      expect({ en: w.en, bajki: w.bajki, nowe_w: w.nowe_w }).toEqual({ en: w.en, bajki: wBajkach, nowe_w: wBajkach[0] });
    }
  });

  it("liczy, ile razy słowo pada", () => {
    const wszystkie = [...cwiczone.values()].flat();
    for (const w of slownik) expect({ en: w.en, razy: w.razy }).toEqual({ en: w.en, razy: wszystkie.filter((s) => s === w.en).length });
  });

  it("ma istniejące obrazki", () => {
    expect(slownik.filter((w) => w.obraz && !existsSync(path.join("public", w.obraz))).map((w) => w.obraz)).toEqual([]);
  });

  it("każda bajka ma 5–7 słów, w tym co najmniej 3 nowe", () => {
    for (const id of BAJKI) {
      const slowa = new Set(cwiczone.get(id)).size;
      expect(slowa, id).toBeGreaterThanOrEqual(5);
      expect(slowa, id).toBeLessThanOrEqual(7);
      expect(slownik.filter((w) => w.nowe_w === id).length, id).toBeGreaterThanOrEqual(3);
    }
  });
});
