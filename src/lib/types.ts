export const STAGES = [
  "APPLIED",
  "SCREENING",
  "ASSESSMENT",
  "REVIEW",
  "DECISION",
] as const;

export type Stage = (typeof STAGES)[number];

export const ASSESSMENT_STATUSES = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "SUBMITTED",
  "EXPIRED",
] as const;

export type AssessmentStatus = (typeof ASSESSMENT_STATUSES)[number];

export const RECOMMENDATIONS = ["HIRE", "MAYBE", "REJECT"] as const;

export type Recommendation = (typeof RECOMMENDATIONS)[number];
