import { describe, expect, it } from "vitest";
import { createSessionToken, verifyPassword, verifySessionToken } from "@/lib/auth";

describe("auth helpers", () => {
  it("verifies the demo password with constant-time compare", () => {
    process.env.REVIEWER_PASSWORD = "reviewer";
    expect(verifyPassword("reviewer")).toBe(true);
    expect(verifyPassword("wrong")).toBe(false);
  });

  it("round-trips a signed session token", async () => {
    process.env.REVIEWER_SECRET = "test-secret-for-vitest-only";
    const token = await createSessionToken("Test Reviewer", 60_000);
    const session = await verifySessionToken(token);
    expect(session?.name).toBe("Test Reviewer");
  });

  it("rejects tampered tokens", async () => {
    process.env.REVIEWER_SECRET = "test-secret-for-vitest-only";
    const token = await createSessionToken("Test Reviewer", 60_000);
    const tampered = token.replace(/\.[0-9a-f]+$/, ".deadbeef");
    expect(await verifySessionToken(tampered)).toBeNull();
  });
});
