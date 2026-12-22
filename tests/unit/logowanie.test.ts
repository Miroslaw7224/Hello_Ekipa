// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NAZWA_CIASTECZKA } from "@/contexts/bc_logowanie/models";
import { POST } from "@/contexts/bc_logowanie/router";
import { podpiszSesje, sciezkaOtwarta, sprawdzSesje, zgodneDane } from "@/contexts/bc_logowanie/services";
import { proxy } from "@/proxy";

const SEKRET = "tajny-sekret-do-testow-1234567890";
const DZIEN = 24 * 3600 * 1000;

function ustawEnv() {
  vi.stubEnv("GRA_LOGIN", "pip");
  vi.stubEnv("GRA_HASLO", "marchewka");
  vi.stubEnv("GRA_SESJA_SEKRET", SEKRET);
}
beforeEach(() => ustawEnv());
afterEach(() => vi.unstubAllEnvs());

describe("dane logowania", () => {
  it("przyjmuje dobry login i hasło, odrzuca złe", async () => {
    const k = { login: "pip", haslo: "marchewka" };
    expect(await zgodneDane("pip", "marchewka", k)).toBe(true);
    expect(await zgodneDane("pip", "marchewk", k)).toBe(false);
    expect(await zgodneDane("Pip", "marchewka", k)).toBe(false);
    expect(await zgodneDane("", "", k)).toBe(false);
  });
});

describe("ciasteczko sesji", () => {
  it("ważne w 30 dni, potem wygasa", async () => {
    const t = await podpiszSesje(SEKRET, 1000);
    expect(await sprawdzSesje(t, SEKRET, 1000 + 29 * DZIEN)).toBe(true);
    expect(await sprawdzSesje(t, SEKRET, 1000 + 31 * DZIEN)).toBe(false);
  });
  it("odrzuca podmienioną treść, zły sekret i śmieci", async () => {
    const t = await podpiszSesje(SEKRET, 1000);
    const [, podpis] = t.split(".");
    expect(await sprawdzSesje(`${9e15}.${podpis}`, SEKRET, 2000)).toBe(false);
    expect(await sprawdzSesje(t, "inny-sekret", 2000)).toBe(false);
    expect(await sprawdzSesje("śmieci", SEKRET, 2000)).toBe(false);
    expect(await sprawdzSesje(undefined, SEKRET, 2000)).toBe(false);
  });
});

describe("ścieżki otwarte", () => {
  it("otwarte tylko logowanie i pliki potrzebne do jego wyświetlenia", () => {
    for (const s of ["/logowanie", "/api/logowanie", "/_next/static/a.js", "/icon.svg", "/manifest.webmanifest", "/apple-icon.png", "/icon-192.png", "/icon-512.png"]) {
      expect(sciezkaOtwarta(s), s).toBe(true);
    }
    for (const s of ["/", "/api/missions/bajka-pokoj", "/postacie/pip/idle.png", "/logowanie-x", "/api/logowanie/x"]) {
      expect(sciezkaOtwarta(s), s).toBe(false);
    }
  });
});

describe("proxy", () => {
  const zadanie = (sciezka: string, ciasteczko?: string) =>
    new NextRequest("https://gra.test" + sciezka, { headers: ciasteczko ? { cookie: `${NAZWA_CIASTECZKA}=${ciasteczko}` } : {} });

  it("strona bez logowania przekierowuje na /logowanie", async () => {
    const r = await proxy(zadanie("/"));
    expect(r.status).toBe(307);
    expect(new URL(r.headers.get("location")!).pathname).toBe("/logowanie");
  });
  it("API bez logowania daje 401", async () => {
    expect((await proxy(zadanie("/api/missions/bajka-pokoj"))).status).toBe(401);
  });
  it("lokalnie edytor bajki (Redakcja) wchodzi bez logowania, reszta nie", async () => {
    vi.stubEnv("NODE_ENV", "development");
    expect((await proxy(zadanie("/api/missions/bajka-pokoj/edycja"))).headers.get("x-middleware-next")).toBe("1");
    expect((await proxy(zadanie("/api/missions/bajka-pokoj"))).status).toBe(401);
  });
  it("na produkcji edytor bajki wymaga logowania", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect((await proxy(zadanie("/api/missions/bajka-pokoj/edycja"))).status).toBe(401);
  });
  it("z ważnym ciasteczkiem przepuszcza", async () => {
    const r = await proxy(zadanie("/", await podpiszSesje(SEKRET)));
    expect(r.headers.get("x-middleware-next")).toBe("1");
  });
  it("ze sfałszowanym ciasteczkiem nie przepuszcza", async () => {
    expect((await proxy(zadanie("/", "1.abc"))).status).toBe(307);
  });
  it("strona logowania jest otwarta", async () => {
    expect((await proxy(zadanie("/logowanie"))).headers.get("x-middleware-next")).toBe("1");
  });
  it("na produkcji bez ustawień nic nie przepuszcza", async () => {
    vi.unstubAllEnvs();
    vi.stubEnv("NODE_ENV", "production");
    expect((await proxy(zadanie("/"))).status).toBe(503);
  });
  it("lokalnie bez ustawień przepuszcza (praca deweloperska)", async () => {
    vi.unstubAllEnvs();
    vi.stubEnv("NODE_ENV", "development");
    expect((await proxy(zadanie("/"))).headers.get("x-middleware-next")).toBe("1");
  });
});

describe("POST /api/logowanie", () => {
  const wyslij = (ciało: unknown) =>
    POST(new Request("https://gra.test/api/logowanie", { method: "POST", body: JSON.stringify(ciało), headers: { "content-type": "application/json" } }));

  it("dobre dane: 200 i ciasteczko httpOnly na 30 dni", async () => {
    const r = await wyslij({ login: "pip", haslo: "marchewka" });
    expect(r.status).toBe(200);
    const c = r.headers.get("set-cookie")!;
    expect(c).toContain(NAZWA_CIASTECZKA + "=");
    expect(c.toLowerCase()).toContain("httponly");
    expect(c).toContain("Max-Age=2592000");
    const token = decodeURIComponent(c.split(";")[0].split("=").slice(1).join("="));
    expect(await sprawdzSesje(token, SEKRET)).toBe(true);
  });
  it("złe dane: 401 bez ciasteczka", async () => {
    const r = await wyslij({ login: "pip", haslo: "zle" });
    expect(r.status).toBe(401);
    expect(r.headers.get("set-cookie")).toBeNull();
  });
  it("zły format: 400", async () => {
    expect((await wyslij({ login: 1 })).status).toBe(400);
  });
  it("bez ustawień: 503", async () => {
    vi.unstubAllEnvs();
    expect((await wyslij({ login: "pip", haslo: "marchewka" })).status).toBe(503);
  });
});
