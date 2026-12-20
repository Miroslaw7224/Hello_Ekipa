import { createContext } from "react";

/** Zegar mowy dla kukiełki: pozycja w bieżącym nagraniu (z Dzwiek) albo null. Ustawia MisjaApp. */
export const ZegarMowy = createContext<() => { klucz: string; ms: number } | null>(() => null);
