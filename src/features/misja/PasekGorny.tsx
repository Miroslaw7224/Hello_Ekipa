"use client";
import { useRef, useState } from "react";

export const PRZYTRZYMANIE_MENU_MS = 1000;

const KOLKO = { width: "6vmin", height: "6vmin", borderRadius: "50%", border: "0.5vmin solid #ffd54a", background: "#fff", color: "#e07a1f", fontSize: "3.6vmin", lineHeight: 1, padding: 0, overflow: "hidden", pointerEvents: "auto", boxShadow: "0 0.4vmin 1vmin rgba(0,0,0,0.3)" } as const;

/** Pasek u góry: ← wstecz (opcjonalnie), napis tematyki (opcjonalnie) i 🏠 „na ekran główny”. W grze 🏠 trzeba przytrzymać (dziecko nie wyjdzie przez pomyłkę), w wyborze bajek wystarczy stuknięcie. */
export function PasekGorny({ naDom, przytrzymaj, wstecz, etykieta, kolorEtykiety = "#c62828" }: { naDom: () => void; przytrzymaj: boolean; wstecz?: () => void; etykieta?: string; kolorEtykiety?: string }) {
  const zegar = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [trzyma, setTrzyma] = useState(false);
  const stop = () => {
    if (zegar.current) clearTimeout(zegar.current);
    zegar.current = null;
    setTrzyma(false);
  };
  return (
    <div data-testid="pasek-gorny" style={{ position: "fixed", top: 0, left: 0, right: 0, height: "9vmin", zIndex: 105, background: przytrzymaj ? "linear-gradient(rgba(10,20,50,0.6), rgba(10,20,50,0))" : "none", pointerEvents: "none" }}>
      {wstecz && (
        <button data-testid="wstecz" aria-label="wstecz" onPointerDown={wstecz} style={{ ...KOLKO, position: "absolute", left: "2vmin", top: "1.5vmin" }}>
          ←
        </button>
      )}
      {etykieta && (
        <div data-testid="etykieta-tematyki" style={{ position: "absolute", left: "10vmin", top: "1.5vmin", height: "6vmin", display: "flex", alignItems: "center", padding: "0 2.4vmin", borderRadius: 999, background: kolorEtykiety, border: "0.5vmin solid #ffd54a", color: "white", fontWeight: 800, fontSize: "3vmin" }}>
          {etykieta}
        </div>
      )}
      <button
        data-testid="do-menu"
        aria-label="ekran główny"
        onPointerDown={(e) => {
          e.stopPropagation();
          if (!przytrzymaj) return naDom();
          stop();
          setTrzyma(true);
          zegar.current = setTimeout(() => {
            stop();
            naDom();
          }, PRZYTRZYMANIE_MENU_MS);
        }}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        style={{ ...KOLKO, position: "absolute", right: "2vmin", top: "1.5vmin" }}
      >
        <span style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: trzyma ? "100%" : "0%", background: "rgba(255,213,74,0.7)", transition: trzyma ? `height ${PRZYTRZYMANIE_MENU_MS}ms linear` : "none" }} />
        <span style={{ position: "relative" }}>🏠</span>
      </button>
    </div>
  );
}
