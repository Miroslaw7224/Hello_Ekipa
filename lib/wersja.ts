/**
 * Na produkcji pliki gry mają nagłówek „trzymaj rok” (next.config.mjs), więc podmienione nagranie czy usta.json pod starą nazwą
 * nie dotarłyby na urządzenie. Numer wersji (commit wdrożenia) w adresie każe je pobrać od nowa. Lokalnie pusty.
 */
export function zWersja(adres: string): string {
  const wersja = process.env.NEXT_PUBLIC_WERSJA;
  return wersja && adres.startsWith("/") ? adres + "?v=" + wersja : adres;
}
