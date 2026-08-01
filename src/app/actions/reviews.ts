"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import {
  getSessionCookieName,
  verifySessionToken,
} from "@/lib/auth";
import { reviewSchema } from "@/lib/review-schema";

export type ReviewActionState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  message?: string;
};

function asString(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

export async function saveReview(
  _prev: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const jar = await cookies();
  const session = await verifySessionToken(
    jar.get(getSessionCookieName())?.value,
  );
  if (!session) {
    return { error: "Unauthorized. Please sign in again." };
  }

  const parsed = reviewSchema.safeParse({
    candidateId: asString(formData.get("candidateId")),
    score: asString(formData.get("score")),
    recommendation: asString(formData.get("recommendation")),
    comment: asString(formData.get("comment")),
  });

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const firstFieldError = Object.values(fieldErrors).flat()[0];
    return {
      error: firstFieldError ?? "Please fix the highlighted fields.",
      fieldErrors,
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

  try {
    await prisma.$transaction(async (tx) => {
      await tx.review.create({
        data: {
          candidateId,
          reviewerName: session.name,
          score,
          recommendation,
          comment,
        },
      });

      if (candidate.assessment) {
        await tx.assessment.update({
          where: { candidateId },
          data: { score },
        });
      }

      await tx.candidate.update({
        where: { id: candidateId },
        data: { stage: "REVIEW" },
      });
    });
  } catch {
    return { error: "Could not save review. Please try again." };
  }

  revalidatePath("/candidates");
  revalidatePath(`/candidates/${candidateId}`);

  return { ok: true, message: "Review saved." };
}

export async function deleteReview(
  _prev: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const jar = await cookies();
  const session = await verifySessionToken(
    jar.get(getSessionCookieName())?.value,
  );
  if (!session) {
    return { error: "Unauthorized. Please sign in again." };
  }

  const reviewId = asString(formData.get("reviewId"));
  const candidateId = asString(formData.get("candidateId"));
  if (!reviewId || !candidateId) {
    return { error: "Missing review or candidate." };
  }

  const existing = await prisma.review.findFirst({
    where: { id: reviewId, candidateId },
  });
  if (!existing) {
    return { error: "Review not found." };
  }

  try {
    await prisma.review.delete({ where: { id: reviewId } });

    const latest = await prisma.review.findFirst({
      where: { candidateId },
      orderBy: { createdAt: "desc" },
    });

    await prisma.assessment.updateMany({
      where: { candidateId },
      data: { score: latest?.score ?? null },
    });
  } catch {
    return { error: "Could not delete review. Please try again." };
  }

  revalidatePath("/candidates");
  revalidatePath(`/candidates/${candidateId}`);

  return { ok: true, message: "Review deleted." };
}
