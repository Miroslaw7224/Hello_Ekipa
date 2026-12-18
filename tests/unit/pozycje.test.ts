import { mkdtempSync, readFileSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { BladMisji, zapiszPozycjePliku } from "@/contexts/bc_missions/repositories";
import { zapiszPozycje } from "@/contexts/bc_missions/services";

function kopia(): string {
  const k = mkdtempSync(path.join(tmpdir(), "misje-"));
  copyFileSync(path.join("content", "missions", "bajka-pokoj.json"), path.join(k, "bajka-pokoj.json"));
  return k;
}

describe("zapis pozycji przedmiotów (tymczasowa kopia, nie prawdziwy plik)", () => {
  it("zmienia tylko x i y wskazanego przedmiotu", async () => {
    const k = kopia();
    const przed = JSON.parse(readFileSync(path.join(k, "bajka-pokoj.json"), "utf8"));
    await zapiszPozycjePliku("bajka-pokoj", { "prezent-pod": { x: 51.5, y: 70 } }, k);
    const po = JSON.parse(readFileSync(path.join(k, "bajka-pokoj.json"), "utf8"));
    expect(po.przedmioty["prezent-pod"]).toEqual({ ...przed.przedmioty["prezent-pod"], x: 51.5, y: 70 });
    expect(po.przedmioty.choinka).toEqual(przed.przedmioty.choinka);
    expect(po.kroki).toEqual(przed.kroki);
  });

  it("zmienia samą szerokość, nie ruszając położenia", async () => {
    const k = kopia();
    const przed = JSON.parse(readFileSync(path.join(k, "bajka-pokoj.json"), "utf8"));
    await zapiszPozycjePliku("bajka-pokoj", { choinka: { szer: 25.5 } }, k);
    const po = JSON.parse(readFileSync(path.join(k, "bajka-pokoj.json"), "utf8"));
    expect(po.przedmioty.choinka).toEqual({ ...przed.przedmioty.choinka, szer: 25.5 });
  });

  it("odrzuca nieznany przedmiot", async () => {
    await expect(zapiszPozycjePliku("bajka-pokoj", { nie_ma: { x: 1, y: 1 } }, kopia())).rejects.toBeInstanceOf(BladMisji);
  });

  it("na produkcji zapis jest zablokowany (403)", async () => {
    const stare = process.env.NODE_ENV;
    vi.stubEnv("NODE_ENV", "production");
    await expect(zapiszPozycje("bajka-pokoj", { choinka: { x: 1, y: 1 } })).rejects.toMatchObject({ status: 403 });
    vi.unstubAllEnvs();
    expect(process.env.NODE_ENV).toBe(stare);
  });
});
