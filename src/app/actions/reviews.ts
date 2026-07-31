"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import {
  getSessionCookieName,
  verifySessionToken,
} from "@/lib/auth";
import { reviewSchema } from "@/lib/review-schema";
import type { Recommendation } from "@prisma/client";

export type ReviewActionState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function saveReview(
  _prev: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const jar = await cookies();
  const session = verifySessionToken(jar.get(getSessionCookieName())?.value);
  if (!session) {
    return { error: "Unauthorized. Please sign in again." };
  }

  const parsed = reviewSchema.safeParse({
    candidateId: formData.get("candidateId"),
    score: formData.get("score"),
    recommendation: formData.get("recommendation"),
    comment: formData.get("comment"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { candidateId, score, recommendation, comment } = parsed.data;

  const candidate = await prisma.candidate.findUnique({
    where: { id: candidateId },
    include: { assessment: true },
  });

  if (!candidate) {
    return { error: "Candidate not found." };
  }

  await prisma.$transaction([
    prisma.review.create({
      data: {
        candidateId,
        reviewerName: session.name,
        score,
        recommendation: recommendation as Recommendation,
        comment,
      },
    }),
    prisma.assessment.update({
      where: { candidateId },
      data: { score },
    }),
    prisma.candidate.update({
      where: { id: candidateId },
      data: { stage: "REVIEW" },
    }),
  ]);

  // Fresh scores/recommendations must not stay stale on list or detail
  revalidatePath("/candidates");
  revalidatePath(`/candidates/${candidateId}`);

  return { ok: true };
}
