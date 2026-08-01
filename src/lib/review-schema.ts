import { z } from "zod";

export function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

/** Rejects empty input (unlike bare coerce, which turns "" into 0). */
export const scoreSchema = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((value) => {
    if (value === null || value === undefined) return "";
    return String(value).trim();
  })
  .pipe(
    z
      .string()
      .min(1, { error: "Score is required" })
      .regex(/^-?\d+$/, { error: "Score must be a whole number" })
      .transform((value) => Number(value))
      .pipe(
        z
          .number()
          .min(0, { error: "Score must be at least 0" })
          .max(100, { error: "Score must be 100 or less" }),
      ),
  );

export const reviewSchema = z.object({
  candidateId: z.string().min(1, "Candidate is required"),
  score: scoreSchema,
  recommendation: z.enum(["HIRE", "MAYBE", "REJECT"]),
  comment: z
    .string()
    .trim()
    .min(1, "Comment is required")
    .max(2000, "Comment is too long")
    .refine((value) => wordCount(value) >= 10, {
      message: "Comment must be at least 10 words",
    }),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
