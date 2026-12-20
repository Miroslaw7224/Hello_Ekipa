import { describe, expect, it } from "vitest";
import { Dzwiek } from "@/lib/audio/dzwiek";

describe("zegar mowy w Dzwiek", () => {
  it("bez mowy null, w trakcie: ms od początku nagrania (z przyciętą ciszą)", () => {
    const d = new Dzwiek();
    expect(d.pozycjaMowy()).toBeNull();
    const w = d as unknown as { ctx: { currentTime: number }; mowa: { klucz: string; startCtx: number; odSek: number } };
    w.ctx = { currentTime: 10.5 };
    w.mowa = { klucz: "/glosy/pip/x.mp3", startCtx: 10, odSek: 0.2 };
    expect(d.pozycjaMowy()).toEqual({ klucz: "/glosy/pip/x.mp3", ms: 700 });
  });
});
