import type { Konfiguracja } from "./models";

/** Dane logowania z ustawień środowiska (Vercel); null, gdy któraś wartość nie jest ustawiona. */
export function wczytajKonfiguracje(): Konfiguracja | null {
  const { GRA_LOGIN: login, GRA_HASLO: haslo, GRA_SESJA_SEKRET: sekret } = process.env;
  return login && haslo && sekret ? { login, haslo, sekret } : null;
}
