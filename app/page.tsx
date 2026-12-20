import { doDto } from "@/contexts/bc_missions/schemas";
import { wczytajMisje } from "@/contexts/bc_missions/services";
import { MisjaApp } from "@/src/features/misja/MisjaApp";

/** Bajki w kolejności kart na ekranie wyboru. */
const BAJKI = ["bajka-pokoj", "bajka-podworko", "bajka-kuchnia", "bajka-sanie"];

export default async function Strona({
  searchParams,
}: {
  searchParams: Promise<{ szybko?: string }>;
}) {
  const misje = await Promise.all(
    BAJKI.map(async (id) => doDto(await wczytajMisje(id))),
  );
  const { szybko } = await searchParams;
  return <MisjaApp misje={misje} szybko={process.env.NODE_ENV !== "production" && szybko === "1"} />;
}
