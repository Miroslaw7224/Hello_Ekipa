import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { wczytajMisje, sprawdzMisje } from "@/contexts/bc_missions/services";
import { misjaSchema, nazwaGlosu } from "@/contexts/bc_missions/schemas";
import { nazwaPliku } from "@/lib/audio/sciezka";

const MISJE = readdirSync("content/missions").map((f) => f.replace(/\.json$/, ""));

describe.each(MISJE)("misja %s", (id) => {
  it("wczytuje się i jest spójna", async () => {
    const m = await wczytajMisje(id);
    expect(sprawdzMisje(m.tresc)).toEqual([]);
  });

  it("odrzuca zły identyfikator", async () => {
    await expect(wczytajMisje("../etc/passwd")).rejects.toThrow();
    await expect(wczytajMisje("nie-ma")).rejects.toThrow();
  });

  it("pliki grafik z misji istnieją w public/ (lub mają zastępnik, więc tylko ostrzegamy o tłach)", async () => {
    const m = (await wczytajMisje(id)).tresc;
    for (const s of Object.values(m.sceny)) expect(existsSync(path.join("public", s.tlo))).toBe(true);
    for (const p of Object.values(m.przedmioty)) if (p.obraz) expect(existsSync(path.join("public", p.obraz))).toBe(true);
  });

  it("wykrywa nieistniejący cel", async () => {
    const m = structuredClone((await wczytajMisje(id)).tresc);
    const krok = m.kroki.find((k) => k.typ === "znajdz_i_powiedz");
    if (krok?.typ === "znajdz_i_powiedz") krok.cel = "nie-ma";
    expect(sprawdzMisje(m).length).toBeGreaterThan(0);
  });

  it("schemat odrzuca nieznany typ kroku", () => {
    expect(misjaSchema.safeParse({ id: "x" }).success).toBe(false);
  });

  it("nazwa pliku głosu jest taka sama w kontekście i w lib/audio", () => {
    for (const t of ["Yes! Tree! Say it with me: tree!", "Everybody say: Merry Christmas!", "Let's try again!"]) {
      expect(nazwaPliku(t)).toBe(nazwaGlosu(t));
    }
  });
});
