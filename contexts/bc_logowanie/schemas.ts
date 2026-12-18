import { z } from "zod";

export const logowanieSchema = z.object({ login: z.string().max(200), haslo: z.string().max(200) });
export type LogowanieWejscie = z.infer<typeof logowanieSchema>;
