"use client";
import { useState } from "react";
import { tekstMowy, type Misja } from "@/contexts/bc_missions/schemas";
import { pierwszyKrokSceny } from "./runner";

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
  edycja: boolean;
  ustawEdycje: (v: boolean) => void;
  zmienione: number;
  zapisz: () => void;
  komunikat: string;
}) {
  const [otwarty, setOtwarty] = useState(true);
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
