"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const pole = "w-full rounded-2xl border-2 border-sky-300 bg-white px-5 py-4 text-2xl text-slate-900";

export function FormularzLogowania() {
  const [blad, setBlad] = useState("");
  const [trwa, setTrwa] = useState(false);
  const router = useRouter();

  async function wyslij(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setTrwa(true);
    setBlad("");
    const r = await fetch("/api/logowanie", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ login: d.get("login"), haslo: d.get("haslo") }),
    }).catch(() => null);
    if (r?.ok) {
      router.replace("/");
      router.refresh();
      return;
    }
    setBlad(r?.status === 401 ? "Zły login lub hasło" : "Nie udało się zalogować, spróbuj jeszcze raz");
    setTrwa(false);
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-sky-100 p-6">
      <form onSubmit={wyslij} className="flex w-full max-w-md flex-col gap-4 rounded-3xl bg-white/80 p-8 shadow-xl">
        <h1 className="text-3xl font-bold text-slate-900">Ekipa Hello</h1>
        <label className="flex flex-col gap-1 text-xl text-slate-800">
          Login
          <input name="login" autoComplete="username" autoCapitalize="none" autoCorrect="off" required className={pole} />
        </label>
        <label className="flex flex-col gap-1 text-xl text-slate-800">
          Hasło
          <input name="haslo" type="password" autoComplete="current-password" required className={pole} />
        </label>
        {blad && <p role="alert" className="text-xl font-semibold text-red-700">{blad}</p>}
        <button type="submit" disabled={trwa} className="rounded-2xl bg-sky-600 px-5 py-4 text-2xl font-bold text-white disabled:opacity-60">
          Wejdź
        </button>
      </form>
    </main>
  );
}
