import { notFound } from "next/navigation";
import { PodgladPoz } from "@/src/features/misja/PodgladPoz";
import { DEV_DOSTEPNY } from "@/src/features/misja/trybDev";

/** Podgląd póz kukiełek (używa go Redakcja w ramce); tylko lokalnie. Zob. Redakcja: docs/superpowers/specs/2026-12-21-podglad-poz-design.md. */
export default async function Strona({ searchParams }: { searchParams: Promise<{ postac?: string; gest?: string }> }) {
  if (!DEV_DOSTEPNY) notFound();
  const { postac, gest } = await searchParams;
  return <PodgladPoz postacStart={postac === "mumbo" ? "mumbo" : "pip"} gestStart={gest ?? "stanie"} />;
}
