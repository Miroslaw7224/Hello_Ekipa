import { describe, expect, it } from "vitest";
import { dopiszUkonczona, parsujUkonczone } from "@/lib/postep";

describe("postęp bajek", () => {
  it("brak zapisu albo zepsuty zapis to pusta lista", () => {
    expect(parsujUkonczone(null)).toEqual([]);
    expect(parsujUkonczone("")).toEqual([]);
    expect(parsujUkonczone("{nie json")).toEqual([]);
    expect(parsujUkonczone('{"a":1}')).toEqual([]);
  });

  it("odrzuca wpisy, które nie są tekstem", () => {
    expect(parsujUkonczone('["bajka-pokoj", 5, null]')).toEqual(["bajka-pokoj"]);
  });

  it("dopisuje ukończoną bajkę bez powtórzeń", () => {
    let z: string | null = null;
    z = dopiszUkonczona(z, "bajka-pokoj");
    z = dopiszUkonczona(z, "bajka-sanie");
    z = dopiszUkonczona(z, "bajka-pokoj");
    expect(parsujUkonczone(z)).toEqual(["bajka-pokoj", "bajka-sanie"]);
  });
});
