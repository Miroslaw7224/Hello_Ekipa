// Wycina pozy, przedmioty i tła z arkuszy Gemini do public/. Użycie: npm run grafiki [katalog-źródłowy]
// Domyślnie źródło to C:\\Users\\miro7\\Downloads\\Ekipa (czyli /mnt/c/Users/miro7/Downloads/Ekipa w WSL).
import sharp from "sharp";
import { raw, usunTlo, czysc, bbox, wytnij } from "./lib/obraz.mjs";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const SRC = process.argv[2] ?? "/mnt/c/Users/miro7/Downloads/Ekipa";
const OUT = path.resolve(import.meta.dirname, "../public");

const POSY_PIP = ["idle", "happy", "surprised", "oops", "talk", "wave", "scan", "bored"];
const POSY_MUMBO = ["idle", "happy", "surprised", "oops", "talk", "wave", "tasting", "bored"];
const PRZEDMIOTY = [
  "choinka", "gwiazdka", "prezent", "dzwonek",
  "pierniczek", "mleko", "sniezynka", "bombka-red",
  "bombka-green", "bombka-yellow", "bombka-blue", "czapka-mikolaja",
];

async function arkuszPoz(plik, nazwy, katalog, wysokoscDocelowa) {
  const img = await raw(path.join(SRC, plik));
  usunTlo(img, [255, 255, 255], 60);
  const cw = img.w / 4, ch = img.h / 2;
  nazwy.forEach((_, i) => czysc(img, Math.floor((i % 4) * cw), Math.floor(Math.floor(i / 4) * ch), Math.floor(((i % 4) + 1) * cw), Math.floor((Math.floor(i / 4) + 1) * ch)));
  const boxy = nazwy.map((_, i) => bbox(img, Math.floor((i % 4) * cw), Math.floor(Math.floor(i / 4) * ch), Math.floor(((i % 4) + 1) * cw), Math.floor((Math.floor(i / 4) + 1) * ch)));
  const maxW = Math.max(...boxy.map((b) => b.w)), maxH = Math.max(...boxy.map((b) => b.h));
  const skala = wysokoscDocelowa / maxH;
  const cwOut = Math.round(maxW * skala), chOut = Math.round(maxH * skala);
  await mkdir(path.join(OUT, katalog), { recursive: true });
  for (let i = 0; i < nazwy.length; i++) {
    const b = boxy[i];
    const buf = await wytnij(img, b);
    const maly = await sharp(buf).resize({ width: Math.round(b.w * skala), height: Math.round(b.h * skala) }).png().toBuffer();
    const mw = Math.round(b.w * skala), mh = Math.round(b.h * skala);
    await sharp({ create: { width: cwOut, height: chOut, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: maly, left: Math.round((cwOut - mw) / 2), top: chOut - mh }])
      .png({ compressionLevel: 9 }).toFile(path.join(OUT, katalog, nazwy[i] + ".png"));
  }
  console.log(katalog, "gotowe", cwOut + "x" + chOut);
}

async function przedmioty() {
  const img = await raw(path.join(SRC, "przedmioty.png"));
  const cw = img.w / 4, ch = img.h / 3;
  await mkdir(path.join(OUT, "przedmioty"), { recursive: true });
  for (let i = 0; i < PRZEDMIOTY.length; i++) {
    const x0 = Math.floor((i % 4) * cw), y0 = Math.floor(Math.floor(i / 4) * ch);
    const komorka = await sharp(img.data, { raw: { width: img.w, height: img.h, channels: 4 } })
      .extract({ left: x0, top: y0, width: Math.floor(cw), height: Math.floor(ch) }).raw().toBuffer({ resolveWithObject: true });
    const c = { data: komorka.data, w: komorka.info.width, h: komorka.info.height };
    // kolor tła: średnia z rogów komórki
    const rogi = [0, c.w - 1, (c.h - 1) * c.w, c.h * c.w - 1].map((p) => p * 4);
    const bg = [0, 1, 2].map((k) => Math.round(rogi.reduce((s, p) => s + c.data[p + k], 0) / 4));
    usunTlo(c, bg, 70);
    czysc(c, 0, 0, c.w, c.h, 0.1);
    const b = bbox(c, 0, 0, c.w, c.h);
    const buf = await wytnij(c, b);
    await sharp(buf).resize({ height: 300, withoutEnlargement: true }).png({ compressionLevel: 9 }).toFile(path.join(OUT, "przedmioty", PRZEDMIOTY[i] + ".png"));
  }
  console.log("przedmioty gotowe");
}

async function pojedynczy(plik, wyjscie, wysokosc) {
  const img = await raw(path.join(SRC, plik));
  usunTlo(img, [255, 255, 255], 60);
  czysc(img, 0, 0, img.w, img.h, 0.05);
  const b = bbox(img, 0, 0, img.w, img.h);
  const buf = await wytnij(img, b);
  await mkdir(path.dirname(path.join(OUT, wyjscie)), { recursive: true });
  await sharp(buf).resize({ height: wysokosc, withoutEnlargement: true }).png({ compressionLevel: 9 }).toFile(path.join(OUT, wyjscie));
  console.log(wyjscie, "gotowe");
}

async function tlo(plik, wyjscie) {
  await mkdir(path.join(OUT, "tla"), { recursive: true });
  await sharp(path.join(SRC, plik)).resize({ width: 1600 }).jpeg({ quality: 82 }).toFile(path.join(OUT, "tla", wyjscie));
  console.log("tla/" + wyjscie, "gotowe");
}

// Mumbo: arkusz 593d…, Pip: arkusz 6e0f… (rozpoznane po obrazku, 2026-12-16).
await arkuszPoz("Gemini_Generated_Image_6e0f99172c458fd5.jpeg", POSY_PIP, "postacie/pip", 640);
await arkuszPoz("Gemini_Generated_Image_593d8177722b2d65.jpeg", POSY_MUMBO, "postacie/mumbo", 640);
await przedmioty();
await pojedynczy("food-truck.png", "przedmioty/food-truck.png", 500);
await pojedynczy("wiewiórka.jpeg", "przedmioty/wiewiorka.png", 400);
await tlo("tło-latarnia.png", "latarnia.jpg");
await tlo("tlo-podworko.png", "podworko.jpg");
