import {
  ASSESSMENT_STATUSES,
  STAGES,
  type AssessmentStatus,
  type Recommendation,
  type Stage,
} from "@/lib/types";

export function formatStage(stage: string): string {
  return stage.charAt(0) + stage.slice(1).toLowerCase().replace("_", " ");
}

export function formatStatus(status: string): string {
  return status
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

export function formatRecommendation(rec: string): string {
  return rec.charAt(0) + rec.slice(1).toLowerCase();
}

export const STAGE_OPTIONS: Stage[] = [...STAGES];
export const STATUS_OPTIONS: AssessmentStatus[] = [...ASSESSMENT_STATUSES];

export const ROLE_OPTIONS = [
  "Frontend Engineer",
  "Full-Stack Engineer",
  "UI Engineer",
];

export const CITY_OPTIONS = [
  "Karachi",
  "Lahore",
  "Islamabad",
  "Remote",
  "Berlin",
  "London",
];

export type { Recommendation };
