import { NextResponse } from "next/server";
import { BladMisji } from "./repositories";
import { doDto, pozycjeSchema } from "./schemas";
import { wczytajMisje, zapiszPozycje } from "./services";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    return NextResponse.json(doDto(await wczytajMisje(id)));
  } catch (e) {
    if (e instanceof BladMisji) return NextResponse.json({ blad: e.message }, { status: e.status });
    throw e;
  }
}

/** Tryb deweloperski: zapisuje nowe położenia przedmiotów (ciało: { pozycje: { <przedmiot>: { x, y } } }). */
export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const ciało = (await req.json().catch(() => null)) as { pozycje?: unknown } | null;
  const pozycje = pozycjeSchema.safeParse(ciało?.pozycje);
  if (!pozycje.success) return NextResponse.json({ blad: "Złe pozycje" }, { status: 400 });
  try {
    return NextResponse.json(doDto(await zapiszPozycje(id, pozycje.data)));
  } catch (e) {
    if (e instanceof BladMisji) return NextResponse.json({ blad: e.message }, { status: e.status });
    throw e;
  }
}
