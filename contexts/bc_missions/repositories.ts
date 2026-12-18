import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { misjaSchema, sciezkaGlosuZRoli, type Misja, type Pozycje } from "./schemas";
import type { MisjaZPliku } from "./models";

const KATALOG = path.join(process.cwd(), "content", "missions");

export class BladMisji extends Error {
  constructor(
    message: string,
    readonly status: 400 | 403 | 404 | 409 | 422 = 422,
  ) {
    super(message);
  }
}

export async function wczytajPlikMisji(id: string, katalog: string = KATALOG): Promise<MisjaZPliku> {
  if (!/^[a-z0-9-]+$/.test(id)) throw new BladMisji("Zły identyfikator misji", 400);
  let surowy: string;
  try {
    surowy = await readFile(path.join(katalog, id + ".json"), "utf8");
  } catch {
    throw new BladMisji("Nie ma takiej misji", 404);
  }
  const wynik = misjaSchema.safeParse(JSON.parse(surowy));
  if (!wynik.success) throw new BladMisji("Misja ma zły format: " + wynik.error.message);
  return { id, tresc: wynik.data };
}

/** Zmienia tylko x, y i szer wskazanych przedmiotów w pliku misji; reszta pliku zostaje. */
export async function zapiszPozycjePliku(id: string, pozycje: Pozycje, katalog: string = KATALOG): Promise<void> {
  if (!/^[a-z0-9-]+$/.test(id)) throw new BladMisji("Zły identyfikator misji", 400);
  const plik = path.join(katalog, id + ".json");
  let surowy: string;
  try {
    surowy = await readFile(plik, "utf8");
  } catch {
    throw new BladMisji("Nie ma takiej misji", 404);
  }
  const dane = JSON.parse(surowy) as { przedmioty?: Record<string, { x: number; y: number; szer: number }> };
  for (const [przedmiot, miejsce] of Object.entries(pozycje)) {
    const cel = dane.przedmioty?.[przedmiot];
    if (!cel) throw new BladMisji("Nie ma przedmiotu " + przedmiot, 400);
    if (miejsce.x !== undefined) cel.x = miejsce.x;
    if (miejsce.y !== undefined) cel.y = miejsce.y;
    if (miejsce.szer !== undefined) cel.szer = miejsce.szer;
  }
  const wynik = misjaSchema.safeParse(dane);
  if (!wynik.success) throw new BladMisji("Po zmianie misja ma zły format: " + wynik.error.message);
  await writeFile(plik, JSON.stringify(dane, null, 2) + "\n", "utf8");
}

/** Wersja pliku misji: skrót treści; zmienia się, gdy ktokolwiek (gra, Redakcja, ręka) zmieni plik. */
export function wersjaTresci(surowy: string): string {
  return createHash("sha1").update(surowy).digest("hex").slice(0, 16);
}

export async function wczytajWersje(id: string, katalog: string = KATALOG): Promise<string> {
  if (!/^[a-z0-9-]+$/.test(id)) throw new BladMisji("Zły identyfikator misji", 400);
  try {
    return wersjaTresci(await readFile(path.join(katalog, id + ".json"), "utf8"));
  } catch {
    throw new BladMisji("Nie ma takiej misji", 404);
  }
}

/**
 * Edycja z Redakcji: podmienia w pliku tylko `kroki` i dopisuje NOWE przedmioty (istniejących, w tym ich położeń, nie rusza).
 * Odmawia (409), gdy plik zmienił się od chwili wczytania (`wersja`). Walidacja leży po stronie serwisu (przed zapisem).
 */
export async function zapiszKrokiPliku(
  id: string,
  wersja: string,
  kroki: unknown[],
  nowePrzedmioty: Record<string, unknown>,
  sprawdz: (m: Misja) => string[],
  katalog: string = KATALOG,
): Promise<string> {
  if (!/^[a-z0-9-]+$/.test(id)) throw new BladMisji("Zły identyfikator misji", 400);
  const plik = path.join(katalog, id + ".json");
  let surowy: string;
  try {
    surowy = await readFile(plik, "utf8");
  } catch {
    throw new BladMisji("Nie ma takiej misji", 404);
  }
  if (wersjaTresci(surowy) !== wersja) throw new BladMisji("Plik zmienił się od wczytania: odśwież stronę, żeby nie nadpisać cudzych zmian", 409);
  const dane = JSON.parse(surowy) as { przedmioty: Record<string, unknown>; kroki: unknown[] };
  for (const [nazwa, p] of Object.entries(nowePrzedmioty)) if (!(nazwa in dane.przedmioty)) dane.przedmioty[nazwa] = p;
  dane.kroki = kroki;
  const wynik = misjaSchema.safeParse(dane);
  if (!wynik.success) throw new BladMisji("Po zmianie misja ma zły format: " + wynik.error.message);
  const bledy = sprawdz(wynik.data);
  if (bledy.length) throw new BladMisji("Misja po zmianie jest niespójna: " + bledy.join("; "));
  const nowy = JSON.stringify(dane, null, 2) + "\n";
  await writeFile(plik, nowy, "utf8");
  return wersjaTresci(nowy);
}

/** Dla każdego głosu w misji: czy jest nagranie mp3 (klucz `rola|jez|tekst`). Gra odtwarza brakujące syntezatorem przeglądarki. */
export function sprawdzNagrania(m: Misja, publiczny: string = path.join(process.cwd(), "public")): Record<string, boolean> {
  const wynik: Record<string, boolean> = {};
  const dodaj = (rola: string, mowa: { jez: "pl" | "en"; tekst: string }[]) => {
    for (const s of mowa) wynik[`${rola}|${s.jez}|${s.tekst}`] = existsSync(path.join(publiczny, sciezkaGlosuZRoli(rola, s.tekst, s.jez)));
  };
  for (const k of m.kroki) {
    if (k.typ === "kwestia") dodaj(k.postac, k.mowa);
    else {
      dodaj(k.postac, k.polecenie);
      if (k.typ === "znajdz_i_powiedz") dodaj(k.postac, k.pochwala);
    }
  }
  for (const rola of ["pip", "mumbo"]) for (const f of [...m.frazy.dobrze, m.frazy.jeszczeRaz, m.frazy.powiedz, m.frazy.probowal]) dodaj(rola, f);
  return wynik;
}
