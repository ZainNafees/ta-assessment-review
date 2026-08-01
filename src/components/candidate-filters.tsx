"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type TransitionStartFunction } from "react";
import {
  CITY_OPTIONS,
  ROLE_OPTIONS,
  STAGE_OPTIONS,
  STATUS_OPTIONS,
  formatStage,
  formatStatus,
} from "@/lib/labels";

const SCORE_DEBOUNCE_MS = 2000;

function SelectField({
  id,
  label,
  name,
  value,
  onChange,
  children,
}: {
  id: string;
  label: string;
  name: string;
  value: string;
  onChange: (name: string, value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-[9rem] flex-1 flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
        {label}
      </label>
      <select
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(name, e.target.value)}
        className="rounded-md border border-[var(--line)] bg-white px-2.5 py-2 text-sm text-[var(--ink)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
      >
        {children}
      </select>
    </div>
  );
}

export function CandidateFilters({
  initial,
  pending,
  startTransition,
}: {
  initial: {
    role?: string;
    city?: string;
    stage?: string;
    status?: string;
    minScore?: string;
    maxScore?: string;
  };
  pending: boolean;
  startTransition: TransitionStartFunction;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [minScore, setMinScore] = useState(initial.minScore ?? "");
  const [maxScore, setMaxScore] = useState(initial.maxScore ?? "");

  const update = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (!value) params.delete(name);
      else params.set(name, value);
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`);
      });
    },
    [pathname, router, searchParams, startTransition],
  );

  useEffect(() => {
    setMinScore(initial.minScore ?? "");
    setMaxScore(initial.maxScore ?? "");
  }, [initial.minScore, initial.maxScore]);

  useEffect(() => {
    const currentMin = initial.minScore ?? "";
    const currentMax = initial.maxScore ?? "";
    if (minScore === currentMin && maxScore === currentMax) return;

    const timer = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (!minScore) params.delete("minScore");
      else params.set("minScore", minScore);
      if (!maxScore) params.delete("maxScore");
      else params.set("maxScore", maxScore);
      startTransition(() => {
        router.push(`${pathname}?${params.toString()}`);
      });
    }, SCORE_DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [
    minScore,
    maxScore,
    initial.minScore,
    initial.maxScore,
    pathname,
    router,
    searchParams,
    startTransition,
  ]);

  const clear = () => {
    setMinScore("");
    setMaxScore("");
    startTransition(() => router.push(pathname));
  };

  return (
    <div
      className="flex flex-col gap-3 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-4"
      aria-busy={pending}
    >
      <div className="flex flex-wrap items-end gap-3">
        <SelectField id="filter-role" label="Role" name="role" value={initial.role ?? ""} onChange={update}>
          <option value="">All roles</option>
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </SelectField>
        <SelectField id="filter-city" label="City" name="city" value={initial.city ?? ""} onChange={update}>
          <option value="">All cities</option>
          {CITY_OPTIONS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </SelectField>
        <SelectField id="filter-stage" label="Stage" name="stage" value={initial.stage ?? ""} onChange={update}>
          <option value="">All stages</option>
          {STAGE_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {formatStage(s)}
            </option>
          ))}
        </SelectField>
        <SelectField
          id="filter-status"
          label="Assessment"
          name="status"
          value={initial.status ?? ""}
          onChange={update}
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {formatStatus(s)}
            </option>
          ))}
        </SelectField>
        <div className="flex min-w-[7rem] flex-1 flex-col gap-1">
          <label htmlFor="filter-min-score" className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
            Min score
          </label>
          <input
            id="filter-min-score"
            type="number"
            min={0}
            max={100}
            value={minScore}
            onChange={(e) => setMinScore(e.target.value)}
            className="rounded-md border border-[var(--line)] bg-white px-2.5 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>
        <div className="flex min-w-[7rem] flex-1 flex-col gap-1">
          <label htmlFor="filter-max-score" className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
            Max score
          </label>
          <input
            id="filter-max-score"
            type="number"
            min={0}
            max={100}
            value={maxScore}
            onChange={(e) => setMaxScore(e.target.value)}
            className="rounded-md border border-[var(--line)] bg-white px-2.5 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          />
        </div>
        <button
          type="button"
          onClick={clear}
          className="rounded-md border border-[var(--line)] px-3 py-2 text-sm font-medium text-[var(--ink)] outline-none hover:bg-[var(--wash)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
