"use client";
import { useEffect, useState } from "react";
import type { Postac, Poza } from "@/contexts/bc_missions/schemas";
import { PipKukielka } from "./PipKukielka";
import { HISTORIA_KLATEK } from "./trybDev";
import type { Klip } from "@/lib/ruchy/dobierzRuchy";
import { ZegarMowy } from "./zegarMowy";

/** Pauza strony i numer klatki do narysowania (null = żywo); kukiełka czyta to z <html> (jak tryb DEV). */
function ustawStrone(wstecz: number | null): void {
  const el = document.documentElement;
  if (wstecz === null) {
    el.classList.remove("dev-pauza");
    delete el.dataset.pozaWstecz;
  } else {
    el.classList.add("dev-pauza");
    el.dataset.pozaWstecz = String(wstecz);
  }
}

type Gest = { poza: Poza; mowi: boolean; klip?: Klip };
/** Gesty do oglądania: poza kroku albo klip z planu ruchów (zob. zKlipu w lib/kukielka/ruchy.ts). */
export const GESTY: Record<string, Gest & { opis: string }> = {
  stanie: { opis: "stoi", poza: "idle", mowi: false },
  mowi: { opis: "mówi", poza: "idle", mowi: true, klip: "talk" },
  macha: { opis: "macha", poza: "wave", mowi: false },
  zadowolenie: { opis: "zadowolenie", poza: "happy", mowi: false },
  radosc: { opis: "radość", poza: "celebrate", mowi: false },
  zdziwienie: { opis: "zdziwienie", poza: "surprised", mowi: false },
  mysli: { opis: "myśli", poza: "idle", mowi: true, klip: "think" },
  wskazuje: { opis: "wskazuje", poza: "idle", mowi: true, klip: "point" },
};
/** Fałszywy klucz nagrania: wskazanie jest dozwolone tylko przy kwestii o choince (Pip) albo wiewiórce (Mumbo). */
const KLUCZ: Record<Postac, string> = { pip: "/glosy/pip/choinka", mumbo: "/glosy/mumbo/psotna-wiewiorka" };

const przycisk = { padding: "6px 12px", borderRadius: 6, border: "1px solid #555", background: "#2a2a33", color: "white", cursor: "pointer", fontSize: 14 } as const;

/** Jedna postać w jednym geście na tle ekranu głównego; pauza i przewijanie klatek jak w trybie DEV bajki. */
export function PodgladPoz({ postacStart, gestStart }: { postacStart: Postac; gestStart: string }) {
  const [postac, setPostac] = useState<Postac>(postacStart);
  const [gest, setGest] = useState(gestStart in GESTY ? gestStart : "stanie");
  const [uruchomienie, setUruchomienie] = useState(0); // zmiana startuje gest od nowa (nowy mikser i pusta historia klatek)
  const [pauza, setPauza] = useState(false);
  const [wstecz, setWstecz] = useState(0);
  const g = GESTY[gest];
  const [komentarz, setKomentarz] = useState("");
  const [komunikat, setKomunikat] = useState("");

  const ustawWstecz = (n: number) => {
    const v = Math.max(0, Math.min(HISTORIA_KLATEK - 1, Math.round(n)));
    ustawStrone(v);
    setPauza(true);
    setWstecz(v);
  };
  const wznow = () => {
    ustawStrone(null);
    setPauza(false);
    setWstecz(0);
  };
  const od = (nowyGest: string, nowaPostac: Postac = postac) => {
    wznow();
    setGest(nowyGest);
    setPostac(nowaPostac);
    setUruchomienie((n) => n + 1);
  };
  /** Uwaga do Claude Code: kadr kukiełki i stan podglądu idą do /api/uwagi (plik w repo gry, katalog uwagi/). */
  const wyslij = async () => {
    setKomunikat("wysyłam…");
    const plotno = document.querySelector<HTMLCanvasElement>(`[data-testid="kukielka-${postac}"]`);
    const odp = await fetch("/api/uwagi", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        komentarz: komentarz.trim(),
        obraz: plotno?.toDataURL("image/png"),
        kontekst: { zrodlo: "podglad-poz", postac, gest, klatkiWstecz: wstecz, sekundyWstecz: Number((wstecz / 60).toFixed(3)), czas: new Date().toISOString() },
      }),
    }).catch(() => null);
    if (odp?.ok) {
      setKomentarz("");
      setKomunikat("wysłano: napisz do Claude w terminalu, że jest nowa uwaga");
    } else setKomunikat("błąd zapisu (" + (odp?.status ?? "sieć") + ")");
  };
  // Klawisze: spacja pauza, "," klatka starsza, "." klatka nowsza.
  useEffect(() => {
    const klawisz = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      if (e.key === " ") {
        e.preventDefault();
        if (pauza) wznow();
        else ustawWstecz(0);
      }
      if (e.key === ",") ustawWstecz(wstecz + 1);
      if (e.key === ".") ustawWstecz(wstecz - 1);
    };
    window.addEventListener("keydown", klawisz);
    return () => window.removeEventListener("keydown", klawisz);
  });
  useEffect(() => wznow, []);

  const ruchy = g.mowi ? { n: uruchomienie, plan: [{ od: 0, klip: g.klip ?? "talk" }], startMs: 0 } : null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "#1b1b22 url(/tla/glowna.jpg) center/cover", color: "white", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, display: "flex", flexWrap: "wrap", gap: 6, padding: 8, background: "rgba(0,0,0,0.65)", zIndex: 5 }}>
        {(["pip", "mumbo"] as const).map((p) => (
          <button key={p} style={{ ...przycisk, background: p === postac ? "#6b5bd6" : przycisk.background }} onClick={() => od(gest, p)}>
            {p === "pip" ? "Pip" : "Mumbo"}
          </button>
        ))}
        <span style={{ width: 12 }} />
        {Object.entries(GESTY).map(([k, v]) => (
          <button key={k} style={{ ...przycisk, background: k === gest ? "#6b5bd6" : przycisk.background }} onClick={() => od(k)}>
            {v.opis}
          </button>
        ))}
      </div>
      <div style={{ position: "absolute", top: 56, bottom: 64, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <ZegarMowy.Provider value={g.mowi ? () => ({ klucz: KLUCZ[postac], ms: 0 }) : () => null}>
          <div style={{ height: "100%", aspectRatio: "1" }}>
            <PipKukielka key={postac + gest + uruchomienie} postac={postac} poza={g.poza} mowi={g.mowi} ruchy={ruchy} />
          </div>
        </ZegarMowy.Provider>
      </div>
      {pauza ? (
        <div style={{ position: "absolute", right: 8, bottom: 64, width: "min(420px, 50vw)", display: "flex", flexDirection: "column", gap: 6, padding: 10, borderRadius: 10, background: "rgba(20,20,26,0.92)", zIndex: 6 }}>
          <div style={{ fontSize: 13 }}>Uwaga do Claude w tym momencie (−{wstecz} kl.)</div>
          <textarea data-testid="uwaga-tekst" value={komentarz} onChange={(e) => setKomentarz(e.target.value)} rows={3} placeholder="Co tu widać źle?" style={{ resize: "vertical", padding: 6, borderRadius: 6, border: "1px solid #555", background: "#111", color: "white" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button data-testid="uwaga-wyslij" style={przycisk} disabled={!komentarz.trim()} onClick={() => void wyslij()}>Wyślij</button>
            <span style={{ fontSize: 12 }}>{komunikat}</span>
          </div>
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, display: "flex", alignItems: "center", gap: 6, padding: "8px 8px 8px 84px", background: "rgba(0,0,0,0.65)", zIndex: 5 }}>
        <button data-testid="pauza" style={{ ...przycisk, background: pauza ? "#3ddc84" : przycisk.background, color: pauza ? "black" : "white" }} onClick={() => (pauza ? wznow() : ustawWstecz(0))}>
          {pauza ? "▶ wznów" : "⏸ pauza"}
        </button>
        <button style={przycisk} onClick={() => ustawWstecz(wstecz + 1)} title=",">◀ kl.</button>
        <button style={przycisk} onClick={() => ustawWstecz(wstecz - 1)} title=".">kl. ▶</button>
        <input type="range" min={0} max={HISTORIA_KLATEK - 1} value={HISTORIA_KLATEK - 1 - wstecz} onChange={(e) => ustawWstecz(HISTORIA_KLATEK - 1 - Number(e.target.value))} style={{ flex: 1 }} disabled={!pauza} />
        <span style={{ minWidth: 150, fontSize: 14 }}>{pauza ? `−${wstecz} kl. (≈${(wstecz / 60).toFixed(2)} s)` : "na żywo"}</span>
        <button style={przycisk} onClick={() => od(gest)}>↻ od nowa</button>
      </div>
    </div>
  );
}
