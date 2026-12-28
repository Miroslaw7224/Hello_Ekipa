import { afterEach, describe, expect, it, vi } from "vitest";
import { zWersja } from "@/lib/wersja";

describe("zWersja", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("dopisuje numer wersji do plików gry", () => {
    vi.stubEnv("NEXT_PUBLIC_WERSJA", "abc1234");
    expect(zWersja("/glosy/mumbo/bus.mp3")).toBe("/glosy/mumbo/bus.mp3?v=abc1234");
  });

  it("bez numeru (lokalnie) i dla pustego adresu niczego nie zmienia", () => {
    vi.stubEnv("NEXT_PUBLIC_WERSJA", "");
    expect(zWersja("/tla/glowna.jpg")).toBe("/tla/glowna.jpg");
    vi.stubEnv("NEXT_PUBLIC_WERSJA", "abc1234");
    expect(zWersja("")).toBe("");
  });
});
