// Usuwa jasne ślady na krawędziach istniejących przedmiotów (biała obwódka, ząbki przy kokardach).
// Użycie: node scripts/czysc-krawedzie.mjs <plik.png> [...]   (nadpisuje pliki; zrób kopię przed użyciem)
import sharp from "sharp";
import { raw, usunSlady, bbox, wytnij } from "./lib/obraz.mjs";

for (const plik of process.argv.slice(2)) {
  const img = await raw(plik);
  usunSlady(img);
  const box = bbox(img, 0, 0, img.w, img.h);
  const buf = await wytnij(img, box);
  await sharp(buf).png({ compressionLevel: 9 }).toFile(plik + ".tmp");
  const { rename } = await import("node:fs/promises");
  await rename(plik + ".tmp", plik);
  console.log("ok", plik);
}
