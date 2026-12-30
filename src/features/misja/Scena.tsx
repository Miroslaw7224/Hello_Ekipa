"use client";
import { useEffect, useState } from "react";
import { czesciRuchu, postacieSceny, type Misja } from "@/contexts/bc_missions/schemas";
import type { Stan } from "./runner";
import { Obraz } from "./Obraz";
import { Postac } from "./Postac";
import { zWersja } from "@/lib/wersja";

const PLATKI = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37) % 100,
  rozmiar: 4 + ((i * 7) % 7),
  czas: 6 + ((i * 5) % 7),
  opoznienie: -((i * 13) % 10),
}));

/** Efekt „czarów” po słowie snow: śnieżyca; im głośniej dziecko mówi, tym gęstsza i większa. */
function Zadymka({ sila }: { sila: number }) {
  const ile = Math.round(40 + sila * 140);
  return (
    <div data-testid="efekt-snieg" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 80, animation: "zadymka 4.5s ease-in-out forwards" }}>
      {Array.from({ length: ile }, (_, i) => {
        const rozmiar = 8 + ((i * 11) % 14) * (0.6 + sila);
        return (
          <span
            key={i}
            className="platek"
            style={{ left: (i * 53) % 100 + "%", width: rozmiar, height: rozmiar, animationDuration: 1.6 + ((i * 7) % 18) / 10 + "s", animationDelay: -((i * 3) % 20) / 10 + "s", opacity: 0.95 }}
          />
        );
      })}
    </div>
  );
}

/** Efekt „piec”: ciepły blask w miejscu pieca (strefa „piec”) i kilka iskierek; im głośniej, tym jaśniej. Bez płomieni. */
function BlaskPieca({ x, y, sila }: { x: number; y: number; sila: number }) {
  return (
    <div data-testid="efekt-piec" style={{ position: "absolute", left: x + "%", top: y + "%", width: "30%", height: "36%", transform: "translate(-50%, -50%)", zIndex: 4, pointerEvents: "none", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,170,60,0.85), rgba(255,120,20,0) 70%)", opacity: 0.55 + sila * 0.45, animation: "blask-pieca 2.2s ease-in-out forwards" }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <span key={i} style={{ position: "absolute", left: 20 + i * 12 + "%", top: "40%", fontSize: "min(3vw, 4dvh)", animation: "iskra-pieca 1.4s ease-out forwards", animationDelay: i * 0.12 + "s" }}>
          ✨
        </span>
      ))}
    </div>
  );
}

const OKRAG = Array.from({ length: 12 }, (_, i) => ({ dx: Math.round(Math.cos((i / 12) * Math.PI * 2) * 70), dy: Math.round(Math.sin((i / 12) * Math.PI * 2) * 70) }));

/** Iskry po dobrej odpowiedzi: krótki wybuch ✨ nad przedmiotem. */
function Iskry({ x, y }: { x: number; y: number }) {
  return (
    <div data-testid="iskry" style={{ position: "absolute", left: x + "%", top: y + "%", zIndex: 92, pointerEvents: "none" }}>
      {OKRAG.map((o, i) => (
        <span
          key={i}
          style={{ position: "absolute", fontSize: "min(4vw, 5dvh)", animation: "iskra 0.9s ease-out forwards", animationDelay: (i % 3) * 0.05 + "s", ["--dx" as string]: o.dx + "px", ["--dy" as string]: o.dy + "px" }}
        >
          ✨
        </span>
      ))}
    </div>
  );
}

/** Licznik bombek na górze: puste kółka wypełniają się, gdy bombka zostanie zebrana. */
function Licznik({ misja, zebrane }: { misja: Misja; zebrane: string[] }) {
  const ids = Object.keys(misja.przedmioty).filter((id) => id.startsWith("bombka-") && misja.przedmioty[id].scena !== "pokoj" && !id.startsWith("choinka-"));
  return (
    <div data-testid="licznik" style={{ position: "absolute", top: "2.5%", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "1.2vmin", zIndex: 91, background: "rgba(10,20,50,0.45)", padding: "0.8vmin 1.6vmin", borderRadius: 999 }}>
      {ids.map((id) => (
        <div key={id + zebrane.includes(id)} className={zebrane.includes(id) ? "anim-pojawienie" : ""} style={{ width: "6.5vmin", height: "6.5vmin", borderRadius: "50%", border: "0.5vmin dashed rgba(255,255,255,0.6)", display: "flex", alignItems: "center", justifyContent: "center", animation: zebrane.includes(id) ? "licznik 0.5s ease-out 0.9s backwards" : undefined }}>
          {zebrane.includes(id) && <Obraz src={misja.przedmioty[id].obraz ?? ""} alt={misja.przedmioty[id].podpis} />}
        </div>
      ))}
    </div>
  );
}

const KONFETTI = Array.from({ length: 46 }, (_, i) => ({
  left: (i * 29) % 100,
  rozmiar: 1.4 + ((i * 7) % 5) * 0.5,
  czas: 2.6 + ((i * 11) % 9) / 4,
  opoznienie: ((i * 13) % 14) / 10,
  kolor: ["#ff4d6d", "#ffd23f", "#3ddc97", "#4cc9f0", "#b388ff", "#ff9f1c"][i % 6],
  obrot: 180 + ((i * 37) % 540),
}));

/** Nagroda: MEGA naklejka. Promienie za nią, konfetti, wirujące wejście z przeskokiem, blask i „dotknij mnie”; dotyk kończy bajkę. */
function MegaNaklejka({ src, onDotyk }: { src: string; onDotyk: () => void }) {
  // Pierwsze 1,5 s (wejście naklejki) dotyk jest ignorowany: dziecko ma ją zobaczyć, a nie wyskoczyć z bajki przypadkowym stuknięciem.
  const [gotowa, setGotowa] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setGotowa(true), 1500);
    return () => clearTimeout(t);
  }, []);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 95, display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle, rgba(20,10,60,0.55), rgba(0,0,0,0.75))", overflow: "hidden" }} onPointerDown={(e) => { e.stopPropagation(); if (gotowa) onDotyk(); }}>
      <div className="mega-promienie" />
      {KONFETTI.map((k, i) => (
        <span key={i} className="konfetti" style={{ left: k.left + "%", width: k.rozmiar + "%", height: k.rozmiar * 0.6 + "%", background: k.kolor, animationDuration: k.czas + "s", animationDelay: k.opoznienie + "s", ["--obrot" as string]: k.obrot + "deg" }} />
      ))}
      <div className="mega-naklejka" data-testid="naklejka" style={{ width: "62%", aspectRatio: "1", display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
        <div style={{ position: "absolute", inset: "4%", borderRadius: "50%", background: "white" }} />
        <Obraz src={src} zapasowy="/przedmioty/choinka.png" alt="naklejka" />
      </div>
      <div className="mega-dotknij" aria-hidden style={{ position: "absolute", bottom: "3%", left: "50%", fontSize: "min(9vw, 11dvh)" }}>👆</div>
    </div>
  );
}

interface Props {
  misja: Misja;
  stan: Stan;
  podskok: { id: string; n: number } | null;
  onPrzedmiot: (id: string) => void;
  onTlo: () => void;
  /** Dotknięcie naklejki-nagrody kończy bajkę i wraca do wyboru bajek. */
  onNaklejka: () => void;
  /** Tryb deweloperski „przesuwaj”: widać wszystkie przedmioty sceny, a przeciągnięcie zmienia ich położenie (x, y w %). */
  edycja?: { zmien: (id: string, zmiana: { x?: number; y?: number; szer?: number }) => void };
}

export function Scena({ misja, stan, podskok, onPrzedmiot, onTlo, onNaklejka, edycja }: Props) {
  const scena = misja.sceny[stan.scena];
  // grafiki bajki wczytane z góry: przy podmianie (pełne pudełko → puste, koń → koń w uprzęży) nic nie znika na czas ładowania
  const obrazki = [...new Set(Object.values(misja.przedmioty).flatMap((p) => p.obraz ?? []))].join("\n");
  useEffect(() => {
    const trzymane = obrazki.split("\n").filter(Boolean).map((src) => {
      const img = new Image();
      img.src = zWersja(src);
      img.decode?.().catch(() => undefined); // brak pliku obsługuje <Obraz>
      return img;
    });
    return () => void trzymane.splice(0);
  }, [obrazki]);
  const idy = (edycja ? Object.keys(misja.przedmioty).filter((id) => !misja.przedmioty[id].strefa) : stan.widoczne).filter((id) => misja.przedmioty[id].scena === stan.scena);
  /** Skalowanie po przekątnej: szerokość rośnie tak, jak odległość uchwytu od środka przedmiotu, więc proporcje obrazu się nie zmieniają. */
  const skaluj = (e: React.PointerEvent<HTMLElement>, id: string) => {
    e.stopPropagation();
    if (!edycja) return;
    const p = misja.przedmioty[id];
    const r = e.currentTarget.closest(".scena")!.getBoundingClientRect();
    const cx = r.left + (p.x / 100) * r.width;
    const cy = r.top + (p.y / 100) * r.height;
    const d0 = Math.max(1, Math.hypot(e.clientX - cx, e.clientY - cy));
    const ruch = (ev: PointerEvent) => {
      const szer = Math.round(Math.min(100, Math.max(3, (p.szer * Math.hypot(ev.clientX - cx, ev.clientY - cy)) / d0)) * 10) / 10;
      edycja.zmien(id, { szer });
    };
    const koniec = () => window.removeEventListener("pointermove", ruch);
    window.addEventListener("pointermove", ruch);
    window.addEventListener("pointerup", koniec, { once: true });
  };
  /** Gdy pola przedmiotów leżą na sobie, przesuwa się najmniejsze z nich: inaczej duża ozdoba (poświata, ścianka) nie pozwala złapać tego, co pod nią. */
  const przeciagaj = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!edycja) return;
    const pole = (el: Element) => el.getBoundingClientRect().width * el.getBoundingClientRect().height;
    const najmniejszy = document.elementsFromPoint(e.clientX, e.clientY).flatMap((el) => el.closest(".przedmiot") ?? []).reduce((a, b) => (pole(b) < pole(a) ? b : a), e.currentTarget as Element);
    const id = najmniejszy.getAttribute("data-testid")!.replace("przedmiot-", "");
    const r = e.currentTarget.parentElement!.getBoundingClientRect();
    const ruch = (ev: PointerEvent) => {
      const w = (v: number) => Math.round(Math.min(100, Math.max(0, v)) * 10) / 10;
      edycja.zmien(id, { x: w(((ev.clientX - r.left) / r.width) * 100), y: w(((ev.clientY - r.top) / r.height) * 100) });
    };
    const koniec = () => window.removeEventListener("pointermove", ruch);
    window.addEventListener("pointermove", ruch);
    window.addEventListener("pointerup", koniec, { once: true });
  };
  // przedmiot, który przyleciał na miejsce, nie „pojawia się” drugi raz
  const celeRuchu = new Set(misja.kroki.flatMap((k) => [...(k.typ === "znajdz_i_powiedz" && k.efektOdDotyku && k.dokad ? [k.dokad] : []), ...(k.typ === "znajdz_i_powiedz" && k.rozdaje ? [k.rozdaje.zostaje, ...k.rozdaje.rzeczy.flatMap((r) => [r.cel, r.dokad])] : []), ...czesciRuchu(k).map((r) => r.dokad)]));
  return (
    <div className="ramka">
      <div
        key={stan.scena}
        className="scena anim-pojawienie"
        style={{ width: "min(100vw, calc(100dvh * 4 / 3))", aspectRatio: "4 / 3", ["--sw" as string]: "min(100vw, calc(100dvh * 4 / 3))" }}
        onPointerDown={onTlo}
        data-testid={"scena-" + stan.scena}
      >
        <Obraz src={scena.tlo} alt={stan.scena} className="" />
        <style>{`.scena > img:first-child { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }`}</style>
        {scena.snieg && (
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 5 }}>
            {PLATKI.map((p, i) => (
              <span key={i} className="platek" style={{ left: p.left + "%", width: p.rozmiar, height: p.rozmiar, animationDuration: p.czas + "s", animationDelay: p.opoznienie + "s" }} />
            ))}
          </div>
        )}
        {stan.efekt?.nazwa === "snieg" && <Zadymka key={"zadymka" + stan.efekt.n} sila={stan.efekt.sila} />}
        {stan.efekt?.nazwa === "piec" && misja.przedmioty.piec?.scena === stan.scena && (
          <BlaskPieca key={"piec" + stan.efekt.n} x={misja.przedmioty.piec.x} y={misja.przedmioty.piec.y} sila={stan.efekt.sila} />
        )}
        {idy.map((id) => {
          const p = misja.przedmioty[id];
          if (p.strefa) {
            return (
              <div
                key={id}
                data-testid={"przedmiot-" + id}
                data-dotykalny={p.dotykalny}
                style={{ position: "absolute", left: p.x + "%", top: p.y + "%", width: p.szer + "%", height: (p.wys ?? 10) + "%", transform: "translate(-50%, -50%)", zIndex: 1 }}
                onPointerDown={
                  p.dotykalny
                    ? (e) => {
                        e.stopPropagation();
                        onPrzedmiot(id);
                      }
                    : undefined
                }
              >
                {stan.swieci.includes(id) && <div className="anim-blysk" style={{ width: "100%", height: "100%", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,240,170,0.6), rgba(255,240,170,0) 70%)" }} />}
                {(stan.mruga === id || podskok?.id === id) && (
                  <div
                    key={podskok?.id === id ? "p" + podskok.n : "m"}
                    className={stan.mruga === id ? "anim-mruga" : "anim-podskok"}
                    style={{ width: "100%", height: "100%", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(255,255,255,0.55), rgba(255,255,255,0) 70%)" }}
                  />
                )}
              </div>
            );
          }
          const szer = Math.max(p.szer, 12);
          const zebr = stan.zebrane.find((z) => z.id === id);
          const zebrana = !!zebr;
          const cel = zebr?.dokad ? misja.przedmioty[zebr.dokad] : undefined;
          const skacze = stan.efekt?.nazwa === "skok" && stan.efekt.cel === id;
          const podskakuje = stan.efekt?.nazwa === "podskok" && stan.efekt.cel === id;
          // pierniczek po „piec” reaguje po swojemu (klasa anim-r-<id>), a w „paradzie” jadą wszystkie pierniczki-pojazdy
          const reaguje = stan.efekt?.nazwa === "piec" && stan.efekt.cel === id;
          // przenosi / leci / spada / wzlot: przedmiot przesuwa się na miejsce przedmiotu docelowego (efekt.dokad)
          const ruch = stan.efekt && ["przenosi", "leci", "spada", "wzlot", "skacze", "frunie"].includes(stan.efekt.nazwa) && (stan.efekt.cel === id || stan.efekt.razem?.some((r) => r.cel === id)) ? { ...stan.efekt, ...stan.efekt.razem?.find((r) => r.cel === id) } : null;
          const miejsce = ruch?.dokad ? misja.przedmioty[ruch.dokad] : undefined;
          const wParadzie = stan.efekt?.nazwa === "parada" && id.startsWith("pierniczek-");
          const klasaLotu = ruch && miejsce ? (ruch.nazwa === "leci" ? "anim-lot-luk" : "anim-" + ruch.nazwa) : "";
          // lot sam: puls dotyku, błysk i mruganie są niżej w CSS i nadpisałyby jego animację
          const klasa = klasaLotu || [
            stan.mruga === id ? "anim-mruga" : "",
            podskok?.id === id ? "anim-podskok" : "",
            stan.swieci.includes(id) && !zebrana && !p.spokojny ? "anim-blysk" : "",
            zebrana ? (cel ? "anim-leci-do" : "anim-leci") : "",
            skacze ? "anim-skok" : "",
            podskakuje ? "anim-podskok" : "",
            reaguje ? "anim-r-" + id : "",
            wParadzie ? "anim-parada" : "",
          ]
            .join(" ")
            .trim();
          const oddycha = klasa === "" && p.dotykalny && !p.spokojny && p.szer <= 20;
          const dokadLotu = miejsce ?? cel;
          const lot = dokadLotu ? ({ ["--dx" as string]: dokadLotu.x - p.x, ["--dy" as string]: dokadLotu.y - p.y, ["--bonus" as string]: ruch ? ruch.sila : 0, ["--skala" as string]: miejsce ? miejsce.szer / p.szer : 1 } as React.CSSProperties) : {};
          return (
            <div
              key={id}
              className={celeRuchu.has(id) ? "przedmiot" : "przedmiot anim-pojawienie"}
              data-testid={"przedmiot-" + id}
              data-dotykalny={p.dotykalny}
              style={{ left: p.x + "%", top: p.y + "%", width: szer + "%", zIndex: p.z ?? Math.round(p.y), /* ozdoby (światła, chorągiewki) przepuszczają dotyk do zwierząt pod nimi */ pointerEvents: p.dotykalny || edycja ? undefined : "none", ...(edycja ? { outline: "2px dashed #3ddc84", touchAction: "none", cursor: "grab", opacity: stan.widoczne.includes(id) ? 1 : 0.55 } : {}) }}
              onPointerDown={
                edycja
                  ? przeciagaj
                  : p.dotykalny
                    ? (e) => {
                        e.stopPropagation();
                        onPrzedmiot(id);
                      }
                    : undefined
              }
            >
              {edycja && (
                <span style={{ position: "absolute", top: -18, left: 0, zIndex: 300, background: "rgba(0,0,0,0.75)", color: "#3ddc84", fontSize: 11, padding: "1px 4px", borderRadius: 4, whiteSpace: "nowrap", pointerEvents: "none" }}>
                  {id} {p.x}, {p.y}, szer {p.szer}
                </span>
              )}
              <div key={(podskok?.id === id ? "p" + podskok.n : "") + (skacze || podskakuje || reaguje || wParadzie || ruch ? ":s" + stan.efekt?.n : "")} className={oddycha ? "anim-kolysz" : klasa} style={{ width: (p.szer / szer) * 100 + "%", display: "flex", justifyContent: "center", position: "relative", animationDelay: oddycha ? -((id.length * 0.37) % 2.4) + "s" : wParadzie ? ([...id].reduce((s, c) => s + c.charCodeAt(0), 0) % 5) * 0.4 + "s" : undefined, ...lot }}>
                {p.cien && (
                  <div style={{ position: "absolute", left: "8%", right: "8%", bottom: "-4%", height: "16%", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,20,50,0.55), rgba(10,20,50,0) 70%)" }} />
                )}
                {p.obraz && <Obraz src={p.obraz} alt={p.podpis} />}
                {!p.obraz && p.zastepczy && (
                  <div data-testid={"zastepczy-" + id} style={{ width: "100%", aspectRatio: "1", border: "0.5vmin dashed #fff", borderRadius: "12%", background: "rgba(255,255,255,0.25)", color: "#fff", fontWeight: 700, fontSize: "min(2.6vw, 3.4dvh)", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "6%", textShadow: "0 1px 3px rgba(0,0,0,0.7)" }}>
                    {p.podpis}
                  </div>
                )}
                {edycja && (
                  <div
                    data-testid={"uchwyt-" + id}
                    onPointerDown={(e) => skaluj(e, id)}
                    style={{ position: "absolute", right: -8, bottom: -8, width: 18, height: 18, borderRadius: "50%", background: "#3ddc84", border: "2px solid #063", cursor: "nwse-resize", touchAction: "none", zIndex: 301 }}
                  />
                )}
              </div>
            </div>
          );
        })}
        {postacieSceny(scena).map((p) => (
          <Postac key={stan.scena + p.postac} postac={p.postac} poza={stan.poza[p.postac] ?? "idle"} mowi={stan.mowi === p.postac} ruchy={stan.mowi === p.postac ? stan.ruchy : null} x={p.x} wys={p.wys} dol={p.dol} />
        ))}
        {stan.iskry && misja.przedmioty[stan.iskry.id]?.scena === stan.scena && (
          <Iskry key={"iskry" + stan.iskry.n} x={misja.przedmioty[stan.iskry.id].x} y={misja.przedmioty[stan.iskry.id].y} />
        )}
        {stan.scena === "podworko" && stan.widoczne.some((id) => id.startsWith("bombka-")) && <Licznik misja={misja} zebrane={stan.zebrane.filter((z) => !z.dokad).map((z) => z.id)} />}
        {stan.slucha && (
          <div style={{ position: "absolute", bottom: "3%", right: "4%", zIndex: 90, fontSize: "min(10vw, 13dvh)", animation: "ucho 0.8s ease-in-out infinite" }} data-testid="ucho">
            👂
          </div>
        )}
        {stan.naklejka && <MegaNaklejka src={stan.naklejka} onDotyk={onNaklejka} />}
      </div>
    </div>
  );
}
