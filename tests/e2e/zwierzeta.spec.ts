import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

type Bajka = { id: string; przedmioty: Record<string, { spokojny?: boolean }>; kroki: { typ: string; cel?: string; dowolnyDotyk?: boolean }[] };
const SWIETA = ["bajka-pokoj", "bajka-podworko", "bajka-kuchnia", "bajka-sanie"];
const bajki = readdirSync("content/missions")
  .map((f) => JSON.parse(readFileSync("content/missions/" + f, "utf8")) as Bajka)
  .filter((m) => !SWIETA.includes(m.id));

test.describe.configure({ mode: "parallel" });

/** Klikamy myszą w środek celu, jak dziecko palcem: gdy coś go zasłania, klik trafia w tę rzecz i bajka nie dojdzie do końca. */
for (const m of bajki)
  test(m.id + ": każdy cel da się dotknąć i bajka dochodzi do końca", async ({ page }) => {
    test.setTimeout(120_000);
    const bledy: string[] = [];
    page.on("pageerror", (e) => bledy.push(e.message));
    await page.goto("/?szybko=1");
    await page.getByTestId("graj").click();
    await page.getByTestId("temat-zwierzeta").click();
    await page.getByTestId("start-" + m.id.replace("bajka-", "")).click();
    const cele = [...new Set(m.kroki.flatMap((k) => (k.typ === "znajdz_i_powiedz" && !k.dowolnyDotyk ? [k.cel!] : [])))];
    // krok zaliczający dowolny dotyk: klikamy jego cel, ale nie wymagamy odsłoniętego środka (np. tablica z kartami)
    const dowolne = [...new Set(m.kroki.flatMap((k) => (k.typ === "znajdz_i_powiedz" && k.dowolnyDotyk ? [k.cel!] : [])))];
    const doKlikania = [...cele, ...dowolne];
    const koniec = page.getByTestId("jeszcze-raz");
    const dokad = Date.now() + 90_000;
    const trafione = new Set<string>();
    const srodek = (cel: string) =>
      page.evaluate((id) => {
        const e = document.querySelector('[data-testid="przedmiot-' + id + '"]');
        if (!e) return null;
        const r = e.getBoundingClientRect();
        const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
        const na = document.elementFromPoint(x, y);
        return { x, y, trafia: e.contains(na), zaslania: na?.closest("[data-testid]")?.getAttribute("data-testid") };
      }, cel);
    while (Date.now() < dokad && !(await koniec.isVisible())) {
      // losowo i z przerwą: zły dotyk uruchamia powtórkę polecenia, więc stały rytm mógłby stale trafiać w chwilę, gdy bajka nie czeka
      const cel = doKlikania[Math.floor(Math.random() * doKlikania.length)];
      const punkt = await srodek(cel);
      if (!punkt) continue;
      if (punkt.trafia) trafione.add(cel);
      await page.mouse.click(punkt.x, punkt.y);
      await page.waitForTimeout(150);
    }
    await page.screenshot({ path: "test-results/" + m.id + ".png" });
    expect(cele.filter((c) => !trafione.has(c)), "cele zasłonięte").toEqual([]);
    await expect(koniec).toBeVisible();
    // także z rzeczami, które pojawiły się dopiero w finale (światła, chorągiewki)
    const zasloniete: string[] = [];
    for (const cel of (await page.getByTestId("naklejka").isVisible()) ? [] : cele) {
      const p = await srodek(cel);
      if (p && !p.trafia) zasloniete.push(cel + " przez " + p.zaslania);
    }
    expect(zasloniete, "zasłonięte na końcu").toEqual([]);
    // „spokojny” przedmiot stoi nieruchomo: bez stałego kołysania i bez pulsującej poświaty po odpowiedzi
    const ruszaja = await page.evaluate(
      (ids) => ids.filter((id) => document.querySelector('[data-testid="przedmiot-' + id + '"]')?.getAnimations({ subtree: true }).some((a) => a.effect?.getTiming().iterations === Infinity)),
      Object.keys(m.przedmioty).filter((id) => m.przedmioty[id].spokojny),
    );
    expect(ruszaja, "spokojne, a pulsują").toEqual([]);
    expect(bledy).toEqual([]);
  });

test("przesuwanie w trybie DEV: krowę w boksie da się złapać, choć leży pod ścianką i poświatą", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("graj").click();
  await page.getByTestId("temat-zwierzeta").click();
  await page.getByTestId("start-dzwonek-na-dobranoc").click();
  await page.getByTestId("przycisk-dev").dispatchEvent("pointerdown");
  await page.getByTestId("dev-edycja").check();
  for (const id of ["krowa-zagroda-miejsce", "scianka-krowy", "swiatlo-zagrody"]) await expect(page.getByTestId("przedmiot-" + id)).toBeVisible();
  const krowa = page.getByTestId("przedmiot-krowa-zagroda-miejsce");
  const przed = (await krowa.boundingBox())!;
  const [x, y] = [przed.x + przed.width / 2, przed.y + przed.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y, { steps: 5 });
  await page.mouse.up();
  expect(Math.round((await krowa.boundingBox())!.x - przed.x)).toBeGreaterThan(50);
});

/** Normalne tempo, bo w trybie szybkim nie ma nagrań. Bajka z głosami roboczymi bierze gesty z własnego planu od pierwszego uruchomienia. */
for (const [id, postac] of [
  ["bajka-wielki-dzien-malego-wozu", "pip"],
  ["bajka-kolejka-do-mostku", "mumbo"],
])
  test(id + ": przy pierwszej kwestii postać wykonuje gest z planu nagrania", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("graj").click();
    await page.getByTestId("temat-zwierzeta").click();
    await page.getByTestId("start-" + id.replace("bajka-", "")).click();
    await expect(page.getByTestId("kukielka-" + postac)).toHaveAttribute("data-ruch", "myslenie", { timeout: 15_000 });
  });
