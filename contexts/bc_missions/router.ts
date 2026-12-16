import { NextResponse } from "next/server";
import { BladMisji } from "./repositories";
import { doDto } from "./schemas";
import { wczytajMisje } from "./services";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    return NextResponse.json(doDto(await wczytajMisje(id)));
  } catch (e) {
    if (e instanceof BladMisji) return NextResponse.json({ blad: e.message }, { status: e.status });
    throw e;
  }
}
