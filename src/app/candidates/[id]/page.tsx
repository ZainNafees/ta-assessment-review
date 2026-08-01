import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { AppHeader } from "@/components/app-header";
import { CandidateDetail } from "@/components/candidate-detail";
import { CandidateList } from "@/components/candidate-list";
import { prisma } from "@/lib/db";
import { getSessionCookieName, verifySessionToken } from "@/lib/auth";

export default async function CandidateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const jar = await cookies();
  const session = await verifySessionToken(
    jar.get(getSessionCookieName())?.value,
  );

  // Detail: one query with assessment + ordered reviews (no N+1)
  const [candidate, siblings] = await Promise.all([
    prisma.candidate.findUnique({
      where: { id },
      include: {
        assessment: true,
        reviews: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.candidate.findMany({
      include: { assessment: true },
      orderBy: [{ stage: "asc" }, { name: "asc" }],
      take: 30,
    }),
  ]);

  if (!candidate) {
    notFound();
  }

  return (
    <div className="min-h-screen">
      <AppHeader reviewerName={session?.name} />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Link
          href="/candidates"
          className="text-sm font-medium text-[var(--accent)] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          ← All candidates
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
          <aside className="hidden lg:block" aria-label="Candidate list">
            <CandidateList candidates={siblings} selectedId={id} />
          </aside>
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-8">
            <CandidateDetail candidate={candidate} />
          </div>
        </div>
      </main>
    </div>
  );
}
