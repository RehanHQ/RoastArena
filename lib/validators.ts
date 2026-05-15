import { z } from "zod";
import { categories, intensities, personas } from "@/lib/battle";

export const battleRequestSchema = z.object({
  topic: z
    .string()
    .trim()
    .min(2, "Enter a matchup or topic.")
    .max(120, "Keep the topic under 120 characters."),
  category: z.enum(categories),
  leftPersonaId: z.enum(personas.map((persona) => persona.id) as [string, ...string[]]),
  rightPersonaId: z.enum(personas.map((persona) => persona.id) as [string, ...string[]]),
  intensity: z.enum(intensities),
  rounds: z.number().int().min(4).max(8)
});

export type BattleRequest = z.infer<typeof battleRequestSchema>;
