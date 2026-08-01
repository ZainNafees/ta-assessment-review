"use client";

import { useActionState, useEffect, useOptimistic, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  deleteReview,
  saveReview,
  type ReviewActionState,
} from "@/app/actions/reviews";
import { useToast } from "@/components/toast";
import { formatRecommendation } from "@/lib/labels";
import { scoreSchema, wordCount } from "@/lib/review-schema";
import type { Recommendation } from "@/lib/types";

type ReviewRow = {
  id: string;
  reviewerName: string;
  score: number;
  recommendation: Recommendation;
  comment: string;
  createdAt: string;
};

const initial: ReviewActionState = {};

/** Fixed locale/options so SSR and client render the same string. */
function formatReviewTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(new Date(iso));
}

export function ReviewPanel({
  candidateId,
  reviews,
}: {
  candidateId: string;
  reviews: ReviewRow[];
}) {
  const { showToast } = useToast();
  const [state, action, pending] = useActionState(saveReview, initial);
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteReview,
    initial,
  );
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [scoreError, setScoreError] = useState<string | null>(null);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [optimisticReviews, applyOptimistic] = useOptimistic(
    reviews,
    (
      current,
      update: { type: "add"; review: ReviewRow } | { type: "remove"; id: string },
    ) => {
      if (update.type === "add") return [update.review, ...current];
      return current.filter((r) => r.id !== update.id);
    },
  );
  const formRef = useRef<HTMLFormElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const lastSaveKey = useRef<string>("");
  const lastDeleteKey = useRef<string>("");

  // Only handle post-server outcomes here. Success toasts fire immediately on click
  // (flushSync) so they are not delayed by the server action / revalidatePath.
  useEffect(() => {
    const key = `${state.ok}-${state.error}-${JSON.stringify(state.fieldErrors)}`;
    if (!state.ok && !state.error && !state.fieldErrors) return;
    if (key === lastSaveKey.current) return;
    lastSaveKey.current = key;

    if (state.ok) {
      formRef.current?.reset();
      setScoreError(null);
      setCommentError(null);
      return;
    }

    if (state.fieldErrors?.score?.[0]) {
      setScoreError(state.fieldErrors.score[0]);
    }
    if (state.fieldErrors?.comment?.[0]) {
      setCommentError(state.fieldErrors.comment[0]);
    }

    if (state.error && !state.fieldErrors) {
      showToast(state.error, "error");
    }
  }, [state, showToast]);

  useEffect(() => {
    const key = `${deleteState.ok}-${deleteState.error}`;
    if (!deleteState.ok && !deleteState.error) return;
    if (key === lastDeleteKey.current) return;
    lastDeleteKey.current = key;

    if (deleteState.ok) {
      setPendingDeleteId(null);
      return;
    }

    if (deleteState.error) {
      showToast(deleteState.error, "error");
    }
  }, [deleteState, showToast]);

  useEffect(() => {
    if (pendingDeleteId) {
      cancelRef.current?.focus();
    }
  }, [pendingDeleteId]);

  const busy = pending || deletePending;
  const reviewToDelete = pendingDeleteId
    ? optimisticReviews.find((r) => r.id === pendingDeleteId)
    : null;

  return (
    <section className="flex flex-col gap-6" aria-labelledby="review-heading">
      <div>
        <h2 id="review-heading" className="text-lg font-semibold text-[var(--ink)]">
          Reviewer notes
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Scores update the candidate list after save (revalidated, not left stale).
          Comments need at least 10 words.
        </p>
      </div>

      <ul className="flex flex-col gap-3" aria-label="Previous reviews">
        {optimisticReviews.length === 0 ? (
          <li className="text-sm text-[var(--muted)]">No reviews yet.</li>
        ) : (
          optimisticReviews.map((r) => (
            <li
              key={r.id}
              className="rounded-md border border-[var(--line)] bg-[var(--wash)] px-3 py-3"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-[var(--ink)]">
                  {r.reviewerName}{" "}
                  <span className="font-normal text-[var(--muted)]">
                    · {formatRecommendation(r.recommendation)} · {r.score}/100
                  </span>
                </p>
                <div className="flex items-center gap-3">
                  <time className="text-xs text-[var(--muted)]" dateTime={r.createdAt}>
                    {formatReviewTime(r.createdAt)} UTC
                  </time>
                  {!r.id.startsWith("optimistic-") ? (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setPendingDeleteId(r.id)}
                      className="cursor-pointer text-xs font-medium text-[var(--danger)] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Delete
                    </button>
                  ) : null}
                </div>
              </div>
              <p className="mt-1 text-sm text-[var(--ink)]">{r.comment}</p>
            </li>
          ))
        )}
      </ul>

      {reviewToDelete ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--ink)]/40 p-4"
          role="presentation"
          onClick={() => !deletePending && setPendingDeleteId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-review-title"
            aria-describedby="delete-review-desc"
            className="w-full max-w-sm rounded-lg border border-[var(--line)] bg-[var(--surface)] p-5 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="delete-review-title" className="text-lg font-semibold text-[var(--ink)]">
              Delete review?
            </h3>
            <p id="delete-review-desc" className="mt-2 text-sm text-[var(--muted)]">
              Are you sure you want to delete this review note? This cannot be undone.
            </p>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button
                ref={cancelRef}
                type="button"
                disabled={deletePending}
                onClick={() => setPendingDeleteId(null)}
                className="cursor-pointer rounded-md border border-[var(--line)] px-3 py-2 text-sm font-medium text-[var(--ink)] outline-none hover:bg-[var(--wash)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-60"
              >
                Cancel
              </button>
              <form
                action={(fd) => {
                  flushSync(() => {
                    showToast("Review deleted.", "success");
                    applyOptimistic({ type: "remove", id: reviewToDelete.id });
                    setPendingDeleteId(null);
                  });
                  return deleteAction(fd);
                }}
              >
                <input type="hidden" name="reviewId" value={reviewToDelete.id} />
                <input type="hidden" name="candidateId" value={candidateId} />
                <button
                  type="submit"
                  disabled={deletePending}
                  className="cursor-pointer rounded-md bg-[var(--danger)] px-3 py-2 text-sm font-semibold !text-white outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deletePending ? "Deleting…" : "Confirm"}
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      <form
        ref={formRef}
        action={(fd) => {
          const scoreResult = scoreSchema.safeParse(fd.get("score"));
          if (!scoreResult.success) {
            const message =
              scoreResult.error.issues[0]?.message ?? "Score must be 100 or less";
            flushSync(() => {
              setScoreError(message);
              setCommentError(null);
            });
            return;
          }

          const comment = String(fd.get("comment") ?? "");
          if (wordCount(comment) < 10) {
            flushSync(() => {
              setScoreError(null);
              setCommentError("Comment must be at least 10 words");
            });
            return;
          }

          flushSync(() => {
            setScoreError(null);
            setCommentError(null);
            showToast("Review saved.", "success");
            applyOptimistic({
              type: "add",
              review: {
                id: `optimistic-${Date.now()}`,
                reviewerName: "You",
                score: scoreResult.data,
                recommendation: (fd.get("recommendation") as Recommendation) || "MAYBE",
                comment,
                createdAt: new Date().toISOString(),
              },
            });
          });
          return action(fd);
        }}
        className="flex flex-col gap-4 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-4"
        aria-busy={busy}
      >
        <input type="hidden" name="candidateId" value={candidateId} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="score" className="text-sm font-medium text-[var(--ink)]">
              Score (0–100)
            </label>
            <input
              id="score"
              name="score"
              type="number"
              min={0}
              max={100}
              step={1}
              placeholder="0–100"
              aria-invalid={Boolean(scoreError)}
              aria-describedby={scoreError ? "score-error" : "score-hint"}
              onChange={(e) => {
                const value = e.target.value;
                if (!value.trim()) {
                  setScoreError(null);
                  return;
                }
                const result = scoreSchema.safeParse(value);
                setScoreError(
                  result.success
                    ? null
                    : (result.error.issues[0]?.message ?? "Score must be 100 or less"),
                );
              }}
              className={`rounded-md border bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
                scoreError ? "border-[var(--danger)]" : "border-[var(--line)]"
              }`}
            />
            {scoreError ? (
              <p id="score-error" role="alert" className="text-xs text-[var(--danger)]">
                {scoreError}
              </p>
            ) : (
              <p id="score-hint" className="text-xs text-[var(--muted)]">
                Must be 100 or less (0–100).
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="recommendation" className="text-sm font-medium text-[var(--ink)]">
              Recommendation
            </label>
            <select
              id="recommendation"
              name="recommendation"
              required
              defaultValue="MAYBE"
              aria-invalid={Boolean(state.fieldErrors?.recommendation)}
              className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <option value="HIRE">Hire</option>
              <option value="MAYBE">Maybe</option>
              <option value="REJECT">Reject</option>
            </select>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="comment" className="text-sm font-medium text-[var(--ink)]">
            Comment (min. 10 words)
          </label>
          <textarea
            id="comment"
            name="comment"
            rows={4}
            aria-invalid={Boolean(commentError)}
            aria-describedby={commentError ? "comment-error" : "comment-hint"}
            onChange={() => {
              if (commentError) setCommentError(null);
            }}
            className={`rounded-md border bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] ${
              commentError ? "border-[var(--danger)]" : "border-[var(--line)]"
            }`}
            placeholder="What stood out? What would you probe in the follow-up call? Write at least 10 words."
          />
          {commentError ? (
            <p id="comment-error" role="alert" className="text-xs text-[var(--danger)]">
              {commentError}
            </p>
          ) : (
            <p id="comment-hint" className="text-xs text-[var(--muted)]">
              At least 10 words required.
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={busy}
          className="cursor-pointer self-start rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white outline-none hover:bg-[var(--accent-hover)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save review"}
        </button>
      </form>
    </section>
  );
}
