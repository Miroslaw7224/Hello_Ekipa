// Generuje mp3 z głosami postaci (OpenAI TTS) do public/glosy/<postac>/<nazwa>.mp3. Pomija pliki, które już są.
// KOSZTUJE: uruchamiaj tylko za zgodą użytkownika. Klucz: OPENAI_API_KEY w .env.local (wpisuje użytkownik).
// Użycie: npx tsx --env-file=.env.local scripts/generuj-mp3.ts [--sucho]   (--sucho tylko wypisuje listę, bez wywołań API)
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { misjaSchema, type Mowa, type Postac } from "../contexts/bc_missions/schemas";
import { sciezkaGlosuZRoli } from "../lib/audio/sciezka";

const GLOSY: Record<Postac, { voice: string; instructions: string }> = {
  pip: {
    voice: "ballad",
    instructions:
      "You are Pip, a lively, curious young fox in a children's cartoon, talking to a 5-year-old friend. Be playful and expressive with a real smile in your voice, natural rhythm and small pauses, rising and falling intonation like a person, not a narrator. Never sound like a robot or an announcer.",
  },
  mumbo: {
    voice: "shimmer",
    instructions:
      "You are Mumbo, a warm, jolly, good-natured big bear who loves food, talking to a 5-year-old friend. Be playful and expressive with a real smile in your voice, natural rhythm and small pauses, like a person, not a narrator. Never sound like a robot or an announcer.",
  },
};

const sucho = process.argv.includes("--sucho");
const nadpisz = process.argv.includes("--nadpisz"); // generuje od nowa także istniejące pliki (np. po zmianie głosu)
const misje = await Promise.all(
  (await readdir("content/missions"))
    .filter((f) => f.endsWith(".json"))
    .map(async (f) => misjaSchema.parse(JSON.parse(await readFile(path.join("content/missions", f), "utf8")))),
);

const kwestie = new Map<string, { postac: Postac; tekst: string; pl: boolean }>();
const dodaj = (postac: Postac, mowa: Mowa) => {
  for (const seg of mowa) {
    const sciezka = sciezkaGlosuZRoli(postac, seg.tekst, seg.jez).replace("/glosy/", "").replace(/\.mp3$/, "");
    kwestie.set(sciezka, { postac, tekst: seg.tekst, pl: seg.jez === "pl" });
  }
};
for (const misja of misje) {
  for (const k of misja.kroki) {
    if (k.typ === "kwestia") dodaj(k.postac, k.mowa);
    else {
      dodaj(k.postac, k.polecenie);
      if (k.typ === "znajdz_i_powiedz") dodaj(k.postac, k.pochwala);
    }
  }
  for (const p of ["pip", "mumbo"] as const) {
    for (const f of [...misja.frazy.dobrze, misja.frazy.jeszczeRaz, misja.frazy.powiedz, misja.frazy.probowal]) dodaj(p, f);
  }
}

let wywolan = 0;
for (const [klucz, { postac, tekst, pl }] of kwestie) {
  const plik = path.join("public", "glosy", klucz + ".mp3");
  if (existsSync(plik) && !nadpisz) continue;
  console.log((sucho ? "[sucho] " : "") + klucz + "  <-  " + tekst);
  if (sucho) continue;
  const odp = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "gpt-4o-mini-tts", voice: GLOSY[postac].voice, input: tekst, instructions: GLOSY[postac].instructions + (pl ? " Speak this in natural, clear Polish." : " Speak this word or phrase in clear, friendly English; the child is a beginner, so say it clearly and a bit slower."), response_format: "mp3" }),
  });
  if (!odp.ok) throw new Error("OpenAI TTS: " + odp.status + " " + (await odp.text()));
  await mkdir(path.dirname(plik), { recursive: true });
  await writeFile(plik, Buffer.from(await odp.arrayBuffer()));
  wywolan++;
}
console.log(sucho ? "Do wygenerowania: " + kwestie.size + " kwestii (minus istniejące)" : "Wygenerowano: " + wywolan);
