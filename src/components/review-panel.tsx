"use client";

import { useActionState, useEffect, useOptimistic, useRef } from "react";
import { saveReview, type ReviewActionState } from "@/app/actions/reviews";
import { formatRecommendation } from "@/lib/labels";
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

export function ReviewPanel({
  candidateId,
  reviews,
}: {
  candidateId: string;
  reviews: ReviewRow[];
}) {
  const [state, action, pending] = useActionState(saveReview, initial);
  const [optimisticReviews, addOptimistic] = useOptimistic(
    reviews,
    (current, next: ReviewRow) => [next, ...current],
  );
  const formRef = useRef<HTMLFormElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      liveRef.current?.focus();
    }
  }, [state.ok]);

  return (
    <section className="flex flex-col gap-6" aria-labelledby="review-heading">
      <div>
        <h2 id="review-heading" className="text-lg font-semibold text-[var(--ink)]">
          Reviewer notes
        </h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Scores update the candidate list after save (revalidated, not left stale).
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
                <time className="text-xs text-[var(--muted)]" dateTime={r.createdAt}>
                  {new Date(r.createdAt).toLocaleString()}
                </time>
              </div>
              <p className="mt-1 text-sm text-[var(--ink)]">{r.comment}</p>
            </li>
          ))
        )}
      </ul>

      <form
        ref={formRef}
        action={(fd) => {
          addOptimistic({
            id: `optimistic-${Date.now()}`,
            reviewerName: "You",
            score: Number(fd.get("score") ?? 0),
            recommendation: (fd.get("recommendation") as Recommendation) || "MAYBE",
            comment: String(fd.get("comment") ?? ""),
            createdAt: new Date().toISOString(),
          });
          return action(fd);
        }}
        className="flex flex-col gap-4 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-4"
        aria-busy={pending}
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
              required
              defaultValue={70}
              aria-invalid={Boolean(state.fieldErrors?.score)}
              aria-describedby={state.fieldErrors?.score ? "score-error" : undefined}
              className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            />
            {state.fieldErrors?.score ? (
              <p id="score-error" className="text-xs text-[var(--danger)]">
                {state.fieldErrors.score[0]}
              </p>
            ) : null}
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
            Comment
          </label>
          <textarea
            id="comment"
            name="comment"
            required
            rows={3}
            aria-invalid={Boolean(state.fieldErrors?.comment)}
            aria-describedby={state.fieldErrors?.comment ? "comment-error" : undefined}
            className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            placeholder="What stood out? What would you probe in the follow-up call?"
          />
          {state.fieldErrors?.comment ? (
            <p id="comment-error" className="text-xs text-[var(--danger)]">
              {state.fieldErrors.comment[0]}
            </p>
          ) : null}
        </div>
        {state.error ? (
          <p role="alert" className="text-sm text-[var(--danger)]">
            {state.error}
          </p>
        ) : null}
        <p
          ref={liveRef}
          tabIndex={-1}
          aria-live="polite"
          className="text-sm text-[var(--success)] outline-none"
        >
          {state.ok ? "Review saved." : "\u00A0"}
        </p>
        <button
          type="submit"
          disabled={pending}
          className="self-start rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white outline-none hover:bg-[var(--accent-hover)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save review"}
        </button>
      </form>
    </section>
  );
}
