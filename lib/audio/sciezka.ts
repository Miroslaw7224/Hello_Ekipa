export type Jezyk = "pl" | "en";

const POLSKIE: Record<string, string> = { ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" };

/** Nazwa pliku z głosem: ta sama w UI, w schemacie i w skrypcie generującym mp3. */
export function nazwaPliku(tekst: string): string {
  return tekst
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (z) => POLSKIE[z])
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Angielskie: /glosy/<rola>/<nazwa>.mp3 (jak dotąd), polskie: /glosy/<rola>/pl-<nazwa>.mp3. */
export function sciezkaGlosuZRoli(rola: string, tekst: string, jez: Jezyk = "en"): string {
  return `/glosy/${rola}/${jez === "pl" ? "pl-" : ""}${nazwaPliku(tekst)}.mp3`;
}

/** Nagranie robocze (głos z lokalnego modelu) dla bajki z polem `glosy: "robocze"`; osobny katalog, żeby listy braków dalej pokazywały, czego nie nagrano naprawdę. */
export function sciezkaGlosuRoboczego(rola: string, tekst: string, jez: Jezyk = "en"): string {
  return sciezkaGlosuZRoli(rola, tekst, jez).replace("/glosy/", "/glosy-robocze/");
}

/** Odgłos (zwierzę, dzwonek, wiatr): wspólny dla wszystkich bajek. */
export function sciezkaOdglosu(nazwa: string): string {
  return `/odglosy/${nazwa}.mp3`;
}
