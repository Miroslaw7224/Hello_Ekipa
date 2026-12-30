import { zWersja } from "../wersja";
import { sciezkaGlosuRoboczego, sciezkaGlosuZRoli, sciezkaOdglosu, type Jezyk } from "./sciezka";
import { granicaMowy } from "./ciszaBrzegowa";
import { stworzDetektor, type DetektorGlosu } from "./detektorGlosu";
import { oknoSluchania, type WynikOkna } from "./oknoSluchania";
import { wczytajProg } from "./prog";
import { pozycjaPoPrzewinieciu } from "./przewin";

type Rola = "pip" | "mumbo";
type AC = typeof AudioContext;

/** Wołane, gdy zaczyna się głos jednego segmentu; `startMs` = ile ciszy z początku nagrania pominięto. */
export type NaSegment = (seg: { rola: Rola; jez: Jezyk; tekst: string }, startMs: number) => void;

export interface OpcjeDzwieku {
  /** Tryb testów: kwestie kończą się od razu, okna słuchania są krótkie. */
  szybko?: boolean;
}

/**
 * Cały dźwięk gry: jeden AudioContext (tworzony w dotyku ▶), głos postaci (mp3 albo speechSynthesis)
 * i mikrofon tylko do pomiaru głośności. Nic nie jest nagrywane ani wysyłane.
 */
export class Dzwiek {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private bufor: Float32Array<ArrayBuffer> | null = null;
  private strumien: MediaStream | null = null;
  private zrodlo: AudioBufferSourceNode | null = null;
  /** Bieżące nagranie mowy (zegar dla ust i gestów kukiełki); null, gdy nikt nie mówi z mp3. */
  private mowa: { klucz: string; startCtx: number; odSek: number } | null = null;
  /** Segment mowy z mp3, który właśnie gra (dla przewijania w trybie deweloperskim). */
  private segment: { buf: AudioBuffer; od: number; do: number; klucz: string; fin: () => void; ustawZegar: (ms: number) => void } | null = null;

  /** Pozycja w nagraniu mowy (ms od początku pliku) albo null. Stoi razem z pauzą (suspend), bo liczy z czasu AudioContext. */
  pozycjaMowy(): { klucz: string; ms: number } | null {
    if (!this.mowa || !this.ctx) return null;
    return { klucz: this.mowa.klucz, ms: Math.round((this.ctx.currentTime - this.mowa.startCtx + this.mowa.odSek) * 1000) };
  }
  readonly detektor: DetektorGlosu;
  mikrofonDziala = false;
  /** Przycisk głośnika: bez dźwięku efektów i głosu (tekst bajki dalej płynie swoim tempem). */
  cisza = false;
  /** Bajka z głosami roboczymi: najpierw nagrania z lokalnego modelu, żeby w jednej bajce nie mieszały się dwa głosy tej samej postaci. */
  robocze = false;
  /** Rośnie przy każdym zatrzymaniu: przerwana wypowiedź nie mówi dalszych segmentów. */
  private generacja = 0;

  constructor(private readonly opcje: OpcjeDzwieku = {}) {
    this.detektor = stworzDetektor({
      prog: wczytajProg(
        typeof localStorage === "undefined" ? null : localStorage,
      ),
    });
  }

  /** Wołać synchronicznie z dotyku ▶ (Safari): dźwięk i mikrofon w jednym geście. */
  start(): Promise<void> {
    if (!this.ctx) {
      const Konstruktor: AC =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext: AC }).webkitAudioContext;
      this.ctx = new Konstruktor();
      this.odblokujDzwiek(this.ctx);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") void this.wznow();
      });
    }
    void this.ctx.resume();
    return this.uruchomMikrofon();
  }

  private odblokujDzwiek(ctx: AudioContext) {
    const zrodlo = ctx.createBufferSource();
    zrodlo.buffer = ctx.createBuffer(1, 1, 22050);
    zrodlo.connect(ctx.destination);
    zrodlo.start(0);
    if ("speechSynthesis" in window) {
      const pusta = new SpeechSynthesisUtterance("");
      pusta.lang = "en-US";
      window.speechSynthesis.speak(pusta);
    }
  }

  private async uruchomMikrofon(): Promise<void> {
    if (this.mikrofonDziala || !this.ctx) return;
    if (!navigator.mediaDevices?.getUserMedia) return;
    try {
      this.strumien = await navigator.mediaDevices.getUserMedia({
        audio: {
          autoGainControl: false,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      const zrodlo = this.ctx.createMediaStreamSource(this.strumien);
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 1024;
      this.bufor = new Float32Array(this.analyser.fftSize);
      zrodlo.connect(this.analyser); // nie łączymy z głośnikiem: mikrofon nie jest odsłuchiwany
      this.mikrofonDziala = true;
    } catch {
      this.mikrofonDziala = false;
    }
  }

  /** Po powrocie do Safari: wznawia dźwięk i sprawdza mikrofon; gdy się nie da, gra działa jak bez mikrofonu. */
  async wznow(): Promise<void> {
    await this.ctx?.resume().catch(() => undefined);
    const sciezka = this.strumien?.getAudioTracks()[0];
    if (this.mikrofonDziala && (!sciezka || sciezka.readyState !== "live")) {
      this.mikrofonDziala = false;
      this.strumien = null;
      await this.uruchomMikrofon();
    }
  }

  /** Bieżąca głośność 0..1 (RMS), 0 bez mikrofonu. */
  poziom = (): number => {
    if (!this.analyser || !this.bufor) return 0;
    this.analyser.getFloatTimeDomainData(this.bufor);
    let suma = 0;
    for (const v of this.bufor) suma += v * v;
    return Math.sqrt(suma / this.bufor.length);
  };

  dotyk(): void {
    void this.ctx?.resume();
    this.detektor.dotyk(performance.now());
  }

  sluchaj(ms: number): Promise<WynikOkna> {
    return oknoSluchania(
      {
        prog: this.detektor.prog(),
        detektor: this.detektor,
        poziom: this.poziom,
        teraz: () => performance.now(),
        czekaj: (m) => new Promise((r) => setTimeout(r, m)),
      },
      this.opcje.szybko ? Math.min(ms, 120) : ms,
    );
  }

  /** Krótkie dźwięki efektów syntezowane w locie (bez plików): pop przy dotyku, ding przy nagrodzie, magia przy czarach. */
  efekt(nazwa: "pop" | "ding" | "magia"): void {
    const ctx = this.ctx;
    if (!ctx || this.opcje.szybko || this.cisza) return;
    const ton = (
      od: number,
      do_: number,
      start: number,
      czas: number,
      typ: OscillatorType,
      glosnosc: number,
    ) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t0 = ctx.currentTime + start;
      o.type = typ;
      o.frequency.setValueAtTime(od, t0);
      o.frequency.exponentialRampToValueAtTime(do_, t0 + czas);
      g.gain.setValueAtTime(glosnosc, t0);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + czas);
      o.connect(g).connect(ctx.destination);
      o.start(t0);
      o.stop(t0 + czas + 0.05);
    };
    if (nazwa === "pop") ton(700, 300, 0, 0.09, "sine", 0.25);
    if (nazwa === "ding") {
      ton(880, 880, 0, 0.5, "sine", 0.22);
      ton(1320, 1320, 0.12, 0.6, "sine", 0.18);
      ton(1760, 1760, 0.24, 0.7, "sine", 0.12);
    }
    if (nazwa === "magia") ton(300, 1500, 0, 0.7, "triangle", 0.15);
  }

  private odglosy = new Map<string, Promise<AudioBuffer | null>>();
  private zrodloOdglosu: AudioBufferSourceNode | null = null;

  /** Pobiera odgłosy bajki z góry, żeby zwierzę odezwało się od razu po dotyku. */
  przygotujOdglosy(nazwy: string[]): void {
    for (const n of nazwy) void this.buforOdglosu(n);
  }

  private buforOdglosu(nazwa: string): Promise<AudioBuffer | null> {
    let p = this.odglosy.get(nazwa);
    if (!p) this.odglosy.set(nazwa, (p = this.pobierzMp3(sciezkaOdglosu(nazwa))));
    return p;
  }

  /** Gra odgłos i czeka na jego koniec, żeby mikrofon nie wziął krowy za głos dziecka. Bez pliku albo w ciszy kończy od razu. */
  async odglos(nazwa: string): Promise<void> {
    if (!this.ctx || this.opcje.szybko || this.cisza) return;
    const g = this.generacja;
    const buf = await this.buforOdglosu(nazwa);
    if (!buf || g !== this.generacja) return;
    const ctx = this.ctx;
    this.zrodloOdglosu?.stop();
    await new Promise<void>((resolve) => {
      const z = ctx.createBufferSource();
      z.buffer = buf;
      z.connect(ctx.destination);
      z.onended = () => resolve();
      this.zrodloOdglosu = z;
      z.start();
    });
  }

  private wstrzymany = false;
  /** Zegar bezpieczeństwa bieżącego segmentu mowy: w pauzie stoi, żeby kwestia nie „skończyła się” sama w trakcie pauzy. */
  private bezpiecznik: { ustaw: (ms: number) => void; koniec: number; pozostalo?: number } | null = null;
  private zatrzymajZegar: (() => void) | null = null;

  /** Pauza deweloperska: zatrzymuje cały dźwięk (głos, efekty, mowę syntezatora) w miejscu. */
  pauzaDev(): void {
    if (this.wstrzymany) return;
    this.wstrzymany = true;
    void this.ctx?.suspend().catch(() => undefined);
    if ("speechSynthesis" in window) window.speechSynthesis.pause();
    if (this.bezpiecznik) {
      this.zatrzymajZegar?.();
      this.bezpiecznik.pozostalo = Math.max(0, this.bezpiecznik.koniec - Date.now());
    }
  }

  koniecPauzyDev(): void {
    if (!this.wstrzymany) return;
    this.wstrzymany = false;
    void this.ctx?.resume().catch(() => undefined);
    if ("speechSynthesis" in window) window.speechSynthesis.resume();
    const b = this.bezpiecznik;
    if (b?.pozostalo !== undefined) b.ustaw(b.pozostalo);
  }

  zatrzymaj(): void {
    this.generacja++;
    this.mowa = null;
    this.segment = null;
    for (const z of [this.zrodlo, this.zrodloOdglosu]) {
      try {
        z?.stop();
      } catch {
        /* już zatrzymane */
      }
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  /** Mówi wypowiedź segment po segmencie (polski i angielski mogą się przeplatać). */
  async mow(rola: Rola, mowa: { jez: Jezyk; tekst: string }[], naSegment?: NaSegment): Promise<void> {
    if (this.opcje.szybko) return new Promise((r) => setTimeout(r, 30));
    if (this.cisza) {
      const znaki = mowa.reduce((s, seg) => s + seg.tekst.length, 0);
      return new Promise((r) => setTimeout(r, 600 + znaki * 45));
    }
    const g = this.generacja;
    for (const seg of mowa) {
      if (g !== this.generacja) return;
      await this.mowSegment(rola, seg.jez, seg.tekst, naSegment);
    }
  }

  private mowSegment(rola: Rola, jez: Jezyk, tekst: string, naSegment?: NaSegment): Promise<void> {
    return new Promise<void>((resolve) => {
      let koniec = false;
      let zegar: ReturnType<typeof setTimeout> | undefined;
      const fin = () => {
        if (koniec) return;
        koniec = true;
        clearTimeout(zegar);
        resolve();
      };
      const ustawZegar = (ms: number) => {
        clearTimeout(zegar);
        this.bezpiecznik = { ustaw: ustawZegar, koniec: Date.now() + ms };
        if (!this.wstrzymany) zegar = setTimeout(fin, ms);
        else this.bezpiecznik.pozostalo = ms;
        this.zatrzymajZegar = () => clearTimeout(zegar);
      };
      ustawZegar(2500 + tekst.length * 110);
      this.graj(rola, jez, tekst, fin, ustawZegar, naSegment).catch(fin);
    });
  }

  private async graj(
    rola: Rola,
    jez: Jezyk,
    tekst: string,
    fin: () => void,
    ustawZegar: (ms: number) => void,
    naSegment?: NaSegment,
  ): Promise<void> {
    let klucz = this.robocze ? sciezkaGlosuRoboczego(rola, tekst, jez) : sciezkaGlosuZRoli(rola, tekst, jez);
    let buf = await this.pobierzMp3(klucz);
    if (!buf && this.robocze) {
      klucz = sciezkaGlosuZRoli(rola, tekst, jez);
      buf = await this.pobierzMp3(klucz);
    }
    if (buf && this.ctx) {
      const g = granicaMowy(Array.from({ length: buf.numberOfChannels }, (_, i) => buf.getChannelData(i)), buf.sampleRate);
      this.segment = { buf, od: g.od, do: g.do, klucz, fin, ustawZegar };
      this.odtworz(this.segment, g.od);
      naSegment?.({ rola, jez, tekst }, g.od * 1000);
      return;
    }
    naSegment?.({ rola, jez, tekst }, 0);
    this.syntezator(rola, jez, tekst, fin);
  }

  /** Gra segment od wskazanej sekundy nagrania do końca mowy; zegar dla ust i gestów liczy od tego miejsca. */
  private odtworz(seg: NonNullable<Dzwiek["segment"]>, odSek: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const zrodlo = ctx.createBufferSource();
    zrodlo.buffer = seg.buf;
    zrodlo.connect(ctx.destination);
    zrodlo.onended = () => {
      if (this.zrodlo === zrodlo) {
        this.mowa = null;
        this.segment = null;
      }
      seg.fin();
    };
    this.zrodlo = zrodlo;
    seg.ustawZegar((seg.do - odSek) * 1000 + 800);
    zrodlo.start(0, odSek, seg.do - odSek);
    this.mowa = { klucz: seg.klucz, startCtx: ctx.currentTime, odSek };
  }

  /** Tryb deweloperski: przewija bieżącą kwestię o `sek` sekund (też w pauzie). Zwraca false, gdy nic z mp3 nie gra. Działa w obrębie jednego segmentu mowy. */
  przewin(sek: number): boolean {
    const seg = this.segment;
    const m = this.mowa;
    const ctx = this.ctx;
    if (!seg || !m || !ctx) return false;
    const nowa = pozycjaPoPrzewinieciu(ctx.currentTime - m.startCtx + m.odSek, sek, seg.od, seg.do);
    const stare = this.zrodlo;
    if (stare) {
      stare.onended = null; // zatrzymanie starego źródła nie kończy kwestii
      try {
        stare.stop();
      } catch {
        /* już zatrzymane */
      }
    }
    this.odtworz(seg, nowa);
    return true;
  }

  private async pobierzMp3(url: string): Promise<AudioBuffer | null> {
    if (!this.ctx) return null;
    try {
      const odp = await fetch(zWersja(url));
      if (!odp.ok || !(odp.headers.get("content-type") ?? "").includes("audio"))
        return null;
      return await this.ctx.decodeAudioData(await odp.arrayBuffer());
    } catch {
      return null;
    }
  }

  private syntezator(
    rola: Rola,
    jez: Jezyk,
    tekst: string,
    fin: () => void,
  ): void {
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(tekst);
    const jezyk = jez === "pl" ? "pl-PL" : "en-US";
    u.lang = jezyk;
    u.pitch = rola === "pip" ? 1.4 : 0.7;
    u.rate = rola === "pip" ? 0.95 : 0.85;
    const glos = window.speechSynthesis
      .getVoices()
      .find((g) => g.lang.replace("_", "-").startsWith(jezyk));
    if (glos) u.voice = glos;
    u.onend = fin;
    u.onerror = fin;
    window.speechSynthesis.speak(u);
  }
}
