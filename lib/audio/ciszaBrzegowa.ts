/** Granice mowy w nagraniu bez ciszy na początku i na końcu (nagrania mają po 0,5–1,6 s pustki, przez co mowa brzmi jak rozciągana). */
export function granicaMowy(kanaly: Float32Array[], probki: number, prog = 0.01): { od: number; do: number } {
  const dlugosc = kanaly[0]?.length ?? 0;
  const glosne = (i: number) => kanaly.some((k) => Math.abs(k[i]) > prog);
  let a = 0;
  while (a < dlugosc && !glosne(a)) a++;
  if (a === dlugosc) return { od: 0, do: dlugosc / probki }; // samo ciche nagranie: nie ruszamy
  let b = dlugosc - 1;
  while (b > a && !glosne(b)) b--;
  const przed = 0.05; // oddech przed pierwszą głoską
  const po = 0.12; // wybrzmienie po ostatniej
  return { od: Math.max(0, a / probki - przed), do: Math.min(dlugosc / probki, (b + 1) / probki + po) };
}
