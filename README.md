# TechAbout Assessment Review

Next.js App Router HR dashboard for reviewing candidates and assessments (`ta-assessment-review`).

## Submission

| Field | Value |
|--------|--------|
| **Work link** | https://github.com/ZainNafees/ta-assessment-review |
| **Time taken** | 5.5 hours |
| **Reviewer name** | `Demo Reviewer` |
| **Password** | `reviewer` |

## Setup

```bash
cp .env.example .env
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), then sign in with the credentials above.

```bash
npm test
npm run build
```

## Approach

- **List + filters:** Server Component query; filters in URL (`role`, `city`, `minScore`/`maxScore`, `stage`, `status`).
- **Detail:** Profile, private CV, screening answers, brief, submission link, time taken, reviewer notes.
- **Reviews:** Server Action + Zod (score 0–100, comment ≥ 10 words); optimistic UI; `revalidatePath` on list and detail.
- **Auth:** Middleware + signed cookie; unauthorized page for locked routes.
- **States:** Loading skeletons, empty list, error boundary, optimistic notes, unauthorized.

### Server vs client

| Runs on server | Runs on client |
|----------------|----------------|
| Candidate list/detail queries | Filter controls (`useRouter` / search params) |
| Save/delete review actions | Review form (`useActionState`, `useOptimistic`) |
| CV Route Handler + middleware | Toasts, delete confirm modal |

### Caching

- After a review: revalidate list + detail (stale scores are not OK for HR).
- CV responses: `Cache-Control: private, no-store`.
- Auth pages/shell can stay static; candidate data stays dynamic via `cookies()`.

## Database

SQLite + Prisma (`Candidate`, `Assessment`, `Review`). Submission fields live on `Assessment`. Seed: 15 candidates + `private-cvs/`.

**Indexes**
1. `Candidate (role, city, stage)` — main list filters  
2. `Assessment (status, score)` — status + score range  
3. `Review (candidateId, createdAt)` — detail timeline  

**N+1:** list/detail use one query each with `include` (assessment; reviews on detail).

**Privacy:** `cvPath` never leaves the server; `/api/cv/[candidateId]` checks auth and blocks path traversal.

## Tests

`npm test` covers filter parsing, Zod review schema, auth tokens, and list empty state.

Manual: sign in → filter list → open detail/CV → save review → sign out and confirm `/api/cv` is blocked.

## Tradeoffs & scale

- SQLite for zero-Docker setup; Server Actions for the review form; demo shared password instead of full OAuth.
- At ~50k applicants: cursor pagination, Postgres, object-storage CVs with signed URLs, thinner list selects.
