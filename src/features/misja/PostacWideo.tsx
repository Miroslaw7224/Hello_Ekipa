"use client";
import { useEffect, useRef, useState } from "react";
import { usunTlo } from "./zielony-ekran";
import { zWersja } from "@/lib/wersja";

interface Props {
  /** Ścieżka bez rozszerzenia, np. /postacie/mumbo/idle (są pliki .mp4 i .webm). */
  zrodlo: string;
  /** Wołane, gdy wideo nie działa (brak pliku, brak kodeka): wtedy pokazujemy zwykły obrazek. */
  naBlad: () => void;
  /** Wołane raz, gdy pierwsza klatka jest już narysowana (wtedy można zdjąć poprzednie wideo spod spodu). */
  naGotowe?: (zrodlo: string) => void;
}

/** Wideo z zielonym tłem rysowane na canvasie z przezroczystością (działa też w Safari, bez alfa w pliku). */
export function PostacWideo({ zrodlo, naBlad, naGotowe }: Props) {
  const wideo = useRef<HTMLVideoElement>(null);
  const plotno = useRef<HTMLCanvasElement>(null);
  const [gotowe, setGotowe] = useState(false);

  useEffect(() => {
    const v = wideo.current;
    const c = plotno.current;
    if (!v || !c) return;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      naBlad();
      return;
    }
    let stop = false;
    let ostatni = -1;
    let id = 0;
    const rysuj = () => {
      if (stop) return;
      if (v.readyState >= 2 && v.videoWidth > 0 && v.currentTime !== ostatni) {
        ostatni = v.currentTime;
        if (c.width !== v.videoWidth) {
          c.width = v.videoWidth;
          c.height = v.videoHeight;
        }
        ctx.drawImage(v, 0, 0, c.width, c.height);
        const klatka = ctx.getImageData(0, 0, c.width, c.height);
        usunTlo(klatka.data, c.width);
        ctx.putImageData(klatka, 0, 0);
        setGotowe(true);
        naGotowe?.(zrodlo);
      }
      id = requestAnimationFrame(rysuj);
    };
    const start = () => {
      void v.play().catch(() => undefined);
      id = requestAnimationFrame(rysuj);
    };
    v.addEventListener("error", naBlad);
    start();
    return () => {
      stop = true;
      cancelAnimationFrame(id);
      v.removeEventListener("error", naBlad);
    };
  }, [zrodlo, naBlad, naGotowe]);

  return (
    <>
      <video ref={wideo} muted loop playsInline preload="auto" style={{ display: "none" }} onError={naBlad}>
        <source src={zWersja(zrodlo + ".mp4")} type="video/mp4" />
        <source src={zWersja(zrodlo + ".webm")} type="video/webm" onError={naBlad} />
      </video>
      <canvas ref={plotno} data-testid="wideo-postaci" data-zrodlo={zrodlo} style={{ height: "100%", width: "auto", display: "block", opacity: gotowe ? 1 : 0, filter: "drop-shadow(0 6px 6px rgba(0,0,0,0.4))" }} />
    </>
  );
}
