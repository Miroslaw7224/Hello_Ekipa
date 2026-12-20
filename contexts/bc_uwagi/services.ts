import type { Uwaga } from "./models";
import { zapiszUwagePliku } from "./repositories";

export class BladUwagi extends Error {
  constructor(message: string, readonly status: 403) {
    super(message);
  }
}

/** Zapis uwagi z nakładki (tylko serwer deweloperski: na produkcji nic nie trafia na dysk). */
export async function zapiszUwage(u: Uwaga, katalog?: string): Promise<string> {
  if (process.env.NODE_ENV === "production") throw new BladUwagi("Uwagi działają tylko w trybie deweloperskim", 403);
  return zapiszUwagePliku(u, katalog);
}
