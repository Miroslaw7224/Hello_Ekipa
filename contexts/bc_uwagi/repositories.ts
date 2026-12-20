import { appendFile, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Uwaga } from "./models";

/** Uwagi leżą w repo (poza gitem): Claude Code pilnuje tu pliku log.txt i czyta PNG i JSON. */
const KATALOG = path.join(process.cwd(), "uwagi");

export async function zapiszUwagePliku(u: Uwaga, katalog: string = KATALOG, teraz: Date = new Date()): Promise<string> {
  await mkdir(katalog, { recursive: true });
  const p = (n: number, d = 2) => String(n).padStart(d, "0");
  const nazwa = `uwaga-${teraz.getFullYear()}${p(teraz.getMonth() + 1)}${p(teraz.getDate())}-${p(teraz.getHours())}${p(teraz.getMinutes())}${p(teraz.getSeconds())}-${p(teraz.getMilliseconds(), 3)}`;
  let obraz: string | null = null;
  if (u.obraz) {
    obraz = nazwa + ".png";
    await writeFile(path.join(katalog, obraz), Buffer.from(u.obraz.split(",", 2)[1], "base64"));
  }
  await writeFile(path.join(katalog, nazwa + ".json"), JSON.stringify({ komentarz: u.komentarz, obraz, kontekst: u.kontekst }, null, 2) + "\n", "utf8");
  await appendFile(path.join(katalog, "log.txt"), `${nazwa} | ${u.komentarz.replace(/\s+/g, " ")}\n`, "utf8");
  return nazwa;
}
