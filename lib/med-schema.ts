import { z } from "zod";
import { normalizeScheduleTimes } from "@/lib/med-slots";

export const medSchema = z.object({
  name: z.string().trim().min(1),
  dosage: z.string().trim().min(1),
  scheduleTimes: z
    .array(z.string().max(100))
    .max(24)
    .transform((raw, ctx) => {
      const { times, invalid } = normalizeScheduleTimes(raw);
      if (invalid.length > 0 || times.length === 0) {
        ctx.addIssue({ code: "custom", message: "服用時間が正しくありません" });
        return z.NEVER;
      }
      return times;
    }),
  foodTiming: z.enum(["before_meal", "after_meal", "empty_stomach", "any"]),
  contraindications: z.string().optional(),
});
