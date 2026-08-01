function Bone({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-[var(--wash)] ${className}`} />;
}

export function FiltersSkeleton() {
  return (
    <div
      className="flex flex-col gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-4"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-end gap-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex min-w-[7rem] flex-1 flex-col gap-1">
            <Bone className="h-3 w-16" />
            <Bone className="h-10 w-full" />
          </div>
        ))}
        <Bone className="h-10 w-16 shrink-0" />
      </div>
      <p className="sr-only">Loading filters…</p>
    </div>
  );
}

export function CandidateListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-live="polite">
      <Bone className="mb-2 h-4 w-28" />
      <ul
        className="divide-y divide-[var(--line)] overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--surface)]"
        role="list"
      >
        {Array.from({ length: rows }).map((_, i) => (
          <li key={i} className="px-4 py-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-2">
                <Bone className="h-4 w-40 max-w-full" />
                <Bone className="h-3 w-56 max-w-full" />
              </div>
              <div className="flex shrink-0 flex-col items-end gap-2">
                <Bone className="h-3 w-16" />
                <Bone className="h-3 w-20" />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <p className="sr-only">Loading candidates…</p>
    </div>
  );
}

export function CandidateDetailSkeleton() {
  return (
    <div className="flex flex-col gap-8" aria-busy="true" aria-live="polite">
      <header className="flex flex-col gap-2 border-b border-[var(--line)] pb-4">
        <Bone className="h-8 w-56 max-w-full" />
        <Bone className="h-4 w-80 max-w-full" />
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Bone className="h-3 w-10" />
          <Bone className="h-4 w-28" />
          <Bone className="h-3 w-52 max-w-full" />
        </div>
        <div className="space-y-2">
          <Bone className="h-3 w-28" />
          <Bone className="h-4 w-36" />
        </div>
      </section>

      <section className="space-y-3">
        <Bone className="h-6 w-44" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="space-y-2 rounded-md border border-[var(--line)] px-3 py-3">
            <Bone className="h-4 w-48 max-w-full" />
            <Bone className="h-3 w-full" />
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <Bone className="h-6 w-40" />
        <Bone className="h-16 w-full" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <Bone className="h-3 w-24" />
            <Bone className="h-4 w-32" />
          </div>
          <div className="space-y-2">
            <Bone className="h-3 w-20" />
            <Bone className="h-4 w-24" />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <Bone className="h-6 w-28" />
        <Bone className="h-40 w-full rounded-md" />
      </section>

      <p className="sr-only">Loading candidate details…</p>
    </div>
  );
}

export function CandidatesPageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-busy="true" aria-live="polite">
      <Bone className="h-8 w-48" />
      <Bone className="mt-2 h-4 w-80 max-w-full" />
      <div className="mt-6">
        <FiltersSkeleton />
      </div>
      <div className="mt-6">
        <CandidateListSkeleton />
      </div>
    </div>
  );
}

export function CandidateDetailPageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6" aria-busy="true" aria-live="polite">
      <Bone className="h-4 w-32" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <CandidateListSkeleton rows={8} />
        </aside>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-8">
          <CandidateDetailSkeleton />
        </div>
      </div>
    </div>
  );
}
