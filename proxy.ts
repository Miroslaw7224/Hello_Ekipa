import { NextResponse, type NextRequest } from "next/server";
import { NAZWA_CIASTECZKA } from "@/contexts/bc_logowanie/models";
import { konfiguracja, sciezkaOtwarta, sprawdzSesje } from "@/contexts/bc_logowanie/services";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (sciezkaOtwarta(pathname)) return NextResponse.next();
  // Redakcja (osobna aplikacja na tym komputerze) woła edytor z serwera, więc nie ma ciasteczka; tylko poza produkcją.
  if (process.env.NODE_ENV !== "production" && /^\/api\/missions\/[^/]+\/edycja$/.test(pathname)) return NextResponse.next();
  const k = konfiguracja();
  if (!k) {
    // Na produkcji brak ustawień = zamknięte; lokalnie praca bez logowania.
    return process.env.NODE_ENV === "production" ? new NextResponse("Logowanie nie jest ustawione", { status: 503 }) : NextResponse.next();
  }
  if (await sprawdzSesje(req.cookies.get(NAZWA_CIASTECZKA)?.value, k.sekret)) return NextResponse.next();
  if (pathname.startsWith("/api/")) return NextResponse.json({ blad: "Brak logowania" }, { status: 401 });
  return NextResponse.redirect(new URL("/logowanie", req.url));
}
