// Głosy robocze: nagrywa lokalnym modelem (bez kosztów) kwestie bajek z polem "glosy": "robocze" do public/glosy-robocze/.
// Każdą kwestię mówi kilka razy, Whisper sprawdza, co słychać, i zostaje najlepsza próba; Rhubarb liczy ruch ust.
// Użycie: npx tsx scripts/glosy-robocze/generuj.ts [--nadpisz]   (istniejące pliki pomija; po ostatecznych nagraniach usuń pole "glosy" i cały katalog)
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import ffmpeg from "ffmpeg-static";
import { misjaSchema, postacieSceny, type Mowa, type Postac } from "../../contexts/bc_missions/schemas";
import { sciezkaGlosuRoboczego } from "../../lib/audio/sciezka";

const GLOSY: Record<Postac, string> = { pip: "Barbora MacLean", mumbo: "Gilberto Mathias" };
const DOM = os.homedir();
const XTTS = path.join(DOM, ".cache/czytnik-xtts");
const WHISPER = path.join(DOM, "projects/Czytnik/whisper");
const RHUBARB = path.join(DOM, "tools/animacje-2d/rhubarb");
const PS = "/mnt/c/Windows/System32/WindowsPowerShell/v1.0/powershell.exe";
const DOBRZE = 0.85;

type Kwestia = { klucz: string; postac: Postac; jez: "pl" | "en"; tekst: string };
type Proba = { wav: string; ocena: number; slychac: string };

const tmp = path.join(os.tmpdir(), "glosy-robocze");
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
const win = (p: string) => execFileSync("wslpath", ["-w", p]).toString().trim();

const kwestie = new Map<string, Kwestia>();
for (const f of readdirSync("content/missions").filter((n) => n.endsWith(".json"))) {
  const m = misjaSchema.parse(JSON.parse(readFileSync(path.join("content/missions", f), "utf8")));
  if (m.glosy !== "robocze") continue;
  const dodaj = (postac: Postac, mowa: Mowa) => {
    for (const s of mowa) {
      const klucz = sciezkaGlosuRoboczego(postac, s.tekst, s.jez);
      if (!kwestie.has(klucz)) kwestie.set(klucz, { klucz, postac, jez: s.jez, tekst: s.tekst });
    }
  };
  for (const k of m.kroki) {
    if (k.typ === "kwestia") dodaj(k.postac, k.mowa);
    else {
      dodaj(k.postac, k.polecenie);
      if (k.typ === "znajdz_i_powiedz") dodaj(k.postac, k.pochwala);
    }
  }
  for (const s of Object.values(m.sceny))
    for (const { postac } of postacieSceny(s)) for (const fraza of [...m.frazy.dobrze, m.frazy.jeszczeRaz, m.frazy.powiedz, m.frazy.probowal]) dodaj(postac, fraza);
}
const doNagrania = [...kwestie.values()].filter((k) => process.argv.includes("--nadpisz") || !existsSync("public" + k.klucz));
console.log("kwestii: " + kwestie.size + ", do nagrania: " + doNagrania.length);

const robocza = (k: Kwestia) => path.join(tmp, k.klucz.replace(/\.mp3$/, ""));
/** Tekst dla modelu: bez cudzysłowów, zawsze ze znakiem na końcu (bez niego model dopowiada od siebie). */
const doMowienia = (t: string) => t.replace(/[„”"«»]/g, "").replace(/…/g, ".").trim().replace(/:$/, ".").replace(/([^.!?])$/, "$1.").replace(/^./, (z) => z.toUpperCase());

/** Pojedyncze słowo model lubi przedłużyć o sylabę, a pomaga inny zapis; kolejne próby biorą kolejne zapisy. */
function zapisy(k: Kwestia): string[] {
  const t = doMowienia(k.tekst);
  if (k.jez === "pl" || /\s/.test(t)) return [t];
  const slowo = t.replace(/[.!?]$/, "");
  return [t, slowo + "!", slowo.toLowerCase(), slowo + ",", slowo.toLowerCase() + "."];
}

function mow(lista: Kwestia[], proby: number[]) {
  const plik = path.join(tmp, "zadania.json");
  writeFileSync(plik, JSON.stringify(lista.map((k) => ({ plik: robocza(k), zapisy: zapisy(k), jez: k.jez, glos: GLOSY[k.postac], proby }))));
  execFileSync(path.join(XTTS, "venv/bin/python"), ["scripts/glosy-robocze/mowa.py", plik], {
    env: { ...process.env, COQUI_TOS_AGREED: "1", TTS_HOME: path.join(XTTS, "models") },
    stdio: ["ignore", "ignore", "pipe"],
    maxBuffer: 1 << 28,
  });
}

/** Whisper z Czytnika: co słychać w każdym pliku (jedno uruchomienie na język, bo model długo się wczytuje). */
function posluchaj(pliki: string[], jez: "pl" | "en"): string[] {
  if (!pliki.length) return [];
  const kat = path.join(tmp, "whisper-" + jez);
  rmSync(kat, { recursive: true, force: true });
  mkdirSync(kat);
  // krótkie słowo bez ciszy dookoła Whisper gubi
  pliki.forEach((p, i) => execFileSync(ffmpeg as unknown as string, ["-v", "error", "-i", p, "-af", "adelay=300|300,apad=pad_dur=0.7", "-ar", "16000", "-ac", "1", path.join(kat, i + ".wav")]));
  const ps = path.join(kat, "run.ps1");
  writeFileSync(ps, `$w = '${win(WHISPER)}'\nSet-Location -LiteralPath '${win(kat)}'\n$a = @('-m', "$w\\ggml-large-v3-turbo.bin", '-l', '${jez}', '-oj', '-nt')\nforeach ($i in 0..${pliki.length - 1}) { $a += @('-f', "$i.wav") }\n& "$w\\whisper-cli.exe" @a 2>&1 | Out-Null\n`);
  execFileSync(PS, ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", win(ps)], { stdio: "ignore" });
  return pliki.map((_, i) => (JSON.parse(readFileSync(path.join(kat, i + ".wav.json"), "utf8")).transcription as { text: string }[]).map((t) => t.text).join(" ").trim());
}

/** Słowa, które brzmią tak samo, a Whisper zapisuje je inaczej. */
const BRZMI_JAK: Record<string, string> = { b: "bee", be: "bee", beatle: "beetle", dear: "deer", aunt: "ant", swann: "swan" };
const litery = (t: string) => t.toLowerCase().replace(/[^\p{L}]/gu, "");
/** Zgodność liter 0..1 (1 minus odległość edycyjna do dłuższego z tekstów). */
function zgodnosc(a: string, b: string): number {
  const [x, y] = [litery(a), BRZMI_JAK[litery(b)] ?? litery(b)];
  let w = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const n = [i];
    for (let j = 1; j <= y.length; j++) n[j] = Math.min(w[j] + 1, n[j - 1] + 1, w[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    w = n;
  }
  return 1 - w[y.length] / Math.max(x.length, y.length, 1);
}
/** Długość nagrania w sekundach (wav 24 kHz, 16 bitów, mono). */
const sekundy = (p: string) => (readFileSync(p).length - 44) / 48000;

/** Czy po słowie i przerwie słychać jeszcze jakiś dźwięk: model lubi dopowiedzieć sylabę, którą Whisper pomija („Caterpillar… t”). */
function maOgon(p: string): boolean {
  const b = readFileSync(p);
  const RAMKA = 240; // 10 ms przy 24 kHz
  const glosnosc: number[] = [];
  for (let i = 44; i + RAMKA * 2 <= b.length; i += RAMKA * 2) {
    let s = 0;
    for (let j = 0; j < RAMKA; j++) s += b.readInt16LE(i + j * 2) ** 2;
    glosnosc.push(Math.sqrt(s / RAMKA));
  }
  const prog = Math.max(...glosnosc) * 0.03;
  let [mowa, cisza] = [0, 0];
  for (const g of glosnosc) {
    if (g > prog) {
      if (mowa >= 15 && cisza >= 15) return true;
      mowa++;
      cisza = 0;
    } else cisza++;
  }
  return false;
}

const najlepsze = new Map<string, Proba>();
function runda(lista: Kwestia[], proby: number[]) {
  if (!lista.length) return;
  mow(lista, proby);
  for (const jez of ["pl", "en"] as const) {
    const pary = lista.filter((k) => k.jez === jez).flatMap((k) => proby.map((p) => ({ k, wav: robocza(k) + "~" + p + ".wav" })));
    const teksty = posluchaj(pary.map((p) => p.wav), jez);
    pary.forEach(({ k, wav }, i) => {
      // za długie nagranie to zwykle dopowiedziane sylaby, których Whisper nie zapisał
      const nadmiar = Math.max(0, sekundy(wav) / (0.9 + k.tekst.length / 11) - 1);
      const ogon = k.jez === "en" && !/\s/.test(k.tekst.trim()) && maOgon(wav) ? 0.4 : 0;
      const ocena = zgodnosc(k.tekst, teksty[i]) - nadmiar * 0.5 - ogon;
      if (ocena > (najlepsze.get(k.klucz)?.ocena ?? -9)) najlepsze.set(k.klucz, { wav, ocena, slychac: teksty[i] });
    });
  }
}
const slabe = () => doNagrania.filter((k) => (najlepsze.get(k.klucz)?.ocena ?? -9) < DOBRZE);
runda(doNagrania, [0, 1]);
console.log("po 1. rundzie do powtórki: " + slabe().length);
runda(slabe(), [2, 3, 4, 5, 6, 7]);
runda(slabe(), Array.from({ length: 20 }, (_, i) => i + 8));

const usta: Record<Postac, Record<string, [number, string][]>> = { pip: {}, mumbo: {} };
const plikUst = (p: Postac) => `public/postacie/${p}-kukielka/usta.json`;
for (const k of doNagrania) {
  const { wav } = najlepsze.get(k.klucz)!;
  mkdirSync(path.dirname("public" + k.klucz), { recursive: true });
  execFileSync(ffmpeg as unknown as string, ["-v", "error", "-y", "-i", wav, "-b:a", "96k", "public" + k.klucz]);
  const cues = JSON.parse(execFileSync(RHUBARB, ["-q", "-r", "phonetic", "-f", "json", "--extendedShapes", "X", wav], { stdio: ["ignore", "pipe", "ignore"] }).toString()).mouthCues as { start: number; value: string }[];
  usta[k.postac][k.klucz] = cues.map((c) => [Math.round(c.start * 1000), c.value]);
}
for (const p of ["pip", "mumbo"] as const) writeFileSync(plikUst(p), JSON.stringify({ ...JSON.parse(readFileSync(plikUst(p), "utf8")), ...usta[p] }));
writeFileSync(path.join(tmp, "raport.json"), JSON.stringify(doNagrania.map((k) => ({ ...k, ...najlepsze.get(k.klucz) })), null, 1));
console.log("nagrano: " + doNagrania.length + "; do odsłuchu (Whisper słyszy co innego):");
for (const k of slabe()) console.log("  " + k.klucz + "  " + k.tekst + "  ~  " + najlepsze.get(k.klucz)?.slychac);
