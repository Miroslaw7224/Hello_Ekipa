import { z } from "zod";
import { nazwaPliku, sciezkaGlosuZRoli, type Jezyk } from "@/lib/audio/sciezka";

// Bezpieczny dla klienta: UI importuje z kontekstu tylko ten plik.
export const POZY = ["idle", "happy", "surprised", "oops", "talk", "wave", "scan", "bored", "tasting", "celebrate"] as const;
export const pozaSchema = z.enum(POZY);
export const postacSchema = z.enum(["pip", "mumbo"]);
export type Postac = z.infer<typeof postacSchema>;

export const segmentSchema = z.object({ jez: z.enum(["pl", "en"]), tekst: z.string().min(1) });
/** Wypowiedź: zwykły napis to angielski; lista segmentów miesza polski (wyjaśnienie) z angielskim (słowo do nauki). */
export const mowaSchema = z
  .union([z.string().min(1), z.array(segmentSchema).min(1)])
  .transform((m) => (typeof m === "string" ? [{ jez: "en" as const, tekst: m }] : m));
export const efektSchema = z.enum(["snieg", "zbierz", "skok", "podskok", "piec", "parada", "leci", "spada", "wzlot"]);

const sciezka = z.string().regex(/^\/[a-z0-9\-_/.]+$/i, "ścieżka od /public, np. /przedmioty/choinka.png");

export const scenaSchema = z.object({
  tlo: sciezka,
  postac: postacSchema,
  postacX: z.number().min(0).max(100).default(20),
  postacWys: z.number().min(20).max(100).default(62),
  /** Wiele postaci w scenie (np. Pip i Mumbo razem); bez tego pola jest jedna postać z pól wyżej. */
  postacie: z.array(z.object({ postac: postacSchema, x: z.number().min(0).max(100), wys: z.number().min(20).max(100) })).min(1).optional(),
  snieg: z.boolean().default(false),
});

/** Postacie sceny: lista `postacie` albo jedna postać ze starego zapisu. */
export function postacieSceny(s: z.infer<typeof scenaSchema>): { postac: Postac; x: number; wys: number }[] {
  return s.postacie ?? [{ postac: s.postac, x: s.postacX, wys: s.postacWys }];
}

export const przedmiotSchema = z
  .object({
    scena: z.string().min(1),
    /** Brak obrazu tylko dla strefy (niewidoczny obszar dotyku, np. śnieg na ziemi). */
    obraz: sciezka.optional(),
    podpis: z.string().min(1),
    x: z.number().min(0).max(100),
    y: z.number().min(0).max(100),
    szer: z.number().min(3).max(100),
    /** Wysokość strefy w % wysokości sceny (tylko dla strefy). */
    wys: z.number().min(3).max(100).optional(),
    strefa: z.boolean().default(false),
    /** Miękki cień pod przedmiotem: wygląda, jakby leżał na ziemi. */
    cien: z.boolean().default(false),
    poczatkowo: z.boolean().default(true),
    dotykalny: z.boolean().default(true),
    /** Własna warstwa (z-index); domyślnie wysokość y, więc ozdoby na przedmiocie wyżej na ekranie trzeba wynieść ręcznie. */
    z: z.number().int().min(0).max(200).optional(),
  })
  .refine((p) => (p.strefa ? p.wys !== undefined : p.obraz !== undefined), {
    message: "przedmiot ma mieć obraz, a strefa ma mieć wysokość (wys)",
  });

const ustawSchema = z.object({
  pokaz: z.array(z.string()).default([]),
  ukryj: z.array(z.string()).default([]),
  swieci: z.array(z.string()).default([]),
});

const bazaKroku = {
  scena: z.string().min(1),
  postac: postacSchema,
  ustaw: ustawSchema.optional(),
};

export const krokSchema = z.discriminatedUnion("typ", [
  z.object({
    ...bazaKroku,
    typ: z.literal("kwestia"),
    mowa: mowaSchema,
    poza: pozaSchema.default("idle"),
    naklejka: sciezka.optional(),
  }),
  z.object({
    ...bazaKroku,
    typ: z.literal("znajdz_i_powiedz"),
    polecenie: mowaSchema,
    cel: z.string().min(1),
    pochwala: mowaSchema,
    /** Co dzieje się na ekranie, gdy dziecko powie słowo (siła zależy od głośności). */
    efekt: efektSchema.optional(),
    /** Efekt lotu (leci, spada, wzlot) od razu po dotknięciu celu, jeszcze przed słowem dziecka; cel leci do przedmiotu „dokad”. */
    efektOdDotyku: efektSchema.optional(),
    /** Przy efekcie „zbierz”: przedmiot, do którego leci zebrana rzecz (np. food truck); bez tego leci do licznika. */
    dokad: z.string().optional(),
    /** Zalicza każdy dotyk (wprowadzenie słowa, gdy „cel” jest wszędzie, np. śnieg). */
    dowolnyDotyk: z.boolean().default(false),
  }),
  z.object({
    ...bazaKroku,
    typ: z.literal("powiedz"),
    polecenie: mowaSchema,
  }),
]);

export const misjaSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  tytul: z.string().min(1),
  sceny: z.record(z.string(), scenaSchema),
  przedmioty: z.record(z.string(), przedmiotSchema),
  frazy: z.object({
    dobrze: z.array(mowaSchema).min(1),
    jeszczeRaz: mowaSchema,
    /** Zapowiedź słowa po „jeszcze raz”: postać mówi „Spróbujmy jeszcze raz! Powiedz: <słowo>”. */
    powiedz: mowaSchema,
    probowal: mowaSchema,
  }),
  kroki: z.array(krokSchema).min(1),
});

export type Misja = z.infer<typeof misjaSchema>;
export type Mowa = z.infer<typeof mowaSchema>;
export type Segment = z.infer<typeof segmentSchema>;
export type Efekt = z.infer<typeof efektSchema>;

/** Słowo do powtórzenia w kroku: ostatni angielski segment polecenia lub pochwały (np. „snow!”). */
export function slowoKroku(k: z.infer<typeof krokSchema>): Segment[] {
  if (k.typ === "kwestia") return [];
  const zrodlo = k.typ === "znajdz_i_powiedz" ? k.pochwala : k.polecenie;
  const en = zrodlo.filter((s) => s.jez === "en");
  return en.length ? [en[en.length - 1]] : [];
}
export type { Jezyk };

/** Cała wypowiedź jako jeden tekst (do logów, testów i podpisów). */
export function tekstMowy(m: Mowa): string {
  return m.map((s) => s.tekst).join(" ");
}
/** Nowe położenia i szerokości przedmiotów (tryb deweloperski: przesuwanie i skalowanie ręką); klucz to id przedmiotu. */
export const pozycjeSchema = z.record(z.string(), z.object({ x: z.number().min(0).max(100).optional(), y: z.number().min(0).max(100).optional(), szer: z.number().min(3).max(100).optional() }));
export type Pozycje = z.infer<typeof pozycjeSchema>;

export type MisjaDto = Misja;
export type Krok = Misja["kroki"][number];
export type Poza = z.infer<typeof pozaSchema>;
export type Przedmiot = z.infer<typeof przedmiotSchema>;
export type Scena = z.infer<typeof scenaSchema>;

export function doDto(model: { tresc: Misja }): MisjaDto {
  return model.tresc;
}

export const nazwaGlosu = nazwaPliku;
export { sciezkaGlosuZRoli };
