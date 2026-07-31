import { z } from "zod";

export const reviewSchema = z.object({
  candidateId: z.string().min(1, "Candidate is required"),
  score: z.coerce
    .number()
    .int("Score must be a whole number")
    .min(0, "Score must be at least 0")
    .max(100, "Score must be at most 100"),
  recommendation: z.enum(["HIRE", "MAYBE", "REJECT"], {
    required_error: "Recommendation is required",
  }),
  comment: z
    .string()
    .trim()
    .min(3, "Comment must be at least 3 characters")
    .max(2000, "Comment is too long"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
