"use client";
import { useEffect, useRef, useState } from "react";
import type { Dzwiek } from "@/lib/audio/dzwiek";
import { wczytajProg, zapiszProg } from "@/lib/audio/prog";


/** Ekran dla rodzica: pasek głośności na żywo i próg, zapisywany w pamięci przeglądarki tego iPada. */
export function PanelMikrofonu({ dzwiek, zamknij }: { dzwiek: Dzwiek; zamknij: () => void }) {
  const [prog, setProg] = useState(() => wczytajProg(localStorage));
  const [dziala, setDziala] = useState(dzwiek.mikrofonDziala);
  const pasek = useRef<HTMLDivElement>(null);
  const [szczyt, setSzczyt] = useState(0);

  useEffect(() => {
    let id = 0;
    let max = 0;
    const petla = () => {
      const p = dzwiek.poziom();
      max = Math.max(max * 0.97, p);
      if (pasek.current) pasek.current.style.width = Math.min(100, p * 400) + "%";
      setSzczyt(max);
      id = requestAnimationFrame(petla);
    };
    id = requestAnimationFrame(petla);
    return () => cancelAnimationFrame(id);
  }, [dzwiek]);

  const zmien = (v: number) => {
    setProg(v);
    dzwiek.detektor.ustawProg(v);
    zapiszProg(localStorage, v);
  };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.85)", color: "white", padding: 24, fontSize: 18 }} data-testid="panel-mikrofonu">
      <h2 style={{ fontSize: 24, marginBottom: 12 }}>Test mikrofonu (dla rodzica)</h2>
      <p style={{ marginBottom: 12 }}>Mikrofon: {dziala ? "działa" : "nie działa (gra pójdzie dalej bez niego)"}</p>
      <button
        style={{ background: "#2d6cdf", padding: "10px 18px", borderRadius: 10, marginBottom: 16 }}
        onClick={() => void dzwiek.start().then(() => setDziala(dzwiek.mikrofonDziala))}
      >
        Włącz mikrofon
      </button>
      <div style={{ background: "#333", height: 28, borderRadius: 8, overflow: "hidden", position: "relative", marginBottom: 8 }}>
        <div ref={pasek} style={{ background: "#3ddc84", height: "100%", width: 0 }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: Math.min(100, prog * 400) + "%", width: 3, background: "#ff5252" }} />
      </div>
      <p style={{ marginBottom: 8 }}>
        Próg (czerwona kreska): {prog.toFixed(3)} · szczyt: {szczyt.toFixed(3)}. Powiedz „tree” głośno: pasek ma przejść za kreskę, a w ciszy zostać przed nią.
      </p>
      <input type="range" min={0.005} max={0.2} step={0.005} value={prog} onChange={(e) => zmien(Number(e.target.value))} style={{ width: "100%", marginBottom: 20 }} />
      <button style={{ background: "#555", padding: "10px 18px", borderRadius: 10 }} onClick={zamknij}>
        Zamknij
      </button>
    </div>
  );
}
