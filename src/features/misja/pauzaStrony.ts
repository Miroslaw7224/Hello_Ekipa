/**
 * Pauza deweloperska całej strony: stają wideo (także te, które zaczną grać w trakcie pauzy, np. nowy klip z planu ruchów)
 * i animacje CSS. Dźwięk zatrzymuje osobno Dzwiek.pauzaDev(). Zwraca funkcję wznawiającą.
 */
export function pauzujStrone(): () => void {
  const doWznowienia = new Set<HTMLVideoElement>();
  for (const v of document.querySelectorAll("video")) {
    if (!v.paused) {
      doWznowienia.add(v);
      v.pause();
    }
  }
  const blokuj = (e: Event) => {
    const v = e.target;
    if (!(v instanceof HTMLVideoElement) || v.closest("[data-nakladka-uwag]")) return;
    doWznowienia.add(v);
    v.pause();
  };
  document.addEventListener("play", blokuj, true);
  document.documentElement.classList.add("dev-pauza");
  return () => {
    document.removeEventListener("play", blokuj, true);
    document.documentElement.classList.remove("dev-pauza");
    delete document.documentElement.dataset.pozaWstecz; // koniec przewijania pozy: znów żywa klatka
    for (const v of doWznowienia) if (v.isConnected) void v.play().catch(() => undefined);
  };
}
