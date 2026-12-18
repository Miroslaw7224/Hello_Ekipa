import { describe, expect, it } from "vitest";
import pokojJson from "@/content/missions/bajka-pokoj.json";
import podworkoJson from "@/content/missions/bajka-podworko.json";
import { misjaSchema, slowoKroku, tekstMowy, type Misja } from "@/contexts/bc_missions/schemas";
import { liczbaWypowiedzi } from "@/contexts/bc_missions/services";
import { pierwszyKrokSceny, stanOdKroku, stanPoczatkowy, uruchomMisje, type Io, type Stan } from "@/src/features/misja/runner";

const pokoj: Misja = misjaSchema.parse(pokojJson);
const podworko: Misja = misjaSchema.parse(podworkoJson);
const BAJKI: [string, Misja][] = [
  ["Pokój Pipa", pokoj],
  ["Podwórko Mumbo", podworko],
];

interface Opcje {
  mikrofon: boolean;
  /** Czy dziecko mówi w oknie (numer okna od 1). */
  mowi: (okno: number) => boolean;
  /** Kolejka niepoprawnych dotyków przed właściwym (na każdy cel). */
  zleDotyki?: number;
}

function stworz(m: Misja, o: Opcje) {
  let stan: Stan = stanPoczatkowy(m);
  const log: string[] = [];
  let okno = 0;
  let oczekiwanyCel: string | null = null;
  let zle = 0;
  const io: Io = {
    async mow(postac, mowa) {
      log.push(`mow:${postac}:${tekstMowy(mowa)}`);
    },
    stan(z) {
      stan = { ...stan, ...(typeof z === "function" ? z(stan) : z) };
    },
    async czekajNaDotyk() {
      // sprawdzamy, jaki krok jest w toku, po scenie i liście celów
      const kolejny = m.kroki.find((k, i) => k.typ === "znajdz_i_powiedz" && i >= kursor.i && celeWykonane.indexOf(i) < 0);
      if (!kolejny || kolejny.typ !== "znajdz_i_powiedz") return null;
      oczekiwanyCel = kolejny.cel;
      if (kolejny.dowolnyDotyk) {
        // krok „dowolny dotyk”: pierwszy dotyk (nawet zły) zalicza, a licznik złych dotyków zaczyna się od nowa
        zle = 0;
        celeWykonane.push(m.kroki.indexOf(kolejny));
        return "tlo";
      }
      if (zle < (o.zleDotyki ?? 0)) {
        zle++;
        return "tlo";
      }
      zle = 0;
      celeWykonane.push(m.kroki.indexOf(kolejny));
      return oczekiwanyCel;
    },
    async sluchaj() {
      okno++;
      log.push("okno");
      return { uslyszano: o.mowi(okno), sila: 0.7 };
    },
    mikrofon: () => o.mikrofon,
    pauza: async () => undefined,
    przerwano: () => false,
    zdarzenie: (n) => log.push("zdarzenie:" + n),
  };
  const kursor = { i: 0 };
  const celeWykonane: number[] = [];
  // kursor: który krok trwa (zliczamy po wywołaniach mow z poleceniem)
  const oryg = io.mow;
  io.mow = async (p, mowa) => {
    const t = tekstMowy(mowa);
    const idx = m.kroki.findIndex((k, i) => i >= kursor.i && tekstMowy(k.typ === "kwestia" ? k.mowa : k.polecenie) === t);
    if (idx >= 0) kursor.i = idx;
    return oryg(p, mowa);
  };
  return { io, log, stan: () => stan };
}


/** Pierwszy krok „znajdź i powiedz”, w którym trzeba trafić we właściwy przedmiot (nie „dowolny dotyk”). */
function pierwszyCelowany(m: Misja) {
  return m.kroki.find((k) => k.typ === "znajdz_i_powiedz" && !k.dowolnyDotyk);
}

describe("wybór bajki i start", () => {
  it("każda bajka zaczyna w swojej scenie, a nieznana plansza to start od początku", () => {
    for (const [, m] of BAJKI) {
      expect(stanOdKroku(m, 0).scena).toBe(m.kroki[0].scena);
      expect(pierwszyKrokSceny(m, "nie-ma")).toBe(0);
      expect(pierwszyKrokSceny(m, undefined)).toBe(0);
    }
  });

  it("pokój ma Pipa, a podwórko Mumbo", () => {
    expect(Object.values(pokoj.sceny).map((s) => s.postac)).toEqual(["pip"]);
    expect(Object.values(podworko.sceny).map((s) => s.postac)).toEqual(["mumbo"]);
  });
});

describe.each(BAJKI)("bajka: %s", (_nazwa, misja) => {
  const JESZCZE_RAZ = tekstMowy(misja.frazy.jeszczeRaz);

  it("ma 5 wypowiedzi dziecka (kryteria jakości: 5–6 słów)", () => {
    expect(liczbaWypowiedzi(misja)).toBe(5);
  });

  it("przechodzi całą bajkę, gdy dziecko mówi, i kończy naklejką", async () => {
    const s = stworz(misja, { mikrofon: true, mowi: () => true });
    await uruchomMisje(misja, s.io);
    expect(s.stan().koniec).toBe(true);
    expect(s.stan().naklejka).toBeTruthy();
    expect(s.log.filter((l) => l === "zdarzenie:nagroda-mowa").length).toBe(liczbaWypowiedzi(misja));
  });

  it("po dwóch ciszach zawsze daje nagrodę i nie liczy błędów", async () => {
    const s = stworz(misja, { mikrofon: true, mowi: () => false });
    await uruchomMisje(misja, s.io);
    expect(s.stan().koniec).toBe(true);
    expect(s.log.filter((l) => l === "zdarzenie:nagroda-za-probe").length).toBe(liczbaWypowiedzi(misja));
    expect(s.log.filter((l) => l.includes(JESZCZE_RAZ)).length).toBe(liczbaWypowiedzi(misja));
  });

  it("po „jeszcze raz” postać powtarza słowo do nauki", async () => {
    const s = stworz(misja, { mikrofon: true, mowi: () => false });
    await uruchomMisje(misja, s.io);
    const ponowne = s.log.filter((l) => l.includes(JESZCZE_RAZ));
    for (const k of misja.kroki) {
      if (k.typ === "kwestia") continue;
      const slowo = slowoKroku(k)[0].tekst;
      expect(ponowne.some((l) => l.endsWith("Powiedz: " + slowo))).toBe(true);
    }
  });

  it("bez mikrofonu: jedno krótkie okno, bez „Let's try again!”", async () => {
    const s = stworz(misja, { mikrofon: false, mowi: () => false });
    await uruchomMisje(misja, s.io);
    expect(s.stan().koniec).toBe(true);
    expect(s.log.some((l) => l.includes(JESZCZE_RAZ))).toBe(false);
    expect(s.log.filter((l) => l === "okno").length).toBe(liczbaWypowiedzi(misja));
  });

  it("zły dotyk nic nie psuje: postać powtarza polecenie, a cel mruga", async () => {
    const krok = pierwszyCelowany(misja);
    if (krok?.typ !== "znajdz_i_powiedz") throw new Error("brak kroku z celem");
    const s = stworz(misja, { mikrofon: true, mowi: () => true, zleDotyki: 2 });
    await uruchomMisje(misja, s.io);
    expect(s.stan().koniec).toBe(true);
    expect(s.log.filter((l) => l === `mow:${krok.postac}:${tekstMowy(krok.polecenie)}`).length).toBe(3);
  });

  it("dowolny dotyk zalicza krok bez powtórek polecenia", async () => {
    const m2: Misja = structuredClone(misja);
    const krok = pierwszyCelowany(m2);
    if (krok?.typ !== "znajdz_i_powiedz") throw new Error("brak kroku z celem");
    krok.dowolnyDotyk = true;
    const s = stworz(m2, { mikrofon: true, mowi: () => true, zleDotyki: 2 });
    await uruchomMisje(m2, s.io);
    expect(s.log.filter((l) => l === `mow:${krok.postac}:${tekstMowy(krok.polecenie)}`).length).toBe(1);
  });
});

describe("Podwórko Mumbo: bombki", () => {
  it("słowo kroku to ostatni angielski segment", () => {
    const k = podworko.kroki.find((x) => x.typ === "znajdz_i_powiedz" && x.cel === "snieg-ziemia");
    expect(k && slowoKroku(k).map((s) => s.tekst)).toEqual(["snow!"]);
  });

  it("bombki trafiają do licznika i znikają ze sceny, a po nagrodzie są iskry", async () => {
    const s = stworz(podworko, { mikrofon: true, mowi: () => true });
    await uruchomMisje(podworko, s.io);
    const bombki = ["bombka-red", "bombka-green", "bombka-yellow", "bombka-blue"];
    expect(s.stan().zebrane.map((z) => z.id)).toEqual(expect.arrayContaining(bombki));
    expect(s.stan().iskry?.n).toBeGreaterThan(3);
    for (const id of bombki) expect(s.stan().widoczne).not.toContain(id);
  });

  it("wiewiórka jest w fabule, ale nie ma słowa „squirrel”", () => {
    expect(JSON.stringify(podworko)).not.toContain("squirrel");
    expect(podworko.przedmioty.wiewiorka).toBeDefined();
  });
});

describe("Pokój Pipa: choinka", () => {
  it("na starcie stoi tylko choinka (szablon kolejności)", () => {
    expect(stanOdKroku(pokoj, 0).widoczne).toEqual(["choinka"]);
  });

  it("w finale: prezent pod choinką, gwiazdka na czubku, 5 dzwonków i świecące lampki", async () => {
    const s = stworz(pokoj, { mikrofon: true, mowi: () => true });
    await uruchomMisje(pokoj, s.io);
    const w = s.stan().widoczne;
    expect(w).toEqual(expect.arrayContaining(["choinka", "prezent-pod", "choinka-gwiazdka", "lampki", "dzwonek-1", "dzwonek-5"]));
    expect(w.filter((id) => id.startsWith("dzwonek-"))).toHaveLength(5);
    for (const id of ["prezent", "gwiazdka", "dzwonek"]) expect(w).not.toContain(id);
    expect(s.stan().swieci).toContain("lampki");
  });

  it("przedmiot pojawia się dopiero w swoim kroku, a lampki po frazie końcowej", () => {
    expect(stanOdKroku(pokoj, 3).widoczne).not.toContain("prezent"); // ustaw działa przy starcie kroku
    expect(stanOdKroku(pokoj, 7).widoczne).not.toContain("lampki");
  });

  it("Merry Christmas ma polskie znaczenie przed powtórzeniem", () => {
    const k = pokoj.kroki.find((x) => x.typ === "powiedz");
    expect(k && tekstMowy(k.polecenie)).toContain("Wesołych Świąt po angielsku to");
  });
});
