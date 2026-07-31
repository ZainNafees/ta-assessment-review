import type { AssessmentStatus, Recommendation, Stage } from "@prisma/client";

export function formatStage(stage: Stage): string {
  return stage.charAt(0) + stage.slice(1).toLowerCase().replace("_", " ");
}

export function formatStatus(status: AssessmentStatus): string {
  return status
    .split("_")
    .map((w) => w.charAt(0) + w.slice(1).toLowerCase())
    .join(" ");
}

export function formatRecommendation(rec: Recommendation): string {
  return rec.charAt(0) + rec.slice(1).toLowerCase();
}

export const STAGE_OPTIONS: Stage[] = [
  "APPLIED",
  "SCREENING",
  "ASSESSMENT",
  "REVIEW",
  "DECISION",
];

export const STATUS_OPTIONS: AssessmentStatus[] = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "SUBMITTED",
  "EXPIRED",
];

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
