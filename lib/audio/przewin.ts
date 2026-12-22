/** Nowa pozycja w nagraniu po przewinięciu o `sek` (ujemne = wstecz): zostaje w granicach mowy, a kilka ms przed końcem, żeby kwestia skończyła się sama. */
export function pozycjaPoPrzewinieciu(pozycjaSek: number, sek: number, odSek: number, doSek: number): number {
  return Math.min(doSek - 0.05, Math.max(odSek, pozycjaSek + sek));
}
