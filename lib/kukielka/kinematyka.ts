import { z } from "zod";
import { pelna, type Poza } from "./poza";

const czescSchema = z.object({
  id: z.string().min(1),
  plik: z.string().optional(),
  warianty: z.record(z.string(), z.string()).optional(),
  /** Kierunek, w którym narysowany jest dany wariant (°, względem pierwszego). Część z tym polem wybiera wariant po kącie pozy. */
  katWariantu: z.record(z.string(), z.number()).optional(),
  /** Połowa szerokości (°) okna, w którym przy zmianie rysunku łapy oba rysunki przenikają się zamiast podmiany skokiem. Bez pola: twarda podmiana. */
  mieszanie: z.number().positive().optional(),
  /** Arkusz klatek (plik części): ramka klatki w kadrze warstw (x, y, w, h), klatki rzędami po `kolumny`; najpierw `unoszenie` klatek, potem `petla`. */
  arkusz: z
    .object({ x: z.number(), y: z.number(), w: z.number().positive(), h: z.number().positive(), kolumny: z.number().int().positive(), unoszenie: z.number().int().nonnegative(), petla: z.number().int().positive(), ukryj: z.array(z.string()).optional(), skala: z.number().positive().optional(), spoczynek: z.boolean().optional() })
    .optional(),
  rodzic: z.string().nullable(),
  staw: z.tuple([z.number(), z.number()]),
  kolejnosc: z.number(),
});

/** rig.json: części w pikselach wspólnego kadru (obrazki części mają pełny kadr). */
export const rigSchema = z
  .object({
    rozmiar: z.tuple([z.number(), z.number()]),
    /** Przeliczenie układu warstw na kadr gry (skala i przesunięcie), gdy warstwy mają inny kadr niż rozmiar. */
    kadr: z.object({ skala: z.number().positive(), dx: z.number(), dy: z.number() }).optional(),
    czesci: z.array(czescSchema).min(1),
  })
  .refine((r) => r.czesci.every((c) => c.rodzic === null || r.czesci.some((d) => d.id === c.rodzic)), "Nieznany rodzic części")
  .refine((r) => r.czesci.every((c) => c.plik || c.warianty), "Część bez obrazka");
export type Rig = z.infer<typeof rigSchema>;

/**
 * Części z `katWariantu` (np. łapa opuszczona i uniesiona to dwa rysunki): kąt pozy to kierunek łapy; wybieramy rysunek
 * najbliższy temu kierunkowi i obracamy go o resztę, więc przejście z dołu do góry jest ciągłym obrotem z podmianą rysunku w połowie.
 */
export function rozwiazWarianty(rig: Rig, poza: Poza): Poza {
  const wynik: Poza = { ...poza };
  for (const c of rig.czesci) {
    if (!c.katWariantu) continue;
    const reczny = poza[c.id]?.wariant; // rysunek ustawiony ręcznie spoza listy kątów (np. „brak”) zostaje
    if (reczny && c.katWariantu[reczny] === undefined) continue;
    const p = pelna(poza[c.id]);
    let najblizszy = "";
    let min = Infinity;
    for (const [w, k] of Object.entries(c.katWariantu)) {
      const d = Math.abs(((((p.kat - k + 180) % 360) + 360) % 360) - 180);
      if (d < min) { min = d; najblizszy = w; }
    }
    wynik[c.id] = { ...poza[c.id], kat: p.kat - c.katWariantu[najblizszy], wariant: najblizszy };
  }
  return wynik;
}

export type Czesc = z.infer<typeof czescSchema>;

/**
 * Przenikanie rysunków łapy: blisko kąta, w którym rozwiazWarianty podmienia rysunek, rysujemy oba (każdy z własnym kątem i przezroczystością,
 * suma 1). Zwraca null, gdy część nie ma pola `mieszanie`, stoi poza oknem albo ma rysunek ustawiony ręcznie (np. radość). Kolejność: rysunek o mniejszym kącie najpierw.
 */
export function przenikanie(c: Czesc, poza: Poza): { wariant: string; kat: number; alfa: number }[] | null {
  if (!c.katWariantu || !c.mieszanie) return null;
  const p = pelna(poza[c.id]);
  if (c.katWariantu[p.wariant ?? ""] === undefined) return null;
  const kat = p.kat + c.katWariantu[p.wariant ?? ""]; // kąt łapy względem pierwszego rysunku
  const odl = (k: number) => Math.abs(((((kat - k + 180) % 360) + 360) % 360) - 180);
  const inne = Object.entries(c.katWariantu).filter(([w]) => w !== p.wariant).sort((a, b) => odl(a[1]) - odl(b[1]))[0];
  if (!inne) return null;
  const delta = odl(inne[1]) - odl(c.katWariantu[p.wariant ?? ""]);
  if (delta >= 2 * c.mieszanie) return null;
  const wBiezacy = 0.5 + (0.5 * delta) / (2 * c.mieszanie);
  const lista = [
    { wariant: p.wariant ?? "", kat: kat - c.katWariantu[p.wariant ?? ""], alfa: wBiezacy, k: c.katWariantu[p.wariant ?? ""] },
    { wariant: inne[0], kat: kat - inne[1], alfa: 1 - wBiezacy, k: inne[1] },
  ].sort((a, b) => a.k - b.k);
  return lista.map(({ wariant, kat: k2, alfa }) => ({ wariant, kat: k2, alfa }));
}

/** Macierz 2D jak w canvas: [a, b, c, d, e, f], x' = a·x + c·y + e, y' = b·x + d·y + f. */
export type Macierz = [number, number, number, number, number, number];

export const razy = (m: Macierz, n: Macierz): Macierz => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

/** Macierze świata dla części: obrót i skala wokół stawu, potem przesunięcie, złożone z macierzą rodzica. */
export function macierze(rig: Rig, poza: Poza): Record<string, Macierz> {
  const wynik: Record<string, Macierz> = {};
  const wgId = new Map(rig.czesci.map((c) => [c.id, c]));
  const licz = (id: string): Macierz => {
    if (wynik[id]) return wynik[id];
    const c = wgId.get(id)!;
    const p = pelna(poza[id]);
    const r = (p.kat * Math.PI) / 180;
    const cos = Math.cos(r);
    const sin = Math.sin(r);
    const [sx, sy] = c.staw;
    const obrotSkala: Macierz = [cos * p.sx, sin * p.sx, -sin * p.sy, cos * p.sy, 0, 0];
    const wokolStawu = razy(razy([1, 0, 0, 1, sx + p.x, sy + p.y], obrotSkala), [1, 0, 0, 1, -sx, -sy]);
    wynik[id] = c.rodzic ? razy(licz(c.rodzic), wokolStawu) : wokolStawu;
    return wynik[id];
  };
  for (const c of rig.czesci) licz(c.id);
  return wynik;
}
