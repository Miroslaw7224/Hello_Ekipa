// Z czasów słów (docs/czasy/slowa.json) i tekstu misji robi harmonogram klipów postaci: content/ruchy.json.
// Użycie: npx tsx scripts/generuj-ruchy.ts   (najpierw node scripts/czasy-slow.mjs)
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { misjaSchema, type Mowa, type Postac } from "../contexts/bc_missions/schemas";
import { dobierzRuchy, kluczNagrania, type SlowoCzas, type Wpis } from "../lib/ruchy/dobierzRuchy";

const slowa: Record<string, SlowoCzas[]> = JSON.parse(await readFile("docs/czasy/slowa.json", "utf8"));
const misje = await Promise.all(
  (await readdir("content/missions"))
    .filter((f) => f.endsWith(".json"))
    .map(async (f) => misjaSchema.parse(JSON.parse(await readFile(path.join("content/missions", f), "utf8")))),
);
const kwestie = new Map<string, { jez: "pl" | "en"; tekst: string }>();
const dodaj = (postac: Postac, mowa: Mowa) => {
  for (const seg of mowa) kwestie.set(kluczNagrania(postac, seg.jez, seg.tekst), { jez: seg.jez, tekst: seg.tekst });
};
for (const m of misje) {
  for (const k of m.kroki) {
    if (k.typ === "kwestia") dodaj(k.postac, k.mowa);
    else {
      dodaj(k.postac, k.polecenie);
      if (k.typ === "znajdz_i_powiedz") dodaj(k.postac, k.pochwala);
    }
  }
  for (const p of ["pip", "mumbo"] as const) for (const f of [...m.frazy.dobrze, m.frazy.jeszczeRaz, m.frazy.powiedz, m.frazy.probowal]) dodaj(p, f);
}
const wynik: Record<string, Wpis[]> = {};
let brak = 0;
for (const [klucz, { jez, tekst }] of [...kwestie].sort(([a], [b]) => a.localeCompare(b))) {
  if (!slowa[klucz]) {
    brak++;
    continue;
  }
  wynik[klucz] = dobierzRuchy(slowa[klucz], tekst, jez);
}
await writeFile("content/ruchy.json", JSON.stringify(wynik, null, 1) + "\n");
console.log("content/ruchy.json: " + Object.keys(wynik).length + " nagrań, bez czasów (zostaje talk): " + brak);
