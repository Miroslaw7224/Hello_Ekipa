// Generuje obrazek lokalnie (FLUX.1-schnell w ComfyUI) i wycina białe tło.
// Użycie: npm run flux -- --wszystkie (cała lista z scripts/przedmioty-flux.json)  (z nazwą: tylko pasujące, np. bombka) albo  npm run flux -- <nazwa> "opis po angielsku" [--tlo]   (bez --tlo: przedmiot na przezroczystym tle → public/przedmioty/<nazwa>.png)
//   --tlo: scena 16:9 → public/tla/<nazwa>.jpg (bez wycinania tła)
// Serwer ComfyUI startuje sam i na końcu jest zatrzymywany (tylko 127.0.0.1, tryb offline, bez węzłów API).
import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { raw, usunTlo, czysc, bbox, wytnij, dziurki, usunSlady } from "./lib/obraz.mjs";

const OUT = path.resolve(import.meta.dirname, "../public");
const APP = path.join(os.homedir(), "ai/comfyui/app");
const PORT = 8188;
const BAZA = `http://127.0.0.1:${PORT}`;
const STYL = "children's picture book sticker illustration, same consistent art style, thick dark brown outline, bright saturated colors, soft flat shading, cute and cheerful, single object centered, plain pure white background, no text";
const STYL_TLO = "children's picture book background illustration, warm cozy Christmas, soft bright colors, painterly, no people, no text";

// Szczegółowość: FLUX_ROZMIAR (bok generowanego obrazu, domyślnie 1024), FLUX_KROKI (kroki próbkowania, domyślnie 4 jak w schnell), FLUX_WYS (wysokość pliku w px, domyślnie 512; iPad mini ma ekran 2x, więc 300 px było za mało).
const ROZMIAR = Number(process.env.FLUX_ROZMIAR ?? 1024);
const KROKI = Number(process.env.FLUX_KROKI ?? 4);
const WYSOKOSC = Number(process.env.FLUX_WYS ?? 512);

const args = process.argv.slice(2);
const tlo = args.includes("--tlo");
const wszystkie = args.includes("--wszystkie");
const [nazwa, opis] = args.filter((a) => !a.startsWith("--"));
if (!wszystkie && (!nazwa || !opis)) { console.error('Użycie: npm run flux -- <nazwa> "opis po angielsku" [--tlo]  albo  npm run flux -- --wszystkie'); process.exit(1); }

function workflow(prompt, w, h, seed) {
  return {
    1: { class_type: "UnetLoaderGGUF", inputs: { unet_name: "flux1-schnell-Q4_K_S.gguf" } },
    2: { class_type: "DualCLIPLoader", inputs: { clip_name1: "t5xxl_fp8_e4m3fn.safetensors", clip_name2: "clip_l.safetensors", type: "flux" } },
    3: { class_type: "VAELoader", inputs: { vae_name: "ae.safetensors" } },
    4: { class_type: "CLIPTextEncode", inputs: { text: prompt, clip: ["2", 0] } },
    5: { class_type: "CLIPTextEncode", inputs: { text: "", clip: ["2", 0] } },
    6: { class_type: "EmptyLatentImage", inputs: { width: w, height: h, batch_size: 1 } },
    7: { class_type: "KSampler", inputs: { model: ["1", 0], positive: ["4", 0], negative: ["5", 0], latent_image: ["6", 0], seed, steps: KROKI, cfg: 1, sampler_name: "euler", scheduler: "simple", denoise: 1 } },
    8: { class_type: "VAEDecode", inputs: { samples: ["7", 0], vae: ["3", 0] } },
    9: { class_type: "SaveImage", inputs: { images: ["8", 0], filename_prefix: "ekipa" } },
  };
}

const serwer = spawn("micromamba", ["run", "-n", "flux-comfy", "python", "main.py", "--listen", "127.0.0.1", "--port", String(PORT), "--disable-auto-launch", "--offline", "--disable-api-nodes", "--disable-partner-nodes"], { cwd: APP, stdio: "ignore" });
const stop = () => { if (!serwer.killed) serwer.kill("SIGTERM"); };
process.on("exit", stop);
process.on("SIGINT", () => { stop(); process.exit(130); });

async function czekajNaSerwer() {
  for (let i = 0; i < 180; i++) {
    try { if ((await fetch(BAZA + "/system_stats")).ok) return; } catch { /* jeszcze startuje */ }
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("Serwer ComfyUI nie wstał w 3 minuty");
}

async function generuj(nazwa, opis, tlo) {
  const [w, h] = tlo ? [1344, 768] : [ROZMIAR, ROZMIAR];
  const seed = Math.floor(Math.random() * 2 ** 31);
  const prompt = `${opis}, ${tlo ? STYL_TLO : STYL}`;
  const r = await fetch(BAZA + "/prompt", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prompt: workflow(prompt, w, h, seed) }) });
  if (!r.ok) throw new Error("ComfyUI odrzucił zadanie: " + (await r.text()));
  const { prompt_id } = await r.json();
  let plik;
  for (let i = 0; i < 600 && !plik; i++) {
    await new Promise((res) => setTimeout(res, 1000));
    const hist = await (await fetch(BAZA + "/history/" + prompt_id)).json();
    const wyj = hist[prompt_id]?.outputs?.[9]?.images?.[0];
    if (wyj) plik = wyj;
    else if (hist[prompt_id]?.status?.status_str === "error") throw new Error("Błąd generowania w ComfyUI");
  }
  if (!plik) throw new Error("Generowanie trwa za długo");
  const png = Buffer.from(await (await fetch(`${BAZA}/view?filename=${encodeURIComponent(plik.filename)}&subfolder=${encodeURIComponent(plik.subfolder)}&type=${plik.type}`)).arrayBuffer());
  if (tlo) {
    await mkdir(path.join(OUT, "tla"), { recursive: true });
    await sharp(png).resize({ width: 1600 }).jpeg({ quality: 82 }).toFile(path.join(OUT, "tla", nazwa + ".jpg"));
    console.log("tla/" + nazwa + ".jpg gotowe (seed " + seed + ")");
  } else {
    const tmp = path.join(os.tmpdir(), "flux-" + nazwa + ".png");
    await writeFile(tmp, png);
    const img = await raw(tmp);
    const rogi = [0, img.w - 1, (img.h - 1) * img.w, img.h * img.w - 1].map((p) => p * 4);
    const bg = [0, 1, 2].map((k) => Math.round(rogi.reduce((s, p) => s + img.data[p + k], 0) / 4)); // kolor tła z rogów (biały, a dla białych przedmiotów ciemny)
    usunTlo(img, bg, 60);
    czysc(img, 0, 0, img.w, img.h, 0.2); // 0.2: odcina też osobne cienie pod przedmiotem
    const ramki = JSON.parse(await readFile(path.join(import.meta.dirname, "ramki-dziurek.json"), "utf8"));
    if (ramki[nazwa]) dziurki(img, ramki[nazwa]);
    usunSlady(img); // jasne ślady na krawędziach (obwódka, ząbki przy kokardach)
    const buf = await wytnij(img, bbox(img, 0, 0, img.w, img.h));
    await mkdir(path.join(OUT, "przedmioty"), { recursive: true });
    await sharp(buf).resize({ height: WYSOKOSC, withoutEnlargement: true }).png({ compressionLevel: 9 }).toFile(path.join(OUT, "przedmioty", nazwa + ".png"));
    console.log("przedmioty/" + nazwa + ".png gotowe (seed " + seed + ")");
  }
}

try {
  await czekajNaSerwer();
  if (wszystkie) {
    const lista = JSON.parse(await readFile(path.join(import.meta.dirname, "przedmioty-flux.json"), "utf8"));
    for (const [n, o] of Object.entries(lista)) if (!nazwa || nazwa.split(",").some((s) => n.includes(s))) await generuj(n, o, false);
  } else {
    await generuj(nazwa, opis, tlo);
  }
} finally {
  stop();
}
