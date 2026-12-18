import { NextResponse } from "next/server";
import { NAZWA_CIASTECZKA, OPOZNIENIE_BLEDU_MS, SESJA_SEKUNDY } from "./models";
import { logowanieSchema } from "./schemas";
import { konfiguracja, podpiszSesje, zgodneDane } from "./services";

export async function POST(req: Request) {
  const k = konfiguracja();
  if (!k) return NextResponse.json({ blad: "Logowanie nie jest ustawione" }, { status: 503 });
  const ciało = logowanieSchema.safeParse(await req.json().catch(() => null));
  if (!ciało.success) return NextResponse.json({ blad: "Zły format" }, { status: 400 });
  if (!(await zgodneDane(ciało.data.login, ciało.data.haslo, k))) {
    await new Promise((r) => setTimeout(r, OPOZNIENIE_BLEDU_MS));
    return NextResponse.json({ blad: "Zły login lub hasło" }, { status: 401 });
  }
  const odp = NextResponse.json({ ok: true });
  odp.cookies.set(NAZWA_CIASTECZKA, await podpiszSesje(k.sekret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESJA_SEKUNDY,
  });
  return odp;
}
