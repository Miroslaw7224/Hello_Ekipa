import type { Wpis } from "@/lib/ruchy/dobierzRuchy";
import { skutekWidoczne, slowoKroku, widoczneNaStarcie, zastosujUstawWidoczne, type Efekt, type Krok, type Misja, type Mowa, type Postac, type Poza } from "@/contexts/bc_missions/schemas";

export const BEZCZYNNOSC_MS = 7000;
export const OKNO_SLUCHANIA_MS = 4000;
export const OKNO_BEZ_MIKROFONU_MS = 2000;
export const PAUZA_PO_KWESTII_MS = 300;

export interface Stan {
  scena: string;
  poza: Partial<Record<Postac, Poza>>;
  mowi: Postac | null;
  /** Harmonogram klipów mówiącej postaci dla bieżącego segmentu głosu; n rośnie z każdym segmentem. */
  ruchy: { n: number; plan: Wpis[] | null; startMs: number } | null;
  widoczne: string[];
  swieci: string[];
  mruga: string | null;
  slucha: boolean;
  naklejka: string | null;
  koniec: boolean;
  /** Efekt „czarów” po słowie dziecka; n rośnie przy każdym nowym, żeby animacja ruszyła od nowa. */
  efekt: { nazwa: Efekt; sila: number; n: number; cel?: string; dokad?: string } | null;
  /** Przedmioty „zebrane” (odlatują z planszy i wpadają do licznika). */
  zebrane: { id: string; dokad?: string }[];
  /** Iskry nad przedmiotem po dobrej odpowiedzi; n rośnie, żeby animacja ruszyła od nowa. */
  iskry: { id: string; n: number } | null;
}

/** Wszystko, czego silnik potrzebuje od świata (dźwięk, dotyk, czas); w testach podstawiane atrapy. */
export interface Io {
  mow(postac: Postac, mowa: Mowa): Promise<void>;
  stan(zmiana: Partial<Stan> | ((s: Stan) => Partial<Stan>)): void;
  /** Czeka na dotyk przedmiotu (zwraca id) albo na koniec czasu (null). Dotyki poza oczekiwaniem są ignorowane. */
  czekajNaDotyk(ms: number): Promise<string | null>;
  sluchaj(ms: number): Promise<{ uslyszano: boolean; sila: number }>;
  mikrofon(): boolean;
  pauza(ms: number): Promise<void>;
  przerwano(): boolean;
  /** Krótki dźwięk efektu (pop, ding, magia); może być pusty. */
  dzwiek?(nazwa: "pop" | "ding" | "magia"): void;
  /** Zdarzenie diagnostyczne (np. do zliczania wypowiedzi); może być puste. */
  zdarzenie?(nazwa: string): void;
  /** Tryb deweloperski: gdy zwraca true, cel jest zaliczany bez dotyku, a okno słuchania pomijane (nagroda od razu). */
  pomijajDziecko?(): boolean;
  /** Numer kroku, który właśnie startuje (panel deweloperski podświetla bieżący). */
  krok?(i: number): void;
}

export function stanPoczatkowy(m: Misja): Stan {
  const pierwsza = m.kroki[0].scena;
  return {
    scena: pierwsza,
    poza: {},
    mowi: null,
    ruchy: null,
    widoczne: widoczneNaStarcie(m),
    swieci: [],
    mruga: null,
    slucha: false,
    naklejka: null,
    koniec: false,
    efekt: null,
    zebrane: [],
    iskry: null,
  };
}

function ustawPoze(io: Io, postac: Postac, poza: Poza) {
  io.stan((s) => ({ poza: { ...s.poza, [postac]: poza } }));
}

function ustawNa(s: Stan, k: Krok): Partial<Stan> {
  const u = k.ustaw;
  if (!u) return {};
  return {
    widoczne: zastosujUstawWidoczne(s.widoczne, u),
    swieci: [...new Set([...s.swieci, ...u.swieci])],
  };
}

function zastosujUstaw(io: Io, k: Krok) {
  io.stan((s) => ustawNa(s, k));
}

/** Trwały skutek zaliczonego kroku „znajdź i powiedz”: zebrany przedmiot znika, przeniesiony staje na miejscu docelowym (to, co normalnie robi nagroda po animacji). */
function skutekKroku(s: Stan, k: Krok): Partial<Stan> {
  if (k.typ !== "znajdz_i_powiedz") return {};
  const widoczne = skutekWidoczne(s.widoczne, k);
  return k.efekt === "zbierz" ? { widoczne, zebrane: [...s.zebrane, { id: k.cel, dokad: k.dokad }] } : { widoczne };
}

/** Stan sceny tak, jakby kroki przed `od` już się odbyły (start od wybranej planszy). */
export function stanOdKroku(m: Misja, od: number): Stan {
  let s = stanPoczatkowy(m);
  for (let i = 0; i < od; i++) {
    const po = { ...s, ...ustawNa(s, m.kroki[i]) };
    s = { ...po, ...skutekKroku(po, m.kroki[i]) };
  }
  return { ...s, scena: m.kroki[od]?.scena ?? s.scena };
}

/** Numer pierwszego kroku w danej scenie (0, gdy nie ma takiej sceny). */
export function pierwszyKrokSceny(m: Misja, scena: string | undefined): number {
  const i = m.kroki.findIndex((k) => k.scena === scena);
  return i < 0 ? 0 : i;
}

/** Przedmiot doleciał: na jego miejscu stoi teraz przedmiot docelowy. */
function przenies(io: Io, cel: string, dokad: string) {
  io.stan((s) => ({ widoczne: [...s.widoczne.filter((id) => id !== cel && id !== dokad), dokad] }));
}

/** Czas trwania lotu (CSS) zanim przedmiot zostanie podmieniony na docelowy. */
const LOT_MS = 1700;

async function nagroda(io: Io, m: Misja, k: Krok, uslyszano: boolean, licznik: { n: number }, sila = 0.5) {
  io.zdarzenie?.(uslyszano ? "nagroda-mowa" : "nagroda-za-probe");
  ustawPoze(io, k.postac, "happy");
  io.dzwiek?.("ding");
  if (k.typ === "znajdz_i_powiedz") {
    const cel = k.cel;
    io.stan((s) => ({
      // przeniesiony już od dotyku: iskry tam, gdzie teraz stoi
      iskry: { id: (k.efektOdDotyku && k.dokad) || cel, n: (s.iskry?.n ?? 0) + 1 },
      zebrane: k.efekt === "zbierz" ? [...s.zebrane, { id: cel, dokad: k.dokad }] : s.zebrane,
    }));
    if (k.efekt && k.efekt !== "zbierz") {
      // skok i podskok dotyczą celu kroku; „snieg” całej sceny
      const efekt = k.efekt;
      if (efekt === "snieg" || efekt === "piec") io.dzwiek?.("magia");
      io.stan((s) => ({ efekt: { nazwa: efekt, sila: uslyszano ? sila : 0.4, n: (s.efekt?.n ?? 0) + 1, cel, dokad: k.dokad } }));
    }
  }
  if (k.typ === "znajdz_i_powiedz") io.stan((s) => ({ swieci: [...new Set([...s.swieci, k.cel])] }));
  const fraza = uslyszano ? m.frazy.dobrze[licznik.n++ % m.frazy.dobrze.length] : m.frazy.probowal;
  await io.mow(k.postac, fraza);
  ustawPoze(io, k.postac, "idle");
  if (k.typ === "znajdz_i_powiedz" && k.dokad && (k.efekt === "leci" || k.efekt === "spada" || k.efekt === "wzlot")) przenies(io, k.cel, k.dokad);
  if (k.typ === "znajdz_i_powiedz" && k.efekt === "zbierz") {
    // animacja odlotu się skończyła: zebrana rzecz znika ze sceny (zostaje w liczniku albo w kamperze)
    const cel = k.cel;
    io.stan((s) => ({ widoczne: s.widoczne.filter((id) => id !== cel) }));
  }
}

/** Okno słuchania po poleceniu: dwie próby, a po drugiej nagroda zawsze (bez kary). Bez mikrofonu: jedno krótkie okno i nagroda. */
async function petlaMowy(io: Io, m: Misja, k: Krok, licznik: { n: number }) {
  ustawPoze(io, k.postac, "idle");
  if (io.pomijajDziecko?.()) {
    await io.pauza(PAUZA_PO_KWESTII_MS);
    await nagroda(io, m, k, true, licznik);
    return;
  }
  if (!io.mikrofon()) {
    await io.pauza(PAUZA_PO_KWESTII_MS);
    io.stan({ slucha: true });
    ustawPoze(io, k.postac, "scan");
    await io.sluchaj(OKNO_BEZ_MIKROFONU_MS);
    io.stan({ slucha: false });
    ustawPoze(io, k.postac, "idle");
    await nagroda(io, m, k, false, licznik);
    return;
  }
  for (let proba = 1; proba <= 2; proba++) {
    if (io.przerwano()) return;
    await io.pauza(PAUZA_PO_KWESTII_MS);
    io.stan({ slucha: true });
    ustawPoze(io, k.postac, "scan");
    io.zdarzenie?.("okno");
    const wynik = await io.sluchaj(OKNO_SLUCHANIA_MS);
    io.stan({ slucha: false });
    ustawPoze(io, k.postac, "idle");
    if (wynik.uslyszano) return nagroda(io, m, k, true, licznik, wynik.sila);
    if (proba === 1) {
      ustawPoze(io, k.postac, "oops");
      await io.mow(k.postac, [...m.frazy.jeszczeRaz, ...m.frazy.powiedz, ...slowoKroku(k)]);
      ustawPoze(io, k.postac, "idle");
    }
  }
  await nagroda(io, m, k, false, licznik);
}

/** Czeka na właściwy dotyk; przy ciszy lub złym dotyku powtarza polecenie, a cel mruga. */
async function znajdzCel(io: Io, k: Extract<Krok, { typ: "znajdz_i_powiedz" }>) {
  for (;;) {
    if (io.przerwano()) return;
    if (io.pomijajDziecko?.()) {
      io.stan({ mruga: null });
      return;
    }
    const t = await io.czekajNaDotyk(BEZCZYNNOSC_MS);
    if (t !== null && (t === k.cel || k.dowolnyDotyk)) {
      io.stan({ mruga: null });
      return;
    }
    if (t !== null) await io.pauza(1200);
    io.stan({ mruga: k.cel });
    await io.mow(k.postac, k.polecenie);
  }
}

export async function wykonajKrok(m: Misja, k: Krok, io: Io, licznik: { n: number }) {
  io.stan({ scena: k.scena });
  zastosujUstaw(io, k);
  if (k.typ === "kwestia") {
    ustawPoze(io, k.postac, k.poza);
    await io.mow(k.postac, k.mowa);
    ustawPoze(io, k.postac, "idle");
    if (k.naklejka) io.stan({ naklejka: k.naklejka });
    return;
  }
  ustawPoze(io, k.postac, "idle");
  await io.mow(k.postac, k.polecenie);
  if (k.typ === "znajdz_i_powiedz") {
    await znajdzCel(io, k);
    if (io.przerwano()) return;
    if (k.efektOdDotyku && k.dokad) {
      const { cel, dokad, efektOdDotyku: nazwa } = k;
      io.stan((s) => ({ efekt: { nazwa, sila: 0.5, n: (s.efekt?.n ?? 0) + 1, cel, dokad } }));
      await io.pauza(LOT_MS);
      przenies(io, cel, dokad);
    }
    ustawPoze(io, k.postac, "happy");
    await io.mow(k.postac, k.pochwala);
  }
  await petlaMowy(io, m, k, licznik);
}

export async function uruchomMisje(m: Misja, io: Io, od = 0): Promise<void> {
  const licznik = { n: 0 };
  for (let i = od; i < m.kroki.length; i++) {
    if (io.przerwano()) return;
    io.krok?.(i);
    await wykonajKrok(m, m.kroki[i], io, licznik);
  }
  io.stan({ koniec: true });
}
