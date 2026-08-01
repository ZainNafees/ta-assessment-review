# TechAbout Assessment Review

HR dashboard for reviewing candidates and assessment submissions. Built for the TechAbout Frontend Developer assessment (`ta-assessment-review`).

## Setup

```bash
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in with these demo credentials (from `.env` / `.env.example`):

| Field | Value |
|--------|--------|
| **Reviewer name** | `Demo Reviewer` |
| **Password** | `reviewer` |

Any reviewer display name works; the form defaults to `Demo Reviewer`.

```bash
npm test          # Vitest unit/component tests
npm run build     # Production build
```

## What you get

1. **Candidate list** with filters: role, city, score range, stage, assessment status (URL search params).
2. **Candidate detail** with profile, private CV link, screening answers, assessment brief, submission link, time taken, reviewer notes.
3. **Review action** (Server Action) storing score, recommendation, and comment; optimistic UI; revalidates list + detail.
4. **Responsive layout** — stacked on mobile; list + detail split on large screens.
5. Loading / empty / error / unauthorized / optimistic states.

## Architecture: what runs where

| Concern | Where | Why |
|--------|--------|-----|
| Filtered candidate query | Server Component (`app/candidates/page.tsx`) | Direct DB access, no client waterfalls, shareable URL state |
| Detail + reviews join | Server Component (`app/candidates/[id]/page.tsx`) | One query with `include`; HTML ready on first paint |
| Filter controls | Client Component | Needs `useRouter` / `useSearchParams` to update URL |
| Review form + optimistic list | Client Component | `useOptimistic` + `useActionState` |
| Save review | Server Action | Form-native mutation, cookie auth, `revalidatePath` |
| Auth gate | Edge middleware | Blocks unauthenticated `/candidates` and `/api/cv` early |
| Private CV bytes | Route Handler | Auth check + path traversal guard; never expose `cvPath` |

## Caching / revalidation

- **After a review:** `revalidatePath("/candidates")` and `revalidatePath("/candidates/[id]")`. Stale list scores are **not** acceptable for HR decisions.
- **Login chrome / static shell:** fine to cache; no candidate PII there.
- **CV responses:** `Cache-Control: private, no-store` — never CDN-cache private files.
- SQLite + Server Components default to dynamic rendering when using `cookies()`; that is intentional for authenticated data.

## Database

SQLite + Prisma. Schema: `prisma/schema.prisma`. Migration: `prisma/migrations/`. Seed: `prisma/seed.ts` (15 candidates, assessments, sample reviews, `private-cvs/*.txt`).

Stage, assessment status, and recommendation are stored as **strings** (validated in app code) because this keeps the SQLite schema portable and explicit; Postgres could use native enums later.

### Indexes

1. `Candidate @@index([role, city, stage])` — matches the primary filter combination on the list.
2. `Assessment @@index([status, score])` — assessment status + score range filters.
3. `Review @@index([candidateId, createdAt])` — detail timeline without scanning all reviews.

### N+1 avoidance

List and detail each use a **single** Prisma `findMany` / `findUnique` with `include: { assessment: true }` (and reviews on detail). No per-row queries.

## Privacy / security judgment

- `Assessment.cvPath` stays server-side; UI links to `/api/cv/[candidateId]` only.
- CV route requires a valid signed session cookie, resolves the path under `process.cwd()`, rejects traversal, and returns `no-store`.
- Reviewer-only fields (reviews, comments, scores) live behind middleware + Server Action session checks.
- Demo auth is intentionally simple (HMAC-signed cookie + shared password). Production would use SSO/OIDC, short-lived tokens, audit logs, and object storage with signed URLs (S3/GCS) instead of local files.

## Accessibility

- Labels on all form controls; visible focus rings; `aria-busy` / `aria-live` on filters and review save.
- Empty state uses `role="status"`.
- Keyboard: tab through filters and form; Enter submits; success message is focusable after save.
- Contrast-oriented palette (teal accent on warm paper background).

## Tests

Automated (Vitest):

1. Filter parsing + Prisma where builder
2. Review Zod validation
3. Auth password check + signed token round-trip / tamper rejection
4. Candidate list empty-state component

### Manual test steps

1. Visit `/candidates` without login → redirected to `/unauthorized`, then sign in.
2. Sign in with reviewer name `Demo Reviewer` and password `reviewer` → see 15 seeded candidates.
3. Filter by role + min score → URL updates; list shrinks; clear restores.
4. Open a candidate → see screening, brief, CV link; open CV in new tab (plain text).
5. Submit a review → optimistic note appears; after refresh, score on list matches.
6. Sign out → cannot open `/api/cv/...` (401) or candidates.

## What I would change for 50,000 applicants

- **Keyset/cursor pagination** on the list (never `OFFSET` deep pages).
- Keep denormalized `Assessment.score` (or a `latestRecommendation`) updated asynchronously if write volume grows.
- Full-text / search index for name/email; avoid `%like%` on hot paths.
- Move CVs to object storage with short-lived signed URLs; keep ACL checks on the minting endpoint.
- Connection pooling (PgBouncer) + Postgres; SQLite is fine for the assessment, not for 50k concurrent reviewers.
- List query: select only columns needed for the row; do not load reviews on the list.
- Optional read replica for filter-heavy traffic; write path stays on primary with revalidation or tag-based cache.

## Tradeoffs

- **SQLite** over Postgres so reviewers need zero Docker.
- **Server Actions** over REST for the review form — less boilerplate, still testable validation via Zod.
- **Demo shared password** over full auth — enough to demonstrate unauthorized + private CV without shipping OAuth complexity in a 5–6h box.

## Time taken

Approximately **5–6 hours** end-to-end (scaffold, schema/seed, auth, list/detail, reviews, a11y, tests, README).

## Project layout

```
prisma/schema.prisma      # models + indexes
prisma/seed.ts            # sample data + private CV files
src/app/candidates/       # list, detail, loading, error
src/app/actions/          # login + saveReview
src/app/api/cv/           # authenticated CV proxy
src/lib/                  # db, auth, filters, validation
src/middleware.ts         # route protection
```
