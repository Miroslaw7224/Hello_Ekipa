// Robi arkusze kontrolne przedmiotów do przeglądu wzrokowego. Użycie: node scripts/podglad-przedmiotow.mjs <katalog-wyjściowy> [nazwa,nazwa…]
// Tła: magenta (ujawnia białe obwódki, dziurki i cienie, bo przezroczystość robi się różowa) i ciemne (ujawnia jasne plamki).
// Dla każdej grupy 6 przedmiotów: arkusz-<n>-magenta.png, arkusz-<n>-ciemny.png, arkusz-<n>-gora.png (górne 35%: pętle, kokardy, zawieszki).
import sharp from "sharp";
import { mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const WE = process.env.PRZEDMIOTY_DIR ?? path.resolve(import.meta.dirname, "../public/przedmioty"); // PRZEDMIOTY_DIR: inny katalog, np. stare wersje do testu
const [wyj, filtr] = process.argv.slice(2);
if (!wyj) { console.error("Użycie: node scripts/podglad-przedmiotow.mjs <katalog-wyjściowy> [nazwa,nazwa…]"); process.exit(1); }
await mkdir(wyj, { recursive: true });

const wszystkie = (await readdir(WE)).filter((f) => f.endsWith(".png")).map((f) => f.slice(0, -4)).sort();
const nazwy = filtr ? filtr.split(",") : wszystkie;
const T = 260, KOLUMNY = 3, NA_ARKUSZ = 6;

async function komorka(nazwa, tylkoGora) {
  let img = sharp(path.join(WE, nazwa + ".png"));
  if (tylkoGora) {
    const m = await img.metadata();
    img = img.extract({ left: 0, top: 0, width: m.width, height: Math.round(m.height * 0.35) });
  }
  return img.resize(T - 20, T - 50, { fit: "inside", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
}
function podpis(nazwa) {
  return Buffer.from(`<svg width="${T}" height="30" xmlns="http://www.w3.org/2000/svg"><text x="${T / 2}" y="22" font-size="18" fill="white" text-anchor="middle" font-family="sans-serif" stroke="black" stroke-width="0.6">${nazwa}</text></svg>`);
}
async function arkusz(grupa, plik, tlo, tylkoGora) {
  const wiersze = Math.ceil(grupa.length / KOLUMNY);
  const skladniki = [];
  for (let i = 0; i < grupa.length; i++) {
    const x = (i % KOLUMNY) * T, y = Math.floor(i / KOLUMNY) * T;
    skladniki.push({ input: await komorka(grupa[i], tylkoGora), left: x + 10, top: y + 5 });
    skladniki.push({ input: podpis(grupa[i]), left: x, top: y + T - 32 });
  }
  await sharp({ create: { width: KOLUMNY * T, height: wiersze * T, channels: 4, background: tlo } }).composite(skladniki).png().toFile(path.join(wyj, plik));
}

for (let g = 0; g * NA_ARKUSZ < nazwy.length; g++) {
  const grupa = nazwy.slice(g * NA_ARKUSZ, (g + 1) * NA_ARKUSZ);
  const n = String(g + 1);
  await arkusz(grupa, `arkusz-${n}-magenta.png`, "#ff00ff", false);
  await arkusz(grupa, `arkusz-${n}-ciemny.png`, "#1a1a1a", false);
  await arkusz(grupa, `arkusz-${n}-gora.png`, "#1a1a1a", true);
  console.log(`arkusz ${n}: ${grupa.join(", ")}`);
}
