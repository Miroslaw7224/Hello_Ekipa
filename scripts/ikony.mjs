// Ikona aplikacji: Pip na ciemnym tle gry. Uruchom: node scripts/ikony.mjs
import sharp from "sharp";

const TLO = "#0b1530";
const calosc = await sharp("public/postacie/pip/idle.png").trim().toBuffer();
const m = await sharp(calosc).metadata();
// Tylko głowa i tors (bez ogona), żeby Pip był duży na małej ikonie.
const pip = await sharp(calosc).extract({ left: Math.round(m.width * 0.15), top: 0, width: Math.round(m.width * 0.85), height: Math.round(m.height * 0.5) }).toBuffer();

async function ikona(rozmiar, plik) {
  const bok = Math.round(rozmiar * 0.86);
  const postac = await sharp(pip).resize({ height: bok, width: bok, fit: "inside" }).toBuffer();
  await sharp({ create: { width: rozmiar, height: rozmiar, channels: 4, background: TLO } })
    .composite([{ input: postac, gravity: "centre" }])
    .png()
    .toFile(plik);
}

await ikona(180, "app/apple-icon.png");
await ikona(192, "public/icon-192.png");
await ikona(512, "public/icon-512.png");
