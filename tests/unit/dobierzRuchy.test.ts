import { describe, expect, it } from "vitest";
import { bezHalucynacji, dobierzRuchy, klipDlaZdania, kluczNagrania, planDla } from "@/lib/ruchy/dobierzRuchy";

const s = (tekst: string, od: number, do_: number) => ({ s: tekst, od, do: do_ });

describe("klipDlaZdania", () => {
  it.each([
    ["Cześć!", "wave"],
    ["Brawo!", "happy"],
    ["To jest choinka.", "point"],
    ["Pokaż prezent!", "point"],
    ["Słyszę dzwoneczek!", "listen"],
    ["Coś się błyszczy!", "surprised"],
    ["Oto Twoja naklejka!", "celebrate"],
    ["Co to jest?", "think"],
    ["Raz, dwa, trzy, powiedz:", "talk"],
  ])("%s → %s", (zdanie, klip) => expect(klipDlaZdania(zdanie, "pl")).toBe(klip));
  it("angielskie słowo zawsze talk", () => expect(klipDlaZdania("Brawo!", "en")).toBe("talk"));
});

describe("dobierzRuchy", () => {
  it("zmienia klip dopiero na początku zdania", () => {
    const slowa = [s("Brawo!", 40, 800), s("To", 960, 1200), s("jest", 1200, 1500), s("choinka.", 1500, 2400)];
    expect(dobierzRuchy(slowa, "Brawo! To jest choinka.", "pl")).toEqual([
      { od: 0, klip: "happy" },
      { od: 960, klip: "point" },
    ]);
  });
  it("nie przełącza klipu na krótszy niż minimum", () => {
    const slowa = [s("Brawo!", 40, 300), s("To", 400, 600), s("jest", 600, 900), s("choinka.", 900, 1500)];
    expect(dobierzRuchy(slowa, "Brawo! To jest choinka.", "pl")).toEqual([{ od: 0, klip: "happy" }]);
  });
  it("jedno zdanie = jeden klip", () => {
    expect(dobierzRuchy([s("Pokaż", 0, 400), s("prezent!", 400, 1000)], "Pokaż prezent!", "pl")).toEqual([{ od: 0, klip: "point" }]);
  });
  it("angielski i brak słów dają talk", () => {
    expect(dobierzRuchy([s("gift", 0, 500)], "gift", "en")).toEqual([{ od: 0, klip: "talk" }]);
    expect(dobierzRuchy([], "Brawo!", "pl")).toEqual([{ od: 0, klip: "talk" }]);
  });
});

describe("długie odcinki", () => {
  it("talk dłuższy niż 3 s zmienia się przy przecinku na think i wraca", () => {
    const slowa = [s("Jutro", 0, 500), s("Wigilia,", 500, 1200), s("a", 1700, 1800), s("nasza", 1800, 2300), s("choinka", 2300, 3000), s("jest,", 3000, 3500), s("ciemna", 4000, 4500), s("dziś.", 4500, 5200)];
    const plan = dobierzRuchy(slowa, "Jutro Wigilia, a nasza choinka jest, ciemna dziś.", "pl");
    expect(plan.map((w) => w.klip)).toEqual(["talk", "think", "talk"]);
    for (let i = 1; i < plan.length; i++) expect(plan[i].od - plan[i - 1].od).toBeGreaterThanOrEqual(1500);
  });
  it("krótki talk zostaje bez zmian", () => {
    expect(dobierzRuchy([s("Jutro", 0, 500), s("Wigilia,", 500, 1200), s("jest", 1700, 2000)], "Jutro Wigilia, jest", "pl")).toEqual([{ od: 0, klip: "talk" }]);
  });
});

describe("bezHalucynacji", () => {
  it("odcina słowa po długiej ciszy", () => {
    expect(bezHalucynacji([s("star", 0, 600), s("Thank", 40000, 40500)])).toEqual([s("star", 0, 600)]);
  });
});

describe("planDla", () => {
  it("szuka po kluczu nagrania i zwraca null, gdy brak", () => {
    const klucz = kluczNagrania("pip", "pl", "Brawo!");
    expect(klucz).toBe("pip/pl-brawo");
    expect(planDla({ [klucz]: [{ od: 0, klip: "happy" }] }, "pip", "pl", "Brawo!")).toEqual([{ od: 0, klip: "happy" }]);
    expect(planDla({}, "pip", "pl", "Brawo!")).toBeNull();
  });
});
