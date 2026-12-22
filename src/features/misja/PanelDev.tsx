"use client";
import { useEffect, useState } from "react";
import { tekstMowy, type Misja } from "@/contexts/bc_missions/schemas";
import { pierwszyKrokSceny } from "./runner";
import { HISTORIA_KLATEK } from "./trybDev";

function opis(m: Misja, i: number): string {
  const k = m.kroki[i];
  const tekst = tekstMowy(k.typ === "kwestia" ? k.mowa : k.polecenie);
  return `${i + 1}. ${k.typ === "kwestia" ? "💬" : "👆"} ${tekst.slice(0, 34)}`;
}

/** Panel deweloperski (tylko z ?dev=1): skok do kroku lub sceny i przełącznik „pomijaj odpowiedzi dziecka”. */
export function PanelDev({
  misja,
  krok,
  pomijaj,
  ustawPomijaj,
  skocz,
  przewin,
  pauza,
  ustawPauze,
  edycja,
  ustawEdycje,
  zmienione,
  zapisz,
  komunikat,
}: {
  misja: Misja;
  krok: number;
  pomijaj: boolean;
  ustawPomijaj: (v: boolean) => void;
  skocz: (i: number) => void;
  przewin: (sek: number) => void;
  pauza: boolean;
  ustawPauze: (v: boolean) => void;
  edycja: boolean;
  ustawEdycje: (v: boolean) => void;
  zmienione: number;
  zapisz: () => void;
  komunikat: string;
}) {
  const [otwarty, setOtwarty] = useState(true);
  const [skok, setSkok] = useState(1); // przewijanie kwestii: sekundy na jedno stuknięcie
  // Przewijanie pozy w pauzie: ile klatek wstecz od chwili zatrzymania (0 = bieżąca); kukiełka czyta to z atrybutu strony.
  const [wstecz, setWstecz] = useState(0);
  const idzDo = (n: number) => {
    const v = Math.max(0, Math.min(HISTORIA_KLATEK - 1, Math.round(n)));
    if (!pauza) ustawPauze(true); // przewijanie pozy zatrzymuje bajkę w tym miejscu
    document.documentElement.dataset.pozaWstecz = String(v);
    setWstecz(v);
  };
  const biezaca = pauza ? wstecz : 0; // po wznowieniu bajki (MisjaApp czyści atrybut) zaczynamy od żywej klatki
  useEffect(() => {
    const klawisz = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.shiftKey && e.key === "ArrowLeft") return idzDo(biezaca + skok * 60);
      if (e.shiftKey && e.key === "ArrowRight") return idzDo(biezaca - skok * 60);
      if (e.key === "," || e.key === "<") return idzDo(biezaca + 1);
      if (e.key === "." || e.key === ">") return idzDo(biezaca - 1);
      if (e.key === "ArrowLeft") przewin(-skok);
      if (e.key === "ArrowRight") przewin(skok);
    };
    window.addEventListener("keydown", klawisz);
    return () => window.removeEventListener("keydown", klawisz);
  });
  const ostatni = misja.kroki.length - 1;
  const przycisk = {
    fontSize: "2.2vmin",
    padding: "0.6vmin 1.4vmin",
    borderRadius: 8,
    background: "rgba(255,255,255,0.2)",
    color: "white",
    border: "1px solid rgba(255,255,255,0.4)",
  } as const;
  const sceny = Object.keys(misja.sceny);
  return (
    <div
      data-testid="panel-dev"
      style={{
        position: "fixed",
        ...(edycja ? { left: 8, top: 64 } : { right: 8, bottom: 8 }), // w trybie przesuwania panel odsłania prawą stronę sceny
        zIndex: 115,
        width: "34vmin",
        maxHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        padding: 8,
        borderRadius: 12,
        background: "rgba(0,0,0,0.6)",
        color: "white",
        fontSize: "2vmin",
      }}
    >
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <button
          data-testid="dev-zwin"
          style={przycisk}
          onPointerDown={() => setOtwarty((o) => !o)}
        >
          DEV {otwarty ? "–" : "+"}
        </button>
        {otwarty && (
          <>
            <button
              data-testid="dev-poprzedni"
              style={przycisk}
              onPointerDown={() => skocz(Math.max(0, krok - 1))}
            >
              ⏮
            </button>
            <button
              data-testid="dev-nastepny"
              style={przycisk}
              onPointerDown={() => skocz(Math.min(ostatni, krok + 1))}
            >
              ⏭
            </button>
            <button
              data-testid="dev-koniec"
              style={przycisk}
              onPointerDown={() => skocz(ostatni)}
            >
              ⏩
            </button>
          </>
        )}
      </div>
      {otwarty && (
        <>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }} title="Przewija bieżącą kwestię (strzałki ← →); działa też w pauzie">
            <button data-testid="dev-wstecz-sek" style={przycisk} onPointerDown={() => przewin(-skok)}>
              ⏪ {skok} s
            </button>
            <button data-testid="dev-naprzod-sek" style={przycisk} onPointerDown={() => przewin(skok)}>
              {skok} s ⏩
            </button>
            {[0.5, 1, 2].map((s) => (
              <button key={s} data-testid={"dev-skok-" + s} style={{ ...przycisk, background: s === skok ? "rgba(255,213,74,0.45)" : przycisk.background }} onPointerDown={() => setSkok(s)}>
                {s}
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }} title="Przewijanie pozy: zatrzymuje bajkę i cofa postać po zapamiętanych klatkach (ok. 15 s). Klawisze: , i . = klatka, Shift+← → = skok">
            <button data-testid="dev-poza-wstecz-s" style={przycisk} onPointerDown={() => idzDo(biezaca + skok * 60)}>
              ◀◀ {skok} s
            </button>
            <button data-testid="dev-poza-wstecz" style={przycisk} onPointerDown={() => idzDo(biezaca + 1)}>
              ◀ kl.
            </button>
            <button data-testid="dev-poza-naprzod" style={przycisk} onPointerDown={() => idzDo(biezaca - 1)}>
              kl. ▶
            </button>
            <button data-testid="dev-poza-naprzod-s" style={przycisk} onPointerDown={() => idzDo(biezaca - skok * 60)}>
              {skok} s ▶▶
            </button>
            <input
              data-testid="dev-poza-suwak"
              type="range"
              min={0}
              max={HISTORIA_KLATEK - 1}
              value={HISTORIA_KLATEK - 1 - biezaca}
              onChange={(e) => idzDo(HISTORIA_KLATEK - 1 - Number(e.target.value))}
              style={{ flex: 1, minWidth: "12vmin" }}
            />
            <span style={{ fontSize: "1.8vmin" }}>{pauza ? `−${biezaca} kl. (≈${(biezaca / 60).toFixed(2)} s)` : "poza: żywa"}</span>
          </div>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input
              data-testid="dev-pomijaj"
              type="checkbox"
              checked={pomijaj}
              onChange={(e) => ustawPomijaj(e.target.checked)}
            />
            pomijaj odpowiedzi dziecka
          </label>
          <label style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input data-testid="dev-edycja" type="checkbox" checked={edycja} onChange={(e) => ustawEdycje(e.target.checked)} />
            przesuwaj i skaluj przedmioty (zielona kropka = rozmiar)
          </label>
          {edycja && (
            <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
              <button data-testid="dev-zapisz" style={przycisk} disabled={zmienione === 0} onPointerDown={zapisz}>
                💾 Zapisz ({zmienione})
              </button>
              <span style={{ fontSize: "1.8vmin" }}>{komunikat}</span>
            </div>
          )}
          {!edycja && <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {sceny.map((s) => (
              <button
                key={s}
                data-testid={"dev-scena-" + s}
                style={przycisk}
                onPointerDown={() => skocz(pierwszyKrokSceny(misja, s))}
              >
                {s}
              </button>
            ))}
          </div>}
          {!edycja && <div
            style={{
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 2,
            }}
          >
            {misja.kroki.map((_, i) => (
              <button
                key={i}
                data-testid={"dev-krok-" + i}
                onPointerDown={() => skocz(i)}
                style={{
                  textAlign: "left",
                  background:
                    i === krok ? "rgba(255,213,74,0.45)" : "transparent",
                  color: "white",
                  border: "none",
                  padding: "0.4vmin 0.8vmin",
                  borderRadius: 6,
                  fontSize: "1.9vmin",
                }}
              >
                {opis(misja, i)}
              </button>
            ))}
          </div>}
        </>
      )}
    </div>
  );
}
