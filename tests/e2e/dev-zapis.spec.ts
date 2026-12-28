import { expect, test, type Page } from "@playwright/test";

/** Zapis pozycji z trybu DEV. PUT jest przechwycony, więc test nie zmienia plików bajek. */
async function przygotuj(page: Page) {
  const zapisy: { adres: string; przedmioty: string[] }[] = [];
  await page.route("**/api/missions/*", async (route) => {
    if (route.request().method() !== "PUT") return route.continue();
    zapisy.push({ adres: new URL(route.request().url()).pathname, przedmioty: Object.keys(route.request().postDataJSON().pozycje) });
    await route.fulfill({ json: {} });
  });
  // bez ?szybko: przyspieszona bajka potrafi dojść do końca i zasłonić przedmioty naklejką
  await page.goto("/");
  await page.getByTestId("przycisk-dev").dispatchEvent("pointerdown");
  return zapisy;
}

async function otworz(page: Page, karta: string) {
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-swieta").click();
  await page.getByTestId(karta).click();
  await page.getByTestId("dev-edycja").check();
}

async function doMenu(page: Page) {
  await page.getByTestId("do-menu").hover();
  await page.mouse.down();
  await page.waitForTimeout(1300);
  await page.mouse.up();
  await expect(page.getByTestId("graj")).toBeVisible();
}

/** Przeciąga pierwszy przedmiot, którego nic nie zasłania; zwraca jego id i nowy napis z pozycją. */
async function przesun(page: Page) {
  const przedmioty = page.locator('[data-testid^="przedmiot-"]');
  // przedmioty pojawiają się z animacją, więc zaraz po wejściu do sceny żaden może jeszcze nie łapać dotyku
  let trafienie: { id: string; x: number; y: number } | null = null;
  await expect
    .poll(async () => (trafienie = await przedmioty.evaluateAll((els) => {
      for (const el of els) {
        const b = el.getBoundingClientRect();
        const x = b.x + b.width / 2, y = b.y + b.height / 2;
        if (el.contains(document.elementFromPoint(x, y))) return { id: (el as HTMLElement).dataset.testid!, x, y };
      }
      return null;
    })))
    .not.toBeNull();
  await page.mouse.move(trafienie!.x, trafienie!.y);
  await page.mouse.down();
  await page.mouse.move(trafienie!.x + 40, trafienie!.y - 30, { steps: 4 });
  await page.mouse.up();
  return { testid: trafienie!.id, id: trafienie!.id.replace("przedmiot-", ""), napis: await page.getByTestId(trafienie!.id).innerText() };
}

test("tryb dev: zapis wysyła tylko zmiany z otwartej bajki, a niezapisane z innej czekają", async ({ page }) => {
  const zapisy = await przygotuj(page);
  await otworz(page, "start-sanie");
  await przesun(page);
  await doMenu(page);
  await otworz(page, "start-kuchnia");
  const kuchnia = await przesun(page);
  await page.getByTestId("dev-zapisz").dispatchEvent("pointerdown");
  await expect.poll(() => zapisy).toEqual([{ adres: "/api/missions/bajka-kuchnia", przedmioty: [kuchnia.id] }]);
  await doMenu(page);
  await otworz(page, "start-sanie");
  await expect(page.getByTestId("dev-zapisz")).toContainText("(1)");
});

test("tryb dev: po zapisie i powrocie do bajki widać zapisaną pozycję", async ({ page }) => {
  await przygotuj(page);
  await otworz(page, "start-sanie");
  const sanie = await przesun(page);
  await page.getByTestId("dev-zapisz").dispatchEvent("pointerdown");
  await expect(page.getByTestId("dev-zapisz")).toContainText("(0)");
  await doMenu(page);
  await otworz(page, "start-sanie");
  await expect(page.getByTestId(sanie.testid)).toHaveText(sanie.napis);
});
