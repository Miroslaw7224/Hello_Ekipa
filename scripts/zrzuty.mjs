// Przechodzi misję w trybie szybkim (atrapa mikrofonu) i zapisuje zrzuty ekranu scen do przeglądu wzrokowego.
// Użycie: npm run zrzuty -- <katalog-wyjściowy> [--podworko|--kuchnia|--sanie]   (serwer `npm run dev` musi działać na porcie 3200)
// Zrzuty: 00-start, potem po jednym przy wejściu do każdej sceny i co 8 s w trakcie, na końcu zrzut z naklejką.
// Viewport 1024x768 jak iPad mini w poziomie. Zrzut to jedna klatka: ruchu i animacji nie oceni.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const BAZA = "http://127.0.0.1:3200";
const args = process.argv.slice(2);
const wyj = args.find((a) => !a.startsWith("--"));
if (!wyj) { console.error("Użycie: npm run zrzuty -- <katalog-wyjściowy> [--podworko|--kuchnia|--sanie]"); process.exit(1); }
const bajka = args.find((a) => a.startsWith("--"))?.slice(2); // np. --podworko, --kuchnia; bez flagi: pokój
const start = bajka ? "start-" + bajka : "start";
await mkdir(wyj, { recursive: true });

try { await fetch(BAZA); } catch { console.error("Serwer nie działa na " + BAZA + ". Uruchom: npm run dev"); process.exit(1); }

const przegladarka = await chromium.launch({ args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] });
const kontekst = await przegladarka.newContext({ viewport: { width: 1024, height: 768 }, permissions: ["microphone"] });
const page = await kontekst.newPage();
let nr = 0;
const zrzut = async (nazwa) => {
  const plik = path.join(wyj, String(nr++).padStart(2, "0") + "-" + nazwa + ".png");
  await page.screenshot({ path: plik });
  console.log(plik);
};

try {
  await page.goto(BAZA + "/?szybko=1");
  await zrzut("start");
  await page.getByTestId("graj").click(); // ekran główny → wybór tematyki → Święta → karty bajek
  await page.getByTestId("temat-swieta").click();
  await page.getByTestId(start).click();
  const koniec = page.getByTestId("jeszcze-raz");
  const dokad = Date.now() + 200_000;
  let scena = "", ostatni = 0;
  while (Date.now() < dokad && !(await koniec.isVisible())) {
    const id = await page.locator('[data-testid^="scena-"]').first().getAttribute("data-testid").catch(() => null);
    if (id && id !== scena) { scena = id; await page.waitForTimeout(1500); await zrzut(id); ostatni = Date.now(); }
    else if (Date.now() - ostatni > 8000 && nr < 14) { await zrzut((scena || "scena") + "-w-trakcie"); ostatni = Date.now(); }
    const przedmioty = page.locator('[data-testid^="przedmiot-"][data-dotykalny="true"]');
    const n = await przedmioty.count();
    const przesuniecie = Math.floor(Math.random() * Math.max(n, 1));
    for (let j = 0; j < n; j++) await przedmioty.nth((j + przesuniecie) % n).click({ force: true, timeout: 500 }).catch(() => undefined);
    await page.waitForTimeout(50);
  }
  await page.getByTestId("naklejka").waitFor({ timeout: 5000 }).catch(() => undefined);
  await page.waitForTimeout(1500);
  await zrzut("koniec");
} finally {
  await przegladarka.close();
}
