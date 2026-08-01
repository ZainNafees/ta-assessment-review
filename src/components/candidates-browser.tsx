"use client";

import { useTransition, type ReactNode } from "react";
import { CandidateFilters } from "@/components/candidate-filters";
import { CandidateListSkeleton } from "@/components/skeletons";

type FilterValues = {
  role?: string;
  city?: string;
  stage?: string;
  status?: string;
  minScore?: string;
  maxScore?: string;
};

export function CandidatesBrowser({
  initial,
  children,
}: {
  initial: FilterValues;
  children: ReactNode;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <>
      <CandidateFilters initial={initial} pending={pending} startTransition={startTransition} />
      <div className="mt-6">{pending ? <CandidateListSkeleton /> : children}</div>
    </>
  );
}
