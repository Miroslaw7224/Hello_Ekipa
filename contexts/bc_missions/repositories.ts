import { readFile } from "node:fs/promises";
import path from "node:path";
import { misjaSchema } from "./schemas";
import type { MisjaZPliku } from "./models";

const KATALOG = path.join(process.cwd(), "content", "missions");

export class BladMisji extends Error {
  constructor(
    message: string,
    readonly status: 400 | 404 | 422 = 422,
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
