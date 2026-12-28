"use client";
import { useState } from "react";
import { zWersja } from "@/lib/wersja";

/** Obraz z zastępnikiem: brak pliku (albo błąd) pokazuje kształt z podpisem, a gra działa dalej. */
export function Obraz({ src, alt, zapasowy, className }: { src: string; alt: string; zapasowy?: string; className?: string }) {
  const [blad, setBlad] = useState(0);
  const lista = zapasowy ? [src, zapasowy] : [src];
  if (blad >= lista.length) return <div className="zastepnik">{alt}</div>;
  // eslint-disable-next-line @next/next/no-img-element -- statyczne grafiki z public/, bez optymalizatora
  return <img src={zWersja(lista[blad])} alt="" aria-label={alt} className={className} draggable={false} onError={() => setBlad((b) => b + 1)} />;
}
