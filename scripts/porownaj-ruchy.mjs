// Zestawia czas słów (docs/czasy/slowa.json) z ruchem postaci, jaki aplikacja gra w tym czasie (jak w src/features/misja/Postac.tsx).
// Użycie: node scripts/porownaj-ruchy.mjs [id-misji]   → docs/czasy/porownanie-<id>.md
import { readFileSync, writeFileSync } from "node:fs";

const id = process.argv[2] ?? "bajka-pokoj";
const POL = { ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" };
const nazwaPliku = (t) => t.toLowerCase().replace(/[ąćęłńóśźż]/g, (z) => POL[z]).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
const klucz = (rola, seg) => rola + "/" + (seg.jez === "pl" ? "pl-" : "") + nazwaPliku(seg.tekst);

const ruchy = JSON.parse(readFileSync("content/ruchy.json", "utf8"));
const POZA_NA_WIDEO = { talk: "talk", wave: "wave", happy: "happy", celebrate: "celebrate", oops: "oops", scan: "listen", surprised: "surprised", bored: "bored", tasting: "eat" };

const slowa = JSON.parse(readFileSync("docs/czasy/slowa.json", "utf8"));
const misja = JSON.parse(readFileSync("content/missions/" + id + ".json", "utf8"));

// Jak Postac.tsx: poza idle/happy gra klipy z harmonogramu (content/ruchy.json), inne pozy grają swój klip przez całą kwestię.
function ruchW(poza, odWNagraniu, plan) {
  if (poza && poza !== "idle" && poza !== "happy") return POZA_NA_WIDEO[poza] ?? poza;
  if (!plan) return "talk";
  return plan.filter((w) => w.od <= odWNagraniu).at(-1)?.klip ?? "talk";
}

function wypowiedz(rola, mowa, poza) {
  let przesuniecie = 0;
  const wiersze = [];
  const maxT = [];
  for (const seg of mowa) {
    const w = slowa[klucz(rola, seg)];
    if (!w) {
      wiersze.push({ t: przesuniecie, s: "[brak nagrania] " + seg.tekst, ruch: ruchW(poza, 0, null) });
      continue;
    }
    const plan = ruchy[klucz(rola, seg)];
    for (const x of w) wiersze.push({ t: przesuniecie + x.od, s: x.s, ruch: ruchW(poza, x.od, plan) });
    przesuniecie += w.at(-1).do + 300;
    maxT.push(przesuniecie);
  }
  return { wiersze, dlugosc: przesuniecie };
}

const sek = (ms) => (ms / 1000).toFixed(2) + "s";
let md = "# Czasy słów i ruchu postaci: " + id + "\n\nRuch = nagranie wideo grane w chwili wypowiadania słowa. Zmiana ruchu w środku zdania = „⟲”.\n";
misja.kroki.forEach((k, i) => {
  const czesci = k.typ === "kwestia" ? [["kwestia", k.mowa, k.poza]] : [["polecenie", k.polecenie, "idle"], ...(k.pochwala ? [["pochwała", k.pochwala, "happy"]] : [])];
  czesci.forEach(([nazwa, mowa, poza]) => {
    const { wiersze, dlugosc } = wypowiedz(k.postac, mowa, poza);
    md += "\n## Krok " + (i + 1) + " (" + k.typ + ", " + nazwa + ", poza " + poza + ", " + sek(dlugosc) + ")\n\n| czas | słowo | ruch |\n|---|---|---|\n";
    let poprz = "";
    for (const w of wiersze) {
      md += "| " + sek(w.t) + " | " + w.s + " | " + w.ruch + (poprz && poprz !== w.ruch ? " ⟲" : "") + " |\n";
      poprz = w.ruch;
    }
  });
});
writeFileSync("docs/czasy/porownanie-" + id + ".md", md);
console.log("docs/czasy/porownanie-" + id + ".md");
