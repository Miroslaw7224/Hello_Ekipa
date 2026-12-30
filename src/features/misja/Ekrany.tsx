"use client";
import { useRef, useState } from "react";
import { Postac } from "./Postac";
import { zWersja } from "@/lib/wersja";

const KOLKO = { width: "6vmin", height: "6vmin", borderRadius: "50%", border: "0.5vmin solid #ffd54a", background: "#fff", color: "#e07a1f", fontSize: "3.4vmin", lineHeight: 1, padding: 0, boxShadow: "0 0.4vmin 1vmin rgba(0,0,0,0.3)" } as const;

/** Głośnik: wyciszenie głosów i dźwięków efektów (tekst bajki dalej płynie). */
function PrzyciskDzwieku({ cisza, przelacz, style }: { cisza: boolean; przelacz: () => void; style: React.CSSProperties }) {
  return (
    <button data-testid="dzwiek" aria-label={cisza ? "włącz dźwięk" : "wycisz"} onPointerDown={przelacz} style={{ ...KOLKO, position: "absolute", zIndex: 100, ...style }}>
      {cisza ? "🔇" : "🔊"}
    </button>
  );
}

const BRAMKA_MS = 3000;

/** Kłódka dla rodzica: trzeba ją przytrzymać 3 s (pasek się wypełnia); samo stuknięcie pokazuje podpowiedź. */
function Klodka({ otworz }: { otworz: () => void }) {
  const zegar = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [trzyma, setTrzyma] = useState(false);
  const [podpowiedz, setPodpowiedz] = useState(false);
  const stop = () => {
    if (zegar.current) clearTimeout(zegar.current);
    zegar.current = null;
    setTrzyma(false);
  };
  return (
    <>
      <button
        data-testid="bramka-rodzica"
        aria-label="dla rodzica (przytrzymaj)"
        onPointerDown={(e) => {
          e.stopPropagation();
          stop();
          setTrzyma(true);
          setPodpowiedz(true);
          setTimeout(() => setPodpowiedz(false), 2500);
          zegar.current = setTimeout(() => {
            stop();
            setPodpowiedz(false);
            otworz();
          }, BRAMKA_MS);
        }}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        style={{ position: "absolute", right: "2vmin", top: "2vmin", width: "8vmin", height: "8vmin", borderRadius: "50%", border: "0.5vmin solid rgba(255,255,255,0.8)", background: "rgba(10,20,50,0.45)", fontSize: "3.6vmin", overflow: "hidden", padding: 0, zIndex: 100 }}
      >
        <span style={{ position: "absolute", left: 0, bottom: 0, width: "100%", height: trzyma ? "100%" : "0%", background: "rgba(255,213,74,0.8)", transition: trzyma ? `height ${BRAMKA_MS}ms linear` : "none" }} />
        <span style={{ position: "relative" }}>🔒</span>
      </button>
      {podpowiedz && (
        <div data-testid="podpowiedz-rodzica" style={{ position: "absolute", right: "2vmin", top: "11vmin", zIndex: 100, background: "rgba(10,20,50,0.85)", color: "white", padding: "1vmin 2vmin", borderRadius: "1.6vmin", fontSize: "2.4vmin", pointerEvents: "none" }}>
          Dla rodzica: przytrzymaj kłódkę 3 s
        </div>
      )}
    </>
  );
}

/** Gwiazdka postępu: stuknięcie pokazuje, które bajki są skończone. */
function GwiazdkaPostepu({ bajki, ukonczone }: { bajki: { id: string; tytul: string }[]; ukonczone: string[] }) {
  const [otwarta, setOtwarta] = useState(false);
  return (
    <>
      <button data-testid="gwiazdka-postepu" aria-label="moje gwiazdki" onPointerDown={() => setOtwarta((o) => !o)} style={{ ...KOLKO, position: "absolute", left: "2vmin", top: "2vmin", background: "#ffd54a", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3.2vmin", width: "8vmin", height: "8vmin", fontWeight: 800, zIndex: 100 }}>
        ⭐{ukonczone.length > 0 && <span style={{ fontSize: "2.4vmin", color: "#7a3b00" }}>{ukonczone.length}</span>}
      </button>
      {otwarta && (
        <div data-testid="lista-gwiazdek" onPointerDown={() => setOtwarta(false)} style={{ position: "absolute", left: "2vmin", top: "11vmin", zIndex: 100, background: "rgba(255,255,255,0.95)", borderRadius: "2vmin", padding: "1.6vmin 2.4vmin", boxShadow: "0 1vmin 3vmin rgba(0,0,0,0.35)", color: "#5a3000", fontSize: "2.6vmin", fontWeight: 700 }}>
          {bajki.map((b) => (
            <div key={b.id} style={{ display: "flex", gap: "1.2vmin", alignItems: "center", padding: "0.4vmin 0" }}>
              <span>{ukonczone.includes(b.id) ? "⭐" : "☆"}</span>
              <span>{b.tytul}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/** Ekran główny: tytuł, duży ▶, Pip i Mumbo na plaży, gwiazdka postępu, kłódka rodzica i głośnik. */
export function EkranGlowny({ naGraj, bajki, ukonczone, cisza, przelaczCisze, otworzRodzica }: { naGraj: () => void; bajki: { id: string; tytul: string }[]; ukonczone: string[]; cisza: boolean; przelaczCisze: () => void; otworzRodzica: () => void }) {
  return (
    <div className="ramka" data-testid="ekran-glowny" style={{ background: `url(${zWersja("/tla/glowna.jpg")}) center / cover` }}>
      <div style={{ position: "absolute", inset: 0 }}>
        <Postac postac="pip" poza="wave" mowi={false} ruchy={null} x={17} wys={64} />
        <Postac postac="mumbo" poza="wave" mowi={false} ruchy={null} x={83} wys={64} />
      </div>
      <GwiazdkaPostepu bajki={bajki} ukonczone={ukonczone} />
      <Klodka otworz={otworzRodzica} />
      <PrzyciskDzwieku cisza={cisza} przelacz={przelaczCisze} style={{ left: "12vmin", top: "3vmin" }} />
      <div style={{ position: "absolute", top: "5%", width: "100%", textAlign: "center", fontSize: "11vmin", fontWeight: 900, color: "#ffd54a", WebkitTextStroke: "0.6vmin #b4561a", textShadow: "0 1vmin 0 #b4561a, 0 1.6vmin 2vmin rgba(0,0,0,0.35)", letterSpacing: "0.2vmin", pointerEvents: "none" }}>Ekipa Hello</div>
      <button data-testid="graj" aria-label="graj" onPointerDown={naGraj} style={{ position: "relative", width: "26vmin", height: "26vmin", borderRadius: "50%", background: "#e53935", border: "1.4vmin solid #ffd54a", color: "white", fontSize: "13vmin", paddingLeft: "1.6vmin", boxShadow: "0 1.2vmin 0 #b4561a, 0 2vmin 3vmin rgba(0,0,0,0.4)" }}>
        ▶
      </button>
    </div>
  );
}

export const TEMATY = [
  { id: "swieta", nazwa: "Święta", ikona: "🎄", kolor: "#c62828" },
  { id: "zwierzeta", nazwa: "Zwierzęta", ikona: "🐾", kolor: "#558b2f" },
  { id: "morze", nazwa: "Morze", ikona: "🐟", kolor: "#1e78a8" },
  { id: "kuchnia", nazwa: "Kuchnia", ikona: "🍳", kolor: "#b8662b" },
  { id: "kolory", nazwa: "Kolory", ikona: "🎨", kolor: "#7e57c2" },
  { id: "kosmos", nazwa: "Kosmos", ikona: "🚀", kolor: "#34457f" },
] as const;
export type TematId = (typeof TEMATY)[number]["id"];

/** Wybór tematyki: 6 kafelków; aktywne są te, które mają bajki (z ich liczbą), reszta „wkrótce”. */
export function WyborTematyki({ naTemat, wstecz, liczbyBajek, cisza, przelaczCisze }: { naTemat: (id: TematId) => void; wstecz: () => void; liczbyBajek: Partial<Record<TematId, number>>; cisza: boolean; przelaczCisze: () => void }) {
  return (
    <div className="ramka" data-testid="wybor-tematyki" style={{ background: `url(${zWersja("/tla/tematy.jpg")}) center / cover` }}>
      <button data-testid="wstecz" aria-label="wstecz" onPointerDown={wstecz} style={{ ...KOLKO, position: "absolute", left: "2vmin", top: "2vmin" }}>
        ←
      </button>
      <PrzyciskDzwieku cisza={cisza} przelacz={przelaczCisze} style={{ right: "2vmin", top: "2vmin" }} />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, min(30vmin, 20vw))", gap: "3vmin" }}>
        {TEMATY.map((t) => {
          const liczba = liczbyBajek[t.id] ?? 0;
          const aktywny = liczba > 0;
          return (
            <button
              key={t.id}
              data-testid={(aktywny ? "temat-" : "temat-zablokowany-") + t.id}
              aria-label={t.nazwa}
              disabled={!aktywny}
              onPointerDown={aktywny ? () => naTemat(t.id) : undefined}
              style={{ position: "relative", aspectRatio: "1.15", borderRadius: "3vmin", background: t.kolor, border: aktywny ? "0.9vmin solid #ffd54a" : "0.5vmin solid rgba(255,255,255,0.5)", opacity: aktywny ? 1 : 0.62, color: "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1vmin", boxShadow: aktywny ? "0 0 3vmin rgba(255,213,74,0.7)" : "none" }}
            >
              <span style={{ fontSize: "9vmin", lineHeight: 1 }}>{t.ikona}</span>
              <span style={{ fontSize: "3vmin", fontWeight: 800 }}>{t.nazwa}</span>
              {aktywny ? (
                <span style={{ position: "absolute", top: "-1.6vmin", right: "-1.6vmin", width: "5.4vmin", height: "5.4vmin", borderRadius: "50%", background: "#ffd54a", color: "#7a3b00", fontWeight: 900, fontSize: "3vmin", display: "flex", alignItems: "center", justifyContent: "center" }}>{liczba}</span>
              ) : (
                <span style={{ position: "absolute", top: "1vmin", right: "1vmin", fontSize: "1.8vmin", background: "rgba(0,0,0,0.45)", borderRadius: 999, padding: "0.2vmin 1vmin" }}>🔒 wkrótce</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Rząd gwiazdek postępu pod kartami bajek: świeci tyle, ile bajek skończono. */
export function RzadPostepu({ idBajek, ukonczone }: { idBajek: string[]; ukonczone: string[] }) {
  return (
    <div data-testid="rzad-postepu" style={{ position: "absolute", bottom: "6vmin", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "1.4vmin", padding: "1.2vmin 2.4vmin", borderRadius: 999, background: "rgba(255,255,255,0.9)" }}>
      {idBajek.map((id) => {
        const gotowa = ukonczone.includes(id);
        return (
          <span key={id} data-testid={"postep-" + id} data-ukonczona={gotowa} style={{ width: "6vmin", height: "6vmin", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "3.6vmin", background: gotowa ? "#ffd54a" : "transparent", border: gotowa ? "0.4vmin solid #e0a800" : "0.4vmin dashed #b0b8c8", opacity: gotowa ? 1 : 0.9 }}>
            {gotowa ? "⭐" : ""}
          </span>
        );
      })}
    </div>
  );
}
