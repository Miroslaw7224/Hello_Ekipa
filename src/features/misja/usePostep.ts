"use client";
import { useCallback, useMemo, useSyncExternalStore } from "react";
import { dopiszUkonczona, KLUCZ_POSTEPU, parsujUkonczone } from "@/lib/postep";

const ZDARZENIE = "ekipa-postep";

function subskrybuj(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(ZDARZENIE, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ZDARZENIE, cb);
  };
}

/** Ukończone bajki z pamięci przeglądarki tego urządzenia i funkcja zapisu jednej bajki. */
export function usePostep() {
  const surowe = useSyncExternalStore(
    subskrybuj,
    () => localStorage.getItem(KLUCZ_POSTEPU) ?? "",
    () => "",
  );
  const ukonczone = useMemo(() => parsujUkonczone(surowe), [surowe]);
  const zapisz = useCallback((id: string) => {
    try {
      localStorage.setItem(KLUCZ_POSTEPU, dopiszUkonczona(localStorage.getItem(KLUCZ_POSTEPU), id));
      window.dispatchEvent(new Event(ZDARZENIE));
    } catch {
      /* brak pamięci przeglądarki: postęp po prostu się nie zapisze */
    }
  }, []);
  return { ukonczone, zapisz };
}
