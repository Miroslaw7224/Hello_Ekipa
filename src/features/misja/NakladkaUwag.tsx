"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type Ramka = { x: number; y: number; w: number; h: number };

/** Opis widocznych elementów strony nachodzących na ramkę (data-testid, alt, plik wideo), żeby Claude wiedział, co zaznaczono. */
function elementyWRamce(r: Ramka): string[] {
  const wynik = new Set<string>();
  for (const el of document.querySelectorAll<HTMLElement>("[data-testid], img[alt], video")) {
    if (el.closest("[data-nakladka-uwag]")) continue;
    const b = el.getBoundingClientRect();
    if (b.width === 0 || b.right < r.x || b.left > r.x + r.w || b.bottom < r.y || b.top > r.y + r.h) continue;
    const nazwa = el.dataset.testid ? "testid=" + el.dataset.testid : el instanceof HTMLVideoElement ? "video=" + new URL(el.currentSrc || el.src, location.href).pathname : "img=" + (el as HTMLImageElement).alt;
    wynik.add(nazwa);
  }
  return [...wynik].slice(0, 30);
}

/** Wszystkie wideo na stronie w chwili pauzy: plik, sekunda, czy grało i czy jest na wierzchu. */
function stanWidea() {
  return [...document.querySelectorAll("video")].map((v) => ({
    plik: new URL(v.currentSrc || v.src || "/", location.href).pathname,
    sekunda: Number(v.currentTime.toFixed(3)),
    gralo: !v.paused,
    naWierzchu: v.parentElement?.closest<HTMLElement>("[style*='z-index']")?.style.zIndex ?? null,
  }));
}

/**
 * Nakładka uwag (tylko tryb deweloperski): pauzuje bajkę, zamraża kadr ekranu, pozwala obrysować miejsca
 * i dopisać komentarz; wysyła kadr + stan bajki do /api/uwagi (plik w repo, który czyta Claude Code).
 */
export function NakladkaUwag({
  pauza,
  ustawPauze,
  kontekst,
  krok,
  liczbaKrokow,
  opisKroku,
  skocz,
}: {
  pauza: boolean;
  ustawPauze: (v: boolean) => void;
  kontekst: () => Record<string, unknown>;
  krok: number;
  liczbaKrokow: number;
  opisKroku: (i: number) => string;
  skocz: (i: number) => void;
}) {
  /** Pozycja suwaka w trakcie przeciągania; skok do kroku dopiero po puszczeniu (inaczej bajka restartowałaby się co krok). */
  const [suwak, setSuwak] = useState<number | null>(null);
  const bylaPauza = useRef(false);
  const [otwarta, setOtwarta] = useState(false);
  const [kadr, setKadr] = useState<string | null>(null);
  const [ramki, setRamki] = useState<Ramka[]>([]);
  const [rysowana, setRysowana] = useState<Ramka | null>(null);
  const [komentarz, setKomentarz] = useState("");
  const [komunikat, setKomunikat] = useState("");
  const [powodBraku, setPowodBraku] = useState("");
  const start = useRef<{ x: number; y: number } | null>(null);
  const strumien = useRef<{ s: MediaStream; v: HTMLVideoElement } | null>(null);
  const stanPauzy = useRef<{ wideo: unknown; kontekst: Record<string, unknown> } | null>(null);

  /** Klatka bieżącej karty: za pierwszym razem Chrome pyta o zgodę na udostępnienie tej karty. */
  const zrobKadr = async (): Promise<string | null> => {
    try {
      setPowodBraku("");
      if (!strumien.current || strumien.current.s.getVideoTracks()[0]?.readyState !== "live") {
        const s = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: "browser" }, audio: false, preferCurrentTab: true } as DisplayMediaStreamOptions);
        const v = document.createElement("video");
        v.muted = true;
        v.srcObject = s;
        await v.play();
        await new Promise((r) => setTimeout(r, 300));
        strumien.current = { s, v };
      }
      const { v } = strumien.current;
      const c = document.createElement("canvas");
      c.width = v.videoWidth;
      c.height = v.videoHeight;
      c.getContext("2d")!.drawImage(v, 0, 0);
      return c.toDataURL("image/png");
    } catch (e) {
      setPowodBraku(e instanceof Error ? e.name : "nieznany błąd");
      return null;
    }
  };

  /** Nakładka znika na czas zrzutu, żeby nie trafiła na kadr; komentarz i ramki zostają. */
  const ponowKadr = async () => {
    setOtwarta(false);
    const nowy = await zrobKadr();
    setKadr(nowy);
    setOtwarta(true);
  };

  const otworz = useCallback(async () => {
    if (otwarta) return;
    stanPauzy.current = { wideo: stanWidea(), kontekst: kontekst() };
    bylaPauza.current = pauza;
    ustawPauze(true);
    setKomunikat("");
    setKadr(await zrobKadr());
    setOtwarta(true);
  }, [otwarta, pauza, ustawPauze, kontekst]);

  const zamknij = () => {
    setOtwarta(false);
    setRamki([]);
    setRysowana(null);
    setKomentarz("");
    if (!bylaPauza.current) ustawPauze(false);
  };

  useEffect(() => {
    const klawisz = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "TEXTAREA" || t.tagName === "INPUT") return;
      if (e.key === "u" || e.key === "U") void otworz();
      if (e.code === "Space" && !otwarta) {
        e.preventDefault();
        ustawPauze(!pauza);
      }
    };
    window.addEventListener("keydown", klawisz);
    return () => window.removeEventListener("keydown", klawisz);
  }, [otworz, otwarta, pauza, ustawPauze]);

  useEffect(() => () => strumien.current?.s.getTracks().forEach((t) => t.stop()), []);

  const wyslij = async () => {
    setKomunikat("wysyłam…");
    let obraz: string | undefined;
    if (kadr) {
      const img = new Image();
      img.src = kadr;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const g = c.getContext("2d")!;
      g.drawImage(img, 0, 0);
      const sx = img.width / window.innerWidth;
      const sy = img.height / window.innerHeight;
      g.strokeStyle = "#ff2d2d";
      g.lineWidth = Math.max(3, img.width / 300);
      ramki.forEach((r, i) => {
        g.strokeRect(r.x * sx, r.y * sy, r.w * sx, r.h * sy);
        g.fillStyle = "#ff2d2d";
        g.font = `bold ${Math.round(28 * sx)}px sans-serif`;
        g.fillText(String(i + 1), r.x * sx + 6, r.y * sy + 30 * sy);
      });
      obraz = c.toDataURL("image/png");
    }
    const ciało = {
      komentarz: komentarz.trim(),
      obraz,
      kontekst: {
        ...stanPauzy.current?.kontekst,
        wideo: stanPauzy.current?.wideo,
        ekran: [window.innerWidth, window.innerHeight],
        ramki: ramki.map((r, i) => ({ nr: i + 1, ...r, elementy: elementyWRamce(r) })),
        czas: new Date().toISOString(),
        bezKadru: !kadr,
      },
    };
    const odp = await fetch("/api/uwagi", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(ciało) }).catch(() => null);
    if (odp?.ok) zamknij();
    else setKomunikat("błąd zapisu (" + (odp?.status ?? "sieć") + ")");
  };

  const xy = (e: React.PointerEvent) => ({ x: e.clientX, y: e.clientY });
  const przycisk = { fontSize: "2.4vmin", padding: "0.8vmin 1.6vmin", borderRadius: 8, border: 0, cursor: "pointer" } as const;

  if (!otwarta) {
    const pokazany = suwak ?? krok;
    const skoczDo = () => {
      if (suwak === null) return;
      if (suwak !== krok) {
        if (pauza) ustawPauze(false);
        skocz(suwak);
      }
      setSuwak(null);
    };
    return (
      <div data-nakladka-uwag data-testid="pasek-dev" style={{ position: "fixed", left: "50%", bottom: 8, transform: "translateX(-50%)", zIndex: 120, width: "min(60vw, 900px)", display: "flex", gap: 8, alignItems: "center", padding: "0.8vmin 1.2vmin", borderRadius: 12, background: "rgba(0,0,0,0.6)", color: "white", fontSize: "2vmin" }}>
        <button data-testid="dev-pauza" title="Pauza (spacja)" onPointerDown={() => ustawPauze(!pauza)} style={{ ...przycisk, background: pauza ? "#3ddc84" : "#3a3a44", color: pauza ? "black" : "white", minWidth: "6vmin" }}>
          {pauza ? "▶" : "⏸"}
        </button>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <input data-testid="dev-suwak" type="range" min={0} max={Math.max(0, liczbaKrokow - 1)} step={1} value={pokazany}
            onChange={(e) => setSuwak(Number(e.target.value))} onPointerUp={skoczDo} onKeyUp={skoczDo} style={{ width: "100%", accentColor: "#ffd54a" }} />
          <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", opacity: 0.85 }}>{opisKroku(pokazany)}{pauza ? " · PAUZA" : ""}</span>
        </div>
        <button data-testid="uwaga-otworz" title="Uwaga (klawisz U)" onPointerDown={() => void otworz()} style={{ ...przycisk, background: "#d9480f", color: "white" }}>
          📝 U
        </button>
      </div>
    );
  }

  return (
    <div data-nakladka-uwag data-testid="nakladka-uwag" style={{ position: "fixed", inset: 0, zIndex: 300, background: kadr ? `url(${kadr}) 0 0 / 100% 100% no-repeat` : "rgba(0,0,0,0.25)", cursor: "crosshair", touchAction: "none" }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("[data-panel-uwagi]")) return;
        start.current = xy(e);
        setRysowana({ ...xy(e), w: 0, h: 0 });
      }}
      onPointerMove={(e) => {
        if (!start.current) return;
        const p = xy(e), s = start.current;
        setRysowana({ x: Math.min(s.x, p.x), y: Math.min(s.y, p.y), w: Math.abs(p.x - s.x), h: Math.abs(p.y - s.y) });
      }}
      onPointerUp={() => {
        if (rysowana && rysowana.w > 6 && rysowana.h > 6) setRamki((r) => [...r, rysowana]);
        start.current = null;
        setRysowana(null);
      }}
    >
      {[...ramki, ...(rysowana ? [rysowana] : [])].map((r, i) => (
        <div key={i} style={{ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, border: "3px solid #ff2d2d", pointerEvents: "none", color: "#ff2d2d", fontWeight: 700, fontSize: 22, paddingLeft: 4 }}>{i + 1}</div>
      ))}
      <div data-panel-uwagi style={{ position: "absolute", right: 12, bottom: 12, width: "min(520px, 60vw)", display: "flex", flexDirection: "column", gap: 8, padding: 12, borderRadius: 12, background: "rgba(20,20,26,0.92)", color: "white", cursor: "default" }}>
        <div style={{ fontSize: "2vmin", opacity: 0.8 }}>Pauza. Obrysuj miejsca myszką ({ramki.length}).</div>
        {kadr ? null : (
          <div data-testid="uwaga-bez-kadru" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap", padding: 8, borderRadius: 8, background: "#7a1f1f" }}>
            <span>Nie ma zrzutu ekranu{powodBraku ? ` (${powodBraku})` : ""}.</span>
            <button data-testid="uwaga-ponow-kadr" onClick={() => void ponowKadr()} style={{ ...przycisk, background: "#ffd54a", color: "black" }}>Spróbuj jeszcze raz</button>
          </div>
        )}
        <textarea data-testid="uwaga-komentarz" autoFocus value={komentarz} onChange={(e) => setKomentarz(e.target.value)} placeholder="Co jest nie tak? (Ctrl+Enter = wyślij)"
          onKeyDown={(e) => { if (e.key === "Enter" && e.ctrlKey) void wyslij(); if (e.key === "Escape") zamknij(); }}
          style={{ minHeight: 90, fontSize: 16, padding: 8, borderRadius: 8, background: "#26262c", color: "white", border: "1px solid #444" }} />
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <button data-testid="uwaga-wyslij" onClick={() => void wyslij()} style={{ ...przycisk, background: "#d9480f", color: "white" }}>Wyślij do czatu</button>
          <button onClick={() => setRamki((r) => r.slice(0, -1))} style={{ ...przycisk, background: "#3a3a44", color: "white" }}>Cofnij ramkę</button>
          <button onClick={zamknij} style={{ ...przycisk, background: "#3a3a44", color: "white" }}>Anuluj i graj dalej</button>
          <span>{komunikat}</span>
        </div>
      </div>
    </div>
  );
}
