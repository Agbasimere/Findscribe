# FindScribe Implementation Plan

Phased delivery. Finish and gate each phase before starting the next. Do not skip adapters, credits, or auth “to ship UI faster.”

## How to work a phase

1. Read the phase scope and gate below.
2. Implement only that scope.
3. Run `pnpm check`, `pnpm lint`, and `pnpm test`.
4. For UI phases, compare against `/design`.
5. Stop at the gate. Do not pull in the next phase’s backend.

## Phase status

| Phase | Name | Status |
|---|---|---|
| 1 | Repository & Architecture Foundation | Done |
| 2 | Design System & App Shell | Done (Figma screens in `/design`) |
| 3 | Authentication & Guest Access | Done |
| 4 | Credit Ledger & Usage Limits | Done |
| 5 | Provider Adapter Framework | Done |
| 6 | YouTube Viral Content Search | Done |
| 7 | Creator Discovery | Done (YouTube) |
| 8 | URL / Account / Channel Ingestion | Done (YouTube URLs) |
| 9 | Uploads & Media Processing | Partial — SRT/VTT/TXT captions; audio STT waits on an AI key |
| 10 | Transcription Engine | Done for public YouTube captions + file/paste; STT adapter later |
| 11 | AI Templatization Engine | Heuristic templates (no LLM). Schema-ready for an AI key later |
| 12 | Extraction & Export | Done — JSON downloads |
| 13 | Bulk Channel / Account Workflows | Partial — Transcribe All on search results |
| 14 | Dashboard, Library & Saved Work | Done |
| 15 | Billing & Subscription Plans | This week (owner) — Stripe test Checkout + webhook |
| 16 | Admin, Security & Observability | This week (owner) — `/app/admin`, rate limits, headers |
| 17 | Pilot, Hardening & Deployment | Worker live; IG/TT/FB engines due **24 Sep 2026** |

Onboarding and the 24 September 2026 engine week: [PRD.md](./PRD.md), [TEAM_SPRINT.md](./TEAM_SPRINT.md), [CONTRIBUTING.md](./CONTRIBUTING.md).

## Phase 1 — Repository & Architecture Foundation

**Tasks**

- Monorepo (pnpm + Turborepo).
- Next.js App Router + TypeScript in `apps/web`.
- Shared config, types, Zod env schema.
- `ARCHITECTURE.md`, this file, `.env.example`, secret-safe `.gitignore`.
- Scripts: `dev`, `build`, `check`, `test`, `lint`.

**Gate:** boots locally, checks pass, no secrets committed, docs match the repo.

## Phase 2 — Design System & App Shell

**Tasks**

- Design tokens from `/design`.
- Responsive app shell (sidebar + header).
- Landing page and Figma app screens.
- Reusable cards, buttons, inputs, empty/loading states.
- Primary routes render with mock data only.

**Gate:** desktop/tablet/mobile shell works; Figma screens match; no business logic.

## Phase 3 — Authentication & Guest Access

**Tasks**

- HttpOnly session cookie (`fs_session`).
- Guest session created on first `/app` visit (2 free actions).
- Email/password signup and login. Firebase Authentication when `NEXT_PUBLIC_FIREBASE_API_KEY` and `NEXT_PUBLIC_FIREBASE_PROJECT_ID` are set; otherwise `apps/web/.data/users.json`.
- Guest signup keeps the same uid (Firebase anonymous → email link, or local JSON).
- `/app/*` is session-gated. Search / transcribe / templatize consume a guest action.
- Settings: profile, create account, log out.

**Gate:** guest can use two free actions; the third prompts signup; login/signup works; logged-out requests to `/app` receive a guest session rather than a public 404.

## Phase 4 — Credit Ledger & Usage Limits

**Tasks**

- Server-owned credit account + append-only transaction log (local `.data/credits.json` until Firestore Admin).
- Reserve → consume → refund. Idempotency keys prevent double-charge.
- No negative balances. Cost matrix via `CREDIT_COST_*`. Signup grants `STARTER_CREDITS` (default 5) once.
- Guests still use the 2-action cap; registered users spend ledger credits. Header and dashboard show the live balance.

**Gate:** a registered user cannot go below zero; repeating the same idempotency key does not charge twice; refund restores available credits.

## Later phases (summary)

15. Stripe Checkout + webhooks.  
16. Admin, rate limits, audit, monitoring.  
17. E2E, production config, pilot.

OpenAI/Gemini keys are still unused. Transcription uses public YouTube captions (or an uploaded SRT/VTT/TXT). Templatize uses deterministic heuristics until an LLM adapter is wired.

## Local commands

```bash
pnpm install
cp .env.example apps/web/.env.local
pnpm dev
pnpm check
pnpm lint
pnpm test
pnpm build
```

Web app: [http://localhost:3000](http://localhost:3000).
