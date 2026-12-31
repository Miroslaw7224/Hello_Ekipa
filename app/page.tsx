import { doDto } from "@/contexts/bc_missions/schemas";
import { wczytajMisje } from "@/contexts/bc_missions/services";
import { MisjaApp } from "@/src/features/misja/MisjaApp";

/** Bajki tematów w kolejności kart na ekranie wyboru. */
const BAJKI = {
  swieta: ["bajka-pokoj", "bajka-podworko", "bajka-kuchnia", "bajka-sanie"],
  zwierzeta: [
    "bajka-dzwonek-na-dobranoc",
    "bajka-kto-zostawil-slady-w-lesie",
    "bajka-prezent-dla-trzech-przyjaciol",
    "bajka-wielki-dzien-malego-wozu",
    "bajka-pod-lisciem-jest-miejsce",
    "bajka-plusk-kum-i-jeszcze-raz",
    "bajka-kto-gega-przy-furtce",
    "bajka-cien-dla-trzech",
    "bajka-co-slychac-pod-jablonia",
    "bajka-kto-nie-spi-w-lesie",
    "bajka-kolejka-do-mostku",
    "bajka-laka-w-jednym-obrazku",
    "bajka-przywitanie-na-przystani",
    "bajka-poczta-z-plazy",
    "bajka-kolorowa-zatoczka",
  ],
};

export default async function Strona({
  searchParams,
}: {
  searchParams: Promise<{ szybko?: string; bajka?: string; krok?: string }>;
}) {
  const { szybko, bajka, krok } = await searchParams;
  // ?bajka=<id> tylko lokalnie: próba nowej bajki z Redakcji, zanim trafi na listę dla dziecka
  const tematy = process.env.NODE_ENV !== "production" && bajka ? { swieta: [bajka] } : BAJKI;
  const misje = await Promise.all(
    Object.values(tematy).flat().map(async (id) => doDto(await wczytajMisje(id))),
  );
  // &krok=<numer od 1> razem z ?bajka: link „Zagraj od kroku” z Redakcji
  const odKroku = tematy !== BAJKI && krok ? Math.min(Math.max(1, Math.trunc(Number(krok)) || 1), misje[0].kroki.length) - 1 : undefined;
  return <MisjaApp misje={misje} tematy={tematy} odKroku={odKroku} szybko={process.env.NODE_ENV !== "production" && szybko === "1"} />;
}
