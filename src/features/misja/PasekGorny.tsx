"use client";
import { useRef, useState } from "react";

export const PRZYTRZYMANIE_MENU_MS = 1000;

/** Pasek u góry z przyciskiem „do menu głównego”. W grze trzeba go przytrzymać (dziecko nie wyjdzie przez pomyłkę), w wyborze bajek wystarczy stuknięcie. */
export function PasekGorny({
  naMenu,
  przytrzymaj,
}: {
  naMenu: () => void;
  przytrzymaj: boolean;
}) {
  const zegar = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [trzyma, setTrzyma] = useState(false);
  const stop = () => {
    if (zegar.current) clearTimeout(zegar.current);
    zegar.current = null;
    setTrzyma(false);
  };
  return (
    <div
      data-testid="pasek-gorny"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "8vmin",
        zIndex: 105,
        background: "linear-gradient(rgba(10,20,50,0.6), rgba(10,20,50,0))",
        pointerEvents: "none",
      }}
    >
      <button
        data-testid="do-menu"
        aria-label="menu główne"
        onPointerDown={(e) => {
          e.stopPropagation();
          if (!przytrzymaj) return naMenu();
          stop();
          setTrzyma(true);
          zegar.current = setTimeout(() => {
            stop();
            naMenu();
          }, PRZYTRZYMANIE_MENU_MS);
        }}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        style={{
          position: "absolute",
          right: "2vmin",
          top: "1vmin",
          width: "6vmin",
          height: "6vmin",
          borderRadius: "50%",
          border: "0.5vmin solid #ffd54a",
          background: "rgba(10,20,50,0.7)",
          fontSize: "3.6vmin",
          lineHeight: 1,
          padding: 0,
          overflow: "hidden",
          pointerEvents: "auto",
        }}
      >
        <span
          style={{
            position: "absolute",
            left: 0,
            bottom: 0,
            width: "100%",
            height: trzyma ? "100%" : "0%",
            background: "rgba(255,213,74,0.55)",
            transition: trzyma
              ? `height ${PRZYTRZYMANIE_MENU_MS}ms linear`
              : "none",
          }}
        />
        <span style={{ position: "relative" }}>🏠</span>
      </button>
    </div>
  );
}
