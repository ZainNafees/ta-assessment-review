import Link from "next/link";
import type { Assessment, Candidate } from "@prisma/client";
import { formatStage, formatStatus } from "@/lib/labels";

type Row = Candidate & { assessment: Assessment | null };

export function CandidateList({
  candidates,
  selectedId,
}: {
  candidates: Row[];
  selectedId?: string;
}) {
  if (candidates.length === 0) {
    return (
      <div
        className="rounded-lg border border-dashed border-[var(--line)] bg-[var(--surface)] px-6 py-16 text-center"
        role="status"
      >
        <p className="text-base font-medium text-[var(--ink)]">No candidates match filters</p>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Clear filters or broaden score range to see more results.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-[var(--line)] overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--surface)]" role="list">
      {candidates.map((c) => {
        const active = c.id === selectedId;
        return (
          <li key={c.id}>
            <Link
              href={`/candidates/${c.id}`}
              aria-current={active ? "page" : undefined}
              className={`block px-4 py-3 outline-none transition hover:bg-[var(--wash)] focus-visible:bg-[var(--wash)] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--accent)] ${
                active ? "bg-[var(--wash)]" : ""
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--ink)]">{c.name}</p>
                  <p className="truncate text-sm text-[var(--muted)]">
                    {c.role} · {c.city}
                  </p>
                </div>
                <div className="shrink-0 text-right text-xs text-[var(--muted)]">
                  <p>{formatStage(c.stage)}</p>
                  <p>
                    {c.assessment
                      ? `${formatStatus(c.assessment.status)}${
                          c.assessment.score != null ? ` · ${c.assessment.score}` : ""
                        }`
                      : "No assessment"}
                  </p>
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
