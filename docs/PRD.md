# FindScribe product requirements

**Product:** FindScribe  
**Audience:** incoming platform engineers and the project owner  
**Production:** https://findscribe.agbasimere.workers.dev  
**Repo:** https://github.com/Agbasimere/Findscribe  
**Document date:** 16 September 2026  
**Program ship date:** **Friday 17 October 2026, 18:00 WAT** (hard stop)

Related: [CONTRIBUTING.md](./CONTRIBUTING.md) · [TEAM_SPRINT.md](./TEAM_SPRINT.md) · [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## 1. Problem

Creators copy what already works, but the work is manual: hunt viral posts, transcribe them, then reverse-engineer the hook and structure. FindScribe is the workspace that does that loop in one product: **find → transcribe → templatize**.

## 2. Product thesis

A signed-in creator can:

1. Search a platform for high-performing content or creators (keywords, views, likes, recency).
2. Open a post, pull a transcript (captions first; paste/upload if captions fail).
3. Turn that transcript into a fill-in-the-blank template and export it.

Credits meter expensive actions. The UI already exists. **YouTube is live.** Instagram, TikTok, and Facebook are UI-gated stubs. That is the gap this hiring sprint closes.

## 3. Users and access

| Role | Access |
|---|---|
| Public visitor | Landing, login, signup |
| Signed-in creator | Full `/app` workspace |
| Guest | **Removed.** Logged-out `/app` redirects to signup |

New accounts receive **15 starter credits**. Default costs: search 1, transcribe 1, templatize 1. Failed provider calls must not consume credits.

## 4. Scope of this program

### In scope (three platform engineers)

Ship a production-quality **provider engine** for one assigned platform, behind the existing `ProviderAdapter` contract, so Viral Search, Viral Creators, URL ingest, and caption transcription work the same way YouTube does.

### In scope (owner)

YouTube hardening, Stripe billing, secrets/app-review access for Meta/TikTok, PR review, merge, deploy.

### Out of scope until after 17 October

- Speech-to-text from raw audio/video (Whisper / Gemini)
- LLM “AI breakdown” of transcripts
- CSV/XLSX extract
- Admin console, rate-limit dashboard, Sentry/PostHog wiring
- Native mobile apps
- Changing the app shell, landing, or credit math unless a platform PR requires a tiny shared-type change

## 5. Functional requirements

### 5.1 Platform picker

Instagram, TikTok, Facebook, and YouTube already render. A platform is **live** only when `PROVIDER_CAPABILITIES` lists the capability and the adapter implements it. Until then the card shows **Soon** and API calls return **501** without charging.

### 5.2 Viral content search

`POST /api/search/viral`

- Inputs: `platform`, `keywords`, `minViews`, `minLikes`, `dateRange`, optional `channelId`, `idempotencyKey`
- Output: `NormalizedContent[]` (title, counts, thumbnail, watch URL, creator)
- Persist a library search so Home → Recent Activity can reopen it without charging again

### 5.3 Viral creator search

`POST /api/search/creators`

- Inputs: `platform`, `keywords`, `minSubscribers`, `idempotencyKey`
- Output: `NormalizedCreator[]`
- “See their videos” must deep-link into content search with that creator’s `sourceId`

### 5.4 URL ingest

`POST /api/ingest/resolve` and transcribe-by-URL

- Parse a public post/profile URL for the assigned platform
- Resolve to `{ kind: "content" | "creator", provider, sourceId }`
- Creator URLs must not pretend to be a single-video transcript

### 5.5 Captions / transcript

`getCaptions(sourceId)` then existing `/api/transcripts`

- Prefer official caption/subtitle APIs
- If the platform has no captions: throw `ProviderError("NO_CAPTIONS")` so the existing paste/upload recovery UI can run. **Do not charge until a transcript is saved.**
- Do not invent STT in this sprint

### 5.6 Credits and library

Do not reimplement billing. Call into the existing charged-action helper. Save searches/transcripts through existing library helpers. Normalized records must round-trip through the current Viral Search / Creators / Transcript UI without layout hacks.

## 6. Non-functional requirements

| Rule | Detail |
|---|---|
| Official APIs only | Use documented platform APIs / approved partner programs. No credential stuffing, no logged-in session hijack, no ToS-breaking scrapers as the product path. |
| Normalize at the adapter | UI never sees raw Instagram/TikTok/Facebook JSON. Map to `NormalizedContent` / `NormalizedCreator`. |
| Secrets server-side | No `NEXT_PUBLIC_` for platform tokens. Add env names to `.env.example` with empty values. |
| Idempotency | Search/transcribe already take idempotency keys. Keep them. |
| Fail closed | Quota / auth / 404 → `ProviderError` with the right code. Credits refund / not reserved. |
| Tests | Fixture-based unit tests in CI. Live API calls are local/manual only. |
| Mobile | New UI strings/cards must not overflow a 375px viewport. |
| Windows + Cloudflare | Production is an OpenNext Cloudflare Worker. Avoid Node-only APIs that Workers reject (`fs` except through `json-store`, native addons). |

## 7. Current status (what is already done)

Honest snapshot of the repo as of 16 September 2026. Treat [IMPLEMENTATION.md](./IMPLEMENTATION.md) as historical phasing; this table is source of truth for onboarding.

| Area | Status |
|---|---|
| Monorepo (pnpm + Turborepo + Next.js 15 App Router) | Done |
| Design system, landing, responsive app shell | Done |
| Firebase email/password auth, HttpOnly JWT `fs_session` | Done |
| Guest sessions | Removed on purpose |
| Credit ledger (reserve / consume / refund, idempotency) | Done (KV in prod, `.data/` locally) |
| Provider adapter **interface** + registry | Done |
| YouTube search, creators, URL resolve, captions, Transcribe All | Done |
| Heuristic templatize (no LLM) | Done |
| JSON export + Downloads library | Done |
| Dashboard, activity, transcripts, templates libraries | Done |
| Test credit packs on `/app/billing` (no charge) | Done |
| Production deploy (Cloudflare Worker + KV) | Done |
| Instagram / TikTok / Facebook engines | **Not started** (stub adapters, empty capabilities) |
| Stripe Checkout + webhooks | **Not started** |
| STT from audio, LLM analysis, CSV extract, admin | **Not started** |

YouTube reference implementation (copy this shape, not the Innertube details):

```text
apps/web/src/lib/providers/youtube/
  adapter.ts      # ProviderAdapter
  normalize.ts    # platform JSON → shared types
  client.ts       # authenticated HTTP
  captions.ts     # getCaptions
  key.ts          # env
```

Registry: `apps/web/src/lib/providers/registry.ts`  
Contract: `apps/web/src/lib/providers/types.ts`  
Capabilities: `packages/shared/src/providers.ts`

## 8. What is yet to be done

### Platform engines (assigned to the three incoming developers)

For **each** of Instagram, TikTok, Facebook:

1. Choose and document the official API path (week-1 spike). If viral *search* is not available without a long app review, ship **URL ingest + captions** first so transcribe still works, then search.
2. Implement `ProviderAdapter` under `apps/web/src/lib/providers/<platform>/`.
3. Turn on only the capabilities that actually work.
4. Register the adapter. Remove the `unsupportedAdapter` stub.
5. Tests + a section in `docs/FEATURE_TEST.md`.

Priority inside each engine:

| Priority | Capability | Why |
|---|---|---|
| P0 | `resolveSource`, `getContent`, `getCaptions` | URL → transcript is the product loop |
| P1 | `searchContent` | Viral Searches page |
| P2 | `searchCreators`, `listCreatorContent`, `resolveCreatorId` | Viral Creators + “see their videos” |
| P3 | Caching, pagination, richer stats | Polish after P0–P2 |

### Owner track (not the three engine PRs)

- YouTube Data API key / quota, caption reliability
- Stripe test mode → live Checkout, webhooks, replace free test packs
- Meta / TikTok developer apps, app review, rotating secrets into Wrangler
- Review and merge every PR; deploy to Cloudflare
- After engines land: STT, LLM templatize, CSV extract, admin

## 9. Tech stack

| Layer | Choice |
|---|---|
| Language | TypeScript (strict) |
| App | Next.js 15 App Router in `apps/web` |
| UI | React 19, Tailwind CSS v4, lucide-react |
| Monorepo | pnpm workspaces + Turborepo |
| Shared contracts | `packages/shared` (Zod schemas, domain types) |
| Auth | Firebase Authentication (email/password) + HttpOnly JWT cookie (`jose`) |
| Persistence | Cloudflare KV in production via `json-store.ts`; `apps/web/.data/*.json` locally |
| Hosting | OpenNext Cloudflare Worker (`findscribe.agbasimere.workers.dev`) |
| YouTube | Data API v3 + player/Innertube fallback |
| Credits | Server ledger in `apps/web/src/lib/credits` |
| Billing (planned) | Stripe Checkout + webhooks (env already reserved) |
| AI (planned) | OpenAI / Gemini keys reserved, unused |
| Tests | Vitest in `packages/shared` (+ new adapter fixture tests) |
| Design source | `/design` Figma screens |

**Do not add** a new framework, ORM, or CSS library for a platform engine. A small official SDK is allowed if it runs on Cloudflare Workers. Prefer `fetch`.

## 10. Success criteria (17 October)

The program is done only if **all three** are true:

1. On production, a signed-in user can select Instagram, TikTok, **and** Facebook and complete at least the **P0** loop: paste a public URL → save a transcript (captions or the existing paste recovery) without a 501.
2. If the official API allows keyword discovery, Viral Search returns real `NormalizedContent` cards and charges 1 credit on success only.
3. `pnpm check`, `pnpm lint`, and `pnpm test` pass on `main`. No secrets in git. Each platform has fixture tests and a FEATURE_TEST section.

Anything still on **Soon** after 17 October is a missed deadline, not a stretch goal.
