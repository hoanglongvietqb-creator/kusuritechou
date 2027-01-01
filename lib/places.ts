import { z } from "zod";

export const MAX_PLACES = 200;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null)
    .nullable();

export const placeSchema = z.object({
  name: z.string().trim().min(1).max(80),
  area: optionalText(40),
  note: optionalText(300),
  rating: z.number().int().min(1).max(5).nullable(),
});

export type Place = z.infer<typeof placeSchema> & { id: string };
