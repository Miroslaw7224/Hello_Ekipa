import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { misjaSchema, type Pozycje } from "./schemas";
import type { MisjaZPliku } from "./models";

const KATALOG = path.join(process.cwd(), "content", "missions");

export class BladMisji extends Error {
  constructor(
    message: string,
    readonly status: 400 | 403 | 404 | 422 = 422,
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
