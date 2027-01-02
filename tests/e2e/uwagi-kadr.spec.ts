import { expect, test } from "@playwright/test";

test("uwaga bez zrzutu mówi o tym i pozwala spróbować jeszcze raz", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getDisplayMedia = () => Promise.reject(new DOMException("odmowa", "NotAllowedError"));
  });
  await page.goto("/?bajka=bajka-pokoj&krok=1&szybko=1");
  await page.getByTestId("start").click();
  await page.getByTestId("uwaga-otworz").click();
  await page.getByTestId("uwaga-komentarz").fill("test");
  await expect(page.getByTestId("uwaga-bez-kadru")).toContainText("NotAllowedError");
  await page.getByTestId("uwaga-ponow-kadr").click();
  await expect(page.getByTestId("uwaga-bez-kadru")).toBeVisible();
  await expect(page.getByTestId("uwaga-komentarz")).toHaveValue("test");
});
