// Próbka głosu: jedno krótkie zdanie, kilka głosów do porównania na stronie /probki/index.html. KOSZTUJE grosze.
// Użycie: npx tsx --env-file=.env scripts/probka-glosu.ts <postac> "<zdanie>" <glos1> <glos2> ...
import { mkdir, writeFile } from "node:fs/promises";

const [postac, tekst, ...glosy] = process.argv.slice(2);
if (!postac || !tekst || glosy.length === 0) throw new Error("Użycie: probka-glosu.ts <postac> \"<zdanie>\" <glos...>");
const instrukcje =
  process.env.INSTRUKCJA ??
  "Speak naturally and warmly, like a kind friend talking to a 5-year-old. Calm, clear, not exaggerated, not robotic. Slow pace.";
const przyrostek = process.env.PRZYROSTEK ?? "";
await mkdir("public/probki", { recursive: true });
for (const glos of glosy) {
  const odp = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { Authorization: "Bearer " + process.env.OPENAI_API_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "gpt-4o-mini-tts", voice: glos, input: tekst, instructions: instrukcje, response_format: "mp3" }),
  });
  if (!odp.ok) throw new Error("OpenAI TTS: " + odp.status);
  await writeFile(`public/probki/${postac}-${glos}${przyrostek}.mp3`, Buffer.from(await odp.arrayBuffer()));
  console.log("ok", glos);
}
