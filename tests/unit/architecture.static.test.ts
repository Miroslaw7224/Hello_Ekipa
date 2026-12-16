import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// Uproszczona kopia testu architektury z Monolith. Zmiany tego pliku tylko osobnym commitem.
function pliki(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    if (n === "node_modules" || n === ".next") return [];
    return statSync(p).isDirectory() ? pliki(p) : /\.(ts|tsx)$/.test(n) ? [p] : [];
  });
}
const tresc = (p: string) => readFileSync(p, "utf8");
const importy = (p: string) => [...tresc(p).matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);

describe("architektura", () => {
  it("UI (src/**) importuje z kontekstów tylko schemas", () => {
    for (const p of pliki("src")) {
      for (const i of importy(p)) {
        if (i.includes("contexts/")) expect(i, p).toMatch(/\/schemas$/);
      }
    }
  });

  it("app/api/**/route.ts to tylko re-eksport", () => {
    for (const p of pliki("app/api").filter((f) => f.endsWith("route.ts"))) {
      expect(tresc(p).trim(), p).toMatch(/^export \{[^}]+\} from "[^"]+";?$/);
    }
  });

  it("fs i child_process tylko w repositories.ts", () => {
    for (const p of [...pliki("app"), ...pliki("src"), ...pliki("lib"), ...pliki("contexts")]) {
      if (p.endsWith("repositories.ts")) continue;
      for (const i of importy(p)) expect(i, p).not.toMatch(/^(node:)?(fs|child_process)(\/|$)/);
    }
  });

  it("kontekst nie importuje innego kontekstu inaczej niż przez services", () => {
    for (const p of pliki("contexts")) {
      const wlasny = p.split(path.sep)[1];
      for (const i of importy(p)) {
        const m = i.match(/contexts\/(bc_[a-z_]+)\/(.+)$/);
        if (m && m[1] !== wlasny) expect(m[2], p).toBe("services");
      }
    }
  });

  it("lib/ nie zależy od contexts/ ani src/", () => {
    for (const p of pliki("lib")) for (const i of importy(p)) expect(i, p).not.toMatch(/contexts\/|src\//);
  });
});
