// Przycina nagrania postaci (zielone tło) do wspólnego kadru i odchudza je do public/postacie/<postac>/<poza>.mp4.
// Źródła: assets-zrodlowe/<postac>/<Postac>_<poza>.mp4. Użycie: npm run wideo
// Zielone tło wycina przeglądarka na żywo (src/features/misja/zielony-ekran.ts), więc plik zostaje zwykłym mp4 (działa w Safari).
import ffmpeg from "ffmpeg-static";
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const SZEROKOSC = 480;

function zielone(r, g, b) {
  return g > 90 && g - Math.max(r, b) > 45;
}

/** Obwiednia „nie-zielonych” pikseli po wszystkich klatkach (4 klatki/s, 320x180). */
function obwiednia(plik) {
  const w = 320, h = 180;
  const p = spawnSync(ffmpeg, ["-v", "error", "-i", plik, "-vf", `fps=4,scale=${w}:${h}`, "-an", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 28 });
  const buf = p.stdout;
  let minX = w, minY = h, maxX = 0, maxY = 0;
  for (let f = 0; f + w * h * 3 <= buf.length; f += w * h * 3) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = f + (y * w + x) * 3;
      if (!zielone(buf[i], buf[i + 1], buf[i + 2])) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    }
  }
  const k = 1280 / w;
  return { x0: minX * k, y0: minY * k, x1: (maxX + 1) * k, y1: (maxY + 1) * k };
}

/** Najdłuższy fragment (w sekundach), w którym postać nie wystaje poza górną krawędź kadru (nagrania AI bywają ucięte). null = całe nagranie jest czyste. */
function czysteOkno(plik) {
  const w = 1280, wiersze = 4, fps = 24;
  const p = spawnSync(ffmpeg, ["-v", "error", "-i", plik, "-vf", `fps=${fps},crop=${w}:${wiersze}:0:0`, "-an", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], { maxBuffer: 1 << 28 });
  const buf = p.stdout, rozmiar = w * wiersze * 3;
  const ucieta = [];
  for (let f = 0; f + rozmiar <= buf.length; f += rozmiar) {
    let n = 0;
    for (let i = 0; i < w * wiersze; i++) if (!zielone(buf[f + i * 3], buf[f + i * 3 + 1], buf[f + i * 3 + 2])) n++;
    ucieta.push(n > 20);
  }
  if (!ucieta.some(Boolean)) return null;
  let best = { start: 0, len: 0 }, start = -1;
  for (let i = 0; i <= ucieta.length; i++) {
    if (i < ucieta.length && !ucieta[i]) { if (start < 0) start = i; continue; }
    if (start >= 0 && i - start > best.len) best = { start, len: i - start };
    start = -1;
  }
  const margines = 3; // klatki zapasu przy cięciu
  return { start: (best.start + margines) / fps, dlugosc: Math.max(0, best.len - 2 * margines) / fps };
}

for (const postac of readdirSync(path.join(ROOT, "assets-zrodlowe"))) {
  const katalog = path.join(ROOT, "assets-zrodlowe", postac);
  const pliki = readdirSync(katalog).filter((n) => n.endsWith(".mp4"));
  if (!pliki.length) continue; // np. kopie obrazków, nie postać
  const obw = pliki.map((n) => obwiednia(path.join(katalog, n)));
  const margines = 16;
  const x0 = Math.max(0, Math.floor(Math.min(...obw.map((o) => o.x0))) - margines);
  const y0 = Math.max(0, Math.floor(Math.min(...obw.map((o) => o.y0))) - margines);
  const x1 = Math.min(1280, Math.ceil(Math.max(...obw.map((o) => o.x1))) + margines);
  const y1 = Math.min(720, Math.ceil(Math.max(...obw.map((o) => o.y1))) + margines);
  const w = (x1 - x0) & ~1, h = (y1 - y0) & ~1;
  console.log(postac, "kadr", { x0, y0, w, h });
  mkdirSync(path.join(ROOT, "public", "postacie", postac), { recursive: true });
  for (const n of pliki) {
    const poza = n.replace(/^[^_]+_/, "").replace(/\.mp4$/, "").toLowerCase();
    const wyj = path.join(ROOT, "public", "postacie", postac, poza + ".mp4");
    const wys = Math.round((SZEROKOSC * h) / w / 2) * 2;
    const okno = czysteOkno(path.join(katalog, n));
    if (okno) console.log(poza, "ucięta góra: biorę fragment", okno.start.toFixed(2) + "s +" + okno.dlugosc.toFixed(2) + "s");
    const wejscie = okno ? ["-ss", String(okno.start), "-t", String(okno.dlugosc)] : [];
    const r = spawnSync(ffmpeg, ["-y", "-v", "error", ...wejscie, "-i", path.join(katalog, n), "-vf", `crop=${w}:${h}:${x0}:${y0},scale=${SZEROKOSC}:${wys}`, "-an", "-c:v", "libx264", "-crf", "22", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", wyj]);
    console.log(poza, r.status === 0 ? "ok" : "BŁĄD " + r.stderr, SZEROKOSC + "x" + wys);
    // zapas dla przeglądarek bez H.264 (Safari bierze mp4, reszta może wziąć webm)
    const webm = spawnSync(ffmpeg, ["-y", "-v", "error", ...wejscie, "-i", path.join(katalog, n), "-vf", `crop=${w}:${h}:${x0}:${y0},scale=${SZEROKOSC}:${wys}`, "-an", "-c:v", "libvpx-vp9", "-crf", "30", "-b:v", "0", "-pix_fmt", "yuv420p", wyj.replace(/\.mp4$/, ".webm")]);
    console.log(poza, "webm", webm.status === 0 ? "ok" : "BŁĄD " + webm.stderr);
  }
}
