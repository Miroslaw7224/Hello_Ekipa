import { expect, test, type Page } from "@playwright/test";

/** Dotykamy wszystkiego, co się da: złe dotyki są niegroźne, dobre popychają bajkę dalej. */
async function przejdzDoKonca(page: Page, kartaStartu: string, zrzut: string) {
  await page.goto("/?szybko=1");
  await page.getByTestId(kartaStartu).click();
  const koniec = page.getByTestId("jeszcze-raz");
  const dokad = Date.now() + 120_000;
  const naklejka = page.getByTestId("naklejka");
  // Dotyk naklejki-nagrody wraca do wyboru bajek, więc po jej pojawieniu się przestajemy klikać przedmioty.
  while (Date.now() < dokad && !(await koniec.isVisible()) && !(await naklejka.isVisible())) {
    const przedmioty = page.locator('[data-testid^="przedmiot-"][data-dotykalny="true"]');
    const n = await przedmioty.count();
    const przesuniecie = Math.floor(Math.random() * Math.max(n, 1)); // zły dotyk w złym oknie nie może blokować trafienia w cel
    for (let j = 0; j < n && !(await naklejka.isVisible()); j++) await przedmioty.nth((j + przesuniecie) % n).click({ force: true, timeout: 500 }).catch(() => undefined);
    await page.waitForTimeout(50);
  }
  await page.screenshot({ path: "test-results/" + zrzut + ".png" });
  await expect(naklejka).toBeVisible();
  await expect(koniec).toBeVisible();
  await page.screenshot({ path: "test-results/" + zrzut + ".png" });
  // dotknięcie naklejki wraca do wyboru bajek
  await page.waitForTimeout(1700); // dotyk naklejki działa dopiero po jej wejściu
  await naklejka.click({ force: true }); // naklejka pulsuje (animacja), więc bez force Playwright czeka na jej „spokój”
  await expect(page.getByTestId("wybor-przygody")).toBeVisible();
}

test("bajka Pokój Pipa przechodzi do końca (atrapa mikrofonu, tryb szybki)", async ({ page }) => {
  await przejdzDoKonca(page, "start", "koniec-pokoj");
});

test("bajka Podwórko Mumbo przechodzi do końca (atrapa mikrofonu, tryb szybki)", async ({ page }) => {
  await przejdzDoKonca(page, "start-podworko", "koniec-podworko");
});

test("bajka Kuchnia Mumbo przechodzi do końca (atrapa mikrofonu, tryb szybki)", async ({ page }) => {
  await przejdzDoKonca(page, "start-kuchnia", "koniec-kuchnia");
});

test("bajka Sanie Mikołaja przechodzi do końca (atrapa mikrofonu, tryb szybki)", async ({ page }) => {
  await przejdzDoKonca(page, "start-sanie", "koniec-sanie");
});

test("ekran startu daje wybór przygody: pokój z Pipem albo podwórko z Mumbo", async ({ page }) => {
  await page.goto("/?szybko=1");
  await expect(page.getByTestId("start")).toBeVisible();
  await expect(page.getByTestId("start-podworko")).toBeVisible();
  await page.getByTestId("start-podworko").click();
  await expect(page.getByTestId("scena-podworko")).toBeVisible();
  // Postać gra wideo na płótnie (kontener nie ma własnej szerokości, więc sprawdzamy płótno).
  await expect(page.getByTestId("postac-mumbo")).toBeAttached();
  await expect(page.getByTestId("wideo-postaci").first()).toBeVisible();
});

test("po 3 s przytrzymania w rogu otwiera się test mikrofonu", async ({ page }) => {
  await page.goto("/");
  const b = page.getByTestId("bramka-rodzica");
  const box = (await b.boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.mouse.down();
  await page.waitForTimeout(3200);
  await page.mouse.up();
  await expect(page.getByTestId("panel-mikrofonu")).toBeVisible();
});
