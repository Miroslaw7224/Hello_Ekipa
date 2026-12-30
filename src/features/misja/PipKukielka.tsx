"use client";
import { useContext, useEffect, useRef, useState } from "react";
import { macierze, przenikanie, razy, rigSchema, rozwiazWarianty, type Macierz, type Rig } from "@/lib/kukielka/kinematyka";
import { Mikser } from "@/lib/kukielka/mikser";
import { dodaj } from "@/lib/kukielka/poza";
import { zWersja } from "@/lib/wersja";
import { Mruganie, oddech, RUCHY, tylkoNaChoinke, usta, wysuniecie, lapaWskazujaca, lapaWskazujacaKatowa, klatkaMachania, KLATKA_MACHANIA_MS, lapyRadosci, lapyRadosciKatowe, zKlipu, czyWskazuje, type CzasyUst, type NazwaRuchu } from "@/lib/kukielka/ruchy";
import type { Postac, Poza as PozaGry } from "@/contexts/bc_missions/schemas";
import type { Poza as PozaCzesci } from "@/lib/kukielka/poza";
import { DEV_DOSTEPNY, HISTORIA_KLATEK } from "./trybDev";
import type { Stan } from "./runner";
import { ZegarMowy } from "./zegarMowy";

type Zaladowana = { rig: Rig; obrazy: Record<string, HTMLImageElement>; czasy: CzasyUst };
/** Rig i obrazki ładowane raz na moduł: zmiana sceny odmontowuje postać, a ponowne wejście nie czeka i nie miga. */
const zaladowane: Partial<Record<Postac, Promise<Zaladowana>>> = {};
function zaladuj(postac: Postac): Promise<Zaladowana> {
  const KATALOG = `/postacie/${postac}-kukielka/`;
  zaladowane[postac] ??= (async () => {
    const rig = rigSchema.parse(await (await fetch(zWersja(KATALOG + "rig.json"))).json());
    const pliki = new Set(rig.czesci.flatMap((c) => [c.plik, ...Object.values(c.warianty ?? {})].filter((p): p is string => !!p)));
    const obrazy: Record<string, HTMLImageElement> = {};
    await Promise.all(
      [...pliki].map(async (p) => {
        const img = new Image();
        img.src = zWersja(KATALOG + p);
        await img.decode();
        obrazy[p] = img;
      }),
    );
    const czasy = (await (await fetch(zWersja(KATALOG + "usta.json"))).json()) as CzasyUst;
    return { rig, obrazy, czasy };
  })();
  return zaladowane[postac];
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
 * Postać jako kukiełka: części z rig.json rysowane na canvasie, z mikserem ruchów, oddechem, mruganiem
 * i ustami z nagrania (usta.json + zegar mowy). Gesty z planu ruchów też czyta z zegara mowy, więc pauza dźwięku zatrzymuje wszystko razem.
 */
export function PipKukielka({ postac, poza, mowi, ruchy }: { postac: Postac; poza: PozaGry; mowi: boolean; ruchy: Stan["ruchy"] }) {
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
    void zaladuj(postac).then(({ rig, obrazy, czasy }) => {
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
      const historia: PozaCzesci[] = []; // gotowe pozy ostatnich klatek (tylko lokalnie): w pauzie można po nich przewijać
      const rysuj = (pozaKlatki: PozaCzesci) => {
        const m = macierze(rig, pozaKlatki);
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, c.width, c.height);
        for (const cz of kolejnosc) {
          const mies = przenikanie(cz, pozaKlatki);
          if (mies && cz.warianty) {
            for (const d of mies) {
              const img = obrazy[cz.warianty[d.wariant]];
              if (!img) continue;
              ctx.globalAlpha = d.alfa;
              ctx.setTransform(...razy(baza, macierze(rig, { ...pozaKlatki, [cz.id]: { ...pozaKlatki[cz.id], wariant: d.wariant, kat: d.kat } })[cz.id]));
              ctx.drawImage(img, 0, 0);
            }
            ctx.globalAlpha = 1;
            continue;
          }
          const wariant = pozaKlatki[cz.id]?.wariant;
          const plik = cz.plik ?? (cz.warianty && (cz.warianty[wariant ?? ""] ?? Object.values(cz.warianty)[0]));
          const img = plik ? obrazy[plik] : undefined;
          if (!img) continue;
          ctx.setTransform(...razy(baza, m[cz.id]));
          if (cz.arkusz) {
            // jedna klatka arkusza („k<numer>”) w swojej ramce kadru warstw; bez numeru część jest pusta
            if (!wariant?.startsWith("k")) continue;
            const n = Number(wariant.slice(1));
            const a = cz.arkusz;
            const sw = Math.round(a.w * (a.skala ?? 1)); // komórka arkusza bywa zapisana w mniejszej skali (limit rozmiaru obrazu w Safari)
            const sh = Math.round(a.h * (a.skala ?? 1));
            ctx.drawImage(img, (n % a.kolumny) * sw, Math.floor(n / a.kolumny) * sh, sw, sh, a.x, a.y, a.w, a.h);
            continue;
          }
          ctx.drawImage(img, 0, 0);
        }
      };
      // Rig z zestawami rysunków co kilkanaście stopni (Mumbo): łapy wybierane po kącie, bez obrotu o 100°
      // gesty z arkusza klatek (Pip: ręka wyginana siatką z kośćmi w OpenToonz, bez cięcia); część nazywa się tak jak ruch, który ją włącza
      const czesciArkusza = rig.czesci.filter((c) => c.arkusz);
      const stanArkusza = czesciArkusza.map(() => ({ uniesienie: 0, petlaOd: null as number | null })); // postęp unoszenia w klatkach, czas dojścia na górę
      const maSpoczynekZArkusza = czesciArkusza.some((c) => c.arkusz!.spoczynek);
      const radoscZArkusza = czesciArkusza.some((c) => c.id === "radosc");
      const wskazanieZArkusza = czesciArkusza.some((c) => c.id === "wskazywanie"); // wskazująca ręka z tej samej bazy co machanie i radość
      const katowe = rig.czesci.some((c) => c.id === "lapaS"); // radość z rysunkami co kilkanaście stopni
      const wskazanieKatowe = !!rig.czesci.find((c) => c.id === "prawa")?.katWariantu; // wskazanie z rysunkami co kilkanaście stopni (Mumbo); Pip ma jeden rysunek wskazującej ręki
      const katWskazania = Math.min(0, ...Object.values(rig.czesci.find((c) => c.id === "prawa")?.katWariantu ?? {}));
      const katRadosci = Math.max(0, ...Object.values(rig.czesci.find((c) => c.id === "lapaS")?.katWariantu ?? {}));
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
        const dt = Math.max(0, Math.min(50, teraz - ostatni));
        ostatni = teraz;
        const el = document.documentElement;
        if (el.classList.contains("dev-pauza")) {
          // przewijanie pozy w pauzie: pokazujemy zapamiętaną klatkę sprzed N klatek, symulacja stoi
          const wstecz = Number(el.dataset.pozaWstecz ?? 0);
          if (wstecz > 0 && historia.length) {
            rysuj(historia[Math.max(0, historia.length - 1 - wstecz)]);
            return;
          }
          // przewinięcie kwestii: rysujemy jeszcze 0,6 s, żeby widać było nowe miejsce
          if (Date.now() - Number(el.dataset.przewin ?? 0) > 600) return;
        }
        t += dt;
        const p = props.current;
        const mowa = p.mowi ? p.zegar() : null;
        let nazwa: NazwaRuchu = ruchPozy(p.poza);
        let klip: string | undefined;
        if (p.mowi) {
          const plan = p.ruchy?.plan ?? [{ od: 0, klip: "talk" }];
          if (p.ruchy && p.ruchy.n !== planN) {
            planN = p.ruchy.n;
            mowaOd = t;
          }
          const ms = mowa ? mowa.ms : (p.ruchy?.startMs ?? 0) + (t - mowaOd);
          const aktywny = [...plan].reverse().find((w) => w.od <= ms) ?? plan[0];
          klip = aktywny.klip;
          if (nazwa === "stanie" || p.poza === "happy") nazwa = tylkoNaChoinke(zKlipu(aktywny.klip), mowa?.klucz);
        }
        if (nazwa !== biezacy) {
          biezacy = nazwa;
          c.dataset.ruch = nazwa; // widoczne w testach e2e: płótna nie da się odpytać o gest
          mikser.ustaw(RUCHY[nazwa], t);
        }
        const pozaRuchu = dodaj(mikser.poza(t), oddech(t));
        // oczy i usta to osobne łatki na tej samej głowie, więc mrugnięcie nie zamyka ust w pół słowa
        const wolna = pozaRuchu.prawa?.wariant === "zwykla"; // nie zajęta myśleniem ani radością
        wysunieta = wolna && !wskazanieZArkusza ? wysuniecie(wysunieta, czyWskazuje(biezacy, klip, mowa?.klucz), dt) : 0;
        const wskazujaca = wskazanieKatowe ? lapaWskazujacaKatowa(wysunieta, katWskazania) : lapaWskazujaca(wysunieta);
        if (wolna && wskazujaca) pozaRuchu.prawa = wskazujaca;
        // po wyborze rysunku z kąta: radość podmienia obie łapy
        uniesione = wolna ? wysuniecie(uniesione, biezacy === "radosc", dt) : 0;
        if (katowe && !radoscZArkusza) Object.assign(pozaRuchu, lapyRadosciKatowe(uniesione, t, katRadosci));
        // mrugnięcie i usta z nagrania mają pierwszeństwo przed miną z ruchu
        if (mrug.oczy(t) === "zamkniete") pozaRuchu.oczy = { wariant: "zamkniete" };
        if (mowa) pozaRuchu.usta = { wariant: usta(czasy, mowa) };
        const pozaKlatki = rozwiazWarianty(rig, pozaRuchu);
        const zastapioneRece = new Set<string>();
        czesciArkusza.forEach((cz, i) => {
          // unoszenie, pętla gestu i opuszczanie to klatki arkusza; ciało (oddech, głowa, ogon, mruganie) rusza się dalej jak zwykle
          const a = cz.arkusz!;
          if (a.spoczynek) return; // spoczynek rysujemy niżej dla każdej wolnej ręki
          const s = stanArkusza[i];
          const rece = a.ukryj ?? ["lapa"];
          const wybrany = cz.id === "wskazywanie" ? czyWskazuje(biezacy, klip, mowa?.klucz) : biezacy === cz.id;
          const zajete = maSpoczynekZArkusza && s.uniesienie === 0 && czesciArkusza.some((inna, j) =>
            i !== j && stanArkusza[j].uniesienie > 0 && (inna.arkusz!.ukryj ?? ["lapa"]).some((id) => rece.includes(id)),
          );
          const aktywny = wybrany && !zajete;

          s.uniesienie = Math.min(a.unoszenie, Math.max(0, s.uniesienie + (aktywny ? dt : -dt) / KLATKA_MACHANIA_MS));
          s.petlaOd = aktywny && s.uniesienie >= a.unoszenie ? (s.petlaOd ?? t) : null;

          const k = klatkaMachania(s.uniesienie, s.petlaOd === null ? null : t - s.petlaOd, a);
          pozaKlatki[cz.id] = { wariant: k === null ? "brak" : "k" + k };
          // rysunki, które arkusz zastępuje (np. zwykłe łapy), znikają, dopóki gest jest widoczny
          if (k === null) return;
          for (const id of rece) {
            zastapioneRece.add(id);
            pozaKlatki[id] = { ...pozaKlatki[id], wariant: "brak" };
          }
        });
        czesciArkusza.forEach((cz) => {
          // r00 to osobny rysunek rąk wzdłuż ciała, r01+ to stara siatka; spoczynek zostaje na ręce, której gest nie zajął.
          // prawa ręka ustępuje starym rysunkom wskazywania i myślenia (dopóki one nie mają własnej bazy)
          const a = cz.arkusz!;
          if (!a.spoczynek) return;
          const rece = a.ukryj ?? ["lapa"];
          const wolnaReka = rece.every((id) => !zastapioneRece.has(id));
          const pokaz = wolnaReka && (cz.id !== "spoczynek_p" || pozaKlatki.prawa?.wariant === "zwykla");
          pozaKlatki[cz.id] = { wariant: pokaz ? "k0" : "brak" };
          if (pokaz) for (const id of rece) pozaKlatki[id] = { ...pozaKlatki[id], wariant: "brak" };
        });
        if (!katowe && !radoscZArkusza) {
          const radosne = lapyRadosci(uniesione, t);
          if (radosne) Object.assign(pozaKlatki, radosne);
        }
        if (DEV_DOSTEPNY) {
          historia.push(pozaKlatki);
          if (historia.length > HISTORIA_KLATEK) historia.shift();
        }
        rysuj(pozaKlatki);
      };
      setGotowa(true);
      id = requestAnimationFrame(klatka);
    });
    return () => {
      stop = true;
      cancelAnimationFrame(id);
    };
  }, [postac]);

  return (
    <canvas
      ref={plotno}
      data-testid={"kukielka-" + postac}
      style={{ height: "100%", width: "auto", display: "block", opacity: gotowa ? 1 : 0, filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.4))" }}
    />
  );
}
