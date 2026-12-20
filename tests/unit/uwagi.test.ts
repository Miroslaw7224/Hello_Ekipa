import { mkdtemp, readFile, readdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { zapiszUwage } from "@/contexts/bc_uwagi/services";

const PNG_1PX = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

describe("uwagi z nakładki", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("zapisuje PNG, JSON i linię w log.txt", async () => {
    const katalog = await mkdtemp(path.join(os.tmpdir(), "uwagi-"));
    const nazwa = await zapiszUwage({ komentarz: "łapa\nznika", obraz: PNG_1PX, kontekst: { krok: 3 } }, katalog);
    expect((await readdir(katalog)).sort()).toEqual([nazwa + ".json", nazwa + ".png", "log.txt"].sort());
    expect(JSON.parse(await readFile(path.join(katalog, nazwa + ".json"), "utf8"))).toEqual({ komentarz: "łapa\nznika", obraz: nazwa + ".png", kontekst: { krok: 3 } });
    expect(await readFile(path.join(katalog, "log.txt"), "utf8")).toBe(nazwa + " | łapa znika\n");
  });

  it("na produkcji nic nie zapisuje", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const katalog = await mkdtemp(path.join(os.tmpdir(), "uwagi-"));
    await expect(zapiszUwage({ komentarz: "x", kontekst: {} }, katalog)).rejects.toThrow("tylko w trybie deweloperskim");
    expect(await readdir(katalog)).toEqual([]);
  });
});
