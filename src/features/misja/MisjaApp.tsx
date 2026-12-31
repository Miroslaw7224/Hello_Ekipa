"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { tekstMowy, type Misja, type Pozycje } from "@/contexts/bc_missions/schemas";
import { Dzwiek } from "@/lib/audio/dzwiek";
import { planDla } from "@/lib/ruchy/dobierzRuchy";
import ruchy from "@/content/ruchy.json";
import ruchyRobocze from "@/content/ruchy-robocze.json";
import { zWersja } from "@/lib/wersja";
import { PanelMikrofonu } from "./PanelMikrofonu";
import { Scena } from "./Scena";
import { Obraz } from "./Obraz";
import { EkranGlowny, RzadPostepu, TEMATY, WyborTematyki, type TematId } from "./Ekrany";
import { NakladkaUwag, PanelDev } from "./narzedziaDev";
import { DEV_DOSTEPNY } from "./trybDev";
import { pauzujStrone } from "./pauzaStrony";
import { ZegarMowy } from "./zegarMowy";
import { PasekGorny } from "./PasekGorny";
import { stanOdKroku, uruchomMisje, type Io, type Stan } from "./runner";
import { usePostep } from "./usePostep";

const BEZ_ZMIAN: Pozycje = {};

/** Tyle dużych kart mieści się w jednym rzędzie; przy większej liczbie bajek karty są małe i stoją w siatce. */
const DUZYCH_KART = 4;

/** Karta wyboru przygody na ekranie startu: tło sceny, postać i znak ▶; bez tekstu potrzebnego do grania. */
function KartaPrzygody({
  misja,
  testid,
  ukonczona,
  mala,
  onStart,
}: {
  misja: Misja;
  testid: string;
  ukonczona: boolean;
  mala: boolean;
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
        width: mala ? "min(24vmin, 17vw)" : "min(42vmin, 22vw)",
        height: mala ? "23vmin" : "min(52vmin, 27vw)",
        borderRadius: mala ? "3vmin" : "4vmin",
        border: `${mala ? 0.8 : 1.2}vmin solid #ffd54a`,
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
      {ukonczona && (
        <div
          data-testid={testid + "-ukonczona"}
          style={{ position: "absolute", top: "4%", left: "6%", fontSize: mala ? "4.5vmin" : "6vmin", zIndex: 2 }}
        >
          ⭐
        </div>
      )}
      <div
        style={{
          position: "absolute",
          top: "4%",
          right: "6%",
          width: mala ? "6.5vmin" : "11vmin",
          height: mala ? "6.5vmin" : "11vmin",
          borderRadius: "50%",
          background: "#e53935",
          color: "white",
          fontSize: mala ? "3.4vmin" : "6vmin",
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
          padding: mala ? "0.6vmin" : "1vmin",
          background: "rgba(0,0,0,0.5)",
          color: "white",
          fontSize: mala ? "1.9vmin" : "2.4vmin",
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

export function MisjaApp({
  misje,
  tematy,
  szybko = false,
  odKroku,
}: {
  misje: Misja[];
  /** Id bajek każdego tematu; temat bez bajek jest na ekranie wyboru „wkrótce”. */
  tematy: Partial<Record<TematId, string[]>>;
  szybko?: boolean;
  /** Tylko lokalnie (link z Redakcji): od razu wybór bajki, start od tego kroku (od 0) i włączony DEV. */
  odKroku?: number;
}) {
  // Tryb deweloperski: przycisk DEV u góry, tylko lokalnie (DEV_DOSTEPNY); na produkcji go nie ma. Po odświeżeniu strony wyłącza się.
  const [dev, setDevStan] = useState(odKroku !== undefined);
  const devRef = useRef(odKroku !== undefined);
  const ustawDev = (v: boolean) => {
    devRef.current = v;
    setDevStan(v);
  };
  const [misja, setMisja] = useState<Misja>(misje[0]);
  const [temat, setTemat] = useState<TematId>("swieta");
  const misjeTematu = misje.filter((m) => tematy[temat]?.includes(m.id));
  const opisTematu = TEMATY.find((t) => t.id === temat);
  // Tryb deweloperski „przesuwaj”: pozycje zmienione ręką (jeszcze niezapisane) nakładają się na misję tylko w widoku sceny.
  const [edycja, setEdycja] = useState(false);
  // Osobno dla każdej bajki: zapis wysyła tylko przedmioty otwartej bajki (serwer odrzuca całość, gdy trafi się obcy).
  const [pozycjeBajek, setPozycjeBajek] = useState<Record<string, Pozycje>>({});
  const pozycje = pozycjeBajek[misja.id] ?? BEZ_ZMIAN;
  const zapisane = useRef<Record<string, Misja["przedmioty"]>>({}); // `misje` ze strony są sprzed zapisu
  const [komunikatEdycji, setKomunikatEdycji] = useState("");
  const misjaWidok = useMemo<Misja>(
    () => ({ ...misja, przedmioty: Object.fromEntries(Object.entries(misja.przedmioty).map(([id, p]) => [id, pozycje[id] ? { ...p, ...pozycje[id] } : p])) }),
    [misja, pozycje],
  );
  const zapiszPozycje = async () => {
    setKomunikatEdycji("zapisuję…");
    const odp = await fetch("/api/missions/" + misja.id, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ pozycje }) }).catch(() => null);
    if (odp?.ok) {
      setKomunikatEdycji("zapisano");
      setMisja((m) => ({ ...m, przedmioty: misjaWidok.przedmioty }));
      zapisane.current[misja.id] = misjaWidok.przedmioty;
      setPozycjeBajek((z) => ({ ...z, [misja.id]: BEZ_ZMIAN }));
    } else setKomunikatEdycji("błąd zapisu: " + ((await odp?.json().catch(() => null))?.blad ?? odp?.status ?? "brak połączenia"));
  };
  const dzwiek = useRef<Dzwiek | null>(null);
  const zegarMowy = useCallback(() => dzwiek.current?.pozycjaMowy() ?? null, []);
  // Pauza deweloperska (pasek DEV i nakładka uwag): dźwięk, wideo i animacje stają; null = bajka gra.
  const wznowStrone = useRef<(() => void) | null>(null);
  const [pauza, setPauza] = useState(false);
  const ustawPauze = (v: boolean) => {
    if (v === !!wznowStrone.current) return;
    if (v) {
      dzwiek.current?.pauzaDev();
      wznowStrone.current = pauzujStrone();
    } else {
      wznowStrone.current?.();
      wznowStrone.current = null;
      dzwiek.current?.koniecPauzyDev();
    }
    setPauza(v);
  };
  /** Tryb deweloperski: przewija bieżącą kwestię; w pauzie kukiełka rysuje się jeszcze chwilę, żeby pokazać nowe miejsce. */
  const przewin = (sek: number) => {
    if (dzwiek.current?.przewin(sek)) document.documentElement.dataset.przewin = String(Date.now());
  };
  const dotyk = useRef<((id: string | null) => void) | null>(null);
  const przerwano = useRef(false);
  const [faza, setFaza] = useState<"glowna" | "tematy" | "przygody" | "gra">(odKroku === undefined ? "glowna" : "przygody");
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

  const { ukonczone, zapisz } = usePostep();
  const [cisza, setCisza] = useState(false);
  const dz = () => {
    const d = (dzwiek.current ??= new Dzwiek({ szybko }));
    d.cisza = cisza;
    return d;
  };
  const przelaczCisze = () => {
    setCisza(!cisza);
    if (dzwiek.current) dzwiek.current.cisza = !cisza;
  };
  useEffect(() => {
    if (faza === "gra" && stan.koniec) zapisz(misja.id);
  }, [faza, stan.koniec, misja.id, zapisz]);

  /** Io jednego biegu bajki; po skoku lub wyjściu do menu stary bieg staje się „nieaktualny” i niczego już nie zmienia. */
  const zbudujIo = (d: Dzwiek, moj: number, bajka: Misja): Io => {
    const aktualny = () => moj === bieg.current;
    return {
      mow: async (postac, mowa) => {
        if (!aktualny()) return;
        setStan((s) => ({ ...s, mowi: postac }));
        await d.mow(postac, mowa, (seg, startMs) => {
          if (aktualny()) setStan((s) => ({ ...s, ruchy: { n: (s.ruchy?.n ?? 0) + 1, plan: planDla(bajka.glosy === "robocze" ? ruchyRobocze : ruchy, seg.rola, seg.jez, seg.tekst), startMs } }));
        });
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
      odglos: (nazwa) => (aktualny() ? d.odglos(nazwa) : Promise.resolve()),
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

  const start = (karta: Misja) => {
    const wybrana = { ...karta, przedmioty: zapisane.current[karta.id] ?? karta.przedmioty };
    setKomunikatEdycji("");
    // Dotyk karty przygody: dźwięk i mikrofon w jednym geście (Safari), potem dopiero misja.
    const d = dz();
    d.robocze = wybrana.glosy === "robocze";
    const mikrofon = d.start();
    d.przygotujOdglosy([...Object.values(wybrana.przedmioty), ...wybrana.kroki].flatMap((x) => x.odglos ?? []));
    const moj = ++bieg.current;
    setMisja(wybrana);
    const od = odKroku ?? 0;
    setStan(stanOdKroku(wybrana, od));
    setKrok(od);
    setFaza("gra");
    const io = zbudujIo(d, moj, wybrana); // nie `misja`: stan z setMisja jest tu jeszcze stary
    void Promise.race([
      mikrofon,
      new Promise((r) => setTimeout(r, 20000)),
    ]).then(() => {
      if (moj !== bieg.current) return;
      setMikOk(d.mikrofonDziala);
      return uruchomMisje(wybrana, io, od);
    });
  };

  /** Przerywa bieg bajki (mowę, oczekiwanie na dotyk) i unieważnia go. */
  const przerwijBieg = () => {
    ustawPauze(false);
    bieg.current++;
    dzwiek.current?.zatrzymaj();
    dotyk.current?.(null);
  };

  const doMenu = () => {
    przerwijBieg();
    setStan(stanOdKroku(misje[0], 0));
    setFaza("glowna");
  };

  /** Koniec bajki (dotyk naklejki albo przycisku 📚): powrót do wyboru bajek. */
  const doBajek = () => {
    przerwijBieg();
    setStan(stanOdKroku(misje[0], 0));
    setFaza("przygody");
  };

  /** Tryb deweloperski: bajka startuje od wskazanego kroku, ze stanem sceny „jakby poprzednie już się odbyły”. */
  const skocz = (i: number) => {
    przerwijBieg();
    const moj = bieg.current;
    setStan(stanOdKroku(misja, i));
    setKrok(i);
    void uruchomMisje(misja, zbudujIo(dz(), moj, misja), i);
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
      </div>{DEV_DOSTEPNY && (
        <button
          data-testid="przycisk-dev"
          onPointerDown={() => ustawDev(!dev)}
          style={{ position: "fixed", top: 8, left: "50%", transform: "translateX(-50%)", zIndex: 121, background: dev ? "rgba(61,220,132,0.9)" : "rgba(0,0,0,0.45)", color: dev ? "black" : "white", fontWeight: 700, padding: "0.4vmin 1.6vmin", borderRadius: 999, fontSize: "2.2vmin", border: "1px solid rgba(255,255,255,0.5)" }}
        >
          DEV {dev ? "wł." : "wył."}
        </button>
      )}
      {(faza === "przygody" || faza === "gra") && (
        <PasekGorny
          naDom={doMenu}
          przytrzymaj={faza === "gra"}
          wstecz={faza === "przygody" ? () => setFaza("tematy") : undefined}
          etykieta={faza === "przygody" && opisTematu ? `${opisTematu.ikona} ${opisTematu.nazwa}` : undefined}
          kolorEtykiety={opisTematu?.kolor}
        />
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
          przewin={przewin}
          pauza={pauza}
          ustawPauze={ustawPauze}
          edycja={edycja}
          ustawEdycje={setEdycja}
          zmienione={Object.keys(pozycje).length}
          zapisz={zapiszPozycje}
          komunikat={komunikatEdycji}
        />
      )}
      {dev && faza === "gra" && (
        <NakladkaUwag
          pauza={pauza}
          ustawPauze={ustawPauze}
          krok={krok}
          liczbaKrokow={misja.kroki.length}
          opisKroku={(i) => { const k = misja.kroki[i]; if (!k) return ""; const m = k.typ === "kwestia" ? k.mowa : k.polecenie; return `krok ${i + 1}/${misja.kroki.length} · ${k.scena} · ${tekstMowy(m).slice(0, 60)}`; }}
          skocz={skocz}
          kontekst={() => ({ misja: misja.id, krok, trescKroku: misja.kroki[krok], mowi: stan.mowi, scena: misja.kroki[krok]?.scena, planRuchow: stan.ruchy ?? null, adres: location.href })}
        />
      )}
      {panel && (
        <PanelMikrofonu dzwiek={dz()} zamknij={() => setPanel(false)} />
      )}
      {faza === "glowna" ? (
        <EkranGlowny naGraj={() => setFaza("tematy")} bajki={misje.map((m) => ({ id: m.id, tytul: m.tytul }))} ukonczone={ukonczone} cisza={cisza} przelaczCisze={przelaczCisze} otworzRodzica={() => setPanel(true)} />
      ) : faza === "tematy" ? (
        <WyborTematyki
          naTemat={(id) => {
            setTemat(id);
            setFaza("przygody");
          }}
          wstecz={() => setFaza("glowna")}
          liczbyBajek={Object.fromEntries(Object.entries(tematy).map(([id, bajki]) => [id, bajki.length]))}
          cisza={cisza} przelaczCisze={przelaczCisze} />
      ) : faza === "przygody" ? (
        <div
          className="ramka"
          style={{
            background: `url(${zWersja(temat === "swieta" ? "/tla/wybor.jpg" : "/tla/tematy.jpg")}) center / cover`,
          }}
          data-testid="wybor-przygody"
        >
          <div style={misjeTematu.length > DUZYCH_KART ? { display: "grid", gridTemplateColumns: "repeat(5, auto)", gap: "1.4vmin", marginBottom: "5vmin" } : { display: "flex", gap: "2.4vw" }}>
            {misjeTematu.map((m) => (
              <KartaPrzygody
                key={m.id}
                misja={m}
                testid={testidKarty(m)}
                ukonczona={ukonczone.includes(m.id)}
                mala={misjeTematu.length > DUZYCH_KART}
                onStart={() => start(m)}
              />
            ))}
          </div>
          <RzadPostepu idBajek={misjeTematu.map((m) => m.id)} ukonczone={ukonczone} />
        </div>
      ) : (
        <>
          <ZegarMowy.Provider value={zegarMowy}>
          <Scena
            misja={misjaWidok}
            edycja={edycja && dev ? { zmien: (id, zmiana) => setPozycjeBajek((z) => ({ ...z, [misja.id]: { ...z[misja.id], [id]: { ...z[misja.id]?.[id], ...zmiana } } })) } : undefined}
            stan={stan}
            podskok={podskok}
            onPrzedmiot={naPrzedmiot}
            onTlo={naTlo}
            onNaklejka={doBajek}
          />
          </ZegarMowy.Provider>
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
              onPointerDown={() => start(misja)}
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
          {stan.koniec && !stan.naklejka && (
            <button
              aria-label="wybór bajek"
              data-testid="do-bajek"
              onPointerDown={doBajek}
              style={{
                position: "fixed",
                right: 14,
                bottom: 14,
                zIndex: 110,
                fontSize: "11vmin",
                lineHeight: 1,
                background: "rgba(255,255,255,0.95)",
                border: "0.8vmin solid #ffd54a",
                borderRadius: "50%",
                width: "20vmin",
                height: "20vmin",
                animation: "mega-puls 1.8s ease-in-out infinite",
              }}
            >
              📚
            </button>
          )}
        </>
      )}
    </>
  );
}
