// Wyrównuje klipy Pipa: stopy na jednej linii, środek stóp w jednym miejscu, ta sama wysokość postaci, jeden rozmiar kadru.
// Kadr i położenie jak w idle.mp4 (540x540), żeby w grze Pip miał ten sam rozmiar co dotąd.
// Użycie: node scripts/wyrownaj-pipa.mjs [--sucho]   (oryginały najpierw kopiuje do archiwum/pip-klipy-przed-wyrownaniem/)
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync } from "node:fs";
import path from "node:path";
import ff from "ffmpeg-static";

const KAT = "public/postacie/pip";
const ARCH = "archiwum/pip-klipy-przed-wyrownaniem";
const W = 540, H = 540;
const CEL = { stopyX: 290, stopyY: 483, wys: 415 }; // zmierzone w idle.mp4 tym samym pomiarem
const sprawdz = process.argv.includes("--sprawdz"); // mierzy gotowe pliki w public/, bez zmian
const sucho = sprawdz || process.argv.includes("--sucho");

function info(plik) {
  const t = execFileSync(ff, ["-hide_banner", "-i", plik], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).toString();
  return t;
}
function meta(plik) {
  let t = "";
  try { info(plik); } catch (e) { t = String(e.stderr); }
  const [, w, h] = t.match(/, (\d{2,5})x(\d{2,5})/);
  const [, hh, mm, ss] = t.match(/Duration: (\d+):(\d+):([\d.]+)/);
  return { w: +w, h: +h, czas: +hh * 3600 + +mm * 60 + +ss };
}
function klatka(plik, t, w, h) {
  return execFileSync(ff, ["-v", "error", "-ss", String(t), "-i", plik, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: w * h * 3 + 1024 });
}
const mediana = (a) => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];

/** Stopy i wysokość postaci w jednej klatce: tło = kolor rogu. */
function zmierz(buf, w, h) {
  const tlo = [buf[0], buf[1], buf[2]];
  const jest = (x, y) => { const i = (y * w + x) * 3; return Math.abs(buf[i] - tlo[0]) + Math.abs(buf[i + 1] - tlo[1]) + Math.abs(buf[i + 2] - tlo[2]) > 90; };
  let dol = -1;
  for (let y = h - 1; y >= 0 && dol < 0; y--) for (let x = 0; x < w; x++) if (jest(x, y)) { dol = y; break; }
  // środek stóp: piksele postaci w dolnych 4% wysokości kadru nad najniższym punktem
  let suma = 0, n = 0;
  for (let y = Math.max(0, dol - Math.round(h * 0.04)); y <= dol; y++) for (let x = 0; x < w; x++) if (jest(x, y)) { suma += x; n++; }
  const sx = suma / n;
  // czubek głowy w pasie kolumn wokół stóp (podniesiona łapa z boku nie zmienia wysokości)
  const pas = Math.round(w * 0.16);
  let gora = dol;
  for (let y = 0; y < dol && gora === dol; y++) for (let x = Math.max(0, Math.round(sx - pas)); x < Math.min(w, Math.round(sx + pas)); x++) if (jest(x, y)) { gora = y; break; }
  return { sx, dol, wys: dol - gora, tlo };
}

const pliki = readdirSync(KAT).filter((f) => f.endsWith(".mp4")).sort();
if (!sucho) mkdirSync(ARCH, { recursive: true });
for (const f of pliki) {
  const wej = path.join(KAT, f);
  const zrodlo = !sprawdz && existsSync(path.join(ARCH, f)) ? path.join(ARCH, f) : wej; // ponowne uruchomienie liczy od oryginału
  const m = meta(zrodlo);
  const pomiary = Array.from({ length: 7 }, (_, i) => zmierz(klatka(zrodlo, (m.czas * (i + 0.5)) / 7, m.w, m.h), m.w, m.h));
  const sx = mediana(pomiary.map((p) => p.sx)), dol = mediana(pomiary.map((p) => p.dol)), wys = mediana(pomiary.map((p) => p.wys));
  const tlo = pomiary[0].tlo;
  const s = CEL.wys / wys;
  const sw = Math.round((m.w * s) / 2) * 2, sh = Math.round((m.h * s) / 2) * 2;
  const x = Math.round(W + sx * s - CEL.stopyX), y = Math.round(H + dol * s - CEL.stopyY);
  const kolor = "0x" + tlo.map((c) => c.toString(16).padStart(2, "0")).join("");
  const filtr = `scale=${sw}:${sh}:flags=lanczos,pad=${sw + 2 * W}:${sh + 2 * H}:${W}:${H}:color=${kolor},crop=${W}:${H}:${x}:${y}`;
  console.log(f.padEnd(15), `${m.w}x${m.h} stopy x=${sx.toFixed(0)} y=${dol} wys=${wys} skala=${s.toFixed(3)}`);
  if (sucho) continue;
  if (!existsSync(path.join(ARCH, f))) copyFileSync(wej, path.join(ARCH, f));
  const tmp = wej + ".tmp.mp4";
  execFileSync(ff, ["-v", "error", "-y", "-i", zrodlo, "-vf", filtr, "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", tmp]);
  renameSync(tmp, wej);
}
