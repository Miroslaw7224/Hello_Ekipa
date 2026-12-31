import { expect, test } from "@playwright/test";

const AKTYWNY = "rgba(255, 213, 74, 0.45)";

test("?bajka i ?krok: po jednym kliknięciu bajka rusza od wskazanego kroku, z panelem DEV", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/?bajka=bajka-podworko&krok=3");
  await page.getByTestId("start-podworko").click({ timeout: 15_000 });
  await expect(page.getByTestId("dev-krok-2")).toHaveCSS("background-color", AKTYWNY);
});

test("krok spoza bajki: rusza ostatni krok, a zły numer daje pierwszy", async ({ page }) => {
  test.setTimeout(60_000);
  await page.goto("/?bajka=bajka-podworko&krok=99");
  await page.getByTestId("start-podworko").click({ timeout: 15_000 });
  await expect(page.getByTestId("dev-krok-7")).toHaveCSS("background-color", AKTYWNY);
  await page.goto("/?bajka=bajka-podworko&krok=abc");
  await page.getByTestId("start-podworko").click({ timeout: 15_000 });
  await expect(page.getByTestId("dev-krok-0")).toHaveCSS("background-color", AKTYWNY);
});
