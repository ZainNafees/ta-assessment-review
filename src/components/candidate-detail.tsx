import type { Assessment, Candidate, Review } from "@prisma/client";
import { formatStage, formatStatus } from "@/lib/labels";
import { ReviewPanel } from "@/components/review-panel";

type ScreeningQA = { question: string; answer: string };

type Detail = Candidate & {
  assessment: Assessment | null;
  reviews: Review[];
};

export function CandidateDetail({ candidate }: { candidate: Detail }) {
  const assessment = candidate.assessment;
  let screening: ScreeningQA[] = [];
  if (assessment?.screeningJson) {
    try {
      screening = JSON.parse(assessment.screeningJson) as ScreeningQA[];
    } catch {
      screening = [];
    }
  }

  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-2 border-b border-[var(--line)] pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">
          {candidate.name}
        </h1>
        <p className="text-sm text-[var(--muted)]">
          {candidate.email} · {candidate.role} · {candidate.city} ·{" "}
          {formatStage(candidate.stage)}
        </p>
      </header>

      <section aria-labelledby="profile-heading" className="grid gap-4 sm:grid-cols-2">
        <h2 id="profile-heading" className="sr-only">
          Profile
        </h2>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">CV</p>
          {assessment ? (
            <a
              href={`/api/cv/${candidate.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-block cursor-pointer text-sm font-medium text-[var(--accent)] underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              Open private CV
            </a>
          ) : (
            <p className="mt-1 text-sm text-[var(--muted)]">No CV on file</p>
          )}
          <p className="mt-1 text-xs text-[var(--muted)]">
            Served only to authenticated reviewers (raw path never exposed).
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
            Assessment status
          </p>
          <p className="mt-1 text-sm text-[var(--ink)]">
            {assessment ? formatStatus(assessment.status) : "—"}
            {assessment?.score != null ? ` · Score ${assessment.score}` : ""}
          </p>
        </div>
      </section>

      <section aria-labelledby="screening-heading">
        <h2 id="screening-heading" className="text-lg font-semibold text-[var(--ink)]">
          Screening answers
        </h2>
        {screening.length === 0 ? (
          <p className="mt-2 text-sm text-[var(--muted)]">No screening answers yet.</p>
        ) : (
          <dl className="mt-3 flex flex-col gap-3">
            {screening.map((qa) => (
              <div key={qa.question} className="rounded-md border border-[var(--line)] px-3 py-3">
                <dt className="text-sm font-medium text-[var(--ink)]">{qa.question}</dt>
                <dd className="mt-1 text-sm text-[var(--muted)]">{qa.answer}</dd>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section aria-labelledby="brief-heading">
        <h2 id="brief-heading" className="text-lg font-semibold text-[var(--ink)]">
          Assessment brief
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink)]">
          {assessment?.brief ?? "No brief assigned."}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
              Submitted work
            </p>
            {assessment?.submissionUrl ? (
              <a
                href={assessment.submissionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-sm font-medium text-[var(--accent)] underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                Open submission
              </a>
            ) : (
              <p className="mt-1 text-sm text-[var(--muted)]">Not submitted yet</p>
            )}
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
              Time taken
            </p>
            <p className="mt-1 text-sm text-[var(--ink)]">
              {assessment?.timeTakenMin != null
                ? `${assessment.timeTakenMin} minutes`
                : "—"}
            </p>
          </div>
        </div>
      </section>

      <ReviewPanel
        candidateId={candidate.id}
        reviews={candidate.reviews.map((r) => ({
          id: r.id,
          reviewerName: r.reviewerName,
          score: r.score,
          recommendation: r.recommendation as import("@/lib/types").Recommendation,
          comment: r.comment,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </article>
  );
}
