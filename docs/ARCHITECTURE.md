# FindScribe Architecture

Web-only v1. Surface is a Next.js App Router app. Long-running work (search, media, STT, templatization, export) is queue-driven behind provider adapters. Credits are an immutable server-owned ledger. AI outputs are versioned and schema-validated.

## Repository layout

```text
FindScribe/
├── apps/
│   └── web/                 # Next.js App Router (UI + BFF routes)
├── packages/
│   ├── shared/              # Types, Zod schemas, env contract
│   ├── typescript-config/   # Shared tsconfig bases
│   └── eslint-config/       # Shared ESLint
├── design/                  # Figma reference screens (visual source of truth)
├── docs/
│   ├── ARCHITECTURE.md
│   └── IMPLEMENTATION.md
├── .env.example             # Public placeholders only — never real secrets
└── turbo.json
```

`apps/web` is the only deployable in Phase 1–2. Later phases add Cloud Functions / Cloud Run workers without changing the UI contract.

## Runtime topology

```text
Browser (Next.js + TypeScript)
        │
        ├── Firebase Auth
        ├── Next.js Route Handlers (BFF)
        └── Uploads / job status
                │
                ▼
      API / Orchestration (Cloud Run + Functions)
                │
      ┌─────────┼─────────┬──────────────┐
      ▼         ▼         ▼              ▼
 Provider   Job Queue   AI Services   Billing
 Adapters   / Tasks     STT + LLM      Stripe
      │         │         │              │
      └─────────┼─────────┼──────────────┘
                ▼
          Firestore + Cloud Storage
```

## Layer rules

| Layer | Owns | Must not |
|---|---|---|
| `apps/web` UI | Layout, design tokens, client state for forms | Provider secrets, credit math, Firestore writes |
| `apps/web` Route Handlers | Session, request validation, calling workers | Embed STT/LLM provider SDKs long-term |
| `packages/shared` | Domain types, Zod contracts, env schema | React, Firebase Admin, API keys |
| Provider adapters (Phase 5+) | Platform JSON → normalized Content/Creator | Leak raw provider shapes into UI |
| Credit ledger (Phase 4+) | Reserve / consume / refund with idempotency keys | Trust client-supplied balances |

## Information architecture (routes)

```text
/                         Landing
/app                      Dashboard (Home)
/app/viral-searches       Find Viral Content
/app/viral-creators       Find Viral Creators
/app/transcripts          Transcript library
/app/transcripts/[id]     Transcription analysis
/app/templates            Saved templates
/app/downloads            Export artifacts
/app/transcribe           Upload / URL / channel
/app/templatize           AI template entry
/app/billing              Plan + credits
/app/settings             Account settings
```

Primary nav matches the Figma app shell: Home, Viral Searches, Viral Creators, Transcripts, Templates, Downloads, Billing, Settings.

## Data model (Firestore, later phases)

- `users/{uid}`
- `creditAccounts/{uid}`
- `creditTransactions/{id}`
- `subscriptions/{uid}`
- `searches/{id}`
- `content/{provider}:{sourceId}`
- `creators/{provider}:{sourceId}`
- `mediaAssets/{id}`
- `jobs/{id}`
- `transcripts/{id}`
- `templates/{id}`
- `exports/{id}`
- `auditEvents/{id}`

## API contract (later phases)

`startGuestSession`, `searchViralContent`, `searchViralCreators`, `resolveSource`, `createUploadSession`, `startTranscription`, `startTemplatization`, `startExtraction`, `listChannelContent`, `saveAsset`, `createCheckoutSession`, `stripeWebhook`, `getDashboard`, `adminGetUsage`.

Every job-starting mutation accepts an idempotency key.

## Environment and secrets

Validated by `@findscribe/shared` env schema.

- `NEXT_PUBLIC_*` is the only browser-visible surface.
- Provider, Stripe secret, Firebase Admin, and AI keys are server-only.
- `.env.local` is gitignored. `.env.example` contains empty placeholders.

## Design source of truth

Screens in `/design` override invented layouts:

1. `01-dashboard-home.jpg`
2. `02-landing.jpg`
3. `03-viral-searches.jpg`
4. `04-transcription-analysis.jpg`

Phase 2 UI must match spacing, type, hierarchy, borders, radii, shadows, button dimensions, navigation, and visual states from these files.

## Current phase boundary

Phases 5–14 (YouTube path): provider adapters, live YouTube search/creators, URL ingest, caption transcription, heuristic templatize, JSON export, and a live dashboard/library. Instagram/TikTok/Facebook stay capability-gated. Stripe, admin, and LLM/STT keys are still later.
