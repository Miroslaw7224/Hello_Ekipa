export const KLUCZ_PROGU = "ekipa-hello-prog";
export const DOMYSLNY_PROG = 0.04;

export function wczytajProg(magazyn: Pick<Storage, "getItem"> | null): number {
  const v = Number(magazyn?.getItem(KLUCZ_PROGU));
  return Number.isFinite(v) && v >= 0.005 && v <= 0.5 ? v : DOMYSLNY_PROG;
}

export function zapiszProg(magazyn: Pick<Storage, "setItem"> | null, prog: number): void {
  magazyn?.setItem(KLUCZ_PROGU, String(prog));
}
