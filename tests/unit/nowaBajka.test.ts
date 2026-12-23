import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { bezBrakujacychPlikow, brakujaceNagrania, utworzPlikMisji } from "@/contexts/bc_missions/repositories";
import { utworzMisjeZRedakcji } from "@/contexts/bc_missions/router";
import { misjaSchema } from "@/contexts/bc_missions/schemas";
import { sprawdzMisje, utworzMisje } from "@/contexts/bc_missions/services";

const katalog = () => mkdtempSync(path.join(tmpdir(), "nowa-"));
const pl = (tekst: string) => [{ jez: "pl", tekst }];
const nowa = (id = "bajka-x") => ({
  id,
  tytul: "X",
  sceny: { zagroda: { tlo: "/tla/zagroda.jpg", postac: "pip" } },
  przedmioty: { kaczka: { scena: "zagroda", obraz: "/przedmioty/kaczka.png", podpis: "kaczka", x: 50, y: 50, szer: 12 } },
  frazy: { dobrze: [pl("Brawo!")], jeszczeRaz: pl("Jeszcze raz!"), powiedz: pl("Powiedz:"), probowal: pl("Dobra próba!") },
  kroki: [{ typ: "znajdz_i_powiedz", scena: "zagroda", postac: "pip", polecenie: pl("Pokaż kaczkę!"), cel: "kaczka", pochwala: [{ jez: "en", tekst: "duck" }, { jez: "en", tekst: "duck!" }] }],
});

afterEach(() => vi.unstubAllEnvs());

describe("nowa bajka z Redakcji (tymczasowy katalog, nie prawdziwy)", () => {
  it("zapisuje nowy plik misji", async () => {
    const k = katalog();
    await utworzPlikMisji("bajka-x", nowa(), sprawdzMisje, k);
    expect(JSON.parse(readFileSync(path.join(k, "bajka-x.json"), "utf8"))).toEqual(nowa());
  });

  it("nie nadpisuje istniejącej bajki (409)", async () => {
    const k = katalog();
    writeFileSync(path.join(k, "bajka-x.json"), "stara");
    await expect(utworzPlikMisji("bajka-x", nowa(), sprawdzMisje, k)).rejects.toMatchObject({ status: 409 });
    expect(readFileSync(path.join(k, "bajka-x.json"), "utf8")).toBe("stara");
  });

  it("odrzuca niespójną bajkę i inne id niż w adresie", async () => {
    const zla = nowa();
    zla.kroki[0].cel = "nie-ma";
    await expect(utworzPlikMisji("bajka-x", zla, sprawdzMisje, katalog())).rejects.toMatchObject({ status: 422 });
    await expect(utworzPlikMisji("bajka-y", nowa(), sprawdzMisje, katalog())).rejects.toMatchObject({ status: 400 });
    await expect(utworzPlikMisji("../x", nowa("../x"), sprawdzMisje, katalog())).rejects.toMatchObject({ status: 400 });
  });

  it("na produkcji tworzenie jest zablokowane (403)", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await expect(utworzMisje("bajka-x", nowa())).rejects.toMatchObject({ status: 403 });
  });

  it("router przyjmuje tylko JSON (obca strona nie wyśle go bez zgody przeglądarki)", async () => {
    const req = new NextRequest("http://127.0.0.1/x", { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify(nowa()) });
    expect((await utworzMisjeZRedakcji(req, { params: Promise.resolve({ id: "bajka-x" }) })).status).toBe(415);
  });
});

describe("pliki, których jeszcze nie ma", () => {
  it("przedmiot bez pliku obrazka jest polem z nazwą, a scena dostaje tło zastępcze", () => {
    const m = bezBrakujacychPlikow(misjaSchema.parse(nowa()), katalog());
    expect(m.przedmioty.kaczka).toMatchObject({ zastepczy: true });
    expect(m.przedmioty.kaczka.obraz).toBeUndefined();
    expect(m.sceny.zagroda.tlo).toBe("/tla/podworko.jpg");
  });

  it("gdy pliki już są, obrazek i tło zostają", () => {
    const k = katalog();
    for (const d of ["tla", "przedmioty"]) mkdirSync(path.join(k, d));
    writeFileSync(path.join(k, "tla/zagroda.jpg"), "");
    writeFileSync(path.join(k, "przedmioty/kaczka.png"), "");
    const m = misjaSchema.parse(nowa());
    expect(bezBrakujacychPlikow(m, k)).toEqual(m);
  });

  it("lista brakujących nagrań ma nazwę pliku i nie powtarza tego samego pliku", () => {
    const lista = brakujaceNagrania(misjaSchema.parse(nowa()), katalog());
    expect(lista.filter((b) => b.jez === "en")).toEqual([{ postac: "pip", jez: "en", tekst: "duck", plik: "public/glosy/pip/duck.mp3" }]);
    expect(lista).toContainEqual({ postac: "pip", jez: "pl", tekst: "Pokaż kaczkę!", plik: "public/glosy/pip/pl-pokaz-kaczke.mp3" });
  });
});
