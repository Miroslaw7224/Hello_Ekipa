import { copyFileSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BladMisji, plikiNagran, sprawdzNagrania, wczytajWersje, zapiszKrokiPliku } from "@/contexts/bc_missions/repositories";
import { misjaSchema, widoczneWKrokach } from "@/contexts/bc_missions/schemas";
import { sprawdzMisje } from "@/contexts/bc_missions/services";

function kopia(): string {
  const k = mkdtempSync(path.join(tmpdir(), "edycja-"));
  copyFileSync(path.join("content", "missions", "bajka-pokoj.json"), path.join(k, "bajka-pokoj.json"));
  return k;
}
const czytaj = (k: string) => JSON.parse(readFileSync(path.join(k, "bajka-pokoj.json"), "utf8"));

describe("zapis kroków z Redakcji (tymczasowa kopia, nie prawdziwy plik)", () => {
  it("zmienia tekst kwestii, a przedmioty i ich położenia zostają", async () => {
    const k = kopia();
    const przed = czytaj(k);
    const kroki = structuredClone(przed.kroki);
    kroki[0].mowa[0].tekst = "Hej! Tu Pip!";
    const nowaWersja = await zapiszKrokiPliku("bajka-pokoj", await wczytajWersje("bajka-pokoj", k), kroki, {}, sprawdzMisje, k);
    const po = czytaj(k);
    expect(po.kroki[0].mowa[0].tekst).toBe("Hej! Tu Pip!");
    expect(po.przedmioty).toEqual(przed.przedmioty);
    expect(nowaWersja).toBe(await wczytajWersje("bajka-pokoj", k));
  });

  it("odmawia (409), gdy plik zmienił się od wczytania", async () => {
    const k = kopia();
    const stara = await wczytajWersje("bajka-pokoj", k);
    writeFileSync(path.join(k, "bajka-pokoj.json"), JSON.stringify({ ...czytaj(k), tytul: "Zmieniony ręcznie" }, null, 2) + "\n");
    await expect(zapiszKrokiPliku("bajka-pokoj", stara, czytaj(k).kroki, {}, sprawdzMisje, k)).rejects.toMatchObject({ status: 409 });
  });

  it("odrzuca krok, którego cel nie jest widoczny w tym kroku, i nie zmienia pliku", async () => {
    const k = kopia();
    const przed = readFileSync(path.join(k, "bajka-pokoj.json"), "utf8");
    const kroki = structuredClone(czytaj(k).kroki);
    kroki[3].ustaw = { pokaz: [], ukryj: [], swieci: [] }; // krok „Pokaż prezent!” bez pokazania prezentu
    await expect(zapiszKrokiPliku("bajka-pokoj", await wczytajWersje("bajka-pokoj", k), kroki, {}, sprawdzMisje, k)).rejects.toBeInstanceOf(BladMisji);
    expect(readFileSync(path.join(k, "bajka-pokoj.json"), "utf8")).toBe(przed);
  });

  it("dopisuje nowy przedmiot zastępczy, ale nie nadpisuje istniejącego", async () => {
    const k = kopia();
    const kroki = structuredClone(czytaj(k).kroki);
    const stary = czytaj(k).przedmioty.choinka;
    await zapiszKrokiPliku(
      "bajka-pokoj",
      await wczytajWersje("bajka-pokoj", k),
      kroki,
      { sanki: { scena: "pokoj", podpis: "sanki", x: 50, y: 50, szer: 10, zastepczy: true }, choinka: { ...stary, x: 1 } },
      sprawdzMisje,
      k,
    );
    const po = czytaj(k);
    expect(po.przedmioty.sanki.zastepczy).toBe(true);
    expect(po.przedmioty.choinka).toEqual(stary);
    expect(misjaSchema.safeParse(po).success).toBe(true);
  });
});

describe("widoczność w krokach i nagrania", () => {
  it("w kroku „Pokaż prezent!” prezent jest widoczny, a na starcie nie", () => {
    const m = misjaSchema.parse(czytaj(kopia()));
    const w = widoczneWKrokach(m);
    expect(w[0]).toEqual(["choinka"]);
    expect(w[3]).toContain("prezent");
  });
  it("brak mp3 zgłasza false, a istniejące true", () => {
    const m = misjaSchema.parse(czytaj(kopia()));
    const k = m.kroki[1];
    if (k.typ !== "kwestia") throw new Error("krok 1 to nie kwestia");
    k.mowa = [{ jez: "pl", tekst: "Tego nagrania nie ma" }];
    const n = sprawdzNagrania(m);
    expect(n["pip|pl|Cześć! Jestem Pip!"]).toBe(true);
    expect(n["pip|pl|Tego nagrania nie ma"]).toBe(false);
    const p = plikiNagran(m);
    expect(p["pip|pl|Cześć! Jestem Pip!"]).toBe("/glosy/pip/pl-czesc-jestem-pip.mp3");
    expect(p).not.toHaveProperty(["pip|pl|Tego nagrania nie ma"]);
  });
  it("bajka robocza daje adres głosu roboczego", () => {
    const m = misjaSchema.parse(JSON.parse(readFileSync("content/missions/bajka-cien-dla-trzech.json", "utf8")));
    const adresy = Object.values(plikiNagran(m));
    expect(adresy.length).toBeGreaterThan(0);
    expect(adresy.every((a) => a.startsWith("/glosy-robocze/"))).toBe(true);
    expect(plikiNagran(m)["mumbo|en|blue"]).toBe("/glosy-robocze/mumbo/blue.mp3");
  });
});
