import { doDto } from "@/contexts/bc_missions/schemas";
import { wczytajMisje } from "@/contexts/bc_missions/services";
import { MisjaApp } from "@/src/features/misja/MisjaApp";

/** Bajki w kolejności kart na ekranie wyboru. */
const BAJKI = ["bajka-pokoj", "bajka-podworko", "bajka-kuchnia", "bajka-sanie"];

export default async function Strona({
  searchParams,
}: {
  searchParams: Promise<{ szybko?: string; bajka?: string }>;
}) {
  const { szybko, bajka } = await searchParams;
  // ?bajka=<id> tylko lokalnie: próba nowej bajki z Redakcji, zanim trafi na listę dla dziecka
  const lista = process.env.NODE_ENV !== "production" && bajka ? [bajka] : BAJKI;
  const misje = await Promise.all(
    lista.map(async (id) => doDto(await wczytajMisje(id))),
  );
  return <MisjaApp misje={misje} szybko={process.env.NODE_ENV !== "production" && szybko === "1"} />;
}
