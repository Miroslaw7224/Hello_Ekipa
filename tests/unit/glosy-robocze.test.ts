import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { misjaSchema, postacieSceny } from "@/contexts/bc_missions/schemas";
import { sciezkaGlosuRoboczego, sciezkaGlosuZRoli } from "@/lib/audio/sciezka";

const robocze = readdirSync("content/missions")
  .map((f) => misjaSchema.parse(JSON.parse(readFileSync("content/missions/" + f, "utf8"))))
  .filter((m) => m.glosy === "robocze");

describe("głosy robocze", () => {
  it("leżą w osobnym katalogu pod tą samą nazwą co nagranie ostateczne", () => {
    expect(sciezkaGlosuRoboczego("pip", "Pokaż gęś!", "pl")).toBe("/glosy-robocze/pip/pl-pokaz-ges.mp3");
    expect(sciezkaGlosuZRoli("pip", "Pokaż gęś!", "pl")).toBe("/glosy/pip/pl-pokaz-ges.mp3");
  });

  it.each(robocze.map((m) => [m.id, m] as const))("%s ma nagraną każdą kwestię i ruch ust do niej", (_, m) => {
    const usta = Object.fromEntries(["pip", "mumbo"].map((p) => [p, JSON.parse(readFileSync(`public/postacie/${p}-kukielka/usta.json`, "utf8"))]));
    const role = new Set(Object.values(m.sceny).flatMap((s) => postacieSceny(s).map((p) => p.postac)));
    const kwestie = [
      ...m.kroki.flatMap((k) => (k.typ === "kwestia" ? k.mowa : [...k.polecenie, ...(k.typ === "znajdz_i_powiedz" ? k.pochwala : [])]).map((s) => ({ ...s, postac: k.postac }))),
      ...[...role].flatMap((postac) => [...m.frazy.dobrze, m.frazy.jeszczeRaz, m.frazy.powiedz, m.frazy.probowal].flat().map((s) => ({ ...s, postac }))),
    ];
    const brak = kwestie.map((s) => ({ postac: s.postac, plik: sciezkaGlosuRoboczego(s.postac, s.tekst, s.jez) })).filter(({ postac, plik }) => !existsSync("public" + plik) || !usta[postac][plik]?.length);
    expect(brak).toEqual([]);
  });
});
