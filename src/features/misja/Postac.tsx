"use client";
import { useCallback, useEffect, useState } from "react";
import type { Postac as TPostac, Poza } from "@/contexts/bc_missions/schemas";
import { Obraz } from "./Obraz";
import { PostacWideo } from "./PostacWideo";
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
}

export function Postac({ postac, poza, mowi, ruchy, x, wys }: Props) {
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
  // Przy zmianie pozy poprzednie wideo zostaje pod spodem, aż nowe narysuje pierwszą klatkę (bez mrugnięcia i znikania postaci).
  const [warstwy, setWarstwy] = useState<{ akt?: string; popr?: string }>({ akt: plikWidea });
  if (warstwy.akt !== plikWidea) setWarstwy({ akt: plikWidea, popr: warstwy.akt });
  const zdejmijPoprzednie = useCallback(() => setWarstwy((w) => (w.popr ? { ...w, popr: undefined } : w)), []);
  const naBladWidea = useCallback(() => setBladWidea(true), []);
  const widoczna: Poza = gadaPoIdle ? (alt ? "idle" : "talk") : poza;
  const klasa = widoczna === "idle" || widoczna === "talk" ? "anim-oddech" : poza === "happy" ? "anim-happy" : poza === "oops" ? "anim-oops" : "";
  return (
    <div className="postac anim-wejscie" style={{ left: x + "%", height: wys + "%", zIndex: 85 }} data-testid={"postac-" + postac}>
      {plikWidea ? (
        <>
          {warstwy.popr && warstwy.popr !== plikWidea && (
            <div style={{ position: "absolute", bottom: "-2%", left: "50%", transform: "translateX(-50%)", height: SKALA_WIDEA * 100 + "%" }}>
              <PostacWideo key={warstwy.popr} zrodlo={`/postacie/${postac}/${warstwy.popr}`} naBlad={naBladWidea} />
            </div>
          )}
          <div style={{ position: "absolute", bottom: "-2%", left: "50%", transform: "translateX(-50%)", height: SKALA_WIDEA * 100 + "%" }}>
            <PostacWideo key={plikWidea} zrodlo={`/postacie/${postac}/${plikWidea}`} naBlad={naBladWidea} naGotowe={zdejmijPoprzednie} />
          </div>
        </>
      ) : (
        <div key={poza === "happy" || poza === "oops" ? poza : "stala"} className={klasa} style={{ height: "100%" }}>
          <Obraz src={`/postacie/${postac}/${widoczna}.png`} zapasowy={`/postacie/${postac}/idle.png`} alt={NAZWY[postac]} />
        </div>
      )}
    </div>
  );
}
