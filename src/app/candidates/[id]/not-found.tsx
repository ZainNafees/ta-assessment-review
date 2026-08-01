import Link from "next/link";

export default function CandidateNotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold text-[var(--ink)]">Candidate not found</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        That candidate may have been removed or the link is incorrect.
      </p>
      <Link
        href="/candidates"
        className="mt-6 inline-flex rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        Back to candidates
      </Link>
    </div>
  );
}
