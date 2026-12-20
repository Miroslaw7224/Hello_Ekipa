/** Poza kukiełki: wartości na część (kąt w stopniach zgodnie z ruchem wskazówek, przesunięcie w px kadru, skala osobno X i Y). */
export type Czesc = { kat: number; x: number; y: number; sx: number; sy: number; wariant?: string };
export type Poza = Record<string, Partial<Czesc>>;

const NEUTRALNA: Czesc = { kat: 0, x: 0, y: 0, sx: 1, sy: 1 };

export function pelna(c: Partial<Czesc> | undefined): Czesc {
  return { ...NEUTRALNA, ...c };
}

/** easeInOutCubic */
export function ease(t: number): number {
  const u = Math.min(1, Math.max(0, t));
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

/** Kąt między a i b w proporcji t, najkrótszą drogą (przez ±180°, gdy tak bliżej). */
export function katMiedzy(a: number, b: number, t: number): number {
  const d = ((((b - a + 180) % 360) + 360) % 360) - 180;
  return a + d * t;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Mieszanie dwóch póz; wariant obrazka bierzemy z b od połowy. */
export function mieszaj(a: Poza, b: Poza, t: number): Poza {
  const wynik: Poza = {};
  for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const pa = pelna(a[id]);
    const pb = pelna(b[id]);
    const c: Partial<Czesc> = { kat: katMiedzy(pa.kat, pb.kat, t), x: lerp(pa.x, pb.x, t), y: lerp(pa.y, pb.y, t), sx: lerp(pa.sx, pb.sx, t), sy: lerp(pa.sy, pb.sy, t) };
    const wariant = t >= 0.5 ? (b[id]?.wariant ?? a[id]?.wariant) : (a[id]?.wariant ?? b[id]?.wariant);
    if (wariant !== undefined) c.wariant = wariant;
    wynik[id] = c;
  }
  return wynik;
}

/** Dokłada pozę addytywną (oddech, ruch wtórny): kąty i przesunięcia się sumują, skale mnożą, wariant z dodatku wygrywa. */
export function dodaj(baza: Poza, dodatek: Poza): Poza {
  const wynik: Poza = { ...baza };
  for (const [id, d] of Object.entries(dodatek)) {
    const p = pelna(baza[id]);
    const q = pelna(d);
    const c: Partial<Czesc> = { kat: p.kat + q.kat, x: p.x + q.x, y: p.y + q.y, sx: p.sx * q.sx, sy: p.sy * q.sy };
    const wariant = d.wariant ?? baza[id]?.wariant;
    if (wariant !== undefined) c.wariant = wariant;
    wynik[id] = c;
  }
  return wynik;
}
