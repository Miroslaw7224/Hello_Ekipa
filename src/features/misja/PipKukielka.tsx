"use client";
import { useContext, useEffect, useRef, useState } from "react";
import { macierze, razy, rigSchema, rozwiazWarianty, type Macierz, type Rig } from "@/lib/kukielka/kinematyka";
import { Mikser } from "@/lib/kukielka/mikser";
import { dodaj } from "@/lib/kukielka/poza";
import { Mruganie, oddech, RUCHY, tylkoNaChoinke, usta, wysuniecie, lapaWskazujaca, lapyRadosci, zKlipu, type CzasyUst, type NazwaRuchu } from "@/lib/kukielka/ruchy";
import type { Poza as PozaGry } from "@/contexts/bc_missions/schemas";
import type { Stan } from "./runner";
import { ZegarMowy } from "./zegarMowy";

const KATALOG = "/postacie/pip-kukielka/";

type Zaladowana = { rig: Rig; obrazy: Record<string, HTMLImageElement>; czasy: CzasyUst };
/** Rig i obrazki ładowane raz na moduł: zmiana sceny odmontowuje postać, a ponowne wejście nie czeka i nie miga. */
let zaladowana: Promise<Zaladowana> | null = null;
function zaladuj(): Promise<Zaladowana> {
  zaladowana ??= (async () => {
    const rig = rigSchema.parse(await (await fetch(KATALOG + "rig.json")).json());
    const pliki = new Set(rig.czesci.flatMap((c) => [c.plik, ...Object.values(c.warianty ?? {})].filter((p): p is string => !!p)));
    const obrazy: Record<string, HTMLImageElement> = {};
    await Promise.all(
      [...pliki].map(async (p) => {
        const img = new Image();
        img.src = KATALOG + p;
        await img.decode();
        obrazy[p] = img;
      }),
    );
    const czasy = (await (await fetch(KATALOG + "usta.json")).json()) as CzasyUst;
    return { rig, obrazy, czasy };
  })();
  return zaladowana;
}

/** Łapa ruchoma: obraca się w górę i po drodze przechodzi przez rysunki: opuszczona, w połowie, uniesiona (rig.json). */
/** Ruch dla pozy kroku: poza inna niż spokojna trwa także w czasie mówienia. */
function ruchPozy(poza: PozaGry): NazwaRuchu {
  if (poza === "wave") return "machanie";
  if (poza === "celebrate") return "radosc";
  if (poza === "happy") return "zadowolenie";
  return poza === "surprised" ? "zdziwienie" : "stanie";
}

/**
 * Pip jako kukiełka (próba, etap 1): części z rig.json rysowane na canvasie, z mikserem ruchów, oddechem, mruganiem
 * i ustami z nagrania (usta.json + zegar mowy). Gesty z planu ruchów też czyta z zegara mowy, więc pauza dźwięku zatrzymuje wszystko razem.
 */
export function PipKukielka({ poza, mowi, ruchy }: { poza: PozaGry; mowi: boolean; ruchy: Stan["ruchy"] }) {
  const plotno = useRef<HTMLCanvasElement>(null);
  const zegar = useContext(ZegarMowy);
  const props = useRef({ poza, mowi, ruchy, zegar });
  useEffect(() => {
    props.current = { poza, mowi, ruchy, zegar };
  });
  const [gotowa, setGotowa] = useState(false);

  useEffect(() => {
    let stop = false;
    let id = 0;
    void zaladuj().then(({ rig, obrazy, czasy }) => {
      const c = plotno.current;
      const ctx = c?.getContext("2d");
      if (stop || !c || !ctx) return;
      // canvas w podwójnej rozdzielczości: warstwy są ostre, a postać na ekranie jest duża
      const GESTOSC = 2;
      c.width = rig.rozmiar[0] * GESTOSC;
      c.height = rig.rozmiar[1] * GESTOSC;
      const k = rig.kadr ?? { skala: 1, dx: 0, dy: 0 };
      const baza: Macierz = [k.skala * GESTOSC, 0, 0, k.skala * GESTOSC, k.dx * GESTOSC, k.dy * GESTOSC];
      const kolejnosc = [...rig.czesci].sort((a, b) => a.kolejnosc - b.kolejnosc);
      const mikser = new Mikser(RUCHY.stanie, 0);
      const mrug = new Mruganie(Math.random);
      let t = 0;
      let ostatni = performance.now();
      let biezacy: NazwaRuchu = "stanie";
      let mowaOd = 0; // czas animacji startu bieżącego planu (gdy brak zegara mowy)
      let planN = -1;
      let wysunieta = 0; // łapa wskazująca, 0..1
      let uniesione = 0; // obie łapy w radości, 0..1
      const klatka = (teraz: number) => {
        if (stop) return;
        id = requestAnimationFrame(klatka);
        const dt = Math.min(50, teraz - ostatni);
        ostatni = teraz;
        if (document.documentElement.classList.contains("dev-pauza")) return;
        t += dt;
        const p = props.current;
        const mowa = p.mowi ? p.zegar() : null;
        let nazwa: NazwaRuchu = ruchPozy(p.poza);
        if (p.mowi) {
          const plan = p.ruchy?.plan ?? [{ od: 0, klip: "talk" }];
          if (p.ruchy && p.ruchy.n !== planN) {
            planN = p.ruchy.n;
            mowaOd = t;
          }
          const ms = mowa ? mowa.ms : (p.ruchy?.startMs ?? 0) + (t - mowaOd);
          const aktywny = [...plan].reverse().find((w) => w.od <= ms) ?? plan[0];
          if (nazwa === "stanie" || p.poza === "happy") nazwa = tylkoNaChoinke(zKlipu(aktywny.klip), mowa?.klucz);
        }
        if (nazwa !== biezacy) {
          biezacy = nazwa;
          mikser.ustaw(RUCHY[nazwa], t);
        }
        const pozaRuchu = dodaj(mikser.poza(t), oddech(t));
        // oczy i usta to osobne łatki na tej samej głowie, więc mrugnięcie nie zamyka ust w pół słowa
        const wolna = pozaRuchu.prawa?.wariant === "zwykla"; // nie zajęta myśleniem ani radością
        wysunieta = wolna ? wysuniecie(wysunieta, biezacy === "wskazanie", dt) : 0;
        const wskazujaca = lapaWskazujaca(wysunieta);
        if (wolna && wskazujaca) pozaRuchu.prawa = wskazujaca;
        // mrugnięcie i usta z nagrania mają pierwszeństwo przed miną z ruchu
        if (mrug.oczy(t) === "zamkniete") pozaRuchu.oczy = { wariant: "zamkniete" };
        if (mowa) pozaRuchu.usta = { wariant: usta(czasy, mowa) };
        const pozaKlatki = rozwiazWarianty(rig, pozaRuchu);
        // po wyborze rysunku z kąta: radość podmienia obie łapy
        uniesione = wolna ? wysuniecie(uniesione, biezacy === "radosc", dt) : 0;
        const radosne = lapyRadosci(uniesione, t);
        if (radosne) Object.assign(pozaKlatki, radosne);
        const m = macierze(rig, pozaKlatki);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, c.width, c.height);
        for (const cz of kolejnosc) {
          const wariant = pozaKlatki[cz.id]?.wariant;
          const plik = cz.plik ?? (cz.warianty && (cz.warianty[wariant ?? ""] ?? Object.values(cz.warianty)[0]));
          const img = plik ? obrazy[plik] : undefined;
          if (!img) continue;
          ctx.setTransform(...razy(baza, m[cz.id]));
          ctx.drawImage(img, 0, 0);
        }
      };
      setGotowa(true);
      id = requestAnimationFrame(klatka);
    });
    return () => {
      stop = true;
      cancelAnimationFrame(id);
    };
  }, []);

  return (
    <canvas
      ref={plotno}
      data-testid="kukielka-pip"
      style={{ height: "100%", width: "auto", display: "block", opacity: gotowa ? 1 : 0, filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.4))" }}
    />
  );
}
