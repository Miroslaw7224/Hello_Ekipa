import { describe, expect, it } from "vitest";
import dzwonekJson from "@/content/missions/bajka-dzwonek-na-dobranoc.json";
import { misjaSchema, tekstMowy, type Krok } from "@/contexts/bc_missions/schemas";
import { sprawdzMisje } from "@/contexts/bc_missions/services";
import { stanOdKroku, stanPoczatkowy, wykonajKrok, type Io, type Stan } from "@/src/features/misja/runner";

const m = misjaSchema.parse(dzwonekJson);
const scena = m.kroki[0].scena;
const kaczka = "kaczka-zagroda";
const naMiejscu = "kaczka-zagroda-miejsce";
const znajdz = (z: Partial<Extract<Krok, { typ: "znajdz_i_powiedz" }>> = {}): Krok => ({
  typ: "znajdz_i_powiedz", scena, postac: "pip", polecenie: [{ jez: "pl", tekst: "Kto to?" }], cel: kaczka, pochwala: [{ jez: "en", tekst: "duck!" }], ustaw: { pokaz: [kaczka], ukryj: [], swieci: [] }, ...z,
}) as Krok;

/** Zapisuje kolejność: odgłos (start i koniec), mowa, okno słuchania. */
function swiat(dotyki: (string | null)[] = [kaczka]) {
  let stan: Stan = stanPoczatkowy(m);
  const log: string[] = [];
  const efekty: string[] = [];
  const io: Io = {
    mow: async (_, mowa) => void log.push("mowa " + tekstMowy(mowa) + (stan.poza.pip && stan.poza.pip !== "idle" ? " [" + stan.poza.pip + "]" : "")),
    stan: (z) => {
      const n = stan.efekt?.n;
      stan = { ...stan, ...(typeof z === "function" ? z(stan) : z) };
      if (stan.efekt && stan.efekt.n !== n) efekty.push(stan.efekt.nazwa + " " + stan.efekt.cel + ">" + stan.efekt.dokad);
    },
    czekajNaDotyk: async () => dotyki.shift() ?? null,
    sluchaj: async () => (log.push("okno"), { uslyszano: true, sila: 1 }),
    mikrofon: () => true,
    pauza: async () => undefined,
    przerwano: () => false,
    odglos: async (n) => {
      log.push("start " + n);
      await new Promise((r) => setTimeout(r, 5));
      log.push("koniec " + n);
    },
  };
  return { io, log, efekty, stan: () => stan };
}
const zagraj = async (k: Krok, dotyki?: (string | null)[]) => {
  const s = swiat(dotyki);
  await wykonajKrok(m, k, s.io, { n: 0 });
  return s;
};

describe("odgłosy", () => {
  it("odgłos zagadki gra przed poleceniem i wraca przy każdej powtórce", async () => {
    const { log } = await zagraj(znajdz({ odglos: "krowa" }), [null, kaczka]);
    expect(log.slice(0, 6)).toEqual(["start krowa", "koniec krowa", "mowa Kto to?", "start krowa", "koniec krowa", "mowa Kto to?"]);
  });

  it("dotknięte zwierzę odzywa się do końca, zanim postać je pochwali i zacznie słuchać", async () => {
    const { log } = await zagraj(znajdz());
    expect(log.slice(0, 5)).toEqual(["mowa Kto to?", "start kaczka", "koniec kaczka", "mowa duck! [happy]", "okno"]);
  });

  it("zły dotyk: odzywa się to zwierzę, które dziecko dotknęło", async () => {
    const { log } = await zagraj(znajdz(), ["krowa-zagroda", kaczka]);
    expect(log.slice(1, 4)).toEqual(["start krowa", "koniec krowa", "mowa Kto to?"]);
  });

  it("kilka odgłosów gra po kolei przed kwestią", async () => {
    const { log } = await zagraj({ typ: "kwestia", scena, postac: "pip", mowa: [{ jez: "pl", tekst: "Cisza!" }], poza: "surprised", odglos: ["ges", "kura"] } as Krok);
    expect(log).toEqual(["start ges", "koniec ges", "start kura", "koniec kura", "mowa Cisza! [surprised]"]);
  });
});

describe("ruchy na scenie", () => {
  it("rzecz rusza się sama i zostaje w nowym miejscu, także po skoku do dalszego kroku", async () => {
    const k = { typ: "kwestia", scena, postac: "pip", mowa: [{ jez: "pl", tekst: "Hop!" }], poza: "talk", ustaw: { pokaz: [kaczka], ukryj: [], swieci: [] }, ruch: { nazwa: "skacze", cel: kaczka, dokad: naMiejscu } } as Krok;
    const s = await zagraj(k);
    expect(s.efekty).toEqual(["skacze " + kaczka + ">" + naMiejscu]);
    for (const widoczne of [s.stan().widoczne, stanOdKroku({ ...m, kroki: [k, k] }, 1).widoczne]) {
      expect(widoczne).toContain(naMiejscu);
      expect(widoczne).not.toContain(kaczka);
    }
  });

  it("kilka rzeczy rusza się razem (koń ciągnie wóz) i wszystkie zostają w nowych miejscach", async () => {
    const [drugi, drugiNaMiejscu] = Object.keys(m.przedmioty).filter((id) => id !== kaczka && id !== naMiejscu);
    const k = { typ: "kwestia", scena, postac: "pip", mowa: [{ jez: "pl", tekst: "Hop!" }], poza: "talk", ustaw: { pokaz: [kaczka, drugi], ukryj: [drugiNaMiejscu], swieci: [] }, ruch: { nazwa: "przenosi", cel: kaczka, dokad: naMiejscu, razem: [{ cel: drugi, dokad: drugiNaMiejscu }] } } as Krok;
    const s = await zagraj(k);
    for (const widoczne of [s.stan().widoczne, stanOdKroku({ ...m, kroki: [k, k] }, 1).widoczne]) {
      expect(widoczne).toEqual(expect.arrayContaining([naMiejscu, drugiNaMiejscu]));
      expect(widoczne).not.toContain(kaczka);
      expect(widoczne).not.toContain(drugi);
    }
    const zle = { ...m, kroki: [{ ...m.kroki[0], ruch: { nazwa: "przenosi", cel: kaczka, dokad: naMiejscu, razem: [{ cel: "nie-ma", dokad: naMiejscu }] } } as Krok, ...m.kroki.slice(1)] };
    expect(sprawdzMisje(zle).join()).toContain("nie-ma");
  });

  it("po dotyku pudełka rzeczy ze środka trafiają na swoje miejsca, a zostaje puste pudełko", async () => {
    const [puste, pilka, uPsa] = Object.keys(m.przedmioty).filter((id) => id !== kaczka);
    const k = znajdz({ efektOdDotyku: "leci", rozdaje: { zostaje: puste, rzeczy: [{ cel: pilka, dokad: uPsa }] } });
    const start = { ...m, przedmioty: Object.fromEntries(Object.entries(m.przedmioty).map(([id, p]) => [id, { ...p, poczatkowo: false }])) };
    const s = swiat();
    s.io.stan({ widoczne: [] });
    await wykonajKrok(m, k, s.io, { n: 0 });
    expect(s.efekty[0]).toContain("leci");
    for (const widoczne of [s.stan().widoczne, stanOdKroku({ ...start, kroki: [k, k] }, 1).widoczne]) {
      expect(widoczne).toEqual(expect.arrayContaining([puste, uPsa]));
      expect(widoczne).not.toContain(kaczka);
      expect(widoczne).not.toContain(pilka);
    }
    const zle = { ...m, kroki: [{ ...k, rozdaje: { zostaje: "nie-ma", rzeczy: [] } } as Krok, ...m.kroki.slice(1)] };
    expect(sprawdzMisje(zle).join()).toContain("nie-ma");
  });

  it("po dotyku zwierzę może skakać albo lecieć na miejsce", async () => {
    for (const nazwa of ["skacze", "frunie"] as const) {
      const s = await zagraj(znajdz({ efektOdDotyku: nazwa, dokad: naMiejscu }));
      expect(s.efekty[0]).toBe(nazwa + " " + kaczka + ">" + naMiejscu);
      expect(s.stan().widoczne).toContain(naMiejscu);
    }
  });

  it("mina z kroku jest przy poleceniu", async () => {
    expect((await zagraj(znajdz({ poza: "surprised" }))).log[0]).toBe("mowa Kto to? [surprised]");
  });

  it("sprawdzanie bajki zgłasza ruch czegoś, czego nie ma albo nie widać", () => {
    const z = (cel: string) => sprawdzMisje({ ...m, kroki: [{ ...m.kroki[0], ruch: { nazwa: "skacze", cel, dokad: naMiejscu } } as Krok, ...m.kroki.slice(1)] });
    expect(z("nie-ma").join()).toContain("nie-ma");
    expect(z(kaczka).join()).toContain("którego nie widać");
  });
});
