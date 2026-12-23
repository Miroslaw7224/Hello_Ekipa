import { NextResponse } from "next/server";
import { BladMisji } from "./repositories";
import { doDto, edycjaSchema, pozycjeSchema } from "./schemas";
import { pobierzEdycje, utworzMisje, wczytajMisje, zapiszEdycje, zapiszPozycje } from "./services";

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

/** Redakcja: treść misji z wersją pliku, widocznością w krokach i obecnością nagrań. */
export async function pobierzEdycjeMisji(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  try {
    return NextResponse.json(await pobierzEdycje(id));
  } catch (e) {
    if (e instanceof BladMisji) return NextResponse.json({ blad: e.message }, { status: e.status });
    throw e;
  }
}

/** Redakcja: zapis kroków (i nowych przedmiotów); ciało: { wersja, kroki, przedmioty? }. */
export async function zapiszEdycjeMisji(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const ciało = edycjaSchema.safeParse(await req.json().catch(() => null));
  if (!ciało.success) return NextResponse.json({ blad: "Zły format edycji" }, { status: 400 });
  try {
    return NextResponse.json(await zapiszEdycje(id, ciało.data));
  } catch (e) {
    if (e instanceof BladMisji) return NextResponse.json({ blad: e.message }, { status: e.status });
    throw e;
  }
}

/** Redakcja: nowa bajka; ciało: cała misja. Wymóg JSON zatrzymuje formularze z obcych stron (przeglądarka pyta wtedy o zgodę serwer). */
export async function utworzMisjeZRedakcji(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!req.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ blad: "Wymagany JSON" }, { status: 415 });
  try {
    return NextResponse.json(await utworzMisje(id, await req.json().catch(() => null)), { status: 201 });
  } catch (e) {
    if (e instanceof BladMisji) return NextResponse.json({ blad: e.message }, { status: e.status });
    throw e;
  }
}
