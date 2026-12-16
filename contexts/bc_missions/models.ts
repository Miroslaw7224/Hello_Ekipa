import type { Misja } from "./schemas";

/** Misja wczytana z pliku: id pochodzi z nazwy pliku i musi zgadzać się z polem id w treści. */
export interface MisjaZPliku {
  id: string;
  tresc: Misja;
}
