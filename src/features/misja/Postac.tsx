"use client";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Postac as TPostac, Poza } from "@/contexts/bc_missions/schemas";
import { Obraz } from "./Obraz";
import { PostacWideo } from "./PostacWideo";
import { PipKukielka } from "./PipKukielka";
import { zWersja } from "@/lib/wersja";
import type { Stan } from "./runner";

/** Poza → plik wideo (bez rozszerzenia). Wszystkie pozy mają wideo, żeby postać nie przeskakiwała między filmem a obrazkiem; zwykły obrazek idle.png jest tylko zapasem, gdy wideo nie działa. */
const WIDEO: Record<TPostac, Record<Poza, string>> = {
  mumbo: { idle: "idle", talk: "talk", wave: "wave", happy: "happy", celebrate: "celebrate", oops: "oops", tasting: "eat", surprised: "surprised", scan: "listen", bored: "bored" },
  pip: { idle: "idle", talk: "talk", wave: "wave", happy: "happy", celebrate: "celebrate", oops: "oops", surprised: "surprised", scan: "listen", bored: "bored", tasting: "eat" },
};
/** Kadr wideo jest wyższy niż sama postać (uniesiona łyżka, margines): powiększamy, żeby postać miała ten sam rozmiar co obrazek. */
const SKALA_WIDEA = 1.14;

/** Drugie nagranie spokojnego stania: co kilka sekund postać na chwilę „robi coś innego” (mruga, rozgląda się), żeby jedna pętla się nie nudziła. */
const IDLE2_CO_MS = 4000;

const NAZWY: Record<TPostac, string> = { pip: "Pip", mumbo: "Mumbo" };

interface Props {
  postac: TPostac;
  poza: Poza;
  mowi: boolean;
  /** Harmonogram klipów dla bieżącego segmentu głosu (z content/ruchy.json); bez niego mówiąca postać gra „talk”. */
  ruchy: Stan["ruchy"];
  x: number;
  wys: number;
  /** Stopy nad dolną krawędzią sceny (%); domyślnie tyle, ile w klasie .postac. */
  dol?: number;
}

/** Pip i Mumbo to kukiełki; ?kukielka=0 w adresie wraca do starych klipów wideo (do porównania). */
const nicNieSubskrybuj = () => () => undefined;
function useKukielka(): boolean {
  const wAdresie = useSyncExternalStore(nicNieSubskrybuj, () => new URLSearchParams(location.search).get("kukielka") !== "0", () => true);
  return wAdresie;
}

export function Postac({ postac, poza, mowi, ruchy, x, wys, dol }: Props) {
  const kukielka = useKukielka();
  const [alt, setAlt] = useState(false);
  const [bladWidea, setBladWidea] = useState(false);
  const gadaPoIdle = mowi && poza === "idle";
  useEffect(() => {
    if (!gadaPoIdle || (WIDEO[postac] && !bladWidea)) return;
    const i = setInterval(() => setAlt((a) => !a), 380);
    return () => clearInterval(i);
  }, [gadaPoIdle, postac, bladWidea]);
  // Mówiąca postać gra wideo „talk”.
  const poza2: Poza = mowi && poza === "idle" ? "talk" : poza;
  const [idle2, setIdle2] = useState(false);
  useEffect(() => {
    if (poza2 !== "idle") return;
    const i = setInterval(() => setIdle2((v) => !v), IDLE2_CO_MS);
    return () => clearInterval(i);
  }, [poza2]);
  // Mówiąca postać (poza idle lub happy) gra klipy z harmonogramu dopasowanego do słów; reszta póz (wave, celebrate…) zostaje jak w kroku.
  const gada = mowi && (poza === "idle" || poza === "happy");
  const [klipPlanu, setKlipPlanu] = useState<string | null>(null);
  useEffect(() => {
    if (!gada || !ruchy) return;
    const plan = ruchy.plan ?? [{ od: 0, klip: "talk" }];
    const zegary = plan.map((w) => setTimeout(() => setKlipPlanu(w.klip), Math.max(0, w.od - ruchy.startMs)));
    return () => zegary.forEach(clearTimeout);
  }, [gada, ruchy]);
  useEffect(() => () => setKlipPlanu(null), [mowi]);
  const plikWidea = bladWidea ? undefined : poza2 === "idle" && idle2 ? "idle2" : gada ? (klipPlanu ?? "talk") : WIDEO[postac][poza2];
  // Przy zmianie pozy pod spodem zostaje ostatnie wideo, które NARYSOWAŁO klatkę (`gotowy`), aż nowe narysuje swoją pierwszą.
  // Nie poprzednie z kolei: przy szybkiej zmianie klipów poprzedni mógł jeszcze się ładować, a postać zniknęłaby choćby na ułamek sekundy.
  const [warstwy, setWarstwy] = useState<{ akt?: string; popr?: string; gotowy?: string }>({ akt: plikWidea });
  if (warstwy.akt !== plikWidea) setWarstwy({ akt: plikWidea, gotowy: warstwy.gotowy, popr: warstwy.gotowy });
  // Gotowość zgłasza sama warstwa (po nazwie): liczy się tylko ta, która jest teraz aktualna i naprawdę narysowała klatkę.
  const zdejmijPoprzednie = useCallback((zrodlo: string) => setWarstwy((w) => (w.akt && zrodlo.endsWith("/" + w.akt) && (w.popr || w.gotowy !== w.akt) ? { ...w, popr: undefined, gotowy: w.akt } : w)), []);
  // Pliki wideo tej postaci ładujemy z góry, żeby zmiana klipu nie czekała na sieć.
  useEffect(() => {
    if (kukielka) return;
    for (const k of new Set([...Object.values(WIDEO[postac]), "idle2", "think", "point", "listen"])) void fetch(zWersja(`/postacie/${postac}/${k}.mp4`)).catch(() => undefined);
  }, [postac, kukielka]);
  const naBladWidea = useCallback(() => setBladWidea(true), []);
  const widoczna: Poza = gadaPoIdle ? (alt ? "idle" : "talk") : poza;
  const klasa = widoczna === "idle" || widoczna === "talk" ? "anim-oddech" : poza === "happy" ? "anim-happy" : poza === "oops" ? "anim-oops" : "";
  return (
    <div className="postac anim-wejscie" style={{ left: x + "%", height: wys + "%", zIndex: 85, ...(dol === undefined ? {} : { bottom: dol + "%" }) }} data-testid={"postac-" + postac}>
      {kukielka ? (
        <div style={{ position: "absolute", bottom: "-2%", left: "50%", transform: "translateX(-50%)", height: SKALA_WIDEA * 100 + "%" }}>
          <PipKukielka postac={postac} poza={poza} mowi={mowi} ruchy={ruchy} />
        </div>
      ) : plikWidea ? (
        <>
          {/* Jedna lista warstw w stałej kolejności (po nazwie): klip, który był aktualny, a staje się „spodem”, zostaje tym samym elementem
              (bez ponownego ładowania), więc jego klatka nie znika ani na chwilę. Aktualny klip leży wyżej (z-index). */}
          {[...new Set([warstwy.popr, plikWidea].filter((n): n is string => !!n))].sort().map((nazwa) => (
            <div key={nazwa} style={{ position: "absolute", bottom: "-2%", left: "50%", transform: "translateX(-50%)", height: SKALA_WIDEA * 100 + "%", zIndex: nazwa === plikWidea ? 2 : 1 }}>
              <PostacWideo zrodlo={`/postacie/${postac}/${nazwa}`} naBlad={naBladWidea} naGotowe={zdejmijPoprzednie} />
            </div>
          ))}
        </>
      ) : (
        <div key={poza === "happy" || poza === "oops" ? poza : "stala"} className={klasa} style={{ height: "100%" }}>
          <Obraz src={`/postacie/${postac}/${widoczna}.png`} zapasowy={`/postacie/${postac}/idle.png`} alt={NAZWY[postac]} />
        </div>
      )}
    </div>
  );
}
