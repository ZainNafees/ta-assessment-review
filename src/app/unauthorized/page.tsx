import Link from "next/link";
import { AppHeader } from "@/components/app-header";

export default async function UnauthorizedPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  const params = await searchParams;
  const from = params.from ?? "/candidates";

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-lg px-4 py-20 sm:px-6">
        <h1
          className="text-3xl font-semibold text-[var(--ink)]"
          style={{ fontFamily: "var(--font-display), Georgia, serif" }}
        >
          Unauthorized
        </h1>
        <p className="mt-3 text-[var(--muted)]">
          You need to sign in as a reviewer to view candidates, assessments, and private CV
          files.
        </p>
        <Link
          href={`/login?from=${encodeURIComponent(from)}`}
          className="mt-8 inline-flex cursor-pointer rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold outline-none hover:bg-[var(--accent-hover)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2"
          style={{ color: "#ffffff" }}
        >
          Go to sign-in
        </Link>
      </main>
    </div>
  );
}
