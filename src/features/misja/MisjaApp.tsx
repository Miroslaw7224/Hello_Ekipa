"use client";
import { useEffect, useRef, useState } from "react";
import type { Misja } from "@/contexts/bc_missions/schemas";
import { Dzwiek } from "@/lib/audio/dzwiek";
import { PanelMikrofonu } from "./PanelMikrofonu";
import { Scena } from "./Scena";
import { Obraz } from "./Obraz";
import { PanelDev } from "./PanelDev";
import { PasekGorny } from "./PasekGorny";
import { stanOdKroku, uruchomMisje, type Io, type Stan } from "./runner";

const BRAMKA_MS = 3000;

function BramkaRodzica({ otworz }: { otworz: () => void }) {
  const zegar = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => {
    if (zegar.current) clearTimeout(zegar.current);
    zegar.current = null;
  };
  return (
    <div
      data-testid="bramka-rodzica"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: 90,
        height: 90,
        zIndex: 120,
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        stop();
        zegar.current = setTimeout(otworz, BRAMKA_MS);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
    />
  );
}

/** Karta wyboru przygody na ekranie startu: tło sceny, postać i znak ▶; bez tekstu potrzebnego do grania. */
function KartaPrzygody({
  misja,
  testid,
  onStart,
}: {
  misja: Misja;
  testid: string;
  onStart: () => void;
}) {
  const scena = misja.kroki[0].scena;
  const sc = misja.sceny[scena];
  const napis = misja.tytul;
  return (
    <button
      data-testid={testid}
      aria-label={napis}
      onPointerDown={onStart}
      style={{
        position: "relative",
        overflow: "hidden",
        width: "min(42vmin, 22vw)",
        height: "min(52vmin, 27vw)",
        borderRadius: "4vmin",
        border: "1.2vmin solid #ffd54a",
        boxShadow: "0 0 30px rgba(255,213,74,0.55)",
        padding: 0,
        background: "#0b1530",
      }}
    >
      <div style={{ position: "absolute", inset: 0 }}>
        <Obraz src={sc.tlo} alt={scena} className="karta-tlo" />
      </div>
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: "6%",
          transform: "translateX(-50%)",
          height: "78%",
        }}
      >
        <Obraz
          src={`/postacie/${sc.postac}/idle.png`}
          alt={sc.postac}
          className="karta-postac"
        />
      </div>
      <div
        style={{
          position: "absolute",
          top: "4%",
          right: "6%",
          width: "11vmin",
          height: "11vmin",
          borderRadius: "50%",
          background: "#e53935",
          color: "white",
          fontSize: "6vmin",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "0.8vmin solid #ffd54a",
        }}
      >
        ▶
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          padding: "1vmin",
          background: "rgba(0,0,0,0.5)",
          color: "white",
          fontSize: "2.4vmin",
          fontWeight: 700,
        }}
      >
        {napis}
      </div>
    </button>
  );
}

/** Testid karty: pierwsza bajka (pokój) to "start", pozostałe "start-<nazwa>". */
function testidKarty(misja: Misja): string {
  return misja.id === "bajka-pokoj"
    ? "start"
    : "start-" + misja.id.replace(/^bajka-/, "");
}

/** Kafelek menu głównego: bez ramki i bez własnego tła (tło menu jest jedno), stroik i napis na środku; dopiero po wejściu widać cztery bajki. */
function KafelekSwiateczne({ onWejdz }: { onWejdz: () => void }) {
  return (
    <button
      data-testid="kafelek-swiateczne"
      aria-label="Świąteczne przygody"
      onPointerDown={onWejdz}
      style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1vmin", background: "none", border: "none", padding: 0 }}
    >
      <div style={{ width: "min(52vmin, 30vw)", filter: "drop-shadow(0 0 3vmin rgba(255,213,74,0.55))" }}>
        <Obraz src="/przedmioty/stroik-swiateczny.png" alt="stroik" className="karta-postac" />
      </div>
      <div style={{ color: "white", fontSize: "7vmin", fontWeight: 800, textShadow: "0 0 1.2vmin #000, 0 0.4vmin 1.2vmin #000, 0 0 3vmin rgba(0,0,0,0.8)" }}>Świąteczne przygody</div>
    </button>
  );
}

export function MisjaApp({
  misje,
  szybko = false,
}: {
  misje: Misja[];
  szybko?: boolean;
}) {
  // Tryb deweloperski włącza się kodem w ekranie dla rodzica (przytrzymanie rogu); po odświeżeniu strony wyłącza się.
  const [dev, setDevStan] = useState(false);
  const devRef = useRef(false);
  const ustawDev = (v: boolean) => {
    devRef.current = v;
    setDevStan(v);
  };
  const [misja, setMisja] = useState<Misja>(misje[0]);
  const dzwiek = useRef<Dzwiek | null>(null);
  const dotyk = useRef<((id: string | null) => void) | null>(null);
  const przerwano = useRef(false);
  const [faza, setFaza] = useState<"menu" | "przygody" | "gra">("menu");
  const bieg = useRef(0); // numer biegu bajki: skok do kroku albo wyjście do menu unieważnia poprzedni bieg
  const pomijajRef = useRef(true);
  const [pomijaj, setPomijaj] = useState(true);
  const [krok, setKrok] = useState(0);
  const [stan, setStan] = useState<Stan>(() => stanOdKroku(misja, 0));
  const [mikOk, setMikOk] = useState(true);
  const [panel, setPanel] = useState(false);
  const [podskok, setPodskok] = useState<{ id: string; n: number } | null>(
    null,
  );

  useEffect(() => {
    przerwano.current = false; // Strict Mode montuje, odmontowuje i montuje ponownie
    return () => {
      przerwano.current = true;
      dzwiek.current?.zatrzymaj();
    };
  }, []);

  useEffect(() => {
    if (faza !== "gra") return;
    const i = setInterval(
      () => setMikOk(dzwiek.current?.mikrofonDziala ?? false),
      1500,
    );
    return () => clearInterval(i);
  }, [faza]);

  const dz = () => (dzwiek.current ??= new Dzwiek({ szybko }));

  /** Io jednego biegu bajki; po skoku lub wyjściu do menu stary bieg staje się „nieaktualny” i niczego już nie zmienia. */
  const zbudujIo = (d: Dzwiek, moj: number): Io => {
    const aktualny = () => moj === bieg.current;
    return {
      mow: async (postac, mowa) => {
        if (!aktualny()) return;
        setStan((s) => ({ ...s, mowi: postac }));
        await d.mow(postac, mowa);
        if (aktualny()) setStan((s) => ({ ...s, mowi: null }));
      },
      stan: (z) => {
        if (aktualny())
          setStan((s) => ({ ...s, ...(typeof z === "function" ? z(s) : z) }));
      },
      czekajNaDotyk: (ms) =>
        new Promise((resolve) => {
          if (!aktualny()) return resolve(null);
          const zegar = setTimeout(
            () => {
              dotyk.current = null;
              resolve(null);
            },
            szybko ? ms / 10 : ms,
          );
          dotyk.current = (id) => {
            clearTimeout(zegar);
            dotyk.current = null;
            resolve(id);
          };
        }),
      dzwiek: (nazwa) => d.efekt(nazwa),
      sluchaj: (ms) => d.sluchaj(ms),
      mikrofon: () => d.mikrofonDziala,
      pauza: (ms) => new Promise((r) => setTimeout(r, szybko ? ms / 10 : ms)),
      przerwano: () => przerwano.current || !aktualny(),
      pomijajDziecko: () => devRef.current && pomijajRef.current,
      krok: (i) => {
        if (aktualny()) setKrok(i);
      },
    };
  };

  const start = (wybrana: Misja) => {
    // Dotyk karty przygody: dźwięk i mikrofon w jednym geście (Safari), potem dopiero misja.
    const d = dz();
    const mikrofon = d.start();
    const moj = ++bieg.current;
    setMisja(wybrana);
    setStan(stanOdKroku(wybrana, 0));
    setKrok(0);
    setFaza("gra");
    const io = zbudujIo(d, moj);
    void Promise.race([
      mikrofon,
      new Promise((r) => setTimeout(r, 20000)),
    ]).then(() => {
      if (moj !== bieg.current) return;
      setMikOk(d.mikrofonDziala);
      return uruchomMisje(wybrana, io);
    });
  };

  /** Przerywa bieg bajki (mowę, oczekiwanie na dotyk) i unieważnia go. */
  const przerwijBieg = () => {
    bieg.current++;
    dzwiek.current?.zatrzymaj();
    dotyk.current?.(null);
  };

  const doMenu = () => {
    przerwijBieg();
    setStan(stanOdKroku(misje[0], 0));
    setFaza("menu");
  };

  /** Tryb deweloperski: bajka startuje od wskazanego kroku, ze stanem sceny „jakby poprzednie już się odbyły”. */
  const skocz = (i: number) => {
    przerwijBieg();
    const moj = bieg.current;
    setStan(stanOdKroku(misja, i));
    setKrok(i);
    void uruchomMisje(misja, zbudujIo(dz(), moj), i);
  };

  const naPrzedmiot = (id: string) => {
    if (!dotyk.current) return; // dotyk w trakcie kwestii i okna słuchania jest ignorowany
    setPodskok((p) => ({ id, n: (p?.n ?? 0) + 1 }));
    dzwiek.current?.efekt("pop");
    dotyk.current(id);
  };
  const naTlo = () => {
    dzwiek.current?.dotyk(); // stuknięcie palcem to nie mowa: nasłuch wstrzymany na chwilę
    dotyk.current?.("tlo");
  };

  return (
    <>
      <div className="obrot" aria-hidden>
        📱↻
      </div>
      <BramkaRodzica otworz={() => setPanel(true)} />
      {dev && faza !== "gra" && (
        <div
          data-testid="znacznik-dev"
          style={{ position: "fixed", top: 8, left: "50%", transform: "translateX(-50%)", zIndex: 106, background: "rgba(61,220,132,0.85)", color: "black", fontWeight: 700, padding: "0.4vmin 1.6vmin", borderRadius: 999, fontSize: "2.4vmin", pointerEvents: "none" }}
        >
          DEV włączony
        </div>
      )}
      {faza !== "menu" && (
        <PasekGorny naMenu={doMenu} przytrzymaj={faza === "gra"} />
      )}
      {dev && faza === "gra" && (
        <PanelDev
          misja={misja}
          krok={krok}
          pomijaj={pomijaj}
          ustawPomijaj={(v) => {
            pomijajRef.current = v;
            setPomijaj(v);
          }}
          skocz={skocz}
        />
      )}
      {panel && (
        <PanelMikrofonu dzwiek={dz()} zamknij={() => setPanel(false)} dev={dev} ustawDev={ustawDev} />
      )}
      {faza === "menu" ? (
        <div
          className="ramka"
          style={{ background: "url(/tla/wybor.jpg) center / cover" }}
          data-testid="menu-glowne"
        >
          <KafelekSwiateczne onWejdz={() => setFaza("przygody")}
          />
        </div>
      ) : faza === "przygody" ? (
        <div
          className="ramka"
          style={{
            background: "url(/tla/wybor.jpg) center / cover",
            gap: "2.4vw",
          }}
          data-testid="wybor-przygody"
        >
          {misje.map((m) => (
            <KartaPrzygody
              key={m.id}
              misja={m}
              testid={testidKarty(m)}
              onStart={() => start(m)}
            />
          ))}
        </div>
      ) : (
        <>
          <Scena
            misja={misja}
            stan={stan}
            podskok={podskok}
            onPrzedmiot={naPrzedmiot}
            onTlo={naTlo}
            onNaklejka={() => {
              przerwijBieg();
              setStan(stanOdKroku(misje[0], 0));
              setFaza("przygody");
            }}
          />
          {!mikOk && (
            <div
              title="mikrofon nie działa"
              data-testid="brak-mikrofonu"
              style={{
                position: "fixed",
                left: 8,
                bottom: 8,
                zIndex: 110,
                opacity: 0.6,
                fontSize: 28,
              }}
            >
              🎙️✖
            </div>
          )}
          {stan.koniec && (
            <button
              aria-label="jeszcze raz"
              data-testid="jeszcze-raz"
              onPointerDown={() => location.reload()}
              style={{
                position: "fixed",
                left: 14,
                bottom: 14,
                zIndex: 110,
                fontSize: "9vmin",
                background: "rgba(255,255,255,0.85)",
                borderRadius: "50%",
                width: "14vmin",
                height: "14vmin",
              }}
            >
              ↻
            </button>
          )}
        </>
      )}
    </>
  );
}
