import type { Prisma } from "@prisma/client";
import {
  ASSESSMENT_STATUSES,
  STAGES,
  type AssessmentStatus,
  type Stage,
} from "@/lib/types";

export type CandidateFilters = {
  role?: string;
  city?: string;
  stage?: Stage;
  status?: AssessmentStatus;
  minScore?: number;
  maxScore?: number;
};

const STAGE_SET = new Set<string>(STAGES);
const STATUS_SET = new Set<string>(ASSESSMENT_STATUSES);

function parseIntOrUndefined(value: string | undefined): number | undefined {
  if (value === undefined || value === "") return undefined;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? n : undefined;
}

export function parseCandidateFilters(
  params: Record<string, string | string[] | undefined>,
): CandidateFilters {
  const get = (key: string) => {
    const v = params[key];
    return Array.isArray(v) ? v[0] : v;
  };

  const role = get("role")?.trim() || undefined;
  const city = get("city")?.trim() || undefined;
  const stageRaw = get("stage");
  const statusRaw = get("status");
  const stage =
    stageRaw && STAGE_SET.has(stageRaw) ? (stageRaw as Stage) : undefined;
  const status =
    statusRaw && STATUS_SET.has(statusRaw)
      ? (statusRaw as AssessmentStatus)
      : undefined;

  return {
    role,
    city,
    stage,
    status,
    minScore: parseIntOrUndefined(get("minScore")),
    maxScore: parseIntOrUndefined(get("maxScore")),
  };
}

/**
 * Builds a single Prisma where clause so the list page stays one query
 * (with include) instead of N+1 filter round-trips.
 */
export function buildCandidateWhere(
  filters: CandidateFilters,
): Prisma.CandidateWhereInput {
  const where: Prisma.CandidateWhereInput = {};

  if (filters.role) {
    where.role = filters.role;
  }
  if (filters.city) {
    where.city = filters.city;
  }
  if (filters.stage) {
    where.stage = filters.stage;
  }

  const assessment: Prisma.AssessmentWhereInput = {};
  if (filters.status) {
    assessment.status = filters.status;
  }
  if (filters.minScore !== undefined || filters.maxScore !== undefined) {
    assessment.score = {};
    if (filters.minScore !== undefined) {
      assessment.score.gte = filters.minScore;
    }
    if (filters.maxScore !== undefined) {
      assessment.score.lte = filters.maxScore;
    }
  }

  if (Object.keys(assessment).length > 0) {
    where.assessment = assessment;
  }

  return where;
}
