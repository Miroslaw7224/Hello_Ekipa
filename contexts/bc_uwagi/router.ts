import { NextResponse } from "next/server";
import { uwagaSchema } from "./schemas";
import { BladUwagi, zapiszUwage } from "./services";

/** Nakładka uwag (tryb deweloperski): zapisuje kadr, komentarz i stan bajki. */
export async function POST(req: Request) {
  const u = uwagaSchema.safeParse(await req.json().catch(() => null));
  if (!u.success) return NextResponse.json({ blad: "Zła uwaga" }, { status: 400 });
  try {
    return NextResponse.json({ nazwa: await zapiszUwage(u.data) });
  } catch (e) {
    if (e instanceof BladUwagi) return NextResponse.json({ blad: e.message }, { status: e.status });
    throw e;
  }
}
