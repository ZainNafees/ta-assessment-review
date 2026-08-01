import { describe, expect, it } from "vitest";
import { reviewSchema } from "@/lib/review-schema";

describe("reviewSchema", () => {
  it("accepts a valid review payload", () => {
    const result = reviewSchema.safeParse({
      candidateId: "clx123",
      score: "82",
      recommendation: "HIRE",
      comment: "Strong App Router reasoning.",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.score).toBe(82);
    }
  });

  it("rejects out-of-range scores and short comments", () => {
    const result = reviewSchema.safeParse({
      candidateId: "clx123",
      score: 140,
      recommendation: "MAYBE",
      comment: "ok",
    });
    expect(result.success).toBe(false);
  });
});
