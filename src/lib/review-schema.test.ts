import { describe, expect, it } from "vitest";
import { reviewSchema, scoreSchema } from "@/lib/review-schema";

const tenWords =
  "Strong App Router reasoning and clear component boundaries look solid.";

describe("reviewSchema", () => {
  it("accepts a valid review payload with at least 10 words", () => {
    const result = reviewSchema.safeParse({
      candidateId: "clx123",
      score: "82",
      recommendation: "HIRE",
      comment: tenWords,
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
      comment: "ok too short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects comments under 10 words", () => {
    const result = reviewSchema.safeParse({
      candidateId: "clx123",
      score: 80,
      recommendation: "HIRE",
      comment: "Only a few words here.",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.comment?.[0]).toMatch(/10 words/i);
    }
  });

  it("rejects empty score", () => {
    const empty = scoreSchema.safeParse("");
    const missing = scoreSchema.safeParse(undefined);
    expect(empty.success).toBe(false);
    expect(missing.success).toBe(false);
    if (!empty.success) {
      expect(empty.error.issues[0]?.message).toMatch(/required/i);
    }
  });

  it("rejects scores outside 0–100 via scoreSchema", () => {
    expect(scoreSchema.safeParse(-1).success).toBe(false);
    expect(scoreSchema.safeParse(101).success).toBe(false);
    expect(scoreSchema.safeParse(100).success).toBe(true);
    expect(scoreSchema.safeParse(0).success).toBe(true);
  });
});
