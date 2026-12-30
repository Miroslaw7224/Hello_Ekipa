import { describe, expect, it } from "vitest";
import { efektSchema, misjaSchema, postacieSceny, scenaSchema, type Misja } from "@/contexts/bc_missions/schemas";
import { sprawdzMisje } from "@/contexts/bc_missions/services";
import { stanPoczatkowy, wykonajKrok, type Io, type Stan } from "@/src/features/misja/runner";

const frazy = { dobrze: [[{ jez: "pl", tekst: "Brawo!" }]], jeszczeRaz: [{ jez: "pl", tekst: "Jeszcze raz!" }], powiedz: [{ jez: "pl", tekst: "Powiedz:" }], probowal: [{ jez: "pl", tekst: "Dobra próba!" }] };
const mowa = (t: string) => [{ jez: "pl", tekst: t }];

function misjaZLotem(efekt: string): Misja {
  return misjaSchema.parse({
    id: "test-lot",
    tytul: "Test lotu",
    sceny: { niebo: { tlo: "/tla/niebo.jpg", postac: "pip", postacie: [{ postac: "pip", x: 16, wys: 40 }, { postac: "mumbo", x: 80, wys: 40 }] } },
    przedmioty: {
      sanie: { scena: "niebo", obraz: "/przedmioty/mikolaj-sanie.png", podpis: "sanie", x: 50, y: 60, szer: 26 },
      "sanie-wysoko": { scena: "niebo", obraz: "/przedmioty/mikolaj-sanie.png", podpis: "sanie wysoko", x: 50, y: 26, szer: 26, poczatkowo: false },
    },
    frazy,
    kroki: [{ typ: "znajdz_i_powiedz", scena: "niebo", postac: "mumbo", polecenie: mowa("Dotknij sań!"), cel: "sanie", pochwala: mowa("Brawo!"), efekt, dokad: "sanie-wysoko" }],
  });
}

describe("scena z dwiema postaciami", () => {
  it("nowy zapis: lista postaci z pozycją i wysokością", () => {
    const s = scenaSchema.parse({ tlo: "/tla/niebo.jpg", postac: "pip", postacie: [{ postac: "pip", x: 16, wys: 40 }, { postac: "mumbo", x: 80, wys: 40 }] });
    expect(postacieSceny(s).map((p) => p.postac)).toEqual(["pip", "mumbo"]);
  });

  it("stary zapis jednej postaci dalej działa", () => {
    const s = scenaSchema.parse({ tlo: "/tla/podworko.jpg", postac: "mumbo", postacX: 25, postacWys: 62 });
    expect(postacieSceny(s)).toEqual([{ postac: "mumbo", x: 25, wys: 62 }]);
  });

  it("postać może stać wyżej niż dolna krawędź sceny (np. na pomoście)", () => {
    const s = scenaSchema.parse({ tlo: "/tla/przystan-na-rzece.jpg", postac: "pip", postacie: [{ postac: "pip", x: 13, wys: 36, dol: 42 }] });
    expect(postacieSceny(s)[0].dol).toBe(42);
  });

  it("krok może mówić każdą postacią ze sceny, a obcą zgłasza jako błąd", () => {
    const m = misjaZLotem("wzlot");
    expect(sprawdzMisje(m)).toEqual([]);
    const zla = structuredClone(m);
    zla.sceny.niebo.postacie = [{ postac: "pip", x: 16, wys: 40 }];
    expect(sprawdzMisje(zla).length).toBeGreaterThan(0);
  });
});

describe("efekt od razu po dotknięciu", () => {
  it("przedmiot leci na miejsce zaraz po dotyku, jeszcze przed pochwałą i słowem", async () => {
    const m = misjaZLotem("wzlot");
    const k = m.kroki[0];
    if (k.typ !== "znajdz_i_powiedz") throw new Error("zły krok");
    const krok = { ...k, efekt: undefined, efektOdDotyku: "spada" as const };
    let stan: Stan = stanPoczatkowy(m);
    let wChwiliPochwaly: Stan | null = null;
    const io: Io = {
      async mow(_p, mowaKroku) {
        if (mowaKroku === krok.pochwala) wChwiliPochwaly = stan;
      },
      stan(z) {
        stan = { ...stan, ...(typeof z === "function" ? z(stan) : z) };
      },
      async czekajNaDotyk() {
        return "sanie";
      },
      async sluchaj() {
        return { uslyszano: true, sila: 0.5 };
      },
      mikrofon: () => true,
      async pauza() {},
      przerwano: () => false,
    };
    await wykonajKrok(m, krok, io, { n: 0 });
    expect(wChwiliPochwaly).not.toBeNull();
    expect(wChwiliPochwaly!.efekt?.nazwa).toBe("spada");
    expect(wChwiliPochwaly!.widoczne).toContain("sanie-wysoko");
    expect(wChwiliPochwaly!.widoczne).not.toContain("sanie");
  });
});

describe("efekty lotu", () => {
  it.each(["leci", "spada", "wzlot"])("schemat zna efekt %s", (e) => {
    expect(efektSchema.safeParse(e).success).toBe(true);
  });

  it.each(["leci", "spada", "wzlot"])("po efekcie %s przedmiot przechodzi na miejsce docelowe", async (efekt) => {
    const m = misjaZLotem(efekt);
    let stan: Stan = stanPoczatkowy(m);
    const io: Io = {
      async mow() {},
      stan(z) {
        stan = { ...stan, ...(typeof z === "function" ? z(stan) : z) };
      },
      async czekajNaDotyk() {
        return "sanie";
      },
      async sluchaj() {
        return { uslyszano: true, sila: 0.8 };
      },
      mikrofon: () => true,
      async pauza() {},
      przerwano: () => false,
    };
    await wykonajKrok(m, m.kroki[0], io, { n: 0 });
    expect(stan.widoczne).toContain("sanie-wysoko");
    expect(stan.widoczne).not.toContain("sanie");
    expect(stan.efekt?.nazwa).toBe(efekt);
    expect(stan.efekt?.dokad).toBe("sanie-wysoko");
  });
});
