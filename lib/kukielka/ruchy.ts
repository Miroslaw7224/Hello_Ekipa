import type { Ruch } from "./mikser";
import type { Poza } from "./poza";

const smooth = (t: number) => {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
};
const sin = Math.sin;

/** Kąt łapy uniesionej do machania: rysunek „gora” ma 104° (rig.json). Machanie wychyla łapę tylko o 3–9° ponad niego: w dół odsłania dziurę między ramieniem a szelką, a ponad ok. +9° widać dolny brzeg obciętego boku (obetnij_bok.py). */
const KAT_MACHANIA = 107;
const WYCHYL_MACHANIA = 3;

/** Machanie: łapa unosi się do ~KAT_MACHANIA, potem kołysze się o ±wychyl stopni. */
const machanie =
  (wychyl: number): Ruch =>
  (t) => {
    const r = smooth(t / 700);
    const wejscie = smooth((t - 400) / 700); // kołysanie rozkręca się powoli
    const faza = ((t - 400) / 1000) * 2 * Math.PI * 1.3; // ok. 1,3 machnięcia na sekundę
    return { lapa: { kat: KAT_MACHANIA * r + wychyl * sin(faza) * wejscie }, glowa: { kat: -3 * r } } as Poza;
  };
/** Gesty ciała. Kąt łapy: 0 = zwisa, dodatni = w górę na zewnątrz (łapa z lewej strony obrazka). */
const GESTY = {
  stanie: ((t) => ({ glowa: { kat: 1.5 * sin(t / 1400) }, lapa: { kat: 1.5 * sin(t / 1700) } })) as Ruch,
  mowienie: ((t) => ({ glowa: { kat: 2.5 * sin(t / 520) + 1.2 * sin(t / 1100), y: 1.2 * sin(t / 380) }, lapa: { kat: 2 * sin(t / 900) } })) as Ruch,
  machanie: machanie(WYCHYL_MACHANIA),
  /** W prawo, na choinkę; samą łapę wysuwa lapaWskazujaca (płynnie w obie strony). */
  wskazanie: ((t) => ({ glowa: { kat: 2 * smooth(t / 500) } })) as Ruch,
  zadowolenie: ((t) => ({ glowa: { kat: 3 * sin(t / 350) * smooth(t / 300) }, oczy: { wariant: "radosc" }, ogon: { kat: 6 * sin(t / 180) } })) as Ruch,
  /** Usta „o” tylko w ciszy; w czasie mówienia usta idą z nagrania. */
  zdziwienie: ((t) => ({ glowa: { y: -6 * smooth(t / 250) }, oczy: { wariant: "zdziwienie" }, usta: { wariant: "E" } })) as Ruch,
  /** Osobny rysunek prawej łapy przy policzku (warstwa „przod”, nad głową). */
  myslenie: ((t) => ({ glowa: { kat: 2 * smooth(t / 500) }, prawa: { wariant: "brak" }, przod: { wariant: "mysli" } })) as Ruch,
  /** Same łapy unosi lapyRadosci (płynnie w obie strony). */
  radosc: ((t) => ({ glowa: { kat: 2 * sin(t / 300) } })) as Ruch,
};
export type NazwaRuchu = keyof typeof GESTY;

/** Domyślne rysunki. Każdy ruch je podaje, inaczej mikser trzyma rysunek poprzedniego ruchu do końca przejścia (dwie prawe łapy naraz). */
const DOMYSLNE: Poza = { prawa: { wariant: "zwykla" }, przod: { wariant: "brak" }, oczy: { wariant: "otwarte" }, usta: { wariant: "X" }, lapaS: { wariant: "brak" }, prawaS: { wariant: "brak" } };

/** Klatki arkusza machania (Pip: ręka wyginana w Blenderze) idą w rytmie 12 na sekundę, jak w kreskówce. */
export const KLATKA_MACHANIA_MS = 1000 / 12;

/**
 * Numer klatki arkusza machania albo null (zwykła łapa). `uniesienie` to postęp unoszenia w klatkach (0..unoszenie), `petlaMs` czas od
 * dojścia ręki na górę: wtedy kręci się pętla machania.
 */
export function klatkaMachania(uniesienie: number, petlaMs: number | null, n: { unoszenie: number; petla: number }): number | null {
  if (uniesienie <= 0) return null;
  if (uniesienie < n.unoszenie || petlaMs === null) return Math.min(n.unoszenie, Math.ceil(uniesienie)) - 1;
  return n.unoszenie + (Math.floor(petlaMs / KLATKA_MACHANIA_MS) % n.petla);
}

export const RUCHY = Object.fromEntries(
  Object.entries(GESTY).map(([nazwa, gest]) => [nazwa, ((t) => ({ ...DOMYSLNE, ...gest(t) })) as Ruch]),
) as Record<NazwaRuchu, Ruch>;

/** Nazwa klipu z planu ruchów (content/ruchy.json) albo pozy → ruch kukiełki (reszta klipów to mówienie). */
export function zKlipu(klip: string): NazwaRuchu {
  if (klip === "wave") return "machanie";
  if (klip === "point") return "wskazanie";
  if (klip === "think") return "myslenie";
  if (klip === "celebrate") return "radosc";
  if (klip === "happy") return "zadowolenie";
  if (klip === "surprised") return "zdziwienie";
  if (klip.startsWith("idle")) return "stanie";
  return "mowienie";
}

/** Każda postać pokazuje łapą jedną rzecz w bajce (stoi po prawej): Pip choinkę, Mumbo wiewiórkę; przy innych kwestiach zwykłe mówienie. */
export function tylkoNaChoinke(ruch: NazwaRuchu, klucz: string | undefined): NazwaRuchu {
  const cel = klucz?.startsWith("/glosy/mumbo/") ? "psotna-wiewiorka" : "choinka";
  return ruch === "wskazanie" && !klucz?.includes(cel) ? "mowienie" : ruch;
}

/** Czy wysunąć łapę: ruch wskazania albo zdziwienie, gdy plan nagrania każe wskazać dozwoloną rzecz (mina zdziwienia zostaje). */
export function czyWskazuje(biezacy: NazwaRuchu, klip: string | undefined, klucz: string | undefined): boolean {
  if (biezacy === "wskazanie") return true;
  return biezacy === "zdziwienie" && !!klip && tylkoNaChoinke(zKlipu(klip), klucz) === "wskazanie";
}

const WYSUW_MS = 250;
/** Kąt, od którego zaczyna łapa wskazująca: prawie tam, gdzie wisi opuszczona. */
const KAT_SCHOWANEJ = 80;

/** Jak bardzo łapa wskazująca jest wysunięta (0..1) po kolejnej klatce. */
export const wysuniecie = (u: number, wskazuje: boolean, dtMs: number): number => Math.min(1, Math.max(0, u + (wskazuje ? dtMs : -dtMs) / WYSUW_MS));

/** Prawa łapa dla danego wysunięcia; null = zwykła, opuszczona. */
export function lapaWskazujaca(u: number): Poza[string] | null {
  return u > 0 ? { wariant: "wskazuje", kat: KAT_SCHOWANEJ * (1 - smooth(u)) } : null;
}

/** Obrót od rysunku uniesionych łap w dół, prawie do opuszczonych. */
const KAT_RADOSCI = 105;

/** Obie łapy w górze dla danego wysunięcia (0..1), z lekkim machaniem na górze; null = zwykłe. */
export function lapyRadosci(u: number, tMs: number): { lapa: Poza[string]; prawa: Poza[string] } | null {
  if (u <= 0) return null;
  const kat = KAT_RADOSCI * (1 - smooth(u)) + 4 * sin(tMs / 180) * u * u;
  return { lapa: { wariant: "swieto", kat: -kat }, prawa: { wariant: "swieto", kat } };
}

/** Rig z osobnymi rysunkami łap co kilkanaście stopni (Mumbo): kąt pozy to elewacja łapy, rysunek wybiera rozwiazWarianty. */

/** Prawa łapa wskazująca: elewacja w prawo od 0 do `katPunktu` (ujemny: w górę przeciwnie do ruchu wskazówek). */
export function lapaWskazujacaKatowa(u: number, katPunktu: number): Poza[string] | null {
  return u > 0 ? { kat: katPunktu * smooth(u) } : null;
}

/** Radość z rysunkami co kilkanaście stopni: łapy z zestawu „S” unoszą się od 0 do `elewacja`; zwykłe łapy znikają na ten czas. */
export function lapyRadosciKatowe(u: number, tMs: number, elewacja: number): Poza | null {
  if (u <= 0) return null;
  const e = elewacja * smooth(u) + 4 * sin(tMs / 180) * u * u;
  return { lapa: { wariant: "brak" }, prawa: { wariant: "brak" }, lapaS: { kat: e }, prawaS: { kat: -e } };
}

const OKRES_ODDECHU = 3500;

/** Oddech (addytywnie): tułów lekko rośnie w górę, głowa się unosi. */
export function oddech(tMs: number): Poza {
  const u = (((tMs % OKRES_ODDECHU) + OKRES_ODDECHU) % OKRES_ODDECHU) / OKRES_ODDECHU;
  const s = (1 - Math.cos(2 * Math.PI * u)) / 2;
  return { tulow: { sy: 1 + 0.012 * s }, glowa: { y: -3 * s }, ogon: { kat: 4 * Math.sin(2 * Math.PI * u + 1) } };
}

/** Mruganie co 2–6 s, oczy zamknięte przez 150 ms. Czas musi rosnąć (pętla animacji). */
export class Mruganie {
  private nastepne: number;
  constructor(private los: () => number) {
    this.nastepne = 2000 + los() * 4000;
  }
  oczy(tMs: number): "otwarte" | "zamkniete" {
    while (tMs >= this.nastepne + 150) this.nastepne += 150 + 2000 + this.los() * 4000;
    return tMs >= this.nastepne ? "zamkniete" : "otwarte";
  }
}

/** Czasy ust z Rhubarba (usta.json): klucz nagrania → [od ms, kształt A–F albo X]. */
export type CzasyUst = Record<string, [number, string][]>;

/** Kształt ust w bieżącym miejscu nagrania; bez mowy albo bez danych (np. syntezator) zamknięte. */
export function usta(czasy: CzasyUst, mowa: { klucz: string; ms: number } | null): string {
  if (!mowa) return "X";
  let ksztalt = "X";
  for (const [od, k] of czasy[mowa.klucz] ?? []) if (od <= mowa.ms) ksztalt = k;
  return ksztalt;
}
