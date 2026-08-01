import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";

export function AppHeader({ reviewerName }: { reviewerName?: string }) {
  return (
    <header className="border-b border-[var(--line)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
            TechAbout
          </p>
          <Link
            href="/candidates"
            className="text-lg font-semibold text-[var(--ink)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            Assessment Review
          </Link>
        </div>
        {reviewerName ? (
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-[var(--muted)] sm:inline">
              Signed in as {reviewerName}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-md border border-[var(--line)] px-3 py-1.5 text-sm font-medium text-[var(--ink)] outline-none hover:bg-[var(--wash)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              >
                Sign out
              </button>
            </form>
          </div>
        ) : null}
      </div>
    </header>
  );
}
