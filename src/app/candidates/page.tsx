import { Suspense } from "react";
import { cookies } from "next/headers";
import { AppHeader } from "@/components/app-header";
import { CandidateList } from "@/components/candidate-list";
import { CandidatesBrowser } from "@/components/candidates-browser";
import { CandidateListSkeleton } from "@/components/skeletons";
import { prisma } from "@/lib/db";
import { getSessionCookieName, verifySessionToken } from "@/lib/auth";
import { buildCandidateWhere, parseCandidateFilters } from "@/lib/filters";

async function FilteredCandidateList({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const filters = parseCandidateFilters(searchParams);
  const candidates = await prisma.candidate.findMany({
    where: buildCandidateWhere(filters),
    include: { assessment: true },
    orderBy: [{ stage: "asc" }, { name: "asc" }],
  });

  return (
    <div>
      <p className="mb-2 text-sm text-[var(--muted)]" aria-live="polite">
        {candidates.length} candidate{candidates.length === 1 ? "" : "s"}
      </p>
      <CandidateList candidates={candidates} />
    </div>
  );
}

export default async function CandidatesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = parseCandidateFilters(params);
  const jar = await cookies();
  const session = await verifySessionToken(
    jar.get(getSessionCookieName())?.value,
  );

  const filterValues = {
    role: filters.role,
    city: filters.city,
    stage: filters.stage,
    status: filters.status,
    minScore: filters.minScore?.toString(),
    maxScore: filters.maxScore?.toString(),
  };

  const listKey = [
    filters.role,
    filters.city,
    filters.stage,
    filters.status,
    filters.minScore,
    filters.maxScore,
  ].join("|");

  return (
    <div className="min-h-screen">
      <AppHeader reviewerName={session?.name} />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <h1
            className="text-3xl font-semibold tracking-tight text-[var(--ink)]"
            style={{ fontFamily: "var(--font-display), Georgia, serif" }}
          >
            Candidates
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Filter by role, city, score, stage, and assessment status. Select a row for the
            detail view.
          </p>
        </div>

        <CandidatesBrowser initial={filterValues}>
          <Suspense key={listKey} fallback={<CandidateListSkeleton />}>
            <FilteredCandidateList searchParams={params} />
          </Suspense>
        </CandidatesBrowser>
      </main>
    </div>
  );
}
