import { readdirSync, readFileSync } from "node:fs";
import { Mikser } from "@/lib/kukielka/mikser";
import { describe, expect, it } from "vitest";
import { Mruganie, oddech, RUCHY, tylkoNaChoinke, usta, wysuniecie, lapaWskazujaca, lapyRadosci, lapaWskazujacaKatowa, lapyRadosciKatowe, zKlipu, czyWskazuje, klatkaMachania, KLATKA_MACHANIA_MS } from "@/lib/kukielka/ruchy";

describe("kukiełka: ruchy", () => {
  it("oddech jest okresowy (3,5 s) i skończony po bardzo długim czasie", () => {
    expect(oddech(1000)).toEqual(oddech(1000 + 3500));
    const p = oddech(1e9);
    expect(Number.isFinite(p.tulow?.sy ?? NaN)).toBe(true);
    expect(Number.isFinite(p.glowa?.y ?? NaN)).toBe(true);
  });
  it("mruganie: 8–31 razy na minutę, każde 150 ms", () => {
    let s = 3;
    const m = new Mruganie(() => ((s = (s * 16807) % 2147483647) - 1) / 2147483646);
    let ile = 0, dl = 0, poprz = "otwarte";
    const dlugosci: number[] = [];
    for (let t = 0; t < 60000; t += 10) {
      const o = m.oczy(t);
      if (o === "zamkniete") dl += 10;
      if (o === "zamkniete" && poprz === "otwarte") ile++;
      if (o === "otwarte" && poprz === "zamkniete") { dlugosci.push(dl); dl = 0; }
      poprz = o;
    }
    expect(ile).toBeGreaterThanOrEqual(8);
    expect(ile).toBeLessThanOrEqual(31);
    for (const d of dlugosci) expect(d).toBe(150);
  });
  it("usta: kształt z czasów nagrania, bez mowy albo bez danych zamknięte", () => {
    const czasy = { "/a.mp3": [[0, "X"], [100, "C"], [300, "E"]] as [number, string][] };
    expect(usta(czasy, { klucz: "/a.mp3", ms: 99 })).toBe("X");
    expect(usta(czasy, { klucz: "/a.mp3", ms: 100 })).toBe("C");
    expect(usta(czasy, { klucz: "/a.mp3", ms: 5000 })).toBe("E");
    expect(usta(czasy, { klucz: "/inne.mp3", ms: 100 })).toBe("X");
    expect(usta(czasy, null)).toBe("X");
  });
  it.each(["pip", "mumbo"])("usta: każde nagranie (%s) ma czasy (po zmianie mp3 uruchom scripts/see-through/nagraj.py)", (postac) => {
    const czasy = JSON.parse(readFileSync(`public/postacie/${postac}-kukielka/usta.json`, "utf8"));
    for (const p of readdirSync(`public/glosy/${postac}`).filter((p) => p.endsWith(".mp3")))
      expect(czasy[`/glosy/${postac}/${p}`], p).toBeDefined();
  });
  it("Mumbo pokazuje wiewiórkę także przy zdziwionej pozie kroku, w chwili z planu nagrania", () => {
    const klucz = "/glosy/mumbo/pl-och-psotna-wiewiorka-bawila-sie-naszymi-bombkami-i-porozrzuc.mp3";
    const plan: { od: number; klip: string }[] = JSON.parse(readFileSync("content/ruchy.json", "utf8"))["mumbo/pl-och-psotna-wiewiorka-bawila-sie-naszymi-bombkami-i-porozrzuc"];
    const wChwili = (ms: number) => czyWskazuje("zdziwienie", [...plan].reverse().find((w) => w.od <= ms)!.klip, klucz);
    expect(wChwili(500)).toBe(false);
    expect(wChwili(2000)).toBe(true);
    expect(wChwili(3500)).toBe(false);
  });
  it("Mumbo wskazuje tylko wiewiórkę", () => {
    expect(tylkoNaChoinke("wskazanie", "/glosy/mumbo/pl-och-psotna-wiewiorka-bawila-sie-naszymi-bombkami-i-porozrzuc.mp3")).toBe("wskazanie");
    expect(tylkoNaChoinke("wskazanie", "/glosy/mumbo/pl-pokaz-zielona-bombke.mp3")).toBe("mowienie");
  });
  it("Pip wskazuje tylko przy kwestiach o choince, przy reszcie mówi bez gestu", () => {
    expect(tylkoNaChoinke("wskazanie", "/glosy/pip/pl-pokaz-gdzie-jest-choinka.mp3")).toBe("wskazanie");
    expect(tylkoNaChoinke("wskazanie", "/glosy/pip/pl-pokaz-prezent.mp3")).toBe("mowienie");
    expect(tylkoNaChoinke("wskazanie", undefined)).toBe("mowienie");
    expect(tylkoNaChoinke("myslenie", "/glosy/pip/pl-pokaz-prezent.mp3")).toBe("myslenie");
  });
  it("przy każdej zmianie ruchu Pip ma najwyżej jedną prawą łapę", () => {
    const nazwy = Object.keys(RUCHY) as (keyof typeof RUCHY)[];
    for (const a of nazwy)
      for (const b of nazwy) {
        const m = new Mikser(RUCHY[a], 0);
        m.poza(1000);
        m.ustaw(RUCHY[b], 1000);
        for (let t = 1000; t < 2000; t += 16) {
          const p = m.poza(t);
          const prawa = p.prawa?.wariant ?? "zwykla";
          const przod = p.przod?.wariant ?? "brak";
          expect((prawa === "brak") === (przod === "mysli"), `${a} → ${b}, ${t} ms: ${prawa} + ${przod}`).toBe(true);
        }
      }
  });
  it("łapa wskazująca wysuwa się i chowa płynnie, około 0,25 s", () => {
    let u = 0;
    const katy: number[] = [];
    for (let i = 0; i < 20; i++) {
      u = wysuniecie(u, true, 16);
      katy.push(lapaWskazujaca(u)!.kat!);
    }
    expect(katy[0]).toBeGreaterThan(70);
    expect(katy.at(-1)).toBe(0);
    for (let i = 1; i < katy.length; i++) expect(Math.abs(katy[i] - katy[i - 1])).toBeLessThan(12);
    for (let i = 0; i < 20; i++) u = wysuniecie(u, false, 16);
    expect(u).toBe(0);
    expect(lapaWskazujaca(u)).toBeNull();
  });
  it("radość: obie łapy idą w górę od dołu, lustrzanie i bez skoków", () => {
    expect(lapyRadosci(0, 0)).toBeNull();
    let poprz = lapyRadosci(0.01, 0)!;
    expect(poprz.prawa.kat).toBeGreaterThan(90);
    for (let i = 1; i <= 20; i++) {
      const p = lapyRadosci(i / 20, 0)!;
      expect(p.lapa.kat).toBeCloseTo(-p.prawa.kat!);
      expect(Math.abs(p.prawa.kat! - poprz.prawa.kat!)).toBeLessThan(12);
      poprz = p;
    }
    expect(poprz.prawa.kat).toBeCloseTo(0);
  });
  it("mapowanie klipów na ruchy", () => {
    expect(zKlipu("wave")).toBe("machanie");
    expect(zKlipu("talk")).toBe("mowienie");
    expect(zKlipu("idle2")).toBe("stanie");
    expect(zKlipu("point")).toBe("wskazanie");
    expect(zKlipu("think")).toBe("myslenie");
    expect(zKlipu("celebrate")).toBe("radosc");
    expect(zKlipu("happy")).toBe("zadowolenie");
    expect(zKlipu("surprised")).toBe("zdziwienie");
  });
});

describe("kukiełka: łapy z rysunkami co kilkanaście stopni", () => {
  it("wskazanie idzie od 0 do kąta wskazania, płynnie", () => {
    expect(lapaWskazujacaKatowa(0, -70)).toBeNull();
    let poprz = 0;
    for (let u = 0.05; u <= 1; u += 0.05) {
      const k = lapaWskazujacaKatowa(u, -70)!.kat!;
      expect(k).toBeLessThanOrEqual(poprz);
      expect(Math.abs(k - poprz)).toBeLessThan(15);
      poprz = k;
    }
    expect(lapaWskazujacaKatowa(1, -70)!.kat).toBeCloseTo(-70);
  });
  it("radość: zwykłe łapy znikają, zestaw S unosi się lustrzanie do elewacji", () => {
    expect(lapyRadosciKatowe(0, 0, 100)).toBeNull();
    const p = lapyRadosciKatowe(1, 0, 100)!;
    expect(p.lapa).toEqual({ wariant: "brak" });
    expect(p.prawa).toEqual({ wariant: "brak" });
    expect(p.lapaS.kat).toBeCloseTo(100);
    expect(p.prawaS.kat).toBeCloseTo(-100);
  });
});

describe("klatkaMachania", () => {
  const n = { unoszenie: 14, petla: 12 };
  it("bez uniesienia: zwykła łapa", () => {
    expect(klatkaMachania(0, null, n)).toBeNull();
  });
  it("unoszenie: kolejne klatki od pierwszej do ostatniej", () => {
    expect(klatkaMachania(0.2, null, n)).toBe(0);
    expect(klatkaMachania(7, null, n)).toBe(6);
    expect(klatkaMachania(14, null, n)).toBe(13);
  });
  it("na górze: pętla machania po klatkach unoszenia, w kółko", () => {
    expect(klatkaMachania(14, 0, n)).toBe(14);
    expect(klatkaMachania(14, 11 * KLATKA_MACHANIA_MS + 1, n)).toBe(25);
    expect(klatkaMachania(14, 12 * KLATKA_MACHANIA_MS + 1, n)).toBe(14);
  });
});
