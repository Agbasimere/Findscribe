# Lisa product requirements

**Product:** Lisa (repo: FindScribe)  
**Audience:** project owner (reviewer) and three platform engineers  
**Production:** https://findscribe.agbasimere.workers.dev  
**Repo:** https://github.com/Agbasimere/Findscribe  
**Document date:** Friday 18 September 2026  
**Hard stop:** **Thursday 24 September 2026, 18:00 WAT**

This is a **seven-day ship**. Complexity is not a reason to slip. If an official API cannot do keyword search in time, the P0 URL → transcript path still ships. Anything still on **Soon** after 18:00 WAT on 24 Sep is a miss.

Related: [TEAM_SPRINT.md](./TEAM_SPRINT.md) · [CONTRIBUTING.md](./CONTRIBUTING.md) · [REVIEW_WORKFLOW.md](./REVIEW_WORKFLOW.md) · [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## 1. Problem

Creators copy what already works, but the work is manual: hunt viral posts, transcribe them, reverse-engineer the hook. Lisa is the workspace that runs **find → transcribe → templatize** in one product, in chat first.

## 2. Product thesis

A signed-in creator can:

1. Tell Lisa a goal, pick a **live** platform, and run a search or paste a URL.
2. Open a post, pull a transcript (captions first; paste/upload if captions fail).
3. Turn that transcript into a fill-in-the-blank template and export it.

Credits meter expensive actions. **YouTube is live.** Instagram, TikTok, and Facebook are UI-gated **Soon** stubs. Billing is test packs only. There is no admin console.

## 3. Users and access

| Role | Access |
|---|---|
| Public visitor | Landing, login, signup |
| Signed-in creator | Full `/app` workspace |
| Admin (owner) | Same as creator until `/app/admin` ships this week |
| Guest | Removed. Logged-out `/app` redirects to login/signup |

New accounts receive **15 starter credits**. Default costs: search 1, transcribe 1, templatize 1. Failed provider calls must not consume credits.

## 4. What is already done (do not rebuild)

| Area | Status |
|---|---|
| Monorepo (pnpm + Turborepo + Next.js 15) | Done |
| Lisa chat-first `/app`, Intent Architecture composer, cream/terracotta + dark theme | Done |
| Firebase email/password + HttpOnly JWT `fs_session` | Done |
| Credit ledger (reserve / consume / refund, idempotency) | Done |
| Provider adapter interface + registry | Done |
| YouTube search, creators, URL resolve, captions, Transcribe All | Done |
| Gemini chat/templatize when `GEMINI_API_KEY` is set; heuristic fallback | Done |
| JSON export + libraries (transcripts, templates, downloads) | Done |
| Cloudflare Worker + KV production | Done (redeployed from `main`) |
| Instagram / TikTok / Facebook engines | **Stub adapters, empty capabilities** |
| Stripe Checkout + webhooks | **Not started** (env names reserved) |
| Admin console | **Not started** |
| App-wide rate limits, security headers, admin RBAC, audit log | **Partial / missing** |

YouTube reference (copy the **shape**, not Innertube):

```text
apps/web/src/lib/providers/youtube/
  adapter.ts
  normalize.ts
  client.ts / innertube.ts
  captions / key helpers
```

Registry: `apps/web/src/lib/providers/registry.ts`  
Contract: `apps/web/src/lib/providers/types.ts`  
Capabilities: `packages/shared/src/providers.ts`

## 5. Seven-day program scope

### In scope — three engine developers (one platform each)

Ship a production-quality **provider engine** behind `ProviderAdapter` so chat, Viral Search, URL ingest, and caption transcription work the same way YouTube does for that platform.

| Seat | Platform | Folder | GitHub |
|---|---|---|---|
| **Dev A** | Instagram | `apps/web/src/lib/providers/instagram/` | _fill handle_ |
| **Dev B** | TikTok | `apps/web/src/lib/providers/tiktok/` | _fill handle_ |
| **Dev C** | Facebook | `apps/web/src/lib/providers/facebook/` | _fill handle_ |

### In scope — owner (Kay / @Agbasimere)

YouTube hardening, Stripe, admin dashboard, security, Meta/TikTok app credentials, **every PR review**, merge to `staging` then `main`, production deploy.

### Out of scope this week (explicit)

- Native mobile apps
- Speech-to-text from raw audio/video as the **only** transcript path (paste/SRT recovery is required when captions are missing)
- CSV/XLSX extract
- Redesigning the Lisa shell, landing, or credit math unless a tiny shared-type field is missing
- Scraping, session hijack, or unofficial private APIs as the product path

## 6. Functional requirements (all four engines)

A platform is **live** only when `PROVIDER_CAPABILITIES` lists the method **and** the adapter implements it. Until then the composer shows **Soon** and APIs return **501** without charging.

### 6.1 P0 — URL ingest + content + captions (must ship)

- Parse a public post URL → `ResolvedSource`
- `getContent` → `NormalizedContent` (title, counts if available, thumbnail, watch URL, creator)
- `getCaptions` → cues **or** `ProviderError("NO_CAPTIONS")` so the existing paste/upload UI runs
- Invalid URL → `INVALID`; missing post → `NOT_FOUND`
- Charge transcribe **only** when a transcript is saved

### 6.2 P1 — Viral content search

- `searchContent`: keywords + date range; honor `minViews` / `minLikes` when the API returns counts
- Persist a library search; charge 1 credit on success only
- If official search cannot ship by G4, capability stays **off**, P0 still passes, blocker written on the issue the same day

### 6.3 P2 — Creators (ship if the API allows)

- `searchCreators` + `listCreatorContent` / `resolveCreatorId`
- “See their videos” uses `sourceId`
- Skip only with a written owner note on the issue

### 6.4 Credits and UI contract

Do not reimplement billing. Use the existing charged-action helper. Normalized records must render on existing result cards without layout hacks. Chat composer: flip `isPlatformLive` by turning capabilities on — do not special-case your platform in random UI files.

## 7. Payments (owner)

Replace free test packs on `/app/billing` with real Stripe.

| Requirement | Detail |
|---|---|
| Checkout | Stripe Checkout for credit packs (test mode first, live keys before G6 if test is green) |
| Webhook | `checkout.session.completed` credits the ledger idempotently |
| Failure | Failed payment does not add credits; webhook retries must not double-credit |
| UI | Billing page shows live balance, pack prices, last payment status |
| Secrets | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` via Wrangler secrets, never git |

## 8. Admin dashboard (owner)

Thin `/app/admin`, owner-only (`ADMIN_EMAILS` or Firebase custom claim).

Minimum by G6:

- User search (email) + credit balance + plan
- Grant / revoke credits with an audit row
- Recent failed provider calls (platform, code, count)
- Platform kill switch (capability override) without a full deploy if possible; otherwise a documented Wrangler var
- No engine developer should need this page to ship P0–P2

## 9. Security (owner, with engine hygiene)

| Control | Bar by 24 Sep |
|---|---|
| Auth | Session cookie HttpOnly, Secure, SameSite; no guest |
| Admin | Route + API guard; non-admin → 404 not 403 page dump |
| Secrets | No `NEXT_PUBLIC_` platform tokens; `.env.example` placeholders only |
| Rate limit | Per-uid + IP on search, transcribe, chat, checkout |
| Headers | CSP-ish baseline, no open CORS on app APIs |
| Providers | Official APIs only; map quota → `QUOTA`; never log tokens |
| Audit | Admin credit grants + login failures sampled |
| Dependabot | Alerts watched; no known critical in lockfile |

Engine PRs fail review if they log secrets, commit fixtures with PII, or call live APIs from `pnpm test`.

## 10. Tech stack (do not change)

| Layer | Choice |
|---|---|
| App | Next.js 15 App Router, `apps/web` |
| UI | React 19, Tailwind v4 |
| Shared | `packages/shared` Zod + types |
| Auth | Firebase email/password + `jose` JWT cookie |
| Data | Cloudflare KV (`json-store`); local `.data/` |
| Host | OpenNext Cloudflare Worker |
| Tests | Vitest fixture tests (no live network in CI) |

A small official SDK is allowed **only** if it runs on Cloudflare Workers. Prefer `fetch`.

## 11. Success criteria (24 September 18:00 WAT)

The week is done only if **all** of these are true:

1. Production: Instagram, TikTok, **and** Facebook each complete **P0**: public URL → saved transcript (captions or paste recovery) without 501.
2. If the official API allows discovery, Viral Search returns real cards and charges 1 credit on success only.
3. Stripe test Checkout can add credits via webhook without double-grant.
4. `/app/admin` is usable by the owner only.
5. `pnpm check`, `pnpm lint`, and `pnpm test` pass on `main`. No secrets in git.
6. Each platform has fixture tests and a `docs/FEATURE_TEST.md` section with one public URL.

## 12. Branch model (corrected)

Do **not** use `main` + `testing` + `prod`. That creates two sources of truth for production.

| Branch | Role |
|---|---|
| `main` | **Production.** Protected. Only the owner merges. `pnpm run deploy` from `apps/web` ships this. |
| `staging` | **Integration / QA.** All feature PRs target this. Owner merges here first. |
| `feat/<platform>-<slug>` | Developer work. Short-lived. |

`prod` as a third long-lived branch is redundant with `main`. `testing` is a vague name; `staging` is the industry name.

Flow: **feature → PR → `staging` → owner promote PR `staging` → `main` → deploy.**

Details: [CONTRIBUTING.md](./CONTRIBUTING.md) · [REVIEW_WORKFLOW.md](./REVIEW_WORKFLOW.md)
