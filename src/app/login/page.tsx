import { Suspense } from "react";
import { AppHeader } from "@/components/app-header";
import { LoginForm } from "@/components/login-form";

export default function LoginPage() {
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto flex max-w-6xl flex-col items-center px-4 py-16 sm:px-6">
        <div className="w-full max-w-md rounded-xl border border-[var(--line)] bg-[var(--surface)] p-8 shadow-[0_12px_40px_rgba(28,25,21,0.06)]">
          <h1
            className="text-3xl font-semibold tracking-tight text-[var(--ink)]"
            style={{ fontFamily: "var(--font-display), Georgia, serif" }}
          >
            Reviewer sign-in
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Demo auth for the assessment. Candidate data and CV links stay behind this gate.
          </p>
          <div className="mt-8">
            <Suspense fallback={<p className="text-sm text-[var(--muted)]">Loading form…</p>}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </main>
    </div>
  );
}
