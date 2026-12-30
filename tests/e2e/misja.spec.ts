import { expect, test, type Page } from "@playwright/test";

/** Dotykamy wszystkiego, co się da: złe dotyki są niegroźne, dobre popychają bajkę dalej. */
async function przejdzDoKonca(page: Page, kartaStartu: string, zrzut: string) {
  await page.goto("/?szybko=1");
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-swieta").click();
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
  await expect(page.getByTestId("graj")).toBeVisible();
  await expect(page.getByTestId("start")).toHaveCount(0); // bajek nie widać, dopóki nie wejdziemy w Święta
  await page.getByTestId("graj").click();
  await expect(page.getByTestId("wybor-tematyki")).toBeVisible();
  await expect(page.getByTestId("temat-zablokowany-morze")).toBeDisabled(); // inne tematyki: „wkrótce”
  await expect(page.getByTestId("temat-swieta")).toBeEnabled();
  await page.getByTestId("temat-swieta").click();
  await expect(page.getByTestId("start")).toBeVisible();
  await expect(page.getByTestId("start-podworko")).toBeVisible();
  await page.getByTestId("start-podworko").click();
  await expect(page.getByTestId("scena-podworko")).toBeVisible();
  // Postać to kukiełka na płótnie (kontener nie ma własnej szerokości, więc sprawdzamy płótno).
  await expect(page.getByTestId("postac-mumbo")).toBeAttached();
  await expect(page.getByTestId("kukielka-mumbo")).toBeVisible();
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

test("pasek u góry: ← wraca do tematyk, a stuknięcie 🏠 w wyborze bajek na ekran główny", async ({ page }) => {
  await page.goto("/?szybko=1");
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-swieta").click();
  await expect(page.getByTestId("wybor-przygody")).toBeVisible();
  await page.getByTestId("wstecz").dispatchEvent("pointerdown");
  await expect(page.getByTestId("wybor-tematyki")).toBeVisible();
  await page.getByTestId("temat-swieta").dispatchEvent("pointerdown");
  await page.getByTestId("do-menu").dispatchEvent("pointerdown");
  await expect(page.getByTestId("ekran-glowny")).toBeVisible();
});

test("pasek u góry: w bajce samo stuknięcie nie wychodzi, przytrzymanie 1 s wraca do menu", async ({ page }) => {
  await page.goto("/?szybko=1");
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-swieta").click();
  await page.getByTestId("start").click();
  await expect(page.getByTestId("scena-pokoj")).toBeVisible();
  const b = (await page.getByTestId("do-menu").boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(300);
  await page.mouse.up();
  await expect(page.getByTestId("scena-pokoj")).toBeVisible();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await expect(page.getByTestId("ekran-glowny")).toBeVisible({ timeout: 3000 });
  await page.mouse.up();
});

/** Tryb dev: przycisk DEV u góry ekranu (jest tylko lokalnie, na produkcji go nie ma). */
async function wlaczDev(page: Page) {
  await page.getByTestId("przycisk-dev").dispatchEvent("pointerdown");
  await expect(page.getByTestId("przycisk-dev")).toContainText("wł.");
}

test("tryb dev: bez przycisku DEV nie ma panelu", async ({ page }) => {
  await page.goto("/?szybko=1");
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-swieta").click();
  await page.getByTestId("start-sanie").click();
  await expect(page.getByTestId("scena-niebo")).toBeVisible();
  await expect(page.getByTestId("panel-dev")).toHaveCount(0);
});

test("tryb dev: po włączeniu skok do ostatniego kroku Sań pokazuje naklejkę bez klikania przedmiotów", async ({ page }) => {
  await page.goto("/?szybko=1");
  await wlaczDev(page);
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-swieta").click();
  await page.getByTestId("start-sanie").click();
  await expect(page.getByTestId("panel-dev")).toBeVisible();
  await page.getByTestId("dev-koniec").dispatchEvent("pointerdown");
  await expect(page.getByTestId("naklejka")).toBeVisible({ timeout: 20_000 });
});

test("tryb dev: z włączonym „pomijaj” bajka sama dochodzi do końca", async ({ page }) => {
  await page.goto("/?szybko=1");
  await wlaczDev(page);
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-swieta").click();
  await page.getByTestId("start-sanie").click();
  await expect(page.getByTestId("naklejka")).toBeVisible({ timeout: 60_000 });
});

test("postęp: ukończona bajka zapala gwiazdkę na ekranie wyboru i licznik na ekranie głównym", async ({ page }) => {
  await page.goto("/?szybko=1");
  await wlaczDev(page);
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-swieta").click();
  await expect(page.getByTestId("postep-bajka-sanie")).toHaveAttribute("data-ukonczona", "false");
  await page.getByTestId("start-sanie").click();
  await page.getByTestId("dev-koniec").dispatchEvent("pointerdown");
  await expect(page.getByTestId("naklejka")).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(1700);
  await page.getByTestId("naklejka").click({ force: true });
  await expect(page.getByTestId("postep-bajka-sanie")).toHaveAttribute("data-ukonczona", "true");
  await expect(page.getByTestId("start-sanie-ukonczona")).toBeVisible();
  await page.getByTestId("do-menu").dispatchEvent("pointerdown");
  await expect(page.getByTestId("gwiazdka-postepu")).toContainText("1");
});

/** Podaje stronę z Saniami bez naklejki: wszystkie bajki w grze mają naklejkę, a nowe w większości jej nie będą miały. */
async function sanieBezNaklejki(page: Page) {
  // Bez zgody na sieć lokalną Chrome odcina podmienioną stronę od serwera dev i przyciski nie działają.
  await page.context().grantPermissions(["microphone", "local-network-access"]);
  await page.route((url) => url.pathname === "/", async (route) => {
    const odp = await route.fetch();
    const html = await odp.text();
    const bez = html.replaceAll("/przedmioty/naklejka-sanie.png", "");
    expect(bez, "podmiana naklejki w treści strony").not.toBe(html);
    await route.fulfill({ response: odp, body: bez });
  });
}

test("↻ na końcu bajki zaczyna tę samą bajkę od początku, a nie wraca na ekran główny", async ({ page }) => {
  await sanieBezNaklejki(page);
  await page.goto("/?szybko=1");
  await wlaczDev(page);
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-swieta").click();
  await page.getByTestId("start-sanie").click();
  await page.getByTestId("dev-koniec").dispatchEvent("pointerdown");
  await expect(page.getByTestId("jeszcze-raz")).toBeVisible({ timeout: 20_000 });
  await page.getByTestId("przycisk-dev").dispatchEvent("pointerdown"); // bez trybu DEV bajka czeka na dziecko, więc nie dobiegnie sama do końca
  await page.getByTestId("jeszcze-raz").click();
  await expect(page.getByTestId("jeszcze-raz")).toHaveCount(0);
  await expect(page.getByTestId("scena-niebo")).toBeVisible();
  await expect(page.getByTestId("ekran-glowny")).toHaveCount(0);
});

test("bajka bez naklejki: na końcu przycisk z książkami wraca do wyboru bajek", async ({ page }) => {
  await sanieBezNaklejki(page);
  await page.goto("/?szybko=1");
  await wlaczDev(page);
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-swieta").click();
  await page.getByTestId("start-sanie").click();
  await page.getByTestId("dev-koniec").dispatchEvent("pointerdown");
  await expect(page.getByTestId("jeszcze-raz")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId("naklejka")).toHaveCount(0);
  await page.getByTestId("przycisk-dev").dispatchEvent("pointerdown"); // panel DEV zasłania prawą stronę ekranu, a dziecko go nie ma
  await expect(page.getByTestId("panel-dev")).toHaveCount(0);
  await page.getByTestId("do-bajek").click({ force: true, timeout: 5000 }); // przycisk pulsuje jak naklejka
  await expect(page.getByTestId("wybor-przygody")).toBeVisible();
  await expect(page.getByTestId("start-sanie-ukonczona")).toBeVisible();
});

test("temat Zwierzęta: 15 bajek na jednym ekranie, a skończona bajka wraca do tego samego tematu", async ({ page }) => {
  await page.goto("/?szybko=1");
  await wlaczDev(page);
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-zwierzeta").click();
  const karty = page.locator('button[data-testid^="start-"]');
  await expect(karty).toHaveCount(15);
  for (const karta of await karty.all()) await expect(karta).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId("etykieta-tematyki")).toContainText("Zwierzęta");
  await page.getByTestId("start-dzwonek-na-dobranoc").click();
  await expect(page.getByTestId("scena-zagroda-na-wyspie")).toBeVisible();
  await page.getByTestId("dev-koniec").dispatchEvent("pointerdown");
  await expect(page.getByTestId("do-bajek")).toBeVisible({ timeout: 20_000 });
  await page.getByTestId("przycisk-dev").dispatchEvent("pointerdown");
  await page.getByTestId("do-bajek").click({ force: true });
  await expect(karty).toHaveCount(15);
});
