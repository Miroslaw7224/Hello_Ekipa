// Odgłosy zwierząt: z surowych nagrań (assets-zrodlowe/odglosy/<nazwa>-<wersja>.mp3, ElevenLabs Sound Effects v3) robi public/odglosy/<nazwa>.mp3.
// Przycina, wycisza brzegi i wyrównuje głośność do głosów postaci. Inna wersja nagrania: zmień numer w tabeli i uruchom ponownie.
// Użycie: node scripts/odglosy.mjs   (odsłuch wszystkich wersji: assets-zrodlowe/odglosy/odsluch.html)
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import ffmpeg from "ffmpeg-static";

const Z = "assets-zrodlowe/odglosy/";
/** nazwa: [wersja, od (s), długość (s), głośność szczytowa (dB)] */
const ODGLOSY = {
  krowa: [3, 0.65, 2.0, -13], kaczka: [3, 0.45, 2.3, -14], swinka: [1, 0.05, 2.2, -14], kon: [3, 0.1, 2.0, -14], koza: [4, 0.5, 1.2, -14],
  owca: [2, 0.4, 1.9, -14], jagnie: [3, 0.33, 1.0, -14], ciele: [3, 0.25, 1.5, -14], osiol: [4, 0.35, 2.6, -14], kot: [2, 0.05, 1.7, -14],
  pies: [2, 0.15, 1.6, -13], ptak: [2, 0.15, 2.3, -16], ges: [1, 0.45, 2.4, -15], kura: [3, 0.3, 2.4, -14], piskle: [4, 0.05, 1.5, -17],
  zaba: [4, 0.2, 2.2, -13], ryba: [3, 0.15, 1.1, -15], sowa: [4, 0.25, 2.9, -13], jelen: [2, 0.18, 1.2, -14], krolik: [3, 0.5, 2.1, -16],
  nietoperz: [2, 0.8, 1.6, -18], jez: [4, 7.3, 2.2, -20], lis: [4, 0.42, 0.9, -14], mysz: [1, 0.42, 1.1, -17], kret: [1, 0.2, 2.2, -20],
  borsuk: [1, 0.62, 1.9, -15], pszczola: [2, 0.2, 2.3, -18], mucha: [1, 0.5, 2.2, -19], motyl: [3, 0.1, 1.7, -23], chrzaszcz: [2, 0.25, 1.5, -18],
  "konik-polny": [2, 0.1, 1.9, -20], wydra: [4, 1.4, 1.0, -15], bobr: [3, 0.22, 0.9, -13], labedz: [4, 0.05, 2.3, -15], foka: [1, 0.08, 2.2, -14],
  krab: [3, 0.35, 1.8, -19], mewa: [1, 0.3, 2.6, -16], szelest: [2, 0.3, 2.0, -23], babelki: [4, 0.2, 1.2, -16], dzwonek: [1, 0, 1.6, -16],
  grzechotka: [1, 0, 1.6, -16], skrzypniecie: [1, 0, 1.8, -17], chrapanie: [1, 0, 2.6, -19],
  wiatr: [3, 0.35, 2.0, -18], deszcz: [3, 1, 2.4, -24], migawka: [1, 0, 0.45, -14],
};
const pcm = (plik, od, dl) => {
  const b = execFileSync(ffmpeg, ["-v", "error", "-ss", String(od), "-t", String(dl), "-i", plik, "-ac", "1", "-ar", "44100", "-f", "s16le", "-"], { maxBuffer: 1 << 28 });
  return new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~1)));
};
mkdirSync("public/odglosy", { recursive: true });
for (const [nazwa, [wersja, od, dl, cel]] of Object.entries(ODGLOSY)) {
  const plik = Z + nazwa + "-" + wersja + ".mp3";
  const a = pcm(plik, od, dl);
  let okno = 0; // najgłośniejsze 20 ms (tak samo mierzona głośność głosów to ok. -12 dB)
  let szczyt = 0;
  for (let i = 0; i + 882 <= a.length; i += 882) {
    let s = 0;
    for (let j = 0; j < 882; j++) {
      const v = a[i + j] / 32768;
      s += v * v;
      szczyt = Math.max(szczyt, Math.abs(v));
    }
    okno = Math.max(okno, Math.sqrt(s / 882));
  }
  const wzmocnienie = Math.min(cel - 20 * Math.log10(okno), -1.5 - 20 * Math.log10(szczyt)); // bez przesterowania
  const t = a.length / 44100;
  const zanik = Math.min(0.35, t / 3);
  execFileSync(ffmpeg, ["-v", "error", "-y", "-ss", String(od), "-t", String(dl), "-i", plik, "-af", `volume=${wzmocnienie.toFixed(1)}dB,afade=t=in:d=0.02,afade=t=out:st=${(t - zanik).toFixed(2)}:d=${zanik.toFixed(2)}`, "-ac", "1", "-b:a", "96k", "public/odglosy/" + nazwa + ".mp3"]);
  console.log(nazwa.padEnd(12), "wersja", wersja, t.toFixed(1) + " s", wzmocnienie.toFixed(1) + " dB");
}
writeFileSync(Z + "odsluch.html", `<!doctype html><meta charset="utf-8"><title>Odgłosy do odsłuchu</title><style>body{font:16px sans-serif;margin:24px}td{padding:4px 8px}audio{height:32px;width:210px}.w{background:#d9f2d9}</style><h1>Odgłosy: 4 wersje każdego</h1><p>Zielona jest w grze (przycięta i wyrównana głośnością).</p><table>${Object.entries(ODGLOSY).map(([n, [w]]) => "<tr><th align=left>" + n + "</th>" + [1, 2, 3, 4].map((v) => "<td" + (v === w ? " class=w" : "") + ">" + v + " <audio controls preload=none src='" + n + "-" + v + ".mp3'></audio></td>").join("") + "</tr>").join("")}</table>`);
