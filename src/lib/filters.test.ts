import { describe, expect, it } from "vitest";
import { buildCandidateWhere, parseCandidateFilters } from "@/lib/filters";

describe("parseCandidateFilters", () => {
  it("parses valid filters and ignores invalid enums", () => {
    const filters = parseCandidateFilters({
      role: "Frontend Engineer",
      city: "Karachi",
      stage: "REVIEW",
      status: "SUBMITTED",
      minScore: "60",
      maxScore: "90",
    });

    expect(filters).toEqual({
      role: "Frontend Engineer",
      city: "Karachi",
      stage: "REVIEW",
      status: "SUBMITTED",
      minScore: 60,
      maxScore: 90,
    });
  });

  it("drops invalid stage/status values", () => {
    const filters = parseCandidateFilters({
      stage: "NOT_A_STAGE",
      status: "nope",
      minScore: "abc",
    });
    expect(filters.stage).toBeUndefined();
    expect(filters.status).toBeUndefined();
    expect(filters.minScore).toBeUndefined();
  });
});

describe("buildCandidateWhere", () => {
  it("nests assessment filters for a single Prisma query", () => {
    const where = buildCandidateWhere({
      role: "UI Engineer",
      status: "SUBMITTED",
      minScore: 70,
      maxScore: 95,
    });

    expect(where).toEqual({
      role: "UI Engineer",
      assessment: {
        status: "SUBMITTED",
        score: { gte: 70, lte: 95 },
      },
    });
  });

  it("returns empty where when no filters set", () => {
    expect(buildCandidateWhere({})).toEqual({});
  });
});
