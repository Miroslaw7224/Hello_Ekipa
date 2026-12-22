/**
 * Narzędzie do sprawdzania póz kukiełki bez klikania: loguje się, czeka na ekranie głównym (obie postacie machają),
 * zatrzymuje animację (klasa dev-pauza, jak przycisk pauzy w trybie DEV) i zapisuje wybrane klatki z historii postaci.
 * Dane logowania tylko ze zmiennych środowiskowych LOGIN i HASLO (nigdzie ich nie zapisujemy).
 * Użycie (gra na :3200 musi działać): LOGIN=… HASLO=… node scripts/podglad/zrzuty-klatek.mjs <pip|mumbo> <od> <do> [krok] [katalog]
 * <od> i <do> to „ile klatek wstecz od pauzy” (0 = ostatnia); klatka 1/60 s. Wynik: katalog/k<N>.png (kadr samej postaci).
 * Arkusz z klatek: scripts/podglad/arkusz.py KATALOG [kolumny].
 */
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const [postac, od, do_, krok = "1", katalog = "/tmp/podglad"] = process.argv.slice(2);
if (!postac || od === undefined || do_ === undefined || !process.env.LOGIN || !process.env.HASLO) {
  console.error("Użycie: LOGIN=… HASLO=… node scripts/podglad/zrzuty-klatek.mjs <pip|mumbo> <od> <do> [krok] [katalog]");
  process.exit(2);
}
mkdirSync(katalog, { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });
await p.goto(process.env.GRA_URL ?? "http://127.0.0.1:3200/");
await p.fill("input[name=login]", process.env.LOGIN);
await p.fill("input[name=haslo]", process.env.HASLO);
await p.keyboard.press("Enter");
if (process.env.STRONA) {
  await p.waitForTimeout(1500);
  await p.goto(process.env.STRONA); // np. http://127.0.0.1:3200/podglad-poz?postac=pip&gest=radosc
}
const plotno = p.getByTestId("kukielka-" + postac);
await plotno.waitFor({ timeout: 15000 });
await p.waitForTimeout(Number(process.env.CZEKAJ_MS ?? 2500)); // historia klatek od wejścia na ekran
await p.evaluate(() => document.documentElement.classList.add("dev-pauza"));
const ramka = await plotno.boundingBox();
if (!ramka) throw new Error("brak kadru postaci");
const kadr = { x: Math.max(0, ramka.x - 20), y: Math.max(0, ramka.y - 10), width: ramka.width + 40, height: ramka.height + 20 };
const [a, z, s] = [Number(od), Number(do_), Math.max(1, Number(krok))];
for (let n = a; a >= z ? n >= z : n <= z; n += a >= z ? -s : s) {
  await p.evaluate((v) => (document.documentElement.dataset.pozaWstecz = String(v)), n);
  await p.waitForTimeout(60); // jedna klatka rysowania
  await p.screenshot({ path: katalog + "/k" + String(n).padStart(4, "0") + ".png", clip: kadr });
}
await b.close();
console.log("zapisano w", katalog);
