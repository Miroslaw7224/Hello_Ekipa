import { z } from "zod";

export const uwagaSchema = z.object({
  komentarz: z.string().max(5000),
  obraz: z.string().startsWith("data:image/png;base64,").max(40_000_000).optional(),
  kontekst: z.record(z.string(), z.unknown()),
});
export type UwagaDto = z.infer<typeof uwagaSchema>;
