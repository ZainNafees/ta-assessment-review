"use client";

import { useActionState } from "react";
import { loginAction, type AuthState } from "@/app/actions/auth";

const initial: AuthState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, initial);

  return (
    <form action={action} className="flex w-full max-w-sm flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium text-[var(--ink)]">
          Reviewer name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          defaultValue="Demo Reviewer"
          className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-[var(--ink)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-medium text-[var(--ink)]">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-describedby={state.error ? "login-error" : "password-hint"}
          className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-[var(--ink)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        />
        <p id="password-hint" className="text-xs text-[var(--muted)]">
          Demo password: <code className="font-mono">reviewer</code>
        </p>
      </div>
      {state.error ? (
        <p id="login-error" role="alert" className="text-sm text-[var(--danger)]">
          {state.error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white outline-none transition hover:bg-[var(--accent-hover)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 disabled:opacity-60"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
