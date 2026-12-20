import { ease, mieszaj, pelna, type Poza } from "./poza";

/** Ruch: poza w funkcji czasu od startu ruchu (ms). */
export type Ruch = (tMs: number) => Poza;

const KLATKA_MS = 1000 / 60;
/** Największa prędkość przejścia na klatkę: kąt w stopniach, przesunięcie w px kadru (jak szybkie gesty, nie szybciej). */
const MAX_KAT_NA_KLATKE = 6;
const MAX_PX_NA_KLATKE = 3;
/** ease() ma w środku nachylenie 1,5: tyle razy przejście jest najszybsze względem średniej. */
const NACHYLENIE_EASE = 1.5;

/** Ogranicznik prędkości: zmiana ruchu w trakcie innego ruchu sumuje prędkości; żadna część nie przesuwa się szybciej niż najszybszy gest. */
function ogranicz(poprz: Poza, cel: Poza, dtMs: number): Poza {
  const k = Math.max(0, dtMs) / KLATKA_MS;
  const maxKat = MAX_KAT_NA_KLATKE * k;
  const maxPx = MAX_PX_NA_KLATKE * k;
  const tnij = (a: number, b: number, m: number) => a + Math.max(-m, Math.min(m, b - a));
  const wynik: Poza = {};
  for (const [id, c] of Object.entries(cel)) {
    const a = pelna(poprz[id]);
    const b = pelna(c);
    const dKat = ((((b.kat - a.kat + 180) % 360) + 360) % 360) - 180;
    wynik[id] = { ...c, kat: a.kat + Math.max(-maxKat, Math.min(maxKat, dKat)), x: tnij(a.x, b.x, maxPx), y: tnij(a.y, b.y, maxPx), sx: b.sx, sy: b.sy };
  }
  return wynik;
}

/**
 * Zmiana ruchu bez cięcia: zapamiętuje pozę widoczną w chwili zmiany i miesza ją z nowym ruchem.
 * Czas mieszania rośnie z odległością póz, żeby duża zmiana (łapa z góry na dół) nie była szybsza niż sam gest.
 */
export class Mikser {
  private ruch: Ruch;
  private start: number;
  private zamrozona: Poza | null = null;
  private mieszanieOd = 0;
  private mieszanieMs = 0;
  private ostatnia: { tMs: number; poza: Poza } | null = null;

  constructor(ruch: Ruch, tMs: number) {
    this.ruch = ruch;
    this.start = tMs;
  }

  ustaw(ruch: Ruch, tMs: number, mieszanieMs = 250): void {
    const z = this.poza(tMs);
    const cel = ruch(0);
    let dKat = 0;
    let dPx = 0;
    for (const id of new Set([...Object.keys(z), ...Object.keys(cel)])) {
      const a = pelna(z[id]);
      const b = pelna(cel[id]);
      dKat = Math.max(dKat, Math.abs((((b.kat - a.kat + 180) % 360) + 360) % 360 - 180));
      dPx = Math.max(dPx, Math.abs(b.x - a.x), Math.abs(b.y - a.y));
    }
    const potrzeba = Math.max((dKat * NACHYLENIE_EASE * KLATKA_MS) / MAX_KAT_NA_KLATKE, (dPx * NACHYLENIE_EASE * KLATKA_MS) / MAX_PX_NA_KLATKE);
    this.zamrozona = z;
    this.ruch = ruch;
    this.start = tMs;
    this.mieszanieOd = tMs;
    this.mieszanieMs = Math.max(mieszanieMs, potrzeba);
  }

  poza(tMs: number): Poza {
    const p = this.ruch(tMs - this.start);
    let cel = p;
    if (this.zamrozona) {
      const u = (tMs - this.mieszanieOd) / this.mieszanieMs;
      if (u >= 1) this.zamrozona = null;
      else cel = mieszaj(this.zamrozona, p, ease(u));
    }
    const wynik = this.ostatnia ? ogranicz(this.ostatnia.poza, cel, tMs - this.ostatnia.tMs) : cel;
    this.ostatnia = { tMs, poza: wynik };
    return wynik;
  }
}
