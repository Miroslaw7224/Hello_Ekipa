"use client";
import type { Misja } from "@/contexts/bc_missions/schemas";
import type { Stan } from "./runner";
import { Obraz } from "./Obraz";
import { Postac } from "./Postac";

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

interface Props {
  misja: Misja;
  stan: Stan;
  podskok: { id: string; n: number } | null;
  onPrzedmiot: (id: string) => void;
  onTlo: () => void;
}

export function Scena({ misja, stan, podskok, onPrzedmiot, onTlo }: Props) {
  const scena = misja.sceny[stan.scena];
  const idy = stan.widoczne.filter((id) => misja.przedmioty[id].scena === stan.scena);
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
          const klasa = [
            stan.mruga === id ? "anim-mruga" : "",
            podskok?.id === id ? "anim-podskok" : "",
            stan.swieci.includes(id) && !zebrana ? "anim-blysk" : "",
            zebrana ? (cel ? "anim-leci-do" : "anim-leci") : "",
            skacze ? "anim-skok" : "",
            podskakuje ? "anim-podskok" : "",
          ]
            .join(" ")
            .trim();
          const oddycha = klasa === "" && p.dotykalny && p.szer <= 20;
          const lot = cel ? ({ ["--dx" as string]: cel.x - p.x, ["--dy" as string]: cel.y - p.y } as React.CSSProperties) : {};
          return (
            <div
              key={id + (podskok?.id === id ? ":" + podskok.n : "") + (skacze || podskakuje ? ":s" + stan.efekt?.n : "")}
              className="przedmiot anim-pojawienie"
              data-testid={"przedmiot-" + id}
              data-dotykalny={p.dotykalny}
              style={{ left: p.x + "%", top: p.y + "%", width: szer + "%", zIndex: Math.round(p.y) }}
              onPointerDown={
                p.dotykalny
                  ? (e) => {
                      e.stopPropagation();
                      onPrzedmiot(id);
                    }
                  : undefined
              }
            >
              <div className={oddycha ? "anim-kolysz" : klasa} style={{ width: (p.szer / szer) * 100 + "%", display: "flex", justifyContent: "center", position: "relative", animationDelay: oddycha ? -((id.length * 0.37) % 2.4) + "s" : undefined, ...lot }}>
                {p.cien && (
                  <div style={{ position: "absolute", left: "8%", right: "8%", bottom: "-4%", height: "16%", borderRadius: "50%", background: "radial-gradient(ellipse, rgba(10,20,50,0.55), rgba(10,20,50,0) 70%)" }} />
                )}
                {p.obraz && <Obraz src={p.obraz} alt={p.podpis} />}
              </div>
            </div>
          );
        })}
        <Postac
          key={stan.scena}
          postac={scena.postac}
          poza={stan.poza[scena.postac] ?? "idle"}
          mowi={stan.mowi === scena.postac}
          x={scena.postacX}
          wys={scena.postacWys}
        />
        {stan.iskry && misja.przedmioty[stan.iskry.id]?.scena === stan.scena && (
          <Iskry key={"iskry" + stan.iskry.n} x={misja.przedmioty[stan.iskry.id].x} y={misja.przedmioty[stan.iskry.id].y} />
        )}
        {stan.scena === "podworko" && stan.widoczne.some((id) => id.startsWith("bombka-")) && <Licznik misja={misja} zebrane={stan.zebrane.filter((z) => !z.dokad).map((z) => z.id)} />}
        {stan.slucha && (
          <div style={{ position: "absolute", bottom: "3%", right: "4%", zIndex: 90, fontSize: "min(10vw, 13dvh)", animation: "ucho 0.8s ease-in-out infinite" }} data-testid="ucho">
            👂
          </div>
        )}
        {stan.naklejka && (
          <div style={{ position: "absolute", inset: 0, zIndex: 95, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.35)" }}>
            <div className="anim-pojawienie anim-blysk" data-testid="naklejka" style={{ width: "42%", aspectRatio: "1", borderRadius: "50%", background: "white", border: "1.2vmin solid #ffd54a", display: "flex", alignItems: "center", justifyContent: "center", padding: "4%" }}>
              <Obraz src={stan.naklejka} zapasowy="/przedmioty/choinka.png" alt="naklejka" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
