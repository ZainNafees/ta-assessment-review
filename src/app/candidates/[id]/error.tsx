"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CandidateError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center">
      <h1 className="text-2xl font-semibold text-[var(--ink)]">Something went wrong</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        We could not load this candidate. Try again or return to the list.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Try again
        </button>
        <button
          type="button"
          onClick={() => router.push("/candidates")}
          className="rounded-md border border-[var(--line)] px-4 py-2 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Back to list
        </button>
      </div>
    </div>
  );
}
