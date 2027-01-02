"use client";
import type { Postac as TPostac, Poza } from "@/contexts/bc_missions/schemas";
import { PipKukielka } from "./PipKukielka";
import type { Stan } from "./runner";

/** Kadr kukiełki jest wyższy niż sama postać (uniesiona łyżka, margines): powiększamy do rozmiaru z pliku bajki. */
const SKALA = 1.14;

interface Props {
  postac: TPostac;
  poza: Poza;
  mowi: boolean;
  /** Harmonogram gestów dla bieżącego segmentu głosu (z content/ruchy.json). */
  ruchy: Stan["ruchy"];
  x: number;
  wys: number;
  /** Stopy nad dolną krawędzią sceny (%); domyślnie tyle, ile w klasie .postac. */
  dol?: number;
}

export function Postac({ postac, poza, mowi, ruchy, x, wys, dol }: Props) {
  return (
    <div className="postac anim-wejscie" style={{ left: x + "%", height: wys + "%", zIndex: 85, ...(dol === undefined ? {} : { bottom: dol + "%" }) }} data-testid={"postac-" + postac}>
      <div style={{ position: "absolute", bottom: "-2%", left: "50%", transform: "translateX(-50%)", height: SKALA * 100 + "%" }}>
        <PipKukielka postac={postac} poza={poza} mowi={mowi} ruchy={ruchy} />
      </div>
    </div>
  );
}
