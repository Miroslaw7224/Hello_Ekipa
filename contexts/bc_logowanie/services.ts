import { SESJA_SEKUNDY, type Konfiguracja } from "./models";
import { wczytajKonfiguracje } from "./repositories";

// Tylko Web Crypto i zmienne środowiska: ten plik działa też w proxy.ts.
const kodowanie = new TextEncoder();
const OTWARTE = ["/logowanie", "/api/logowanie", "/icon.svg", "/manifest.webmanifest", "/apple-icon.png", "/icon-192.png", "/icon-512.png"];

export const konfiguracja = (): Konfiguracja | null => wczytajKonfiguracje();

export function sciezkaOtwarta(sciezka: string): boolean {
  return OTWARTE.includes(sciezka) || sciezka.startsWith("/_next/");
}

const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
const skrot = async (s: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", kodowanie.encode(s)));

/** Porównanie w stałym czasie: oba napisy zamieniamy na skróty o tej samej długości. */
async function rowne(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([skrot(a), skrot(b)]);
  let roznica = 0;
  for (let i = 0; i < x.length; i++) roznica |= x[i] ^ y[i];
  return roznica === 0;
}

export async function zgodneDane(login: string, haslo: string, k: Pick<Konfiguracja, "login" | "haslo">): Promise<boolean> {
  const [l, h] = await Promise.all([rowne(login, k.login), rowne(haslo, k.haslo)]);
  return l && h;
}

async function podpis(sekret: string, tresc: string): Promise<string> {
  const klucz = await crypto.subtle.importKey("raw", kodowanie.encode(sekret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", klucz, kodowanie.encode(tresc)));
}

/** Token: "<wygasa w ms>.<podpis HMAC>". */
export async function podpiszSesje(sekret: string, teraz = Date.now()): Promise<string> {
  const wygasa = String(teraz + SESJA_SEKUNDY * 1000);
  return `${wygasa}.${await podpis(sekret, wygasa)}`;
}

export async function sprawdzSesje(token: string | undefined, sekret: string, teraz = Date.now()): Promise<boolean> {
  const [wygasa, sygnatura, reszta] = (token ?? "").split(".");
  if (!wygasa || !sygnatura || reszta !== undefined || !/^\d+$/.test(wygasa)) return false;
  if (Number(wygasa) <= teraz) return false;
  return rowne(sygnatura, await podpis(sekret, wygasa));
}
