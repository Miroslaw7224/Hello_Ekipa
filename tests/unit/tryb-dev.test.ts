import { describe, expect, it } from "vitest";
import pokojJson from "@/content/missions/bajka-pokoj.json";
import sanieJson from "@/content/missions/bajka-sanie.json";
import { misjaSchema, tekstMowy, type Misja } from "@/contexts/bc_missions/schemas";
import { stanOdKroku, stanPoczatkowy, uruchomMisje, type Io, type Stan } from "@/src/features/misja/runner";

const sanie: Misja = misjaSchema.parse(sanieJson);
const pokoj: Misja = misjaSchema.parse(pokojJson);

/** Io, w którym dotyk i mikrofon są zakazane: tryb dev ma przejść bajkę bez dziecka. */
function bezDziecka(m: Misja, pomijaj: () => boolean) {
  let stan: Stan = stanPoczatkowy(m);
  const log: string[] = [];
  const kroki: number[] = [];
  const io: Io = {
    async mow(postac, mowa) {
      log.push("mow:" + tekstMowy(mowa));
    },
    stan(z) {
      stan = { ...stan, ...(typeof z === "function" ? z(stan) : z) };
    },
    async czekajNaDotyk() {
      throw new Error("nie wolno czekać na dotyk");
    },
    async sluchaj() {
      throw new Error("nie wolno słuchać");
    },
    mikrofon: () => true,
    pauza: async () => undefined,
    przerwano: () => false,
    pomijajDziecko: pomijaj,
    krok: (i) => kroki.push(i),
    zdarzenie: (n) => log.push("zdarzenie:" + n),
  };
  return { io, log, kroki, stan: () => stan };
}

describe("tryb deweloperski: pomijanie odpowiedzi dziecka", () => {
  it("przechodzi całą bajkę bez dotyków i okna słuchania, z nagrodą i naklejką", async () => {
    const s = bezDziecka(sanie, () => true);
    await uruchomMisje(sanie, s.io);
    expect(s.stan().koniec).toBe(true);
    expect(s.stan().naklejka).toBeTruthy();
    expect(s.log).not.toContain("zdarzenie:okno");
    expect(s.log).toContain("zdarzenie:nagroda-mowa");
  });

  it("polecenia postaci nadal są wypowiadane", async () => {
    const s = bezDziecka(sanie, () => true);
    await uruchomMisje(sanie, s.io);
    const celowane = sanie.kroki.filter((k) => k.typ === "znajdz_i_powiedz");
    for (const k of celowane) expect(s.log).toContain("mow:" + tekstMowy(k.polecenie));
  });

  it("zgłasza numer każdego wykonanego kroku", async () => {
    const s = bezDziecka(sanie, () => true);
    await uruchomMisje(sanie, s.io);
    expect(s.kroki).toEqual(sanie.kroki.map((_, i) => i));
  });

  it("start od kroku N zaczyna od N i daje ten sam stan co przejście wcześniejszych kroków", async () => {
    const n = Math.floor(sanie.kroki.length / 2);
    const s = bezDziecka(sanie, () => true);
    await uruchomMisje(sanie, s.io, n);
    expect(s.kroki[0]).toBe(n);
    expect(stanOdKroku(sanie, n).scena).toBe(sanie.kroki[n].scena);
  });

  it("skok do kroku odtwarza skutki zaliczonych kroków: gwiazdka i dzwonek stoją na choince, prezent pod nią", () => {
    const s = stanOdKroku(pokoj, 6);
    expect(s.widoczne).not.toContain("gwiazdka");
    expect(s.widoczne).toContain("choinka-gwiazdka");
    expect(s.widoczne).not.toContain("dzwonek");
    expect(s.widoczne).toContain("dzwonek-1");
    expect(s.widoczne).toContain("prezent-pod");
  });
});
