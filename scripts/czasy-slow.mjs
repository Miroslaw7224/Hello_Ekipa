// Zapisuje czasy słów z nagrań głosu (public/glosy) do docs/czasy/slowa.json, lokalnym Whisperem (whisper-cli.exe z Czytnika, przez PowerShell z WSL).
// Użycie: node scripts/czasy-slow.mjs [--robocze]   (--robocze: public/glosy-robocze → docs/czasy/slowa-robocze.json; ok. 3 min: model ładuje się ~80 s na jedno uruchomienie, nagrania idą partiami po języku)
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import os from "node:os";

const WHISPER = process.env.WHISPER_DIR ?? path.join(os.homedir(), "projects/Czytnik/whisper");
const PS = "/mnt/c/Windows/System32/WindowsPowerShell/v1.0/powershell.exe";
const win = (p) => execFileSync("wslpath", ["-w", p]).toString().trim();

const robocze = process.argv.includes("--robocze");
const ZRODLO = robocze ? "public/glosy-robocze" : "public/glosy";
const WYNIK = robocze ? "docs/czasy/slowa-robocze.json" : "docs/czasy/slowa.json";

const tmp = path.join(os.tmpdir(), "czasy-slow");
rmSync(tmp, { recursive: true, force: true });
const grupy = { pl: [], en: [] };
for (const rola of readdirSync(ZRODLO)) {
  for (const f of readdirSync(path.join(ZRODLO, rola))) {
    if (!f.endsWith(".mp3")) continue;
    const jez = f.startsWith("pl-") ? "pl" : "en";
    const kopia = path.join(tmp, jez, rola + "__" + f);
    mkdirSync(path.dirname(kopia), { recursive: true });
    copyFileSync(path.join(ZRODLO, rola, f), kopia);
    grupy[jez].push(kopia);
  }
}

const wynik = !robocze && existsSync(WYNIK) ? JSON.parse(readFileSync(WYNIK, "utf8")) : {};
for (const [jez, pliki] of Object.entries(grupy)) {
  if (!pliki.length) continue;
  const lista = pliki.map((p) => "'" + win(p) + "'").join(",");
  const ps = path.join(tmp, "run-" + jez + ".ps1");
  writeFileSync(ps, `$w = '${win(WHISPER)}'\n$pliki = @(${lista})\n$a = @('-m', "$w\\ggml-large-v3-turbo.bin", '-l', '${jez}', '-ml', '1', '-sow', '-oj')\nforeach ($p in $pliki) { $a += @('-f', $p) }\n& "$w\\whisper-cli.exe" @a 2>&1 | Out-Null\n`);
  execFileSync(PS, ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", win(ps)], { stdio: "inherit", maxBuffer: 1 << 28 });
  for (const p of pliki) {
    const j = JSON.parse(readFileSync(p + ".json", "utf8"));
    const slowa = j.transcription.filter((t) => t.text.trim()).map((t) => ({ s: t.text.trim(), od: t.offsets.from, do: t.offsets.to }));
    const [rola, ...reszta] = path.basename(p).replace(/\.mp3$/, "").split("__");
    wynik[rola + "/" + reszta.join("__")] = slowa;
  }
}
mkdirSync("docs/czasy", { recursive: true });
writeFileSync(WYNIK, JSON.stringify(wynik, null, 1));
console.log("Zapisano " + WYNIK + ": " + Object.keys(wynik).length + " nagrań");
