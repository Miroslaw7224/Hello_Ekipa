import { bezBrakujacychPlikow, BladMisji, brakujaceNagrania, plikiNagran, sprawdzNagrania, utworzPlikMisji, wczytajPlikMisji, wczytajWersje, zapiszKrokiPliku, zapiszPozycjePliku } from "./repositories";
import type { MisjaZPliku } from "./models";
import { czesciRuchu, postacieSceny, skutekWidoczne, widoczneNaStarcie, widoczneWKrokach, zastosujUstawWidoczne, type Edycja, type Misja, type Pozycje, type WidokEdycji } from "./schemas";

/** Sprawdza spójność odwołań (sceny, przedmioty, cele), której nie widzi sam schemat. */
export function sprawdzMisje(m: Misja): string[] {
  const bledy: string[] = [];
  const sprawdzId = (id: string, kontekst: string) => {
    if (!m.przedmioty[id]) bledy.push(`${kontekst}: nie ma przedmiotu "${id}"`);
  };
  for (const [id, p] of Object.entries(m.przedmioty)) {
    if (!m.sceny[p.scena]) bledy.push(`przedmiot "${id}": nie ma sceny "${p.scena}"`);
  }
  m.kroki.forEach((k, i) => {
    const nr = `krok ${i + 1}`;
    if (!m.sceny[k.scena]) bledy.push(`${nr}: nie ma sceny "${k.scena}"`);
    else if (!postacieSceny(m.sceny[k.scena]).some((p) => p.postac === k.postac)) bledy.push(`${nr}: w scenie "${k.scena}" nie ma postaci "${k.postac}"`);
    for (const id of [...(k.ustaw?.pokaz ?? []), ...(k.ustaw?.ukryj ?? []), ...(k.ustaw?.swieci ?? [])]) sprawdzId(id, nr);
    for (const id of czesciRuchu(k).flatMap((r) => [r.cel, r.dokad])) {
      sprawdzId(id, nr);
      if (m.przedmioty[id] && m.przedmioty[id].scena !== k.scena) bledy.push(`${nr}: ruch "${id}" jest w innej scenie`);
    }
    if (k.typ === "znajdz_i_powiedz") {
      sprawdzId(k.cel, nr);
      const cel = m.przedmioty[k.cel];
      if (cel && cel.scena !== k.scena) bledy.push(`${nr}: cel "${k.cel}" jest w innej scenie`);
      if (cel && !cel.dotykalny) bledy.push(`${nr}: cel "${k.cel}" nie jest dotykalny`);
      for (const id of k.rozdaje ? [k.rozdaje.zostaje, ...k.rozdaje.rzeczy.flatMap((r) => [r.cel, r.dokad])] : []) {
        sprawdzId(id, nr);
        if (m.przedmioty[id] && m.przedmioty[id].scena !== k.scena) bledy.push(`${nr}: "${id}" jest w innej scenie`);
      }
      if (k.dokad) {
        sprawdzId(k.dokad, nr);
        if (m.przedmioty[k.dokad] && m.przedmioty[k.dokad].scena !== k.scena) bledy.push(`${nr}: "dokad" jest w innej scenie`);
      }
    }
  });
  // cel kroku musi być widoczny w tym kroku (inaczej bajka wisi w nieskończoność); strefy są zawsze „widoczne”
  const widoczne = widoczneWKrokach(m);
  m.kroki.forEach((k, i) => {
    // rzecz, która rusza się sama, musi już być na scenie
    const przed = zastosujUstawWidoczne(i ? skutekWidoczne(widoczne[i - 1], m.kroki[i - 1]) : widoczneNaStarcie(m), k.ustaw);
    for (const { cel } of czesciRuchu(k)) if (!przed.includes(cel)) bledy.push(`krok ${i + 1}: rusza się "${cel}", którego nie widać`);
    if (k.typ !== "znajdz_i_powiedz") return;
    const cel = m.przedmioty[k.cel];
    if (cel && !cel.strefa && !widoczne[i].includes(k.cel)) bledy.push(`krok ${i + 1}: cel "${k.cel}" nie jest widoczny w tym kroku`);
  });
  return bledy;
}

export async function wczytajMisje(id: string): Promise<MisjaZPliku> {
  const misja = await wczytajPlikMisji(id);
  if (misja.tresc.id !== id) throw new BladMisji("Pole id nie zgadza się z nazwą pliku");
  const bledy = sprawdzMisje(misja.tresc);
  if (bledy.length) throw new BladMisji("Misja jest niespójna: " + bledy.join("; "));
  // tylko lokalnie: na Vercel katalogu public nie ma na dysku funkcji, więc każdy plik wyglądałby na brakujący
  return process.env.NODE_ENV === "production" ? misja : { ...misja, tresc: bezBrakujacychPlikow(misja.tresc) };
}

/** Ile razy dziecko ma coś powiedzieć w misji (miara z specu: co najmniej 15). */
export function liczbaWypowiedzi(m: Misja): number {
  return m.kroki.filter((k) => k.typ !== "kwestia").length;
}

/** Zapis położeń przedmiotów z trybu deweloperskiego; na produkcji zablokowany. */
export async function zapiszPozycje(id: string, pozycje: Pozycje): Promise<MisjaZPliku> {
  if (process.env.NODE_ENV === "production") throw new BladMisji("Zapis pozycji działa tylko w trybie deweloperskim", 403);
  await zapiszPozycjePliku(id, pozycje);
  return wczytajMisje(id);
}

export async function pobierzEdycje(id: string): Promise<WidokEdycji> {
  const misja = await wczytajMisje(id);
  const wersja = await wczytajWersje(id);
  return { misja: misja.tresc, wersja, widoczneWKroku: widoczneWKrokach(misja.tresc), nagrania: sprawdzNagrania(misja.tresc), pliki: plikiNagran(misja.tresc), brakujace: brakujaceNagrania(misja.tresc) };
}

/** Nowa bajka z Redakcji (tylko tryb deweloperski). */
export async function utworzMisje(id: string, tresc: unknown): Promise<WidokEdycji> {
  if (process.env.NODE_ENV === "production") throw new BladMisji("Tworzenie bajek działa tylko w trybie deweloperskim", 403);
  await utworzPlikMisji(id, tresc, sprawdzMisje);
  return pobierzEdycje(id);
}

/** Zapis z Redakcji (tylko tryb deweloperski): podmienia kroki i dopisuje nowe przedmioty, a potem czyta plik z powrotem. */
export async function zapiszEdycje(id: string, e: Edycja): Promise<WidokEdycji> {
  if (process.env.NODE_ENV === "production") throw new BladMisji("Edycja z Redakcji działa tylko w trybie deweloperskim", 403);
  await zapiszKrokiPliku(id, e.wersja, e.kroki, e.przedmioty, sprawdzMisje);
  return pobierzEdycje(id);
}
