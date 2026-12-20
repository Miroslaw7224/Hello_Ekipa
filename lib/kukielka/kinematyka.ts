import { z } from "zod";
import { pelna, type Poza } from "./poza";

const czescSchema = z.object({
  id: z.string().min(1),
  plik: z.string().optional(),
  warianty: z.record(z.string(), z.string()).optional(),
  /** Kierunek, w którym narysowany jest dany wariant (°, względem pierwszego). Część z tym polem wybiera wariant po kącie pozy. */
  katWariantu: z.record(z.string(), z.number()).optional(),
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
