"use client";
import dynamic from "next/dynamic";
import type { ComponentProps, ComponentType } from "react";
import type { NakladkaUwag as TNakladka } from "./NakladkaUwag";
import type { PanelDev as TPanel } from "./PanelDev";

// Narzędzia deweloperskie są tylko lokalnie. Warunek na NODE_ENV musi stać tu wprost: wtedy build produkcyjny
// wycina import i kodu panelu ani uwag w ogóle nie ma w wysyłanych plikach (pilnuje tego sam build, nie ukrywanie).
export const PanelDev: ComponentType<ComponentProps<typeof TPanel>> =
  process.env.NODE_ENV !== "production" ? dynamic(() => import("./PanelDev").then((m) => m.PanelDev), { ssr: false }) : () => null;

export const NakladkaUwag: ComponentType<ComponentProps<typeof TNakladka>> =
  process.env.NODE_ENV !== "production" ? dynamic(() => import("./NakladkaUwag").then((m) => m.NakladkaUwag), { ssr: false }) : () => null;
