import { z } from "zod";
import { nazwaPliku, sciezkaGlosuRoboczego, sciezkaGlosuZRoli, type Jezyk } from "@/lib/audio/sciezka";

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
export const efektSchema = z.enum(["snieg", "zbierz", "skok", "podskok", "piec", "parada", "leci", "spada", "wzlot", "przenosi", "skacze", "frunie"]);
/** Ruchy, w których przedmiot sam przemieszcza się na miejsce innego przedmiotu („dokad”). */
export const ruchSchema = z.enum(["przenosi", "skacze", "frunie"]);
/** Nazwa odgłosu: plik public/odglosy/<nazwa>.mp3. */
const odglosSchema = z.string().regex(/^[a-z][a-z-]*$/);

const sciezka = z.string().regex(/^\/[a-z0-9\-_/.]+$/i, "ścieżka od /public, np. /przedmioty/choinka.png");

export const scenaSchema = z.object({
  tlo: sciezka,
  postac: postacSchema,
  postacX: z.number().min(0).max(100).default(20),
  postacWys: z.number().min(20).max(100).default(62),
  /** Wiele postaci w scenie (np. Pip i Mumbo razem); bez tego pola jest jedna postać z pól wyżej. */
  postacie: z
    .array(
      z.object({
        postac: postacSchema,
        x: z.number().min(0).max(100),
        wys: z.number().min(20).max(100),
        /** Odległość stóp od dołu sceny w % (np. postać na pomoście); bez tego postać stoi przy dolnej krawędzi. */
        dol: z.number().min(0).max(80).optional(),
      }),
    )
    .min(1)
    .optional(),
  snieg: z.boolean().default(false),
});

/** Postacie sceny: lista `postacie` albo jedna postać ze starego zapisu. */
export function postacieSceny(s: z.infer<typeof scenaSchema>): { postac: Postac; x: number; wys: number; dol?: number }[] {
  return s.postacie ?? [{ postac: s.postac, x: s.postacX, wys: s.postacWys }];
}

export const przedmiotSchema = z
  .object({
    scena: z.string().min(1),
    /** Brak obrazu tylko dla strefy (niewidoczny obszar dotyku, np. śnieg na ziemi) albo dla przedmiotu zastępczego. */
    obraz: sciezka.optional(),
    /** Przedmiot bez obrazka (dodany w Redakcji, grafika jeszcze nie powstała): gra pokazuje pole z nazwą. */
    zastepczy: z.boolean().default(false),
    podpis: z.string().min(1),
    x: z.number().min(0).max(100),
    y: z.number().min(0).max(100),
    szer: z.number().min(3).max(100),
    /** Wysokość strefy w % wysokości sceny (tylko dla strefy). */
    wys: z.number().min(3).max(100).optional(),
    strefa: z.boolean().default(false),
    /** Miękki cień pod przedmiotem: wygląda, jakby leżał na ziemi. */
    cien: z.boolean().default(false),
    /** Stoi nieruchomo: bez stałego kołysania i bez pulsującej poświaty po odpowiedzi (puls po dotyku i podpowiedź zostają). */
    spokojny: z.boolean().default(false),
    /** Odgłos po dotknięciu (np. muczenie krowy). */
    odglos: odglosSchema.optional(),
    poczatkowo: z.boolean().default(true),
    dotykalny: z.boolean().default(true),
    /** Własna warstwa (z-index); domyślnie wysokość y, więc ozdoby na przedmiocie wyżej na ekranie trzeba wynieść ręcznie. */
    z: z.number().int().min(0).max(200).optional(),
  })
  .refine((p) => (p.strefa ? p.wys !== undefined : p.obraz !== undefined || p.zastepczy), {
    message: "przedmiot ma mieć obraz (albo być zastępczy), a strefa ma mieć wysokość (wys)",
  });

const ustawSchema = z.object({
  pokaz: z.array(z.string()).default([]),
  ukryj: z.array(z.string()).default([]),
  swieci: z.array(z.string()).default([]),
});

const odDo = { cel: z.string().min(1), dokad: z.string().min(1) };

const bazaKroku = {
  scena: z.string().min(1),
  postac: postacSchema,
  ustaw: ustawSchema.optional(),
  /** Odgłos (albo kilka po kolei) przed kwestią, przy poleceniu też przed każdą powtórką, np. zagadka „kto to?”. */
  odglos: z.union([odglosSchema, z.array(odglosSchema).min(1)]).optional(),
  /** Coś na scenie rusza się samo na początku kroku (np. wiatr porywa kopertę); dzieje się to w trakcie kwestii. */
  ruch: z.object({ nazwa: ruchSchema, ...odDo, /** Rzeczy, które ruszają się razem z „cel” (np. koń i wóz). */ razem: z.array(z.object(odDo)).optional() }).optional(),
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
    /** Mina i gest przy poleceniu (np. zdziwienie); bez tego postać po prostu mówi. */
    poza: pozaSchema.optional(),
    cel: z.string().min(1),
    pochwala: mowaSchema,
    /** Co dzieje się na ekranie, gdy dziecko powie słowo (siła zależy od głośności). */
    efekt: efektSchema.optional(),
    /** Efekt ruchu (przenosi = prosto na miejsce; leci, spada, wzlot) od razu po dotknięciu celu, jeszcze przed słowem dziecka; cel leci do przedmiotu „dokad”. */
    efektOdDotyku: efektSchema.optional(),
    /** Przy efekcie „zbierz”: przedmiot, do którego leci zebrana rzecz (np. food truck); bez tego leci do licznika. */
    dokad: z.string().optional(),
    /** Zalicza każdy dotyk (wprowadzenie słowa, gdy „cel” jest wszędzie, np. śnieg). */
    dowolnyDotyk: z.boolean().default(false),
    /** Po dotyku cel od razu zamienia się w „zostaje” (np. puste pudełko), a rzeczy ze środka lecą na swoje miejsca ruchem „efektOdDotyku”. */
    rozdaje: z.object({ zostaje: z.string().min(1), rzeczy: z.array(z.object(odDo)) }).optional(),
  }),
  z.object({
    ...bazaKroku,
    typ: z.literal("powiedz"),
    polecenie: mowaSchema,
    poza: pozaSchema.optional(),
  }),
]);

export const misjaSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  tytul: z.string().min(1),
  /** „robocze” = bajka mówi głosami z lokalnego modelu (public/glosy-robocze), dopóki nie ma ostatecznych nagrań. */
  glosy: z.literal("robocze").optional(),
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

/** Ciało zapisu z Redakcji: nowa lista kroków i ewentualne NOWE przedmioty (istniejące zostają jak w pliku). */
export const edycjaSchema = z.object({
  wersja: z.string().min(1),
  kroki: z.array(z.unknown()).min(1),
  przedmioty: z.record(z.string(), z.unknown()).default({}),
});
export type Edycja = z.infer<typeof edycjaSchema>;

/** Widok misji do edycji w Redakcji: treść, wersja pliku, widoczność w każdym kroku i obecność nagrań głosu. */
export interface WidokEdycji {
  misja: Misja;
  wersja: string;
  widoczneWKroku: string[][];
  nagrania: Record<string, boolean>;
  /** Klucz jak w `nagrania` → adres mp3 do odsłuchu (także roboczy). */
  pliki: Record<string, string>;
  brakujace: BrakujaceNagranie[];
}

/** Kwestia do nagrania; `plik` liczony od katalogu gry. */
export interface BrakujaceNagranie {
  postac: string;
  jez: "pl" | "en";
  tekst: string;
  plik: string;
}

export type MisjaDto = Misja;
export type Krok = Misja["kroki"][number];
export type Poza = z.infer<typeof pozaSchema>;
export type Przedmiot = z.infer<typeof przedmiotSchema>;
export type Scena = z.infer<typeof scenaSchema>;

/** Widoczność po „ustaw” kroku: najpierw znikają ukryte, potem dochodzą pokazane (jedno źródło dla gry i Redakcji). */
export function zastosujUstawWidoczne(widoczne: string[], u: Krok["ustaw"]): string[] {
  if (!u) return widoczne;
  return [...widoczne.filter((id) => !u.ukryj.includes(id)), ...u.pokaz.filter((id) => !widoczne.includes(id))];
}

/** Wszystko, co rusza się samo na początku kroku: „cel” i rzeczy, które jadą razem z nim. */
export function czesciRuchu(k: Krok): { cel: string; dokad: string }[] {
  return k.ruch ? [k.ruch, ...(k.ruch.razem ?? [])] : [];
}

/** Widoczność na początku kroku: „ustaw”, a potem ruch, który dzieje się sam. */
export function widoczneOdPoczatku(widoczne: string[], k: Krok): string[] {
  const w = zastosujUstawWidoczne(widoczne, k.ustaw);
  return czesciRuchu(k).reduce((ids, r) => [...ids.filter((id) => id !== r.cel && id !== r.dokad), r.dokad], w);
}

/** Rozdawanie: zamiast celu stoi „zostaje”, a rzeczy ze środka są jeszcze przy nim („cel”) albo już na miejscach („dokad”). */
export function poRozdaniu(widoczne: string[], cel: string, r: { zostaje: string; rzeczy: { cel: string; dokad: string }[] }, gdzie: "cel" | "dokad"): string[] {
  const zmienione = new Set([cel, r.zostaje, ...r.rzeczy.flatMap((x) => [x.cel, x.dokad])]);
  return [...widoczne.filter((id) => !zmienione.has(id)), r.zostaje, ...r.rzeczy.map((x) => x[gdzie])];
}

/** Trwały skutek zaliczonego kroku „znajdź i powiedz” na widoczność: zebrana rzecz znika, przeniesiona staje na miejscu docelowym. */
export function skutekWidoczne(widoczne: string[], k: Krok): string[] {
  if (k.typ !== "znajdz_i_powiedz") return widoczne;
  const { cel, dokad } = k;
  if (k.rozdaje) return poRozdaniu(widoczne, k.cel, k.rozdaje, "dokad");
  if (k.efekt === "zbierz") return widoczne.filter((id) => id !== cel);
  const przenosi = dokad && (k.efekt === "leci" || k.efekt === "spada" || k.efekt === "wzlot" || k.efektOdDotyku);
  return przenosi ? [...widoczne.filter((id) => id !== cel && id !== dokad), dokad] : widoczne;
}

/** Przedmioty widoczne na początku misji. */
export function widoczneNaStarcie(m: Misja): string[] {
  return Object.entries(m.przedmioty)
    .filter(([, p]) => p.poczatkowo)
    .map(([id]) => id);
}

/** Dla każdego kroku: przedmioty widoczne, gdy krok się odgrywa (po jego „ustaw” i ruchu, przed jego skutkiem). */
export function widoczneWKrokach(m: Misja): string[][] {
  let w = widoczneNaStarcie(m);
  return m.kroki.map((k) => {
    const wKroku = widoczneOdPoczatku(w, k);
    w = skutekWidoczne(wKroku, k);
    return wKroku;
  });
}

export function doDto(model: { tresc: Misja }): MisjaDto {
  return model.tresc;
}

export const nazwaGlosu = nazwaPliku;
export { sciezkaGlosuRoboczego, sciezkaGlosuZRoli };
