/** Które bajki dziecko skończyło. Zapisujemy tylko identyfikatory ukończonych bajek (bez głosu i bez danych osobowych). */
export const KLUCZ_POSTEPU = "ekipa-hello-ukonczone";

/** Lista identyfikatorów z surowego tekstu zapisu; zepsuty zapis daje pustą listę. */
export function parsujUkonczone(surowe: string | null): string[] {
  if (!surowe) return [];
  try {
    const v: unknown = JSON.parse(surowe);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Dopisuje bajkę do zapisu (bez powtórzeń) i zwraca nowy surowy tekst. */
export function dopiszUkonczona(surowe: string | null, id: string): string {
  const lista = parsujUkonczone(surowe);
  return JSON.stringify(lista.includes(id) ? lista : [...lista, id]);
}
