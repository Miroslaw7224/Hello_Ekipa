import { sciezkaGlosuZRoli, type Jezyk } from "@/lib/audio/sciezka";

export type Klip = "talk" | "think" | "point" | "wave" | "happy" | "celebrate" | "listen" | "surprised";
/** Od której milisekundy nagrania (liczonej od początku pliku mp3) gra dany klip. */
export interface Wpis {
  od: number;
  klip: Klip;
}
export interface SlowoCzas {
  s: string;
  od: number;
  do: number;
}

/** Krótszy odcinek ruchu nie ma sensu: nowe wideo ładuje się i migałoby. */
export const MIN_KLIP_MS = 900;
/** Po takiej przerwie w środku nagrania zakładamy, że Whisper zmyśla (np. „Thank you” po ciszy). */
const MAX_LUKA_MS = 2500;

/** Reguły doboru klipu do jednego zdania (pierwsza pasująca wygrywa). */
export function klipDlaZdania(zdanie: string, jez: Jezyk): Klip {
  if (jez === "en") return "talk";
  const t = zdanie.toLowerCase().trim();
  if (/^(cześć|hej|witaj)/.test(t)) return "wave";
  if (/^(brawo|super|świetnie|hurra|ekstra|dobrze|dobra próba)/.test(t)) return "happy";
  if (/(dziękuję|naklejk)/.test(t)) return "celebrate";
  if (/słyszę/.test(t)) return "listen";
  if (/(błyszczy|ojej|\boj\b)/.test(t)) return "surprised";
  if (/(po angielsku|\?)/.test(t)) return "think";
  if (/(to jest|pokaż|patrz|spójrz|gdzie)/.test(t)) return "point";
  return "talk";
}

const KONIEC_ZDANIA = /[.!?…]$/;

/** Wyrzuca słowa po długiej ciszy w środku nagrania (halucynacje Whispera). */
export function bezHalucynacji(slowa: SlowoCzas[]): SlowoCzas[] {
  const wynik: SlowoCzas[] = [];
  for (const w of slowa) {
    const poprz = wynik.at(-1);
    if (poprz && w.od - poprz.do > MAX_LUKA_MS) break;
    wynik.push(w);
  }
  return wynik;
}

/** Harmonogram klipów jednego nagrania: zmiana tylko na początku zdania, klip nie krótszy niż MIN_KLIP_MS. */
export function dobierzRuchy(slowa: SlowoCzas[], tekst: string, jez: Jezyk): Wpis[] {
  const czyste = bezHalucynacji(slowa);
  if (jez === "en" || czyste.length === 0) return [{ od: 0, klip: "talk" }];
  const zdania: { od: number; tekst: string }[] = [];
  let biezace: SlowoCzas[] = [];
  for (const w of czyste) {
    biezace.push(w);
    if (KONIEC_ZDANIA.test(w.s)) {
      zdania.push({ od: biezace[0].od, tekst: biezace.map((x) => x.s).join(" ") });
      biezace = [];
    }
  }
  if (biezace.length) zdania.push({ od: biezace[0].od, tekst: biezace.map((x) => x.s).join(" ") });
  // Tekst z misji nie ma literówek Whispera: gdy liczba zdań się zgadza, to on rozstrzyga o klipie.
  const zTekstu = tekst.split(/(?<=[.!?…])\s+/).filter(Boolean);
  const opisy = zTekstu.length === zdania.length ? zTekstu : zdania.map((z) => z.tekst);
  const plan: Wpis[] = [];
  zdania.forEach((z, i) => {
    const od = i === 0 ? 0 : z.od;
    const klip = klipDlaZdania(opisy[i], jez);
    const poprz = plan.at(-1);
    if (!poprz) plan.push({ od, klip });
    else if (klip !== poprz.klip && od - poprz.od >= MIN_KLIP_MS) plan.push({ od, klip });
  });
  return urozmaicDlugieOdcinki(plan, czyste);
}

/** Najkrótszy fragment mówienia, po którym wolno zmienić klip (przy przecinku lub pauzie). */
const MIN_ODCINEK_MS = 1500;

/** Długi odcinek „talk” przechodzi przy przecinku lub pauzie w „think” i z powrotem, żeby postać nie stała w jednym ruchu przez całe zdanie. */
function urozmaicDlugieOdcinki(plan: Wpis[], slowa: SlowoCzas[]): Wpis[] {
  const granice = slowa.filter((w, i) => i > 0 && (/[,;:.!?…]$/.test(slowa[i - 1].s) || w.od - slowa[i - 1].do >= 350)).map((w) => w.od);
  const koniec = slowa.at(-1)!.do;
  const wynik: Wpis[] = [];
  plan.forEach((wpis, i) => {
    wynik.push(wpis);
    if (wpis.klip !== "talk") return;
    const nastepny = plan[i + 1]?.od ?? koniec;
    let od = wpis.od;
    let klip: Klip = "talk";
    while (nastepny - od >= 2 * MIN_ODCINEK_MS) {
      const b = granice.find((g) => g >= od + MIN_ODCINEK_MS && g <= nastepny - MIN_KLIP_MS);
      if (b === undefined) break;
      klip = klip === "talk" ? "think" : "talk";
      wynik.push({ od: b, klip });
      od = b;
    }
  });
  return wynik;
}

/** Klucz nagrania w plikach z harmonogramem: „pip/pl-brawo”. */
export function kluczNagrania(rola: string, jez: Jezyk, tekst: string): string {
  return sciezkaGlosuZRoli(rola, tekst, jez).replace("/glosy/", "").replace(/\.mp3$/, "");
}

export function planDla(plany: Record<string, { od: number; klip: string }[]>, rola: string, jez: Jezyk, tekst: string): Wpis[] | null {
  return (plany[kluczNagrania(rola, jez, tekst)] as Wpis[] | undefined) ?? null;
}
