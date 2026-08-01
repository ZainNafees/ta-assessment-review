import { PrismaClient } from "@prisma/client";
import type { AssessmentStatus, Recommendation, Stage } from "../src/lib/types";

const prisma = new PrismaClient();

type ScreeningQA = { question: string; answer: string };

const roles = [
  "Frontend Engineer",
  "Full-Stack Engineer",
  "UI Engineer",
];

const cities = ["Karachi", "Lahore", "Islamabad", "Remote", "Berlin", "London"];

const briefs = [
  "Build a small Next.js App Router hiring dashboard with filters, detail view, and review actions. Prefer practical judgment over over-engineering.",
  "Ship a responsive candidate review UI with Server Components for data and Client Components for interactive filters. Document caching choices.",
  "Implement assessment review flow: list, detail, score/recommendation persistence. Include empty, loading, and unauthorized states.",
];

const screeningSets: ScreeningQA[][] = [
  [
    { question: "Years of React experience?", answer: "4 years building production SPAs and Next.js apps." },
    { question: "Comfortable with App Router?", answer: "Yes — used RSC, Server Actions, and route handlers in recent work." },
    { question: "Preferred styling approach?", answer: "Tailwind with a small set of design tokens." },
  ],
  [
    { question: "Years of React experience?", answer: "2 years; strong TypeScript fundamentals." },
    { question: "Comfortable with App Router?", answer: "Learning curve done — shipped two App Router projects." },
    { question: "Preferred styling approach?", answer: "CSS Modules or Tailwind depending on team conventions." },
  ],
  [
    { question: "Years of React experience?", answer: "6 years including design-system contributions." },
    { question: "Comfortable with App Router?", answer: "Yes; I can explain RSC vs client boundaries clearly." },
    { question: "Preferred styling approach?", answer: "Design tokens + Tailwind; careful about a11y contrast." },
  ],
];

const firstNames = [
  "Ayesha", "Bilal", "Camila", "Daniel", "Elena", "Farhan", "Grace",
  "Hassan", "Ingrid", "Jamal", "Kira", "Leo", "Maya", "Omar", "Priya",
];

const lastNames = [
  "Khan", "Ahmed", "Santos", "Nguyen", "Rossi", "Malik", "Chen",
  "Iqbal", "Berg", "Okoro", "Patel", "Weber", "Shah", "Hassan", "Singh",
];

const stages: Stage[] = [
  "APPLIED",
  "SCREENING",
  "ASSESSMENT",
  "REVIEW",
  "DECISION",
];

const statuses: AssessmentStatus[] = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "SUBMITTED",
  "EXPIRED",
];

function pick<T>(arr: T[], i: number): T {
  return arr[i % arr.length];
}

function recommendationFor(score: number): Recommendation {
  if (score >= 80) return "HIRE";
  if (score >= 65) return "MAYBE";
  return "REJECT";
}

async function main() {
  await prisma.review.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.candidate.deleteMany();

  for (let i = 0; i < 15; i++) {
    const name = `${firstNames[i]} ${lastNames[i]}`;
    const email = `${firstNames[i].toLowerCase()}.${lastNames[i].toLowerCase()}@example.com`;
    const role = pick(roles, i);
    const city = pick(cities, i);
    const stage = pick(stages, i);
    const status = pick(statuses, i + 1);
    const hasSubmission = status === "SUBMITTED" || status === "EXPIRED";
    const score =
      hasSubmission || stage === "REVIEW" || stage === "DECISION"
        ? 55 + ((i * 7) % 40)
        : null;

    const candidate = await prisma.candidate.create({
      data: {
        name,
        email,
        role,
        city,
        stage,
        assessment: {
          create: {
            status,
            brief: pick(briefs, i),
            screeningJson: JSON.stringify(pick(screeningSets, i)),
            cvPath: `private-cvs/candidate-${i + 1}.txt`,
            submissionUrl: hasSubmission
              ? `https://github.com/example/ta-work-${i + 1}`
              : null,
            timeTakenMin: hasSubmission ? 180 + i * 15 : null,
            score,
          },
        },
      },
    });

    if (i % 3 === 0 && score !== null) {
      await prisma.review.create({
        data: {
          candidateId: candidate.id,
          reviewerName: "Sara Reviewer",
          score: Math.min(100, score + 5),
          recommendation: recommendationFor(score),
          comment:
            "Solid fundamentals. Would like to see clearer caching rationale in the README.",
        },
      });
    }

    if (i % 5 === 0 && score !== null) {
      await prisma.review.create({
        data: {
          candidateId: candidate.id,
          reviewerName: "Omar Lead",
          score,
          recommendation: "MAYBE",
          comment:
            "Good UX instincts; follow up on N+1 query explanation in the call.",
        },
      });
    }
  }

  const fs = await import("fs/promises");
  const path = await import("path");
  const cvDir = path.join(process.cwd(), "private-cvs");
  await fs.mkdir(cvDir, { recursive: true });
  for (let i = 1; i <= 15; i++) {
    const file = path.join(cvDir, `candidate-${i}.txt`);
    await fs.writeFile(
      file,
      `Curriculum Vitae — Candidate ${i}\n\nExperience: Frontend / Next.js\nNote: This file is private. Serve only via authenticated /api/cv/[id].\n`,
      "utf8",
    );
  }

  console.log("Seeded 15 candidates, assessments, sample reviews, and private CV files.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
