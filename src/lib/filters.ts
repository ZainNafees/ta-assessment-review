import {
  AssessmentStatus,
  Prisma,
  Stage,
} from "@prisma/client";

export type CandidateFilters = {
  role?: string;
  city?: string;
  stage?: Stage;
  status?: AssessmentStatus;
  minScore?: number;
  maxScore?: number;
};

const STAGES = new Set(Object.values(Stage));
const STATUSES = new Set(Object.values(AssessmentStatus));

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
  const stage = stageRaw && STAGES.has(stageRaw as Stage) ? (stageRaw as Stage) : undefined;
  const status =
    statusRaw && STATUSES.has(statusRaw as AssessmentStatus)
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
